"""Captures de résultat : l'original reste privé, la copie publique n'existe que pendant la publication.

La copie est faite des déclinaisons de l'image, sous un dossier au nom tiré au sort à chaque publication.
"""

from django.core.files.storage import storages
from django.db import transaction

from apps.images.models import Image
from apps.images.services import enregistrer_image
from apps.inscriptions.models import Inscription
from apps.inscriptions.nombres import teams_montrees
from apps.joueurs.lecture import affichables
from apps.matchs.models import Match
from apps.tournois.models import Tournoi


def montrable(match: Match) -> bool:
    """Vrai si les deux camps peuvent être nommés (spec 4b, § 7)."""
    if match.tournoi.categorie == Tournoi.Categorie.JEUNES:
        return False
    for camp in (match.camp_a, match.camp_b):
        assert camp is not None  # noqa: S101 (on ne saisit qu'un match aux deux camps)
        inscription = Inscription.objects.filter(pk=camp.pk)
        if not (inscription.filter(joueur__in=affichables()).exists() or teams_montrees(inscription).exists()):
            return False
    return True


def publier(image: Image) -> None:
    """Fait une copie publique neuve depuis l'original ; l'image la désigne désormais."""
    with image.original.open("rb") as original:
        copie = enregistrer_image(original.read())
    copie.original.delete(save=False)
    dossier, dimensions = copie.dossier, copie.largeurs_hauteurs
    # La ligne de passage part avant que son dossier, unique, change de mains
    copie.delete()
    image.dossier, image.largeurs_hauteurs = dossier, dimensions
    image.save(update_fields=["dossier", "largeurs_hauteurs"])


def effacer_la_copie(image: Image) -> None:
    """Après validation seulement : une transaction annulée laisse tout en place."""
    noms = [*(f"{largeur}.webp" for largeur, _ in image.largeurs_hauteurs), "partage.jpg"]
    chemins = [f"{image.dossier}/{nom}" for nom in noms]

    def effacer() -> None:
        for chemin in chemins:
            storages["public"].delete(chemin)

    transaction.on_commit(effacer)


def poser(match: Match, image: Image | None, publique: bool) -> None:
    """Change la capture d'un match, sans l'enregistrer."""
    deja_publiee = match.capture_publique and image is not None and match.capture_id == image.pk
    if match.capture_publique and not deja_publiee:
        assert match.capture is not None  # noqa: S101 (publiée, donc posée)
        effacer_la_copie(match.capture)
    match.capture, match.capture_publique = image, publique
    if image is None or (deja_publiee and publique):
        return
    if publique:
        ancienne = Image(dossier=image.dossier, largeurs_hauteurs=image.largeurs_hauteurs)
        publier(image)
        effacer_la_copie(ancienne)
    elif not deja_publiee:
        # Une image tout juste envoyée a déjà des déclinaisons publiques
        effacer_la_copie(image)
