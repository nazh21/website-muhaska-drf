"""Custom permission classes for MUHASKA REST API."""

from rest_framework.permissions import BasePermission


class IsStaffManager(BasePermission):
    """Allow access strictly to authenticated staff users (is_staff=True)."""

    message = "Hanya pengurus staf terdaftar yang memiliki akses ke endpoint ini."

    def has_permission(self, request, view) -> bool:
        user = request.user
        return bool(user and user.is_authenticated and user.is_staff)
