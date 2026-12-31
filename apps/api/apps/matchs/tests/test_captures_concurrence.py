"""La publication d'une capture et le masquage d'un camp qui se croisent : aucune copie publique ne doit rester."""

from collections.abc import Callable

import pytest
from django.core.files.storage import storages
from django.db import transaction

from apps.images.models import Image
from apps.images.tests.fabriques import cles_du_bucket, octets_image
from apps.inscriptions.models import Inscription
from apps.inscriptions.tests.concurrence import devancer
from apps.inscriptions.tests.donnees import rendre_montrable
from apps.joueurs.models import Joueur
from apps.matchs import captures
from apps.matchs.models import Match
from apps.matchs.services import DonneesScore, configurer, envoyer_capture, retirer_capture, saisir, tirer
from apps.matchs.tests.aides import SIMPLE, epreuve_tiree, match
from apps.matchs.tests.fabriques import creer_epreuve_inscrite
from apps.teams.models import Passage
from apps.teams.services import supprimer_passage
from apps.tournois.models import Tournoi

pytestmark = pytest.mark.django_db(transaction=True)


def publiques(dossiers: set[str]) -> list[str]:
    return [f"{d}/partage.jpg" for d in dossiers if storages["public"].exists(f"{d}/partage.jpg")]


def preparer() -> tuple[Match, Joueur, Image]:
    epreuve, inscriptions = epreuve_tiree(4)
    joueur = Inscription.objects.get(pk=inscriptions[0].pk).joueur
    assert joueur is not None
    return match(epreuve, 1), joueur, envoyer_capture(octets_image())


def publier_le_score(joue: Match, image: Image) -> Callable[[], object]:
    score = DonneesScore(a=2, b=0, capture=image, capture_publique=True)
    return lambda: saisir(joue, score, version=joue.version)


def masquer(joueur: Joueur) -> None:
    joueur.masque = True
    joueur.save()


def masquer_et_retirer(joueur: Joueur, joue: Match) -> Callable[[], None]:
    def agir() -> None:
        masquer(joueur)
        retirer_capture(joue)

    return agir


def rien_de_public(joue: Match, image: Image) -> None:
    relu = Match.objects.get(pk=joue.pk)
    assert relu.capture_publique is False
    assert publiques({image.dossier, Image.objects.get(pk=image.pk).dossier}) == []


def test_un_masquage_en_cours_retient_la_publication() -> None:
    joue, joueur, image = preparer()

    erreur = devancer(lambda: masquer(joueur), publier_le_score(joue, image))

    assert erreur is None
    rien_de_public(joue, image)


def test_un_retrait_attend_la_saisie_qui_publie() -> None:
    joue, joueur, image = preparer()

    erreur = devancer(publier_le_score(joue, image), masquer_et_retirer(joueur, joue))

    assert erreur is None
    rien_de_public(joue, image)


def test_un_masquage_attend_la_publication_puis_la_retire() -> None:
    joue, joueur, image = preparer()
    # La saisie est validée, la copie pas encore faite
    saisi = saisir(joue, DonneesScore(a=2, b=0, capture=image), version=joue.version)

    erreur = devancer(lambda: captures.publier_apres_validation(saisi), masquer_et_retirer(joueur, saisi))

    assert erreur is None
    assert saisi.capture is not None
    rien_de_public(saisi, saisi.capture)


def test_une_saisie_annulee_ne_publie_rien() -> None:
    joue, _, image = preparer()
    avant = cles_du_bucket()

    with transaction.atomic():
        publier_le_score(joue, image)()
        transaction.set_rollback(True)

    assert cles_du_bucket() == avant
    assert Match.objects.get(pk=joue.pk).capture_publique is False


def test_un_depart_de_la_team_en_cours_retient_la_publication() -> None:
    epreuve, inscriptions = creer_epreuve_inscrite(2, "teams", statut="en-cours")
    for inscription in inscriptions:
        assert inscription.team is not None
        rendre_montrable(inscription.team, epreuve)
    configurer(epreuve, [SIMPLE])
    tirer(epreuve, graine=1)
    joue, image = match(epreuve, 1), envoyer_capture(octets_image())
    passage = Passage.objects.filter(team=inscriptions[0].team).order_by("pk")[0]

    erreur = devancer(lambda: supprimer_passage(passage), publier_le_score(joue, image))

    assert erreur is None
    rien_de_public(joue, image)


def test_un_membre_qui_devient_mineur_retient_la_publication_de_sa_team() -> None:
    epreuve, inscriptions = creer_epreuve_inscrite(2, "teams", statut="en-cours")
    for inscription in inscriptions:
        assert inscription.team is not None
        rendre_montrable(inscription.team, epreuve)
    configurer(epreuve, [SIMPLE])
    tirer(epreuve, graine=1)
    joue, image = match(epreuve, 1), envoyer_capture(octets_image())
    saisi = saisir(joue, DonneesScore(a=2, b=0, capture=image), version=joue.version)
    membre = Passage.objects.filter(team=inscriptions[0].team).order_by("pk")[0].joueur
    assert captures.montrable(saisi)

    def rendre_mineur() -> None:
        membre.mineur = True
        membre.save()

    erreur = devancer(rendre_mineur, lambda: captures.publier_apres_validation(saisi))

    assert erreur is None
    # Sans ce membre, la team n'est plus montrée
    assert not captures.montrable(saisi)
    rien_de_public(saisi, image)


def test_un_changement_de_categorie_en_cours_retient_la_publication() -> None:
    """Sans retrait de capture : seule la réserve du tournoi fait attendre la publication."""
    joue, _, image = preparer()
    saisi = saisir(joue, DonneesScore(a=2, b=0, capture=image), version=joue.version)

    def changer_la_categorie() -> None:
        Tournoi.objects.filter(pk=joue.tournoi_id).update(categorie=Tournoi.Categorie.JEUNES)

    erreur = devancer(changer_la_categorie, lambda: captures.publier_apres_validation(saisi))

    assert erreur is None
    rien_de_public(saisi, image)


def passer_en_jeunes(joue: Match) -> Callable[[], None]:
    @transaction.atomic
    def agir() -> None:
        tournoi = Tournoi.objects.select_for_update().get(pk=joue.tournoi_id)
        tournoi.categorie = Tournoi.Categorie.JEUNES
        tournoi.save()
        retirer_capture(joue)

    return agir


def test_un_passage_en_jeunes_en_cours_retient_la_publication() -> None:
    joue, _, image = preparer()
    saisi = saisir(joue, DonneesScore(a=2, b=0, capture=image), version=joue.version)
    saisi.capture_publique = False

    erreur = devancer(passer_en_jeunes(saisi), lambda: captures.publier_apres_validation(saisi))

    assert erreur is None
    rien_de_public(saisi, image)


def test_un_passage_en_jeunes_attend_la_publication_puis_la_retire() -> None:
    joue, _, image = preparer()
    saisi = saisir(joue, DonneesScore(a=2, b=0, capture=image), version=joue.version)

    erreur = devancer(lambda: captures.publier_apres_validation(saisi), passer_en_jeunes(saisi))

    assert erreur is None
    assert saisi.capture is not None
    rien_de_public(saisi, saisi.capture)
