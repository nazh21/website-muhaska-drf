"""Menyusun presentasi.html. Jalankan: python3 buat.py, lalu ke-pptx.py."""
def box(x, y, w, h, fill="#ffffff", line="#dbe4dd", r=14, extra=""):
    border = f"border:1px solid {line};" if line else ""
    return f'<div class="b" style="left:{x}px;top:{y}px;width:{w}px;height:{h}px;background:{fill};{border}border-radius:{r}px;{extra}"></div>'
def t(x, y, w, text, size=20, color="#14221b", bold=False, align="left", lh=1.4):
    return (f'<div class="t" style="left:{x}px;top:{y}px;width:{w}px;font-size:{size}px;color:{color};'
            f'font-weight:{700 if bold else 400};text-align:{align};line-height:{round(size*lh)}px">{text}</div>')
def img(x, y, w, h, src):
    return f'<img src="{src}" style="left:{x}px;top:{y}px;width:{w}px;height:{h}px">'
G, E, M, K = "#074d29", "#b8862b", "#4d6156", "#faf8f2"
def judul(label, teks):
    return box(64, 50, 46, 5, E, None, 2) + t(64, 66, 700, label, 15, E, True) + t(64, 90, 1150, teks, 36, G, True, lh=1.25)
def poin(x, y, w, items, jarak, size=20):
    return "".join(box(x, y + i*jarak + 10, 9, 9, E, None, 5) + t(x+24, y + i*jarak, w-24, s, size) for i, s in enumerate(items))

slides = []
def slide(isi, catatan, bg=K):
    n = len(slides) + 1
    kaki = "" if n == 1 or bg == G else t(64, 676, 500, "Tugas 2 TIF1336 · MUHASKA", 13, M) + t(1116, 676, 100, str(n), 13, M, align="right")
    slides.append(f'<section style="background:{bg}">{isi}{kaki}<aside>{catatan}</aside></section>')

slide(box(0, 0, 560, 720, G, None, 0)
  + t(64, 150, 440, "TUGAS 2 · PEMROGRAMAN WEB FRAMEWORK", 14, "#e8c46a", True)
  + t(64, 190, 440, "Website SMA Muhammadiyah 2 Surakarta", 46, "#ffffff", True, lh=1.18)
  + t(64, 390, 440, "Django REST Framework + Next.js", 20, "#d7e6dc")
  + t(64, 520, 440, "Kurniawan Candra Mahardika", 22, "#ffffff", True)
  + t(64, 554, 440, "L200240210 · Teknik Informatika UMS", 17, "#d7e6dc")
  + box(604, 160, 632, 368, "#ffffff", "#dbe4dd", 12) + img(612, 168, 616, 352, "beranda.jpg")
  + t(604, 552, 632, "muhaska.cardey.my.id", 24, G, True, "center"),
  "[0:00–0:20] Assalamu'alaikum. Saya Kurniawan Candra Mahardika, L200240210. Saya membuat website SMA Muhammadiyah 2 Surakarta dengan Django REST Framework di backend dan Next.js di frontend. Website-nya sudah online di muhaska.cardey.my.id.")

slide(judul("OBJEK DAN DATA", "AUM pendidikan, data dari sumber yang sudah dipublikasikan")
  + box(64, 178, 560, 462)
  + t(92, 200, 500, "Cara mengumpulkan data", 22, G, True)
  + poin(92, 252, 510, ["muhaska.sch.id: profil, sejarah, visi, misi, pimpinan",
                        "Instagram @muhasolo dan YouTube sekolah: berita, agenda, foto",
                        "Dokumen BOSP dan informasi SPMB",
                        "Sumber dan tanggal tiap data dicatat di README",
                        "Yang tidak ditemukan ditulis “belum tersedia”"], 72, 19)
  + box(656, 178, 560, 462)
  + t(684, 200, 500, "Privasi dan izin", 22, G, True)
  + poin(684, 252, 510, ["Sekolah berdiri 1954, di bawah Majelis Dikdasmen dan PNF PDM Kota Surakarta",
                         "Foto dan nama siswa tidak ditampilkan",
                         "Footer: tugas kuliah, bukan website resmi sekolah",
                         "Permintaan persetujuan dikirim 28 Desember ke Waka Humas, belum ada balasan"], 86, 19),
  "[0:20–1:00] Objeknya AUM pendidikan. Semua data dari sumber yang sudah dipublikasikan sekolah, dan sumber serta tanggalnya saya catat di README. Kalau datanya tidak ada, saya tulis belum tersedia, tidak dikarang. Foto dan nama siswa tidak saya tampilkan karena belum ada izin tertulis. Permintaan persetujuan sudah saya kirim ke Waka Humas dan belum dibalas. (Kalau sudah dibalas, ganti kalimat terakhir ini.)")

langkah = ["Beranda, cari berita, pindah halaman", "Kirim pesan salah: error muncul per field", "Kirim pesan yang benar", "Masuk dashboard, tandai pesan dibaca", "Tambah berita bergambar, lihat di beranda", "Satu request di Swagger"]
slide(judul("DEMO LANGSUNG", "muhaska.cardey.my.id")
  + "".join(box(64, 184+i*74, 38, 38, G, None, 19) + t(64, 190+i*74, 38, str(i+1), 18, "#ffffff", True, "center") + t(120, 190+i*74, 420, s, 19) for i, s in enumerate(langkah))
  + box(566, 178, 650, 436) + img(574, 186, 634, 420, "kelola.jpg"),
  "[1:00–2:45] Pindah ke browser dan jalankan enam langkah ini. Sebut sambil klik: pencarian dan nomor halaman tersimpan di URL; error di bawah field berasal dari API; dashboard hanya bisa dibuka setelah login; berita baru langsung tampil tanpa build ulang.")

def node(x, y, w, judul_, sub, fill="#ffffff", warna="#14221b"):
    return box(x, y, w, 92, fill, "#c9d8cd", 12) + t(x+8, y+18, w-16, judul_, 20, warna, True, "center") + t(x+8, y+52, w-16, sub, 14, "#e3efe7" if fill == G else M, False, "center")
slide(judul("ARSITEKTUR", "Satu server EC2, database dan gambar terpisah")
  + box(322, 190, 560, 420, "#eef5f0", "#9cbca8", 16) + t(342, 204, 520, "Amazon EC2 t3.small · Singapura · Docker Compose", 14, G, True)
  + node(64, 330, 190, "Browser", "pengunjung dan pengurus")
  + node(356, 330, 190, "Caddy", "HTTPS otomatis", G, "#ffffff")
  + node(646, 242, 206, "Next.js 16", "muhaska.cardey.my.id")
  + node(646, 462, 206, "Django 6 + DRF", "api.muhaska.cardey.my.id")
  + node(990, 372, 226, "PostgreSQL", "Neon")
  + node(990, 500, 226, "Amazon S3", "gambar, bucket privat")
  + t(258, 362, 94, "HTTPS →", 15, G, True, "center") + t(556, 300, 82, "↗", 30, G, True, "center") + t(556, 440, 82, "↘", 30, G, True, "center")
  + t(656, 388, 200, "↓ SSR lewat jaringan internal", 14, M, False, "center")
  + t(892, 430, 90, "SQL →", 15, G, True, "center") + t(892, 530, 90, "S3 →", 15, G, True, "center")
  + t(64, 632, 1150, "DNS cardey.my.id di Azure DNS: record A untuk kedua subdomain ke Elastic IP. Domain terdaftar di Rumahweb.", 15, M),
  "[2:45–3:25] Browser masuk lewat Caddy yang mengurus HTTPS. Permintaan website ke Next.js, permintaan API ke Django. Saat merender di server, Next.js memanggil API lewat jaringan internal Docker. Django menyimpan data di PostgreSQL Neon dan gambar di Amazon S3.")

baris = [("Amazon EC2", "Server di akun sendiri, Dockerfile yang sama dengan lokal, tidak tidur"), ("Caddy", "Sertifikat Let's Encrypt terbit dan diperpanjang otomatis"),
         ("Neon PostgreSQL", "Database terkelola dengan TLS, satu region dengan server"), ("Amazon S3", "Gambar tetap ada setelah redeploy"), ("Vercel", "Versi cadangan kalau server bermasalah")]
slide(judul("PLATFORM", "Alasan memilih")
  + "".join(box(64, 182+i*92, 1152, 76) + t(92, 207+i*92, 260, a, 21, G, True) + t(380, 208+i*92, 810, b, 19) for i, (a, b) in enumerate(baris)),
  "[3:25–3:45] EC2 saya pilih karena server sendiri dan memakai Dockerfile yang sama seperti di laptop. Database tetap di Neon, gambar di S3 supaya tidak hilang saat deploy ulang.")

kartu = [("Data", "Tujuh model: Profil, Pengurus, Layanan, Berita, Agenda, Tautan, Pesan"), ("Publikasi", "Manager khusus: draf dan berita bertanggal masa depan menghasilkan 404"),
         ("Akses", "Kelola hanya untuk staf: tanpa token 401, bukan staf 403"), ("Anti-spam", "Kirim pesan maksimal 5 kali per jam per IP"),
         ("Token", "JWT di localStorage, akses 60 menit. Risiko XSS, konten dirender sebagai teks"), ("Pengujian", "17 test di GitHub Actions dan 16 cek di server produksi")]
slide(judul("BACKEND DAN KEAMANAN", "Django REST Framework")
  + "".join(box(64+(i%3)*390, 184+(i//3)*232, 372, 212) + t(88+(i%3)*390, 208+(i//3)*232, 324, a, 21, G, True) + t(88+(i%3)*390, 252+(i//3)*232, 324, b, 18) for i, (a, b) in enumerate(kartu)),
  "[3:45–4:20] Ada tujuh model. Berita draf tidak bisa diakses publik karena disaring manager khusus. Endpoint kelola memakai permission staf. Pengiriman pesan dibatasi lima kali per jam. Tokennya JWT di localStorage; risikonya XSS, jadi konten tidak pernah dirender sebagai HTML.")

kendala = [("Domain dibekukan registrar", "Verifikasi kontak pemilik di Rumahweb"), ("Foto sumber memuat wajah siswa", "Diganti foto gedung, fasilitas, dan kegiatan guru"),
           ("Batas kirim pesan beda di tiap proses server", "Hitungan disimpan di tabel cache PostgreSQL"), ("Pindah server tanpa merusak website", "Uji di subdomain sementara, baru pindahkan DNS")]
slide(judul("KENDALA", "Kendala dan cara mengatasinya")
  + "".join(box(64, 184+i*116, 556, 96, "#fbf3df", "#ecd9a8") + t(88, 217+i*116, 508, a, 20, "#14221b", True) + t(628, 214+i*116, 40, "→", 26, E, True, "center")
            + box(676, 184+i*116, 540, 96) + t(700, 217+i*116, 492, b, 19) for i, (a, b) in enumerate(kendala)),
  "[4:20–4:50] Kendala terbesar: domain saya sempat dibekukan karena kontak belum diverifikasi. Setelah diverifikasi, domain aktif lagi. Saat pindah server, saya uji dulu di subdomain sementara supaya website tidak mati.")

slide(box(0, 0, 1280, 720, G, None, 0)
  + t(90, 190, 700, "Terima kasih", 56, "#ffffff", True, lh=1.2) + t(90, 278, 700, "Silakan tanya jawab.", 24, "#d7e6dc")
  + t(90, 420, 760, "muhaska.cardey.my.id", 24, "#e8c46a", True) + t(90, 462, 760, "api.muhaska.cardey.my.id/api/docs/", 24, "#e8c46a", True)
  + box(900, 110, 290, 520, "#ffffff", None, 18) + img(910, 120, 270, 500, "hp.jpg"),
  "[4:50–5:00] Sekian, terima kasih. Wassalamu'alaikum.", G)

css = """@page{size:1280px 720px;margin:0}*{margin:0;padding:0;box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{font-family:Arial,'Liberation Sans',sans-serif}section{position:relative;width:1280px;height:720px;overflow:hidden;page-break-after:always}
.b,.t,img{position:absolute}img{object-fit:cover;object-position:top}aside{display:none}"""
open("presentasi.html", "w").write(f'<!doctype html><html lang="id"><meta charset="utf-8"><title>Presentasi MUHASKA</title><style>{css}</style><body>{"".join(slides)}</body></html>')
print(len(slides), "slide")
