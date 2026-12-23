"""Corps d'un article : une liste de blocs par langue, entièrement validée avant tout enregistrement.

Le format est décrit dans README.md.
"""

import re
import unicodedata
from collections.abc import Callable, Collection, Iterator
from typing import Any
from urllib.parse import urlsplit

from apps.images.models import Image
from apps.liens.services import est_interne
from apps.noyau.traduction import Langue

BLOCS_MAX = 200
CARACTERES_MAX = 5000
SEGMENTS_MAX = 200
ELEMENTS_MAX = 100
COLONNES_MAX = 8
LIGNES_MAX = 100
ADRESSE_MAX = 2000
NIVEAUX = (2, 3)
ALIGNEMENTS = ("gauche", "droite")
STYLES = ("gras", "italique")
IDENTIFIANT_MAX = 2**63 - 1

# Une balise, un commentaire ou une déclaration ; « score < 3 » et « <jean@exemple.bj> » n'en sont pas
BALISE = re.compile(r"<(?:!|/?[A-Za-z][A-Za-z0-9-]*(?:[\s/][^<>]*)?>)")
ADRESSE_EXTERNE = re.compile(r"(?:https?://|mailto:)", re.IGNORECASE)
# Le site retire le préfixe de langue : « /en//hôte » désignerait alors un autre site
PREFIXE_PUIS_BARRE = re.compile(r"/(?:fr|en)//")

Bloc = dict[str, object]


class ArticleRefuse(Exception):
    """Contenu qui ne convient pas ; le message est affichable au rédacteur."""


class BlocRefuse(ArticleRefuse):
    def __init__(self, motif: str, langue: Langue, numero: int | None = None) -> None:
        lieu = f"Corps ({langue})" if numero is None else f"Corps ({langue}), bloc {numero}"
        super().__init__(f"{lieu} : {motif}")
        self.langue: Langue = langue
        # À partir de 1 ; None : la liste entière est en cause
        self.numero = numero


def verifier_sans_balise(texte: str) -> None:
    """Ni HTML, ni caractère de contrôle ou demi-codet : PostgreSQL ne les enregistre pas tous."""
    if any(unicodedata.category(caractere) in ("Cc", "Cs") for caractere in texte):
        raise ArticleRefuse("caractère de contrôle interdit")
    if BALISE.search(texte):
        raise ArticleRefuse("le HTML est interdit")


def est_lien_autorise(adresse: str) -> bool:
    """Page interne, ou adresse http://, https:// ou mailto:."""
    if any(c.isspace() or c == "\\" or unicodedata.category(c) in ("Cc", "Cs") for c in adresse):
        return False
    if est_interne(adresse):
        return PREFIXE_PUIS_BARRE.match(adresse) is None
    if not ADRESSE_EXTERNE.match(adresse):
        return False
    try:
        morceaux = urlsplit(adresse)
        if morceaux.scheme == "mailto":
            return "@" in morceaux.path
        return bool(morceaux.hostname)
    except ValueError:
        return False


def _cles(valeur: object, obligatoires: Collection[str], facultatives: Collection[str] = ()) -> dict[str, Any]:
    if not isinstance(valeur, dict):
        raise ArticleRefuse("un objet est attendu")
    for cle in obligatoires:
        if cle not in valeur:
            raise ArticleRefuse(f"« {cle} » manque")
    for cle in valeur:
        if cle not in obligatoires and cle not in facultatives:
            raise ArticleRefuse(f"champ inconnu « {cle} »")
    return valeur


def _liste(valeur: object, maximum: int, nom: str) -> list[Any]:
    if not isinstance(valeur, list) or not valeur:
        raise ArticleRefuse(f"{nom} : une liste non vide est attendue")
    if len(valeur) > maximum:
        raise ArticleRefuse(f"{nom} : {maximum} au plus")
    return valeur


def _borne(texte: str) -> None:
    if len(texte) > CARACTERES_MAX:
        raise ArticleRefuse(f"texte de plus de {CARACTERES_MAX} caractères")


def _chaine(valeur: object) -> str:
    if not isinstance(valeur, str):
        raise ArticleRefuse("un texte est attendu")
    _borne(valeur)
    verifier_sans_balise(valeur)
    return valeur


def _non_vide(valeur: object) -> str:
    texte = _chaine(valeur)
    if not texte.strip():
        raise ArticleRefuse("texte vide")
    return texte


def _booleen(valeur: object, nom: str) -> bool:
    if not isinstance(valeur, bool):
        raise ArticleRefuse(f"« {nom} » est vrai ou faux")
    return valeur


def _segment(valeur: object) -> Bloc:
    segment = _cles(valeur, ["texte"], [*STYLES, "lien"])
    copie: Bloc = {"texte": _chaine(segment["texte"])}
    if not copie["texte"]:
        raise ArticleRefuse("texte vide")
    for style in STYLES:
        if style in segment and _booleen(segment[style], style):
            copie[style] = True
    if "lien" in segment:
        lien = segment["lien"]
        if not isinstance(lien, str) or len(lien) > ADRESSE_MAX or not est_lien_autorise(lien):
            raise ArticleRefuse("lien interdit")
        verifier_sans_balise(lien)
        copie["lien"] = lien
    return copie


def _texte_riche(valeur: object) -> list[Bloc]:
    segments = [_segment(segment) for segment in _liste(valeur, SEGMENTS_MAX, "segments")]
    entier = _coller(segments)
    _borne(entier)
    if not entier.strip():
        raise ArticleRefuse("texte vide")
    return segments


def _paragraphe(bloc: object) -> Bloc:
    champs = _cles(bloc, ["type", "texte"])
    return {"type": "paragraphe", "texte": _texte_riche(champs["texte"])}


def _intertitre(bloc: object) -> Bloc:
    champs = _cles(bloc, ["type", "niveau", "texte"])
    niveau = champs["niveau"]
    # « type() is int » : ni 2.0 ni True
    if type(niveau) is not int or niveau not in NIVEAUX:
        raise ArticleRefuse("le niveau d'un intertitre est 2 ou 3")
    return {"type": "intertitre", "niveau": niveau, "texte": _non_vide(champs["texte"])}


def _citation(bloc: object) -> Bloc:
    champs = _cles(bloc, ["type", "texte", "auteur"])
    return {"type": "citation", "texte": _texte_riche(champs["texte"]), "auteur": _chaine(champs["auteur"])}


def _puces(bloc: object) -> Bloc:
    champs = _cles(bloc, ["type", "numerotee", "elements"])
    return {
        "type": "liste",
        "numerotee": _booleen(champs["numerotee"], "numerotee"),
        "elements": [_texte_riche(element) for element in _liste(champs["elements"], ELEMENTS_MAX, "éléments")],
    }


def _colonne(valeur: object) -> Bloc:
    champs = _cles(valeur, ["titre", "alignement"])
    if champs["alignement"] not in ALIGNEMENTS:
        raise ArticleRefuse("l'alignement est « gauche » ou « droite »")
    return {"titre": _non_vide(champs["titre"]), "alignement": champs["alignement"]}


def _tableau(bloc: object) -> Bloc:
    champs = _cles(bloc, ["type", "colonnes", "lignes"])
    colonnes = [_colonne(colonne) for colonne in _liste(champs["colonnes"], COLONNES_MAX, "colonnes")]
    lignes = []
    for ligne in _liste(champs["lignes"], LIGNES_MAX, "lignes"):
        if not isinstance(ligne, list) or len(ligne) != len(colonnes):
            raise ArticleRefuse("chaque ligne a autant de cellules qu'il y a de colonnes")
        lignes.append([_chaine(cellule) for cellule in ligne])
    if not any(cellule.strip() for ligne in lignes for cellule in ligne):
        raise ArticleRefuse("tableau vide")
    return {"type": "tableau", "colonnes": colonnes, "lignes": lignes}


def _image(bloc: object, images: Collection[int]) -> Bloc:
    champs = _cles(bloc, ["type", "image", "description", "legende", "credit"])
    if type(champs["image"]) is not int or champs["image"] not in images:
        raise ArticleRefuse("image inconnue")
    textes_ = {cle: _chaine(champs[cle]) for cle in ("description", "legende", "credit")}
    return {"type": "image", "image": champs["image"]} | textes_


VALIDATEURS: dict[str, Callable[[object], Bloc]] = {
    "paragraphe": _paragraphe,
    "intertitre": _intertitre,
    "citation": _citation,
    "liste": _puces,
    "tableau": _tableau,
}


def identifiants_images(blocs: Collection[object]) -> list[int]:
    """Clés des images désignées par les blocs « image » bien formés."""
    return [
        bloc["image"]
        for bloc in blocs
        if isinstance(bloc, dict)
        and bloc.get("type") == "image"
        and type(bloc.get("image")) is int
        and 0 < bloc["image"] <= IDENTIFIANT_MAX
    ]


def valider_blocs(blocs: object, langue: Langue) -> list[Bloc]:
    """Copie normalisée des blocs ; BlocRefuse désigne la langue et le bloc en cause."""
    if not isinstance(blocs, list | tuple):
        raise BlocRefuse("une liste de blocs est attendue", langue)
    if len(blocs) > BLOCS_MAX:
        raise BlocRefuse(f"{BLOCS_MAX} blocs au plus", langue)

    # Une seule requête pour tout le corps
    images = set(Image.objects.filter(pk__in=identifiants_images(blocs)).values_list("pk", flat=True))
    copie = []
    for numero, bloc in enumerate(blocs, start=1):
        try:
            nature = bloc.get("type") if isinstance(bloc, dict) else None
            if nature == "image":
                copie.append(_image(bloc, images))
            elif isinstance(nature, str) and nature in VALIDATEURS:
                copie.append(VALIDATEURS[nature](bloc))
            else:
                raise ArticleRefuse("type de bloc inconnu")
        except ArticleRefuse as refus:
            raise BlocRefuse(str(refus), langue, numero) from refus
    return copie


def _coller(segments: list[Any]) -> str:
    return "".join(segment["texte"] for segment in segments)


def textes(blocs: list[Bloc]) -> Iterator[str]:
    """Textes visibles des blocs validés, images exceptées ; les segments d'un même texte sont collés."""
    for bloc in blocs:
        contenu: Any = bloc
        match contenu["type"]:
            case "paragraphe":
                yield _coller(contenu["texte"])
            case "intertitre":
                yield contenu["texte"]
            case "citation":
                yield _coller(contenu["texte"])
                if contenu["auteur"]:
                    yield contenu["auteur"]
            case "liste":
                yield from (_coller(element) for element in contenu["elements"])
            case "tableau":
                yield from (colonne["titre"] for colonne in contenu["colonnes"])
                for ligne in contenu["lignes"]:
                    yield from ligne
