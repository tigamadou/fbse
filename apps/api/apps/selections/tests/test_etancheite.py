"""Aucune information d'un joueur traité comme mineur ne sort par une route."""

from collections.abc import Iterator
from typing import Any

import pytest
from django.test import Client

from apps.images.models import Image
from apps.jeux.tests.fabriques import creer_jeu
from apps.joueurs.models import Joueur
from apps.joueurs.tests.fabriques import creer_joueur
from apps.liens.services import creer_lien
from apps.selections.models import Selection
from apps.selections.tests.fabriques import (
    creer_echeance,
    creer_image,
    creer_ligne,
    creer_resultat,
    creer_selection,
)

pytestmark = pytest.mark.django_db

RANG, NOMBRE = 987, 654
PSEUDOS = ("Cachette", "Poussin", "Retiree")


def equipe(categorie: str, joueur: Joueur, code: str) -> Selection:
    selection = creer_selection(
        jeu=creer_jeu(code=code.upper()), categorie=categorie, slug=f"equipe-{code}", image=creer_image()
    )
    creer_ligne(selection, joueur, capitaine=True, nombre_selections=NOMBRE, rang=RANG)
    creer_resultat(selection, joueur=joueur)
    creer_echeance([selection])
    creer_lien("s", str(selection.pk), code)
    return selection


def retenus() -> tuple[list[Selection], list[Image]]:
    marque = creer_joueur(pseudo=PSEUDOS[0], slug="adresse-secrete-1", mineur=True, image=creer_image())
    jeune = creer_joueur(pseudo=PSEUDOS[1], slug="adresse-secrete-2", image=creer_image())
    masque = creer_joueur(pseudo=PSEUDOS[2], slug="adresse-secrete-3", masque=True, image=creer_image())
    selections = [equipe("open", marque, "aa1"), equipe("jeunes", jeune, "bb2"), equipe("open", masque, "cc3")]
    images = [marque.image, jeune.image, masque.image, *(selection.image for selection in selections)]
    return selections, [image for image in images if image is not None]


def feuilles(valeur: Any, chemin: str = "") -> Iterator[tuple[str, Any]]:
    if isinstance(valeur, dict):
        for cle, contenu in valeur.items():
            yield from feuilles(contenu, f"{chemin}.{cle}")
    elif isinstance(valeur, list):
        for contenu in valeur:
            yield from feuilles(contenu, f"{chemin}[]")
    else:
        yield chemin, valeur


def adresses(selections: list[Selection]) -> list[str]:
    liste = ["selections", "selections?jeu=AA1", "selections?categorie=jeunes", "selections?jeu=BB2&categorie=jeunes"]
    for selection in selections:
        liste += [f"selections/{selection.slug}", f"etats/selections/{selection.slug}"]
    return [*liste, "etats/selections", "liens/s/aa1", "liens/s/bb2", "liens/s/cc3"]


def test_aucune_route_ne_laisse_passer(client: Client) -> None:
    selections, images = retenus()
    assert len(images) == 6
    vus: set[str] = set()

    for adresse in adresses(selections):
        for langue in ("fr", "en"):
            separateur = "&" if "?" in adresse else "?"
            reponse = client.get(f"/api/v1/{adresse}{separateur}langue={langue}")
            assert reponse.status_code in (200, 204), adresse
            texte = reponse.content.decode()
            assert "adresse-secrete" not in texte
            assert not [image for image in images if image.dossier in texte], adresse
            if not texte:
                continue
            for chemin, valeur in feuilles(reponse.json()):
                assert valeur not in (RANG, NOMBRE, str(RANG), str(NOMBRE)), (adresse, chemin)
                if any(pseudo in str(valeur) for pseudo in PSEUDOS):
                    assert chemin == ".effectif[].pseudo", (adresse, chemin)
                    vus.add(str(valeur))

    assert vus == set(PSEUDOS)


def test_ligne_de_mineur_indiscernable(client: Client) -> None:
    mineur = creer_joueur(pseudo="Sika", slug="a", mineur=True, image=creer_image())
    premiere, seconde = creer_selection(slug="une"), creer_selection(slug="deux")
    creer_ligne(premiere, mineur, capitaine=True, nombre_selections=NOMBRE, rang=RANG)
    creer_ligne(seconde, creer_joueur(pseudo="Sika", slug="b"))
    # Sans lien elle aussi : un retenu la suit dans l'effectif
    creer_ligne(seconde, creer_joueur(mineur=True))

    une = client.get("/api/v1/selections/une").json()["effectif"]
    deux = client.get("/api/v1/selections/deux").json()["effectif"]

    assert une == deux[:1]
    assert une[0]["joueur"] is None


def test_marquer_un_joueur_retient_des_la_requete_suivante(client: Client) -> None:
    selection = creer_selection(slug="une", image=creer_image())
    joueur = creer_ligne(selection, rang=RANG).joueur
    creer_resultat(selection, joueur=joueur)
    avant = client.get("/api/v1/selections/une").json()
    assert (avant["effectif"][0]["rang"], avant["palmares"][0]["joueur"]) == (RANG, joueur.pseudo)
    assert avant["image"] is not None

    Joueur.objects.filter(pk=joueur.pk).update(mineur=True)

    apres = client.get("/api/v1/selections/une").json()
    assert (apres["effectif"][0]["rang"], apres["palmares"][0]["joueur"], apres["image"]) == (None, None, None)


def test_aucun_nom_ne_sort_d_une_selection_a_un_retenu(client: Client) -> None:
    secret = {"prenom": "Prenomsecret", "nom": "Nomsecret"}
    selections = [
        equipe("open", creer_joueur(masque=True, **secret), "aa1"),
        equipe("jeunes", creer_joueur(**secret), "bb2"),
        equipe("open", creer_joueur(masque=True, **secret), "cc3"),
    ]
    for selection in selections:
        creer_ligne(selection, creer_joueur(prenom="Prenomvoisin", nom="Nomvoisin"))

    for adresse in adresses(selections):
        for langue in ("fr", "en"):
            separateur = "&" if "?" in adresse else "?"
            reponse = client.get(f"/api/v1/{adresse}{separateur}langue={langue}")
            assert reponse.status_code in (200, 204), adresse
            texte = reponse.content.decode()
            assert not [interdit for interdit in (*secret.values(), "voisin") if interdit in texte], adresse
