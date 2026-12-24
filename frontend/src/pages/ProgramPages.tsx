import { useState, type ReactNode } from 'react'
import { BookOpenCheck, ClipboardList, NotebookPen, Target, Timer } from 'lucide-react'
import { FactTiles, ProgramHero } from '../components/program'
import { ProgramTryouts } from '../components/ProgramTryouts'
import { DrillBoard } from '../components/DrillBoard'
import { SourceList } from '../components/workspace'
import { Acc, Card, K, NotesBox, readTabParam, useTab, writeTabParam, type Kind } from '../components/ui'
import { StudyEmbed } from '../components/StudyEmbed'
import { EconModules } from './Econ'
import type { SourceKey } from '../data/pathways'
import type { ProgramId } from '../data/programs'
import './programs.css'

/* Detail pages for programs that have no older pathway page: PCP LPS and GPTP Telkom. */

interface Line { text: ReactNode; k: Kind }
interface Detail {
  id: Extract<ProgramId, 'lps' | 'telkom'>
  title: string
  highlight: string
  sub: string
  facts: { label: string; value: ReactNode; tone?: 'purple' | 'yellow' | 'plain' }[]
  about: Line[]
  stagesNote: ReactNode
  stages: { name: string; what: string; k: Kind }[]
  requirements: Line[]
  materi: { title: string; points: string[]; practice?: string }[]
  sources: SourceKey[]
}

const LPS: Detail = {
  id: 'lps', title: 'PCP LPS', highlight: 'LPS',
  sub: 'Program Pendidikan Calon Pegawai Lembaga Penjamin Simpanan untuk lulusan S1 dan S2.',
  facts: [
    { label: 'Pendaftaran terakhir', value: '11–18 Jul 2025', tone: 'purple' },
    { label: 'Cara daftar', value: 'Online, lps.go.id', tone: 'yellow' },
    { label: 'Biaya', value: 'Gratis' },
  ],
  about: [
    { text: <>Pendaftaran hanya online melalui <a href="https://lps.go.id/karier/pcp" target="_blank" rel="noreferrer">lps.go.id/karier/pcp</a>. LPS tidak memungut biaya apa pun selama rekrutmen. Waspadai penipuan yang mengatasnamakan LPS.</>, k: 'resmi' },
    { text: 'PCP 2025 (angkatan V) dibuka untuk lulusan S1 dan S2, dengan registrasi online 11–18 Juli 2025.', k: 'historis' },
    { text: 'Angkatan berikutnya belum diumumkan. Jika polanya sama, pendaftaran sekitar pertengahan tahun, jadi mulai pantau situs LPS sejak Juni.', k: 'perkiraan' },
  ],
  stagesNote: 'Pengumuman yang terbaca tidak merinci urutan tes. LPS menyatakan keputusan kelulusan tiap tahap bersifat final. Urutan di bawah adalah pola umum seleksi lembaga keuangan untuk bahan persiapan, bukan jadwal resmi.',
  stages: [
    { name: 'Seleksi administrasi', what: 'Isi data konsisten dengan ijazah dan transkrip. Siapkan scan dokumen sebelum portal dibuka.', k: 'perkiraan' },
    { name: 'Tes potensi dasar & bahasa Inggris', what: 'Verbal, numerik, logika, reading dan grammar. Latihan: paket Potensi dasar dan Bahasa Inggris.', k: 'perkiraan' },
    { name: 'Tes pengetahuan', what: 'Penjaminan simpanan, resolusi bank, perbankan, dan ekonomi makro. Latihan: paket Pengetahuan LPS.', k: 'perkiraan' },
    { name: 'Psikotes & wawancara', what: 'Motivasi ke LPS, integritas, kerja tim, dan cara latar belakang Informatika membantu tugas LPS.', k: 'perkiraan' },
    { name: 'Tes kesehatan & tahap akhir', what: 'Ikuti instruksi pada pengumuman. Siapkan waktu dan biaya perjalanan bila offline.', k: 'perkiraan' },
  ],
  requirements: [
    { text: 'Bersedia melepas ikatan dinas dengan instansi lain jika diterima.', k: 'historis' },
    { text: 'Belum menikah dan bersedia tidak menikah selama masa pendidikan.', k: 'historis' },
    { text: 'Bersedia menandatangani ikatan dinas dan ditempatkan di seluruh kantor LPS.', k: 'historis' },
    { text: 'Tidak memiliki hubungan keluarga sedarah atau semenda dengan pegawai LPS.', k: 'historis' },
    { text: 'Batas usia, IPK, dan jurusan: baca pengumuman angkatan yang sedang dibuka. Jangan memakai angka dari angkatan lama.', k: 'rekomendasi' },
  ],
  materi: [
    { title: 'Dasar penjaminan simpanan', practice: 'lps-know', points: ['UU 24/2004 tentang LPS dan perubahannya dalam UU P2SK (UU 4/2023).', 'Batas penjaminan Rp2 miliar per nasabah per bank. Hitung kasus satu bank dan beberapa bank.', 'Syarat 3T: tercatat, tingkat bunga tidak melebihi tingkat bunga penjaminan, tidak menyebabkan bank gagal.', 'Produk yang dijamin (giro, deposito, sertifikat deposito, tabungan) dan yang tidak (saham, reksa dana, obligasi).', 'Kepesertaan wajib bagi semua bank serta premi yang dibayar bank, bukan nasabah.'] },
    { title: 'Resolusi bank', practice: 'lps-know', points: ['Pembagian peran: OJK mengawasi dan mencabut izin, LPS menangani bank gagal dan membayar klaim.', 'Metode: pengalihan aset dan kewajiban (P&A), bank perantara (bridge bank), penyertaan modal sementara, dan likuidasi.', 'Least cost test: pilih opsi yang lebih murah daripada membayar klaim dalam likuidasi.', 'Bail-in dibanding bail-out, dan kaitannya dengan moral hazard.'] },
    { title: 'Stabilitas sistem keuangan', practice: 'lps', points: ['KSSK: Menkeu, Gubernur BI, Ketua DK OJK, Ketua DK LPS.', 'Bank run, kepercayaan publik, dan mengapa penjaminan dibatasi.', 'Indikator peringatan dini: likuiditas, NPL, konsentrasi simpanan besar, perang suku bunga.'] },
    { title: 'Mandat baru dari UU P2SK', points: ['Program penjaminan polis asuransi, berlaku paling lambat 2028.', 'Penguatan kewenangan resolusi. Cek peraturan pelaksana terbaru di lps.go.id.'] },
    { title: 'Perbankan & ekonomi', points: ['Rasio bank: CAR, NPL, LDR, ROA, BOPO, LCR. Latihan lengkap ada di program OJK.', 'Suku bunga, inflasi, dan transmisi kebijakan moneter. Lihat juga program BI.'] },
    { title: 'Wawancara', points: ['Mengapa LPS, bukan BI atau OJK? Tunjukkan pemahaman mandat yang berbeda.', 'Kontribusi Informatika: model peringatan dini, verifikasi data klaim, otomasi pelaporan, dan dashboard pemantauan bank.', 'Siapkan cerita STAR dari magang di BI, asisten lab, dan GSA.'] },
  ],
  sources: ['lpsPcp', 'kompasLps25', 'disnakerjaLps25'],
}

const TELKOM: Detail = {
  id: 'telkom', title: 'GPTP Telkom Indonesia', highlight: 'Telkom',
  sub: 'Great People Trainee Program: program pembinaan untuk talenta baru yang diangkat menjadi pegawai tetap Telkom.',
  facts: [
    { label: 'Gaji awal (perkiraan)', value: '±Rp7–10 jt/bln', tone: 'yellow' },
    { label: 'Fasilitas', value: 'Kesehatan & tunjangan', tone: 'purple' },
    { label: 'Jalur', value: 'Rekrutmen BUMN / Telkom' },
  ],
  about: [
    { text: 'GPTP adalah program pembinaan bagi talenta baru yang menjadi pegawai tetap Telkom. Pada Rekrutmen Bersama BUMN 2022, Telkom membuka 250 posisi di 11 bidang, dan peserta yang lolos masuk GPTP batch 15.', k: 'historis' },
    { text: 'Gaji awal jalur MT/GPTP sekitar Rp7–10 juta per bulan dengan fasilitas kesehatan dan tunjangan lengkap. Angka ini dari informasi yang beredar dan belum ada sumber resmi. Pastikan saat menerima penawaran.', k: 'perkiraan' },
    { text: 'Jadwal mengikuti pembukaan Rekrutmen Bersama BUMN atau rekrutmen Telkom sendiri. Pantau portal resmi keduanya.', k: 'perkiraan' },
  ],
  stagesNote: 'Tahapan di bawah mengikuti rekrutmen Telkom 2021 (tes online setelah seleksi administrasi). Angkatan berikutnya bisa berbeda.',
  stages: [
    { name: 'Seleksi administrasi', what: 'Pilih posisi yang sesuai jurusan. Untuk Informatika, misalnya data, software, atau infrastruktur digital.', k: 'historis' },
    { name: 'Tes online: kemampuan dasar', what: 'Verbal, numerik, dan logika. Latihan: paket TKD BUMN.', k: 'historis' },
    { name: 'Tes online: bahasa Inggris, nilai BUMN, wawasan kebangsaan', what: 'AKHLAK, Pancasila dan UUD 1945, serta reading dan grammar. Latihan: paket AKHLAK & wawasan kebangsaan dan Bahasa Inggris.', k: 'historis' },
    { name: 'Tes pengetahuan sesuai posisi', what: 'Untuk posisi TI: jaringan, cloud, keamanan, data/SQL/ML, metrik bisnis telko. Latihan: paket Pengetahuan Telkom & TI.', k: 'historis' },
    { name: 'Tahap lanjutan', what: 'Biasanya psikotes, wawancara, dan tes kesehatan. Format resmi ada di pengumuman tiap tahap.', k: 'perkiraan' },
  ],
  requirements: [
    { text: 'Rekrutmen 2021 terbuka untuk lulusan S1/S2 dan sebagian besar tesnya online.', k: 'historis' },
    { text: 'Syarat usia, IPK, dan jurusan berbeda per angkatan dan posisi. Baca pengumuman resmi sebelum mendaftar.', k: 'rekomendasi' },
    { text: 'Jangan tertukar dengan program lain Telkom seperti FLDP (program kepemimpinan) atau Digistar Class (magang).', k: 'rekomendasi' },
  ],
  materi: [
    { title: 'TKD BUMN', practice: 'tkd', points: ['Deret angka dan huruf, aritmetika, persentase, dan soal cerita kecepatan atau kerja.', 'Analogi, sinonim, dan antonim.', 'Silogisme dan penalaran analitis (urutan, posisi).', 'Kerjakan cepat: target ±1 menit per soal.'] },
    { title: 'AKHLAK & wawasan kebangsaan', practice: 'bumn', points: ['AKHLAK: Amanah, Kompeten, Harmonis, Loyal, Adaptif, Kolaboratif. Latih soal situasional.', 'Pancasila, UUD 1945 (empat kali amandemen, Pasal 33), Bhinneka Tunggal Ika, dan sejarah pergerakan.', 'Gratifikasi dan konflik kepentingan di BUMN.'] },
    { title: 'Profil TelkomGroup', practice: 'telkom-know', points: ['Tercatat di BEI (TLKM) dan NYSE (TLK).', 'Telkomsel, Mitratel (menara), dan integrasi IndiHome ke Telkomsel (FMC, 2023).', 'Five Bold Moves: FMC, InfraCo, DC Co, layanan IT B2B, DigiCo. Cek laporan tahunan terbaru.'] },
    { title: 'Pengetahuan TI', practice: 'telkom-know', points: ['Jaringan: OSI, TCP dan UDP, IPv4 dan IPv6, DNS, latensi dan bandwidth.', 'Cloud (IaaS, PaaS, SaaS), tier data center, 5G untuk IoT.', 'Keamanan: phishing, DDoS, prinsip least privilege.', 'Data: SQL GROUP BY, metrik untuk data tidak seimbang, clustering pelanggan.'] },
    { title: 'Metrik bisnis telko', practice: 'telkom-know', points: ['ARPU, churn rate, margin EBITDA, CAPEX dan OPEX.', 'Contoh hitungan ada di paket Pengetahuan Telkom & TI.'] },
    { title: 'Wawancara', points: ['Mengapa Telkom dan mengapa posisi itu? Hubungkan dengan transformasi digital TelkomGroup.', 'Ceritakan proyek NLP/ML dan dampaknya. Usulkan ide data, misalnya prediksi churn atau deteksi anomali jaringan.', 'Siapkan contoh nyata untuk tiap nilai AKHLAK.'] },
  ],
  sources: ['telkom250', 'detikTelkom21', 'itsTelkom'],
}

type Tab = 'ringkas' | 'materi' | 'tryout' | 'latihan' | 'catatan'
const TABS: { id: Tab; label: string; icon: typeof Target }[] = [
  { id: 'ringkas', label: 'Ringkasan', icon: Target },
  { id: 'materi', label: 'Belajar', icon: BookOpenCheck },
  { id: 'tryout', label: 'Tryout', icon: Timer },
  { id: 'latihan', label: 'Latihan soal', icon: ClipboardList },
  { id: 'catatan', label: 'Catatan', icon: NotebookPen },
]

/** "Latihan soal topik ini" opens the matching materi in Latihan soal. */
const PRACTICE_MATERI: Record<string, string> = { 'lps-know': 'Penjaminan simpanan', lps: 'Penjaminan simpanan', tkd: 'Numerik', bumn: 'BUMN & kebangsaan', 'telkom-know': 'Telkom & TI' }

/** Study shelves per program: the program's own summary first, then shared material. */
type Shelf = 'program' | 'ekonomi' | 'technical' | 'inggris'
const SHELVES: Record<Detail['id'], { id: Shelf; label: string }[]> = {
  lps: [{ id: 'program', label: 'Materi LPS' }, { id: 'ekonomi', label: 'Modul ekonomi' }, { id: 'inggris', label: 'Bahasa Inggris' }],
  telkom: [{ id: 'program', label: 'Materi Telkom' }, { id: 'technical', label: 'Technical skills' }, { id: 'inggris', label: 'Bahasa Inggris' }],
}

export function ProgramTabs<T extends string>({ tabs, value, onChange }: { tabs: { id: T; label: string; icon?: typeof Target }[]; value: T; onChange: (t: T) => void }) {
  return <div className="pill-tabs big" role="tablist">
    {tabs.map(({ id, label, icon: Icon }) => <button key={id} type="button" role="tab" aria-selected={value === id} className={value === id ? 'on' : ''} onClick={() => onChange(id)}>{Icon && <Icon size={16} />}{label}</button>)}
  </div>
}

function ProgramDetail({ d }: { d: Detail }) {
  const [tab, setTab] = useTab<Tab>('ringkas')
  const [pkg, setPkg] = useState<string>()
  const shelves = SHELVES[d.id]
  const [shelf, setShelfState] = useState<Shelf>(() => (shelves.find((x) => x.id === readTabParam('materi'))?.id ?? 'program'))
  const setShelf = (v: Shelf) => { writeTabParam('materi', v); setShelfState(v) }
  const current = TABS.some((t) => t.id === tab) ? tab : 'ringkas'
  return <div className="program-page">
    <ProgramHero title={d.title} highlight={d.highlight} sub={d.sub} aside={<FactTiles items={d.facts} />} />
    <ProgramTabs tabs={TABS} value={current} onChange={setTab} />

    {current === 'ringkas' && <div className="grid g-main">
      <div className="stack">
        <Card title="Tentang program">
          <ul className="fact-list">{d.about.map((l, i) => <li key={i}><K k={l.k} /> <span>{l.text}</span></li>)}</ul>
        </Card>
        <Card title="Tahapan seleksi">
          <p className="small muted">{d.stagesNote}</p>
          <ol className="steps">{d.stages.map((s) => <li key={s.name}><div><b>{s.name}</b> <K k={s.k} /></div><p>{s.what}</p></li>)}</ol>
          <div className="row"><button type="button" className="primary" onClick={() => setTab('tryout')}>Mulai tryout</button><button type="button" onClick={() => setTab('latihan')}>Latihan soal</button></div>
        </Card>
      </div>
      <div className="stack">
        <Card title="Syarat & catatan">
          <ul className="fact-list">{d.requirements.map((l, i) => <li key={i}><K k={l.k} /> <span>{l.text}</span></li>)}</ul>
        </Card>
        <SourceList keys={d.sources} />
      </div>
    </div>}

    {current === 'materi' && <div className="subtabs mb" role="tablist" aria-label="Materi">
      {shelves.map((x) => <button key={x.id} type="button" role="tab" aria-selected={shelf === x.id} className={shelf === x.id ? 'on' : ''} onClick={() => setShelf(x.id)}>{x.label}</button>)}
    </div>}
    {current === 'materi' && shelf === 'ekonomi' && <EconModules />}
    {current === 'materi' && shelf === 'technical' && <StudyEmbed page="technical" />}
    {current === 'materi' && shelf === 'inggris' && <StudyEmbed page="ielts" />}
    {current === 'materi' && shelf === 'program' && <div className="stack">
      <p className="small muted">Ringkasan topik untuk dipelajari. Disusun dari sumber di tab Ringkasan dan materi umum, jadi selalu cek angka terbaru di situs resmi. <K k="rekomendasi" /></p>
      {d.materi.map((m, i) => <Acc key={m.title} open={i === 0} title={<b>{m.title}</b>}>
        <ul>{m.points.map((p) => <li key={p}>{p}</li>)}</ul>
        {m.practice && <button type="button" className="sm" onClick={() => { setPkg(m.practice); setTab('latihan') }}>Latihan soal topik ini</button>}
      </Acc>)}
    </div>}

    {current === 'tryout' && <ProgramTryouts program={d.id} />}
    {current === 'latihan' && <DrillBoard key={pkg} program={d.id} initialMateri={pkg && PRACTICE_MATERI[pkg]} />}

    {current === 'catatan' && <Card title={`Catatan ${d.title}`}><NotesBox id={d.id} placeholder="Jadwal, tautan pengumuman, catatan belajar…" /></Card>}
  </div>
}

export function LPSPage() { return <ProgramDetail d={LPS} /> }
export function TelkomPage() { return <ProgramDetail d={TELKOM} /> }
