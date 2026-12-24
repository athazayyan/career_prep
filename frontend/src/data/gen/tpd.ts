import type { Difficulty, Question } from '../types'
import { cap, gcd, hours, int, jamMenitOf, make, near, n, opts, pad, pick, rp, seeded, shuffled } from './core'

/* Tes Potensi Dasar / TKD: numerik, logika, verbal. Shared by BI, OJK, LPS and BUMN. */

/* ------------------------------------------------------------------ */
/* Numerik: deret                                                       */
/* ------------------------------------------------------------------ */
export function deret(): Question[] {
  const r = seeded(101)
  return Array.from({ length: 100 }, (_, i) => {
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
export function aritmetika(): Question[] {
  const r = seeded(202)
  return Array.from({ length: 100 }, (_, i) => {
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
export function cerita(): Question[] {
  const r = seeded(303)
  const pairs: [number, number][] = [[3, 6], [4, 12], [6, 12], [10, 15], [12, 24], [20, 30], [6, 3], [15, 10], [8, 24], [9, 18]]
  return Array.from({ length: 100 }, (_, i) => {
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
export function perbandingan(): Question[] {
  const r = seeded(404)
  return Array.from({ length: 80 }, (_, i) => {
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
/* Numerik: tabel & data                                                */
/* ------------------------------------------------------------------ */
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun']
const SERIES_NAMES = ['Penjualan pulsa (ribu unit)', 'Nasabah baru (orang)', 'Transaksi QRIS (ribu)', 'Kunjungan aplikasi (ribu)', 'Produksi beras (ton)', 'Pengunjung pameran (orang)']
export function tabel(): Question[] {
  const r = seeded(808)
  return Array.from({ length: 80 }, (_, i) => {
    const name = pick(r, SERIES_NAMES)
    const vals = MONTHS.map(() => int(r, 6, 30) * 20)
    const kind = i % 4
    const id = `gen-tabel-${pad(i)}`
    const topic = 'Numerik: tabel & data'
    let q: Question
    if (kind === 0) {
      const avg = vals.reduce((a, b) => a + b, 0) / 6
      q = make(id, topic, 'easy', 'Berapa rata-rata per bulan selama enam bulan tersebut?', opts(r, n(avg), near(r, avg, 10, [avg + 20, avg - 20]).map(n)), `Jumlah = ${n(vals.reduce((a, b) => a + b, 0))}. Rata-rata = jumlah ÷ 6 = ${n(avg)}.`)
    } else if (kind === 1) {
      const a = int(r, 0, 2)
      let b = int(r, 3, 5)
      for (let t = 0; t < 3 && vals[b] === vals[a]; t++) b = b === 5 ? 3 : b + 1
      if (vals[b] === vals[a]) vals[b] += 20
      const pct = ((vals[b] - vals[a]) / vals[a]) * 100
      const ans = `${pct >= 0 ? 'naik' : 'turun'} ${n(Math.abs(Math.round(pct * 10) / 10))}%`
      const wrong = ((vals[b] - vals[a]) / vals[b]) * 100
      q = make(id, topic, 'medium', `Berapa perubahan persentase dari ${MONTHS[a]} ke ${MONTHS[b]}?`,
        opts(r, ans, [`${pct >= 0 ? 'naik' : 'turun'} ${n(Math.abs(Math.round(wrong * 10) / 10))}%`, `${pct >= 0 ? 'turun' : 'naik'} ${n(Math.abs(Math.round(pct * 10) / 10))}%`, `${pct >= 0 ? 'naik' : 'turun'} ${n(Math.abs(Math.round(pct * 10) / 10) + 5)}%`, `${pct >= 0 ? 'naik' : 'turun'} ${n(Math.abs(vals[b] - vals[a]))}%`]),
        `Perubahan = (${n(vals[b])} − ${n(vals[a])}) ÷ ${n(vals[a])} × 100% = ${ans}. Pembaginya selalu nilai awal (${MONTHS[a]}).`)
    } else if (kind === 2) {
      const diffs = vals.slice(1).map((v, k) => v - vals[k])
      const best = diffs.indexOf(Math.max(...diffs))
      const tie = diffs.filter((d) => d === diffs[best]).length > 1
      if (tie || diffs[best] <= 0) {
        const tot = vals.slice(0, 3).reduce((a, b) => a + b, 0)
        q = make(id, topic, 'easy', 'Berapa total pada kuartal pertama (Januari–Maret)?', opts(r, n(tot), near(r, tot, 20, [tot + vals[3]]).map(n)), `${n(vals[0])} + ${n(vals[1])} + ${n(vals[2])} = ${n(tot)}.`)
      } else {
        q = make(id, topic, 'medium', 'Pada bulan apa terjadi kenaikan terbesar dibanding bulan sebelumnya?', opts(r, MONTHS[best + 1], MONTHS.slice(1).filter((_, k) => k !== best).concat(MONTHS[0])),
          `Selisih bulanan: ${diffs.map((d, k) => `${MONTHS[k + 1]} ${d >= 0 ? '+' : ''}${n(d)}`).join(', ')}. Kenaikan terbesar pada ${MONTHS[best + 1]}.`)
      }
    } else {
      const k = int(r, 0, 5), share = (vals[k] / vals.reduce((a, b) => a + b, 0)) * 100
      const ans = n(Math.round(share * 10) / 10) + '%'
      q = make(id, topic, 'hard', `Berapa persen kontribusi bulan ${MONTHS[k]} terhadap total enam bulan (dibulatkan satu desimal)?`,
        opts(r, ans, [n(Math.round(share * 10) / 10 + 2) + '%', n(Math.max(0.1, Math.round(share * 10) / 10 - 2)) + '%', n(Math.round(100 / 6 * 10) / 10) + '%', n(Math.round(share * 10) / 10 + 4.5) + '%']),
        `${n(vals[k])} ÷ ${n(vals.reduce((a, b) => a + b, 0))} × 100% ≈ ${ans}.`)
    }
    return { ...q, passage: `${name}, Januari–Juni:\n` + MONTHS.map((m, k) => `${m}: ${n(vals[k])}`).join('   ') }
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
  ['auditor internal', 'pegawai yang bersertifikat', 'pegawai kantor wilayah'],
  ['koperasi simpan pinjam', 'lembaga yang wajib membuat laporan keuangan', 'lembaga di pedesaan'],
  ['programmer senior', 'orang yang pernah menulis kode Python', 'pembicara seminar'],
  ['peneliti ekonomi', 'pembaca laporan inflasi', 'dosen tamu'],
  ['pengemudi ojek daring', 'pemilik SIM C', 'warga Banda Aceh'],
  ['atlet nasional', 'orang yang berlatih setiap hari', 'mahasiswa penerima beasiswa'],
  ['produk reksa dana', 'produk yang memiliki risiko', 'produk yang dijual lewat aplikasi'],
  ['manajer cabang', 'pegawai yang pernah ikut pelatihan kepemimpinan', 'alumni program trainee'],
  ['teller', 'pegawai yang melayani nasabah langsung', 'pegawai paruh waktu'],
  ['penerima LPDP', 'lulusan yang menulis esai kontribusi', 'mahasiswa S2 di Eropa'],
  ['pegawai BUMN', 'pegawai yang terikat kode etik', 'peserta lomba lari'],
  ['startup fintech berizin', 'perusahaan yang terdaftar di OJK', 'perusahaan di Jakarta'],
]
export function silogisme(): Question[] {
  const r = seeded(505)
  const out: Question[] = []
  const id = () => `gen-silo-${pad(out.length)}`
  const T = 'Logika: silogisme'
  SETS.forEach(([A, B, C], k) => {
    out.push(make(id(), T, 'easy', `Semua ${C} adalah ${A}. Semua ${A} adalah ${B}. Kesimpulan yang tepat adalah…`,
      opts(r, `Semua ${C} adalah ${B}.`, [`Semua ${B} adalah ${C}.`, `Sebagian ${B} bukan ${A}.`, `Tidak ada ${C} yang merupakan ${B}.`, 'Tidak dapat ditarik kesimpulan.']),
      `Rantai "semua": ${C} ⊂ ${A} ⊂ ${B}, jadi semua ${C} adalah ${B}. Kebalikannya (semua ${B} adalah ${C}) tidak dijamin.`))
    out.push(make(id(), T, 'medium', `Semua ${A} adalah ${B}. Sebagian ${C} adalah ${A}. Kesimpulan yang tepat adalah…`,
      opts(r, `Sebagian ${C} adalah ${B}.`, [`Semua ${C} adalah ${B}.`, `Semua ${B} adalah ${A}.`, `Sebagian ${C} bukan ${B}.`, 'Tidak dapat ditarik kesimpulan.']),
      `${cap(C)} yang termasuk ${A} pasti termasuk ${B}. Jadi paling tidak sebagian ${C} adalah ${B}. Tentang ${C} lainnya tidak ada informasi.`))
    out.push(make(id(), T, k % 2 ? 'hard' : 'medium', `Semua ${A} adalah ${B}. Sebagian ${B} adalah ${C}. Kesimpulan yang tepat adalah…`,
      opts(r, 'Tidak dapat ditarik kesimpulan yang pasti tentang hubungan keduanya.', [`Sebagian ${A} adalah ${C}.`, `Semua ${A} adalah ${C}.`, `Tidak ada ${A} yang merupakan ${C}.`, `Sebagian ${C} adalah ${A}.`]),
      `Jebakan klasik. ${cap(B)} yang termasuk ${C} belum tentu berasal dari ${A}. Jadi hubungan ${A} dan ${C} tidak bisa dipastikan.`))
    out.push(make(id(), T, 'medium', `Tidak ada ${A} yang merupakan ${C}. Semua peserta rapat pagi ini adalah ${A}. Kesimpulan yang tepat adalah…`,
      opts(r, `Tidak ada peserta rapat pagi ini yang merupakan ${C}.`, [`Sebagian peserta rapat pagi ini adalah ${C}.`, `Semua ${C} adalah peserta rapat pagi ini.`, `Semua ${A} adalah peserta rapat pagi ini.`, 'Tidak dapat ditarik kesimpulan.']),
      `Peserta rapat ⊂ ${A}, dan ${A} sama sekali tidak beririsan dengan ${C}. Jadi tidak ada peserta rapat yang merupakan ${C}.`))
    out.push(make(id(), T, 'hard', `Semua ${A} adalah ${B}. Tidak ada ${B} yang merupakan anggota tim audit tahun ini. Kesimpulan yang tepat adalah…`,
      opts(r, `Tidak ada ${A} yang merupakan anggota tim audit tahun ini.`, [`Sebagian ${A} adalah anggota tim audit tahun ini.`, `Semua anggota tim audit tahun ini adalah ${B}.`, `Sebagian ${B} adalah ${A}, sebagian lagi anggota tim audit.`, 'Tidak dapat ditarik kesimpulan.']),
      `${cap(A)} ⊂ ${B}, dan ${B} terpisah dari tim audit. Maka ${A} juga terpisah dari tim audit.`))
  })
  return out
}

/* ------------------------------------------------------------------ */
/* Logika: implikasi                                                    */
/* ------------------------------------------------------------------ */
const IFS: [string, string][] = [
  ['hujan turun deras', 'jalan di depan kantor tergenang'], ['Rina lulus tes tertulis', 'Rina mengikuti wawancara'],
  ['server kantor mati', 'aplikasi pelaporan tidak dapat dibuka'], ['permintaan naik sementara pasokan tetap', 'harga barang naik'],
  ['dokumen belum lengkap', 'lamaran tidak diproses'], ['Budi berlatih setiap hari', 'nilai tryout Budi meningkat'],
  ['suku bunga kredit naik', 'permintaan kredit rumah turun'], ['rupiah melemah', 'harga barang impor naik'],
  ['kata sandi diketik salah tiga kali', 'akun terkunci'], ['rapat dimulai tepat waktu', 'laporan selesai sebelum sore'],
  ['stok gudang habis', 'pesanan ditunda'], ['bank kekurangan likuiditas', 'bank meminjam di pasar uang antarbank'],
  ['karyawan lembur', 'karyawan mendapat uang lembur'], ['jaringan internet putus', 'tes daring dijadwalkan ulang'],
  ['Sari menabung setiap bulan', 'Sari bisa membayar uang kuliah'], ['harga BBM naik', 'ongkos angkutan naik'],
  ['pegawai menerima gratifikasi', 'pegawai wajib melaporkannya'], ['ekspor meningkat', 'cadangan devisa bertambah'],
  ['model dilatih dengan data bias', 'prediksi model ikut bias'], ['nasabah lupa PIN', 'nasabah harus datang ke cabang'],
]
export function implikasi(): Question[] {
  const r = seeded(515)
  const out: Question[] = []
  const T = 'Logika: implikasi'
  const id = () => `gen-impl-${pad(out.length)}`
  IFS.forEach(([p, q], k) => {
    out.push(make(id(), T, 'easy', `Jika ${p}, maka ${q}. Diketahui ${p}. Kesimpulan yang tepat adalah…`,
      opts(r, `${cap(q)}.`, [`Tidak benar bahwa ${q}.`, 'Tidak dapat ditarik kesimpulan.', `${cap(p)} lagi besok.`, `Jika ${q}, maka ${p}.`]),
      `Modus ponens: p benar dan "jika p maka q" benar, maka q benar.`))
    out.push(make(id(), T, 'easy', `Jika ${p}, maka ${q}. Ternyata tidak benar bahwa ${q}. Kesimpulan yang tepat adalah…`,
      opts(r, `Tidak benar bahwa ${p}.`, [`${cap(p)}.`, 'Tidak dapat ditarik kesimpulan.', `Jika ${q}, maka ${p}.`, `Belum tentu ${p}; bisa jadi ya, bisa jadi tidak.`]),
      `Modus tollens: jika p maka q; q salah, maka p salah. Jadi tidak benar bahwa ${p}.`))
    out.push(make(id(), T, 'medium', `Jika ${p}, maka ${q}. Diketahui ${q}. Kesimpulan yang tepat adalah…`,
      opts(r, `Belum tentu ${p}; bisa ada penyebab lain.`, [`Pasti ${p}.`, `Tidak mungkin ${p}.`, `${cap(q)} tidak akan terulang.`, `Jika ${q}, maka ${p}.`]),
      `"q benar" tidak membuktikan p (kesalahan menegaskan konsekuen). ${cap(q)} bisa terjadi karena hal lain.`))
    out.push(make(id(), T, k % 2 ? 'hard' : 'medium', `Pernyataan yang setara (ekuivalen) dengan "Jika ${p}, maka ${q}" adalah…`,
      opts(r, `Jika tidak benar bahwa ${q}, maka tidak benar bahwa ${p}.`, [`Jika ${q}, maka ${p}.`, `Jika tidak benar bahwa ${p}, maka tidak benar bahwa ${q}.`, `${cap(p)} dan ${q}.`, `${cap(p)}, tetapi tidak benar bahwa ${q}.`]),
      `Implikasi setara dengan kontraposisinya: jika bukan q maka bukan p. Konvers (jika q maka p) dan invers (jika bukan p maka bukan q) tidak setara.`))
    out.push(make(id(), T, 'hard', `Negasi dari "Jika ${p}, maka ${q}" adalah…`,
      opts(r, `${cap(p)}, tetapi tidak benar bahwa ${q}.`, [`Jika tidak benar bahwa ${p}, maka tidak benar bahwa ${q}.`, `Jika ${q}, maka ${p}.`, `Tidak benar bahwa ${p} dan tidak benar bahwa ${q}.`, `Jika tidak benar bahwa ${q}, maka tidak benar bahwa ${p}.`]),
      `Negasi dari "jika p maka q" adalah "p dan bukan q": satu-satunya keadaan yang membuat implikasi salah.`))
  })
  return out
}

/* ------------------------------------------------------------------ */
/* Logika: penalaran analitis (urutan)                                  */
/* ------------------------------------------------------------------ */
const PEOPLE = ['Andi', 'Bela', 'Citra', 'Dodi', 'Eka', 'Fajar', 'Gita', 'Hadi', 'Indah', 'Joko', 'Kiki', 'Lina']
const RELS: { more: string; most: string; least: string; noun: string }[] = [
  { more: 'lebih tinggi daripada', most: 'paling tinggi', least: 'paling pendek', noun: 'tinggi badan' },
  { more: 'datang lebih awal daripada', most: 'datang paling awal', least: 'datang paling akhir', noun: 'urutan datang' },
  { more: 'memperoleh nilai lebih besar daripada', most: 'nilainya paling besar', least: 'nilainya paling kecil', noun: 'nilai tes' },
  { more: 'lebih tua daripada', most: 'paling tua', least: 'paling muda', noun: 'usia' },
  { more: 'menjual lebih banyak produk daripada', most: 'penjualannya paling banyak', least: 'penjualannya paling sedikit', noun: 'hasil penjualan' },
]
export function analitis(): Question[] {
  const r = seeded(525)
  return Array.from({ length: 100 }, (_, i) => {
    const size = i % 3 === 0 ? 4 : 5
    const names = shuffled(r, PEOPLE).slice(0, size)
    const rel = pick(r, RELS)
    const clues = shuffled(r, names.slice(0, -1).map((a, k) => `${a} ${rel.more} ${names[k + 1]}`))
    const ask = i % 4
    let prompt = '', answer = '', why = ''
    if (ask === 0) { prompt = `Siapa yang ${rel.most}?`; answer = names[0]; why = `Urutan dari atas: ${names.join(' > ')}. Jadi ${names[0]} ${rel.most}.` }
    if (ask === 1) { prompt = `Siapa yang ${rel.least}?`; answer = names[size - 1]; why = `Urutan dari atas: ${names.join(' > ')}. Jadi ${names[size - 1]} ${rel.least}.` }
    if (ask === 2) { prompt = `Siapa yang berada di urutan ketiga dari yang ${rel.most.replace(/^paling |^datang paling |^nilainya paling |^penjualannya paling /, 'paling ')}?`; answer = names[2]; why = `Urutan: ${names.join(' > ')}. Urutan ketiga adalah ${names[2]}.` }
    if (ask === 3) { const a = names[1], b = names[size - 1]; prompt = `Pernyataan yang pasti benar adalah…`; answer = `${a} ${rel.more} ${b}`; why = `Urutan: ${names.join(' > ')}. ${a} berada di atas ${b}.` }
    const pool = ask === 3
      ? [`${names[size - 1]} ${rel.more} ${names[1]}`, `${names[2]} ${rel.more} ${names[0]}`, `${names[size - 1]} ${rel.more} ${names[0]}`, `${names[3]} ${rel.more} ${names[1]}`]
      : shuffled(r, [...names.filter((x) => x !== answer), ...PEOPLE.filter((x) => !names.includes(x)).slice(0, 1)])
    return make(`gen-analitis-${pad(i)}`, 'Logika: penalaran analitis', size === 5 ? 'medium' : 'easy',
      `Tentang ${rel.noun} ${size} orang diketahui: ${clues.join('; ')}. ${prompt}`, opts(r, answer, pool), why)
  })
}

/* ------------------------------------------------------------------ */
/* Verbal: sinonim, antonim, analogi                                    */
/* ------------------------------------------------------------------ */
// [kata, jawaban, grup?]. Kata dalam grup yang sama tidak pernah menjadi pengecoh satu sama lain,
// agar tidak ada dua pilihan yang sama-sama benar.
const SINONIM: [string, string, string?][] = [
  ['akurat', 'tepat'], ['anomali', 'keganjilan', 'aneh'], ['efektif', 'mangkus'], ['efisien', 'sangkil'], ['elegan', 'anggun'], ['fiktif', 'rekaan', 'palsu'],
  ['hipotesis', 'dugaan sementara', 'duga'], ['kendala', 'hambatan'], ['konsisten', 'taat asas'], ['mafhum', 'paham'], ['otonomi', 'swatantra'],
  ['paradigma', 'kerangka berpikir'], ['prakarsa', 'inisiatif'], ['rasional', 'masuk akal'], ['regulasi', 'peraturan', 'hukum'],
  ['relevan', 'berkaitan'], ['signifikan', 'berarti', 'penting'], ['stagnan', 'mandek'], ['substansi', 'inti', 'penting'], ['absolut', 'mutlak'],
  ['akselerasi', 'percepatan'], ['epilog', 'bagian penutup', 'akhir'], ['nisbi', 'relatif'], ['adaptasi', 'penyesuaian'], ['kompatibel', 'cocok'],
  ['kredibel', 'dapat dipercaya'], ['naif', 'lugu'], ['defisit', 'kekurangan', 'uang'], ['vakum', 'kosong'], ['spekulasi', 'untung-untungan', 'duga'],
  ['transparan', 'terbuka'], ['yuridis', 'menurut hukum', 'hukum'], ['zenit', 'titik puncak'], ['ambigu', 'bermakna ganda'], ['kontemporer', 'masa kini'],
  ['insolven', 'tidak mampu membayar utang', 'uang'], ['likuid', 'mudah dicairkan', 'uang'], ['nominal', 'nilai yang tertera', 'uang'],
  ['abolisi', 'penghapusan'], ['absurd', 'tidak masuk akal', 'aneh'], ['afirmasi', 'penegasan', 'nyata'], ['agitasi', 'hasutan', 'konflik'],
  ['alibi', 'dalih'], ['amandemen', 'perubahan', 'ubah'], ['anarki', 'kekacauan'], ['apatis', 'acuh tak acuh'], ['arbitrase', 'perwasitan'],
  ['artifisial', 'buatan', 'palsu'], ['asumsi', 'anggapan', 'duga'], ['atensi', 'perhatian'], ['autentik', 'asli', 'nyata'], ['bahari', 'kelautan'],
  ['bias', 'berat sebelah', 'cenderung'], ['debut', 'penampilan pertama'], ['deklarasi', 'pernyataan', 'nyata'], ['dekade', 'sepuluh tahun'],
  ['delegasi', 'perwakilan'], ['destruktif', 'merusak'], ['determinasi', 'ketetapan hati'], ['diskrepansi', 'kesenjangan'], ['domestik', 'dalam negeri'],
  ['dikotomi', 'pembagian dua'], ['eksodus', 'perpindahan besar-besaran', 'pindah'], ['ekspansi', 'perluasan'], ['eksplisit', 'tersurat'], ['implisit', 'tersirat'],
  ['embargo', 'larangan dagang'], ['emisi', 'pancaran'], ['ekuivalen', 'setara'], ['evaluasi', 'penilaian'], ['fakta', 'kenyataan', 'nyata'],
  ['fatamorgana', 'khayalan', 'palsu'], ['fluktuasi', 'naik turun'], ['gradual', 'bertahap'], ['habitat', 'tempat hidup'], ['harmonis', 'selaras'],
  ['heterogen', 'beragam', 'ragam'], ['homogen', 'seragam', 'ragam'], ['imigran', 'pendatang', 'pindah'], ['indikasi', 'petunjuk'], ['inovasi', 'pembaruan', 'ubah'],
  ['insinuasi', 'sindiran'], ['integrasi', 'penyatuan', 'ikat'], ['interaksi', 'hubungan timbal balik', 'ikat'], ['intervensi', 'campur tangan'],
  ['intuisi', 'bisikan hati'], ['irigasi', 'pengairan'], ['kapabel', 'mampu', 'cakap'], ['kolaborasi', 'kerja sama', 'ikat'], ['kompeten', 'cakap', 'cakap'],
  ['konklusi', 'kesimpulan', 'akhir'], ['kontradiksi', 'pertentangan', 'konflik'], ['kronologis', 'berurutan waktu'], ['kualifikasi', 'syarat keahlian', 'cakap'],
  ['legal', 'sah', 'hukum'], ['legislasi', 'pembuatan undang-undang', 'hukum'], ['marginal', 'pinggiran'], ['mediasi', 'perantaraan', 'ikat'],
  ['memorandum', 'nota', 'nyata'], ['metamorfosis', 'perubahan bentuk', 'ubah'], ['moneter', 'keuangan', 'uang'], ['nomaden', 'berpindah-pindah', 'pindah'],
  ['notulen', 'catatan rapat', 'nyata'], ['parsial', 'sebagian'], ['partisipasi', 'keikutsertaan'], ['polemik', 'perdebatan', 'konflik'], ['populer', 'terkenal'],
  ['pragmatis', 'praktis'], ['prediksi', 'ramalan', 'duga'], ['prestise', 'wibawa'], ['prioritas', 'yang didahulukan', 'penting'], ['produktif', 'banyak menghasilkan'],
  ['progresif', 'maju'], ['rekonsiliasi', 'pemulihan hubungan', 'ikat'], ['reputasi', 'nama baik'], ['resesi', 'kemunduran ekonomi', 'uang'], ['retorika', 'seni berpidato'],
  ['skeptis', 'ragu-ragu'], ['solidaritas', 'kesetiakawanan', 'ikat'], ['stabil', 'mantap'], ['strategi', 'siasat'], ['subsidi', 'bantuan dana', 'uang'],
  ['supremasi', 'kekuasaan tertinggi'], ['tendensi', 'kecenderungan', 'cenderung'], ['toleransi', 'tenggang rasa'], ['tradisional', 'turun-temurun'],
  ['verifikasi', 'pemeriksaan kebenaran'], ['vital', 'sangat penting', 'penting'], ['wahana', 'sarana'], ['yudikatif', 'kehakiman', 'hukum'],
]
const ANTONIM: [string, string, string?][] = [
  ['defisit', 'surplus'], ['statis', 'dinamis'], ['optimis', 'pesimis'], ['abstrak', 'konkret', 'nyata'], ['eksplisit', 'implisit'], ['sporadis', 'sering'],
  ['fiktif', 'nyata', 'nyata'], ['inflasi', 'deflasi'], ['ekspor', 'impor'], ['vertikal', 'horizontal'], ['mayoritas', 'minoritas'], ['makro', 'mikro'],
  ['heterogen', 'homogen'], ['kontraksi', 'ekspansi'], ['apresiasi', 'depresiasi'], ['eksklusif', 'inklusif'], ['amatir', 'profesional'],
  ['maksimum', 'minimum'], ['absolut', 'relatif'], ['objektif', 'subjektif'], ['prolog', 'epilog'], ['deduktif', 'induktif'], ['permanen', 'sementara'],
  ['sentralisasi', 'desentralisasi'], ['ekstrovert', 'introvert'], ['akut', 'kronis'], ['hemat', 'boros'], ['lazim', 'ganjil'],
  ['primer', 'sekunder'], ['konvergen', 'divergen'], ['konservatif', 'progresif', 'tradisi'], ['ofensif', 'defensif', 'serang'], ['surut', 'pasang'], ['rigid', 'luwes'],
  ['akrab', 'renggang'], ['aktif', 'pasif', 'serang'], ['analog', 'digital'], ['antagonis', 'protagonis'], ['apatis', 'peduli'], ['autokrasi', 'demokrasi', 'kuasa'],
  ['empiris', 'teoretis'], ['emigrasi', 'imigrasi'], ['fleksibel', 'kaku'], ['formal', 'informal'], ['fiksi', 'nonfiksi', 'nyata'], ['gamblang', 'samar'],
  ['global', 'lokal'], ['ilegal', 'legal'], ['individual', 'kolektif'], ['kontra', 'pro'], ['kreditur', 'debitur'], ['laten', 'manifes'],
  ['makmur', 'miskin'], ['manual', 'otomatis'], ['mandiri', 'bergantung'], ['moderat', 'ekstrem'], ['modern', 'kuno', 'tradisi'], ['netral', 'memihak'],
  ['nisbi', 'mutlak'], ['otoriter', 'demokratis', 'kuasa'], ['positif', 'negatif'], ['privat', 'publik'], ['proaktif', 'reaktif'], ['prosa', 'puisi'],
  ['rasional', 'irasional'], ['rugi', 'laba'], ['senior', 'junior'], ['simpel', 'rumit'], ['stabil', 'labil'], ['sukarela', 'terpaksa'],
  ['tesis', 'antitesis'], ['transparan', 'tertutup'], ['urban', 'rural'], ['zalim', 'adil'], ['ekstensif', 'intensif'], ['eksternal', 'internal'],
  ['ekstrinsik', 'intrinsik'], ['kualitatif', 'kuantitatif'], ['konkaf', 'konveks'], ['inferior', 'superior'], ['rentan', 'tangguh'],
  ['hulu', 'hilir'], ['produsen', 'konsumen'], ['penawaran', 'permintaan'], ['investasi', 'divestasi'], ['kredit', 'debit'], ['aset', 'liabilitas'],
]
const ANALOGI: [string, string, string, string][] = [
  ['dokter', 'rumah sakit', 'guru', 'sekolah'], ['pena', 'menulis', 'gunting', 'memotong'], ['air', 'haus', 'makanan', 'lapar'],
  ['bank', 'uang', 'perpustakaan', 'buku'], ['termometer', 'suhu', 'barometer', 'tekanan udara'], ['petani', 'sawah', 'nelayan', 'laut'],
  ['kaki', 'sepatu', 'tangan', 'sarung tangan'], ['inflasi', 'harga naik', 'deflasi', 'harga turun'], ['api', 'panas', 'es', 'dingin'],
  ['benih', 'pohon', 'telur', 'ayam'], ['hakim', 'vonis', 'dokter', 'diagnosis'], ['lebah', 'madu', 'sapi', 'susu'], ['jam', 'waktu', 'penggaris', 'panjang'],
  ['seismograf', 'gempa', 'anemometer', 'angin'], ['matahari', 'siang', 'bulan', 'malam'], ['pilot', 'pesawat', 'nakhoda', 'kapal'],
  ['penulis', 'novel', 'komposer', 'lagu'], ['payung', 'hujan', 'tabir surya', 'terik matahari'], ['ikan', 'insang', 'manusia', 'paru-paru'], ['kunci', 'gembok', 'sandi', 'akun'],
  ['pelukis', 'kuas', 'penjahit', 'jarum'], ['dokter', 'stetoskop', 'tukang kayu', 'gergaji'], ['mobil', 'bensin', 'manusia', 'makanan'], ['kertas', 'pohon', 'kaca', 'pasir'],
  ['roti', 'gandum', 'keju', 'susu sapi'], ['kilogram', 'massa', 'liter', 'volume'], ['meter', 'panjang', 'detik', 'durasi'], ['sutradara', 'film', 'arsitek', 'gedung'],
  ['guru', 'murid', 'dokter', 'pasien'], ['singa', 'karnivora', 'kambing', 'herbivora'], ['merpati', 'burung', 'paus', 'mamalia'], ['gelap', 'lampu', 'dahaga', 'minum'],
  ['rupiah', 'Indonesia', 'ringgit', 'Malaysia'], ['yen', 'Jepang', 'won', 'Korea Selatan'], ['BI', 'bank sentral', 'OJK', 'pengawas jasa keuangan'],
  ['saham', 'dividen', 'deposito', 'bunga'], ['ekspor', 'devisa masuk', 'impor', 'devisa keluar'], ['debitur', 'meminjam', 'kreditur', 'meminjamkan'],
  ['akar', 'tanaman', 'fondasi', 'bangunan'], ['kata', 'kalimat', 'kalimat', 'paragraf'], ['bab', 'buku', 'episode', 'serial'], ['kompas', 'arah', 'speedometer', 'kecepatan'],
  ['hujan', 'banjir', 'kemarau', 'kekeringan'], ['virus', 'penyakit', 'korsleting', 'kebakaran'], ['petani', 'cangkul', 'nelayan', 'jala'], ['tinta', 'pena', 'cat', 'kuas'],
  ['air', 'pipa', 'listrik', 'kabel'], ['mata', 'melihat', 'telinga', 'mendengar'], ['koki', 'dapur', 'montir', 'bengkel'], ['wartawan', 'berita', 'fotografer', 'foto'],
  ['sepeda', 'pedal', 'perahu', 'dayung'], ['lilin', 'cahaya', 'kompor', 'nyala api'], ['karyawan', 'gaji', 'pemegang saham', 'dividen'], ['server', 'data', 'gudang', 'barang'],
  ['bandara', 'pesawat', 'stasiun', 'kereta'], ['pupuk', 'tanaman', 'vitamin', 'tubuh'], ['semen', 'bangunan', 'benang', 'kain'], ['hakim', 'pengadilan', 'pendeta', 'gereja'],
]
function lexical(seed: number, list: [string, string, string?][], prefix: string, topic: string, ask: (w: string) => string, why: (w: string, a: string) => string): Question[] {
  const r = seeded(seed)
  return list.map(([w, a, g], i) => {
    const pool = shuffled(r, list.filter(([x, , g2]) => x !== w && (!g || g2 !== g)).map(([, b]) => b).filter((b) => b !== a))
    return make(`${prefix}-${pad(i)}`, topic, i % 3 === 2 ? 'medium' : 'easy', ask(w), opts(r, a, pool), why(w, a))
  })
}
export function verbal(): Question[] {
  const r = seeded(606)
  const ana = ANALOGI.map(([a, b, c, d], i) => make(`gen-analogi-${pad(i)}`, 'Verbal: analogi', i % 2 ? 'medium' : 'easy', `${a.toUpperCase()} : ${b.toUpperCase()} = ${c.toUpperCase()} : …`,
    opts(r, d, shuffled(r, ANALOGI.filter(([x, y]) => !(x === a && y === b)).map((t) => t[3]).filter((x) => x !== d))), `Hubungan ${a} dengan ${b} sama dengan hubungan ${c} dengan ${d}.`))
  return [
    ...lexical(616, SINONIM, 'gen-sinonim', 'Verbal: sinonim', (w) => `Sinonim kata "${w}" adalah…`, (w, a) => `"${cap(w)}" bermakna ${a}.`),
    ...lexical(626, ANTONIM, 'gen-antonim', 'Verbal: antonim', (w) => `Lawan kata (antonim) "${w}" adalah…`, (w, a) => `Lawan dari "${w}" adalah "${a}".`),
    ...ana,
  ]
}

export const GEN_TPD: Question[] = [...deret(), ...aritmetika(), ...cerita(), ...perbandingan(), ...tabel(), ...silogisme(), ...implikasi(), ...analitis(), ...verbal()]
