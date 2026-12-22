import { EXTRA_MATH } from './study/questions'
import type { Question } from './types'

export interface MathProblem { level: 'Easy' | 'Medium' | 'Hard'; q: string; steps: string[] }
export interface MathTopic {
  id: string
  area: string
  title: string
  intuition: string
  formulas: { label: string; tex: string; note?: string }[]
  example: { q: string; steps: string[] }
  manual: string
  numpy: { task: string; code: string }
  problems: MathProblem[]
  mastery: string[]
  courses: string[]
}

export const MATH_AREAS = ['Aljabar linier', 'Kalkulus', 'Probabilitas & statistika', 'Optimisasi', 'Matematika diskrit']

export const MATH_TOPICS: MathTopic[] = [
  /* ---------------- Aljabar linier ---------------- */
  {
    id: 'la-vec', area: 'Aljabar linier', title: 'Vektor, matriks, dot product, proyeksi',
    intuition: 'Vektor adalah daftar angka yang dapat dipandang sebagai panah atau titik. Dot product mengukur seberapa "searah" dua vektor, sehingga menjadi dasar cosine similarity untuk embedding NLP. Matriks adalah transformasi linear: perkalian matriks berarti menyusun dua transformasi.',
    formulas: [
      { label: "Dot product", tex: "\\boldsymbol{u}\\cdot\\boldsymbol{v}=\\sum_{i=1}^{n}u_i v_i=\\lVert\\boldsymbol{u}\\rVert_2\\lVert\\boldsymbol{v}\\rVert_2\\cos\\theta", note: "Kalikan komponen yang seposisi, lalu jumlahkan. Sudut θ terdefinisi jika kedua vektor tak nol." },
      { label: "Panjang vektor", tex: "\\lVert\\boldsymbol{u}\\rVert_2=\\sqrt{\\boldsymbol{u}\\cdot\\boldsymbol{u}}", note: "Kuadratkan tiap komponen, jumlahkan, lalu ambil akarnya." },
      { label: "Proyeksi v ke arah u", tex: "\\operatorname{proj}_{\\boldsymbol{u}}(\\boldsymbol{v})=\\frac{\\boldsymbol{v}\\cdot\\boldsymbol{u}}{\\boldsymbol{u}\\cdot\\boldsymbol{u}}\\boldsymbol{u}", note: "Hasilnya terletak pada garis yang direntang oleh u. Jika v tegak lurus u, proyeksinya nol. Vektor u harus tak nol." },
      { label: "Perkalian matriks", tex: "(AB)_{ij}=\\sum_{k=1}^{p} A_{ik}B_{kj}", note: "Ambil dot product baris i dari A dan kolom j dari B. Keduanya harus punya p komponen." },
      { label: "Transpose hasil kali", tex: "(AB)^{\\mathsf T}=B^{\\mathsf T}A^{\\mathsf T}", note: "Saat hasil kali ditranspos, urutan matriksnya terbalik." },
    ],
    example: {
      q: 'Diketahui u = (3, 4) dan v = (2, 1). Berapa panjang u dan proyeksi v pada u?',
      steps: [
        'Panjang u adalah akar dari 3² + 4², yaitu 5.',
        'Dot product v dengan u adalah 2 × 3 + 1 × 4 = 10. Dot product u dengan dirinya sendiri adalah 25.',
        'Kalikan u dengan 10/25 = 0,4. Komponen proyeksinya adalah x = 1,2 dan y = 1,6.',
      ],
    },
    manual: 'Hitung cos θ antara (1, 2, 2) dan (2, 0, 1), lalu tentukan apakah sudutnya < 90°.',
    numpy: { task: 'Bandingkan tiga embedding. Cosine similarity membandingkan arah tiap pasangan, jadi bagi dulu setiap baris dengan panjangnya. Diagonal hasilnya bernilai 1 karena setiap vektor dibandingkan dengan dirinya sendiri.', code: `import numpy as np

embeddings = np.array([
    [1, 0, 1],
    [0, 1, 1],
    [1, 1, 0],
], dtype=float)

# Hitung panjang tiap vektor, lalu ubah panjangnya menjadi 1.
lengths = np.linalg.norm(embeddings, axis=1, keepdims=True)
unit_vectors = embeddings / lengths

# Entri [i, j] membandingkan arah vektor i dan j.
similarities = unit_vectors @ unit_vectors.T
print(np.round(similarities, 3))

# [[1.  0.5 0.5]
#  [0.5 1.  0.5]
#  [0.5 0.5 1. ]]` },
    problems: [
      { level: 'Easy', q: 'Hitung (1, 2, 3)·(4, −5, 6).', steps: ['1·4 + 2·(−5) + 3·6', '= 4 − 10 + 18 = 12.'] },
      { level: 'Medium', q: 'Cosine similarity dan sudut antara a = (1, 0, 1) dan b = (0, 1, 1)?', steps: ['a·b = 0 + 0 + 1 = 1.', '‖a‖ = ‖b‖ = √2, jadi ‖a‖‖b‖ = 2.', 'cos θ = 1/2, sehingga θ = 60°.'] },
      { level: 'Hard', q: 'Buktikan (AB)ᵀ = BᵀAᵀ.', steps: ['((AB)ᵀ)ᵢⱼ = (AB)ⱼᵢ = Σₖ Aⱼₖ Bₖᵢ.', '(BᵀAᵀ)ᵢⱼ = Σₖ (Bᵀ)ᵢₖ (Aᵀ)ₖⱼ = Σₖ Bₖᵢ Aⱼₖ.', 'Kedua ekspresi sama untuk setiap i, j. ∎'] },
    ],
    mastery: ['Dapat menghitung dot product, norma, proyeksi tanpa kalkulator', 'Menjelaskan cosine similarity pada embedding', 'Mengecek dimensi perkalian matriks secara otomatis'],
    courses: ['ETH Advanced Machine Learning', 'ETH Deep Learning', 'UM Natural Language Processing'],
  },
  {
    id: 'la-sys', area: 'Aljabar linier', title: 'Sistem persamaan, rank, basis, ruang null',
    intuition: 'Ax = b menanyakan kombinasi kolom A mana yang menghasilkan b. Rank adalah jumlah kolom (atau baris) yang benar-benar independen, yaitu "dimensi informasi" matriks. Basis adalah himpunan vektor independen minimal yang merentang suatu ruang.',
    formulas: [
      { label: "Syarat sistem konsisten", tex: "A\\boldsymbol{x}=\\boldsymbol{b}\\ \\text{punya solusi}\\iff\\operatorname{rank}(A)=\\operatorname{rank}([A\\mid\\boldsymbol{b}])" },
      { label: "Solusi tunggal untuk matriks persegi", tex: "\\det(A)\\ne0\\iff\\operatorname{rank}(A)=n" },
      { label: "Rank dan dimensi ruang null", tex: "\\operatorname{rank}(A)+\\dim\\ker(A)=\\text{jumlah kolom }A" },
      { label: "Aturan Cramer", tex: "x_i=\\frac{\\det(A_i)}{\\det(A)}", note: "Jika A persegi dan determinannya tak nol, ganti kolom i dengan vektor b untuk membentuk Aᵢ." },
    ],
    example: { q: 'Selesaikan x + 2y = 5, 3x + 4y = 11.', steps: ['det A = 1·4 − 2·3 = −2 ≠ 0, jadi solusi tunggal.', 'x = (5·4 − 2·11)/(−2) = (20 − 22)/(−2) = 1.', 'y = (1·11 − 3·5)/(−2) = (11 − 15)/(−2) = 2.', 'Cek: 1 + 4 = 5 ✓, 3 + 8 = 11 ✓.'] },
    manual: 'Selesaikan dengan eliminasi Gauss: 2x + y − z = 1; x − y + 2z = 5; 3x + 2y + z = 10. (Jawaban: x = 1, y = 2, z = 3. Verifikasi sendiri.)',
    numpy: { task: 'Selesaikan SPL dan cek rank.', code: `import numpy as np
A = np.array([[2, 1, -1], [1, -1, 2], [3, 2, 1]], float)
b = np.array([1, 5, 10], float)
print(np.linalg.solve(A, b))          # [1. 2. 3.]
print(np.linalg.matrix_rank(A))       # 3` },
    problems: [
      { level: 'Easy', q: 'Hitung AB untuk A = [[1, 2], [0, 1]], B = [[3, 0], [1, 2]].', steps: ['Baris 1: [1·3 + 2·1, 1·0 + 2·2] = [5, 4].', 'Baris 2: [0·3 + 1·1, 0·0 + 1·2] = [1, 2].', 'AB = [[5, 4], [1, 2]].'] },
      { level: 'Medium', q: 'Untuk nilai k berapa sistem x + y = 2, 2x + ky = 4 memiliki tak hingga banyak solusi?', steps: ['det = k − 2. Agar tidak tunggal, k = 2.', 'Untuk k = 2, persamaan kedua = 2 × persamaan pertama (konsisten).', 'Jadi k = 2 menghasilkan tak hingga solusi.'] },
      { level: 'Hard', q: 'Tentukan rank dan basis ruang null dari A = [[1, 2, 3], [2, 4, 6], [1, 0, 1]].', steps: ['Baris 2 = 2 × baris 1. Baris 1 dan 3 independen, jadi rank = 2.', 'Rank–nullity: dim N(A) = 3 − 2 = 1.', 'Selesaikan x + 2y + 3z = 0 dan x + z = 0: x = −z, lalu 2y = −2z, sehingga y = −z.', 'Basis N(A): (−1, −1, 1). Cek: −1 − 2 + 3 = 0 ✓; −1 + 0 + 1 = 0 ✓.'] },
    ],
    mastery: ['Eliminasi Gauss 3×3 tanpa kesalahan dalam < 10 menit', 'Menentukan rank & dimensi ruang null', 'Menjelaskan kapan SPL tidak punya / punya tak hingga solusi'],
    courses: ['ETH Mathematics of Information', 'ETH Computational Statistics (regresi)', 'UM Advanced Machine Learning'],
  },
  {
    id: 'la-eig', area: 'Aljabar linier', title: 'Eigenvalue, eigenvector, SVD, PCA',
    intuition: 'Eigenvector adalah arah yang hanya diregangkan (tidak diputar) oleh matriks, dan eigenvalue adalah faktor regangannya. SVD menguraikan matriks apa pun menjadi rotasi, skala, rotasi. Dasar PCA, kompresi, dan analisis embedding.',
    formulas: [
      { label: "Eigenvalue dan eigenvector", tex: "A\\boldsymbol{v}=\\lambda\\boldsymbol{v},\\quad \\boldsymbol{v}\\ne\\boldsymbol{0},\\quad\\det(A-\\lambda I)=0" },
      { label: "Singular value decomposition", tex: "A=U\\Sigma V^{\\mathsf T},\\quad \\sigma_1\\ge\\sigma_2\\ge\\dotsb\\ge0" },
      { label: "PCA pada data yang sudah dipusatkan", tex: "C=\\frac{1}{n-1}X_c^{\\mathsf T} X_c,\\qquad C\\boldsymbol{v}_i=\\lambda_i\\boldsymbol{v}_i", note: "Eigenvector dari C dengan eigenvalue terbesar memberi arah variasi terbesar." },
      { label: "Galat aproksimasi rank k", tex: "A_k=\\sum_{i=1}^{k}\\sigma_i\\boldsymbol{u}_i\\boldsymbol{v}_i^{\\mathsf T},\\qquad \\lVert A-A_k\\rVert_2=\\sigma_{k+1}" },
    ],
    example: { q: 'Eigen dari A = [[2, 1], [1, 2]].', steps: ['det(A − λI) = (2 − λ)² − 1 = 0, jadi λ = 1 atau 3.', 'λ = 3: (A − 3I)v = 0, sehingga v = (1, 1).', 'λ = 1: v = (1, −1).', 'A simetris PSD, sehingga nilai singular = eigenvalue = 3 dan 1.'] },
    manual: 'Cari eigenvalue & eigenvector A = [[4, 1], [2, 3]] dan verifikasi Av = λv.',
    numpy: { task: 'Lakukan PCA manual dengan SVD pada data terpusat.', code: `import numpy as np
rng = np.random.default_rng(0)
X = rng.normal(size=(200, 3)) @ np.array([[3, 0, 0], [1, 1, 0], [0, 0, .2]])
Xc = X - X.mean(axis=0)
U, S, Vt = np.linalg.svd(Xc, full_matrices=False)
explained = S**2 / np.sum(S**2)
print(np.round(explained, 3))   # proporsi variansi tiap komponen
Z = Xc @ Vt[:2].T               # proyeksi ke 2 komponen utama` },
    problems: [
      { level: 'Easy', q: 'Eigenvalue dari diag(4, −1)?', steps: ['Matriks diagonal: eigenvalue = elemen diagonal.', 'λ = 4 dan λ = −1.'] },
      { level: 'Medium', q: 'Eigen dari A = [[4, 1], [2, 3]].', steps: ['trace = 7, det = 12 − 2 = 10, sehingga λ² − 7λ + 10 = 0, jadi λ = 5 atau 2.', 'λ = 5: [[−1, 1], [2, −2]]v = 0, sehingga v = (1, 1).', 'λ = 2: [[2, 1], [2, 1]]v = 0, sehingga v = (1, −2).', 'Cek: A(1, −2) = (2, −4) = 2(1, −2) ✓.'] },
      { level: 'Hard', q: 'A berukuran 4×3 dengan nilai singular 5, 3, 0,5. Berapa rank A, galat spektral, dan galat Frobenius aproksimasi rank-2 terbaik?', steps: ['Rank = jumlah nilai singular > 0 = 3.', 'Eckart–Young: galat spektral = σ₃ = 0,5.', 'Galat Frobenius = √(σ₃²) = 0,5 (hanya satu nilai singular yang dibuang).'] },
    ],
    mastery: ['Menghitung eigen 2×2 dengan trace/det', 'Menjelaskan hubungan SVD dan PCA', 'Menginterpretasi explained variance'],
    courses: ['ETH Advanced Machine Learning (PCA, kernel)', 'ETH Mathematics of Information', 'ETH Machine Perception', 'UM Computer Vision and Image Processing'],
  },
  /* ---------------- Kalkulus ---------------- */
  {
    id: 'ca-der', area: 'Kalkulus', title: 'Limit, turunan, chain rule',
    intuition: 'Turunan adalah laju perubahan sesaat. Chain rule menghitung turunan fungsi tersusun, dan inilah inti backpropagation: gradien dialirkan mundur melalui komposisi lapisan.',
    formulas: [
      { label: "Aturan rantai", tex: "(f\\circ g)^\\prime(x)=f^\\prime(g(x))\\,g^\\prime(x)" },
      { label: "Eksponensial dan logaritma", tex: "\\frac{\\mathrm d}{\\mathrm dx}e^x=e^x,\\qquad \\frac{\\mathrm d}{\\mathrm dx}\\ln x=\\frac1x\\quad(x>0)" },
      { label: "Sigmoid", tex: "\\sigma(x)=\\frac1{1+e^{-x}},\\qquad \\sigma^\\prime(x)=\\sigma(x)\\bigl(1-\\sigma(x)\\bigr)" },
      { label: "Aturan L’Hôpital", tex: "\\lim_{x\\to a}\\frac{f(x)}{g(x)}=\\lim_{x\\to a}\\frac{f^\\prime(x)}{g^\\prime(x)}", note: "Gunakan untuk bentuk 0/0 atau ∞/∞ jika syarat diferensiabilitas dan limit rasio turunan terpenuhi." },
    ],
    example: { q: "Tunjukkan σ'(x) = σ(x)(1 − σ(x)).", steps: ['σ(x) = (1 + e^{−x})^{−1}.', "σ'(x) = −(1 + e^{−x})^{−2}·(−e^{−x}) = e^{−x}/(1 + e^{−x})².", 'Tulis sebagai [1/(1 + e^{−x})]·[e^{−x}/(1 + e^{−x})] = σ(x)·(1 − σ(x)).'] },
    manual: 'Turunkan f(x) = x²·e^{3x} dengan aturan perkalian dan rantai.',
    numpy: { task: 'Verifikasi turunan secara numerik (central difference).', code: `import numpy as np


def sigmoid(x):
    return 1 / (1 + np.exp(-x))


x = 0.7
step = 1e-5

numerical = (sigmoid(x + step) - sigmoid(x - step)) / (2 * step)
value = sigmoid(x)
analytical = value * (1 - value)

print(f"Turunan numerik : {numerical:.10f}")
print(f"Turunan analitik: {analytical:.10f}")
print(f"Selisih         : {abs(numerical - analytical):.2e}")` },
    problems: [
      { level: 'Easy', q: 'd/dx (3x² + 2x − 5)?', steps: ['Turunkan suku demi suku: 6x + 2.'] },
      { level: 'Medium', q: 'd/dx ln(1 + e^{2x})?', steps: ['Luar: 1/(1 + e^{2x}). Dalam: 2e^{2x}.', 'Hasil: 2e^{2x}/(1 + e^{2x}) = 2σ(2x).'] },
      { level: 'Hard', q: 'lim_{x→0} (eˣ − 1 − x)/x².', steps: ['Taylor: eˣ = 1 + x + x²/2 + O(x³).', 'Pembilang = x²/2 + O(x³).', 'Limit = 1/2. (Atau L\'Hôpital dua kali: eˣ/2, lalu 1/2.)'] },
    ],
    mastery: ['Chain rule bertingkat 3 tanpa salah', 'Menurunkan sigmoid, softmax (konsep), log-loss', 'Gradient check numerik di NumPy'],
    courses: ['ETH Deep Learning (backprop)', 'UM Practical Deep Learning'],
  },
  {
    id: 'ca-int', area: 'Kalkulus', title: 'Integral & hubungannya dengan ekspektasi',
    intuition: 'Integral adalah akumulasi (luas di bawah kurva). Dalam probabilitas, ekspektasi variabel kontinu adalah integral x·p(x), dan normalisasi densitas berarti ∫p = 1.',
    formulas: [
      { label: "Aturan pangkat", tex: "\\int x^n\\,\\mathrm dx=\\frac{x^{n+1}}{n+1}+C,\\quad n\\ne-1" },
      { label: "Integral parsial", tex: "\\int u\\,\\mathrm dv=uv-\\int v\\,\\mathrm du" },
      { label: "Ekspektasi variabel kontinu", tex: "\\mathbb{E}[X]=\\int_{\\mathbb R} xp(x)\\,\\mathrm dx,\\qquad \\int_{\\mathbb R}p(x)\\,\\mathrm dx=1" },
      { label: "Integral Gaussian", tex: "\\int_{-\\infty}^{\\infty}e^{-x^2}\\,\\mathrm dx=\\sqrt{\\pi}" },
    ],
    example: { q: 'X ~ Uniform(0, 1). Hitung E[X] dan E[X²].', steps: ['p(x) = 1 pada [0, 1].', 'E[X] = ∫₀¹ x dx = 1/2.', 'E[X²] = ∫₀¹ x² dx = 1/3, sehingga Var = 1/3 − 1/4 = 1/12.'] },
    manual: 'Hitung ∫₀² (3x² − 2x) dx.  (Jawaban: [x³ − x²]₀² = 8 − 4 = 4.)',
    numpy: { task: 'Bandingkan integral numerik dengan Monte Carlo.', code: `import numpy as np
f = lambda x: x * np.exp(-x)
xs = np.linspace(0, 20, 200001)
print(np.trapezoid(f(xs), xs))                 # ≈ 1 (= E[X] untuk Exp(1))
rng = np.random.default_rng(1)
print(rng.exponential(1.0, 1_000_000).mean())  # Monte Carlo ≈ 1` },
    problems: [
      { level: 'Easy', q: '∫ (4x³ + 2) dx?', steps: ['= x⁴ + 2x + C.'] },
      { level: 'Medium', q: 'Untuk X ~ Exp(λ) dengan p(x) = λe^{−λx}, x ≥ 0, tunjukkan ∫p = 1 dan E[X] = 1/λ.', steps: ['∫₀^∞ λe^{−λx} dx = [−e^{−λx}]₀^∞ = 0 − (−1) = 1.', 'E[X] = ∫₀^∞ xλe^{−λx} dx. Parsial: u = x, dv = λe^{−λx}dx, v = −e^{−λx}.', '= [−xe^{−λx}]₀^∞ + ∫₀^∞ e^{−λx} dx = 0 + 1/λ.'] },
      { level: 'Hard', q: '∫ x eˣ dx.', steps: ['u = x, dv = eˣ dx, sehingga du = dx, v = eˣ.', '= x eˣ − ∫ eˣ dx = (x − 1)eˣ + C.', 'Cek: turunkan (x − 1)eˣ menjadi eˣ + (x − 1)eˣ = x eˣ ✓.'] },
    ],
    mastery: ['Integral parsial dasar', 'Menghitung E[X], Var(X) untuk distribusi kontinu sederhana', 'Paham normalisasi densitas'],
    courses: ['ETH Probabilistic Artificial Intelligence', 'ETH Computational Statistics'],
  },
  {
    id: 'ca-multi', area: 'Kalkulus', title: 'Turunan parsial, gradient, Jacobian, Hessian',
    intuition: 'Gradient menunjuk arah kenaikan tercepat fungsi multivariabel, dan gradient descent melangkah ke arah sebaliknya. Hessian menggambarkan kelengkungan: positif definit berarti lembah (minimum lokal).',
    formulas: [
      { label: "Gradien", tex: "\\nabla f=\\left(\\frac{\\partial f}{\\partial x_1},\\ldots,\\frac{\\partial f}{\\partial x_n}\\right)^{\\mathsf T}" },
      { label: "Hessian", tex: "H_{ij}=\\frac{\\partial^2 f}{\\partial x_i\\,\\partial x_j}", note: "Hessian simetris jika turunan kedua kontinu." },
      { label: "Gradien galat kuadrat", tex: "\\nabla_{\\boldsymbol{w}}\\lVert X\\boldsymbol{w}-\\boldsymbol{y}\\rVert_2^2=2X^{\\mathsf T}(X\\boldsymbol{w}-\\boldsymbol{y})" },
      { label: "Gradien bentuk kuadratik", tex: "\\nabla_{\\boldsymbol{x}}(\\boldsymbol{x}^{\\mathsf T}A\\boldsymbol{x})=(A+A^{\\mathsf T})\\boldsymbol{x}" },
    ],
    example: { q: 'f(x, y) = x²y + 3xy². Hitung ∇f dan H di (1, 2).', steps: ['∂f/∂x = 2xy + 3y² → di (1,2): 4 + 12 = 16.', '∂f/∂y = x² + 6xy → 1 + 12 = 13.', 'H = [[2y, 2x + 6y], [2x + 6y, 6x]] → [[4, 14], [14, 6]].'] },
    manual: 'Hitung gradient dan Hessian f(x, y) = eˣ sin y di (0, π/2).',
    numpy: { task: 'Gradient check untuk least squares.', code: `import numpy as np

rng = np.random.default_rng(0)
features = rng.normal(size=(50, 3))
targets = rng.normal(size=50)
weights = rng.normal(size=3)


def squared_error(params):
    residuals = features @ params - targets
    return np.sum(residuals ** 2)


# Perturbasi satu bobot per iterasi agar tiap turunan parsial bisa dicek.
step = 1e-6
numerical = np.empty_like(weights)
for i, direction in enumerate(np.eye(weights.size)):
    error_plus = squared_error(weights + step * direction)
    error_minus = squared_error(weights - step * direction)
    numerical[i] = (error_plus - error_minus) / (2 * step)

analytical = 2 * features.T @ (features @ weights - targets)
print(f"Selisih terbesar: {np.max(np.abs(numerical - analytical)):.2e}")` },
    problems: [
      { level: 'Easy', q: '∇f untuk f(x, y) = x² + y² di (1, −2)?', steps: ['∇f = (2x, 2y) = (2, −4).'] },
      { level: 'Medium', q: 'Tentukan sifat titik kritis f(x, y) = x² + xy + y².', steps: ['∇f = (2x + y, x + 2y) = 0, sehingga (0, 0).', 'H = [[2, 1], [1, 2]], eigenvalue 1 dan 3 > 0, jadi positif definit.', '(0, 0) minimum (global, karena f konveks).'] },
      { level: 'Hard', q: 'Turunkan ∇_w L untuk L(w) = ‖Xw − y‖² dan cari w*.', steps: ['L = (Xw − y)ᵀ(Xw − y) = wᵀXᵀXw − 2yᵀXw + yᵀy.', '∇L = 2XᵀXw − 2Xᵀy = 2Xᵀ(Xw − y).', '∇L = 0 → XᵀXw* = Xᵀy (persamaan normal), w* = (XᵀX)⁻¹Xᵀy bila XᵀX invertibel.'] },
    ],
    mastery: ['Menurunkan gradient bentuk matriks (least squares, kuadratik)', 'Menentukan min/max/saddle dari Hessian', 'Gradient check numerik'],
    courses: ['ETH Optimization for Data Science', 'ETH Deep Learning', 'ETH Advanced Machine Learning'],
  },
  /* ---------------- Probabilitas & statistika ---------------- */
  {
    id: 'pr-bayes', area: 'Probabilitas & statistika', title: 'Probabilitas bersyarat & Teorema Bayes',
    intuition: 'Bayes memperbarui keyakinan setelah melihat bukti. Kesalahan umum adalah mengabaikan prior (base rate): tes yang akurat untuk penyakit langka tetap menghasilkan banyak positif palsu.',
    formulas: [
      { label: "Peluang bersyarat", tex: "P(A\\mid B)=\\frac{P(A\\cap B)}{P(B)},\\quad P(B)>0" },
      { label: "Teorema Bayes", tex: "P(A\\mid B)=\\frac{P(B\\mid A)P(A)}{P(B)}" },
      { label: "Hukum probabilitas total", tex: "P(B)=\\sum_i P(B\\mid A_i)P(A_i)", note: "Kejadian Aᵢ membagi seluruh ruang sampel tanpa tumpang tindih." },
      { label: "Kejadian independen", tex: "P(A\\cap B)=P(A)P(B)" },
    ],
    example: { q: 'Sensitivitas 99%, spesifisitas 95%, prevalensi 1%. P(sakit | positif)?', steps: ['P(+) = 0,99·0,01 + 0,05·0,99 = 0,0099 + 0,0495 = 0,0594.', 'P(sakit|+) = 0,0099/0,0594 ≈ 0,167.', 'Hanya ±16,7%. Prior kecil mendominasi.'] },
    manual: 'Sebuah filter: P(spam) = 0,2, P(kata "gratis"|spam) = 0,6, P("gratis"|bukan spam) = 0,05. Hitung P(spam|"gratis").',
    numpy: { task: 'Simulasikan contoh tes penyakit untuk memverifikasi Bayes.', code: `import numpy as np

rng = np.random.default_rng(0)
population = 1_000_000
has_condition = rng.random(population) < 0.01

# Positif pada 99% orang sakit dan 5% orang sehat.
positive_probability = np.where(has_condition, 0.99, 0.05)
tests_positive = rng.random(population) < positive_probability

# Dari semua hasil positif, berapa bagian yang benar-benar sakit?
posterior = has_condition[tests_positive].mean()
print(f"P(sakit | positif) ≈ {posterior:.1%}")` },
    problems: [
      { level: 'Easy', q: 'Dua dadu dilempar. P(jumlah = 7)?', steps: ['Pasangan: (1,6), (2,5), (3,4), (4,3), (5,2), (6,1), yaitu 6 dari 36.', 'P = 1/6.'] },
      { level: 'Medium', q: 'A, B independen, P(A) = 0,3, P(B) = 0,5. P(A ∪ B)?', steps: ['P(A∩B) = 0,15.', 'P(A∪B) = 0,3 + 0,5 − 0,15 = 0,65.'] },
      { level: 'Hard', q: 'Selesaikan latihan manual filter spam.', steps: ['P(g) = 0,6·0,2 + 0,05·0,8 = 0,12 + 0,04 = 0,16.', 'P(spam|g) = 0,12/0,16 = 0,75.'] },
    ],
    mastery: ['Menyusun tabel kontingensi dari soal cerita', 'Hukum probabilitas total', 'Menjelaskan base-rate fallacy'],
    courses: ['ETH Probabilistic Artificial Intelligence', 'UM Statistics for Data Science'],
  },
  {
    id: 'pr-rv', area: 'Probabilitas & statistika', title: 'Variabel acak, distribusi, ekspektasi, variansi',
    intuition: 'Variabel acak memetakan hasil eksperimen ke angka. Ekspektasi adalah rata-rata jangka panjang, dan variansi adalah sebaran di sekitar rata-rata. Distribusi kunci untuk ML: Bernoulli, Binomial, Poisson, Normal, Uniform, Exponential.',
    formulas: [
      { label: "Transformasi linear", tex: "\\mathbb E[aX+b]=a\\mathbb E[X]+b,\\quad \\operatorname{Var}(aX+b)=a^2\\operatorname{Var}(X)" },
      { label: "Variansi dari momen", tex: "\\operatorname{Var}(X)=\\mathbb E[X^2]-\\bigl(\\mathbb E[X]\\bigr)^2" },
      { label: "Distribusi binomial", tex: "X\\sim\\operatorname{Binomial}(n,p)\\ \\Rightarrow\\ \\mathbb E[X]=np,\\quad \\operatorname{Var}(X)=np(1-p)" },
      { label: "Variansi untuk peubah independen", tex: "\\operatorname{Var}(X\\pm Y)=\\operatorname{Var}(X)+\\operatorname{Var}(Y)" },
      { label: "Normal standar", tex: "Z\\sim\\mathcal N(0,1)\\ \\Rightarrow\\ P(|Z|<1{,}96)\\approx0{,}95" },
    ],
    example: { q: 'X ~ Binomial(10; 0,3). Hitung mean & variansi.', steps: ['E[X] = 10·0,3 = 3.', 'Var = 10·0,3·0,7 = 2,1.'] },
    manual: 'X ~ Poisson(λ = 2). Hitung P(X = 0) dan P(X ≥ 1). (e^{−2} ≈ 0,135)',
    numpy: { task: 'Verifikasi Var(X − 2Y) dengan simulasi.', code: `import numpy as np
rng = np.random.default_rng(0)
X = rng.normal(0, 2, 1_000_000)   # Var 4
Y = rng.normal(0, 3, 1_000_000)   # Var 9
print(np.var(X - 2 * Y))           # ≈ 40` },
    problems: [
      { level: 'Easy', q: 'E[X] = 4, Var(X) = 2. Hitung E[2X + 3] dan Var(2X + 3).', steps: ['E = 2·4 + 3 = 11.', 'Var = 2²·2 = 8 (konstanta tidak memengaruhi variansi).'] },
      { level: 'Medium', q: 'X ~ Binomial(5; 0,5). P(X = 2)?', steps: ['C(5, 2)·0,5²·0,5³ = 10/32.', '= 0,3125.'] },
      { level: 'Hard', q: 'X, Y independen, Var X = 4, Var Y = 9. Var(X − 2Y)?', steps: ['Var(X − 2Y) = Var X + (−2)² Var Y.', '= 4 + 36 = 40.'] },
    ],
    mastery: ['Hafal mean/var 6 distribusi kunci', 'Menghitung Var kombinasi linear', 'Membedakan PMF, PDF, CDF'],
    courses: ['ETH Probabilistic Artificial Intelligence', 'ETH Computational Statistics', 'UM Statistics for Data Science'],
  },
  {
    id: 'pr-inf', area: 'Probabilitas & statistika', title: 'Estimasi (MLE), confidence interval, uji hipotesis',
    intuition: 'MLE memilih parameter yang membuat data paling mungkin terjadi. Confidence interval memberi rentang yang, dalam pengulangan sampel, memuat parameter sebenarnya dengan proporsi tertentu. Uji hipotesis menilai apakah data tidak konsisten dengan H₀.',
    formulas: [
      { label: "MLE untuk Bernoulli", tex: "\\widehat p=\\frac{\\text{jumlah sukses}}{n}" },
      { label: "Standard error rata-rata", tex: "\\operatorname{SE}(\\bar{x})=\\frac{\\sigma}{\\sqrt n}" },
      { label: "Interval kepercayaan 95% jika σ diketahui", tex: "\\bar{x}\\pm 1{,}96\\,\\frac{\\sigma}{\\sqrt n}", note: "Gunakan untuk data normal atau pendekatan normal yang memadai." },
      { label: "Statistik uji z", tex: "z=\\frac{\\bar{x}-\\mu_0}{\\sigma/\\sqrt{n}}", note: "p-value adalah peluang memperoleh statistik uji setidaknya seekstrem hasil yang diamati jika H₀ benar." },
    ],
    example: { q: 'n = 100, x̄ = 50, σ = 10. CI 95% untuk μ?', steps: ['SE = 10/√100 = 1.', 'CI = 50 ± 1,96 = (48,04 ; 51,96).'] },
    manual: 'Turunkan MLE untuk μ pada data i.i.d. Normal(μ, σ² diketahui). (Jawaban: μ̂ = x̄)',
    numpy: { task: 'Bootstrap CI untuk median.', code: `import numpy as np
rng = np.random.default_rng(0)
data = rng.lognormal(0, 1, 300)
boots = [np.median(rng.choice(data, data.size)) for _ in range(5000)]
print(np.percentile(boots, [2.5, 97.5]))` },
    problems: [
      { level: 'Easy', q: 's = 12, n = 36. Standard error rata-rata?', steps: ['SE = 12/√36 = 12/6 = 2.'] },
      { level: 'Medium', q: '7 sukses dari 20 percobaan Bernoulli. MLE p?', steps: ['Log-likelihood: 7 ln p + 13 ln(1 − p).', 'Turunan = 7/p − 13/(1 − p) = 0, sehingga p̂ = 7/20 = 0,35.'] },
      { level: 'Hard', q: 'H₀: μ = 100, σ = 16, n = 64, x̄ = 104. Uji dua sisi α = 5%.', steps: ['SE = 16/8 = 2; z = (104 − 100)/2 = 2.', 'p-value dua sisi ≈ 2·(1 − Φ(2)) ≈ 0,0455.', '0,0455 < 0,05, jadi tolak H₀ pada α = 5%. (Signifikansi statistik tidak sama dengan efek yang besar.)'] },
    ],
    mastery: ['Menurunkan MLE Bernoulli/Normal', 'Interpretasi CI yang benar', 'Membedakan error tipe I/II, p-value'],
    courses: ['ETH Computational Statistics', 'ETH Advanced Machine Learning', 'UM Research Methodology'],
  },
  {
    id: 'pr-reg', area: 'Probabilitas & statistika', title: 'Regresi linear',
    intuition: 'Regresi linear mencari garis/bidang yang meminimalkan jumlah kuadrat residu. Koefisien adalah perubahan rata-rata y per satu unit x (ceteris paribus).',
    formulas: [
      { label: "Koefisien kuadrat terkecil", tex: "\\widehat{\\boldsymbol{\\beta}}=(X^{\\mathsf T}X)^{-1}X^{\\mathsf T}\\boldsymbol y", note: "Bentuk ini berlaku jika kolom X independen sehingga XᵀX bisa diinvers." },
      { label: "Slope dan intersep regresi sederhana", tex: "b_1=\\frac{\\sum_i(x_i-\\bar{x})(y_i-\\bar{y})}{\\sum_i(x_i-\\bar{x})^2},\\qquad b_0=\\bar{y}-b_1\\bar{x}" },
      { label: "Koefisien determinasi", tex: "R^2=1-\\frac{\\mathrm{SSE}}{\\mathrm{SST}}", note: "SSE adalah jumlah kuadrat galat. SST adalah jumlah kuadrat selisih y dari rata-ratanya." },
    ],
    example: { q: 'x = (1, 2, 3), y = (2, 4, 5). Garis OLS?', steps: ['x̄ = 2, ȳ = 11/3 ≈ 3,667.', 'Σ(x−x̄)(y−ȳ) = (−1)(−1,667) + 0 + (1)(1,333) = 3.', 'Σ(x−x̄)² = 2, sehingga b₁ = 1,5.', 'b₀ = 3,667 − 1,5·2 ≈ 0,667, jadi ŷ = 0,667 + 1,5x.'] },
    manual: 'Hitung R² untuk contoh di atas. (Prediksi: 2,167; 3,667; 5,167.)',
    numpy: { task: 'Bandingkan solusi persamaan normal dengan lstsq.', code: `import numpy as np
x = np.array([1, 2, 3.]); y = np.array([2, 4, 5.])
X = np.column_stack([np.ones_like(x), x])
print(np.linalg.solve(X.T @ X, X.T @ y))       # [0.667, 1.5]
print(np.linalg.lstsq(X, y, rcond=None)[0])   # sama, lebih stabil` },
    problems: [
      { level: 'Easy', q: 'Model: gaji = 5 + 0,8·tahun_pengalaman (juta). Interpretasi 0,8?', steps: ['Setiap tambahan 1 tahun pengalaman berasosiasi dengan kenaikan rata-rata gaji 0,8 juta (bukan bukti kausal).'] },
      { level: 'Medium', q: 'R² = 0,64. Artinya?', steps: ['64% variansi y "dijelaskan" model linear di data ini.', 'Tidak berarti model benar secara kausal atau baik untuk prediksi di luar sampel.'] },
      { level: 'Hard', q: 'Mengapa (XᵀX) bisa tidak invertibel dan apa solusinya?', steps: ['Terjadi saat kolom X dependen linear (multikolinearitas sempurna) atau p > n.', 'Solusi: hapus fitur redundan, ridge (XᵀX + λI selalu invertibel untuk λ > 0), atau pseudo-inverse.'] },
    ],
    mastery: ['Menghitung OLS sederhana manual', 'Menurunkan persamaan normal', 'Interpretasi koefisien & R² dengan benar'],
    courses: ['ETH Computational Statistics', 'UM Applied Machine Learning', 'UM Data Analytics'],
  },
  /* ---------------- Optimisasi ---------------- */
  {
    id: 'op-gd', area: 'Optimisasi', title: 'Gradient descent & convexity',
    intuition: 'Gradient descent mengambil langkah kecil berlawanan arah gradien. Pada fungsi konveks, setiap minimum lokal adalah minimum global, sehingga GD dengan learning rate yang tepat pasti menuju solusi optimal.',
    formulas: [
      { label: "Langkah gradient descent", tex: "\\boldsymbol{x}_{t+1}=\\boldsymbol{x}_t-\\eta\\nabla f(\\boldsymbol{x}_t)" },
      { label: "Definisi konveks", tex: "f(\\theta x+(1-\\theta)y)\\le\\theta f(x)+(1-\\theta)f(y),\\quad 0\\le\\theta\\le1" },
      { label: "Uji Hessian pada domain konveks", tex: "f\\ \\text{konveks}\\iff \\nabla^2 f(x)\\succeq 0\\ \\text{untuk semua }x", note: "Berlaku untuk fungsi dua kali diferensiabel pada domain terbuka yang konveks." },
      { label: "Ukuran langkah untuk gradien L-Lipschitz", tex: "0<\\eta<\\frac{2}{L}", note: "Pada titik dengan gradien tak nol, pilihan ini menurunkan nilai fungsi untuk gradien yang memenuhi kondisi tersebut." },
    ],
    example: { q: 'f(x) = (x − 3)², x₀ = 0, η = 0,1. Hitung x₁, x₂.', steps: ["f'(x) = 2(x − 3).", 'x₁ = 0 − 0,1·(−6) = 0,6.', 'x₂ = 0,6 − 0,1·2(0,6 − 3) = 0,6 + 0,48 = 1,08.', 'Galat menyusut dengan faktor (1 − 2η) = 0,8 setiap langkah, menuju 3.'] },
    manual: 'Untuk f(x) = (x − 3)², tentukan rentang η agar GD konvergen. (Petunjuk: galat dikali |1 − 2η|.)',
    numpy: { task: 'GD untuk regresi linear dan bandingkan dengan solusi tertutup.', code: `import numpy as np
rng = np.random.default_rng(0)
X = np.column_stack([np.ones(100), rng.normal(size=100)])
y = X @ np.array([1.0, 2.0]) + rng.normal(0, .1, 100)
w, eta = np.zeros(2), 0.1
for _ in range(500):
    w -= eta * (2 / len(y)) * X.T @ (X @ w - y)
print(w, np.linalg.lstsq(X, y, rcond=None)[0])` },
    problems: [
      { level: 'Easy', q: 'f(x) = x², x₀ = 4, η = 0,25. x₁?', steps: ["f'(4) = 8.", 'x₁ = 4 − 0,25·8 = 2.'] },
      { level: 'Medium', q: 'Untuk f(x) = (x − 3)², η berapa yang membuat GD konvergen?', steps: ['x_{t+1} − 3 = (1 − 2η)(x_t − 3).', 'Konvergen ⇔ |1 − 2η| < 1 ⇔ 0 < η < 1.', 'η = 0,5 mencapai optimum dalam 1 langkah. η > 1 divergen.'] },
      { level: 'Hard', q: 'Buktikan: pada f konveks, minimum lokal x* adalah minimum global.', steps: ['Andaikan ada y dengan f(y) < f(x*).', 'Untuk θ ∈ (0, 1) kecil: f(θy + (1−θ)x*) ≤ θf(y) + (1−θ)f(x*) < f(x*).', 'Titik θy + (1−θ)x* bisa dibuat sedekat mungkin dengan x*, sehingga bertentangan dengan minimum lokal. ∎'] },
    ],
    mastery: ['Menjalankan GD manual 2 sampai 3 langkah', 'Menjelaskan efek learning rate', 'Mengenali fungsi konveks (Hessian PSD)'],
    courses: ['ETH Optimization for Data Science', 'ETH Deep Learning'],
  },
  {
    id: 'op-reg', area: 'Optimisasi', title: 'Regularization & constrained optimization',
    intuition: 'Regularisasi menambahkan penalti kompleksitas agar model tidak overfit. Ridge (L2) mengecilkan koefisien, Lasso (L1) mendorong sebagian koefisien menjadi nol. Optimisasi berkendala diselesaikan dengan pengali Lagrange dan kondisi KKT.',
    formulas: [
      { label: "Ridge", tex: "\\widehat{\\boldsymbol{\\beta}}=(X^{\\mathsf T}X+\\lambda I)^{-1}X^{\\mathsf T}\\boldsymbol y", note: "Bentuk ini berlaku saat semua koefisien dalam X diregularkan. Biasanya intersep dikecualikan." },
      { label: "Lasso", tex: "\\min_{\\boldsymbol{\\beta}}\\ \\lVert\\boldsymbol y-X\\boldsymbol{\\beta}\\rVert_2^2+\\lambda\\lVert\\boldsymbol{\\beta}\\rVert_1" },
      { label: "Pengali Lagrange", tex: "\\nabla f(x)=\\mu\\nabla g(x),\\quad g(x)=c" },
      { label: "KKT untuk kendala g(x) ≤ 0", tex: "\\nabla f(x)+\\mu\\nabla g(x)=0,\\quad g(x)\\le0,\\quad \\mu\\ge0,\\quad \\mu g(x)=0" },
    ],
    example: { q: 'Maksimalkan xy dengan kendala x + y = 10.', steps: ['L = xy − μ(x + y − 10).', '∂L/∂x = y − μ = 0, ∂L/∂y = x − μ = 0, sehingga x = y.', 'x = y = 5, nilai maksimum 25.'] },
    manual: 'Minimalkan x² + y² dengan x + y = 2.',
    numpy: { task: 'Bandingkan koefisien OLS vs ridge pada fitur berkorelasi.', code: `import numpy as np
rng = np.random.default_rng(0)
x1 = rng.normal(size=50); x2 = x1 + rng.normal(0, .01, 50)
X = np.column_stack([x1, x2]); y = x1 + rng.normal(0, .1, 50)
for lam in [0, 0.1, 1]:
    print(lam, np.linalg.solve(X.T @ X + lam * np.eye(2), X.T @ y))` },
    problems: [
      { level: 'Easy', q: 'Minimalkan x² + y² dengan x + y = 2.', steps: ['Lagrange: 2x = μ, 2y = μ, sehingga x = y.', 'x = y = 1, nilai minimum 2.'] },
      { level: 'Medium', q: 'Ridge 1 dimensi tanpa intercept: min Σ(yᵢ − βxᵢ)² + λβ². Cari β̂.', steps: ['Turunan: −2Σxᵢ(yᵢ − βxᵢ) + 2λβ = 0.', 'β(Σxᵢ² + λ) = Σxᵢyᵢ.', 'β̂ = Σxᵢyᵢ / (Σxᵢ² + λ), mengecil menuju 0 saat λ membesar.'] },
      { level: 'Hard', q: 'KKT: min x² s.t. x ≥ 1 (tulis g(x) = 1 − x ≤ 0).', steps: ['Stasioner: 2x − μ = 0.', 'Jika μ = 0 maka x = 0, tidak layak (0 < 1).', 'Kendala aktif: x = 1, μ = 2 ≥ 0. Semua kondisi KKT terpenuhi, jadi x* = 1.'] },
    ],
    mastery: ['Menurunkan solusi ridge', 'Menjelaskan mengapa L1 menghasilkan sparsity (geometri)', 'Menyelesaikan Lagrange 2 variabel & KKT sederhana'],
    courses: ['ETH Optimization for Data Science', 'ETH Advanced Machine Learning', 'ETH Computational Statistics'],
  },
  /* ---------------- Matematika diskrit ---------------- */
  {
    id: 'di-logic', area: 'Matematika diskrit', title: 'Logika & pembuktian',
    intuition: 'Kuliah master sering menyajikan teorema dan bukti. Anda perlu nyaman membaca dan menulis bukti langsung, kontraposisi, kontradiksi, dan induksi. Ini area nilai B Anda (Struktur Diskrit) yang paling perlu dipoles.',
    formulas: [
      { label: "Implikasi dan kontraposisi", tex: "(p\\Rightarrow q)\\equiv(\\neg q\\Rightarrow\\neg p)\\equiv(\\neg p\\lor q)" },
      { label: "Negasi kuantor universal", tex: "\\neg(\\forall x\\,P(x))\\equiv \\exists x\\,\\neg P(x)" },
      { label: "Induksi", tex: "P(n_0),\\quad \\forall k\\ge n_0:\\ P(k)\\Rightarrow P(k+1)", note: "Buktikan kasus awal. Lalu tunjukkan bahwa jika klaim benar di langkah k, klaim juga benar di k + 1." },
    ],
    example: { q: 'Buktikan Σᵢ₌₁ⁿ i = n(n + 1)/2.', steps: ['Basis n = 1: 1 = 1·2/2 ✓.', 'Asumsi benar untuk k.', 'Untuk k + 1: k(k+1)/2 + (k+1) = (k+1)(k+2)/2 ✓. ∎'] },
    manual: 'Buktikan dengan kontraposisi: jika n² genap maka n genap.',
    numpy: { task: 'Cek klaim secara empiris sebelum membuktikan (bukan pengganti bukti).', code: `ok = all(2**n > n**2 for n in range(5, 200))
print(ok)   # True. Tetap perlu bukti induksi` },
    problems: [
      { level: 'Easy', q: 'Jika p salah, apa nilai p → q?', steps: ['Implikasi hanya salah jika p benar dan q salah.', 'Jadi p → q benar (vacuously true).'] },
      { level: 'Medium', q: 'Buktikan n³ − n habis dibagi 3 untuk semua bilangan bulat n.', steps: ['n³ − n = (n − 1)n(n + 1), yaitu hasil kali tiga bilangan bulat berurutan.', 'Di antara tiga bilangan berurutan, tepat satu kelipatan 3. ∎'] },
      { level: 'Hard', q: 'Buktikan 2ⁿ > n² untuk n ≥ 5.', steps: ['Basis: 32 > 25 ✓.', 'Asumsi 2ᵏ > k² (k ≥ 5). Maka 2ᵏ⁺¹ > 2k².', 'Perlu 2k² ≥ (k + 1)², yaitu k² − 2k − 1 ≥ 0, benar untuk k ≥ 3.', 'Jadi 2ᵏ⁺¹ > (k + 1)². ∎'] },
    ],
    mastery: ['Menulis bukti induksi rapi', 'Menegasikan pernyataan berkuantor', 'Memilih teknik bukti yang tepat'],
    courses: ['ETH Algorithmic Foundations of Data Science', 'ETH Mathematics of Information', 'UM Advanced Algorithms'],
  },
  {
    id: 'di-comb', area: 'Matematika diskrit', title: 'Kombinatorika',
    intuition: 'Menghitung tanpa mendaftar satu per satu. Dipakai untuk probabilitas diskrit, analisis algoritma, dan argumen union bound atau pigeonhole.',
    formulas: [
      { label: "Permutasi dan kombinasi", tex: "P(n,k)=\\frac{n!}{(n-k)!},\\qquad \\binom nk=\\frac{n!}{k!(n-k)!}", note: "Permutasi menghitung urutan. Kombinasi menghitung pilihan tanpa memperhatikan urutan." },
      { label: "Stars and bars", tex: "x_1+\\cdots+x_k=n,\\quad x_i\\ge0\\qquad\\Rightarrow\\qquad \\binom{n+k-1}{k-1}\\ \\text{solusi bilangan bulat}" },
      { label: "Prinsip rumah merpati", tex: "n+1\\ \\text{objek di }n\\ \\text{kotak}\\ \\Rightarrow\\ \\text{ada kotak berisi setidaknya dua objek}" },
    ],
    example: { q: 'Berapa cara memilih 3 dari 10 orang?', steps: ['C(10, 3) = 10·9·8/3! = 720/6 = 120.'] },
    manual: 'Berapa banyak solusi bilangan bulat ≥ 0 untuk x + y + z = 6?  (Jawaban: C(8, 2) = 28)',
    numpy: { task: 'Verifikasi hitungan dengan enumerasi.', code: `from itertools import combinations
n, k = 8, 3
cnt = sum(1 for c in combinations(range(n), k) if all(b - a > 1 for a, b in zip(c, c[1:])))
print(cnt)   # 20 = C(n-k+1, k)` },
    problems: [
      { level: 'Easy', q: 'Berapa banyak PIN 4 digit (0 sampai 9, boleh berulang)?', steps: ['10⁴ = 10.000.'] },
      { level: 'Medium', q: 'Panitia 3 orang dari 8 orang, dengan Atha wajib ikut. Berapa cara?', steps: ['Atha sudah pasti, pilih 2 dari 7 sisanya.', 'C(7, 2) = 21.'] },
      { level: 'Hard', q: 'Berapa bitstring panjang 8 dengan tepat tiga angka 1 dan tidak ada dua 1 bersebelahan?', steps: ['Letakkan 5 angka 0, sehingga ada 6 celah (termasuk ujung).', 'Pilih 3 celah berbeda untuk angka 1: C(6, 3) = 20.'] },
    ],
    mastery: ['Membedakan permutasi/kombinasi/dengan pengulangan', 'Bintang & batang', 'Memverifikasi dengan enumerasi Python'],
    courses: ['ETH Algorithmic Foundations of Data Science', 'ETH Probabilistic Artificial Intelligence'],
  },
  {
    id: 'di-graph', area: 'Matematika diskrit', title: 'Relasi, graf, complexity dasar',
    intuition: 'Relasi ekuivalensi mempartisi himpunan menjadi kelas. Graf memodelkan jaringan dan dependensi (kekuatan Anda: Teori Graf A). Complexity dasar mengukur sumber daya algoritma (Big-O, P vs NP secara konseptual).',
    formulas: [
      { label: "Relasi ekuivalensi", tex: "a\\sim a,\\quad a\\sim b\\Rightarrow b\\sim a,\\quad (a\\sim b\\land b\\sim c)\\Rightarrow a\\sim c", note: "Ketiga sifat ini disebut refleksif, simetris, dan transitif." },
      { label: "Jumlah derajat graf tak berarah", tex: "\\sum_{v\\in V}\\deg(v)=2|E|", note: "Setiap sisi menyumbang dua ujung." },
      { label: "Jumlah sisi pohon", tex: "|E|=|V|-1" },
      { label: "Jumlah sisi graf lengkap", tex: "|E(K_n)|=\\binom n2=\\frac{n(n-1)}{2}" },
    ],
    example: { q: 'Graf 6 simpul dengan derajat (3, 3, 2, 2, 1, 1). Berapa sisi?', steps: ['Σ deg = 12.', '|E| = 12/2 = 6.'] },
    manual: 'Tunjukkan bahwa graf dengan derajat (3, 3, 3) tidak mungkin ada.',
    numpy: { task: 'Hitung derajat & komponen terhubung dari adjacency matrix.', code: `import numpy as np
A = np.array([[0,1,0,0],[1,0,1,0],[0,1,0,0],[0,0,0,0]])
print(A.sum(axis=1))                 # derajat
L = np.diag(A.sum(1)) - A            # Laplacian
print(np.sum(np.isclose(np.linalg.eigvalsh(L), 0)))  # #komponen = 2` },
    problems: [
      { level: 'Easy', q: 'Graf 5 simpul, setiap simpul berderajat 2. Berapa sisi?', steps: ['Σ deg = 10, sehingga |E| = 5.'] },
      { level: 'Medium', q: 'Apakah relasi a ~ b ⇔ a ≡ b (mod 3) pada ℤ merupakan relasi ekuivalensi?', steps: ['Refleksif: a − a = 0 habis dibagi 3 ✓.', 'Simetris: 3 | (a − b) ⇒ 3 | (b − a) ✓.', 'Transitif: 3 | (a − b) dan 3 | (b − c) ⇒ 3 | (a − c) ✓. Ada 3 kelas ekuivalensi.'] },
      { level: 'Hard', q: 'Tunjukkan bahwa jumlah simpul berderajat ganjil di setiap graf adalah genap.', steps: ['Σ deg(v) = 2|E| genap.', 'Jumlah derajat genap pasti genap, sehingga jumlah derajat ganjil juga genap.', 'Jumlah bilangan ganjil yang hasilnya genap memerlukan banyaknya bilangan genap. ∎'] },
    ],
    mastery: ['Membuktikan sifat ekuivalensi', 'Handshaking & sifat pohon', 'Menjelaskan P, NP, NP-complete secara konseptual'],
    courses: ['ETH Algorithmic Foundations of Data Science', 'ETH Advanced Algorithms', 'UM Advanced Algorithms'],
  },
]

const mq = (id: string, topic: string, d: Question['difficulty'], prompt: string, options: string[], answer: number, explanation: string): Question =>
  ({ id, bank: 'math', topic, difficulty: d, prompt, options, answer, explanation })

export const qMath: Question[] = [
  mq('m-1', 'Aljabar linier', 'easy', '‖(6, 8)‖₂ = ?', ['10', '14', '48', '100'], 0, '√(36 + 64) = √100 = 10.'),
  mq('m-2', 'Aljabar linier', 'medium', 'A berukuran 3×5 dengan rank 3. Dimensi ruang null A adalah…', ['0', '2', '3', '5'], 1, 'Rank–nullity: 5 − 3 = 2.'),
  mq('m-3', 'Aljabar linier', 'medium', 'Eigenvalue dari [[3, 0], [0, 3]] dan eigenvectornya…', ['3 saja, hanya (1, 0)', '3 (ganda), semua vektor tak nol adalah eigenvector', '0 dan 3', '6 dan 0'], 1, 'A = 3I, sehingga Av = 3v untuk semua v.'),
  mq('m-4', 'Aljabar linier', 'hard', 'Dalam PCA dengan SVD Xc = UΣVᵀ, proporsi variansi komponen ke-i adalah…', ['σᵢ / Σσⱼ', 'σᵢ² / Σσⱼ²', 'Uᵢᵢ', '1/σᵢ'], 1, 'Variansi sepanjang komponen ∝ σᵢ², sehingga proporsinya σᵢ²/Σσⱼ².'),
  mq('m-5', 'Aljabar linier', 'easy', 'det [[2, 3], [1, 4]] = ?', ['5', '8', '11', '−5'], 0, '2·4 − 3·1 = 5.'),
  mq('m-6', 'Kalkulus', 'easy', 'd/dx e^{−2x} = ?', ['e^{−2x}', '−2e^{−2x}', '2e^{−2x}', '−e^{−2x}/2'], 1, 'Chain rule: e^{−2x}·(−2).'),
  mq('m-7', 'Kalkulus', 'medium', "σ'(0) untuk sigmoid σ = ?", ['0', '0,25', '0,5', '1'], 1, 'σ(0) = 0,5, sehingga σ(0)(1 − σ(0)) = 0,25.'),
  mq('m-8', 'Kalkulus', 'medium', '∇ₓ (xᵀAx) untuk A simetris = ?', ['Ax', '2Ax', 'xᵀA', 'Aᵀ'], 1, 'Umum: (A + Aᵀ)x. Untuk A simetris menjadi 2Ax.'),
  mq('m-9', 'Kalkulus', 'hard', 'Hessian f di titik kritis memiliki eigenvalue 2 dan −1. Titik tersebut…', ['Minimum lokal', 'Maksimum lokal', 'Saddle point', 'Tidak dapat ditentukan'], 2, 'Eigenvalue berbeda tanda berarti indefinite, sehingga titik pelana (saddle).'),
  mq('m-10', 'Kalkulus', 'easy', '∫₀¹ 3x² dx = ?', ['1', '3', '1/3', '3/2'], 0, '[x³]₀¹ = 1.'),
  mq('m-11', 'Probabilitas & statistika', 'easy', 'Var(3X) jika Var(X) = 2?', ['6', '18', '9', '5'], 1, 'Var(aX) = a²Var X = 9·2 = 18.'),
  mq('m-12', 'Probabilitas & statistika', 'medium', 'Prevalensi 2%, sensitivitas 90%, false positive rate 10%. P(sakit | positif) ≈ ?', ['0,90', '0,50', '0,155', '0,018'], 2, 'P(+) = 0,9·0,02 + 0,1·0,98 = 0,018 + 0,098 = 0,116. P = 0,018/0,116 ≈ 0,155.'),
  mq('m-13', 'Probabilitas & statistika', 'medium', 'Interpretasi CI 95% yang benar adalah…', ['Ada peluang 95% μ berada di interval ini (setelah dihitung)', 'Prosedur ini, bila diulang, menghasilkan interval yang memuat μ pada ±95% pengulangan', '95% data berada di interval ini', 'p-value = 0,95'], 1, 'Dalam kerangka frekuentis, μ tetap. Probabilitas 95% melekat pada prosedurnya, bukan pada satu interval tertentu.'),
  mq('m-14', 'Probabilitas & statistika', 'medium', 'MLE untuk λ pada data Poisson x₁..xₙ adalah…', ['median', 'x̄', 'x̄²', 'n/Σxᵢ'], 1, 'Turunan log-likelihood Σxᵢ/λ − n = 0, sehingga λ̂ = x̄.'),
  mq('m-15', 'Probabilitas & statistika', 'hard', 'Jika XᵀX singular pada regresi linear, cara yang menjamin solusi unik adalah…', ['Menambah fitur', 'Ridge regression dengan λ > 0', 'Menghapus intercept', 'Menggunakan R²'], 1, 'XᵀX + λI positif definit untuk λ > 0, sehingga selalu invertibel.'),
  mq('m-16', 'Probabilitas & statistika', 'easy', 'Untuk Binomial(20; 0,25), E[X] = ?', ['4', '5', '15', '3,75'], 1, 'np = 20·0,25 = 5.'),
  mq('m-17', 'Optimisasi', 'easy', 'GD pada f(x) = x², x₀ = 2, η = 0,1. x₁ = ?', ['1,6', '1,8', '2,4', '0'], 0, "f'(2) = 4, sehingga x₁ = 2 − 0,4 = 1,6."),
  mq('m-18', 'Optimisasi', 'medium', 'Regularisasi yang cenderung menghasilkan koefisien tepat nol (sparse) adalah…', ['L2 (ridge)', 'L1 (lasso)', 'Dropout', 'Early stopping'], 1, 'Bola L1 bersudut di sumbu, sehingga solusi sering jatuh di sudut (koefisien nol).'),
  mq('m-19', 'Optimisasi', 'medium', 'Fungsi mana yang TIDAK konveks di ℝ?', ['eˣ', 'x²', '|x|', 'sin x'], 3, "sin x berosilasi: turunan kedua −sin x bisa negatif."),
  mq('m-20', 'Optimisasi', 'hard', 'Kondisi complementary slackness KKT menyatakan…', ['μ = 0 selalu', 'μ·g(x*) = 0', '∇f = 0 selalu', 'g(x*) > 0'], 1, 'Jika kendala tidak aktif (g < 0) maka μ = 0. Jika μ > 0 maka kendala aktif (g = 0).'),
  mq('m-21', 'Matematika diskrit', 'easy', 'C(6, 2) = ?', ['12', '15', '30', '36'], 1, '6·5/2 = 15.'),
  mq('m-22', 'Matematika diskrit', 'medium', 'Pohon dengan 50 simpul memiliki berapa sisi?', ['48', '49', '50', '51'], 1, 'Pohon dengan n simpul memiliki n − 1 sisi.'),
  mq('m-23', 'Matematika diskrit', 'medium', 'Kontraposisi dari "jika n genap maka n² genap" adalah…', ['Jika n² genap maka n genap', 'Jika n² ganjil maka n ganjil', 'Jika n ganjil maka n² ganjil', 'n genap dan n² ganjil'], 1, '¬q → ¬p: jika n² tidak genap (ganjil) maka n tidak genap (ganjil).'),
  mq('m-24', 'Matematika diskrit', 'hard', 'Banyak solusi bilangan bulat tak negatif x₁ + x₂ + x₃ + x₄ = 5 adalah…', ['56', '126', '20', '35'], 0, 'Bintang & batang: C(5 + 3, 3) = C(8, 3) = 56.'),
  mq('m-25', 'Matematika diskrit', 'medium', 'K₇ (graf lengkap 7 simpul) memiliki berapa sisi?', ['14', '21', '42', '49'], 1, '7·6/2 = 21.'),
  ...EXTRA_MATH,
]
