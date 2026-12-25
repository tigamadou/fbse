"""Les communautés des maquettes."""

from apps.communautes.models import Communaute
from apps.jeux import demo as demo_jeux
from apps.jeux.models import Jeu

Plateforme = Communaute.Plateforme

# slug, nom, sigle, code du jeu, ville, membres, plateformes
COMMUNAUTES = [
    ("tekken-cotonou", "Tekken Cotonou", "TKC", "TK8", "Cotonou", 312, [Plateforme.WHATSAPP, Plateforme.DISCORD]),
    ("mlbb-parakou", "MLBB Parakou", "MLP", "MLBB", "Parakou", 148, [Plateforme.TELEGRAM, Plateforme.TIKTOK]),
    ("fc-abomey-gamers", "FC Abomey Gamers", "FCA", "FC27", "Abomey", 96, [Plateforme.WHATSAPP]),
    ("clash-porto-novo", "Clash Porto-Novo", "CRP", "CR", "Porto-Novo", 204, [Plateforme.DISCORD, Plateforme.WHATSAPP]),
    ("tekken-parakou", "Tekken Parakou", "TKP", "TK8", "Parakou", 86, [Plateforme.WHATSAPP]),
]


def charger() -> None:
    demo_jeux.charger()
    jeux = {jeu.code: jeu for jeu in Jeu.objects.all()}
    for slug, nom, sigle, code, ville, membres, plateformes in COMMUNAUTES:
        Communaute.objects.update_or_create(
            slug=slug,
            defaults={
                "nom": nom,
                "sigle": sigle,
                "jeu": jeux[code],
                "ville": ville,
                "membres": membres,
                "plateformes": [plateforme.value for plateforme in plateformes],
            },
        )
