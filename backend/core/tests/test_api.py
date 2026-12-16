"""Comprehensive APITestCase suite covering TIF1336 Tugas 2 Bagian A1–A5."""

from __future__ import annotations

import io
import shutil
import tempfile
from datetime import timedelta

from django.contrib.auth.models import User
from django.core.cache import cache
from django.core.exceptions import ValidationError
from django.core.files.uploadedfile import SimpleUploadedFile
from django.core.management import call_command
from django.test import override_settings
from django.utils import timezone
from PIL import Image
from rest_framework import status
from rest_framework.test import APITestCase

from core.models import Agenda, Berita, Layanan, Pengurus, Pesan, Profil, Tautan


def _make_test_image(name: str = "sampel.jpg") -> SimpleUploadedFile:
    buf = io.BytesIO()
    Image.new("RGB", (120, 80), color=(15, 107, 62)).save(buf, format="JPEG")
    buf.seek(0)
    return SimpleUploadedFile(name, buf.read(), content_type="image/jpeg")


class BaseMuhaskaTestCase(APITestCase):
    """Ensure isolated temporary MEDIA_ROOT and clean throttle cache per test."""

    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        cls._tmp_media = tempfile.mkdtemp(prefix="muhaska_test_media_")
        cls._media_override = override_settings(MEDIA_ROOT=cls._tmp_media)
        cls._media_override.enable()

    @classmethod
    def tearDownClass(cls):
        cls._media_override.disable()
        shutil.rmtree(cls._tmp_media, ignore_errors=True)
        super().tearDownClass()

    def setUp(self):
        super().setUp()
        cache.clear()

    def tearDown(self):
        cache.clear()
        super().tearDown()


class PublicEndpointsSmokeTest(BaseMuhaskaTestCase):
    """Verify all A2 public endpoints return 200 and expected JSON shapes."""

    def setUp(self):
        super().setUp()
        self.profil = Profil.objects.create(
            nama="SMA Muhammadiyah 2 Surakarta",
            nama_singkat="MUHASKA",
            jenis=Profil.JenisChoices.AUM_PENDIDIKAN,
            organisasi_induk="Majelis Dikdasmen PDM Surakarta",
            tagline="Religius, Kreatif, Berkarakter",
            tentang="Profil singkat sekolah.",
            sejarah="Berdiri 1954.",
            visi="Visi sekolah.",
            misi="Misi 1\nMisi 2",
            alamat="Jl. Yosodipuro No. 95, Surakarta",
            telepon="(0271) 718623",
            email="smamuh2ska@gmail.com",
            jam_layanan="Senin-Jumat 07.30-15.00 WIB",
            gambar_utama=_make_test_image("hero.jpg"),
            angka_1_label="Berdiri",
            angka_1_nilai="1954",
            angka_2_label="Akreditasi",
            angka_2_nilai="A",
            angka_3_label="Siswa",
            angka_3_nilai="270",
        )
        Pengurus.objects.create(
            nama="Hj. Sri Darwati",
            jabatan="Kepala Sekolah",
            periode="2012-sekarang",
            urutan=1,
        )
        self.layanan = Layanan.objects.create(
            nama="Program Tahfidz Al-Qosimi",
            ringkasan="Hafalan Al-Qur'an metode Al-Qosimi.",
            deskripsi="Deskripsi lengkap program tahfidz sekolah.",
            urutan=1,
        )
        self.berita = Berita.objects.create(
            judul="Kegiatan MPLS Muhaska",
            ringkasan="MPLS diikuti siswa baru dengan semangat.",
            isi="Isi berita lengkap mengenai kegiatan MPLS di kampus Muhaska.",
            tanggal_terbit=timezone.now() - timedelta(days=1),
            status_terbit=Berita.StatusChoices.TERBIT,
        )
        Agenda.objects.create(
            nama_kegiatan="Rapat Komite",
            waktu_mulai=timezone.now() + timedelta(days=5),
            tempat="Aula Lt. 2",
        )
        Tautan.objects.create(
            nama="PP Muhammadiyah",
            url="https://muhammadiyah.or.id",
            urutan=1,
        )

    def test_all_public_get_endpoints_return_200(self):
        for url in (
            "/api/profil/",
            "/api/pengurus/",
            "/api/layanan/",
            f"/api/layanan/{self.layanan.slug}/",
            "/api/berita/",
            f"/api/berita/{self.berita.slug}/",
            "/api/agenda/",
            "/api/tautan/",
            "/api/health/",
        ):
            res = self.client.get(url)
            self.assertEqual(res.status_code, status.HTTP_200_OK, f"Gagal di {url}")

    def test_profil_returns_single_object_with_absolute_media_url(self):
        res = self.client.get("/api/profil/")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertIsInstance(res.data, dict)
        self.assertEqual(res.data["nama_singkat"], "MUHASKA")
        self.assertEqual(len(res.data["tiga_angka_penting"]), 3)
        self.assertTrue(res.data["gambar_utama"].startswith("http://"))

    def test_invalid_layanan_slug_returns_404(self):
        res = self.client.get("/api/layanan/tidak-pernah-ada/")
        self.assertEqual(res.status_code, status.HTTP_404_NOT_FOUND)


class BeritaVisibilityAndPaginationTest(BaseMuhaskaTestCase):
    """Verify 6/page pagination, search, and strict 404 on draft/future news."""

    def setUp(self):
        super().setUp()
        now = timezone.now()
        for idx in range(1, 9):
            Berita.objects.create(
                judul=f"Kabar Muhaska Nomor {idx}",
                ringkasan=f"Ringkasan kabar sekolah ke-{idx}.",
                isi=(
                    f"Isi artikel ke-{idx} mengenai kegiatan resmi MUHASKA."
                    + (" UnikKataKunciRobotik" if idx == 7 else "")
                ),
                tanggal_terbit=now - timedelta(days=idx),
                status_terbit=Berita.StatusChoices.TERBIT,
            )
        self.draft = Berita.objects.create(
            judul="Rancangan Rahasia Internal",
            ringkasan="Belum terbit untuk publik.",
            isi="Konten draf yang belum dipublikasikan kepada umum.",
            tanggal_terbit=now - timedelta(hours=1),
            status_terbit=Berita.StatusChoices.DRAF,
        )
        self.future = Berita.objects.create(
            judul="Berita Masa Depan Terjadwal",
            ringkasan="Akan terbit pekan depan.",
            isi="Konten terjadwal untuk tanggal publikasi mendatang.",
            tanggal_terbit=now + timedelta(days=7),
            status_terbit=Berita.StatusChoices.TERBIT,
        )

    def test_pagination_six_per_page_excludes_draft_and_future(self):
        page1 = self.client.get("/api/berita/")
        self.assertEqual(page1.status_code, status.HTTP_200_OK)
        self.assertEqual(page1.data["count"], 8)
        self.assertEqual(len(page1.data["results"]), 6)

        page2 = self.client.get("/api/berita/?page=2")
        self.assertEqual(page2.status_code, status.HTTP_200_OK)
        self.assertEqual(len(page2.data["results"]), 2)

        all_slugs = {
            item["slug"] for item in page1.data["results"] + page2.data["results"]
        }
        self.assertNotIn(self.draft.slug, all_slugs)
        self.assertNotIn(self.future.slug, all_slugs)

    def test_draft_and_future_detail_return_404(self):
        self.assertEqual(
            self.client.get(f"/api/berita/{self.draft.slug}/").status_code,
            status.HTTP_404_NOT_FOUND,
        )
        self.assertEqual(
            self.client.get(f"/api/berita/{self.future.slug}/").status_code,
            status.HTTP_404_NOT_FOUND,
        )

    def test_berita_search_filter(self):
        res = self.client.get("/api/berita/?search=UnikKataKunciRobotik")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data["count"], 1)
        self.assertEqual(res.data["results"][0]["judul"], "Kabar Muhaska Nomor 7")


class AgendaFilterTest(BaseMuhaskaTestCase):
    """Verify ?waktu=akan-datang and ?waktu=selesai split and ordering."""

    def setUp(self):
        super().setUp()
        now = timezone.now()
        self.past_older = Agenda.objects.create(
            nama_kegiatan="Agenda Lama",
            waktu_mulai=now - timedelta(days=10),
            tempat="Lapangan",
        )
        self.past_newer = Agenda.objects.create(
            nama_kegiatan="Agenda Baru Selesai",
            waktu_mulai=now - timedelta(days=2),
            tempat="Aula",
        )
        self.upcoming_soon = Agenda.objects.create(
            nama_kegiatan="Agenda Terdekat",
            waktu_mulai=now + timedelta(days=3),
            tempat="Masjid At-Taqwa",
        )
        self.upcoming_later = Agenda.objects.create(
            nama_kegiatan="Agenda Jauh",
            waktu_mulai=now + timedelta(days=20),
            tempat="Kampus 2",
        )

    def test_upcoming_and_completed_filters(self):
        upcoming = self.client.get("/api/agenda/?waktu=akan-datang")
        self.assertEqual(upcoming.status_code, status.HTTP_200_OK)
        self.assertEqual(
            [a["nama_kegiatan"] for a in upcoming.data],
            ["Agenda Terdekat", "Agenda Jauh"],
        )

        completed = self.client.get("/api/agenda/?waktu=selesai")
        self.assertEqual(completed.status_code, status.HTTP_200_OK)
        self.assertEqual(
            [a["nama_kegiatan"] for a in completed.data],
            ["Agenda Baru Selesai", "Agenda Lama"],
        )


class PesanValidationAndThrottleTest(BaseMuhaskaTestCase):
    """Verify contact message validation (201 vs 400) and rate throttling (429)."""

    def test_valid_pesan_creates_record_201(self):
        payload = {
            "nama": "Ahmad Fauzi",
            "email": "fauzi@example.com",
            "subjek": "Informasi SPMB",
            "pesan": "Mohon informasi jadwal pendaftaran gelombang reguler dan syarat berkasnya.",
        }
        res = self.client.post("/api/pesan/", payload, format="json")
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Pesan.objects.count(), 1)
        self.assertFalse(Pesan.objects.first().sudah_dibaca)

    def test_invalid_pesan_returns_400_field_errors(self):
        res = self.client.post(
            "/api/pesan/",
            {"nama": "A", "email": "bukan-email", "subjek": "Hi", "pesan": "Terlalu pendek"},
            format="json",
        )
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)
        for field in ("nama", "email", "subjek", "pesan"):
            self.assertIn(field, res.data)

    def test_pesan_endpoint_is_throttled_after_five_requests(self):
        payload = {
            "nama": "Budi Santoso",
            "email": "budi@example.com",
            "subjek": "Tanya Program Tahfidz",
            "pesan": "Apakah program tahfidz terbuka untuk siswa baru kelas sepuluh tahun ajaran baru?",
        }
        for _ in range(5):
            r = self.client.post("/api/pesan/", payload, format="json")
            self.assertEqual(r.status_code, status.HTTP_201_CREATED)

        throttled = self.client.post("/api/pesan/", payload, format="json")
        self.assertEqual(throttled.status_code, status.HTTP_429_TOO_MANY_REQUESTS)


class KelolaAuthAndPermissionsTest(BaseMuhaskaTestCase):
    """Verify JWT auth, 401/403 permissions, multipart upload, and pesan mark-read."""

    def setUp(self):
        super().setUp()
        self.regular_user = User.objects.create_user(
            username="siswa_biasa", password="PasswordKuat123!", is_staff=False
        )
        self.staff_user = User.objects.create_user(
            username="pengurus_muhaska", password="PasswordStaf123!", is_staff=True
        )
        self.pesan = Pesan.objects.create(
            nama="Orang Tua Siswa",
            email="ortu@example.com",
            subjek="Tanya Biaya Seragam",
            pesan="Selamat siang, mohon info rincian perlengkapan daftar ulang siswa putra.",
        )

    def _obtain_access_token(self, username: str, password: str) -> str:
        res = self.client.post(
            "/api/auth/token/",
            {"username": username, "password": password},
            format="json",
        )
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        return res.data["access"]

    def test_anonymous_cannot_access_kelola(self):
        self.assertEqual(
            self.client.get("/api/kelola/berita/").status_code,
            status.HTTP_401_UNAUTHORIZED,
        )
        self.assertEqual(
            self.client.post("/api/kelola/berita/", {}, format="json").status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_non_staff_user_gets_403_on_kelola(self):
        token = self._obtain_access_token("siswa_biasa", "PasswordKuat123!")
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")
        self.assertEqual(
            self.client.get("/api/kelola/berita/").status_code,
            status.HTTP_403_FORBIDDEN,
        )
        self.assertEqual(
            self.client.post("/api/kelola/berita/", {}, format="json").status_code,
            status.HTTP_403_FORBIDDEN,
        )

    def test_staff_can_upload_berita_and_mark_pesan_read(self):
        token = self._obtain_access_token("pengurus_muhaska", "PasswordStaf123!")
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")

        create_res = self.client.post(
            "/api/kelola/berita/",
            {
                "judul": "Berita Baru Dari Dashboard",
                "ringkasan": "Ringkasan berita unggahan multipart staf sekolah.",
                "isi": "Isi lengkap artikel berita yang diunggah langsung dari halaman kelola.",
                "status_terbit": "draf",
                "gambar_sampul": _make_test_image("berita-baru.jpg"),
            },
            format="multipart",
        )
        self.assertEqual(create_res.status_code, status.HTTP_201_CREATED)
        self.assertTrue(create_res.data["gambar_sampul"].startswith("http://"))

        # Draf tetap tidak muncul di publik sampai diterbitkan
        self.assertEqual(
            self.client.get(f"/api/berita/{create_res.data['slug']}/").status_code,
            status.HTTP_404_NOT_FOUND,
        )

        # Mark pesan read & memastikan isi pesan tidak dapat diedit/hapus via endpoint
        patch_res = self.client.patch(
            f"/api/kelola/pesan/{self.pesan.id}/",
            {"sudah_dibaca": True, "pesan": "Teks palsu"},
            format="json",
        )
        self.assertEqual(patch_res.status_code, status.HTTP_200_OK)
        self.pesan.refresh_from_db()
        self.assertTrue(self.pesan.sudah_dibaca)
        self.assertIn("rincian perlengkapan", self.pesan.pesan)

        self.assertEqual(
            self.client.delete(f"/api/kelola/pesan/{self.pesan.id}/").status_code,
            status.HTTP_405_METHOD_NOT_ALLOWED,
        )


class SlugCollisionAndSingletonProfilTest(BaseMuhaskaTestCase):
    """Verify unique auto-slug generation on duplicate titles & Profil singleton."""

    def test_duplicate_judul_generates_unique_slugs(self):
        b1 = Berita.objects.create(
            judul="Rapat Pleno Sekolah",
            ringkasan="Ringkasan rapat pleno pertama.",
            isi="Isi berita rapat pleno pertama untuk sekolah.",
            status_terbit=Berita.StatusChoices.TERBIT,
        )
        b2 = Berita.objects.create(
            judul="Rapat Pleno Sekolah",
            ringkasan="Ringkasan rapat pleno kedua.",
            isi="Isi berita rapat pleno kedua dengan judul yang sama persis.",
            status_terbit=Berita.StatusChoices.TERBIT,
        )
        self.assertEqual(b1.slug, "rapat-pleno-sekolah")
        self.assertEqual(b2.slug, "rapat-pleno-sekolah-2")

    def test_profil_singleton_blocks_second_row(self):
        Profil.objects.create(
            nama="AUM Pertama",
            nama_singkat="AUM1",
            jenis=Profil.JenisChoices.AUM_PENDIDIKAN,
            organisasi_induk="PDM",
            tagline="Tagline",
            tentang="Tentang",
            sejarah="Sejarah",
            visi="Visi",
            misi="Misi",
            alamat="Alamat",
            telepon="0271",
            email="a@example.com",
            angka_1_label="L1",
            angka_1_nilai="1",
            angka_2_label="L2",
            angka_2_nilai="2",
            angka_3_label="L3",
            angka_3_nilai="3",
        )
        with self.assertRaises(ValidationError):
            Profil.objects.create(
                nama="AUM Kedua",
                nama_singkat="AUM2",
                jenis=Profil.JenisChoices.AUM_PENDIDIKAN,
                organisasi_induk="PDM",
                tagline="Tagline",
                tentang="Tentang",
                sejarah="Sejarah",
                visi="Visi",
                misi="Misi",
                alamat="Alamat",
                telepon="0271",
                email="b@example.com",
                angka_1_label="L1",
                angka_1_nilai="1",
                angka_2_label="L2",
                angka_2_nilai="2",
                angka_3_label="L3",
                angka_3_nilai="3",
            )


class SwaggerAndSeedIdempotencyTest(BaseMuhaskaTestCase):
    """Verify Swagger OpenAPI endpoints and idempotent real-data seed command."""

    def test_swagger_and_schema_endpoints(self):
        self.assertEqual(self.client.get("/api/schema/").status_code, status.HTTP_200_OK)
        self.assertEqual(self.client.get("/api/docs/").status_code, status.HTTP_200_OK)

    def test_seed_data_is_idempotent_and_populates_real_counts(self):
        call_command("seed_data")
        call_command("seed_data")

        self.assertEqual(Profil.objects.count(), 1)
        self.assertEqual(Pengurus.objects.count(), 7)
        self.assertEqual(Layanan.objects.count(), 8)
        self.assertEqual(Berita.objects.count(), 14)
        self.assertEqual(Berita.published.count(), 12)
        self.assertEqual(Agenda.objects.count(), 9)
        self.assertEqual(Tautan.objects.count(), 5)

        berita_list = self.client.get("/api/berita/")
        self.assertEqual(berita_list.status_code, status.HTTP_200_OK)
        self.assertEqual(berita_list.data["count"], 12)
        self.assertEqual(len(berita_list.data["results"]), 6)

        upcoming = self.client.get("/api/agenda/?waktu=akan-datang")
        completed = self.client.get("/api/agenda/?waktu=selesai")
        self.assertGreaterEqual(len(upcoming.data), 4)
        self.assertGreaterEqual(len(completed.data), 5)
