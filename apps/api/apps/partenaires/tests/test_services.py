import pytest
from django.forms.models import model_to_dict

from apps.images.demo import photo_demo
from apps.partenaires.models import Partenaire
from apps.partenaires.services import DonneesPartenaire, PartenaireRefuse, enregistrer_partenaire
from apps.partenaires.tests.fabriques import creer_partenaire

pytestmark = pytest.mark.django_db


def test_cree_un_partenaire_avec_ses_champs_sans_espaces_de_bord() -> None:
    image = photo_demo(1)

    cree = enregistrer_partenaire(
        DonneesPartenaire(
            nom="  Comité (démo) ",
            niveau="federations",
            description_fr=" Partenaire associé ",
            description_en=" Associate partner ",
            lien=" https://example.org/comite ",
            ordre=32767,
            image=image,
        )
    )

    relu = Partenaire.objects.get(pk=cree.pk)
    assert model_to_dict(relu, exclude=["id"]) == {
        "nom": "Comité (démo)",
        "niveau": "federations",
        "description_fr": "Partenaire associé",
        "description_en": "Associate partner",
        "lien": "https://example.org/comite",
        "ordre": 32767,
        "image": image.pk,
    }


def test_remplace_le_contenu_d_un_partenaire_existant() -> None:
    existant = creer_partenaire(nom="Ancien", description_fr="Avant", lien="https://example.org/avant")

    enregistrer_partenaire(DonneesPartenaire(nom="Nouveau", niveau="locaux"), existant)

    relu = Partenaire.objects.get()
    assert relu.pk == existant.pk
    assert (relu.nom, relu.niveau, relu.description_fr, relu.lien) == ("Nouveau", "locaux", "", "")


def test_un_partenaire_se_reenregistre_sous_son_propre_nom() -> None:
    existant = creer_partenaire(nom="Le même")

    enregistrer_partenaire(DonneesPartenaire(nom="Le même", ordre=3), existant)

    assert Partenaire.objects.get().ordre == 3


@pytest.mark.parametrize(
    ("champs", "champ"),
    [
        ({"nom": ""}, "nom"),
        ({"nom": "   "}, "nom"),
        ({"nom": "n" * 81}, "nom"),
        ({"nom": "<b>Gras</b>"}, "nom"),
        ({"nom": "Déjà pris"}, "nom"),
        ({"description_fr": "d" * 161}, "description_fr"),
        ({"description_en": "d" * 161}, "description_en"),
        ({"description_fr": "<script>alert(1)</script>"}, "description_fr"),
        ({"description_en": "a\x00b"}, "description_en"),
        ({"niveau": "or"}, "niveau"),
        ({"lien": "javascript:alert(1)"}, "lien"),
        ({"lien": "ftp://example.org"}, "lien"),
        ({"lien": "/page"}, "lien"),
        # Admises par le validateur de Django, pas par la base
        ({"lien": "HTTPS://example.org"}, "lien"),
        ({"lien": "https://example.org/\x00"}, "lien"),
        ({"lien": "https://example.org/" + "a" * 181}, "lien"),
        ({"ordre": -1}, "ordre"),
        ({"ordre": 32768}, "ordre"),
    ],
)
def test_refuse_et_ne_change_rien(champs: dict[str, object], champ: str) -> None:
    creer_partenaire(nom="Déjà pris")
    existant = creer_partenaire(nom="Intact", ordre=5)
    avant = model_to_dict(existant)
    donnees = DonneesPartenaire(**({"nom": "Changé"} | champs))  # type: ignore[arg-type]

    with pytest.raises(PartenaireRefuse, match=f"^{champ} : "):
        enregistrer_partenaire(donnees, existant)

    assert model_to_dict(existant) == avant
    assert model_to_dict(Partenaire.objects.get(pk=existant.pk)) == avant
    assert Partenaire.objects.count() == 2


def test_un_partenaire_supprime_entre_temps_n_est_pas_recree() -> None:
    perime = creer_partenaire(nom="Parti")
    Partenaire.objects.filter(pk=perime.pk).delete()

    with pytest.raises(PartenaireRefuse, match=r"^partenaire : "):
        enregistrer_partenaire(DonneesPartenaire(nom="Revenu"), perime)

    assert not Partenaire.objects.exists()
