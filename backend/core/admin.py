"""Django Admin customization meeting TIF1336 Tugas 2 Bagian A3."""

from django.contrib import admin

from core.models import Agenda, Berita, Layanan, Pengurus, Pesan, Profil, Tautan


@admin.register(Profil)
class ProfilAdmin(admin.ModelAdmin):
    list_display = ("nama", "nama_singkat", "jenis", "telepon", "email", "diperbarui_pada")

    def has_add_permission(self, request):
        if Profil.objects.exists():
            return False
        return super().has_add_permission(request)

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(Pengurus)
class PengurusAdmin(admin.ModelAdmin):
    list_display = ("nama", "jabatan", "periode", "urutan")
    list_editable = ("urutan",)
    search_fields = ("nama", "jabatan", "periode")
    ordering = ("urutan", "id")


@admin.register(Layanan)
class LayananAdmin(admin.ModelAdmin):
    list_display = ("nama", "slug", "urutan")
    list_editable = ("urutan",)
    search_fields = ("nama", "ringkasan", "deskripsi")
    prepopulated_fields = {"slug": ("nama",)}
    ordering = ("urutan", "id")


@admin.register(Berita)
class BeritaAdmin(admin.ModelAdmin):
    list_display = ("judul", "status_terbit", "tanggal_terbit", "slug")
    list_filter = ("status_terbit", "tanggal_terbit")
    search_fields = ("judul", "ringkasan", "isi")
    prepopulated_fields = {"slug": ("judul",)}
    date_hierarchy = "tanggal_terbit"
    ordering = ("-tanggal_terbit", "-id")


@admin.register(Agenda)
class AgendaAdmin(admin.ModelAdmin):
    list_display = ("nama_kegiatan", "waktu_mulai", "tempat")
    list_filter = ("waktu_mulai",)
    search_fields = ("nama_kegiatan", "tempat", "keterangan")
    date_hierarchy = "waktu_mulai"
    ordering = ("waktu_mulai", "id")


@admin.register(Pesan)
class PesanAdmin(admin.ModelAdmin):
    list_display = ("subjek", "nama", "email", "sudah_dibaca", "waktu_kirim")
    list_filter = ("sudah_dibaca", "waktu_kirim")
    search_fields = ("nama", "email", "subjek", "pesan")
    readonly_fields = ("nama", "email", "subjek", "pesan", "waktu_kirim")
    ordering = ("-waktu_kirim", "-id")

    def has_add_permission(self, request):
        return False

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(Tautan)
class TautanAdmin(admin.ModelAdmin):
    list_display = ("nama", "url", "urutan")
    list_editable = ("urutan",)
    search_fields = ("nama", "url")
    ordering = ("urutan", "id")
