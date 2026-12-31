"""Saisir un score, planifier, mettre en direct."""

from collections.abc import Callable
from datetime import UTC, datetime
from typing import Any

import pytest
from django.core.files.storage import storages

from apps.images.models import Image
from apps.images.services import enregistrer_image
from apps.images.tests.fabriques import cles_du_bucket, octets_image
from apps.inscriptions.tests.donnees import rendre_montrable
from apps.matchs import captures
from apps.matchs.models import Manche, Match
from apps.matchs.services import (
    DonneesManche,
    DonneesPhase,
    DonneesScore,
    SaisieConcurrente,
    SaisieRefusee,
    configurer,
    envoyer_capture,
    mettre_en_direct,
    planifier,
    retirer_capture,
    saisir,
    tirer,
)
from apps.matchs.tests.aides import (
    DOUBLE,
    SIMPLE,
    camps,
    epreuve_tiree,
    forfait,
    gagner,
    match,
    matchs,
    passer,
    releve,
    saisir_score,
)
from apps.matchs.tests.fabriques import creer_epreuve_inscrite
from apps.tournois.models import Tournoi

pytestmark = pytest.mark.django_db

CHAMPIONNAT_BO2 = DonneesPhase(format="championnat", manches=2)
Capturer = Any


def refuse(motif: str, agir: Callable[[], object]) -> None:
    avant = releve()
    with pytest.raises(SaisieRefusee, match=motif):
        agir()
    assert releve() == avant


@pytest.mark.parametrize(("a", "b", "vainqueur"), [(2, 0, "a"), (1, 2, "b")])
def test_un_score_possible_termine_le_match(a: int, b: int, vainqueur: str) -> None:
    epreuve, _ = epreuve_tiree(4)

    saisi = saisir_score(match(epreuve, 1), a, b)

    assert (saisi.etat, saisi.score_a, saisi.score_b, saisi.vainqueur, saisi.forfait) == (
        "termine",
        a,
        b,
        vainqueur,
        "",
    )
    assert saisi.version == 2


@pytest.mark.parametrize(("a", "b"), [(1, 1), (3, 0), (2, 2), (-1, 2), (1, 0)])
def test_un_score_impossible_est_refuse(a: int, b: int) -> None:
    epreuve, _ = epreuve_tiree(4)

    refuse("score : Score impossible en 3 manches", lambda: saisir_score(match(epreuve, 1), a, b))


def test_le_nul_passe_en_championnat_en_deux_manches() -> None:
    epreuve, _ = epreuve_tiree(3, CHAMPIONNAT_BO2)

    saisi = saisir_score(match(epreuve, 1), 1, 1)

    assert (saisi.etat, saisi.vainqueur) == ("termine", "")


@pytest.mark.parametrize(
    ("donnees", "motif"),
    [
        (DonneesScore(), "score : obligatoire sans forfait"),
        (DonneesScore(a=2), "score : obligatoire sans forfait"),
        (DonneesScore(forfait="c"), "forfait : inconnu"),
        (DonneesScore(forfait="a", a=2, b=0), "forfait : sans score ni manche"),
        (DonneesScore(forfait="a", manches=[DonneesManche(vainqueur="a")]), "forfait : sans score ni manche"),
        (DonneesScore(a=2, b=0, manches=[DonneesManche(vainqueur="a")]), "manches : le détail ne donne pas le score"),
        (
            DonneesScore(a=2, b=0, manches=[DonneesManche(vainqueur="a"), DonneesManche(vainqueur="b")]),
            "manches : le détail ne donne pas le score",
        ),
        (
            DonneesScore(a=2, b=0, manches=[DonneesManche(vainqueur=""), DonneesManche(vainqueur="a")]),
            "manches : le vainqueur d'une manche est « a » ou « b »",
        ),
        (
            DonneesScore(a=2, b=0, manches=[DonneesManche(vainqueur="a", score_a=1, score_b=3)] * 2),
            "manches : un score de manche contredit son vainqueur",
        ),
        (
            DonneesScore(a=0, b=2, manches=[DonneesManche(vainqueur="b", score_a=3, score_b=3)] * 2),
            "manches : un score de manche contredit son vainqueur",
        ),
        (
            DonneesScore(a=2, b=0, manches=[DonneesManche(vainqueur="a", score_a=-1)] * 2),
            "manches : un score de manche de 0 à 32767",
        ),
        (
            DonneesScore(a=2, b=0, manches=[DonneesManche(vainqueur="a", personnage_a="x" * 41)] * 2),
            "personnage : 40 caractères au plus",
        ),
        (
            DonneesScore(a=2, b=0, manches=[DonneesManche(vainqueur="a", personnage_b="<b>")] * 2),
            "personnage : le HTML est interdit",
        ),
        (DonneesScore(a=2, b=0, capture_publique=True), "capture_publique : sans capture"),
    ],
)
def test_une_saisie_incoherente_n_ecrit_rien(donnees: DonneesScore, motif: str) -> None:
    epreuve, _ = epreuve_tiree(4)

    refuse(motif, lambda: saisir(match(epreuve, 1), donnees, version=1))


def test_le_detail_des_manches_est_enregistre() -> None:
    epreuve, _ = epreuve_tiree(4)
    manches = [
        DonneesManche(vainqueur="a", score_a=3, score_b=1, personnage_a=" Jin ", personnage_b="Kazuya"),
        DonneesManche(vainqueur="b"),
        DonneesManche(vainqueur="a", score_a=3),
    ]

    saisir(match(epreuve, 1), DonneesScore(a=2, b=1, manches=manches), version=1)

    champs = ("ordre", "vainqueur", "score_a", "score_b", "personnage_a", "personnage_b")
    assert list(Manche.objects.values_list(*champs)) == [
        (1, "a", 3, 1, "Jin", "Kazuya"),
        (2, "b", None, None, "", ""),
        (3, "a", 3, None, "", ""),
    ]


def test_le_vainqueur_avance_dans_la_meme_ecriture() -> None:
    epreuve, [un, _, trois, _] = epreuve_tiree(4)

    gagner(epreuve, 1)

    finale = match(epreuve, 3)
    assert camps(finale) == (un.pk, None)
    assert finale.version == 2
    gagner(epreuve, 2, "b")
    assert camps(match(epreuve, 3)) == (un.pk, trois.pk)


def test_le_perdant_descend_en_elimination_double() -> None:
    epreuve, [un, deux, trois, quatre] = epreuve_tiree(4, DOUBLE)

    gagner(epreuve, 1)
    gagner(epreuve, 2)

    assert camps(match(epreuve, 3)) == (un.pk, deux.pk)
    assert camps(match(epreuve, 4)) == (quatre.pk, trois.pk)


@pytest.mark.parametrize(("cote", "vainqueur", "avance"), [("a", "b", 3), ("b", "a", 0)])
def test_un_forfait_fait_avancer_l_autre_camp(cote: str, vainqueur: str, avance: int) -> None:
    epreuve, inscriptions = epreuve_tiree(4)

    saisi = forfait(match(epreuve, 1), cote)

    assert (saisi.etat, saisi.forfait, saisi.vainqueur, saisi.score_a) == ("termine", cote, vainqueur, None)
    assert camps(match(epreuve, 3))[0] == inscriptions[avance].pk


def test_un_double_forfait_exempte_les_adversaires_suivants() -> None:
    epreuve, [_, _, trois, _] = epreuve_tiree(4, DOUBLE)

    saisi = forfait(match(epreuve, 1), "double")

    assert (saisi.etat, saisi.vainqueur) == ("termine", "")
    assert [match(epreuve, cle).etat for cle in (3, 4)] == ["exempte", "exempte"]
    gagner(epreuve, 2)
    assert [match(epreuve, cle).etat for cle in (3, 4)] == ["exempte", "exempte"]
    assert camps(match(epreuve, 4)) == (None, trois.pk)


@pytest.mark.parametrize(("cote", "etat"), [("a", "annule"), ("b", "a-venir")])
def test_le_second_match_de_grande_finale_ne_se_joue_qu_au_besoin(cote: str, etat: str) -> None:
    epreuve, _ = epreuve_tiree(4, DOUBLE)
    for cle in (1, 2, 3, 4, 5):
        second = match(epreuve, 7)
        assert (second.etat, *camps(second)) == ("a-venir", None, None)
        gagner(epreuve, cle)

    premiere = match(epreuve, 6)
    gagner(epreuve, 6, cote)

    second = match(epreuve, 7)
    assert second.etat == etat
    assert camps(second) == (camps(premiere) if cote == "b" else (None, None))
    if cote == "b":
        gagner(epreuve, 7)


def test_le_second_match_est_annule_si_la_premiere_ne_se_joue_pas() -> None:
    epreuve, _ = epreuve_tiree(4, DOUBLE)
    for cle in (1, 2, 3, 4):
        gagner(epreuve, cle)

    forfait(match(epreuve, 5), "double")

    assert [match(epreuve, cle).etat for cle in (6, 7)] == ["exempte", "annule"]


@pytest.mark.parametrize("statut", ["a-venir", "inscriptions-ouvertes", "annule"])
def test_on_ne_saisit_que_pendant_le_tournoi(statut: str) -> None:
    epreuve, _ = epreuve_tiree(4)
    passer(epreuve.tournoi, statut)

    refuse("statut : le tournoi n'est pas en cours", lambda: gagner(epreuve, 1))


def test_on_ne_saisit_qu_un_match_aux_deux_camps() -> None:
    epreuve, _ = epreuve_tiree(5)

    refuse("match : les deux camps ne sont pas connus", lambda: gagner(epreuve, 5))
    exempte = next(m for m in matchs(epreuve) if m.etat == "exempte")
    refuse("match : exempté", lambda: saisir_score(exempte, 2, 0))


def test_on_ne_saisit_pas_un_match_annule() -> None:
    epreuve, _ = epreuve_tiree(4, DOUBLE)
    for cle in (1, 2, 3, 4, 5, 6):
        gagner(epreuve, cle)

    refuse("match : annulé", lambda: saisir_score(match(epreuve, 7), 2, 0))


def test_une_version_depassee_est_refusee_avec_le_match_relu() -> None:
    epreuve, _ = epreuve_tiree(4)
    lu = match(epreuve, 1)
    gagner(epreuve, 1)

    with pytest.raises(SaisieConcurrente) as refus:
        saisir(lu, DonneesScore(a=0, b=2), version=lu.version)

    assert (refus.value.match.score_a, refus.value.match.version) == (2, 2)


def test_un_match_disparu_est_refuse() -> None:
    epreuve, _ = epreuve_tiree(4)
    lu = match(epreuve, 1)
    Match.objects.filter(pk=lu.pk).delete()

    with pytest.raises(SaisieRefusee, match="match : n'existe plus"):
        saisir(lu, DonneesScore(a=2, b=0), version=1)


def test_le_direct_se_pose_se_retire_et_marque_le_tournoi() -> None:
    epreuve, _ = epreuve_tiree(4)

    def en_direct() -> bool:
        return Tournoi.objects.get().en_direct

    premier = mettre_en_direct(match(epreuve, 1))
    mettre_en_direct(match(epreuve, 2))

    assert (premier.etat, premier.version, en_direct()) == ("en-direct", 1, True)
    assert mettre_en_direct(match(epreuve, 1), False).etat == "a-venir"
    assert en_direct()
    # Le score met fin au direct
    assert gagner(epreuve, 2).etat == "termine"
    assert not en_direct()


@pytest.mark.parametrize(
    ("cle", "motif"), [(1, "match : déjà terminé"), (3, "match : les deux camps ne sont pas connus")]
)
def test_le_direct_demande_un_match_jouable(cle: int, motif: str) -> None:
    epreuve, _ = epreuve_tiree(4)
    gagner(epreuve, 1)

    refuse(motif, lambda: mettre_en_direct(match(epreuve, cle)))


def test_le_direct_demande_un_tournoi_en_cours() -> None:
    epreuve, _ = epreuve_tiree(4, statut="a-venir")

    refuse("statut : le tournoi n'est pas en cours", lambda: mettre_en_direct(match(epreuve, 1)))


def test_un_match_qui_commence_date_les_matchs_qui_l_alimentent() -> None:
    epreuve, _ = epreuve_tiree(4)
    gagner(epreuve, 1)
    gagner(epreuve, 2)
    assert [m.version for m in matchs(epreuve)] == [2, 2, 3]

    mettre_en_direct(match(epreuve, 3))

    assert [m.version for m in matchs(epreuve)] == [3, 3, 3]
    # Déjà commencé : le score qui suit ne date plus rien
    gagner(epreuve, 3)
    assert [m.version for m in matchs(epreuve)] == [3, 3, 4]


def test_planifier_garde_la_version() -> None:
    epreuve, _ = epreuve_tiree(4)
    horaire = datetime(2027, 3, 6, 10, tzinfo=UTC)

    planifie = planifier(match(epreuve, 3), horaire=horaire, poste=" Poste 1 ")

    assert (planifie.horaire, planifie.poste, planifie.version) == (horaire, "Poste 1", 1)
    assert planifier(match(epreuve, 3), horaire=None).horaire is None


@pytest.mark.parametrize(
    ("champs", "motif"),
    [
        ({"horaire": datetime(2027, 3, 6, 10)}, "horaire : fuseau obligatoire"),
        ({"horaire": None, "poste": "x" * 41}, "poste : 40 caractères au plus"),
    ],
)
def test_planifier_refuse(champs: dict[str, Any], motif: str) -> None:
    epreuve, _ = epreuve_tiree(4)

    refuse(motif, lambda: planifier(match(epreuve, 1), **champs))


def test_on_ne_planifie_ni_un_bye_ni_un_tournoi_annule() -> None:
    epreuve, _ = epreuve_tiree(5)
    exempte = next(m for m in matchs(epreuve) if m.etat == "exempte")

    refuse("match : exempté", lambda: planifier(exempte, horaire=None))
    passer(epreuve.tournoi, "annule")
    refuse("match : le tournoi est annulé", lambda: planifier(match(epreuve, 4), horaire=None))


def capture() -> Image:
    return envoyer_capture(octets_image())


def publics(image: Image) -> list[bool]:
    lue = Image.objects.get(pk=image.pk)
    noms = [*(f"{largeur}.webp" for largeur, _ in lue.largeurs_hauteurs), "partage.jpg"]
    return [storages["public"].exists(f"{lue.dossier}/{nom}") for nom in noms]


def avec_capture(publique: bool, image: Image | None) -> DonneesScore:
    return DonneesScore(a=2, b=0, capture=image, capture_publique=publique)


def test_une_capture_non_publiee_n_a_aucune_copie_publique(django_capture_on_commit_callbacks: Capturer) -> None:
    epreuve, _ = epreuve_tiree(4)
    image = capture()

    with django_capture_on_commit_callbacks(execute=True):
        saisi = saisir(match(epreuve, 1), avec_capture(False, image), version=1)

    assert (saisi.capture_id, saisi.capture_publique) == (image.pk, False)
    assert not any(publics(image))
    assert storages["default"].exists(image.original.name)


def test_publier_une_capture_en_fait_une_copie_au_nom_neuf(django_capture_on_commit_callbacks: Capturer) -> None:
    epreuve, _ = epreuve_tiree(4)
    image = capture()
    ancien = image.dossier

    with django_capture_on_commit_callbacks(execute=True):
        saisi = saisir(match(epreuve, 1), avec_capture(True, image), version=1)

    assert saisi.capture is not None
    assert saisi.capture.dossier != ancien
    assert all(publics(image))
    assert not storages["public"].exists(f"{ancien}/partage.jpg")
    assert Image.objects.count() == 1
    assert storages["default"].exists(saisi.capture.original.name)


def test_retirer_une_capture_supprime_la_copie_et_garde_l_original(
    django_capture_on_commit_callbacks: Capturer,
) -> None:
    epreuve, _ = epreuve_tiree(4)
    image = capture()
    with django_capture_on_commit_callbacks(execute=True):
        saisi = saisir(match(epreuve, 1), avec_capture(True, image), version=1)

    with django_capture_on_commit_callbacks(execute=False) as apres:
        retirer_capture(saisi)
    # Rien n'est supprimé avant la validation
    assert all(publics(image))
    for rappel in apres:
        rappel()

    relu = match(epreuve, 1)
    assert (relu.capture_id, relu.capture_publique, relu.version) == (image.pk, False, saisi.version)
    assert not any(publics(image))
    assert storages["default"].exists(image.original.name)
    with django_capture_on_commit_callbacks(execute=True) as rien:
        retirer_capture(relu)
    assert rien == []


def test_une_capture_ne_sert_qu_a_un_match() -> None:
    epreuve, _ = epreuve_tiree(4)
    image = capture()
    saisir(match(epreuve, 1), avec_capture(False, image), version=1)

    refuse(
        "capture : déjà celle d'un autre match",
        lambda: saisir(match(epreuve, 2), avec_capture(False, image), version=1),
    )


@pytest.mark.parametrize("cas", ["a", "b", "jeunes"])
def test_une_capture_ne_se_publie_pas_avec_un_camp_non_affichable(
    cas: str, django_capture_on_commit_callbacks: Capturer
) -> None:
    """`a`, `b` : le côté du joueur mineur."""
    epreuve, _ = epreuve_tiree(4)
    if cas == "jeunes":
        Tournoi.objects.update(categorie="jeunes")
    else:
        joueur = getattr(match(epreuve, 1), f"camp_{cas}").joueur
        joueur.mineur = True
        joueur.save()
    avant = fichiers_publics()
    image = capture()

    def publier() -> None:
        with django_capture_on_commit_callbacks(execute=True):
            saisir(match(epreuve, 1), avec_capture(True, image), version=1)

    refuse("capture_publique : un des participants n'est pas affichable", publier)

    assert fichiers_publics() == avant


def test_retirer_la_publication_d_une_capture_gardee_supprime_la_copie(
    django_capture_on_commit_callbacks: Capturer,
) -> None:
    epreuve, _ = epreuve_tiree(4)
    with django_capture_on_commit_callbacks(execute=True):
        publie = saisir(match(epreuve, 1), avec_capture(True, capture()), version=1)
    assert publie.capture is not None

    with django_capture_on_commit_callbacks(execute=True):
        garde = saisir(publie, avec_capture(False, publie.capture), version=publie.version)

    assert (garde.capture_id, garde.capture_publique) == (publie.capture_id, False)
    assert not any(publics(publie.capture))


def test_une_capture_deja_publiee_garde_son_adresse(django_capture_on_commit_callbacks: Capturer) -> None:
    epreuve, _ = epreuve_tiree(4)
    with django_capture_on_commit_callbacks(execute=True):
        publie = saisir(match(epreuve, 1), avec_capture(True, capture()), version=1)
    assert publie.capture is not None

    with django_capture_on_commit_callbacks(execute=True):
        relu = saisir(publie, avec_capture(True, publie.capture), version=publie.version)

    assert relu.capture is not None
    assert relu.capture.dossier == publie.capture.dossier
    assert all(publics(relu.capture))


def test_une_capture_disparue_est_refusee() -> None:
    epreuve, _ = epreuve_tiree(4)
    image = capture()
    Image.objects.filter(pk=image.pk).delete()

    refuse("capture : n'existe plus", lambda: saisir(match(epreuve, 1), avec_capture(False, image), version=1))


def test_une_capture_envoyee_n_a_que_son_original_prive() -> None:
    image = envoyer_capture(octets_image())

    assert not any(publics(image))
    assert storages["default"].exists(image.original.name)


def test_un_envoi_illisible_est_refuse() -> None:
    refuse("capture : Ce fichier n'est pas une image", lambda: envoyer_capture(b"texte"))


@pytest.mark.parametrize(
    ("score", "motif"),
    [
        ({"a": 3, "b": 0, "capture_publique": True}, "score : Score impossible"),
        ({"a": 2, "b": 0, "capture_publique": True}, "capture_publique : un des participants"),
    ],
    ids=["score", "non-affichable"],
)
def test_apres_un_refus_aucun_fichier_public_ne_subsiste(score: dict[str, Any], motif: str) -> None:
    epreuve, _ = epreuve_tiree(4)
    Tournoi.objects.update(categorie="jeunes")
    avant = {cle for cle in cles_du_bucket() if "/originaux/" not in cle}
    image = capture()

    refuse(motif, lambda: saisir(match(epreuve, 1), DonneesScore(capture=image, **score), version=1))

    assert {cle for cle in cles_du_bucket() if "/originaux/" not in cle} == avant


def test_une_image_deja_publiee_ailleurs_n_est_pas_une_capture() -> None:
    epreuve, _ = epreuve_tiree(4)
    image = enregistrer_image(octets_image())

    refuse(
        "capture : à envoyer par envoyer_capture",
        lambda: saisir(match(epreuve, 1), avec_capture(False, image), version=1),
    )

    # Elle sert peut-être un article : ses déclinaisons restent
    assert all(publics(image))


@pytest.mark.parametrize("statut", ["a-venir", "inscriptions-ouvertes", "annule"])
def test_un_direct_se_retire_quand_le_tournoi_n_est_plus_en_cours(statut: str) -> None:
    epreuve, _ = epreuve_tiree(4)
    mettre_en_direct(match(epreuve, 1))
    passer(epreuve.tournoi, statut)

    assert mettre_en_direct(match(epreuve, 1), False).etat == "a-venir"
    assert not Tournoi.objects.get().en_direct
    refuse("statut : le tournoi n'est pas en cours", lambda: mettre_en_direct(match(epreuve, 1)))


def test_une_publication_depassee_par_une_autre_saisie_ne_publie_rien() -> None:
    epreuve, _ = epreuve_tiree(4)
    image = capture()
    premiere = saisir(match(epreuve, 1), avec_capture(False, image), version=1)
    saisir(premiere, DonneesScore(a=2, b=1), version=premiere.version)

    captures.publier_apres_validation(premiere)

    relu = match(epreuve, 1)
    assert (relu.capture_id, relu.capture_publique) == (None, False)
    assert not any(publics(image))


def fichiers_publics() -> set[str]:
    """Tout ce qu'un visiteur pourrait lire dans le bucket : les originaux sont sous le préfixe privé."""
    return {cle for cle in cles_du_bucket() if "/originaux/" not in cle}


@pytest.mark.parametrize("cote", ["a", "b"])
@pytest.mark.parametrize("montrees", [(True, True), (False, True)], ids=["les-deux", "une-seule"])
def test_une_capture_de_teams_demande_deux_teams_montrees(
    cote: str, montrees: tuple[bool, bool], django_capture_on_commit_callbacks: Capturer
) -> None:
    """`montrees` : la team du camp `cote`, puis l'autre."""
    epreuve, _ = creer_epreuve_inscrite(2, "teams", statut="en-cours")
    configurer(epreuve, [SIMPLE])
    tirer(epreuve, graine=1)
    autre = "b" if cote == "a" else "a"
    for camp, montree in zip((cote, autre), montrees, strict=True):
        inscription = getattr(match(epreuve, 1), f"camp_{camp}")
        if montree:
            rendre_montrable(inscription.team, epreuve)
    avant = fichiers_publics()
    image = capture()

    def publier() -> Match:
        with django_capture_on_commit_callbacks(execute=True):
            return saisir(match(epreuve, 1), avec_capture(True, image), version=1)

    if all(montrees):
        assert publier().capture_publique
        assert all(publics(image))
    else:
        refuse("capture_publique : un des participants n'est pas affichable", publier)
        assert fichiers_publics() == avant


def test_rien_n_est_public_avant_la_validation_ni_apres_un_retrait(
    django_capture_on_commit_callbacks: Capturer,
) -> None:
    epreuve, _ = epreuve_tiree(4)
    avant = fichiers_publics()
    image = capture()

    with django_capture_on_commit_callbacks(execute=False) as apres:
        saisi = saisir(match(epreuve, 1), avec_capture(True, image), version=1)

    assert fichiers_publics() == avant
    assert match(epreuve, 1).capture_publique is False
    for rappel in apres:
        rappel()
    assert match(epreuve, 1).capture_publique
    assert all(publics(image))

    with django_capture_on_commit_callbacks(execute=True):
        retirer_capture(saisi)

    assert fichiers_publics() == avant


@pytest.mark.parametrize("publique", [True, False], ids=["publiee", "privee"])
def test_remplacer_une_capture_publiee_retire_les_fichiers_de_l_ancienne(
    publique: bool, django_capture_on_commit_callbacks: Capturer
) -> None:
    epreuve, _ = epreuve_tiree(4)
    with django_capture_on_commit_callbacks(execute=True):
        publie = saisir(match(epreuve, 1), avec_capture(True, capture()), version=1)
    assert publie.capture is not None
    assert all(publics(publie.capture))
    nouvelle = capture()

    with django_capture_on_commit_callbacks(execute=True):
        saisir(publie, avec_capture(publique, nouvelle), version=publie.version)

    relu = match(epreuve, 1)
    assert (relu.capture_id, relu.capture_publique) == (nouvelle.pk, publique)
    assert not any(publics(publie.capture))
    assert set(publics(nouvelle)) == {publique}


def test_une_seconde_saisie_retire_la_demande_de_publication(django_capture_on_commit_callbacks: Capturer) -> None:
    epreuve, _ = epreuve_tiree(4)
    image = capture()
    with django_capture_on_commit_callbacks(execute=False) as differee:
        premiere = saisir(match(epreuve, 1), avec_capture(True, image), version=1)
    saisir(premiere, avec_capture(False, image), version=premiere.version)

    with django_capture_on_commit_callbacks(execute=True):
        for rappel in differee:
            rappel()

    assert match(epreuve, 1).capture_publique is False
    assert not any(publics(image))


def test_une_meme_image_demandee_deux_fois_n_a_qu_une_copie_publique(
    django_capture_on_commit_callbacks: Capturer,
) -> None:
    epreuve, _ = epreuve_tiree(4)
    avant = fichiers_publics()
    image = capture()
    with django_capture_on_commit_callbacks(execute=False) as differees:
        premiere = saisir(match(epreuve, 1), avec_capture(True, image), version=1)
        saisir(premiere, avec_capture(True, image), version=premiere.version)
    perimee, derniere = differees

    with django_capture_on_commit_callbacks(execute=True):
        # La dernière demande, exécutée une seconde fois, trouve la copie déjà faite
        for rappel in (perimee, derniere, derniere):
            rappel()

    dossier = Image.objects.get(pk=image.pk).dossier
    assert all(publics(image))
    assert all(f"/{dossier}/" in cle for cle in fichiers_publics() - avant)

    with django_capture_on_commit_callbacks(execute=True):
        retirer_capture(match(epreuve, 1))

    assert fichiers_publics() == avant
