from collections.abc import Callable
from datetime import UTC, date, datetime, time, timedelta
from typing import Any

import pytest
from django.db import connection
from django.db.models import ProtectedError
from django.db.models.signals import pre_delete

from apps.communautes.tests.fabriques import creer_communaute
from apps.jeux.models import Jeu
from apps.jeux.tests.fabriques import creer_jeu
from apps.lieux.tests.fabriques import creer_lieu
from apps.selections.tests.fabriques import creer_image
from apps.textes.tests.fabriques import creer_document
from apps.tournois.models import EtapeDuDeroule, Tournoi, TournoiJeu
from apps.tournois.services import (
    DonneesEpreuve,
    DonneesEtape,
    DonneesTournoi,
    TournoiRefuse,
    changer_statut,
    enregistrer_tournoi,
    supprimer_brouillon,
)
from apps.tournois.tests.fabriques import creer_etape, creer_tournoi

pytestmark = pytest.mark.django_db

DEBUT = date(2027, 3, 6)


def donnees(**champs: Any) -> DonneesTournoi:
    valeurs: dict[str, Any] = {
        "nom_fr": "Coupe du Bénin",
        "debut": DEBUT,
        "fin": DEBUT + timedelta(days=1),
        "lieu_fr": "Salle des fêtes",
        "departement": "zou",
    }
    if "epreuves" not in champs:
        valeurs["epreuves"] = [DonneesEpreuve(jeu=creer_jeu())]
    return DonneesTournoi(**(valeurs | champs))


def etape(**champs: Any) -> DonneesEtape:
    valeurs: dict[str, Any] = {"titre_fr": "Accueil", "phrase_fr": "Ouverture des portes."}
    return DonneesEtape(**(valeurs | champs))


def epreuves_de(tournoi: Tournoi) -> list[tuple[int, int, int]]:
    """Clé, jeu et rang de chaque épreuve, lus dans la base."""
    lignes = TournoiJeu.objects.filter(tournoi=tournoi).order_by("ordre")
    return list(lignes.values_list("pk", "jeu_id", "ordre"))


def releve() -> tuple[list[Any], list[Any], list[Any]]:
    return (
        list(Tournoi.objects.order_by("pk").values()),
        list(TournoiJeu.objects.order_by("pk").values()),
        list(EtapeDuDeroule.objects.order_by("pk").values()),
    )


def test_la_creation_ecrit_chaque_champ_en_brouillon() -> None:
    tekken, mlbb = creer_jeu(), creer_jeu()
    communaute, reglement, image = creer_communaute(), creer_document(), creer_image()
    champs: dict[str, Any] = {
        "nom_fr": "Coupe du Bénin",
        "nom_en": "Benin Cup",
        "debut": DEBUT,
        "fin": DEBUT + timedelta(days=1),
        "heure": time(10),
        "lieu_fr": "Salle des fêtes",
        "lieu_en": "Village hall",
        "departement": "zou",
        "communaute": communaute,
        "officiel": False,
        "homologue": True,
        "categorie": "feminin",
        "ouverture_inscriptions": DEBUT - timedelta(days=30),
        "cloture_inscriptions": datetime(2027, 3, 6, 9, 0, tzinfo=UTC),
        "age_minimum": 16,
        "participation": 2000,
        "presentation_fr": "Présentation",
        "presentation_en": "Overview",
        "accueil_fr": "Pointage à 9 h",
        "accueil_en": "Check-in at 9",
        "materiel_fr": "Manettes",
        "materiel_en": "Pads",
        "spectateurs_fr": "Entrée libre",
        "spectateurs_en": "Free entry",
        "reglement": reglement,
        "image": image,
    }
    etapes = [
        etape(titre_en="Doors", phrase_en="Doors open.", horaire_fr="9 h", horaire_en="9 am"),
        etape(titre_fr="Finale", phrase_fr="Le titre.", titre_en="Final", phrase_en="The title."),
    ]
    points = [{"fr": "Deux manches", "en": "Two rounds"}]

    cree = enregistrer_tournoi(
        DonneesTournoi(
            **champs,
            etapes=etapes,
            points_reglement=points,
            epreuves=[
                DonneesEpreuve(jeu=mlbb, participants="teams", titulaires=5, remplacants=2, places=16),
                DonneesEpreuve(jeu=tekken),
            ],
        )
    )

    lu = Tournoi.objects.get(pk=cree.pk)
    assert {champ: getattr(lu, champ) for champ in champs} == champs
    assert (lu.slug, lu.statut, lu.en_ligne, lu.lieu_accueil, lu.points_reglement) == (
        "coupe-du-benin",
        "brouillon",
        False,
        None,
        points,
    )
    assert [(e.jeu, e.ordre, e.participants, e.titulaires, e.remplacants, e.places) for e in lu.liaisons.all()] == [
        (mlbb, 1, "teams", 5, 2, 16),
        (tekken, 2, "joueurs", None, 0, None),
    ]
    assert [(e.ordre, e.titre_fr, e.titre_en, e.horaire_fr, e.horaire_en) for e in lu.etapes.all()] == [
        (1, "Accueil", "Doors", "9 h", "9 am"),
        (2, "Finale", "Final", "", ""),
    ]


def test_les_textes_sont_coupes_de_leurs_espaces() -> None:
    cree = enregistrer_tournoi(donnees(nom_fr="  Coupe  ", lieu_fr=" Salle ", presentation_fr="   "))

    assert (cree.nom_fr, cree.lieu_fr, cree.presentation_fr) == ("Coupe", "Salle", "")


def test_le_slug_est_fixe_a_la_creation_et_numerote_les_homonymes() -> None:
    premier = enregistrer_tournoi(donnees())
    second = enregistrer_tournoi(donnees())
    choisi = enregistrer_tournoi(donnees(slug="Mon Adresse"))
    illisible = enregistrer_tournoi(donnees(nom_fr="★"))
    long = enregistrer_tournoi(donnees(slug="a" * 130))

    renomme = enregistrer_tournoi(donnees(nom_fr="Autre nom", slug="autre"), premier)

    assert [t.slug for t in (second, choisi, illisible)] == ["coupe-du-benin-2", "mon-adresse", "tournoi"]
    assert long.slug == "a" * 110
    assert (renomme.nom_fr, renomme.slug) == ("Autre nom", "coupe-du-benin")


def test_chaque_forme_de_lieu() -> None:
    lieu = creer_lieu()

    en_ligne = enregistrer_tournoi(donnees(en_ligne=True, lieu_fr="", departement=""))
    rattache = enregistrer_tournoi(donnees(lieu_accueil=lieu, lieu_fr="", departement=""))
    libre = enregistrer_tournoi(donnees())

    assert (en_ligne.en_ligne, en_ligne.lieu_fr) == (True, "")
    assert (rattache.lieu_accueil, rattache.departement) == (lieu, "")
    assert (libre.lieu_fr, libre.departement) == ("Salle des fêtes", "zou")


def test_les_epreuves_conservees_gardent_leur_ligne() -> None:
    a, b, c = creer_jeu(), creer_jeu(), creer_jeu()
    tournoi = enregistrer_tournoi(donnees(epreuves=[DonneesEpreuve(jeu=a), DonneesEpreuve(jeu=b)]))
    cle_a, cle_b = (cle for cle, _, _ in epreuves_de(tournoi))
    precharge = Tournoi.objects.prefetch_related("liaisons__jeu", "jeux", "etapes").get(pk=tournoi.pk)

    trois = [DonneesEpreuve(jeu=b, places=8), DonneesEpreuve(jeu=c), DonneesEpreuve(jeu=a)]
    enregistrer_tournoi(donnees(epreuves=trois, etapes=[etape()]), precharge)

    lignes = epreuves_de(precharge)
    assert [(jeu, ordre) for _, jeu, ordre in lignes] == [(b.pk, 1), (c.pk, 2), (a.pk, 3)]
    assert (lignes[0][0], lignes[2][0]) == (cle_b, cle_a)
    assert TournoiJeu.objects.get(pk=cle_b).places == 8
    # Le préchargement d'avant la réécriture ne répond plus
    assert [liaison.jeu for liaison in precharge.liaisons.all()] == [b, c, a]
    assert set(precharge.jeux.all()) == {a, b, c}
    assert len(precharge.etapes.all()) == 1

    enregistrer_tournoi(donnees(epreuves=[DonneesEpreuve(jeu=c)]), precharge)

    assert [(jeu, ordre) for _, jeu, ordre in epreuves_de(precharge)] == [(c.pk, 1)]
    assert not TournoiJeu.objects.filter(pk__in=[cle_a, cle_b]).exists()
    assert not EtapeDuDeroule.objects.exists()


def test_une_reecriture_garde_le_statut_et_l_annulation() -> None:
    tournoi = creer_tournoi(statut=Tournoi.Statut.ANNULE, annulation_fr="Salle fermée")

    # Lu avant l'annulation : la ligne est relue sous verrou
    tournoi.statut, tournoi.annulation_fr = "a-venir", ""
    enregistrer_tournoi(donnees(), tournoi)

    lu = Tournoi.objects.get(pk=tournoi.pk)
    assert (lu.statut, lu.annulation_fr, lu.nom_fr) == ("annule", "Salle fermée", "Coupe du Bénin")


POINT = {"fr": "Point", "en": ""}


@pytest.mark.parametrize(
    ("champ", "champs"),
    [
        ("nom_fr", {"nom_fr": "  "}),
        ("nom_fr", {"nom_fr": "n" * 121}),
        ("nom_en", {"nom_en": "<b>Cup</b>"}),
        ("fin", {"fin": DEBUT - timedelta(days=1)}),
        ("heure", {"heure": time(10, 0, 30)}),
        ("heure", {"heure": time(10, tzinfo=UTC)}),
        ("lieu_fr", {"lieu_fr": ""}),
        ("lieu_fr", {"lieu_fr": "", "lieu_en": "Hall"}),
        ("departement", {"departement": ""}),
        ("departement", {"departement": "paris"}),
        ("lieu_accueil", {"en_ligne": True, "lieu_accueil": True, "lieu_fr": "", "departement": ""}),
        ("lieu_fr", {"en_ligne": True, "departement": ""}),
        ("departement", {"en_ligne": True, "lieu_fr": ""}),
        ("lieu_fr", {"lieu_accueil": True, "departement": ""}),
        ("lieu_en", {"lieu_accueil": True, "departement": "", "lieu_fr": "", "lieu_en": "Hall"}),
        ("departement", {"lieu_accueil": True, "lieu_fr": ""}),
        ("homologue", {"officiel": True, "homologue": True}),
        ("categorie", {"categorie": "mixte"}),
        ("age_minimum", {"age_minimum": 12}),
        ("age_minimum", {"age_minimum": 100}),
        ("participation", {"participation": -1}),
        ("participation", {"participation": 2_147_483_648}),
        ("cloture_inscriptions", {"cloture_inscriptions": datetime(2027, 3, 1, 9, 0)}),
        ("cloture_inscriptions", {"cloture_inscriptions": datetime(2027, 3, 6, 23, 0, tzinfo=UTC)}),
        ("cloture_inscriptions", {"heure": time(10), "cloture_inscriptions": datetime(2027, 3, 6, 9, 1, tzinfo=UTC)}),
        ("presentation_fr", {"presentation_fr": "p" * 1001}),
        ("presentation_en", {"presentation_en": "Overview"}),
        ("accueil_fr", {"accueil_fr": "a" * 161}),
        ("accueil_en", {"accueil_en": "Check-in"}),
        ("materiel_fr", {"materiel_fr": "m" * 161}),
        ("materiel_en", {"materiel_en": "Pads"}),
        ("spectateurs_fr", {"spectateurs_fr": "s" * 161}),
        ("spectateurs_en", {"spectateurs_en": "Free"}),
        ("etapes", {"etapes": [DonneesEtape(titre_fr="T", phrase_fr="P")] * 7}),
        ("etapes", {"etapes": [DonneesEtape(titre_fr=" ", phrase_fr="P")]}),
        ("etapes", {"etapes": [DonneesEtape(titre_fr="T", phrase_fr="")]}),
        ("etapes", {"etapes": [DonneesEtape(titre_fr="t" * 81, phrase_fr="P")]}),
        ("etapes", {"etapes": [DonneesEtape(titre_fr="T", phrase_fr="p" * 161)]}),
        ("etapes", {"etapes": [DonneesEtape(titre_fr="T", phrase_fr="P", horaire_fr="h" * 41)]}),
        ("etapes", {"etapes": [DonneesEtape(titre_fr="T", phrase_fr="P", horaire_en="9 am")]}),
        ("points_reglement", {"points_reglement": [POINT] * 11}),
        ("points_reglement", {"points_reglement": [{"fr": "p" * 201, "en": ""}]}),
        ("points_reglement", {"points_reglement": [{"fr": " ", "en": "Point"}]}),
        ("points_reglement", {"points_reglement": [{"fr": "Point"}]}),
        ("points_reglement", {"points_reglement": [{"fr": "Point", "en": 2}]}),
        ("points_reglement", {"points_reglement": ["Point"]}),
        ("points_reglement", {"points_reglement": "Point"}),
        # Le tournoi serait servi en anglais : chaque étape et chaque point doit l'être aussi
        ("etapes", {"nom_en": "Cup", "lieu_en": "Hall", "etapes": [DonneesEtape(titre_fr="T", phrase_fr="P")]}),
        (
            "etapes",
            {
                "nom_en": "Cup",
                "lieu_en": "Hall",
                "etapes": [DonneesEtape(titre_fr="T", phrase_fr="P", titre_en="T", phrase_en="P", horaire_fr="9 h")],
            },
        ),
        ("points_reglement", {"nom_en": "Cup", "lieu_en": "Hall", "points_reglement": [POINT]}),
        ("epreuves", {"epreuves": []}),
    ],
)
def test_un_refus_n_ecrit_rien(champ: str, champs: dict[str, Any]) -> None:
    if champs.get("lieu_accueil"):
        champs = champs | {"lieu_accueil": creer_lieu()}
    existant = enregistrer_tournoi(donnees(etapes=[etape()]))
    refusees = donnees(**champs)
    avant = releve()

    with pytest.raises(TournoiRefuse, match=f"^{champ} :"):
        enregistrer_tournoi(refusees)
    with pytest.raises(TournoiRefuse, match=f"^{champ} :"):
        enregistrer_tournoi(refusees, existant)

    assert releve() == avant


# La phrase d'annulation non traduite ne change pas la langue jugée : elle disparaît au rétablissement
@pytest.mark.parametrize(
    ("champ", "champs"),
    [
        ("etapes", {"etapes": [DonneesEtape(titre_fr="T", phrase_fr="P")]}),
        ("points_reglement", {"points_reglement": [POINT]}),
    ],
)
def test_un_annule_non_traduit_reste_juge_sur_ses_textes(champ: str, champs: dict[str, Any]) -> None:
    tournoi = creer_tournoi(statut=Tournoi.Statut.ANNULE, annulation_fr="Salle fermée")
    refusees = donnees(nom_en="Cup", lieu_en="Hall", **champs)
    avant = releve()

    with pytest.raises(TournoiRefuse, match=f"^{champ} :"):
        enregistrer_tournoi(refusees, tournoi)

    assert releve() == avant


@pytest.mark.parametrize(
    "champs",
    [
        {"participants": "clubs"},
        {"participants": "teams"},
        {"participants": "teams", "titulaires": 0},
        {"participants": "teams", "titulaires": 21},
        {"participants": "teams", "titulaires": 5, "remplacants": -1},
        {"participants": "teams", "titulaires": 5, "remplacants": 21},
        {"titulaires": 5},
        {"remplacants": 1},
        {"places": 1},
        {"places": 257},
    ],
)
def test_une_epreuve_hors_regle_est_refusee(champs: dict[str, Any]) -> None:
    refusees = donnees(epreuves=[DonneesEpreuve(jeu=creer_jeu(), **champs)])

    with pytest.raises(TournoiRefuse, match=r"^epreuves :"):
        enregistrer_tournoi(refusees)

    assert not Tournoi.objects.exists()


def test_un_jeu_deux_fois_est_refuse() -> None:
    jeu = creer_jeu()

    with pytest.raises(TournoiRefuse, match=r"^epreuves : le même jeu deux fois"):
        enregistrer_tournoi(donnees(epreuves=[DonneesEpreuve(jeu=jeu), DonneesEpreuve(jeu=jeu)]))

    assert not Tournoi.objects.exists()


def test_les_bornes_sont_acceptees() -> None:
    jeux: list[Jeu] = [creer_jeu(), creer_jeu()]

    cree = enregistrer_tournoi(
        donnees(
            epreuves=[
                DonneesEpreuve(jeu=jeux[0], places=2),
                DonneesEpreuve(jeu=jeux[1], participants="teams", titulaires=20, remplacants=20, places=256),
            ],
            etapes=[etape(titre_fr="t" * 80, phrase_fr="p" * 160, horaire_fr="h" * 40)] * 6,
            points_reglement=[{"fr": "p" * 200, "en": ""}] * 10,
            presentation_fr="p" * 1000,
            accueil_fr="a" * 160,
            age_minimum=99,
            participation=2_147_483_647,
            cloture_inscriptions=datetime(2027, 3, 6, 22, 59, tzinfo=UTC),
        )
    )

    assert cree.etapes.count() == 6


def test_un_jeu_inscrit_ne_se_retire_pas() -> None:
    a, b = creer_jeu(), creer_jeu()
    tournoi = enregistrer_tournoi(donnees(epreuves=[DonneesEpreuve(jeu=a), DonneesEpreuve(jeu=b)]))
    avant = releve()

    # Aucun modèle ne protège encore une épreuve : les inscriptions le feront
    def proteger(**_: object) -> None:
        raise ProtectedError("inscriptions", set())

    pre_delete.connect(proteger, sender=TournoiJeu)
    try:
        with pytest.raises(TournoiRefuse, match=r"^epreuves : un jeu retiré a des inscriptions"):
            enregistrer_tournoi(donnees(epreuves=[DonneesEpreuve(jeu=a)]), tournoi)
    finally:
        pre_delete.disconnect(proteger, sender=TournoiJeu)

    assert releve() == avant


def test_un_tournoi_supprime_entre_temps_n_est_pas_recree() -> None:
    tournoi = enregistrer_tournoi(donnees())
    Tournoi.objects.filter(pk=tournoi.pk).delete()

    with pytest.raises(TournoiRefuse, match=r"^tournoi : n'existe plus"):
        enregistrer_tournoi(donnees(), tournoi)

    assert not Tournoi.objects.exists()


@pytest.mark.django_db(transaction=True)
def test_une_adresse_prise_au_meme_instant_est_refusee() -> None:
    jeu = creer_jeu()

    # Le concurrent écrit la même adresse entre la recherche d'une adresse libre et l'enregistrement
    def devancer(execute: Any, sql: str, params: Any, many: bool, context: Any) -> Any:
        if sql.startswith('INSERT INTO "tournois_tournoi"') and "doublé" not in params:
            creer_tournoi(jeux=[], slug="coupe-du-benin", nom_fr="doublé")
        return execute(sql, params, many, context)

    with (
        connection.execute_wrapper(devancer),
        pytest.raises(TournoiRefuse, match=r"^nom : adresse prise au même instant, recommencer"),
    ):
        enregistrer_tournoi(donnees(epreuves=[DonneesEpreuve(jeu=jeu)]))

    assert not TournoiJeu.objects.exists()


STATUTS = list(Tournoi.Statut.values)
PERMIS = {
    "brouillon": {"a-venir"},
    "a-venir": {"brouillon", "inscriptions-ouvertes", "en-cours", "annule"},
    "inscriptions-ouvertes": {"a-venir", "en-cours", "annule"},
    "en-cours": {"a-venir", "inscriptions-ouvertes", "termine", "annule"},
    "termine": {"en-cours"},
    "annule": {"a-venir", "inscriptions-ouvertes", "en-cours"},
}


@pytest.mark.parametrize("vers", STATUTS)
@pytest.mark.parametrize("depuis", STATUTS)
def test_les_statuts_suivent_leur_ordre(depuis: str, vers: str) -> None:
    tournoi = creer_tournoi(statut=depuis)

    if vers == depuis or vers in PERMIS[depuis]:
        assert changer_statut(tournoi, vers) is tournoi
        attendu = vers
    else:
        with pytest.raises(TournoiRefuse, match=r"^statut :"):
            changer_statut(tournoi, vers)
        attendu = depuis

    assert Tournoi.objects.get(pk=tournoi.pk).statut == attendu


def test_un_statut_inconnu_est_refuse() -> None:
    with pytest.raises(TournoiRefuse, match=r"^statut : inconnu"):
        changer_statut(creer_tournoi(), "reporte")


def test_le_statut_se_lit_dans_la_base_et_non_dans_l_objet() -> None:
    tournoi = creer_tournoi(statut=Tournoi.Statut.TERMINE)
    tournoi.statut = "brouillon"

    with pytest.raises(TournoiRefuse, match=r"^statut :"):
        changer_statut(tournoi, "a-venir")


def annulation_de(tournoi: Tournoi) -> tuple[str, str, str]:
    lu = Tournoi.objects.get(pk=tournoi.pk)
    return lu.statut, lu.annulation_fr, lu.annulation_en


def test_la_phrase_d_annulation_se_pose_se_remplace_et_s_efface() -> None:
    tournoi = creer_tournoi()

    changer_statut(tournoi, "annule", annulation_fr=" Salle fermée ", annulation_en="Venue closed")
    assert annulation_de(tournoi) == ("annule", "Salle fermée", "Venue closed")

    changer_statut(tournoi, "annule", annulation_fr="Grève")
    assert annulation_de(tournoi) == ("annule", "Grève", "")

    changer_statut(tournoi, "a-venir")
    assert annulation_de(tournoi) == ("a-venir", "", "")


@pytest.mark.parametrize(
    ("vers", "francais", "anglais"),
    [
        ("en-cours", "Salle fermée", ""),
        ("en-cours", "", "Venue closed"),
        ("annule", "a" * 161, ""),
        ("annule", "<b>Non</b>", ""),
        ("annule", "", "Venue closed"),
    ],
)
def test_une_annulation_hors_regle_est_refusee(vers: str, francais: str, anglais: str) -> None:
    tournoi = creer_tournoi()

    with pytest.raises(TournoiRefuse, match=r"^annulation"):
        changer_statut(tournoi, vers, annulation_fr=francais, annulation_en=anglais)

    assert annulation_de(tournoi) == ("a-venir", "", "")


def test_un_brouillon_se_supprime_avec_ses_epreuves_et_ses_etapes() -> None:
    tournoi = creer_tournoi(statut=Tournoi.Statut.BROUILLON)
    creer_etape(tournoi)

    supprimer_brouillon(tournoi)

    assert releve() == ([], [], [])


@pytest.mark.parametrize("statut", [statut for statut in STATUTS if statut != "brouillon"])
def test_seul_un_brouillon_se_supprime(statut: str) -> None:
    tournoi = creer_tournoi(statut=statut)
    avant = releve()

    with pytest.raises(TournoiRefuse, match=r"^statut :"):
        supprimer_brouillon(tournoi)

    assert releve() == avant


def test_un_tournoi_inscrit_ne_se_supprime_pas() -> None:
    tournoi = creer_tournoi(statut=Tournoi.Statut.BROUILLON)
    avant = releve()

    def proteger(**_: object) -> None:
        raise ProtectedError("inscriptions", set())

    pre_delete.connect(proteger, sender=TournoiJeu)
    try:
        with pytest.raises(TournoiRefuse, match=r"^epreuves : ce tournoi a des inscriptions"):
            supprimer_brouillon(tournoi)
    finally:
        pre_delete.disconnect(proteger, sender=TournoiJeu)

    assert releve() == avant


@pytest.mark.parametrize(
    "geste",
    [lambda tournoi: changer_statut(tournoi, "a-venir"), supprimer_brouillon],
    ids=["statut", "suppression"],
)
def test_un_tournoi_disparu_est_refuse(geste: Callable[[Tournoi], object]) -> None:
    tournoi = creer_tournoi(statut=Tournoi.Statut.BROUILLON)
    Tournoi.objects.filter(pk=tournoi.pk).delete()

    with pytest.raises(TournoiRefuse, match=r"^tournoi : n'existe plus"):
        geste(tournoi)


def test_une_instance_perimee_n_efface_ni_le_direct_ni_la_date_de_correction() -> None:
    perime = enregistrer_tournoi(donnees())
    corrige_le = datetime(2027, 3, 7, 12, tzinfo=UTC)
    ecrit = Tournoi.objects.get()
    ecrit.en_direct, ecrit.corrige_le = True, corrige_le
    ecrit.save()

    enregistrer_tournoi(donnees(), perime)
    changer_statut(Tournoi.objects.get(), "a-venir")

    lu = Tournoi.objects.get()
    assert (lu.en_direct, lu.corrige_le) == (True, corrige_le)


def test_la_reecriture_des_epreuves_garde_la_date_du_tirage() -> None:
    jeu = creer_jeu()
    tournoi = enregistrer_tournoi(donnees(epreuves=[DonneesEpreuve(jeu=jeu)]))
    tire_le = datetime(2027, 3, 1, 9, tzinfo=UTC)
    epreuve = TournoiJeu.objects.get()
    epreuve.tirage_le = tire_le
    epreuve.save()

    enregistrer_tournoi(donnees(epreuves=[DonneesEpreuve(jeu=creer_jeu()), DonneesEpreuve(jeu=jeu)]), tournoi)

    assert dict(TournoiJeu.objects.values_list("ordre", "tirage_le")) == {1: None, 2: tire_le}


def test_la_date_de_la_premiere_fin_reste_apres_une_reouverture_et_une_reecriture() -> None:
    tournoi = changer_statut(changer_statut(enregistrer_tournoi(donnees()), "a-venir"), "en-cours")
    assert tournoi.termine_le is None

    termine_le = changer_statut(tournoi, "termine").termine_le
    changer_statut(tournoi, "en-cours")
    enregistrer_tournoi(donnees(), tournoi)
    changer_statut(tournoi, "termine")

    assert termine_le is not None
    assert Tournoi.objects.get().termine_le == termine_le
