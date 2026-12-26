"""Règle des mineurs (spec 2b, § 8) : voir README.md."""

from dataclasses import dataclass

from django.db.models import Q, QuerySet

from apps.images.models import Image
from apps.joueurs.models import Joueur
from apps.selections.models import Effectif, Resultat, Selection


@dataclass(frozen=True)
class LignePublique:
    """Ce qui peut être publié d'une ligne d'effectif."""

    pseudo: str
    statut: str
    capitaine: bool
    selections: int | None
    rang: int | None
    image: Image | None
    nom: str | None = None


class RegleMineurs:
    """Seul endroit qui décide qui est traité comme mineur et ce qui est retenu.

    Un joueur masqué est traité comme un mineur ; `joueurs.lecture.affichables()` s'en sert.
    """

    def __init__(self, mineurs: frozenset[int]) -> None:
        self._mineurs = mineurs

    @staticmethod
    def retenus() -> QuerySet[Joueur]:
        """Joueurs marqués mineurs ou masqués, ou inscrits dans une sélection Jeunes quel que soit son état."""
        jeunes = Q(effectifs__selection__categorie=Selection.Categorie.JEUNES)
        return Joueur.objects.filter(Q(mineur=True) | Q(masque=True) | jeunes)

    @classmethod
    def charger(cls) -> RegleMineurs:
        """Une requête."""
        return cls(frozenset(cls.retenus().values_list("pk", flat=True)))

    def est_retenu(self, joueur: Joueur) -> bool:
        return joueur.pk in self._mineurs

    def ligne(self, ligne: Effectif, *, effectif_affichable: bool = False) -> LignePublique:
        """`effectif_affichable` : réponse de `profils_liables` pour la sélection, sans laquelle aucun nom ne sort."""
        joueur = ligne.joueur
        if self.est_retenu(joueur):
            return LignePublique(joueur.pseudo, ligne.statut, False, None, None, None)
        return LignePublique(
            joueur.pseudo,
            ligne.statut,
            ligne.capitaine,
            ligne.nombre_selections,
            ligne.rang,
            joueur.image,
            joueur.nom_complet if effectif_affichable else None,
        )

    def photo(self, selection: Selection) -> Image | None:
        """Photo d'équipe ; `selection.effectif` se précharge avec ses joueurs."""
        if selection.categorie == Selection.Categorie.JEUNES:
            return None
        if any(self.est_retenu(ligne.joueur) for ligne in selection.effectif.all()):
            return None
        return selection.image

    def profils_liables(self, selection: Selection) -> bool:
        """Faux dès qu'un joueur de l'effectif est retenu : un seul pseudo sans lien le désignerait.

        `selection.effectif` se précharge avec ses joueurs.
        """
        return not any(self.est_retenu(ligne.joueur) for ligne in selection.effectif.all())

    def joueur_du_resultat(self, resultat: Resultat) -> str | None:
        joueur = resultat.joueur
        if joueur is None or self.est_retenu(joueur) or resultat.selection.categorie == Selection.Categorie.JEUNES:
            return None
        return joueur.pseudo
