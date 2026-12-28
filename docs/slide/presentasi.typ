#let hijau = rgb("#074d29")
#let emas = rgb("#b8862b")
#set page(width: 33.87cm, height: 19.05cm, margin: (x: 2cm, y: 1.6cm), fill: rgb("#faf8f2"),
  footer: context [#set text(12pt, fill: rgb("#46594f")); Tugas 2 TIF1336 #h(1fr) #counter(page).display()])
#set text(font: ("Plus Jakarta Sans", "Noto Sans", "Liberation Sans"), size: 20pt, fill: rgb("#14221b"), lang: "id")
#set list(spacing: 0.9em, marker: text(fill: emas)[•])
#show heading: set text(fill: hijau, size: 32pt)
#show heading: set block(below: 1em)
#set table(stroke: 0.6pt + rgb("#cfdad2"), inset: 9pt, fill: (_, y) => if y == 0 { rgb("#ebf5ee") })

#grid(columns: (1fr, 1.15fr), gutter: 1.2cm, align: horizon,
  [#text(38pt, weight: "bold", fill: hijau)[Website SMA Muhammadiyah 2 Surakarta]
   #v(.4em) Django REST Framework dan Next.js
   #v(1em) Kurniawan Candra Mahardika \ L200240210
   #v(1em) #text(17pt, fill: emas, weight: "bold")[muhaska.cardey.my.id]],
  image("beranda.jpg", width: 100%))
#pagebreak()
= Objek dan data
- AUM pendidikan di bawah Majelis Dikdasmen dan PNF PDM Kota Surakarta, berdiri 1954
- Data diambil dari muhaska.sch.id, Instagram \@muhasolo, kanal YouTube sekolah, dan laporan BOSP
- Sumber dan tanggal pengambilan setiap data tercatat di README
- Data yang tidak ditemukan ditulis "belum tersedia", misalnya foto lima pimpinan
- Foto dan nama siswa tidak ditampilkan karena belum ada izin tertulis sekolah
#pagebreak()
= Arsitektur
#table(columns: (auto, 1fr, 1fr), align: left,
  [*Bagian*], [*Teknologi dan layanan*], [*Tugasnya*],
  [Frontend], [Next.js 16 di Amazon EC2], [Merender halaman di server, dashboard di browser],
  [API], [Django 6 dan DRF di Amazon EC2], [REST API, Swagger, panel admin],
  [Database], [PostgreSQL di Neon], [Konten, akun, pesan, hitungan throttle],
  [Media], [Amazon S3], [Gambar unggahan, bucket privat],
  [Domain], [cardey.my.id, DNS di Azure], [Record A ke Elastic IP, HTTPS oleh Caddy])
#v(.6em) Server, gambar, dan database berada di region Singapura agar jaraknya dekat dengan pengguna.
#pagebreak()
= Backend
- Tujuh model, ViewSet dan Router, serializer dengan validasi per field
- Manager khusus menyaring berita: draf dan berita bertanggal masa depan menghasilkan 404
- Kirim pesan dibatasi 5 kali per jam per IP
- Endpoint kelola hanya untuk staf: tanpa token 401, bukan staf 403
- 17 test berjalan otomatis di GitHub Actions setiap push
#pagebreak()
= Frontend
#grid(columns: (1fr, 6.2cm), gutter: 1.2cm,
  [- Sembilan halaman publik, responsif untuk HP
   - Kata kunci dan nomor halaman berita tersimpan di URL
   - Error validasi API tampil di bawah field terkait
   - Dashboard: kelola berita dan gambar, baca pesan
   - Token JWT disimpan di localStorage. Risikonya XSS, jadi semua konten dirender sebagai teks dan token akses hanya berlaku 60 menit],
  image("hp.jpg", height: 13cm))
#pagebreak()
= Demo langsung
+ Buka beranda, cari berita, lalu pindah halaman
+ Kirim pesan yang salah, lihat errornya, lalu kirim yang benar
+ Masuk ke dashboard dan tandai pesan sudah dibaca
+ Tambah berita bergambar, lalu lihat di beranda
+ Jalankan satu request di Swagger
#pagebreak()
= Kendala dan solusi
#table(columns: (1fr, 1.2fr), align: left,
  [*Kendala*], [*Solusi*],
  [Domain dibekukan registrar karena kontak belum diverifikasi], [Verifikasi kontak di Rumahweb. URL Vercel dipakai sebagai cadangan],
  [Beberapa foto sumber memuat wajah siswa], [Diganti foto gedung, fasilitas, dan kegiatan guru],
  [Hitungan throttle berbeda di setiap instance API], [Hitungan disimpan di tabel cache PostgreSQL],
  [Gambar hilang saat redeploy], [Gambar disimpan di object storage, bukan di server])
