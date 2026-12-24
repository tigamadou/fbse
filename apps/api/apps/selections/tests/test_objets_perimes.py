"""Un objet chargé avant une autre écriture ne doit pas la défaire : les services relisent la ligne."""

from typing import Any

import pytest

from apps.joueurs.tests.fabriques import creer_joueur
from apps.selections.models import Selection
from apps.selections.services import (
    DonneesLigne,
    DonneesSelection,
    SelectionRefusee,
    enregistrer_effectif,
    enregistrer_selection,
    publier,
    retirer,
)
from apps.selections.tests.fabriques import creer_image, creer_ligne, creer_selection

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
