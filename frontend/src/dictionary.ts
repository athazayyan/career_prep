/* English word lookup for the Kosakata page. Three free services, no API key:
   - Free Dictionary API (dictionaryapi.dev): definitions, examples, phonetics, synonyms
   - Datamuse (datamuse.com): "did you mean" spelling suggestions, autocomplete, more synonyms
   - MyMemory (mymemory.translated.net): a short Indonesian translation
   The word being looked up is sent to these services; nothing else is. */

export interface Sense { pos: string; definition: string; example?: string }
export interface Entry {
  word: string; phonetic?: string; audio?: string; translation?: string
  senses: Sense[]
  /** Every example sentence found, for picking which ones to save. */
  examples: string[]
  /** The four closest words, saved with the entry. */
  similar: string[]
  synonyms: string[]; antonyms: string[]
}
export type LookupResult =
  | { status: 'found'; entry: Entry }
  | { status: 'notfound'; word: string; suggestions: string[] }
  | { status: 'error'; word: string }

const DICT = 'https://api.dictionaryapi.dev/api/v2/entries/en/'
const MUSE = 'https://api.datamuse.com'
const MEMORY = 'https://api.mymemory.translated.net/get'

async function getJSON<T>(url: string, signal?: AbortSignal): Promise<T | null> {
  const res = await fetch(url, { signal })
  if (res.status === 404) return null
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json() as Promise<T>
}
const quiet = <T,>(p: Promise<T>, fallback: T) => p.catch(() => fallback)

export const normalWord = (text: string) => text.trim().replace(/\s+/g, ' ').toLowerCase()

/** Letters to change to turn one word into another; spelling variants (eager/eagre) are not "similar words". */
function editDistance(a: string, b: string) {
  const row = Array.from({ length: b.length + 1 }, (_, j) => j)
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0]; row[0] = i
    for (let j = 1; j <= b.length; j++) {
      const cur = row[j]
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1))
      prev = cur
    }
  }
  return row[b.length]
}

/** The four words closest in meaning (Datamuse "means like"), with the same part of speech as the word,
    without names and without spelling variants of the word itself. */
export async function similarWords(text: string, signal?: AbortSignal): Promise<string[]> {
  const q = normalWord(text)
  if (!q || q.split(' ').length > 4) return []
  type Row = { word: string; tags?: string[] }
  const [rows, head] = await Promise.all([
    getJSON<Row[]>(`${MUSE}/words?ml=${encodeURIComponent(q)}&md=p&max=20`, signal),
    getJSON<Row[]>(`${MUSE}/words?sp=${encodeURIComponent(q)}&md=p&max=1`, signal).catch(() => null),
  ])
  const pos = head?.[0]?.word === q ? head[0].tags?.find((t) => ['adj', 'n', 'v', 'adv'].includes(t)) : undefined
  const stem = q.replace(/\s.*/, '').slice(0, 4)
  return (rows ?? []).filter((r) => {
    const tags = r.tags ?? []
    if (tags.includes('prop') || r.word === q || r.word.includes(q)) return false
    if ((stem.length === 4 && r.word.startsWith(stem)) || editDistance(r.word, q) <= 2) return false
    return !pos || tags.includes(pos)
  }).map((r) => r.word).slice(0, 4)
}

/** Words that start like what is typed, spelling mistakes included. */
export async function suggest(prefix: string, signal?: AbortSignal): Promise<string[]> {
  const q = normalWord(prefix)
  if (q.length < 2) return []
  const rows = await getJSON<{ word: string }[]>(`${MUSE}/sug?s=${encodeURIComponent(q)}&max=6`, signal)
  return [...new Set((rows ?? []).map((r) => r.word))]
}

type DictEntry = {
  word: string; phonetic?: string; phonetics?: { text?: string; audio?: string }[]
  meanings: { partOfSpeech: string; synonyms?: string[]; antonyms?: string[]; definitions: { definition: string; example?: string; synonyms?: string[]; antonyms?: string[] }[] }[]
}

const MUSE_POS: Record<string, string> = { n: 'noun', v: 'verb', adj: 'adjective', adv: 'adverb' }
/** Senses that only confuse a learner: obsolete, archaic, dated, names. */
const OLD_SENSE = /^\((obsolete|archaic|dated|rare|nonstandard)|surname|given name|alternative form|plural of|misspelling/i
const POS: Record<string, string> = { noun: 'kata benda', verb: 'kata kerja', adjective: 'kata sifat', adverb: 'kata keterangan', preposition: 'preposisi', conjunction: 'konjungsi', pronoun: 'pronomina', interjection: 'interjeksi' }

const cache = new Map<string, Promise<LookupResult>>()

export function lookup(text: string): Promise<LookupResult> {
  const word = normalWord(text)
  const hit = cache.get(word)
  if (hit) return hit
  const run = (async (): Promise<LookupResult> => {
    const enc = encodeURIComponent(word)
    try {
      const [dict, spelled, syn, tr, muse, near] = await Promise.all([
        quiet(getJSON<DictEntry[]>(DICT + enc), null),
        quiet(getJSON<{ word: string }[]>(`${MUSE}/words?sp=${enc}&max=6`), null),
        quiet(getJSON<{ word: string }[]>(`${MUSE}/words?rel_syn=${enc}&max=10`), null),
        quiet(getJSON<{ responseStatus: number; responseData?: { translatedText?: string } }>(`${MEMORY}?q=${enc}&langpair=en|id`), null),
        quiet(getJSON<{ word: string; defs?: string[]; defHeadword?: string }[]>(`${MUSE}/words?sp=${enc}&md=d&max=1`), null),
        quiet(similarWords(word), [] as string[]),
      ])
      // Nothing answered at all: offline or the services are down.
      if (dict === null && spelled === null && muse === null) { cache.delete(word); return { status: 'error', word } }
      // Datamuse lists senses with the most common first, which suits a learner better than etymology order.
      const head = muse?.[0]?.word === word ? muse[0] : undefined
      const museSenses: Sense[] = (head?.defs ?? []).map((d) => d.split('\t')).filter(([, t]) => t && !OLD_SENSE.test(t.trim()))
        .map(([pos, t]) => ({ pos: POS[MUSE_POS[pos] ?? pos] ?? pos, definition: t.trim().replace(/^\([^)]*\)\s*/, '') }))
      const raw = tr?.responseStatus === 200 ? tr.responseData?.translatedText?.trim() : undefined
      const translation = raw && !/MYMEMORY|QUERY LENGTH/i.test(raw) && normalWord(raw) !== word ? raw : undefined
      const suggestions = (spelled ?? []).map((r) => r.word).filter((w) => w !== word).slice(0, 5)
      if (!dict?.length) {
        // Inflected forms (defies) and phrases are often missing from the dictionary; Datamuse and the translation still help.
        if (museSenses.length || (word.includes(' ') && translation)) {
          return { status: 'found', entry: { word, translation, senses: museSenses.slice(0, 4), examples: [], similar: near, synonyms: (syn ?? []).map((r) => r.word).filter((w) => w !== word).slice(0, 10), antonyms: [] } }
        }
        return { status: 'notfound', word, suggestions }
      }
      const dictSenses: Sense[] = []
      const examples: string[] = []
      const synonyms = new Set<string>()
      const antonyms = new Set<string>()
      for (const e of dict) for (const m of e.meanings) {
        m.synonyms?.forEach((s) => synonyms.add(s)); m.antonyms?.forEach((s) => antonyms.add(s))
        m.definitions.forEach((d, k) => {
          d.synonyms?.forEach((s) => synonyms.add(s)); d.antonyms?.forEach((s) => antonyms.add(s))
          if (d.example && examples.length < 8) examples.push(d.example)
          if (k < 2 && dictSenses.length < 5 && !OLD_SENSE.test(d.definition)) dictSenses.push({ pos: POS[m.partOfSpeech] ?? m.partOfSpeech, definition: d.definition, example: d.example })
        })
      }
      const senses = museSenses.length ? museSenses.slice(0, 4) : dictSenses
      syn?.forEach((r) => synonyms.add(r.word))
      synonyms.delete(word); antonyms.delete(word)
      const phonetic = dict.map((e) => e.phonetic ?? e.phonetics?.find((p) => p.text)?.text).find(Boolean)
      const audio = dict.flatMap((e) => e.phonetics ?? []).map((p) => p.audio).find((a) => !!a)
      return { status: 'found', entry: { word: dict[0].word, phonetic, audio, translation, senses, examples, similar: near, synonyms: [...synonyms].slice(0, 10), antonyms: [...antonyms].slice(0, 6) } }
    } catch {
      cache.delete(word)
      return { status: 'error', word }
    }
  })()
  cache.set(word, run)
  return run
}
