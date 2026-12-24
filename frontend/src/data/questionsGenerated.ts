import type { Difficulty, Question } from './types'

/*
  SOAL LATIHAN ORISINAL yang disusun otomatis dari pola, bukan soal asli seleksi mana pun.
  Setiap generator memakai seed tetap, jadi soal dan id-nya sama setiap kali aplikasi dibuka
  (riwayat salah-benar tetap cocok). Jawaban dihitung, bukan ditulis tangan.
*/

type R = () => number
function seeded(seed: number): R {
  let s = seed
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const int = (r: R, a: number, b: number) => a + Math.floor(r() * (b - a + 1))
const pick = <T,>(r: R, xs: readonly T[]) => xs[Math.floor(r() * xs.length)]
const shuffled = <T,>(r: R, xs: readonly T[]) => { const a = [...xs]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }
const n = (v: number) => v.toLocaleString('id-ID', { maximumFractionDigits: 2 })
const rp = (v: number) => `Rp${n(v)}`
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a))
const pad = (i: number) => String(i + 1).padStart(2, '0')
const cap = (t: string) => t[0].toUpperCase() + t.slice(1)
const hours = (h: number) => `${n(h)} jam${h % 1 ? ` = ${jamMenitOf(h)}` : ''}`
function jamMenitOf(h: number) { const j = Math.floor(h), m = Math.round((h - j) * 60); return m ? `${j} jam ${m} menit` : `${j} jam` }

/** Four options: the answer and three distinct distractors, the answer at a seeded position. */
function opts(r: R, answer: string, pool: string[]): { options: string[]; answer: number } {
  const ds = [...new Set(pool.filter((d) => d !== answer))].slice(0, 3)
  if (ds.length < 3) throw new Error(`Not enough distractors for ${answer}`)
  const at = int(r, 0, 3)
  const options = [...ds]
  options.splice(at, 0, answer)
  return { options, answer: at }
}
/** Numeric distractors close to the answer, the kind a hurried mistake produces. */
function near(r: R, ans: number, step: number, extra: number[] = []) {
  const c = [...extra, ans + step, ans - step, ans + 2 * step, ans - 2 * step, ans * 2, ans + 3 * step].filter((v) => v > 0 && v !== ans && Number.isFinite(v))
  return shuffled(r, [...new Set(c.map((v) => Math.round(v * 100) / 100))])
}
const make = (id: string, topic: string, difficulty: Difficulty, prompt: string, o: { options: string[]; answer: number }, explanation: string): Question =>
  ({ id, bank: 'tpd', topic, difficulty, prompt, options: o.options, answer: o.answer, explanation })

/* ------------------------------------------------------------------ */
/* Numerik: deret                                                       */
/* ------------------------------------------------------------------ */
function deret(): Question[] {
  const r = seeded(101)
  return Array.from({ length: 49 }, (_, i) => {
    const kind = i % 7
    let terms: number[] = [], next = 0, why = '', diff: Difficulty = 'easy'
    if (kind === 0) { const a = int(r, 2, 30), d = int(r, 3, 13); terms = [0, 1, 2, 3, 4].map((k) => a + k * d); next = a + 5 * d; why = `Selisih tetap ${d}. Jadi ${terms[4]} + ${d} = ${next}.` }
    if (kind === 1) { const a = int(r, 1, 5), q = pick(r, [2, 3]); terms = [0, 1, 2, 3, 4].map((k) => a * q ** k); next = a * q ** 5; why = `Setiap suku dikali ${q}. Jadi ${terms[4]} × ${q} = ${next}.` }
    if (kind === 2) { const a = int(r, 1, 12), d0 = int(r, 2, 6), dd = int(r, 1, 4); let x = a; terms = [a]; for (let k = 0; k < 4; k++) { x += d0 + k * dd; terms.push(x) } next = x + d0 + 4 * dd; why = `Selisihnya ${d0}, ${d0 + dd}, ${d0 + 2 * dd}, ${d0 + 3 * dd}, naik ${dd} setiap langkah. Selisih berikutnya ${d0 + 4 * dd}, jadi ${x} + ${d0 + 4 * dd} = ${next}.`; diff = 'medium' }
    if (kind === 3) { const a = int(r, 1, 9), d1 = int(r, 2, 5), b = int(r, 20, 40), d2 = int(r, 2, 6); terms = [a, b, a + d1, b - d2, a + 2 * d1, b - 2 * d2, a + 3 * d1]; next = b - 3 * d2; why = `Dua deret bergantian. Posisi ganjil: ${a}, ${a + d1}, ${a + 2 * d1}, … (naik ${d1}). Posisi genap: ${b}, ${b - d2}, ${b - 2 * d2}, … (turun ${d2}). Suku ke-8 ada di posisi genap: ${next}.`; diff = 'medium' }
    if (kind === 4) { const s = int(r, 1, 6), k = pick(r, [-2, -1, 1, 2, 3]); terms = [0, 1, 2, 3, 4].map((j) => (s + j) ** 2 + k); next = (s + 5) ** 2 + k; why = `Pola bilangan kuadrat ${k > 0 ? 'ditambah' : 'dikurangi'} ${Math.abs(k)}: ${s}² ${k > 0 ? '+' : '−'} ${Math.abs(k)}, ${s + 1}² ${k > 0 ? '+' : '−'} ${Math.abs(k)}, dan seterusnya. Suku berikutnya ${s + 5}² ${k > 0 ? '+' : '−'} ${Math.abs(k)} = ${next}.`; diff = 'medium' }
    if (kind === 5) { const m = pick(r, [2, 3]), c = pick(r, [-1, 1, 2]); let x = int(r, 1, 4); terms = [x]; for (let k = 0; k < 4; k++) { x = x * m + c; terms.push(x) } next = x * m + c; why = `Setiap suku = suku sebelumnya × ${m} ${c > 0 ? '+' : '−'} ${Math.abs(c)}. Jadi ${x} × ${m} ${c > 0 ? '+' : '−'} ${Math.abs(c)} = ${next}.`; diff = 'medium' }
    if (kind === 6) { const a = int(r, 1, 5), b = int(r, 2, 7); terms = [a, b]; for (let k = 0; k < 4; k++) terms.push(terms[terms.length - 1] + terms[terms.length - 2]); next = terms[5] + terms[4]; why = `Setiap suku adalah jumlah dua suku sebelumnya. Jadi ${terms[4]} + ${terms[5]} = ${next}.`; diff = 'hard' }
    const o = opts(r, String(next), near(r, next, Math.max(1, Math.round(Math.abs(next - terms[terms.length - 1]) / 3) || 2)).map(String))
    return make(`gen-deret-${pad(i)}`, 'Numerik: deret', diff, `Lanjutkan deret: ${terms.join(', ')}, …`, o, why)
  })
}

/* ------------------------------------------------------------------ */
/* Numerik: aritmetika                                                  */
/* ------------------------------------------------------------------ */
function aritmetika(): Question[] {
  const r = seeded(202)
  return Array.from({ length: 42 }, (_, i) => {
    const kind = i % 6
    const id = `gen-arit-${pad(i)}`
    if (kind === 0) {
      const p = pick(r, [12.5, 15, 20, 25, 35, 40, 60, 75]), base = int(r, 4, 40) * 40, ans = (p * base) / 100
      return make(id, 'Numerik: aritmetika', 'easy', `Berapakah ${n(p)}% dari ${n(base)}?`, opts(r, n(ans), near(r, ans, base / 20, [base * p / 1000]).map(n)), `${n(p)}% × ${n(base)} = ${n(p / 100)} × ${n(base)} = ${n(ans)}.`)
    }
    if (kind === 1) {
      const price = int(r, 4, 30) * 50000, a = pick(r, [10, 20, 25, 30]), b = pick(r, [10, 20, 50]), ans = price * (1 - a / 100) * (1 - b / 100)
      const wrong = price * (1 - (a + b) / 100)
      return make(id, 'Numerik: aritmetika', 'medium', `Harga sebuah barang ${rp(price)}. Barang itu didiskon ${a}%, lalu dari harga baru didiskon lagi ${b}%. Berapa harga akhirnya?`,
        opts(r, rp(ans), [rp(wrong), rp(ans + price * 0.05), rp(ans - price * 0.05), rp(price * (1 - a / 100))]),
        `Diskon bertingkat dikalikan, bukan dijumlahkan: ${rp(price)} × ${n(1 - a / 100)} × ${n(1 - b / 100)} = ${rp(ans)}. Menjumlahkan diskon (${a + b}%) menghasilkan ${rp(wrong)}, dan itu keliru.`)
    }
    if (kind === 2) {
      const a = pick(r, [10, 20, 30, 40]), net = (a * a) / 100
      return make(id, 'Numerik: aritmetika', 'medium', `Sebuah nilai naik ${a}%, kemudian turun ${a}%. Dibanding nilai awal, nilai akhirnya…`,
        opts(r, `turun ${n(net)}%`, ['tetap sama', `naik ${n(net)}%`, `turun ${a}%`, `turun ${n(net * 2)}%`]),
        `Misalkan nilai awal 100. Naik ${a}% menjadi ${100 + a}. Turun ${a}% dari ${100 + a} = ${n((100 + a) * (1 - a / 100))}. Jadi turun ${n(net)}%. Rumus cepat: turun a²/100 %.`)
    }
    if (kind === 3) {
      const avg = int(r, 60, 90), removed = int(r, 40, 99), total = avg * 5
      const rest = (total - removed) / 4
      const ok = Number.isInteger(rest) ? rest : null
      const v = ok ?? (total - (removed + ((total - removed) % 4))) / 4
      const rm = ok != null ? removed : removed + ((total - removed) % 4)
      return make(id, 'Numerik: aritmetika', 'medium', `Rata-rata lima nilai adalah ${avg}. Jika nilai ${rm} dikeluarkan, berapa rata-rata empat nilai sisanya?`,
        opts(r, n(v), near(r, v, 2, [avg]).map(n)), `Jumlah lima nilai = 5 × ${avg} = ${total}. Sisa jumlah = ${total} − ${rm} = ${total - rm}. Rata-rata baru = ${total - rm} ÷ 4 = ${n(v)}.`)
    }
    if (kind === 4) {
      const P = int(r, 2, 20) * 1_000_000, rate = pick(r, [3, 4, 5, 6, 8]), months = pick(r, [3, 6, 9, 12, 18]), ans = (P * rate / 100) * months / 12
      return make(id, 'Numerik: aritmetika', 'easy', `Tabungan ${rp(P)} mendapat bunga tunggal ${rate}% per tahun. Berapa bunga yang diperoleh setelah ${months} bulan?`,
        opts(r, rp(ans), [rp(P * rate / 100), rp(ans * 2), rp(ans / 2 === ans ? ans + 1000 : ans / 2), rp(ans + P / 100)]),
        `Bunga = ${rp(P)} × ${rate}% × ${months}/12 = ${rp(ans)}.`)
    }
    const a = pick(r, [2, 3, 4]), b = pick(r, [3, 5, 7]), N = a * b * int(r, 2, 9) * 6, ans = (N * (a - 1)) / a / b * 2
    return make(id, 'Numerik: aritmetika', 'medium', `Berapakah 2/${b} dari ${a - 1}/${a} dari ${n(N)}?`,
      opts(r, n(ans), near(r, ans, Math.max(1, Math.round(ans / 4))).map(n)), `${a - 1}/${a} × ${n(N)} = ${n(N * (a - 1) / a)}. Lalu 2/${b} × ${n(N * (a - 1) / a)} = ${n(ans)}.`)
  })
}

/* ------------------------------------------------------------------ */
/* Numerik: soal cerita                                                 */
/* ------------------------------------------------------------------ */
const jamMenit = jamMenitOf
function cerita(): Question[] {
  const r = seeded(303)
  const pairs: [number, number][] = [[3, 6], [4, 12], [6, 12], [10, 15], [12, 24], [20, 30], [6, 3], [15, 10], [8, 24], [9, 18]]
  return Array.from({ length: 42 }, (_, i) => {
    const kind = i % 6
    const id = `gen-cerita-${pad(i)}`
    if (kind === 0) {
      const v = pick(r, [40, 45, 50, 60, 72, 80]), t = pick(r, [2, 3, 4]), d2h = pick(r, [1.5, 2.5, 3.5, 5])
      const D = v * t, D2 = v * d2h
      return make(id, 'Numerik: soal cerita', 'easy', `Sebuah mobil menempuh ${D} km dalam ${t} jam. Dengan kecepatan yang sama, berapa lama untuk menempuh ${n(D2)} km?`,
        opts(r, jamMenit(d2h), [jamMenit(d2h + 0.5), jamMenit(d2h - 0.5), jamMenit(d2h + 1), jamMenit(d2h * 2)]), `Kecepatan = ${D} ÷ ${t} = ${v} km/jam. Waktu = ${n(D2)} ÷ ${v} = ${hours(d2h)}.`)
    }
    if (kind === 1) {
      const v1 = pick(r, [40, 50, 60]), v2 = pick(r, [30, 45, 70, 80]), t = pick(r, [1.5, 2, 2.5, 3]), D = (v1 + v2) * t
      return make(id, 'Numerik: soal cerita', 'medium', `Jarak kota A dan B ${n(D)} km. Dari A dan B berangkat bersamaan dua kendaraan yang saling mendekat, masing-masing ${v1} km/jam dan ${v2} km/jam. Setelah berapa lama mereka bertemu?`,
        opts(r, jamMenit(t), [jamMenit(t + 0.5), jamMenit(t + 1), jamMenit(D / Math.abs(v1 - v2) > 10 ? t * 2 : D / Math.abs(v1 - v2)), jamMenit(t - 0.5 > 0 ? t - 0.5 : t + 1.5)]),
        `Saling mendekat, jadi kecepatan dijumlah: ${v1} + ${v2} = ${v1 + v2} km/jam. Waktu = ${n(D)} ÷ ${v1 + v2} = ${hours(t)}.`)
    }
    if (kind === 2) {
      const [a, b] = pick(r, pairs), ans = (a * b) / (a + b)
      return make(id, 'Numerik: soal cerita', 'medium', `Andi dapat menyelesaikan sebuah pekerjaan dalam ${a} hari, sedangkan Budi dalam ${b} hari. Jika bekerja bersama, berapa hari pekerjaan itu selesai?`,
        opts(r, `${n(ans)} hari`, [`${n((a + b) / 2)} hari`, `${n(ans + 1)} hari`, `${n(ans + 2)} hari`, `${n(Math.max(ans - 1, 0.5))} hari`]),
        `Per hari Andi menyelesaikan 1/${a} dan Budi 1/${b}. Bersama: 1/${a} + 1/${b} = ${(a + b) / gcd(a + b, a * b)}/${(a * b) / gcd(a + b, a * b)}. Waktu = ${a} × ${b} ÷ (${a} + ${b}) = ${n(ans)} hari.`)
    }
    if (kind === 3) {
      const w = pick(r, [4, 6, 8, 12]), d = pick(r, [6, 9, 12, 15]), w2 = pick(r, [2, 3, 4, 6, 9, 18].filter((x) => (w * d) % x === 0 && x !== w)), ans = (w * d) / w2
      return make(id, 'Numerik: soal cerita', 'medium', `${w} orang pekerja dapat menyelesaikan sebuah proyek dalam ${d} hari. Jika hanya ada ${w2} pekerja dengan kecepatan kerja yang sama, berapa hari proyek itu selesai?`,
        opts(r, `${n(ans)} hari`, [`${n((w2 * d) / w)} hari`, `${n(ans + 2)} hari`, `${n(ans + d)} hari`, `${n(ans * 2)} hari`]),
        `Perbandingan berbalik nilai: total kerja = ${w} × ${d} = ${w * d} orang-hari. Dengan ${w2} pekerja: ${w * d} ÷ ${w2} = ${n(ans)} hari.`)
    }
    if (kind === 4) {
      const child = int(r, 8, 20), gap = int(r, 22, 34), S = child * 2 + gap
      return make(id, 'Numerik: soal cerita', 'easy', `Jumlah umur ayah dan anaknya ${S} tahun. Selisih umur mereka ${gap} tahun. Berapa umur anak?`,
        opts(r, `${child} tahun`, [`${child + gap} tahun`, `${child + 2} tahun`, `${child - 2} tahun`, `${Math.round(S / 2)} tahun`]),
        `Umur anak = (jumlah − selisih) ÷ 2 = (${S} − ${gap}) ÷ 2 = ${child} tahun. Umur ayah ${child + gap} tahun.`)
    }
    const buy = int(r, 4, 20) * 25000, pct = pick(r, [10, 12, 15, 20, 25, 30, 40]), sell = buy * (1 + pct / 100)
    return make(id, 'Numerik: soal cerita', 'easy', `Seorang pedagang membeli barang seharga ${rp(buy)} dan menjualnya ${rp(sell)}. Berapa persen keuntungannya?`,
      opts(r, `${pct}%`, [`${pct + 5}%`, `${Math.round((sell - buy) / sell * 100)}%`, `${pct - 5}%`, `${pct * 2}%`]),
      `Untung = ${rp(sell - buy)}. Persentase dihitung dari harga beli: ${rp(sell - buy)} ÷ ${rp(buy)} × 100% = ${pct}%.`)
  })
}

/* ------------------------------------------------------------------ */
/* Numerik: perbandingan                                                */
/* ------------------------------------------------------------------ */
function perbandingan(): Question[] {
  const r = seeded(404)
  return Array.from({ length: 32 }, (_, i) => {
    const kind = i % 4
    const id = `gen-banding-${pad(i)}`
    if (kind === 0) {
      const a = int(r, 1, 5), b = a + int(r, 1, 4), unit = int(r, 2, 12) * 50000, N = (a + b) * unit
      return make(id, 'Numerik: perbandingan', 'easy', `Uang ${rp(N)} dibagi kepada Rina dan Sari dengan perbandingan ${a} : ${b}. Berapa bagian Sari?`,
        opts(r, rp(b * unit), [rp(a * unit), rp((b + 1) * unit), rp(N / 2), rp((b - 1) * unit), rp(N)]), `Satu bagian = ${rp(N)} ÷ (${a} + ${b}) = ${rp(unit)}. Bagian Sari = ${b} × ${rp(unit)} = ${rp(b * unit)}.`)
    }
    if (kind === 1) {
      const a = int(r, 1, 5), b = int(r, 2, 6), c = int(r, 1, 5), d = int(r, 2, 6)
      const x = a * c, z = b * d, g = gcd(x, z)
      const ans = `${x / g} : ${z / g}`
      return make(id, 'Numerik: perbandingan', 'medium', `Jika x : y = ${a} : ${b} dan y : z = ${c} : ${d}, maka x : z = …`,
        opts(r, ans, [`${a} : ${d}`, `${a + c} : ${b + d}`, `${z / g} : ${x / g}`, `${a * d} : ${b * c}`, `${x / g + 1} : ${z / g}`]),
        `Samakan y: x : y = ${a * c} : ${b * c} dan y : z = ${b * c} : ${b * d}. Jadi x : z = ${x} : ${z} = ${ans}.`)
    }
    if (kind === 2) {
      const S = pick(r, [100000, 200000, 250000, 500000, 1000000]), cm = pick(r, [2, 3, 4, 6, 7.5, 8, 12]), km = (cm * S) / 100000
      return make(id, 'Numerik: perbandingan', 'easy', `Skala sebuah peta 1 : ${n(S)}. Jarak dua kota pada peta ${n(cm)} cm. Berapa jarak sebenarnya?`,
        opts(r, `${n(km)} km`, [`${n(km * 10)} km`, `${n(km / 10)} km`, `${n(km + 5)} km`, `${n(km * 2)} km`]), `${n(cm)} cm × ${n(S)} = ${n(cm * S)} cm = ${n(km)} km (1 km = 100.000 cm).`)
    }
    const kg = pick(r, [2, 3, 4, 5]), price = int(r, 11, 19) * 1000 * kg, want = pick(r, [6, 7, 9, 10, 12].filter((v) => v !== kg)), ans = (price / kg) * want
    return make(id, 'Numerik: perbandingan', 'easy', `Harga ${kg} kg beras ${rp(price)}. Berapa harga ${want} kg beras yang sama?`,
      opts(r, rp(ans), [rp(ans + price / kg), rp(ans - price / kg), rp(price * want), rp(ans + 5000)]), `Harga per kg = ${rp(price)} ÷ ${kg} = ${rp(price / kg)}. Untuk ${want} kg: ${rp(price / kg)} × ${want} = ${rp(ans)}.`)
  })
}

/* ------------------------------------------------------------------ */
/* Logika: silogisme                                                    */
/* ------------------------------------------------------------------ */
const SETS: [string, string, string][] = [
  ['analis data', 'pegawai yang menguasai SQL', 'peserta program magang'],
  ['peserta PCPM', 'lulusan sarjana', 'pendaftar dari Aceh'],
  ['bank umum', 'lembaga yang diawasi OJK', 'bank yang berkantor di Medan'],
  ['karyawan divisi riset', 'karyawan yang mengikuti pelatihan statistik', 'karyawan baru'],
  ['mahasiswa Informatika', 'mahasiswa yang mengambil kuliah algoritma', 'anggota klub robotik'],
  ['nasabah prioritas', 'nasabah yang memiliki rekening tabungan', 'nasabah usia muda'],
  ['dokumen lamaran', 'berkas yang wajib ditandatangani', 'berkas yang dikirim daring'],
  ['peserta tryout', 'peserta yang menerima pembahasan', 'pengguna aplikasi ini'],
]
const IFS: [string, string][] = [
  ['hujan turun deras', 'jalan di depan kantor tergenang'],
  ['Rina lulus tes tertulis', 'Rina mengikuti wawancara'],
  ['server kantor mati', 'aplikasi pelaporan tidak dapat dibuka'],
  ['permintaan naik sementara pasokan tetap', 'harga barang naik'],
  ['dokumen belum lengkap', 'lamaran tidak diproses'],
  ['Budi berlatih setiap hari', 'nilai tryout Budi meningkat'],
]
function silogisme(): Question[] {
  const r = seeded(505)
  const out: Question[] = []
  SETS.forEach(([A, B, C], k) => {
    const types = [0, 1, 2]
    types.forEach((t) => {
      const id = `gen-silo-${pad(out.length)}`
      if (t === 0) out.push(make(id, 'Logika: silogisme', 'easy', `Semua ${C} adalah ${A}. Semua ${A} adalah ${B}. Kesimpulan yang tepat adalah…`,
        opts(r, `Semua ${C} adalah ${B}.`, [`Semua ${B} adalah ${C}.`, `Sebagian ${B} bukan ${A}.`, `Tidak ada ${C} yang merupakan ${B}.`, 'Tidak dapat ditarik kesimpulan.']),
        `Rantai "semua": ${C} ⊂ ${A} ⊂ ${B}, jadi semua ${C} adalah ${B}. Kebalikannya (semua ${B} adalah ${C}) tidak dijamin.`))
      if (t === 1) out.push(make(id, 'Logika: silogisme', 'medium', `Semua ${A} adalah ${B}. Sebagian ${C} adalah ${A}. Kesimpulan yang tepat adalah…`,
        opts(r, `Sebagian ${C} adalah ${B}.`, [`Semua ${C} adalah ${B}.`, `Semua ${B} adalah ${A}.`, `Sebagian ${C} bukan ${B}.`, 'Tidak dapat ditarik kesimpulan.']),
        `${cap(C)} yang termasuk ${A} pasti termasuk ${B}. Jadi paling tidak sebagian ${C} adalah ${B}. Tentang ${C} lainnya tidak ada informasi.`))
      if (t === 2) out.push(make(id, 'Logika: silogisme', k % 2 ? 'hard' : 'medium', `Semua ${A} adalah ${B}. Sebagian ${B} adalah ${C}. Kesimpulan yang tepat adalah…`,
        opts(r, 'Tidak dapat ditarik kesimpulan yang pasti tentang hubungan keduanya.', [`Sebagian ${A} adalah ${C}.`, `Semua ${A} adalah ${C}.`, `Tidak ada ${A} yang merupakan ${C}.`, `Sebagian ${C} adalah ${A}.`]),
        `Jebakan klasik. ${cap(B)} yang termasuk ${C} belum tentu ${B} yang berasal dari ${A}. Jadi hubungan ${A} dan ${C} tidak bisa dipastikan.`))
    })
  })
  IFS.forEach(([p, q]) => {
    out.push(make(`gen-silo-${pad(out.length)}`, 'Logika: implikasi', 'easy', `Jika ${p}, maka ${q}. Ternyata tidak benar bahwa ${q}. Kesimpulan yang tepat adalah…`,
      opts(r, `Tidak benar bahwa ${p}.`, [`${p[0].toUpperCase() + p.slice(1)}.`, 'Tidak dapat ditarik kesimpulan.', `Jika ${q}, maka ${p}.`, `Belum tentu ${p}; bisa jadi ya, bisa jadi tidak.`]),
      `Modus tollens: jika p maka q; q salah, maka p salah. Jadi tidak benar bahwa ${p}.`))
    out.push(make(`gen-silo-${pad(out.length)}`, 'Logika: implikasi', 'medium', `Jika ${p}, maka ${q}. Diketahui ${q}. Kesimpulan yang tepat adalah…`,
      opts(r, `Belum tentu ${p}; bisa ada penyebab lain.`, [`Pasti ${p}.`, `Tidak mungkin ${p}.`, `${cap(q)} tidak akan terulang.`, `Jika ${q}, maka ${p}.`]),
      `"q benar" tidak membuktikan p (kesalahan menegaskan konsekuen). ${q[0].toUpperCase() + q.slice(1)} bisa terjadi karena hal lain.`))
  })
  return out
}

/* ------------------------------------------------------------------ */
/* Verbal: sinonim, antonim, analogi                                    */
/* ------------------------------------------------------------------ */
const SINONIM: [string, string][] = [
  ['akurat', 'tepat'], ['anomali', 'keganjilan'], ['efektif', 'mangkus'], ['efisien', 'sangkil'], ['elegan', 'anggun'], ['fiktif', 'rekaan'],
  ['hipotesis', 'dugaan sementara'], ['kendala', 'hambatan'], ['konsisten', 'taat asas'], ['mafhum', 'paham'], ['otonomi', 'swatantra'],
  ['paradigma', 'kerangka berpikir'], ['prakarsa', 'inisiatif'], ['rasional', 'masuk akal'], ['regulasi', 'peraturan'],
  ['relevan', 'berkaitan'], ['signifikan', 'berarti'], ['stagnan', 'mandek'], ['substansi', 'inti'], ['absolut', 'mutlak'],
  ['akselerasi', 'percepatan'], ['epilog', 'bagian penutup'], ['nisbi', 'relatif'], ['adaptasi', 'penyesuaian'], ['kompatibel', 'cocok'],
  ['kredibel', 'dapat dipercaya'], ['naif', 'lugu'], ['defisit', 'kekurangan'], ['vakum', 'kosong'], ['spekulasi', 'untung-untungan'],
  ['transparan', 'terbuka'], ['yuridis', 'menurut hukum'], ['zenit', 'titik puncak'], ['ambigu', 'bermakna ganda'], ['kontemporer', 'masa kini'],
  ['insolven', 'tidak mampu membayar utang'], ['likuid', 'mudah dicairkan'], ['nominal', 'nilai yang tertera'],
]
const ANTONIM: [string, string][] = [
  ['defisit', 'surplus'], ['statis', 'dinamis'], ['optimis', 'pesimis'], ['abstrak', 'konkret'], ['eksplisit', 'implisit'], ['sporadis', 'sering'],
  ['fiktif', 'nyata'], ['inflasi', 'deflasi'], ['ekspor', 'impor'], ['vertikal', 'horizontal'], ['mayoritas', 'minoritas'], ['makro', 'mikro'],
  ['heterogen', 'homogen'], ['kontraksi', 'ekspansi'], ['apresiasi', 'depresiasi'], ['eksklusif', 'inklusif'], ['amatir', 'profesional'],
  ['maksimum', 'minimum'], ['absolut', 'relatif'], ['objektif', 'subjektif'], ['prolog', 'epilog'], ['deduktif', 'induktif'], ['permanen', 'sementara'],
  ['sentralisasi', 'desentralisasi'], ['ekstrovert', 'introvert'], ['akut', 'kronis'], ['hemat', 'boros'], ['lazim', 'ganjil'],
  ['primer', 'sekunder'], ['konvergen', 'divergen'], ['konservatif', 'progresif'], ['ofensif', 'defensif'], ['surut', 'pasang'], ['rigid', 'luwes'],
]
const ANALOGI: [string, string, string, string][] = [
  ['dokter', 'rumah sakit', 'guru', 'sekolah'], ['pena', 'menulis', 'gunting', 'memotong'], ['air', 'haus', 'makanan', 'lapar'],
  ['bank', 'uang', 'perpustakaan', 'buku'], ['termometer', 'suhu', 'barometer', 'tekanan udara'], ['petani', 'sawah', 'nelayan', 'laut'],
  ['kaki', 'sepatu', 'tangan', 'sarung tangan'], ['inflasi', 'harga naik', 'deflasi', 'harga turun'], ['api', 'panas', 'es', 'dingin'],
  ['benih', 'pohon', 'telur', 'ayam'], ['hakim', 'vonis', 'dokter', 'diagnosis'], ['lebah', 'madu', 'sapi', 'susu'], ['jam', 'waktu', 'penggaris', 'panjang'],
  ['seismograf', 'gempa', 'anemometer', 'angin'], ['matahari', 'siang', 'bulan', 'malam'], ['pilot', 'pesawat', 'nakhoda', 'kapal'],
  ['penulis', 'novel', 'komposer', 'lagu'], ['payung', 'hujan', 'tabir surya', 'terik matahari'], ['ikan', 'insang', 'manusia', 'paru-paru'], ['kunci', 'gembok', 'sandi', 'akun'],
]
function verbal(): Question[] {
  const r = seeded(606)
  const sin = SINONIM.map(([w, a], i) => make(`gen-sinonim-${pad(i)}`, 'Verbal: sinonim', i % 3 === 2 ? 'medium' : 'easy', `Sinonim kata "${w}" adalah…`,
    opts(r, a, shuffled(r, SINONIM.filter(([x]) => x !== w).map(([, b]) => b))), `"${w[0].toUpperCase() + w.slice(1)}" bermakna ${a}.`))
  const ant = ANTONIM.map(([w, a], i) => make(`gen-antonim-${pad(i)}`, 'Verbal: antonim', i % 3 === 2 ? 'medium' : 'easy', `Lawan kata (antonim) "${w}" adalah…`,
    opts(r, a, shuffled(r, ANTONIM.filter(([x]) => x !== w).map(([, b]) => b))), `Lawan dari "${w}" adalah "${a}".`))
  const ana = ANALOGI.map(([a, b, c, d], i) => make(`gen-analogi-${pad(i)}`, 'Verbal: analogi', i % 2 ? 'medium' : 'easy', `${a.toUpperCase()} : ${b.toUpperCase()} = ${c.toUpperCase()} : …`,
    opts(r, d, shuffled(r, ANALOGI.filter(([x]) => x !== a).map((t) => t[3]))), `Hubungan ${a} dengan ${b} sama dengan hubungan ${c} dengan ${d}.`))
  return [...sin, ...ant, ...ana]
}

/* ------------------------------------------------------------------ */
/* Bahasa Inggris: vocabulary                                           */
/* ------------------------------------------------------------------ */
const EN_SYN: [string, string][] = [
  ['abundant', 'plentiful'], ['accurate', 'precise'], ['adequate', 'sufficient'], ['ambiguous', 'unclear'], ['anticipate', 'expect'], ['assess', 'evaluate'],
  ['beneficial', 'advantageous'], ['coherent', 'logical'], ['comprehensive', 'thorough'], ['concise', 'brief'], ['constrain', 'restrict'], ['crucial', 'essential'],
  ['decline', 'decrease'], ['diminish', 'reduce'], ['feasible', 'achievable'], ['fluctuate', 'vary'], ['implement', 'carry out'], ['inevitable', 'unavoidable'],
  ['mitigate', 'lessen'], ['obsolete', 'outdated'], ['prudent', 'cautious'], ['reluctant', 'unwilling'], ['robust', 'strong'], ['scrutinize', 'examine closely'],
  ['substantial', 'considerable'], ['sustain', 'maintain'], ['volatile', 'unstable'], ['enhance', 'improve'], ['facilitate', 'make easier'], ['allocate', 'distribute'],
  ['deteriorate', 'worsen'], ['tentative', 'provisional'], ['surge', 'sharp increase'], ['curb', 'limit'], ['bolster', 'strengthen'], ['resilient', 'quick to recover'],
]
/** Words close enough in meaning that one must never be a wrong option for another. */
const EN_GROUP: Record<string, string> = { decline: 'down', diminish: 'down', mitigate: 'down', constrain: 'limit', curb: 'limit', enhance: 'up', bolster: 'up', robust: 'up' }
function english(): Question[] {
  const r = seeded(707)
  return EN_SYN.map(([w, a], i) => ({
    ...make(`gen-envocab-${pad(i)}`, 'Bahasa Inggris: vocabulary', i % 3 === 2 ? 'medium' : 'easy', `Choose the word or phrase closest in meaning to "${w}".`,
      opts(r, a, shuffled(r, EN_SYN.filter(([x]) => x !== w && (!EN_GROUP[w] || EN_GROUP[x] !== EN_GROUP[w])).map(([, b]) => b))), `"${w[0].toUpperCase() + w.slice(1)}" means ${a}.`),
    bank: 'eng',
  }))
}

export const GEN_POTENSI: Question[] = [...deret(), ...aritmetika(), ...cerita(), ...perbandingan(), ...silogisme(), ...verbal()]
export const GEN_ENGLISH: Question[] = english()
