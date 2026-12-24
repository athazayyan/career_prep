import { useEffect, useMemo, useRef, useState } from 'react'
import { Excalidraw, convertToExcalidrawElements, FONT_FAMILY, newElementWith, restoreElements, CaptureUpdateAction } from '@excalidraw/excalidraw'
import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types'
import '@excalidraw/excalidraw/index.css'
import { Maximize2, Minimize2 } from 'lucide-react'
import { canvasElements, hasCanvas, notebookStrokes, noteText, saveCanvas, type CanvasElement } from '../notebook'
import { useStore } from '../store'

/* One infinite canvas per note (Excalidraw, MIT): type text and draw with pen or mouse on the same page,
   zoom with ctrl/⌘ + scroll, pinch, or the + − buttons, and switch to full screen.
   Fonts are served from /excalidraw/ so nothing is fetched from a CDN and it works offline. */
declare global { interface Window { EXCALIDRAW_ASSET_PATH?: string | string[] } }
window.EXCALIDRAW_ASSET_PATH = '/excalidraw/'

type Scene = readonly CanvasElement[]

/** Excalidraw's font ids by name, reversed: 5 → "Excalifont". */
const FONT_NAME = Object.fromEntries(Object.entries(FONT_FAMILY).map(([name, id]) => [id, name])) as Record<number, string>
let measureCtx: CanvasRenderingContext2D | null = null
/** Width and height of a text block in its font, measured the way Excalidraw does (canvas measureText per line). */
function measureText(text: string, fontSize: number, fontFamily: number, lineHeight: number) {
  const name = FONT_NAME[fontFamily]
  if (!name || !document.fonts.check(`${fontSize}px "${name}"`)) return null
  measureCtx ??= document.createElement('canvas').getContext('2d')
  if (!measureCtx) return null
  measureCtx.font = `${fontSize}px "${name}"`
  const lines = text.split('\n')
  return { width: Math.max(...lines.map((l) => measureCtx!.measureText(l).width)), height: lines.length * fontSize * lineHeight }
}
const INK: Record<string, string> = { graphite: '#1e1e1e', blue: '#1971c2', red: '#e03131' }

/** Older notes kept plain text and handwriting separately; put both on the new canvas once. */
function fromLegacy(notes: Record<string, string>, id: string): CanvasElement[] {
  const text = noteText(notes, id).trim()
  const strokes = notebookStrokes(notes, id).map((s) => s.value).filter((s) => s.tool !== 'eraser')
  const out: CanvasElement[] = []
  let top = 0
  if (text) {
    const lines = text.split('\n').length
    out.push(...(convertToExcalidrawElements([{ type: 'text', x: 0, y: 0, text, fontSize: 20 }]) as unknown as CanvasElement[]))
    top = lines * 26 + 40
  }
  const ink = strokes.map((s, i) => {
    const [x0, y0] = s.points[0]
    return {
      type: 'freedraw', id: `legacy-ink-${i}`, x: x0, y: top + y0, strokeColor: INK[s.tool] ?? INK.graphite, strokeWidth: 2,
      points: s.points.map(([x, y]) => [x - x0, y - y0]), pressures: s.points.map(([, , p]) => p / 10), simulatePressure: false,
    }
  })
  if (ink.length) out.push(...(restoreElements(ink as never, null) as unknown as CanvasElement[]))
  return out
}

export default function NoteCanvas({ noteId }: { noteId: string }) {
  const notes = useStore((s) => s.notes)
  const theme = useStore((s) => s.theme)
  const [api, setApi] = useState<ExcalidrawImperativeAPI | null>(null)
  const [full, setFull] = useState(false)
  const wrap = useRef<HTMLDivElement>(null)
  /** Version of each element as last written to the store; anything newer in the store came from another device. */
  const savedRef = useRef(new Map<string, number>())
  const pendingRef = useRef<Scene | null>(null)
  const timerRef = useRef<number | undefined>(undefined)

  // The first scene: stored elements, or the old text and handwriting converted once.
  const [initial] = useState(() => {
    const stored = hasCanvas(notes, noteId) ? canvasElements(notes, noteId) : fromLegacy(notes, noteId)
    return restoreElements(stored as never, null) as unknown as CanvasElement[]
  })
  useEffect(() => {
    if (!hasCanvas(notes, noteId) && initial.length) saveCanvas(noteId, initial, [])
    for (const el of initial) savedRef.current.set(el.id, el.version)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const flush = () => {
    window.clearTimeout(timerRef.current)
    const scene = pendingRef.current
    if (!scene) return
    pendingRef.current = null
    const saved = savedRef.current
    const upserts: CanvasElement[] = []
    const removed: string[] = []
    const alive = new Set<string>()
    for (const el of scene) {
      if (el.isDeleted) { if (saved.has(el.id)) { removed.push(el.id); saved.delete(el.id) } continue }
      alive.add(el.id)
      if (saved.get(el.id) !== el.version) { upserts.push(el); saved.set(el.id, el.version) }
    }
    for (const id of [...saved.keys()]) if (!alive.has(id)) { removed.push(id); saved.delete(id) }
    saveCanvas(noteId, upserts, removed)
  }
  // Save a moment after drawing stops, and always when leaving the note.
  useEffect(() => () => flush(), []) // eslint-disable-line react-hooks/exhaustive-deps

  // Changes synced from another device: add or replace elements that are newer than what this page wrote.
  useEffect(() => {
    if (!api || pendingRef.current) return
    const stored = canvasElements(notes, noteId)
    const saved = savedRef.current
    const incoming = stored.filter((el) => (saved.get(el.id) ?? -1) < el.version)
    const storedIds = new Set(stored.map((el) => el.id))
    const gone = [...saved.keys()].filter((id) => !storedIds.has(id))
    if (!incoming.length && !gone.length) return
    const restored = restoreElements(incoming as never, null) as unknown as CanvasElement[]
    const byId = new Map(restored.map((el) => [el.id, el]))
    const current = api.getSceneElementsIncludingDeleted() as unknown as CanvasElement[]
    const merged = [...current.filter((el) => !gone.includes(el.id)).map((el) => byId.get(el.id) ?? el), ...restored.filter((el) => !current.some((c) => c.id === el.id))]
    for (const el of restored) saved.set(el.id, el.version)
    for (const id of gone) saved.delete(id)
    api.updateScene({ elements: merged as never, captureUpdate: CaptureUpdateAction.NEVER })
  }, [notes, api, noteId])

  // Text is measured with whatever font is ready at that moment; the handwriting font loads on first use,
  // so the first words can be sized with a fallback font and get cut off. Re-measure when fonts finish
  // loading and each time a text edit ends, and keep the corrected size.
  const fixText = () => {
    if (!api || api.getAppState().editingTextElement) return
    const scene = api.getSceneElementsIncludingDeleted()
    let changed = false
    const next = scene.map((el) => {
      if (el.type !== 'text' || el.isDeleted || el.containerId) return el
      const size = measureText(el.text, el.fontSize, el.fontFamily, el.lineHeight)
      if (!size || (Math.abs(size.width - el.width) < 1 && Math.abs(size.height - el.height) < 1)) return el
      changed = true
      const shift = el.textAlign === 'center' ? (el.width - size.width) / 2 : el.textAlign === 'right' ? el.width - size.width : 0
      return newElementWith(el, { x: el.x + shift, width: size.width, height: size.height })
    })
    if (changed) api.updateScene({ elements: next, captureUpdate: CaptureUpdateAction.NEVER })
  }
  const fixTextRef = useRef(fixText)
  useEffect(() => { fixTextRef.current = fixText })
  const editingRef = useRef(false)
  useEffect(() => {
    if (!api) return
    const refresh = () => fixTextRef.current()
    document.fonts.addEventListener('loadingdone', refresh)
    // Excalidraw has registered its fonts once the API exists; ask for them explicitly so the first measure is right.
    void Promise.all(['20px Excalifont', '20px Nunito', '20px "Comic Shanns"'].map((f) => document.fonts.load(f, 'Aa').catch(() => []))).then(refresh)
    const late = window.setTimeout(refresh, 1500)
    return () => { document.fonts.removeEventListener('loadingdone', refresh); window.clearTimeout(late) }
  }, [api])

  // Full screen: the real Fullscreen API where the browser has it, a fixed overlay otherwise (iPhone Safari).
  useEffect(() => {
    const on = () => { if (!document.fullscreenElement) setFull(false) }
    document.addEventListener('fullscreenchange', on)
    return () => document.removeEventListener('fullscreenchange', on)
  }, [])
  const toggleFull = () => {
    if (full) {
      setFull(false)
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => {})
    } else {
      setFull(true)
      void wrap.current?.requestFullscreen?.().catch(() => {})
    }
  }

  const ui = useMemo(() => ({
    canvasActions: { loadScene: false, saveToActiveFile: false, toggleTheme: null, changeViewBackgroundColor: true, export: { saveFileToDisk: true } },
    tools: { image: false },
  }), [])

  return <div ref={wrap} className={`note-canvas ${full ? 'full' : ''}`}>
    <Excalidraw
      excalidrawAPI={setApi}
      initialData={{ elements: initial as never, appState: { viewBackgroundColor: 'transparent' }, scrollToContent: true }}
      theme={theme === 'dark' ? 'dark' : 'light'}
      langCode="id-ID"
      UIOptions={ui}
      onChange={(elements, appState) => {
        const editing = !!appState.editingTextElement
        if (editingRef.current && !editing) window.setTimeout(() => fixTextRef.current(), 0)
        editingRef.current = editing
        pendingRef.current = elements as unknown as Scene
        window.clearTimeout(timerRef.current)
        timerRef.current = window.setTimeout(flush, 400)
      }}
      renderTopRightUI={() => <button type="button" className="note-canvas-full" onClick={toggleFull} aria-label={full ? 'Keluar dari layar penuh' : 'Layar penuh'} title={full ? 'Keluar dari layar penuh' : 'Layar penuh'}>
        {full ? <Minimize2 size={17} /> : <Maximize2 size={17} />}
      </button>}
    />
  </div>
}
