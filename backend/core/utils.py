"""Shared utilities for MUHASKA core app."""

from __future__ import annotations

from django.db import models
from django.utils.text import slugify


def generate_unique_slug(
    model_cls: type[models.Model],
    source_text: str,
    instance_pk: int | None = None,
    max_length: int = 180,
) -> str:
    """
    Generate a unique slug from ``source_text`` for ``model_cls``.

    Appends ``-2``, ``-3``, ... when a matching slug already exists.
    """
    base_slug = slugify(source_text)[:max_length].strip("-") or "item"
    candidate = base_slug
    counter = 2

    while True:
        qs = model_cls.objects.filter(slug=candidate)
        if instance_pk is not None:
            qs = qs.exclude(pk=instance_pk)
        if not qs.exists():
            return candidate
        suffix = f"-{counter}"
        trimmed = base_slug[: max_length - len(suffix)].rstrip("-")
        candidate = f"{trimmed}{suffix}"
        counter += 1
