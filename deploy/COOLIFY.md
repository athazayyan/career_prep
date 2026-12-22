# Deploy Atha ke Coolify dari satu repository GitHub

## Frontend dan backend sebagai dua Application terpisah (satu repository)

Ini sesuai pilihan terbaru: ada **tiga resource** di environment production, yaitu Application frontend, Application backend, dan PostgreSQL Database yang sudah dibuat. Keduanya memakai repository/branch GitHub yang sama, tetapi Base Directory berbeda. Gunakan build strategy **Dockerfile**, bukan Docker Compose untuk pilihan ini.

| Pengaturan | Backend | Frontend |
|---|---|---|
| Nama resource | atha-backend | atha-frontend |
| Base Directory | `/backend` | `/frontend` |
| Dockerfile Location | `/Dockerfile` | `/Dockerfile` |
| Ports Exposes | `3000` | `80` |
| Domain | Kosong (akses internal) | `https://zayyan.kitakarsa.com` |
| Network Alias | `atha-backend` | Tidak perlu |
| Healthcheck path | `/health` | `/` |

1. Push perubahan `frontend/Dockerfile` dan `frontend/nginx.conf` ke repository yang dipakai Coolify.
2. Pada Application backend yang sudah ada, pilih build strategy Dockerfile dan atur `/backend` sesuai tabel. Tambahkan **Network Aliases** `atha-backend` pada pengaturan Network. Pastikan backend, frontend, dan database berada pada server/destination Docker network yang sama; project/environment yang sama saja belum cukup.
3. Isi environment runtime backend:
   ```env
   DATABASE_URL=<Internal URL PostgreSQL dari Coolify>
   NODE_ENV=production
   HOST=0.0.0.0
   PORT=3000
   FRONTEND_URL=https://zayyan.kitakarsa.com
   APP_TIMEZONE=Asia/Jakarta
   ```
   Ganti placeholder DATABASE_URL dengan connection string sebenarnya pada Coolify. Jangan masukkan ke GitHub. Dockerfile menjalankan migrasi dan seed sebelum server mulai.
4. Deploy backend dan periksa health `/health` melalui Terminal resource (tanpa domain publik):
   ```sh
   node -e "fetch('http://127.0.0.1:3000/health').then(r=>r.text()).then(console.log)"
   ```
5. Buat Application frontend baru dari repository/branch yang sama. Pilih Dockerfile, Base Directory `/frontend`, Dockerfile Location `/Dockerfile`, Ports Exposes `80`. Tambahkan environment **runtime**:
   ```env
   BACKEND_UPSTREAM=http://atha-backend:3000
   ```
   Nginx merender alamat ini saat container mulai. Browser tetap mengakses `/api/` pada domain frontend; tidak perlu `VITE_API_URL`, domain backend, atau port mapping ke VPS.
6. Lepaskan domain `zayyan.kitakarsa.com` dari resource backend, kemudian pasang pada resource frontend dengan internal port 80 dan deploy frontend. Root `/` menampilkan website; `/api/` diteruskan ke backend. Jangan hapus resource database atau volume untuk perpindahan ini.
7. Periksa status Tersinkron dan refresh halaman. Jika Nginx mendapat `502`, gunakan Terminal frontend:
   ```sh
   wget -qO- http://atha-backend:3000/health
   ```
   Jika hostname tidak ditemukan, periksa Network Alias backend dan destination jaringan kedua Application. Jika koneksi ditolak, periksa proses backend dan port 3000. Resolver Docker pada konfigurasi Nginx memperbarui alamat backend setiap 10 detik agar perubahan IP setelah redeploy dapat dipulihkan.

Konfigurasi terpisah ini belum dideploy ke VPS dari sesi lokal. Dua opsi Compose di bawah tetap tersedia bila ingin kembali memakai satu Application berisi frontend/backend.

## Pemeriksaan konfigurasi ketika backend Exited / frontend Restarting

- Jika migrasi, seed dan server sudah berhasil tetapi healthcheck menampilkan `curl: not found` / `wget: not found`, gunakan revisi Dockerfile backend yang menginstal `curl`, lalu build dan deploy commit terbaru. Healthcheck Coolify tetap GET `/health`, port 3000, expected status 200. Jangan memasang curl lewat Terminal container yang sementara karena perubahan itu hilang saat redeploy.
- Atur `NODE_ENV=production` sebagai **runtime only** di Coolify; hapus centang Available at Buildtime. Dockerfile juga memakai `npm ci --include=dev` agar dependency Prisma/TypeScript/Vite tetap tersedia bila variabel production tidak sengaja masuk ke tahap build.
- Jika Base Directory `/backend`, Dockerfile Location harus `/Dockerfile`. Hasil resolved file harus `/backend/Dockerfile`, bukan `/backend/backend/Dockerfile`.
- Frontend memakai port internal 80 dan healthcheck `/`; backend memakai 3000 dan `/health`. Periksa **Ports Exposes** dan port domain/healthcheck secara terpisah, lalu Save changes sebelum deploy.
- Pada backend tambahkan Network Alias `atha-backend`. Frontend menggunakan environment runtime `BACKEND_UPSTREAM=http://atha-backend:3000`.
- Hapus pemetaan domain/path `/api/v1` pada resource backend bila memakai proxy frontend pada panduan di atas. Backend sudah mempunyai prefix `/api/v1`; middleware StripPrefix pada route publik akan membuang prefix yang dibutuhkannya. Kelola ini lewat Domains agar label yang dikelola Coolify diperbarui otomatis.
- Pre/Post deployment dibiarkan kosong: Dockerfile backend sudah menjalankan migrasi dan seed. Bila `php artisan migrate` benar-benar terisi sebagai nilai, hapus. Jika hanya placeholder abu-abu, kolomnya sudah kosong.
- Image registry dan Custom Docker options tidak membutuhkan nilai contoh seperti `ghcr.io/your-org/your-app` atau `--cap-add SYS_ADMIN`. Bila hanya placeholder, tidak ada konfigurasi yang perlu dihapus.
- Pastikan revisi Dockerfile frontend yang menggunakan `/etc/nginx/templates/default.conf.template` sudah di-commit dan di-push, bukan hanya tersimpan lokal. Config proxy statis lama tidak sesuai untuk dua Application terpisah.
- Status Restarting saja belum membuktikan penyebabnya. Ambil pesan galat dari **Runtime Logs frontend**; galat build/path Dockerfile dibaca dari **Deployment Logs backend**. Hindari membagikan environment/connection string/password saat menyalin log.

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
