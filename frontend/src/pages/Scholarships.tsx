import { StudyModule } from '../components/StudyModule'
import { CAREER_STUDY } from '../data/study/career'
import { useState } from 'react'
import { Acc, Card, Checklist, DraftBox, K, KindLegend, NotesBox, PageHead, PriorityBadge, Sources, Tabs, useTab } from '../components/ui'
import { ALTERNATIVE_SCHOLARSHIPS, EXCLUDED, LPDP_PREP, SCHOLARSHIPS, type SchStatus, type Scholarship } from '../data/scholarships'
import { setText, todayISO, useRoute, useStore } from '../store'

const STATUS_LABEL: Record<SchStatus, string> = {
  buka: 'Sedang dibuka',
  'akan-dibuka': 'Akan dibuka',
  tutup: 'Tutup (siklus ini)',
  'belum-diumumkan': 'Belum diumumkan',
  'perlu-verifikasi': 'Perlu verifikasi',
  berkelanjutan: 'Berkelanjutan / ikut aplikasi',
}
const STATUS_CLS: Record<SchStatus, string> = {
  buka: 'b-resmi',
  'akan-dibuka': 'b-rekomendasi', tutup: 'b-rendah', 'belum-diumumkan': 'b-perkiraan', 'perlu-verifikasi': 'b-tinggi', berkelanjutan: 'b-rekomendasi',
}

const MY_STAGES = ['—', 'Riset', 'Menyiapkan dokumen', 'Sudah daftar', 'Menunggu hasil', 'Diterima', 'Tidak lolos', 'Tidak relevan']

function SchCard({ s, open }: { s: Omit<Scholarship, 'dest'> & { dest: string; deadline?: { date: string; opens?: string } }; open?: boolean }) {
  const date = todayISO()
  let status = s.status
  if (s.deadline && date > s.deadline.date) status = 'tutup'
  else if (s.deadline?.opens && date >= s.deadline.opens) status = 'buka'
  const mine = useStore((st) => st.texts[`sch-stage-${s.id}`] ?? '—')
  return (
    <Acc
      open={open}
      title={<span><b>{s.name}</b> <span className="tiny muted">· {s.provider}</span></span>}
      right={<span className="row" style={{ gap: 4 }}><span className="tag">{s.dest}</span><PriorityBadge p={s.priority} /><span className={`badge ${STATUS_CLS[status]}`}>{STATUS_LABEL[status]}</span></span>}
    >
      <div className="row small mb" style={{ gap: 6 }}>
        Tingkat verifikasi: <K k={s.verified} />
        <span style={{ marginLeft: 'auto' }}>Status saya:</span>
        <select value={mine} onChange={(e) => setText(`sch-stage-${s.id}`, e.target.value)}>
          {MY_STAGES.map((m) => <option key={m}>{m}</option>)}
        </select>
      </div>
      <table className="small">
        <tbody>
          <tr><th>Jenjang</th><td>{s.level}</td></tr>
          <tr><th>Tujuan</th><td>{s.dest}</td></tr>
          <tr><th>Cakupan</th><td>{s.coverage}</td></tr>
          <tr><th>Syarat utama</th><td><ul style={{ margin: 0 }}>{s.eligibility.map((e) => <li key={e}>{e}</li>)}</ul></td></tr>
          <tr><th>Dokumen</th><td><ul style={{ margin: 0 }}>{s.docs.map((e) => <li key={e}>{e}</li>)}</ul></td></tr>
          <tr><th>Jadwal & status</th><td>{s.timeline}</td></tr>
          <tr><th>Tujuan studi</th><td><K k="rekomendasi">Analisis</K> {s.fit}</td></tr>
        </tbody>
      </table>
      <h4>Langkah berikutnya</h4>
      <Checklist prefix={`sch-${s.id}`} items={s.action.map((a, i) => ({ id: `a${i}`, label: a }))} showProgress={false} />
      {s.src.length > 0 ? <Sources items={s.src} /> : <p className="small muted mt">Belum ada sumber resmi yang terverifikasi. Jangan bertindak berdasarkan entri ini sebelum dicek.</p>}
      <div className="row mb">
        <a className="btn" href={`#/calendar?rencana=${encodeURIComponent('Persiapan ' + s.name)}${s.deadline ? '&date=' + s.deadline.date : ''}`}>Rencanakan di kalender</a>
        {s.deadline && <a className="small" href={`#/calendar?date=${s.deadline.date}`}>Lihat tenggat</a>}
      </div>
      <NotesBox id={`sch-${s.id}`} placeholder="Catatan: kontak, tautan pedoman, deadline yang Anda temukan…" />
    </Acc>
  )
}

export default function ScholarshipsPage() {
  const [tab, setTab] = useTab<'daftar' | 'lpdp' | 'strategi' | 'tidak'>('daftar')
  const route = useRoute()
  const program = new URLSearchParams(route.split('?')[1]).get('program')
  const [dest, setDest] = useState<'all' | 'ETH' | 'UM' | 'Umum'>('all')
  const [prio, setPrio] = useState<'all' | 'tinggi' | 'sedang' | 'rendah'>('all')
  const [q, setQ] = useState('')
  const list = SCHOLARSHIPS.filter((s) =>
    (dest === 'all' || s.dest === dest || (dest !== 'Umum' && s.dest === 'ETH & UM')) &&
    (prio === 'all' || s.priority === prio) &&
    (!q || (s.name + s.provider + s.fit).toLowerCase().includes(q.toLowerCase())),
  )

  return (
    <div>
      <PageHead id="scholarships" title="Scholarships" sub="Panduan pendanaan untuk ETH, UM, dan pilihan magister di negara lain." />
      <KindLegend />
      <Tabs value={tab} onChange={setTab} tabs={[{ id: 'daftar', label: `Daftar (${SCHOLARSHIPS.length})` }, { id: 'lpdp', label: 'Persiapan LPDP' }, { id: 'strategi', label: 'Strategi pendanaan' }, { id: 'tidak', label: 'Alternatif S2' }]} />

      {tab === 'daftar' && (
        <div className="stack">
          <StudyModule module={CAREER_STUDY.scholarships} />
          <div className="callout warn">Banyak program belum mengumumkan siklus 2027/2028. Entri berlabel <b>Perlu verifikasi</b> berasal dari pengetahuan umum atau informasi yang belum dapat dikonfirmasi dari halaman resmi. Selalu buka tautan resmi sebelum menyiapkan dokumen.</div>
          <div className="row">
            <select value={dest} onChange={(e) => setDest(e.target.value as typeof dest)}>
              <option value="all">Semua tujuan</option><option value="ETH">ETH</option><option value="UM">UM</option><option value="Umum">Umum / multi-tujuan</option>
            </select>
            <select value={prio} onChange={(e) => setPrio(e.target.value as typeof prio)}>
              <option value="all">Semua prioritas</option><option value="tinggi">Tinggi</option><option value="sedang">Sedang</option><option value="rendah">Rendah</option>
            </select>
            <input placeholder="Cari…" value={q} onChange={(e) => setQ(e.target.value)} />
            <span className="small muted">{list.length} hasil</span>
          </div>
          {list.map((s) => <SchCard key={s.id} s={s} />)}
        </div>
      )}

      {tab === 'lpdp' && (
        <div className="stack">
          <div className="callout">Tahapan LPDP 2026: <b>administrasi → Seleksi Bakat Skolastik (SBS) → seleksi substansi</b>. Ketentuan bisa berubah setiap tahun; cek Kebijakan Beasiswa terbaru.</div>
          <div className="grid g3">
            <Card title="1. Administrasi"><Checklist prefix="lpdp-admin" items={LPDP_PREP.admin} /></Card>
            <Card title="2. SBS"><Checklist prefix="lpdp-sbs" items={LPDP_PREP.sbs} /></Card>
            <Card title="3. Substansi (wawancara)"><Checklist prefix="lpdp-subs" items={LPDP_PREP.substansi} /></Card>
          </div>
          {LPDP_PREP.essays.map((e) => (
            <Card key={e.id} title={e.title} right={<K k="latihan">Draf pribadi</K>}>
              <p className="small muted">{e.prompt}</p>
              <DraftBox id={e.id} rows={12} showCount placeholder="Tulis draf Anda. Tersimpan otomatis." />
            </Card>
          ))}
          <Card title="Prinsip menulis esai LPDP" right={<K k="rekomendasi" />}>
            <ul>
              <li>Mulai dari masalah nyata yang Anda lihat sendiri (mis. lambatnya data kasus DBD di daerah), bukan kalimat umum tentang "era digital".</li>
              <li>Tunjukkan bukti: TA, magang BI, kompetisi. Satu contoh spesifik lebih kuat dari lima klaim.</li>
              <li>Kontribusi pasca-studi harus realistis: institusi target, peran, dan output 2–5 tahun.</li>
              <li>Konsisten dengan motivation letter ETH. Pewawancara bisa membandingkan.</li>
            </ul>
          </Card>
        </div>
      )}

      {tab === 'strategi' && (
        <Card title="Strategi pendanaan berlapis" right={<K k="rekomendasi" />}>
          <ol>
            <li><b>ETH:</b> daftar MSc + ESOP pada jendela Nov 2027 (HS2028). Jika lolos admisi tanpa ESOP, gunakan LoA untuk LPDP siklus 2028.</li>
            <li><b>UM:</b> biaya jauh lebih rendah (Master of AI RM48.073 total menurut jadwal biaya resmi). Kombinasi tabungan kerja 1 tahun + UMSS GRA bisa realistis. Status UM di LPDP harus dicek.</li>
            <li><b>Jika lolos PCPM/PCAM:</b> ikatan dinas berlaku. S2 kemungkinan baru melalui jalur tugas belajar internal (belum terverifikasi). Putuskan prioritas Anda sebelum menandatangani.</li>
            <li><b>Cadangan:</b> bekerja 1–2 tahun di industri (jalur Industry) sambil memperkuat profil riset, lalu daftar ulang.</li>
          </ol>
          <p className="small muted">Halaman ini tidak memperkirakan peluang diterima. Keputusan pendanaan bergantung pada hasil seleksi yang belum diketahui.</p>
          <NotesBox id="sch-strategy" />
        </Card>
      )}

      {tab === 'tidak' && (
        <div className="stack">
          {ALTERNATIVE_SCHOLARSHIPS.map((s) => <SchCard key={s.id} s={s} open={program === s.id ? true : undefined} />)}
          <Card title="Program lain yang sering disebut">
            <table>
              <thead><tr><th>Program</th><th>Cakupan program</th></tr></thead>
              <tbody>
                {EXCLUDED.map((e) => (
                  <tr key={e.name}><td>{e.src ? <a href={e.src.url} target="_blank" rel="noreferrer">{e.name}</a> : e.name}</td><td>{e.why}</td></tr>
                ))}
              </tbody>
            </table>
          </Card>
        </div>
      )}
    </div>
  )
}
