"""Seule porte d'écriture des inscriptions : tout est validé avant d'écrire, la base tient ce qui se croise.

Verrous toujours pris dans cet ordre : tournoi, team, passages, épreuve (le dernier par les déclencheurs).
"""

from collections.abc import Sequence

from django.db import IntegrityError, transaction
from django.utils import timezone

from apps.inscriptions.models import Aligne, Inscription
from apps.inscriptions.nombres import COMPTEES
from apps.joueurs.models import Joueur
from apps.joueurs.services import motif_du_refus
from apps.teams.models import Passage, Team
from apps.tournois.models import Participants, Tournoi, TournoiJeu

Statut = Tournoi.Statut
Origine = Inscription.Origine
TETE_MAX = 32767
# Les statuts du tournoi qui admettent une inscription, par origine
ADMIS: dict[str, tuple[str, ...]] = {
    Origine.EN_LIGNE: (Statut.INSCRIPTIONS_OUVERTES,),
    Origine.SUR_PLACE: (Statut.A_VENIR, Statut.INSCRIPTIONS_OUVERTES, Statut.EN_COURS),
    Origine.FEDERATION: tuple(statut for statut in Statut.values if statut != Statut.ANNULE),
}
COMMENCES = (Statut.EN_COURS, Statut.TERMINE)
REFUS = {
    "inscriptions_places": "epreuve : complet",
    "inscriptions_joueur_une_fois": "joueur : déjà inscrit à ce jeu",
    "inscriptions_team_une_fois": "team : déjà inscrite à ce jeu",
    "inscriptions_joueur_deja_aligne": "titulaires : un joueur est déjà aligné par une autre team",
    "inscriptions_tete_unique": "tete_de_serie : déjà prise dans ce jeu",
}


class InscriptionRefusee(ValueError):
    """Message affichable, préfixé du champ ; rien n'est écrit."""


def _verrouiller_le_tournoi(epreuve: TournoiJeu) -> Tournoi:
    tournoi = Tournoi.objects.select_for_update().filter(pk=epreuve.tournoi_id).first()
    if tournoi is None:
        raise InscriptionRefusee("tournoi : n'existe plus")
    return tournoi


def _verrouiller_la_team(team: Team) -> Team:
    lue = Team.objects.select_for_update().filter(pk=team.pk).first()
    if lue is None:
        raise InscriptionRefusee("team : n'existe plus")
    return lue


def _relire_l_epreuve(epreuve: TournoiJeu, tournoi: Tournoi) -> TournoiJeu:
    lue = TournoiJeu.objects.filter(pk=epreuve.pk, tournoi=tournoi).first()
    if lue is None:
        raise InscriptionRefusee("epreuve : n'existe plus")
    lue.tournoi = tournoi
    return lue


def _refuser_si_tiree(epreuve_pk: int) -> None:
    """Lu après le verrou du tournoi, que prend aussi le tirage."""
    if TournoiJeu.objects.filter(pk=epreuve_pk, tirage_le__isnull=False).exists():
        raise InscriptionRefusee("epreuve : le tirage est fait")


def _verifier_le_moment(tournoi: Tournoi, origine: str) -> None:
    if origine not in Origine.values:
        raise InscriptionRefusee("origine : inconnue")
    if tournoi.statut not in ADMIS[origine]:
        raise InscriptionRefusee("epreuve : le statut du tournoi n'admet pas cette inscription")
    cloture = tournoi.cloture_inscriptions
    if origine == Origine.EN_LIGNE and cloture is not None and timezone.now() >= cloture:
        raise InscriptionRefusee("epreuve : les inscriptions sont closes")


def _verifier_la_tete(tete_de_serie: int | None) -> None:
    if tete_de_serie is not None and not 1 <= tete_de_serie <= TETE_MAX:
        raise InscriptionRefusee(f"tete_de_serie : de 1 à {TETE_MAX}")


def _verifier_le_participant(
    epreuve: TournoiJeu,
    joueur: Joueur | None,
    team: Team | None,
    titulaires: Sequence[Joueur],
    remplacants: Sequence[Joueur],
) -> None:
    if epreuve.participants == Participants.JOUEURS:
        if team is not None:
            raise InscriptionRefusee("team : ce jeu se joue entre joueurs")
        if joueur is None:
            raise InscriptionRefusee("joueur : obligatoire")
        if titulaires:
            raise InscriptionRefusee("titulaires : aucun aligné entre joueurs")
        if remplacants:
            raise InscriptionRefusee("remplacants : aucun aligné entre joueurs")
        if not Joueur.objects.filter(pk=joueur.pk).exists():
            raise InscriptionRefusee("joueur : n'existe plus")
    else:
        if joueur is not None:
            raise InscriptionRefusee("joueur : ce jeu se joue entre teams")
        if team is None:
            raise InscriptionRefusee("team : obligatoire")


def _verifier_la_composition(
    epreuve: TournoiJeu, team: Team, titulaires: Sequence[Joueur], remplacants: Sequence[Joueur]
) -> None:
    """Les passages lus restent réservés jusqu'à la fin de la transaction."""
    if len(titulaires) != epreuve.titulaires:
        raise InscriptionRefusee(f"titulaires : exactement {epreuve.titulaires} par team")
    if len(remplacants) > epreuve.remplacants:
        raise InscriptionRefusee(f"remplacants : {epreuve.remplacants} au plus par team")
    alignes = [joueur.pk for joueur in (*titulaires, *remplacants)]
    if len(set(alignes[: len(titulaires)])) != len(titulaires):
        raise InscriptionRefusee("titulaires : le même joueur deux fois")
    if len(set(alignes)) != len(alignes):
        raise InscriptionRefusee("remplacants : le même joueur deux fois")
    actuels = Passage.objects.select_for_update().filter(team=team, sortie=None, joueur__in=alignes).order_by("pk")
    membres = {passage.joueur_id for passage in actuels}
    for champ, joueurs in (("titulaires", titulaires), ("remplacants", remplacants)):
        if any(joueur.pk not in membres for joueur in joueurs):
            raise InscriptionRefusee(f"{champ} : chaque joueur aligné est un membre actuel de la team")


def _lignes(inscription: Inscription, titulaires: Sequence[Joueur], remplacants: Sequence[Joueur]) -> list[Aligne]:
    """Titulaires puis remplaçants, rangés à partir de zéro."""
    alignes = [(joueur, True) for joueur in titulaires] + [(joueur, False) for joueur in remplacants]
    return [
        Aligne(inscription=inscription, joueur=joueur, titulaire=titulaire, ordre=ordre)
        for ordre, (joueur, titulaire) in enumerate(alignes)
    ]


def _figee(inscription: Inscription, titulaires: Sequence[Joueur], remplacants: Sequence[Joueur]) -> bool:
    """Vrai si la composition demandée diffère de celle que la ligne garde."""
    gardee = set(inscription.alignes.values_list("joueur_id", "titulaire"))
    return gardee != {(ligne.joueur_id, ligne.titulaire) for ligne in _lignes(inscription, titulaires, remplacants)}


def _ecrire(inscription: Inscription, titulaires: Sequence[Joueur], remplacants: Sequence[Joueur]) -> None:
    """Les alignés d'une réactivation sont remplacés avant que la ligne recompte."""
    try:
        with transaction.atomic():
            if inscription.pk is None:
                inscription.save()
                Aligne.objects.bulk_create(_lignes(inscription, titulaires, remplacants))
            else:
                Aligne.objects.filter(inscription=inscription).delete()
                Aligne.objects.bulk_create(_lignes(inscription, titulaires, remplacants))
                inscription.save()
    except IntegrityError as erreur:
        raise InscriptionRefusee(motif_du_refus(erreur, REFUS)) from erreur


@transaction.atomic
def inscrire(
    epreuve: TournoiJeu,
    *,
    joueur: Joueur | None = None,
    team: Team | None = None,
    titulaires: Sequence[Joueur] = (),
    remplacants: Sequence[Joueur] = (),
    origine: str,
    tete_de_serie: int | None = None,
) -> Inscription:
    """Inscrit un joueur ou une team, ou réactive sa ligne retirée."""
    tournoi = _verrouiller_le_tournoi(epreuve)
    if team is not None:
        team = _verrouiller_la_team(team)
    epreuve = _relire_l_epreuve(epreuve, tournoi)
    _refuser_si_tiree(epreuve.pk)
    _verifier_le_moment(tournoi, origine)
    _verifier_la_tete(tete_de_serie)
    _verifier_le_participant(epreuve, joueur, team, titulaires, remplacants)
    if team is not None:
        _verifier_la_composition(epreuve, team, titulaires, remplacants)

    participant = {"joueur": joueur} if team is None else {"team": team}
    inscription = Inscription.objects.select_for_update().filter(epreuve=epreuve, **participant).first()
    if inscription is None:
        inscription = Inscription(joueur=joueur, team=team)
    elif inscription.etat in COMPTEES:
        raise InscriptionRefusee(REFUS[f"inscriptions_{'joueur' if team is None else 'team'}_une_fois"])
    elif team is not None and tournoi.statut in COMMENCES and _figee(inscription, titulaires, remplacants):
        raise InscriptionRefusee("titulaires : composition figée, le tournoi a commencé")
    inscription.epreuve, inscription.etat, inscription.origine = epreuve, Inscription.Etat.INSCRITE, origine
    inscription.tete_de_serie, inscription.inscrite_le = tete_de_serie, timezone.now()
    _ecrire(inscription, titulaires, remplacants)
    return inscription


def _reserver(inscription: Inscription) -> Tournoi:
    """Prend les verrous d'`inscrire`, puis relit la ligne ; les alignés préchargés sont oubliés."""
    absente = "inscription : n'existe plus"
    vue = Inscription.objects.select_related("epreuve", "team").filter(pk=inscription.pk).first()
    if vue is None:
        raise InscriptionRefusee(absente)
    tournoi = _verrouiller_le_tournoi(vue.epreuve)
    if vue.team is not None:
        _verrouiller_la_team(vue.team)
    try:
        inscription.refresh_from_db(from_queryset=Inscription.objects.select_for_update())
    except Inscription.DoesNotExist as disparue:
        raise InscriptionRefusee(absente) from disparue
    getattr(inscription, "_prefetched_objects_cache", {}).pop("alignes", None)
    inscription.__dict__.pop("alignes_affiches", None)
    return tournoi


@transaction.atomic
def retirer(inscription: Inscription) -> Inscription:
    """Permis à tout statut tant que l'épreuve n'est pas tirée : la place et la tête de série se libèrent, les alignés
    restent."""
    _reserver(inscription)
    _refuser_si_tiree(inscription.epreuve_id)
    if inscription.etat == Inscription.Etat.RETIREE:
        raise InscriptionRefusee("inscription : déjà retirée")
    inscription.etat, inscription.tete_de_serie = Inscription.Etat.RETIREE, None
    inscription.save(update_fields=["etat", "tete_de_serie"])
    return inscription


@transaction.atomic
def pointer(inscription: Inscription) -> Inscription:
    """Marque présent sur place ; sans effet sur une inscription déjà pointée."""
    tournoi = _reserver(inscription)
    if tournoi.statut in (Statut.BROUILLON, Statut.ANNULE):
        raise InscriptionRefusee("epreuve : aucun pointage pour un tournoi en brouillon ou annulé")
    if inscription.etat == Inscription.Etat.RETIREE:
        raise InscriptionRefusee("inscription : retirée")
    inscription.etat = Inscription.Etat.PRESENTE
    inscription.save(update_fields=["etat"])
    return inscription


@transaction.atomic
def modifier_alignement(
    inscription: Inscription, titulaires: Sequence[Joueur], remplacants: Sequence[Joueur] = ()
) -> Inscription:
    """Remplace toute la composition d'une team, tant que le tournoi n'a pas commencé."""
    tournoi = _reserver(inscription)
    _refuser_si_tiree(inscription.epreuve_id)
    if inscription.team is None:
        raise InscriptionRefusee("titulaires : aucun aligné entre joueurs")
    if inscription.etat == Inscription.Etat.RETIREE:
        raise InscriptionRefusee("inscription : retirée")
    if tournoi.statut in (*COMMENCES, Statut.ANNULE):
        raise InscriptionRefusee("titulaires : composition figée")
    _verifier_la_composition(inscription.epreuve, inscription.team, titulaires, remplacants)
    _ecrire(inscription, titulaires, remplacants)
    return inscription


@transaction.atomic
def placer(inscription: Inscription, tete_de_serie: int | None) -> Inscription:
    """Pose, déplace ou libère (`None`) une tête de série."""
    tournoi = _reserver(inscription)
    _refuser_si_tiree(inscription.epreuve_id)
    if inscription.etat == Inscription.Etat.RETIREE:
        raise InscriptionRefusee("inscription : retirée")
    if tournoi.statut == Statut.ANNULE:
        raise InscriptionRefusee("epreuve : le tournoi est annulé")
    _verifier_la_tete(tete_de_serie)
    try:
        with transaction.atomic():
            Inscription.objects.filter(pk=inscription.pk).update(tete_de_serie=tete_de_serie)
    except IntegrityError as erreur:
        raise InscriptionRefusee(motif_du_refus(erreur, REFUS)) from erreur
    inscription.tete_de_serie = tete_de_serie
    return inscription
