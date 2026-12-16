"""Idempotent management command seeding real SMA Muhammadiyah 2 Surakarta data."""

from __future__ import annotations

from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

from django.conf import settings
from django.core.files.base import ContentFile
from django.core.management.base import BaseCommand

from core.models import Agenda, Berita, Layanan, Pengurus, Profil, Tautan

WIB = ZoneInfo("Asia/Jakarta")
ASSETS_DIR = Path(__file__).resolve().parents[2] / "seed_assets"


def _dt(year: int, month: int, day: int, hour: int = 8, minute: int = 0) -> datetime:
    return datetime(year, month, day, hour, minute, tzinfo=WIB)


def _attach_image(instance, field_name: str, filename: str | None) -> None:
    """Attach seed image only if missing from instance or storage (idempotent)."""
    if not filename:
        return
    asset_path = ASSETS_DIR / filename
    if not asset_path.exists():
        fallback = settings.BASE_DIR.parent / "research" / "images" / filename
        if fallback.exists():
            asset_path = fallback
        else:
            return

    field_file = getattr(instance, field_name)
    if field_file and field_file.name and field_file.storage.exists(field_file.name):
        return

    with asset_path.open("rb") as fh:
        field_file.save(asset_path.name, ContentFile(fh.read()), save=True)


class Command(BaseCommand):
    help = "Mengisi database dengan data riil SMA Muhammadiyah 2 Surakarta (idempoten)."

    def handle(self, *args, **options):
        self._seed_profil()
        self._seed_pengurus()
        self._seed_layanan()
        self._seed_berita()
        self._seed_agenda()
        self._seed_tautan()
        self.stdout.write(
            self.style.SUCCESS(
                "Seed data MUHASKA selesai: Profil=1, Pengurus=7, Layanan=8, "
                "Berita=14 (12 terbit + 2 non-publik), Agenda=9, Tautan=5."
            )
        )

    def _seed_profil(self):
        defaults = {
            "nama": "SMA Muhammadiyah 2 Surakarta",
            "nama_singkat": "MUHASKA",
            "jenis": Profil.JenisChoices.AUM_PENDIDIKAN,
            "organisasi_induk": "Majelis Dikdasmen dan PNF PDM Kota Surakarta",
            "tagline": "Religius, Kreatif, Berkarakter — TUMALUNG (Bersatu, Beramal, Unggul)",
            "tentang": (
                "SMA Muhammadiyah 2 Surakarta (MUHASKA) adalah Amal Usaha Muhammadiyah "
                "bidang pendidikan menengah yang terakreditasi A (NPSN 20327981), "
                "berstatus Sekolah Penggerak, Sekolah Adiwiyata Kota Surakarta, serta "
                "berkomitmen mewujudkan Sekolah Aman dan Nyaman di jantung Kota Solo. "
                "Pembelajaran mengintegrasikan Kurikulum Merdeka dengan tiga program "
                "unggulan: Tahfidzul Qur'an metode Al-Qosimi, Industri Kreatif Digital "
                "& Muhaska Apparel, serta Bimbingan Intensif UTBK/SNBT."
            ),
            "sejarah": (
                "Didirikan pada 12 Juli 1954 atas inisiatif aktivis mahasiswa Universitas "
                "Gadjah Mada Yogyakarta asal Surakarta (Bapak R. Soekarno dan Ibu Siti "
                "Soedarini) dengan nama awal SMA C Muhammadiyah Pasar Beling Surakarta. "
                "Setelah sempat menyelenggarakan KBM sore hari pada 1954–1963, sekolah "
                "resmi menempati gedung milik sendiri di Jl. Yosodipuro No. 95 pada 1 "
                "Januari 1972 dan beralih ke KBM pagi sejak 1 Juli 1979. Piagam Pendirian "
                "Perguruan Muhammadiyah disahkan pada 19 Agustus 1979, memperoleh status "
                "disamakan pada 6 Februari 1985, meraih Akreditasi A sejak 2010, predikat "
                "Sekolah Adiwiyata Kota Surakarta pada 2017, serta melaksanakan program "
                "Revitalisasi Satuan Pendidikan Kemendikdasmen pada 2025–2026. Ikatan "
                "alumninya tergabung dalam IKALINTANG (berdiri 1977), termasuk tokoh "
                "nasional Prof. Dr. H.M. Amien Rais, M.A., Brigjen Pol. Ahmad, dan Karjono."
            ),
            "visi": (
                "Terwujudnya SMA Muhammadiyah 2 Surakarta sebagai lembaga pendidikan yang "
                "Islami, Bertaraf Nasional, Berbudaya, Berkarakter Bangsa, Berdaya Saing "
                "Menuju Era Industri Digital, Berwawasan Global, Berbasis Prestasi dan "
                "Kreatifitas."
            ),
            "misi": "\n".join(
                [
                    "Mewujudkan lembaga pendidikan yang Islami bertaraf Nasional.",
                    "Mengembangkan potensi warga sekolah yang berbudaya dan berkarakter bangsa.",
                    "Berdaya saing menuju era industri digital.",
                    "Berwawasan global berbasis prestasi dan kreativitas.",
                ]
            ),
            "alamat": (
                "Jl. Yosodipuro No. 95, Kel. Mangkubumen, Kec. Banjarsari, "
                "Kota Surakarta, Jawa Tengah 57139"
            ),
            "telepon": "(0271) 718623",
            "email": "smamuh2ska@gmail.com",
            "jam_layanan": "Senin–Jumat, 07.30 – 15.00 WIB (Pembiasaan Pagi: 06.45 – 07.15 WIB)",
            "angka_1_label": "Tahun Berdiri",
            "angka_1_nilai": "1954",
            "angka_2_label": "Akreditasi Sekolah",
            "angka_2_nilai": "A",
            "angka_3_label": "Siswa Aktif",
            "angka_3_nilai": "~270",
        }
        profil = Profil.objects.first()
        if profil is None:
            profil = Profil.objects.create(**defaults)
        else:
            for field, val in defaults.items():
                setattr(profil, field, val)
            profil.save()
        _attach_image(profil, "gambar_utama", "profil-gedung-muhaska.jpg")

    def _seed_pengurus(self):
        rows = [
            {
                "nama": "Hj. Sri Darwati, S.Pd., M.Pd.",
                "jabatan": "Kepala Sekolah",
                "periode": "2012–sekarang",
                "urutan": 1,
                "foto": "kepsek-sri-darwati.jpg",
            },
            {
                "nama": "Dewi Wulandari, S.Pd.",
                "jabatan": "Wakil Kepala Sekolah Bidang Kurikulum",
                "periode": "2022–sekarang",
                "urutan": 2,
                "foto": "waka-kurikulum-dewi-wulandari.jpg",
            },
            {
                "nama": "Suryan Abdul Mujib, S.Pd.",
                "jabatan": "Wakil Kepala Sekolah Bidang Humas & ISMUBA",
                "periode": "2022–sekarang",
                "urutan": 3,
                "foto": "waka-humas-suryan.jpg",
            },
            {
                "nama": "Yainuri Setyanto, S.Pd.",
                "jabatan": "Wakil Kepala Sekolah Bidang Kesiswaan & Ketua SPMB",
                "periode": "2022–sekarang",
                "urutan": 4,
                "foto": None,
            },
            {
                "nama": "Jodi Alatas, S.Pd.",
                "jabatan": "Wakil Kepala Sekolah Bidang Sarana & Prasarana",
                "periode": "2023–sekarang",
                "urutan": 5,
                "foto": None,
            },
            {
                "nama": "Aryani Tri Iswari, S.P.",
                "jabatan": "Bendahara Sekolah",
                "periode": "2025–sekarang",
                "urutan": 6,
                "foto": None,
            },
            {
                "nama": "Judin, S.Pd.I.",
                "jabatan": "Koordinator ISMUBA & Humas Al-Islam",
                "periode": "2022–sekarang",
                "urutan": 7,
                "foto": None,
            },
        ]
        for row in rows:
            foto = row["foto"]
            obj, _ = Pengurus.objects.update_or_create(
                nama=row["nama"],
                defaults={
                    "jabatan": row["jabatan"],
                    "periode": row["periode"],
                    "urutan": row["urutan"],
                },
            )
            _attach_image(obj, "foto", foto)

    def _seed_layanan(self):
        rows = [
            {
                "slug": "program-tahfidzul-quran-metode-al-qosimi",
                "nama": "Program Tahfidzul Qur'an (Metode Al-Qosimi)",
                "ringkasan": (
                    "Pembinaan hafalan Al-Qur'an metode Al-Qosimi bermitra dengan Rumah "
                    "Tahfidz Al-Qosimi Centre lengkap dengan ujian Tasmi' dan Wisuda Tahfidz."
                ),
                "deskripsi": (
                    "Program Tahfidzul Qur'an merupakan program unggulan utama SMA Muhammadiyah 2 "
                    "Surakarta sejak 1 Maret 2023 bekerja sama dengan Rumah Tahfidz Al-Qosimi Centre "
                    "(Ustadz Abu Hurri Al-Qosimi Al-Hafidz). Terintegrasi dalam pembiasaan shalat dhuha "
                    "dan tadarus pagi (06.45–07.15 WIB), pembelajaran berdiferensiasi (Tahsin, Tilawah, "
                    "dan Hafalan), ujian Tasmi' sekali duduk bersama Majelis Dikdasmen PDM Kota Surakarta, "
                    "serta penganugerahan Wisuda Tahfidz tahunan (30 wisudawan pada 2025 dan 29 wisudawan pada 2026)."
                ),
                "urutan": 1,
                "gambar": "tasmi-dikdasmen.jpg",
            },
            {
                "slug": "industri-kreatif-digital-dan-muhaska-apparel",
                "nama": "Industri Kreatif Digital & Muhaska Apparel",
                "ringkasan": (
                    "Kelas kreatif berbasis desain grafis, film pendek, pemrograman Koding/AI, "
                    "serta unit produksi sablon DTF nyata Muhaska Apparel."
                ),
                "deskripsi": (
                    "Program Industri Kreatif Digital (IKD) bekerja sama dengan FKIP UMS dan Sameela "
                    "Web Developer untuk membekali siswa keterampilan desain komunikasi visual, produksi "
                    "video pendek, literasi digital, dan kewirausahaan nyata melalui Muhaska Apparel "
                    "(produksi kaos custom & sablon DTF). Pada TA 2025, sekolah juga mengalokasikan "
                    "BOS Kinerja sebesar Rp 23.994.000 khusus untuk pembelajaran Koding dan Kecerdasan Artifisial (AI)."
                ),
                "urutan": 2,
                "gambar": "muhaska-apparel.jpg",
            },
            {
                "slug": "bimbingan-intensif-utbk-dan-snbt",
                "nama": "Bimbingan Intensif UTBK / SNBT & Perguruan Tinggi",
                "ringkasan": (
                    "Pendampingan masuk Perguruan Tinggi Negeri dan kedinasan secara terstruktur "
                    "sejak kelas X hingga kelas XII."
                ),
                "deskripsi": (
                    "Bimbingan Intensif UTBK/SNBT dan jalur seleksi PTN (SNBP, SNBT, SPAN-PTKIN, "
                    "serta PMDK Kemenkes) dijalankan terprogram bekerja sama dengan psikotes Nuha Solution "
                    "dan platform belajar mitra. Pada kelulusan 2025, dari 63 lulusan tercatat 17 siswa "
                    "lolos ke PTN melalui jalur PMDK Kemenkes, SNBP, dan SPAN-PTKIN."
                ),
                "urutan": 3,
                "gambar": "wisuda-2025.jpg",
            },
            {
                "slug": "masjid-at-taqwa-dan-pembinaan-karakter",
                "nama": "Masjid At-Taqwa & Pembinaan Karakter Islami",
                "ringkasan": (
                    "Pusat ibadah berjamaah, shalat dhuha, kajian keislaman, dan Pesantren Ramadhan "
                    "yang baru direvitalisasi pada Oktober 2026."
                ),
                "deskripsi": (
                    "Masjid At-Taqwa SMA Muhammadiyah 2 Surakarta menjadi pusat pembiasaan akhlak mulia, "
                    "tadarus pagi, peringatan hari besar Islam, dan penyaluran zakat fitrah. "
                    "Fasilitas tempat wudhu dan fasad Masjid At-Taqwa telah direvitalisasi pada September–Oktober "
                    "2026 dengan pemasangan ornamen perawangan GRC Islami hijau-putih dan keramik marmer baru."
                ),
                "urutan": 4,
                "gambar": "masjid-revitalisasi-w16.jpg",
            },
            {
                "slug": "ruang-guru-modern-dan-aula-serbaguna",
                "nama": "Ruang Guru Modern & Aula Serbaguna Lantai 2",
                "ringkasan": (
                    "Ruang kerja pendidik hasil modernisasi Oktober 2026 serta Aula Lantai 2 ber-AC "
                    "untuk seminar, MPLS, dan tryout akbar."
                ),
                "deskripsi": (
                    "Sekolah memiliki Ruang Aula ber-AC di Lantai 2 dengan panggung podium, sistem tata suara, "
                    "etalase piala prestasi, dan karpet sajadah, serta Ruang Guru yang dimodernisasi penuh "
                    "pada Minggu ke-14 Revitalisasi (Oktober 2026) lengkap dengan plafon LED dan kabinet kerja rapi."
                ),
                "urutan": 5,
                "gambar": "ruang-aula-lantai-2.jpg",
            },
            {
                "slug": "e-learning-dan-portal-ujian-cbt-muhaska",
                "nama": "E-Learning, Laboratorium & Portal CBT Muhaska",
                "ringkasan": (
                    "Laboratorium Komputer Lantai 3, Lab Biologi/IPA, WiFi serat optik, dan sistem "
                    "ujian daring MUHASKA CBT (muhaska.com)."
                ),
                "deskripsi": (
                    "Pembelajaran didukung Laboratorium Komputer di Lantai 3, Laboratorium Biologi, Fisika, "
                    "Kimia, Bahasa, Perpustakaan Sekolah, serta portal ujian online berbasis web dan Android "
                    "di https://muhaska.com bersama E-Ujian ISMUBA Majelis Dikdasmen PWM Jawa Tengah."
                ),
                "urutan": 6,
                "gambar": "elearning-cbt.png",
            },
            {
                "slug": "sekolah-adiwiyata-dan-green-house",
                "nama": "Sekolah Adiwiyata & Green House",
                "ringkasan": (
                    "Lingkungan kampus hijau berpredikat Sekolah Adiwiyata Kota Surakarta sejak 2017 "
                    "dengan Green House dan taman vertikal."
                ),
                "deskripsi": (
                    "SMA Muhammadiyah 2 Surakarta meraih penghargaan Sekolah Adiwiyata Tingkat Kota Surakarta "
                    "pada 2017. Lingkungan sekolah seluas 1.666 m² dilengkapi Green House tanaman hias, "
                    "taman vertikal botol ramah lingkungan di koridor Lab Biologi, serta budaya bersih-sehat."
                ),
                "urutan": 7,
                "gambar": "green-house.jpg",
            },
            {
                "slug": "ekstrakurikuler-dan-spmb-beasiswa",
                "nama": "Ekstrakurikuler & Layanan SPMB / Beasiswa",
                "ringkasan": (
                    "12 ekstrakurikuler (IPM, HW, Tapak Suci, Futsal, Robotik, KIR, Muhakustik) "
                    "dan program beasiswa hafalan serta prestasi."
                ),
                "deskripsi": (
                    "Pengembangan bakat siswa difasilitasi lewat PR IPM, Hizbul Wathan Qabilah Penghela, "
                    "Tapak Suci, Futsal PUMA FC, Robotik, Paskibra, KIR, Jurnalistik, Bulutangkis, Seni Tari, "
                    "dan Muhakustik. Tersedia program keringanan Uang Pengembangan hingga 100% bagi peraih "
                    "prestasi nasional, anak yatim piatu, dan penghafal Al-Qur'an > 3 juz."
                ),
                "urutan": 8,
                "gambar": "ekstrakurikuler-fasilitas.jpg",
            },
        ]
        for row in rows:
            gambar = row["gambar"]
            obj, _ = Layanan.objects.update_or_create(
                slug=row["slug"],
                defaults={
                    "nama": row["nama"],
                    "ringkasan": row["ringkasan"],
                    "deskripsi": row["deskripsi"],
                    "urutan": row["urutan"],
                },
            )
            _attach_image(obj, "gambar", gambar)

    def _seed_berita(self):
        articles = [
            {
                "slug": "muhaska-apparel-karya-sablon-dan-kaos-custom-ikd",
                "judul": "Muhaska Apparel Resmi Hadir: Layanan Sablon & Kaos Custom Karya Unit IKD",
                "ringkasan": (
                    "Program unggulan Industri Kreatif Digital (IKD) menghadirkan unit usaha nyata "
                    "Muhaska Apparel dengan layanan sablon DTF dan heat press."
                ),
                "isi": (
                    "Sebagai implementasi nyata Program Unggulan Industri Kreatif Digital (IKD), SMA "
                    "Muhammadiyah 2 Surakarta menghadirkan Muhaska Apparel yang resmi dipublikasikan melalui "
                    "kanal Instagram sekolah (@muhasolo) pada Desember 2026.\n\n"
                    "Unit produksi kreatif ini memadukan pembelajaran desain grafis dengan praktik industri "
                    "sablon digital modern, melatih siswa menghasilkan produk kaos custom berkualitas untuk "
                    "kebutuhan sekolah maupun masyarakat umum."
                ),
                "tanggal_terbit": _dt(2026, 12, 14, 9, 0),
                "status_terbit": Berita.StatusChoices.TERBIT,
                "gambar": "muhaska-apparel.jpg",
            },
            {
                "slug": "tryout-tka-smp-muhammadiyah-surakarta-ruangguru-2026",
                "judul": "Tryout TKA SMP Muhammadiyah Kota Surakarta Sukses Digelar Bersama Ruangguru",
                "ringkasan": (
                    "Siswa SMP Muhammadiyah se-Kota Surakarta mengikuti Tryout TKA sekaligus pengenalan "
                    "program unggulan di kampus Muhaska."
                ),
                "isi": (
                    "SMA Muhammadiyah 2 Surakarta menjadi tuan rumah penyelenggaraan Tryout TKA bagi "
                    "pelajar SMP Muhammadiyah Kota Surakarta (di antaranya SMP Muh 2 dan SMP Muh 8) "
                    "bekerja sama dengan Ruangguru pada 10 Desember 2026.\n\n"
                    "Kegiatan bertempat di ruang kelas dan Aula Lantai 2 kampus Jl. Yosodipuro No. 95 "
                    "sekaligus memperkenalkan jalur SPMB serta tiga program unggulan sekolah kepada peserta."
                ),
                "tanggal_terbit": _dt(2026, 12, 10, 14, 0),
                "status_terbit": Berita.StatusChoices.TERBIT,
                "gambar": "ruang-aula-lantai-2.jpg",
            },
            {
                "slug": "juara-2-bulutangkis-ganda-putra-piala-stim-iii-2026",
                "judul": "Siswa Muhaska Raih Juara 2 Bulutangkis Ganda Putra Piala STIM III 2026",
                "ringkasan": (
                    "Pasangan [nama siswa] (X-2) dan [nama siswa] (XI-1) membawa pulang "
                    "trofi Juara 2 pada kejuaraan tingkat SMA/SMK sederajat di GOR Cemani."
                ),
                "isi": (
                    "Prestasi olahraga kembali ditorehkan siswa SMA Muhammadiyah 2 Surakarta pada akhir "
                    "November 2026. Dalam ajang Piala STIM III Tahun 2026 di GOR Badminton Cemani, pasangan "
                    "[nama siswa] (kelas X-2) dan [nama siswa] (kelas XI-1) sukses meraih "
                    "Juara 2 kategori Bulutangkis Ganda Putra tingkat SMA/SMK sederajat."
                ),
                "tanggal_terbit": _dt(2026, 11, 28, 16, 0),
                "status_terbit": Berita.StatusChoices.TERBIT,
                "gambar": "lemari-piala.jpg",
            },
            {
                "slug": "juara-3-lomba-upacara-milad-114-muhammadiyah-dan-108-hw",
                "judul": "Tim SMA Muhammadiyah 2 Surakarta Raih Juara 3 Lomba Upacara Milad 114 Muhammadiyah",
                "ringkasan": (
                    "Dengan torehan nilai 2530, pasukan upacara MUHASKA mengamankan posisi tiga besar "
                    "dalam peringatan Milad ke-114 Muhammadiyah dan Milad ke-108 Hizbul Wathan."
                ),
                "isi": (
                    "Kedisiplinan dan kekompakan pasukan pengibar serta pelaksana upacara SMA Muhammadiyah 2 "
                    "Surakarta membuahkan hasil membanggakan. Tim MUHASKA meraih Juara 3 Lomba Upacara dalam "
                    "rangka Milad ke-114 Muhammadiyah dan Milad ke-108 Hizbul Wathan dengan perolehan nilai 2530."
                ),
                "tanggal_terbit": _dt(2026, 11, 21, 10, 30),
                "status_terbit": Berita.StatusChoices.TERBIT,
                "gambar": "juara-upacara-milad114.jpg",
            },
            {
                "slug": "revitalisasi-masjid-at-taqwa-minggu-ke-16-selesai-2026",
                "judul": "Revitalisasi Masjid At-Taqwa Minggu ke-16 Rampung dengan Ornamen GRC Islami Baru",
                "ringkasan": (
                    "Wajah baru Masjid At-Taqwa SMA Muhammadiyah 2 Surakarta resmi rampung pada akhir "
                    "Oktober 2026 untuk menunjang ibadah warga sekolah."
                ),
                "isi": (
                    "Pengerjaan tahap Minggu ke-15 dan Minggu ke-16 Revitalisasi Masjid At-Taqwa (Masjid "
                    "MUHASKA) resmi selesai pada Oktober 2026. Fasad masjid kini dilengkapi perawangan GRC "
                    "bermotif geometris Islami berwarna hijau-putih, jendela lengkung baru, serta pencahayaan "
                    "eksterior hangat yang selaras dengan pembaruan tempat wudhu pada Minggu ke-12."
                ),
                "tanggal_terbit": _dt(2026, 10, 26, 13, 0),
                "status_terbit": Berita.StatusChoices.TERBIT,
                "gambar": "masjid-revitalisasi-w16.jpg",
            },
            {
                "slug": "siswi-muhaska-juara-umum-atletik-muhammadiyah-diy-2026",
                "judul": "[nama siswa] Sabet 2 Emas & Piala Juara Umum Atletik Pelajar Muhammadiyah",
                "ringkasan": (
                    "Siswi kelas XI-1 meraih emas pada nomor lari 100 meter dan 400 meter putri tingkat "
                    "DIY dan sekitarnya pada Oktober 2026."
                ),
                "isi": (
                    "Atlet kebanggaan MUHASKA, [nama siswa] (kelas XI-1), menorehkan prestasi gemilang "
                    "dalam Kejuaraan Atletik Pelajar Muhammadiyah se-DIY dan sekitarnya. [nama siswa] menyapu "
                    "bersih 2 medali emas di nomor lari 100 m dan 400 m putri sekaligus dinobatkan sebagai "
                    "Juara Umum Putri."
                ),
                "tanggal_terbit": _dt(2026, 10, 18, 15, 0),
                "status_terbit": Berita.StatusChoices.TERBIT,
                "gambar": "popda-atletik.jpg",
            },
            {
                "slug": "modernisasi-ruang-guru-minggu-ke-14-revitalisasi-2026",
                "judul": "Modernisasi Ruang Guru Minggu ke-14 Diresmikan: Nyaman, Terang dan Tertata",
                "ringkasan": (
                    "Ruang kerja dewan guru SMA Muhammadiyah 2 Surakarta kini dilengkapi plafon drop-ceiling "
                    "LED dan kabinet kayu modern hasil revitalisasi Oktober 2026."
                ),
                "isi": (
                    "Pada Minggu ke-13 hingga ke-14 rangkaian revitalisasi sekolah (Oktober 2026), Ruang Guru "
                    "SMA Muhammadiyah 2 Surakarta selesai dimodernisasi. Plafon drop-ceiling berpencahayaan "
                    "warm light, kabinet arsip kayu minimalis, serta partisi koridor lengkung menghadirkan "
                    "suasana kerja yang lebih produktif bagi 24 guru dan karyawan."
                ),
                "tanggal_terbit": _dt(2026, 10, 12, 11, 0),
                "status_terbit": Berita.StatusChoices.TERBIT,
                "gambar": "ruang-guru-w14.jpg",
            },
            {
                "slug": "transparansi-realisasi-bosp-tahap-1-tahun-2026",
                "judul": "Transparansi Dana BOSP Reguler Tahap 1 Tahun 2026 Terealisasi Rp 146,44 Juta",
                "ringkasan": (
                    "Laporan resmi BOSP periode 1 Januari–30 Juni 2026 mencakup tujuh Standar Nasional "
                    "Pendidikan dan telah dipublikasikan secara terbuka."
                ),
                "isi": (
                    "Sebagai wujud tata kelola keuangan sekolah yang akuntabel, SMA Muhammadiyah 2 Surakarta "
                    "mempublikasikan laporan realisasi Dana BOSP Reguler Tahap 1 Tahun 2026. Dari total "
                    "penerimaan Rp 201.750.000, sebesar Rp 146.446.255 direalisasikan untuk Standar Isi, "
                    "Proses (PPDB & KBM), Tenaga Kependidikan, Sarpras, Pengelolaan, Pembiayaan, serta "
                    "Penilaian Pendidikan (saldo akhir periode Rp 55.303.745)."
                ),
                "tanggal_terbit": _dt(2026, 9, 9, 10, 0),
                "status_terbit": Berita.StatusChoices.TERBIT,
                "gambar": "bosp-banner.jpg",
            },
            {
                "slug": "akhirussanah-dan-wisuda-tahfidz-muhaska-2026",
                "judul": "Akhirussanah Kelas XII & Wisuda Tahfidz 2026: Luluskan 81 Siswa dan 29 Hafidz",
                "ringkasan": (
                    "Prosesi wisuda digelar khidmat di Sahid Jaya Hotel Surakarta dengan pengukuhan "
                    "lulusan kelas XII sekaligus wisudawan program Tahfidz Al-Qosimi."
                ),
                "isi": (
                    "Sebanyak 81 siswa-siswi kelas XII resmi dilepas dalam acara Akhirussanah Tahun 2026 "
                    "pada 6 Mei 2026 di Sahid Jaya Hotel Surakarta. Pada kesempatan yang sama, sebanyak 29 "
                    "siswa-siswi juga dikukuhkan dalam Wisuda Tahfidzul Qur'an metode Al-Qosimi di hadapan "
                    "orang tua dan Majelis Dikdasmen PDM Kota Surakarta."
                ),
                "tanggal_terbit": _dt(2026, 5, 6, 16, 0),
                "status_terbit": Berita.StatusChoices.TERBIT,
                "gambar": "wisuda-2025.jpg",
            },
            {
                "slug": "realisasi-bos-kinerja-2025-pembelajaran-koding-dan-ai",
                "judul": "BOS Kinerja 2025 Rp 45 Juta Fokuskan Penguatan Koding & Kecerdasan Artifisial",
                "ringkasan": (
                    "Dana BOS Kinerja Tahun Anggaran 2025 diserap 100% untuk Pembelajaran Mendalam "
                    "serta pengenalan Koding dan AI di sekolah."
                ),
                "isi": (
                    "Berdasarkan laporan resmi realisasi BOS Kinerja Tahun Anggaran 2025 yang ditandatangani "
                    "Kepala Sekolah Hj. Sri Darwati, S.Pd., M.Pd. dan Bendahara Aryani Tri Iswari, S.P., total "
                    "anggaran Rp 45.000.000 diserap tuntas untuk kegiatan Pembelajaran Mendalam (Rp 21.006.000) "
                    "serta pembelajaran Koding dan Kecerdasan Artifisial / AI (Rp 23.994.000)."
                ),
                "tanggal_terbit": _dt(2026, 1, 5, 9, 30),
                "status_terbit": Berita.StatusChoices.TERBIT,
                "gambar": "boskin-banner.jpg",
            },
            {
                "slug": "proyek-revitalisasi-apbn-kemendikdasmen-2025-rp-647-juta",
                "judul": "Revitalisasi APBN Kemendikdasmen 2025 Senilai Rp 647,29 Juta Perbarui 3 Kelas & Toilet",
                "ringkasan": (
                    "Bantuan pemerintah pusat tahun anggaran 2025 meningkatkan kualitas ruang belajar "
                    "dan sanitasi modern di kompleks Jl. Yosodipuro No. 95."
                ),
                "isi": (
                    "SMA Muhammadiyah 2 Surakarta menerima Program Revitalisasi Satuan Pendidikan dari "
                    "Direktorat SMA Kemendikdasmen RI (APBN 2025) senilai Rp 647.298.000,- dengan durasi "
                    "pekerjaan 120 hari sejak 1 September 2025, meliputi renovasi 3 ruang kelas dan "
                    "pembangunan fasilitas toilet modern."
                ),
                "tanggal_terbit": _dt(2025, 12, 25, 10, 0),
                "status_terbit": Berita.StatusChoices.TERBIT,
                "gambar": "revitalisasi-2025.jpg",
            },
            {
                "slug": "spmb-2025-lampaui-target-99-siswa-baru-tiga-kelas",
                "judul": "SPMB 2025 Lampaui Target: 99 Siswa Baru Resmi Bergabung dalam Tiga Rombel",
                "ringkasan": (
                    "Dari 117 pendaftar awal, SMA Muhammadiyah 2 Surakarta mencatat 99 peserta didik baru "
                    "dan meningkatkan jumlah siswa aktif menjadi sekitar 270 siswa."
                ),
                "isi": (
                    "Penerimaan Peserta Didik Baru (SPMB) Tahun Ajaran 2025/2026 mencatatkan capaian "
                    "menggembirakan dengan 117 pendaftar dan 99 siswa baru yang resmi mengikuti MPLS untuk "
                    "mengisi 3 rombongan belajar. Capaian ini memberi surplus 36 siswa dibandingkan 63 "
                    "lulusan tahun tersebut."
                ),
                "tanggal_terbit": _dt(2025, 8, 22, 11, 0),
                "status_terbit": Berita.StatusChoices.TERBIT,
                "gambar": "mpls-99-siswa.jpg",
            },
            # 2 berita non-publik (untuk menguji rule A2 & /kelola)
            {
                "slug": "persiapan-spmb-gelombang-reguler-2027-2028",
                "judul": "[DRAF] Panduan Lengkap SPMB Gelombang Reguler Tahun Ajaran 2027/2028",
                "ringkasan": (
                    "Draf rilis jadwal pendaftaran jalur reguler, persyaratan berkas, dan kuota beasiswa "
                    "hafalan Al-Qur'an untuk tahun ajaran baru."
                ),
                "isi": (
                    "Dokumen ini masih berstatus DRAF internal panitia SPMB SMA Muhammadiyah 2 Surakarta "
                    "dan tidak boleh tampil pada daftar berita publik ataupun halaman detail publik sampai "
                    "status diubah menjadi Terbit oleh pengurus."
                ),
                "tanggal_terbit": _dt(2026, 12, 15, 8, 0),
                "status_terbit": Berita.StatusChoices.DRAF,
                "gambar": "spmb-gedung-2027.jpg",
            },
            {
                "slug": "pengumuman-hasil-isascom-iv-tahun-2027",
                "judul": "Pengumuman Pemenang ISASCOM IV Tingkat Solo Raya Tahun 2027",
                "ringkasan": (
                    "Rilis terjadwal untuk pengumuman juara lomba keagamaan, olahraga, dan e-sport "
                    "pelajar SMP/MTs se-Solo Raya pada ISASCOM IV 2027."
                ),
                "isi": (
                    "Artikel pengumuman ini dijadwalkan terbit otomatis setelah rangkaian kompetisi "
                    "ISASCOM IV selesai diselenggarakan pada Februari 2027. Selama tanggal terbit berada "
                    "di masa depan, endpoint publik wajib menyembunyikan artikel ini dan mengembalikan 404."
                ),
                "tanggal_terbit": _dt(2027, 2, 20, 10, 0),
                "status_terbit": Berita.StatusChoices.TERBIT,
                "gambar": "isascom-iii.jpg",
            },
        ]
        for row in articles:
            gambar = row["gambar"]
            obj, _ = Berita.objects.update_or_create(
                slug=row["slug"],
                defaults={
                    "judul": row["judul"],
                    "ringkasan": row["ringkasan"],
                    "isi": row["isi"],
                    "tanggal_terbit": row["tanggal_terbit"],
                    "status_terbit": row["status_terbit"],
                },
            )
            _attach_image(obj, "gambar_sampul", gambar)

    def _seed_agenda(self):
        agendas = [
            # Akan datang (2027)
            {
                "nama_kegiatan": "Pembukaan Awal Semester Genap TA 2026/2027 & Apel Pagi",
                "waktu_mulai": _dt(2027, 1, 4, 7, 0),
                "tempat": "Halaman Utama SMA Muhammadiyah 2 Surakarta",
                "keterangan": "Apel awal semester bersama Kepala Sekolah, dewan guru, dan seluruh siswa.",
            },
            {
                "nama_kegiatan": "Pendaftaran SPMB Jalur Reguler TA 2027/2028",
                "waktu_mulai": _dt(2027, 1, 15, 8, 0),
                "tempat": "Sekretariat SPMB Jl. Yosodipuro No. 95 & Portal muhaska.sch.id/ppdb",
                "keterangan": "Pelayanan informasi pendaftaran, tes peminatan, dan pengajuan beasiswa prestasi/tahfidz.",
            },
            {
                "nama_kegiatan": "ISASCOM IV (Islamic & Sport Competitions) Se-Solo Raya 2027",
                "waktu_mulai": _dt(2027, 2, 14, 7, 30),
                "tempat": "Kampus SMA Muhammadiyah 2 Surakarta & Gedung Dakwah Tapak Suci",
                "keterangan": "Kompetisi tahunan lomba murottal, bulu tangkis, dan e-sport bagi pelajar SMP/MTs se-Solo Raya.",
            },
            {
                "nama_kegiatan": "Pesantren Ramadhan & Penyaluran Zakat Fitrah 1448 H",
                "waktu_mulai": _dt(2027, 3, 8, 8, 0),
                "tempat": "Masjid At-Taqwa & Aula Lantai 2 MUHASKA",
                "keterangan": "Kajian keislaman, tadarus, tasmi' Al-Qur'an, dan bakti sosial penyaluran zakat fitrah.",
            },
            # Sudah terlaksana (2026)
            {
                "nama_kegiatan": "Tryout TKA SMP Muhammadiyah Kota Surakarta Bersama Ruangguru",
                "waktu_mulai": _dt(2026, 12, 10, 8, 0),
                "tempat": "Kampus SMA Muhammadiyah 2 Surakarta",
                "keterangan": "Diikuti siswa SMP Muhammadiyah Kota Surakarta termasuk SMP Muh 2 dan SMP Muh 8.",
            },
            {
                "nama_kegiatan": "Pelaksanaan TKA Gelombang 2 Tahun 2026",
                "waktu_mulai": _dt(2026, 11, 2, 7, 30),
                "tempat": "Laboratorium Komputer Lantai 3 MUHASKA",
                "keterangan": "Pelaksanaan evaluasi asesmen berbasis komputer gelombang kedua.",
            },
            {
                "nama_kegiatan": "Matchday Bola Voli Milad ke-114 Muhammadiyah PDM Surakarta",
                "waktu_mulai": _dt(2026, 10, 30, 14, 0),
                "tempat": "GOR Kampus 2 Universitas Muhammadiyah Surakarta",
                "keterangan": "Partisipasi tim guru & keluarga besar MUHASKA dalam turnamen persyarikatan.",
            },
            {
                "nama_kegiatan": "Akhirussanah Kelas XII & Wisuda Tahfidz 2026",
                "waktu_mulai": _dt(2026, 5, 6, 8, 0),
                "tempat": "Sahid Jaya Hotel Surakarta",
                "keterangan": "Pelepasan 81 lulusan kelas XII sekaligus pengukuhan 29 wisudawan program Tahfidz Al-Qosimi.",
            },
            {
                "nama_kegiatan": "Pengajian Isra Mi'raj 1447 H: Shalat On Time, Akhlak Prime",
                "waktu_mulai": _dt(2026, 1, 15, 8, 0),
                "tempat": "Masjid At-Taqwa SMA Muhammadiyah 2 Surakarta",
                "keterangan": "Pembinaan karakter Islami bagi seluruh warga sekolah.",
            },
        ]
        for row in agendas:
            Agenda.objects.update_or_create(
                nama_kegiatan=row["nama_kegiatan"],
                waktu_mulai=row["waktu_mulai"],
                defaults={
                    "tempat": row["tempat"],
                    "keterangan": row["keterangan"],
                },
            )

    def _seed_tautan(self):
        links = [
            {"nama": "PP Muhammadiyah", "url": "https://muhammadiyah.or.id", "urutan": 1},
            {"nama": "PDM Kota Surakarta", "url": "https://muhammadiyahsolo.com", "urutan": 2},
            {"nama": "Majelis Dikdasmen PDM Surakarta", "url": "https://dikdasmenska.com", "urutan": 3},
            {"nama": "Website Resmi SMA Muhammadiyah 2 Surakarta", "url": "https://muhaska.sch.id", "urutan": 4},
            {"nama": "E-Learning & CBT MUHASKA", "url": "https://muhaska.com", "urutan": 5},
        ]
        for row in links:
            Tautan.objects.update_or_create(
                nama=row["nama"],
                defaults={"url": row["url"], "urutan": row["urutan"]},
            )
