"""La permanence des liens est tenue par la base : aucun service n'est employé ici."""

from collections.abc import Callable
from datetime import UTC, datetime

import pytest
from django.db import DataError, IntegrityError, connection, transaction

from apps.liens.models import Lien

pytestmark = pytest.mark.django_db


@pytest.fixture
def lien() -> Lien:
    return Lien.objects.create(prefixe="t", code="otk3", cible="1")


def _refuser(ecriture: Callable[[], object], message: str | None = None) -> None:
    with pytest.raises(IntegrityError, match=message), transaction.atomic():
        ecriture()


def _inchange(lien: Lien) -> None:
    lu = Lien.objects.get(pk=lien.pk)
    assert (lu.prefixe, lu.code, lu.cible, lu.cree_le) == (lien.prefixe, lien.code, lien.cible, lien.cree_le)


@pytest.mark.parametrize(
    ("champ", "valeur"),
    [("prefixe", "j"), ("code", "autre"), ("cible", "2"), ("cree_le", datetime(2000, 1, 1, tzinfo=UTC))],
)
def test_un_lien_ne_change_pas(lien: Lien, champ: str, valeur: object) -> None:
    _refuser(lambda: Lien.objects.filter(pk=lien.pk).update(**{champ: valeur}), "lien court permanent")

    _inchange(lien)


def test_un_lien_ne_change_pas_par_save(lien: Lien) -> None:
    modifie = Lien.objects.get(pk=lien.pk)
    modifie.cible = "2"

    _refuser(modifie.save, "lien court permanent")

    _inchange(lien)


def _supprimer_en_sql() -> None:
    with connection.cursor() as curseur:
        curseur.execute("DELETE FROM liens_lien")


@pytest.mark.parametrize(
    "suppression",
    [lambda: Lien.objects.get().delete(), lambda: Lien.objects.all().delete(), _supprimer_en_sql],
    ids=["objet", "queryset", "sql"],
)
def test_un_lien_ne_se_supprime_pas(lien: Lien, suppression: Callable[[], object]) -> None:
    _refuser(suppression, "lien court permanent")

    _inchange(lien)


def test_un_code_n_est_pas_reattribue(lien: Lien) -> None:
    _refuser(lambda: Lien.objects.create(prefixe="t", code="otk3", cible="2"))
    _refuser(
        lambda: Lien.objects.bulk_create(
            [Lien(prefixe="t", code="otk3", cible="2")],
            update_conflicts=True,
            unique_fields=["prefixe", "code"],
            update_fields=["cible"],
        )
    )

    _inchange(lien)


@pytest.mark.parametrize(
    ("prefixe", "code"),
    [("t", code) for code in ("a", "AB", "a_b", "é2", "a b", "ab\n")] + [("T", "abcd"), ("1", "abcd")],
)
def test_la_base_refuse_une_forme_invalide(prefixe: str, code: str) -> None:
    _refuser(lambda: Lien.objects.create(prefixe=prefixe, code=code, cible="1"))

    assert not Lien.objects.exists()


def test_la_base_refuse_un_code_trop_long() -> None:
    # La taille de la colonne le refuse avant la contrainte : DataError, et non IntegrityError
    with pytest.raises(DataError), transaction.atomic():
        Lien.objects.create(prefixe="t", code="a" * 17, cible="1")

    assert not Lien.objects.exists()


def test_un_contenu_peut_avoir_deux_codes(lien: Lien) -> None:
    Lien.objects.create(prefixe="t", code="final", cible=lien.cible)

    assert Lien.objects.filter(prefixe="t", cible=lien.cible).count() == 2
    assert str(lien) == "t/otk3"
