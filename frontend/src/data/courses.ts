import { EXTRA_COURSES } from './study/questions'
import type { Question } from './types'

export interface CourseRes { label: string; url: string }
export interface Course {
  id: string
  uni: 'ETH' | 'UM'
  title: string
  official: string // verified catalogue info
  verified: boolean
  description: string // preparation summary (NOT official text)
  prereq: string[]
  chapters: string[]
  have: string[]
  relearn: string[]
  resources: CourseRes[]
  exercises: string[]
  miniProject: string
  quiz: Question[]
}

const R = {
  mml: { label: 'Mathematics for Machine Learning (Deisenroth, Faisal, Ong)', url: 'https://mml-book.github.io/' },
  dlbook: { label: 'Deep Learning (Goodfellow, Bengio, Courville)', url: 'https://www.deeplearningbook.org/' },
  d2l: { label: 'Dive into Deep Learning', url: 'https://d2l.ai/' },
  pml: { label: 'Probabilistic Machine Learning (K. Murphy)', url: 'https://probml.github.io/pml-book/' },
  gpml: { label: 'Gaussian Processes for Machine Learning (Rasmussen & Williams)', url: 'https://gaussianprocess.org/gpml/' },
  boyd: { label: 'Convex Optimization (Boyd & Vandenberghe)', url: 'https://web.stanford.edu/~boyd/cvxbook/' },
  islr: { label: 'An Introduction to Statistical Learning', url: 'https://www.statlearning.com/' },
  esl: { label: 'The Elements of Statistical Learning', url: 'https://hastie.su.domains/ElemStatLearn/' },
  fods: { label: 'Foundations of Data Science (Blum, Hopcroft, Kannan)', url: 'https://www.cs.cornell.edu/jeh/book.pdf' },
  uml: { label: 'Understanding Machine Learning (Shalev-Shwartz & Ben-David)', url: 'https://www.cs.huji.ac.il/~shais/UnderstandingMachineLearning/' },
  cs231n: { label: 'Stanford CS231n (CNN for Visual Recognition)', url: 'https://cs231n.stanford.edu/' },
  szeliski: { label: 'Computer Vision: Algorithms and Applications (Szeliski)', url: 'https://szeliski.org/Book/' },
  slp: { label: 'Speech and Language Processing (Jurafsky & Martin)', url: 'https://web.stanford.edu/~jurafsky/slp3/' },
  cs229: { label: 'Stanford CS229 Machine Learning', url: 'https://cs229.stanford.edu/' },
  vvz: { label: 'ETH course catalogue (VVZ): deskripsi resmi', url: 'https://www.vvz.ethz.ch' },
  ocw1806: { label: 'MIT 18.06 Linear Algebra (OCW)', url: 'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/' },
}

const cq = (id: string, topic: string, prompt: string, options: string[], answer: number, explanation: string, difficulty: Question['difficulty'] = 'medium'): Question =>
  ({ id, bank: 'course', topic, difficulty, prompt, options, answer, explanation })

export const COURSES: Course[] = [
  {
    id: 'eth-aml', uni: 'ETH', title: 'Advanced Machine Learning', verified: true,
    official: '252-0535-00 · Autumn · 10 ECTS · Core MI (MSc CS) & Core Data Analysis (MSc DS)',
    description: 'Mata kuliah ML tingkat lanjut yang menggabungkan teori (representasi, generalisasi, model probabilistik) dengan proyek praktik bertingkat. Ringkasan ini adalah persiapan; baca deskripsi resmi di VVZ.',
    prereq: ['Aljabar linier (eigen, SVD)', 'Kalkulus multivariabel', 'Probabilitas & statistika', 'Python/NumPy, scikit-learn'],
    chapters: ['Representasi data & fitur', 'Regresi: bias-variance, regularisasi', 'Klasifikasi linear, SVM, kernel', 'Ensemble (bagging, boosting)', 'Unsupervised: clustering, mixture models, EM', 'Reduksi dimensi (PCA, nonlinear)', 'Deteksi anomali & density estimation', 'Pengantar neural networks'],
    have: ['Pembelajaran Mesin (A): model klasik & evaluasi', 'Aljabar Linier (A)', 'Pengalaman Python & ML praktis (TA, kompetisi)'],
    relearn: ['Derivasi formal (kernel trick, dual SVM, EM)', 'Probabilitas multivariat (Gaussian bersyarat)', 'Teori generalisasi dasar'],
    resources: [R.esl, R.pml, R.cs229, R.vvz],
    exercises: ['Turunkan solusi ridge & kernel ridge regression', 'Implementasi EM untuk Gaussian mixture dari nol di NumPy', 'Bandingkan bias-variance polinomial derajat 1 sampai 15 dengan cross-validation'],
    miniProject: 'Pipeline klasifikasi berita DBD vs non-DBD (dataset TA): bandingkan logistic regression, SVM-kernel, dan gradient boosting dengan nested cross-validation. Laporkan analisis error.',
    quiz: [
      cq('c-aml-1', 'AML', 'Menambah regularisasi L2 pada regresi linear umumnya…', ['Menaikkan variansi, menurunkan bias', 'Menurunkan variansi, menaikkan bias', 'Tidak memengaruhi bias-variance', 'Selalu menurunkan error training'], 1, 'Regularisasi membatasi kompleksitas, sehingga variansi turun dengan konsekuensi bias naik. Error training biasanya justru naik.'),
      cq('c-aml-2', 'AML', 'Kernel trick memungkinkan…', ['Menghitung inner product di ruang fitur berdimensi tinggi tanpa memetakan eksplisit', 'Menghilangkan kebutuhan data training', 'Mengubah klasifikasi menjadi regresi', 'Mengurangi jumlah sampel'], 0, 'k(x, x′) = ⟨φ(x), φ(x′)⟩ dihitung langsung, tanpa φ eksplisit.'),
    ],
  },
  {
    id: 'eth-dl', uni: 'ETH', title: 'Deep Learning', verified: true,
    official: '263-3210-00 · Autumn · 8 ECTS · Core MI (MSc CS), elective MSc DS',
    description: 'Fondasi dan praktik jaringan saraf dalam: arsitektur, optimisasi, regularisasi, dan aspek teoretis. Ringkasan persiapan, bukan teks resmi.',
    prereq: ['Kalkulus multivariabel & chain rule', 'Aljabar linier', 'Probabilitas', 'PyTorch dasar'],
    chapters: ['MLP & backpropagation', 'Optimisasi (SGD, momentum, Adam), inisialisasi', 'Regularisasi (dropout, normalization, augmentation)', 'CNN', 'RNN, attention, Transformer', 'Generative models (VAE, GAN, diffusion: konsep)', 'Teori: ekspresivitas, generalisasi'],
    have: ['Visi Komputer (A), NLP (A)', 'Pengalaman model Qwen/GLiNER di TA'],
    relearn: ['Backprop manual dalam notasi matriks', 'Analisis optimisasi (learning rate, kondisi Hessian)', 'Dasar probabilistik VAE (ELBO)'],
    resources: [R.dlbook, R.d2l, R.cs231n, R.vvz],
    exercises: ['Implementasi MLP 2 lapis + backprop di NumPy, lalu gradient check', 'Implementasi self-attention satu kepala dari nol', 'Eksperimen efek batch norm vs tanpa pada CNN kecil'],
    miniProject: 'Fine-tune model Transformer kecil untuk NER bahasa Indonesia (data TA), lalu bandingkan dengan GLiNER. Analisis kurva belajar dan overfitting.',
    quiz: [
      cq('c-dl-1', 'DL', 'Mengapa softmax pada attention dibagi √d_k?', ['Mempercepat komputasi', 'Mencegah dot product membesar sehingga softmax jenuh dan gradien kecil', 'Agar output berjumlah 1', 'Menambah jumlah parameter'], 1, 'Variansi qᵀk tumbuh dengan d_k. Penskalaan menjaga softmax tidak terlalu tajam.'),
      cq('c-dl-2', 'DL', 'Vanishing gradient pada jaringan dalam terutama dimitigasi oleh…', ['Sigmoid di semua lapisan', 'Residual connections dan ReLU/normalization', 'Learning rate sangat besar', 'Menghapus bias'], 1, 'Skip connection memberi jalur gradien langsung, dan ReLU tidak jenuh di sisi positif.'),
    ],
  },
  {
    id: 'eth-pai', uni: 'ETH', title: 'Probabilistic Artificial Intelligence', verified: true,
    official: '263-5210-00 · Autumn · 8 ECTS · Core MI (MSc CS) & Core Data Analysis (MSc DS)',
    description: 'AI yang memodelkan ketidakpastian: inferensi Bayesian, model probabilistik, pengambilan keputusan sekuensial. Ringkasan persiapan, bukan teks resmi.',
    prereq: ['Probabilitas formal (Gaussian multivariat, Bayes)', 'Aljabar linier', 'Kalkulus & optimisasi dasar'],
    chapters: ['Bayesian linear regression', 'Gaussian processes', 'Variational inference', 'MCMC', 'Bayesian deep learning & ketidakpastian', 'Active learning & Bayesian optimization', 'MDP & reinforcement learning'],
    have: ['Metode Statistika (AB): dasar inferensi', 'KA (AB): pencarian & agen'],
    relearn: ['Gaussian bersyarat & marginal (rumus blok)', 'KL divergence, ELBO', 'Rantai Markov dasar', 'Persamaan Bellman'],
    resources: [R.pml, R.gpml, R.mml, R.vvz],
    exercises: ['Turunkan posterior Bayesian linear regression (prior Gaussian)', 'Implementasi GP regression dengan kernel RBF di NumPy', 'Value iteration pada gridworld 4×4'],
    miniProject: 'Bayesian optimization untuk tuning hyperparameter model NER Anda (GP + expected improvement). Bandingkan dengan random search.',
    quiz: [
      cq('c-pai-1', 'PAI', 'Pada GP regression, variansi posterior di titik uji…', ['Bergantung pada nilai y training', 'Hanya bergantung pada lokasi input training & kernel, tidak pada nilai y', 'Selalu nol', 'Sama dengan variansi noise'], 1, 'Σ* = k(x*, x*) − k*ᵀ(K + σ²I)⁻¹k* tidak memuat y.'),
      cq('c-pai-2', 'PAI', 'Memaksimalkan ELBO ekuivalen dengan…', ['Memaksimalkan KL(q‖p)', 'Meminimalkan KL(q(z) ‖ p(z|x))', 'Meminimalkan likelihood', 'Memaksimalkan entropi prior'], 1, 'log p(x) = ELBO + KL(q‖p(z|x)). Karena log p(x) tetap, menaikkan ELBO menurunkan KL.'),
    ],
  },
  {
    id: 'eth-ods', uni: 'ETH', title: 'Optimization for Data Science', verified: true,
    official: '261-5110-00 · Autumn · 10 ECTS · Core MI & TCS (MSc CS); Core Data Management & Processing (MSc DS)',
    description: 'Teori & algoritma optimisasi untuk ML/data science, terutama analisis konvergensi. Ringkasan persiapan, bukan teks resmi.',
    prereq: ['Kalkulus multivariabel (gradient, Hessian)', 'Aljabar linier (norma, eigen)', 'Kemampuan membaca & menulis bukti'],
    chapters: ['Konveksitas & sifat fungsi (smooth, strongly convex)', 'Gradient descent & laju konvergensi', 'Projected/proximal gradient', 'Stochastic gradient descent', 'Accelerated methods', 'Coordinate descent', 'Non-convex optimization (konsep)', 'Metode orde-2 (Newton)'],
    have: ['Komputasi Numerik (A)', 'Penggunaan optimizer di praktik ML'],
    relearn: ['Bukti konvergensi GD untuk fungsi L-smooth', 'Dualitas & KKT', 'Inequality dasar (Cauchy-Schwarz, Jensen)'],
    resources: [R.boyd, R.mml, R.vvz],
    exercises: ['Buktikan f(x_{t+1}) ≤ f(x_t) − (1/2L)‖∇f(x_t)‖² untuk η = 1/L', 'Implementasi proximal gradient (ISTA) untuk lasso', 'Bandingkan GD, SGD, dan momentum pada logistic regression'],
    miniProject: 'Benchmark konvergensi GD/SGD/Adam/L-BFGS pada logistic regression berdimensi tinggi (fitur TF-IDF berita). Plot gap optimalitas vs iterasi (skala log).',
    quiz: [
      cq('c-ods-1', 'ODS', 'Untuk f konveks dan L-smooth, GD dengan η = 1/L memiliki laju f(x_T) − f* = …', ['O(1/T)', 'O(1/√T)', 'O(e^{−T})', 'Tidak konvergen'], 0, 'Laju sublinear O(1/T). Laju linear (eksponensial) memerlukan strong convexity.'),
      cq('c-ods-2', 'ODS', 'Operator proximal untuk λ‖x‖₁ adalah…', ['Clipping', 'Soft-thresholding', 'Normalisasi', 'Projection ke simplex'], 1, 'prox(v)ᵢ = sign(vᵢ)·max(|vᵢ| − λ, 0).'),
    ],
  },
  {
    id: 'eth-mp', uni: 'ETH', title: 'Machine Perception', verified: false,
    official: 'TIDAK tercantum di katalog core/core-elective major MSc CS (29.04.2026) maupun katalog tentatif MSc DS (Des 2026). Cek VVZ apakah masih ditawarkan atau berganti nama.',
    description: 'Topik umum: deep learning untuk persepsi visual & multimodal (CNN, model generatif, pose/aktivitas manusia, 3D). Karena status penawarannya tidak terverifikasi, perlakukan halaman ini sebagai persiapan computer vision lanjut yang tetap berguna untuk Computer Vision (263-5902-00, 8 ECTS) dan 3D Vision yang terverifikasi.',
    prereq: ['Deep learning dasar', 'Aljabar linier & probabilitas', 'PyTorch'],
    chapters: ['CNN modern & transfer learning', 'Deteksi & segmentasi', 'Model generatif (VAE/GAN/diffusion)', 'Estimasi pose & tracking', '3D vision dasar (kamera, geometri)', 'Multimodal (vision-language)'],
    have: ['Visi Komputer (A)', 'Deep learning praktis'],
    relearn: ['Geometri kamera (proyeksi, epipolar)', 'Dasar probabilistik model generatif'],
    resources: [R.cs231n, R.szeliski, R.d2l, R.vvz],
    exercises: ['Implementasi kalibrasi kamera sederhana (DLT) di NumPy', 'Fine-tune detektor objek pra-latih pada dataset kecil'],
    miniProject: 'Klasifikasi citra jentik/nyamuk (dataset publik) sebagai pelengkap tema DBD: transfer learning + analisis Grad-CAM.',
    quiz: [
      cq('c-mp-1', 'MP', 'Matriks intrinsik kamera K memuat…', ['Rotasi & translasi kamera', 'Focal length & titik pusat (principal point)', 'Distorsi lensa saja', 'Posisi objek di dunia'], 1, 'Intrinsik: f_x, f_y, c_x, c_y (dan skew). Rotasi/translasi termasuk parameter ekstrinsik.'),
    ],
  },
  {
    id: 'eth-cs', uni: 'ETH', title: 'Computational Statistics', verified: true,
    official: '401-3632-00 · Spring · 8 ECTS · Core Data Analysis (MSc DS); core elective MI (MSc CS)',
    description: 'Metode statistik modern berbasis komputasi (regresi, nonparametrik, resampling, high-dimensional). Ringkasan persiapan, bukan teks resmi.',
    prereq: ['Regresi linear & inferensi', 'Probabilitas', 'R atau Python'],
    chapters: ['Regresi linear & diagnostik', 'Regresi nonparametrik (kernel, spline)', 'Cross-validation', 'Bootstrap', 'Klasifikasi (LDA, logistic)', 'Model fleksibel (GAM, tree, random forest)', 'High-dimensional (lasso, ridge)'],
    have: ['Metode Statistika (AB)', 'Pembelajaran Mesin (A)'],
    relearn: ['Inferensi regresi (SE, uji t, interval)', 'Bootstrap & CV secara formal', 'Bahasa R dasar (sering dipakai di D-MATH)'],
    resources: [R.islr, R.esl, R.vvz],
    exercises: ['Bootstrap CI untuk koefisien regresi', 'Bandingkan LOOCV dan 10-fold CV pada smoothing spline'],
    miniProject: 'Model jumlah kasus DBD per kabupaten vs curah hujan & waktu (data publik): GAM vs regresi Poisson. Laporkan diagnostik.',
    quiz: [
      cq('c-cs-1', 'CompStat', 'Bootstrap non-parametrik mengambil sampel…', ['Tanpa pengembalian berukuran n/2', 'Dengan pengembalian berukuran n dari data', 'Dari distribusi normal', 'Hanya outlier'], 1, 'Resampling dengan pengembalian berukuran n meniru variabilitas sampling.'),
      cq('c-cs-2', 'CompStat', 'Lasso dibanding ridge lebih cocok ketika…', ['Semua fitur relevan dan berkorelasi tinggi', 'Diduga hanya sedikit fitur yang relevan (sparse)', 'n sangat besar dan p kecil', 'Tidak ada noise'], 1, 'Penalti L1 menghasilkan seleksi variabel (koefisien nol).'),
    ],
  },
  {
    id: 'eth-moi', uni: 'ETH', title: 'Mathematics of Information', verified: true,
    official: 'Spring · 9 ECTS · Core Data Analysis (MSc DS, nomor 227-0434-00), core elective MI (MSc CS, nomor 227-0434-10)',
    description: 'Fondasi matematis representasi sinyal & informasi (basis, frame, sparsity, compressed sensing, aspek teori informasi). Ringkasan persiapan, bukan teks resmi.',
    prereq: ['Aljabar linier lanjut (ruang Hilbert dasar)', 'Analisis/kalkulus', 'Probabilitas', 'Kemampuan bukti'],
    chapters: ['Ruang vektor bernorma & inner product', 'Basis ortonormal, frame', 'Representasi sparse', 'Compressed sensing (RIP, ℓ1 recovery)', 'Sampling & ketidakpastian', 'Dasar teori informasi (entropi)'],
    have: ['Aljabar Linier (A)', 'Komputasi Numerik (A)'],
    relearn: ['Bukti aljabar linier abstrak', 'Analisis fungsional dasar (konsep)', 'Entropi & mutual information'],
    resources: [R.ocw1806, R.mml, R.vvz],
    exercises: ['Buktikan identitas Parseval untuk basis ortonormal berhingga', 'Rekonstruksi sinyal sparse dengan ℓ1 (ISTA) dari pengukuran acak'],
    miniProject: 'Eksperimen phase transition compressed sensing: probabilitas rekonstruksi vs (m/n, k/m).',
    quiz: [
      cq('c-moi-1', 'MoI', 'Dalam compressed sensing, ℓ1-minimization dipakai karena…', ['ℓ0 tidak konveks dan NP-hard, ℓ1 adalah relaksasi konveksnya', 'ℓ1 selalu memberi solusi padat', 'ℓ2 tidak terdefinisi', 'Lebih cepat dari FFT'], 0, 'ℓ1 adalah relaksasi konveks terdekat dari ℓ0, dengan jaminan pemulihan di bawah RIP.'),
    ],
  },
  {
    id: 'eth-afds', uni: 'ETH', title: 'Algorithmic Foundations of Data Science', verified: true,
    official: '263-4508-00 · Spring · 10 ECTS · Core TCS (MSc CS); Core Data Management & Processing (MSc DS)',
    description: 'Algoritma dengan jaminan untuk data besar: randomisasi, geometri dimensi tinggi, sketching/streaming, metode spektral. Ringkasan persiapan, bukan teks resmi.',
    prereq: ['Algoritma & struktur data', 'Probabilitas (concentration bounds)', 'Aljabar linier', 'Bukti formal'],
    chapters: ['Geometri dimensi tinggi', 'Dimensionality reduction (Johnson-Lindenstrauss)', 'Streaming & sketching', 'Metode spektral & clustering', 'Random walks', 'Sparse recovery & learning theory dasar'],
    have: ['SDA (A), Teori Graf (A)', 'Aljabar Linier (A)'],
    relearn: ['Ketaksamaan Markov, Chebyshev, Chernoff', 'Analisis algoritma acak', 'Teknik bukti (Struktur Diskrit B)'],
    resources: [R.fods, R.uml, R.vvz],
    exercises: ['Buktikan Chebyshev dari Markov', 'Implementasi Count-Min Sketch dan ukur error vs lebar tabel', 'Uji empiris JL: distorsi jarak vs dimensi proyeksi'],
    miniProject: 'Deteksi topik/kata sering dari aliran berita (streaming) dengan Count-Min Sketch + heavy hitters. Bandingkan memori vs akurasi dengan Counter penuh.',
    quiz: [
      cq('c-afds-1', 'AFDS', 'Lemma Johnson-Lindenstrauss menyatakan n titik dapat diproyeksikan ke dimensi…', ['O(n)', 'O(log n / ε²) dengan distorsi jarak ≤ (1 ± ε)', 'O(√n)', 'Tetap d'], 1, 'Dimensi target tidak bergantung pada d asli, hanya log n / ε².'),
      cq('c-afds-2', 'AFDS', 'Ketaksamaan Markov: untuk X ≥ 0, P(X ≥ a) ≤ …', ['E[X]/a', 'Var(X)/a²', 'e^{−a}', 'a·E[X]'], 0, 'P(X ≥ a) ≤ E[X]/a untuk a > 0.'),
    ],
  },
  /* ---------------- UM ---------------- */
  {
    id: 'um-aml', uni: 'UM', title: 'Advanced Machine Learning (WOA7015 / MAI core)', verified: true,
    official: 'Core Master of AI; core MCS Applied Computing (WOA7015, 3 kredit). Silabus rinci tidak tersedia di halaman program.',
    description: 'Lanjutan ML untuk master: model lanjut, evaluasi, dan penerapan. Bab di bawah adalah rekomendasi persiapan buatan, bukan silabus resmi UM.',
    prereq: ['ML dasar', 'Statistika', 'Python'],
    chapters: ['Review supervised learning', 'Ensemble & boosting', 'Kernel methods', 'Neural networks', 'Unsupervised & semi-supervised', 'Evaluasi & eksperimen'],
    have: ['Pembelajaran Mesin (A)'], relearn: ['Derivasi model (logistic, SVM)', 'Desain eksperimen & uji statistik'],
    resources: [R.islr, R.cs229],
    exercises: ['Bandingkan boosting vs random forest pada data tabular', 'Uji signifikansi perbedaan dua model (McNemar)'],
    miniProject: 'Replikasi satu paper ML aplikatif (kesehatan publik) dan laporkan perbedaan hasil.',
    quiz: [cq('c-umaml-1', 'UM AML', 'Uji yang cocok untuk membandingkan dua classifier pada test set yang sama adalah…', ['t-test independen', 'McNemar test', 'Chi-square goodness of fit', 'ANOVA satu arah'], 1, 'McNemar memakai tabel disagreement berpasangan dari dua model pada sampel yang sama.')],
  },
  {
    id: 'um-nlp', uni: 'UM', title: 'Natural Language Processing (MAI core / MDS elective)', verified: true,
    official: 'Core Master of AI; elective Master in Data Science. Silabus rinci tidak tersedia di halaman program.',
    description: 'Area terkuat Anda. Bab berikut adalah rekomendasi persiapan buatan, fokus pada kedalaman riset.',
    prereq: ['ML & DL dasar', 'Probabilitas'],
    chapters: ['Representasi teks & embedding', 'Sequence labeling (NER, CRF)', 'Transformer & pretrained LM', 'LLM: prompting, fine-tuning, evaluasi', 'NLP low-resource (bahasa Indonesia)', 'Information extraction & linking'],
    have: ['NLP (A)', 'TA: GLiNER vs Qwen untuk NER'], relearn: ['CRF & decoding Viterbi', 'Metrik evaluasi IE (span-level F1)'],
    resources: [R.slp, R.d2l],
    exercises: ['Implementasi Viterbi untuk HMM tagger kecil', 'Hitung span-level precision/recall/F1 untuk prediksi NER'],
    miniProject: 'Perluas TA: linking entitas lokasi ke kode wilayah administratif + evaluasi end-to-end.',
    quiz: [cq('c-umnlp-1', 'UM NLP', 'Pada evaluasi NER span-level ketat, prediksi "Banda" untuk gold "Banda Aceh" dihitung…', ['Benar', 'Salah (false positive sekaligus false negative)', 'Setengah benar', 'Diabaikan'], 1, 'Batas span tidak cocok, sehingga dihitung 1 FP dan 1 FN pada evaluasi exact match.')],
  },
  {
    id: 'um-cvip', uni: 'UM', title: 'Computer Vision and Image Processing (MAI core)', verified: true,
    official: 'Core Master of AI. Silabus rinci tidak tersedia di halaman program.',
    description: 'Bab berikut adalah rekomendasi persiapan buatan.',
    prereq: ['Aljabar linier', 'Deep learning dasar'],
    chapters: ['Pemrosesan citra (filter, konvolusi, frekuensi)', 'Fitur klasik (edge, corner, SIFT)', 'CNN & transfer learning', 'Deteksi & segmentasi', 'Geometri kamera dasar'],
    have: ['Visi Komputer (A)'], relearn: ['Transformasi Fourier 2D', 'Geometri proyektif'],
    resources: [R.szeliski, R.cs231n],
    exercises: ['Implementasi konvolusi 2D & Sobel di NumPy', 'Transfer learning ResNet pada dataset kecil'],
    miniProject: 'Segmentasi genangan air dari citra (potensi sarang nyamuk) dengan U-Net kecil.',
    quiz: [cq('c-umcv-1', 'UM CV', 'Filter Gaussian pada citra terutama berfungsi untuk…', ['Mempertajam tepi', 'Menghaluskan/mengurangi noise frekuensi tinggi', 'Mendeteksi sudut', 'Menambah kontras'], 1, 'Gaussian adalah low-pass filter.')],
  },
  {
    id: 'um-ethics', uni: 'UM', title: 'Data Privacy and AI Ethics (MAI core)', verified: true,
    official: 'Core Master of AI. Silabus rinci tidak tersedia di halaman program.',
    description: 'Bab berikut adalah rekomendasi persiapan buatan. Relevan juga untuk wawancara BI/OJK (pelindungan data).',
    prereq: ['ML dasar'],
    chapters: ['Prinsip etika AI (fairness, accountability, transparency)', 'Privasi: anonimisasi, re-identification, differential privacy', 'Regulasi pelindungan data (konsep, termasuk UU PDP Indonesia)', 'Bias & fairness metrics', 'Explainability'],
    have: ['Pengalaman data publik (berita)'], relearn: ['Differential privacy (ε, mekanisme Laplace)', 'Metrik fairness'],
    resources: [R.pml],
    exercises: ['Terapkan mekanisme Laplace pada query count dan ukur trade-off privasi-akurasi', 'Hitung demographic parity & equalized odds pada classifier'],
    miniProject: 'Audit bias model NER Anda terhadap nama wilayah (Aceh vs Jawa) dan tulis laporan model card.',
    quiz: [cq('c-umeth-1', 'UM Ethics', 'Pada differential privacy, ε yang lebih kecil berarti…', ['Privasi lebih lemah, akurasi lebih tinggi', 'Privasi lebih kuat, noise lebih besar', 'Tidak ada noise', 'Data dienkripsi'], 1, 'ε kecil membuat output kurang sensitif terhadap satu individu, sehingga noise lebih besar.')],
  },
  {
    id: 'um-stat', uni: 'UM', title: 'Statistics for Data Science (MDS elective)', verified: true,
    official: 'Elective Master in Data Science. Silabus rinci tidak tersedia di halaman program.',
    description: 'Bab berikut adalah rekomendasi persiapan buatan.',
    prereq: ['Probabilitas dasar'],
    chapters: ['Statistik deskriptif & visualisasi', 'Distribusi sampling & CLT', 'Estimasi & CI', 'Uji hipotesis & A/B testing', 'Regresi & ANOVA'],
    have: ['Metode Statistika (AB)'], relearn: ['Power analysis', 'Multiple testing correction'],
    resources: [R.islr],
    exercises: ['Desain A/B test: hitung ukuran sampel untuk efek 2 pp', 'Koreksi Bonferroni vs Benjamini-Hochberg'],
    miniProject: 'Analisis musiman kasus DBD (data publik) dengan uji tren dan visualisasi.',
    quiz: [cq('c-umstat-1', 'UM Stat', 'Central Limit Theorem menyatakan bahwa…', ['Data selalu berdistribusi normal', 'Distribusi rata-rata sampel mendekati normal untuk n besar (variansi berhingga)', 'Median = mean', 'Variansi sampel = 0'], 1, 'CLT berlaku untuk rata-rata sampel i.i.d. dengan variansi berhingga.')],
  },
  {
    id: 'um-bdm', uni: 'UM', title: 'Big Data Management (MDS core)', verified: true,
    official: 'Core Master in Data Science. Silabus rinci tidak tersedia di halaman program.',
    description: 'Bab berikut adalah rekomendasi persiapan buatan.',
    prereq: ['SQL', 'Dasar sistem terdistribusi'],
    chapters: ['Model data (relasional, NoSQL)', 'Distributed storage (HDFS, object storage)', 'MapReduce & Spark', 'Data pipeline & ETL', 'Data warehouse/lakehouse'],
    have: ['SQL', 'Power BI'], relearn: ['Spark (PySpark)', 'Partisi & skema terdistribusi'],
    resources: [R.fods],
    exercises: ['Tulis word count dengan PySpark', 'Rancang skema bintang untuk data kasus penyakit'],
    miniProject: 'Pipeline ETL berita → entitas → tabel fakta wilayah-waktu (lanjutan TA) dengan Spark lokal.',
    quiz: [cq('c-umbdm-1', 'UM BDM', 'Di Spark, transformasi bersifat "lazy" berarti…', ['Dieksekusi segera', 'Baru dieksekusi saat ada action', 'Tidak pernah dieksekusi', 'Hanya di driver'], 1, 'Spark membangun DAG dan baru mengeksekusinya ketika action (mis. count, collect) dipanggil.')],
  },
  {
    id: 'um-algo', uni: 'UM', title: 'Advanced Algorithms (WOA7001, MCS-AC core)', verified: true,
    official: 'WOA7001 · 3 kredit · core MCS Applied Computing. Silabus rinci tidak tersedia di halaman program.',
    description: 'Bab berikut adalah rekomendasi persiapan buatan, sinergis dengan modul LeetCode.',
    prereq: ['SDA', 'Matematika diskrit'],
    chapters: ['Analisis asimtotik & rekurensi (Master theorem)', 'Divide & conquer', 'Greedy & DP', 'Algoritma graf (shortest path, MST, flow)', 'NP-completeness', 'Algoritma aproksimasi & acak'],
    have: ['SDA (A)', 'Teori Graf (A)'], relearn: ['Bukti kebenaran greedy', 'Reduksi NP'],
    resources: [R.fods],
    exercises: ['Selesaikan T(n) = 2T(n/2) + n dengan Master theorem', 'Implementasi Dijkstra dengan heap'],
    miniProject: 'Optimasi rute distribusi logistik (mis. distribusi bantuan antar kabupaten) dengan shortest path + heuristik.',
    quiz: [cq('c-umalgo-1', 'UM Algo', 'T(n) = 2T(n/2) + n memiliki solusi…', ['Θ(n)', 'Θ(n log n)', 'Θ(n²)', 'Θ(log n)'], 1, 'Kasus 2 Master theorem: f(n) = Θ(n^{log₂2}) = Θ(n), sehingga Θ(n log n).')],
  },
  {
    id: 'um-cloud', uni: 'UM', title: 'Cloud Computing (WOA7016, MCS-AC core)', verified: true,
    official: 'WOA7016 · 3 kredit · core MCS Applied Computing. Silabus rinci tidak tersedia di halaman program.',
    description: 'Bab berikut adalah rekomendasi persiapan buatan.',
    prereq: ['Jaringan & OS dasar'],
    chapters: ['Model layanan (IaaS/PaaS/SaaS)', 'Virtualisasi & container', 'Orkestrasi (Kubernetes konsep)', 'Skalabilitas & ketersediaan', 'Keamanan cloud', 'Serverless'],
    have: ['Deploy web (Next.js/Nuxt)'], relearn: ['Container & Docker', 'Konsep sistem terdistribusi (CAP)'],
    resources: [],
    exercises: ['Containerize platform web TA dengan Docker', 'Jelaskan trade-off CAP dengan contoh'],
    miniProject: 'Deploy pipeline NER TA sebagai API container dengan autoscaling sederhana.',
    quiz: [cq('c-umcloud-1', 'UM Cloud', 'Teorema CAP menyatakan sistem terdistribusi saat partisi jaringan harus memilih antara…', ['Cost dan performance', 'Consistency dan availability', 'CPU dan memori', 'Keamanan dan kecepatan'], 1, 'Saat partisi (P) terjadi, sistem harus memilih konsistensi (C) atau ketersediaan (A).')],
  },
]

export const qCourses: Question[] = [...COURSES.flatMap((c) => c.quiz), ...EXTRA_COURSES]
