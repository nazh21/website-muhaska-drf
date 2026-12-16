"""Database models matching TIF1336 Tugas 2 specification (Bagian A1)."""

from django.core.exceptions import ValidationError
from django.db import models
from django.utils import timezone

from core.managers import BeritaQuerySet, BeritaTerbitManager
from core.utils import generate_unique_slug


class Profil(models.Model):
    """Singleton model storing official organization profile and 3 key stats."""

    class JenisChoices(models.TextChoices):
        PRM = "PRM", "PRM"
        AUM_PENDIDIKAN = "AUM pendidikan", "AUM pendidikan"
        AUM_KESEHATAN = "AUM kesehatan", "AUM kesehatan"
        AUM_SOSIAL = "AUM sosial", "AUM sosial"
        AUM_EKONOMI = "AUM ekonomi", "AUM ekonomi"
        AUM_LAINNYA = "AUM lainnya", "AUM lainnya"

    nama = models.CharField(max_length=150)
    nama_singkat = models.CharField(max_length=50)
    jenis = models.CharField(
        max_length=30,
        choices=JenisChoices.choices,
        default=JenisChoices.AUM_PENDIDIKAN,
    )
    organisasi_induk = models.CharField(max_length=180)
    tagline = models.CharField(max_length=255)
    tentang = models.TextField()
    sejarah = models.TextField()
    visi = models.TextField()
    misi = models.TextField(help_text="Satu poin misi per baris.")
    alamat = models.TextField()
    telepon = models.CharField(max_length=60)
    email = models.EmailField()
    jam_layanan = models.CharField(max_length=150, blank=True, default="")
    gambar_utama = models.ImageField(upload_to="profil/", blank=True, null=True)

    angka_1_label = models.CharField(max_length=80)
    angka_1_nilai = models.CharField(max_length=40)
    angka_2_label = models.CharField(max_length=80)
    angka_2_nilai = models.CharField(max_length=40)
    angka_3_label = models.CharField(max_length=80)
    angka_3_nilai = models.CharField(max_length=40)

    diperbarui_pada = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Profil Organisasi"
        verbose_name_plural = "Profil Organisasi"

    def clean(self):
        if not self.pk and Profil.objects.exists():
            raise ValidationError("Hanya diperbolehkan ada satu baris Profil organisasi.")

    def save(self, *args, **kwargs):
        self.full_clean()
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return self.nama


class Pengurus(models.Model):
    """School leadership and organizational management roster."""

    nama = models.CharField(max_length=150)
    jabatan = models.CharField(max_length=150)
    periode = models.CharField(max_length=60)
    foto = models.ImageField(upload_to="pengurus/", blank=True, null=True)
    urutan = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ("urutan", "id")
        verbose_name = "Pengurus"
        verbose_name_plural = "Pengurus & Pimpinan"

    def __str__(self) -> str:
        return f"{self.nama} — {self.jabatan}"


class Layanan(models.Model):
    """Featured school programs, facilities, and services."""

    nama = models.CharField(max_length=160)
    slug = models.SlugField(max_length=180, unique=True, blank=True)
    ringkasan = models.TextField()
    deskripsi = models.TextField()
    gambar = models.ImageField(upload_to="layanan/", blank=True, null=True)
    urutan = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ("urutan", "id")
        verbose_name = "Layanan / Program"
        verbose_name_plural = "Layanan & Program"

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = generate_unique_slug(
                Layanan, self.nama, instance_pk=self.pk, max_length=180
            )
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return self.nama


class Berita(models.Model):
    """News and announcements with draft/publish workflow and custom manager."""

    class StatusChoices(models.TextChoices):
        DRAF = "draf", "Draf"
        TERBIT = "terbit", "Terbit"

    judul = models.CharField(max_length=200)
    slug = models.SlugField(max_length=220, unique=True, blank=True)
    ringkasan = models.TextField()
    isi = models.TextField()
    gambar_sampul = models.ImageField(upload_to="berita/", blank=True, null=True)
    tanggal_terbit = models.DateTimeField(default=timezone.now)
    status_terbit = models.CharField(
        max_length=10,
        choices=StatusChoices.choices,
        default=StatusChoices.DRAF,
    )
    dibuat_pada = models.DateTimeField(auto_now_add=True)
    diperbarui_pada = models.DateTimeField(auto_now=True)

    objects = BeritaQuerySet.as_manager()
    published = BeritaTerbitManager()

    class Meta:
        ordering = ("-tanggal_terbit", "-id")
        verbose_name = "Berita"
        verbose_name_plural = "Berita & Kabar"

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = generate_unique_slug(
                Berita, self.judul, instance_pk=self.pk, max_length=220
            )
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return self.judul


class Agenda(models.Model):
    """Upcoming and completed school events."""

    nama_kegiatan = models.CharField(max_length=200)
    waktu_mulai = models.DateTimeField()
    tempat = models.CharField(max_length=200)
    keterangan = models.TextField(blank=True, default="")
    dibuat_pada = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ("waktu_mulai", "id")
        verbose_name = "Agenda"
        verbose_name_plural = "Agenda Kegiatan"

    def __str__(self) -> str:
        return self.nama_kegiatan


class Pesan(models.Model):
    """Visitor contact messages stored in database and reviewed by staff."""

    nama = models.CharField(max_length=120)
    email = models.EmailField()
    subjek = models.CharField(max_length=160)
    pesan = models.TextField()
    waktu_kirim = models.DateTimeField(auto_now_add=True)
    sudah_dibaca = models.BooleanField(default=False)

    class Meta:
        ordering = ("-waktu_kirim", "-id")
        verbose_name = "Pesan Masuk"
        verbose_name_plural = "Pesan Masuk"

    def __str__(self) -> str:
        return f"{self.subjek} ({self.nama})"


class Tautan(models.Model):
    """Verified external Muhammadiyah and school ecosystem links."""

    nama = models.CharField(max_length=120)
    url = models.URLField()
    urutan = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ("urutan", "id")
        verbose_name = "Tautan Terkait"
        verbose_name_plural = "Tautan Terkait"

    def __str__(self) -> str:
        return self.nama
