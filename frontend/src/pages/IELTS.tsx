import { StudyModule } from '../components/StudyModule'
import { IELTS_STUDY } from '../data/study/ielts'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Acc, Card, Checklist, DraftBox, K, NotesBox, PageHead, Sources, Tabs, toast, useTab } from '../components/ui'
import { CountdownTimer } from '../components/Practice'
import { AttemptHistory, TryoutBuilder } from '../components/Tryout'
import { FlashDeck } from '../components/Flashcards'
import { LineChart } from '../components/Charts'
import { S } from '../data/profile'
import {
  IELTS_VOCAB, LISTENING_GAPS, LISTENING_SCRIPT, SPEAKING, TARGET_PROFILES, WRITING_RUBRIC, WRITING_TASKS,
  ieltsOverall, qIeltsGrammar, qIeltsReading, rawToBand,
} from '../data/ielts'
import { fmtDate, setState, setText, todayISO, uid, useStore, type IeltsScore } from '../store'

type Tab = 'ringkas' | 'diagnostic' | 'jadwal' | 'listening' | 'reading' | 'writing' | 'speaking' | 'vocab' | 'skor' | 'booking'

export default function IELTSPage() {
  const [tab, setTab] = useTab<Tab>('ringkas')
  return (
    <div lang="en">
      <PageHead id="ielts" title="IELTS Academic" sub="Study all four skills with original lessons and practice. Use an official sample test for a full timed benchmark." />
      <Tabs value={tab} onChange={setTab} tabs={[
        { id: 'ringkas', label: 'Overview & targets' },
        { id: 'diagnostic', label: 'Diagnostic' },
        { id: 'jadwal', label: 'Study plan' },
        { id: 'listening', label: 'Listening' },
        { id: 'reading', label: 'Reading' },
        { id: 'writing', label: 'Writing' },
        { id: 'speaking', label: 'Speaking' },
        { id: 'vocab', label: 'Vocabulary' },
        { id: 'skor', label: 'Scores' },
        { id: 'booking', label: 'Test readiness' },
      ]} />
      {IELTS_STUDY[tab] && <StudyModule key={tab} module={IELTS_STUDY[tab]} />}
      {tab === 'ringkas' && <Overview />}
      {tab === 'diagnostic' && <Diagnostic />}
      {tab === 'jadwal' && <Schedule />}
      {tab === 'listening' && <Listening />}
      {tab === 'reading' && <Reading />}
      {tab === 'writing' && <Writing />}
      {tab === 'speaking' && <Speaking />}
      {tab === 'vocab' && <VocabGrammar />}
      {tab === 'skor' && <Scores />}
      {tab === 'booking' && <Booking />}
    </div>
  )
}

function Overview() {
  const target = useStore((s) => s.settings.ieltsTarget)
  return (
    <div className="stack">
      <Card title="Programme requirements">
        <p>Use the tracker below for your personal target. When you apply, check the accepted test type, minimum band in each skill, and result validity directly with the programme or scholarship provider.</p>
        <Sources items={[S.ethLang, S.ethCs, S.umEntry, S.umFaq, S.lpdpPolicy]} title="Official programme and scholarship information" />
      </Card>
      <Card title={<h2>Component targets <K k="rekomendasi" /></h2>}>
        <div className="row mb">
          <span className="small muted">Current overall target</span>
          {[6.5, 7.0].map((t) => (
            <button key={t} className={`sm ${target === t ? 'on' : ''}`} onClick={() => setState((s) => ({ ...s, settings: { ...s.settings, ieltsTarget: t } }))}>{t.toFixed(1)}</button>
          ))}
        </div>
        <table>
          <thead><tr><th>Profil</th><th>Listening</th><th>Reading</th><th>Writing</th><th>Speaking</th><th>Overall</th></tr></thead>
          <tbody>
            {Object.entries(TARGET_PROFILES).map(([k, p]) => (
              <tr key={k} style={{ fontWeight: Number(k) === target ? 700 : 400 }}>
                <td>{k}</td><td>{p.l}</td><td>{p.r}</td><td>{p.w}</td><td>{p.s}</td><td>{ieltsOverall(p.l, p.r, p.w, p.s)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="small muted mt">{TARGET_PROFILES[target.toFixed(1)]?.note}</p>
        <p className="small"><b>Overall rounding</b> Average the four components and round to the nearest half band. An average ending in .25 rounds to .5, and .75 rounds to the next whole band.</p>
      </Card>
      <Card title="Practice priorities">
        <ul>
          <li><b>Listening and Reading.</b> Pick a question type that costs you marks. Track the reason for each error, then try a new example under the same time limit.</li>
          <li><b>Writing.</b> Practise a clear Task 1 overview and a Task 2 argument that addresses each part of the prompt. Compare revisions against feedback.</li>
          <li><b>Speaking.</b> Record an answer, listen for one recurring problem, and record it again with one change.</li>
        </ul>
        <Sources items={[S.ieltsOrg, S.ieltsBC, S.ieltsIdp]} title="Official practice materials" />
      </Card>
      <Card title="IELTS notes"><NotesBox id="ielts" /></Card>
    </div>
  )
}

function Diagnostic() {
  const [l, setL] = useState(''); const [r, setR] = useState(''); const [w, setW] = useState(''); const [sp, setSp] = useState('')
  const save = () => {
    const nums = [l, r, w, sp].map(Number)
    if (nums.some((n) => !n || n < 1 || n > 9)) { toast('Isi keempat band (1 sampai 9)'); return }
    const sc: IeltsScore = { id: uid(), date: todayISO(), source: 'Diagnostic awal', listening: nums[0], reading: nums[1], writing: nums[2], speaking: nums[3] }
    setState((s) => ({ ...s, ieltsScores: [...s.ieltsScores, sc] }))
    toast('Diagnostic tersimpan di riwayat skor')
  }
  return (
    <div className="stack">
      <div className="callout info small">Use a full official sample as your baseline. Time Listening and Reading, complete both Writing tasks in 60 minutes, and record Speaking. The short drills here show what to practise next.</div>
      <Card title="Baseline checklist">
        <Checklist prefix="ielts-diag" items={[
          { id: '1', label: 'Complete one official Listening sample under timed conditions.', hint: 'Record the raw mark out of 40 and the errors you can explain.' },
          { id: '2', label: 'Complete one official Academic Reading sample in 60 minutes.', hint: 'Record the raw mark and your weakest question types.' },
          { id: '3', label: 'Write Task 1 in about 20 minutes and Task 2 in about 40 minutes.', hint: 'Review the criteria. Ask for independent feedback if available.' },
          { id: '4', label: 'Record practice answers for all three Speaking parts.', hint: 'Listen again and note what makes your answer harder to follow.' },
          { id: '5', label: 'Simpan hasil di bawah, lalu buka tab "Scores"' },
        ]} />
      </Card>
      <Card title="Approximate raw-mark conversion">
        <RawConverter />
      </Card>
      <Card title="Save your baseline">
        <div className="row">
          <label className="field">Listening<input type="number" step="0.5" min="1" max="9" value={l} onChange={(e) => setL(e.target.value)} style={{ width: 90 }} /></label>
          <label className="field">Reading<input type="number" step="0.5" min="1" max="9" value={r} onChange={(e) => setR(e.target.value)} style={{ width: 90 }} /></label>
          <label className="field">Writing<input type="number" step="0.5" min="1" max="9" value={w} onChange={(e) => setW(e.target.value)} style={{ width: 90 }} /></label>
          <label className="field">Speaking<input type="number" step="0.5" min="1" max="9" value={sp} onChange={(e) => setSp(e.target.value)} style={{ width: 90 }} /></label>
          <button className="primary" style={{ marginTop: 18 }} onClick={save}>Simpan</button>
        </div>
      </Card>
    </div>
  )
}

function RawConverter() {
  const [raw, setRaw] = useState(28)
  return (
    <div>
      <div className="row">
        <label className="field">Raw mark (0–40)<input type="number" min={0} max={40} value={raw} onChange={(e) => setRaw(Number(e.target.value))} style={{ width: 100 }} /></label>
        <div className="small" style={{ marginTop: 18 }}>Listening ≈ <b>{rawToBand(raw, 'listening')}</b> · Reading Academic ≈ <b>{rawToBand(raw, 'reading')}</b></div>
      </div>
      <p className="tiny muted mt">Raw marks needed for a band can vary between test versions. Use this estimate to track practice trends.</p>
    </div>
  )
}

function Schedule() {
  const rows = [
    ['Monday', 'Listen to a short exchange once. Check corrections, names, and spelling.', 'Record Part 1 answers, then improve one answer.'],
    ['Tuesday', 'Read one original passage under a timer. Find evidence for each missed answer.', 'Write a Task 1 overview for a different visual.'],
    ['Wednesday', 'Write a 40-minute Task 2 response. Check the argument against the prompt.', 'Revise one body paragraph after a break.'],
    ['Thursday', 'Try a new listening drill on the error type from Monday.', 'Record a Part 2 talk and answer one related Part 3 question.'],
    ['Friday', 'Review vocabulary inside a new sentence. Try the grammar practice bank.', 'Rewrite a short report using accurate comparisons.'],
    ['Saturday', 'Take a full official practice section and compare it with your baseline.', 'Record your result and choose one drill for next week.'],
    ['Sunday', 'Rest or read and listen in English for enjoyment.', ''],
  ]
  return (
    <Card title="A weekly practice plan">
      <p>Start with the main session. Use the optional exercise if you have time. Spend part of each session checking what went wrong.</p>
      <table>
        <thead><tr><th>Day</th><th>Main session</th><th>Optional exercise</th></tr></thead>
        <tbody>{rows.map(([day, main, extra]) => <tr key={day}><th scope="row">{day}</th><td>{main}</td><td>{extra}</td></tr>)}</tbody>
      </table>
      <p className="small muted mt">In weeks 1–2, establish a baseline. Spend the next few weeks on recurring errors, then increase the frequency of full timed practice as the test approaches.</p>
    </Card>
  )
}

function Listening() {
  const [playing, setPlaying] = useState(false)
  const [plays, setPlays] = useState(0)
  const [rate, setRate] = useState(0.95)
  const [ans, setAns] = useState<Record<string, string>>({})
  const [checked, setChecked] = useState(false)
  const [showScript, setShowScript] = useState(false)
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window
  useEffect(() => () => { if (supported) window.speechSynthesis.cancel() }, [supported])
  const play = () => {
    if (!supported) return
    window.speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(LISTENING_SCRIPT)
    u.lang = 'en-GB'
    u.rate = rate
    const v = window.speechSynthesis.getVoices().find((x) => x.lang.startsWith('en-GB')) ?? window.speechSynthesis.getVoices().find((x) => x.lang.startsWith('en'))
    if (v) u.voice = v
    u.onend = () => setPlaying(false)
    setPlaying(true)
    setPlays(plays + 1)
    window.speechSynthesis.speak(u)
  }
  const norm = (s: string) => s.trim().toLowerCase().replace(/\./g, '')
  const score = LISTENING_GAPS.filter((g) => g.answers.includes(norm(ans[g.id] ?? ''))).length
  return (
    <div className="stack">
      <Card title={<h2>Form completion practice <K k="latihan" /></h2>}>
        <p className="small muted">Your browser reads an original script aloud for this drill. The official test plays the recording <b>once</b>.</p>
        {!supported && <div className="callout warn small">Text-to-speech is unavailable in this browser. You can still read the script and check the prompts.</div>}
        <div className="row mb">
          <button className="primary" onClick={play} disabled={!supported || playing}>{playing ? 'Playing…' : plays ? 'Replay for practice' : 'Play audio'}</button>
          {playing && <button onClick={() => { window.speechSynthesis.cancel(); setPlaying(false) }}>■ Stop</button>}
          <label className="field">Speed
            <select value={rate} onChange={(e) => setRate(Number(e.target.value))}><option value={0.85}>0.85×</option><option value={0.95}>0.95×</option><option value={1.05}>1.05× (faster)</option></select>
          </label>
          <span className="small muted">Played {plays}×</span>
        </div>
        <div className="grid g2">
          {LISTENING_GAPS.map((g, i) => {
            const ok = g.answers.includes(norm(ans[g.id] ?? ''))
            return (
              <label key={g.id} className="field">
                <span>{i + 1}. {g.q}</span>
                <input value={ans[g.id] ?? ''} onChange={(e) => setAns({ ...ans, [g.id]: e.target.value })} style={checked ? { borderColor: ok ? 'var(--good)' : 'var(--bad)' } : undefined} />
                {checked && !ok && <span className="tiny" style={{ color: 'var(--bad)' }}>Answer {g.answers[0]}</span>}
              </label>
            )
          })}
        </div>
        <div className="row mt">
          <button onClick={() => setChecked(true)}>Check answers</button>
          {checked && <b>{score}/{LISTENING_GAPS.length}</b>}
          <button className="ghost" onClick={() => { setAns({}); setChecked(false); setPlays(0) }}>Reset</button>
          <button className="ghost" onClick={() => setShowScript(!showScript)}>{showScript ? 'Hide' : 'Show'} script</button>
        </div>
        {showScript && <div className="callout small mt">{LISTENING_SCRIPT}</div>}
      </Card>
      <Card title="Review your listening errors">
        <ol>
          <li>Listen once and write down what you heard before opening the script.</li>
          <li>Compare your answer with the line that supplies it. Look for corrections, word endings, and the exact number or name.</li>
          <li>Identify one error to practise on a fresh recording. Replaying a familiar passage helps with dictation but gives a poor baseline.</li>
        </ol>
        <Sources items={[S.ieltsBC, S.ieltsIdp]} title="Official practice audio" />
      </Card>
    </div>
  )
}

function Reading() {
  const [passage, setPassage] = useState(0)
  const sets = useMemo(() => [...new Set(qIeltsReading.map((q) => q.passage))].map((text) => qIeltsReading.filter((q) => q.passage === text)), [])
  const questions = sets[passage]
  return (
    <div className="stack">
      <Card title="Choose an original reading passage">
        <label className="field">Passage
          <select value={passage} onChange={(event) => setPassage(Number(event.target.value))}>
            <option value={0}>How trees cool cities</option>
            <option value={1}>Borrowing tools from a library</option>
            <option value={2}>Planning shade on walking routes</option>
          </select>
        </label>
        <p className="small muted mt">Try one passage at a time. These short drills help you check your method. Use an official sample to practise all 40 questions in 60 minutes.</p>
      </Card>
      <TryoutBuilder key={passage} pool={questions} bank="ielts-reading" title="IELTS Academic Reading practice" defaultCount={questions.length} secPerQ={120} />
      <Card title="Reading practice history"><AttemptHistory bank="ielts-reading" /></Card>
    </div>
  )
}

function Writing() {
  const [task, setTask] = useState<'task1' | 'task2'>('task2')
  const t = WRITING_TASKS[task]
  const draftKey = `ielts-w-${task}`
  const draft = useStore((s) => s.texts[draftKey] ?? '')
  const words = draft.trim() ? draft.trim().split(/\s+/).length : 0
  const minWords = task === 'task1' ? 150 : 250
  const [showModel, setShowModel] = useState(false)
  const scoresKey = `ielts-rubric-${task}`
  const rubricRaw = useStore((s) => s.texts[scoresKey] ?? '{}')
  const rubric = useMemo(() => { try { return JSON.parse(rubricRaw) as Record<string, number> } catch { return {} } }, [rubricRaw])
  const setRub = (id: string, v: number) => setText(scoresKey, JSON.stringify({ ...rubric, [id]: v }))
  const vals = WRITING_RUBRIC.map((r) => rubric[r.id]).filter((x) => x)
  const est = vals.length === 4 ? Math.round((vals.reduce((a, b) => a + b, 0) / 4) * 2) / 2 : null
  return (
    <div className="stack">
      <div className="row">
        <button className={task === 'task1' ? 'on' : ''} onClick={() => { setTask('task1'); setShowModel(false) }}>Task 1 (20 min, ≥150 words)</button>
        <button className={task === 'task2' ? 'on' : ''} onClick={() => { setTask('task2'); setShowModel(false) }}>Task 2 (40 min, ≥250 words)</button>
      </div>
      <Card title={<h2>Practice prompt <K k="latihan" /></h2>} right={<CountdownTimer key={task} seconds={task === 'task1' ? 20 * 60 : 40 * 60} />}>
        <p>{t.prompt}</p>
        {task === 'task1' && (
          <table style={{ maxWidth: 420 }}>
            <tbody>{WRITING_TASKS.task1.table.map((r, i) => <tr key={i}>{r.map((c, j) => i === 0 ? <th key={j}>{c}</th> : <td key={j} className="num">{c}</td>)}</tr>)}</tbody>
          </table>
        )}
        <div className="mt"><DraftBox id={draftKey} rows={14} placeholder="Write your answer here. Your draft saves automatically." /></div>
        <div className="row small mt"><span className={words < minWords ? 'muted' : ''}>{words} words {words < minWords ? `(${minWords - words} below the minimum)` : '✓'}</span></div>
      </Card>
      <Card title="Writing self-assessment">
        <table>
          <thead><tr><th>Kriteria</th><th>Band 6 (summary)</th><th>Band 7 (summary)</th><th>Your rating</th></tr></thead>
          <tbody>
            {WRITING_RUBRIC.map((r) => (
              <tr key={r.id}>
                <td><b>{r.name}</b></td><td className="small">{r.band6}</td><td className="small">{r.band7}</td>
                <td><select value={rubric[r.id] ?? ''} onChange={(e) => setRub(r.id, Number(e.target.value))}><option value="">-</option>{[4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8].map((b) => <option key={b} value={b}>{b}</option>)}</select></td>
              </tr>
            ))}
          </tbody>
        </table>
        {est && <p className="mt">Self-assessment estimate <b>{est}</b> <span className="small muted">Compare your estimate with independent feedback.</span></p>}
        <p className="tiny muted">Use the official IELTS band descriptors when reviewing your work.</p>
        <Sources items={[S.ieltsOrg]} />
      </Card>
      <Card title="Original model response">
        <button className="sm" onClick={() => setShowModel(!showModel)}>
          {showModel ? 'Hide model' : 'Show model'}
        </button>
        {showModel && <div className="callout mt" style={{ whiteSpace: 'pre-wrap' }}>{t.model}</div>}
        {showModel && (
          <div className="explain small">
            {task === 'task1' ? (
              <>Notice how the introduction describes the table. The <b>overview</b> then gives the main pattern, and the detail paragraphs group categories by direction. The figures support a comparison instead of listing every cell in turn.</>
            ) : (
              <>The introduction states a qualified position. Each body paragraph develops one reason, and the paragraph on roads acknowledges a limit. The conclusion keeps the same position.</>
            )}
          </div>
        )}
      </Card>
      <Acc title="A last check before you submit">
        <ul>
          <li>Task 1 has an overview, selected figures or stages, and no opinions unsupported by the visual.</li>
          <li>Task 2 answers every question. Each paragraph develops its main idea, and the end reflects your position.</li>
          <li>Check figures, articles, verb agreement, and spelling. Fix sentences where the reader might lose the meaning.</li>
        </ul>
      </Acc>
    </div>
  )
}

function Speaking() {
  const [cueIdx, setCueIdx] = useState(0)
  const cue = SPEAKING.part2[cueIdx]
  const [rec, setRec] = useState<MediaRecorder | null>(null)
  const [url, setUrl] = useState<string | null>(null)
  const chunks = useRef<Blob[]>([])
  const start = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mr = new MediaRecorder(stream)
      chunks.current = []
      mr.ondataavailable = (e) => chunks.current.push(e.data)
      mr.onstop = () => {
        const blob = new Blob(chunks.current, { type: mr.mimeType })
        if (url) URL.revokeObjectURL(url)
        setUrl(URL.createObjectURL(blob))
        stream.getTracks().forEach((t) => t.stop())
      }
      mr.start()
      setRec(mr)
    } catch {
      toast('Mikrofon tidak dapat diakses. Izinkan akses mikrofon di browser.')
    }
  }
  const stop = () => { rec?.stop(); setRec(null) }
  return (
    <div className="stack">
      <Card title="Speaking recorder">
        <div className="row">
          {!rec ? <button className="primary" onClick={start}>● Record</button> : <button onClick={stop}>■ Stop</button>}
          {url && <audio controls src={url} />}
        </div>
        <p className="tiny muted mt">Recordings are stored in this tab until you leave. Use the audio controls to download a copy.</p>
      </Card>
      <Card title={<h2>Part 1 (4–5 minutes) <K k="latihan" /></h2>}>
        {SPEAKING.part1.map((p) => (
          <Acc key={p.topic} title={p.topic}><ul>{p.qs.map((q) => <li key={q}>{q}</li>)}</ul></Acc>
        ))}
        <p className="small muted mt">Give a direct answer and develop it with a reason or a short example.</p>
      </Card>
      <Card title={<h2>Part 2 cue card (1 minute to prepare, 2 minutes to speak)</h2>} right={<button className="sm" onClick={() => setCueIdx((cueIdx + 1) % SPEAKING.part2.length)}>Next card →</button>}>
        <div className="callout">
          <b>{cue.cue}</b>
          <div className="small">You should say:</div>
          <ul className="small">{cue.points.map((p) => <li key={p}>{p}</li>)}</ul>
        </div>
        <div className="row mt" style={{ gap: 18 }}>
          <CountdownTimer key={`p${cueIdx}`} seconds={60} label="Prepare" />
          <CountdownTimer key={`t${cueIdx}`} seconds={120} label="Speak" />
        </div>
        <h4 className="mt">Part 3 discussion</h4>
        <ul>{cue.part3.map((q) => <li key={q}>{q}</li>)}</ul>
        <DraftBox id={`ielts-sp-${cueIdx}`} rows={4} placeholder="Write a few cues, then reflect on the recording." />
      </Card>
      <Card title="Review your recording">
        <Checklist prefix={`ielts-spk-check-${todayISO()}`} items={[
          { id: 'flu', label: 'Fluency and coherence — your ideas connect and pauses do not break the thread.' },
          { id: 'lex', label: 'Vocabulary — words and phrases fit the context, and you can paraphrase when needed.' },
          { id: 'gra', label: 'Grammar — sentence forms suit the point and errors do not obscure meaning.' },
          { id: 'pro', label: 'Pronunciation — speech is easy to follow, with clear stress and phrasing.' },
          { id: 'len', label: 'Part 2 — you develop the topic for close to two minutes.' },
        ]} />
      </Card>
    </div>
  )
}

function VocabGrammar() {
  return (
    <div className="stack">
      <Card title="Vocabulary flashcards">
        <FlashDeck deckId="ielts-vocab" cards={IELTS_VOCAB} />
      </Card>
      <TryoutBuilder pool={qIeltsGrammar} bank="ielts-grammar" title="Grammar and vocabulary for Writing" defaultCount={10} secPerQ={45} />
      <Card title="Grammar practice history"><AttemptHistory bank="ielts-grammar" /></Card>
    </div>
  )
}

function Scores() {
  const scores = useStore((s) => s.ieltsScores)
  const target = useStore((s) => s.settings.ieltsTarget)
  const prof = TARGET_PROFILES[target.toFixed(1)] ?? TARGET_PROFILES['6.5']
  const [f, setF] = useState({ date: todayISO(), source: '', l: '', r: '', w: '', s: '', official: false })
  const add = () => {
    const n = [f.l, f.r, f.w, f.s].map((x) => (x === '' ? undefined : Number(x)))
    if (n.every((x) => x === undefined)) { toast('Isi minimal satu komponen'); return }
    setState((st) => ({ ...st, ieltsScores: [...st.ieltsScores, { id: uid(), date: f.date, source: f.source || 'Mock', listening: n[0], reading: n[1], writing: n[2], speaking: n[3], official: f.official }] }))
    setF({ ...f, source: '', l: '', r: '', w: '', s: '' })
    toast('Skor tersimpan')
  }
  const sorted = [...scores].sort((a, b) => a.date.localeCompare(b.date))
  const comps: { k: 'listening' | 'reading' | 'writing' | 'speaking'; name: string; t: number }[] = [
    { k: 'listening', name: 'Listening', t: prof.l }, { k: 'reading', name: 'Reading', t: prof.r }, { k: 'writing', name: 'Writing', t: prof.w }, { k: 'speaking', name: 'Speaking', t: prof.s },
  ]
  const series = comps.map((c) => ({ name: c.name, points: sorted.map((x, i) => ({ x: i + 1, y: x[c.k] ?? NaN, label: x.source })).filter((p) => !Number.isNaN(p.y)) })).filter((s) => s.points.length)
  const latest = (k: 'listening' | 'reading' | 'writing' | 'speaking') => [...sorted].reverse().find((x) => x[k] !== undefined)?.[k]
  const gaps = comps.map((c) => ({ ...c, cur: latest(c.k), gap: (latest(c.k) ?? 0) - c.t })).sort((a, b) => a.gap - b.gap)
  const recs: Record<string, string> = {
    listening: 'Tambah 2 section Listening/hari. Catat tipe kesalahan (ejaan, distractor). Latih Section 3 sampai 4 dengan lecture akademik.',
    reading: 'Latih TFNG dan matching headings bertimer. Analisis parafrase di setiap jawaban salah.',
    writing: 'Tambah 1 esai/minggu, fokus overview (Task 1) dan pengembangan ide (Task 2). Minta feedback eksternal.',
    speaking: 'Rekam 3 kali/minggu. Perpanjang Part 2 hingga 2 menit. Latih Part 3 dengan pola alasan, contoh, konsekuensi.',
  }
  return (
    <div className="stack">
      <Card title="Catat skor tryout / tes">
        <div className="row">
          <label className="field">Tanggal<input type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></label>
          <label className="field">Sumber<input placeholder="mis. Mock resmi #2" value={f.source} onChange={(e) => setF({ ...f, source: e.target.value })} /></label>
          {(['l', 'r', 'w', 's'] as const).map((k) => (
            <label key={k} className="field">{{ l: 'L', r: 'R', w: 'W', s: 'S' }[k]}<input type="number" step="0.5" min="1" max="9" value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} style={{ width: 70 }} /></label>
          ))}
          <label className="row small" style={{ marginTop: 18, gap: 6 }}><input type="checkbox" checked={f.official} onChange={(e) => setF({ ...f, official: e.target.checked })} /> Tes resmi</label>
          <button className="primary" style={{ marginTop: 18 }} onClick={add}>Simpan</button>
        </div>
      </Card>
      <Card title="Perkembangan per komponen">
        {series.length ? <LineChart series={series} yMin={3} yMax={9} xLabel="Tes ke-" /> : <div className="empty">Belum ada skor.</div>}
        {sorted.length > 0 && (
          <table className="mt">
            <thead><tr><th>Tanggal</th><th>Sumber</th><th>L</th><th>R</th><th>W</th><th>S</th><th>Overall</th><th></th></tr></thead>
            <tbody>
              {[...sorted].reverse().map((x) => (
                <tr key={x.id}>
                  <td className="num">{fmtDate(x.date)}</td><td>{x.source}{x.official ? ' (resmi)' : ''}</td>
                  <td>{x.listening ?? '-'}</td><td>{x.reading ?? '-'}</td><td>{x.writing ?? '-'}</td><td>{x.speaking ?? '-'}</td>
                  <td><b>{x.listening && x.reading && x.writing && x.speaking ? ieltsOverall(x.listening, x.reading, x.writing, x.speaking) : '-'}</b></td>
                  <td><button className="sm ghost danger" onClick={() => setState((s) => ({ ...s, ieltsScores: s.ieltsScores.filter((y) => y.id !== x.id) }))}>Hapus</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
      <Card title={`Analisis kelemahan vs target ${target.toFixed(1)}`}>
        {sorted.length === 0 ? <div className="empty">Catat skor untuk melihat analisis.</div> : (
          <table>
            <thead><tr><th>Komponen</th><th>Terakhir</th><th>Target</th><th>Selisih</th><th>Rekomendasi latihan berikutnya</th></tr></thead>
            <tbody>
              {gaps.map((g) => (
                <tr key={g.k}>
                  <td>{g.name}</td><td>{g.cur ?? '-'}</td><td>{g.t}</td>
                  <td style={{ color: g.cur === undefined ? undefined : g.gap < 0 ? 'var(--bad)' : 'var(--good)' }}>{g.cur === undefined ? '-' : (g.gap >= 0 ? '+' : '') + g.gap.toFixed(1)}</td>
                  <td className="small">{g.cur === undefined || g.gap < 0 ? recs[g.k] : 'Pertahankan: 2 sesi/minggu.'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  )
}

function Row({ ok, t }: { ok: boolean; t: string }) {
  return <li><span style={{ color: ok ? 'var(--good)' : 'var(--text-3)' }}>{ok ? '✓' : '○'}</span> {t}</li>
}

function Booking() {
  const scores = useStore((s) => s.ieltsScores)
  const target = useStore((s) => s.settings.ieltsTarget)
  const checks = useStore((s) => s.checks)
  const full = [...scores].filter((x) => x.listening && x.reading && x.writing && x.speaking).sort((a, b) => a.date.localeCompare(b.date))
  const last2 = full.slice(-2)
  const ov = (x: IeltsScore) => ieltsOverall(x.listening!, x.reading!, x.writing!, x.speaking!)
  const c1 = last2.length === 2 && last2.every((x) => ov(x) >= target)
  const c2 = last2.length === 2 && last2.every((x) => Math.min(x.listening!, x.reading!, x.writing!, x.speaking!) >= target - 0.5)
  const c3 = !!checks['ielts-book:ext']
  const c4 = !!checks['ielts-book:cond']
  const ready = c1 && c2 && c3 && c4
  return (
    <div className="stack">
      <Card title={<h2>Status kesiapan booking <K k="rekomendasi">Aturan pribadi</K></h2>}>
        <div className={`callout ${ready ? 'good' : 'warn'}`}><b>{ready ? 'SIAP booking tes resmi.' : 'Belum siap. Lanjutkan latihan terarah.'}</b></div>
        <ul className="mt" style={{ listStyle: 'none', paddingLeft: 0 }}>
          <Row ok={c1} t={`Dua mock penuh terakhir: overall ≥ ${target}`} />
          <Row ok={c2} t={`Tidak ada komponen < ${(target - 0.5).toFixed(1)} di dua mock terakhir`} />
          <Row ok={c3} t="Writing & Speaking pernah dinilai penilai eksternal dan hasilnya sesuai target" />
          <Row ok={c4} t="Sudah simulasi kondisi ujian penuh (L+R+W berturut-turut, ±2 jam 40 menit)" />
        </ul>
        <Checklist prefix="ielts-book" showProgress={false} items={[
          { id: 'ext', label: 'Feedback eksternal Writing/Speaking sudah sesuai target' },
          { id: 'cond', label: 'Simulasi kondisi ujian penuh sudah dilakukan' },
        ]} />
      </Card>
      <Card title="Check your application deadline">
        <p>Confirm accepted formats, minimum component scores and certificate validity on the programme’s official page for your intake. Work backwards from the date the programme needs your result and leave time for any retake.</p>
        <Sources items={[S.ethLang, S.umEntry, S.umFaq]} />
      </Card>
    </div>
  )
}
