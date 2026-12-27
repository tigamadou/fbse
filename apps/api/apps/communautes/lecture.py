"""Lecture des communautés : seuls les publiées et les liens contrôlés sortent."""

from django.db.models import Prefetch, QuerySet

from apps.communautes.models import Communaute, LienDeJonction


def publiees() -> QuerySet[Communaute]:
    return Communaute.objects.filter(publiee=True)


def liens_publies() -> Prefetch[str]:
    """Pour « prefetch_related » : les liens datés, dans l'ordre choisi, dans « liens_controles »."""
    controles = LienDeJonction.objects.filter(controle_le__isnull=False).order_by("ordre", "pk")
    return Prefetch("liens", queryset=controles, to_attr="liens_controles")
