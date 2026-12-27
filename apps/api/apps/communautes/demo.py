"""Les communautés des maquettes. Les adresses des groupes sont visiblement fausses."""

from django.utils import timezone

from apps.communautes.models import Communaute, JeuDeLaCommunaute, LienDeJonction
from apps.jeux import demo as demo_jeux
from apps.jeux.models import Jeu

# slug, nom, sigle, code du jeu, ville, département, membres, liens (service, adresse)
COMMUNAUTES = [
    (
        "tekken-cotonou",
        "Tekken Cotonou",
        "TKC",
        "TK8",
        "Cotonou",
        "littoral",
        312,
        [("wa", "https://chat.whatsapp.com/FBSEDemoFacticeTKC"), ("dc", "https://discord.gg/FBSEDemoFacticeTKC")],
    ),
    (
        "mlbb-parakou",
        "MLBB Parakou",
        "MLP",
        "MLBB",
        "Parakou",
        "borgou",
        148,
        [("tg", "https://t.me/fbse_demo_factice_mlp"), ("tt", "https://tiktok.com/@fbse_demo_factice_mlp")],
    ),
    (
        "fc-abomey-gamers",
        "FC Abomey Gamers",
        "FCA",
        "FC27",
        "Abomey",
        "zou",
        96,
        [("wa", "https://chat.whatsapp.com/FBSEDemoFacticeFCA")],
    ),
    (
        "clash-porto-novo",
        "Clash Porto-Novo",
        "CRP",
        "CR",
        "Porto-Novo",
        "oueme",
        204,
        [("dc", "https://discord.gg/FBSEDemoFacticeCRP"), ("wa", "https://chat.whatsapp.com/FBSEDemoFacticeCRP")],
    ),
    (
        "tekken-parakou",
        "Tekken Parakou",
        "TKP",
        "TK8",
        "Parakou",
        "borgou",
        86,
        [("wa", "https://chat.whatsapp.com/FBSEDemoFacticeTKP")],
    ),
]


def charger() -> None:
    demo_jeux.charger()
    jeux = {jeu.code: jeu for jeu in Jeu.objects.all()}
    for slug, nom, sigle, code, ville, departement, membres, liens in COMMUNAUTES:
        communaute, _ = Communaute.objects.update_or_create(
            slug=slug,
            defaults={"nom": nom, "sigle": sigle, "ville": ville, "departement": departement, "membres": membres},
        )
        JeuDeLaCommunaute.objects.update_or_create(communaute=communaute, jeu=jeux[code], defaults={"ordre": 0})
        for ordre, (service, adresse) in enumerate(liens):
            LienDeJonction.objects.update_or_create(
                communaute=communaute,
                service=service,
                defaults={"adresse": adresse, "controle_le": timezone.localdate(), "ordre": ordre},
            )
