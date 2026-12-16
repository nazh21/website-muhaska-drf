"""
Root URL configuration for MUHASKA Backend.
"""

from django.conf import settings
from django.contrib import admin
from django.urls import include, path, re_path
from django.views.static import serve
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView

admin.site.site_header = "Admin Website SMA Muhammadiyah 2 Surakarta (MUHASKA)"
admin.site.site_title = "Admin MUHASKA"
admin.site.index_title = "Manajemen Konten & Layanan Sekolah"

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/schema/", SpectacularAPIView.as_view(), name="api-schema"),
    path(
        "api/docs/",
        SpectacularSwaggerView.as_view(url_name="api-schema"),
        name="api-docs",
    ),
    path("api/", include("core.urls")),
]

# Layani file media lokal saat Object Storage S3/R2 belum dikonfigurasi (lokal & Docker volume)
if not settings.AWS_STORAGE_BUCKET_NAME:
    media_prefix = settings.MEDIA_URL.lstrip("/")
    urlpatterns += [
        re_path(
            rf"^{media_prefix}(?P<path>.*)$",
            serve,
            {"document_root": settings.MEDIA_ROOT},
        ),
    ]
