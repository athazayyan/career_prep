import { useState } from 'react'
import { Card, K, PageHead } from '../components/ui'
import { daysBetween, fmtDate, setState, todayISO, useStore, type DocState, type DocStatus } from '../store'

export interface MasterDoc { id: string; name: string; plans: string[]; note?: string; expires?: string }

export const MASTER_DOCS: MasterDoc[] = [
  { id: 'ktp', name: 'KTP (scan jelas)', plans: ['BI', 'OJK', 'LPDP'] },
  { id: 'passport', name: 'Paspor', plans: ['ETH', 'UM', 'IELTS'], note: 'Banyak negara mensyaratkan masa berlaku ≥ 6 bulan melewati masa tinggal. IELTS bisa memakai paspor atau KTP sesuai ketentuan penyelenggara.', expires: 'Isi tanggal kedaluwarsa' },
  { id: 'ijazah', name: 'Ijazah S1', plans: ['BI', 'OJK', 'ETH', 'UM', 'LPDP', 'Swasta'], note: 'Perkiraan lulus Agt 2027. Untuk PCPM, cek apakah SKL diterima jika ijazah belum terbit.' },
  { id: 'skl', name: 'Surat Keterangan Lulus (SKL)', plans: ['BI', 'OJK', 'Swasta'] },
  { id: 'transkrip-id', name: 'Transkrip (Indonesia)', plans: ['BI', 'OJK', 'Swasta'] },
  { id: 'transkrip-en', name: 'Transkrip & ijazah terjemahan resmi bahasa Inggris', plans: ['ETH', 'UM', 'LPDP'] },
  { id: 'legal', name: 'Legalisasi salinan dokumen', plans: ['UM', 'LPDP'] },
  { id: 'syllabus', name: 'Deskripsi mata kuliah berbahasa Inggris (course descriptions)', plans: ['ETH'] },
  { id: 'rank', name: 'Surat keterangan peringkat angkatan', plans: ['ETH'], note: 'Untuk klaim top 10% ESOP' },
  { id: 'ielts', name: 'Sertifikat IELTS Academic', plans: ['ETH', 'UM', 'LPDP'], note: 'ETH & UM: umumnya berlaku 2 tahun sejak tanggal tes.', expires: 'Tanggal tes + 2 tahun' },
  { id: 'cv-id', name: 'CV (Indonesia) / daftar riwayat hidup', plans: ['BI', 'OJK'] },
  { id: 'cv-en', name: 'CV akademik (Inggris)', plans: ['ETH', 'UM', 'LPDP'] },
  { id: 'cv-ats', name: 'CV ATS industri', plans: ['Swasta'] },
  { id: 'ml', name: 'Motivation letter / statement of purpose', plans: ['ETH', 'UM'] },
  { id: 'rec1', name: 'Surat rekomendasi 1 (akademik)', plans: ['ETH', 'LPDP'] },
  { id: 'rec2', name: 'Surat rekomendasi 2', plans: ['ETH', 'LPDP'] },
  { id: 'esop-prop', name: 'ESOP: thesis pre-proposal', plans: ['ETH'] },
  { id: 'lpdp-essay', name: 'Esai LPDP (kontribusi & rencana studi)', plans: ['LPDP'] },
  { id: 'loa', name: 'LoA unconditional', plans: ['LPDP'] },
  { id: 'foto', name: 'Pas foto formal terbaru', plans: ['BI', 'OJK', 'ETH', 'UM'] },
  { id: 'cert', name: 'Sertifikat pendukung (DataCamp, lomba, BU, GSA, magang BI)', plans: ['BI', 'OJK', 'Swasta', 'LPDP'] },
  { id: 'skck', name: 'SKCK / surat sehat (jika diminta pada tahap tertentu)', plans: ['BI', 'OJK'], note: 'Hanya jika diminta pengumuman resmi.' },
  { id: 'porto', name: 'Portofolio GitHub + demo TA', plans: ['Swasta', 'ETH'] },
]

const STATES: { id: DocState; label: string; cls: string }[] = [
  { id: 'belum', label: 'Belum', cls: 'b-belum' },
  { id: 'proses', label: 'Proses', cls: 'b-perkiraan' },
  { id: 'siap', label: 'Siap', cls: 'b-resmi' },
  { id: 'perlu-update', label: 'Perlu update', cls: 'b-tinggi' },
]
const PLANS = ['BI', 'OJK', 'ETH', 'UM', 'LPDP', 'IELTS', 'Swasta']

function upd(id: string, p: Partial<DocStatus>) {
  setState((s) => ({ ...s, docs: { ...s.docs, [id]: { ...(s.docs[id] ?? { state: 'belum' as DocState }), ...p } } }))
}

export function docSummary(docs: Record<string, DocStatus>) {
  const counts: Record<DocState, number> = { belum: 0, proses: 0, siap: 0, 'perlu-update': 0 }
  MASTER_DOCS.forEach((d) => { counts[docs[d.id]?.state ?? 'belum'] += 1 })
  const expiring = MASTER_DOCS.filter((d) => { const e = docs[d.id]?.expiry; return e && daysBetween(todayISO(), e) <= 180 })
  return { counts, expiring, total: MASTER_DOCS.length }
}

export default function DocumentsPage() {
  const docs = useStore((s) => s.docs)
  const [plan, setPlan] = useState('Semua')
  const [st, setSt] = useState<'all' | DocState>('all')
  const sum = docSummary(docs)
  const list = MASTER_DOCS.filter((d) => (plan === 'Semua' || d.plans.includes(plan)) && (st === 'all' || (docs[d.id]?.state ?? 'belum') === st))

  return (
    <div>
      <PageHead id="documents" title="Document Checklist" sub="Daftar induk dokumen lintas rencana. Status, tanggal kedaluwarsa, dan catatan tersimpan di browser. Checklist khusus tiap seleksi tetap ada di halaman Plan masing-masing." />
      <div className="grid g4 mb">
        {STATES.map((s) => (
          <Card key={s.id}><div className="stat"><div className="v num">{sum.counts[s.id]}</div><div className="l"><span className={`badge ${s.cls}`}>{s.label}</span></div></div></Card>
        ))}
      </div>
      {sum.expiring.length > 0 && (
        <div className="callout warn mb">Kedaluwarsa ≤ 6 bulan: {sum.expiring.map((d) => `${d.name} (${fmtDate(docs[d.id]!.expiry!)})`).join(', ')}</div>
      )}
      <div className="row mb">
        <select value={plan} onChange={(e) => setPlan(e.target.value)}>{['Semua', ...PLANS].map((p) => <option key={p}>{p}</option>)}</select>
        <select value={st} onChange={(e) => setSt(e.target.value as typeof st)}>
          <option value="all">Semua status</option>{STATES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
        </select>
        <span className="small muted">{list.length} dokumen</span>
      </div>
      <Card>
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead><tr><th>Dokumen</th><th>Dipakai untuk</th><th>Status</th><th>Kedaluwarsa</th><th>Catatan</th></tr></thead>
            <tbody>
              {list.map((d) => {
                const cur = docs[d.id] ?? { state: 'belum' as DocState }
                const exp = cur.expiry ? daysBetween(todayISO(), cur.expiry) : null
                return (
                  <tr key={d.id}>
                    <td><b>{d.name}</b>{d.note && <div className="tiny muted">{d.note}</div>}</td>
                    <td className="small">{d.plans.join(', ')}</td>
                    <td>
                      <select value={cur.state} onChange={(e) => upd(d.id, { state: e.target.value as DocState })}>
                        {STATES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                      </select>
                    </td>
                    <td>
                      <input type="date" value={cur.expiry ?? ''} onChange={(e) => upd(d.id, { expiry: e.target.value || undefined })} title={d.expires} />
                      {exp !== null && <div className={`tiny ${exp < 0 ? '' : 'muted'}`} style={exp < 180 ? { color: 'var(--bad)' } : undefined}>{exp < 0 ? 'Sudah kedaluwarsa' : `${exp} hari lagi`}</div>}
                    </td>
                    <td><input value={cur.note ?? ''} placeholder="lokasi file, nomor, dll." onChange={(e) => upd(d.id, { note: e.target.value })} /></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Card>
      <p className="small muted mt"><K k="rekomendasi" /> Simpan file asli di satu folder cloud dengan penamaan konsisten (mis. <code>2027-03_IELTS_Atha.pdf</code>) dan catat lokasinya di kolom catatan. Aplikasi ini tidak mengunggah file apa pun.</p>
    </div>
  )
}
