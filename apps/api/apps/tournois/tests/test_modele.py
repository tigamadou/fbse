from datetime import date
from typing import Any

import pytest
from django.db import IntegrityError
from django.db.models import ProtectedError

from apps.communautes.tests.fabriques import creer_communaute
from apps.jeux.tests.fabriques import creer_jeu
from apps.lieux.tests.fabriques import creer_lieu
from apps.tournois.models import Tournoi, TournoiJeu
from apps.tournois.tests.fabriques import creer_tournoi

pytestmark = pytest.mark.django_db


def test_le_premier_jeu_suit_l_ordre_choisi() -> None:
    a, b = creer_jeu(), creer_jeu()

    tournoi = creer_tournoi([b, a])

    assert tournoi.premier_jeu == b
    assert [liaison.jeu for liaison in tournoi.liaisons.all()] == [b, a]


def test_un_tournoi_sans_jeu_n_a_pas_de_premier_jeu() -> None:
    tournoi = creer_tournoi()
    tournoi.liaisons.all().delete()

    assert tournoi.premier_jeu is None


def test_le_premier_jeu_profite_du_prechargement(django_assert_num_queries: Any) -> None:
    jeu = creer_jeu()
    creer_tournoi([jeu, creer_jeu()])
    tournoi = Tournoi.objects.prefetch_related("liaisons__jeu").get()

    with django_assert_num_queries(0):
        assert tournoi.premier_jeu == jeu


def test_redefinir_les_jeux_remplace_les_precedents() -> None:
    a, b = creer_jeu(), creer_jeu()
    creer_tournoi([a])
    tournoi = Tournoi.objects.prefetch_related("liaisons__jeu", "jeux").get()

    tournoi.definir_jeux([b])

    # Le préchargement d'avant le remplacement ne doit plus répondre
    assert tournoi.premier_jeu == b
    assert list(tournoi.jeux.all()) == [b]
    assert TournoiJeu.objects.count() == 1


def test_definir_les_jeux_refuse_une_liste_vide() -> None:
    jeu = creer_jeu()
    tournoi = creer_tournoi([jeu])

    with pytest.raises(ValueError, match="au moins un jeu"):
        tournoi.definir_jeux([])

    assert tournoi.premier_jeu == jeu


def test_un_jeu_en_double_est_refuse_et_les_jeux_restent() -> None:
    jeu, autre = creer_jeu(), creer_jeu()
    tournoi = creer_tournoi([jeu])

    with pytest.raises(IntegrityError, match="tournois_jeu_unique"):
        tournoi.definir_jeux([autre, autre])

    assert [liaison.jeu for liaison in tournoi.liaisons.all()] == [jeu]


def test_la_base_refuse_deux_jeux_au_meme_rang() -> None:
    tournoi = creer_tournoi()

    with pytest.raises(IntegrityError, match="tournois_ordre_unique"):
        TournoiJeu.objects.create(tournoi=tournoi, jeu=creer_jeu(), ordre=tournoi.liaisons.get().ordre)


def test_la_base_refuse_deux_tournois_de_meme_slug() -> None:
    creer_tournoi(slug="coupe")

    with pytest.raises(IntegrityError, match=r"tournois_tournoi_slug.*\n.*\(slug\)=\(coupe\)"):
        creer_tournoi(slug="coupe")


@pytest.mark.parametrize("prechargement", [(), ("liaisons__jeu",)], ids=["sans", "avec"])
def test_les_jeux_se_lisent_par_rang_et_non_par_creation(prechargement: tuple[str, ...]) -> None:
    a, b = creer_jeu(), creer_jeu()
    identifiant = creer_tournoi().pk
    TournoiJeu.objects.all().delete()
    TournoiJeu.objects.create(tournoi_id=identifiant, jeu=b, ordre=2)
    TournoiJeu.objects.create(tournoi_id=identifiant, jeu=a, ordre=1)

    tournoi = Tournoi.objects.prefetch_related(*prechargement).get(pk=identifiant)

    assert [liaison.jeu for liaison in tournoi.liaisons.all()] == [a, b]
    assert tournoi.premier_jeu == a


def test_la_base_refuse_une_fin_avant_le_debut() -> None:
    with pytest.raises(IntegrityError, match="tournois_dates_ordonnees"):
        creer_tournoi(debut=date(2027, 1, 2), fin=date(2027, 1, 1))


def test_la_base_accepte_un_tournoi_d_un_jour() -> None:
    tournoi = creer_tournoi(debut=date(2027, 1, 2), fin=date(2027, 1, 2))

    assert tournoi.debut == tournoi.fin


def test_la_base_refuse_un_statut_inconnu() -> None:
    with pytest.raises(IntegrityError, match="tournois_statut_connu"):
        creer_tournoi(statut="reporte")


@pytest.mark.parametrize(("champ", "contrainte"), [("nom_fr", "tournois_nom_rempli"), ("slug", "tournois_slug_rempli")])
def test_la_base_refuse_un_nom_ou_un_slug_vide(champ: str, contrainte: str) -> None:
    vide: dict[str, Any] = {champ: ""}

    with pytest.raises(IntegrityError, match=contrainte):
        creer_tournoi(**vide)


def test_un_jeu_employe_par_un_tournoi_ne_se_supprime_pas() -> None:
    jeu = creer_jeu()
    creer_tournoi([jeu])

    with pytest.raises(ProtectedError):
        jeu.delete()


def test_un_tournoi_s_affiche_par_son_nom() -> None:
    assert str(creer_tournoi(nom_fr="Coupe du Bénin")) == "Coupe du Bénin"


def test_un_jeu_d_un_tournoi_s_affiche_par_les_deux_noms() -> None:
    tournoi = creer_tournoi([creer_jeu(nom="Tekken 8")], nom_fr="Coupe du Bénin")

    assert str(tournoi.liaisons.get()) == "Coupe du Bénin · Tekken 8"


def test_un_tournoi_sans_rattachement_est_valide() -> None:
    tournoi = creer_tournoi()

    tournoi.full_clean()
    assert (tournoi.lieu_accueil, tournoi.communaute) == (None, None)


def test_un_lieu_et_une_communaute_cites_ne_se_suppriment_pas() -> None:
    lieu, communaute = creer_lieu(), creer_communaute()
    creer_tournoi(lieu_accueil=lieu, communaute=communaute)

    with pytest.raises(ProtectedError):
        lieu.delete()
    with pytest.raises(ProtectedError):
        communaute.delete()
