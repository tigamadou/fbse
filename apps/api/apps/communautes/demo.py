"""Les communautés des maquettes. Les adresses des groupes sont visiblement fausses.

Seul un lien qui n'existe pas encore est daté du jour : un lien existant garde sa date, ou n'en a plus si son adresse
change. Une même commande charge les communautés plusieurs fois, et un second passage ne doit rien dater (spec 3c, § 17,
« Dates effacées »).
"""

from datetime import date

from django.utils import timezone
from django.utils.text import slugify

from apps.communautes.models import Communaute
from apps.communautes.services import DonneesCommunaute, DonneesLien, enregistrer_communaute
from apps.jeux import demo as demo_jeux
from apps.jeux.models import Jeu

# nom, sigle, code du jeu, ville, département, membres, liens (service, adresse)
COMMUNAUTES = [
    (
        "Tekken Cotonou",
        "TKC",
        "TK8",
        "Cotonou",
        "littoral",
        312,
        [("wa", "https://chat.whatsapp.com/FBSEDemoFacticeTKC"), ("dc", "https://discord.gg/FBSEDemoFacticeTKC")],
    ),
    (
        "MLBB Parakou",
        "MLP",
        "MLBB",
        "Parakou",
        "borgou",
        148,
        [("tg", "https://t.me/fbse_demo_factice_mlp"), ("tt", "https://tiktok.com/@fbse_demo_factice_mlp")],
    ),
    (
        "FC Abomey Gamers",
        "FCA",
        "FC27",
        "Abomey",
        "zou",
        96,
        [("wa", "https://chat.whatsapp.com/FBSEDemoFacticeFCA")],
    ),
    (
        "Clash Porto-Novo",
        "CRP",
        "CR",
        "Porto-Novo",
        "oueme",
        204,
        [("dc", "https://discord.gg/FBSEDemoFacticeCRP"), ("wa", "https://chat.whatsapp.com/FBSEDemoFacticeCRP")],
    ),
    (
        "Tekken Parakou",
        "TKP",
        "TK8",
        "Parakou",
        "borgou",
        86,
        [("wa", "https://chat.whatsapp.com/FBSEDemoFacticeTKP")],
    ),
]


def _controles(communaute: Communaute | None, liens: list[tuple[str, str]]) -> list[DonneesLien]:
    enregistres = {} if communaute is None else {lien.service: lien for lien in communaute.liens.all()}
    donnees = []
    for service, adresse in liens:
        ancien = enregistres.get(service)
        if ancien is None:
            controle_le: date | None = timezone.localdate()
        else:
            controle_le = ancien.controle_le if ancien.adresse == adresse else None
        donnees.append(DonneesLien(service=service, adresse=adresse, controle_le=controle_le))
    return donnees


def charger() -> None:
    demo_jeux.charger()
    jeux = {jeu.code: jeu for jeu in Jeu.objects.all()}
    for nom, sigle, code, ville, departement, membres, liens in COMMUNAUTES:
        existante = Communaute.objects.filter(slug=slugify(nom)).first()
        donnees = DonneesCommunaute(
            nom=nom,
            sigle=sigle,
            jeux=[jeux[code]],
            ville=ville,
            departement=departement,
            membres=membres,
            liens=_controles(existante, liens),
            image=None if existante is None else existante.image,
        )
        enregistrer_communaute(donnees, existante)
