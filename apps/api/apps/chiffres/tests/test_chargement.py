import pytest
from django.core.management import call_command

from apps.associations.models import Association
from apps.chiffres.models import ChiffreCle
from apps.communautes.models import Communaute, LienDeJonction
from apps.jeux.models import Jeu
from apps.liens.models import Lien
from apps.partenaires.models import Partenaire
from apps.tournois.models import Tournoi

pytestmark = pytest.mark.django_db


def test_la_demonstration_complete_se_relance_sans_doublon() -> None:
    call_command("donnees_demo")
    call_command("donnees_demo")

    modeles = (Jeu, Tournoi, Communaute, LienDeJonction, Association, Partenaire, ChiffreCle)
    assert [modele.objects.count() for modele in modeles] == [7, 30, 14, 23, 7, 14, 1]
    assert LienDeJonction.objects.filter(controle_le__isnull=False).count() == 22
    assert Lien.objects.filter(prefixe="k").count() == 14
