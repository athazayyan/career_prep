import type { ReactNode } from 'react'

/* Original flat drawings for the hub cards: bold ink outlines, a few solid colours,
   lines a little off-square so they read as drawn rather than generated. */

const K = '#181818', W = '#FFFDF8', O = '#FF5735', L = '#C1A0EC', Y = '#FFD34E', G = '#DEDEDE'

export type ArtName =
  | 'bi' | 'ojk' | 'lps' | 'telkom' | 's2' | 'industry'
  | 'ielts' | 'math' | 'leetcode' | 'courses' | 'technical' | 'econ'
  | 'tryout' | 'questions' | 'flashcards' | 'interview' | 'mistakes' | 'notes' | 'kosakata'
  | 'planner' | 'roadmap' | 'calendar' | 'scholarships' | 'documents' | 'applications'
  | 'analytics' | 'review' | 'readiness' | 'journal' | 'focus'

/** A gear outline with square teeth, slightly uneven so it does not look machined. */
function gear(cx: number, cy: number, r: number, teeth: number, depth: number) {
  const n = teeth * 4
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 + 0.12
    const rr = (i % 4 < 2 ? r + depth : r) + (i % 3 === 0 ? 0.8 : 0)
    return `${(cx + Math.cos(a) * rr).toFixed(1)} ${(cy + Math.sin(a) * rr).toFixed(1)}`
  })
  return `M${pts.join(' L')}Z`
}

const T = ({ x, y, size, children, fill = K }: { x: number; y: number; size: number; children: string; fill?: string }) =>
  <text x={x} y={y} fontSize={size} fontWeight={800} fill={fill} stroke="none" fontFamily="'Plus Jakarta Sans Variable', 'Plus Jakarta Sans', sans-serif" textAnchor="middle">{children}</text>

const ART: Record<ArtName, ReactNode> = {
  bi: <>
    <path d="M44 60 101 30l55 30z" fill={O} />
    <path d="M49 60h104l-1 9H50z" fill={W} />
    {[58, 80, 102, 124].map((x, i) => <path key={x} d={`M${x} 69h${14 + (i % 2)}l-1 39h-13z`} fill={W} />)}
    <path d="M42 108h117v9H43z" fill={W} />
    <path d="M35 117h131l1 9H34z" fill={W} />
    <circle cx="163" cy="92" r="15" fill={Y} /><path d="M157 92h12M163 86v12" />
  </>,
  ojk: <>
    <path d="M100 24c14 8 28 9 40 4 3 38-9 70-40 88-31-18-43-50-40-88 12 5 26 4 40-4z" fill={W} />
    <path d="m80 68 14 15 27-29" stroke={O} strokeWidth="7" />
    <circle cx="149" cy="96" r="17" fill={L} />
    <path d="m161 108 16 17" strokeWidth="7" />
  </>,
  lps: <>
    <path d="M58 60c4-24 22-36 43-36s38 13 42 36c-7-6-14-6-21 0-7-6-14-6-21 0-7-6-14-6-21 0-7-6-15-6-22 0z" fill={O} />
    <path d="M101 60v14" />
    <path d="M65 100c0-17 16-27 36-27s37 10 37 27-17 24-37 24-36-7-36-24z" fill={L} />
    <path d="M137 92c7-1 10 3 10 8s-4 9-10 8" fill={L} />
    <path d="m79 78 3-13 11 9" fill={L} />
    <path d="M93 81h16M74 121v6M90 123v5M114 123v5M128 120v6" />
    <circle cx="121" cy="92" r="2" fill={K} />
    <path d="M65 98c-6-3-9 1-7 5" />
  </>,
  telkom: <>
    <path d="m100 40-21 82h42z" fill={W} />
    <path d="M89 80h22M84 101h32M93 62l15 38M107 62 92 100" />
    <circle cx="100" cy="35" r="7" fill={Y} />
    <path d="M78 22c-9 8-9 20 0 28M122 22c9 8 9 20 0 28M66 12c-15 14-15 38 0 52M134 12c15 14 15 38 0 52" />
    <path d="M60 124q40-5 82 0" />
  </>,
  s2: <>
    <path d="M55 104h92l-1 17H56z" fill={L} />
    <path d="M62 88h79v16H63z" fill={W} />
    <path d="M58 72h79l-1 16H58z" fill={O} />
    <path d="M128 76v8M132 76v8" />
    <path d="M74 51v12c17 8 35 8 52 0V51" fill={K} />
    <path d="M100 28l47 15-47 16-47-16z" fill={K} />
    <path d="M147 43v21" /><circle cx="147" cy="68" r="5" fill={Y} />
  </>,
  industry: <>
    <path d="M57 36h87l-1 66H58z" fill={W} />
    <path d="M71 90V72h11v18zM89 90V60h11v30zM107 90V66h11v24zM125 90V48h11v42z" fill={O} />
    <path d="M71 90V72h11v18zM107 90V66h11v24z" fill={Y} />
    <path d="M43 102h115l-9 15H52z" fill={W} />
    <path d="M155 82h17v22c0 4-3 6-8 6h-1c-5 0-8-2-8-6z" fill={O} /><path d="M172 87c6 0 6 10 0 10" />
  </>,
  ielts: <>
    <path d="M48 32h66c8 0 11 4 11 11v30c0 7-3 11-11 11H69l-16 15V84h-5c-7 0-10-4-10-11V43c0-7 3-11 10-11z" fill={W} />
    <T x={81} y={69} size={28}>Aa</T>
    <path d="M100 74h52c7 0 10 3 10 10v22c0 7-3 10-10 10h-5v13l-13-13h-34c-7 0-10-3-10-10V84c0-7 3-10 10-10z" fill={O} />
    {[110, 125, 140].map((x) => <circle key={x} cx={x} cy="95" r="3.5" fill={W} strokeWidth="2.5" />)}
  </>,
  math: <>
    <path d="M49 30l88-5 6 92-88 4z" fill={W} />
    <path d="M65 106l65-3M65 106l-3-62" />
    <path d="M67 98c12-50 26-52 36-28s20 8 27-24" stroke={O} strokeWidth="4.5" />
    <path d="m138 114 32-52 11 7-32 51z" fill={L} />
    <path d="m138 114 11 6-12 8z" fill={W} />
    <path d="m170 62 4-7c2-3 6-3 9-1s3 6 2 9l-4 6z" fill={Y} />
  </>,
  leetcode: <>
    <path d="M43 32h114l-1 86H44z" fill={W} />
    <path d="M43 32h114v16H43z" fill={O} />
    {[54, 65, 76].map((x) => <circle key={x} cx={x} cy="40" r="3" fill={W} strokeWidth="2" />)}
    <path d="M73 70 60 83l13 13M127 70l13 13-13 13M108 66 92 101" strokeWidth="4" />
    <path d="M60 110h22" stroke={L} strokeWidth="5" />
  </>,
  courses: <>
    <path d="M100 46c-18-9-38-11-56-6v68c18-4 38-3 56 6z" fill={W} />
    <path d="M100 46c18-9 38-11 56-6v68c-18-4-38-3-56 6z" fill={W} />
    <path d="M100 46v68" />
    <path d="M57 59c10-2 21-1 31 3M57 73c10-2 21-1 31 3M57 87c10-2 21-1 31 3" strokeWidth="2.5" />
    <circle cx="128" cy="74" r="13" fill={Y} />
    <path d="M118 112v18l7-6 7 6v-19" fill={L} />
  </>,
  technical: <>
    <path d={gear(84, 76, 30, 9, 8)} fill={L} />
    <circle cx="84" cy="76" r="11" fill={W} />
    <path d={gear(140, 100, 17, 7, 6)} fill={O} />
    <circle cx="140" cy="100" r="6" fill={W} />
    <path d="M131 30h30l-1 30h-29z" fill={W} />
    <path d="m139 39 7 6-7 6M149 51h7" strokeWidth="2.5" />
  </>,
  econ: <>
    <path d="M40 34l89 2-2 84-88-2z" fill={W} />
    <path d="M54 102 74 84l18 9 25-36" stroke={O} strokeWidth="4.5" />
    <path d="M106 56h12v12" stroke={O} strokeWidth="4.5" />
    {[110, 98, 86, 74].map((y) => <g key={y}><path d={`M134 ${y}v8c0 4 8 6 17 6s17-2 17-6v-8`} fill={Y} /><ellipse cx="151" cy={y} rx="17" ry="6" fill={Y} /></g>)}
  </>,
  tryout: <>
    <path d="M118 36l46 6-9 80-45-6z" fill={W} />
    {[54, 72, 90].map((y, i) => <g key={y}><circle cx="128" cy={y} r="5" fill={i === 1 ? K : W} strokeWidth="2.5" /><path d={`M139 ${y + 1}h13`} strokeWidth="2.5" /></g>)}
    <path d="M86 32h14v12H86z" fill={W} />
    <circle cx="92" cy="82" r="38" fill={W} />
    <path d="M92 82V58M92 82l14 10" stroke={O} strokeWidth="5" />
    <path d="M92 48v4M92 112v4M58 82h4M122 82h4" />
    <circle cx="92" cy="82" r="4" fill={K} />
  </>,
  questions: <>
    <path d="M66 26l74 8-8 80-74-8z" fill={L} />
    <path d="M72 34l74 2-2 80-74-2z" fill={Y} />
    <path d="M60 42h76l1 80H61z" fill={W} />
    <T x={99} y={102} size={58} fill={O}>?</T>
  </>,
  flashcards: <>
    <path d="m44 46 70-14 13 66-70 14z" fill={Y} />
    <path d="m92 40 70 12-11 70-70-12z" fill={W} />
    <T x={122} y={96} size={34}>A</T>
    <path d="M58 124c12 10 30 10 40-2" stroke={O} strokeWidth="4" />
    <path d="m92 116 7 6-9 3" stroke={O} strokeWidth="4" />
  </>,
  interview: <>
    <path d="M42 126c0-24 12-38 32-38s32 14 32 38z" fill={O} />
    <circle cx="74" cy="68" r="16" fill={W} />
    <path d="M98 126c0-22 11-34 30-34s30 12 30 34z" fill={L} />
    <circle cx="128" cy="74" r="15" fill={W} />
    <path d="M86 20h46c6 0 9 3 9 9v14c0 6-3 9-9 9h-20l-10 9v-9H86c-6 0-9-3-9-9V29c0-6 3-9 9-9z" fill={W} />
    {[97, 109, 121].map((x) => <circle key={x} cx={x} cy="36" r="2.5" fill={K} stroke="none" />)}
  </>,
  mistakes: <>
    <path d="M46 28l78 4-4 92-78-4z" fill={W} />
    <path d="M60 52h46M58 76h46M56 100h46" strokeWidth="2.5" />
    <path d="m108 44 10 10m0-10-10 10" stroke={O} strokeWidth="4" />
    <path d="m104 72 5 6 11-12" stroke={O} strokeWidth="4" />
    <path d="m126 98 32-26 16 20-32 26z" fill={L} />
    <path d="m126 98 16 20-6 5c-4 3-9 2-12-2l-6-8c-3-4-2-9 2-12z" fill={W} />
  </>,
  notes: <>
    <path d="M56 26h84l-2 98H55z" fill={W} />
    {[38, 54, 70, 86, 102].map((y) => <path key={y} d={`M50 ${y}c-6 0-6 8 0 8h10`} />)}
    <path d="M72 48h48M72 64h48M72 80h30" strokeWidth="2.5" />
    <path d="m112 112 44-50 10 9-44 50z" fill={Y} />
    <path d="m112 112 10 9-14 5z" fill={W} />
    <path d="m156 62 5-6c3-3 7-3 10 0s3 7 0 10l-5 5z" fill={O} />
  </>,
  kosakata: <>
    <path d="m34 40 70-14 10 60-70 14z" fill={Y} />
    <T x={70} y={68} size={22}>abc</T>
    <path d="M86 58h86l-1 64H87z" fill={W} />
    <path d="M98 78h50M98 94h62M98 108h34" strokeWidth="2.5" />
    <path d="M156 58h12v14l-6-5-6 5z" fill={O} />
  </>,
  planner: <>
    <path d="M58 30h86l-2 94H57z" fill={W} />
    <path d="M84 22h34v16H84z" fill={G} />
    {[56, 78, 100].map((y, i) => <g key={y}><path d={`M70 ${y - 7}h13v13H70z`} fill={i < 2 ? L : W} />{i < 2 && <path d={`m72 ${y} 4 4 8-10`} stroke={O} strokeWidth="3.5" />}<path d={`M92 ${y}h38`} strokeWidth="2.5" /></g>)}
  </>,
  roadmap: <>
    <path d="M36 128c20-26 70-10 74-36s-46-20-30-48c8-14 30-18 46-18" strokeWidth="20" />
    <path d="M36 128c20-26 70-10 74-36s-46-20-30-48c8-14 30-18 46-18" stroke={W} strokeWidth="13" />
    <path d="M36 128c20-26 70-10 74-36s-46-20-30-48c8-14 30-18 46-18" strokeWidth="2" strokeDasharray="6 8" />
    <path d="M140 40V10" /><path d="M140 10h28l-7 8 7 8h-28z" fill={O} />
    <circle cx="160" cy="104" r="10" fill={L} /><circle cx="48" cy="58" r="6" fill={L} />
  </>,
  calendar: <>
    <path d="M44 34h112l-1 88H45z" fill={W} />
    <path d="M44 34h112v20H44z" fill={O} />
    <path d="M70 26v16M130 26v16" strokeWidth="4" />
    {[0, 1, 2, 3].map((c) => [0, 1, 2].map((r) => <path key={`${c}${r}`} d={`M${60 + c * 22} ${68 + r * 18}h8`} strokeWidth="3" />))}
    <circle cx="108" cy="86" r="11" fill={L} fillOpacity=".7" />
  </>,
  scholarships: <>
    <path d="m74 18 22 50-14 6-22-50zM126 18l-22 50 14 6 22-50z" fill={L} />
    <path d="m74 18 14 32M126 18l-14 32" strokeWidth="2" />
    <circle cx="100" cy="92" r="32" fill={Y} />
    <circle cx="100" cy="92" r="21" fill={W} />
    <path d="m100 78 4 9 10 1-8 6 3 10-9-6-9 6 3-10-8-6 10-1z" fill={O} strokeWidth="2.5" />
  </>,
  documents: <>
    <path d="M60 30h54l-1 50H60z" fill={W} />
    <path d="M84 24h56l-2 52H84z" fill={W} />
    <path d="M94 38h34M94 50h30" strokeWidth="2.5" />
    <path d="M40 58h44l8 10h68l-4 56H44z" fill={L} />
    <path d="M88 96h30" strokeWidth="3" />
  </>,
  applications: <>
    <path d="M50 74h66l-2 48H51z" fill={Y} />
    <path d="m50 74 33 26 33-26" />
    <path d="m112 52 58-30-22 62-14-16-14 12 2-20z" fill={W} />
    <path d="m134 68 36-46" />
    <path d="M58 54c16-16 32-20 46-14" stroke={O} strokeWidth="3.5" strokeDasharray="5 8" />
  </>,
  analytics: <>
    <path d="M40 28h120l-2 92H41z" fill={W} />
    <path d="M60 104V78h14v26zM86 104V58h14v46zM112 104V70h14v34zM138 104V42h12v62z" fill={L} />
    <path d="M86 104V58h14v46zM138 104V42h12v62z" fill={Y} />
    <path d="M52 104h104" />
  </>,
  review: <>
    <path d="M30 48h140v40H30z" fill={W} />
    {[50, 70, 90, 110, 130, 150].map((x) => <path key={x} d={`M${x} 48v40`} strokeWidth="2" />)}
    {[40, 60, 80].map((x) => <path key={x} d={`m${x - 5} 68 4 4 7-9`} stroke={O} strokeWidth="3" />)}
    <circle cx="118" cy="68" r="26" fill={Y} fillOpacity=".55" strokeWidth="5" />
    <path d="m137 87 22 24" strokeWidth="9" />
  </>,
  readiness: <>
    <path d="M44 108a56 56 0 0 1 28-48l14 24a28 28 0 0 0-14 24z" fill={G} />
    <path d="M72 60a56 56 0 0 1 56 0l-14 24a28 28 0 0 0-28 0z" fill={Y} />
    <path d="M128 60a56 56 0 0 1 28 48h-28a28 28 0 0 0-14-24z" fill={O} />
    <path d="M100 108 132 70" strokeWidth="5" />
    <circle cx="100" cy="108" r="9" fill={W} />
    <path d="M40 120h120" />
  </>,
  journal: <>
    <path d="M100 30v84" strokeWidth="4" />
    <path d="M52 44h96" strokeWidth="4" />
    <path d="m52 44-16 40M52 44l16 40M148 44l-16 34M148 44l16 34" strokeWidth="2" />
    <path d="M30 84h44c-2 12-10 18-22 18s-20-6-22-18z" fill={W} />
    <path d="M126 78h44c-2 12-10 18-22 18s-20-6-22-18z" fill={L} />
    <path d="M76 126c4-10 14-14 24-14s20 4 24 14z" fill={O} />
    <circle cx="100" cy="28" r="6" fill={Y} />
  </>,
  focus: <>
    <circle cx="92" cy="76" r="46" fill={W} />
    <circle cx="92" cy="76" r="32" fill={O} />
    <circle cx="92" cy="76" r="18" fill={W} />
    <circle cx="92" cy="76" r="6" fill={K} />
    <path d="M94 74 158 22" strokeWidth="4" />
    <path d="m150 20 14-10 4 6-6 12-10 2z" fill={Y} />
  </>,
}

export function Art({ name }: { name: ArtName }) {
  return <svg className="art" viewBox="0 0 200 140" aria-hidden="true" focusable="false">
    <g fill="none" stroke={K} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">{ART[name]}</g>
  </svg>
}
