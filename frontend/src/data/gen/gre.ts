import type { Difficulty, Question } from '../types'
import { gcd, int, near, opts, pad, pick, seeded, shuffled } from './core'

/* GRE General Test practice: Quantitative Reasoning (generated, answers computed) and
   Verbal Reasoning text completion (original sentences). Not ETS material. */

const q = (id: string, topic: string, difficulty: Difficulty, prompt: string, o: { options: string[]; answer: number }, explanation: string, extra: Partial<Question> = {}): Question =>
  ({ id, bank: 'gre', topic, difficulty, prompt, options: o.options, answer: o.answer, explanation, ...extra })
const f = (v: number) => (Number.isInteger(v) ? String(v) : String(Math.round(v * 100) / 100))

const QC = ['Quantity A is greater.', 'Quantity B is greater.', 'The two quantities are equal.', 'The relationship cannot be determined from the information given.']
function comparison(): Question[] {
  const r = seeded(2101)
  const T = 'GRE Quant: quantitative comparison'
  return Array.from({ length: 80 }, (_, i) => {
    const id = `gen-gre-qc-${pad(i)}`
    const kind = i % 5
    let A = '', B = '', ans = 0, why = '', given = '', d: Difficulty = 'medium'
    if (kind === 0) {
      const p = pick(r, [15, 20, 25, 30, 40, 60]), x = int(r, 4, 20) * 10, qq = pick(r, [10, 20, 25, 50]), y = Math.round((p * x) / qq) + pick(r, [0, 0, 5, -5])
      const a = (p * x) / 100, b = (qq * y) / 100
      A = `${p}% of ${x}`; B = `${qq}% of ${y}`; ans = a > b ? 0 : a < b ? 1 : 2; why = `A = ${f(a)}, B = ${f(b)}.`; d = 'easy'
    } else if (kind === 1) {
      const a = int(r, 2, 9), b = a + int(r, 1, 6), c = int(r, 2, 9), e = c + int(r, 1, 6)
      const va = a / b, vb = c / e
      A = `${a}/${b}`; B = `${c}/${e}`; ans = Math.abs(va - vb) < 1e-9 ? 2 : va > vb ? 0 : 1; why = `Cross-multiply: ${a}×${e} = ${a * e} and ${c}×${b} = ${c * b}.`
    } else if (kind === 2) {
      const t = i % 3
      if (t === 0) { given = '0 < x < 1'; A = 'x²'; B = 'x'; ans = 1; why = 'For 0 < x < 1, squaring makes a number smaller, so x² < x.' }
      if (t === 1) { given = 'x > 1'; A = 'x²'; B = 'x'; ans = 0; why = 'For x > 1, x² > x.' }
      if (t === 2) { given = 'x ≠ 0'; A = 'x²'; B = 'x'; ans = 3; why = 'If x = 0.5, B is greater; if x = 2, A is greater; if x = −1, A is greater. No single answer.' }
      d = 'hard'
    } else if (kind === 3) {
      const set = Array.from({ length: 5 }, () => int(r, 1, 20)).sort((a, b) => a - b)
      const mean = set.reduce((a, b) => a + b, 0) / 5, median = set[2]
      given = `S = {${set.join(', ')}}`; A = 'The mean of S'; B = 'The median of S'; ans = Math.abs(mean - median) < 1e-9 ? 2 : mean > median ? 0 : 1; why = `Mean = ${f(mean)}, median = ${median}.`
    } else {
      const k = int(r, 2, 6), m = int(r, 1, 4), xv = int(r, 2, 9)
      given = `${k}x + ${m} = ${k * xv + m}`; A = 'x'; B = String(xv + pick(r, [-1, 0, 1])); const bv = Number(B); ans = xv > bv ? 0 : xv < bv ? 1 : 2; why = `Solve: x = (${k * xv + m} − ${m}) ÷ ${k} = ${xv}.`; d = 'easy'
    }
    const prompt = `${given ? `${given}\n\n` : ''}Quantity A: ${A}\nQuantity B: ${B}`
    return q(id, T, d, prompt, { options: QC, answer: ans }, why, { fixedOrder: true })
  })
}
function algebra(): Question[] {
  const r = seeded(2102)
  const T = 'GRE Quant: algebra'
  return Array.from({ length: 80 }, (_, i) => {
    const id = `gen-gre-alg-${pad(i)}`
    const kind = i % 4
    if (kind === 0) {
      const x = int(r, -6, 12), a = int(r, 2, 7), b = int(r, -10, 10), c = a * x + b
      return q(id, T, 'easy', `If ${a}x ${b >= 0 ? '+' : '−'} ${Math.abs(b)} = ${c}, what is the value of x?`, opts(r, String(x), [String(x + 1), String(x - 1), String(-x || 2), String(x + a), String(c - b)]), `${a}x = ${c - b}, so x = ${x}.`)
    }
    if (kind === 1) {
      const x = int(r, 1, 9), y = int(r, 1, 9), s = x + y, dd = x - y
      return q(id, T, 'medium', `If x + y = ${s} and x − y = ${dd}, what is the value of xy?`, opts(r, String(x * y), [String(s * dd), String(x * y + 2), String(Math.max(1, x * y - 3)), String(x + y)]), `Adding: 2x = ${s + dd}, so x = ${x} and y = ${y}. xy = ${x * y}.`)
    }
    if (kind === 2) {
      const p = int(r, -5, 6), qv = int(r, -5, 6), sum = p + qv, prod = p * qv
      return q(id, T, 'medium', `What is the sum of the roots of x² ${-sum >= 0 ? '+' : '−'} ${Math.abs(sum)}x ${prod >= 0 ? '+' : '−'} ${Math.abs(prod)} = 0?`, opts(r, String(sum), [String(-sum || 7), String(prod), String(sum + 2), String(sum - 3)]), `The roots are ${p} and ${qv}; their sum is ${sum} (which is −b/a).`)
    }
    const base = pick(r, [2, 3, 5]), a = int(r, 2, 6), b = int(r, 1, 4)
    return q(id, T, 'medium', `If ${base}^${a} × ${base}^${b} = ${base}^k, what is k?`, opts(r, String(a + b), [String(a * b), String(a - b || 9), String(a + b + 1), String(base * (a + b))]), `Multiplying powers with the same base adds exponents: ${a} + ${b} = ${a + b}.`)
  })
}
function arithmetic(): Question[] {
  const r = seeded(2103)
  const T = 'GRE Quant: arithmetic & percent'
  return Array.from({ length: 80 }, (_, i) => {
    const id = `gen-gre-ari-${pad(i)}`
    const kind = i % 4
    if (kind === 0) {
      const up = pick(r, [10, 20, 25, 50]), down = pick(r, [10, 20, 25, 50]), net = Math.round(((1 + up / 100) * (1 - down / 100) - 1) * 1000) / 10
      return q(id, T, 'medium', `A price increases by ${up}% and then decreases by ${down}%. What is the net percent change?`, opts(r, `${net >= 0 ? '+' : ''}${f(net)}%`, [`${up - down >= 0 ? '+' : ''}${up - down}%`, `${net >= 0 ? '−' : '+'}${f(Math.abs(net))}%`, `${f(net + 5)}%`, `${f(net - 5)}%`]), `Multiply factors: ${f(1 + up / 100)} × ${f(1 - down / 100)} = ${f((1 + up / 100) * (1 - down / 100))}, a change of ${f(net)}%.`)
    }
    if (kind === 1) {
      const dv = int(r, 3, 12), qv = int(r, 5, 40), rem = int(r, 0, dv - 1), N = dv * qv + rem
      return q(id, T, 'easy', `What is the remainder when ${N} is divided by ${dv}?`, opts(r, String(rem), shuffled(r, Array.from({ length: dv + 2 }, (_, k) => String(k)))), `${N} = ${dv} × ${qv} + ${rem}.`)
    }
    if (kind === 2) {
      const a = int(r, 2, 7), b = int(r, 2, 7), total = (a + b) * int(r, 3, 12), part = (total * a) / (a + b)
      return q(id, T, 'easy', `The ratio of red to blue marbles is ${a}:${b}. If there are ${total} marbles in all, how many are red?`, opts(r, f(part), near(r, part, a).map(f).concat([f(total * b / (a + b))])), `Red = ${total} × ${a}/${a + b} = ${f(part)}.`)
    }
    const nums = Array.from({ length: 4 }, () => int(r, 50, 95)), need = int(r, 70, 95), x = need * 5 - nums.reduce((a, b) => a + b, 0)
    return q(id, T, 'medium', `A student's first four test scores are ${nums.join(', ')}. What score on the fifth test gives an average of exactly ${need}?`, opts(r, String(x), near(r, x, 5).map(String)), `Needed total = 5 × ${need} = ${need * 5}. Fifth score = ${need * 5} − ${nums.reduce((a, b) => a + b, 0)} = ${x}.`)
  })
}
function choose(nn: number, k: number) { let v = 1; for (let i = 1; i <= k; i++) v = (v * (nn - k + i)) / i; return Math.round(v) }
function data(): Question[] {
  const r = seeded(2104)
  const T = 'GRE Quant: data analysis & probability'
  return Array.from({ length: 80 }, (_, i) => {
    const id = `gen-gre-data-${pad(i)}`
    const kind = i % 4
    if (kind === 0) {
      const red = int(r, 2, 8), blue = int(r, 2, 8), tot = red + blue, g = gcd(red, tot)
      return q(id, T, 'easy', `A bag has ${red} red and ${blue} blue chips. One chip is drawn at random. What is the probability it is red?`, opts(r, `${red / g}/${tot / g}`, [`${blue / gcd(blue, tot)}/${tot / gcd(blue, tot)}`, `${red}/${blue}`, `1/${tot}`, `1/2`, `${red + 1}/${tot}`, `${red}/${tot + 1}`]), `P(red) = ${red}/${tot} = ${red / g}/${tot / g}.`)
    }
    if (kind === 1) {
      const nn = int(r, 5, 10), k = int(r, 2, 3), v = choose(nn, k)
      return q(id, T, 'medium', `In how many ways can a committee of ${k} be chosen from ${nn} people?`, opts(r, String(v), [String(v * (k === 2 ? 2 : 6)), String(nn * k), String(v + nn), String(choose(nn, k + 1)), String(v + 1), String(v - 1)]), `Order does not matter: C(${nn},${k}) = ${v}.`)
    }
    if (kind === 2) {
      const set = shuffled(r, Array.from({ length: 30 }, (_, k) => k + 1)).slice(0, 7).sort((a, b) => a - b)
      return q(id, T, 'easy', `What is the median of ${shuffled(r, set).join(', ')}?`, opts(r, String(set[3]), [String(set[2]), String(set[4]), String(Math.round(set.reduce((a, b) => a + b, 0) / 7)), String(set[6] - set[0]), String(set[3] + 1)]), `Sorted: ${set.join(', ')}. The middle (4th) value is ${set[3]}.`)
    }
    const p1 = pick(r, [0.5, 0.4, 0.3, 0.6]), p2 = pick(r, [0.5, 0.2, 0.25, 0.8]), both = Math.round(p1 * p2 * 1000) / 1000
    return q(id, T, 'medium', `Events A and B are independent, with P(A) = ${p1} and P(B) = ${p2}. What is P(A and B)?`, opts(r, f(both), [f(p1 + p2 > 1 ? 1 : p1 + p2), f(Math.round((p1 + p2 - both) * 1000) / 1000), f(Math.abs(p1 - p2) || 0.15), f(both / 2)]), `Independent events: P(A and B) = ${p1} × ${p2} = ${f(both)}.`)
  })
}
const TRIPLES: [number, number, number][] = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [6, 8, 10], [9, 12, 15], [20, 21, 29]]
function geometry(): Question[] {
  const r = seeded(2105)
  const T = 'GRE Quant: geometry'
  return Array.from({ length: 80 }, (_, i) => {
    const id = `gen-gre-geo-${pad(i)}`
    const kind = i % 4
    if (kind === 0) {
      const [a, b, c] = pick(r, TRIPLES)
      return q(id, T, 'easy', `A right triangle has legs of length ${a} and ${b}. What is the length of the hypotenuse?`, opts(r, String(c), [String(a + b), String(c + 1), String(c - 2), String(Math.round(Math.sqrt(a * b)))]), `√(${a}² + ${b}²) = √${a * a + b * b} = ${c}.`)
    }
    if (kind === 1) {
      const rad = int(r, 2, 12)
      return q(id, T, 'easy', `What is the area of a circle with radius ${rad}?`, opts(r, `${rad * rad}π`, [`${2 * rad}π`, `${rad}π`, `${4 * rad * rad}π`, `${rad * rad * 2}π`]), `Area = πr² = ${rad * rad}π.`)
    }
    if (kind === 2) {
      const sides = int(r, 5, 12), sum = (sides - 2) * 180
      return q(id, T, 'medium', `What is the sum of the interior angles of a polygon with ${sides} sides?`, opts(r, `${sum}°`, [`${sides * 180}°`, `${sum - 180}°`, `${360}°`, `${sum + 180}°`]), `Sum = (n − 2) × 180° = ${sides - 2} × 180° = ${sum}°.`)
    }
    const w = int(r, 2, 12), h = int(r, 2, 12)
    return q(id, T, 'easy', `A rectangle is ${w} by ${h}. What is its perimeter?`, opts(r, String(2 * (w + h)), [String(w * h), String(w + h), String(4 * (w + h)), String(2 * (w + h) + 2)]), `Perimeter = 2(${w} + ${h}) = ${2 * (w + h)}.`)
  })
}

// Text completion: [sentence with ___, answer, distractors, explanation]
const TC: [string, string, string[], string][] = [
  ['Far from being ___, the report was praised for its brevity and focus.', 'verbose', ['concise', 'lucid', 'cogent'], '"Far from" signals a contrast with "brevity": verbose (wordy).'],
  ['Although the economist\'s forecasts were usually ___, this year she admitted the outlook was highly uncertain.', 'confident', ['tentative', 'hesitant', 'vague'], '"Although … admitted … uncertain" contrasts with a usual state of confidence.'],
  ['The committee\'s decision seemed ___: no one could explain why one proposal was chosen over another.', 'arbitrary', ['principled', 'transparent', 'deliberate'], 'No explanation for the choice suggests it was arbitrary.'],
  ['Because the data were ___, the researchers could not draw any firm conclusions.', 'inconclusive', ['decisive', 'abundant', 'reliable'], 'No firm conclusions follow from inconclusive data.'],
  ['His ___ manner put even nervous candidates at ease during the interview.', 'affable', ['brusque', 'aloof', 'curt'], 'Putting people at ease suggests a friendly, affable manner.'],
  ['The new policy was intended to ___ inflation, but prices continued to rise.', 'curb', ['fuel', 'ignore', 'measure'], '"Intended to … but prices continued to rise" means it was meant to restrain inflation.'],
  ['Critics found the plan ___, pointing out that its costs far exceeded any realistic benefit.', 'imprudent', ['sagacious', 'judicious', 'frugal'], 'Costs exceeding benefits make the plan unwise: imprudent.'],
  ['The scientist was known for her ___ approach, checking every measurement three times.', 'meticulous', ['careless', 'cursory', 'hasty'], 'Checking every measurement three times is meticulous.'],
  ['Once considered ___, the technology is now found in almost every household.', 'esoteric', ['ubiquitous', 'commonplace', 'mundane'], '"Once considered … now found in almost every household" contrasts rarity with ubiquity.'],
  ['The negotiator\'s ___ remarks only deepened the conflict between the two sides.', 'inflammatory', ['conciliatory', 'soothing', 'diplomatic'], 'Remarks that deepen a conflict are inflammatory.'],
  ['Despite his reputation for ___, the senator surprised everyone by compromising quickly.', 'intransigence', ['flexibility', 'pliancy', 'tact'], '"Despite … surprised … compromising" points to a reputation for stubbornness.'],
  ['The author\'s argument is ___: each claim follows logically from the one before.', 'coherent', ['disjointed', 'erratic', 'muddled'], 'Claims following logically from one another make the argument coherent.'],
  ['The museum\'s collection is remarkably ___, ranging from ancient pottery to digital art.', 'eclectic', ['narrow', 'uniform', 'homogeneous'], 'A range from pottery to digital art is eclectic.'],
  ['The startup\'s early success proved ___; within two years it had closed.', 'ephemeral', ['enduring', 'perennial', 'steadfast'], 'Success that disappears within two years is ephemeral.'],
  ['She gave a ___ summary, covering the main points in just two sentences.', 'succinct', ['rambling', 'protracted', 'digressive'], 'Two sentences for the main points is succinct.'],
  ['The evidence was ___ enough to convince even the most skeptical members of the jury.', 'compelling', ['flimsy', 'tenuous', 'spurious'], 'Evidence that convinces skeptics is compelling.'],
  ['Rather than ___ the problem, the manager addressed it openly at the next meeting.', 'conceal', ['expose', 'publicize', 'confront'], '"Rather than … addressed it openly" contrasts with hiding it.'],
  ['The professor\'s lectures were so ___ that students often struggled to stay awake.', 'soporific', ['riveting', 'stimulating', 'engrossing'], 'Lectures that make students sleepy are soporific.'],
  ['The treaty was meant to ___ tensions, yet border incidents continued for years.', 'allay', ['exacerbate', 'provoke', 'aggravate'], '"Meant to … yet incidents continued" means it was meant to reduce tensions.'],
  ['Her ___ for detail made her an excellent auditor.', 'penchant', ['aversion', 'disdain', 'indifference'], 'A liking for detail (penchant) suits an auditor.'],
  ['The once-thriving town became ___ after the mine closed and residents left.', 'desolate', ['bustling', 'prosperous', 'teeming'], 'A town abandoned by residents becomes desolate.'],
  ['Unlike his ___ predecessor, the new director rarely spoke at meetings.', 'garrulous', ['taciturn', 'reticent', 'laconic'], '"Unlike … rarely spoke" means the predecessor was talkative: garrulous.'],
  ['The findings ___ earlier studies, confirming that the effect is real.', 'corroborate', ['refute', 'undermine', 'contradict'], 'Confirming earlier results means corroborating them.'],
  ['The company\'s ___ spending left it with large reserves when the downturn came.', 'frugal', ['profligate', 'lavish', 'extravagant'], 'Large reserves come from frugal spending.'],
  ['His apology seemed ___, as he repeated the same mistake the next day.', 'insincere', ['heartfelt', 'genuine', 'earnest'], 'Repeating the mistake suggests the apology was insincere.'],
  ['The report offers a ___ account of the crisis, omitting no relevant detail.', 'comprehensive', ['cursory', 'superficial', 'partial'], 'Omitting nothing relevant makes it comprehensive.'],
  ['The candidate\'s answers were ___, avoiding every direct question.', 'evasive', ['forthright', 'candid', 'blunt'], 'Avoiding direct questions is evasive.'],
  ['Prices remained ___ throughout the year, barely changing from month to month.', 'stable', ['volatile', 'erratic', 'capricious'], 'Barely changing means stable.'],
  ['The architect\'s design was praised as ___, combining old and new styles in a fresh way.', 'innovative', ['derivative', 'hackneyed', 'trite'], 'Combining styles in a fresh way is innovative.'],
  ['The witness\'s account was ___, contradicting itself several times.', 'inconsistent', ['coherent', 'cogent', 'methodical'], 'Contradicting itself means inconsistent.'],
  ['Though the task seemed ___ at first, the team completed it in an afternoon.', 'daunting', ['trivial', 'facile', 'effortless'], '"Though … seemed … completed it in an afternoon" contrasts apparent difficulty with ease.'],
  ['The regulator issued a ___ warning, leaving banks no doubt about the new rules.', 'categorical', ['equivocal', 'ambiguous', 'oblique'], 'Leaving no doubt means the warning was categorical.'],
  ['The novel\'s plot is ___, with so many twists that readers lose track of the characters.', 'convoluted', ['straightforward', 'transparent', 'linear'], 'So many twists that readers get lost: convoluted.'],
  ['The CEO\'s ___ remarks about the merger fueled speculation among investors.', 'cryptic', ['explicit', 'unequivocal', 'forthright'], 'Remarks that fuel speculation are unclear: cryptic.'],
  ['The scholar\'s reputation rests on her ___ research, which others rarely find errors in.', 'rigorous', ['sloppy', 'slipshod', 'haphazard'], 'Research with few errors is rigorous.'],
  ['The government\'s response was ___, arriving only after the damage was done.', 'belated', ['prompt', 'timely', 'expeditious'], 'Arriving after the damage is belated.'],
  ['The scheme promised quick profits but proved ___, costing investors their savings.', 'ruinous', ['lucrative', 'profitable', 'remunerative'], 'Costing investors their savings is ruinous.'],
  ['The speaker\'s ___ tone suggested she did not take the criticism seriously.', 'flippant', ['solemn', 'grave', 'earnest'], 'Not taking criticism seriously suggests a flippant tone.'],
  ['The small firm managed to ___ its larger rivals by focusing on a single niche.', 'outmaneuver', ['emulate', 'capitulate to', 'defer to'], 'Beating larger rivals through focus is outmaneuvering them.'],
  ['Her claims, though ___, were never backed by any evidence.', 'plausible', ['absurd', 'preposterous', 'ludicrous'], '"Though … never backed by evidence" implies the claims sounded believable.'],
]
function verbal(): Question[] {
  const r = seeded(2106)
  return TC.map(([s, a, w, e], i) => q(`gen-gre-tc-${pad(i)}`, 'GRE Verbal: text completion', i % 3 === 0 ? 'hard' : 'medium', `Select the word that best completes the sentence.\n\n${s}`, opts(r, a, shuffled(r, w)), e))
}

export const GEN_GRE: Question[] = [...comparison(), ...algebra(), ...arithmetic(), ...data(), ...geometry(), ...verbal()]
