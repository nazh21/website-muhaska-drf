# AGENTS.md — Aturan Wajib Pengembangan Website MUHASKA (TIF1336 Tugas 2)

> **Catatan:** File `CLAUDE.md` adalah symlink ke `AGENTS.md`. Setiap agen AI (Antigravity, Claude Code, dll.) dan pengembang WAJIB mematuhi seluruh aturan di dokumen ini tanpa pengecualian untuk meraih **nilai maksimal 100% (Bagian A–E) + Bonus (+15 maks) dengan 0 penalti**.

---

## 1. Identitas Mahasiswa, Objek AUM, Gate Registrasi & Indeks Riset

### A. Identitas Tugas
- **Mata Kuliah:** Pemrograman Web Framework (`TIF1336`) — Tugas 2: Membangun Website PRM/AUM dengan Django REST Framework & Next.js/Vite.
- **Mahasiswa:** Kurniawan Candra Mahardika (`NIM: L200240210`, `l200240210@student.ums.ac.id`) — *(slot anggota #2 hanya diisi jika mendaftarkan rekan di Google Form)*.
- **Objek AUM Resmi:** **SMA Muhammadiyah 2 Surakarta (`MUHASKA`)** — Kategori: **AUM Pendidikan** di bawah Majelis Dikdasmen dan PNF PDM Kota Surakarta.
- **Identitas Sekolah Terverifikasi:**
  - NPSN: `20327981` · NSS: `302036105008`
  - Alamat: `Jl. Yosodipuro No. 95, Kel. Mangkubumen, Kec. Banjarsari, Kota Surakarta, Jawa Tengah 57139`
  - Telepon: `(0271) 718623` · Email Resmi Sekolah: `smamuh2ska@gmail.com`

### B. Gate Registrasi Kelompok (Wajib Diselesaikan Sebelum Submit/Presentasi)
- **Struktur Monorepo Wajib:** Satu repo GitHub berisi `backend/`, `frontend/`, `compose.yaml`, dan `README.md` (dengan lockfile frontend `package-lock.json` / `pnpm-lock.yaml` dan backend `uv.lock` ikut di-commit).
- **Jika Berdua (`2 Mahasiswa`):** Setiap anggota WAJIB commit dari akun GitHub masing-masing secara bertahap (bukan satu commit besar di akhir), cantumkan **tabel kontribusi** di `README.md`, dan keduanya WAJIB berbicara saat presentasi.
- **Gate Registrasi Kelompok:** Komentar pendaftaran di Google Classroom Tugas 2 sudah dikirim pada **7 Desember 2026**, dan pendaftaran kelompok telah dikonfirmasi oleh mahasiswa (`16 Desember 2026`).
- **Jadwal Penting Kelas:**
  - **Ujian Praktek:** Selasa, **22 Desember 2026** (materi: Django, Django DRF APIs, Vite + ReactJS / NextJS vs Vite).
  - **Tenggat & Presentasi Wajib Tugas 2:** **29 Desember 2026** (5 menit presentasi + 5 menit tanya jawab; tidak hadir tanpa alasan sah = nilai Tugas 2 bernilai `0`).

### C. Katalog Referensi Riset (Sumber Kebenaran Tunggal Data & Aset)
Seluruh konten `seed_data`, gambar, tautan, dan fakta sekolah WAJIB diambil dari folder `research/`:
1. [research/profil-sma-muhammadiyah-2-surakarta.md](research/profil-sma-muhammadiyah-2-surakarta.md) — Hub profil utama & navigasi riset.
2. [research/01-profil-identitas-sejarah.md](research/01-profil-identitas-sejarah.md) — Identitas NPSN/NSS, sejarah (1954–2026), visi, misi, jam layanan, & slogan TUMALUNG.
3. [research/02-fasilitas-ruangan-dan-revitalisasi.md](research/02-fasilitas-ruangan-dan-revitalisasi.md) — Fasilitas ruangan, Masjid At-Taqwa, proyek revitalisasi APBN 2025 & 2026.
4. [research/03-pimpinan-guru-tendik-dan-ipm.md](research/03-pimpinan-guru-tendik-dan-ipm.md) — 7 Pimpinan/Manajemen (incl. Bendahara Aryani Tri Iswari, S.P.; catatan mutasi Tarti Harjani ke SMA N 9 per 1 Okt 2026), GTK, & IPM.
5. [research/04-program-ekstrakurikuler-kerjasama-dan-prestasi.md](research/04-program-ekstrakurikuler-kerjasama-dan-prestasi.md) — Program unggulan, ekstrakurikuler, kerjasama, prestasi hingga Okt–Nov 2026, & agenda sekolah.
6. [research/05-dokumen-keuangan-bosp-dan-spmb.md](research/05-dokumen-keuangan-bosp-dan-spmb.md) — Ringkasan realisasi BOSP Tahap 1 2026, BOS Kinerja 2025, BOSP Tahap 2 2025, & informasi SPMB.
7. [research/06-katalog-aset-foto-dan-kepatuhan-privasi.md](research/06-katalog-aset-foto-dan-kepatuhan-privasi.md) — Pemisahan ketat aset `[AMAN_BEBAS_WAJAH_SISWA]` vs terisolasi serta sumber kredit media.
8. [research/07-checklist-100-persen-dan-seed-blueprint.md](research/07-checklist-100-persen-dan-seed-blueprint.md) — Pemetaan eksak `seed_data` idempoten & matriks penilaian 100 poin + bonus +15.
9. [research/instagram-muhasolo-index.md](research/instagram-muhasolo-index.md) — Indeks 63 postingan `@muhasolo` s.d. Desember 2026.

---

## 2. Aturan Wajib Anti-Penalti: Data Riil, Privasi, Surat Tugas, Footer & Reuse Tugas 1

### A. Larangan Data Fiktif & Aturan Kejujuran Data
- **DILARANG** memakai Lorem Ipsum, data fiktif, gambar placeholder acak dari internet, atau mengarang nama pengurus, jabatan, tanggal agenda, nominal anggaran, maupun URL.
- Jika suatu informasi riil tidak tersedia pada sumber terverifikasi di `research/`, tampilkan `"belum tersedia"` atau kosongkan field opsional.
- Seluruh URL pada model `Tautan` wajib diverifikasi dapat diakses (`HTTP 200 OK`) dan memuat `https://muhaska.sch.id`, `https://muhaska.com`, `https://muhammadiyah.or.id`, `https://muhammadiyahsolo.com`, dan `https://dikdasmenska.com`.

### B. Larangan Data Pribadi & Dokumen Sensitif
- **DILARANG KERAS** mengolah, meng-seed, mengunggah, atau meng-commit data pribadi/sensitif ke aplikasi maupun git, termasuk berkas lamaran pelamar kerja (`DATA-LAMARAN-2020.xlsx`), rekap sensitif guru BK (`REKAPGURU-BK.pdf`), NIK, nomor HP pribadi non-publik, atau detail gaji/alamat rumah pribadi.

### C. Kebijakan Foto Kegiatan Sekolah, Privasi Data & Surat Tugas
- Penalti **−10 poin** pada rubrik berlaku bila menampilkan data pribadi tanpa izin atau foto wajah anak/siswa tanpa **persetujuan tertulis** sekolah.
- **Keputusan Pengembang (`16 Desember 2026`) — Website Untuk Ditawarkan ke SMA Muhammadiyah 2 Surakarta:**
  - `seed_data`, galeri, dan berita **diperbolehkan memakai foto kegiatan resmi sekolah** (termasuk `research/images/kegiatan-prestasi/` dan aset IG `@muhasolo` beresolusi baik) agar website layak ditawarkan/dijual secara profesional ke pihak `MUHASKA`.
  - **Pengaman Wajib Sebelum Submit 29 Desember 2026:** Wajib meminta dan mengunggah surat persetujuan tertulis sekolah (`Lampiran B` pada template surat tugas di repo kelas atau konfirmasi resmi pengurus) ke **Google Classroom** — hal ini sekaligus menggugurkan penalti foto siswa dan membuka **Bonus `+5`**.
  - **Aturan Logo Sekolah:** Sesuai ketentuan `README.md`, `research/images/Muhammadiyah.svg` dipakai **tanpa diubah** dengan atribusi `CC BY-SA 4.0`. Logo `MUHASKA` (`research/images/logo/`) hanya diaktifkan di header publik setelah mendapat persetujuan pengurus sekolah (secara bawaan gunakan `Muhammadiyah.svg` agar aman secara rubrik).
- **Aturan Wajib Penyimpanan Surat Tugas & Persetujuan (`Lampiran A` & `Lampiran B`):**
  - Dokumen surat tugas yang sudah diisi/ditandatangani **HANYA boleh diunggah ke Google Classroom**.
  - **DILARANG KERAS** menaruh atau meng-commit salinan surat tugas bertanda tangan maupun dokumen izin pribadi sekolah ke dalam repositori GitHub.

### D. Footer Wajib di Seluruh Halaman Publik
Setiap halaman publik frontend WAJIB menampilkan footer konsisten yang memuat:
1. **Identitas & Tautan Resmi:** Nama, alamat, kontak resmi sekretariat sekolah, dan daftar **Tautan Terkait** dari API.
2. **Disclaimer Resmi Tugas Kuliah (−5 jika tidak ada):** *"Website ini dibuat untuk tugas kuliah Pemrograman Web berbasis Framework, bukan website resmi SMA Muhammadiyah 2 Surakarta"* *(hanya boleh diganti menjadi "Dikembangkan oleh mahasiswa …" jika pengurus menyetujui website secara tertulis untuk bonus +5)*.
3. **Atribusi Logo & Foto Wajib (−5 jika tidak ada):** Cantumkan persis: *"Logo Muhammadiyah: K. H. Siradj Dahlan, vektor oleh Hibensis, via Wikimedia Commons, lisensi CC BY-SA 4.0"* serta kredit sumber foto (`muhaska.sch.id`, `@muhasolo`, YouTube `@smamuhammadiyah2surakartao130`).

### E. Aturan Reuse Kode Tugas 1 & Matriks Penalti Zero-Deduction
- **Reuse Tugas 1:** Kode dari Tugas 1 milik sendiri/kelompok lama boleh dipakai ulang (mis. pola model, admin, seed) selama **dicantumkan jujur di `README.md`** bagian yang dipakai ulang beserta repo sumbernya; kode sama dengan kelompok lain di luar bagian Tugas 1 yang dicantumkan = **nilai 0**.
- **Ringkasan Penalti yang Wajib Dihindari 100%:**
  - `−10`: `SECRET_KEY`, password DB, token, atau kunci storage ada di repo *(termasuk riwayat commit Git)*.
  - `−10`: Data fiktif/karangan atau foto anak/siswa/data pribadi tampil tanpa izin.
  - `−5`: `DEBUG=True` di produksi; tidak ada disclaimer/atribusi footer; atau mendaftarkan domain yang meniru nama/domain resmi sekolah (`*.sch.id` / `*.or.id`) tanpa izin tertulis.
  - `−3`: `CORS_ALLOW_ALL_ORIGINS=True` di produksi.
  - **Nilai `0`:** Domain mati saat penilaian (`Komponen D Domain = 0`), tidak hadir presentasi, atau plagiarisme.

---

## 3. Aturan Wajib Keamanan, Variabel Lingkungan, Storage & Domain Produksi

- **Zero Secrets in Git (−10 jika bocor ke commit/riwayat):** DILARANG keras meng-commit `.env`, `SECRET_KEY`, password database, API key/secret Object Storage, JWT secret, maupun **kredensial akun demo/pengurus (`/kelola`)** di `README.md`, kode sumber, komentar, atau file seed publik (**akun demo staf penilaian dikirim terpisah di Classroom, jangan di-commit**). Sediakan `backend/.env.example` dan `frontend/.env.example` yang lengkap tanpa nilai rahasia.
- **Konfigurasi Environment Backend Wajib (A5):**
  - Wajib mendukung penuh seluruh variabel A5: `SECRET_KEY`, `DEBUG` (`True` lokal, **`False` wajib di produksi**), `ALLOWED_HOSTS`, `CSRF_TRUSTED_ORIGINS` (`https://...` untuk login admin), `CORS_ALLOWED_ORIGINS` (ketat, **DILARANG** `CORS_ALLOW_ALL_ORIGINS = True`), `DATABASE_URL` (`dj-database-url`: kosong → SQLite lokal, terisi → PostgreSQL), dan kunci **Object Storage**.
  - Serializer media/gambar wajib mengembalikan **URL absolut** yang valid baik di lokal, Docker, maupun Object Storage produksi.
- **Anti-Hardcode API URL di Frontend & Batasan SSR/SPA (B3–B4):**
  - **DILARANG** meng-hardcode URL API di kode sumber Frontend. Wajib lewat `NEXT_PUBLIC_API_URL` (+ `API_INTERNAL_URL` khusus SSR Next.js dalam jaringan Docker) atau `VITE_API_URL`, serta dikirim via Docker `build args` saat diperlukan.
  - Next.js wajib memakai **rendering dinamis atau `revalidate`** (agar berita baru tampil tanpa rebuild); Vite SPA wajib punya fallback/rewrite ke `index.html`. Jika API di Vercel, batasi/kompres unggahan gambar `< 4,5 MB`.
- **Autentikasi Token Cross-Domain (Wajib Header `Authorization`, Bukan Cookie):**
  - Karena FE dan BE berada di domain berbeda, autentikasi staf (`is_staff=True`) memakai **`Authorization: Bearer <token>`** (atau `Token <key>`), **bukan cookie session**.
- **Object Storage Permanen di Produksi:**
  - Di environment produksi, seluruh media upload (`MEDIA_ROOT` / unggahan berita, layanan, profil, pengurus) **WAJIB disimpan ke Object Storage permanen** (Cloudflare R2, Supabase Storage S3 via `django-storages`, atau Cloudinary) agar berkas gambar tetap utuh setelah redeploy container/platform.
- **Domain Pribadi HTTPS:**
  - Website Frontend wajib live melalui **domain pribadi dengan HTTPS** (`.my.id` atau `.web.id`, aktif minimal 1 tahun & tetap menyala saat penilaian). **Dilarang** memakai nama/domain yang meniru domain resmi sekolah tanpa izin tertulis.
  - Target wajib tambahan (+2 bonus): Backend API + `/api/docs/` juga aktif pada **subdomain domain pribadi ber-HTTPS** (mis. `api.<domain>.my.id`).

---

## 4. Target Arsitektur Wajib 100% Poin (Bagian A–E) & Target Bonus (+15 Maks)

### A. Backend Django + DRF (Target 30/30 Poin)
1. **Stack & Dependensi (A1):** Python `>= 3.12`, Django `6.x`, Django REST Framework `>= 3.17`, dikelola dengan **`uv`** serta wajib meng-commit **`pyproject.toml`** dan **`uv.lock`**.
2. **7 Model Wajib:** `Profil` (singleton — tepat 1 baris), `Pengurus`, `Layanan`, `Berita`, `Agenda`, `Tautan`, dan `Pesan`.
3. **Endpoint Publik (A2):**
   - `GET /api/profil/` (wajib mengembalikan **satu objek**, bukan list)
   - `GET /api/pengurus/` (urut sesuai `urutan`)
   - `GET /api/layanan/` dan `GET /api/layanan/<slug>/`
   - `GET /api/berita/` (wajib `PageNumberPagination` ukuran **6/halaman**, `SearchFilter` `?search=` pada judul & isi, serta **custom manager/queryset** agar hanya berita berstatus terbit dan `tanggal <= sekarang` yang tampil)
   - `GET /api/berita/<slug>/` (wajib mengembalikan **404** untuk berita berstatus `draf` atau tanggal masa depan)
   - `GET /api/agenda/?waktu=akan-datang` (urut terdekat) dan `?waktu=selesai` (urut terbaru)
   - `GET /api/tautan/`
   - `POST /api/pesan/` (wajib **throttling**, mis. 5 pesan/jam per IP + validasi per field → `201` jika valid / `400` jika tidak valid)
4. **Konsep DRF Wajib (A3):**
   - `ModelSerializer` lengkap dengan `validate_*()`, output URL gambar absolut.
   - `ViewSet` + `Router` + `Custom Permission Class` + throttling pada pengiriman pesan.
   - Generator **slug unik otomatis** ketika ada judul yang sama.
   - Management command **`python manage.py seed_data`** yang **idempoten** dan menyalin seluruh data + gambar bebas wajah siswa sesuai `research/07-checklist-100-persen-dan-seed-blueprint.md` (termasuk 1 profil, 7 pengurus, 8 layanan, **12 berita terbit + 2 berita draf**, agenda terpisah akan datang & selesai, dan 5 tautan).
5. **Auth, Endpoint Kelola, Swagger & Admin (A4–A5):**
   - `POST /api/auth/token/` (+ token refresh JWT).
   - `/api/kelola/berita/` (`multipart/form-data`, CRUD penuh termasuk draf & unggah gambar).
   - `/api/kelola/pesan/` (list & mark-as-read saja; pesan pengunjung tidak boleh diubah isinya).
   - Dokumentasi OpenAPI / Swagger UI aktif di **`/api/docs/`** dan schema di **`/api/schema/`**.
   - **Django Admin lengkap:** `list_display`, `search_fields`, `list_filter`, singleton `Profil` (nonaktifkan tambah & hapus), `prepopulated_fields` untuk slug, `date_hierarchy` pada berita/agenda, `Pesan` read-only untuk isi kiriman, dan judul/header Admin khusus MUHASKA.
6. **Pengujian Otomatis (Wajib Lulus):**
   - Minimal **6 `APITestCase`** (`uv run python manage.py test`) yang mencakup seluruh endpoint publik, pagination 6/hal, penolakan draf di endpoint publik (`404`), pemisahan `?waktu=` agenda, validasi & throttling `POST /api/pesan/`, autentikasi JWT, serta CRUD `/api/kelola/` dan `seed_data`. Seluruh test WAJIB lulus 100%.

### B. Frontend Publik & Dashboard Pengurus (Target 25/25 Poin)
1. **Rute Publik Wajib (B1):**
   - `/` (**Beranda:** hero gambar utama, 3 angka penting, **3 layanan/program teratas**, **3 berita terbaru**, **3 agenda mendatang**)
   - `/profil` (Tentang, sejarah, visi, misi bernomor, dan kartu 7 pengurus: foto, jabatan, periode)
   - `/layanan` dan `/layanan/[slug]`
   - `/berita` (sinkron URL query `?page=&q=`) dan `/berita/[slug]` (**detail berita beserta beberapa berita lainnya**)
   - `/agenda` (dipisahkan jelas antara **Akan Datang** dan **Sudah Selesai**)
   - `/kontak` (alamat, jam layanan, formulir pesan ke `POST /api/pesan/` dengan error API di bawah field terkait + reset form & pesan sukses)
   - **Halaman 404 Custom** untuk rute tidak dikenal maupun slug `/layanan/[slug]` atau `/berita/[slug]` yang tidak ada/masih draf.
2. **Kualitas UI & Integrasi API (B2–B3):**
   - Layout bersama dengan header responsif (desktop & mobile) dan footer wajib, state loading & error jelas pada setiap fetch data, `<title>` dan deskripsi meta dinamis per halaman.
3. **Dashboard Pengurus Terproteksi (B2):**
   - `/masuk` (login pengurus `POST /api/auth/token/`, pesan error jelas jika gagal) dan `/kelola` (proteksi login — redirect ke `/masuk` bila belum terautentikasi).
   - Fitur di `/kelola`: tabel berita (termasuk draf), tambah/ubah/hapus berita dengan `multipart/form-data` upload gambar, daftar pesan masuk dengan penanda belum dibaca + tombol tandai sudah dibaca, dan tombol **keluar**.
   - Wajib mendokumentasikan di `README.md`: **tempat penyimpanan token** (memori / `localStorage` / `sessionStorage`), **risiko keamanan (XSS)**, dan **perilaku saat token kedaluwarsa**.

### C. Docker & Orkestrasi Lokal (Target 10/10 Poin)
File `compose.yaml` harus sukses dijalankan dari folder clone bersih lewat `docker compose up --build`:
1. Service `db`: **`postgres:17`** dengan **`healthcheck`** (`pg_isready`) dan named volume persisten.
2. Service `api`: `backend/Dockerfile` berbasis Python slim + **`uv`** (`uv.lock`), `collectstatic` saat build, dijalankan sebagai **user non-root**, menyajikan static admin via **WhiteNoise**, menjalankan **auto-migrate** sebelum **Gunicorn** (port dari `PORT`, default `8000`), membaca `.env`, serta memiliki named volume persisten untuk `media/`.
3. Service `web`: `frontend/Dockerfile` dengan **multi-stage build** (`output: "standalone"` → `node server.js` untuk Next.js, atau `npm run build` → `nginx` dengan fallback SPA `index.html` untuk Vite), berjalan di port **`3000`**, `depends_on: api`.
4. `.dockerignore` lengkap di backend & frontend (kecualikan `.venv/`, `node_modules/`, `.next/`, `dist/`, `.git/`, `.env`, `db.sqlite3`, `media/`, `staticfiles/`, `__pycache__/`). Uji juga `seed_data` + `createsuperuser`, admin tetap bergaya saat `DEBUG=False`, serta `docker compose down` lalu `up` ulang data DB & gambar unggahan tetap bertahan.

### D. Deployment Produksi & Infrastruktur Cloud (Target 20/20 Poin)
- Database PostgreSQL cloud (Supabase / Neon) terhubung ke backend produksi.
- Object Storage permanen aktif untuk upload media (`/kelola/berita/` diuji upload lalu redeploy).
- Frontend live di domain pribadi ber-HTTPS (`.my.id` / `.web.id`).
- API + `/api/docs/` live ber-HTTPS dengan `DEBUG=False` dan `CORS_ALLOWED_ORIGINS` ketat.
- Dokumentasi konfigurasi DNS (record `A` / `CNAME` / SSL) dicatat lengkap di `README.md`.

### E. Dokumentasi, Video Demo & Presentasi (Target 15/15 Poin)
- **`README.md` lengkap wajib memuat:** nama & NIM anggota, objek PRM/AUM + **tabel sumber data** (`data → sumber → tanggal`), daftar kode Tugas 1 yang dipakai ulang (jika ada), tabel kontribusi (jika berdua), **diagram arsitektur** (`browser → FE → API → database & object storage`), panduan menjalankan lokal (`uv` & Node) maupun Docker, **alasan pemilihan setiap platform** + URL produksi (FE, API, `/api/docs/`), registrar & **tabel record DNS**, rujukan env (`.env.example`) + penjelasan penyimpanan token/XSS, serta catatan akun demo staf dikirim terpisah di Classroom.
- **Video Demo (5–10 menit, YouTube unlisted / Google Drive) wajib memperlihatkan 6 poin:**
  1. Semua halaman publik di domain pribadi (termasuk tampilan responsif layar HP);
  2. Swagger UI `/api/docs/` beserta satu contoh eksekusi request;
  3. Login ke `/kelola`, menambah berita bergambar, lalu tampil di beranda;
  4. Mengirim pesan kontak (termasuk demo error validasi per field), lalu menandainya sudah dibaca di `/kelola`;
  5. Menjalankan `docker compose up --build` dari folder clone bersih;
  6. Pengaturan DNS dan environment variable di dashboard platform (nilai rahasia disamarkan).
- **Slide Presentasi PDF** + **Presentasi wajib di kelas: 29 Desember 2026** *(5 menit presentasi + 5 menit tanya jawab; demo langsung di domain pribadi termasuk `/kelola`, penjelasan arsitektur, pengumpulan data/izin, kendala & solusi; semua anggota wajib bicara jika berdua)*.

### F. Target Bonus Wajib & Opsional (+15 Maks — Pengaman Skor Akhir 100)
1. **`+3` (WAJIB DIIMPLEMENTASIKAN):** Workflow **GitHub Actions** (`.github/workflows/`) yang otomatis menjalankan `uv run python manage.py test` (backend) dan lint/build check (frontend) pada setiap push/PR.
2. **`+2` (WAJIB DIIMPLEMENTASIKAN):** Backend API dan Swagger `/api/docs/` ditaruh pada **subdomain domain pribadi dengan HTTPS** (mis. `api.<domain>.my.id`).
3. **`+5 / +3` (Jika Sekolah Memberi Izin):** Surat persetujuan tertulis bermaterai/cap sekolah (`Lampiran B`, hanya upload ke Classroom).
4. **`+5 / +2` (Opsional Cloud Pribadi):** Deploy ke VPS/VM AWS atau GCP pribadi.
5. **`+3` (Opsional Adopsi Sekolah):** Website diadopsi di domain resmi sekolah.
