import type { Difficulty, Question } from '../types'
import { opts, pad, seeded, shuffled } from './core'

/* English for selection tests: Structure, Written Expression, Vocabulary, Reading.
   All items are original. Structure and Written Expression vary the nouns in each frame so one
   grammar point yields several items; the grammar being tested never changes with the noun. */

const q = (id: string, topic: string, difficulty: Difficulty, prompt: string, o: { options: string[]; answer: number }, explanation: string, extra: Partial<Question> = {}): Question =>
  ({ id, bank: 'eng', topic, difficulty, prompt, options: o.options, answer: o.answer, explanation, ...extra })

/* ------------------------------------------------------------------ */
/* Structure: choose the word or phrase that completes the sentence     */
/* ------------------------------------------------------------------ */
// {N} is replaced by each noun in `fill`; every noun keeps the sentence grammatical in the same way.
const STRUCTURE: { s: string; a: string; w: string[]; e: string; fill: string[]; d: Difficulty }[] = [
  { s: 'By the time the auditors arrived, the {N} ___ all the files.', a: 'had already sorted', w: ['already sort', 'have already sorted', 'is sorting'], e: 'An action finished before another past action takes the past perfect: had + past participle.', fill: ['staff', 'clerks', 'interns', 'analysts'], d: 'medium' },
  { s: 'The {N} ___ its decision on interest rates every month.', a: 'announces', w: ['announce', 'announcing', 'have announced'], e: 'A singular subject in the present simple takes the -s form: announces.', fill: ['board', 'committee', 'central bank', 'council'], d: 'easy' },
  { s: 'If the {N} had checked the data, the error ___ found earlier.', a: 'would have been', w: ['will be', 'would be', 'had been'], e: 'Third conditional: if + past perfect, would have + past participle.', fill: ['team', 'manager', 'auditor', 'supervisor'], d: 'hard' },
  { s: 'The new {N} ___ by the director last week.', a: 'was approved', w: ['approved', 'has approve', 'was approving'], e: 'The subject receives the action and the time is past: passive past simple, was approved.', fill: ['policy', 'budget', 'proposal', 'schedule'], d: 'easy' },
  { s: 'Neither the director nor the {N} ___ aware of the change.', a: 'were', w: ['was', 'is', 'be'], e: 'With neither…nor, the verb agrees with the nearer subject, which is plural here.', fill: ['analysts', 'tellers', 'engineers', 'auditors'], d: 'medium' },
  { s: 'Each of the {N} ___ a separate report.', a: 'submits', w: ['submit', 'are submitting', 'have submitted'], e: '"Each of" takes a singular verb.', fill: ['branches', 'divisions', 'regional offices', 'project teams'], d: 'medium' },
  { s: 'The {N} is ___ than it was last year.', a: 'more efficient', w: ['efficienter', 'most efficient', 'more efficiently'], e: 'Long adjectives form the comparative with "more": more efficient.', fill: ['payment system', 'reporting process', 'new branch', 'call centre'], d: 'easy' },
  { s: 'She has worked at the {N} ___ 2021.', a: 'since', w: ['for', 'during', 'from'], e: '"Since" introduces a starting point in time.', fill: ['bank', 'regulator', 'ministry', 'start-up'], d: 'easy' },
  { s: 'The {N} ___ for three years by the end of next month.', a: 'will have been running', w: ['will run', 'has run', 'is running'], e: 'Duration up to a point in the future: future perfect continuous.', fill: ['programme', 'project', 'pilot scheme', 'campaign'], d: 'hard' },
  { s: 'The report, ___ was published in May, covers all 38 provinces.', a: 'which', w: ['that', 'what', 'who'], e: 'A non-defining relative clause about a thing (set off by commas) uses "which", not "that".', fill: [], d: 'medium' },
  { s: 'The {N} recommended that the bank ___ its capital buffer.', a: 'increase', w: ['increases', 'increased', 'will increase'], e: 'After "recommend that", formal English uses the base form (subjunctive).', fill: ['regulator', 'committee', 'consultant', 'board'], d: 'hard' },
  { s: 'We need ___ information before the {N} can decide.', a: 'more', w: ['many', 'a few', 'several'], e: '"Information" is uncountable; "many", "a few" and "several" need countable nouns.', fill: ['board', 'committee', 'manager', 'panel'], d: 'easy' },
  { s: 'The {N} is aimed ___ reducing household debt.', a: 'at', w: ['to', 'for', 'on'], e: 'The fixed phrase is "aimed at + -ing".', fill: ['programme', 'new rule', 'campaign', 'policy'], d: 'medium' },
  { s: 'Hardly ___ the meeting started when the {N} went down.', a: 'had', w: ['did', 'has', 'was'], e: 'Inversion after "hardly": Hardly had + subject + past participle … when.', fill: ['network', 'server', 'power', 'website'], d: 'hard' },
  { s: 'The {N} avoided ___ the results before the official release.', a: 'publishing', w: ['to publish', 'publish', 'published'], e: '"Avoid" is followed by a gerund (-ing).', fill: ['agency', 'ministry', 'company', 'institute'], d: 'medium' },
  { s: 'The {N} decided ___ the deadline by two weeks.', a: 'to extend', w: ['extending', 'extend', 'extended'], e: '"Decide" is followed by a to-infinitive.', fill: ['committee', 'university', 'organiser', 'agency'], d: 'easy' },
  { s: 'Not only ___ prices rise, but wages also fell.', a: 'did', w: ['do', 'were', 'had'], e: 'Inversion after "not only" in the past simple uses "did" + base verb.', fill: [], d: 'hard' },
  { s: 'The {N} ___ the figures yesterday afternoon.', a: 'released', w: ['has released', 'releases', 'was release'], e: '"Yesterday afternoon" marks a finished past time: past simple.', fill: ['ministry', 'statistics office', 'central bank', 'company'], d: 'easy' },
  { s: 'Despite ___ late, the {N} finished the audit on time.', a: 'starting', w: ['it started', 'start', 'to start'], e: '"Despite" is followed by a noun or gerund, not a clause.', fill: ['team', 'firm', 'auditor', 'office'], d: 'medium' },
  { s: 'The {N} ___ more customers if it had opened earlier.', a: 'would have attracted', w: ['will attract', 'attracted', 'would attract'], e: 'Unreal past result: would have + past participle.', fill: ['shop', 'branch', 'café', 'kiosk'], d: 'hard' },
  { s: 'Exports rose sharply; ___, imports fell slightly.', a: 'meanwhile', w: ['because', 'so that', 'although'], e: '"Meanwhile" links two developments in the same period. The others need a full clause or show cause or contrast wrongly.', fill: [], d: 'medium' },
  { s: 'The {N} consists ___ five members.', a: 'of', w: ['in', 'from', 'with'], e: 'The fixed phrase is "consist of".', fill: ['panel', 'committee', 'board', 'team'], d: 'easy' },
  { s: 'Rarely ___ such a sharp drop in the index.', a: 'have analysts seen', w: ['analysts have seen', 'analysts seen', 'had seen analysts'], e: 'Negative adverbs at the start ("rarely") invert subject and auxiliary.', fill: [], d: 'hard' },
  { s: 'The {N}, as well as the staff, ___ satisfied with the result.', a: 'is', w: ['are', 'were', 'be'], e: '"As well as" does not make the subject plural; the verb follows the first noun (singular).', fill: ['manager', 'director', 'owner', 'chairman'], d: 'medium' },
  { s: 'It is essential that every {N} ___ the form before Friday.', a: 'sign', w: ['signs', 'signed', 'will sign'], e: '"It is essential that" takes the base form (subjunctive).', fill: ['applicant', 'employee', 'candidate', 'student'], d: 'hard' },
  { s: 'This is the ___ result the {N} has ever achieved.', a: 'best', w: ['better', 'most good', 'good'], e: 'With "ever" and "the", use the superlative: best.', fill: ['team', 'company', 'branch', 'school'], d: 'easy' },
  { s: 'The {N} is used to ___ long hours during the audit season.', a: 'working', w: ['work', 'worked', 'works'], e: '"Be used to" (be accustomed to) is followed by a gerund.', fill: ['team', 'auditor', 'accountant', 'staff'], d: 'medium' },
  { s: 'There ___ few complaints since the {N} was updated.', a: 'have been', w: ['has been', 'was', 'is'], e: '"Few complaints" is plural, and "since" calls for the present perfect: have been.', fill: ['app', 'system', 'website', 'service'], d: 'medium' },
  { s: 'The {N} had the IT team ___ the server.', a: 'repair', w: ['repaired', 'to repair', 'repairing'], e: 'Causative "have someone do something" uses the base verb.', fill: ['manager', 'director', 'owner', 'supervisor'], d: 'hard' },
  { s: 'The {N} spent ___ money on marketing than last year.', a: 'less', w: ['fewer', 'little', 'lesser'], e: '"Money" is uncountable, so use "less", not "fewer".', fill: ['company', 'start-up', 'bank', 'store'], d: 'medium' },
]
function structure(): Question[] {
  const r = seeded(901)
  const out: Question[] = []
  STRUCTURE.forEach((t) => {
    const fills = t.fill.length ? t.fill : ['']
    fills.forEach((f) => {
      const s = t.s.replace('{N}', f)
      out.push(q(`gen-structure-${pad(out.length)}`, 'Bahasa Inggris: structure', t.d, `Choose the answer that best completes the sentence.\n\n${s}`, opts(r, t.a, shuffled(r, t.w)), t.e))
    })
  })
  return out
}

/* ------------------------------------------------------------------ */
/* Written Expression: which underlined part must be changed?           */
/* ------------------------------------------------------------------ */
// parts[bad] is the error; fix explains the correct form.
const WE: { parts: [string, string, string, string]; bad: number; fix: string; fill: string[]; d: Difficulty }[] = [
  { parts: ['The {N} have', 'published', 'its annual report', 'last week.'], bad: 0, fix: 'Singular subject with a finished past time: "The {N} published …" (or "has" for the present perfect without "last week").', fill: ['bank', 'agency', 'ministry', 'institute'], d: 'medium' },
  { parts: ['Each of the {N}', 'are required', 'to submit', 'a monthly report.'], bad: 1, fix: '"Each of" is singular: "is required".', fill: ['branches', 'divisions', 'offices', 'units'], d: 'medium' },
  { parts: ['The {N} was', 'more faster', 'than the', 'old one.'], bad: 1, fix: 'Double comparative. Use "faster" alone.', fill: ['new system', 'second server', 'upgraded app', 'new process'], d: 'easy' },
  { parts: ['Despite of', 'the heavy rain,', 'the {N}', 'opened on time.'], bad: 0, fix: '"Despite" has no "of": "Despite the heavy rain" (or "In spite of").', fill: ['branch', 'office', 'market', 'exhibition'], d: 'easy' },
  { parts: ['The {N} discussed', 'about the budget', 'for almost', 'three hours.'], bad: 1, fix: '"Discuss" is transitive: "discussed the budget".', fill: ['committee', 'board', 'team', 'council'], d: 'medium' },
  { parts: ['Many', 'informations', 'were shared', 'with the {N}.'], bad: 1, fix: '"Information" is uncountable: "Much information was shared".', fill: ['public', 'press', 'investors', 'staff'], d: 'easy' },
  { parts: ['If the {N}', 'will raise', 'interest rates,', 'credit will slow.'], bad: 1, fix: 'First conditional: the if-clause takes the present simple, "raises".', fill: ['central bank', 'bank', 'lender', 'regulator'], d: 'medium' },
  { parts: ['The {N}', 'which I met', 'yesterday', 'is a data scientist.'], bad: 1, fix: 'For a person, use "who" (or "whom"): "who I met".', fill: ['woman', 'man', 'candidate', 'speaker'], d: 'medium' },
  { parts: ['She has been', 'working here', 'since', 'five years.'], bad: 2, fix: 'A length of time takes "for": "for five years".', fill: [], d: 'easy' },
  { parts: ['The {N} suggested', 'to postpone', 'the meeting', 'until Monday.'], bad: 1, fix: '"Suggest" is followed by a gerund: "suggested postponing".', fill: ['manager', 'director', 'chair', 'team leader'], d: 'medium' },
  { parts: ['Neither the analyst', 'or the manager', 'noticed', 'the {N}.'], bad: 1, fix: '"Neither" pairs with "nor".', fill: ['mistake', 'error', 'gap', 'delay'], d: 'easy' },
  { parts: ['The number of', '{N}', 'have increased', 'this year.'], bad: 2, fix: '"The number of" is singular: "has increased".', fill: ['digital transactions', 'new accounts', 'loan applications', 'online complaints'], d: 'hard' },
  { parts: ['The {N} is', 'one of the most', 'important factor', 'for growth.'], bad: 2, fix: '"One of the most" takes a plural noun: "important factors".', fill: ['exchange rate', 'interest rate', 'investment climate', 'labour market'], d: 'medium' },
  { parts: ['Prices', 'has risen', 'steadily', 'since {N}.'], bad: 1, fix: '"Prices" is plural: "have risen".', fill: ['January', 'March', 'the election', 'last year'], d: 'easy' },
  { parts: ['The {N}', 'was', 'very', 'interested to the offer.'], bad: 3, fix: 'The adjective "interested" takes "in": "interested in the offer".', fill: ['client', 'investor', 'buyer', 'customer'], d: 'medium' },
  { parts: ['Although', 'the {N} was small,', 'but', 'it was profitable.'], bad: 2, fix: 'Do not use "although" and "but" together; remove "but".', fill: ['company', 'branch', 'start-up', 'shop'], d: 'easy' },
  { parts: ['The data', 'was collected', 'from 34 provinces', 'and analyse carefully.'], bad: 3, fix: 'Parallel passive verbs: "and analysed carefully".', fill: [], d: 'hard' },
  { parts: ['He', 'did not', 'mentioned', 'the {N}.'], bad: 2, fix: 'After "did not", use the base verb: "mention".', fill: ['risk', 'deadline', 'budget', 'problem'], d: 'easy' },
  { parts: ['The {N}', 'must to', 'submit', 'the form today.'], bad: 1, fix: 'Modal verbs take the base form without "to": "must submit".', fill: ['applicant', 'candidate', 'student', 'employee'], d: 'easy' },
  { parts: ['A', 'informal survey', 'showed that', 'the {N} was popular.'], bad: 0, fix: 'Before a vowel sound, use "an": "An informal survey".', fill: ['new app', 'service', 'product', 'feature'], d: 'easy' },
  { parts: ['The {N}', 'is', 'enough large', 'for the event.'], bad: 2, fix: '"Enough" follows an adjective: "large enough".', fill: ['hall', 'room', 'venue', 'auditorium'], d: 'medium' },
  { parts: ['Customers', 'who pays', 'by QRIS', 'get a {N}.'], bad: 1, fix: '"Customers" is plural, so the relative clause verb is "pay".', fill: ['discount', 'voucher', 'cashback', 'receipt'], d: 'medium' },
  { parts: ['The {N} report', 'was', 'wrote', 'by two economists.'], bad: 2, fix: 'Passive voice needs the past participle: "was written".', fill: ['quarterly', 'annual', 'monthly', 'special'], d: 'easy' },
  { parts: ['The {N}', 'look forward', 'to meet', 'the new director.'], bad: 2, fix: '"Look forward to" is followed by a gerund: "to meeting".', fill: ['staff', 'employees', 'team members', 'interns'], d: 'hard' },
  { parts: ['Inflation', 'rose', 'sharp', 'in {N}.'], bad: 2, fix: 'A verb is modified by an adverb: "rose sharply".', fill: ['March', 'the third quarter', 'the region', 'urban areas'], d: 'easy' },
]
function writtenExpression(): Question[] {
  const out: Question[] = []
  WE.forEach((t) => {
    const fills = t.fill.length ? t.fill : ['']
    fills.forEach((f) => {
      const parts = t.parts.map((p) => p.replace('{N}', f))
      const L = 'ABCD'
      const sentence = parts.map((p, i) => `[${L[i]}] ${p}`).join(' ')
      out.push(q(`gen-we-${pad(out.length)}`, 'Bahasa Inggris: written expression', t.d, `Which underlined part must be changed for the sentence to be correct?\n\n${sentence}`,
        { options: parts, answer: t.bad }, t.fix.replace('{N}', f), { fixedOrder: true }))
    })
  })
  return out
}

/* ------------------------------------------------------------------ */
/* Vocabulary                                                           */
/* ------------------------------------------------------------------ */
const EN_SYN: [string, string, string?][] = [
  ['abundant', 'plentiful'], ['accurate', 'precise'], ['adequate', 'sufficient'], ['ambiguous', 'unclear'], ['anticipate', 'expect'], ['assess', 'evaluate', 'judge'],
  ['beneficial', 'advantageous'], ['coherent', 'logical'], ['comprehensive', 'thorough'], ['concise', 'brief'], ['constrain', 'restrict', 'limit'], ['crucial', 'essential', 'key'],
  ['decline', 'decrease', 'down'], ['diminish', 'reduce', 'down'], ['feasible', 'achievable'], ['fluctuate', 'vary'], ['implement', 'carry out'], ['inevitable', 'unavoidable'],
  ['mitigate', 'lessen', 'down'], ['obsolete', 'outdated'], ['prudent', 'cautious'], ['reluctant', 'unwilling'], ['robust', 'strong', 'up'], ['scrutinize', 'examine closely', 'judge'],
  ['substantial', 'considerable'], ['sustain', 'maintain'], ['volatile', 'unstable'], ['enhance', 'improve', 'up'], ['facilitate', 'make easier'], ['allocate', 'distribute'],
  ['deteriorate', 'worsen'], ['tentative', 'provisional'], ['surge', 'sharp increase'], ['curb', 'limit', 'limit'], ['bolster', 'strengthen', 'up'], ['resilient', 'quick to recover'],
  ['acquire', 'obtain'], ['adjacent', 'next to'], ['advocate', 'support publicly'], ['ample', 'more than enough'], ['arbitrary', 'random'], ['candid', 'frank'],
  ['comply', 'obey'], ['concur', 'agree'], ['consecutive', 'in a row'], ['deficit', 'shortfall'], ['deliberate', 'intentional'], ['disclose', 'reveal'],
  ['discrepancy', 'difference'], ['eligible', 'qualified'], ['emerge', 'appear'], ['endorse', 'approve'], ['equivalent', 'equal'], ['expedite', 'speed up'],
  ['fragile', 'easily broken'], ['halt', 'stop'], ['hinder', 'obstruct'], ['imminent', 'about to happen'], ['incentive', 'motivation'], ['incur', 'bring upon oneself'],
  ['ingenious', 'clever'], ['inherent', 'built-in'], ['lucrative', 'profitable'], ['mandatory', 'compulsory'], ['meticulous', 'very careful'], ['negligible', 'very small'],
  ['notable', 'remarkable'], ['outweigh', 'be greater than'], ['plausible', 'believable'], ['postpone', 'delay'], ['precede', 'come before'], ['prevalent', 'widespread'],
  ['prohibit', 'forbid'], ['prominent', 'well known'], ['reimburse', 'pay back'], ['scarce', 'in short supply'], ['stringent', 'strict'], ['subsequent', 'following'],
  ['tangible', 'concrete'], ['terminate', 'end'], ['transparent', 'open'], ['undermine', 'weaken'], ['verify', 'confirm'], ['viable', 'workable'],
]
function vocabulary(): Question[] {
  const r = seeded(707)
  return EN_SYN.map(([w, a, g], i) => q(`gen-envocab-${pad(i)}`, 'Bahasa Inggris: vocabulary', i % 3 === 2 ? 'medium' : 'easy', `Choose the word or phrase closest in meaning to "${w}".`,
    opts(r, a, shuffled(r, EN_SYN.filter(([x, , g2]) => x !== w && (!g || g2 !== g)).map(([, b]) => b))), `"${w[0].toUpperCase() + w.slice(1)}" means ${a}.`))
}

/* ------------------------------------------------------------------ */
/* Reading comprehension                                                */
/* ------------------------------------------------------------------ */
type RQ = [string, string, string[], string, Difficulty]
const PASSAGES: { title: string; text: string; qs: RQ[] }[] = [
  { title: 'Digital payments', text: 'Over the past five years, payments by QR code have grown faster than any other channel in Indonesia. Small traders, who once relied almost entirely on cash, now display a single code that accepts money from many banks and e-wallets. The shift has lowered the cost of handling cash and made sales records easier to keep. However, the benefits are uneven. In areas with weak mobile coverage, transactions still fail at busy hours, and some older traders remain wary of fees they do not fully understand. Policymakers argue that the next stage should focus less on adding users and more on reliability and financial literacy.',
    qs: [
      ['What is the main idea of the passage?', 'QR payments have spread quickly, but reliability and understanding still limit their benefits.', ['Cash is no longer used by small traders.', 'Mobile coverage in Indonesia is excellent everywhere.', 'QR payments are more expensive than cash.'], 'The passage describes fast growth, then turns to uneven benefits and what should come next.', 'easy'],
      ['According to the passage, what has the shift to QR codes made easier for traders?', 'Keeping sales records', ['Getting bank loans', 'Avoiding all fees', 'Expanding to new cities'], 'The text says the shift "made sales records easier to keep".', 'easy'],
      ['The word "wary" in the passage is closest in meaning to…', 'cautious', ['proud', 'certain', 'careless'], '"Wary of fees they do not fully understand" means cautious or suspicious.', 'medium'],
      ['Why do some transactions fail, according to the passage?', 'Weak mobile coverage at busy hours', ['Traders refuse to accept codes', 'Banks block small payments', 'Customers forget their passwords'], 'The passage links failures to areas with weak mobile coverage at busy hours.', 'easy'],
      ['What can be inferred about policymakers?', 'They think adding more users is no longer the main priority.', ['They want to ban cash payments.', 'They believe fees should be raised.', 'They are satisfied with the current system.'], 'They want the next stage to focus "less on adding users and more on reliability and financial literacy".', 'medium'],
    ] },
  { title: 'Inflation targeting', text: 'Under inflation targeting, a central bank announces a numerical goal for inflation and adjusts its policy rate to steer prices toward it. The announcement matters as much as the rate itself. When households and firms believe the target, they set wages and prices with it in mind, which makes the target easier to reach. Credibility, however, is built slowly. A central bank that repeatedly misses its target without explanation may find that expectations drift, so that even large rate changes have a weaker effect. For this reason, many central banks publish regular reports explaining their forecasts and the risks they see.',
    qs: [
      ['According to the passage, why does the announcement of a target matter?', 'People set wages and prices with the target in mind.', ['It replaces the need for a policy rate.', 'It guarantees that inflation will fall.', 'It allows banks to lend more.'], 'If people believe the target, they set wages and prices accordingly, which helps reach it.', 'medium'],
      ['The word "drift" in the passage most nearly means…', 'move away gradually', ['become fixed', 'rise suddenly', 'disappear'], 'Expectations that "drift" slowly move away from the target.', 'medium'],
      ['What may happen if a central bank misses its target repeatedly without explanation?', 'Its rate changes may have a weaker effect.', ['Inflation will immediately fall.', 'The target will be met automatically.', 'Households will stop spending.'], 'The passage says even large rate changes may have a weaker effect.', 'easy'],
      ['Why do many central banks publish regular reports?', 'To explain their forecasts and maintain credibility', ['To announce new taxes', 'To replace the inflation target', 'To advertise bank products'], 'The last sentence links the reports to explaining forecasts and risks, which supports credibility.', 'easy'],
      ['The author\'s attitude toward credibility can best be described as…', 'It is important and takes time to build.', ['It is unimportant compared with interest rates.', 'It can be gained overnight.', 'It only matters to banks.'], '"Credibility, however, is built slowly" and the rest of the passage stresses its effect.', 'medium'],
    ] },
  { title: 'Deposit insurance', text: 'Deposit insurance protects savers if a bank fails. In Indonesia, deposits up to a set limit per depositor per bank are guaranteed, provided certain conditions are met, such as the interest rate not exceeding the guarantee rate. The scheme serves two purposes. First, it protects ordinary households, whose savings are usually well below the limit. Second, it reduces the risk of bank runs: if depositors know their money is safe, they are less likely to rush to withdraw it at the first sign of trouble. Critics note that full protection could encourage banks to take excessive risks, which is one reason the guarantee is capped.',
    qs: [
      ['What are the two purposes of deposit insurance mentioned in the passage?', 'Protecting households and reducing the risk of bank runs', ['Raising interest rates and lowering taxes', 'Funding new banks and closing old ones', 'Increasing loans and reducing deposits'], 'The passage lists "First…" protecting households and "Second…" reducing bank runs.', 'easy'],
      ['According to the passage, why is the guarantee capped?', 'Unlimited protection might encourage excessive risk-taking by banks.', ['There is not enough money to pay anyone.', 'Households do not need protection.', 'Interest rates are too low.'], 'Critics say full protection could encourage risky behaviour, "which is one reason the guarantee is capped".', 'medium'],
      ['The phrase "bank runs" refers to…', 'many depositors withdrawing money at once', ['banks opening new branches', 'banks paying high interest', 'competition between banks'], 'The passage describes depositors rushing "to withdraw it at the first sign of trouble".', 'easy'],
      ['Which condition for coverage is mentioned?', 'The interest rate must not exceed the guarantee rate.', ['The deposit must be in foreign currency.', 'The bank must be state-owned.', 'The depositor must have a loan.'], 'The text names the interest-rate condition as an example.', 'easy'],
      ['It can be inferred that most household savings are…', 'fully covered by the guarantee', ['above the limit', 'not insured at all', 'held in cash at home'], 'Household savings are "usually well below the limit", so they are fully covered.', 'medium'],
    ] },
  { title: 'Online lending', text: 'Peer-to-peer lending platforms match people who want to borrow with people who want to lend, usually through a mobile app. For borrowers without a credit history, these platforms can offer quick access to small loans that banks would not provide. Yet speed has a cost. Interest and fees are often high, and some unlicensed operators have used aggressive collection methods, including contacting a borrower\'s friends and family. Regulators have responded by publishing lists of licensed platforms and setting limits on fees. Consumer groups still advise borrowers to check a platform\'s licence and read the full cost before signing.',
    qs: [
      ['What advantage of peer-to-peer lending does the passage mention?', 'Quick access to small loans for people without a credit history', ['Lower interest than banks', 'No need for repayment', 'Guaranteed approval for large loans'], 'The passage says these platforms offer quick access to small loans for borrowers without a credit history.', 'easy'],
      ['The word "aggressive" in the passage is closest in meaning to…', 'forceful', ['polite', 'slow', 'legal'], '"Aggressive collection methods" means forceful, pressuring ones.', 'easy'],
      ['How have regulators responded?', 'By listing licensed platforms and limiting fees', ['By banning mobile apps', 'By lending money directly', 'By removing all fees'], 'Regulators publish lists of licensed platforms and set limits on fees.', 'easy'],
      ['What do consumer groups advise borrowers to do?', 'Check the licence and the full cost before signing', ['Borrow from several platforms at once', 'Avoid telling family about loans', 'Repay only the interest'], 'This is stated in the last sentence.', 'easy'],
      ['The author\'s tone toward peer-to-peer lending is best described as…', 'balanced, noting both benefits and risks', ['entirely enthusiastic', 'completely hostile', 'uninterested'], 'The passage gives an advantage, then "Yet speed has a cost" and the risks.', 'medium'],
    ] },
  { title: 'Remote work', text: 'When offices closed during the pandemic, many firms discovered that some tasks could be done just as well from home. Surveys since then suggest a mixed picture. Employees value the time saved on commuting, and some firms report lower office costs. Managers, however, worry that new staff learn more slowly without colleagues nearby, and that informal conversations, which often spark new ideas, happen less often online. As a result, many organisations have settled on a hybrid model, asking staff to come in on set days for meetings and training while allowing focused work at home.',
    qs: [
      ['What is the passage mainly about?', 'The benefits and drawbacks of remote work and the move to hybrid models', ['Why offices should close permanently', 'How to reduce commuting costs', 'The history of the pandemic'], 'The passage weighs pros and cons and ends with the hybrid model.', 'easy'],
      ['What concern do managers have about new staff?', 'They learn more slowly without colleagues nearby.', ['They demand higher salaries.', 'They refuse to work from home.', 'They commute too far.'], 'Stated directly in the passage.', 'easy'],
      ['The word "spark" in the passage most nearly means…', 'start', ['stop', 'hide', 'repeat'], 'Conversations that "spark new ideas" start or trigger them.', 'easy'],
      ['According to the passage, when do staff in a hybrid model come to the office?', 'On set days for meetings and training', ['Only when they want to', 'Every day except Friday', 'Never'], 'The last sentence explains this.', 'easy'],
      ['Which statement would the author most likely agree with?', 'Some tasks suit home working while others benefit from being together.', ['All work is better done at home.', 'Offices are no longer useful.', 'Remote work has no effect on learning.'], 'The hybrid model reflects that different tasks suit different settings.', 'medium'],
    ] },
  { title: 'Green bonds', text: 'Green bonds are debt securities whose proceeds must be used for projects with environmental benefits, such as renewable energy or clean transport. Investors buy them for the same reasons they buy other bonds, a fixed return and relatively low risk, but also because many funds now have mandates to hold sustainable assets. Issuers benefit from access to this growing pool of capital. The main challenge is verification. Without clear standards and independent reviews, a bond may be labelled green even if its environmental impact is small, a practice known as greenwashing.',
    qs: [
      ['What makes a green bond different from other bonds?', 'Its proceeds must fund projects with environmental benefits.', ['It pays no interest.', 'It can only be bought by governments.', 'It has no risk at all.'], 'Defined in the first sentence.', 'easy'],
      ['Why do many funds buy green bonds, according to the passage?', 'They have mandates to hold sustainable assets.', ['They are required to avoid all bonds.', 'Green bonds always pay more.', 'They are cheaper to trade.'], 'Funds "have mandates to hold sustainable assets".', 'easy'],
      ['The term "greenwashing" refers to…', 'labelling something as green when its environmental impact is small', ['washing money through banks', 'investing only in forests', 'refusing to disclose returns'], 'The passage defines it in the final sentence.', 'easy'],
      ['What does the author identify as the main challenge?', 'Verifying the environmental impact', ['Finding investors', 'Setting interest rates', 'Printing the bonds'], '"The main challenge is verification."', 'easy'],
      ['The word "proceeds" in the first sentence means…', 'money raised', ['next steps', 'legal rules', 'losses'], 'The proceeds of a bond are the money raised by selling it.', 'medium'],
    ] },
  { title: 'Financial literacy', text: 'Financial literacy is the ability to understand and use basic financial concepts, such as interest, inflation and risk. National surveys in many countries show that access to financial products has grown faster than understanding of them. This gap matters. A person may open an account or install an investment app easily, yet not realise that a promise of very high, guaranteed returns is a warning sign. Programmes that work tend to be short, practical and timed to real decisions, for example explaining loan costs at the moment someone applies for credit.',
    qs: [
      ['What gap does the passage describe?', 'Access to financial products has grown faster than understanding of them.', ['Interest rates have grown faster than inflation.', 'Banks have more staff than customers.', 'Savings have grown faster than loans.'], 'Stated in the second sentence.', 'easy'],
      ['Why does the author mention "very high, guaranteed returns"?', 'As an example of a warning sign people may miss', ['To recommend a type of investment', 'To show that apps are safe', 'To explain how interest is calculated'], 'It illustrates what someone with low literacy may not recognise.', 'medium'],
      ['According to the passage, effective programmes tend to be…', 'short, practical and timed to real decisions', ['long and theoretical', 'held only at universities', 'focused on history'], 'The last sentence describes them.', 'easy'],
      ['The word "realise" is closest in meaning to…', 'understand', ['forget', 'deny', 'invent'], '"Not realise that … is a warning sign" means not understand it.', 'easy'],
      ['Which example of good timing is given?', 'Explaining loan costs when someone applies for credit', ['Teaching interest rates in primary school', 'Sending yearly reports by post', 'Running TV adverts at night'], 'Given in the last sentence.', 'easy'],
    ] },
  { title: 'Data privacy', text: 'Every time we use a mobile app, we leave data behind: our location, what we buy, even how fast we type. Companies use this data to improve services and target advertising. Indonesia\'s Personal Data Protection Law requires organisations to state why they collect data, keep it secure and report serious breaches. For financial firms, the stakes are high, because leaked data can be used for fraud. Experts note that the law is only as strong as its enforcement, and that many small firms still lack the staff and systems to comply.',
    qs: [
      ['What does the Personal Data Protection Law require, according to the passage?', 'Stating why data is collected, keeping it secure and reporting serious breaches', ['Deleting all customer data each year', 'Banning targeted advertising', 'Selling data only to banks'], 'Listed in the third sentence.', 'easy'],
      ['Why are the stakes high for financial firms?', 'Leaked data can be used for fraud.', ['They collect no data.', 'They are exempt from the law.', 'Their apps are rarely used.'], 'Stated directly.', 'easy'],
      ['The phrase "only as strong as its enforcement" suggests that…', 'the law will work only if it is applied in practice', ['the law is already perfect', 'enforcement is unnecessary', 'the law applies only to large firms'], 'A law that is not enforced has little effect.', 'medium'],
      ['What problem do many small firms face?', 'A lack of staff and systems to comply', ['Too many customers', 'Too much data security', 'High taxes on apps'], 'Stated in the last sentence.', 'easy'],
      ['The word "breaches" in the passage is closest in meaning to…', 'violations of security', ['agreements', 'improvements', 'payments'], 'A data breach is a security violation in which data is exposed.', 'medium'],
    ] },
  { title: 'Credit for small businesses', text: 'Micro, small and medium enterprises employ most of Indonesia\'s workforce, yet many struggle to obtain bank loans. Banks often ask for collateral and financial statements that small firms do not have. Government-backed programmes, in which part of the credit risk is guaranteed, have helped millions of entrepreneurs borrow at lower rates. Newer approaches use alternative data, such as the history of digital sales or utility payments, to judge whether a borrower is likely to repay. Supporters say this widens access; sceptics warn that poorly designed models may unfairly exclude some groups.',
    qs: [
      ['Why do many small firms struggle to obtain bank loans?', 'They lack the collateral and financial statements banks ask for.', ['They do not need credit.', 'Banks are not allowed to lend to them.', 'Interest rates are zero.'], 'Stated in the second sentence.', 'easy'],
      ['How have government-backed programmes helped?', 'By guaranteeing part of the credit risk so firms can borrow at lower rates', ['By giving money without repayment', 'By closing small banks', 'By raising interest rates'], 'Described in the third sentence.', 'medium'],
      ['What is an example of "alternative data"?', 'The history of digital sales', ['A university degree', 'The bank\'s annual report', 'Inflation figures'], 'The passage gives digital sales and utility payments as examples.', 'easy'],
      ['What concern do sceptics raise?', 'Poorly designed models may unfairly exclude some groups.', ['Alternative data is too expensive to buy.', 'Small firms employ too many people.', 'Banks will stop using collateral.'], 'Stated in the last sentence.', 'easy'],
      ['The word "obtain" is closest in meaning to…', 'get', ['refuse', 'repay', 'lend'], '"Obtain bank loans" means get them.', 'easy'],
    ] },
  { title: 'Tourism and the exchange rate', text: 'A weaker rupiah makes holidays in Indonesia cheaper for foreign visitors, which can lift tourist arrivals and the foreign currency they bring. At the same time, it raises the cost of imported goods, including some inputs used by hotels and airlines, such as fuel and spare parts. The net effect on the tourism sector therefore depends on how much of its costs are imported and how sensitive visitors are to prices. Destinations that rely on local food, labour and materials tend to gain the most when the currency weakens.',
    qs: [
      ['According to the passage, how does a weaker rupiah affect foreign visitors?', 'It makes holidays in Indonesia cheaper for them.', ['It makes visas harder to get.', 'It stops flights to Indonesia.', 'It raises hotel taxes.'], 'Stated in the first sentence.', 'easy'],
      ['Why might a weaker rupiah hurt some tourism businesses?', 'It raises the cost of imported inputs such as fuel and spare parts.', ['Visitors stop coming completely.', 'Local workers demand foreign currency.', 'It lowers the price of local food.'], 'The second sentence explains this.', 'medium'],
      ['The word "net" in "net effect" means…', 'overall, after combining gains and losses', ['negative', 'online', 'temporary'], 'A net effect balances positive and negative effects.', 'medium'],
      ['Which destinations gain the most from a weaker currency?', 'Those relying on local food, labour and materials', ['Those importing most of their supplies', 'Those with only foreign staff', 'Those closed to foreign visitors'], 'Stated in the last sentence.', 'easy'],
      ['What two factors does the net effect depend on?', 'The share of imported costs and visitors\' sensitivity to prices', ['Weather and holidays', 'Interest rates and taxes', 'The number of airports and hotels'], 'Named in the third sentence.', 'medium'],
    ] },
]
function reading(): Question[] {
  const r = seeded(919)
  const out: Question[] = []
  PASSAGES.forEach((p, k) => p.qs.forEach(([prompt, a, w, e, d], j) => {
    out.push(q(`gen-read-${pad(k)}-${j + 1}`, 'Bahasa Inggris: reading', d, prompt, opts(r, a, w), e, { passage: `${p.title}\n\n${p.text}` }))
  }))
  return out
}

export const GEN_ENGLISH: Question[] = [...structure(), ...writtenExpression(), ...vocabulary(), ...reading()]
