import type { Question } from './types'
import type { Card } from '../components/Flashcards'

/* Semua teks, soal, dan contoh jawaban di sini ORISINAL untuk latihan. Bukan materi tes resmi IELTS. */

export function ieltsOverall(l: number, r: number, w: number, s: number): number {
  // IELTS: rata-rata 4 komponen dibulatkan ke 0,5 terdekat; .25 dibulatkan ke atas ke .5, .75 ke atas ke band berikutnya
  const avg = (l + r + w + s) / 4
  const floor = Math.floor(avg)
  const frac = avg - floor
  if (frac < 0.25) return floor
  if (frac < 0.75) return floor + 0.5
  return floor + 1
}

/** Perkiraan konversi skor mentah (dari 40) ke band. Tabel resmi bervariasi per tes; ini hanya kisaran umum. */
export function rawToBand(raw: number, kind: 'listening' | 'reading'): number {
  const L: [number, number][] = [[39, 9], [37, 8.5], [35, 8], [32, 7.5], [30, 7], [26, 6.5], [23, 6], [18, 5.5], [16, 5], [13, 4.5], [10, 4]]
  const R: [number, number][] = [[39, 9], [37, 8.5], [35, 8], [33, 7.5], [30, 7], [27, 6.5], [23, 6], [19, 5.5], [15, 5], [13, 4.5], [10, 4]]
  const t = kind === 'listening' ? L : R
  for (const [min, band] of t) if (raw >= min) return band
  return 3.5
}

export const TARGET_PROFILES: Record<string, { l: number; r: number; w: number; s: number; note: string }> = {
  '6.5': { l: 7.0, r: 7.0, w: 6.0, s: 6.5, note: 'Profil realistis: Listening & Reading sebagai "pengangkat" skor, Writing biasanya komponen terendah.' },
  '7.0': { l: 7.5, r: 7.5, w: 6.5, s: 6.5, note: 'Untuk ETH (C1). Rata-rata 7,0, tetapi usahakan tidak ada komponen < 6,5 sebagai margin aman.' },
}

export const READING_PASSAGE = `A. In many cities, summer afternoons on asphalt streets can feel several degrees hotter than in nearby parks. This contrast, often called the urban heat island effect, arises because dark surfaces absorb sunlight during the day and release the stored heat slowly at night, while buildings trap warm air and reduce wind.

B. Trees counter this effect in two main ways. First, their canopies block sunlight before it reaches the ground, so pavements and walls beneath them stay cooler. Second, trees release water vapour through their leaves, a process known as evapotranspiration, which uses energy from the surrounding air and therefore lowers its temperature.

C. However, planting trees is not a simple solution. Young trees need regular watering for several years, and in crowded districts there may be little space for roots to grow without damaging pipes or pavements. City planners must also choose species carefully: some trees tolerate drought and pollution better than others, and a variety of species reduces the risk that a single disease will destroy most of the canopy.

D. Costs are another concern. Maintenance budgets are often the first to be reduced when city finances are tight, and neglected trees can become hazards during storms. For this reason, some planners argue that the benefits of trees, such as lower energy use for cooling and improved public health, should be measured and reported, so that maintenance is treated as infrastructure spending rather than decoration.

E. Ultimately, the most effective strategies combine trees with other measures, including reflective roofing materials and better building design. Trees alone cannot cool an entire city, but where they are planned and maintained well, they make streets noticeably more comfortable.`

export const qIeltsReading: Question[] = [
  { id: 'ir-1', bank: 'ielts', topic: 'Reading: True/False/Not Given', difficulty: 'easy', passage: READING_PASSAGE, prompt: 'Statement: Dark street surfaces release heat they have stored during the day.', options: ['TRUE', 'FALSE', 'NOT GIVEN'], answer: 0, explanation: 'Paragraf A: "dark surfaces absorb sunlight during the day and release the stored heat slowly at night". Ini sama dengan pernyataan, jadi TRUE.' },
  { id: 'ir-2', bank: 'ielts', topic: 'Reading: True/False/Not Given', difficulty: 'medium', passage: READING_PASSAGE, prompt: 'Statement: Evapotranspiration is the only way in which trees reduce air temperature.', options: ['TRUE', 'FALSE', 'NOT GIVEN'], answer: 1, explanation: 'Paragraf B menyebut dua cara: naungan (canopies block sunlight) dan evapotranspirasi. Kata "only" bertentangan dengan teks, jadi FALSE.' },
  { id: 'ir-3', bank: 'ielts', topic: 'Reading: True/False/Not Given', difficulty: 'medium', passage: READING_PASSAGE, prompt: 'Statement: Most cities now plant only drought-resistant tree species.', options: ['TRUE', 'FALSE', 'NOT GIVEN'], answer: 2, explanation: 'Paragraf C hanya menyatakan bahwa planner harus memilih spesies dengan hati-hati dan bahwa keragaman spesies penting. Tidak ada informasi tentang apa yang dilakukan "most cities", jadi NOT GIVEN. Jebakan umum: jangan menebak dari pengetahuan umum.' },
  { id: 'ir-4', bank: 'ielts', topic: 'Reading: Matching information', difficulty: 'medium', passage: READING_PASSAGE, prompt: 'Which paragraph mentions a financial reason why trees may become dangerous?', options: ['Paragraph B', 'Paragraph C', 'Paragraph D', 'Paragraph E'], answer: 2, explanation: 'Paragraf D: anggaran perawatan sering dipotong, dan pohon yang tidak dirawat dapat menjadi bahaya saat badai.' },
  { id: 'ir-5', bank: 'ielts', topic: 'Reading: Multiple choice', difficulty: 'medium', passage: READING_PASSAGE, prompt: 'According to paragraph C, why is it useful to plant a variety of species?', options: ['Different species grow faster', 'It lowers the risk that one disease kills most trees', 'It reduces the need for watering', 'It prevents roots from damaging pipes'], answer: 1, explanation: '"a variety of species reduces the risk that a single disease will destroy most of the canopy" adalah parafrase langsung opsi B.' },
  { id: 'ir-6', bank: 'ielts', topic: 'Reading: Multiple choice', difficulty: 'hard', passage: READING_PASSAGE, prompt: "What is the writer's overall view of trees as a cooling strategy?", options: ['They are sufficient on their own to cool a city.', 'They are too expensive to be worthwhile.', 'They are valuable when combined with other measures and properly maintained.', 'They should be replaced by reflective roofing.'], answer: 2, explanation: 'Paragraf E menjadi kesimpulan: trees alone cannot cool an entire city, tetapi bila direncanakan dan dirawat dengan baik, efeknya nyata, terutama jika dikombinasikan dengan langkah lain.' },
]

export const qIeltsGrammar: Question[] = [
  { id: 'ig-1', bank: 'ielts', topic: 'Grammar: articles', difficulty: 'easy', prompt: '___ number of students taking online courses has increased sharply.', options: ['A', 'The', 'An', '(no article)'], answer: 1, explanation: '"The number of + plural noun" diikuti kata kerja tunggal ("has"). Bandingkan dengan "A number of students have…" yang berarti "beberapa".' },
  { id: 'ig-2', bank: 'ielts', topic: 'Grammar: tenses (Task 1)', difficulty: 'easy', prompt: 'Between 2010 and 2020, the share of renewable energy ___ from 5% to 18%.', options: ['rises', 'has risen', 'rose', 'is rising'], answer: 2, explanation: 'Periode lampau yang sudah selesai (2010 sampai 2020) memakai simple past: "rose".' },
  { id: 'ig-3', bank: 'ielts', topic: 'Grammar: tenses (Task 1)', difficulty: 'medium', prompt: 'By 2040, the population of the city ___ to 3 million, according to projections.', options: ['will reach', 'is expected to reach', 'reached', 'has reached'], answer: 1, explanation: 'Untuk proyeksi pada grafik Task 1, "is expected/projected/predicted to reach" lebih akademik dan tepat. "Will reach" terdengar terlalu pasti untuk sebuah proyeksi.' },
  { id: 'ig-4', bank: 'ielts', topic: 'Grammar: relative clauses', difficulty: 'medium', prompt: 'Students ___ live far from campus often rely on public transport.', options: ['which', 'who', 'whose', 'whom'], answer: 1, explanation: 'Subjek orang memakai "who". "Whom" untuk objek, "whose" untuk kepemilikan.' },
  { id: 'ig-5', bank: 'ielts', topic: 'Grammar: passive', difficulty: 'medium', prompt: 'In the first stage of the process, raw materials ___ to the factory by truck.', options: ['transport', 'are transported', 'transported', 'are transporting'], answer: 1, explanation: 'Diagram proses (Task 1) memakai present simple passive: "are transported".' },
  { id: 'ig-6', bank: 'ielts', topic: 'Grammar: conditionals', difficulty: 'medium', prompt: 'If governments ___ more in public transport, traffic congestion would decrease.', options: ['invest', 'invested', 'had invested', 'will invest'], answer: 1, explanation: 'Second conditional (hipotesis masa kini/masa depan): If + past simple, would + V1.' },
  { id: 'ig-7', bank: 'ielts', topic: 'Cohesion: linkers', difficulty: 'easy', prompt: 'Online learning is flexible. ___, it requires a high level of self-discipline.', options: ['Therefore', 'However', 'For example', 'Similarly'], answer: 1, explanation: 'Kalimat kedua berlawanan dengan yang pertama (kelebihan lalu tantangan), jadi pakai "However".' },
  { id: 'ig-8', bank: 'ielts', topic: 'Vocabulary: collocations', difficulty: 'medium', prompt: 'Choose the most natural collocation: "to ___ a significant role in economic growth"', options: ['make', 'do', 'play', 'take'], answer: 2, explanation: 'Kolokasi tetapnya "play a role". Kolokasi meningkatkan skor Lexical Resource.' },
  { id: 'ig-9', bank: 'ielts', topic: 'Grammar: subject-verb agreement', difficulty: 'medium', prompt: 'One of the main reasons for these changes ___ the rise of remote work.', options: ['are', 'is', 'were', 'have been'], answer: 1, explanation: 'Subjeknya "One" (tunggal), jadi "is". Frasa "of the main reasons" tidak mengubah subjek.' },
  { id: 'ig-10', bank: 'ielts', topic: 'Vocabulary: precision', difficulty: 'hard', prompt: 'Which sentence is most appropriate for an academic essay?', options: ['Lots of people think tech is super bad for kids.', 'Many people believe technology has a harmful effect on children.', 'Everybody knows tech destroys kids.', 'People think technology is bad, you know.'], answer: 1, explanation: 'Register akademik: hindari bahasa informal ("lots of", "super", "you know") dan generalisasi berlebihan ("everybody knows").' },
]

export const LISTENING_SCRIPT = `Good morning, everyone, and welcome to the orientation session for the university's data science laboratory. My name is Dr. Morgan, and I coordinate the lab. Let me start with the opening hours. The lab is open from eight thirty in the morning until nine in the evening on weekdays. On Saturdays it closes earlier, at four p.m., and it is closed on Sundays. To enter, you will need your student card, which must be registered at the front desk before Friday. Each student can book a high-performance workstation for a maximum of three hours per day. Bookings are made through the lab website, not by email. If you cannot attend a booking, please cancel it at least two hours in advance, otherwise your booking privileges may be suspended for a week. Finally, there is a weekly workshop on machine learning tools every Wednesday at two o'clock in Room 305. Attendance is optional but strongly recommended for first-year students.`

export const LISTENING_GAPS: { id: string; q: string; answers: string[] }[] = [
  { id: 'lg1', q: 'Weekday opening time: 8:30 a.m. until ______ p.m.', answers: ['9', 'nine', '9pm', '9 pm', '9:00'] },
  { id: 'lg2', q: 'Saturday closing time: ______ p.m.', answers: ['4', 'four', '4pm', '4 pm', '4:00'] },
  { id: 'lg3', q: 'Student card must be registered before ______ (day).', answers: ['friday'] },
  { id: 'lg4', q: 'Maximum workstation booking per day: ______ hours.', answers: ['3', 'three'] },
  { id: 'lg5', q: 'Bookings are made through the lab ______.', answers: ['website', 'web site'] },
  { id: 'lg6', q: 'Late cancellation may suspend booking privileges for a ______.', answers: ['week', 'one week', '1 week'] },
  { id: 'lg7', q: 'Workshop room number: ______', answers: ['305', 'room 305'] },
]

export const WRITING_RUBRIC = [
  { id: 'ta', name: 'Task Achievement / Task Response', band6: 'Menjawab semua bagian tugas, tetapi beberapa ide kurang dikembangkan. Posisi ada, tetapi kesimpulan bisa kurang jelas.', band7: 'Menjawab semua bagian tugas. Posisi jelas sepanjang esai. Ide utama dikembangkan dan didukung (Task 1: ringkasan/overview jelas dengan fitur utama).' },
  { id: 'cc', name: 'Coherence & Cohesion', band6: 'Susunan koheren, tetapi penggunaan linker kadang mekanis atau salah. Paragraf tidak selalu logis.', band7: 'Informasi tersusun logis dengan progresi jelas. Variasi perangkat kohesi tepat. Tiap paragraf punya ide sentral.' },
  { id: 'lr', name: 'Lexical Resource', band6: 'Kosakata memadai. Ada upaya kata kurang umum, tetapi ada kesalahan pilihan kata/ejaan yang tidak menghalangi makna.', band7: 'Kosakata cukup luas untuk fleksibilitas dan presisi. Ada kolokasi dan kata kurang umum, dengan kesalahan sesekali.' },
  { id: 'gra', name: 'Grammatical Range & Accuracy', band6: 'Campuran kalimat sederhana dan kompleks. Ada kesalahan, tetapi jarang mengganggu komunikasi.', band7: 'Variasi struktur kompleks. Sering ada kalimat bebas kesalahan. Kontrol grammar dan tanda baca baik.' },
]

export const WRITING_TASKS = {
  task1: {
    prompt: 'The table below shows the percentage of household spending on five categories in a country in 2005 and 2025. Summarise the information by selecting and reporting the main features, and make comparisons where relevant. (Write at least 150 words.)',
    table: [['Category', '2005', '2025'], ['Food', '42%', '30%'], ['Housing', '20%', '27%'], ['Transport', '12%', '16%'], ['Education & health', '8%', '13%'], ['Other', '18%', '14%']],
    model: `The table compares the proportion of household expenditure devoted to five categories in a particular country in 2005 and 2025.

Overall, the share of spending on food fell considerably, while housing, transport, and education and health all accounted for larger proportions of household budgets by 2025. Food nevertheless remained the largest single category in both years.

In 2005, food represented 42% of household spending, far more than any other item. By 2025, this figure had dropped by 12 percentage points to 30%. The "other" category also declined, from 18% to 14%.

In contrast, housing costs rose from one fifth of spending to 27%, making housing almost as significant as food by the end of the period. Transport and education and health followed a similar upward pattern, increasing from 12% to 16% and from 8% to 13% respectively. As a result, the gap between food and the remaining categories narrowed noticeably over the twenty years.`,
  },
  task2: {
    prompt: 'Some people believe that governments should spend more money on public transport than on building new roads. To what extent do you agree or disagree? (Write at least 250 words.)',
    model: `In many growing cities, traffic congestion has become a daily problem, and governments must decide how to allocate limited infrastructure budgets. I largely agree that public transport deserves a greater share of investment than new roads, although some road construction remains necessary.

The main argument for prioritising public transport is efficiency. A single bus or train can carry dozens or even hundreds of passengers using far less road space than private cars. When cities simply build more roads, the extra capacity often encourages more people to drive, and congestion returns within a few years. Investing in reliable, affordable public transport, by contrast, can reduce the number of vehicles on the road and therefore shorten journey times for everyone, including those who still need to drive.

Public transport also brings wider social and environmental benefits. Low-income residents, students and elderly people who cannot afford or operate a car gain access to jobs, education and healthcare. Furthermore, moving people by mass transit generally produces lower emissions per passenger, which helps cities meet air quality and climate targets.

Nevertheless, roads cannot be ignored entirely. Rural areas with scattered populations may not justify frequent bus or rail services, and goods still need to be transported by truck. Moreover, buses themselves depend on well-maintained roads. Therefore, governments should continue to repair existing roads and build new ones where there is a clear economic need.

In conclusion, I believe that public transport should receive the larger share of funding because it moves more people more efficiently and fairly. However, a balanced policy that maintains essential roads will produce the best results.`,
  },
}

export const SPEAKING = {
  part1: [
    { topic: 'Hometown', qs: ['Where are you from?', 'What do you like most about your hometown?', 'Has your hometown changed much in recent years?', 'Would you like to live there in the future?'] },
    { topic: 'Studies', qs: ['What are you studying?', 'Why did you choose this subject?', 'What is the most difficult part of your studies?', 'Do you prefer studying alone or in a group?'] },
    { topic: 'Technology', qs: ['How often do you use your phone?', 'What apps do you use most?', 'Has technology made your life easier?', 'Do you think people rely too much on technology?'] },
    { topic: 'Food', qs: ['What kind of food do you like?', 'Is there a traditional dish from your region you recommend?', 'Do you often cook at home?', 'Have your eating habits changed since you were a child?'] },
    { topic: 'Work & internships', qs: ['Have you ever had an internship?', 'What did you learn from it?', 'What kind of job would you like in the future?', 'Is it better to work for a large or small organisation?'] },
  ],
  part2: [
    { cue: 'Describe a project you worked on as part of a team.', points: ['what the project was', 'who you worked with', 'what your role was', 'and explain what you learned from it'], part3: ['Why do some teams work better than others?', 'Should schools teach teamwork skills? How?', 'How will technology change the way teams work in the future?'] },
    { cue: 'Describe a skill you learned that took a long time to master.', points: ['what the skill was', 'when and how you learned it', 'what difficulties you had', 'and explain how this skill helps you now'], part3: ['Is it better to learn skills from teachers or by yourself online?', 'Which skills will be most important for young people in the future?', 'Why do some people give up learning new skills?'] },
    { cue: 'Describe a place in your city where people like to spend time.', points: ['where it is', 'what people do there', 'how often you go there', 'and explain why it is popular'], part3: ['How can cities create better public spaces?', 'Do young and old people prefer different kinds of places?', 'Should public parks be free?'] },
    { cue: 'Describe a piece of technology you find very useful.', points: ['what it is', 'how you use it', 'how long you have used it', 'and explain why it is useful to you'], part3: ['Does technology increase or reduce inequality?', 'Should governments regulate artificial intelligence?', 'How has technology changed communication between generations?'] },
    { cue: 'Describe an occasion when you had to give information to many people.', points: ['what the information was', 'who the people were', 'how you prepared', 'and explain how you felt about it'], part3: ['What makes a good presenter?', 'Is it easier to communicate information online or face to face?', 'Why do some people find public speaking difficult?'] },
  ],
}

export const IELTS_VOCAB: Card[] = [
  { id: 'v1', front: 'substantial', back: 'besar/signifikan (jumlah)\n"a substantial increase in spending"', tag: 'Task 1' },
  { id: 'v2', front: 'marginal', back: 'sangat kecil (perubahan)\n"a marginal decline of 0.5%"', tag: 'Task 1' },
  { id: 'v3', front: 'fluctuate', back: 'naik-turun tidak stabil\n"prices fluctuated between $20 and $30"', tag: 'Task 1' },
  { id: 'v4', front: 'plateau (v/n)', back: 'mendatar setelah naik\n"sales plateaued at around 500 units"', tag: 'Task 1' },
  { id: 'v5', front: 'account for', back: 'merupakan (proporsi)\n"food accounted for 42% of spending"', tag: 'Task 1' },
  { id: 'v6', front: 'respectively', back: 'secara berurutan\n"rose to 16% and 13% respectively"', tag: 'Task 1' },
  { id: 'v7', front: 'whereas', back: 'sedangkan (kontras)\n"X rose, whereas Y fell"', tag: 'Cohesion' },
  { id: 'v8', front: 'consequently', back: 'akibatnya\n"Consequently, congestion worsened."', tag: 'Cohesion' },
  { id: 'v9', front: 'nevertheless', back: 'meskipun demikian\n"Nevertheless, roads remain necessary."', tag: 'Cohesion' },
  { id: 'v10', front: 'to a large extent', back: 'sebagian besar (menyatakan posisi)\n"I agree to a large extent that…"', tag: 'Task 2' },
  { id: 'v11', front: 'mitigate', back: 'mengurangi dampak buruk\n"to mitigate the effects of climate change"', tag: 'Task 2' },
  { id: 'v12', front: 'exacerbate', back: 'memperburuk\n"poor planning exacerbates traffic problems"', tag: 'Task 2' },
  { id: 'v13', front: 'allocate', back: 'mengalokasikan\n"allocate funds to public transport"', tag: 'Task 2' },
  { id: 'v14', front: 'detrimental (to)', back: 'merugikan\n"detrimental to public health"', tag: 'Task 2' },
  { id: 'v15', front: 'feasible', back: 'layak/dapat dilaksanakan\n"a feasible solution for rural areas"', tag: 'Task 2' },
  { id: 'v16', front: 'equitable', back: 'adil/merata\n"equitable access to education"', tag: 'Task 2' },
  { id: 'v17', front: 'incentivise', back: 'memberi insentif\n"incentivise companies to reduce emissions"', tag: 'Task 2' },
  { id: 'v18', front: 'unprecedented', back: 'belum pernah terjadi\n"an unprecedented rise in remote work"', tag: 'Task 2' },
  { id: 'v19', front: 'pros and cons → advantages and drawbacks', back: 'ganti frasa informal dengan versi akademik', tag: 'Register' },
  { id: 'v20', front: 'a lot of → a considerable number/amount of', back: 'number untuk countable, amount untuk uncountable', tag: 'Register' },
  { id: 'v21', front: 'get better → improve', back: 'hindari phrasal verb informal di Writing', tag: 'Register' },
  { id: 'v22', front: 'think about → consider', back: '"Governments should consider…"', tag: 'Register' },
  { id: 'v23', front: 'paraphrase: "the number of people"', back: '"the figure for…", "the proportion of…", "the population of…"', tag: 'Paraphrase' },
  { id: 'v24', front: 'paraphrase: "increase"', back: 'rise, grow, climb, go up, an upward trend, a surge (tajam)', tag: 'Paraphrase' },
  { id: 'v25', front: 'paraphrase: "decrease"', back: 'fall, decline, drop, dip (sedikit), plummet (tajam)', tag: 'Paraphrase' },
  { id: 'v26', front: 'Speaking: buying time', back: '"That\'s an interesting question. I\'d say…"\n"Let me think about that for a second…"', tag: 'Speaking' },
  { id: 'v27', front: 'Speaking: giving examples', back: '"For instance, in my hometown, Banda Aceh,…"\n"A good example would be…"', tag: 'Speaking' },
  { id: 'v28', front: 'Speaking: speculating (Part 3)', back: '"It\'s likely that…", "I suspect that…", "It may well be the case that…"', tag: 'Speaking' },
  { id: 'v29', front: 'inevitable', back: 'tidak terhindarkan\n"Some job losses are inevitable."', tag: 'Task 2' },
  { id: 'v30', front: 'disproportionately', back: 'secara tidak proporsional\n"affects low-income families disproportionately"', tag: 'Task 2' },
]
