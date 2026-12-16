"""Custom throttling classes for public write endpoints."""

from rest_framework.throttling import AnonRateThrottle


class PesanAnonThrottle(AnonRateThrottle):
    """Rate limit contact form submissions per client IP (configured in REST_FRAMEWORK)."""

    scope = "pesan_kontak"
