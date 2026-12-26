"""Aucun joueur retenu ne sort d'une route (spec 3b, § 5 et § 15)."""

from dataclasses import dataclass
from datetime import date
from typing import Any

import pytest
from django.test import Client

from apps.jeux.models import Jeu
from apps.jeux.tests.fabriques import creer_jeu
from apps.joueurs.models import JeuDuJoueur, Joueur
from apps.joueurs.tests.fabriques import creer_joueur
from apps.liens.services import creer_lien
from apps.selections.models import Selection
from apps.selections.tests.fabriques import creer_image, creer_ligne, creer_selection
from apps.teams.models import Team
from apps.teams.tests.donnees import CAS, creer_retenu, passer
from apps.teams.tests.fabriques import creer_team

pytestmark = pytest.mark.django_db

# Seules clés qui comptent aussi les personnes retenues
NOMBRES_DE_PERSONNES = {"membres", "non_affiches", "absents_historique"}


@dataclass(frozen=True)
class Monde:
    jeu: Jeu
    teams: list[Team]
    affiches: list[Joueur]


def lier(prefixe: str, cible: int, code: str) -> None:
    creer_lien(prefixe, str(cible), code)


def inscrire(joueur: Joueur, jeu: Jeu) -> None:
    JeuDuJoueur.objects.create(joueur=joueur, jeu=jeu, ordre=0)


def monde() -> Monde:
    """Des joueurs affichables seulement ; chaque team en a un."""
    jeu = creer_jeu(slug="tekken-8", code="TK8")
    teams, affiches = [], []
    for rang, nom in enumerate(("Aigles", "Lions")):
        team = creer_team([jeu], nom=nom, slug=nom.lower(), tag=nom[:3].upper())
        joueur = creer_joueur(
            pseudo=f"Visible{rang}",
            slug=f"visible-{rang}",
            departement="zou",
            prenom="Rodrigue",
            nom=f"Ahouansou{rang}",
        )
        inscrire(joueur, jeu)
        passer(team, joueur, date(2024, 1, 1), role="joueur", jeu=jeu)
        lier("e", team.pk, team.tag.lower())
        lier("j", joueur.pk, joueur.slug)
        teams.append(team)
        affiches.append(joueur)
    return Monde(jeu, teams, affiches)


def retenir(present: Monde, teams: list[Team]) -> list[Joueur]:
    """Les quatre façons d'être retenu, avec tout ce qu'un profil peut montrer ; une par team, à tour de rôle."""
    # Un joueur marqué mineur, ou d'âge inconnu, ne peut pas avoir de nom enregistré
    retenus = []
    for rang, cas in enumerate(CAS, start=1):
        nomme = cas in ("jeunes", "masque")
        noms = {"prenom": f"Prenomsecret{rang}", "nom": f"Nomsecret{rang}"} if nomme else {}
        joueur = creer_retenu(
            cas,
            present.jeu,
            pseudo=f"Furtif{rang}",
            slug=f"adresse-secrete-{rang}",
            image=creer_image(),
            departement="alibori",
            gamertags=[{"plateforme": "PSN", "identifiant": f"GT-SECRET-{rang}"}],
            depuis=date(2018, 3, 1),
            **noms,
        )
        inscrire(joueur, present.jeu)
        lier("j", joueur.pk, f"cache-{rang}")
        if teams:
            team = teams[rang % len(teams)]
            passer(team, joueur, date(2018, 4, 1), date(2019, 5, 1), role="joueur", jeu=present.jeu)
            passer(team, joueur, date(2019, 6, 1))
        retenus.append(joueur)
    return retenus


def adresses(present: Monde) -> list[str]:
    liste = [
        "joueurs",
        "joueurs?team=aigles",
        "joueurs?jeu=tekken-8",
        "joueurs?departement=zou",
        "joueurs?departement=alibori",
        "joueurs?lettre=V",
        "joueurs?lettre=F",
        "teams",
        "teams?q=aig",
        "teams?jeu=tekken-8",
        "etats/joueurs",
        "etats/teams",
        "jeux",
        "jeux/tekken-8",
        "etats/jeux",
        "etats/jeux/tekken-8",
        "accueil",
        "federation",
        "federation/bureau",
        "etats/federation/bureau",
    ]
    for joueur in present.affiches:
        liste += [f"joueurs/{joueur.slug}", f"etats/joueurs/{joueur.slug}", f"liens/j/{joueur.slug}"]
    for team in present.teams:
        liste += [f"teams/{team.slug}", f"etats/teams/{team.slug}", f"liens/e/{team.tag.lower()}"]
    return liste


def relever(client: Client, chemins: list[str]) -> dict[str, tuple[int, str, Any]]:
    """Statut, corps brut et corps lu de chaque adresse, dans les deux langues."""
    releve = {}
    for chemin in chemins:
        for langue in ("fr", "en"):
            separateur = "&" if "?" in chemin else "?"
            reponse = client.get(f"/api/v1/{chemin}{separateur}langue={langue}")
            corps = reponse.json() if reponse.content else None
            releve[f"{chemin} [{langue}]"] = (reponse.status_code, reponse.content.decode(), corps)
    return releve


def interdits(retenus: list[Joueur]) -> list[str]:
    dossiers = [joueur.image.dossier for joueur in retenus if joueur.image is not None]
    assert len(dossiers) == len(CAS)
    noms = ["Prenomsecret", "Nomsecret"]
    return [*(j.pseudo for j in retenus), *noms, "adresse-secrete", "GT-SECRET", '"2018-', '"2019-', *dossiers]


def sans_les_nombres(valeur: Any) -> Any:
    if isinstance(valeur, dict):
        # « membres » est aussi la clé d'une communauté et du bureau : leurs valeurs ne varient pas ici
        return {cle: sans_les_nombres(v) for cle, v in valeur.items() if cle not in NOMBRES_DE_PERSONNES}
    if isinstance(valeur, list):
        return [sans_les_nombres(element) for element in valeur]
    return valeur


def test_rien_d_un_retenu_ne_sort(client: Client) -> None:
    present = monde()
    retenus = retenir(present, present.teams)

    releve = relever(client, adresses(present))

    for adresse, (statut, texte, _) in releve.items():
        assert statut in (200, 204), adresse
        assert not [interdit for interdit in interdits(retenus) if interdit in texte], adresse


@pytest.mark.parametrize("avec_team", [True, False], ids=["en-team", "sans-team"])
def test_un_retenu_ne_change_ni_total_ni_lettre_ni_choix(client: Client, avec_team: bool) -> None:
    present = monde()
    avant = relever(client, adresses(present))

    retenir(present, present.teams if avec_team else [])
    apres = relever(client, adresses(present))

    for adresse, (statut, _, corps) in avant.items():
        assert (apres[adresse][0], sans_les_nombres(apres[adresse][2])) == (statut, sans_les_nombres(corps)), adresse


def test_les_trois_nombres_qui_comptent_les_retenus(client: Client) -> None:
    present = monde()
    retenir(present, present.teams)

    fiche = client.get("/api/v1/teams/aigles").json()
    lignes = client.get("/api/v1/teams").json()["teams"]
    bloc = client.get("/api/v1/jeux/tekken-8").json()["teams"]

    # À tour de rôle : deux retenus par team
    assert (fiche["membres"], fiche["non_affiches"], fiche["absents_historique"]) == (3, 2, 2)
    assert [ligne["membres"] for ligne in lignes] == [3, 3]
    assert [team["membres"] for team in bloc] == [3, 3]


@pytest.mark.parametrize("q", ["Furtif1", "Furtif2", "Furtif3", "Furtif4", "Prenomsecret3", "Nomsecret4"])
def test_la_recherche_d_un_retenu_ne_trouve_rien(client: Client, q: str) -> None:
    present = monde()
    retenir(present, present.teams)

    annuaire = client.get(f"/api/v1/joueurs?q={q}").json()

    assert (annuaire["total"], annuaire["joueurs"], annuaire["lettres"]) == (0, [], [])


def reponses(client: Client, slug: str, code: str) -> list[tuple[int, bytes]]:
    chemins = [f"joueurs/{slug}", f"etats/joueurs/{slug}", f"liens/j/{code}/aller"]
    chemins += [f"liens/j/{code}?langue={langue}" for langue in ("fr", "en")]
    return [(r.status_code, r.content) for r in (client.get(f"/api/v1/{chemin}") for chemin in chemins)]


def test_la_fiche_l_etat_et_le_lien_d_un_retenu_repondent_comme_un_inconnu(client: Client) -> None:
    present = monde()
    retenus = retenir(present, present.teams)
    inconnu = reponses(client, "inconnu", "inconnu")
    assert [statut for statut, _ in inconnu] == [404] * 5

    for rang, joueur in enumerate(retenus, start=1):
        assert reponses(client, joueur.slug, f"cache-{rang}") == inconnu, joueur.slug


def test_une_team_aux_seuls_retenus(client: Client) -> None:
    present = monde()
    cachee = creer_team([present.jeu], nom="Ombres", slug="ombres", tag="OMB")
    retenus = retenir(present, [cachee])

    fiche = client.get("/api/v1/teams/ombres")
    annuaire = client.get("/api/v1/joueurs?team=ombres").json()

    assert (fiche.json()["effectif"], fiche.json()["passages"], fiche.json()["membres"]) == ([], [], 4)
    assert not [interdit for interdit in interdits(retenus) if interdit in fiche.content.decode()]
    assert "ombres" not in [team["slug"] for team in annuaire["filtres"]["teams"]]
    assert annuaire["total"] == annuaire["base"] == len(present.affiches)


def test_une_selection_a_un_retenu_n_a_aucun_lien(client: Client) -> None:
    present = monde()
    selection = creer_selection(jeu=present.jeu, categorie=Selection.Categorie.OPEN, slug="une")
    creer_ligne(selection, present.affiches[0])
    creer_ligne(selection, creer_retenu("masque", pseudo="Furtif", slug="adresse-secrete"))

    reponse = client.get("/api/v1/selections/une")

    assert [ligne["joueur"] for ligne in reponse.json()["effectif"]] == [None, None]
    assert "adresse-secrete" not in reponse.content.decode()
    assert present.affiches[0].slug not in reponse.content.decode()


def test_masquer_puis_demasquer(client: Client) -> None:
    present = monde()
    joueur = present.affiches[0]
    chemins = [f"joueurs/{joueur.slug}", f"liens/j/{joueur.slug}", "joueurs", "teams/aigles", "accueil"]
    avant = relever(client, chemins)

    Joueur.objects.filter(pk=joueur.pk).update(masque=True)
    masque = relever(client, chemins)
    Joueur.objects.filter(pk=joueur.pk).update(masque=False)

    assert masque[f"joueurs/{joueur.slug} [fr]"][0] == 404
    assert masque[f"liens/j/{joueur.slug} [fr]"][0] == 404
    assert not [adresse for adresse, (_, texte, _) in masque.items() if joueur.pseudo in texte]
    # Le nom disparaît à la requête suivante, puis revient
    assert joueur.nom in avant["joueurs [fr]"][1]
    assert joueur.nom in avant["teams/aigles [fr]"][1]
    assert not [adresse for adresse, (_, texte, _) in masque.items() if joueur.nom in texte]
    assert relever(client, chemins) == avant
