from django.core.management.base import BaseCommand

from apps.noyau.stockage import preparer_bucket


class Command(BaseCommand):
    help = "Crée le bucket S3 s'il manque et règle ses droits de lecture. Relançable."

    def handle(self, *args: object, **options: object) -> None:
        preparer_bucket()
        self.stdout.write("Stockage prêt")
