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
    <div>
      <PageHead id="ielts" title="IELTS Academic" sub="Target awal overall 6.5, dengan jalur naik ke 7.0 untuk ETH (C1). Semua teks latihan di halaman ini orisinal. Untuk simulasi penuh, gunakan materi resmi (tautan di bawah)." />
      <Tabs value={tab} onChange={setTab} tabs={[
        { id: 'ringkas', label: 'Target & strategi' },
        { id: 'diagnostic', label: 'Diagnostic' },
        { id: 'jadwal', label: 'Jadwal latihan' },
        { id: 'listening', label: 'Listening' },
        { id: 'reading', label: 'Reading' },
        { id: 'writing', label: 'Writing' },
        { id: 'speaking', label: 'Speaking' },
        { id: 'vocab', label: 'Vocab & grammar' },
        { id: 'skor', label: 'Skor & analisis' },
        { id: 'booking', label: 'Kesiapan booking' },
      ]} />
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
      <Card title="Kebutuhan skor per tujuan">
        <table>
          <thead><tr><th>Tujuan</th><th>Syarat bahasa Inggris</th><th>Status info</th></tr></thead>
          <tbody>
            <tr><td>ETH Zurich MSc CS / Data Science</td><td>Level <b>C1</b> wajib dibuktikan <b>sebelum tenggat aplikasi</b>. Sertifikat IELTS/TOEFL berlaku maksimal 2 tahun. Halaman resmi yang terbaca tidak menampilkan angka minimum per tes.</td><td><K k="resmi">C1 & validitas: resmi</K> <K k="perkiraan">Angka 7.0: perkiraan umum (sumber pihak ketiga)</K></td></tr>
            <tr><td>Universiti Malaya (Master AI / DS / Applied Computing)</td><td>IELTS <b>6.0</b> (atau TOEFL iBT 60, MUET B4.0, PTE 59). IELTS UKVI tidak diterima.</td><td><K k="resmi" /></td></tr>
            <tr><td>LPDP</td><td>Syarat skor per skema/negara tercantum di Buku Panduan LPDP terbaru (belum dapat diverifikasi dalam pengecekan ini).</td><td><K k="perkiraan">Cek panduan</K></td></tr>
          </tbody>
        </table>
        <Sources items={[S.ethLang, S.ethCs, S.umEntry, S.umFaq, S.lpdpPolicy]} />
      </Card>
      <Card title={<h2>Target komponen <K k="rekomendasi" /></h2>}>
        <div className="row mb">
          <span className="small muted">Target overall aktif:</span>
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
        <p className="small"><b>Aturan pembulatan overall:</b> rata-rata 4 komponen dibulatkan ke 0,5 terdekat (x,25 naik ke x,5 dan x,75 naik ke x+1).</p>
      </Card>
      <Card title={<h2>Strategi utama <K k="rekomendasi" /></h2>}>
        <ul>
          <li><b>Listening & Reading:</b> skor mentah ke band itu objektif, jadi naikkan dengan volume latihan bertimer dan analisis tipe soal yang salah.</li>
          <li><b>Writing:</b> biasanya komponen terendah. Kuasai struktur (Task 1: overview; Task 2: posisi jelas), latih 2 esai/minggu, dan minta feedback eksternal minimal 2 kali sebelum booking.</li>
          <li><b>Speaking:</b> rekam diri 3 kali/minggu. Fokus pada kelancaran dan pengembangan jawaban (alasan + contoh), bukan kosakata hafalan.</li>
          <li>Gunakan materi resmi untuk simulasi penuh. Halaman ini menyediakan latihan orisinal dan alat bantu (timer, rubrik, pencatat skor).</li>
        </ul>
        <Sources items={[S.ieltsOrg, S.ieltsBC, S.ieltsIdp]} title="Materi & info resmi" />
      </Card>
      <Card title="Catatan IELTS"><NotesBox id="ielts" /></Card>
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
      <div className="callout info small">Diagnostic terbaik adalah <b>satu tes latihan penuh dari materi resmi</b> (Listening + Reading bertimer, Writing 60 menit, Speaking direkam). Mini-tes di aplikasi ini hanya pemanasan dan <b>tidak bisa dikonversi ke band resmi</b>.</div>
      <Card title="Langkah diagnostic (± 3 jam, satu hari)">
        <Checklist prefix="ielts-diag" items={[
          { id: '1', label: 'Listening: 1 tes latihan resmi penuh (±30 menit + transfer)', hint: 'Catat skor mentah /40, konversi di bawah' },
          { id: '2', label: 'Reading Academic: 1 tes penuh 60 menit', hint: 'Catat skor mentah /40 dan tipe soal yang salah' },
          { id: '3', label: 'Writing: Task 1 (20 menit) + Task 2 (40 menit) di tab Writing', hint: 'Nilai sendiri dengan rubrik, lalu minta penilai eksternal bila memungkinkan' },
          { id: '4', label: 'Speaking: rekam Part 1 to 3 di tab Speaking', hint: 'Dengarkan ulang, beri band jujur per kriteria' },
          { id: '5', label: 'Simpan hasil di bawah, lalu buka tab "Skor & analisis"' },
        ]} />
      </Card>
      <Card title="Konversi skor mentah (perkiraan)">
        <RawConverter />
      </Card>
      <Card title="Simpan hasil diagnostic">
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
        <label className="field">Skor mentah (0 to 40)<input type="number" min={0} max={40} value={raw} onChange={(e) => setRaw(Number(e.target.value))} style={{ width: 100 }} /></label>
        <div className="small" style={{ marginTop: 18 }}>Listening ≈ <b>{rawToBand(raw, 'listening')}</b> · Reading Academic ≈ <b>{rawToBand(raw, 'reading')}</b></div>
      </div>
      <p className="tiny muted mt">Tabel konversi resmi sedikit berbeda antar-tes. Angka ini hanya kisaran umum untuk memantau tren, bukan prediksi band resmi.</p>
    </div>
  )
}

function Schedule() {
  const rows = [
    ['Senin', 'Listening section 1 sampai 2 (30m) + vocab (15m)', 'Writing Task 1 (20m) + review (20m)', 'Reading 1 passage (20m)'],
    ['Selasa', 'Reading 1 passage + analisis (40m)', 'Speaking Part 1 sampai 2 rekam (20m)', 'Grammar fokus (20m)'],
    ['Rabu', 'Writing Task 2 (40m) + self-rubric (20m)', 'Listening section 3 sampai 4 (30m)', 'Vocab (15m)'],
    ['Kamis', 'Reading 2 passage (40m)', 'Speaking Part 3 (20m)', 'Review kesalahan (20m)'],
    ['Jumat', 'Listening penuh (40m)', 'Writing Task 2 perbaikan (30m)', 'Vocab (15m)'],
    ['Sabtu', 'Mock: Reading penuh / Listening penuh bergantian (60m)', 'Speaking simulasi penuh (15m)', 'Log skor (10m)'],
    ['Minggu', 'Istirahat. Opsional: podcast/berita Inggris santai', '', ''],
  ]
  return (
    <div className="stack">
      <Card title={<h2>Template mingguan (mode 4 jam/hari, IELTS ±70 to 90 menit/hari) <K k="rekomendasi" /></h2>}>
        <table>
          <thead><tr><th>Hari</th><th>Blok 1</th><th>Blok 2</th><th>Blok 3</th></tr></thead>
          <tbody>{rows.map((r) => <tr key={r[0]}>{r.map((c, i) => <td key={i} className={i === 0 ? '' : 'small'}>{c}</td>)}</tr>)}</tbody>
        </table>
        <p className="small muted mt">Mode 2 jam: ambil Blok 1 saja (±40 menit). Mode 6 jam: tambahkan 1 passage/section ekstra dan Writing ke-3 per minggu. Jadwal terintegrasi ada di Roadmap 90 Hari.</p>
      </Card>
      <Card title="Fase 12 minggu">
        <ul>
          <li><b>Minggu 1 to 2:</b> diagnostic, kenali format, strategi tipe soal, dan struktur Writing.</li>
          <li><b>Minggu 3 to 6:</b> latihan per tipe soal + 2 esai/minggu + speaking rutin. Mock penuh setiap 2 minggu.</li>
          <li><b>Minggu 7 to 9:</b> mock penuh mingguan, perbaikan kelemahan, dan feedback eksternal Writing/Speaking.</li>
          <li><b>Minggu 10 to 12:</b> evaluasi kesiapan booking, simulasi kondisi ujian, kemudian booking.</li>
        </ul>
      </Card>
    </div>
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
      <Card title={<h2>Latihan mini: Form completion (gaya Section 2) <K k="latihan" /></h2>}>
        <p className="small muted">Audio dibacakan oleh text-to-speech browser dari naskah orisinal. Aksen dan intonasinya tidak sama dengan rekaman tes, jadi gunakan untuk melatih fokus dan menulis jawaban sambil mendengar. Di tes asli audio hanya diputar <b>sekali</b>.</p>
        {!supported && <div className="callout warn small">Browser ini tidak mendukung text-to-speech. Gunakan Chrome/Edge/Safari terbaru.</div>}
        <div className="row mb">
          <button className="primary" onClick={play} disabled={!supported || playing}>{playing ? 'Memutar…' : plays ? '▶ Putar ulang (latihan)' : '▶ Putar audio'}</button>
          {playing && <button onClick={() => { window.speechSynthesis.cancel(); setPlaying(false) }}>■ Stop</button>}
          <label className="field">Kecepatan
            <select value={rate} onChange={(e) => setRate(Number(e.target.value))}><option value={0.85}>0.85×</option><option value={0.95}>0.95×</option><option value={1.05}>1.05× (lebih menantang)</option></select>
          </label>
          <span className="small muted">Diputar {plays}×</span>
        </div>
        <div className="grid g2">
          {LISTENING_GAPS.map((g, i) => {
            const ok = g.answers.includes(norm(ans[g.id] ?? ''))
            return (
              <label key={g.id} className="field">
                <span>{i + 1}. {g.q}</span>
                <input value={ans[g.id] ?? ''} onChange={(e) => setAns({ ...ans, [g.id]: e.target.value })} style={checked ? { borderColor: ok ? 'var(--good)' : 'var(--bad)' } : undefined} />
                {checked && !ok && <span className="tiny" style={{ color: 'var(--bad)' }}>Jawaban: {g.answers[0]}</span>}
              </label>
            )
          })}
        </div>
        <div className="row mt">
          <button onClick={() => setChecked(true)}>Periksa</button>
          {checked && <b>{score}/{LISTENING_GAPS.length}</b>}
          <button className="ghost" onClick={() => { setAns({}); setChecked(false); setPlays(0) }}>Reset</button>
          <button className="ghost" onClick={() => setShowScript(!showScript)}>{showScript ? 'Sembunyikan' : 'Tampilkan'} naskah</button>
        </div>
        {showScript && <div className="callout small mt">{LISTENING_SCRIPT}</div>}
      </Card>
      <Card title="Strategi Listening">
        <ul>
          <li>Gunakan waktu membaca soal untuk memprediksi <b>jenis kata</b> (angka, hari, kata benda) di setiap gap.</li>
          <li>Waspadai <b>distractor</b>: pembicara sering mengoreksi informasi ("…on Thursday, sorry, I mean Friday").</li>
          <li>Perhatikan batas kata ("NO MORE THAN TWO WORDS AND/OR A NUMBER") dan ejaan. Ejaan salah dihitung salah.</li>
          <li>Section 3 sampai 4 (akademik) paling menentukan band 7+. Latih dengan podcast/lecture akademik.</li>
          <li>Setelah latihan, tulis tipe kesalahan: ejaan, distractor, tertinggal, kosakata tidak dikenal.</li>
        </ul>
        <Sources items={[S.ieltsBC, S.ieltsIdp]} title="Latihan audio resmi" />
      </Card>
    </div>
  )
}

function Reading() {
  return (
    <div className="stack">
      <div className="callout small">Passage orisinal (±400 kata) dengan tipe soal True/False/Not Given, matching, dan multiple choice. Target waktu: 15 menit untuk 6 soal. Riwayat tersimpan di bank "ielts-reading".</div>
      <TryoutBuilder pool={qIeltsReading} bank="ielts-reading" title="IELTS Reading mini" defaultCount={6} secPerQ={150} />
      <Card title="Strategi Reading Academic (60 menit, 3 passage, 40 soal)">
        <ul>
          <li><b>Alokasi:</b> ±17 / 20 / 23 menit (passage makin sulit). Jangan terpaku pada satu soal &gt; 2 menit.</li>
          <li><b>TRUE/FALSE/NOT GIVEN:</b> FALSE = teks menyatakan kebalikannya. NOT GIVEN = teks tidak membahas. Kata absolut ("only", "all", "never") sering menjadi kunci.</li>
          <li><b>Matching headings:</b> baca kalimat pertama dan terakhir paragraf, cari ide utama, bukan detail.</li>
          <li>Jawaban mengikuti urutan teks untuk sebagian besar tipe soal (kecuali matching).</li>
          <li>Latih parafrase: soal jarang memakai kata yang sama dengan teks.</li>
        </ul>
      </Card>
      <Card title="Riwayat Reading mini"><AttemptHistory bank="ielts-reading" /></Card>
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
        <button className={task === 'task1' ? 'on' : ''} onClick={() => { setTask('task1'); setShowModel(false) }}>Task 1 (20 menit, ≥150 kata)</button>
        <button className={task === 'task2' ? 'on' : ''} onClick={() => { setTask('task2'); setShowModel(false) }}>Task 2 (40 menit, ≥250 kata)</button>
      </div>
      <Card title={<h2>Soal latihan <K k="latihan" /></h2>} right={<CountdownTimer key={task} seconds={task === 'task1' ? 20 * 60 : 40 * 60} />}>
        <p>{t.prompt}</p>
        {task === 'task1' && (
          <table style={{ maxWidth: 420 }}>
            <tbody>{WRITING_TASKS.task1.table.map((r, i) => <tr key={i}>{r.map((c, j) => i === 0 ? <th key={j}>{c}</th> : <td key={j} className="num">{c}</td>)}</tr>)}</tbody>
          </table>
        )}
        <div className="mt"><DraftBox id={draftKey} rows={14} placeholder="Tulis jawaban Anda di sini (tersimpan otomatis)…" /></div>
        <div className="row small mt"><span className={words < minWords ? 'muted' : ''}>{words} kata {words < minWords ? `(kurang ${minWords - words})` : '✓'}</span></div>
      </Card>
      <Card title="Self-assessment dengan rubrik (ringkasan band descriptors, parafrase)">
        <table>
          <thead><tr><th>Kriteria</th><th>Band 6 (ringkas)</th><th>Band 7 (ringkas)</th><th>Nilai Anda</th></tr></thead>
          <tbody>
            {WRITING_RUBRIC.map((r) => (
              <tr key={r.id}>
                <td><b>{r.name}</b></td><td className="small">{r.band6}</td><td className="small">{r.band7}</td>
                <td><select value={rubric[r.id] ?? ''} onChange={(e) => setRub(r.id, Number(e.target.value))}><option value="">-</option>{[4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8].map((b) => <option key={b} value={b}>{b}</option>)}</select></td>
              </tr>
            ))}
          </tbody>
        </table>
        {est && <p className="mt">Estimasi self-assessment: <b>{est}</b> <span className="small muted">(penilaian diri cenderung bias; validasi dengan penilai eksternal).</span></p>}
        <p className="tiny muted">Band descriptors lengkap tersedia di situs resmi IELTS. Tabel ini parafrase singkat untuk latihan.</p>
        <Sources items={[S.ieltsOrg]} />
      </Card>
      <Card title="Contoh jawaban (orisinal, ±band 7 target)">
        <button className="sm" disabled={words < minWords * 0.6} onClick={() => setShowModel(!showModel)}>
          {showModel ? 'Sembunyikan' : 'Tampilkan contoh'} {words < minWords * 0.6 ? `(tulis ≥${Math.round(minWords * 0.6)} kata dulu)` : ''}
        </button>
        {showModel && <div className="callout mt" style={{ whiteSpace: 'pre-wrap' }}>{t.model}</div>}
        {showModel && (
          <div className="explain small">
            {task === 'task1' ? (
              <>Perhatikan: (1) parafrase soal di kalimat pertama, (2) <b>overview</b> di paragraf kedua tanpa angka detail, (3) pengelompokan data (turun vs naik), (4) perbandingan dengan "in contrast", "respectively", "percentage points".</>
            ) : (
              <>Perhatikan: (1) posisi jelas di intro ("largely agree … although"), (2) satu ide utama per paragraf + penjelasan + contoh, (3) paragraf konsesi untuk menunjukkan keseimbangan, (4) kesimpulan yang konsisten dengan intro.</>
            )}
          </div>
        )}
      </Card>
      <Acc title="Strategi Task 1 & Task 2">
        <h4>Task 1 (Academic)</h4>
        <ol className="small">
          <li>Intro: parafrase soal (1 kalimat).</li>
          <li>Overview: 2 tren/fitur paling menonjol, <b>tanpa angka</b>. Ini kunci untuk band 7 di Task Achievement.</li>
          <li>Body 1 sampai 2: kelompokkan data dengan logis, sertakan angka yang dipilih, dan bandingkan.</li>
          <li>Tanpa opini, tanpa kesimpulan berulang.</li>
        </ol>
        <h4>Task 2</h4>
        <ol className="small">
          <li>Analisis tipe soal (agree/disagree, discuss both views, problem-solution, advantage-disadvantage, two-part question). Jawab <b>semua bagian</b>.</li>
          <li>Rencanakan 5 menit: posisi, 2 ide utama, contoh.</li>
          <li>Intro (parafrase + posisi), 2 sampai 3 body paragraph, kesimpulan.</li>
          <li>Sisakan 3 menit untuk cek grammar, artikel, dan subject-verb agreement.</li>
        </ol>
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
      <Card title="Perekam (lokal, tidak diunggah ke mana pun)">
        <div className="row">
          {!rec ? <button className="primary" onClick={start}>● Rekam</button> : <button onClick={stop}>■ Stop</button>}
          {url && <audio controls src={url} />}
        </div>
        <p className="tiny muted mt">Rekaman hanya ada di memori tab ini dan hilang saat halaman ditutup. Unduh lewat menu audio bila ingin menyimpan.</p>
      </Card>
      <Card title={<h2>Part 1 (4 to 5 menit) <K k="latihan" /></h2>}>
        {SPEAKING.part1.map((p) => (
          <Acc key={p.topic} title={p.topic}><ul>{p.qs.map((q) => <li key={q}>{q}</li>)}</ul></Acc>
        ))}
        <p className="small muted mt">Jawab 2 sampai 3 kalimat: jawaban langsung, alasan, lalu contoh singkat. Hindari jawaban satu kata.</p>
      </Card>
      <Card title={<h2>Part 2 cue card (1 menit persiapan, 2 menit bicara)</h2>} right={<button className="sm" onClick={() => setCueIdx((cueIdx + 1) % SPEAKING.part2.length)}>Kartu berikutnya →</button>}>
        <div className="callout">
          <b>{cue.cue}</b>
          <div className="small">You should say:</div>
          <ul className="small">{cue.points.map((p) => <li key={p}>{p}</li>)}</ul>
        </div>
        <div className="row mt" style={{ gap: 18 }}>
          <CountdownTimer key={`p${cueIdx}`} seconds={60} label="Persiapan" />
          <CountdownTimer key={`t${cueIdx}`} seconds={120} label="Bicara" />
        </div>
        <h4 className="mt">Part 3 (diskusi lanjutan)</h4>
        <ul>{cue.part3.map((q) => <li key={q}>{q}</li>)}</ul>
        <DraftBox id={`ielts-sp-${cueIdx}`} rows={4} placeholder="Catatan poin (keyword saja) dan refleksi setelah mendengar rekaman…" />
      </Card>
      <Card title="Self-check setelah mendengar rekaman">
        <Checklist prefix={`ielts-spk-check-${todayISO()}`} items={[
          { id: 'flu', label: 'Fluency & Coherence: tidak banyak jeda panjang, ide tersambung' },
          { id: 'lex', label: 'Lexical: ada parafrase dan kolokasi, tidak mengulang kata yang sama' },
          { id: 'gra', label: 'Grammar: ada kalimat kompleks (if, although, relative clause) tanpa kesalahan berat' },
          { id: 'pro', label: 'Pronunciation: jelas, stress kata benar, intonasi tidak datar' },
          { id: 'len', label: 'Part 2 berbicara hingga ≥ 1 menit 45 detik' },
        ]} />
      </Card>
    </div>
  )
}

function VocabGrammar() {
  return (
    <div className="stack">
      <Card title="Flashcards kosakata (spaced repetition)">
        <FlashDeck deckId="ielts-vocab" cards={IELTS_VOCAB} />
      </Card>
      <TryoutBuilder pool={qIeltsGrammar} bank="ielts-grammar" title="Grammar & vocabulary untuk Writing" defaultCount={10} secPerQ={45} />
      <Card title="Riwayat grammar"><AttemptHistory bank="ielts-grammar" /></Card>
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
      <Card title="Pertimbangan waktu booking">
        <ul>
          <li><b>Validitas sertifikat ETH: maksimal 2 tahun</b> pada saat diserahkan, dan harus sudah ada sebelum tenggat aplikasi. <K k="resmi" /></li>
          <li>Jika menargetkan jendela ETH November 2027 (<K k="perkiraan">berdasarkan pola</K>), tes antara Maret dan Agustus 2027 memberi ruang untuk <b>satu kali tes ulang</b> sebelum November dan tetap valid.</li>
          <li>UM hanya butuh 6.0, sehingga satu tes 6.5+ sudah cukup untuk UM, sementara 7.0 diperlukan untuk margin ETH.</li>
          <li>Jangan booking di minggu yang bentrok dengan perkiraan tes PCPM/PCAM atau sidang TA.</li>
          <li>Pertimbangkan opsi <b>IELTS One Skill Retake</b> bila hanya satu komponen kurang. UM menerimanya. Untuk ETH, konfirmasi dulu apakah diterima.</li>
        </ul>
        <Sources items={[S.ethLang, S.umFaq]} />
      </Card>
    </div>
  )
}
