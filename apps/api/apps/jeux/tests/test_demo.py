import pytest
from django.core.management import call_command
from django.test import Client

from apps.images.models import Image
from apps.jeux.demo import charger
from apps.jeux.models import Jeu
from apps.jeux.services import desactiver
from apps.joueurs.lecture import affichables
from apps.liens.models import Lien
from apps.selections.tests.fabriques import creer_image
from apps.teams.models import Team
from apps.textes.models import Document
from apps.textes.tests.fabriques import creer_document

pytestmark = pytest.mark.django_db

ACTIFS = ["TK8", "SF6", "FC27", "eFB", "CR", "MLBB"]


def codes_actifs() -> list[str]:
    return list(Jeu.objects.filter(actif=True).values_list("code", flat=True))


def test_la_demonstration_cree_six_jeux_actifs_sans_image() -> None:
    charger()

    assert codes_actifs() == ACTIFS
    for champ in ("image", "logo", "banniere"):
        assert not Jeu.objects.filter(**{f"{champ}__isnull": False}).exists()
    assert not Image.objects.exists()


def test_un_septieme_jeu_ouvert_puis_retire() -> None:
    charger()

    assert Jeu.objects.count() == 7
    retire = Jeu.objects.get(slug="duel-des-lagunes")
    assert (retire.nom, retire.code, retire.ordre, retire.actif) == ("Duel des Lagunes", "DDL", 7, False)
    assert retire.ouvert_le is not None
    assert (retire.genre_en, retire.presentation_en) == ("", "")


def test_les_fiches_reprennent_la_maquette_sans_rien_deviner() -> None:
    charger()

    assert dict(Jeu.objects.exclude(pegi=None).values_list("code", "pegi")) == {"TK8": 12}
    tekken = Jeu.objects.get(slug="tekken-8")
    assert tekken.presentation_fr == (
        "Jeu de combat en trois dimensions, discipline historique de la scène béninoise. Compétitions jouées sur "
        "PS5, paramètres de tournoi FBSE, manches en 3 rounds gagnants."
    )
    assert (tekken.editeur, tekken.genre_fr, tekken.genre_en) == ("Bandai Namco", "Combat", "Fighting")
    assert (tekken.format, tekken.plateformes) == ("1v1", ["PS5", "PC"])
    assert Jeu.objects.get(slug="mlbb").nom_affiche == "Mobile Legends: Bang Bang"


def test_le_lien_de_tekken_mene_a_sa_page(client: Client) -> None:
    charger()

    reponse = client.get("/api/v1/liens/g/tk8/aller")

    assert (reponse.status_code, reponse["Location"]) == (302, "/jeux/tekken-8")


def test_la_demonstration_des_jeux_ne_charge_aucun_texte() -> None:
    charger()

    assert not Document.objects.exists()


def test_la_demonstration_se_relance_sans_doublon() -> None:
    charger()
    charger()

    assert Jeu.objects.count() == 7
    assert Lien.objects.filter(prefixe="g").count() == 7


def test_un_jeu_desactive_a_la_main_est_reactive_sans_changer_son_ouverture() -> None:
    charger()
    tekken = Jeu.objects.get(slug="tekken-8")
    ouvert_le = desactiver(tekken).ouvert_le

    charger()

    tekken.refresh_from_db()
    assert (tekken.actif, tekken.ouvert_le) == (True, ouvert_le)


def test_la_relance_garde_le_reglement_et_les_images_poses() -> None:
    charger()
    image, logo, banniere = creer_image(), creer_image(), creer_image()
    reglement = creer_document(famille="reglement-sportif")
    Jeu.objects.filter(slug="tekken-8").update(image=image, logo=logo, banniere=banniere, reglement=reglement)

    charger()

    tekken = Jeu.objects.get(slug="tekken-8")
    assert (tekken.image, tekken.logo, tekken.banniere, tekken.reglement) == (image, logo, banniere, reglement)


def test_le_jeu_de_donnees_complet_rattache_les_annexes(client: Client) -> None:
    call_command("donnees_demo")

    annexes = dict(Jeu.objects.exclude(reglement=None).values_list("slug", "reglement__titre_fr"))
    assert annexes == {"tekken-8": "Annexe 1 — Tekken 8", "ea-fc-27": "Annexe 2 — EA FC 27"}
    fiche = client.get("/api/v1/jeux/tekken-8").json()
    tekken = Jeu.objects.get(slug="tekken-8")
    joueurs = affichables().filter(jeux__jeu=tekken).count()
    teams = Team.objects.filter(jeux__jeu=tekken).count()
    assert joueurs > 0
    assert fiche["chiffres"] == {"tournois": 5, "joueurs": joueurs, "teams": teams, "communautes": 5}
    assert [c["nom"] for c in fiche["communautes"]] == ["FGC Bénin", "Tekken Cotonou", "UAC Esport"]
    [resume] = [jeu for jeu in client.get("/api/v1/jeux").json()["jeux"] if jeu["slug"] == "tekken-8"]
    assert resume["joueurs"] == joueurs
    assert [tournoi["slug"] for tournoi in fiche["a_venir"]] == [
        "open-national-tekken-8-etape-3",
        "nuit-des-combattants",
        "tekken-cotonou-monthly-10",
    ]
    assert [tournoi["slug"] for tournoi in fiche["passes"]] == [
        "open-national-tekken-8-etape-2",
        "open-national-tekken-8-etape-1",
        "tekken-cotonou-monthly-8",
        "coupe-de-l-oueme-tekken",
    ]
    assert fiche["reglement"]["format"] == "PDF"
