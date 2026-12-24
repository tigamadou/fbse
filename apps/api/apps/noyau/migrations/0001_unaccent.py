from django.contrib.postgres.operations import UnaccentExtension
from django.db import migrations


class Migration(migrations.Migration):
    """Recherche sans accents : champ__unaccent__icontains."""

    dependencies: list[tuple[str, str]] = []

    operations = [UnaccentExtension()]
