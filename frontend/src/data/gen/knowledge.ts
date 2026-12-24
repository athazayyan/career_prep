import type { Difficulty, Question } from '../types'
import { int, n, near, opts, pad, pick, rp, seeded, shuffled } from './core'

/* Pengetahuan for BI, OJK, LPS and BUMN/Telkom: term tables (two directions each), fact tables,
   and calculation generators. Only stable, well-established facts are used; numbers that change
   over time (policy rate levels, inflation targets of a given year) are never asked. */

const q = (id: string, bank: string, topic: string, difficulty: Difficulty, prompt: string, o: { options: string[]; answer: number }, explanation: string, extra: Partial<Question> = {}): Question =>
  ({ id, bank, topic, difficulty, prompt, options: o.options, answer: o.answer, explanation, ...extra })

/** Term ↔ meaning table → two questions per row, distractors drawn from the same table. */
function terms(seed: number, prefix: string, bank: string, topic: string, rows: [string, string][]): Question[] {
  const r = seeded(seed)
  const out: Question[] = []
  rows.forEach(([t, m], i) => {
    out.push(q(`${prefix}-a${pad(i)}`, bank, topic, 'easy', `Apa yang dimaksud dengan "${t}"?`, opts(r, m, shuffled(r, rows.filter(([x]) => x !== t).map(([, y]) => y))), `${t}: ${m}.`))
    out.push(q(`${prefix}-b${pad(i)}`, bank, topic, 'medium', `Istilah untuk "${m}" adalah…`, opts(r, t, shuffled(r, rows.filter(([x]) => x !== t).map(([x]) => x))), `${m} disebut ${t}.`))
  })
  return out
}

/* ------------------------------------------------------------------ */
/* Kebanksentralan                                                      */
/* ------------------------------------------------------------------ */
const BI_TERMS: [string, string][] = [
  ['BI-Rate', 'suku bunga kebijakan Bank Indonesia'], ['RDG', 'Rapat Dewan Gubernur'], ['GWM', 'Giro Wajib Minimum'],
  ['PLM', 'Penyangga Likuiditas Makroprudensial'], ['RIM', 'Rasio Intermediasi Makroprudensial'], ['LTV', 'rasio nilai kredit terhadap nilai agunan (Loan to Value)'],
  ['CCyB', 'penyangga modal kontrasiklikal (Countercyclical Capital Buffer)'], ['QRIS', 'standar nasional kode QR untuk pembayaran'], ['SNAP', 'Standar Nasional Open API Pembayaran'],
  ['BI-FAST', 'infrastruktur transfer ritel real-time 24/7 milik BI'], ['BI-RTGS', 'sistem penyelesaian transaksi bernilai besar secara real-time'], ['SKNBI', 'Sistem Kliring Nasional Bank Indonesia'],
  ['SRBI', 'Sekuritas Rupiah Bank Indonesia'], ['SUVBI', 'Sekuritas Valas Bank Indonesia'], ['DNDF', 'transaksi forward valas domestik tanpa penyerahan pokok (Domestic Non-Deliverable Forward)'],
  ['PUAB', 'Pasar Uang Antarbank'], ['IndONIA', 'rata-rata suku bunga transaksi pasar uang rupiah overnight'], ['JISDOR', 'kurs referensi rupiah terhadap dolar AS di pasar antarbank (Jakarta Interbank Spot Dollar Rate)'],
  ['NPI', 'Neraca Pembayaran Indonesia'], ['IHK', 'Indeks Harga Konsumen'], ['PDB', 'Produk Domestik Bruto'], ['TPIP', 'Tim Pengendalian Inflasi Pusat'],
  ['KSSK', 'Komite Stabilitas Sistem Keuangan'], ['PLJP', 'Pinjaman Likuiditas Jangka Pendek'], ['ITF', 'kerangka kebijakan moneter dengan sasaran inflasi (Inflation Targeting Framework)'],
  ['LCS', 'penyelesaian transaksi bilateral memakai mata uang lokal (Local Currency Settlement)'], ['SSK', 'Stabilitas Sistem Keuangan'], ['PBI', 'Peraturan Bank Indonesia'],
  ['Proyek Garuda', 'inisiatif BI untuk Rupiah Digital (mata uang digital bank sentral)'], ['DPK', 'Dana Pihak Ketiga'], ['Cadangan devisa', 'aset valuta asing yang dikuasai otoritas moneter'],
  ['Operasi moneter', 'pengelolaan likuiditas pasar uang agar suku bunga pasar sejalan dengan suku bunga kebijakan'], ['Inflasi inti', 'inflasi yang dipengaruhi faktor fundamental seperti permintaan dan ekspektasi'],
  ['Volatile food', 'kelompok harga pangan yang bergejolak'], ['Administered prices', 'harga yang diatur pemerintah, misalnya BBM dan tarif listrik'],
]
const INSTITUTIONS = ['Bank Indonesia', 'OJK', 'LPS', 'Kementerian Keuangan', 'BPS', 'Perum Peruri', 'KSSK']
const ROLES: [string, string][] = [
  ['menetapkan suku bunga kebijakan', 'Bank Indonesia'], ['mengatur dan menjaga kelancaran sistem pembayaran', 'Bank Indonesia'], ['mengelola cadangan devisa', 'Bank Indonesia'],
  ['menetapkan kebijakan makroprudensial', 'Bank Indonesia'], ['mengeluarkan dan mengedarkan uang rupiah', 'Bank Indonesia'], ['memberikan pinjaman likuiditas jangka pendek kepada bank', 'Bank Indonesia'],
  ['mengawasi bank secara mikroprudensial', 'OJK'], ['memberikan dan mencabut izin usaha bank', 'OJK'], ['mengawasi pasar modal', 'OJK'], ['mengawasi perusahaan asuransi dan dana pensiun', 'OJK'],
  ['menangani pengaduan konsumen jasa keuangan', 'OJK'], ['mengawasi perdagangan aset kripto (sejak UU P2SK)', 'OJK'], ['mengelola SLIK (riwayat kredit debitur)', 'OJK'],
  ['menjamin simpanan nasabah bank', 'LPS'], ['membayar klaim penjaminan simpanan', 'LPS'], ['melakukan resolusi bank yang dinyatakan gagal', 'LPS'], ['menjalankan program penjaminan polis asuransi', 'LPS'],
  ['menerbitkan Surat Utang Negara', 'Kementerian Keuangan'], ['menyusun RAPBN untuk dibahas bersama DPR', 'Kementerian Keuangan'], ['mengoordinasikan pencegahan dan penanganan krisis sistem keuangan', 'KSSK'],
  ['menghitung dan merilis inflasi IHK', 'BPS'], ['merilis angka pertumbuhan ekonomi (PDB)', 'BPS'], ['mencetak uang rupiah', 'Perum Peruri'],
]
function roles(): Question[] {
  const r = seeded(1101)
  return ROLES.map(([what, who], i) => q(`gen-arsitektur-${pad(i)}`, 'bi', 'Kebanksentralan: arsitektur sektor keuangan', i % 3 ? 'easy' : 'medium',
    `Lembaga yang berwenang ${what} adalah…`, opts(r, who, shuffled(r, INSTITUTIONS)), `Tugas ini dijalankan oleh ${who}.`))
}
function moneter(): Question[] {
  const r = seeded(1102)
  const T = 'Kebanksentralan: hitungan moneter & makro'
  return Array.from({ length: 90 }, (_, i) => {
    const id = `gen-moneter-${pad(i)}`
    const kind = i % 6
    if (kind === 0) {
      const nom = pick(r, [4.5, 5, 5.5, 6, 6.25, 6.5, 7]), inf = pick(r, [1.5, 2, 2.5, 3, 3.5, 4]), real = Math.round((nom - inf) * 100) / 100
      return q(id, 'bi', T, 'easy', `Suku bunga deposito ${n(nom)}% per tahun, sedangkan inflasi ${n(inf)}%. Berapa perkiraan suku bunga riilnya?`, opts(r, `${n(real)}%`, [`${n(nom + inf)}%`, `${n(real + 1)}%`, `${n(Math.abs(real - 1) || 0.5)}%`, `${n(nom)}%`]), `Suku bunga riil ≈ nominal − inflasi = ${n(nom)}% − ${n(inf)}% = ${n(real)}%.`)
    }
    if (kind === 1) {
      const base = int(r, 100, 130) + pick(r, [0, 0.5]), inf = pick(r, [2, 2.5, 3, 4, 5]), now = Math.round(base * (1 + inf / 100) * 100) / 100, pct = Math.round(((now - base) / base) * 10000) / 100
      return q(id, 'bi', T, 'medium', `IHK Desember tahun lalu ${n(base)} dan IHK Desember tahun ini ${n(now)}. Berapa inflasi tahunannya (dua desimal)?`, opts(r, `${n(pct)}%`, [`${n(Math.round((now - base) * 100) / 100)}%`, `${n(pct + 1)}%`, `${n(Math.round(((now - base) / now) * 10000) / 100)}%`, `${n(pct * 2)}%`]), `Inflasi = (${n(now)} − ${n(base)}) ÷ ${n(base)} × 100% = ${n(pct)}%.`)
    }
    if (kind === 2) {
      const a = int(r, 150, 165) * 100, dep = pick(r, [2, 4, 5, 8, 10]), b = Math.round(a * (1 + dep / 100))
      return q(id, 'bi', T, 'medium', `Kurs rupiah bergerak dari Rp${n(a)} menjadi Rp${n(b)} per dolar AS. Pernyataan yang tepat adalah…`,
        opts(r, `Rupiah melemah (terdepresiasi) sekitar ${dep}% terhadap dolar AS.`, [`Rupiah menguat (terapresiasi) sekitar ${dep}% terhadap dolar AS.`, 'Kurs tidak berubah secara riil.', `Rupiah melemah sekitar ${dep * 2}% terhadap dolar AS.`, 'Dolar AS melemah terhadap rupiah.']),
        `Butuh lebih banyak rupiah untuk 1 dolar, jadi rupiah melemah. Perubahan = (${n(b)} − ${n(a)}) ÷ ${n(a)} ≈ ${dep}%.`)
    }
    if (kind === 3) {
      const rr = pick(r, [5, 8, 10, 20, 25]), dep = int(r, 1, 9) * 100
      const max = dep / (rr / 100)
      return q(id, 'bi', T, 'hard', `Dalam model penciptaan uang sederhana, rasio cadangan wajib ${rr}% dan semua sisa dana dipinjamkan kembali. Simpanan awal Rp${n(dep)} juta dapat menghasilkan total simpanan maksimum…`,
        opts(r, `Rp${n(max)} juta`, [`Rp${n(dep * (1 + rr / 100))} juta`, `Rp${n(dep * rr)} juta`, `Rp${n(max / 2)} juta`, `Rp${n(dep)} juta`]), `Pengganda uang sederhana = 1 ÷ ${rr}% = ${n(100 / rr)}. Total simpanan = ${n(dep)} × ${n(100 / rr)} = Rp${n(max)} juta.`)
    }
    if (kind === 4) {
      const a = int(r, 10, 14) * 1000, g = pick(r, [4, 4.5, 5, 5.2, 6]), b = Math.round(a * (1 + g / 100))
      const pct = Math.round(((b - a) / a) * 1000) / 10
      return q(id, 'bi', T, 'easy', `PDB riil suatu negara Rp${n(a)} triliun pada tahun lalu dan Rp${n(b)} triliun tahun ini. Berapa pertumbuhan ekonominya (satu desimal)?`,
        opts(r, `${n(pct)}%`, [`${n(pct + 1)}%`, `${n(Math.round(((b - a) / b) * 1000) / 10)}%`, `${n(b - a)}%`, `${n(Math.max(0.5, pct - 1.5))}%`]), `(${n(b)} − ${n(a)}) ÷ ${n(a)} × 100% ≈ ${n(pct)}%.`)
    }
    const ex = int(r, 20, 26), im = int(r, 18, 25), svc = -int(r, 1, 3), inc = -int(r, 2, 5), tr = int(r, 1, 2)
    const ca = ex - im + svc + inc + tr
    return q(id, 'bi', T, 'hard', `Dalam satu triwulan (miliar dolar AS): ekspor barang ${ex}, impor barang ${im}, neraca jasa ${svc}, neraca pendapatan primer ${inc}, pendapatan sekunder ${tr}. Neraca transaksi berjalan…`,
      opts(r, `${ca >= 0 ? 'surplus' : 'defisit'} ${Math.abs(ca)} miliar dolar AS`, [`${ca >= 0 ? 'defisit' : 'surplus'} ${Math.abs(ca)} miliar dolar AS`, `surplus ${ex - im} miliar dolar AS`, `${ca >= 0 ? 'surplus' : 'defisit'} ${Math.abs(ca) + 2} miliar dolar AS`, 'seimbang (nol)']),
      `Transaksi berjalan = neraca barang (${ex} − ${im}) + jasa (${svc}) + pendapatan primer (${inc}) + pendapatan sekunder (${tr}) = ${ca}.`)
  })
}

/* ------------------------------------------------------------------ */
/* Sektor jasa keuangan (OJK)                                            */
/* ------------------------------------------------------------------ */
const OJK_TERMS: [string, string][] = [
  ['ATMR', 'Aset Tertimbang Menurut Risiko'], ['CAR', 'rasio kecukupan modal terhadap ATMR'], ['NPL', 'rasio kredit bermasalah terhadap total kredit'],
  ['LDR', 'rasio kredit terhadap dana pihak ketiga'], ['BOPO', 'rasio biaya operasional terhadap pendapatan operasional'], ['ROA', 'rasio laba terhadap total aset'],
  ['NIM', 'rasio pendapatan bunga bersih terhadap aset produktif'], ['LCR', 'rasio aset likuid berkualitas tinggi terhadap arus kas keluar bersih 30 hari'],
  ['NSFR', 'rasio pendanaan stabil yang tersedia terhadap yang dibutuhkan'], ['IPO', 'penawaran umum perdana saham'], ['KSEI', 'Kustodian Sentral Efek Indonesia'],
  ['KPEI', 'lembaga kliring dan penjaminan transaksi bursa'], ['BEI', 'penyelenggara bursa efek di Indonesia'], ['NAB', 'Nilai Aktiva Bersih reksa dana'],
  ['Reksa dana', 'wadah dana investor yang dikelola manajer investasi'], ['Obligasi', 'surat utang yang membayar kupon dan pokok'], ['Sukuk', 'surat berharga syariah berbasis aset'],
  ['IKNB', 'Industri Keuangan Non-Bank'], ['POJK', 'Peraturan Otoritas Jasa Keuangan'], ['SLIK', 'Sistem Layanan Informasi Keuangan (riwayat kredit)'],
  ['Satgas PASTI', 'satuan tugas pemberantasan aktivitas keuangan ilegal'], ['Polis', 'perjanjian asuransi antara penanggung dan tertanggung'], ['Premi', 'pembayaran tertanggung kepada perusahaan asuransi'],
  ['Anuitas', 'rangkaian pembayaran tetap dalam jangka waktu tertentu'], ['Bank kustodian', 'bank yang menyimpan dan mengadministrasikan aset reksa dana'],
  ['Manajer investasi', 'pihak yang mengelola portofolio efek untuk nasabah'], ['Dividen', 'bagian laba yang dibagikan kepada pemegang saham'], ['Right issue', 'penawaran saham baru kepada pemegang saham lama'],
  ['Pinjaman daring (pindar)', 'layanan pendanaan bersama berbasis teknologi informasi'], ['Literasi keuangan', 'pengetahuan dan keterampilan memakai produk keuangan dengan tepat'],
]
function rasio(): Question[] {
  const r = seeded(1201)
  const T = 'Sektor jasa keuangan: rasio bank'
  return Array.from({ length: 100 }, (_, i) => {
    const id = `gen-rasio-${pad(i)}`
    const kind = i % 6
    if (kind === 0) {
      const atmr = int(r, 40, 120) * 10, car = pick(r, [8, 10, 12, 14, 15, 16, 20, 22, 25]), modal = (atmr * car) / 100
      return q(id, 'ojk', T, 'easy', `Modal bank Rp${n(modal)} miliar dan ATMR Rp${n(atmr)} miliar. Berapa CAR-nya?`, opts(r, `${car}%`, [`${n(Math.round((atmr / modal) * 10) / 10)}%`, `${car + 2}%`, `${Math.max(1, car - 3)}%`, `${car * 2}%`]), `CAR = modal ÷ ATMR = ${n(modal)} ÷ ${n(atmr)} = ${car}%.`)
    }
    if (kind === 1) {
      const kredit = int(r, 20, 90) * 20, npl = pick(r, [1, 1.5, 2, 2.5, 3, 4, 5, 6]), bad = (kredit * npl) / 100
      return q(id, 'ojk', T, 'easy', `Total kredit Rp${n(kredit)} miliar, kredit bermasalah Rp${n(bad)} miliar. NPL gross-nya…`, opts(r, `${n(npl)}%`, [`${n(npl + 1)}%`, `${n(npl * 10)}%`, `${n(Math.max(0.5, npl - 0.5))}%`, `${n(npl + 2.5)}%`]), `NPL = ${n(bad)} ÷ ${n(kredit)} = ${n(npl)}%.`)
    }
    if (kind === 2) {
      const dpk = int(r, 50, 150) * 10, ldr = pick(r, [72, 78, 80, 85, 88, 92, 95, 105]), kredit = (dpk * ldr) / 100
      return q(id, 'ojk', T, 'easy', `Bank menyalurkan kredit Rp${n(kredit)} miliar dengan DPK Rp${n(dpk)} miliar. LDR-nya…`, opts(r, `${ldr}%`, [`${n(Math.round((dpk / kredit) * 1000) / 10)}%`, `${ldr - 5}%`, `${ldr + 7}%`, `${100 - ldr}%`]), `LDR = kredit ÷ DPK = ${n(kredit)} ÷ ${n(dpk)} = ${ldr}%.`)
    }
    if (kind === 3) {
      const po = int(r, 20, 80) * 10, bopo = pick(r, [70, 75, 80, 85, 90, 95]), bo = (po * bopo) / 100
      return q(id, 'ojk', T, 'medium', `Biaya operasional Rp${n(bo)} miliar dan pendapatan operasional Rp${n(po)} miliar. BOPO dan maknanya…`,
        opts(r, `${bopo}%; semakin tinggi semakin tidak efisien`, [`${bopo}%; semakin tinggi semakin efisien`, `${n(Math.round((po / bo) * 1000) / 10)}%; semakin tinggi semakin tidak efisien`, `${100 - bopo}%; semakin rendah semakin tidak efisien`, `${bopo + 10}%; tidak berkaitan dengan efisiensi`]),
        `BOPO = ${n(bo)} ÷ ${n(po)} = ${bopo}%. Rasio yang tinggi berarti biaya besar dibanding pendapatan, jadi kurang efisien.`)
    }
    if (kind === 4) {
      const aset = int(r, 10, 60) * 100, roa = pick(r, [0.5, 1, 1.5, 2, 2.5, 3]), laba = (aset * roa) / 100
      return q(id, 'ojk', T, 'medium', `Laba sebelum pajak bank Rp${n(laba)} miliar dengan rata-rata total aset Rp${n(aset)} miliar. ROA-nya…`, opts(r, `${n(roa)}%`, [`${n(roa * 10)}%`, `${n(roa + 1)}%`, `${n(Math.max(0.25, roa - 0.5))}%`, `${n(roa + 2.5)}%`]), `ROA = ${n(laba)} ÷ ${n(aset)} = ${n(roa)}%.`)
    }
    const hqla = int(r, 20, 60) * 10, out = int(r, 15, 50) * 10, lcr = Math.round((hqla / out) * 1000) / 10
    return q(id, 'ojk', T, 'hard', `HQLA bank Rp${n(hqla)} miliar, arus kas keluar bersih 30 hari dalam skenario stres Rp${n(out)} miliar. LCR dan kepatuhannya terhadap batas minimum 100%…`,
      opts(r, `${n(lcr)}%; ${lcr >= 100 ? 'memenuhi' : 'tidak memenuhi'} batas minimum`, [`${n(lcr)}%; ${lcr >= 100 ? 'tidak memenuhi' : 'memenuhi'} batas minimum`, `${n(Math.round((out / hqla) * 1000) / 10)}%; ${lcr >= 100 ? 'tidak memenuhi' : 'memenuhi'} batas minimum`, `${n(Math.abs(hqla - out))}%; memenuhi batas minimum`, `${n(lcr + 20)}%; memenuhi batas minimum`]),
      `LCR = ${n(hqla)} ÷ ${n(out)} = ${n(lcr)}%. Batas minimum 100%, jadi ${lcr >= 100 ? 'memenuhi' : 'belum memenuhi'}.`)
  })
}
function pasarModal(): Question[] {
  const r = seeded(1202)
  const T = 'Sektor jasa keuangan: hitungan pasar modal'
  return Array.from({ length: 80 }, (_, i) => {
    const id = `gen-pasarmodal-${pad(i)}`
    const kind = i % 5
    if (kind === 0) {
      const buy = int(r, 10, 60) * 100, gain = pick(r, [5, 10, 15, 20, 25, -10, -5]), sell = buy * (1 + gain / 100), div = pick(r, [0, 50, 100])
      const ret = Math.round(((sell - buy + div) / buy) * 1000) / 10
      return q(id, 'ojk', T, 'medium', `Saham dibeli Rp${n(buy)} per lembar, menerima dividen Rp${div} per lembar, lalu dijual Rp${n(sell)}. Berapa total return per lembar (persen)?`,
        opts(r, `${n(ret)}%`, [`${n(gain)}%`, `${n(ret + 5)}%`, `${n(Math.round(((sell - buy) / sell) * 1000) / 10)}%`, `${n(ret - 3)}%`, `${n(ret + 10)}%`]),
        `Return = (harga jual − harga beli + dividen) ÷ harga beli = (${n(sell)} − ${n(buy)} + ${div}) ÷ ${n(buy)} = ${n(ret)}%.`)
    }
    if (kind === 1) {
      const price = int(r, 10, 80) * 100, y = pick(r, [2, 2.5, 3, 4, 5, 6]), div = (price * y) / 100
      return q(id, 'ojk', T, 'easy', `Harga saham Rp${n(price)} dan dividen tahunan Rp${n(div)} per lembar. Dividend yield-nya…`, opts(r, `${n(y)}%`, [`${n(y * 2)}%`, `${n(y + 1)}%`, `${n(Math.round((price / div) * 10) / 10)}%`, `${n(Math.max(0.5, y - 1))}%`]), `Dividend yield = ${n(div)} ÷ ${n(price)} = ${n(y)}%.`)
    }
    if (kind === 2) {
      const eps = int(r, 50, 400), per = pick(r, [8, 10, 12, 15, 18, 20]), price = eps * per
      return q(id, 'ojk', T, 'easy', `Harga saham Rp${n(price)} dan laba per saham (EPS) Rp${n(eps)}. PER saham tersebut…`, opts(r, `${per} kali`, [`${per + 2} kali`, `${Math.max(2, per - 3)} kali`, `${n(Math.round((eps / price) * 1000) / 10)} kali`, `${per * 2} kali`]), `PER = harga ÷ EPS = ${n(price)} ÷ ${n(eps)} = ${per} kali.`)
    }
    if (kind === 3) {
      const units = int(r, 2, 20) * 1_000_000, nav = int(r, 1000, 2500), assets = units * nav + int(r, 1, 5) * 1_000_000, liab = assets - units * nav
      return q(id, 'ojk', T, 'medium', `Reksa dana memiliki total aset Rp${n(assets)}, kewajiban Rp${n(liab)}, dan ${n(units)} unit penyertaan beredar. NAB per unitnya…`,
        opts(r, rp(nav), [rp(Math.round(assets / units)), rp(nav + 100), rp(Math.max(100, nav - 150)), rp(nav * 2)]), `NAB/unit = (aset − kewajiban) ÷ unit = (${n(assets)} − ${n(liab)}) ÷ ${n(units)} = ${rp(nav)}.`)
    }
    const face = 1_000_000, coupon = pick(r, [5, 6, 6.5, 7, 7.5, 8]), price = pick(r, [95, 98, 100, 102, 105]) / 100 * face, cy = Math.round((coupon / 100 * face / price) * 10000) / 100
    return q(id, 'ojk', T, 'hard', `Obligasi bernilai nominal ${rp(face)} dengan kupon ${n(coupon)}% per tahun dibeli pada harga ${rp(price)}. Current yield-nya (dua desimal)…`,
      opts(r, `${n(cy)}%`, [`${n(coupon)}%`, `${n(cy + 1)}%`, `${n(Math.round((cy - 0.75) * 100) / 100)}%`, `${n(cy + 2)}%`]), `Current yield = kupon tahunan ÷ harga = ${rp(coupon / 100 * face)} ÷ ${rp(price)} = ${n(cy)}%.`)
  })
}

/* ------------------------------------------------------------------ */
/* Penjaminan simpanan (LPS)                                            */
/* ------------------------------------------------------------------ */
const LPS_TERMS: [string, string][] = [
  ['Tingkat bunga penjaminan', 'batas bunga maksimum agar simpanan dapat dijamin LPS'], ['3T', 'syarat simpanan dijamin: tercatat, tingkat bunga wajar, tidak menyebabkan bank gagal'],
  ['Least cost test', 'perbandingan biaya opsi penanganan bank dengan perkiraan biaya likuidasi'], ['Bank perantara', 'bank yang didirikan LPS untuk menampung aset dan kewajiban bank gagal'],
  ['Purchase and assumption', 'pengalihan sebagian atau seluruh aset dan kewajiban bank gagal ke bank lain'], ['Penyertaan modal sementara', 'LPS menyuntik modal ke bank gagal lalu menjualnya kembali'],
  ['Likuidasi', 'pemberesan aset dan kewajiban bank yang dicabut izinnya'], ['Klaim penjaminan', 'hak nasabah atas pembayaran simpanan yang dijamin'], ['Bank peserta penjaminan', 'bank yang wajib ikut program penjaminan LPS'],
  ['Premi penjaminan', 'pembayaran berkala bank kepada LPS'], ['Simpanan layak bayar', 'simpanan yang memenuhi syarat dan dibayar LPS'], ['Rekonsiliasi dan verifikasi', 'pencocokan data simpanan sebelum klaim dibayar'],
  ['Program penjaminan polis', 'penjaminan bagi pemegang polis asuransi, mandat baru dari UU P2SK'], ['Resolusi bank', 'penanganan bank yang dinyatakan gagal oleh LPS'],
]
function penjaminan(): Question[] {
  const r = seeded(1301)
  const T = 'Penjaminan: hitungan klaim'
  const M = 1_000_000_000, LIMIT = 2 * M
  const juta = (v: number) => v >= M ? `Rp${n(v / M)} miliar` : `Rp${n(v / 1_000_000)} juta`
  return Array.from({ length: 100 }, (_, i) => {
    const id = `gen-penjaminan-${pad(i)}`
    const kind = i % 5
    if (kind === 0) {
      const bal = pick(r, [0.5, 1.2, 1.8, 2, 2.4, 3, 3.5, 5]) * M, ans = Math.min(bal, LIMIT)
      return q(id, 'lps', T, 'easy', `Seorang nasabah memiliki tabungan ${juta(bal)} di satu bank peserta. Simpanannya memenuhi syarat 3T. Jika bank gagal, berapa yang dijamin LPS?`,
        opts(r, juta(ans), [juta(bal), juta(LIMIT), juta(LIMIT / 2), juta(Math.max(bal - LIMIT, 0.1 * M)), juta(bal + 0.5 * M), juta(bal + 1.5 * M)]), `Batas penjaminan Rp2 miliar per nasabah per bank. Yang dijamin = min(${juta(bal)}, Rp2 miliar) = ${juta(ans)}.`)
    }
    if (kind === 1) {
      const tab = pick(r, [0.6, 0.8, 1, 1.2]) * M, dep = pick(r, [0.5, 0.9, 1.3, 1.5]) * M, tot = tab + dep, ans = Math.min(tot, LIMIT)
      return q(id, 'lps', T, 'medium', `Di Bank A, nasabah memiliki tabungan ${juta(tab)} dan deposito ${juta(dep)}. Keduanya memenuhi syarat. Jika Bank A gagal, simpanan yang dijamin…`,
        opts(r, juta(ans), [juta(tot), juta(Math.max(tab, dep)), juta(LIMIT / 2), juta(tot - 0.3 * M), juta(tot + 0.5 * M)]),
        `Semua simpanan nasabah di satu bank dijumlahkan dulu (${juta(tot)}), baru dibatasi Rp2 miliar. Hasilnya ${juta(ans)}.`)
    }
    if (kind === 2) {
      const a = pick(r, [1, 1.5, 1.8, 2.5]) * M, b = pick(r, [0.7, 1.2, 1.9, 3]) * M, ans = Math.min(a, LIMIT) + Math.min(b, LIMIT)
      return q(id, 'lps', T, 'medium', `Nasabah menyimpan ${juta(a)} di Bank A dan ${juta(b)} di Bank B. Semua memenuhi syarat. Jika kedua bank gagal, total yang dijamin…`,
        opts(r, juta(ans), [juta(LIMIT), juta(a + b), juta(Math.min(a + b, LIMIT * 1.5)), juta(Math.max(a, b)), juta(ans + 0.5 * M), juta(ans - 0.3 * M)]), `Batas berlaku per bank. Bank A: ${juta(Math.min(a, LIMIT))}, Bank B: ${juta(Math.min(b, LIMIT))}. Total ${juta(ans)}.`)
    }
    if (kind === 3) {
      const tbp = pick(r, [3.5, 4, 4.25, 4.5]), rate = tbp + pick(r, [0.25, 0.5, 1]), bal = pick(r, [0.3, 0.8, 1.5]) * M
      return q(id, 'lps', T, 'medium', `Tingkat bunga penjaminan LPS ${n(tbp)}%. Nasabah menyimpan deposito ${juta(bal)} dengan bunga ${n(rate)}%. Jika bank gagal…`,
        opts(r, 'Simpanan tidak dijamin karena bunganya melebihi tingkat bunga penjaminan.', [`Seluruh ${juta(bal)} dijamin.`, `Dijamin, tetapi bunganya dipotong menjadi ${n(tbp)}%.`, 'Dijamin setengahnya.', 'Dijamin jika nasabah mengajukan banding.']),
        `Syarat 3T: bunga tidak boleh melebihi tingkat bunga penjaminan. ${n(rate)}% > ${n(tbp)}%, jadi simpanan ini tidak dijamin.`)
    }
    const avg = int(r, 2, 40) * 100, rate = 0.1, prem = (avg * rate) / 100
    return q(id, 'lps', T, 'hard', `Misalkan premi penjaminan ${n(rate)}% dari rata-rata saldo bulanan simpanan per periode. Rata-rata saldo simpanan sebuah bank Rp${n(avg)} miliar. Premi untuk satu periode…`,
      opts(r, `Rp${n(prem)} miliar`, [`Rp${n(prem * 10)} miliar`, `Rp${n(prem * 2)} miliar`, `Rp${n(prem / 10)} miliar`, `Rp${n(avg / 10)} miliar`]), `Premi = ${n(rate)}% × Rp${n(avg)} miliar = Rp${n(prem)} miliar. Premi dibayar bank, bukan nasabah.`)
  })
}

/* ------------------------------------------------------------------ */
/* Telkom & TI                                                          */
/* ------------------------------------------------------------------ */
const PORTS: [string, number][] = [['HTTP', 80], ['HTTPS', 443], ['DNS', 53], ['SSH', 22], ['FTP', 21], ['SMTP', 25], ['Telnet', 23], ['RDP', 3389], ['MySQL', 3306], ['PostgreSQL', 5432]]
const LAYERS: [string, string][] = [['HTTP', 'Application'], ['DNS', 'Application'], ['TCP', 'Transport'], ['UDP', 'Transport'], ['IP', 'Network'], ['ICMP', 'Network'], ['Ethernet', 'Data link'], ['router', 'Network'], ['switch (layer 2)', 'Data link'], ['kabel fiber optik', 'Physical']]
function jaringan(): Question[] {
  const r = seeded(1401)
  const T = 'Telkom & TI: jaringan'
  return Array.from({ length: 100 }, (_, i) => {
    const id = `gen-jaringan-${pad(i)}`
    const kind = i % 5
    if (kind === 0) {
      const p = int(r, 22, 30), hosts = 2 ** (32 - p) - 2
      return q(id, 'telkom', T, 'medium', `Berapa jumlah alamat host yang dapat dipakai pada subnet /${p}?`, opts(r, n(hosts), [n(2 ** (32 - p)), n(hosts / 2 || 1), n(hosts * 2 + 2), n(2 ** (32 - p) - 1)]), `Host = 2^(32 − ${p}) − 2 = ${n(2 ** (32 - p))} − 2 = ${n(hosts)} (dikurangi alamat jaringan dan broadcast).`)
    }
    if (kind === 1) {
      const v = int(r, 5, 250), bin = v.toString(2).padStart(8, '0')
      return q(id, 'telkom', T, 'easy', `Bilangan biner ${bin} sama dengan desimal…`, opts(r, String(v), [String(v + 1), String(v + 16), String(v ^ 2), String(v + 8), String(v + 3)]), `${bin}₂ = ${v}₁₀.`)
    }
    if (kind === 2) {
      const [proto, port] = pick(r, PORTS)
      return q(id, 'telkom', T, 'easy', `Port bawaan (default) untuk ${proto} adalah…`, opts(r, String(port), shuffled(r, PORTS.map(([, x]) => String(x)))), `${proto} memakai port ${port}.`)
    }
    if (kind === 3) {
      const [thing, layer] = pick(r, LAYERS)
      return q(id, 'telkom', T, 'medium', `${thing} bekerja pada lapisan OSI…`, opts(r, layer, ['Application', 'Transport', 'Network', 'Data link', 'Physical']), `${thing} berada di lapisan ${layer}.`)
    }
    const mb = pick(r, [50, 100, 200, 250, 500, 1000]), mbps = pick(r, [10, 20, 50, 100, 200]), sec = (mb * 8) / mbps
    return q(id, 'telkom', T, 'medium', `File berukuran ${mb} MB diunduh dengan kecepatan stabil ${mbps} Mbps. Kira-kira berapa detik waktunya?`,
      opts(r, `${n(sec)} detik`, [`${n(mb / mbps)} detik`, `${n(sec * 2)} detik`, `${n(sec / 4)} detik`, `${n(sec + 10)} detik`]), `1 byte = 8 bit. ${mb} MB = ${mb * 8} megabit. Waktu = ${mb * 8} ÷ ${mbps} = ${n(sec)} detik.`)
  })
}
const CUSTOMERS = ['Ani', 'Bima', 'Cici', 'Dewa', 'Eko']
function sql(): Question[] {
  const r = seeded(1402)
  const T = 'Telkom & TI: data & SQL'
  return Array.from({ length: 80 }, (_, i) => {
    const rows = Array.from({ length: 7 }, (_, k) => ({ id: k + 1, customer: pick(r, CUSTOMERS), amount: int(r, 1, 12) * 25000 }))
    const table = 'Tabel orders:\n' + rows.map((x) => `id ${x.id} | ${x.customer} | ${n(x.amount)}`).join('\n')
    const id = `gen-sql-${pad(i)}`
    const kind = i % 4
    const who = pick(r, rows).customer
    let res: Question
    if (kind === 0) {
      const s = rows.filter((x) => x.customer === who).reduce((a, b) => a + b.amount, 0)
      res = q(id, 'telkom', T, 'easy', `Hasil SELECT SUM(amount) FROM orders WHERE customer = '${who}' adalah…`, opts(r, n(s), near(r, s, 25000, [rows.reduce((a, b) => a + b.amount, 0)]).map(n)), `Jumlahkan amount milik ${who}: ${rows.filter((x) => x.customer === who).map((x) => n(x.amount)).join(' + ')} = ${n(s)}.`)
    } else if (kind === 1) {
      const k = int(r, 3, 8) * 25000, c = rows.filter((x) => x.amount > k).length
      res = q(id, 'telkom', T, 'easy', `Hasil SELECT COUNT(*) FROM orders WHERE amount > ${k} adalah…`, opts(r, String(c), shuffled(r, [0, 1, 2, 3, 4, 5, 6, 7].filter((v) => v !== c).map(String))), `Baris dengan amount > ${n(k)}: ${c} baris. Perhatikan tanda ">" (bukan ≥).`)
    } else if (kind === 2) {
      const groups = CUSTOMERS.map((cName) => ({ cName, cnt: rows.filter((x) => x.customer === cName).length })).filter((g) => g.cnt > 0)
      const c = groups.filter((g) => g.cnt >= 2).length
      res = q(id, 'telkom', T, 'medium', 'Berapa baris yang dihasilkan SELECT customer, COUNT(*) FROM orders GROUP BY customer HAVING COUNT(*) >= 2?', opts(r, String(c), [String(groups.length), ...shuffled(r, [0, 1, 2, 3, 4, 5].map(String))]),
        `Jumlah pesanan per pelanggan: ${groups.map((g) => `${g.cName} ${g.cnt}`).join(', ')}. Yang ≥ 2: ${c} pelanggan.`)
    } else {
      const m = Math.max(...rows.map((x) => x.amount)), top = rows.filter((x) => x.amount === m)
      res = q(id, 'telkom', T, 'medium', 'SELECT customer FROM orders ORDER BY amount DESC LIMIT 1 mengembalikan pelanggan dengan…', opts(r, top.length > 1 ? 'salah satu pelanggan dengan amount terbesar (ada nilai yang sama)' : `${top[0].customer} (amount ${n(m)})`,
        [`${rows[0].customer} (baris pertama tabel)`, 'pelanggan dengan amount terkecil', 'semua pelanggan', 'pelanggan dengan pesanan terbanyak'].filter((x) => !x.startsWith(top[0].customer))),
        `ORDER BY amount DESC mengurutkan dari terbesar, LIMIT 1 mengambil satu baris teratas: amount ${n(m)}.`)
    }
    return { ...res, passage: table }
  })
}
function telko(): Question[] {
  const r = seeded(1403)
  const T = 'Telkom & TI: metrik bisnis'
  return Array.from({ length: 80 }, (_, i) => {
    const id = `gen-telko-${pad(i)}`
    const kind = i % 4
    if (kind === 0) {
      const subs = int(r, 2, 9), arpu = pick(r, [20000, 25000, 30000, 40000, 45000, 50000]), rev = subs * arpu * 12
      return q(id, 'telkom', T, 'medium', `Pendapatan layanan setahun Rp${n(rev / 1000)} miliar dari rata-rata ${subs} juta pelanggan. ARPU per bulan…`,
        opts(r, rp(arpu), [rp(arpu * 12), rp(arpu / 2), rp(arpu + 10000), rp(Math.round((rev / subs) / 1000))]), `ARPU tahunan = Rp${n(rev / 1000)} miliar ÷ ${subs} juta = ${rp(arpu * 12)}. Per bulan = ${rp(arpu * 12)} ÷ 12 = ${rp(arpu)}.`)
    }
    if (kind === 1) {
      const start = int(r, 20, 80) * 1000, churn = pick(r, [1, 1.5, 2, 2.5, 3, 4]), lost = (start * churn) / 100
      return q(id, 'telkom', T, 'easy', `Awal bulan ada ${n(start)} pelanggan dan ${n(lost)} berhenti berlangganan selama bulan itu. Churn rate bulanannya…`, opts(r, `${n(churn)}%`, [`${n(churn * 10)}%`, `${n(churn + 1)}%`, `${n(Math.max(0.5, churn - 0.5))}%`, `${n(churn * 2)}%`]), `Churn = ${n(lost)} ÷ ${n(start)} = ${n(churn)}%.`)
    }
    if (kind === 2) {
      const rev = int(r, 20, 60) * 10, m = pick(r, [30, 35, 40, 45, 50, 55]), ebitda = (rev * m) / 100
      return q(id, 'telkom', T, 'easy', `Pendapatan Rp${n(rev)} triliun dan EBITDA Rp${n(ebitda)} triliun. Margin EBITDA-nya…`, opts(r, `${m}%`, [`${m + 5}%`, `${n(Math.round((rev / ebitda) * 10) / 10)}%`, `${100 - m}%`, `${m - 10}%`]), `Margin EBITDA = ${n(ebitda)} ÷ ${n(rev)} = ${m}%.`)
    }
    const a = int(r, 100, 180), g = pick(r, [5, 8, 10, 12, 15]), b = Math.round(a * (1 + g / 100))
    const pct = Math.round(((b - a) / a) * 1000) / 10
    return q(id, 'telkom', T, 'easy', `Jumlah pelanggan data naik dari ${a} juta menjadi ${b} juta dalam setahun. Pertumbuhannya (satu desimal)…`, opts(r, `${n(pct)}%`, [`${b - a}%`, `${n(pct + 3)}%`, `${n(Math.round(((b - a) / b) * 1000) / 10)}%`, `${n(Math.max(1, pct - 4))}%`]), `(${b} − ${a}) ÷ ${a} × 100% ≈ ${n(pct)}%.`)
  })
}
const TI_TERMS: [string, string][] = [
  ['IaaS', 'sewa infrastruktur komputasi seperti server dan penyimpanan'], ['PaaS', 'platform untuk membangun dan menjalankan aplikasi tanpa mengelola server'], ['SaaS', 'aplikasi jadi yang dipakai lewat internet'],
  ['Phishing', 'penipuan yang memancing korban menyerahkan data lewat pesan atau situs palsu'], ['DDoS', 'serangan yang membanjiri layanan dengan lalu lintas dari banyak sumber'],
  ['Ransomware', 'perangkat lunak jahat yang mengenkripsi data lalu meminta tebusan'], ['MFA', 'verifikasi login dengan lebih dari satu faktor'], ['Firewall', 'penyaring lalu lintas jaringan berdasarkan aturan'],
  ['Overfitting', 'model terlalu menyesuaikan data latih sehingga buruk pada data baru'], ['Precision', 'proporsi prediksi positif yang benar-benar positif'], ['Recall', 'proporsi kasus positif yang berhasil ditemukan model'],
  ['Latensi', 'waktu tunda pengiriman data dari sumber ke tujuan'], ['Bandwidth', 'kapasitas maksimum pengiriman data per satuan waktu'], ['IoT', 'perangkat fisik yang terhubung dan bertukar data lewat internet'],
  ['Edge computing', 'pemrosesan data di dekat sumbernya, bukan di pusat data jauh'], ['API', 'antarmuka agar dua perangkat lunak dapat saling berkomunikasi'], ['Data center', 'fasilitas yang menampung server dan perangkat penyimpanan'],
  ['FMC', 'penggabungan layanan jaringan tetap dan seluler (Fixed Mobile Convergence)'], ['CAPEX', 'belanja modal untuk aset jangka panjang'], ['OPEX', 'biaya operasional sehari-hari'],
]

/* ------------------------------------------------------------------ */
/* BUMN: wawasan kebangsaan & AKHLAK                                    */
/* ------------------------------------------------------------------ */
type Fact = [string, string, string]
const FACTS: Fact[] = [
  ['Sila pertama Pancasila berbunyi…', 'Ketuhanan Yang Maha Esa', 'sila'], ['Sila kedua Pancasila berbunyi…', 'Kemanusiaan yang adil dan beradab', 'sila'],
  ['Sila ketiga Pancasila berbunyi…', 'Persatuan Indonesia', 'sila'], ['Sila keempat Pancasila berbunyi…', 'Kerakyatan yang dipimpin oleh hikmat kebijaksanaan dalam permusyawaratan/perwakilan', 'sila'],
  ['Sila kelima Pancasila berbunyi…', 'Keadilan sosial bagi seluruh rakyat Indonesia', 'sila'],
  ['Lambang sila pertama pada Garuda Pancasila adalah…', 'bintang', 'lambang'], ['Lambang sila kedua adalah…', 'rantai', 'lambang'], ['Lambang sila ketiga adalah…', 'pohon beringin', 'lambang'],
  ['Lambang sila keempat adalah…', 'kepala banteng', 'lambang'], ['Lambang sila kelima adalah…', 'padi dan kapas', 'lambang'],
  ['Proklamasi kemerdekaan Indonesia dibacakan pada…', '17 Agustus 1945', 'tanggal'], ['UUD 1945 disahkan oleh PPKI pada…', '18 Agustus 1945', 'tanggal'],
  ['Sumpah Pemuda diikrarkan pada…', '28 Oktober 1928', 'tanggal'], ['Berdirinya Budi Utomo yang diperingati sebagai Hari Kebangkitan Nasional terjadi pada…', '20 Mei 1908', 'tanggal'],
  ['Hari Lahir Pancasila diperingati setiap…', '1 Juni', 'hari'], ['Hari Kesaktian Pancasila diperingati setiap…', '1 Oktober', 'hari'], ['Hari Pahlawan diperingati setiap…', '10 November', 'hari'],
  ['Hari Pendidikan Nasional diperingati setiap…', '2 Mei', 'hari'], ['Hari Sumpah Pemuda diperingati setiap…', '28 Oktober', 'hari'],
  ['"Negara Indonesia adalah negara hukum" tercantum dalam UUD 1945 Pasal…', '1 ayat (3)', 'pasal'], ['"Kedaulatan berada di tangan rakyat dan dilaksanakan menurut UUD" tercantum dalam Pasal…', '1 ayat (2)', 'pasal'],
  ['Persamaan kedudukan warga negara di dalam hukum dan pemerintahan diatur dalam Pasal…', '27 ayat (1)', 'pasal'], ['Kemerdekaan memeluk agama dan beribadat dijamin dalam Pasal…', '29 ayat (2)', 'pasal'],
  ['Hak setiap warga negara mendapat pendidikan diatur dalam Pasal…', '31 ayat (1)', 'pasal'], ['Perekonomian disusun sebagai usaha bersama berdasar atas asas kekeluargaan, menurut Pasal…', '33 ayat (1)', 'pasal'],
  ['Bumi, air, dan kekayaan alam dikuasai negara untuk kemakmuran rakyat, menurut Pasal…', '33 ayat (3)', 'pasal'], ['Fakir miskin dan anak terlantar dipelihara oleh negara, menurut Pasal…', '34 ayat (1)', 'pasal'],
  ['Keberadaan bank sentral diatur dalam UUD 1945 Pasal…', '23D', 'pasal'], ['APBN ditetapkan setiap tahun dengan undang-undang, menurut Pasal…', '23 ayat (1)', 'pasal'],
  ['Pencipta lagu kebangsaan "Indonesia Raya" adalah…', 'W.R. Supratman', 'tokoh'], ['Ketua BPUPKI adalah…', 'K.R.T. Radjiman Wedyodiningrat', 'tokoh'], ['Ketua PPKI adalah…', 'Ir. Soekarno', 'tokoh'],
  ['Penulis kitab Sutasoma, sumber semboyan Bhinneka Tunggal Ika, adalah…', 'Mpu Tantular', 'tokoh'], ['Penulis kitab Negarakertagama adalah…', 'Mpu Prapanca', 'tokoh'],
  ['Lembaga yang mengesahkan UUD 1945 dan memilih presiden pertama pada 18 Agustus 1945 adalah…', 'PPKI', 'lembaga'], ['Lembaga yang merumuskan dasar negara dalam sidang Mei–Juli 1945 adalah…', 'BPUPKI', 'lembaga'],
  ['Lembaga yang berwenang mengubah dan menetapkan UUD adalah…', 'MPR', 'lembaga'], ['Lembaga yang menguji undang-undang terhadap UUD adalah…', 'Mahkamah Konstitusi', 'lembaga'],
  ['Lembaga yang memeriksa pengelolaan dan tanggung jawab keuangan negara adalah…', 'BPK', 'lembaga'], ['Lembaga yang menerima laporan gratifikasi pegawai negeri dan BUMN adalah…', 'KPK', 'lembaga'],
  ['Jumlah amandemen UUD 1945 hingga kini adalah…', 'empat kali', 'angka'], ['Pita yang dicengkeram Garuda Pancasila bertuliskan…', 'Bhinneka Tunggal Ika', 'semboyan'],
  ['Semboyan "Tut Wuri Handayani" berasal dari tokoh…', 'Ki Hajar Dewantara', 'tokoh'],
]
function wawasan(): Question[] {
  const r = seeded(1501)
  return FACTS.map(([p, a, cat], i) => q(`gen-wk-${pad(i)}`, 'bumn', 'BUMN: wawasan kebangsaan', cat === 'pasal' ? 'medium' : 'easy', p,
    opts(r, a, shuffled(r, FACTS.filter(([, x, c]) => c === cat && x !== a).map(([, x]) => x).concat(cat === 'angka' ? ['dua kali', 'tiga kali', 'lima kali'] : cat === 'semboyan' ? ['Tut Wuri Handayani', 'Jalesveva Jayamahe', 'Satyameva Jayate'] : []))),
    `Jawaban: ${a}.`))
}
// Each scenario: value, situation, best action, three weaker actions. {R} becomes a role.
const AKHLAK: [string, string, string, string[]][] = [
  ['Amanah', 'Sebagai {R}, kamu menemukan selisih kecil di laporan yang sudah disetujui atasan.', 'Melaporkan selisih itu dan mengusulkan koreksi, walaupun laporannya sudah disetujui', ['Membiarkannya karena nilainya kecil', 'Menutupinya agar tim tidak ditegur', 'Menunggu sampai ada yang bertanya']],
  ['Amanah', 'Sebagai {R}, kamu ditawari hadiah oleh vendor yang sedang ikut tender.', 'Menolak dengan sopan dan melaporkannya sesuai aturan gratifikasi', ['Menerima asal tidak memengaruhi keputusan', 'Menerima lalu membaginya dengan tim', 'Menyimpannya sampai tender selesai']],
  ['Amanah', 'Sebagai {R}, kamu diberi akses ke data pelanggan untuk satu proyek.', 'Memakai data hanya untuk proyek itu dan menjaga kerahasiaannya', ['Menyalin data untuk proyek pribadi', 'Membagikannya ke rekan yang penasaran', 'Menyimpan salinan di laptop pribadi agar praktis']],
  ['Kompeten', 'Sebagai {R}, kamu diberi tugas memakai alat analisis yang belum kamu kuasai.', 'Mempelajarinya dengan cepat lewat dokumentasi dan bertanya kepada yang lebih paham', ['Menolak tugas itu', 'Mengerjakan seadanya tanpa belajar', 'Meminta orang lain mengerjakannya diam-diam']],
  ['Kompeten', 'Sebagai {R}, hasil kerjamu mendapat kritik tajam dari pengguna.', 'Mempelajari kritik itu, memperbaiki hasil, dan meminta umpan balik lagi', ['Membela diri bahwa hasilnya sudah benar', 'Mengabaikan kritik karena tidak sopan', 'Menyalahkan data yang diberikan']],
  ['Kompeten', 'Sebagai {R}, kamu menyelesaikan tugas lebih cepat dari jadwal.', 'Memeriksa ulang kualitasnya, lalu menawarkan bantuan atau mengambil tugas berikutnya', ['Menunda pengumpulan agar terlihat sibuk', 'Langsung mengumpulkan tanpa memeriksa', 'Bersantai sampai tenggat']],
  ['Harmonis', 'Sebagai {R}, rekan dari daerah lain punya cara kerja yang berbeda darimu.', 'Menghargai perbedaannya dan mencari cara kerja yang disepakati bersama', ['Memaksakan caramu karena lebih lama di sini', 'Menghindari bekerja dengannya', 'Mengeluhkannya ke rekan lain']],
  ['Harmonis', 'Sebagai {R}, kamu melihat rekan baru kesulitan beradaptasi.', 'Menawarkan bantuan dan mengenalkannya pada tim', ['Membiarkannya belajar sendiri', 'Menunggu sampai atasan meminta', 'Membicarakan kesulitannya dengan rekan lain']],
  ['Harmonis', 'Sebagai {R}, terjadi perdebatan panas dalam rapat tim.', 'Menyampaikan pendapat dengan tenang dan mendengarkan pandangan lain', ['Diam lalu mengeluh setelah rapat', 'Meninggikan suara agar pendapatmu menang', 'Meninggalkan rapat']],
  ['Loyal', 'Sebagai {R}, kamu diminta lembur untuk proyek penting perusahaan.', 'Membantu sesuai kemampuan dan tetap menjaga kualitas kerja', ['Menolak karena bukan jam kerja tanpa alasan', 'Datang tetapi tidak bekerja serius', 'Mengerjakan tugas pribadi saat lembur']],
  ['Loyal', 'Sebagai {R}, kamu mendengar orang luar menjelekkan perusahaan dengan informasi keliru.', 'Meluruskan dengan sopan berdasarkan fakta yang boleh disampaikan', ['Ikut menjelekkan agar tidak dianggap membela', 'Membocorkan informasi internal untuk membantah', 'Marah dan memutus pembicaraan']],
  ['Loyal', 'Sebagai {R}, kepentingan pribadimu bertentangan dengan keputusan perusahaan yang sah.', 'Mengutamakan kepentingan organisasi dan menyampaikan keberatan lewat jalur resmi', ['Menghambat pelaksanaan keputusan', 'Menjalankannya setengah hati', 'Mengumumkan keberatan di media sosial']],
  ['Adaptif', 'Sebagai {R}, perusahaan mengganti sistem kerja dengan aplikasi baru.', 'Antusias mempelajari aplikasi itu dan membantu rekan yang kesulitan', ['Tetap memakai cara lama diam-diam', 'Menunggu sampai dipaksa', 'Mengeluh bahwa sistem lama lebih baik']],
  ['Adaptif', 'Sebagai {R}, prioritas proyek berubah mendadak di tengah jalan.', 'Menyesuaikan rencana kerja dengan cepat dan menginformasikan perubahan ke tim', ['Tetap mengikuti rencana awal', 'Berhenti bekerja sampai ada kejelasan', 'Menyalahkan manajemen']],
  ['Adaptif', 'Sebagai {R}, kamu punya ide untuk mempercepat proses yang lambat.', 'Mengusulkan dan menguji ide itu dalam skala kecil terlebih dahulu', ['Menyimpan ide itu karena takut ditolak', 'Langsung mengubah proses tanpa izin', 'Menunggu orang lain mengusulkannya']],
  ['Kolaboratif', 'Sebagai {R}, proyekmu membutuhkan data dari divisi lain.', 'Menghubungi divisi itu, menjelaskan kebutuhan, dan menyepakati jadwal bersama', ['Menunggu data dikirim tanpa meminta', 'Mengeluh ke atasan bahwa divisi lain lambat', 'Membuat data sendiri dengan perkiraan']],
  ['Kolaboratif', 'Sebagai {R}, rekanmu punya keahlian yang bisa mempercepat pekerjaanmu.', 'Mengajaknya bekerja sama dan memberi kredit atas kontribusinya', ['Mengerjakan sendiri agar dinilai lebih baik', 'Meminta bantuannya lalu tidak menyebut namanya', 'Menyerahkan seluruh tugas kepadanya']],
  ['Kolaboratif', 'Sebagai {R}, dua anggota tim tidak sepakat soal pembagian tugas.', 'Mengajak keduanya berdiskusi dan membagi tugas sesuai kekuatan masing-masing', ['Membiarkan mereka menyelesaikan sendiri', 'Memihak teman yang lebih dekat', 'Mengambil semua tugas sendiri']],
]
const ROLES_BUMN = ['staf keuangan', 'analis data', 'petugas layanan pelanggan', 'engineer jaringan']
function akhlak(): Question[] {
  const r = seeded(1502)
  const out: Question[] = []
  AKHLAK.forEach(([value, sit, best, worse]) => ROLES_BUMN.forEach((role) => {
    out.push(q(`gen-akhlak-${pad(out.length)}`, 'bumn', 'BUMN: core values AKHLAK', 'medium', `${sit.replace('{R}', role)} Sikap yang paling sesuai dengan nilai ${value} adalah…`,
      opts(r, best, shuffled(r, worse)), `Nilai ${value}: ${best.charAt(0).toLowerCase() + best.slice(1)}.`))
  }))
  return out
}

export const GEN_BI: Question[] = [...terms(1100, 'gen-istilah-bi', 'bi', 'Kebanksentralan: istilah & singkatan', BI_TERMS), ...roles(), ...moneter()]
export const GEN_OJK: Question[] = [...terms(1200, 'gen-istilah-ojk', 'ojk', 'Sektor jasa keuangan: istilah', OJK_TERMS), ...rasio(), ...pasarModal()]
export const GEN_LPS: Question[] = [...terms(1300, 'gen-istilah-lps', 'lps', 'Penjaminan: istilah & mekanisme', LPS_TERMS), ...penjaminan()]
export const GEN_TI: Question[] = [...terms(1400, 'gen-istilah-ti', 'telkom', 'Telkom & TI: istilah', TI_TERMS), ...jaringan(), ...sql(), ...telko()]
export const GEN_BUMN: Question[] = [...wawasan(), ...akhlak()]
