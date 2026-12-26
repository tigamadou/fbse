from collections.abc import Callable

import pytest
from django.db import connection
from django.test.utils import CaptureQueriesContext
from pytest_django import DjangoAssertNumQueries

from apps.joueurs.models import Joueur
from apps.joueurs.tests.fabriques import creer_joueur
from apps.selections.mineurs import LignePublique, RegleMineurs
from apps.selections.models import Selection
from apps.selections.tests.fabriques import creer_image, creer_ligne, creer_resultat, creer_selection

pytestmark = pytest.mark.django_db


def en_jeunes(joueur: Joueur, **champs: object) -> Joueur:
    creer_ligne(creer_selection(categorie="jeunes", **champs), joueur)
    return joueur


@pytest.mark.parametrize(
    "origine",
    [
        lambda: creer_joueur(mineur=True),
        lambda: creer_joueur(masque=True),
        lambda: en_jeunes(creer_joueur()),
        lambda: en_jeunes(creer_joueur(), etat="brouillon", publiee_le=None),
        lambda: en_jeunes(creer_joueur(), etat="retiree"),
    ],
    ids=["marque", "masque", "jeunes-publiee", "jeunes-brouillon", "jeunes-retiree"],
)
def test_est_retenu(origine: Callable[[], Joueur]) -> None:
    joueur, adulte = origine(), creer_joueur()

    regle = RegleMineurs.charger()

    assert (regle.est_retenu(joueur), regle.est_retenu(adulte)) == (True, False)


def test_ligne_de_mineur_egale_a_celle_d_un_adulte_sans_rien() -> None:
    selection = creer_selection()
    mineur = creer_ligne(
        selection,
        creer_joueur(pseudo="Sika", slug="a", mineur=True, image=creer_image()),
        capitaine=True,
        nombre_selections=654,
        rang=987,
    )
    adulte = creer_ligne(creer_selection(), creer_joueur(pseudo="Sika", slug="b"))

    regle = RegleMineurs.charger()

    assert regle.ligne(mineur) == regle.ligne(adulte) == LignePublique("Sika", "titulaire", False, None, None, None)


def test_ligne_d_adulte_complete() -> None:
    image = creer_image()
    ligne = creer_ligne(
        creer_selection(),
        creer_joueur(pseudo="Agbo", image=image),
        statut="remplacant",
        capitaine=True,
        nombre_selections=4,
        rang=2,
    )

    assert RegleMineurs.charger().ligne(ligne) == LignePublique("Agbo", "remplacant", True, 4, 2, image)


def jeunes_vide() -> Selection:
    return creer_selection(categorie="jeunes", image=creer_image())


def un_mineur_parmi_des_adultes() -> Selection:
    selection = creer_selection(image=creer_image())
    creer_ligne(selection)
    creer_ligne(selection, creer_joueur(mineur=True))
    return selection


def adulte_aussi_en_jeunes() -> Selection:
    selection = creer_selection(image=creer_image())
    en_jeunes(creer_ligne(selection).joueur)
    return selection


@pytest.mark.parametrize("cas", [jeunes_vide, un_mineur_parmi_des_adultes, adulte_aussi_en_jeunes])
def test_photo_retenue(cas: Callable[[], Selection]) -> None:
    selection = cas()

    assert RegleMineurs.charger().photo(selection) is None


def test_photo_d_adultes_publiee() -> None:
    selection = creer_selection(image=creer_image())
    creer_ligne(selection)

    assert RegleMineurs.charger().photo(selection) == selection.image


def test_resultat_de_mineur_sans_nom() -> None:
    resultat = creer_resultat(creer_selection(), joueur=creer_joueur(mineur=True))

    assert RegleMineurs.charger().joueur_du_resultat(resultat) is None


def test_resultat_jeunes_sans_nom_meme_apres_la_sortie_du_joueur() -> None:
    # Marqueur levé et plus aucune ligne en Jeunes : le résultat reste celui d'un jeune
    resultat = creer_resultat(creer_selection(categorie="jeunes"), joueur=creer_joueur(mineur=False))

    assert RegleMineurs.charger().joueur_du_resultat(resultat) is None


def test_resultat_d_adulte_nomme() -> None:
    selection = creer_selection()
    nomme = creer_resultat(selection, joueur=creer_joueur(pseudo="Agbo"))
    collectif = creer_resultat(selection)

    regle = RegleMineurs.charger()

    assert (regle.joueur_du_resultat(nomme), regle.joueur_du_resultat(collectif)) == ("Agbo", None)


def test_une_seule_requete_pour_charger(django_assert_num_queries: DjangoAssertNumQueries) -> None:
    for _ in range(3):
        en_jeunes(creer_joueur(mineur=True))

    with django_assert_num_queries(1):
        regle = RegleMineurs.charger()

    with CaptureQueriesContext(connection) as requetes:
        regle.est_retenu(creer_joueur())
    assert all("effectif" not in requete["sql"] for requete in requetes)


def test_un_joueur_masque_est_traite_comme_un_mineur() -> None:
    selection = creer_selection(image=creer_image())
    creer_ligne(selection)
    masque = creer_joueur(pseudo="Sika", image=creer_image(), masque=True)
    ligne = creer_ligne(selection, masque, capitaine=True, nombre_selections=654, rang=987)
    resultat = creer_resultat(selection, joueur=masque)

    regle = RegleMineurs.charger()

    assert regle.ligne(ligne) == LignePublique("Sika", "titulaire", False, None, None, None)
    assert regle.photo(selection) is None
    assert regle.joueur_du_resultat(resultat) is None


def test_des_profils_liables_sans_effectif() -> None:
    selection = creer_selection()

    assert RegleMineurs.charger().profils_liables(selection)


def test_des_profils_liables_quand_tous_sont_affichables() -> None:
    selection = creer_selection()
    creer_ligne(selection)
    creer_ligne(selection)

    assert RegleMineurs.charger().profils_liables(selection)


@pytest.mark.parametrize("champs", [{"mineur": True}, {"masque": True}], ids=["marque", "masque"])
def test_un_seul_retenu_interdit_tous_les_liens(champs: dict[str, object]) -> None:
    selection = creer_selection()
    creer_ligne(selection)
    creer_ligne(selection, creer_joueur(**champs))

    assert not RegleMineurs.charger().profils_liables(selection)


def test_une_selection_jeunes_n_a_aucun_lien() -> None:
    selection = creer_selection(categorie="jeunes")
    creer_ligne(selection)

    assert not RegleMineurs.charger().profils_liables(selection)


def test_une_ligne_ne_nomme_que_sur_autorisation() -> None:
    noms = {"prenom": "Rodrigue", "nom": "Ahouansou"}
    affichable = creer_ligne(creer_selection(), creer_joueur(**noms))
    masque = creer_ligne(creer_selection(), creer_joueur(masque=True, **noms))

    regle = RegleMineurs.charger()

    assert regle.ligne(affichable).nom is None
    assert regle.ligne(affichable, effectif_affichable=True).nom == "Rodrigue Ahouansou"
    assert regle.ligne(masque, effectif_affichable=True).nom is None
