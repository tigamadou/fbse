from collections.abc import Callable
from datetime import date
from typing import Any

import pytest
from django.db import connection
from django.test.utils import CaptureQueriesContext

from apps.jeux.tests.fabriques import creer_jeu
from apps.joueurs.models import Joueur
from apps.joueurs.tests.fabriques import creer_joueur
from apps.selections.models import Echeance, Effectif, Resultat, Selection, Staff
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
)
from apps.selections.tests.fabriques import creer_image, creer_ligne, creer_selection

pytestmark = pytest.mark.django_db

ETAPE = {"titre": "Classement", "texte": "Les quatre premiers."}


def donnees(**champs: Any) -> DonneesSelection:
    valeurs: dict[str, Any] = {"categorie": "open", "saison": "2026–2027"} | champs
    if "jeu" not in valeurs:
        valeurs["jeu"] = creer_jeu()
    return DonneesSelection(**valeurs)


def ligne(joueur: Joueur | None = None, **champs: Any) -> DonneesLigne:
    valeurs: dict[str, Any] = {"joueur": joueur or creer_joueur(), "statut": "titulaire"}
    return DonneesLigne(**(valeurs | champs))


def echeance(**champs: Any) -> DonneesEcheance:
    valeurs: dict[str, Any] = {
        "nom_fr": "Stage",
        "debut": date(2027, 3, 17),
        "precision": "jour",
        "type": "preparation",
    } | champs
    if "selections" not in valeurs:
        valeurs["selections"] = [creer_selection()]
    return DonneesEcheance(**valeurs)


def resultat(**champs: Any) -> DonneesResultat:
    valeurs: dict[str, Any] = {"rang": 2, "competition_fr": "Mondial", "mois": date(2027, 3, 17)} | champs
    if "selection" not in valeurs:
        valeurs["selection"] = creer_selection()
    return DonneesResultat(**valeurs)


def mineur(joueur: Joueur) -> bool:
    joueur.refresh_from_db()
    return joueur.mineur


def test_slug_tire_du_jeu_et_de_la_categorie() -> None:
    jeu = creer_jeu(slug="tekken-8")

    selection = enregistrer_selection(
        donnees(jeu=jeu, saison=" 2026 ", accroche_fr="Accroche", etapes_fr=[ETAPE], etapes_en=[ETAPE])
    )

    selection.refresh_from_db()
    assert (selection.slug, selection.saison, selection.etat) == ("tekken-8-open", "2026", "brouillon")
    assert selection.etapes_fr == selection.etapes_en == [ETAPE]

    renommee = enregistrer_selection(donnees(jeu=jeu, categorie="feminin"), selection)

    assert renommee.slug == "tekken-8-feminin"
    assert renommee.etapes_fr == []


def test_jeu_et_categorie_figes_apres_publication() -> None:
    selection = creer_selection(slug="ancien-open")
    jeu = selection.jeu

    with pytest.raises(SelectionRefusee, match="categorie"):
        enregistrer_selection(donnees(jeu=jeu, categorie="feminin"), selection)
    with pytest.raises(SelectionRefusee, match="jeu"):
        enregistrer_selection(donnees(), selection)
    enregistrer_selection(donnees(jeu=jeu, saison="2028"), selection)

    selection.refresh_from_db()
    assert (selection.jeu, selection.categorie, selection.slug, selection.saison) == (
        jeu,
        "open",
        "ancien-open",
        "2028",
    )


def test_une_seule_selection_par_jeu_et_categorie() -> None:
    existante = creer_selection()

    with pytest.raises(SelectionRefusee, match="categorie"):
        enregistrer_selection(donnees(jeu=existante.jeu))


@pytest.mark.parametrize(
    ("champs", "champ"),
    [
        ({"categorie": "senior"}, "categorie"),
        ({"saison": "  "}, "saison"),
        ({"saison": "x" * 21}, "saison"),
        ({"accroche_fr": "Accroche"}, "etapes_fr"),
        ({"etapes_fr": [ETAPE]}, "accroche_fr"),
        ({"accroche_fr": "A", "etapes_fr": [ETAPE] * 6}, "etapes_fr"),
        ({"accroche_fr": "A", "etapes_fr": [ETAPE | {"note": "x"}]}, "etapes_fr"),
        ({"accroche_fr": "A", "etapes_fr": ["texte"]}, "etapes_fr"),
        ({"accroche_fr": "A", "etapes_fr": [ETAPE | {"titre": " "}]}, "etapes_fr"),
        ({"accroche_fr": "A", "etapes_fr": [ETAPE | {"texte": 3}]}, "etapes_fr"),
        ({"accroche_fr": "A", "etapes_fr": [ETAPE | {"titre": "x" * 81}]}, "etapes_fr"),
        ({"accroche_fr": "A", "etapes_fr": [ETAPE | {"texte": "x" * 501}]}, "etapes_fr"),
        ({"accroche_fr": "A", "etapes_fr": [ETAPE] * 3, "etapes_en": [ETAPE] * 2}, "etapes_en"),
        ({"accroche_en": "<b>A</b>"}, "accroche_en"),
    ],
)
def test_selection_refusee(champs: dict[str, Any], champ: str) -> None:
    with pytest.raises(SelectionRefusee, match=champ):
        enregistrer_selection(donnees(**champs))

    assert not Selection.objects.exists()


@pytest.mark.parametrize(
    ("lignes", "champ"),
    [
        (lambda: [ligne(capitaine=True), ligne(capitaine=True)], "capitaine"),
        (lambda: [ligne(joueur := creer_joueur()), ligne(joueur)], "joueur"),
        (lambda: [ligne(statut="reserve")], "statut"),
        (lambda: [ligne(rang=0)], "rang"),
        (lambda: [ligne(nombre_selections=-1)], "nombre_selections"),
        (lambda: [ligne(rang=2**31)], "rang"),
    ],
)
def test_un_effectif_refuse_garde_l_ancien(lignes: Callable[[], list[DonneesLigne]], champ: str) -> None:
    selection = creer_selection(categorie="jeunes")
    ancienne = creer_ligne(selection)
    nouvelles = lignes()

    with pytest.raises(SelectionRefusee, match=champ):
        enregistrer_effectif(selection, nouvelles)

    assert list(Effectif.objects.all()) == [ancienne]
    assert not any(mineur(nouvelle.joueur) for nouvelle in nouvelles)


def test_effectif_remplace_dans_l_ordre_saisi() -> None:
    selection = creer_selection()
    creer_ligne(selection)
    premier, second = creer_joueur(), creer_joueur()

    enregistrer_effectif(
        selection, [ligne(premier, capitaine=True, rang=5, nombre_selections=0), ligne(second, statut="remplacant")]
    )

    assert [
        (e.joueur, e.statut, e.capitaine, e.rang, e.nombre_selections, e.ordre) for e in selection.effectif.all()
    ] == [
        (premier, "titulaire", True, 5, 0, 0),
        (second, "remplacant", False, None, None, 1),
    ]


def test_staff_remplace() -> None:
    selection = creer_selection()
    enregistrer_staff(selection, [DonneesStaff(nom="Ancien", role_fr="Coach")])

    enregistrer_staff(
        selection,
        [
            DonneesStaff(nom=" Prénom Nom ", role_fr="Sélectionneur", role_en="Head coach"),
            DonneesStaff(nom="B", role_fr="C"),
        ],
    )

    assert list(selection.staff.values_list("nom", "role_fr", "role_en", "ordre")) == [
        ("Prénom Nom", "Sélectionneur", "Head coach", 0),
        ("B", "C", "", 1),
    ]


@pytest.mark.parametrize(
    ("membre", "champ"),
    [
        (DonneesStaff(nom="<b>Nom</b>", role_fr="Coach"), "nom"),
        (DonneesStaff(nom="Nom", role_fr=""), "role_fr"),
        (DonneesStaff(nom="Nom", role_fr="Coach", role_en="x" * 81), "role_en"),
    ],
)
def test_staff_refuse_garde_l_ancien(membre: DonneesStaff, champ: str) -> None:
    selection = creer_selection()
    enregistrer_staff(selection, [DonneesStaff(nom="Ancien", role_fr="Coach")])

    with pytest.raises(SelectionRefusee, match=champ):
        enregistrer_staff(selection, [membre])

    assert list(Staff.objects.values_list("nom", flat=True)) == ["Ancien"]


def test_date_au_mois_ramenee_au_premier() -> None:
    au_mois = enregistrer_echeance(echeance(precision="mois"))
    au_jour = enregistrer_echeance(echeance())
    acquis = enregistrer_resultat(resultat())

    assert (au_mois.debut, au_jour.debut, acquis.mois) == (date(2027, 3, 1), date(2027, 3, 17), date(2027, 3, 1))


def test_echeance_et_resultat_se_modifient() -> None:
    cible = creer_selection()
    stage = enregistrer_echeance(echeance())
    acquis = enregistrer_resultat(resultat())

    enregistrer_echeance(echeance(nom_fr="Mondial", type="competition", selections=[cible]), stage)
    enregistrer_resultat(resultat(rang=1, selection=cible), acquis)

    assert list(Echeance.objects.values_list("nom_fr", "type")) == [("Mondial", "competition")]
    assert list(stage.selections.all()) == [cible]
    assert list(Resultat.objects.values_list("rang", "selection")) == [(1, cible.pk)]


@pytest.mark.parametrize(
    ("champs", "champ"),
    [
        ({"selections": []}, "selections"),
        ({"nom_fr": "<b>Stage</b>"}, "nom_fr"),
        ({"nom_en": "x" * 151}, "nom_en"),
        ({"lieu_fr": "x" * 121}, "lieu_fr"),
        ({"precision": "annee"}, "precision"),
        ({"type": "stage"}, "type"),
    ],
)
def test_echeance_refusee(champs: dict[str, Any], champ: str) -> None:
    with pytest.raises(SelectionRefusee, match=champ):
        enregistrer_echeance(echeance(**champs))

    assert not Echeance.objects.exists()


@pytest.mark.parametrize(
    ("champs", "champ"),
    [
        ({"rang": 0}, "rang"),
        ({"competition_fr": " "}, "competition_fr"),
        ({"competition_en": "a\x00"}, "competition_en"),
    ],
)
def test_resultat_refuse(champs: dict[str, Any], champ: str) -> None:
    with pytest.raises(SelectionRefusee, match=champ):
        enregistrer_resultat(resultat(**champs))

    assert not Resultat.objects.exists()


def test_entrer_en_jeunes_marque_le_joueur() -> None:
    joueur, autre = creer_joueur(), creer_joueur()

    enregistrer_effectif(creer_selection(categorie="jeunes"), [ligne(joueur)])
    enregistrer_effectif(creer_selection(), [ligne(autre)])

    assert (mineur(joueur), mineur(autre)) == (True, False)


def test_le_marqueur_reste_apres_la_sortie() -> None:
    selection, joueur = creer_selection(categorie="jeunes"), creer_joueur()
    enregistrer_effectif(selection, [ligne(joueur)])

    enregistrer_effectif(selection, [])

    assert mineur(joueur)


def test_passer_une_selection_en_jeunes_marque_son_effectif() -> None:
    selection = creer_selection(publiee_le=None, etat="brouillon")
    joueur = creer_ligne(selection).joueur
    ailleurs = creer_ligne(creer_selection()).joueur

    enregistrer_selection(donnees(jeu=selection.jeu, categorie="jeunes"), selection)

    assert (mineur(joueur), mineur(ailleurs)) == (True, False)


def test_un_resultat_de_mineur_est_enregistre() -> None:
    joueur = creer_joueur(mineur=True)

    enregistrer_resultat(resultat(joueur=joueur))

    assert Resultat.objects.get().joueur == joueur


def equipe_avec_photo(**champs: Any) -> tuple[Selection, Joueur]:
    selection = creer_selection(image=creer_image())
    return selection, creer_ligne(selection, creer_joueur(**champs)).joueur


def photo(selection: Selection) -> object:
    selection.refresh_from_db()
    return selection.image


def test_la_sortie_d_un_mineur_detache_la_photo_d_equipe() -> None:
    selection, _ = equipe_avec_photo(mineur=True)

    enregistrer_effectif(selection, [ligne()])

    assert selection.image is None
    assert photo(selection) is None


def test_la_sortie_d_un_joueur_jeunes_ailleurs_detache_la_photo() -> None:
    selection, joueur = equipe_avec_photo()
    creer_ligne(creer_selection(categorie="jeunes", etat="brouillon", publiee_le=None), joueur)

    enregistrer_effectif(selection, [])

    assert photo(selection) is None


def test_la_sortie_d_un_adulte_garde_la_photo() -> None:
    selection, _ = equipe_avec_photo()

    enregistrer_effectif(selection, [ligne()])

    assert photo(selection) is not None


def test_un_mineur_qui_reste_garde_la_photo_enregistree() -> None:
    selection, joueur = equipe_avec_photo(mineur=True)

    enregistrer_effectif(selection, [ligne(joueur), ligne()])

    assert photo(selection) is not None


def nomme(pseudo: str = "Kpakpato", **champs: object) -> Joueur:
    return creer_joueur(pseudo=pseudo, prenom="Prenomsecret", nom="Nomsecret", **champs)


def refus_des_nommes(pseudos: str) -> str:
    return f"^joueur : {pseudos} : retirer le nom avant une sélection Jeunes$"


ECRITURES = ("INSERT", "UPDATE", "DELETE")


def aucune_ecriture(requetes: CaptureQueriesContext) -> bool:
    return not any(requete["sql"].startswith(ECRITURES) for requete in requetes.captured_queries)


def test_une_selection_jeunes_refuse_un_joueur_nomme() -> None:
    selection = creer_selection(categorie="jeunes", image=creer_image())
    sortant = creer_ligne(selection, creer_joueur(mineur=True))
    coequipier = creer_joueur()
    nouvelles = [ligne(nomme("Zed")), ligne(coequipier), ligne(nomme("Abalo"))]

    with pytest.raises(SelectionRefusee, match=refus_des_nommes("Abalo, Zed")) as refus:
        enregistrer_effectif(selection, nouvelles)

    assert "secret" not in str(refus.value)
    assert list(Effectif.objects.all()) == [sortant]
    assert photo(selection) is not None
    assert not any(mineur(nouvelle.joueur) for nouvelle in nouvelles)


def test_passer_en_jeunes_refuse_un_joueur_nomme() -> None:
    selection = creer_selection(publiee_le=None, etat="brouillon", slug="ancien-open")
    creer_ligne(selection, nomme())
    coequipier = creer_ligne(selection).joueur

    with pytest.raises(SelectionRefusee, match=refus_des_nommes("Kpakpato")):
        enregistrer_selection(donnees(jeu=selection.jeu, categorie="jeunes", saison="2029"), selection)

    selection.refresh_from_db()
    assert (selection.categorie, selection.slug, selection.saison) == ("open", "ancien-open", "2026–2027")
    assert not mineur(coequipier)


def test_une_selection_jeunes_existante_refuse_toute_reecriture_avec_un_nomme() -> None:
    selection = creer_selection(categorie="jeunes")
    creer_ligne(selection, nomme())

    with pytest.raises(SelectionRefusee, match=refus_des_nommes("Kpakpato")):
        enregistrer_selection(donnees(jeu=selection.jeu, categorie="jeunes", saison="2029"), selection)

    selection.refresh_from_db()
    assert selection.saison == "2026–2027"


def test_un_joueur_nomme_peut_sortir_d_une_selection_jeunes() -> None:
    selection = creer_selection(categorie="jeunes")
    creer_ligne(selection, nomme())

    enregistrer_effectif(selection, [])

    assert not selection.effectif.exists()


@pytest.mark.parametrize("porte", ["effectif", "categorie"])
def test_le_refus_precede_toute_ecriture(porte: str) -> None:
    categorie = "jeunes" if porte == "effectif" else "open"
    selection = creer_selection(categorie=categorie, publiee_le=None, etat="brouillon", image=creer_image())
    joueur = creer_ligne(selection, nomme()).joueur
    creer_ligne(selection, creer_joueur(mineur=True))

    lignes, champs = [ligne(joueur)], donnees(jeu=selection.jeu, categorie="jeunes")

    def ecrire() -> None:
        if porte == "effectif":
            enregistrer_effectif(selection, lignes)
        else:
            enregistrer_selection(champs, selection)

    with CaptureQueriesContext(connection) as requetes, pytest.raises(SelectionRefusee):
        ecrire()

    assert requetes.captured_queries
    assert aucune_ecriture(requetes)


def test_une_selection_jeunes_accepte_des_joueurs_sans_nom() -> None:
    selection = creer_selection(categorie="jeunes", publiee_le=None, etat="brouillon")
    joueur = creer_joueur()

    enregistrer_effectif(selection, [ligne(joueur)])
    enregistrer_selection(donnees(jeu=selection.jeu, categorie="jeunes"), selection)

    assert mineur(joueur)


def test_une_selection_open_accepte_un_joueur_nomme() -> None:
    selection, joueur = creer_selection(publiee_le=None, etat="brouillon"), nomme()

    enregistrer_effectif(selection, [ligne(joueur)])
    enregistrer_selection(donnees(jeu=selection.jeu), selection)

    assert not mineur(joueur)
