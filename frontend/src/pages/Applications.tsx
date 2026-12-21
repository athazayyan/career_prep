import { Fragment, useState } from 'react'
import { ExternalLink, Plus, Trash2 } from 'lucide-react'
import { Card, K, PageHead } from '../components/ui'
import { daysBetween, fmtDate, setState, todayISO, uid, useStore, type Application, type AppStatus } from '../store'
import { PATHWAYS } from '../data/pathways'

export const STATUS: { id: AppStatus; label: string; cls: string }[] = [
  { id: 'rencana', label: 'Rencana', cls: 'b-latihan' },
  { id: 'menyiapkan', label: 'Menyiapkan', cls: 'b-perkiraan' },
  { id: 'terkirim', label: 'Terkirim', cls: 'b-rekomendasi' },
  { id: 'proses', label: 'Dalam seleksi', cls: 'b-historis' },
  { id: 'diterima', label: 'Diterima', cls: 'b-resmi' },
  { id: 'ditolak', label: 'Ditolak', cls: 'b-belum' },
  { id: 'mundur', label: 'Mundur', cls: 'b-latihan' },
]
const PATH_OPTS: { id: Application['pathway']; label: string }[] = [...PATHWAYS.map((p) => ({ id: p.id, label: p.name })), { id: 'scholarship', label: 'Beasiswa' }, { id: 'other', label: 'Lainnya' }]

/* Suggestions only: no dates, because none of these windows has been announced. */
const SUGGEST: { name: string; pathway: Application['pathway']; url: string }[] = [
  { name: 'PCPM Bank Indonesia Angkatan 42', pathway: 'bi', url: 'https://www.bi.go.id' },
  { name: 'PCAM OJK (angkatan berikutnya)', pathway: 'ojk', url: 'https://www.ojk.go.id' },
  { name: 'ETH Zürich MSc Computer Science (HS 2028)', pathway: 'eth', url: 'https://ethz.ch/en/studies/master/application/master-informatik.html' },
  { name: 'ETH Excellence Scholarship (ESOP)', pathway: 'scholarship', url: 'https://ethz.ch/en/studies/financial/scholarships/excellencescholarship.html' },
  { name: 'Universiti Malaya Master of AI', pathway: 'um', url: 'https://fsktm.um.edu.my/master-of-artificial-intelligence-coursework' },
  { name: 'Beasiswa LPDP', pathway: 'scholarship', url: 'https://lpdp.kemenkeu.go.id' },
]

const upd = (id: string, p: Partial<Application>) => setState((s) => ({ ...s, applications: s.applications.map((a) => (a.id === id ? { ...a, ...p } : a)) }))
const setStatus = (a: Application, status: AppStatus) => upd(a.id, { status, history: [...a.history, { date: todayISO(), status }] })

function NewForm({ onDone, preset }: { onDone: () => void; preset?: Partial<Application> }) {
  const [f, setF] = useState<Application>({ id: uid(), name: '', pathway: 'bi', status: 'rencana', history: [], created: todayISO(), ...preset })
  return (
    <form className="stack" onSubmit={(e) => { e.preventDefault(); setState((s) => ({ ...s, applications: [...s.applications, { ...f, history: [{ date: todayISO(), status: f.status }] }] })); onDone() }}>
      <div className="grid g3">
        <label className="field">Nama lamaran<input required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="mis. PCPM BI Angkatan 42" /></label>
        <label className="field">Jalur<select value={f.pathway} onChange={(e) => setF({ ...f, pathway: e.target.value as Application['pathway'] })}>{PATH_OPTS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}</select></label>
        <label className="field">Status<select value={f.status} onChange={(e) => setF({ ...f, status: e.target.value as AppStatus })}>{STATUS.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}</select></label>
        <label className="field">Tenggat (dari pengumuman resmi)<input type="date" value={f.deadline ?? ''} onChange={(e) => setF({ ...f, deadline: e.target.value || undefined })} /></label>
        <label className="field">Aksi berikutnya<input value={f.nextAction ?? ''} onChange={(e) => setF({ ...f, nextAction: e.target.value })} placeholder="mis. Minta surat rekomendasi" /></label>
        <label className="field">Tanggal aksi<input type="date" value={f.nextDate ?? ''} onChange={(e) => setF({ ...f, nextDate: e.target.value || undefined })} /></label>
      </div>
      <label className="field">Tautan resmi<input type="url" value={f.url ?? ''} onChange={(e) => setF({ ...f, url: e.target.value })} placeholder="https://" /></label>
      <div className="row"><button className="primary" type="submit">Simpan</button><button type="button" className="ghost" onClick={onDone}>Batal</button></div>
    </form>
  )
}

export default function ApplicationsPage() {
  const apps = useStore((s) => s.applications)
  const [adding, setAdding] = useState<Partial<Application> | null>(null)
  const [filter, setFilter] = useState<'aktif' | 'semua'>('aktif')
  const [open, setOpen] = useState<string | null>(null)
  const today = todayISO()
  const active = (a: Application) => !['diterima', 'ditolak', 'mundur'].includes(a.status)
  const list = apps.filter((a) => filter === 'semua' || active(a)).sort((a, b) => (a.deadline ?? '9999').localeCompare(b.deadline ?? '9999'))
  const existing = new Set(apps.map((a) => a.name))

  return (
    <div>
      <PageHead id="applications" title="Application Tracker" sub="Semua lamaran kerja, S2, dan beasiswa dalam satu tabel: status, tenggat, dan aksi berikutnya. Tenggat dan aksi muncul di Important Deadlines dan Overview.">
        {!adding && <button className="primary" onClick={() => setAdding({})}><Plus size={15} /> Lamaran baru</button>}
      </PageHead>

      <div className="row mb" style={{ gap: 6 }}>
        {STATUS.map((st) => { const n = apps.filter((a) => a.status === st.id).length; return <span key={st.id} className={`badge ${st.cls}`}>{st.label} <span className="num">{n}</span></span> })}
      </div>

      {adding && <Card title="Lamaran baru" className="mb"><NewForm preset={adding} onDone={() => setAdding(null)} /></Card>}

      <Card title={`Lamaran (${list.length})`} right={<div className="seg"><button className={filter === 'aktif' ? 'on' : ''} onClick={() => setFilter('aktif')}>Aktif</button><button className={filter === 'semua' ? 'on' : ''} onClick={() => setFilter('semua')}>Semua</button></div>}>
        {list.length === 0 ? <div className="empty">Belum ada lamaran. Tambahkan dari saran di bawah atau buat baru.</div> : (
          <div style={{ overflowX: 'auto' }}>
            <table className="small">
              <thead><tr><th>Lamaran</th><th>Status</th><th>Tenggat</th><th>Aksi berikutnya</th><th /></tr></thead>
              <tbody>
                {list.map((a) => {
                  const d = a.deadline ? daysBetween(today, a.deadline) : null
                  return (
                    <Fragment key={a.id}>
                      <tr>
                        <td>
                          <button className="ghost sm" style={{ padding: 0, fontWeight: 560 }} onClick={() => setOpen(open === a.id ? null : a.id)}>{a.name}</button>
                          <div className="tiny faint">{PATH_OPTS.find((p) => p.id === a.pathway)?.label}{a.url && <> · <a href={a.url} target="_blank" rel="noreferrer">tautan <ExternalLink size={10} /></a></>}</div>
                        </td>
                        <td><select value={a.status} onChange={(e) => setStatus(a, e.target.value as AppStatus)} aria-label="Status">{STATUS.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}</select></td>
                        <td className="num" style={{ whiteSpace: 'nowrap', color: d != null && d >= 0 && d <= 14 ? 'var(--bad)' : undefined }}>{a.deadline ? <>{fmtDate(a.deadline)}<div className="tiny faint">{d! < 0 ? 'lewat' : `${d} hari lagi`}</div></> : <span className="faint">belum ada</span>}</td>
                        <td>{a.nextAction ? <>{a.nextAction}{a.nextDate && <div className="tiny faint num">{fmtDate(a.nextDate)}</div>}</> : <span className="faint">–</span>}</td>
                        <td><button className="icon-btn" aria-label="Hapus" onClick={() => confirm(`Hapus "${a.name}"?`) && setState((s) => ({ ...s, applications: s.applications.filter((x) => x.id !== a.id) }))}><Trash2 size={14} /></button></td>
                      </tr>
                      {open === a.id && (
                        <tr>
                          <td colSpan={5} style={{ background: 'var(--surface-2)' }}>
                            <div className="grid g3">
                              <label className="field">Tenggat<input type="date" value={a.deadline ?? ''} onChange={(e) => upd(a.id, { deadline: e.target.value || undefined })} /></label>
                              <label className="field">Aksi berikutnya<input value={a.nextAction ?? ''} onChange={(e) => upd(a.id, { nextAction: e.target.value })} /></label>
                              <label className="field">Tanggal aksi<input type="date" value={a.nextDate ?? ''} onChange={(e) => upd(a.id, { nextDate: e.target.value || undefined })} /></label>
                            </div>
                            <label className="field mt">Tautan<input value={a.url ?? ''} onChange={(e) => upd(a.id, { url: e.target.value })} /></label>
                            <label className="field mt">Catatan<textarea rows={2} value={a.note ?? ''} onChange={(e) => upd(a.id, { note: e.target.value })} /></label>
                            <div className="tiny faint mt">Riwayat: {a.history.map((h) => `${fmtDate(h.date)} ${STATUS.find((x) => x.id === h.status)?.label}`).join(' → ')}</div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Card title="Saran lamaran" className="mt" right={<K k="rekomendasi" />}>
        <p className="small muted" style={{ marginTop: 0 }}>Tanpa tanggal, karena jendela berikutnya belum diumumkan. Isi tenggat hanya dari pengumuman resmi.</p>
        <div className="row">{SUGGEST.filter((x) => !existing.has(x.name)).map((x) => <button key={x.name} className="sm" onClick={() => setAdding({ name: x.name, pathway: x.pathway, url: x.url })}><Plus size={12} /> {x.name}</button>)}</div>
      </Card>
    </div>
  )
}
