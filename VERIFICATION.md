# Verifikasi — 21 Desember 2026

## Dijalankan

- Production build frontend dan backend.
- Migrasi database yang sudah ada: tidak ada migrasi tertunda.
- Seed konten dua kali pada database lokal: berhasil; data pribadi tidak disentuh oleh seed.
- Delapan tes integrasi API dalam database PostgreSQL sementara: health, idempotensi seed, CRUD/filter/feed penghapusan tugas, header wajib dan validasi input, sinkronisasi resource, rollback batch invalid, SRS + riwayat, ekspor/impor, endpoint konten dan OpenAPI.
- Enam tes frontend: kalender Jakarta dan pergantian tahun, timer pause/resume, SRS, penghapusan sinkronisasi tanpa mengubah catatan lain, migrasi snapshot, pembulatan skor IELTS.
- Empat skenario Chromium: agenda tambah/edit/selesai/hapus, catatan autosave, timer saat navigasi dan refresh, tema setelah refresh; seluruh 32 tujuan sidebar; menu mobile, pencarian, dan lebar halaman; adapter format API untuk catatan, draf, dokumen, bookmark, soal salah, serta unggah perubahan.
- Screenshot Today desktop 1512px dan mobile 390px, tema terang desktop, sidebar mobile, serta Mathematics mobile disimpan di `artifacts/`. Today dan Mathematics mobile tidak memiliki overflow horizontal. Screenshot Today diperiksa secara visual; sidebar tetap dipertahankan.

## Batas cakupan

- Docker/Compose/Nginx belum dieksekusi: Docker tidak tersedia di perangkat.
- Microphone recording, unduh rekaman, install prompt PWA, unduh/unggah JSON dan kalender `.ics` belum diuji melalui perangkat fisik.
- Tes browser menggunakan penyimpanan terisolasi dan mode lokal. API diuji dengan PostgreSQL nyata terpisah; simulasi dua perangkat offline secara bersamaan belum diuji end-to-end dalam sesi ini.
- Tidak ada verifikasi baru atas persyaratan BI/OJK/ETH/UM, jadwal rekrutmen, biaya, beasiswa, atau angka seleksi. Konten lama dan status verifikasinya dipertahankan.
- Rute tetap berbasis hash untuk menjaga tautan lama. Navigasi sidebar mengikuti permintaan terbaru pengguna, menggantikan ketentuan navbar lima halaman pada brief.
- Sebagian besar halaman detail menggunakan struktur konten lama dengan design tokens baru. Belum seluruh halaman detail didesain ulang menjadi bento.
- Code blocks lama masih berupa monospace, belum syntax highlighting penuh. Bank soal terbatas pada 147 soal orisinal. Listening memakai text-to-speech browser. Skor writing/speaking merupakan pencatatan/penilaian diri.
- Timer aktif disimpan per browser, bukan timer lintas perangkat. Sinkronisasi data memakai last-arrival-wins untuk konflik pada item yang sama.
- Lint frontend memiliki peringatan gaya Fast Refresh/purity yang tidak menghalangi build; tidak diklaim bebas peringatan.
