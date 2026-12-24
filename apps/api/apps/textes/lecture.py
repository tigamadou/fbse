"""Lecture publique des textes publiés : filtre, recherche et compteurs de famille."""

from dataclasses import dataclass

from django.db.models import Count, Q

from apps.noyau.traduction import Langue
from apps.textes.models import Document

RECHERCHE_MAX = 100


@dataclass(frozen=True)
class Liste:
    documents: list[Document]
    # Suit le filtre et la recherche
    total: int
    # Toutes les familles, sur tous les textes publiés
    familles: list[tuple[str, int]]


def _recherche(mot: str, langue: Langue) -> Q:
    """Dans le titre de la langue dans laquelle chaque document est servi."""
    francais = Q(titre_fr__unaccent__icontains=mot)
    if langue == "fr":
        return francais
    return (~Q(titre_en="") & Q(titre_en__unaccent__icontains=mot)) | (Q(titre_en="") & francais)


def lister(famille: str, q: str, langue: Langue) -> Liste:
    """Deux requêtes. Aucune valeur n'est refusée : une famille inconnue est ignorée."""
    publies = Document.objects.filter(publie=True)
    totaux = {ligne["famille"]: ligne["total"] for ligne in publies.values("famille").annotate(total=Count("pk"))}

    documents = publies.order_by("ordre", "-adopte_le", "-pk")
    if famille in Document.Famille.values:
        documents = documents.filter(famille=famille)
    for mot in q.replace("\x00", "")[:RECHERCHE_MAX].split():
        documents = documents.filter(_recherche(mot, langue))

    # Tri stable : l'ordre de la base est gardé dans chaque famille
    ranges = sorted(documents, key=lambda document: Document.Famille.values.index(document.famille))
    return Liste(ranges, len(ranges), [(cle, totaux.get(cle, 0)) for cle in Document.Famille.values])
