"""DRF ModelSerializers with field validation and absolute media URLs."""

from rest_framework import serializers

from core.models import Agenda, Berita, Layanan, Pengurus, Pesan, Profil, Tautan

MAX_UPLOAD_BYTES = 4 * 1024 * 1024  # 4 MB (< batas 4,5 MB Vercel)


class ProfilSerializer(serializers.ModelSerializer):
    """Serializer for the singleton AUM Profil resource."""

    misi_list = serializers.SerializerMethodField()
    tiga_angka_penting = serializers.SerializerMethodField()

    class Meta:
        model = Profil
        fields = (
            "id",
            "nama",
            "nama_singkat",
            "jenis",
            "organisasi_induk",
            "tagline",
            "tentang",
            "sejarah",
            "visi",
            "misi",
            "misi_list",
            "alamat",
            "telepon",
            "email",
            "jam_layanan",
            "gambar_utama",
            "angka_1_label",
            "angka_1_nilai",
            "angka_2_label",
            "angka_2_nilai",
            "angka_3_label",
            "angka_3_nilai",
            "tiga_angka_penting",
        )

    def get_misi_list(self, obj: Profil) -> list[str]:
        return [line.strip() for line in obj.misi.splitlines() if line.strip()]

    def get_tiga_angka_penting(self, obj: Profil) -> list[dict[str, str]]:
        return [
            {"label": obj.angka_1_label, "nilai": obj.angka_1_nilai},
            {"label": obj.angka_2_label, "nilai": obj.angka_2_nilai},
            {"label": obj.angka_3_label, "nilai": obj.angka_3_nilai},
        ]


class PengurusSerializer(serializers.ModelSerializer):
    """Serializer for Pengurus / Pimpinan Sekolah."""

    class Meta:
        model = Pengurus
        fields = ("id", "nama", "jabatan", "periode", "foto", "urutan")


class LayananSerializer(serializers.ModelSerializer):
    """Serializer for Layanan / Program Unggulan."""

    class Meta:
        model = Layanan
        fields = ("id", "nama", "slug", "ringkasan", "deskripsi", "gambar", "urutan")

    def validate_nama(self, value: str) -> str:
        cleaned = value.strip()
        if len(cleaned) < 3:
            raise serializers.ValidationError("Nama layanan minimal 3 karakter.")
        return cleaned


class BeritaSerializer(serializers.ModelSerializer):
    """Read serializer for published news and articles."""

    class Meta:
        model = Berita
        fields = (
            "id",
            "judul",
            "slug",
            "ringkasan",
            "isi",
            "gambar_sampul",
            "tanggal_terbit",
            "status_terbit",
        )


class KelolaBeritaSerializer(serializers.ModelSerializer):
    """Staff write/manage serializer supporting multipart upload and draft status."""

    slug = serializers.SlugField(required=False, allow_blank=True, max_length=220)

    class Meta:
        model = Berita
        fields = (
            "id",
            "judul",
            "slug",
            "ringkasan",
            "isi",
            "gambar_sampul",
            "tanggal_terbit",
            "status_terbit",
            "dibuat_pada",
            "diperbarui_pada",
        )
        read_only_fields = ("id", "dibuat_pada", "diperbarui_pada")

    def validate_judul(self, value: str) -> str:
        cleaned = value.strip()
        if len(cleaned) < 5:
            raise serializers.ValidationError("Judul berita minimal 5 karakter.")
        return cleaned

    def validate_ringkasan(self, value: str) -> str:
        cleaned = value.strip()
        if len(cleaned) < 10:
            raise serializers.ValidationError("Ringkasan berita minimal 10 karakter.")
        return cleaned

    def validate_isi(self, value: str) -> str:
        cleaned = value.strip()
        if len(cleaned) < 20:
            raise serializers.ValidationError("Isi berita minimal 20 karakter.")
        return cleaned

    def validate_gambar_sampul(self, file_obj):
        if file_obj and getattr(file_obj, "size", 0) > MAX_UPLOAD_BYTES:
            raise serializers.ValidationError(
                "Ukuran gambar maksimal 4 MB agar kompatibel dengan batas unggah produksi."
            )
        return file_obj

    def validate_slug(self, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            return ""
        qs = Berita.objects.filter(slug=cleaned)
        if self.instance is not None:
            qs = qs.exclude(pk=self.instance.pk)
        if qs.exists():
            raise serializers.ValidationError(
                "Slug sudah dipakai berita lain; kosongkan agar dibuat otomatis."
            )
        return cleaned


class AgendaSerializer(serializers.ModelSerializer):
    """Serializer for Agenda events."""

    class Meta:
        model = Agenda
        fields = ("id", "nama_kegiatan", "waktu_mulai", "tempat", "keterangan")


class TautanSerializer(serializers.ModelSerializer):
    """Serializer for verified external Tautan Terkait links."""

    class Meta:
        model = Tautan
        fields = ("id", "nama", "url", "urutan")


class PesanSerializer(serializers.ModelSerializer):
    """Public contact message serializer with per-field validation."""

    class Meta:
        model = Pesan
        fields = ("id", "nama", "email", "subjek", "pesan", "waktu_kirim", "sudah_dibaca")
        read_only_fields = ("id", "waktu_kirim", "sudah_dibaca")

    def validate_nama(self, value: str) -> str:
        cleaned = value.strip()
        if len(cleaned) < 2:
            raise serializers.ValidationError("Nama pengirim minimal 2 karakter.")
        return cleaned

    def validate_subjek(self, value: str) -> str:
        cleaned = value.strip()
        if len(cleaned) < 3:
            raise serializers.ValidationError("Subjek pesan minimal 3 karakter.")
        return cleaned

    def validate_pesan(self, value: str) -> str:
        cleaned = value.strip()
        if len(cleaned) < 20:
            raise serializers.ValidationError(
                "Isi pesan minimal 20 karakter agar jelas untuk ditindaklanjuti."
            )
        return cleaned


class PesanMarkReadSerializer(serializers.ModelSerializer):
    """Restricted staff serializer allowing read-state toggle only."""

    class Meta:
        model = Pesan
        fields = ("id", "sudah_dibaca")
        read_only_fields = ("id",)
