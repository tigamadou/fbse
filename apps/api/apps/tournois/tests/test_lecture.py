from datetime import timedelta
from typing import Any

import pytest
from django.utils import timezone
from pytest_django import DjangoAssertNumQueries

from apps.communautes.tests.fabriques import creer_communaute
from apps.jeux.models import Jeu
from apps.jeux.tests.fabriques import creer_jeu
from apps.lieux.tests.fabriques import creer_lieu
from apps.tournois.lecture import Rattaches, nombre_organises, rattaches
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
