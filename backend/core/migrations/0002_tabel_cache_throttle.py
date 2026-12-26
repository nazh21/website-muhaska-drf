"""Buat tabel cache bersama agar throttling pesan konsisten antar-worker/instance."""

from django.core.management import call_command
from django.db import migrations


def buat_tabel_cache(apps, schema_editor):
    call_command(
        "createcachetable", database=schema_editor.connection.alias, verbosity=0
    )


class Migration(migrations.Migration):

    dependencies = [
        ("core", "0001_initial"),
    ]

    operations = [
        migrations.RunPython(buat_tabel_cache, migrations.RunPython.noop),
    ]
