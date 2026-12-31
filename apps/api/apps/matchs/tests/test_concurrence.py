"""Deux saisies qui se croisent : la seconde attend le tournoi, puis lit ce que la première a écrit."""

import pytest

from apps.inscriptions.tests.concurrence import devancer
from apps.matchs.services import DonneesScore, SaisieConcurrente, saisir
from apps.matchs.tests.aides import camps, epreuve_tiree, match

pytestmark = pytest.mark.django_db(transaction=True)


@pytest.mark.parametrize("annuler", [False, True], ids=["validee", "abandonnee"])
def test_la_seconde_saisie_d_un_match_est_prevenue(annuler: bool) -> None:
    epreuve, _ = epreuve_tiree(4)
    lu = match(epreuve, 1)

    erreur = devancer(
        lambda: saisir(lu, DonneesScore(a=2, b=0), version=1),
        lambda: saisir(lu, DonneesScore(a=0, b=2), version=1),
        annuler=annuler,
    )

    if annuler:
        assert erreur is None
        assert match(epreuve, 1).score_b == 2
    else:
        assert isinstance(erreur, SaisieConcurrente), erreur
        assert (erreur.match.score_a, erreur.match.score_b) == (2, 0)
        assert match(epreuve, 1).score_a == 2


def test_deux_matchs_voisins_saisis_ensemble_remplissent_le_suivant() -> None:
    epreuve, [un, deux, *_] = epreuve_tiree(4)
    premier, second = match(epreuve, 1), match(epreuve, 2)

    erreur = devancer(
        lambda: saisir(premier, DonneesScore(a=2, b=0), version=1),
        lambda: saisir(second, DonneesScore(a=2, b=1), version=1),
    )

    assert erreur is None
    assert camps(match(epreuve, 3)) == (un.pk, deux.pk)
