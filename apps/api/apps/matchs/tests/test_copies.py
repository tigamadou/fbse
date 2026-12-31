"""Le registre des copies publiques à supprimer : un échec du stockage ou un arrêt ne laisse rien en ligne."""

from collections.abc import Callable, Iterator
from concurrent.futures import Future, ThreadPoolExecutor
from contextlib import contextmanager
from threading import Event, Thread
from typing import Any

import pytest
from django.conf import settings
from django.core.files.storage import storages
from django.db import connection, transaction

from apps.images.models import Image
from apps.images.tests.fabriques import cles_du_bucket, octets_image
from apps.inscriptions.tests.concurrence import DELAI
from apps.matchs import calcul, captures
from apps.matchs.models import CopieASupprimer, Match
from apps.matchs.periodique import PLANIFICATION
from apps.matchs.services import DonneesScore, SaisieRefusee, envoyer_capture, retirer_capture, saisir
from apps.matchs.tasks import supprimer_les_copies
from apps.matchs.tests.aides import epreuve_tiree, match
from apps.tournois.models import Tournoi
from config import celery_app

pytestmark = pytest.mark.django_db(transaction=True)

Panne = Callable[[str, Callable[[str], bool]], None]


@pytest.fixture
def panne() -> Iterator[Panne]:
    """Fait échouer une opération du stockage public sur les noms choisis. « reparer » : `panne(op, jamais)`."""
    stockage: Any = storages["public"]
    posees: set[str] = set()

    def poser(operation: str, vise: Callable[[str], bool]) -> None:
        vars(stockage).pop(operation, None)
        normale = getattr(stockage, operation)

        def defaillante(nom: str, *reste: Any) -> Any:
            if vise(nom):
                raise OSError("stockage injoignable")
            return normale(nom, *reste)

        setattr(stockage, operation, defaillante)
        posees.add(operation)

    try:
        yield poser
    finally:
        for operation in posees:
            vars(stockage).pop(operation, None)


def toujours(_: str) -> bool:
    return True


def jamais(_: str) -> bool:
    return False


def en_ligne(dossier: str) -> list[str]:
    return sorted(cle for cle in cles_du_bucket() if f"/{dossier}/" in cle)


def saisir_publie(joue: Match, image: Image) -> Match:
    return saisir(joue, DonneesScore(a=2, b=0, capture=image, capture_publique=True), version=joue.version)


def publiee(cle: int = 1) -> tuple[Match, str]:
    """Une capture publiée sur une épreuve neuve ; rend le match et son dossier public."""
    epreuve, _ = epreuve_tiree(4)
    saisi = saisir_publie(match(epreuve, cle), envoyer_capture(octets_image()))
    assert saisi.capture_publique
    assert saisi.capture is not None
    return saisi, saisi.capture.dossier


def test_une_publication_reussie_ne_laisse_aucune_note() -> None:
    _, dossier = publiee()

    assert en_ligne(dossier)
    assert not CopieASupprimer.objects.exists()


def test_une_suppression_qui_echoue_est_rejouee(panne: Panne, caplog: pytest.LogCaptureFixture) -> None:
    saisi, dossier = publiee()
    fichiers = en_ligne(dossier)
    panne("delete", toujours)

    retirer_capture(saisi)

    assert en_ligne(dossier) == fichiers
    assert CopieASupprimer.objects.count() == 1
    supprimer_les_copies()
    assert "1 copie publique reste à supprimer" in caplog.text
    assert CopieASupprimer.objects.count() == 1

    panne("delete", jamais)
    supprimer_les_copies()

    assert en_ligne(dossier) == []
    assert not CopieASupprimer.objects.exists()


def test_la_note_reste_tant_qu_un_fichier_subsiste(panne: Panne) -> None:
    saisi, dossier = publiee()
    stockage: Any = storages["public"]
    # Un stockage qui répond sans rien faire
    stockage.delete = lambda nom: None
    try:
        retirer_capture(saisi)
    finally:
        del stockage.delete

    assert en_ligne(dossier)
    assert CopieASupprimer.objects.count() == 1


def test_la_premiere_suppression_en_echec_n_abandonne_pas_les_suivantes(panne: Panne) -> None:
    epreuve, _ = epreuve_tiree(4)
    premier = saisir_publie(match(epreuve, 1), envoyer_capture(octets_image()))
    second = saisir_publie(match(epreuve, 2), envoyer_capture(octets_image()))
    assert premier.capture is not None
    assert second.capture is not None
    casse, sain = premier.capture.dossier, second.capture.dossier
    panne("delete", lambda nom: nom.startswith(casse))

    with transaction.atomic():
        retirer_capture(premier)
        retirer_capture(second)

    assert en_ligne(sain) == []
    assert en_ligne(casse)
    assert CopieASupprimer.objects.count() == 1


def test_un_retrait_annule_ne_laisse_ni_note_ni_trou() -> None:
    saisi, dossier = publiee()
    fichiers = en_ligne(dossier)

    with transaction.atomic():
        retirer_capture(saisi)
        transaction.set_rollback(True)

    supprimer_les_copies()
    assert en_ligne(dossier) == fichiers
    assert not CopieASupprimer.objects.exists()


def test_une_publication_interrompue_est_effacee_au_rejeu(panne: Panne) -> None:
    epreuve, _ = epreuve_tiree(4)
    image = envoyer_capture(octets_image())
    avant = cles_du_bucket()
    # Les déclinaisons partent, l'image de partage échoue : la publication s'arrête avant sa validation
    panne("_save", lambda nom: nom.endswith("partage.jpg"))

    saisi = saisir_publie(match(epreuve, 1), image)

    assert saisi.capture_publique is False
    assert cles_du_bucket() - avant
    assert CopieASupprimer.objects.count() == 1

    supprimer_les_copies()

    assert cles_du_bucket() == avant
    assert not CopieASupprimer.objects.exists()


def test_le_rejeu_ne_touche_pas_une_capture_publiee() -> None:
    _, dossier = publiee()
    fichiers = en_ligne(dossier)

    supprimer_les_copies()

    assert en_ligne(dossier) == fichiers
    assert Match.objects.filter(capture_publique=True).count() == 1


def test_le_rejeu_est_planifie() -> None:
    entree = PLANIFICATION["matchs-copies"]
    celery_app.loader.import_default_modules()

    assert entree["task"] == supprimer_les_copies.name
    assert settings.CELERY_BEAT_SCHEDULE["matchs-copies"] == entree
    assert entree["task"] in celery_app.tasks


def test_un_arret_avant_le_drapeau_efface_au_rejeu_les_fichiers_ecrits() -> None:
    epreuve, _ = epreuve_tiree(4)
    image = envoyer_capture(octets_image())
    score = DonneesScore(a=2, b=0, capture=image)
    saisi = saisir(match(epreuve, 1), score, version=1)
    avant = cles_du_bucket()

    def couper(executer: Callable[..., Any], sql: str, *reste: Any) -> Any:
        if sql.startswith('UPDATE "matchs_match" SET "capture_publique"'):
            raise OSError("arrêt du processus")
        return executer(sql, *reste)

    with connection.execute_wrapper(couper), pytest.raises(OSError, match="arrêt du processus"):
        captures.publier_apres_validation(saisi)

    # Tout est écrit, rien n'est validé
    assert len(cles_du_bucket() - avant) == len(image.largeurs_hauteurs) + 1
    assert Match.objects.get(pk=saisi.pk).capture_publique is False
    assert CopieASupprimer.objects.count() == 1

    supprimer_les_copies()

    assert cles_du_bucket() == avant
    assert not CopieASupprimer.objects.exists()


def test_un_rejeu_en_echec_n_abandonne_pas_les_notes_suivantes(panne: Panne, caplog: pytest.LogCaptureFixture) -> None:
    epreuve, _ = epreuve_tiree(4)
    premier = saisir_publie(match(epreuve, 1), envoyer_capture(octets_image()))
    second = saisir_publie(match(epreuve, 2), envoyer_capture(octets_image()))
    assert premier.capture is not None
    assert second.capture is not None
    casse, sain = premier.capture.dossier, second.capture.dossier
    panne("delete", toujours)
    retirer_capture(premier)
    retirer_capture(second)
    assert CopieASupprimer.objects.count() == 2
    panne("delete", lambda nom: nom.startswith(casse))

    supprimer_les_copies()

    assert en_ligne(sain) == []
    assert en_ligne(casse)
    assert CopieASupprimer.objects.count() == 1
    assert "1 copie publique reste à supprimer" in caplog.text


def test_une_place_retiree_du_trace_ne_laisse_pas_sa_copie() -> None:
    """Aucun service n'y mène aujourd'hui : un match commencé ne se retire pas du tracé."""
    saisi, dossier = publiee()

    with transaction.atomic():
        calcul.poser(saisi.phase.epreuve, saisi.phase, [], {})

    assert not Match.objects.exists()
    assert en_ligne(dossier) == []
    assert not CopieASupprimer.objects.exists()


def test_un_rejeu_pendant_la_publication_la_laisse_finir(panne: Panne) -> None:
    epreuve, _ = epreuve_tiree(4)
    image = envoyer_capture(octets_image())

    def rejouer_a_cote() -> None:
        try:
            supprimer_les_copies()
        finally:
            connection.close()

    def pendant_l_envoi(nom: str) -> bool:
        if nom.endswith("partage.jpg"):
            autre = Thread(target=rejouer_a_cote)
            autre.start()
            autre.join(10)
            assert not autre.is_alive(), "le rejeu a attendu la publication"
        return False

    panne("_save", pendant_l_envoi)

    saisi = saisir_publie(match(epreuve, 1), image)

    assert saisi.capture_publique
    assert saisi.capture is not None
    assert len(en_ligne(saisi.capture.dossier)) > 1
    assert not CopieASupprimer.objects.exists()


def test_une_note_rejouee_avant_la_publication_l_abandonne() -> None:
    epreuve, _ = epreuve_tiree(4)
    image = envoyer_capture(octets_image())
    avant = cles_du_bucket()

    def rejouer_aussitot(executer: Callable[..., Any], sql: str, *reste: Any) -> Any:
        resultat = executer(sql, *reste)
        if sql.startswith('INSERT INTO "matchs_copieasupprimer"'):
            supprimer_les_copies()
        return resultat

    with connection.execute_wrapper(rejouer_aussitot):
        saisi = saisir_publie(match(epreuve, 1), image)

    assert saisi.capture_publique is False
    assert cles_du_bucket() == avant


@contextmanager
def saisie_bloquee(panne: Panne, operation: str, joue: Match, image: Image) -> Iterator[Future[Match]]:
    """Une saisie qui publie, dans son propre fil, arrêtée le temps du bloc sur cette opération du stockage, à son
    premier passage sur l'image de partage.

    La base refuse au bloc d'attendre un verrou : une écriture retenue par la publication échoue au lieu de se figer.
    """
    arrive, lacher = Event(), Event()

    def retenir(nom: str) -> bool:
        if nom.endswith("partage.jpg") and not arrive.is_set():
            arrive.set()
            assert lacher.wait(DELAI), "l'envoi n'a jamais été libéré"
        return False

    def publier() -> Match:
        try:
            return saisir_publie(joue, image)
        finally:
            arrive.set()
            connection.close()

    panne(operation, retenir)
    with ThreadPoolExecutor(max_workers=1) as fils:
        saisie = fils.submit(publier)
        try:
            assert arrive.wait(DELAI), "l'envoi n'a pas commencé"
            with connection.cursor() as curseur:
                curseur.execute("SET lock_timeout = '3s'")
            yield saisie
        finally:
            with connection.cursor() as curseur:
                curseur.execute("SET lock_timeout = 0")
            lacher.set()
        saisie.result()


def preparer_un_envoi() -> tuple[Match, Image, set[str]]:
    epreuve, _ = epreuve_tiree(4)
    image = envoyer_capture(octets_image())
    return match(epreuve, 1), image, cles_du_bucket()


def masquer_un_camp(joue: Match) -> None:
    assert joue.camp_a is not None
    joueur = joue.camp_a.joueur
    assert joueur is not None
    with transaction.atomic():
        joueur.masque = True
        joueur.save()
        retirer_capture(joue)


def passer_en_jeunes(joue: Match) -> None:
    with transaction.atomic():
        tournoi = Tournoi.objects.select_for_update().get(pk=joue.tournoi_id)
        tournoi.categorie = Tournoi.Categorie.JEUNES
        tournoi.save()
        retirer_capture(joue)


def saisir_a_nouveau(joue: Match) -> None:
    relu = Match.objects.get(pk=joue.pk)
    saisir(relu, DonneesScore(a=2, b=1, capture=relu.capture), version=relu.version)


def test_une_saisie_du_meme_tournoi_aboutit_pendant_un_envoi(panne: Panne) -> None:
    joue, image, _ = preparer_un_envoi()
    voisin = Match.objects.get(phase=joue.phase_id, cle=2)

    with saisie_bloquee(panne, "_save", joue, image) as publication:
        saisir(voisin, DonneesScore(a=2, b=0), version=voisin.version)
        assert not publication.done()
        assert not Match.objects.get(pk=joue.pk).capture_publique

    assert Match.objects.get(pk=voisin.pk).etat == "termine"
    assert Match.objects.get(pk=joue.pk).capture_publique
    assert not CopieASupprimer.objects.exists()


@pytest.mark.parametrize("pendant", [masquer_un_camp, passer_en_jeunes, saisir_a_nouveau])
def test_ce_qui_change_pendant_un_envoi_ne_publie_rien(panne: Panne, pendant: Callable[[Match], None]) -> None:
    joue, image, avant = preparer_un_envoi()

    with saisie_bloquee(panne, "_save", joue, image):
        pendant(joue)

    assert Match.objects.get(pk=joue.pk).capture_publique is False
    assert Image.objects.get(pk=image.pk).dossier == image.dossier
    assert cles_du_bucket() == avant
    assert not CopieASupprimer.objects.exists()


def test_un_envoi_refuse_dont_la_suppression_echoue_est_rejoue(panne: Panne) -> None:
    joue, image, avant = preparer_un_envoi()
    panne("delete", toujours)

    with saisie_bloquee(panne, "_save", joue, image):
        masquer_un_camp(joue)

    assert cles_du_bucket() - avant
    assert CopieASupprimer.objects.count() == 1
    panne("delete", jamais)

    supprimer_les_copies()

    assert cles_du_bucket() == avant
    assert not CopieASupprimer.objects.exists()


def test_le_stockage_s_interroge_avant_les_verrous(panne: Panne) -> None:
    joue, image, _ = preparer_un_envoi()
    voisin = Match.objects.get(phase=joue.phase_id, cle=2)

    with saisie_bloquee(panne, "exists", joue, image) as saisie:
        saisir(voisin, DonneesScore(a=2, b=0), version=voisin.version)
        assert not saisie.done()

    assert Match.objects.get(pk=joue.pk).capture_publique


def test_une_image_publiee_pendant_l_interrogation_reste_refusee(panne: Panne) -> None:
    joue, image, _ = preparer_un_envoi()
    voisin = Match.objects.get(phase=joue.phase_id, cle=2)

    with (
        pytest.raises(SaisieRefusee, match="capture : déjà celle d'un autre match"),
        saisie_bloquee(panne, "exists", joue, image),
    ):
        saisir_publie(voisin, image)

    assert Match.objects.get(pk=joue.pk).etat == "a-venir"
    publie = Match.objects.select_related("capture").get(pk=voisin.pk)
    assert publie.capture is not None
    assert publie.capture_publique
    assert en_ligne(publie.capture.dossier)


def test_une_demande_deja_perimee_n_ecrit_rien_meme_un_instant(panne: Panne) -> None:
    joue, image, avant = preparer_un_envoi()
    # La publication est différée : la saisie est validée, la demande pas encore exécutée
    saisi = saisir(joue, DonneesScore(a=2, b=0, capture=image), version=joue.version)
    masquer_un_camp(saisi)
    tentees: list[str] = []

    def echouer(nom: str) -> bool:
        tentees.append(nom)
        return True

    panne("_save", echouer)

    captures.publier_apres_validation(saisi)

    assert tentees == []
    assert not CopieASupprimer.objects.exists()
    assert cles_du_bucket() == avant
