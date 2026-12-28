from collections.abc import Callable
from datetime import date
from typing import Any

import pytest
from django.db import connection
from django.test.utils import CaptureQueriesContext

from apps.associations.lecture import PAR_PAGE, Annuaire, lire_annuaire, lire_fiche, publiees
from apps.associations.tests.fabriques import creer_association
from apps.federation.models import Departement
from apps.jeux.services import desactiver
from apps.jeux.tests.fabriques import creer_jeu
from apps.joueurs.tests.fabriques import creer_joueur
from apps.selections.tests.fabriques import creer_image
from apps.teams.tests.donnees import creer_retenu, passer
from apps.teams.tests.fabriques import creer_team

pytestmark = pytest.mark.django_db


def lire(**filtres: str) -> Annuaire:
    return lire_annuaire(**({"q": "", "departement": "", "ville": "", "jeu": "", "page": ""} | filtres))


def adresses(annuaire: Annuaire) -> list[str]:
    return [ligne.association.slug for ligne in annuaire.associations]


def test_publiees_ecarte_les_non_publiees() -> None:
    publiee = creer_association()
    creer_association(publiee=False)

    assert list(publiees()) == [publiee]


def test_une_base_vide() -> None:
    annuaire = lire()

    assert (annuaire.base, annuaire.total, annuaire.departements, annuaire.page) == (0, 0, 0, 1)
    assert annuaire.par_page == PAR_PAGE == 12
    assert (annuaire.associations, annuaire.filtre_villes, annuaire.filtre_jeux) == ([], [], [])
    assert annuaire.filtre_departements == list(Departement.values)


def test_une_association_non_publiee_est_partout_absente() -> None:
    creer_association(slug="visible")
    cachee = creer_association(slug="cachee", publiee=False, ville="Parakou", departement="borgou")
    creer_team(association=cachee)

    annuaire = lire()

    assert (annuaire.base, annuaire.total, annuaire.departements) == (1, 1, 1)
    assert annuaire.filtre_villes == ["Cotonou"]
    assert adresses(annuaire) == ["visible"]
    assert lire_fiche("cachee") is None
    assert lire_fiche("inconnue") is None


@pytest.mark.parametrize(
    ("q", "trouvees"),
    [
        ("etoi", ["etoiles"]),
        ("édz", ["etoiles"]),
        ("etoi edz", ["etoiles"]),
        ("%", []),
        ("_", []),
        ("\\", []),
        ("z" * 300, []),
        ("\x00", ["autre", "etoiles"]),
    ],
)
def test_la_recherche_par_nom_ou_sigle_sans_accent(q: str, trouvees: list[str]) -> None:
    creer_association(slug="etoiles", nom="Étoiles", sigle="EDZ")
    creer_association(slug="autre", nom="Autre", sigle="AUT")

    annuaire = lire(q=q)

    assert adresses(annuaire) == trouvees
    assert (annuaire.base, annuaire.total) == (2, len(trouvees))


def test_les_filtres_seuls_puis_cumules() -> None:
    tekken, mlbb = creer_jeu(slug="tekken-8"), creer_jeu(slug="mlbb")
    a = creer_association(slug="a", nom="A")
    b = creer_association(slug="b", nom="B", ville="Parakou", departement="borgou")
    creer_association(slug="c", nom="C", departement="atlantique")
    creer_team([tekken], association=a)
    creer_team([tekken, mlbb], association=a)
    creer_team([mlbb], association=b)
    creer_team([tekken])

    assert adresses(lire(departement="borgou")) == ["b"]
    assert adresses(lire(ville="Cotonou")) == ["a", "c"]
    assert adresses(lire(jeu="mlbb")) == ["a", "b"]
    par_jeu = lire(jeu="tekken-8")
    assert [(ligne.association, ligne.teams) for ligne in par_jeu.associations] == [(a, 2)]
    assert par_jeu.total == 1
    assert adresses(lire(jeu="mlbb", ville="Cotonou", departement="littoral", q="a")) == ["a"]
    assert adresses(lire(jeu="mlbb", departement="atlantique")) == []


def test_les_valeurs_inconnues_sont_ignorees() -> None:
    creer_association(slug="a")

    annuaire = lire(departement="paris", ville="Lokossa", jeu="inconnu", page="-1")

    assert (adresses(annuaire), annuaire.total, annuaire.page) == (["a"], 1, 1)


def test_un_jeu_desactive_quitte_les_filtres() -> None:
    second, premier = creer_jeu(slug="mlbb", ordre=2), creer_jeu(slug="tekken-8", ordre=1)
    creer_team([second], association=creer_association(slug="a"))
    creer_association(slug="b")

    assert lire().filtre_jeux == [premier, second]
    desactiver(second)

    assert lire().filtre_jeux == [premier]
    assert adresses(lire(jeu="mlbb")) == ["a", "b"]


def test_les_departements_couverts_et_les_villes_une_fois() -> None:
    creer_association(ville="Cotonou")
    creer_association(ville="Cotonou")
    creer_association(ville="Akpakpa")

    annuaire = lire()

    assert annuaire.departements == 1
    assert annuaire.filtre_villes == ["Akpakpa", "Cotonou"]


def test_le_tri_par_nom_sans_accent_ni_casse() -> None:
    creer_association(slug="z", nom="zeta")
    creer_association(slug="e", nom="Écho")
    creer_association(slug="b", nom="bravo")
    creer_association(slug="f2", nom="Fox")
    creer_association(slug="f1", nom="fox")

    assert adresses(lire()) == ["b", "e", "f1", "f2", "z"]


def test_les_pages() -> None:
    for numero in range(13):
        creer_association(slug=f"a{numero:02}", nom=f"A{numero:02}")

    assert (lire().page, len(lire().associations)) == (1, 12)
    derniere = lire(page="50")
    assert (derniere.page, adresses(derniere), derniere.total) == (2, ["a12"], 13)
    assert lire(page="x").page == 1


def test_la_fiche_cite_ses_teams_et_leurs_membres() -> None:
    tekken, mlbb = creer_jeu(slug="tekken-8", ordre=1), creer_jeu(slug="mlbb", ordre=2)
    club = creer_association(slug="cec", image=creer_image())
    seconde = creer_team([mlbb, tekken], association=club, nom="Zèbres", logo=creer_image())
    premiere = creer_team(association=club, nom="Étoiles")
    creer_team(nom="Ailleurs", association=creer_association())
    joueur = creer_joueur()
    passer(seconde, joueur, date(2025, 1, 1))
    passer(seconde, joueur, date(2025, 2, 1), role="entraineur")
    passer(seconde, creer_retenu("mineur"), date(2025, 1, 1))
    passer(seconde, creer_joueur(), date(2025, 1, 1), date(2025, 6, 1))

    fiche = lire_fiche("cec")

    assert fiche is not None
    assert (fiche.association, fiche.association.image) == (club, club.image)
    assert [(ligne.team, ligne.membres) for ligne in fiche.teams] == [(premiere, 0), (seconde, 2)]
    assert [ligne.jeu for ligne in fiche.teams[1].team.jeux.all()] == [mlbb, tekken]


def test_une_fiche_sans_team() -> None:
    creer_association(slug="cec")

    fiche = lire_fiche("cec")

    assert fiche is not None
    assert fiche.teams == []


def compter(lecture: Callable[[], Any]) -> int:
    with CaptureQueriesContext(connection) as requetes:
        lecture()
    return len(requetes)


def test_le_nombre_de_requetes_ne_depend_pas_du_volume() -> None:
    jeu = creer_jeu()

    def parcourir_l_annuaire() -> None:
        for ligne in lire().associations:
            assert ligne.association.image is not None
            assert ligne.teams == 1

    def parcourir_la_fiche() -> None:
        fiche = lire_fiche("cec")
        assert fiche is not None
        assert fiche.association.image is not None
        for ligne in fiche.teams:
            assert ligne.team.logo is not None
            assert [jeu_de.jeu for jeu_de in ligne.team.jeux.all()] == [jeu]

    premiere = creer_association(slug="cec", image=creer_image())
    creer_team([jeu], association=premiere, logo=creer_image())
    annuaire, fiche = compter(parcourir_l_annuaire), compter(parcourir_la_fiche)

    for _ in range(11):
        creer_team([jeu], association=creer_association(image=creer_image()), logo=creer_image())
    assert compter(parcourir_l_annuaire) == annuaire
    for _ in range(4):
        creer_team([jeu], association=premiere, logo=creer_image())
    assert compter(parcourir_la_fiche) == fiche
