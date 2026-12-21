import { useMemo, useState } from 'react'
import { reviewSrs, todayISO, useStore } from '../store'

export interface Card {
  id: string
  front: string
  back: string
  tag?: string
}

/** Flashcard deck with spaced repetition (SM-2 style). Due cards first, then up to `newPerSession` new cards. */
export function FlashDeck({ deckId, cards, newPerSession = 10 }: { deckId: string; cards: Card[]; newPerSession?: number }) {
  const srs = useStore((s) => s.srs)
  const [flipped, setFlipped] = useState(false)
  const [sessionDone, setSessionDone] = useState<string[]>([])
  const [newCount, setNewCount] = useState(0)
  const [tag, setTag] = useState<string>('Semua')
  const t = todayISO()
  const tags = useMemo(() => ['Semua', ...new Set(cards.map((c) => c.tag).filter(Boolean) as string[])], [cards])
  const pool = cards.filter((c) => tag === 'Semua' || c.tag === tag)
  const key = (c: Card) => `fc:${deckId}:${c.id}`
  const due = pool.filter((c) => srs[key(c)] && srs[key(c)].due <= t && !sessionDone.includes(c.id))
  const fresh = pool.filter((c) => !srs[key(c)] && !sessionDone.includes(c.id)).slice(0, Math.max(0, newPerSession - newCount))
  const queue = [...due, ...fresh]
  const cur = queue[0]
  const learned = cards.filter((c) => (srs[key(c)]?.interval ?? 0) >= 7).length

  const rate = (r: 0 | 1 | 2 | 3) => {
    if (!cur) return
    if (!srs[key(cur)]) setNewCount(newCount + 1)
    reviewSrs(key(cur), r)
    setSessionDone([...sessionDone, cur.id])
    setFlipped(false)
  }

  return (
    <div>
      <div className="spread mb">
        <div className="row">
          {tags.length > 2 && tags.map((x) => <button key={x} className={`sm ${tag === x ? 'on' : ''}`} onClick={() => setTag(x)}>{x}</button>)}
        </div>
        <span className="small muted num">Jatuh tempo: {due.length} · baru: {fresh.length} · dikuasai (interval ≥ 7 hari): {learned}/{cards.length}</span>
      </div>
      {cur ? (
        <>
          <div className="flash" onClick={() => setFlipped(!flipped)} role="button" tabIndex={0} onKeyDown={(e) => e.key === ' ' && setFlipped(!flipped)}>
            <div>
              <div style={{ fontWeight: 600 }}>{cur.front}</div>
              {flipped ? <div className="back" style={{ whiteSpace: 'pre-wrap' }}>{cur.back}</div> : <div className="tiny muted mt">klik untuk membalik</div>}
            </div>
          </div>
          {flipped && (
            <div className="row mt" style={{ justifyContent: 'center' }}>
              <button onClick={() => rate(0)}>Lupa</button>
              <button onClick={() => rate(1)}>Sulit</button>
              <button className="primary" onClick={() => rate(2)}>Bisa</button>
              <button onClick={() => rate(3)}>Mudah</button>
            </div>
          )}
        </>
      ) : (
        <div className="callout good">Sesi selesai untuk hari ini. Kartu berikutnya dijadwalkan otomatis (spaced repetition).
          {sessionDone.length > 0 && <button className="sm ghost" onClick={() => { setSessionDone([]); setNewCount(0) }}>Tambah kartu baru</button>}
        </div>
      )}
    </div>
  )
}
