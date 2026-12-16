"""Custom QuerySet and Manager for Berita publication visibility."""

from django.db import models
from django.utils import timezone


class BeritaQuerySet(models.QuerySet):
    """QuerySet helpers for filtering published news articles."""

    def terbit(self):
        return self.filter(
            status_terbit="terbit",
            tanggal_terbit__lte=timezone.now(),
        )


class BeritaTerbitManager(models.Manager):
    """Manager exposing only published articles whose publish time has passed."""

    def get_queryset(self):
        return BeritaQuerySet(self.model, using=self._db).terbit()
