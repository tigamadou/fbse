from apps.legal.models import Version


def derniere_publiee(document: str) -> Version | None:
    """Version publiée de plus grand numéro, comparé en entiers ; None s'il n'y en a pas."""
    return Version.objects.filter(document=document, publiee=True).order_by("-majeur", "-mineur").first()
