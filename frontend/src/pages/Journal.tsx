import { useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { Card, K, PageHead } from '../components/ui'
import { addDays, fmtDate, setState, todayISO, uid, useStore, type Decision } from '../store'

const EMPTY = (): Decision => ({ id: uid(), date: todayISO(), title: '', context: '', options: '', decision: '', reasoning: '', revisitOn: addDays(todayISO(), 90) })

function Editor({ init, onDone }: { init: Decision; onDone: () => void }) {
  const [d, setD] = useState(init)
  const f = (k: keyof Decision) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setD({ ...d, [k]: e.target.value })
  const save = () => {
    setState((s) => ({ ...s, journal: s.journal.some((x) => x.id === d.id) ? s.journal.map((x) => (x.id === d.id ? d : x)) : [d, ...s.journal] }))
    onDone()
  }
  return (
    <div className="stack">
      <div className="grid g2">
        <label className="field">Keputusan tentang<input value={d.title} onChange={f('title')} placeholder="mis. Booking IELTS Maret atau Mei?" /></label>
        <div className="grid g2">
          <label className="field">Tanggal<input type="date" value={d.date} onChange={f('date')} /></label>
          <label className="field">Tinjau ulang pada<input type="date" value={d.revisitOn ?? ''} onChange={f('revisitOn')} /></label>
        </div>
      </div>
      <label className="field">Konteks (fakta & batasan saat ini)<textarea rows={3} value={d.context} onChange={f('context')} /></label>
      <label className="field">Opsi yang dipertimbangkan<textarea rows={3} value={d.options} onChange={f('options')} placeholder="A: … / B: … / C: …" /></label>
      <div className="grid g2">
        <label className="field">Keputusan<textarea rows={3} value={d.decision} onChange={f('decision')} /></label>
        <label className="field">Alasan & asumsi yang bisa salah<textarea rows={3} value={d.reasoning} onChange={f('reasoning')} /></label>
      </div>
      <label className="field">Hasil (isi saat meninjau ulang)<textarea rows={2} value={d.outcome ?? ''} onChange={f('outcome')} /></label>
      <div className="row"><button className="primary" disabled={!d.title.trim() || !d.decision.trim()} onClick={save}>Simpan</button><button className="ghost" onClick={onDone}>Batal</button></div>
    </div>
  )
}

export default function JournalPage() {
  const journal = useStore((s) => s.journal)
  const [edit, setEdit] = useState<Decision | null>(null)
  const today = todayISO()
  const sorted = [...journal].sort((a, b) => b.date.localeCompare(a.date))
  return (
    <div>
      <PageHead id="journal" title="Decision Journal" sub="Catat keputusan penting beserta alasan dan asumsinya, lalu tinjau ulang di tanggal yang Anda tentukan. Tujuannya belajar dari proses keputusan, bukan hanya dari hasil.">
        {!edit && <button className="primary" onClick={() => setEdit(EMPTY())}><Plus size={15} /> Keputusan baru</button>}
      </PageHead>
      {edit && <Card title={journal.some((x) => x.id === edit.id) ? 'Edit keputusan' : 'Keputusan baru'} className="mb"><Editor init={edit} onDone={() => setEdit(null)} /></Card>}

      {sorted.length === 0 && !edit && <div className="card empty">Belum ada keputusan tercatat. Contoh yang layak dicatat: memilih tanggal IELTS, ikut PCPM 42 atau tidak, memilih program ETH, menerima tawaran kerja.</div>}
      <div className="stack">
        {sorted.map((d) => (
          <Card key={d.id} title={<h2>{d.title}</h2>} right={
            <div className="row">
              {d.revisitOn && !d.outcome && <span className={`badge ${d.revisitOn <= today ? 'b-perkiraan' : 'b-latihan'}`}>tinjau {fmtDate(d.revisitOn)}</span>}
              {d.outcome && <span className="badge b-resmi">sudah ditinjau</span>}
              <button className="icon-btn" onClick={() => setEdit(d)} aria-label="Edit"><Pencil size={14} /></button>
              <button className="icon-btn" onClick={() => confirm('Hapus keputusan ini?') && setState((s) => ({ ...s, journal: s.journal.filter((x) => x.id !== d.id) }))} aria-label="Hapus"><Trash2 size={14} /></button>
            </div>
          }>
            <div className="tiny faint mb">{fmtDate(d.date)}</div>
            <div className="grid g2 small">
              <div><b>Konteks</b><p style={{ whiteSpace: 'pre-wrap' }}>{d.context || '–'}</p><b>Opsi</b><p style={{ whiteSpace: 'pre-wrap' }}>{d.options || '–'}</p></div>
              <div><b>Keputusan</b><p style={{ whiteSpace: 'pre-wrap' }}>{d.decision}</p><b>Alasan</b><p style={{ whiteSpace: 'pre-wrap' }}>{d.reasoning || '–'}</p>{d.outcome && <><b>Hasil</b><p style={{ whiteSpace: 'pre-wrap' }}>{d.outcome}</p></>}</div>
            </div>
          </Card>
        ))}
      </div>

      <Card title="Titik keputusan yang sudah terlihat" className="mt" right={<K k="perkiraan" />}>
        <table className="small">
          <thead><tr><th>Kapan</th><th>Keputusan / informasi</th><th>Dampak</th></tr></thead>
          <tbody>
            <tr><td>±Mar 2027</td><td>Hasil IELTS (target pribadi)</td><td>Jika ≥ syarat ETH, fokus bergeser ke TA & BI/OJK. Jika belum, tes ulang sebelum Okt 2027.</td></tr>
            <tr><td>±Jun 2027</td><td>Sidang TA</td><td>Syarat kelulusan untuk PCPM & semua aplikasi S2.</td></tr>
            <tr><td>±Agt–Des 2027</td><td>PCPM BI 42 (perkiraan pola, belum diumumkan)</td><td>Jika lolos: ikatan dinas, sehingga S2 ditunda. Putuskan sebelum menerima.</td></tr>
            <tr><td>Nov 2027</td><td>Aplikasi ETH + ESOP (pola 1–30 Nov)</td><td>Bisa paralel dengan seleksi PCPM. Siapkan rekomendasi sejak Sep 2027.</td></tr>
            <tr><td>±Mar 2028</td><td>Hasil ETH/ESOP (pola)</td><td>Dengan LoA, daftar LPDP 2028 bila ESOP tidak didapat.</td></tr>
          </tbody>
        </table>
      </Card>
    </div>
  )
}
