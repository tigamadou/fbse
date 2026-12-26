"""Un objet chargé avant une autre écriture ne doit pas la défaire : les services relisent la ligne."""

from collections.abc import Callable
from datetime import date
from typing import Any

import pytest
from django.db import models

from apps.joueurs.models import Joueur
from apps.joueurs.tests.fabriques import creer_joueur
from apps.selections.models import Echeance, Resultat, Selection
from apps.selections.services import (
    DonneesEcheance,
    DonneesLigne,
    DonneesResultat,
    DonneesSelection,
    DonneesStaff,
    SelectionRefusee,
    enregistrer_echeance,
    enregistrer_effectif,
    enregistrer_resultat,
    enregistrer_selection,
    enregistrer_staff,
    publier,
    retirer,
)
from apps.selections.tests.fabriques import (
    creer_echeance,
    creer_image,
    creer_ligne,
    creer_resultat,
    creer_selection,
)

pytestmark = pytest.mark.django_db


def relire(selection: Selection) -> Selection:
    return Selection.objects.get(pk=selection.pk)


def brouillon() -> Selection:
    return creer_selection(etat="brouillon", publiee_le=None)


def donnees(selection: Selection, **champs: str) -> DonneesSelection:
    valeurs: dict[str, Any] = {"categorie": selection.categorie, "saison": "2028"} | champs
    return DonneesSelection(jeu=selection.jeu, **valeurs)


def test_modifier_apres_un_retrait_ne_republie_pas() -> None:
    perimee = publier(brouillon())
    publiee_le = perimee.publiee_le
    retirer(relire(perimee))

    enregistrer_selection(donnees(perimee), perimee)

    relue = relire(perimee)
    assert (relue.etat, relue.publiee_le, relue.saison) == ("retiree", publiee_le, "2028")


def test_modifier_apres_une_publication_garde_l_adresse_figee() -> None:
    perimee = brouillon()
    publier(relire(perimee))

    with pytest.raises(SelectionRefusee, match="categorie"):
        enregistrer_selection(donnees(perimee, categorie="feminin"), perimee)

    relue = relire(perimee)
    assert (relue.etat, relue.categorie, relue.slug) == ("publiee", "open", perimee.slug)
    assert relue.publiee_le is not None


def test_publier_un_objet_perime_garde_la_premiere_date() -> None:
    perimee = brouillon()
    publiee_le = retirer(publier(relire(perimee))).publiee_le

    publier(perimee)

    relue = relire(perimee)
    assert (relue.etat, relue.publiee_le) == ("publiee", publiee_le)


def test_retirer_un_objet_perime_retire_la_selection_publiee() -> None:
    perimee = brouillon()
    publier(relire(perimee))

    retirer(perimee)

    assert relire(perimee).etat == "retiree"


def test_la_photo_ajoutee_entre_temps_est_detachee() -> None:
    selection = creer_selection()
    creer_ligne(selection, creer_joueur(mineur=True))
    perimee = relire(selection)
    Selection.objects.filter(pk=selection.pk).update(image=creer_image())

    enregistrer_effectif(perimee, [])

    assert relire(selection).image is None


def test_une_selection_passee_en_jeunes_entre_temps_marque_les_joueurs() -> None:
    selection = brouillon()
    perimee = relire(selection)
    enregistrer_selection(donnees(selection, categorie="jeunes"), selection)
    joueur = creer_joueur()

    enregistrer_effectif(perimee, [DonneesLigne(joueur=joueur, statut="titulaire")])

    joueur.refresh_from_db()
    assert joueur.mineur


def modifier_echeance(echeance: Echeance) -> None:
    donnees = DonneesEcheance(
        nom_fr="Nom", debut=date(2027, 3, 1), precision="jour", type="competition", selections=[creer_selection()]
    )
    enregistrer_echeance(donnees, echeance)


def modifier_resultat(resultat: Resultat) -> None:
    donnees = DonneesResultat(selection=resultat.selection, rang=2, competition_fr="Nom", mois=date(2027, 3, 1))
    enregistrer_resultat(donnees, resultat)


def supprimer_ailleurs(objet: models.Model) -> None:
    """L'objet garde sa clé : il est périmé."""
    type(objet)._default_manager.filter(pk=objet.pk).delete()


def supprimer_l_objet(objet: models.Model) -> None:
    """Django vide alors la clé de l'objet."""
    objet.delete()


@pytest.mark.parametrize("supprimer", [supprimer_ailleurs, supprimer_l_objet])
@pytest.mark.parametrize(
    ("creer", "modifier"),
    [
        (lambda: creer_echeance([creer_selection()]), modifier_echeance),
        (lambda: creer_resultat(creer_selection()), modifier_resultat),
    ],
    ids=["echeance", "resultat"],
)
def test_un_objet_supprime_n_est_pas_recree[M: models.Model](
    creer: Callable[[], M], modifier: Callable[[M], None], supprimer: Callable[[models.Model], None]
) -> None:
    objet = creer()
    supprimer(objet)

    with pytest.raises(SelectionRefusee, match="n'existe plus"):
        modifier(objet)

    assert not type(objet)._default_manager.exists()


@pytest.mark.parametrize("supprimer", [supprimer_ailleurs, supprimer_l_objet])
@pytest.mark.parametrize(
    "ecrire",
    [
        lambda selection: enregistrer_selection(donnees(selection), selection),
        lambda selection: enregistrer_effectif(selection, []),
        lambda selection: enregistrer_staff(selection, [DonneesStaff(nom="Prénom Nom", role_fr="Coach")]),
        publier,
        retirer,
    ],
    ids=["selection", "effectif", "staff", "publier", "retirer"],
)
def test_une_selection_supprimee_est_refusee(
    ecrire: Callable[[Selection], object], supprimer: Callable[[models.Model], None]
) -> None:
    selection = creer_selection()
    supprimer(selection)

    with pytest.raises(SelectionRefusee, match="selection : n'existe plus"):
        ecrire(selection)

    assert not Selection.objects.exists()


@pytest.mark.parametrize("passee_entre_temps", [False, True], ids=["deja-jeunes", "passee-entre-temps"])
def test_un_nom_ajoute_entre_temps_est_vu(passee_entre_temps: bool) -> None:
    selection = brouillon()
    perimee = relire(selection)
    enregistrer_selection(donnees(selection, categorie="jeunes"), selection)
    if not passee_entre_temps:
        perimee = relire(selection)
    joueur = creer_joueur(pseudo="Kpakpato")
    Joueur.objects.filter(pk=joueur.pk).update(prenom="Prenomsecret", nom="Nomsecret")

    with pytest.raises(SelectionRefusee, match=r"^joueur : Kpakpato : retirer le nom"):
        enregistrer_effectif(perimee, [DonneesLigne(joueur=joueur, statut="titulaire")])

    assert not relire(selection).effectif.exists()
