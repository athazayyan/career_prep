import { useRef, useState } from 'react'

/* Categorical slots follow the validated reference palette (fixed order, never cycled).
   Colors come from CSS variables so light/dark steps swap with the theme. */
export const SERIES = ['var(--s1)', 'var(--s2)', 'var(--s3)', 'var(--s4)', 'var(--s5)', 'var(--s6)', 'var(--s7)', 'var(--s8)']

interface Pt { x: number; y: number; label?: string }
interface Series { name: string; points: Pt[]; color?: string }

function niceMax(v: number) {
  if (v <= 0) return 1
  const p = Math.pow(10, Math.floor(Math.log10(v)))
  const n = v / p
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p
}

export function LineChart({ series, yMax, yMin = 0, xLabel, yFmt = (v: number) => String(v), height = 220, xTicks }: {
  series: Series[]; yMax?: number; yMin?: number; xLabel?: string; yFmt?: (v: number) => string; height?: number; xTicks?: (x: number) => string
}) {
  const [hover, setHover] = useState<number | null>(null)
  const [table, setTable] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const W = 560, H = height, L = 40, R = 12, T = 10, B = 30
  const xs = [...new Set(series.flatMap((s) => s.points.map((p) => p.x)))].sort((a, b) => a - b)
  if (!xs.length) return <div className="empty">Belum ada data.</div>
  const maxY = yMax ?? niceMax(Math.max(...series.flatMap((s) => s.points.map((p) => p.y))))
  const x0 = xs[0], x1 = xs[xs.length - 1]
  const sx = (x: number) => L + (x1 === x0 ? (W - L - R) / 2 : ((x - x0) / (x1 - x0)) * (W - L - R))
  const sy = (y: number) => T + (1 - (y - yMin) / (maxY - yMin || 1)) * (H - T - B)
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => yMin + f * (maxY - yMin))
  const step = Math.max(1, Math.ceil(xs.length / 8))

  const onMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const r = (e.currentTarget as SVGSVGElement).getBoundingClientRect()
    const px = ((e.clientX - r.left) / r.width) * W
    let best = 0, bd = Infinity
    xs.forEach((x, i) => { const d = Math.abs(sx(x) - px); if (d < bd) { bd = d; best = i } })
    setHover(best)
  }

  const hx = hover !== null ? xs[hover] : null
  return (
    <div className="chart" ref={ref}>
      <div className="spread">
        {series.length >= 2 ? (
          <div className="legend">{series.map((s, i) => <span key={s.name}><i style={{ background: s.color ?? SERIES[i] }} />{s.name}</span>)}</div>
        ) : <span />}
        <button className="sm ghost" onClick={() => setTable(!table)}>{table ? 'Grafik' : 'Tabel'}</button>
      </div>
      {table ? (
        <table>
          <thead><tr><th>{xLabel ?? 'x'}</th>{series.map((s) => <th key={s.name}>{s.name}</th>)}</tr></thead>
          <tbody>
            {xs.map((x) => (
              <tr key={x}><td className="num">{xTicks ? xTicks(x) : x}</td>{series.map((s) => { const p = s.points.find((pp) => pp.x === x); return <td key={s.name} className="num">{p ? yFmt(p.y) : '-'}</td> })}</tr>
            ))}
          </tbody>
        </table>
      ) : (
        <svg viewBox={`0 0 ${W} ${H}`} onMouseMove={onMove} onMouseLeave={() => setHover(null)} role="img" aria-label="Grafik garis">
          {ticks.map((t) => (
            <g key={t}>
              <line x1={L} x2={W - R} y1={sy(t)} y2={sy(t)} stroke="var(--grid)" strokeWidth={1} />
              <text x={L - 6} y={sy(t) + 4} textAnchor="end" fontSize={10} fill="var(--text-2)" className="num">{yFmt(Math.round(t * 10) / 10)}</text>
            </g>
          ))}
          <line x1={L} x2={W - R} y1={H - B} y2={H - B} stroke="var(--axis)" />
          {xs.map((x, i) => i % step === 0 || i === xs.length - 1 ? (
            <text key={x} x={sx(x)} y={H - B + 16} textAnchor="middle" fontSize={10} fill="var(--text-2)">{xTicks ? xTicks(x) : x}</text>
          ) : null)}
          {hx !== null && <line x1={sx(hx)} x2={sx(hx)} y1={T} y2={H - B} stroke="var(--axis)" strokeDasharray="3 3" />}
          {series.map((s, i) => {
            const pts = [...s.points].sort((a, b) => a.x - b.x)
            const d = pts.map((p, j) => `${j ? 'L' : 'M'}${sx(p.x)},${sy(p.y)}`).join(' ')
            const c = s.color ?? SERIES[i]
            return (
              <g key={s.name}>
                <path d={d} fill="none" stroke={c} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
                {pts.map((p) => (
                  <circle key={p.x} cx={sx(p.x)} cy={sy(p.y)} r={hx === p.x ? 5 : 3.5} fill={c} stroke="var(--surface)" strokeWidth={2} />
                ))}
              </g>
            )
          })}
        </svg>
      )}
      {!table && hx !== null && (
        <div className="tt" style={{ left: `${Math.min(70, (sx(hx) / W) * 100)}%`, top: 4 }}>
          <div className="muted">{xLabel ? `${xLabel} ${xTicks ? xTicks(hx) : hx}` : hx}</div>
          {series.map((s, i) => {
            const p = s.points.find((pp) => pp.x === hx)
            return p ? (
              <div key={s.name}>
                <i style={{ display: 'inline-block', width: 8, height: 8, borderRadius: 2, background: s.color ?? SERIES[i], marginRight: 5 }} />
                {s.name}: <b className="num">{yFmt(p.y)}</b>{p.label ? <span className="muted"> · {p.label}</span> : null}
              </div>
            ) : null
          })}
        </div>
      )}
    </div>
  )
}

/** Stacked vertical bars. data: [{label, values: {seriesName: number}}] */
export function StackedBars({ data, keys, labels, colors, yFmt = (v: number) => String(v), height = 220 }: {
  data: { label: string; values: Record<string, number> }[]; keys: string[]; labels: Record<string, string>; colors?: Record<string, string>; yFmt?: (v: number) => string; height?: number
}) {
  const [hover, setHover] = useState<{ i: number; k: string } | null>(null)
  const [table, setTable] = useState(false)
  const W = 560, H = height, L = 40, R = 8, T = 10, B = 30
  const totals = data.map((d) => keys.reduce((s, k) => s + (d.values[k] ?? 0), 0))
  const maxY = niceMax(Math.max(1, ...totals))
  const bw = (W - L - R) / Math.max(1, data.length)
  const barW = Math.min(36, bw * 0.62)
  const sy = (v: number) => (v / maxY) * (H - T - B)
  const usedKeys = keys.filter((k) => data.some((d) => (d.values[k] ?? 0) > 0))
  const color = (k: string) => colors?.[k] ?? SERIES[keys.indexOf(k) % SERIES.length]
  if (!data.length) return <div className="empty">Belum ada data.</div>
  return (
    <div className="chart">
      <div className="spread">
        {usedKeys.length >= 2 ? (
          <div className="legend">{usedKeys.map((k) => <span key={k}><i style={{ background: color(k) }} />{labels[k] ?? k}</span>)}</div>
        ) : <span />}
        <button className="sm ghost" onClick={() => setTable(!table)}>{table ? 'Grafik' : 'Tabel'}</button>
      </div>
      {table ? (
        <table>
          <thead><tr><th>Periode</th>{usedKeys.map((k) => <th key={k}>{labels[k] ?? k}</th>)}<th>Total</th></tr></thead>
          <tbody>{data.map((d, i) => <tr key={d.label}><td>{d.label}</td>{usedKeys.map((k) => <td key={k} className="num">{yFmt(d.values[k] ?? 0)}</td>)}<td className="num"><b>{yFmt(totals[i])}</b></td></tr>)}</tbody>
        </table>
      ) : (
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Grafik batang bertumpuk" onMouseLeave={() => setHover(null)}>
          {[0, 0.25, 0.5, 0.75, 1].map((f) => (
            <g key={f}>
              <line x1={L} x2={W - R} y1={H - B - f * (H - T - B)} y2={H - B - f * (H - T - B)} stroke="var(--grid)" />
              <text x={L - 6} y={H - B - f * (H - T - B) + 4} textAnchor="end" fontSize={10} fill="var(--text-2)">{yFmt(Math.round(f * maxY * 10) / 10)}</text>
            </g>
          ))}
          {data.map((d, i) => {
            let acc = 0
            const cx = L + bw * i + bw / 2
            const segs = usedKeys.filter((k) => (d.values[k] ?? 0) > 0)
            return (
              <g key={d.label}>
                {segs.map((k, j) => {
                  const v = d.values[k] ?? 0
                  const h = sy(v)
                  const y = H - B - sy(acc) - h
                  acc += v
                  const isTop = j === segs.length - 1
                  const gap = j > 0 ? 2 : 0
                  return (
                    <path
                      key={k}
                      d={isTop ? roundTop(cx - barW / 2, y, barW, Math.max(0, h - gap), 4) : `M${cx - barW / 2},${y}h${barW}v${Math.max(0, h - gap)}h${-barW}Z`}
                      fill={color(k)}
                      opacity={hover && !(hover.i === i && hover.k === k) ? 0.55 : 1}
                      onMouseEnter={() => setHover({ i, k })}
                    />
                  )
                })}
                <rect x={L + bw * i} y={T} width={bw} height={H - T - B} fill="transparent" onMouseEnter={() => !hover || hover.i !== i ? setHover({ i, k: segs[segs.length - 1] ?? '' }) : null} style={{ pointerEvents: segs.length ? 'none' : 'auto' }} />
                <text x={cx} y={H - B + 16} textAnchor="middle" fontSize={10} fill="var(--text-2)">{d.label}</text>
              </g>
            )
          })}
          <line x1={L} x2={W - R} y1={H - B} y2={H - B} stroke="var(--axis)" />
        </svg>
      )}
      {!table && hover && hover.k && (
        <div className="tt" style={{ left: `${Math.min(70, ((L + bw * hover.i) / W) * 100)}%`, top: 4 }}>
          <div className="muted">{data[hover.i].label} · total {yFmt(totals[hover.i])}</div>
          <i style={{ display: 'inline-block', width: 8, height: 8, borderRadius: 2, background: color(hover.k), marginRight: 5 }} />
          {labels[hover.k] ?? hover.k}: <b className="num">{yFmt(data[hover.i].values[hover.k] ?? 0)}</b>
        </div>
      )}
    </div>
  )
}

function roundTop(x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, h, w / 2)
  return `M${x},${y + h}V${y + rr}Q${x},${y} ${x + rr},${y}H${x + w - rr}Q${x + w},${y} ${x + w},${y + rr}V${y + h}Z`
}

/** Horizontal bars for one measure (single series -> no legend). */
export function HBars({ rows, max = 100, fmt = (v: number) => `${Math.round(v)}%` }: { rows: { label: string; value: number; sub?: string }[]; max?: number; fmt?: (v: number) => string }) {
  if (!rows.length) return <div className="empty">Belum ada data.</div>
  return (
    <div>
      {rows.map((r) => (
        <div key={r.label} style={{ display: 'grid', gridTemplateColumns: 'minmax(110px, 30%) 1fr 60px', gap: 10, alignItems: 'center', margin: '6px 0' }} title={`${r.label}: ${fmt(r.value)}${r.sub ? ` (${r.sub})` : ''}`}>
          <span className="small" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.label}</span>
          <div style={{ height: 12, background: 'var(--surface-3)', borderRadius: 4 }}>
            <div style={{ width: `${Math.max(0, Math.min(100, (r.value / max) * 100))}%`, height: '100%', background: 'var(--s1)', borderRadius: '0 4px 4px 0' }} />
          </div>
          <span className="num small" style={{ textAlign: 'right' }}>{fmt(r.value)}</span>
        </div>
      ))}
    </div>
  )
}
