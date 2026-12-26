from datetime import date, timedelta
from typing import Any

import pytest
from django.utils import timezone

from apps.jeux.models import Jeu
from apps.jeux.tests.fabriques import creer_jeu
from apps.joueurs.models import JeuDuJoueur, Joueur
from apps.joueurs.tests.fabriques import creer_joueur
from apps.teams.models import Passage, Team
from apps.teams.services import (
    DonneesPassage,
    PassageRefuse,
    enregistrer_passage,
    supprimer_passage,
)
from apps.teams.tests.fabriques import creer_team

pytestmark = pytest.mark.django_db


def mois(numero: int) -> date:
    return date(2025, numero, 1)


def mois_suivant() -> date:
    return (timezone.localdate().replace(day=1) + timedelta(days=32)).replace(day=1)


@pytest.fixture
def jeu() -> Jeu:
    return creer_jeu()


@pytest.fixture
def team(jeu: Jeu) -> Team:
    return creer_team(jeux=[jeu])


@pytest.fixture
def joueur() -> Joueur:
    return creer_joueur()


def donnees(team: Team, joueur: Joueur, **champs: Any) -> DonneesPassage:
    valeurs: dict[str, Any] = {"role": "manager", "entree": mois(1)}
    return DonneesPassage(team=team, joueur=joueur, **(valeurs | champs))


def jeux_de(joueur: Joueur) -> list[Jeu]:
    return [ligne.jeu for ligne in JeuDuJoueur.objects.filter(joueur=joueur)]


def test_enregistrement_complet(team: Team, joueur: Joueur, jeu: Jeu) -> None:
    cree = enregistrer_passage(
        donnees(
            team,
            joueur,
            role="joueur",
            jeu=jeu,
            capitaine=True,
            entree=date(2025, 1, 17),
            sortie=date(2025, 4, 30),
        )
    )

    passage = Passage.objects.get(pk=cree.pk)
    assert (passage.team, passage.joueur, passage.jeu) == (team, joueur, jeu)
    assert (passage.role, passage.capitaine, passage.entree, passage.sortie) == ("joueur", True, mois(1), mois(4))


@pytest.mark.parametrize(
    ("champs", "message"),
    [
        ({"role": "arbitre"}, "role : "),
        ({"role": "joueur"}, "jeu : obligatoire pour un joueur"),
        ({"capitaine": True}, "capitaine : réservé à un joueur"),
        ({"entree": mois_suivant()}, "entree : "),
        ({"sortie": mois_suivant()}, "sortie : "),
        ({"entree": mois(3), "sortie": mois(2)}, "sortie : avant l'entrée"),
    ],
)
def test_refuse(team: Team, joueur: Joueur, champs: dict[str, object], message: str) -> None:
    with pytest.raises(PassageRefuse, match=f"^{message}"):
        enregistrer_passage(donnees(team, joueur, **champs))

    assert not Passage.objects.exists()


def test_le_mois_courant_est_accepte(team: Team, joueur: Joueur) -> None:
    aujourd_hui = timezone.localdate()

    passage = enregistrer_passage(donnees(team, joueur, entree=aujourd_hui, sortie=aujourd_hui))

    assert (passage.entree, passage.sortie) == (aujourd_hui.replace(day=1), aujourd_hui.replace(day=1))


def test_un_passage_actuel_suit_les_jeux_de_la_team(team: Team, joueur: Joueur) -> None:
    autre = creer_jeu()

    with pytest.raises(PassageRefuse, match="jeu : la team ne joue pas à ce jeu"):
        enregistrer_passage(donnees(team, joueur, role="joueur", jeu=autre))

    assert not Passage.objects.exists()
    assert jeux_de(joueur) == []
    enregistrer_passage(donnees(team, joueur, role="joueur", jeu=autre, sortie=mois(2)))
    assert jeux_de(joueur) == [autre]


def test_un_seul_capitaine_actuel(team: Team, joueur: Joueur, jeu: Jeu) -> None:
    champs: dict[str, Any] = {"role": "joueur", "jeu": jeu, "capitaine": True}
    premier = enregistrer_passage(donnees(team, joueur, **champs))
    suivant = creer_joueur()

    with pytest.raises(PassageRefuse, match="capitaine : cette team a déjà un capitaine actuel pour ce jeu"):
        enregistrer_passage(donnees(team, suivant, **champs))
    assert jeux_de(suivant) == []

    enregistrer_passage(donnees(team, joueur, **champs, sortie=mois(2)), premier)
    enregistrer_passage(donnees(team, suivant, **champs, entree=mois(2)))


def test_deux_passages_ne_se_chevauchent_pas(team: Team, joueur: Joueur) -> None:
    enregistrer_passage(donnees(team, joueur))

    with pytest.raises(PassageRefuse, match="entree : chevauche un autre passage"):
        enregistrer_passage(donnees(team, joueur, entree=mois(3)))

    assert Passage.objects.count() == 1


def test_depart_puis_retour_le_meme_mois(team: Team, joueur: Joueur) -> None:
    passage = enregistrer_passage(donnees(team, joueur))

    depart = enregistrer_passage(donnees(team, joueur, sortie=mois(6)), passage)
    retour = enregistrer_passage(donnees(team, joueur, entree=mois(6)))

    assert depart.pk == passage.pk != retour.pk
    assert list(Passage.objects.order_by("entree").values_list("sortie", flat=True)) == [mois(6), None]


def test_deux_teams_et_deux_roles(team: Team, joueur: Joueur, jeu: Jeu) -> None:
    autre = creer_team(jeux=[jeu])

    enregistrer_passage(donnees(team, joueur, role="joueur", jeu=jeu))
    enregistrer_passage(donnees(autre, joueur, role="joueur", jeu=jeu))
    enregistrer_passage(donnees(team, joueur, role="entraineur", jeu=jeu))
    enregistrer_passage(donnees(team, joueur))

    assert Passage.objects.filter(joueur=joueur).count() == 4
    assert jeux_de(joueur) == [jeu]


def test_le_jeu_s_ajoute_en_fin_de_liste_du_joueur(joueur: Joueur, jeu: Jeu) -> None:
    ancien = creer_jeu()
    JeuDuJoueur.objects.create(joueur=joueur, jeu=ancien, ordre=3)
    team = creer_team(jeux=[jeu])

    passage = enregistrer_passage(donnees(team, joueur, role="joueur", jeu=jeu))
    enregistrer_passage(donnees(team, joueur, role="joueur", jeu=jeu), passage)

    assert jeux_de(joueur) == [ancien, jeu]


def test_un_passage_supprime_n_est_pas_recree(team: Team, joueur: Joueur) -> None:
    passage = enregistrer_passage(donnees(team, joueur))
    Passage.objects.all().delete()

    with pytest.raises(PassageRefuse, match="passage : n'existe plus"):
        enregistrer_passage(donnees(team, joueur), passage)

    assert not Passage.objects.exists()


@pytest.mark.parametrize("cible", ["team", "joueur"])
@pytest.mark.parametrize("par_l_objet", [False, True])
def test_une_team_ou_un_joueur_supprime(team: Team, joueur: Joueur, cible: str, par_l_objet: bool) -> None:
    objet: Team | Joueur = team if cible == "team" else joueur
    if par_l_objet:
        objet.delete()
    else:
        type(objet).objects.filter(pk=objet.pk).delete()

    with pytest.raises(PassageRefuse, match=f"{cible} : n'existe plus"):
        enregistrer_passage(donnees(team, joueur))

    assert not Passage.objects.exists()


def test_supprimer_un_passage(team: Team, joueur: Joueur, jeu: Jeu) -> None:
    passage = enregistrer_passage(donnees(team, joueur, role="joueur", jeu=jeu))
    copie = Passage.objects.get()

    supprimer_passage(passage)

    assert not Passage.objects.exists()
    assert jeux_de(joueur) == [jeu]
    with pytest.raises(PassageRefuse, match="passage : n'existe plus"):
        supprimer_passage(copie)
