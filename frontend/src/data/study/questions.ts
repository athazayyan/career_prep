import type { Difficulty, Question } from '../types'

type Item = Omit<Question, 'bank' | 'id' | 'passage'>
function item(topic: string, difficulty: Difficulty, prompt: string, options: string[], answer: number, explanation: string): Item {
  return { topic, difficulty, prompt, options, answer, explanation }
}
function bank(id: string, questions: Item[], passage?: string): Question[] {
  return questions.map((q, i) => ({ ...q, id: `study-${id}-${i + 1}`, bank: id, passage }))
}

const libraryPassage = `A. In 2024, a town library introduced a borrowing scheme for tools. The organisers expected demand for drills, but early records showed that sewing machines were borrowed more frequently. To find out why, they ran short interviews. Participants often said they could keep hand tools at home, whereas a sewing machine was expensive and took up space.

B. The library initially lent every item for seven days. It later shortened loans for frequently requested equipment to three days while keeping the longer period for other items. Waiting times fell, but the data did not show whether borrowers finished more projects. Staff had recorded loans and returns, not project outcomes.

C. The scheme also exposed a problem with repairs. Staff could check whether a tool switched on, but they were unable to inspect all parts safely. A nearby repair group began offering monthly checks. The group did not charge the library, although the council paid for replacement parts. The library decided to report repair costs alongside the number of loans rather than judge the programme on popularity alone.`

const treesPassage = `A. The Northbank council wanted to know where new trees might make summer walking more comfortable. It recruited volunteers to record temperatures on twelve pavements. On each afternoon, two volunteers visited a tree-lined route and an exposed route within fifteen minutes of each other. They recorded air temperature and the presence of shade.

B. Shaded pavements were cooler on most afternoons, particularly when sunlight was strong. The difference was smaller on cloudy days. The team could not rule out the effects of wind or street width because the routes differed in both respects. Rather than claim a universal cooling value for every tree, the researchers suggested testing routes with similar widths in a follow-up study.

C. Temperature was only one part of the planning decision. A route can be uncomfortable even when the air is relatively cool, for example when buildings block the breeze or when there is nowhere to rest. The council used the findings to identify locations for a pilot. It planned to compare walking counts and ask residents about comfort after planting, but it had not yet collected those results.`

export const EXTRA_READING = [
  ...bank('ielts-reading-tool-library', [
    item('Matching headings', 'easy', 'Which heading best fits paragraph A?', ['How weather affected borrowing', 'An unexpected preference among borrowers', 'The cost of maintaining tools', 'A plan to survey non-members'], 1, 'The paragraph introduces the unexpected popularity of sewing machines, then explains why the team asked users about it.'),
    item('True / False / Not Given', 'easy', 'The library reduced the loan period for all items. Choose True, False, or Not Given.', ['True', 'False', 'Not Given'], 1, 'Paragraph B says the shorter period applied only to frequently requested equipment. The longer period remained for other items.'),
    item('True / False / Not Given', 'medium', 'After loan periods changed, borrowers completed more projects. Choose True, False, or Not Given.', ['True', 'False', 'Not Given'], 2, 'The library recorded loans and returns. It did not record completed projects, so the claim cannot be checked.'),
    item('Detail and paraphrase', 'medium', 'Who covered the cost of replacement parts?', ['The library’s borrowers', 'The nearby repair group', 'The town council', 'The library’s staff'], 2, 'The passage distinguishes free monthly checks by the repair group from parts paid for by the council.'),
    item('Writer purpose', 'hard', 'What is the main purpose of paragraph C?', ['To argue that loans should return to seven days', 'To explain why repair work changed how the scheme was evaluated', 'To compare sewing machines with drills', 'To argue that the council should stop funding tools'], 1, 'It describes the inspection problem, how repairs were organised, and why costs had to be reported alongside popularity.'),
  ], libraryPassage),
  ...bank('ielts-reading-street-trees', [
    item('Detail and paraphrase', 'easy', 'Why did volunteers visit the two routes close together in time?', ['To compare measurements under more similar weather conditions', 'To finish all twelve routes within fifteen minutes', 'To avoid walking on exposed pavements', 'To test weather forecasting apps'], 0, 'Paragraph A pairs visits to limit differences due to time of day. It does not say all twelve pavements were visited in fifteen minutes.'),
    item('Matching information', 'easy', 'Which paragraph describes a weakness in the study design?', ['A', 'B', 'C'], 1, 'Paragraph B names wind and street width as possible explanations the study cannot rule out.'),
    item('True / False / Not Given', 'medium', 'The difference between the routes was smaller on cloudy days. Choose True, False, or Not Given.', ['True', 'False', 'Not Given'], 0, 'Paragraph B explicitly states that the temperature difference was smaller when the sky was cloudy.'),
    item('True / False / Not Given', 'medium', 'Walking counts increased after trees were planted. Choose True, False, or Not Given.', ['True', 'False', 'Not Given'], 2, 'Paragraph C says the council planned to collect walking counts after planting. The actual result is absent.'),
    item('Inference', 'hard', 'What conclusion is supported by the text?', ['All trees cool every street by a fixed amount', 'Air temperature alone determines walking comfort', 'Shade appears helpful, but a better comparison is needed to estimate its effect', 'The study showed wind had no effect'], 2, 'The observations support a possible benefit. The unmatched routes leave other causes untested, so the researchers propose follow-up work.'),
  ], treesPassage),
]

export const EXTRA_GRAMMAR = bank('ielts-grammar', [
  item('Percentage points', 'easy', 'Which sentence correctly reports a rise from 15% to 21%?', ['The share rose by 21 percentage points.', 'The share rose by six percentage points.', 'The share rose to six percent.', 'The share rose to 15 percent.'], 1, 'Subtract 15% from 21% to obtain six percentage points. The final value is 21%.'),
  item('Time expressions', 'easy', 'Complete the sentence: “In 2018, the library ___ 40,000 visitors.”', ['records', 'recorded', 'has recorded', 'is recording'], 1, 'The sentence refers to a completed period in the past, so the simple past is the natural choice.'),
  item('Agreement', 'medium', 'Choose the correct sentence.', ['The number of online orders have increased.', 'The number of online orders has increased.', 'The number of online orders are increase.', 'The number of online orders were increase.'], 1, 'The subject is the singular “number”. The plural “orders” is inside a phrase describing what is counted.'),
  item('Claim strength', 'medium', 'A survey finds an association between walking and sleep. Which sentence stays within the evidence?', ['Walking causes better sleep in every adult.', 'The survey proves why people sleep less.', 'People who walked more reported better sleep.', 'People who never walk cannot sleep well.'], 2, 'An association in a survey supports a statement about reported patterns. It does not establish causality or apply to every adult.'),
  item('Comparisons', 'medium', 'Which comparison uses “respectively” correctly?', ['Bus and bicycle trips made up 35% and 20%, respectively.', 'Bus trips, respectively, were 35%.', 'Respectively, more people used public transport.', 'Bus trips increased respectively.'], 0, '“Respectively” matches the numbers to the two groups in the same order.'),
])

export const EXTRA_MATH = bank('math', [
  item('Aljabar linier', 'medium', 'Dua kolom A adalah (1,2,3) dan (3,6,9). Berapa rank A?', ['0', '1', '2', '3'], 1, 'Kolom kedua tiga kali kolom pertama. Hanya ada satu arah kolom independen.'),
  item('Kalkulus', 'medium', 'L(w) = (w − 4)². Dari w = 0, gradien descent dengan learning rate 0,25 menghasilkan w baru berapa?', ['−2', '0', '2', '4'], 2, 'Turunan 2(w − 4) bernilai −8 pada titik awal. Pembaruan 0 − 0,25 × (−8) = 2.'),
  item('Probabilitas', 'hard', 'Sistem menandai 30 kasus benar dan 70 kasus keliru. Dari seluruh data, ada 40 kasus positif. Berapa recall?', ['30%', '40%', '70%', '75%'], 3, 'Recall membagi positif benar dengan seluruh positif: 30/40. Precision membagi dengan semua tanda: 30/100.'),
  item('Statistik', 'medium', 'Sebuah interval selisih konversi adalah [0,2; 0,8] poin persentase. Target praktisnya kenaikan 2 poin. Apa interpretasi yang tepat?', ['Target praktis pasti tercapai', 'Ada bukti kenaikan kecil, di bawah target praktis dalam interval ini', 'Data menunjukkan penurunan', 'Kenaikan tepat 2 poin'], 1, 'Intervalnya seluruhnya positif, tetapi seluruh rentang berada di bawah ambang manfaat yang ditentukan.'),
  item('Optimisasi', 'hard', 'Pada fungsi L(w) = w², laju belajar 1 menghasilkan w baru = −w. Apa yang terjadi jika w awal bukan nol?', ['Loss langsung menjadi nol', 'Loss tetap dan tanda w berganti', 'Loss selalu menurun', 'Gradien selalu nol'], 1, 'Pembaruan adalah w − 2w = −w. Besar kuadrat tetap, jadi langkah ini berosilasi tanpa menurunkan loss.'),
])

export const EXTRA_ALGORITHMS = bank('lc', [
  item('Prefix sum', 'medium', 'Untuk [1, −1, 1], berapa subarray tidak kosong dengan jumlah 1?', ['1', '2', '3', '4'], 2, 'Dua elemen bernilai 1 masing-masing membentuk subarray. Seluruh array juga berjumlah 1.'),
  item('Binary search', 'medium', 'Pada array [2, 4, 4, 7], berapa indeks pertama dengan nilai ≥ 4, memakai indeks mulai 0?', ['0', '1', '2', '3'], 1, 'Kedua angka 4 memenuhi syarat. Batas pertama adalah angka 4 pada indeks 1.'),
  item('Graph', 'medium', 'Sisi A→B berbiaya 9, A→C berbiaya 2, dan C→B berbiaya 2. Berapa biaya minimum dari A ke B?', ['2', '4', '9', '11'], 1, 'Jalur A→C→B berbiaya 2 + 2 = 4. Satu sisi langsung mempunyai biaya 9.'),
  item('Dynamic programming', 'hard', 'Mengapa kapasitas ditelusuri menurun pada knapsack 0/1 satu array?', ['Agar item berat dipilih dahulu', 'Agar state sebelumnya belum memakai item saat ini', 'Agar hasil selalu greedy', 'Agar tidak perlu basis'], 1, 'Dengan urutan turun, state berkapasitas lebih kecil yang dipakai transisi masih berisi hasil dari item sebelumnya.'),
  item('SQL', 'medium', 'Satu order punya dua item dan tiga pembayaran. Berapa baris hasil join keduanya pada order_id tanpa agregasi?', ['2', '3', '5', '6'], 3, 'Setiap item dipasangkan dengan setiap pembayaran, jadi 2 × 3 = 6.'),
])

export const EXTRA_COURSES = bank('course', [
  item('Validasi ML', 'medium', 'Kapan scaler dipelajari dalam setiap fold cross-validation?', ['Pada seluruh data sebelum split', 'Pada bagian train dalam fold', 'Hanya pada bagian validasi', 'Pada data uji akhir'], 1, 'Statistik dari validasi atau test tidak boleh memengaruhi preprocessing yang dipelajari model.'),
  item('Eksperimen', 'medium', 'Model baru juga dilatih dua kali lebih lama. Apa masalahnya jika F1 lebih tinggi?', ['F1 gagal dihitung', 'Perbaikan model dan waktu latihan tercampur', 'Semua eksperimen otomatis tidak valid', 'Ukuran sampel pasti terlalu kecil'], 1, 'Dengan dua perubahan serentak efek tidak dapat diatribusikan ke salah satunya. Uji jadwal dan model dengan kontrol yang sama.'),
  item('Data management', 'medium', 'Batch yang sama dikirim ulang setelah jaringan putus. Bagaimana menjaga hasil tidak ganda?', ['Tambah timestamp acak sebagai ID', 'Hapus semua riwayat', 'Gunakan kunci stabil dan upsert', 'Ulangi insert tanpa mengecek'], 2, 'Kunci yang sama mengidentifikasi record yang sama saat proses diulang.'),
  item('Evaluasi', 'hard', 'Tim peninjau hanya mampu memeriksa 20 dokumen per hari. Metrik mana paling langsung mengukur mutu antrian teratas?', ['Rata-rata panjang dokumen', 'Precision@20', 'Waktu pelatihan', 'Jumlah fitur'], 1, 'Precision@20 menjawab berapa bagian dari 20 dokumen teratas yang benar-benar relevan.'),
])

export const EXTRA_BI = bank('bi', [
  item('Inflasi', 'medium', 'IHK naik dari 110 menjadi 115,5 dalam setahun. Berapa inflasi tahunan?', ['4,78%', '5%', '5,5%', '15,5%'], 1, 'Perubahan relatif memakai IHK periode awal: 5,5 ÷ 110 = 5%.'),
  item('Kurs', 'medium', 'Eksposur bersih importir adalah kewajiban USD3.000. Kurs naik dari Rp15.000 menjadi Rp15.300 per USD. Berapa kenaikan biaya?', ['Rp300', 'Rp30.000', 'Rp300.000', 'Rp900.000'], 3, 'Biaya tambahan ialah 3.000 × Rp300 = Rp900.000.'),
  item('Stabilitas', 'hard', 'Bank punya aset 110, kewajiban 100, kas 5, dan penarikan hari ini 15. Apa masalah langsung pada nilai aset tersebut?', ['Kekurangan likuiditas 10', 'Aset lebih kecil 10 dari kewajiban', 'Kerugian pasti 15', 'Tidak ada masalah'], 0, 'Kas tidak cukup untuk membayar hari ini. Nilai aset total masih melebihi kewajiban pada angka yang diberikan.'),
])

export const EXTRA_OJK = bank('ojk', [
  item('Rasio perbankan', 'medium', 'Kredit bermasalah tetap Rp25 miliar. Total kredit turun dari Rp500 miliar menjadi Rp400 miliar. Berapa NPL bruto baru?', ['4%', '5%', '6,25%', '8%'], 2, 'Rp25 miliar ÷ Rp400 miliar = 6,25%. Kenaikan rasio berasal dari penyebut yang mengecil.'),
  item('Pasar modal', 'medium', 'Arus kas obligasi satu tahun Rp110, dengan imbal hasil pasar 10%. Berapa nilai kini jika pembayaran penuh?', ['Rp90', 'Rp100', 'Rp110', 'Rp121'], 1, 'Nilai kini Rp110 ÷ 1,10 = Rp100 dengan satu periode dan satu pembayaran.'),
  item('Pelindungan konsumen', 'medium', 'Promosi dan tagihan menampilkan biaya berbeda. Bukti apa yang paling tepat dikumpulkan terlebih dahulu?', ['Reputasi merek saja', 'Promosi, persetujuan pengguna, kontrak dan tagihan', 'Harga saham saja', 'Perkiraan dari pesaing'], 1, 'Urutan bukti tersebut menunjukkan informasi yang tersedia sebelum persetujuan dan biaya yang akhirnya dikenakan.'),
])

export const EXTRA_REASONING = bank('tpd', [
  item('Numerik', 'medium', 'Kelompok A menjawab 8 dari 10 dengan benar. Kelompok B menjawab 18 dari 30 dengan benar. Berapa akurasi gabungan?', ['60%', '65%', '70%', '75%'], 1, 'Jumlah benar 26 dari 40. Rata-rata sederhana dari dua persentase keliru karena ukuran kelompok berbeda.'),
  item('Logika', 'medium', 'Semua tiket prioritas tinggi diperiksa hari ini. Tiket X diperiksa hari ini. Apakah X pasti prioritas tinggi?', ['Pasti', 'Belum tentu', 'Pasti tidak'], 1, 'Premis memberi syarat cukup untuk diperiksa, bukan syarat satu-satunya.'),
  item('Numerik', 'medium', 'Tingkat keterlambatan turun dari 16% ke 10%. Berapa perubahan relatifnya?', ['−6%', '−16%', '−37,5%', '−60%'], 2, 'Penurunan enam poin persentase dibanding 16% awal adalah 6 ÷ 16 = 37,5%.'),
])
