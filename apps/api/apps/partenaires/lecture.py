from apps.partenaires.models import Partenaire


def par_niveau() -> list[tuple[str, list[Partenaire]]]:
    """Partenaires groupés par niveau, dans l'ordre d'affichage ; un niveau vide est absent."""
    groupes: dict[str, list[Partenaire]] = {niveau: [] for niveau in Partenaire.Niveau.values}
    for partenaire in Partenaire.objects.select_related("image").order_by("ordre", "nom", "pk"):
        groupes[partenaire.niveau].append(partenaire)
    return [(niveau, partenaires) for niveau, partenaires in groupes.items() if partenaires]
