/* Technical Skills — original preparation material (label: Latihan buatan / Rekomendasi pribadi).
   References point to official documentation only. */

export interface TechTopic {
  id: string
  group: 'Dasar' | 'Data' | 'Machine learning' | 'Rekayasa'
  title: string
  summary: string
  objectives: string[]
  ideas: string[]
  code: { lang: 'python' | 'sql' | 'bash' | 'text'; title: string; src: string }
  exercise: { prompt: string; hint: string; solution: string; lang: 'python' | 'sql' | 'bash' | 'text' }
  project?: string
  pitfalls: string[]
  refs: { label: string; url: string }[]
  competencies: string[] // CompetencyId
}

export const TECH_TOPICS: TechTopic[] = [
  {
    id: 'python', group: 'Dasar', title: 'Python untuk data & wawancara',
    summary: 'Struktur data bawaan, comprehension, fungsi, dan kebiasaan menulis kode yang mudah diuji.',
    objectives: ['Memilih list, dict, set, tuple sesuai kebutuhan', 'Menulis fungsi murni yang mudah diuji', 'Membaca kompleksitas operasi bawaan'],
    ideas: [
      'dict dan set memakai hash table: pencarian rata-rata O(1); list O(n) untuk `in`.',
      'Comprehension lebih ringkas daripada loop + append, tetapi jangan bersarang lebih dari dua tingkat.',
      '`collections.Counter`, `defaultdict`, dan `deque` menyelesaikan banyak pola wawancara.',
      'Fungsi yang tidak mengubah input (murni) lebih mudah diuji dan di-debug.',
    ],
    code: { lang: 'python', title: 'Menghitung frekuensi kata', src: `from collections import Counter

def top_words(text: str, k: int = 3) -> list[tuple[str, int]]:
    words = [w.strip('.,!?').lower() for w in text.split()]
    return Counter(w for w in words if w).most_common(k)

print(top_words("Data bersih, model bagus. Data kotor, model buruk."))
# [('data', 2), ('model', 2), ('bersih', 1)]` },
    exercise: { lang: 'python', prompt: 'Tulis fungsi `group_by_len(words)` yang mengembalikan dict {panjang: [kata,...]} dengan urutan kata dipertahankan.', hint: 'Gunakan defaultdict(list).', solution: `from collections import defaultdict

def group_by_len(words):
    out = defaultdict(list)
    for w in words:
        out[len(w)].append(w)
    return dict(out)` },
    pitfalls: ['Default argumen mutable (`def f(x=[])`) dipakai bersama antar panggilan.', 'Menyalin list bersarang dengan `list(x)` hanya menyalin lapisan luar.'],
    refs: [{ label: 'Python Tutorial (docs.python.org)', url: 'https://docs.python.org/3/tutorial/' }],
    competencies: ['algo'],
  },
  {
    id: 'sql', group: 'Data', title: 'SQL: join, agregasi, window function',
    summary: 'Kueri yang paling sering muncul di wawancara Data Analyst/Scientist dan di pekerjaan sehari-hari.',
    objectives: ['Menulis JOIN dan GROUP BY dengan benar', 'Memakai window function untuk ranking dan running total', 'Memeriksa hasil kueri terhadap NULL dan duplikasi'],
    ideas: [
      'Urutan logis: FROM/JOIN → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT.',
      'WHERE menyaring baris sebelum agregasi; HAVING menyaring grup sesudahnya.',
      'LEFT JOIN mempertahankan semua baris kiri; filter kolom tabel kanan di WHERE mengubahnya menjadi INNER JOIN.',
      'Window function (`OVER (PARTITION BY … ORDER BY …)`) menghitung per baris tanpa meringkas tabel.',
    ],
    code: { lang: 'sql', title: 'Tiga transaksi terbesar per nasabah', src: `SELECT customer_id, tx_id, amount
FROM (
  SELECT customer_id, tx_id, amount,
         ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY amount DESC) AS rn
  FROM transactions
) t
WHERE rn <= 3
ORDER BY customer_id, amount DESC;` },
    exercise: { lang: 'sql', prompt: 'Tabel `sessions(user_id, day, minutes)`. Hitung total menit per minggu (Senin awal minggu) per user, hanya minggu dengan total ≥ 300 menit.', hint: "date_trunc('week', day) di PostgreSQL memulai minggu pada hari Senin.", solution: `SELECT user_id, date_trunc('week', day)::date AS week, SUM(minutes) AS total
FROM sessions
GROUP BY user_id, date_trunc('week', day)
HAVING SUM(minutes) >= 300
ORDER BY user_id, week;` },
    project: 'Analisis data ekonomi Indonesia: muat data inflasi bulanan publik ke PostgreSQL, lalu buat kueri tren YoY dan rata-rata bergerak 3 bulan.',
    pitfalls: ['COUNT(kolom) mengabaikan NULL; COUNT(*) tidak.', 'JOIN banyak-ke-banyak menggandakan baris sehingga SUM menjadi terlalu besar.'],
    refs: [{ label: 'PostgreSQL Tutorial: window functions', url: 'https://www.postgresql.org/docs/current/tutorial-window.html' }],
    competencies: ['algo', 'portfolio'],
  },
  {
    id: 'numpy', group: 'Data', title: 'NumPy: vektorisasi & broadcasting',
    summary: 'Menulis perhitungan numerik tanpa loop Python dan memahami bentuk array.',
    objectives: ['Membaca dan mengubah shape', 'Memakai broadcasting dengan sengaja', 'Mengganti loop dengan operasi vektor'],
    ideas: [
      'Broadcasting menyamakan dimensi dari kanan; dimensi berukuran 1 direntangkan.',
      '`axis=0` mengoperasikan sepanjang baris (hasil per kolom); `axis=1` per baris.',
      'Operasi vektor berjalan di kode C, biasanya puluhan kali lebih cepat daripada loop Python.',
    ],
    code: { lang: 'python', title: 'Standardisasi kolom (z-score)', src: `import numpy as np
X = np.array([[1., 200.], [2., 180.], [3., 220.]])
Z = (X - X.mean(axis=0)) / X.std(axis=0)   # broadcasting (3,2) - (2,)
print(Z.round(2))` },
    exercise: { lang: 'python', prompt: 'Diberi matriks embedding E (n×d), hitung matriks cosine similarity n×n tanpa loop.', hint: 'Normalisasi tiap baris, lalu kalikan dengan transposnya.', solution: `import numpy as np
def cosine_matrix(E):
    U = E / np.linalg.norm(E, axis=1, keepdims=True)
    return U @ U.T` },
    pitfalls: ['Membandingkan float dengan `==`; gunakan `np.isclose`.', 'Lupa `keepdims=True` sehingga broadcasting salah arah.'],
    refs: [{ label: 'NumPy: Broadcasting', url: 'https://numpy.org/doc/stable/user/basics.broadcasting.html' }],
    competencies: ['linalg', 'ml'],
  },
  {
    id: 'pandas', group: 'Data', title: 'Pandas: membersihkan & meringkas data',
    summary: 'Alur kerja tabel: baca, periksa, bersihkan, gabungkan, ringkas.',
    objectives: ['Memeriksa tipe dan nilai hilang', 'Memakai groupby/agg dan merge', 'Menghindari chained assignment'],
    ideas: [
      'Mulai selalu dengan `df.info()`, `df.describe()`, dan `df.isna().mean()`.',
      '`groupby(...).agg(...)` dengan named aggregation menghasilkan kolom yang jelas.',
      '`merge(..., validate="one_to_many")` menangkap duplikasi kunci lebih awal.',
      'Gunakan `.loc[mask, kolom] = nilai`, bukan `df[mask][kolom] = nilai`.',
    ],
    code: { lang: 'python', title: 'Ringkasan per provinsi', src: `import pandas as pd
df = pd.DataFrame({"prov": ["Aceh", "Aceh", "Sumut"], "kasus": [3, 5, 4], "minggu": [1, 2, 1]})
out = (df.groupby("prov", as_index=False)
         .agg(total=("kasus", "sum"), minggu_aktif=("minggu", "nunique")))
print(out)` },
    exercise: { lang: 'python', prompt: 'Diberi df berita dengan kolom `tanggal` (string) dan `label`, hitung jumlah berita per bulan per label.', hint: 'pd.to_datetime lalu dt.to_period("M").', solution: `df["bulan"] = pd.to_datetime(df["tanggal"]).dt.to_period("M")
res = df.groupby(["bulan", "label"]).size().unstack(fill_value=0)` },
    project: 'Surveilans penyakit: dari kumpulan berita berlabel, buat tabel mingguan jumlah kejadian per kabupaten dan tandai lonjakan (> rata-rata + 2 SD).',
    pitfalls: ['Tipe tanggal tersimpan sebagai string sehingga pengurutan salah.', 'Merge menggandakan baris karena kunci tidak unik.'],
    refs: [{ label: 'pandas User Guide', url: 'https://pandas.pydata.org/docs/user_guide/index.html' }],
    competencies: ['probstat', 'portfolio'],
  },
  {
    id: 'viz', group: 'Data', title: 'Visualisasi data yang jujur',
    summary: 'Memilih bentuk grafik sesuai pertanyaan dan menghindari grafik yang menyesatkan.',
    objectives: ['Memilih grafik sesuai tugas (perbandingan, tren, distribusi)', 'Memberi label dan sumber yang jelas'],
    ideas: [
      'Tren waktu → garis; perbandingan kategori → batang horizontal terurut; distribusi → histogram/boxplot.',
      'Sumbu batang harus mulai dari nol; sumbu garis boleh tidak, asalkan jelas.',
      'Hindari dua sumbu Y pada satu grafik; pisahkan menjadi dua grafik.',
      'Warna bukan satu-satunya pembeda: tambahkan label langsung atau pola.',
    ],
    code: { lang: 'python', title: 'Batang horizontal terurut', src: `import matplotlib.pyplot as plt
s = df.groupby("prov")["kasus"].sum().sort_values()
ax = s.plot.barh(color="#267459")
ax.set_xlabel("Jumlah kasus"); ax.set_title("Kasus per provinsi (data latihan)")
plt.tight_layout(); plt.show()` },
    exercise: { lang: 'text', prompt: 'Sebuah grafik batang inflasi memotong sumbu Y mulai 2,5%. Jelaskan mengapa menyesatkan dan bagaimana memperbaikinya.', hint: 'Bandingkan rasio panjang batang dengan rasio nilai.', solution: 'Panjang batang tidak lagi sebanding dengan nilai sehingga perbedaan kecil (2,6% vs 3,0%) terlihat berlipat. Perbaiki dengan sumbu dari 0, atau gunakan dot plot/garis bila yang ingin ditunjukkan adalah perubahan.' },
    pitfalls: ['Pie chart dengan banyak irisan.', 'Palet pelangi untuk data berurutan.'],
    refs: [{ label: 'Matplotlib: Quick start', url: 'https://matplotlib.org/stable/users/explain/quick_start.html' }],
    competencies: ['portfolio'],
  },
  {
    id: 'ml', group: 'Machine learning', title: 'Machine learning terapan',
    summary: 'Alur kerja supervised learning yang benar: split, baseline, validasi, metrik.',
    objectives: ['Mencegah data leakage', 'Memilih metrik sesuai biaya kesalahan', 'Membandingkan model dengan validasi silang'],
    ideas: [
      'Pisahkan data uji sebelum eksplorasi apa pun; jangan disentuh sampai evaluasi akhir.',
      'Mulai dari baseline sederhana (mis. logistic regression) sebelum model kompleks.',
      'Pipeline scikit-learn memastikan preprocessing di-fit hanya pada data latih per fold.',
      'Data tidak seimbang: pakai precision/recall/F1 atau PR-AUC, bukan akurasi saja.',
    ],
    code: { lang: 'python', title: 'Pipeline + validasi silang', src: `from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score

model = make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000))
scores = cross_val_score(model, X_train, y_train, cv=5, scoring="f1")
print(scores.mean(), scores.std())` },
    exercise: { lang: 'text', prompt: 'Model deteksi berita wabah: 2% data positif, akurasi 98%. Apakah model bagus? Metrik apa yang Anda laporkan?', hint: 'Bayangkan model yang selalu menjawab negatif.', solution: 'Belum tentu: model yang selalu memprediksi negatif juga 98% akurat. Laporkan recall (berapa wabah tertangkap), precision, F1, dan PR-AUC, serta confusion matrix pada data uji.' },
    project: 'Klasifikasi berita kesehatan berbahasa Indonesia (relevan/tidak) dengan baseline TF-IDF + logistic regression, lalu bandingkan dengan IndoBERT.',
    pitfalls: ['Scaling seluruh data sebelum split (leakage).', 'Memilih hyperparameter dengan data uji.'],
    refs: [{ label: 'scikit-learn User Guide', url: 'https://scikit-learn.org/stable/user_guide.html' }],
    competencies: ['ml', 'probstat'],
  },
  {
    id: 'dl', group: 'Machine learning', title: 'Deep learning dasar (PyTorch)',
    summary: 'Tensor, autograd, training loop, dan cara membaca kurva loss.',
    objectives: ['Menulis training loop minimal', 'Mendiagnosis overfitting/underfitting dari kurva', 'Memahami peran learning rate dan batch size'],
    ideas: [
      'Satu langkah training: forward → loss → `loss.backward()` → `optimizer.step()` → `optimizer.zero_grad()`.',
      'Loss latih turun tetapi loss validasi naik → overfitting; tambah regularisasi/data atau early stopping.',
      'Learning rate terlalu besar membuat loss berosilasi/meledak; terlalu kecil membuat belajar lambat.',
      '`model.eval()` dan `torch.no_grad()` saat evaluasi (dropout/batchnorm berperilaku berbeda).',
    ],
    code: { lang: 'python', title: 'Training loop minimal', src: `for epoch in range(epochs):
    model.train()
    for xb, yb in train_loader:
        loss = loss_fn(model(xb), yb)
        loss.backward()
        optimizer.step()
        optimizer.zero_grad()
    model.eval()
    with torch.no_grad():
        val = sum(loss_fn(model(x), y).item() for x, y in val_loader) / len(val_loader)
    print(epoch, val)` },
    exercise: { lang: 'text', prompt: 'Loss latih stagnan tinggi sejak epoch pertama. Sebutkan tiga hal yang Anda periksa berurutan.', hint: 'Mulai dari data, lalu kode, lalu hyperparameter.', solution: '1) Data & label: apakah label teracak/tidak sinkron, input dinormalisasi? 2) Kode: zero_grad dipanggil, loss sesuai output (logits vs probabilitas), model bisa overfit satu batch kecil? 3) Hyperparameter: learning rate (coba LR finder/skala log), inisialisasi, kapasitas model.' },
    pitfalls: ['Menerapkan softmax sebelum CrossEntropyLoss (yang sudah memuat log-softmax).', 'Lupa memindahkan data dan model ke device yang sama.'],
    refs: [{ label: 'PyTorch Tutorials', url: 'https://pytorch.org/tutorials/' }],
    competencies: ['ml', 'calculus', 'optim'],
  },
  {
    id: 'nlp', group: 'Machine learning', title: 'NLP bahasa Indonesia: NER & ekstraksi informasi',
    summary: 'Dari tokenisasi sampai fine-tuning model untuk Named Entity Recognition.',
    objectives: ['Memahami skema label BIO', 'Menyelaraskan label dengan subword tokenizer', 'Mengevaluasi NER dengan F1 tingkat entitas'],
    ideas: [
      'Skema BIO: B- awal entitas, I- lanjutan, O bukan entitas.',
      'Tokenizer subword memecah kata; label biasanya ditaruh pada subtoken pertama dan sisanya diabaikan (-100).',
      'Evaluasi NER memakai F1 tingkat entitas (seqeval), bukan akurasi per token.',
      'Untuk bahasa Indonesia, model pra-latih seperti IndoBERT umumnya menjadi titik awal yang baik.',
    ],
    code: { lang: 'python', title: 'Menyelaraskan label ke subtoken', src: `def align(word_labels, word_ids):
    out, prev = [], None
    for wid in word_ids:            # dari tokenizer(..., is_split_into_words=True).word_ids()
        if wid is None or wid == prev:
            out.append(-100)        # token khusus / subtoken lanjutan diabaikan loss
        else:
            out.append(word_labels[wid])
        prev = wid
    return out` },
    exercise: { lang: 'text', prompt: 'Kalimat: "Dinkes Aceh melaporkan 12 kasus DBD di Banda Aceh." Beri label BIO untuk entitas ORG, LOC, DISEASE, NUM.', hint: 'Entitas multi-kata memakai B- lalu I-.', solution: 'Dinkes/B-ORG Aceh/I-ORG melaporkan/O 12/B-NUM kasus/O DBD/B-DISEASE di/O Banda/B-LOC Aceh/I-LOC ./O' },
    project: 'Ekstraksi informasi surveilans: NER untuk penyakit, lokasi, jumlah kasus dari berita, lalu agregasi menjadi tabel mingguan per wilayah.',
    pitfalls: ['Membandingkan F1 token dengan F1 entitas dari paper lain.', 'Kebocoran artikel yang sama di train dan test.'],
    refs: [{ label: 'Hugging Face: Token classification', url: 'https://huggingface.co/docs/transformers/tasks/token_classification' }],
    competencies: ['ml', 'portfolio'],
  },
  {
    id: 'de', group: 'Rekayasa', title: 'Dasar data engineering',
    summary: 'ETL/ELT, idempotensi, dan kualitas data untuk pipeline kecil.',
    objectives: ['Mendesain pipeline yang aman dijalankan ulang', 'Menulis pemeriksaan kualitas data sederhana'],
    ideas: [
      'Idempoten: menjalankan pipeline dua kali menghasilkan keadaan yang sama (upsert, bukan insert buta).',
      'Simpan data mentah apa adanya; transformasi dilakukan di lapisan berikutnya.',
      'Periksa skema, jumlah baris, nilai unik kunci, dan rentang nilai di setiap tahap.',
    ],
    code: { lang: 'sql', title: 'Upsert idempoten (PostgreSQL)', src: `INSERT INTO inflasi (bulan, nilai)
VALUES ('2026-11-01', 2.1)
ON CONFLICT (bulan) DO UPDATE SET nilai = EXCLUDED.nilai;` },
    exercise: { lang: 'text', prompt: 'Pipeline harian Anda gagal di tengah dan dijalankan ulang, lalu data ganda muncul. Apa dua perbaikan desainnya?', hint: 'Kunci unik dan batas transaksi.', solution: 'Gunakan kunci alami/unik + upsert (ON CONFLICT) sehingga pengulangan tidak menggandakan; dan bungkus pemuatan per batch dalam transaksi (atau tulis ke tabel staging lalu swap) sehingga kegagalan tidak meninggalkan data setengah jadi.' },
    pitfalls: ['Zona waktu tercampur (UTC vs WIB) pada kolom tanggal.', 'Tidak mencatat versi data sumber.'],
    refs: [{ label: 'PostgreSQL: INSERT … ON CONFLICT', url: 'https://www.postgresql.org/docs/current/sql-insert.html' }],
    competencies: ['algo', 'portfolio'],
  },
  {
    id: 'git', group: 'Rekayasa', title: 'Git & GitHub',
    summary: 'Alur kerja branch, commit yang bermakna, dan repositori portofolio yang rapi.',
    objectives: ['Membuat commit kecil dengan pesan jelas', 'Memakai branch dan pull request', 'Menyusun README proyek portofolio'],
    ideas: [
      'Satu commit = satu perubahan logis; pesan menjelaskan "mengapa".',
      'Jangan commit data besar, rahasia (.env), atau output model; gunakan .gitignore.',
      'README portofolio: masalah, data, metode, hasil (dengan angka), cara menjalankan, keterbatasan.',
    ],
    code: { lang: 'bash', title: 'Alur fitur kecil', src: `git switch -c fitur/eval-ner
# ... ubah kode ...
git add -p                       # pilih potongan perubahan dengan sadar
git commit -m "Tambah evaluasi F1 entitas dengan seqeval"
git push -u origin fitur/eval-ner` },
    exercise: { lang: 'text', prompt: 'Anda tidak sengaja meng-commit file .env berisi token. Apa langkah yang benar?', hint: 'Menghapus file di commit berikutnya tidak cukup.', solution: 'Cabut/ganti token terlebih dahulu (anggap bocor). Lalu hapus dari riwayat (mis. git filter-repo) jika repo publik, tambahkan .env ke .gitignore, dan simpan rahasia di variabel lingkungan.' },
    pitfalls: ['Commit raksasa "update" tanpa penjelasan.', 'Force-push ke branch bersama.'],
    refs: [{ label: 'Pro Git (git-scm.com)', url: 'https://git-scm.com/book/en/v2' }],
    competencies: ['portfolio'],
  },
  {
    id: 'api', group: 'Rekayasa', title: 'REST API',
    summary: 'Merancang dan memakai API: metode HTTP, status code, validasi, idempotensi.',
    objectives: ['Memilih metode dan status code yang tepat', 'Memvalidasi input di batas sistem'],
    ideas: [
      'GET membaca, POST membuat, PUT mengganti, PATCH mengubah sebagian, DELETE menghapus.',
      'PUT dan DELETE idempoten; POST tidak, kecuali memakai idempotency key.',
      '400 input salah, 404 tidak ada, 409 konflik, 422 validasi semantik, 500 kesalahan server.',
    ],
    code: { lang: 'python', title: 'Memanggil API dengan timeout & retry sederhana', src: `import requests, time
def get_json(url, tries=3):
    for i in range(tries):
        try:
            r = requests.get(url, timeout=10)
            r.raise_for_status()
            return r.json()
        except requests.RequestException:
            if i == tries - 1: raise
            time.sleep(2 ** i)` },
    exercise: { lang: 'text', prompt: 'Rancang endpoint untuk mencatat sesi belajar sehingga mengirim ulang (karena jaringan putus) tidak membuat sesi ganda.', hint: 'Siapa yang membuat id?', solution: 'Klien membuat id unik (UUID) dan memanggil PUT /sessions/{id} (atau POST dengan Idempotency-Key). Server melakukan upsert berdasarkan id, sehingga pengulangan menghasilkan keadaan yang sama.' },
    pitfalls: ['Mengembalikan 200 untuk semua error.', 'Tidak memberi batas ukuran request.'],
    refs: [{ label: 'MDN: HTTP request methods', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Methods' }],
    competencies: ['algo', 'portfolio'],
  },
  {
    id: 'se', group: 'Rekayasa', title: 'Software engineering fundamentals',
    summary: 'Pengujian, struktur kode, dan code review untuk proyek data/ML.',
    objectives: ['Menulis unit test untuk fungsi data', 'Memisahkan I/O dari logika'],
    ideas: [
      'Pisahkan logika murni (mudah diuji) dari I/O (file, jaringan, database).',
      'Tes kecil yang cepat lebih berguna daripada satu tes besar yang lambat.',
      'Notebook untuk eksplorasi; kode yang dipakai ulang dipindah ke modul .py dengan tes.',
    ],
    code: { lang: 'python', title: 'Unit test dengan pytest', src: `# test_clean.py
from clean import normalize_region

def test_normalize_region():
    assert normalize_region("  kab. aceh besar ") == "Aceh Besar"` },
    exercise: { lang: 'text', prompt: 'Sebutkan tiga kasus uji untuk fungsi yang mengubah "Rp1.250.000,50" menjadi float.', hint: 'Pikirkan format yang berbeda dan input buruk.', solution: '1) Format normal dengan desimal → 1250000.5. 2) Tanpa desimal/tanpa "Rp" → 1250000.0. 3) Input kosong atau teks bukan angka → melempar ValueError (atau None sesuai kontrak).' },
    pitfalls: ['Tes bergantung pada urutan atau data eksternal.', 'Menguji implementasi, bukan perilaku.'],
    refs: [{ label: 'pytest: Get started', url: 'https://docs.pytest.org/en/stable/getting-started.html' }],
    competencies: ['algo', 'portfolio'],
  },
  {
    id: 'sysdesign', group: 'Rekayasa', title: 'System design dasar',
    summary: 'Kerangka menjawab soal desain sistem tingkat junior: kebutuhan, perkiraan beban, komponen, trade-off.',
    objectives: ['Menjawab dengan kerangka yang runtut', 'Menjelaskan cache, antrean, dan replikasi pada tingkat konsep'],
    ideas: [
      'Kerangka: kebutuhan fungsional → non-fungsional → perkiraan skala → API → data model → komponen → bottleneck & trade-off.',
      'Cache mempercepat baca, tetapi menambah masalah konsistensi (kapan invalidasi?).',
      'Antrean (queue) memisahkan produsen dan konsumen untuk pekerjaan lambat (mis. inferensi model).',
    ],
    code: { lang: 'text', title: 'Sketsa layanan klasifikasi berita', src: `Crawler → Queue → Worker (preprocess + model) → PostgreSQL
                                        ↘ Cache hasil per URL
API (GET /articles?label=…) → PostgreSQL (+ index pada label, tanggal)` },
    exercise: { lang: 'text', prompt: 'Rancang layanan yang menandai berita wabah dalam 10 menit setelah terbit, 50 ribu berita/hari.', hint: '50.000/hari ≈ 0,6 per detik rata-rata; pikirkan puncak.', solution: 'Beban kecil (~0,6/detik, puncak mungkin 10×). Crawler terjadwal → antrean → beberapa worker inferensi (batch) → simpan hasil + skor ke PostgreSQL; notifikasi bila skor > ambang. Idempoten per URL (upsert), pantau keterlambatan antrean, simpan versi model pada tiap hasil.' },
    pitfalls: ['Langsung menggambar mikroservis tanpa angka beban.', 'Melupakan observabilitas (log, metrik).'],
    refs: [{ label: 'PostgreSQL: Indexes', url: 'https://www.postgresql.org/docs/current/indexes.html' }],
    competencies: ['algo'],
  },
]

export const TECH_PROJECTS: { id: string; title: string; data: string; deliverable: string }[] = [
  { id: 'p-ner', title: 'NER berita kesehatan berbahasa Indonesia', data: 'Korpus berita yang Anda kumpulkan/anotasi sendiri (perhatikan lisensi sumber)', deliverable: 'Model + laporan F1 per entitas + demo kecil' },
  { id: 'p-surv', title: 'Dasbor surveilans penyakit dari berita', data: 'Hasil ekstraksi NER + agregasi mingguan', deliverable: 'Pipeline idempoten + dasbor tren per wilayah' },
  { id: 'p-ie', title: 'Ekstraksi informasi dokumen kebijakan', data: 'Siaran pers/dokumen publik (cek ketentuan penggunaan)', deliverable: 'Ekstraktor tanggal, angka, dan pihak terkait + evaluasi manual' },
  { id: 'p-econ', title: 'Analisis data ekonomi Indonesia', data: 'Data publik inflasi/suku bunga (unduh dari situs resmi, catat tanggal unduh)', deliverable: 'Notebook + kueri SQL + visualisasi tren' },
  { id: 'p-fin', title: 'Analitik data keuangan', data: 'Data harga/transaksi publik atau sintetis yang jelas ditandai', deliverable: 'Analisis risiko sederhana (volatilitas, drawdown) + penjelasan keterbatasan' },
]
