# Atha Career Hub

Workspace pribadi Atha untuk persiapan BI, OJK, studi lanjut, karier industri, IELTS, matematika, dan coding interview. Navigasi dibuat sederhana: lima menu di bar atas (Hari ini, Program, Kosakata, Catatan, Rencana); di mobile menjadi tab bar bawah. Aplikasi langsung membuka Hari ini, tanpa login.

## Menjalankan lokal

Prasyarat: Node.js 22 atau lebih baru, npm, dan PostgreSQL. Pengembangan dan pengujian sesi ini memakai Node 26 dan PostgreSQL lokal.

```sh
npm run setup
cp backend/.env.example backend/.env
# Sesuaikan DATABASE_URL di backend/.env dengan database pribadi.
createdb atha_career_hub
npm run db:deploy
npm run db:seed
npm run dev
```

Buka **http://127.0.0.1:5173**. Frontend Vite di port 5173 meneruskan `/api` ke backend Fastify di `127.0.0.1:3000`. Environment yang sudah ada tidak diganti. Untuk akses langsung via `127.0.0.1`, masukkan kedua origin localhost dan 127.0.0.1 di `FRONTEND_URL`.

```sh
npm run build       # build frontend dan backend
npm test            # unit frontend + integrasi API dalam database sementara
npm run test:e2e    # Chromium: alur Hari ini, semua kartu hub, mobile, adapter sinkronisasi
```

Jalankan `cd frontend && npx playwright install chromium` sebelum pengujian browser pertama. Test backend membutuhkan izin membuat database sementara. Test runner hanya menguji database bernama `atha_test_*`, lalu menghapusnya; database pribadi tidak dipakai untuk data pengujian. E2E memakai mode lokal dalam browser terisolasi.

## Yang tersedia

- Today: fokus belajar, timer, agenda CRUD dan catatan tampil lebih dulu. Aktivitas mingguan, roadmap, tenggat, review dan jalur karier berada dalam bagian Ringkasan & target yang dapat dibuka sesuai kebutuhan.
- Navigasi: **Hari ini** berisi fokus + timer, progres kosakata, kalender bulanan (tugas, tenggat, roadmap), dan catatan cepat. **Program** berisi kartu PCPM BI, PCAM OJK, PCP LPS, GPTP Telkom, Studi S2, dan Industri; materi belajar ada di dalam tiap program. **Kosakata** dan **Catatan** masing-masing satu halaman. **Rencana** adalah dropdown ke Roadmap 90 hari, Lamaran (dengan beasiswa dan dokumen), dan Progres. Pengaturan ada di menu profil.
- Tryout: BI, OJK, LPS, Telkom (RBB BUMN), dan S2 (GRE) masing-masing punya 3 tryout tetap dengan bagian, jumlah soal, dan waktu mengikuti format tes (`src/data/tryouts.ts`). Setiap bagian punya timer sendiri dan tidak bisa dibuka lagi setelah lanjut. Format BI/OJK/LPS/BUMN tidak dipublikasikan resmi, jadi ditandai perkiraan beserta sumbernya; format GRE resmi.
- Latihan soal: Materi → Pembahasan → Paket 20 soal (`src/data/drill.ts`), tanpa timer, pembahasan langsung, skor terbaik per paket tersimpan.
- Kosakata: cari kata bahasa Inggris lewat Free Dictionary API, Datamuse (saran ejaan "maksud kamu" dan sinonim), dan MyMemory (arti bahasa Indonesia), lalu simpan dengan satu klik. Kata yang dicari dikirim ke layanan tersebut.
- Bank soal: ±3.200 soal latihan orisinal. Sebagian besar disusun generator dengan seed tetap (`src/data/gen/`: potensi dasar, bahasa Inggris, pengetahuan BI/OJK/LPS/BUMN/TI, GRE), sehingga id dan jawabannya stabil; jawaban soal hitungan dihitung, bukan diketik.
- Tema hangat: latar krem, oranye untuk aksi, ungu dan kuning sebagai aksen, tab berbentuk pill dengan pilihan aktif hitam. Tema gelap memakai palet yang sama. Judul memakai Plus Jakarta Sans, teks bacaan Helvetica (Helvetica Neue/Arial sebagai fallback), dan Geist Mono untuk kode.
- Timer berbasis timestamp tersimpan di localStorage dan tetap berjalan saat navigasi/refresh. Pilihan stopwatch, Pomodoro, dan pengaturan sesi tersedia. Tombol selesai menyimpan menit aktual, bukan estimasi durasi tugas.
- Program (Ruang kerja → Program): katalog program seleksi seperti etalase kelas. Tiap program punya halaman sendiri dengan ringkasan, tahapan, materi, paket tryout, dan catatan. PCP LPS dan GPTP Telkom baru ditambahkan; informasi diberi label resmi/historis/perkiraan beserta sumbernya. Gaji GPTP (±Rp7–10 juta) berlabel perkiraan karena belum ada sumber resmi.
- Studi S2 menggabungkan ETH Zürich dan Universiti Malaya dalam satu halaman, bersama Matematika, Coding, GRE, dan SAT. Tiap bagian punya alamat sendiri (/s2, /eth, /um, /s2/matematika, /s2/coding, /s2/gre, /s2/sat).
- Katalog memuat 141 pelajaran terstruktur, 336 soal latihan orisinal dalam 19 bank (termasuk LPS, TKD BUMN, AKHLAK & wawasan kebangsaan, Telkom & TI, GRE, dan SAT), 58 tautan latihan coding, 50 pertanyaan wawancara, 15 beasiswa, dan 55 sumber yang terdaftar. Buka panduan di halaman masing-masing atau cari judul pelajaran lewat pencarian global. Latihan tambahan IELTS Academic menggunakan bahasa Inggris, dengan audio sintetis, bacaan pilihan, dan pembahasan.
- Kosakata (Ruang kerja → Kosakata): catat kata atau frasa baru beserta arti, contoh kalimat, dan sumber. Jenis kata/frasa ditebak otomatis, entri ganda diberi peringatan, dan setiap entri dapat ditandai hafal. Statistik total, minggu ini, persentase hafal, hari beruntun, grafik 8 minggu, dan sumber terbanyak tampil di halaman yang sama. Entri ikut sinkron sebagai catatan dan dapat dicari lewat ⌘K.
- Catatan dan draf langsung disimpan ke browser. Perubahan diantrekan untuk sinkronisasi; pembaruan saat offline dikirim setelah backend kembali tersedia.
- Penguasaan materi, tryout, flashcard/SRS, skor IELTS, draf writing, speaking recorder, dokumen, application tracker, kalender `.ics`, weekly review, readiness, jurnal, JSON backup/import, dan pencarian memakai fitur serta data yang sudah ada.

Readiness adalah indikator persiapan berbobot rekomendasi, **bukan peluang diterima**. Tidak ada klaim penilaian IELTS otomatis atau penilaian resmi lembaga.

## Struktur

```text
frontend/                React 19, TypeScript, Vite, PWA
  src/pages/             Halaman lama + Today baru + Technical Skills
  src/data/              Materi, soal, sumber dan roadmap yang dipertahankan
  src/store.ts           State lokal + migrasi ekspor versi lama
  src/sync.ts            Antrean offline + adapter format API bertipe
  tests/                 Unit: tanggal, timer, SRS, migrasi, skor
  e2e/                   Pengujian browser
backend/                 Fastify, Prisma, PostgreSQL
  prisma/schema.prisma   Tabel konten dan tabel data pribadi terpisah
  prisma/migrations/     Migrasi SQL dan sequence/trigger revisi
  prisma/content/        Ekspor konten terstruktur untuk seed
  prisma/seed.ts         Upsert konten idempoten, tidak menghapus progres
  src/modules/sync/      Feed revisi, validasi dan pemetaan tabel
  src/modules/resources/ REST CRUD data pribadi
  src/modules/workspace/ API konten, ringkasan, SRS, settings, backup
  tests/                 Integrasi dengan PostgreSQL sungguhan
artifacts/               Screenshot desktop/mobile hasil pemeriksaan
```

## API dan sinkronisasi

Dokumentasi OpenAPI: **http://127.0.0.1:3000/api/v1/docs**. Health database: `/health`.

Semua mutasi wajib memiliki header `X-Atha-Client: web`. Tidak ada login. Workspace ini ditujukan untuk perangkat sendiri atau jaringan privat; deployment contoh hanya mengekspos port localhost.

| Endpoint | Fungsi |
|---|---|
| `GET /api/v1/workspace` | Snapshot data pribadi dan revisi |
| `GET /api/v1/changes?since=0` | Feed `{rev, ops}` termasuk penghapusan |
| `POST /api/v1/sync` | Batch `{ops: [{ns,key,value,deleted}]}` transaksional |
| `/api/v1/tasks`, `/sessions`, `/applications`, `/notes`, dst. | GET/POST/PUT/PATCH/DELETE resource bertipe |
| `GET /api/v1/paths`, `/subjects`, `/lessons/:id` | Konten dan kompetensi bersama |
| `GET /api/v1/question-banks/:id/questions` | Soal latihan dan pembahasan |
| `GET /api/v1/analytics/summary`, `/dashboard` | Agregasi data tersimpan |
| `POST /api/v1/flashcards/:id/review` | Rating 0–3 dan penjadwalan SRS |
| `GET /api/v1/backups/export` | Snapshot portabel |
| `POST /api/v1/backups/import` | Gabungkan snapshot hasil API export |

Data browser lama tetap memakai key penyimpanan dan rute hash yang sama. Adapter menerjemahkan `texts → drafts`, `docs.state → status`, `bookmarks.created → createdAt`, skor IELTS, dan ID soal salah. JSON versi 1/2 dari aplikasi diimpor melalui Settings → Backup & Restore. Impor browser mengganti state browser lalu sinkronisasi mengirim selisihnya; impor API menggabungkan entri dan melaporkan bagian yang tidak dikenali.

Konflik offline pada item yang sama mengikuti perubahan yang terakhir tiba di server. Item berbeda tidak saling menimpa. Timer disimpan per browser; durasi sesi yang sudah selesai masuk database. Kartu bawaan tetap dikirim bersama frontend sehingga latihan lokal bisa berjalan tanpa database.

## Deployment

```sh
cp .env.example .env
# Isi POSTGRES_PASSWORD dengan nilai panjang yang URL-safe.
docker compose up --build -d
```

Buka http://localhost:8080. Compose menjalankan Postgres, backend, dan Nginx untuk frontend. Migrasi dan seed dijalankan saat backend mulai; Nginx meneruskan `/api/` ke backend dan mendukung app shell. Gunakan akses jaringan privat. PWA, microphone recorder, dan service worker memerlukan HTTPS selain pada localhost. Jangan hapus volume `atha_data` ketika memperbarui aplikasi.

```sh
docker compose exec -T database pg_dump -U atha -d atha -Fc > atha-backup.dump
```

Untuk restore, siapkan database tujuan kosong dan gunakan `pg_restore` terhadap salinan backup. Simpan juga ekspor JSON melalui pengaturan aplikasi.

Dockerfile dan konfigurasi Compose/Nginx sudah disiapkan, tetapi **belum dijalankan di sesi ini karena Docker tidak terpasang**.

## Pemeliharaan konten

Edit materi dalam `frontend/src/data`, kemudian:

```sh
npm run content:export
npm run db:seed
```

Seed memperbarui tabel konten saja; materi/soal yang hilang ditandai retired. Progres pribadi tetap tersimpan. Sumber, label fakta/historis/perkiraan, dan tanggal pemeriksaan mengikuti data sebelumnya; sesi ini tidak memverifikasi ulang informasi penerimaan/beasiswa. Jangan menandai tanggal perkiraan sebagai pengumuman resmi tanpa sumber yang dapat dibaca.

Lihat [laporan verifikasi](VERIFICATION.md) untuk hasil pengujian dan batas cakupan.
