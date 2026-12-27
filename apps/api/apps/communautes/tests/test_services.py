from datetime import date, timedelta
from typing import Any

import pytest
from django.db import OperationalError
from django.utils import timezone

from apps.communautes.lecture import liens_publies, publiees
from apps.communautes.models import Communaute, JeuDeLaCommunaute, LienDeJonction
from apps.communautes.services import (
    CommunauteRefusee,
    DonneesCommunaute,
    DonneesLien,
    enregistrer_communaute,
)
from apps.images.demo import photo_demo
from apps.jeux.tests.fabriques import creer_jeu
from apps.joueurs.tests.concurrence import avant_insertion, tenue
from apps.lieux.tests.fabriques import creer_lieu

pytestmark = pytest.mark.django_db

WHATSAPP = "https://chat.whatsapp.com/FactEssai"
DISCORD = "https://discord.gg/FactEssai"
HIER = timezone.localdate() - timedelta(days=1)


def donnees(**champs: Any) -> DonneesCommunaute:
    valeurs: dict[str, Any] = {
        "nom": "Tekken Cotonou",
        "sigle": "TKC",
        "ville": "Cotonou",
        "departement": "littoral",
    }
    if "jeux" not in champs:
        valeurs["jeux"] = [creer_jeu()]
    return DonneesCommunaute(**(valeurs | champs))


def lien(service: str = "wa", adresse: str = WHATSAPP, controle_le: date | None = HIER) -> DonneesLien:
    return DonneesLien(service=service, adresse=adresse, controle_le=controle_le)


def relire(communaute: Communaute) -> Communaute:
    return Communaute.objects.get(pk=communaute.pk)


def liens_de(communaute: Communaute) -> list[tuple[str, str, date | None]]:
    return [(lie.service, lie.adresse, lie.controle_le) for lie in relire(communaute).liens.all()]


def test_la_creation_complete_se_relit() -> None:
    premier, second = creer_jeu(ordre=2), creer_jeu(ordre=1)
    lieu, image = creer_lieu(), photo_demo(1)

    creee = enregistrer_communaute(
        DonneesCommunaute(
            nom="  Tekken Cotonou ",
            sigle=" TKC ",
            jeux=[premier, second],
            ville="  Porto  Novo ",
            departement="oueme",
            type="feminine",
            presentation_fr=" Présentation. ",
            presentation_en="About.",
            membres=312,
            creation=timezone.localdate().year,
            lieu_habituel=lieu,
            liens=[
                DonneesLien(
                    service="dc",
                    adresse="https://www.discord.gg/FactEssai?ref=abc",
                    precision_fr=" Validation ",
                    precision_en="Approval",
                    controle_le=timezone.localdate(),
                ),
                lien(controle_le=None),
            ],
            image=image,
            publiee=False,
        )
    )

    relue = relire(creee)
    champs = ("nom", "sigle", "slug", "ville", "departement", "type", "presentation_fr", "presentation_en", "membres")
    assert [getattr(relue, champ) for champ in champs] == [
        "Tekken Cotonou",
        "TKC",
        "tekken-cotonou",
        "Porto Novo",
        "oueme",
        "feminine",
        "Présentation.",
        "About.",
        312,
    ]
    assert (relue.creation, relue.lieu_habituel, relue.image) == (timezone.localdate().year, lieu, image)
    assert relue.publiee is False
    assert [(liste.jeu, liste.ordre) for liste in relue.jeux.all()] == [(premier, 0), (second, 1)]
    assert [(lie.service, lie.precision_fr, lie.precision_en, lie.ordre) for lie in relue.liens.all()] == [
        ("dc", "Validation", "Approval", 0),
        ("wa", "", "", 1),
    ]
    assert liens_de(creee) == [("dc", DISCORD, timezone.localdate()), ("wa", WHATSAPP, None)]


def test_une_communaute_nationale_est_acceptee() -> None:
    nationale = relire(enregistrer_communaute(donnees(ville="", departement="")))

    assert (nationale.ville, nationale.departement, nationale.type, nationale.creation) == ("", "", "joueurs", None)


def test_un_homonyme_est_numerote_et_l_adresse_reste_au_changement_de_nom() -> None:
    premiere = enregistrer_communaute(donnees())
    seconde = enregistrer_communaute(donnees())
    troisieme = enregistrer_communaute(donnees())

    renommee = enregistrer_communaute(donnees(nom="Autre nom"), premiere)

    assert (seconde.slug, troisieme.slug) == ("tekken-cotonou-2", "tekken-cotonou-3")
    assert (relire(renommee).nom, relire(renommee).slug) == ("Autre nom", "tekken-cotonou")


def test_l_adresse_d_un_nom_long_est_coupee_sans_tiret_final() -> None:
    # Le tiret tombe à la coupe, au 70e caractère
    nom = "a" * 69 + " " + "b" * 10

    premiere = enregistrer_communaute(donnees(nom=nom))
    seconde = enregistrer_communaute(donnees(nom=nom))

    assert (premiere.slug, seconde.slug) == ("a" * 69, "a" * 69 + "-2")


def test_l_adresse_d_un_nom_qui_s_allonge_est_coupee_apres_transformation() -> None:
    # 30 caractères saisis, 120 après « slugify »
    nom = "Ⅷ" * 30
    racine = "viii" * 17 + "vi"

    premiere = enregistrer_communaute(donnees(nom=nom))
    seconde = enregistrer_communaute(donnees(nom=nom))

    assert (relire(premiere).slug, relire(seconde).slug) == (racine, racine + "-2")


def test_un_nom_sans_lettre_ni_chiffre_prend_une_adresse_par_defaut() -> None:
    assert enregistrer_communaute(donnees(nom="???")).slug == "communaute"


def test_la_reecriture_remplace_les_jeux_et_les_liens() -> None:
    premier, second = creer_jeu(), creer_jeu()
    liens = [lien(), lien("dc", DISCORD), lien("tg", "https://t.me/factice_essai")]
    creee = enregistrer_communaute(donnees(jeux=[premier, second], liens=liens))

    enregistrer_communaute(donnees(jeux=[second, premier], liens=[liens[1], liens[0]]), creee)

    assert [liste.jeu for liste in relire(creee).jeux.all()] == [second, premier]
    assert [service for service, _, _ in liens_de(creee)] == ["dc", "wa"]


def test_la_meme_adresse_saisie_autrement_garde_la_date_donnee() -> None:
    creee = enregistrer_communaute(donnees(liens=[lien()]))

    enregistrer_communaute(donnees(liens=[lien(adresse="https://www.chat.whatsapp.com/FactEssai/?a=1")]), creee)

    assert liens_de(creee) == [("wa", WHATSAPP, HIER)]


def test_changer_l_adresse_efface_la_date_et_dater_est_une_seconde_ecriture() -> None:
    creee = enregistrer_communaute(donnees(liens=[lien()]))
    nouveau = lien(adresse=WHATSAPP + "Bis", controle_le=timezone.localdate())

    enregistrer_communaute(donnees(liens=[nouveau]), creee)
    assert liens_de(creee) == [("wa", WHATSAPP + "Bis", None)]

    enregistrer_communaute(donnees(liens=[nouveau]), creee)
    assert liens_de(creee) == [("wa", WHATSAPP + "Bis", timezone.localdate())]


def test_l_instance_rendue_ne_garde_pas_d_anciens_prechargements() -> None:
    enregistrer_communaute(donnees(liens=[lien()]))
    lue = publiees().prefetch_related("jeux__jeu", liens_publies()).get()
    assert [lie.service for lie in lue.liens_controles] == ["wa"]
    jeu = creer_jeu(nom="Nouveau")

    rendue = enregistrer_communaute(donnees(jeux=[jeu], liens=[lien("dc", DISCORD)]), lue)

    assert rendue.nom_premier_jeu == "Nouveau"
    assert [lie.service for lie in rendue.liens.all()] == ["dc"]
    assert not hasattr(rendue, "liens_controles")


@pytest.mark.parametrize(
    ("champs", "champ"),
    [
        ({"nom": " "}, "nom"),
        ({"nom": "n" * 81}, "nom"),
        ({"nom": "<b>gras</b>"}, "nom"),
        ({"sigle": ""}, "sigle"),
        ({"sigle": "s" * 7}, "sigle"),
        ({"ville": "v" * 61}, "ville"),
        ({"ville": ""}, "ville"),
        ({"departement": ""}, "departement"),
        ({"departement": "paris"}, "departement"),
        ({"type": "pro"}, "type"),
        ({"presentation_fr": "p" * 601}, "presentation_fr"),
        ({"presentation_fr": "Oui", "presentation_en": "p" * 601}, "presentation_en"),
        ({"presentation_en": "About."}, "presentation_en"),
        ({"membres": -1}, "membres"),
        ({"membres": 10_000_001}, "membres"),
        ({"creation": timezone.localdate().year + 1}, "creation"),
        ({"creation": 0}, "creation"),
        ({"jeux": ()}, "jeux"),
        ({"liens": [lien("xx")]}, "liens"),
        ({"liens": [lien(), lien()]}, "liens"),
        ({"liens": [lien(adresse="http://chat.whatsapp.com/FactEssai")]}, "liens"),
        ({"liens": [lien("tg", "https://t.me.exemple.com/factice")]}, "liens"),
        ({"liens": [lien("fb", "https://facebook.com/l.php?u=x")]}, "liens"),
        ({"liens": [lien(controle_le=timezone.localdate() + timedelta(days=1))]}, "liens"),
        ({"liens": [DonneesLien(service="wa", adresse=WHATSAPP, precision_fr="p" * 81)]}, "precision_fr"),
        ({"liens": [DonneesLien(service="wa", adresse=WHATSAPP, precision_en="Approval")]}, "precision_en"),
    ],
)
def test_un_refus_nomme_le_champ_et_n_ecrit_rien(champs: dict[str, Any], champ: str) -> None:
    with pytest.raises(CommunauteRefusee, match=rf"^{champ} :"):
        enregistrer_communaute(donnees(**champs))

    assert not Communaute.objects.exists()
    assert not JeuDeLaCommunaute.objects.exists()
    assert not LienDeJonction.objects.exists()


def test_un_jeu_en_double_est_refuse() -> None:
    jeu = creer_jeu()

    with pytest.raises(CommunauteRefusee, match=r"^jeux :"):
        enregistrer_communaute(donnees(jeux=[jeu, jeu]))

    assert not Communaute.objects.exists()


def test_une_reecriture_refusee_laisse_tout_en_place() -> None:
    jeu = creer_jeu()
    creee = enregistrer_communaute(donnees(jeux=[jeu], liens=[lien()]))

    with pytest.raises(CommunauteRefusee, match=r"^liens :"):
        enregistrer_communaute(donnees(nom="Autre", liens=[lien("tg", "https://t.me/+22900000000")]), creee)

    assert relire(creee).nom == "Tekken Cotonou"
    assert [liste.jeu for liste in relire(creee).jeux.all()] == [jeu]
    assert liens_de(creee) == [("wa", WHATSAPP, HIER)]


def test_une_communaute_supprimee_entre_temps_n_est_pas_recreee() -> None:
    creee = enregistrer_communaute(donnees())
    Communaute.objects.all().delete()

    with pytest.raises(CommunauteRefusee, match=r"^communaute : n'existe plus"):
        enregistrer_communaute(donnees(), creee)

    assert not Communaute.objects.exists()


@pytest.mark.django_db(transaction=True)
def test_la_reecriture_reserve_la_ligne() -> None:
    creee = enregistrer_communaute(donnees())

    with tenue(creee), pytest.raises(OperationalError, match="lock timeout"):
        enregistrer_communaute(donnees(), creee)


@pytest.mark.django_db(transaction=True)
def test_une_adresse_prise_au_meme_instant_est_refusee() -> None:
    jeu = creer_jeu()

    def concurrent() -> None:
        Communaute.objects.create(nom="Autre", sigle="A", slug="tekken-cotonou")

    with (
        avant_insertion("communautes_communaute", concurrent),
        pytest.raises(CommunauteRefusee, match=r"^nom : adresse prise au même instant"),
    ):
        enregistrer_communaute(donnees(jeux=[jeu]))

    assert list(Communaute.objects.values_list("nom", flat=True)) == ["Autre"]
