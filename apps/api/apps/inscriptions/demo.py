"""Les inscriptions aux tournois de démonstration, par les services. Relançable : une inscription présente, quel que
soit son état, n'est ni recréée ni modifiée.

Les participants sont tirés des listes de démonstration, sans hasard : d'un chargement à l'autre, les mêmes.
"""

from datetime import date
from typing import NamedTuple

from django.utils.text import slugify

from apps.inscriptions.models import Inscription
from apps.inscriptions.services import inscrire, pointer, retirer
from apps.joueurs import demo as demo_joueurs
from apps.joueurs import demo_inscrits as demo_joueurs_inscrits
from apps.joueurs.models import Joueur
from apps.teams import demo as demo_teams
from apps.teams import demo_inscrits as demo_teams_inscrites
from apps.teams.models import Passage, Team
from apps.tournois import demo as demo_tournois
from apps.tournois.models import TournoiJeu

Origine = Inscription.Origine
ETAPE_3 = "open-national-tekken-8-etape-3"
# Ceux de l'Étape 3 : les affichables, puis les trois seulement comptés
MONTRES_ETAPE_3, CACHES_ETAPE_3 = 109, ("Masque_Demo", "Mini_Striker", "Kiki229")
TETES, POINTES, SUR_PLACE = 8, 40, 12


class Tirage(NamedTuple):
    slug: str
    jeu: str  # code
    nombre: int
    origine: Inscription.Origine


# Parmi les affichables, ceux qui jouent au jeu d'abord
TIRAGES = (
    Tirage("nuit-des-combattants", "SF6", 21, Origine.EN_LIGNE),
    Tirage("nuit-des-combattants", "TK8", 20, Origine.EN_LIGNE),
    Tirage("coupe-du-benin-ea-fc-27", "FC27", 96, Origine.EN_LIGNE),
    Tirage("tekken-cotonou-monthly-10", "TK8", 18, Origine.EN_LIGNE),
    Tirage("open-national-tekken-8-etape-2", "TK8", 64, Origine.FEDERATION),
    Tirage("open-national-tekken-8-etape-1", "TK8", 32, Origine.FEDERATION),
    Tirage("tekken-cotonou-monthly-8", "TK8", 16, Origine.FEDERATION),
    Tirage("coupe-de-l-oueme-tekken", "TK8", 16, Origine.FEDERATION),
    Tirage("clash-royale-abomey-open", "CR", 16, Origine.EN_LIGNE),
)
# Le tournoi Jeunes : les mineurs de la démonstration, qu'aucune page ne nomme
JEUNES = ("coupe-jeunes-ea-fc", "FC27")
# Tag de la team : ses deux alignés
LIGUE = ("ligue-du-littoral-ea-fc-j6", "FC27")
ALIGNES_DE_LA_LIGUE = {"CTN": ("Akpovi", "Dossou_FC"), "OUI": ("Codjo", "Tchokpon"), "ABM": ("Coffi_FC", "Sans_Age")}
SAISON = ("championnat-national-mlbb-saison-1", "MLBB")


class _Chargement:
    """Les épreuves et ce qui y est déjà inscrit, lus une fois."""

    def __init__(self) -> None:
        epreuves = TournoiJeu.objects.filter(tournoi__slug__in=demo_tournois.slugs()).select_related("tournoi", "jeu")
        self.epreuves = {(epreuve.tournoi.slug, epreuve.jeu.code): epreuve for epreuve in epreuves}
        self.presentes: set[tuple[int, int | None, int | None]] = set(
            Inscription.objects.values_list("epreuve_id", "joueur_id", "team_id")
        )

    def remplie(self, epreuve: TournoiJeu) -> bool:
        return any(presente == epreuve.pk for presente, _, _ in self.presentes)

    def joueur(
        self,
        epreuve: TournoiJeu,
        joueur: Joueur,
        origine: Inscription.Origine,
        tete: int | None = None,
    ) -> Inscription | None:
        if (epreuve.pk, joueur.pk, None) in self.presentes:
            return None
        return inscrire(epreuve, joueur=joueur, origine=origine, tete_de_serie=tete)

    def team(self, epreuve: TournoiJeu, team: Team, titulaires: list[Joueur], remplacants: list[Joueur]) -> None:
        if (epreuve.pk, None, team.pk) in self.presentes:
            return
        inscrire(epreuve, team=team, titulaires=titulaires, remplacants=remplacants, origine=Origine.FEDERATION)


def _joueurs() -> dict[str, Joueur]:
    """Les joueurs de démonstration par pseudo, dans un ordre stable : les nommés, puis les inscrits."""
    pseudos = [*demo_joueurs.PSEUDOS, *(inscrit.pseudo for inscrit in demo_joueurs_inscrits.INSCRITS)]
    lus = Joueur.objects.filter(slug__in=[slugify(pseudo) for pseudo in pseudos]).prefetch_related("jeux__jeu")
    par_slug = {joueur.slug: joueur for joueur in lus}
    return {pseudo: par_slug[slugify(pseudo)] for pseudo in pseudos}


def _joue_a(joueur: Joueur, code: str) -> bool:
    return any(ligne.jeu.code == code for ligne in joueur.jeux.all())


def _etape_3(chargement: _Chargement, joueurs: dict[str, Joueur], affichables: list[Joueur]) -> None:
    epreuve = chargement.epreuves[(ETAPE_3, "TK8")]
    # Les rangs dépendent des photos : en poser une après coup ne doit pas rejouer le tirage
    if chargement.remplie(epreuve):
        return
    # Ceux qui ont une photo prennent les têtes de série et la première page, celle que « make poids » mesure
    classes = sorted(affichables, key=lambda joueur: joueur.image_id is None)
    inscrits = classes[:MONTRES_ETAPE_3] + [joueurs[pseudo] for pseudo in CACHES_ETAPE_3]
    for rang, joueur in enumerate(inscrits):
        sur_place = rang >= len(inscrits) - SUR_PLACE
        inscription = chargement.joueur(
            epreuve,
            joueur,
            Origine.SUR_PLACE if sur_place else Origine.FEDERATION,
            rang + 1 if rang < TETES else None,
        )
        if inscription is not None and rang < POINTES:
            pointer(inscription)
    # Une de plus, retirée : ni montrée ni comptée
    retiree = chargement.joueur(epreuve, classes[MONTRES_ETAPE_3], Origine.FEDERATION)
    if retiree is not None:
        retirer(retiree)


def _teams(chargement: _Chargement, joueurs: dict[str, Joueur], saison: list[Team]) -> None:
    ligue = chargement.epreuves[LIGUE]
    for team in Team.objects.filter(tag__in=ALIGNES_DE_LA_LIGUE).order_by("tag"):
        chargement.team(ligue, team, [joueurs[pseudo] for pseudo in ALIGNES_DE_LA_LIGUE[team.tag]], [])
    championnat = chargement.epreuves[SAISON]
    actuels = Passage.objects.filter(team__in=saison, sortie=None).select_related("joueur").order_by("pk")
    membres: dict[int, list[Joueur]] = {}
    for passage in actuels:
        membres.setdefault(passage.team_id, []).append(passage.joueur)
    for team in saison:
        effectif = membres[team.pk]
        titulaires = demo_teams_inscrites.TITULAIRES
        chargement.team(championnat, team, effectif[:titulaires], effectif[titulaires:])


def charger(jour: date | None = None) -> None:
    """`jour` : la date de référence des tournois ; aujourd'hui sans elle."""
    demo_tournois.charger(jour)
    demo_teams.charger()
    saison = demo_teams_inscrites.charger()
    joueurs = _joueurs()
    chargement = _Chargement()
    # Lu dans les listes et non dans la base : un joueur masqué à la main ne décale pas les tirages
    caches = demo_joueurs.MINEURS | demo_joueurs.MASQUES
    affichables = [joueur for pseudo, joueur in joueurs.items() if pseudo not in caches]

    _etape_3(chargement, joueurs, affichables)
    for tirage in TIRAGES:
        epreuve = chargement.epreuves[(tirage.slug, tirage.jeu)]
        choisis = sorted(affichables, key=lambda joueur: not _joue_a(joueur, tirage.jeu))
        for joueur in choisis[: tirage.nombre]:
            chargement.joueur(epreuve, joueur, tirage.origine)
    jeunes = chargement.epreuves[JEUNES]
    for pseudo in joueurs:
        if pseudo in demo_joueurs.MINEURS:
            chargement.joueur(jeunes, joueurs[pseudo], Origine.EN_LIGNE)
    _teams(chargement, joueurs, saison)
