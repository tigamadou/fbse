import pytest
from django.db import IntegrityError

from apps.partenaires.models import Partenaire
from apps.partenaires.tests.fabriques import creer_partenaire

pytestmark = pytest.mark.django_db


def test_les_partenaires_se_lisent_dans_l_ordre_choisi() -> None:
    second = creer_partenaire(ordre=2)
    premier = creer_partenaire(ordre=1)

    assert list(Partenaire.objects.all()) == [premier, second]


def test_la_base_refuse_un_nom_deja_pris() -> None:
    creer_partenaire(nom="Pris")

    with pytest.raises(IntegrityError, match="nom"):
        creer_partenaire(nom="Pris")


def test_la_base_refuse_un_nom_vide() -> None:
    with pytest.raises(IntegrityError, match="partenaires_nom_rempli"):
        creer_partenaire(nom="")


@pytest.mark.parametrize("lien", ["javascript:alert(1)", "ftp://example.org", "/page"])
def test_la_base_refuse_un_lien_qui_n_est_pas_une_adresse_web(lien: str) -> None:
    with pytest.raises(IntegrityError, match="partenaires_lien_web"):
        creer_partenaire(lien=lien)


@pytest.mark.parametrize("lien", ["", "http://example.org", "https://example.org/page"])
def test_un_partenaire_peut_n_avoir_aucun_lien_ou_un_lien_web(lien: str) -> None:
    assert creer_partenaire(lien=lien).lien == lien


def test_un_partenaire_s_affiche_par_son_nom() -> None:
    assert str(creer_partenaire(nom="Équipementier (démo)")) == "Équipementier (démo)"


def test_un_partenaire_est_officiel_et_sans_description_par_defaut() -> None:
    partenaire = creer_partenaire()

    partenaire.refresh_from_db()
    assert partenaire.niveau == "officiels"
    assert (partenaire.description_fr, partenaire.description_en) == ("", "")


def test_la_base_refuse_un_niveau_inconnu() -> None:
    with pytest.raises(IntegrityError, match="partenaires_niveau_connu"):
        creer_partenaire(niveau="or")
