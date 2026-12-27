import pytest

from apps.associations.demo import charger
from apps.associations.lecture import publiees
from apps.associations.models import Association
from apps.associations.tests.fabriques import creer_association
from apps.selections.tests.fabriques import creer_image

pytestmark = pytest.mark.django_db

CHAMPS = (
    "pk",
    "slug",
    "nom",
    "sigle",
    "ville",
    "departement",
    "publiee",
    "presentation_fr",
    "presentation_en",
    "telephone",
    "courriel",
    "site",
)


def test_la_demonstration_cree_sept_associations_sans_logo() -> None:
    charger()

    sigles = sorted(Association.objects.values_list("sigle", flat=True))
    assert sigles == ["AD", "AGU", "CEC", "NML", "OES", "PFC", "PGA"]
    assert sorted(Association.objects.values_list("slug", "departement")) == [
        ("association-dissoute-demo", "mono"),
        ("cotonou-esports-club", "littoral"),
        ("gaming-universitaire-abomey-calavi", "atlantique"),
        ("natitingou-mobile-league", "atacora"),
        ("ouidah-e-sport", "atlantique"),
        ("parakou-gamers-association", "borgou"),
        ("porto-novo-fighting-club", "oueme"),
    ]
    cachees = Association.objects.filter(publiee=False)
    assert list(cachees.values_list("sigle", "ville", "courriel")) == [("AD", "Lokossa", "contact@ad.example")]
    assert publiees().count() == 6
    assert not Association.objects.filter(image__isnull=False).exists()


def test_les_fiches_de_demonstration_sont_completees() -> None:
    charger()

    cec = Association.objects.get(sigle="CEC")
    assert all([cec.presentation_fr, cec.presentation_en, cec.telephone, cec.courriel])
    assert cec.site == "https://cec.example"
    nue = Association.objects.get(sigle="NML")
    assert nue.presentation_fr
    assert (nue.presentation_en, nue.telephone, nue.courriel, nue.site) == ("", "", "", "")
    courriels = [courriel for courriel in Association.objects.values_list("courriel", flat=True) if courriel]
    assert len(courriels) == 6
    assert all(courriel.endswith(".example") for courriel in courriels)


def test_la_demonstration_se_relance_sans_doublon() -> None:
    charger()
    avant = list(Association.objects.order_by("pk").values_list(*CHAMPS))

    charger()

    assert list(Association.objects.order_by("pk").values_list(*CHAMPS)) == avant
    assert len(avant) == 7


def test_la_demonstration_complete_une_base_d_avant() -> None:
    logo = creer_image()
    nue = creer_association(slug="cotonou-esports-club", sigle="CEC", nom="Cotonou Esports Club", image=logo)

    charger()

    completee = Association.objects.get(sigle="CEC")
    assert (completee.pk, completee.image) == (nue.pk, logo)
    assert completee.presentation_fr
    assert Association.objects.count() == 7
