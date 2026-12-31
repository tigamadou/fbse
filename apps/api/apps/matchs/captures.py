"""Captures de résultat : l'original reste privé, la copie publique n'existe que pendant la publication.

La copie est faite des déclinaisons de l'image, sous un dossier au nom tiré au sort à chaque publication.
"""

from functools import partial
from uuid import uuid4

from django.core.files.storage import storages
from django.db import models, transaction

from apps.images.models import Image
from apps.images.services import enregistrer_image, envoyer_declinaisons
from apps.inscriptions.models import Inscription
from apps.inscriptions.nombres import teams_montrees
from apps.joueurs.lecture import affichables
from apps.joueurs.models import Joueur
from apps.matchs.models import CopieASupprimer, Match
from apps.teams.models import Passage, Team
from apps.tournois.models import Tournoi


def montrable(match: Match) -> bool:
    """Vrai si les deux camps peuvent être nommés (spec 4b, § 7)."""
    # Lue à part : une ligne jointe à un match attendu resterait celle d'avant l'attente
    if Tournoi.objects.filter(pk=match.tournoi_id, categorie=Tournoi.Categorie.JEUNES).exists():
        return False
    for camp in (match.camp_a, match.camp_b):
        assert camp is not None  # noqa: S101 (on ne saisit qu'un match aux deux camps)
        inscription = Inscription.objects.filter(pk=camp.pk)
        if not (inscription.filter(joueur__in=affichables()).exists() or teams_montrees(inscription).exists()):
            return False
    return True


def envoyer(contenu: bytes) -> Image:
    """Une image dont seul l'original, privé, est écrit."""
    return enregistrer_image(contenu, publier=False)


def a_une_copie(image: Image) -> bool:
    return storages["public"].exists(f"{image.dossier}/partage.jpg")


def _chemins(image: Image, dossier: str) -> list[str]:
    noms = [*(f"{largeur}.webp" for largeur, _ in image.largeurs_hauteurs), "partage.jpg"]
    return [f"{dossier}/{nom}" for nom in noms]


def solder(note: int) -> None:
    """Efface les fichiers d'une note et ne l'oublie qu'une fois leur absence vérifiée.

    Une note tenue par une autre transaction, publication en cours comprise, est laissée.
    """
    with transaction.atomic():
        lue = CopieASupprimer.objects.select_for_update(skip_locked=True).filter(pk=note).first()
        if lue is None:
            return
        for chemin in lue.chemins:
            storages["public"].delete(chemin)
        if any(storages["public"].exists(chemin) for chemin in lue.chemins):
            raise OSError(f"Copie publique toujours présente : {lue}")
        lue.delete()


def effacer_la_copie(image: Image) -> None:
    """Note les fichiers dans la transaction en cours, et les efface après sa validation."""
    note = CopieASupprimer.objects.create(chemins=_chemins(image, image.dossier))
    # « robust » : un échec n'abandonne pas les suppressions suivantes, la note le reprendra
    transaction.on_commit(partial(solder, note.pk), robust=True)


def poser(match: Match, image: Image | None, publique: bool) -> None:
    """Change la capture d'un match, sans l'enregistrer. La copie publique est retirée ici ; elle ne se fait qu'après
    validation, par `publier_apres_validation`. Une copie gardée reste publiée.
    """
    ancienne = match.capture if match.capture_publique else None
    gardee = publique and ancienne is not None and image is not None and ancienne.pk == image.pk
    match.capture, match.capture_publique = image, gardee
    if ancienne is not None and not gardee:
        effacer_la_copie(ancienne)


def _reserver_les_camps(match: Match) -> None:
    """Réserve ce qui décide qu'un camp est montré : un masquage en cours est attendu, un suivant attendra.

    Dans l'ordre des services des teams : team, joueurs, passages. Toujours avant le match : un masquage tient déjà un
    joueur quand il vient retirer la capture.
    """
    camps = [camp for camp in (match.camp_a_id, match.camp_b_id) if camp is not None]
    inscrites = Inscription.objects.filter(pk__in=camps)
    teams = [team for team in inscrites.values_list("team_id", flat=True) if team is not None]
    list(Team.objects.select_for_update(no_key=True).filter(pk__in=teams).order_by("pk"))
    passages = Passage.objects.filter(team__in=teams)
    concernes = models.Q(pk__in=inscrites.values("joueur_id")) | models.Q(pk__in=passages.values("joueur_id"))
    list(Joueur.objects.select_for_update(no_key=True).filter(concernes).order_by("pk"))
    list(passages.select_for_update(no_key=True).order_by("pk"))


def _demande_valable(match: Match, lu: Match | None) -> bool:
    """La saisie demande toujours cette publication, et les deux camps sont toujours montrés."""
    if lu is None or lu.capture_publique:
        return False
    # Une saisie plus récente remplace la demande, même avec la même capture
    demande = (match.version, match.capture_id, match.camp_a_id, match.camp_b_id)
    return (lu.version, lu.capture_id, lu.camp_a_id, lu.camp_b_id) == demande and montrable(lu)


def publier_apres_validation(match: Match) -> None:
    """Publie la capture d'une saisie validée, si elle vaut encore et si les deux camps sont toujours montrés.

    `match` reflète la publication faite. Appelée hors transaction : le dossier est noté à supprimer avant la première
    écriture. L'envoi ne réserve que cette note ; la demande est jugée de nouveau ensuite, sous les verrous, et la note
    n'est levée qu'avec la validation de la publication.
    """
    image = match.capture
    assert image is not None  # noqa: S101 (publication demandée avec sa capture)
    if not _demande_valable(match, Match.objects.filter(pk=match.pk).first()):
        return
    dossier = f"images/{uuid4().hex}"
    note = CopieASupprimer.objects.create(chemins=_chemins(image, dossier))
    with transaction.atomic():
        # Tenue jusqu'à la validation : le rejeu passe à côté. Déjà rejouée, rien ne s'écrit
        if CopieASupprimer.objects.select_for_update().filter(pk=note.pk).first() is None:
            return
        # Aucun autre verrou ici : un stockage muet ne retient ni saisie ni inscription
        dimensions = envoyer_declinaisons(image, dossier)
        # Le tournoi d'abord, comme partout : sa catégorie ne change plus d'ici la validation
        Tournoi.objects.select_for_update(no_key=True).filter(pk=match.tournoi_id).first()
        _reserver_les_camps(match)
        lu = Match.objects.select_for_update(of=("self",)).filter(pk=match.pk).first()
        if lu is None or not _demande_valable(match, lu):
            # La note reste jusqu'à la suppression vérifiée : l'adresse n'a été ni enregistrée ni servie
            transaction.on_commit(partial(solder, note.pk), robust=True)
            return
        image.dossier, image.largeurs_hauteurs = dossier, dimensions
        image.save(update_fields=["dossier", "largeurs_hauteurs"])
        match.capture_publique = lu.capture_publique = True
        lu.save(update_fields=["capture_publique"])
        note.delete()
