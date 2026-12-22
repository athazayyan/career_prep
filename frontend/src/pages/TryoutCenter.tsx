import { StudyModule } from '../components/StudyModule'
import { CAREER_STUDY } from '../data/study/career'
import { useState } from 'react'
import { Card, K, PageHead, Tabs, useTab } from '../components/ui'
import { AttemptHistory, TryoutBuilder } from '../components/Tryout'
import { LineChart, SERIES } from '../components/Charts'
import { FlashDeck } from '../components/Flashcards'
import { BANKS, KNOW_CARDS } from '../data/banks'
import { daysBetween, fmtDate, addDays, useStore } from '../store'

export default function TryoutCenterPage() {
  const [tab, setTab] = useTab<'mulai' | 'ringkas' | 'kartu'>('mulai')
  const [bank, setBank] = useState('bi')
  const attempts = useStore((s) => s.attempts)
  const b = BANKS.find((x) => x.id === bank) ?? BANKS[0]

  const byBank = BANKS.map((bk) => {
    const as = attempts.filter((a) => a.bank === bk.id)
    const last = as[as.length - 1]
    const avg = as.length ? as.reduce((s, a) => s + a.score / a.total, 0) / as.length : null
    return { bk, n: as.length, last, avg }
  })
  const first = attempts.length ? attempts.map((a) => a.date.slice(0, 10)).sort()[0] : null
  const used = byBank.filter((x) => x.n > 0)
  const series = used.slice(0, 8).map((x, i) => ({
    name: x.bk.label,
    color: SERIES[BANKS.indexOf(x.bk) % SERIES.length] ?? SERIES[i],
    points: attempts.filter((a) => a.bank === x.bk.id).map((a) => ({ x: daysBetween(first!, a.date.slice(0, 10)), y: Math.round((a.score / a.total) * 100) })),
  }))

  return (
    <div>
      <PageHead id="tryout" title="Tryout Center" sub="Semua bank soal latihan di satu tempat. Semua soal adalah latihan buatan sendiri; tidak ada soal asli atau bocoran seleksi." />
      <div className="callout warn mb"><K k="latihan" /> Soal disusun mengikuti <b>jenis materi</b> yang disebut pengumuman resmi (mis. Potensi Dasar, Pengetahuan Umum/Kebanksentralan/Bahasa Inggris pada PCPM 41). Format, tingkat kesulitan, dan durasi tes asli dapat berbeda.</div>
      <StudyModule module={CAREER_STUDY.tryout} />
      <Tabs value={tab} onChange={setTab} tabs={[{ id: 'mulai', label: 'Mulai tryout' }, { id: 'ringkas', label: 'Ringkasan semua bank' }, { id: 'kartu', label: 'Flashcard BI/OJK' }]} />

      {tab === 'mulai' && (
        <div className="stack">
          <div className="row">
            <label className="small">Bank soal{' '}
              <select value={bank} onChange={(e) => setBank(e.target.value)}>
                {BANKS.map((x) => <option key={x.id} value={x.id}>{x.label} ({x.pool.length})</option>)}
              </select>
            </label>
          </div>
          <TryoutBuilder key={b.id} pool={b.pool} bank={b.id} title={b.label} defaultCount={b.count} secPerQ={b.secPerQ} />
          <Card title={`Riwayat: ${b.label}`}><AttemptHistory bank={b.id} /></Card>
        </div>
      )}

      {tab === 'ringkas' && (
        <div className="stack">
          <Card title="Tren akurasi per bank (%)">
            {series.length ? <LineChart series={series} yMax={100} xLabel="Hari sejak tryout pertama" xTicks={(x) => fmtDate(addDays(first!, x))} /> : <div className="empty">Belum ada tryout.</div>}
          </Card>
          <Card title="Ringkasan">
            <table>
              <thead><tr><th>Bank</th><th>Soal</th><th>Percobaan</th><th>Terakhir</th><th>Rata-rata</th></tr></thead>
              <tbody>
                {byBank.map(({ bk, n, last, avg }) => (
                  <tr key={bk.id} style={{ cursor: 'pointer' }} onClick={() => { setBank(bk.id); setTab('mulai') }}>
                    <td>{bk.label}</td><td className="num">{bk.pool.length}</td><td className="num">{n}</td>
                    <td className="num">{last ? `${last.score}/${last.total} · ${fmtDate(last.date.slice(0, 10))}` : '-'}</td>
                    <td className="num">{avg !== null ? `${Math.round(avg * 100)}%` : '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="small muted mt">Klik baris untuk membuka bank tersebut.</p>
          </Card>
        </div>
      )}

      {tab === 'kartu' && (
        <Card title="Flashcard konsep BI & OJK" right={<K k="latihan">Ringkasan konsep</K>}>
          <p className="small muted">Ringkasan konsep umum untuk hafalan cepat dengan spaced repetition. Untuk angka terkini (BI-Rate, target inflasi), selalu cek situs resmi BI/OJK.</p>
          <FlashDeck deckId="bi-ojk" cards={KNOW_CARDS} />
        </Card>
      )}
    </div>
  )
}
