from datetime import date
from typing import Any

import pytest
from django.db import IntegrityError
from django.db.models import ProtectedError

from apps.communautes.models import Communaute, JeuDeLaCommunaute, LienDeJonction
from apps.communautes.tests.fabriques import creer_communaute, creer_lien_de_jonction
from apps.jeux.tests.fabriques import creer_jeu
from apps.lieux.tests.fabriques import creer_lieu

pytestmark = pytest.mark.django_db


def test_les_plus_nombreuses_viennent_d_abord() -> None:
    petite = creer_communaute(membres=3)
    grande = creer_communaute(membres=30)

    assert list(Communaute.objects.all()) == [grande, petite]


@pytest.mark.parametrize(
    ("champs", "contrainte"),
    [
        ({"departement": "paris"}, "communautes_departement_connu"),
        ({"departement": ""}, "communautes_ville_et_departement"),
        ({"ville": ""}, "communautes_ville_et_departement"),
        ({"type": "pro"}, "communautes_type_connu"),
    ],
)
def test_la_base_refuse_un_departement_une_ville_seule_ou_un_type_inconnu(
    champs: dict[str, Any], contrainte: str
) -> None:
    with pytest.raises(IntegrityError, match=contrainte):
        creer_communaute(**champs)


def test_une_communaute_peut_etre_nationale() -> None:
    nationale = creer_communaute(ville="", departement="")

    assert (nationale.ville, nationale.departement) == ("", "")


def test_la_base_refuse_un_service_inconnu() -> None:
    with pytest.raises(IntegrityError, match="communautes_service_connu"):
        creer_lien_de_jonction(service="xx")


def test_la_base_refuse_deux_liens_vers_la_meme_plateforme() -> None:
    communaute = creer_communaute()
    creer_lien_de_jonction(communaute)

    with pytest.raises(IntegrityError, match="communautes_un_lien_par_plateforme"):
        creer_lien_de_jonction(communaute)


def test_la_base_refuse_deux_fois_le_meme_jeu() -> None:
    jeu = creer_jeu()

    with pytest.raises(IntegrityError, match="communautes_jeu_une_fois"):
        creer_communaute(jeux=[jeu, jeu])


def test_un_jeu_liste_et_un_lieu_habituel_ne_se_suppriment_pas() -> None:
    jeu, lieu = creer_jeu(), creer_lieu()
    creer_communaute(jeu=jeu, lieu_habituel=lieu)

    with pytest.raises(ProtectedError):
        jeu.delete()
    with pytest.raises(ProtectedError):
        lieu.delete()


def test_les_jeux_suivent_l_ordre_choisi() -> None:
    premier, second = creer_jeu(nom="Premier", ordre=1), creer_jeu(nom="Second", ordre=2)

    communaute = creer_communaute(jeux=[second, premier])

    assert [liste.jeu for liste in communaute.jeux.all()] == [second, premier]
    assert communaute.nom_premier_jeu == "Second"


def test_le_nom_du_premier_jeu_est_vide_sans_jeu() -> None:
    assert creer_communaute(jeux=[]).nom_premier_jeu == ""


def test_la_base_refuse_un_slug_deja_pris() -> None:
    creer_communaute(slug="pris")

    with pytest.raises(IntegrityError, match="slug"):
        creer_communaute(slug="pris")


@pytest.mark.parametrize("champ", ["nom", "sigle", "slug"])
def test_la_base_refuse_un_nom_un_sigle_ou_un_slug_vide(champ: str) -> None:
    vide: dict[str, Any] = {champ: ""}

    with pytest.raises(IntegrityError, match=f"communautes_{champ}_rempli"):
        creer_communaute(**vide)


def test_une_communaute_ses_jeux_et_ses_liens_s_affichent_par_leurs_noms() -> None:
    communaute = creer_communaute(nom="Tekken Cotonou", jeu=creer_jeu(nom="Tekken 8"))
    lien = creer_lien_de_jonction(communaute, controle_le=date(2026, 12, 1))

    assert str(communaute) == "Tekken Cotonou"
    assert str(JeuDeLaCommunaute.objects.get()) == "Tekken Cotonou · Tekken 8"
    assert str(LienDeJonction.objects.get(pk=lien.pk)) == "Tekken Cotonou · WhatsApp"
