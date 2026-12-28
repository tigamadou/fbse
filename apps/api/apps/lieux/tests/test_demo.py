from datetime import date
from typing import Any

import pytest
from django.test import Client

from apps.liens.models import Lien
from apps.lieux.demo import charger
from apps.lieux.lecture import publies
from apps.lieux.models import Lieu, PhotoDeLieu

pytestmark = pytest.mark.django_db

MAQUETTE = {
    "Cyber Akpakpa",
    "Palais des Sports",
    "Institut Français",
    "Centre Songhaï",
    "Salle Pahou",
    "Espace Culturel",
    "Maison des Jeunes",
    "Espace Jeunes",
    "Palais des Congrès",
    "Cyber Peaks",
}
REELS = ["Palais des Sports", "Institut Français", "Centre Songhaï", "Palais des Congrès"]


@pytest.fixture(autouse=True)
def demonstration() -> None:
    charger()


def lieu(nom: str) -> Lieu:
    return Lieu.objects.get(nom=nom)


def test_la_demonstration_charge_les_lieux() -> None:
    assert Lieu.objects.count() == 14
    assert publies().count() == 13
    assert {publie.departement for publie in publies()} == {
        "littoral",
        "oueme",
        "atlantique",
        "zou",
        "collines",
        "borgou",
        "atacora",
    }
    assert set(publies().values_list("nom", flat=True)) >= MAQUETTE


def test_cyber_akpakpa() -> None:
    akpakpa = Lieu.objects.get(slug="cyber-akpakpa")
    attendu: dict[str, Any] = {
        "nom": "Cyber Akpakpa",
        "publie": True,
        "adresse": "Rue 1.024, quartier Sègbèya, Akpakpa",
        "ville": "Cotonou",
        "departement": "littoral",
        "latitude": 6.3604,
        "longitude": 2.4632,
        "homologue": True,
        "capacite": 80,
        "postes": 24,
        "equipements": ["pc", "consoles", "ecrans-144", "sticks-arcade", "videoprojecteur"],
        "detail_postes_fr": "16 PS5, 8 PC",
        "precision_equipements_fr": "Écrans 27″, sticks arcade sur demande",
        "connexion_fr": "Fibre 200 Mb/s · secours 4G",
        "accessibilite_fr": "Rez-de-chaussée, accès fauteuil",
        "horaires_fr": "Lun.–sam. 9 h – 23 h · dim. 14 h – 22 h",
        "responsable_nom": "Responsable Akpakpa (démo)",
        "responsable_telephone": "+229 01 00 00 00 01",
        "responsable_courriel": "contact@cyber-akpakpa.example",
        "accord_le": date(2026, 12, 1),
        "accueille_tournois": True,
    }

    assert {champ: getattr(akpakpa, champ) for champ in attendu} == attendu
    for champ in ("detail_postes", "precision_equipements", "connexion", "accessibilite", "horaires"):
        assert getattr(akpakpa, f"{champ}_en")
    photos = list(akpakpa.photos.all())
    assert [p.description_fr for p in photos[:5]] == [
        "Salle principale",
        "Postes PS5",
        "Façade",
        "Scène",
        "Vue 5 de la salle",
    ]
    assert len({p.description_fr for p in photos}) == len(photos) == 12
    assert all(p.description_en for p in photos)
    assert Lien.objects.get(prefixe="l", cible=str(akpakpa.pk)).code == "akp"


@pytest.mark.parametrize("nom", REELS)
def test_les_lieux_reels_sont_sans_contact(nom: str) -> None:
    reel = lieu(nom)

    assert (reel.responsable_nom, reel.responsable_telephone, reel.responsable_courriel) == ("", "", "")
    assert (reel.accord_le, reel.homologue, reel.latitude, reel.longitude) == (None, False, None, None)
    assert reel.adresse == "Adresse à confirmer (démonstration)"


def test_les_contacts_sont_fictifs() -> None:
    courriels = [contact.responsable_courriel for contact in Lieu.objects.exclude(responsable_courriel="")]
    telephones = [contact.responsable_telephone for contact in Lieu.objects.exclude(responsable_telephone="")]

    assert courriels
    assert all(courriel.endswith(".example") for courriel in courriels)
    assert telephones
    assert all(telephone.startswith("+229 01 00 00 00") for telephone in telephones)


def test_cas_limites(client: Client) -> None:
    long = Lieu.objects.get(nom__startswith="Complexe multisports")
    assert long.publie
    assert len(long.nom) >= 70
    assert len(long.adresse) > 100
    assert (long.capacite, long.postes, long.equipements) == (None, None, [])
    assert (long.responsable_nom, long.responsable_telephone, long.responsable_courriel) == ("", "", "")
    assert not long.photos.exists()

    ferme = lieu("Salle fermée (démo)")
    assert ferme not in publies()
    assert ferme.photos.count() == 1
    assert Lien.objects.get(prefixe="l", cible=str(ferme.pk)).code == "cache"
    assert client.get("/api/v1/liens/l/cache").status_code == 404

    portes = {equipement for publie in publies() for equipement in publie.equipements}
    assert portes == set(Lieu.Equipement.values)

    pahou = lieu("Salle Pahou")
    assert pahou.responsable_nom
    assert pahou.responsable_telephone
    assert pahou.accord_le is None
    peaks = lieu("Cyber Peaks")
    assert (peaks.responsable_nom, peaks.responsable_courriel) == ("", "")
    assert peaks.responsable_telephone
    assert peaks.accord_le
    assert peaks.horaires_fr
    assert not peaks.horaires_en
    assert not lieu("Maison des Jeunes").accueille_tournois


def test_la_demonstration_se_relance_sans_doublon() -> None:
    def etat() -> tuple[list[Any], ...]:
        return (
            list(Lieu.objects.order_by("pk").values_list("pk", "slug", "accord_le")),
            list(PhotoDeLieu.objects.order_by("lieu", "ordre").values_list("lieu", "ordre", "image", "description_fr")),
            list(Lien.objects.order_by("pk").values_list("cible", "code")),
        )

    avant = etat()

    charger()

    assert etat() == avant


def test_un_contact_change_reste_sans_accord_quel_que_soit_le_nombre_de_chargements() -> None:
    change = Lieu.objects.filter(nom="Cyber Akpakpa")
    change.update(responsable_telephone="+229 01 00 00 00 99")

    # Une seule commande « donnees_demo » charge les lieux plusieurs fois
    charger()
    charger()

    assert list(change.values_list("responsable_telephone", "accord_le")) == [("+229 01 00 00 00 01", None)]


@pytest.mark.parametrize("accord_le", [None, date(2026, 1, 15)])
def test_une_relance_ne_touche_pas_a_l_accord_d_un_contact_inchange(accord_le: date | None) -> None:
    akpakpa = Lieu.objects.filter(nom="Cyber Akpakpa")
    akpakpa.update(accord_le=accord_le)

    charger()

    assert list(akpakpa.values_list("accord_le", flat=True)) == [accord_le]
