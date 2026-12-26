import pytest
from django.db import IntegrityError, transaction
from django.db.models import ProtectedError
from django.utils import timezone

from apps.jeux.tests.fabriques import creer_jeu
from apps.joueurs.models import JeuDuJoueur, Joueur
from apps.joueurs.tests.fabriques import creer_joueur

pytestmark = pytest.mark.django_db


def test_un_joueur_cree_sans_precision_est_marque_mineur() -> None:
    joueur = Joueur.objects.create(pseudo="Sika", slug="sika")

    assert joueur.mineur is True
    assert str(joueur) == "Sika"
    assert (joueur.masque, joueur.departement, joueur.gamertags) == (False, "", [])
    assert joueur.depuis == timezone.localdate()


def test_le_modele_n_a_ni_nom_civil_ni_date_de_naissance() -> None:
    champs = {champ.name for champ in Joueur._meta.concrete_fields}

    assert champs == {
        "id",
        "pseudo",
        "slug",
        "image",
        "mineur",
        "masque",
        "departement",
        "gamertags",
        "depuis",
    }


@pytest.mark.parametrize(
    ("champs", "contrainte"),
    [
        ({"departement": "paris"}, "joueurs_departement_connu"),
        ({"gamertags": {}}, "joueurs_gamertags_liste"),
    ],
)
def test_la_base_refuse(champs: dict[str, object], contrainte: str) -> None:
    with pytest.raises(IntegrityError, match=contrainte), transaction.atomic():
        creer_joueur(**champs)


def test_un_jeu_ne_figure_qu_une_fois() -> None:
    joueur, jeu = creer_joueur(), creer_jeu()
    ligne = JeuDuJoueur.objects.create(joueur=joueur, jeu=jeu, ordre=0)

    assert str(ligne) == f"{joueur.pseudo} : {jeu.nom}"
    with pytest.raises(IntegrityError, match="joueurs_jeu_une_fois"), transaction.atomic():
        JeuDuJoueur.objects.create(joueur=joueur, jeu=jeu, ordre=1)


def test_un_jeu_liste_ne_se_supprime_pas() -> None:
    joueur, jeu = creer_joueur(), creer_jeu()
    JeuDuJoueur.objects.create(joueur=joueur, jeu=jeu, ordre=0)

    with pytest.raises(ProtectedError):
        jeu.delete()
