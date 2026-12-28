"""La fiche d'un lieu et les routes d'état (spec 3c, § 5, § 11)."""

from datetime import date, timedelta
from typing import Any

import pytest
from django.db import connection
from django.test import Client
from django.test.utils import CaptureQueriesContext
from django.utils import timezone

from apps.associations.tests.fabriques import creer_association
from apps.communautes.tests.fabriques import creer_communaute
from apps.images.serializers import ImageSerializer
from apps.liens.services import creer_lien
from apps.lieux.models import Lieu
from apps.lieux.tests.fabriques import creer_lieu, creer_photo
from apps.selections.tests.fabriques import creer_image
from apps.tournois.models import Tournoi
from apps.tournois.tests.fabriques import creer_tournoi

pytestmark = pytest.mark.django_db

Statut = Tournoi.Statut
CONTACT = {
    "responsable_nom": "Responsable Reconnaissable",
    "responsable_telephone": "+229 01 99 88 77 66",
    "responsable_courriel": "reconnaissable@salle.example",
}
TEXTES = ("detail_postes", "precision_equipements", "connexion", "accessibilite", "horaires")


def lire(client: Client, slug: str, langue: str = "fr") -> Any:
    reponse = client.get(f"/api/v1/lieux/{slug}?langue={langue}")
    assert reponse.status_code == 200
    return reponse.json()


def jour(decalage: int) -> dict[str, Any]:
    debut = timezone.localdate() + timedelta(days=decalage)
    return {"debut": debut, "fin": debut + timedelta(days=1)}


def bilingue(**champs: object) -> Lieu:
    textes = {f"{champ}_{langue}": f"{champ} {langue}" for champ in TEXTES for langue in ("fr", "en")}
    return creer_lieu(**(textes | champs))


def test_la_fiche_complete(client: Client) -> None:
    lieu = bilingue(
        nom="Cyber Akpakpa",
        slug="cyber-akpakpa",
        adresse="Rue 1",
        ville="Cotonou",
        departement="littoral",
        latitude=6.36,
        longitude=2.46,
        homologue=True,
        capacite=80,
        postes=24,
        equipements=["pc", "scene"],
        accord_le=date(2026, 12, 1),
        **CONTACT,
    )
    image = creer_image()
    creer_photo(lieu, image, description_fr="Façade", description_en="Front")
    creer_lien("l", str(lieu.pk), "akp")
    en_cours = creer_tournoi(slug="en-cours", nom_fr="En cours", lieu_accueil=lieu, statut=Statut.EN_COURS, **jour(0))
    a_venir = creer_tournoi(slug="a-venir", nom_fr="À venir", lieu_accueil=lieu, **jour(20))
    passe = creer_tournoi(slug="passe", nom_fr="Passé", lieu_accueil=lieu, statut=Statut.TERMINE, **jour(-20))
    creer_tournoi(lieu_accueil=lieu, statut=Statut.BROUILLON)
    creer_tournoi(lieu_accueil=lieu, statut=Statut.ANNULE)

    def annonce(tournoi: Tournoi, statut: str) -> dict[str, Any]:
        return cite(tournoi) | {"lieu": f"{lieu.nom}, {lieu.ville}", "statut": statut}

    def cite(tournoi: Tournoi) -> dict[str, Any]:
        return {
            "slug": tournoi.slug,
            "nom": tournoi.nom_fr,
            "langue": "fr",
            "debut": tournoi.debut.isoformat(),
            "fin": tournoi.fin.isoformat(),
        }

    assert lire(client, "cyber-akpakpa") == {
        "slug": "cyber-akpakpa",
        "nom": "Cyber Akpakpa",
        "adresse": "Rue 1",
        "ville": "Cotonou",
        "departement": {"cle": "littoral", "nom": "Littoral"},
        "latitude": 6.36,
        "longitude": 2.46,
        "homologue": True,
        "capacite": 80,
        "postes": 24,
        "equipements": ["pc", "scene"],
        **{champ: f"{champ} fr" for champ in TEXTES},
        "langue": "fr",
        "photos": [{"image": ImageSerializer(image).data, "description": "Façade", "langue": "fr"}],
        "responsable": {
            "nom": CONTACT["responsable_nom"],
            "telephone": CONTACT["responsable_telephone"],
            "courriel": CONTACT["responsable_courriel"],
        },
        "accueille_tournois": True,
        "tournois": {
            "nombre": 2,
            "a_venir": [annonce(en_cours, "en-cours"), annonce(a_venir, "a-venir")],
            "passes": [cite(passe)],
        },
        "lien": {"prefixe": "l", "code": "akp"},
    }


def test_la_fiche_nue(client: Client) -> None:
    creer_lieu(nom="Nu", slug="nu", adresse="Rue 2", accueille_tournois=False)

    assert lire(client, "nu") == {
        "slug": "nu",
        "nom": "Nu",
        "adresse": "Rue 2",
        "ville": "Cotonou",
        "departement": {"cle": "littoral", "nom": "Littoral"},
        "latitude": None,
        "longitude": None,
        "homologue": False,
        "capacite": None,
        "postes": None,
        "equipements": [],
        **dict.fromkeys(TEXTES, ""),
        "langue": "fr",
        "photos": [],
        "responsable": None,
        "accueille_tournois": False,
        "tournois": {"nombre": 0, "a_venir": [], "passes": []},
        "lien": {"prefixe": "l", "code": ""},
    }


def test_les_tournois_sont_servis_meme_si_le_lieu_n_en_accueille_plus(client: Client) -> None:
    lieu = creer_lieu(slug="ferme-aux-tournois", accueille_tournois=False)
    creer_tournoi(lieu_accueil=lieu, statut=Statut.TERMINE)

    assert lire(client, "ferme-aux-tournois")["tournois"]["nombre"] == 1


@pytest.mark.parametrize("slug", ["cache", "inconnu"])
def test_un_lieu_non_publie_ou_inconnu_est_introuvable(client: Client, slug: str) -> None:
    creer_lieu(slug="cache", publie=False)

    reponse = client.get(f"/api/v1/lieux/{slug}")

    assert (reponse.status_code, reponse.json()) == (404, {"detail": "introuvable"})
    assert reponse["Cache-Control"].count("no-store") == 1
    etat = client.get(f"/api/v1/etats/lieux/{slug}")
    assert (etat.status_code, etat.content) == (404, b"")


@pytest.mark.parametrize("adresse", ["etats/lieux", "etats/lieux/salle"])
def test_les_etats_repondent_sans_corps_ni_cache(client: Client, adresse: str) -> None:
    creer_lieu(slug="salle")

    reponse = client.get(f"/api/v1/{adresse}")

    assert (reponse.status_code, reponse.content) == (204, b"")
    assert "no-store" in reponse["Cache-Control"]
    assert client.post(f"/api/v1/{adresse}").status_code == 405


def test_l_etat_de_l_annuaire_vide_est_present(client: Client) -> None:
    assert client.get("/api/v1/etats/lieux").status_code == 204


@pytest.mark.parametrize("adresse", ["lieux", "lieux/salle"])
def test_les_lectures_refusent_l_ecriture_et_le_cache(client: Client, adresse: str) -> None:
    creer_lieu(slug="salle")

    assert client.post(f"/api/v1/{adresse}").status_code == 405
    assert "no-store" in client.get(f"/api/v1/{adresse}")["Cache-Control"]


@pytest.mark.parametrize(
    ("champs", "attendu"),
    [
        (CONTACT, None),
        ({"accord_le": date(2026, 12, 1), "responsable_telephone": "+229 01 00 00 00 03"}, ("", "telephone", "")),
    ],
    ids=["sans accord", "accord et téléphone seul"],
)
def test_le_responsable_selon_l_accord(client: Client, champs: dict[str, Any], attendu: Any) -> None:
    creer_lieu(slug="salle", **champs)

    responsable = lire(client, "salle")["responsable"]

    if attendu is None:
        assert responsable is None
    else:
        assert responsable == {"nom": "", "telephone": "+229 01 00 00 00 03", "courriel": ""}


def test_le_contact_ne_sort_que_par_la_fiche_de_son_lieu(client: Client) -> None:
    lieu = creer_lieu(slug="salle", nom="Salle", accord_le=date(2026, 12, 1), **CONTACT)
    creer_lien("l", str(lieu.pk), "salle")
    creer_lieu(slug="voisine", nom="Voisine")
    creer_tournoi(lieu_accueil=lieu)
    creer_communaute(slug="habituee", lieu_habituel=lieu)
    creer_association(slug="club")
    assert CONTACT["responsable_nom"] in client.get("/api/v1/lieux/salle").content.decode()

    for adresse in (
        "lieux",
        "lieux?langue=en",
        "lieux?q=Salle&departement=littoral&ville=Cotonou&tri=nom",
        "lieux/voisine",
        "liens/l/salle",
        "liens/l/salle?langue=en",
        "accueil",
        "communautes",
        "communautes/habituee",
        "associations",
        "associations/club",
    ):
        reponse = client.get(f"/api/v1/{adresse}")
        assert reponse.status_code == 200, adresse
        corps = reponse.content.decode()
        for valeur in CONTACT.values():
            assert valeur not in corps, adresse


def test_en_anglais_tout_traduit(client: Client) -> None:
    lieu = bilingue(slug="salle")
    creer_photo(lieu, description_fr="Façade", description_en="Front")

    fiche = lire(client, "salle", "en")

    assert fiche["langue"] == "en"
    assert [fiche[champ] for champ in TEXTES] == [f"{champ} en" for champ in TEXTES]
    assert [(p["description"], p["langue"]) for p in fiche["photos"]] == [("Front", "en")]


@pytest.mark.parametrize("manque", ["photo", "texte"])
def test_en_anglais_une_seule_traduction_absente_rend_tout_en_francais(client: Client, manque: str) -> None:
    lieu = bilingue(slug="salle", horaires_en="" if manque == "texte" else "hours")
    image = creer_image()
    creer_photo(lieu, image, description_fr="Façade", description_en="Front")
    creer_photo(lieu, image, description_fr="Scène", description_en="" if manque == "photo" else "Stage")

    fiche = lire(client, "salle", "en")

    assert fiche["langue"] == "fr"
    assert [fiche[champ] for champ in TEXTES] == [f"{champ} fr" for champ in TEXTES]
    assert [(p["description"], p["langue"]) for p in fiche["photos"]] == [("Façade", "fr"), ("Scène", "fr")]


def test_une_langue_inconnue_est_refusee(client: Client) -> None:
    creer_lieu(slug="salle")

    assert client.get("/api/v1/lieux/salle?langue=de").status_code == 400
    assert client.get("/api/v1/lieux?langue=de").status_code == 400


def test_le_nombre_de_requetes_ne_depend_pas_des_photos_ni_des_tournois(client: Client) -> None:
    lieu = creer_lieu(slug="salle")
    image = creer_image()

    def requetes() -> int:
        with CaptureQueriesContext(connection) as faites:
            lire(client, "salle", "en")
        return len(faites)

    creer_photo(lieu, image)
    creer_tournoi(lieu_accueil=lieu)
    creer_tournoi(lieu_accueil=lieu, statut=Statut.TERMINE)
    avec_un = requetes()
    for _ in range(11):
        creer_photo(lieu, image)
    for rang in range(8):
        creer_tournoi(lieu_accueil=lieu, **jour(rang))
        creer_tournoi(lieu_accueil=lieu, statut=Statut.TERMINE, **jour(-10 - rang))

    assert requetes() == avec_un
