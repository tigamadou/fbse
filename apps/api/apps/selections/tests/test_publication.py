from datetime import timedelta

import pytest
from django.utils import timezone

from apps.liens.models import Lien
from apps.liens.services import CodeDejaPris, CodeInvalide
from apps.selections.models import Selection
from apps.selections.services import SelectionRefusee, publier, retirer
from apps.selections.tests.fabriques import creer_selection

pytestmark = pytest.mark.django_db


def brouillon() -> Selection:
    return creer_selection(etat="brouillon", publiee_le=None)


def codes(selection: Selection) -> list[str]:
    return list(Lien.objects.filter(prefixe="s", cible=str(selection.pk)).values_list("code", flat=True))


def test_publier_tire_un_code() -> None:
    selection = publier(brouillon())

    selection.refresh_from_db()
    assert selection.etat == "publiee"
    assert selection.publiee_le is not None
    assert [len(code) for code in codes(selection)] == [4]


def test_publier_avec_code_choisi() -> None:
    selection = publier(brouillon(), code="TK8")

    assert codes(selection) == ["tk8"]


def test_republier_ne_change_ni_code_ni_date() -> None:
    le = timezone.now() - timedelta(days=30)
    selection = publier(creer_selection(etat="brouillon", publiee_le=le))
    avant = codes(selection)

    publier(retirer(selection))

    selection.refresh_from_db()
    assert (selection.etat, selection.publiee_le, codes(selection)) == ("publiee", le, avant)


@pytest.mark.parametrize(("code", "erreur"), [("tk8", CodeDejaPris), ("é", CodeInvalide)])
def test_code_refuse_ne_publie_pas(code: str, erreur: type[Exception]) -> None:
    publier(brouillon(), code="tk8")
    selection = brouillon()

    with pytest.raises(erreur):
        publier(selection, code=code)

    selection.refresh_from_db()
    assert (selection.etat, selection.publiee_le, codes(selection)) == ("brouillon", None, [])


def test_retirer_un_brouillon_refuse() -> None:
    selection = brouillon()

    with pytest.raises(SelectionRefusee):
        retirer(selection)

    selection.refresh_from_db()
    assert selection.etat == "brouillon"
