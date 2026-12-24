from datetime import date, timedelta
from typing import Any

import pytest
from django.utils import timezone

from apps.jeux.tests.fabriques import creer_jeu
from apps.liens.services import Absent, creer_lien
from apps.selections.lecture import code_courant, etat_public, lister, prochaine, publiees
from apps.selections.models import Selection
from apps.selections.tests.fabriques import creer_echeance, creer_resultat, creer_selection

pytestmark = pytest.mark.django_db


def cachee(etat: str, **champs: Any) -> Selection:
    publiee_le = None if etat == "brouillon" else timezone.now()
    return creer_selection(etat=etat, publiee_le=publiee_le, **champs)


def slugs(selections: list[Selection]) -> list[str]:
    return [selection.slug for selection in selections]


def test_ordre_des_cartes() -> None:
    second = creer_jeu(nom="Alpha", ordre=2)
    premier = creer_jeu(nom="Zoulou", ordre=1)
    for jeu, categorie in [(second, "open"), (premier, "jeunes"), (premier, "open"), (premier, "feminin")]:
        creer_selection(jeu=jeu, categorie=categorie, slug=f"{jeu.nom}-{categorie}")

    page = lister("", "")

    assert slugs(page.selections) == ["Zoulou-open", "Zoulou-feminin", "Zoulou-jeunes", "Alpha-open"]
    assert page.jeux == [premier, second]


@pytest.mark.parametrize(
    ("jeu", "categorie", "attendues"),
    [
        ("A", "", ["a-open", "a-feminin"]),
        ("", "feminin", ["a-feminin"]),
        ("B", "open", ["b-open"]),
        ("B", "feminin", []),
        ("ZZ", "senior", ["a-open", "a-feminin", "b-open", "c-open"]),
        ("C", "", ["a-open", "a-feminin", "b-open", "c-open"]),
    ],
)
def test_filtres(jeu: str, categorie: str, attendues: list[str]) -> None:
    a = creer_jeu(code="A", ordre=1)
    b = creer_jeu(code="B", ordre=2)
    c = creer_jeu(code="C", ordre=3, actif=False)
    for jeu_, categorie_ in [(a, "open"), (a, "feminin"), (b, "open"), (c, "open")]:
        selection = creer_selection(jeu=jeu_, categorie=categorie_, slug=f"{jeu_.code.lower()}-{categorie_}")
        creer_echeance([selection])
        creer_resultat(selection)

    page = lister(jeu, categorie)

    assert slugs(page.selections) == attendues
    assert (len(page.palmares), len(page.echeances)) == (4, 4)


def test_a_venir_aux_bornes() -> None:
    selection = creer_selection()
    aujourd_hui = timezone.localdate()
    mois = aujourd_hui.replace(day=1)
    bornes: dict[str, tuple[date, str]] = {
        "hier": (aujourd_hui - timedelta(days=1), "jour"),
        "aujourd'hui": (aujourd_hui, "jour"),
        "mois précédent": ((mois - timedelta(days=1)).replace(day=1), "mois"),
        "mois courant": (mois, "mois"),
        "mois suivant": ((mois + timedelta(days=31)).replace(day=1), "mois"),
    }
    for nom, (debut, precision) in bornes.items():
        creer_echeance([selection], nom_fr=nom, debut=debut, precision=precision)

    noms = [echeance.nom_fr for echeance in lister("", "").echeances]

    assert sorted(noms) == sorted(["aujourd'hui", "mois courant", "mois suivant"])
    assert noms[0] == "mois courant"


def test_prochaine_ignore_les_preparations() -> None:
    selection = creer_selection()
    dans = timezone.localdate() + timedelta(days=1)
    creer_echeance([selection], type="preparation", debut=dans)
    creer_echeance([selection], debut=dans + timedelta(days=20))
    attendue = creer_echeance([selection], debut=dans + timedelta(days=10))
    creer_selection(slug="sans")

    par_slug = {s.slug: s for s in publiees()}

    assert prochaine(par_slug[selection.slug]) == attendue
    assert prochaine(par_slug["sans"]) is None


def test_huit_resultats_six_competitions() -> None:
    selection = creer_selection()
    mois = timezone.localdate().replace(day=1)
    anciens = [creer_resultat(selection, mois=date(2020, 1, 1)) for _ in range(3)]
    recents = [creer_resultat(selection, rang=rang) for rang in (2, 1)]
    autres = [creer_resultat(selection, mois=date(2021, 1, 1), rang=rang) for rang in range(1, 6)]
    for jours in range(8):
        creer_echeance([selection], nom_fr=str(jours), debut=mois + timedelta(days=60 - jours))
    creer_echeance([selection], type="preparation")

    page = lister("", "")

    assert page.palmares == [recents[1], recents[0], *autres, anciens[0]]
    assert [echeance.nom_fr for echeance in page.echeances] == ["7", "6", "5", "4", "3", "2"]


def test_brouillon_et_retiree_absents_partout() -> None:
    visible = creer_selection(slug="visible")
    brouillon, retiree = cachee("brouillon"), cachee("retiree")
    for cache in (brouillon, retiree):
        creer_resultat(cache)
        creer_echeance([cache])
    partagee = creer_echeance([retiree, visible, brouillon], nom_fr="Partagée")

    page = lister("", "")

    assert slugs(page.selections) == ["visible"]
    assert page.palmares == []
    assert page.echeances == [partagee]
    assert slugs(list(page.echeances[0].selections.all())) == ["visible"]
    carte = prochaine(page.selections[0])
    assert carte is not None
    assert slugs(list(carte.selections.all())) == ["visible"]


@pytest.mark.parametrize(
    ("etat", "attendu"),
    [("brouillon", Absent.INTROUVABLE), ("retiree", Absent.SUPPRIME)],
)
def test_etat_public_d_une_selection_cachee(etat: str, attendu: Absent) -> None:
    assert etat_public(cachee(etat).slug) is attendu


def test_etat_public() -> None:
    selection = creer_selection(slug="visible")
    creer_selection(etat="retiree", publiee_le=None, slug="jamais-publiee")

    assert etat_public("visible") == selection
    assert etat_public("jamais-publiee") is Absent.INTROUVABLE
    assert etat_public("inconnue") is Absent.INTROUVABLE


def test_code_courant_le_plus_recent() -> None:
    selection = creer_selection()

    assert code_courant(selection) == ""

    creer_lien("s", str(selection.pk), "ancien")
    creer_lien("s", str(selection.pk), "neuf")

    assert code_courant(selection) == "neuf"
