import { useState } from 'react'
import { Card, K, PageHead } from '../components/ui'
import { Kpi } from '../components/workspace'
import { FlashDeck, type Card as FCard } from '../components/Flashcards'
import { KNOW_CARDS } from '../data/banks'
import { IELTS_VOCAB } from '../data/ielts'
import { todayISO, useStore } from '../store'

const DECKS: { id: string; label: string; cards: FCard[]; note: string }[] = [
  { id: 'ielts-vocab', label: 'IELTS vocabulary', cards: IELTS_VOCAB, note: 'Kosakata akademik dan collocation untuk Writing/Speaking.' },
  { id: 'bi-ojk', label: 'Konsep BI & OJK', cards: KNOW_CARDS, note: 'Ringkasan konsep kebanksentralan dan sektor jasa keuangan. Angka terkini selalu cek situs resmi.' },
]

export default function FlashcardsPage() {
  const srs = useStore((s) => s.srs)
  const [deck, setDeck] = useState(DECKS[0].id)
  const t = todayISO()
  const stats = DECKS.map((d) => {
    const keys = d.cards.map((c) => `fc:${d.id}:${c.id}`)
    return { d, due: keys.filter((k) => srs[k] && srs[k].due <= t).length, fresh: keys.filter((k) => !srs[k]).length, learned: keys.filter((k) => (srs[k]?.interval ?? 0) >= 7).length }
  })
  const lcDue = Object.entries(srs).filter(([k, v]) => k.startsWith('lc:') && v.due <= t).length
  const cur = DECKS.find((d) => d.id === deck)!
  return (
    <div>
      <PageHead id="flashcards" title="Flashcards" sub="Semua dek kartu dengan spaced repetition (SM-2 sederhana). Kartu jatuh tempo muncul lebih dulu, lalu maksimal 10 kartu baru per sesi." />
      <div className="grid g3 mb">
        {stats.map(({ d, due, fresh, learned }) => (
          <button key={d.id} className={`kpi ${deck === d.id ? 'on' : ''}`} style={{ textAlign: 'left', display: 'block', minHeight: 0 }} onClick={() => setDeck(d.id)}>
            <div className="l">{d.label}</div>
            <div className="v">{due}<small> jatuh tempo</small></div>
            <div className="s">{fresh} baru · {learned}/{d.cards.length} dikuasai (interval ≥ 7 hari)</div>
          </button>
        ))}
        <Kpi label="LeetCode review" value={lcDue} unit="soal" sub="dijadwalkan di halaman LeetCode" href="/leetcode?tab=review" />
      </div>
      <Card title={cur.label} right={<K k="latihan">kartu buatan</K>}>
        <p className="small muted">{cur.note}</p>
        <FlashDeck key={cur.id} deckId={cur.id} cards={cur.cards} />
      </Card>
    </div>
  )
}
