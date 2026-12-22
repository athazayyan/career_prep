import { useEffect, useRef, useState } from 'react'
import { BookOpen, ChevronDown } from 'lucide-react'
import { toggleCheck, useRoute, useStore } from '../store'
import type { StudyLesson, StudyModule as StudyModuleData } from '../data/study/types'

function AudioDrill({ text }: { text: string }) {
  const [playing, setPlaying] = useState(false)
  const supported = 'speechSynthesis' in window
  useEffect(() => {
    if (supported) return () => window.speechSynthesis.cancel()
  }, [supported])

  function toggleAudio() {
    if (playing) {
      window.speechSynthesis.cancel()
      setPlaying(false)
      return
    }
    const audio = new SpeechSynthesisUtterance(text)
    audio.lang = 'en-GB'
    audio.onend = audio.onerror = () => setPlaying(false)
    setPlaying(true)
    window.speechSynthesis.speak(audio)
  }

  return <div className="stack-sm">
    {supported ? <button type="button" onClick={toggleAudio}>{playing ? 'Stop audio' : 'Play practice audio'}</button> : <p className="small muted">This browser cannot play the generated audio. You can still read the transcript.</p>}
    <p className="small muted">This original script uses browser text-to-speech. Try one play before checking your answers.</p>
    <details className="study-reveal"><summary>Read the transcript</summary><p>{text}</p></details>
  </div>
}

function Lesson({ data, english }: { data: StudyLesson; english: boolean }) {
  return <article className="study-lesson">
    <h3>{data.title}</h3>
    <p className="study-goal">{data.goal}</p>
    <section>
      <h4>{english ? 'How it works' : 'Cara memahaminya'}</h4>
      {data.explanation.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
    </section>
    <section>
      <h4>{english ? 'Worked example' : 'Contoh yang dikerjakan'}</h4>
      <p className="study-preserve">{data.example}</p>
    </section>
    <section>
      <h4>{english ? 'Try it yourself' : 'Coba sendiri'}</h4>
      <p className="study-preserve">{data.practice}</p>
      {data.audio && <AudioDrill text={data.audio} />}
      <details className="study-reveal">
        <summary>{english ? 'Show the explanation' : 'Buka pembahasan'}</summary>
        <p className="study-preserve">{data.solution}</p>
      </details>
    </section>
    <p className="study-source">
      {english ? 'Reference' : 'Rujukan'} · <a href={data.source.url} target="_blank" rel="noreferrer">{data.source.title}</a>
    </p>
  </article>
}

export function StudyModule({ module }: { module: StudyModuleData }) {
  const route = useRoute()
  const selection = new URLSearchParams(route.split('?')[1]).get('study')
  const requestedIndex = module.lessons.findIndex((entry) => selection === `${module.id}:${entry.id}`)
  return <LessonPicker key={`${module.id}:${requestedIndex}`} data={module} requestedIndex={requestedIndex} />
}

function LessonPicker({ data, requestedIndex }: { data: StudyModuleData; requestedIndex: number }) {
  const [index, setIndex] = useState(Math.max(0, requestedIndex))
  const panel = useRef<HTMLDetailsElement>(null)
  useEffect(() => {
    if (requestedIndex < 0) return
    const frame = requestAnimationFrame(() => panel.current?.scrollIntoView({ block: 'start' }))
    return () => cancelAnimationFrame(frame)
  }, [requestedIndex])
  const completed = useStore((state) => state.checks)
  const english = data.subject === 'ielts'
  const current = data.lessons[index]
  const keyFor = (entry: StudyLesson) => `study:${data.id}:${entry.id}`
  const count = data.lessons.filter((entry) => completed[keyFor(entry)]).length
  const isComplete = completed[keyFor(current)] === true

  return <details ref={panel} className="study-module" open={requestedIndex >= 0 || undefined} lang={english ? 'en' : 'id'}>
    <summary>
      <BookOpen size={19} aria-hidden="true" />
      <span>
        <b>{data.title}</b>
        <small>{count}/{data.lessons.length} {english ? 'lessons complete' : 'pelajaran selesai'}</small>
      </span>
      <ChevronDown size={17} aria-hidden="true" />
    </summary>
    <div className="study-content">
      {data.lessons.length > 1 && (
        <label className="field">{english ? 'Choose a lesson' : 'Pilih pelajaran'}
          <select value={index} onChange={(event) => setIndex(Number(event.target.value))}>
            {data.lessons.map((entry, position) => <option key={entry.id} value={position}>{entry.title}{completed[keyFor(entry)] ? ' ✓' : ''}</option>)}
          </select>
        </label>
      )}
      <Lesson key={current.id} data={current} english={english} />
      <div className="row study-controls">
        <button type="button" aria-pressed={isComplete} className={isComplete ? 'on' : ''} onClick={() => toggleCheck(keyFor(current), !isComplete)}>
          {english ? (isComplete ? 'Completed' : 'Mark as complete') : (isComplete ? 'Sudah selesai' : 'Tandai selesai')}
        </button>
        {index + 1 < data.lessons.length && <button type="button" onClick={() => setIndex(index + 1)}>{english ? 'Next lesson' : 'Pelajaran berikutnya'}</button>}
      </div>
    </div>
  </details>
}
