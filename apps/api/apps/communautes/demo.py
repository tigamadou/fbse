"""Les communautés de démonstration (spec 3c, § 13). Les adresses des groupes sont visiblement fausses.

Relançable : une communauté est retrouvée par son nom, et garde son image. Seul un lien qui n'existe pas encore est
daté : un lien existant garde sa date, ou n'en a plus si son adresse change. Une même commande charge les communautés
plusieurs fois, et un second passage ne doit rien dater (spec 3c, § 17, « Dates effacées »).
"""

from dataclasses import dataclass
from datetime import date, timedelta

from django.utils import timezone

from apps.communautes.models import Communaute
from apps.communautes.services import DonneesCommunaute, DonneesLien, enregistrer_communaute
from apps.jeux import demo as demo_jeux
from apps.jeux.models import Jeu
from apps.lieux import demo as demo_lieux
from apps.lieux.models import Lieu


@dataclass(frozen=True)
class LienDemo:
    service: str
    adresse: str
    precision_fr: str = ""
    precision_en: str = ""
    # Ancienneté du contrôle posé à la création du lien ; None : jamais contrôlé
    jours: int | None = 0


@dataclass(frozen=True, kw_only=True)
class Demo:
    nom: str
    sigle: str
    # Codes des jeux, dans l'ordre montré
    jeux: tuple[str, ...]
    membres: int
    liens: tuple[LienDemo, ...]
    # Les deux vides : la communauté est nationale
    ville: str = ""
    departement: str = ""
    type: str = "joueurs"
    presentation_fr: str = ""
    presentation_en: str = ""
    creation: int | None = None
    lieu: str = ""
    publiee: bool = True


def _wa(sigle: str, precision_fr: str = "", precision_en: str = "", jours: int | None = 0) -> LienDemo:
    return LienDemo("wa", f"https://chat.whatsapp.com/FBSEDemoFactice{sigle}", precision_fr, precision_en, jours)


def _dc(sigle: str) -> LienDemo:
    return LienDemo("dc", f"https://discord.gg/FBSEDemoFactice{sigle}")


def _tg(sigle: str) -> LienDemo:
    return LienDemo("tg", f"https://t.me/fbse_demo_factice_{sigle.lower()}")


def _tt(sigle: str) -> LienDemo:
    return LienDemo("tt", f"https://tiktok.com/@fbse_demo_factice_{sigle.lower()}")


def _ig(sigle: str) -> LienDemo:
    return LienDemo("ig", f"https://instagram.com/fbse_demo_factice_{sigle.lower()}")


def _fb(sigle: str, jours: int = 0) -> LienDemo:
    return LienDemo("fb", f"https://facebook.com/groups/FBSEDemoFactice{sigle}", jours=jours)


COMMUNAUTES = (
    Demo(
        nom="Tekken Cotonou",
        sigle="TKC",
        jeux=("TK8",),
        ville="Cotonou",
        departement="littoral",
        membres=312,
        presentation_fr="Les joueurs de Tekken de Cotonou : entraînements chaque semaine et tournoi mensuel.",
        presentation_en="Cotonou's Tekken players: weekly training sessions and a monthly tournament.",
        creation=2023,
        lieu="Cyber Akpakpa",
        liens=(_wa("TKC", "Validation par un admin", "Approval by an admin"), _dc("TKC"), _fb("TKC", jours=30)),
    ),
    Demo(
        nom="MLBB Parakou",
        sigle="MLP",
        jeux=("MLBB",),
        ville="Parakou",
        departement="borgou",
        membres=148,
        liens=(_tg("MLP"), _tt("MLP")),
    ),
    Demo(
        nom="FC Abomey Gamers",
        sigle="FCA",
        jeux=("FC27",),
        ville="Abomey",
        departement="zou",
        membres=96,
        liens=(_wa("FCA"),),
    ),
    Demo(
        nom="Clash Porto-Novo",
        sigle="CRP",
        jeux=("CR",),
        ville="Porto-Novo",
        departement="oueme",
        membres=204,
        liens=(_dc("CRP"), _wa("CRP")),
    ),
    Demo(
        nom="Tekken Parakou",
        sigle="TKP",
        jeux=("TK8",),
        ville="Parakou",
        departement="borgou",
        membres=86,
        # En français seulement : le cas du repli de langue
        presentation_fr="Le rendez-vous des joueurs de Tekken du Borgou.",
        liens=(_wa("TKP"),),
    ),
    Demo(nom="FGC Bénin", sigle="FGC", jeux=("TK8", "SF6"), membres=540, liens=(_dc("FGC"), _wa("FGC"))),
    Demo(nom="Clash Royale Bénin", sigle="CRB", jeux=("CR",), membres=820, liens=(_tg("CRB"), _wa("CRB"))),
    Demo(
        nom="Girls Level Up",
        sigle="GLU",
        jeux=("MLBB", "FC27", "eFB"),
        ville="Cotonou",
        departement="littoral",
        type="feminine",
        membres=210,
        liens=(_dc("GLU"), _tt("GLU")),
    ),
    Demo(
        nom="eFoot Porto-Novo",
        sigle="EFP",
        jeux=("eFB",),
        ville="Porto-Novo",
        departement="oueme",
        membres=175,
        liens=(_wa("EFP"), _fb("EFP")),
    ),
    Demo(
        nom="UAC Esport",
        sigle="UAC",
        jeux=("FC27", "TK8", "MLBB"),
        ville="Abomey-Calavi",
        departement="atlantique",
        type="scolaire",
        membres=260,
        liens=(_dc("UAC"), _ig("UAC")),
    ),
    Demo(
        nom="Natitingou Gaming",
        sigle="NTG",
        jeux=("MLBB", "eFB", "CR"),
        ville="Natitingou",
        departement="atacora",
        membres=58,
        # Jamais contrôlé : le cas d'une communauté sans lien publié
        liens=(_wa("NTG", jours=None),),
    ),
    Demo(
        nom="Porto-Novo Fighters",
        sigle="PNF",
        jeux=("SF6", "TK8"),
        ville="Porto-Novo",
        departement="oueme",
        membres=120,
        liens=(_wa("PNF"),),
    ),
    Demo(
        nom="Association des joueuses et joueurs de la vallée du Mono et du Couffo (démo)",
        sigle="AJVM",
        jeux=("eFB",),
        ville="Lokossa",
        departement="mono",
        membres=12,
        liens=(_wa("AJVM"),),
    ),
    Demo(
        nom="Communauté fermée (démo)",
        sigle="FERME",
        jeux=("TK8",),
        ville="Cotonou",
        departement="littoral",
        membres=900,
        publiee=False,
        liens=(_wa("FERME"),),
    ),
)


def _controles(communaute: Communaute | None, liens: tuple[LienDemo, ...]) -> list[DonneesLien]:
    enregistres = {} if communaute is None else {lien.service: lien for lien in communaute.liens.all()}
    donnees = []
    for lien in liens:
        ancien = enregistres.get(lien.service)
        controle_le: date | None = None
        if ancien is not None:
            controle_le = ancien.controle_le if ancien.adresse == lien.adresse else None
        elif lien.jours is not None:
            controle_le = timezone.localdate() - timedelta(days=lien.jours)
        donnees.append(
            DonneesLien(
                service=lien.service,
                adresse=lien.adresse,
                precision_fr=lien.precision_fr,
                precision_en=lien.precision_en,
                controle_le=controle_le,
            )
        )
    return donnees


def charger() -> None:
    demo_jeux.charger()
    # « communautes » passe avant « lieux » dans l'ordre des apps : le lieu habituel doit exister
    demo_lieux.charger()
    jeux = {jeu.code: jeu for jeu in Jeu.objects.all()}
    lieux = {lieu.nom: lieu for lieu in Lieu.objects.all()}
    for demo in COMMUNAUTES:
        existante = Communaute.objects.filter(nom=demo.nom).first()
        donnees = DonneesCommunaute(
            nom=demo.nom,
            sigle=demo.sigle,
            jeux=[jeux[code] for code in demo.jeux],
            ville=demo.ville,
            departement=demo.departement,
            type=demo.type,
            presentation_fr=demo.presentation_fr,
            presentation_en=demo.presentation_en,
            membres=demo.membres,
            creation=demo.creation,
            lieu_habituel=lieux.get(demo.lieu),
            liens=_controles(existante, demo.liens),
            image=None if existante is None else existante.image,
            publiee=demo.publiee,
        )
        enregistrer_communaute(donnees, existante)
