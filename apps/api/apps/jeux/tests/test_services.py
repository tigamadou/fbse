import dataclasses
from typing import Any

import pytest

from apps.jeux.models import Jeu
from apps.jeux.services import DonneesJeu, JeuRefuse, activer, desactiver, enregistrer_jeu
from apps.liens.models import Lien
from apps.liens.services import CodeDejaPris, CodeInvalide, creer_lien
from apps.selections.tests.fabriques import creer_image
from apps.textes.tests.fabriques import creer_document

pytestmark = pytest.mark.django_db

DONNEES = DonneesJeu(nom="Tekken 8", code="TK8", slug="tekken-8")


def donnees(**champs: Any) -> DonneesJeu:
    return dataclasses.replace(DONNEES, **champs)


def liens(jeu: Jeu) -> list[str]:
    return list(Lien.objects.filter(prefixe="g", cible=str(jeu.pk)).values_list("code", flat=True))


def test_tous_les_champs_sont_enregistres_sans_leurs_espaces() -> None:
    image, logo, banniere = creer_image(), creer_image(), creer_image()
    reglement = creer_document(famille="reglement-sportif")

    cree = enregistrer_jeu(
        DonneesJeu(
            nom=" Tekken 8 ",
            code=" TK8 ",
            slug=" tekken-8 ",
            ordre=3,
            nom_complet=" TEKKEN 8 ",
            editeur=" Bandai Namco ",
            genre_fr=" Combat ",
            genre_en=" Fighting ",
            format=" 1v1 ",
            plateformes=[" PS5 ", "PC"],
            pegi=12,
            presentation_fr=" Jeu de combat. ",
            presentation_en=" A fighting game. ",
            image=image,
            logo=logo,
            banniere=banniere,
            reglement=reglement,
        )
    )

    jeu = Jeu.objects.get(pk=cree.pk)
    assert (jeu.nom, jeu.code, jeu.slug, jeu.ordre) == ("Tekken 8", "TK8", "tekken-8", 3)
    assert (jeu.nom_complet, jeu.editeur, jeu.format) == ("TEKKEN 8", "Bandai Namco", "1v1")
    assert (jeu.genre_fr, jeu.genre_en) == ("Combat", "Fighting")
    assert (jeu.presentation_fr, jeu.presentation_en) == ("Jeu de combat.", "A fighting game.")
    assert jeu.plateformes == ["PS5", "PC"]
    assert jeu.pegi == 12
    assert (jeu.image, jeu.logo, jeu.banniere, jeu.reglement) == (image, logo, banniere, reglement)


def test_un_nouveau_jeu_n_est_ni_actif_ni_ouvert() -> None:
    jeu = enregistrer_jeu(DONNEES)

    jeu.refresh_from_db()
    assert not jeu.actif
    assert jeu.ouvert_le is None
    assert not Lien.objects.exists()


@pytest.mark.parametrize(
    ("champs", "message"),
    [
        ({"nom": " "}, "nom : obligatoire"),
        ({"code": ""}, "code : obligatoire"),
        ({"slug": ""}, "slug : obligatoire"),
        ({"slug": "Tekken 8"}, "slug : "),
        ({"slug": "tekken-"}, "slug : "),
        ({"nom": "a" * 61}, "nom : 60 caractères au plus"),
        ({"code": "a" * 9}, "code : 8 caractères au plus"),
        ({"slug": "a" * 61}, "slug : 60 caractères au plus"),
        ({"nom_complet": "a" * 81}, "nom_complet : 80 caractères au plus"),
        ({"editeur": "a" * 61}, "editeur : 60 caractères au plus"),
        ({"genre_fr": "a" * 41}, "genre_fr : 40 caractères au plus"),
        ({"genre_fr": "a", "genre_en": "a" * 41}, "genre_en : 40 caractères au plus"),
        ({"format": "a" * 21}, "format : 20 caractères au plus"),
        ({"presentation_fr": "a" * 601}, "presentation_fr : 600 caractères au plus"),
        ({"presentation_fr": "Une\nligne"}, "presentation_fr : caractère de contrôle"),
        ({"editeur": "<b>Gras</b>"}, "editeur : le HTML"),
        ({"genre_en": "Fighting"}, "genre_en : le français"),
        ({"presentation_en": "A game."}, "presentation_en : le français"),
        ({"ordre": -1}, "ordre : "),
        ({"ordre": 32768}, "ordre : "),
        ({"plateformes": ["a"] * 7}, "plateformes : 6 au plus"),
        ({"plateformes": "PS5"}, "plateformes : une liste"),
        ({"plateformes": [""]}, "plateformes : "),
        ({"plateformes": [5]}, "plateformes : "),
        ({"plateformes": ["<b>PC</b>"]}, "plateformes : le HTML"),
        ({"plateformes": ["a" * 31]}, "plateformes : 30 caractères au plus"),
        ({"pegi": 13}, "pegi : "),
        ({"pegi": True}, "pegi : "),
        ({"pegi": 12.0}, "pegi : "),
    ],
)
def test_une_saisie_refusee_n_ecrit_rien(champs: dict[str, Any], message: str) -> None:
    with pytest.raises(JeuRefuse, match=message):
        enregistrer_jeu(donnees(**champs))

    assert not Jeu.objects.exists()


def test_un_reglement_d_une_autre_famille_est_refuse() -> None:
    statuts = creer_document(famille="statuts")

    with pytest.raises(JeuRefuse, match="reglement : "):
        enregistrer_jeu(donnees(reglement=statuts))

    assert not Jeu.objects.exists()


def test_un_reglement_en_brouillon_est_accepte() -> None:
    brouillon = creer_document(famille="reglement-sportif")

    assert enregistrer_jeu(donnees(reglement=brouillon)).reglement == brouillon


@pytest.mark.parametrize(("champ", "autres"), [("code", {"slug": "autre"}), ("slug", {"code": "AUTRE"})])
def test_un_code_ou_une_adresse_deja_pris_sont_refuses(champ: str, autres: dict[str, str]) -> None:
    enregistrer_jeu(DONNEES)

    with pytest.raises(JeuRefuse, match=f"{champ} : déjà pris"):
        enregistrer_jeu(donnees(**autres))

    assert Jeu.objects.count() == 1


def test_un_jeu_jamais_ouvert_change_d_adresse() -> None:
    jeu = enregistrer_jeu(DONNEES)

    enregistrer_jeu(donnees(slug="tekken"), jeu)

    jeu.refresh_from_db()
    assert jeu.slug == "tekken"


@pytest.mark.parametrize("desactive", [False, True])
def test_un_jeu_ouvert_garde_son_adresse(desactive: bool) -> None:
    jeu = activer(enregistrer_jeu(DONNEES))
    if desactive:
        desactiver(jeu)

    with pytest.raises(JeuRefuse, match="slug : "):
        enregistrer_jeu(donnees(slug="tekken", nom="Autre"), jeu)

    lu = Jeu.objects.get(pk=jeu.pk)
    assert (lu.slug, lu.nom) == ("tekken-8", "Tekken 8")


def test_modifier_un_jeu_ne_touche_ni_son_activation_ni_son_ouverture() -> None:
    perime = enregistrer_jeu(DONNEES)
    ouvert = activer(Jeu.objects.get(pk=perime.pk))

    enregistrer_jeu(donnees(nom="Tekken"), perime)

    lu = Jeu.objects.get(pk=perime.pk)
    assert (lu.nom, lu.actif, lu.ouvert_le) == ("Tekken", True, ouvert.ouvert_le)


def test_la_premiere_activation_ouvre_le_jeu_et_cree_son_lien_court() -> None:
    jeu = activer(enregistrer_jeu(DONNEES))

    jeu.refresh_from_db()
    assert jeu.actif
    assert jeu.ouvert_le is not None
    assert liens(jeu) == ["tk8"]


def test_une_reactivation_garde_la_date_et_le_lien() -> None:
    jeu = activer(enregistrer_jeu(DONNEES))
    ouvert_le = jeu.ouvert_le

    desactiver(jeu)
    assert not Jeu.objects.get(pk=jeu.pk).actif
    activer(jeu, "autre")

    jeu.refresh_from_db()
    assert (jeu.actif, jeu.ouvert_le) == (True, ouvert_le)
    assert liens(jeu) == ["tk8"]


def test_un_objet_perime_ne_cree_pas_un_second_lien() -> None:
    jeu = enregistrer_jeu(DONNEES)
    perime = Jeu.objects.get(pk=jeu.pk)
    ouvert_le = activer(jeu).ouvert_le

    activer(perime)

    assert perime.ouvert_le == ouvert_le
    assert liens(jeu) == ["tk8"]


def test_un_code_deja_pris_par_un_lien_est_tire_au_sort() -> None:
    premier = activer(enregistrer_jeu(donnees(code="eFB", slug="premier")))
    second = activer(enregistrer_jeu(donnees(code="EFB", slug="second")))

    assert liens(premier) == ["efb"]
    [code] = liens(second)
    assert code != "efb"
    assert len(code) == 4


def test_un_code_de_jeu_qui_ne_fait_pas_un_lien_est_tire_au_sort() -> None:
    [code] = liens(activer(enregistrer_jeu(donnees(code="A"))))

    assert len(code) == 4


def test_le_code_choisi_est_respecte() -> None:
    assert liens(activer(enregistrer_jeu(DONNEES), "Tekken")) == ["tekken"]


@pytest.mark.parametrize(("code", "erreur"), [("pris", CodeDejaPris), ("a", CodeInvalide)])
def test_un_code_choisi_refuse_n_active_rien(code: str, erreur: type[Exception]) -> None:
    creer_lien("g", "999", "pris")
    jeu = enregistrer_jeu(DONNEES)

    with pytest.raises(erreur):
        activer(jeu, code)

    assert (jeu.actif, jeu.ouvert_le) == (False, None)
    jeu.refresh_from_db()
    assert (jeu.actif, jeu.ouvert_le) == (False, None)
    assert liens(jeu) == []
