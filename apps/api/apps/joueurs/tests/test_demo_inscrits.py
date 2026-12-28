import pytest
from django.db import connection
from django.test.utils import CaptureQueriesContext
from django.utils.text import slugify

from apps.federation.models import Departement
from apps.joueurs import demo, demo_inscrits
from apps.joueurs.lecture import affichables, cle_de_tri
from apps.joueurs.models import Joueur

pytestmark = pytest.mark.django_db

RESERVES = ("sena", "mawuena", "ayaba", "kpakpato", "rodrigue", "ahouansou", "houessou", "vodounon")
CHAMPS = ("pk", "pseudo", "prenom", "nom", "slug", "mineur", "masque", "departement")


def ecritures(requetes: CaptureQueriesContext) -> list[str]:
    ordres = ("INSERT", "UPDATE", "DELETE")
    return [requete["sql"] for requete in requetes.captured_queries if requete["sql"].lstrip().startswith(ordres)]


def test_les_inscrits_sont_tous_affichables_et_complets() -> None:
    crees = demo_inscrits.charger()

    assert [joueur.pseudo for joueur in crees] == [inscrit.pseudo for inscrit in demo_inscrits.INSCRITS]
    assert len(crees) == Joueur.objects.count() == affichables().count() == 80
    photos = [joueur.image.cle_demo if joueur.image else None for joueur in crees]
    assert photos == [rang % 5 + 1 for rang in range(80)]
    assert not Joueur.objects.filter(prenom="").exists()
    assert set(Joueur.objects.values_list("departement", flat=True)) == set(Departement.values)
    for inscrit in demo_inscrits.INSCRITS:
        assert 1 <= len(inscrit.jeux) <= 2, inscrit.pseudo
    assert [inscrit.jeux[0] for inscrit in demo_inscrits.INSCRITS[:31]] == ["mlbb"] * 31


def test_la_relance_n_ecrit_rien() -> None:
    premiers = demo_inscrits.charger()
    avant = list(Joueur.objects.order_by("pk").values_list(*CHAMPS))

    with CaptureQueriesContext(connection) as requetes:
        seconds = demo_inscrits.charger()

    assert seconds == premiers
    assert ecritures(requetes) == []
    assert list(Joueur.objects.order_by("pk").values_list(*CHAMPS)) == avant


def test_aucun_texte_n_en_designe_un_autre() -> None:
    demo.charger()
    demo_inscrits.charger()

    assert Joueur.objects.count() == 121
    assert affichables().count() == 115
    pseudos = [cle_de_tri(pseudo) for pseudo in Joueur.objects.values_list("pseudo", flat=True)]
    for prenom, nom in Joueur.objects.exclude(nom="").values_list("prenom", "nom"):
        for texte in (cle_de_tri(prenom), cle_de_tri(nom)):
            assert not [pseudo for pseudo in pseudos if pseudo in texte], texte
    for inscrit in demo_inscrits.INSCRITS:
        textes = cle_de_tri(f"{inscrit.pseudo} {inscrit.prenom} {inscrit.nom}")
        assert not [reserve for reserve in (*RESERVES, "ctn") if reserve in textes], textes
    slugs = [slugify(inscrit.pseudo) for inscrit in demo_inscrits.INSCRITS]
    assert len(set(slugs)) == 80
    assert not set(slugs) & {slugify(pseudo) for pseudo in demo.PSEUDOS}
