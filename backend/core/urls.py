"""API URL routing under /api/ using DRF DefaultRouter."""

from django.urls import include, path
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from core.viewsets import (
    AgendaViewSet,
    BeritaViewSet,
    CurrentUserView,
    HealthCheckView,
    KelolaBeritaViewSet,
    KelolaPesanViewSet,
    LayananViewSet,
    PengurusViewSet,
    PesanCreateViewSet,
    ProfilViewSet,
    TautanViewSet,
)

router = DefaultRouter()
router.register("profil", ProfilViewSet, basename="profil")
router.register("pengurus", PengurusViewSet, basename="pengurus")
router.register("layanan", LayananViewSet, basename="layanan")
router.register("berita", BeritaViewSet, basename="berita")
router.register("agenda", AgendaViewSet, basename="agenda")
router.register("tautan", TautanViewSet, basename="tautan")
router.register("pesan", PesanCreateViewSet, basename="pesan")
router.register("kelola/berita", KelolaBeritaViewSet, basename="kelola-berita")
router.register("kelola/pesan", KelolaPesanViewSet, basename="kelola-pesan")

urlpatterns = [
    path("health/", HealthCheckView.as_view(), name="api-health"),
    path("auth/token/", TokenObtainPairView.as_view(), name="token-obtain-pair"),
    path("auth/token/refresh/", TokenRefreshView.as_view(), name="token-refresh"),
    path("auth/me/", CurrentUserView.as_view(), name="auth-me"),
    path("", include(router.urls)),
]
