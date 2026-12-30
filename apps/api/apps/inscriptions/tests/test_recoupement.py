"""Recoupement : la page d'un tournoi, les fiches des membres et les pages des teams, lues ensemble, n'apprennent rien
sur la composition que CTN, OUI et ABM ont alignée."""

from datetime import date
from typing import Any

import pytest
from django.test import Client

from apps.inscriptions.demo import charger
from apps.inscriptions.models import Aligne, Inscription
from apps.joueurs.models import Joueur
from apps.teams.models import Passage
from apps.tournois.models import Tournoi

pytestmark = pytest.mark.django_db

LIGUE = "ligue-du-littoral-ea-fc-j6"
TAGS = ("CTN", "OUI", "ABM")
# Membres retenus : ni fiche ni page
RETENUS = ("dossou_fc", "sans_age")


def pages_d_annuaire(client: Client, de: str, critere: str) -> list[str]:
    """Toutes les pages d'un annuaire sous un tri ou un filtre."""
    premiere = client.get(f"/api/v1/{de}?{critere}").json()
    pages = -(-premiere["total"] // premiere["par_page"])
    assert pages, f"{de}?{critere} : aucune ligne à relever"
    return [f"{de}?{critere}&page={numero}" for numero in range(1, pages + 1)]


def relever(client: Client) -> dict[str, bytes]:
    """Toutes les réponses publiques d'où une composition pourrait se déduire, entières.

    Chacune est contrôlée : une adresse en erreur serait identique avant et après, et ne citerait rien.
    """
    passages = Passage.objects.filter(team__tag__in=TAGS).select_related("joueur", "team")
    joueurs = sorted({p.joueur.slug for p in passages} | set(Aligne.objects.values_list("joueur__slug", flat=True)))
    teams = sorted({p.team.slug for p in passages})
    ligue = Tournoi.objects.get(slug=LIGUE)
    jeu = ligue.liaisons.get().jeu.slug
    adresses = [f"tournois/{LIGUE}", f"tournois/{LIGUE}/participants", "tournois"]
    adresses += ["accueil", f"calendrier?mois={ligue.debut:%Y-%m}", f"jeux/{jeu}"]
    adresses += [f"{de}/{slug}{suite}" for de, slugs in (("joueurs", joueurs), ("teams", teams)) for slug in slugs
                 for suite in ("", "/tournois")]  # fmt: skip
    # Les deux annuaires, toutes leurs pages, sous chaque tri et filtrés sur le jeu de la Ligue
    communs = ("tri=tournois&sens=desc", "tri=tournois&sens=asc", f"jeu={jeu}")
    for de, criteres in (("joueurs", ("sens=asc", *communs)), ("teams", ("tri=nom", "tri=anciennete", *communs))):
        for critere in criteres:
            adresses += pages_d_annuaire(client, de, critere)

    introuvables = {f"joueurs/{slug}{suite}" for slug in RETENUS for suite in ("", "/tournois")}
    assert introuvables <= set(adresses)
    reponses = {}
    for adresse in adresses:
        reponse = client.get(f"/api/v1/{adresse}")
        assert reponse.status_code == (404 if adresse in introuvables else 200), adresse
        reponses[adresse] = reponse.content
    return reponses


def aligner_autrement() -> None:
    """Chaque team de la Ligue aligne les autres membres qu'elle a eus, et plus aucun de ceux d'avant."""
    lignes = Aligne.objects.filter(inscription__epreuve__tournoi__slug=LIGUE)
    pris = set(lignes.values_list("joueur_id", flat=True))
    lignes.delete()
    for inscription in Inscription.objects.filter(epreuve__tournoi__slug=LIGUE).order_by("pk"):
        membres = Joueur.objects.filter(passages__team=inscription.team_id).distinct().order_by("pk")
        # Un joueur n'est aligné qu'une fois par épreuve
        autres = [joueur for joueur in membres if joueur.pk not in pris]
        pris.update(joueur.pk for joueur in autres)
        for ordre, joueur in enumerate(autres):
            Aligne.objects.create(inscription=inscription, joueur=joueur, titulaire=True, ordre=ordre)


def test_rien_ne_dit_qui_etait_aligne(client: Client) -> None:
    charger(date(2026, 10, 10))
    alignes = set(Aligne.objects.values_list("joueur__slug", flat=True))
    avant = relever(client)

    aligner_autrement()
    nouveaux = set(
        Aligne.objects.filter(inscription__epreuve__tournoi__slug=LIGUE).values_list("joueur__slug", flat=True)
    )
    apres = relever(client)

    assert nouveaux
    assert nouveaux != alignes
    # La composition change du tout au tout : pas un octet ne bouge
    assert {adresse: avant[adresse] for adresse in avant if apres.get(adresse, avant[adresse]) != avant[adresse]} == {}
    assert set(avant) >= {"joueurs/akpovi", "joueurs/dossou_fc/tournois", "joueurs/coffi_fc", "teams/abomey-royals"}


def test_la_ligue_ne_nomme_ni_joueur_ni_abm(client: Client) -> None:
    charger(date(2026, 10, 10))
    reponses = relever(client)

    participants = reponses[f"tournois/{LIGUE}/participants"].decode()
    servie: Any = client.get(f"/api/v1/tournois/{LIGUE}/participants").json()
    assert (servie["base"], servie["total"], servie["non_affiches"], servie["joueurs"]) == (3, 2, 1, [])
    for joueur in Joueur.objects.filter(passages__team__tag__in=TAGS):
        assert joueur.pseudo not in participants
        assert f'"{joueur.slug}"' not in participants
    assert "Abomey Royals" not in participants
    assert "ABM" not in participants
    # Aucune fiche ni page d'un joueur ne cite la Ligue ; côté teams, seules CTN et OUI
    citant = {adresse.split("?")[0] for adresse, corps in reponses.items() if LIGUE.encode() in corps}
    assert not [adresse for adresse in citant if adresse.startswith("joueurs")]
    assert not citant & {"teams/abomey-royals", "teams/abomey-royals/tournois"}
    assert any(adresse.startswith("teams/") for adresse in citant)
    assert "calendrier" in citant
