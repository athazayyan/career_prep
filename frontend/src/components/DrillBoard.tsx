import { useMemo, useState } from 'react'
import { Check } from 'lucide-react'
import type { ProgramId } from '../data/programs'
import { drillIndex, PROGRAM_MATERI, type DrillPack } from '../data/drill'
import { shuffleOptions } from '../data/shuffle'
import { useStore } from '../store'
import { TryoutRunner } from './Tryout'

/** Latihan soal: Materi → Pembahasan → Paket of 20 questions, with the best score of each pack. */
export function DrillBoard({ program, initialMateri }: { program: ProgramId; initialMateri?: string }) {
  const index = drillIndex()
  const list = PROGRAM_MATERI[program].filter((m) => index.has(m))
  const [materi, setMateri] = useState(initialMateri && list.includes(initialMateri) ? initialMateri : list[0])
  const [running, setRunning] = useState<DrillPack | null>(null)
  const attempts = useStore((s) => s.attempts)
  const best = useMemo(() => {
    const m = new Map<string, number>()
    for (const a of attempts) if (a.bank.startsWith('drill:')) m.set(a.bank, Math.max(m.get(a.bank) ?? 0, a.score))
    return m
  }, [attempts])

  if (running) {
    return <TryoutRunner key={running.id} questions={running.questions.map(shuffleOptions)} bank={running.id} title={`${running.materi} · ${running.title}`}
      timeLimitSec={0} mode="practice" onExit={() => setRunning(null)} />
  }
  const groups = index.get(materi) ?? []
  const packs = groups.flatMap((g) => g.packs)
  const done = packs.filter((p) => best.has(p.id)).length

  return <div className="drill">
    <div className="filters drill-materi" role="group" aria-label="Materi">
      {list.map((m) => <button key={m} type="button" aria-pressed={m === materi} onClick={() => setMateri(m)}>{m}</button>)}
    </div>
    <p className="small muted drill-summary">{materi}: {groups.length} pembahasan · {packs.length} paket @ 20 soal · {done} paket sudah dikerjakan. Tanpa timer, pembahasan muncul setiap kali menjawab.</p>
    {groups.map((g) => <section key={g.pembahasan} className="drill-group" aria-label={g.pembahasan}>
      <div className="drill-group-head"><h3>{g.pembahasan}</h3><span className="small muted">{g.total} soal · {g.packs.length} paket</span></div>
      <div className="pack-grid">
        {g.packs.map((p) => {
          const b = best.get(p.id)
          return <button key={p.id} type="button" className={`pack ${b !== undefined ? 'done' : ''}`} onClick={() => setRunning(p)} aria-label={`${g.pembahasan} paket ${p.n}${b !== undefined ? `, terbaik ${b} dari ${p.questions.length}` : ''}`}>
            <b>Paket {p.n}</b>
            <span>{b !== undefined ? <><Check size={13} /> {b}/{p.questions.length}</> : `${p.questions.length} soal`}</span>
          </button>
        })}
      </div>
    </section>)}
  </div>
}
