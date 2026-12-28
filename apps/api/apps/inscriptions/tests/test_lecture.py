"""Les participants qu'une page peut montrer (spec 4a, § 6)."""

from dataclasses import fields
from datetime import date

import pytest
from django.db import connection
from django.test.utils import CaptureQueriesContext

from apps.inscriptions.lecture import PAR_PAGE, PageParticipants, participants
from apps.inscriptions.models import Inscription
from apps.inscriptions.tests.fabriques import aligner, creer_epreuve, creer_inscription
from apps.joueurs.models import Joueur
from apps.joueurs.tests.fabriques import creer_joueur
from apps.selections.models import Selection
from apps.selections.tests.fabriques import creer_image, creer_ligne, creer_selection
from apps.teams.tests.fabriques import creer_passage, creer_team
from apps.tournois.models import TournoiJeu

pytestmark = pytest.mark.django_db


def joueur(pseudo: str, **champs: object) -> Joueur:
    return creer_joueur(pseudo=pseudo, slug=pseudo.lower(), **champs)


def retenu(raison: str, pseudo: str) -> Joueur:
    """Mineur, masqué ou de l'effectif d'une sélection Jeunes, même en brouillon."""
    if raison == "jeunes":
        cache = joueur(pseudo)
        jeunes = creer_selection(categorie=Selection.Categorie.JEUNES, etat=Selection.Etat.BROUILLON, publiee_le=None)
        creer_ligne(jeunes, cache)
        return cache
    return joueur(pseudo, **{raison: True})


def montres(page: PageParticipants) -> list[str]:
    return [i.joueur.pseudo if i.joueur else str(i.team) for i in page.inscriptions]


def alignes(inscription: Inscription) -> list[str]:
    return [aligne.joueur.pseudo for aligne in inscription.__dict__["alignes_affiches"]]


def nombres(page: PageParticipants) -> tuple[int, int, int]:
    return page.inscrits, page.non_affiches, page.total


def test_la_page_ne_dit_rien_d_autre() -> None:
    noms = {champ.name for champ in fields(PageParticipants)}

    assert noms == {"inscrits", "non_affiches", "total", "page", "par_page", "inscriptions"}
    assert PAR_PAGE == 48


@pytest.mark.parametrize("raison", ["mineur", "masque", "jeunes"])
def test_un_joueur_retenu_est_compte_et_jamais_montre(raison: str) -> None:
    epreuve = creer_epreuve()
    creer_inscription(epreuve, joueur=retenu(raison, "cache"), tete_de_serie=1)
    creer_inscription(epreuve, joueur=joueur("visible"), etat="presente")
    creer_inscription(epreuve, joueur=joueur("parti"), etat="retiree")

    page = participants(epreuve, "1")

    assert montres(page) == ["visible"]
    assert nombres(page) == (2, 1, 1)


@pytest.mark.parametrize("raison", ["mineur", "masque", "jeunes"])
def test_une_team_reste_sans_son_aligne_retenu(raison: str) -> None:
    epreuve = creer_epreuve("teams")
    mixte, cachee = creer_team(nom="Mixte"), creer_team(nom="Cachée")
    aligner(creer_inscription(epreuve, team=mixte), retenu(raison, "a"), joueur("b"))
    aligner(creer_inscription(epreuve, team=cachee), retenu(raison, "c"), retenu(raison, "d"))
    creer_inscription(epreuve, team=creer_team(nom="Partie"), etat="retiree")

    page = participants(epreuve, "1")

    assert montres(page) == ["Cachée", "Mixte"]
    assert [alignes(i) for i in page.inscriptions] == [[], ["b"]]
    assert nombres(page) == (2, 0, 2)


@pytest.mark.parametrize("genre", ["joueurs", "teams"])
def test_un_tournoi_jeunes_ne_montre_personne(genre: str) -> None:
    epreuve = creer_epreuve(genre, categorie="jeunes")
    for _ in range(3):
        inscription = creer_inscription(epreuve)
        if genre == "teams":
            aligner(inscription, creer_joueur(mineur=False))
    creer_inscription(epreuve, etat="retiree")

    with CaptureQueriesContext(connection) as requetes:
        page = participants(epreuve, "2")

    assert page.inscriptions == []
    assert nombres(page) == (3, 3, 0)
    assert page.page == 1
    # Seul le compte lit les inscriptions : aucun participant n'est chargé
    assert not [r for r in requetes if "joueurs_joueur" in r["sql"] or "teams_team" in r["sql"]]


def test_les_tetes_de_serie_d_abord_puis_le_pseudo_sans_accent_ni_casse() -> None:
    epreuve = creer_epreuve()
    for pseudo, tete in (("zoe", None), ("Élan", None), ("abel", None), ("Yao", 2), ("Zed", 3), ("ebene", None)):
        creer_inscription(epreuve, joueur=joueur(pseudo), tete_de_serie=tete)
    creer_inscription(epreuve, joueur=retenu("mineur", "cache"), tete_de_serie=1)
    creer_inscription(epreuve, joueur=creer_joueur(pseudo="abel", slug="abel-2"))

    page = participants(epreuve, "1")

    assert montres(page) == ["Yao", "Zed", "abel", "abel", "ebene", "Élan", "zoe"]
    assert [i.joueur.slug for i in page.inscriptions if i.joueur][2:4] == ["abel", "abel-2"]


def test_les_teams_se_rangent_par_tete_puis_nom_et_les_alignes_par_pseudo() -> None:
    epreuve = creer_epreuve("teams", titulaires=2, remplacants=1)
    for nom, tete in (("Zénith", None), ("Écho", None), ("delta", None), ("Omega", 1)):
        creer_inscription(epreuve, team=creer_team(nom=nom), tete_de_serie=tete)
    delta = Inscription.objects.get(team__nom="delta")
    # Saisis à rebours, le remplaçant en tête de l'alphabet
    aligner(delta, joueur("Zinsou"), joueur("éric"))
    aligner(delta, joueur("Abou"), titulaire=False)

    page = participants(epreuve, "1")

    assert montres(page) == ["Omega", "delta", "Écho", "Zénith"]
    assert alignes(page.inscriptions[1]) == ["Abou", "éric", "Zinsou"]


def test_les_alignes_homonymes_sont_departages_par_le_slug() -> None:
    epreuve = creer_epreuve("teams")
    inscription = creer_inscription(epreuve, team=creer_team())
    # Saisis à rebours de leurs slugs
    homonymes = [creer_joueur(pseudo="Kiki", slug=slug) for slug in ("kiki-2", "kiki-1")]
    aligner(inscription, *homonymes)

    page = participants(epreuve, "1")

    assert [a.joueur.slug for a in page.inscriptions[0].__dict__["alignes_affiches"]] == ["kiki-1", "kiki-2"]


def test_actuels_ne_rend_que_les_passages_en_cours() -> None:
    epreuve = creer_epreuve()
    membre = joueur("membre")
    creer_passage(creer_team(nom="Quittée"), membre, sortie=date(2025, 6, 1))
    creer_passage(creer_team(nom="Actuelle"), membre, entree=date(2025, 7, 1))
    creer_inscription(epreuve, joueur=membre)

    inscription = participants(epreuve, "1").inscriptions[0]

    assert inscription.joueur is not None
    assert [p.team.nom for p in inscription.joueur.__dict__["actuels"]] == ["Actuelle"]


@pytest.mark.parametrize(
    ("demandee", "servie", "nombre"), [("1", 1, 48), ("2", 2, 2), ("abc", 1, 48), ("0", 1, 48), ("999", 2, 2)]
)
def test_la_pagination_porte_sur_les_seuls_affichables(demandee: str, servie: int, nombre: int) -> None:
    epreuve = creer_epreuve()
    for numero in range(50):
        creer_inscription(epreuve, joueur=joueur(f"j{numero:02}"))
    for numero in range(3):
        creer_inscription(epreuve, joueur=retenu("mineur", f"a{numero}"))

    page = participants(epreuve, demandee)

    assert (page.page, page.par_page, len(page.inscriptions)) == (servie, 48, nombre)
    assert nombres(page) == (53, 3, 50)
    assert montres(page)[0] == ("j00" if servie == 1 else "j48")


@pytest.mark.parametrize("genre", ["joueurs", "teams"])
def test_une_epreuve_vide(genre: str) -> None:
    page = participants(creer_epreuve(genre), "3")

    assert (page.page, page.inscriptions, nombres(page)) == (1, [], (0, 0, 0))


def peupler(genre: str, nombre: int) -> TournoiJeu:
    epreuve = creer_epreuve(genre)
    for _ in range(nombre):
        team = creer_team(logo=creer_image())
        membres = [creer_joueur(image=creer_image()), creer_joueur()]
        for membre in membres:
            creer_passage(team, membre)
        if genre == "teams":
            aligner(creer_inscription(epreuve, team=team), *membres)
        else:
            creer_inscription(epreuve, joueur=membres[0])
    return TournoiJeu.objects.get(pk=epreuve.pk)


def tout_lire(page: PageParticipants) -> None:
    """Ce que la route des participants lira."""
    for inscription in page.inscriptions:
        if inscription.joueur:
            assert inscription.joueur.image is not None
            assert [passage.team.nom for passage in inscription.joueur.__dict__["actuels"]]
        if inscription.team:
            assert inscription.team.logo is not None
            assert len(alignes(inscription)) == 2


@pytest.mark.parametrize("genre", ["joueurs", "teams"])
def test_le_nombre_de_requetes_ne_depend_pas_des_inscrits(genre: str) -> None:
    requetes: list[int] = []
    for nombre in (2, 20):
        epreuve = peupler(genre, nombre)
        with CaptureQueriesContext(connection) as capture:
            page = participants(epreuve, "1")
        with CaptureQueriesContext(connection) as ensuite:
            tout_lire(page)
        assert len(page.inscriptions) == nombre
        assert len(ensuite) == 0
        requetes.append(len(capture))

    assert requetes[0] == requetes[1]
