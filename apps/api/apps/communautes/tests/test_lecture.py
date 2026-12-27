import pytest

from apps.communautes.lecture import liens_publies, publiees
from apps.communautes.tests.fabriques import creer_communaute, creer_lien_de_jonction

pytestmark = pytest.mark.django_db


def test_seules_les_publiees_sortent() -> None:
    visible = creer_communaute()
    creer_communaute(publiee=False)

    assert list(publiees()) == [visible]


def test_seuls_les_liens_controles_sortent_dans_l_ordre_choisi() -> None:
    communaute = creer_communaute()
    creer_lien_de_jonction(communaute, service="wa", ordre=2)
    creer_lien_de_jonction(communaute, service="tg", ordre=1, controle_le=None)
    creer_lien_de_jonction(communaute, service="dc", ordre=0)

    lue = publiees().prefetch_related(liens_publies()).get()

    assert [lien.service for lien in lue.liens_controles] == ["dc", "wa"]
    assert lue.noms_plateformes == ["Discord", "WhatsApp"]
