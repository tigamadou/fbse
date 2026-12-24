"""Les six jeux de la maquette, sans visuel : aucune image de jeu n'est publiée."""

from apps.jeux.models import Jeu

# nom, code, slug : dans l'ordre d'affichage
JEUX = [
    ("Tekken 8", "TK8", "tekken-8"),
    ("Street Fighter 6", "SF6", "street-fighter-6"),
    ("EA FC 27", "FC27", "ea-fc-27"),
    ("eFootball", "eFB", "efootball"),
    ("Clash Royale", "CR", "clash-royale"),
    ("MLBB", "MLBB", "mlbb"),
]


def charger() -> None:
    for ordre, (nom, code, slug) in enumerate(JEUX, start=1):
        Jeu.objects.update_or_create(slug=slug, defaults={"nom": nom, "code": code, "ordre": ordre, "actif": True})
