# Deploy Atha ke Coolify dari satu repository GitHub

## Jika PostgreSQL sudah dibuat sebagai resource Coolify

Gunakan **dua resource**: satu Application Compose (frontend + backend) dan satu PostgreSQL Database. Repository GitHub tetap satu.

1. Push file `compose.coolify.external-db.yaml` beserta source frontend/backend.
2. Buka Application → pilih build strategy Docker Compose, Base Directory `/`, Docker Compose Location `/compose.coolify.external-db.yaml`. Save lalu reload Compose dari Git.
3. Pastikan Application dan PostgreSQL berada pada server serta destination yang sama. Di Advanced → Docker compose → Predefined network aktifkan **Connect to predefined network** agar aplikasi bisa mengakses database terpisah.
4. Di Environment Variables Application, isi `DATABASE_URL` dengan **Internal URL** PostgreSQL dari Coolify, dan `FRONTEND_URL=https://zayyan.kitakarsa.com`. Jangan simpan password atau connection string ke repository. Variabel `POSTGRES_PASSWORD` pada Application tidak digunakan oleh varian ini.
5. Di Domains, pilih service **frontend** dengan port internal **80**. Gunakan `https://zayyan.kitakarsa.com:80` jika form Coolify memakai format URL dengan port; alamat publik tetap `https://zayyan.kitakarsa.com`. Lepaskan domain yang sama dari backend. Backend tidak memerlukan domain terpisah: Nginx frontend meneruskan `/api/` ke backend melalui jaringan Compose.
6. Deploy dan periksa Runtime Logs tiap container. Backend menjalankan migrasi dan seed pada database dari `DATABASE_URL`; gunakan database khusus aplikasi ini dan ambil backup sebelum menghubungkan database yang sudah berisi data.
7. Jika domain menampilkan `{"error":"Tidak ada endpoint GET /"}`, request mencapai backend API, bukan halaman frontend. Periksa pilihan service domain dan pastikan Compose benar-benar membangun kedua container. Jangan menambahkan route HTML palsu pada backend.
8. Jika muncul galat DNS database, periksa destination/network serta hostname dari Internal URL. Jika Nginx melaporkan `host not found in upstream`, periksa nama/alias backend pada Compose hasil render Coolify; service names dapat diberi prefix oleh Coolify.

Varian ini tidak membuat database atau volume database baru, dan tidak menghapus database resource yang sudah ada. Jangan menghapus database/volume lama hanya untuk mengganti target koneksi aplikasi.

## Jika ingin PostgreSQL berada di dalam Compose

Frontend dan backend tetap berada dalam satu repository (monorepo). Coolify memakai `compose.coolify.yaml` untuk membangun frontend dan backend, menarik image PostgreSQL, serta membuat volume data persisten.

1. Buat repository GitHub private dan unggah isi root proyek, termasuk `frontend/`, `backend/`, dan `compose.coolify.yaml`. Jangan unggah `.env`, `node_modules`, hasil build, atau backup pribadi. `.gitignore` sudah mengecualikan `.env` dan dependency/build.
2. Di Coolify buka Project → environment tujuan → New resource → sumber GitHub. Hubungkan GitHub App atau deploy key bila repository private, lalu pilih repository dan branch.
3. Pilih build strategy **Docker Compose**, Base Directory `/`, dan Docker Compose Location `/compose.coolify.yaml`. Save lalu muat/reload Compose dari repository.
4. Di Environment Variables isi `POSTGRES_PASSWORD` dengan password panjang berkarakter URL-safe (contoh: hex acak), serta `FRONTEND_URL=https://atha.example.com` sesuai domain sendiri, tanpa path atau trailing slash. DATABASE_URL sudah dirangkai di Compose; tidak perlu memakai localhost atau alamat database laptop.
5. Arahkan DNS A subdomain ke IPv4 VPS. Pasang domain HTTPS hanya pada service `frontend` dengan port internal `80`. UI Coolify tertentu meminta `https://atha.example.com:80`: suffix menunjukkan port container, sedangkan akses pengguna tetap `https://atha.example.com` melalui port HTTPS normal. Jangan berikan domain pada `backend` atau `database`.
6. Pilih Deploy dan baca deployment/runtime logs. Backend menjalankan migrasi lalu seed sebelum server mulai. Database memiliki volume `atha_data`; jangan menghapusnya saat redeploy.
7. Buka aplikasi, periksa status Tersinkron, tambah satu tugas, refresh, lalu pastikan tugas tetap ada. `/health` pada domain frontend meneruskan pemeriksaan database backend.
8. Untuk pembaruan, push commit berikutnya dan pilih Redeploy; aktifkan auto deploy/webhook bila diinginkan.

Aplikasi tidak memiliki login, dan satu workspace digunakan semua pengunjung yang dapat mengaksesnya. Pertahankan akses privat melalui jaringan privat/VPN atau lapisan akses pada reverse proxy sebelum mengekspos domain ke internet. Repository private hanya membatasi akses kode di GitHub, bukan akses aplikasi yang sudah dideploy.

Progress database/browser di laptop tidak ikut pindah melalui GitHub. Ekspor JSON dari aplikasi lokal, simpan backup, kemudian impor melalui Settings → Backup & Restore di aplikasi VPS. Periksa data sebelum memakai VPS sebagai workspace utama. File impor JSON dan dump database tidak perlu dimasukkan ke repository.

File ini disiapkan berdasarkan dokumentasi Coolify: https://coolify.io/docs/applications/builds/docker-compose . Deployment ke VPS belum dilakukan atau diuji dari sesi ini.
