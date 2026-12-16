"""DRF ViewSets, pagination, auth helper, and healthcheck views."""

from django.http import Http404
from django.utils import timezone
from drf_spectacular.utils import OpenApiParameter, extend_schema, inline_serializer
from rest_framework import filters, mixins, serializers, status, viewsets
from rest_framework.decorators import action
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.pagination import PageNumberPagination
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from core.models import Agenda, Berita, Layanan, Pengurus, Pesan, Profil, Tautan
from core.permissions import IsStaffManager
from core.serializers import (
    AgendaSerializer,
    BeritaSerializer,
    KelolaBeritaSerializer,
    LayananSerializer,
    PengurusSerializer,
    PesanMarkReadSerializer,
    PesanSerializer,
    ProfilSerializer,
    TautanSerializer,
)
from core.throttles import PesanAnonThrottle


class BeritaPagination(PageNumberPagination):
    """6 berita per halaman sesuai ketentuan A2."""

    page_size = 6
    page_query_param = "page"
    max_page_size = 24


class ProfilViewSet(viewsets.ViewSet):
    """Read-only singleton Profil endpoint returning a single object."""

    permission_classes = (AllowAny,)

    @extend_schema(responses=ProfilSerializer)
    def list(self, request):
        profil = Profil.objects.first()
        if profil is None:
            raise Http404("Data profil organisasi belum tersedia.")
        serializer = ProfilSerializer(profil, context={"request": request})
        return Response(serializer.data)


class PengurusViewSet(viewsets.ReadOnlyModelViewSet):
    """Read-only roster of school management ordered by urutan."""

    queryset = Pengurus.objects.all()
    serializer_class = PengurusSerializer
    permission_classes = (AllowAny,)
    pagination_class = None


class LayananViewSet(viewsets.ReadOnlyModelViewSet):
    """Read-only list and slug detail of school services and programs."""

    queryset = Layanan.objects.all()
    serializer_class = LayananSerializer
    permission_classes = (AllowAny,)
    lookup_field = "slug"
    pagination_class = None


class BeritaViewSet(viewsets.ReadOnlyModelViewSet):
    """Public published Berita endpoint with 6/page pagination and search."""

    serializer_class = BeritaSerializer
    permission_classes = (AllowAny,)
    lookup_field = "slug"
    pagination_class = BeritaPagination
    filter_backends = (filters.SearchFilter,)
    search_fields = ("judul", "ringkasan", "isi")

    def get_queryset(self):
        return Berita.published.order_by("-tanggal_terbit", "-id")


class AgendaViewSet(viewsets.ReadOnlyModelViewSet):
    """Public Agenda endpoint supporting ?waktu=akan-datang|selesai."""

    serializer_class = AgendaSerializer
    permission_classes = (AllowAny,)
    pagination_class = None

    @extend_schema(
        parameters=[
            OpenApiParameter(
                name="waktu",
                description="Filter agenda: 'akan-datang' atau 'selesai'.",
                required=False,
                type=str,
                enum=["akan-datang", "selesai"],
            )
        ]
    )
    def list(self, request, *args, **kwargs):
        return super().list(request, *args, **kwargs)

    def get_queryset(self):
        waktu = self.request.query_params.get("waktu", "").strip()
        now = timezone.now()
        if waktu == "akan-datang":
            return Agenda.objects.filter(waktu_mulai__gte=now).order_by(
                "waktu_mulai", "id"
            )
        if waktu == "selesai":
            return Agenda.objects.filter(waktu_mulai__lt=now).order_by(
                "-waktu_mulai", "-id"
            )
        return Agenda.objects.order_by("waktu_mulai", "id")


class TautanViewSet(viewsets.ReadOnlyModelViewSet):
    """Read-only verified Muhammadiyah and school external links."""

    queryset = Tautan.objects.all()
    serializer_class = TautanSerializer
    permission_classes = (AllowAny,)
    pagination_class = None


class PesanCreateViewSet(mixins.CreateModelMixin, viewsets.GenericViewSet):
    """Public contact message intake with per-IP throttling."""

    queryset = Pesan.objects.all()
    serializer_class = PesanSerializer
    permission_classes = (AllowAny,)
    throttle_classes = (PesanAnonThrottle,)


class KelolaBeritaViewSet(viewsets.ModelViewSet):
    """Staff-only full CRUD endpoint for Berita including drafts and uploads."""

    queryset = Berita.objects.order_by("-tanggal_terbit", "-id")
    serializer_class = KelolaBeritaSerializer
    permission_classes = (IsStaffManager,)
    parser_classes = (MultiPartParser, FormParser, JSONParser)
    pagination_class = None
    filter_backends = (filters.SearchFilter,)
    search_fields = ("judul", "ringkasan", "isi")

    def get_queryset(self):
        qs = Berita.objects.order_by("-tanggal_terbit", "-id")
        status_param = self.request.query_params.get("status", "").strip()
        if status_param in (Berita.StatusChoices.DRAF, Berita.StatusChoices.TERBIT):
            qs = qs.filter(status_terbit=status_param)
        return qs


class KelolaPesanViewSet(
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.UpdateModelMixin,
    viewsets.GenericViewSet,
):
    """Staff-only inbox review endpoint: list, detail, and mark-as-read only."""

    queryset = Pesan.objects.order_by("-waktu_kirim", "-id")
    permission_classes = (IsStaffManager,)
    http_method_names = ["get", "patch", "head", "options"]
    pagination_class = None

    def get_serializer_class(self):
        if self.action in ("partial_update", "tandai_dibaca"):
            return PesanMarkReadSerializer
        return PesanSerializer

    @extend_schema(responses=PesanSerializer)
    def partial_update(self, request, *args, **kwargs):
        instance = self.get_object()
        serializer = PesanMarkReadSerializer(instance, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        full = PesanSerializer(instance, context={"request": request})
        return Response(full.data)

    @extend_schema(request=PesanMarkReadSerializer, responses=PesanSerializer)
    @action(detail=True, methods=["patch"], url_path="tandai-dibaca")
    def tandai_dibaca(self, request, pk=None):
        instance = self.get_object()
        sudah_dibaca = request.data.get("sudah_dibaca", True)
        serializer = PesanMarkReadSerializer(
            instance, data={"sudah_dibaca": sudah_dibaca}, partial=True
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        full = PesanSerializer(instance, context={"request": request})
        return Response(full.data, status=status.HTTP_200_OK)


class CurrentUserView(APIView):
    """Verify current JWT staff session for dashboard /kelola."""

    permission_classes = (IsStaffManager,)

    @extend_schema(
        responses=inline_serializer(
            name="CurrentUser",
            fields={
                "id": serializers.IntegerField(),
                "username": serializers.CharField(),
                "email": serializers.EmailField(),
                "is_staff": serializers.BooleanField(),
            },
        )
    )
    def get(self, request):
        user = request.user
        return Response(
            {
                "id": user.id,
                "username": user.username,
                "email": user.email,
                "is_staff": user.is_staff,
            }
        )


class HealthCheckView(APIView):
    """Lightweight liveness probe for Docker/orchestration checks."""

    permission_classes = (AllowAny,)

    @extend_schema(
        responses=inline_serializer(
            name="HealthCheck",
            fields={"status": serializers.CharField()},
        )
    )
    def get(self, request):
        return Response({"status": "ok"})
