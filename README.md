# Website Portal SMA Muhammadiyah 2 Surakarta (`MUHASKA`) — TIF1336 Tugas 2

Website tugas kuliah (bukan situs resmi sekolah) yang memuat profil sekolah, jajaran pimpinan, program unggulan, berita & prestasi, agenda kegiatan, tautan Muhammadiyah, layanan kontak masyarakat, serta dashboard pengelolaan pengurus (`MUHASKA`) berbasis arsitektur terpisah **Django REST Framework (Backend API)** dan **Next.js App Router (Frontend)**.

---

**Video demo (5 menit 43 detik):** https://drive.google.com/file/d/1wJRBeH2B7mT4oWvxC4qA8_rwBWopc_gA/view

## 1. Identitas Pengembang & Objek AUM

| Keterangan | Detail |
|---|---|
| **Mata Kuliah** | Pemrograman Web berbasis Framework (`TIF1336`) — Tugas 2 |
| **Mahasiswa** | 1. Kurniawan Candra Mahardika (`NIM: L200240210`)<br>2. Nabil Zhafif Al Rasyad (`NIM: L200240221`) |
| **Objek AUM** | **SMA Muhammadiyah 2 Surakarta (`MUHASKA`)** |
| **Jenis** | AUM Pendidikan (`NPSN: 20327981` · `NSS: 302036105008`) |
| **Wilayah** | Jl. Yosodipuro No. 95, Kel. Mangkubumen, Kec. Banjarsari, Kota Surakarta, Jawa Tengah 57139 |
| **Organisasi Induk** | Majelis Dikdasmen dan Pendidikan Nonformal (PNF) PDM Kota Surakarta |
| **Penggunaan Ulang Kode Tugas 1** | Tidak ada (dibangun *greenfield* dari awal khusus arsitektur DRF + Next.js Tugas 2) |

---

## 2. Tabel Sumber Data Riil & Atribusi Media

Seluruh konten profil, susunan pimpinan, layanan/program, berita, agenda, anggaran BOSP/BOSKIN, dan dokumentasi visual di dalam `backend/core/management/commands/seed_data.py` diambil dari sumber terverifikasi pada **16 Desember 2026**:

| Data / Konten | Sumber Asal | Tanggal Diambil | Catatan / Izin |
|---|---|---|---|
| Profil, Sejarah (1954–2026), Visi & Misi, Kontak, Jam Layanan | `https://muhaska.sch.id/profil/`, `data-sekolah/`, `home/` | 16 Des 2026 | Publikasi resmi sekolah |
| Jajaran Pimpinan & Dewan Guru (7 Pengurus Utama & GTK) | `https://muhaska.sch.id`, Laporan BOSP 2025–2026, `@muhasolo` | 16 Des 2026 | Publikasi resmi sekolah *(foto pribadi tidak tersedia dikosongkan)* |
| Realisasi Dana BOSP Tahap 1 2026, BOSKIN 2025, BOSP Tahap 2 2025 | Dokumen PDF resmi bertanda tangan Kepsek Hj. Sri Darwati & Bendahara Aryani Tri Iswari (`muhaska.sch.id`) | 16 Des 2026 | Dokumen transparansi publik sekolah |
| Data Program Unggulan, Ekskul, SPMB & Biaya Masuk | `muhaska.sch.id/ppdb/`, Brosur PPDB, `@muhasolo` | 16 Des 2026 | Publikasi resmi sekolah |
| Dokumentasi Revitalisasi 2025–2026 (Masjid At-Taqwa, Ruang Guru, 3 Kelas) | YouTube resmi `@smamuhammadiyah2surakartao130` (`TknPdNPD2yE`, `8Rd7aminfks`, `jyWEGFxDDD8`) | 16 Des 2026 | Kanal YouTube resmi sekolah |
| Berita Prestasi & Agenda Kegiatan 2025–2027 | `muhaska.sch.id`, Instagram `@muhasolo`, `muhammadiyahsolo.com` | 16 Des 2026 | Berita yang sudah dipublikasikan sekolah; foto dan nama siswa **tidak** ditampilkan karena belum ada izin tertulis |
| Logo Persyarikatan Muhammadiyah (`Muhammadiyah.svg`) | Wikimedia Commons (`File:Muhammadiyah.svg`) | 16 Des 2026 | Dipakai utuh tanpa diubah · Lisensi `CC BY-SA 4.0` |

> **Atribusi Wajib:** Logo Muhammadiyah: K. H. Siradj Dahlan, vektor oleh Hibensis, via Wikimedia Commons, lisensi CC BY-SA 4.0. Dokumentasi visual lain bersumber dari portal resmi `muhaska.sch.id`, `@muhasolo`, dan `@smamuhammadiyah2surakartao130`.

---

## 3. Arsitektur Sistem

```mermaid
flowchart LR
    U["Browser pengguna"] -->|"HTTPS 443"| C["Caddy<br/>TLS otomatis"]
    subgraph EC2["Amazon EC2 t3.small (Singapura), Docker Compose"]
        C -->|"muhaska.cardey.my.id"| FE["Frontend Next.js 16"]
        C -->|"api.muhaska.cardey.my.id<br/>Bearer JWT dari /kelola"| API["API Django 6 + DRF"]
        FE -->|"SSR: GET /api/..."| API
    end
    API -->|"SQL (TLS)"| DB[("PostgreSQL<br/>Neon")]
    API -->|"Simpan gambar"| S3[("Amazon S3<br/>bucket privat")]
    U -->|"Gambar lewat URL bertanda tangan"| S3
```

### Struktur Direktori Monorepo
```text
.
├── backend/              # Proyek Django 6.1 + DRF 3.18 + uv (pyproject.toml, uv.lock, Dockerfile)
├── frontend/             # Proyek Next.js 16 App Router + TypeScript + Tailwind v4 (Dockerfile)
├── .github/workflows/    # GitHub Actions CI: uv test backend + pnpm lint & build frontend
├── compose.yaml          # Orkestrasi db (postgres:17), api (Gunicorn non-root), web (port 3000)
└── README.md
```

---

## 4. Fitur Utama yang Diimplementasikan

### Backend REST API (`backend/`)
- **7 Model Data:** `Profil` (singleton — 1 baris), `Pengurus`, `Layanan`, `Berita` (slug unik otomatis + status `draf`/`terbit` + custom manager `Berita.published`), `Agenda`, `Pesan`, dan `Tautan`.
- **Endpoint Publik (`/api/`):** `GET /api/profil/` (objek tunggal), `/pengurus/`, `/layanan/`, `/layanan/<slug>/`, `/berita/` (pagination **6/halaman** + `?search=` + filter terbit & tanggal `<= now`), `/berita/<slug>/` (`404` untuk draf/masa depan), `/agenda/?waktu=akan-datang|selesai`, `/tautan/`, serta `POST /api/pesan/` (**throttling 5/jam/IP** + validasi per field).
- **Auth & Kelola Staf (`is_staff=True` + Custom Permission `IsStaffManager`):**
  - `POST /api/auth/token/`, `POST /api/auth/token/refresh/`, `GET /api/auth/me/`
  - `/api/kelola/berita/` (CRUD penuh termasuk draf & upload `multipart/form-data`)
  - `/api/kelola/pesan/` (`GET` + `PATCH` tandai dibaca; isi pesan pengunjung tidak dapat diubah)
- **OpenAPI / Swagger & Django Admin:** Aktif di `/api/docs/`, `/api/schema/`, dan `/admin/` (`Profil` singleton, `prepopulated_fields`, `date_hierarchy`, `Pesan` read-only, header `"Admin Website SMA Muhammadiyah 2 Surakarta (MUHASKA)"`).
- **Pengujian Otomatis:** 7 kelas `APITestCase` (17 test) di `backend/core/tests/test_api.py` mencakup semua endpoint publik, paginasi 6/hal, blokir draf/masa depan (`404`), agenda filter, validasi & throttle pesan (`429`), auth `401`/`403`/`201`, multipart upload, collision slug, singleton profil, Swagger, dan idempotensi `seed_data`.

### Frontend Next.js (`frontend/`)
- **Halaman Publik:** `/`, `/profil`, `/layanan`, `/layanan/[slug]`, `/berita` (sinkron URL `?page=&q=`), `/berita/[slug]` (+ *Berita Lainnya*), `/agenda` (terpisah *Akan Datang* & *Sudah Terlaksana*), `/kontak` (error validasi di bawah field terkait), serta halaman **404 custom** (`not-found.tsx`).
- **Dashboard Pengurus:** `/masuk` dan `/kelola` terproteksi login untuk membuat/mengubah/menghapus berita bergambar dan menandai pesan masuk sudah dibaca.
- **Footer Wajib Konsisten:** Menampilkan identitas sekolah, tautan API dinamis, disclaimer tugas kuliah, dan atribusi CC BY-SA 4.0 `Muhammadiyah.svg` di seluruh halaman.

---

## 5. Penyimpanan Token Autentikasi, Risiko XSS & Kedaluwarsa Token

Karena Frontend dan Backend berjalan pada domain yang berbeda (*cross-origin*), autentikasi dashboard `/kelola` menggunakan **JWT (`djangorestframework-simplejwt`)** yang dikirim pada header HTTP `Authorization: Bearer <access_token>` (bukan cookie session).

1. **Lokasi Penyimpanan Token:** Token `access` dan `refresh` disimpan di `localStorage` (`frontend/src/lib/auth.ts`: `muhaska_access_token`, `muhaska_refresh_token`) agar sesi pengurus tetap bertahan saat tab di-refresh selama berada di `/kelola`.
2. **Risiko Keamanan (XSS) & Mitigasi:** Token di `localStorage` dapat dibaca oleh JavaScript pada origin yang sama jika terjadi celah *Cross-Site Scripting* (XSS). Mitigasi yang diterapkan:
   - Seluruh tampilan konten artikel/pesan di React dirender sebagai teks murni tanpa `dangerouslySetInnerHTML`.
   - Lifetime `access_token` dibatasi singkat (**60 menit**).
   - Kebijakan `CORS_ALLOWED_ORIGINS` ketat hanya mengizinkan domain frontend terdaftar (`CORS_ALLOW_ALL_ORIGINS = False`).
3. **Saat Token Kedaluwarsa:** Ketika request ke `/api/kelola/*` mengembalikan status `401 Unauthorized`, helper `authFetch()` di `frontend/src/lib/auth.ts` otomatis mencoba menukar `refresh_token` sekali ke `POST /api/auth/token/refresh/`. Jika `refresh_token` juga sudah kedaluwarsa atau tidak valid, seluruh token di `localStorage` dihapus dan pengguna otomatis diarahkan ke `/masuk?expired=1` untuk login ulang.

---

## 6. Cara Menjalankan di Laptop (Lokal)

### A. Backend (Django + `uv`)
```bash
cd backend
cp .env.example .env      # Sesuaikan jika perlu; default DEBUG=True memakai SQLite
uv sync
uv run python manage.py migrate
uv run python manage.py seed_data
uv run python manage.py createsuperuser   # Buat akun pengurus (is_staff=True) secara lokal
uv run python manage.py test -v 2
uv run python manage.py runserver 8000
```
API berjalan di `http://localhost:8000/api/` dan dokumentasi Swagger di `http://localhost:8000/api/docs/`.

### B. Frontend (Next.js + `pnpm`)
```bash
cd frontend
cp .env.example .env.local   # Pastikan NEXT_PUBLIC_API_URL=http://localhost:8000
pnpm install
pnpm run dev
```
Frontend berjalan di `http://localhost:3000`.

---

## 7. Cara Menjalankan dengan Docker (`compose.yaml`)

Dari root repositori hasil clone bersih (tanpa perlu konfigurasi `.env` manual):
```bash
docker compose up --build
```
Setelah seluruh service sehat (`db`, `api`, `web`):
```bash
docker compose exec api uv run python manage.py seed_data
docker compose exec api uv run python manage.py createsuperuser
```
- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:8000/api/`
- Swagger UI: `http://localhost:8000/api/docs/`
- Django Admin (`DEBUG=False` + WhiteNoise): `http://localhost:8000/admin/`

> Named volume `muhaska_postgres_data` dan `muhaska_media_data` menjaga seluruh data database maupun gambar unggahan tetap tersimpan setelah `docker compose down` diikuti `docker compose up`.

---

## 8. Environment Variables & Deployment Produksi

- Rujukan lengkap variabel ada di [`backend/.env.example`](backend/.env.example) (`SECRET_KEY`, `DEBUG`, `ALLOWED_HOSTS`, `CSRF_TRUSTED_ORIGINS`, `CORS_ALLOWED_ORIGINS`, `DATABASE_URL`, kunci `AWS_*` Object Storage) dan [`frontend/.env.example`](frontend/.env.example) (`NEXT_PUBLIC_API_URL`, `API_INTERNAL_URL`).
- **Keamanan:** File `.env`, rahasia produksi, maupun **akun demo staf untuk penilaian tidak pernah di-commit** ke GitHub (akun demo untuk dosen disampaikan terpisah lewat Google Classroom).

### URL Produksi dan Alasan Pemilihan Platform

| Komponen | URL / Layanan | Alasan pemilihan |
|---|---|---|
| **Frontend** | https://muhaska.cardey.my.id | Berjalan di EC2 akun AWS sendiri dengan `frontend/Dockerfile` yang sama seperti di lokal |
| **Backend API** | https://api.muhaska.cardey.my.id/api/profil/ | Berjalan di EC2 yang sama dengan `backend/Dockerfile`; tidak "tidur" seperti layanan gratis serverless |
| **Swagger UI** | https://api.muhaska.cardey.my.id/api/docs/ | Bagian dari API |
| **HTTPS** | Caddy di EC2 | Sertifikat kedua domain utama (`muhaska.cardey.my.id` dan `api.muhaska.cardey.my.id`) diterbitkan **Let's Encrypt** dan diperpanjang otomatis. Sertifikat AWS (ACM) tidak dipakai: akun AWS gratis tidak mengizinkan sertifikatnya diekspor ke EC2 |
| **Database** | Neon PostgreSQL (Singapura) | PostgreSQL terkelola dengan TLS, satu region dengan server |
| **Media** | Amazon S3, bucket privat `muhaska-media-854401990327` | Gambar tetap ada setelah redeploy, disajikan lewat URL bertanda tangan. Aplikasi memakai pengguna IAM yang hanya boleh mengakses bucket ini |
| **Cadangan** | https://muhaska-web.vercel.app dan https://muhaska-api.vercel.app | Deploy sebelumnya di Vercel, dipakai kalau EC2 bermasalah (memakai database yang sama, gambar di object storage Neon). Alamat `*.vercel.app` ini memakai sertifikat **Google Trust Services** bawaan Vercel, dan bukan URL utama penilaian |

### Cara Deploy ke EC2

Berkas deploy ada di [`deploy/aws/`](deploy/aws). Server: Ubuntu 24.04 dengan Docker, port `80`/`443` terbuka, SSH hanya dari jaringan pengembang. Rahasia disimpan di `deploy/aws/.env` pada server (tidak di-commit), berisi variabel backend ditambah `SITE_HOST` dan `API_HOST`.

```bash
# di server, dari folder repo
docker compose -f deploy/aws/compose.yaml --env-file deploy/aws/.env up -d --build
```

Migrasi database berjalan otomatis saat container API dijalankan.

### Domain dan Record DNS

- **Registrar:** Rumahweb Indonesia
- **Domain:** `cardey.my.id` (terdaftar 9 Desember 2026, berlaku sampai 9 Desember 2027)
- **Pengelola DNS:** Azure DNS (nameserver `ns1-01.azure-dns.com` sampai `ns4-01.azure-dns.info`)

| Host | Tipe | Target | Keterangan |
|---|---|---|---|
| `muhaska` | `A` | `52.76.206.133` | Frontend, Elastic IP milik EC2, TLS dari Caddy |
| `api.muhaska` | `A` | `52.76.206.133` | API, Elastic IP yang sama, TLS dari Caddy |

---

**Catatan repo publik:** berkas riset mentah (`research/`: foto dan dokumen sekolah) tidak disertakan karena memuat wajah dan nama siswa yang belum berizin tertulis. Sumber setiap data tercantum pada tabel sumber data di atas.
