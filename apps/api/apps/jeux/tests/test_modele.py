from collections.abc import Callable

import pytest
from django.db import IntegrityError, transaction
from django.db.models import QuerySet

from apps.jeux.models import Jeu
from apps.jeux.tests.fabriques import creer_jeu

pytestmark = pytest.mark.django_db


def test_les_jeux_se_lisent_dans_l_ordre_choisi() -> None:
    second = creer_jeu(ordre=2)
    premier = creer_jeu(ordre=1)

    assert list(Jeu.objects.all()) == [premier, second]


@pytest.mark.parametrize("champ", ["code", "slug"])
def test_la_base_refuse_un_code_ou_un_slug_deja_pris(champ: str) -> None:
    creer_jeu(**{champ: "pris"})

    with pytest.raises(IntegrityError, match=champ):
        creer_jeu(**{champ: "pris"})


@pytest.mark.parametrize("champ", ["nom", "code", "slug"])
def test_la_base_refuse_un_nom_un_code_ou_un_slug_vide(champ: str) -> None:
    with pytest.raises(IntegrityError, match=f"jeux_{champ}_rempli"):
        creer_jeu(**{champ: ""})


def test_un_jeu_s_affiche_par_son_nom() -> None:
    assert str(creer_jeu(nom="Tekken 8")) == "Tekken 8"


def test_un_jeu_actif_de_la_fabrique_est_ouvert() -> None:
    assert creer_jeu().ouvert_le is not None
    assert creer_jeu(actif=False).ouvert_le is None


def test_le_nom_affiche_est_le_nom_complet_a_defaut_le_nom() -> None:
    assert creer_jeu(nom="MLBB", nom_complet="Mobile Legends: Bang Bang").nom_affiche == "Mobile Legends: Bang Bang"
    assert creer_jeu(nom="Tekken 8").nom_affiche == "Tekken 8"


def test_la_base_refuse_un_age_pegi_inconnu() -> None:
    creer_jeu(pegi=None)
    creer_jeu(pegi=12)

    with pytest.raises(IntegrityError, match="jeux_pegi_connu"):
        creer_jeu(pegi=13)


def test_la_base_refuse_des_plateformes_qui_ne_sont_pas_une_liste() -> None:
    with pytest.raises(IntegrityError, match="jeux_plateformes_liste"):
        creer_jeu(plateformes="PS5")


def _modifier_l_adresse(jeux: QuerySet[Jeu]) -> None:
    jeux.update(slug="autre")


def _effacer_l_ouverture(jeux: QuerySet[Jeu]) -> None:
    jeux.update(ouvert_le=None)


def _supprimer(jeux: QuerySet[Jeu]) -> None:
    jeux.delete()


@pytest.mark.parametrize("ecriture", [_modifier_l_adresse, _effacer_l_ouverture, _supprimer])
def test_la_base_fige_un_jeu_ouvert(ecriture: Callable[[QuerySet[Jeu]], None]) -> None:
    jeu = creer_jeu()

    with pytest.raises(IntegrityError, match="jeu ouvert"), transaction.atomic():
        ecriture(Jeu.objects.filter(pk=jeu.pk))


def test_un_jeu_ouvert_garde_ses_autres_champs_modifiables() -> None:
    jeu = creer_jeu()

    Jeu.objects.filter(pk=jeu.pk).update(nom="Autre")

    jeu.refresh_from_db()
    assert jeu.nom == "Autre"


def test_un_jeu_jamais_ouvert_se_renomme_et_se_supprime() -> None:
    jeu = creer_jeu(actif=False)
    jeux = Jeu.objects.filter(pk=jeu.pk)

    jeux.update(slug="autre")
    jeux.delete()

    assert not jeux.exists()
