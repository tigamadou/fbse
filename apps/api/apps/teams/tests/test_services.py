from datetime import date, timedelta
from typing import Any

import pytest
from django.utils import timezone

from apps.associations.models import Association
from apps.jeux.tests.fabriques import creer_jeu
from apps.joueurs.tests.concurrence import avant_insertion
from apps.liens.models import Lien
from apps.selections.tests.fabriques import creer_image
from apps.teams.models import Team
from apps.teams.services import DonneesTeam, TeamRefusee, enregistrer_team
from apps.teams.tests.fabriques import creer_passage

pytestmark = pytest.mark.django_db


def donnees(**champs: Any) -> DonneesTeam:
    valeurs: dict[str, Any] = {"nom": "Les Aigles", "tag": "AIG", "ville": "Cotonou", "departement": "littoral"}
    return DonneesTeam(**(valeurs | champs))


def mois_suivant() -> date:
    return (timezone.localdate().replace(day=1) + timedelta(days=32)).replace(day=1)


def test_enregistrement_complet() -> None:
    premier, second = creer_jeu(ordre=1), creer_jeu(ordre=2)
    association = Association.objects.create(slug="cec", sigle="CEC", nom="Cotonou Esports Club", ville="Cotonou")
    logo = creer_image()

    cree = enregistrer_team(
        donnees(
            nom="  Cotonou Titans ",
            tag="ctn",
            ville=" Cotonou ",
            jeux=[second, premier],
            creation=date(2025, 3, 17),
            association=association,
            logo=logo,
        )
    )

    team = Team.objects.get(pk=cree.pk)
    assert (team.nom, team.tag, team.slug, team.ville) == ("Cotonou Titans", "CTN", "cotonou-titans", "Cotonou")
    assert (team.departement, team.creation) == ("littoral", date(2025, 3, 1))
    assert (team.association, team.logo) == (association, logo)
    assert [ligne.jeu for ligne in team.jeux.all()] == [second, premier]


def test_le_mois_courant_est_accepte() -> None:
    aujourd_hui = timezone.localdate()

    assert enregistrer_team(donnees(creation=aujourd_hui)).creation == aujourd_hui.replace(day=1)


@pytest.mark.parametrize(
    ("champs", "champ"),
    [
        ({"nom": "  "}, "nom"),
        ({"nom": "x" * 61}, "nom"),
        ({"nom": "<b>Titans</b>"}, "nom"),
        ({"ville": ""}, "ville"),
        ({"ville": "x" * 61}, "ville"),
        ({"ville": "Coto\nnou"}, "ville"),
        ({"tag": "A"}, "tag"),
        ({"tag": "ABCDEF"}, "tag"),
        ({"tag": "É1"}, "tag"),
        ({"tag": "\u212aO"}, "tag"),
        ({"departement": ""}, "departement"),
        ({"departement": "paris"}, "departement"),
        ({"creation": mois_suivant()}, "creation"),
    ],
)
def test_refuse(champs: dict[str, object], champ: str) -> None:
    with pytest.raises(TeamRefusee, match=f"^{champ} : "):
        enregistrer_team(donnees(**champs))

    assert not Team.objects.exists()
    assert not Lien.objects.exists()


def test_le_meme_jeu_deux_fois_est_refuse() -> None:
    jeu = creer_jeu()

    with pytest.raises(TeamRefusee, match=r"^jeux : "):
        enregistrer_team(donnees(jeux=[jeu, jeu]))

    assert not Team.objects.exists()


@pytest.mark.parametrize("tag", ["AIG", "aig"])
def test_un_tag_deja_pris_est_refuse(tag: str) -> None:
    enregistrer_team(donnees())

    with pytest.raises(TeamRefusee, match="tag : déjà pris par une autre team"):
        enregistrer_team(donnees(nom="Autres", tag=tag))

    assert Team.objects.count() == 1
    assert Lien.objects.count() == 1


def test_les_adresses_sont_numerotees() -> None:
    premiere = enregistrer_team(donnees(tag="A1"))
    seconde = enregistrer_team(donnees(tag="A2"))
    etoiles = enregistrer_team(donnees(nom="★★", tag="A3"))

    assert (premiere.slug, seconde.slug, etoiles.slug) == ("les-aigles", "les-aigles-2", "team")


def test_renommer_garde_l_adresse_et_le_lien() -> None:
    team = enregistrer_team(donnees())
    code = Lien.objects.get().code

    enregistrer_team(donnees(nom="Les Lions", tag="LIO"), team)

    team.refresh_from_db()
    assert (team.nom, team.tag, team.slug) == ("Les Lions", "LIO", "les-aigles")
    assert [lien.code for lien in Lien.objects.all()] == [code]


@pytest.mark.parametrize("role", ["joueur", "manager"])
def test_un_jeu_employe_par_un_passage_actuel_ne_se_retire_pas(role: str) -> None:
    jeu, autre = creer_jeu(), creer_jeu()
    team = enregistrer_team(donnees(jeux=[jeu, autre]))
    creer_passage(team, jeu=jeu, role=role)

    with pytest.raises(TeamRefusee, match="jeux : un passage actuel emploie un jeu retiré de la liste"):
        enregistrer_team(donnees(nom="Autres", jeux=[autre]), team)

    team.refresh_from_db()
    assert team.nom == "Les Aigles"
    assert [ligne.jeu for ligne in team.jeux.all()] == [jeu, autre]


def test_un_jeu_d_un_passage_termine_se_retire() -> None:
    jeu = creer_jeu()
    team = enregistrer_team(donnees(jeux=[jeu]))
    passage = creer_passage(team, jeu=jeu, role="joueur", sortie=date(2025, 3, 1))
    creer_passage(team)

    enregistrer_team(donnees(), team)

    passage.refresh_from_db()
    assert not team.jeux.all()
    assert passage.jeu == jeu


def supprimer_ailleurs(team: Team) -> None:
    Team.objects.filter(pk=team.pk).delete()


def supprimer_l_objet(team: Team) -> None:
    team.delete()


@pytest.mark.parametrize("supprimer", [supprimer_ailleurs, supprimer_l_objet])
def test_une_team_supprimee_n_est_pas_recreee(supprimer: Any) -> None:
    team = enregistrer_team(donnees())
    supprimer(team)

    with pytest.raises(TeamRefusee, match="team : n'existe plus"):
        enregistrer_team(donnees(nom="Autres"), team)

    assert not Team.objects.exists()


def test_un_objet_perime_ne_change_pas_l_adresse() -> None:
    team = enregistrer_team(donnees())
    team.slug = "autre-adresse"

    enregistrer_team(donnees(), team)

    assert Team.objects.get().slug == "les-aigles"


@pytest.mark.django_db(transaction=True)
def test_l_adresse_prise_au_meme_instant_est_un_refus() -> None:
    def concurrent() -> None:
        enregistrer_team(donnees(tag="AI2"))

    with avant_insertion("teams_team", concurrent), pytest.raises(TeamRefusee, match="adresse prise"):
        enregistrer_team(donnees())

    assert [team.tag for team in Team.objects.all()] == ["AI2"]
    assert Lien.objects.count() == 1


@pytest.mark.parametrize(
    ("nom", "racine"),
    [
        # slugify allonge : « Ⅷ » devient « viii »
        ("Ⅷ" * 60, ("viii" * 18)[:70]),
        # La coupe tombe sur un tiret
        ("Ⅷ" * 17 + "a b", "viii" * 17 + "a"),
    ],
    ids=["allongee", "coupee-sur-un-tiret"],
)
def test_une_adresse_trop_longue_est_coupee_avant_son_numero(nom: str, racine: str) -> None:
    premiere = enregistrer_team(donnees(nom=nom, tag="AA"))
    seconde = enregistrer_team(donnees(nom=nom, tag="BB"))

    assert (premiere.slug, seconde.slug) == (racine, f"{racine}-2")
