/* English word lookup for the Kosakata page. Three free services, no API key:
   - Free Dictionary API (dictionaryapi.dev): definitions, examples, phonetics, synonyms
   - Datamuse (datamuse.com): "did you mean" spelling suggestions, autocomplete, more synonyms
   - MyMemory (mymemory.translated.net): a short Indonesian translation
   The word being looked up is sent to these services; nothing else is. */

export interface Sense { pos: string; definition: string; example?: string }
export interface Entry { word: string; phonetic?: string; audio?: string; translation?: string; senses: Sense[]; synonyms: string[]; antonyms: string[] }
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

const POS: Record<string, string> = { noun: 'kata benda', verb: 'kata kerja', adjective: 'kata sifat', adverb: 'kata keterangan', preposition: 'preposisi', conjunction: 'konjungsi', pronoun: 'pronomina', interjection: 'interjeksi' }

const cache = new Map<string, Promise<LookupResult>>()

export function lookup(text: string): Promise<LookupResult> {
  const word = normalWord(text)
  const hit = cache.get(word)
  if (hit) return hit
  const run = (async (): Promise<LookupResult> => {
    const enc = encodeURIComponent(word)
    try {
      const [dict, spelled, syn, tr] = await Promise.all([
        getJSON<DictEntry[]>(DICT + enc),
        quiet(getJSON<{ word: string }[]>(`${MUSE}/words?sp=${enc}&max=6`), null),
        quiet(getJSON<{ word: string }[]>(`${MUSE}/words?rel_syn=${enc}&max=10`), null),
        quiet(getJSON<{ responseStatus: number; responseData?: { translatedText?: string } }>(`${MEMORY}?q=${enc}&langpair=en|id`), null),
      ])
      const raw = tr?.responseStatus === 200 ? tr.responseData?.translatedText?.trim() : undefined
      const translation = raw && !/MYMEMORY|QUERY LENGTH/i.test(raw) && normalWord(raw) !== word ? raw : undefined
      const suggestions = (spelled ?? []).map((r) => r.word).filter((w) => w !== word).slice(0, 5)
      if (!dict?.length) {
        // Phrases are often missing from the dictionary but still translate well.
        if (word.includes(' ') && translation) return { status: 'found', entry: { word, translation, senses: [], synonyms: [], antonyms: [] } }
        return { status: 'notfound', word, suggestions }
      }
      const senses: Sense[] = []
      const synonyms = new Set<string>()
      const antonyms = new Set<string>()
      for (const e of dict) for (const m of e.meanings) {
        m.synonyms?.forEach((s) => synonyms.add(s)); m.antonyms?.forEach((s) => antonyms.add(s))
        m.definitions.slice(0, 2).forEach((d) => {
          d.synonyms?.forEach((s) => synonyms.add(s)); d.antonyms?.forEach((s) => antonyms.add(s))
          if (senses.length < 5) senses.push({ pos: POS[m.partOfSpeech] ?? m.partOfSpeech, definition: d.definition, example: d.example })
        })
      }
      syn?.forEach((r) => synonyms.add(r.word))
      synonyms.delete(word); antonyms.delete(word)
      const phonetic = dict.map((e) => e.phonetic ?? e.phonetics?.find((p) => p.text)?.text).find(Boolean)
      const audio = dict.flatMap((e) => e.phonetics ?? []).map((p) => p.audio).find((a) => !!a)
      return { status: 'found', entry: { word: dict[0].word, phonetic, audio, translation, senses, synonyms: [...synonyms].slice(0, 10), antonyms: [...antonyms].slice(0, 6) } }
    } catch {
      cache.delete(word)
      return { status: 'error', word }
    }
  })()
  cache.set(word, run)
  return run
}
