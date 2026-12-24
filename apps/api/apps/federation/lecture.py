"""Compose les réponses de l'institution. Le nombre de requêtes ne dépend pas du volume."""

from dataclasses import dataclass

from apps.chiffres.models import ChiffreCle
from apps.federation.models import Commission, DateCle, Ligue, Mandat, Membre

# « matchs » n'est pas montré ; « departements » n'est pas saisi : c'est le nombre de ligues
CHIFFRES = ("joueurs", "teams", "tournois", "departements", "lieux")


@dataclass(frozen=True, kw_only=True)
class Presentation:
    dates: list[DateCle]
    chiffres: list[tuple[str, int]]
    ligues: list[Ligue]


@dataclass(frozen=True, kw_only=True)
class Bureau:
    mandat: Mandat | None
    membres: list[Membre]
    commissions: list[Commission]
    ligues: list[Ligue]


def _ligues() -> list[Ligue]:
    return list(Ligue.objects.all())


def _chiffres(departements: int) -> list[tuple[str, int]]:
    """Dans l'ordre d'affichage ; un chiffre nul ou absent est omis."""
    valeurs = dict(ChiffreCle.objects.values_list("cle", "valeur")) | {"departements": departements}
    return [(cle, valeurs[cle]) for cle in CHIFFRES if valeurs.get(cle)]


def presentation() -> Presentation:
    ligues = _ligues()
    return Presentation(dates=list(DateCle.objects.all()), chiffres=_chiffres(len(ligues)), ligues=ligues)


def bureau() -> Bureau:
    return Bureau(
        mandat=Mandat.objects.first(),
        membres=list(Membre.objects.select_related("image")),
        commissions=list(Commission.objects.all()),
        ligues=_ligues(),
    )
