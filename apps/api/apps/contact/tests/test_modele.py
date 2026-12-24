import pytest

from apps.contact.services import regler_destinataire
from apps.contact.tests.fabriques import coordonnees, message, question

pytestmark = pytest.mark.django_db


def test_affichage() -> None:
    recu = message()

    assert str(recu) == recu.reference
    assert str(coordonnees()) == "Coordonnées"
    assert str(question(question_fr="Où ?")) == "Où ?"
    assert str(regler_destinataire("presse", "a@fbse.test")) == "presse → a@fbse.test"
    assert str(regler_destinataire("", "b@fbse.test")) == "par défaut → b@fbse.test"
