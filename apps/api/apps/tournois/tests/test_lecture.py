from datetime import timedelta
from typing import Any

import pytest
from django.utils import timezone
from pytest_django import DjangoAssertNumQueries

from apps.communautes.tests.fabriques import creer_communaute
from apps.jeux.models import Jeu
from apps.jeux.tests.fabriques import creer_jeu
from apps.lieux.tests.fabriques import creer_lieu
from apps.noyau.traduction import Langue
from apps.tournois.lecture import (
    PUBLICS,
    TEXTES_TRADUITS,
    Rattaches,
    departement_affiche,
    label,
    langue_du_tournoi,
    lieu_affiche,
    nombre_organises,
    publies,
    rattaches,
    statut_public,
)
from apps.tournois.models import Tournoi
from apps.tournois.tests.fabriques import creer_tournoi

pytestmark = pytest.mark.django_db


def test_seuls_les_tournois_en_cours_ou_termines_sont_organises() -> None:
    joue, vide = creer_jeu(ordre=1), creer_jeu(ordre=2)
    for statut in Tournoi.Statut:
        creer_tournoi([joue], statut=statut)

    jeux = Jeu.objects.annotate(nombre=nombre_organises()).order_by("ordre")

    assert [(jeu.pk, jeu.__dict__["nombre"]) for jeu in jeux] == [(joue.pk, 2), (vide.pk, 0)]


Statut = Tournoi.Statut


def jour(decalage: int, duree: int = 0) -> dict[str, Any]:
    debut = timezone.localdate() + timedelta(days=decalage)
    return {"debut": debut, "fin": debut + timedelta(days=duree)}


def remplir(**rattachement: Any) -> None:
    def creer(slug: str, statut: Tournoi.Statut, decalage: int, duree: int = 0) -> None:
        creer_tournoi(slug=slug, statut=statut, **jour(decalage, duree), **rattachement)

    creer("loin", Statut.A_VENIR, 30)
    creer("proche", Statut.INSCRIPTIONS_OUVERTES, 2)
    creer("milieu", Statut.A_VENIR, 10)
    creer("tres-loin", Statut.A_VENIR, 40)
    creer("en-cours", Statut.EN_COURS, 20)
    for rang in (3, 7, 1, 8, 2, 6):
        creer(f"passe-{rang}", Statut.TERMINE, -10 * rang)
    # Même fin que « passe-1 » : le début puis la clé départagent
    creer("passe-long", Statut.TERMINE, -15, 5)
    creer("passe-double", Statut.TERMINE, -10)
    creer("brouillon", Statut.BROUILLON, 1)
    creer("annule", Statut.ANNULE, 1)


@pytest.mark.parametrize("sorte", ["lieu", "communaute"])
def test_les_rattaches_se_comptent_et_se_classent(sorte: str) -> None:
    if sorte == "lieu":
        lieu = creer_lieu()
        remplir(lieu_accueil=lieu)
        creer_tournoi(statut=Statut.TERMINE, lieu_accueil=creer_lieu(), **jour(-1))
        tournois = lieu.tournois.all()
    else:
        communaute = creer_communaute()
        remplir(communaute=communaute)
        creer_tournoi(statut=Statut.TERMINE, communaute=creer_communaute(), **jour(-1))
        tournois = communaute.tournois.all()

    lus = rattaches(tournois)

    assert lus.nombre == 9
    assert [t.slug for t in lus.a_venir] == ["en-cours", "proche", "milieu"]
    assert [t.slug for t in lus.passes] == ["passe-double", "passe-1", "passe-long", "passe-2", "passe-3", "passe-6"]


def test_sans_tournoi_rattache_tout_est_vide() -> None:
    assert rattaches(creer_lieu().tournois.all()) == Rattaches(nombre=0, a_venir=[], passes=[])


def test_le_nombre_de_requetes_ne_depend_pas_du_volume(django_assert_num_queries: DjangoAssertNumQueries) -> None:
    lieu = creer_lieu()
    remplir(lieu_accueil=lieu)

    with django_assert_num_queries(3):
        rattaches(lieu.tournois.all())


def test_seul_le_brouillon_n_est_pas_publie() -> None:
    for statut in Tournoi.Statut:
        creer_tournoi(slug=statut.value, statut=statut)

    assert {t.slug for t in publies()} == set(Tournoi.Statut.values) - {"brouillon"}
    assert set(PUBLICS) == set(Tournoi.Statut.values) - {"brouillon"}


@pytest.mark.parametrize(
    ("statut", "montre"),
    [
        (Statut.A_VENIR, "a-venir"),
        (Statut.INSCRIPTIONS_OUVERTES, "a-venir"),
        (Statut.EN_COURS, "en-cours"),
        (Statut.TERMINE, "termine"),
        (Statut.ANNULE, "annule"),
    ],
)
def test_le_statut_montre(statut: str, montre: str) -> None:
    assert statut_public(Tournoi(statut=statut)) == montre


def test_un_brouillon_n_a_pas_de_statut_montre() -> None:
    with pytest.raises(ValueError, match="brouillon"):
        statut_public(Tournoi(statut=Statut.BROUILLON))


@pytest.mark.parametrize(
    ("officiel", "homologue", "attendu"),
    [(True, False, "officiel"), (False, True, "homologue"), (False, False, "communautaire")],
)
def test_le_label(officiel: bool, homologue: bool, attendu: str) -> None:
    assert label(Tournoi(officiel=officiel, homologue=homologue)) == attendu


@pytest.mark.parametrize(
    ("champs", "francais", "anglais"),
    [
        ({"en_ligne": True}, "En ligne", "Online"),
        ({"lieu_fr": "Salle des fêtes", "lieu_en": "Village hall"}, "Salle des fêtes", "Village hall"),
        ({"lieu_fr": "Salle des fêtes"}, "Salle des fêtes", "Salle des fêtes"),
    ],
)
def test_le_lieu_affiche(champs: dict[str, Any], francais: str, anglais: str) -> None:
    tournoi = Tournoi(**champs)

    assert (lieu_affiche(tournoi, "fr"), lieu_affiche(tournoi, "en")) == (francais, anglais)


def test_un_tournoi_rattache_affiche_le_nom_et_la_ville_du_lieu() -> None:
    lieu = creer_lieu(nom="Palais", ville="Cotonou", publie=False)
    tournoi = Tournoi(lieu_accueil=lieu)

    assert (lieu_affiche(tournoi, "fr"), lieu_affiche(tournoi, "en")) == ("Palais, Cotonou", "Palais, Cotonou")


def test_le_departement_affiche() -> None:
    lieu = creer_lieu(departement="borgou")

    assert departement_affiche(Tournoi(en_ligne=True)) == ""
    assert departement_affiche(Tournoi(lieu_accueil=lieu)) == "borgou"
    assert departement_affiche(Tournoi(lieu_fr="Dassa", departement="collines")) == "collines"
    assert departement_affiche(Tournoi(lieu_fr="Dassa")) == ""


@pytest.mark.parametrize(
    ("champs", "servie"),
    [
        ({"nom_fr": "Coupe", "nom_en": "Cup", "lieu_fr": "Salle", "lieu_en": "Hall"}, "en"),
        ({"nom_fr": "Coupe", "nom_en": "Cup", "presentation_fr": "Texte"}, "fr"),
        ({"nom_fr": "Coupe", "nom_en": "Cup", "en_ligne": True}, "en"),
    ],
)
def test_la_langue_d_un_tournoi(champs: dict[str, Any], servie: Langue, django_assert_num_queries: Any) -> None:
    with django_assert_num_queries(0):
        assert langue_du_tournoi(Tournoi(**champs), "en") == servie
        assert langue_du_tournoi(Tournoi(**champs), "fr") == "fr"


@pytest.mark.parametrize("champ", TEXTES_TRADUITS)
def test_chaque_texte_non_traduit_garde_le_tournoi_en_francais(champ: str) -> None:
    valeurs: dict[str, Any] = {"nom_fr": "Coupe", "nom_en": "Cup", f"{champ}_fr": "Texte", f"{champ}_en": ""}

    assert langue_du_tournoi(Tournoi(**valeurs), "en") == "fr"


def test_les_annonces_rattaches_ont_leur_lieu_precharge(django_assert_num_queries: DjangoAssertNumQueries) -> None:
    lieu = creer_lieu(nom="Palais")
    creer_tournoi(lieu_accueil=lieu)
    lus = rattaches(lieu.tournois.all())
    # Lu sans le gestionnaire du lieu, qui garderait l'objet déjà connu
    autres = rattaches(Tournoi.objects.all())

    with django_assert_num_queries(0):
        assert [lieu_affiche(t, "fr") for t in lus.a_venir + autres.a_venir] == ["Palais, Cotonou"] * 2
