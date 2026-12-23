from collections.abc import Iterable
from types import ModuleType

from django.conf import settings
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from config.decouverte import modules_des_apps


def modules_demo() -> Iterable[ModuleType]:
    return modules_des_apps("demo")


class Command(BaseCommand):
    help = "Charge les données de démonstration : fonction charger() du module demo de chaque app. Relançable."

    def handle(self, *args: object, **options: object) -> None:
        if settings.FBSE_ENV != "local":
            raise CommandError("Données de démonstration réservées à l'environnement local")
        with transaction.atomic():
            for module in modules_demo():
                module.charger()
        self.stdout.write("Données de démonstration chargées")
