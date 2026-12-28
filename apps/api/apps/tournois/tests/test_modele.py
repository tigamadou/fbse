from datetime import UTC, date, datetime, time
from typing import Any

import pytest
from django.db import IntegrityError
from django.db.models import ProtectedError

from apps.communautes.tests.fabriques import creer_communaute
from apps.jeux.tests.fabriques import creer_jeu
from apps.lieux.tests.fabriques import creer_lieu
from apps.tournois.models import Categorie, EtapeDuDeroule, Participants, Tournoi, TournoiJeu
from apps.tournois.tests.fabriques import creer_tournoi

pytestmark = pytest.mark.django_db


def test_le_premier_jeu_suit_l_ordre_choisi() -> None:
    a, b = creer_jeu(), creer_jeu()

    tournoi = creer_tournoi([b, a])

    assert tournoi.premier_jeu == b
    assert [liaison.jeu for liaison in tournoi.liaisons.all()] == [b, a]


def test_un_tournoi_sans_jeu_n_a_pas_de_premier_jeu() -> None:
    tournoi = creer_tournoi()
    tournoi.liaisons.all().delete()

    assert tournoi.premier_jeu is None


def test_le_premier_jeu_profite_du_prechargement(django_assert_num_queries: Any) -> None:
    jeu = creer_jeu()
    creer_tournoi([jeu, creer_jeu()])
    tournoi = Tournoi.objects.prefetch_related("liaisons__jeu").get()

    with django_assert_num_queries(0):
        assert tournoi.premier_jeu == jeu


def test_redefinir_les_jeux_remplace_les_precedents() -> None:
    a, b = creer_jeu(), creer_jeu()
    creer_tournoi([a])
    tournoi = Tournoi.objects.prefetch_related("liaisons__jeu", "jeux").get()

    tournoi.definir_jeux([b])

    # Le préchargement d'avant le remplacement ne doit plus répondre
    assert tournoi.premier_jeu == b
    assert list(tournoi.jeux.all()) == [b]
    assert TournoiJeu.objects.count() == 1


def test_definir_les_jeux_refuse_une_liste_vide() -> None:
    jeu = creer_jeu()
    tournoi = creer_tournoi([jeu])

    with pytest.raises(ValueError, match="au moins un jeu"):
        tournoi.definir_jeux([])

    assert tournoi.premier_jeu == jeu


def test_un_jeu_en_double_est_refuse_et_les_jeux_restent() -> None:
    jeu, autre = creer_jeu(), creer_jeu()
    tournoi = creer_tournoi([jeu])

    with pytest.raises(IntegrityError, match="tournois_jeu_unique"):
        tournoi.definir_jeux([autre, autre])

    assert [liaison.jeu for liaison in tournoi.liaisons.all()] == [jeu]


def test_la_base_refuse_deux_jeux_au_meme_rang() -> None:
    tournoi = creer_tournoi()

    with pytest.raises(IntegrityError, match="tournois_ordre_unique"):
        TournoiJeu.objects.create(tournoi=tournoi, jeu=creer_jeu(), ordre=tournoi.liaisons.get().ordre)


def test_la_base_refuse_deux_tournois_de_meme_slug() -> None:
    creer_tournoi(slug="coupe")

    with pytest.raises(IntegrityError, match=r"tournois_tournoi_slug.*\n.*\(slug\)=\(coupe\)"):
        creer_tournoi(slug="coupe")


@pytest.mark.parametrize("prechargement", [(), ("liaisons__jeu",)], ids=["sans", "avec"])
def test_les_jeux_se_lisent_par_rang_et_non_par_creation(prechargement: tuple[str, ...]) -> None:
    a, b = creer_jeu(), creer_jeu()
    identifiant = creer_tournoi().pk
    TournoiJeu.objects.all().delete()
    TournoiJeu.objects.create(tournoi_id=identifiant, jeu=b, ordre=2)
    TournoiJeu.objects.create(tournoi_id=identifiant, jeu=a, ordre=1)

    tournoi = Tournoi.objects.prefetch_related(*prechargement).get(pk=identifiant)

    assert [liaison.jeu for liaison in tournoi.liaisons.all()] == [a, b]
    assert tournoi.premier_jeu == a


def test_la_base_refuse_une_fin_avant_le_debut() -> None:
    with pytest.raises(IntegrityError, match="tournois_dates_ordonnees"):
        creer_tournoi(debut=date(2027, 1, 2), fin=date(2027, 1, 1))


def test_la_base_accepte_un_tournoi_d_un_jour() -> None:
    tournoi = creer_tournoi(debut=date(2027, 1, 2), fin=date(2027, 1, 2))

    assert tournoi.debut == tournoi.fin


def test_la_base_refuse_un_statut_inconnu() -> None:
    with pytest.raises(IntegrityError, match="tournois_statut_connu"):
        creer_tournoi(statut="reporte")


@pytest.mark.parametrize(("champ", "contrainte"), [("nom_fr", "tournois_nom_rempli"), ("slug", "tournois_slug_rempli")])
def test_la_base_refuse_un_nom_ou_un_slug_vide(champ: str, contrainte: str) -> None:
    vide: dict[str, Any] = {champ: ""}

    with pytest.raises(IntegrityError, match=contrainte):
        creer_tournoi(**vide)


def test_un_jeu_employe_par_un_tournoi_ne_se_supprime_pas() -> None:
    jeu = creer_jeu()
    creer_tournoi([jeu])

    with pytest.raises(ProtectedError):
        jeu.delete()


def test_un_tournoi_s_affiche_par_son_nom() -> None:
    assert str(creer_tournoi(nom_fr="Coupe du Bénin")) == "Coupe du Bénin"


def test_un_jeu_d_un_tournoi_s_affiche_par_les_deux_noms() -> None:
    tournoi = creer_tournoi([creer_jeu(nom="Tekken 8")], nom_fr="Coupe du Bénin")

    assert str(tournoi.liaisons.get()) == "Coupe du Bénin · Tekken 8"


def test_un_tournoi_sans_rattachement_est_valide() -> None:
    tournoi = creer_tournoi()

    tournoi.full_clean()
    assert (tournoi.lieu_accueil, tournoi.communaute) == (None, None)


def test_un_lieu_et_une_communaute_cites_ne_se_suppriment_pas() -> None:
    lieu, communaute = creer_lieu(), creer_communaute()
    creer_tournoi(lieu_accueil=lieu, communaute=communaute)

    with pytest.raises(ProtectedError):
        lieu.delete()
    with pytest.raises(ProtectedError):
        communaute.delete()


@pytest.mark.parametrize(
    ("champs", "contrainte"),
    [
        ({"departement": "paris"}, "tournois_departement_connu"),
        ({"officiel": True, "homologue": True}, "tournois_officiel_ou_homologue"),
        ({"categorie": "mixte"}, "tournois_categorie_connue"),
        ({"age_minimum": 12}, "tournois_age_minimum"),
        ({"annulation_fr": "Salle fermée"}, "tournois_annulation_reservee"),
        ({"annulation_en": "Venue closed"}, "tournois_annulation_reservee"),
        ({"points_reglement": [{"fr": "Point", "en": ""}] * 11}, "tournois_points_reglement"),
        ({"points_reglement": {"fr": "Point"}}, "tournois_points_reglement"),
        ({"points_reglement": "Point"}, "tournois_points_reglement"),
    ],
)
def test_la_base_refuse_un_champ_hors_regle(champs: dict[str, Any], contrainte: str) -> None:
    with pytest.raises(IntegrityError, match=contrainte):
        creer_tournoi(**champs)


def test_la_base_accepte_les_valeurs_limites_d_un_tournoi() -> None:
    tournoi = creer_tournoi(
        departement="zou",
        categorie=Categorie.VETERANS,
        age_minimum=13,
        statut=Tournoi.Statut.ANNULE,
        annulation_fr="Salle fermée",
        points_reglement=[{"fr": "Point", "en": ""}] * 10,
    )

    tournoi.full_clean()
    assert Tournoi.Categorie is Categorie


# Le Bénin est à une heure de l'heure universelle
@pytest.mark.parametrize(
    ("heure", "cloture", "acceptee"),
    [
        (time(10), datetime(2027, 3, 6, 9, 0, tzinfo=UTC), True),
        (time(10), datetime(2027, 3, 6, 9, 1, tzinfo=UTC), False),
        (None, datetime(2027, 3, 6, 22, 59, tzinfo=UTC), True),
        (None, datetime(2027, 3, 6, 23, 0, tzinfo=UTC), False),
    ],
    ids=["a-l-heure", "une-minute-apres", "fin-du-jour", "lendemain"],
)
def test_la_cloture_ne_depasse_pas_le_debut(heure: time | None, cloture: datetime, acceptee: bool) -> None:
    champs: dict[str, Any] = {
        "debut": date(2027, 3, 6),
        "fin": date(2027, 3, 7),
        "heure": heure,
        "cloture_inscriptions": cloture,
    }

    if acceptee:
        creer_tournoi(**champs).full_clean()
    else:
        with pytest.raises(IntegrityError, match="tournois_cloture_avant_debut"):
            creer_tournoi(**champs)


def etape(tournoi: Tournoi, **champs: Any) -> EtapeDuDeroule:
    valeurs: dict[str, Any] = {"ordre": 1, "titre_fr": "Accueil", "phrase_fr": "Ouverture des portes."}
    return EtapeDuDeroule.objects.create(tournoi=tournoi, **(valeurs | champs))


@pytest.mark.parametrize(
    ("champs", "contrainte"),
    [
        ({"ordre": 0}, "tournois_etape_rang"),
        ({"ordre": 7}, "tournois_etape_rang"),
        ({"titre_fr": ""}, "tournois_etape_remplie"),
        ({"phrase_fr": ""}, "tournois_etape_remplie"),
    ],
)
def test_la_base_refuse_une_etape_hors_regle(champs: dict[str, Any], contrainte: str) -> None:
    with pytest.raises(IntegrityError, match=contrainte):
        etape(creer_tournoi(), **champs)


def test_la_base_refuse_deux_etapes_au_meme_rang() -> None:
    tournoi = creer_tournoi()
    etape(tournoi, ordre=6)

    with pytest.raises(IntegrityError, match="tournois_etape_unique"):
        etape(tournoi, ordre=6)


def test_les_etapes_se_lisent_par_rang_et_s_affichent_par_leur_titre() -> None:
    tournoi = creer_tournoi(nom_fr="Coupe")
    etape(tournoi, ordre=2, titre_fr="Finale")
    etape(tournoi, ordre=1)

    assert [str(e) for e in tournoi.etapes.all()] == ["Coupe · Accueil", "Coupe · Finale"]


@pytest.mark.parametrize(
    ("champs", "contrainte"),
    [
        ({"participants": "clubs"}, "tournois_(participants_connus|epreuve_format)"),
        ({"participants": "teams"}, "tournois_epreuve_format"),
        ({"participants": "teams", "titulaires": 0}, "tournois_epreuve_format"),
        ({"titulaires": 5}, "tournois_epreuve_format"),
        ({"remplacants": 1}, "tournois_epreuve_format"),
        ({"places": 1}, "tournois_places_bornees"),
        ({"places": 257}, "tournois_places_bornees"),
    ],
)
def test_la_base_refuse_une_epreuve_hors_regle(champs: dict[str, Any], contrainte: str) -> None:
    epreuves = creer_tournoi().liaisons.all()

    with pytest.raises(IntegrityError, match=contrainte):
        epreuves.update(**champs)


@pytest.mark.parametrize(
    "champs",
    [{"places": 2}, {"places": 256}, {"participants": Participants.TEAMS, "titulaires": 5, "remplacants": 2}],
)
def test_la_base_accepte_une_epreuve_dans_les_bornes(champs: dict[str, Any]) -> None:
    epreuves = creer_tournoi().liaisons.all()

    epreuves.update(**champs)

    epreuves.get().full_clean()
    assert TournoiJeu.Participants is Participants


@pytest.mark.parametrize(
    "champs",
    [
        {"en_ligne": True},
        {"lieu_accueil": True},
        {"lieu_fr": "Salle", "lieu_en": "Hall", "departement": "zou"},
    ],
    ids=["en-ligne", "rattache", "texte-libre"],
)
def test_la_base_accepte_chaque_forme_de_lieu(champs: dict[str, Any]) -> None:
    if "lieu_accueil" in champs:
        champs = {"lieu_accueil": creer_lieu()}

    creer_tournoi(**champs).full_clean()


@pytest.mark.parametrize(
    "champs",
    [
        {"en_ligne": True, "lieu_accueil": True},
        {"en_ligne": True, "lieu_fr": "En ligne"},
        {"en_ligne": True, "departement": "zou"},
        {"lieu_accueil": True, "lieu_fr": "Salle"},
        {"lieu_accueil": True, "lieu_en": "Hall"},
        {"lieu_accueil": True, "departement": "zou"},
        {"lieu_fr": ""},
    ],
    ids=[
        "en-ligne-rattache",
        "en-ligne-texte",
        "en-ligne-departement",
        "rattache-texte-fr",
        "rattache-texte-en",
        "rattache-departement",
        "sans-lieu",
    ],
)
def test_la_base_refuse_un_lieu_incoherent(champs: dict[str, Any]) -> None:
    if "lieu_accueil" in champs:
        champs = champs | {"lieu_accueil": creer_lieu()}

    with pytest.raises(IntegrityError, match="tournois_lieu_coherent"):
        creer_tournoi(**champs)
