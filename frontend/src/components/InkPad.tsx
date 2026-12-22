import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { Eraser, Undo2 } from 'lucide-react'
import { MAX_POINTS, PAPER_HEIGHT, PAPER_WIDTH, PEN_COLORS, saveStroke, undoStroke, type InkPoint, type Stroke } from '../notebook'

const labels = { graphite: 'Grafit', blue: 'Biru', red: 'Merah' }
type InkRecord = { id: string; value: Stroke }

function mark(ctx: CanvasRenderingContext2D, tool: Stroke['tool'], [x, y, pressure]: InkPoint, previous?: InkPoint) {
  const radius = tool === 'eraser' ? 13 : 0.8 + pressure * 0.19
  ctx.globalCompositeOperation = tool === 'eraser' ? 'destination-out' : 'source-over'
  if (previous) {
    ctx.lineWidth = radius * 2
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(previous[0], previous[1])
    ctx.lineTo(x, y)
    ctx.stroke()
  } else {
    ctx.beginPath()
    ctx.arc(x, y, radius, 0, 2 * Math.PI)
    ctx.fill()
  }
}

function setInk(ctx: CanvasRenderingContext2D, style: CSSStyleDeclaration, tool: Stroke['tool']) {
  const color = style.getPropertyValue('--ink-' + tool).trim() || '#000'
  ctx.strokeStyle = ctx.fillStyle = color
}

function drawStroke(ctx: CanvasRenderingContext2D, style: CSSStyleDeclaration, stroke: Stroke) {
  setInk(ctx, style, stroke.tool)
  stroke.points.forEach((point, i) => mark(ctx, stroke.tool, point, stroke.points[i - 1]))
}

export function InkPad({ noteId, strokes, theme }: { noteId: string; strokes: InkRecord[]; theme: 'light' | 'dark' }) {
  const [tool, setTool] = useState<Stroke['tool']>('graphite')
  const canvas = useRef<HTMLCanvasElement>(null)
  const active = useRef<{ pointerId: number; stroke: Stroke } | null>(null)
  const repaint = useRef<() => void>(() => {})

  function context(ink: Stroke['tool']) {
    const el = canvas.current
    const ctx = el?.getContext('2d')
    if (ctx && el) setInk(ctx, getComputedStyle(el), ink)
    return ctx
  }

  useEffect(() => {
    const el = canvas.current
    if (!el) return
    const render = () => {
      const dpr = Math.min(3, window.devicePixelRatio || 1)
      const width = Math.round(el.clientWidth * dpr)
      const height = Math.round(el.clientHeight * dpr)
      if (!width || !height) return
      if (width !== el.width) el.width = width
      if (height !== el.height) el.height = height
      const ctx = el.getContext('2d')
      if (!ctx) return
      ctx.setTransform(width / PAPER_WIDTH, 0, 0, height / PAPER_HEIGHT, 0, 0)
      ctx.clearRect(0, 0, PAPER_WIDTH, PAPER_HEIGHT)
      const style = getComputedStyle(el)
      for (const { value } of strokes) drawStroke(ctx, style, value)
      if (active.current) drawStroke(ctx, style, active.current.stroke)
    }
    repaint.current = render
    render()
    const observer = new ResizeObserver(render)
    observer.observe(el)
    return () => observer.disconnect()
  }, [strokes, theme])

  function sample(event: React.PointerEvent<HTMLCanvasElement> | globalThis.PointerEvent, bounds: DOMRect): InkPoint {
    const x = (event.clientX - bounds.left) * PAPER_WIDTH / bounds.width
    const y = (event.clientY - bounds.top) * PAPER_HEIGHT / bounds.height
    const pressure = event.pointerType === 'pen' ? Math.round(event.pressure * 10) : 5
    return [Math.round(Math.max(0, Math.min(PAPER_WIDTH, x))), Math.round(Math.max(0, Math.min(PAPER_HEIGHT, y))), Math.max(1, Math.min(10, pressure))]
  }

  function start(event: PointerEvent<HTMLCanvasElement>) {
    if (event.button !== 0 || (active.current && (event.pointerType !== 'pen' || active.current.pointerId === event.pointerId))) return
    if (active.current) {
      active.current = null
      repaint.current()
    }
    const point = sample(event, event.currentTarget.getBoundingClientRect())
    event.currentTarget.setPointerCapture(event.pointerId)
    active.current = { pointerId: event.pointerId, stroke: { tool, points: [point] } }
    const ctx = context(tool)
    if (ctx) mark(ctx, tool, point)
  }

  function move(event: PointerEvent<HTMLCanvasElement>) {
    const drawing = active.current
    if (!drawing || drawing.pointerId !== event.pointerId) return
    const { stroke } = drawing
    const ctx = context(stroke.tool)
    if (!ctx) return
    const bounds = event.currentTarget.getBoundingClientRect()
    const samples = event.nativeEvent.getCoalescedEvents?.()
    for (const item of samples?.length ? samples : [event]) {
      const next = sample(item, bounds)
      const last = stroke.points[stroke.points.length - 1]
      if (Math.hypot(next[0] - last[0], next[1] - last[1]) < 1.5) continue
      if (stroke.points.length >= MAX_POINTS) {
        stroke.points = stroke.points.filter((_, i) => i % 2 === 0 || i === MAX_POINTS - 1)
        repaint.current()
      }
      stroke.points.push(next)
      mark(ctx, stroke.tool, next, last)
    }
  }

  function finish(event: PointerEvent<HTMLCanvasElement>) {
    const drawing = active.current
    if (!drawing || drawing.pointerId !== event.pointerId) return
    if (event.type === 'pointerup') {
      move(event)
      active.current = null
      saveStroke(noteId, drawing.stroke)
    } else {
      active.current = null
      repaint.current()
    }
  }

  return <div className="ink-pad" data-ink-theme={theme}>
    <div className="ink-tools" aria-label="Alat tulis">
      {PEN_COLORS.map((color) => <button type="button" key={color} className="icon-btn ink-swatch" data-ink={color} aria-label={labels[color]} aria-pressed={tool === color} onClick={() => setTool(color)}><span /></button>)}
      <button type="button" className="icon-btn" aria-label="Penghapus" aria-pressed={tool === 'eraser'} title="Penghapus" onClick={() => setTool('eraser')}><Eraser size={18} /></button>
      <button type="button" className="icon-btn ink-undo" aria-label="Urungkan goresan" title="Urungkan goresan" disabled={!strokes.length} onClick={() => undoStroke(noteId, strokes[strokes.length - 1].id)}><Undo2 size={18} /></button>
    </div>
    <canvas ref={canvas} className="ink-paper" aria-label="Kertas tulis tangan" onPointerDown={start} onPointerMove={move} onPointerUp={finish} onPointerCancel={finish} onLostPointerCapture={finish} />
    <p className="tiny muted">Gunakan Apple Pencil, sentuhan, atau mouse.</p>
  </div>
}
