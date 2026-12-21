import { useRef, useState } from 'react'
import { Cloud, CloudOff, Download, LogIn, RefreshCw, Smartphone, Upload } from 'lucide-react'
import { Card, K, PageHead, toast } from '../components/ui'
import { PriorityPicker, SourceList, sourceStatus } from '../components/workspace'
import {
  addDays, BACKUP_KEY, DEFAULT_PROFILE, DEFAULT_TARGETS, defaultState, exportJSON, fmtDate, importJSON, replaceState, setState, todayISO, uid, useStore,
  type Profile, type Target,
} from '../store'
import { PATHWAYS, SOURCE_GROUPS } from '../data/pathways'
import { chooseLocalOnly, enableServer, fetchServerState, flush, pull, useSync } from '../sync'
import { installApp, usePwa } from '../pwa'
import { daysSinceExport } from '../today'

const setSettings = (p: Partial<ReturnType<typeof defaultState>['settings']>) => setState((s) => ({ ...s, settings: { ...s.settings, ...p } }))

/* ------------------------------------------------------------------ */
/* Profile                                                             */
/* ------------------------------------------------------------------ */

export function ProfilePage() {
  const profile = useStore((s) => s.settings.profile)
  const [f, setF] = useState<Profile>(profile)
  const dirty = JSON.stringify(f) !== JSON.stringify(profile)
  const field = (k: keyof Profile, label: string, opts: { area?: boolean; type?: string } = {}) => (
    <label className="field">{label}
      {opts.area
        ? <textarea rows={k === 'highlights' ? 5 : 3} value={String(f[k])} onChange={(e) => setF({ ...f, [k]: e.target.value })} />
        : <input type={opts.type ?? 'text'} step={opts.type === 'number' ? 0.01 : undefined} value={String(f[k])} onChange={(e) => setF({ ...f, [k]: opts.type === 'number' ? Number(e.target.value) : e.target.value })} />}
    </label>
  )
  return (
    <div>
      <PageHead title="Personal Profile" sub="Dipakai untuk sapaan, menu profil, dan sebagai rujukan saat menulis jawaban wawancara, CV, dan motivation letter." />
      <Card>
        <div className="grid g2">
          {field('name', 'Nama lengkap')}
          {field('shortName', 'Nama panggilan (untuk sapaan)')}
          {field('program', 'Program studi & kampus')}
          <div className="grid g2">{field('gpa', 'IPK', { type: 'number' })}{field('graduation', 'Perkiraan lulus', { type: 'date' })}</div>
        </div>
        <div className="stack mt">
          {field('thesis', 'Topik tugas akhir', { area: true })}
          {field('skills', 'Keterampilan (pisahkan dengan koma)', { area: true })}
          {field('highlights', 'Pencapaian & pengalaman (satu per baris)', { area: true })}
        </div>
        <div className="row mt">
          <button className="primary" disabled={!dirty} onClick={() => { setSettings({ profile: f }); toast('Profil disimpan') }}>Simpan</button>
          <button className="ghost" disabled={!dirty} onClick={() => setF(profile)}>Batalkan perubahan</button>
          <span style={{ flex: 1 }} />
          <button className="sm ghost" onClick={() => setF(DEFAULT_PROFILE)}>Isi dengan data awal</button>
        </div>
      </Card>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Goals & preferences                                                 */
/* ------------------------------------------------------------------ */

function TargetsEditor() {
  const targets = useStore((s) => s.settings.targets)
  const [rows, setRows] = useState<Target[]>(targets)
  const dirty = JSON.stringify(rows) !== JSON.stringify(targets)
  const put = (i: number, p: Partial<Target>) => setRows(rows.map((x, j) => (j === i ? { ...x, ...p } : x)))
  return (
    <div className="stack">
      <div style={{ overflowX: 'auto' }}>
        <table className="small">
          <thead><tr><th>Label</th><th>Tanggal</th><th>Jenis</th><th /></tr></thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.id}>
                <td style={{ minWidth: 260 }}><input style={{ width: '100%' }} value={r.label} onChange={(e) => put(i, { label: e.target.value })} /></td>
                <td><input type="date" value={r.date} onChange={(e) => put(i, { date: e.target.value })} /></td>
                <td><select value={r.kind} onChange={(e) => put(i, { kind: e.target.value as Target['kind'] })}><option value="resmi">Resmi</option><option value="perkiraan">Perkiraan</option><option value="pribadi">Pribadi</option></select></td>
                <td><button className="sm ghost danger" onClick={() => setRows(rows.filter((_, j) => j !== i))} aria-label="Hapus">×</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="row">
        <button className="sm" onClick={() => setRows([...rows, { id: uid(), label: '', date: addDays(todayISO(), 30), kind: 'pribadi' }])}>+ Tambah target</button>
        <button className="sm ghost" onClick={() => setRows(DEFAULT_TARGETS)}>Kembalikan default</button>
        <span style={{ flex: 1 }} />
        <button className="sm primary" disabled={!dirty} onClick={() => { setSettings({ targets: rows.filter((r) => r.label.trim() && r.date) }); toast('Target disimpan') }}>Simpan target</button>
      </div>
      <p className="tiny faint">Ubah jenis "perkiraan" menjadi "resmi" hanya setelah ada pengumuman resmi. Target muncul di Overview dan Important Deadlines.</p>
    </div>
  )
}

export function GoalsPage() {
  const st = useStore((s) => s.settings)
  return (
    <div>
      <PageHead title="Goals & Preferences" sub="Prioritas jalur, beban belajar harian, target skor, dan tanggal penting. Semua angka di Overview, My Day, dan Readiness mengikuti pengaturan ini." />
      <div className="grid g2">
        <Card title="Prioritas jalur">
          <p className="small muted" style={{ marginTop: 0 }}>A = prioritas tertinggi. Huruf ditukar otomatis agar tetap unik. Urutan sidebar dan Overview mengikuti prioritas ini.</p>
          <table className="small"><tbody>{PATHWAYS.map((p) => <tr key={p.id}><td><span className="dot" style={{ ['--c' as string]: p.color, marginRight: 8 }} />{p.name}</td><td style={{ width: 1 }}><PriorityPicker id={p.id} /></td></tr>)}</tbody></table>
        </Card>
        <Card title="Belajar harian">
          <div className="stack">
            <label className="field">Mode jam belajar per hari
              <div className="seg">{([2, 4, 6] as const).map((m) => <button key={m} className={st.hoursMode === m ? 'on' : ''} onClick={() => setSettings({ hoursMode: m })}>{m} jam</button>)}</div>
            </label>
            <label className="field">Mulai hari (blok pertama di My Day)<input type="time" value={st.dayStart} onChange={(e) => e.target.value && setSettings({ dayStart: e.target.value })} /></label>
            <label className="field">Tanggal mulai roadmap 90 hari (Senin)<input type="date" value={st.roadmapStart} onChange={(e) => e.target.value && setSettings({ roadmapStart: e.target.value })} /></label>
          </div>
        </Card>
        <Card title="Target skor & verifikasi">
          <div className="stack">
            <label className="field">Target IELTS overall
              <select value={st.ieltsTarget} onChange={(e) => setSettings({ ieltsTarget: Number(e.target.value) })}>{[6, 6.5, 7, 7.5, 8].map((v) => <option key={v} value={v}>{v.toFixed(1)}</option>)}</select>
            </label>
            <p className="tiny faint" style={{ margin: 0 }}>Syarat bahasa ETH dan UM ada di halaman jalur masing-masing (tab Requirements / Academic Requirements).</p>
            <label className="field">Sumber dianggap perlu dicek ulang setelah (hari)<input type="number" min={7} max={365} value={st.freshnessDays} onChange={(e) => setSettings({ freshnessDays: Math.max(7, Number(e.target.value) || 60) })} /></label>
          </div>
        </Card>
      </div>
      <Card title="Target & tanggal penting" className="mt" right={<K k="perkiraan">tandai jenisnya</K>}><TargetsEditor /></Card>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Sources                                                             */
/* ------------------------------------------------------------------ */

export function SourcesPage() {
  const s = useStore((st) => st)
  const all = SOURCE_GROUPS.flatMap((g) => g.keys)
  const stale = all.filter((k) => sourceStatus(s, k).stale).length
  return (
    <div>
      <PageHead title="Sources & Verification" sub="Semua sumber yang dipakai aplikasi, dengan tanggal terakhir dicek. Fakta yang berubah (jadwal, syarat, biaya) harus dicek ulang ke sumbernya sebelum Anda bertindak." />
      <div className="grid g3 mb">
        <div className="kpi"><div className="l">Total sumber</div><div className="v">{all.length}</div></div>
        <div className="kpi"><div className="l">Perlu dicek ulang</div><div className="v">{stale}</div><div className="s">lebih dari {s.settings.freshnessDays} hari</div></div>
        <div className="kpi"><div className="l">Pengecekan awal</div><div className="v" style={{ fontSize: '1.1rem' }}>{fmtDate('2026-12-21')}</div><div className="s">saat konten aplikasi disusun</div></div>
      </div>
      <div className="callout small mb"><b>Cara pakai.</b> Buka tautan, bandingkan dengan isi di aplikasi, lalu klik "Sudah dicek". Jika isinya berubah, catat di catatan halaman terkait dan perbarui target di Goals. Label: <K k="resmi" /> dari situs resmi, <K k="historis" /> data angkatan sebelumnya, <K k="perkiraan" /> pola yang belum diumumkan.</div>
      <div className="stack">{SOURCE_GROUPS.map((g) => <SourceList key={g.label} keys={g.keys} title={g.label} />)}</div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Backup & sync                                                       */
/* ------------------------------------------------------------------ */

function download(name: string, data: unknown) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }))
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 2000)
}

export function BackupPage() {
  const sync = useSync()
  const pwa = usePwa()
  const fileRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const age = daysSinceExport()
  const server = sync.mode === 'synced' || sync.mode === 'syncing' || sync.mode === 'offline'
  let lastExport: string | null = null
  try { lastExport = localStorage.getItem(BACKUP_KEY) } catch { /* ignore */ }

  const run = async (f: () => Promise<void>) => { setBusy(true); try { await f() } catch (e) { toast(e instanceof Error ? e.message : 'Gagal') } setBusy(false) }

  return (
    <div>
      <PageHead title="Backup & Restore" sub="Status sinkronisasi ke server PostgreSQL, ekspor/impor JSON, dan instalasi sebagai aplikasi (PWA)." />
      <div className="grid g2">
        <Card title="Sinkronisasi server" right={server ? <span className="badge b-resmi"><Cloud size={12} /> Terhubung</span> : <span className="badge b-perkiraan"><CloudOff size={12} /> {sync.mode === 'local' ? 'Lokal saja' : sync.mode}</span>}>
          <table className="small"><tbody>
            <tr><td>Status</td><td>{({ checking: 'Menghubungkan', synced: 'Tersinkron', syncing: 'Menyinkronkan', offline: 'Offline (perubahan diantrekan)', local: 'Tidak memakai server', auth: 'Perlu login' } as const)[sync.mode]}</td></tr>
            <tr><td>Perubahan menunggu</td><td className="num">{sync.pending}</td></tr>
            <tr><td>Sinkron terakhir</td><td className="num">{sync.lastSync ? new Date(sync.lastSync).toLocaleString('id-ID') : '–'}</td></tr>
            {sync.error && <tr><td>Galat terakhir</td><td className="faint">{sync.error}</td></tr>}
          </tbody></table>
          <div className="row mt">
            {server && <button className="sm" disabled={busy} onClick={() => run(async () => { await flush(); await pull(); toast('Sinkron selesai') })}><RefreshCw size={13} /> Sinkron sekarang</button>}
            {server && <button className="sm" disabled={busy} onClick={() => run(async () => { const r = await fetchServerState(); download(`atha-server-${todayISO()}.json`, r.state); toast(`${r.rows} entri diunduh dari server`) })}><Download size={13} /> Unduh salinan server</button>}
            {sync.mode === 'local' && <button className="sm primary" onClick={enableServer}><LogIn size={13} /> Hubungkan ke server</button>}
            {server && <button className="sm ghost" onClick={() => { if (confirm('Berhenti memakai server di perangkat ini? Data lokal tetap ada, tetapi perubahan berikutnya tidak dikirim ke server.')) chooseLocalOnly() }}>Pakai lokal saja</button>}

          </div>
          <p className="tiny faint mt">Aplikasi menyimpan salinan di browser (bisa dipakai offline) dan mengirim setiap perubahan ke server saat online. Jika dua perangkat mengubah item yang sama, perubahan yang terakhir tersimpan yang dipakai.</p>
        </Card>

        <Card title="Ekspor & impor JSON">
          <p className="small" style={{ marginTop: 0 }}>Ekspor terakhir dari perangkat ini: <b>{lastExport ? `${fmtDate(lastExport.slice(0, 10))} (${age} hari lalu)` : 'belum pernah'}</b></p>
          {!server && (age == null || age > 14) && <div className="callout warn small mb">Data hanya ada di browser ini. Ekspor minimal tiap 2 minggu, atau hubungkan ke server.</div>}
          <div className="row">
            <button className="primary" onClick={() => { exportJSON(); toast('File ekspor diunduh') }}><Download size={14} /> Ekspor JSON</button>
            <button onClick={() => fileRef.current?.click()}><Upload size={14} /> Impor JSON</button>
            <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={async (e) => {
              const f = e.target.files?.[0]
              if (!f) return
              if (!confirm(`Impor akan MENGGANTI semua data saat ini${server ? ' (termasuk di server)' : ''}. Lanjutkan?`)) { e.target.value = ''; return }
              try { toast(await importJSON(f)) } catch (err) { toast(err instanceof Error ? err.message : 'Gagal impor') }
              e.target.value = ''
            }} />
          </div>
          <p className="tiny faint mt">File ekspor berisi seluruh progres, catatan, dan draf. Simpan di tempat aman. Ekspor versi lama (v1) tetap bisa diimpor; checklist matematika lama otomatis menjadi level mastery.</p>
          <hr />
          <p className="small" style={{ margin: 0 }}><b>Backup server.</b> Di mesin server, jalankan:</p>
          <pre className="small">pg_dump -Fc career_hub &gt; career_hub-$(date +%F).dump</pre>
        </Card>

        <Card title="Install sebagai aplikasi">
          {pwa.installed ? <p className="small">Aplikasi sudah terpasang di perangkat ini.</p> : pwa.canInstall ? (
            <button className="primary" onClick={() => void installApp()}><Smartphone size={14} /> Install ATHA</button>
          ) : (
            <p className="small muted" style={{ margin: 0 }}>Tombol install muncul jika browser mendukungnya (Chrome/Edge di desktop dan Android). Di iPhone/iPad: Safari → Share → Add to Home Screen. Service worker hanya aktif pada build produksi (<code>npm run build && npm start</code>), dan butuh HTTPS kecuali di localhost.</p>
          )}
          <p className="tiny faint mt">Setelah terpasang, tampilan dan materi tetap bisa dibuka offline. Perubahan saat offline diantrekan dan dikirim saat koneksi kembali.</p>
        </Card>

        <Card title="Reset">
          <p className="small muted" style={{ marginTop: 0 }}>Menghapus semua progres, catatan, dan skor{server ? ' di perangkat ini dan di server' : ''}. Ekspor dulu jika perlu.</p>
          <button className="danger" onClick={() => {
            if (confirm('Hapus SEMUA progres, catatan, dan skor?') && confirm('Yakin? Tindakan ini tidak dapat dibatalkan.')) { replaceState(defaultState()); toast('Data direset') }
          }}>Reset semua data</button>
        </Card>
      </div>
    </div>
  )
}
