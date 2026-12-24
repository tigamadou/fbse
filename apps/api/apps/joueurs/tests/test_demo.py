import pytest

from apps.joueurs import demo
from apps.joueurs.models import Joueur

pytestmark = pytest.mark.django_db


def etat() -> list[tuple[str, str, bool, int | None]]:
    return list(Joueur.objects.order_by("slug").values_list("pseudo", "slug", "mineur", "image_id"))


def test_la_demonstration_se_relance_sans_doublon() -> None:
    demo.charger()
    avant = etat()

    demo.charger()

    assert etat() == avant
    assert len(avant) == 25
    assert set(Joueur.objects.filter(mineur=True).values_list("pseudo", flat=True)) == {
        "Dossou_FC",
        "Mini_Striker",
        "Kiki229",
        "Lys",
    }
    assert list(Joueur.objects.exclude(image=None).values_list("pseudo", flat=True)) == ["Dossou_FC"]
