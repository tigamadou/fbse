from dataclasses import dataclass, field

import pytest
from rest_framework.permissions import AllowAny
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.test import APIRequestFactory
from rest_framework.views import APIView

from apps.noyau.traduction import Langue, langue_servie, lire_langue, traduit

CHAMPS = ("titre", "legende", "corps")


@dataclass
class Contenu:
    titre_fr: str | None = "Titre"
    titre_en: str | None = "Title"
    legende_fr: str | None = "Légende"
    legende_en: str | None = "Caption"
    corps_fr: list[str] = field(default_factory=lambda: ["paragraphe"])
    corps_en: list[str] = field(default_factory=lambda: ["paragraph"])


class VueLangue(APIView):
    permission_classes = [AllowAny]

    def get(self, request: Request) -> Response:
        return Response({"langue": lire_langue(request)})


def requete(parametres: dict[str, str]) -> Request:
    return Request(APIRequestFactory().get("/", parametres))


def test_sans_parametre_la_langue_est_le_francais() -> None:
    assert lire_langue(requete({})) == "fr"


@pytest.mark.parametrize("langue", ["fr", "en"])
def test_la_langue_demandee_est_lue(langue: str) -> None:
    assert lire_langue(requete({"langue": langue})) == langue


@pytest.mark.parametrize("langue", ["de", "", "EN"])
def test_une_langue_inconnue_donne_400(langue: str) -> None:
    reponse = VueLangue.as_view()(APIRequestFactory().get("/", {"langue": langue}))

    assert reponse.status_code == 400
    assert "langue" in reponse.data


def test_anglais_servi_si_tout_est_traduit() -> None:
    assert langue_servie(Contenu(), CHAMPS, "en") == "en"


@pytest.mark.parametrize("manque", ["", "   ", None])
def test_francais_servi_si_un_champ_rempli_manque_en_anglais(manque: str | None) -> None:
    assert langue_servie(Contenu(legende_en=manque), CHAMPS, "en") == "fr"


def test_un_corps_anglais_vide_ramene_au_francais() -> None:
    assert langue_servie(Contenu(corps_en=[]), CHAMPS, "en") == "fr"


def test_un_champ_vide_en_francais_n_empeche_pas_l_anglais() -> None:
    contenu = Contenu(legende_fr="  ", legende_en="")

    assert langue_servie(contenu, CHAMPS, "en") == "en"


def test_le_francais_demande_reste_le_francais() -> None:
    assert langue_servie(Contenu(), CHAMPS, "fr") == "fr"


@pytest.mark.parametrize(("servie", "attendu"), [("fr", "Titre"), ("en", "Title")])
def test_traduit_rend_le_champ_de_la_langue_servie(servie: Langue, attendu: str) -> None:
    assert traduit(Contenu(), "titre", servie) == attendu


def test_traduit_rend_une_chaine_vide_pour_une_valeur_absente() -> None:
    assert traduit(Contenu(titre_en=None), "titre", "en") == ""
