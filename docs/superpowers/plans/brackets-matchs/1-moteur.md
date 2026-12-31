# Brackets et matchs, moteur — Plan d'implémentation

**Objectif** : un moteur de calcul pur qui vérifie les réglages, génère les matchs, fait avancer les camps, départage les
poules et donne le classement final.

**Architecture** : paquet `apps/api/apps/matchs/moteur/`, sans Django, sans base, sans hasard ni horloge (le tirage au
sort des non classés est à l'appelant, qui remet les participants dans l'ordre des têtes de série). Fonctions pures sur
des dataclasses gelées. **Pas d'`apps.py`** (lot 2) : `apps.matchs` n'est pas encore une app Django.

**Stack** : Python 3.14, pytest, mypy strict, ruff.

**Spec** : `docs/superpowers/specs/2026-12-28-4b-brackets-matchs.md` (§ 5, 13, et § 16 « Organisation du travail » ; elle
fait autorité). Plan de la mission `brackets-matchs`, lot `1-moteur` sur 16.

**Critères du § 13** : « Moteur », les trois premiers ; du quatrième, le score impossible (le reste : lot 2).

## Exécution

- **Issue** : à compléter au lancement
- **Branche** : `feature/brackets-matchs-1-moteur` · **Base** : `feature/brackets-matchs` · **Profil** : api
- Aucune dépendance. Commandes `make` dans le worktree du lot.
- Un commit par tâche (Conventional Commits en français, une ligne, sans trailer), sur la seule branche du lot ;
  jamais de `--force` ni de `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : aucune, lot terminé

- [x] **Tâche 1** Types, réglages, scores
- [x] **Tâche 2** Tableaux à élimination
- [x] **Tâche 3** Avancement et exemptions
- [x] **Tâche 4** Poules et départages
- [x] **Tâche 5** Classement final
- [x] **Tâche 6** Balayage de 2 à 256
- [x] **Tâche 7** Vérification du lot

> Reprise : (vide)

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- `Ligne`, `PhaseJouee`, `Resolution`, `qualifier` et `annules`, définis dans ce plan, entrent au contrat ; le lot 2 les consomme tels quels. `Ligne` dit quand seul le sort peut départager (`a_departager: bool`).
- `verifier_enchainement(reglages, participants: int | None)` : `None` contrôle les seuls réglages, pour `configurer`.
- Un disqualifié est dernier de sa poule et ne se qualifie jamais ; un double forfait ne laisse aucun rang vide (1, puis 2–4). La commission sportive confirmera.

## Fichiers du lot (exclusifs)

- `apps/api/apps/matchs/__init__.py` [nouveau, vide]
- `apps/api/apps/matchs/moteur/**` [nouveau] (tests dans `moteur/tests/`)
- `docs/superpowers/plans/brackets-matchs/1-moteur.md` (ce plan : Avancement)

## Fichiers en lecture seule

Tout le reste, dont `apps/api/config/**` et `design/**`. Besoin d'y toucher → **s'arrêter et le signaler**.

## À vérifier au lancement

- Rien : aucun nom non codé.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock. Ne jamais modifier le code pour faire passer un mauvais test.
  100 % du code modifié couvert. Ni `retry` ni attente fixe. `filterwarnings = error`. Commandes par `make` et `git`.
- **Aucun import** de Django, d'une app, de `random` ni de `datetime` dans `moteur/`.
- Les tests ne demandent jamais la base (`db`, `django_db`).
- Refus : `ValueError`, message français affichable.
- Même entrée, même sortie, ordre des listes compris. Tests du lot : `make test-cible T=apps/api/apps/matchs`.

## Points de revue

1. Numéros : à 13 en double, M1 à M30 comme la maquette, byes compris.
2. Vainqueur au mauvais match : croisement, côtés, second match de grande finale.
3. Double forfait : aucun match bloqué, aucun participant sans place.

## Décisions communes (précisent le § 16)

Types que le § 16 cite sans les définir, et deux fonctions qu'il faut en plus :

```python
# types.py (Reglage, Origine, MatchPrevu, Issue, Rang : ceux du § 16, frozen ; Reglage, MatchPrevu, Issue, Rang : kw_only)
@dataclass(frozen=True, kw_only=True)
class Resolution:
    camps: Mapping[int, tuple[Origine, Origine]]  # par cle : « participant », « exempt », ou l'origine encore inconnue
    exemptes: frozenset[int]        # un camp au moins est exempt : jamais joué
    sans_objet: frozenset[int]      # second match de grande finale inutile
    jouables: frozenset[int]        # deux participants connus, aucune issue
    finie: bool                     # plus rien à jouer
@dataclass(frozen=True, kw_only=True)
class Ligne: participant: int; rang: int; joues: int; gagnes: int; nuls: int; perdus: int; manches: tuple[int, int]
             points: int; aleatoire: bool; ex_aequo: bool; disqualifie: bool   # ex_aequo : le tirage au sort manque
@dataclass(frozen=True, kw_only=True)
class PhaseJouee: reglage: Reglage; participants: Sequence[int]; matchs: Sequence[MatchPrevu]; issues: Mapping[int, Issue]
                  tirages: Mapping[int, Mapping[int, int]] = {}; disqualifies: Collection[int] = ()   # default_factory
# classement.py, en plus du § 16
def annules(matchs, issues, disqualifies: Collection[int]) -> set[int]: ...   # matchs de poule à annuler (règle de la moitié)
def qualifier(tables: Sequence[Sequence[Ligne]], qualifies: int) -> tuple[list[int], dict[int, int]]: ...
    # (participants dans l'ordre des têtes de série, poule d'origine de chacun) : entrées de « generer »
```

Tout est réexporté par `moteur/__init__.py`. Modules : `types`, `regles`, `elimination`, `poules`, `resolution`,
`classement`, `generation` (`generer` aiguille). `position`, `tour`, `groupe` et `cle` commencent à 1 ; `groupe` est
`None` hors poule ; `journee` = `tour` en championnat, `None` ailleurs.


### Tâche 1 : types, réglages, scores

**Fichiers :** créer `apps/matchs/__init__.py`, `moteur/{__init__,types,regles}.py`,
`moteur/tests/{__init__,test_regles,test_purete}.py` (chemins sous `apps/api/`).

**Interfaces :** produit les types ci-dessus, `verifier_enchainement`, `verifier_score`.

Règles de `verifier_enchainement(reglages, participants)` :
- Suites permises, et elles seules (E = `simple` ou `double`) : E ; championnat ; poules E ; championnat E ;
  poules poules E.
- `manches` ∈ {1, 3, 5, 7}, ou 2 en championnat seul. `manches_finale` : nul ou 1, 3, 5, 7, élimination seule.
  `petite_finale` : `simple` seule, au moins 4 participants. `aller_retour` : championnat seul.
- Élimination : 2 à 256 participants, `poules == 1`, `qualifies == 0`.
- Championnat : 2 à 20, `poules == 1`. Seul : `qualifies == 0` ; suivi : 2 ≤ `qualifies` ≤ participants.
- Poules : `poules` de 2 à 32, `3 × poules ≤ participants ≤ 8 × poules`, `1 ≤ qualifies ≤ participants // poules`.
  La phase suivante reçoit `poules × qualifies` participants et est contrôlée avec ce nombre.

`verifier_score(a, b, manches, format)` : impair, le vainqueur a exactement `manches // 2 + 1`, l'autre de 0 à un de
moins ; 2 en championnat : 2–0, 1–1, 0–2.

- [ ] **Étape 1** : tests, vus en échec.
  - `test_regles` : les cinq suites acceptées ; refus paramétrés, un par règle (élimination puis poules ; poules seules ;
    trois poules ; 1 et 257 ; championnat à 21 ; poules à 2 et à 9 ; 1 et 33 poules ; petite finale à 3 ; BO2 en
    élimination et en poules ; BO4 ; phase suivante réduite à 1). Scores : tous les permis de BO1 à BO7 et de BO2 ;
    refusés : 2–2 et 3–0 en BO3, 1–0 en BO3, négatif, 2–1 en BO2.
  - `test_purete` : analyse `ast` de chaque module de `moteur/` hors tests : seuls la bibliothèque standard (sans
    `random`, `datetime`) et les imports relatifs.
- [ ] **Étapes 2 et 3** : coder, tester, cocher, commit
  `feat(matchs): pose les types du moteur et vérifie réglages et scores`.


### Tâche 2 : tableaux à élimination

**Fichiers :** créer `moteur/{elimination,generation}.py`, `moteur/tests/test_elimination.py`.

**Interfaces :** `generer(participants, reglage, origines=None) -> list[MatchPrevu]` pour `simple` et `double`.

- **Placement, celui de la maquette** (pas l'ordre usuel 1-16-8-9) : `ordre(1) = [1]` ; `ordre(2m)` : pour chaque rang `i`
  (dès 0) et `s = ordre(m)[i]`, ajouter `[s, 2m+1-s]` si `i` est pair, `[2m+1-s, s]` sinon. Tour 1 d'un tableau de taille
  `T` : match `i` entre `s = ordre(T/2)[i]` (camp `a`) et `T+1-s` (camp `b`). Une tête de série au-delà du nombre de
  participants : `Origine("exempt", None)`.
- **Numéros** (`cle`) : tout le tableau gagnant tour par tour, puis tout le tableau perdant, puis la grande finale, puis
  son second match (`conditionnel`). En simple : la petite finale **avant** la finale.
- `simple` : `tableau="gagnants"`, plus `petite-finale` (perdants des demi-finales, `tour=1`).
- `double`, `T = 2^p` : `2(p-1)` tours perdants. Tour 1 : perdants des matchs `2j-1` et `2j` du tour gagnant 1. Tour
  `2(r-1)` : camp `a` vainqueur du tour perdant précédent, camp `b` perdant du tour gagnant `r`. Tour impair suivant :
  vainqueurs des matchs `2j-1`, `2j`.
- **Croisement** des perdants du tour gagnant `r` (indice `i` dès 0 parmi `n` matchs ; l'emplacement `i` reçoit le
  perdant du match `π(i)`) : `r = 2` : `π = n-1-i` ; `r ≥ 3` : `d = n >> (r-2)`, `π = i ^ d` si `d > 0`, sinon `n-1-i`.
  À 16, c'est exactement la maquette.
- Grande finale (`tableau="grande-finale"`) : `a` vainqueur de la finale gagnants, `b` vainqueur de la finale perdants.
  Second match (`tour=2`) : `a` perdant et `b` vainqueur du premier, pour garder les côtés. `T = 2` : pas de tableau
  perdant, `b` est le perdant de l'unique match.
- `manches_finale` (si donné) : en simple, la finale ; en double, finale gagnants, finale perdants et les deux matchs de
  grande finale (comme la maquette). La petite finale garde `manches`.
- **Qualifiés** (`origines`) : le rang de poule d'un participant est le nombre de fois que sa poule est apparue jusqu'à
  lui dans `participants` (l'ordre de `qualifier`). Du rang le plus fort au plus faible, les participants d'un même rang
  sont replacés **entre leurs seules têtes de série** par couplage biparti (Kuhn) qui évite au tour 1 un adversaire de
  la même poule, en gardant la place d'origine quand elle convient. Couplage impossible : le maximum, le reste inchangé.

- [ ] **Étape 1** : tests, vus en échec.
  - `test_maquette_a_treize` : les 31 matchs en toutes lettres `(cle, tableau, tour, a, b)`. M1–M8 : 1–exempt, 8–9, 5–12,
    4–13, 3–exempt, 6–11, 7–10, 2–exempt. M9–M15 : vainqueurs deux à deux. M16–M19 : perdants (1,2), (3,4), (5,6), (7,8).
    M20–M23 : V16/P12, V17/P11, V18/P10, V19/P9. M24–M25 : V20/V21, V22/V23. M26–M27 : V24/P14, V25/P13. M28 : V26/V27.
    M29 : V28/P15. M30 : V15/V29. M31 : P30/V30, `conditionnel`.
  - Manches : BO5 sur M15, M29, M30, M31 seulement. Simple à 8 avec petite finale : 8 matchs, petite finale M7, finale M8.
  - `test_revanches` (tailles 4 à 256) : aide de test qui suit pour chaque camp les blocs de positions des perdants
    descendus ; une revanche est possible quand un camp porte un bloc du tour `r` et l'autre un bloc du tour `s < r`
    inclus dans le premier. Premier tour perdant concerné, exactement : 4 → 2 ; 8 et 16 → 4 ; 32 → 6 ; 64 et 128 → 8 ;
    256 → 10. **Si une valeur à 32 ou plus diffère**, ajuster la permutation (sans toucher aux tailles jusqu'à 16, fixées
    par la maquette), ne pas abaisser l'attente en silence : signaler.
  - `test_qualifies` : 2 poules × 2, 3 × 2 (le premier C ne joue pas le second C), 4 × 2, 2 × 4, 5 × 3, 8 × 4 : aucun
    duel de même poule au tour 1 ; les têtes de série d'un rang restent dans la plage de ce rang ; cas impossible (deux
    qualifiés d'une seule poule) rendu tel quel ; sans `origines`, placement inchangé.
- [ ] **Étapes 2 et 3** : coder, tester, cocher, commit
  `feat(matchs): génère les tableaux à élimination simple et double`.


### Tâche 3 : avancement, exemptions, dépendances

**Fichiers :** créer `moteur/resolution.py`, `moteur/tests/{aides,test_resolution}.py`.

**Interfaces :** `resoudre(matchs, issues) -> Resolution` ; `dependants(matchs, cle) -> list[int]`. Consomme la tâche 2.

Une passe dans l'ordre des `cle` :
- Vainqueur : issue `forfait="a"` → `b` ; `"b"` → `a` ; `"double"` → aucun ; sinon le plus grand score ; égalité → aucun.
- Une origine « vainqueur » ou « perdant » devient `participant` quand le match source est tranché ; elle devient
  `exempt` quand ce camp n'existe pas (double forfait, ou match source sans personne ou avec un seul participant, pour
  « perdant » ; sans personne, pour « vainqueur »).
- Un camp exempt face à un participant : il avance sans jouer. Deux exempts : les deux suites sont exemptes (cascade).
- Second match de grande finale : `sans_objet` sauf si le premier est gagné par son camp `b` (forfait simple compris).
- Issue donnée sur un match non jouable (camp inconnu, exempté, sans objet) : `ValueError`. L'appelant efface d'abord les
  issues des suites, et ne passe pas les matchs de poule annulés.
- `finie` : `jouables` vide et plus aucun camp en attente d'un match à jouer.

`dependants` : fermeture des matchs dont une origine mène à `cle`, triée ; vide en poule.

Aide de test `derouler(matchs, choix)` : par vagues, une issue à **tous** les jouables puis `resoudre`.

- [ ] **Étape 1** : tests, vus en échec (cas nommés) :
  - à 13, sans issue : `exemptes == {1, 5, 8, 16, 18, 19}`, jouables M2, M3, M4, M6, M7 ;
  - le perdant va au bon match perdant ; forfait simple : le forfait descend au tableau perdant ;
  - double forfait au tour 1, au tableau gagnant (éliminés, place perdante exempte), à la finale gagnants (le vainqueur
    du tableau perdant gagne la grande finale sans jouer), à la finale perdants, aux deux demi-finales d'un simple
    (finale et petite finale sans personne), en finale, à chacun des deux matchs de grande finale ;
  - cascade : deux doubles forfaits voisins exemptent les deux camps du match suivant, puis l'adversaire d'après avance ;
  - second match : absent si `a` gagne, jouable si `b` gagne (score ou forfait), `finie` faux tant qu'il n'est pas joué ;
  - issue sur un match exempté ou à camp inconnu : refus ; `dependants` : M2 à 13 (chaîne gagnante, perdante, finales),
    finale sans suite en simple, premier match de grande finale → le second.
- [ ] **Étapes 2 et 3** : coder, tester, cocher, commit
  `feat(matchs): fait avancer les camps et propage les exemptions`.


### Tâche 4 : poules, championnat, départages, qualifiés

**Fichiers :** créer `moteur/{poules,classement}.py`, `moteur/tests/{test_poules,test_table}.py` ; modifier `generation.py`.

**Interfaces :** `generer` pour `poules` et `championnat` ; `table`, `annules`, `qualifier`.

- Serpent : rangée paire vers les poules 1 à `g`, impaire de `g` à 1. Calendrier par la méthode du cercle (nombre impair :
  un repos par tour) ; retour : mêmes paires, côtés inversés, journées à la suite. Liste triée par tour, groupe,
  position. `tableau="poule"`, championnat : `groupe=1`.
- `table(matchs, issues, groupe, tirages, exclus)` : `exclus` = les **disqualifiés**. Points 3 / 1 / 0 partout (mêmes
  classements qu'au nombre de victoires en poule). Forfait : `manches // 2 + 1` à 0 (2–0 en BO2 comme en BO3). Double
  forfait : une défaite chacun, aucune manche.
- **Disqualifié** : « joué » = issue sans forfait. Moins de la moitié de ses matchs joués (`2 × joués < matchs`) : tous
  ses matchs sont ignorés, et `annules` les rend ; sinon ils comptent. Dans les deux cas il est rangé **après** tous les
  autres de sa poule et ne se qualifie pas.
- Départage : points ; points entre les seuls ex æquo ; différence de manches ; manches gagnées ; `tirages`. Dès qu'un
  critère sépare un groupe, **chaque sous-groupe repart des résultats entre ses seuls membres**. Tirage donné pour tous
  les restants : appliqué, `aleatoire=True` ; sinon même `rang`, `ex_aequo=True`, ordre par identifiant.
- `qualifier` : tous les premiers (poule 1 à `g`), puis les deuxièmes, etc. Un `ex_aequo` qui touche une place qualifiée :
  `ValueError` « départage à tirer au sort ».

- [ ] **Étape 1** : tests, vus en échec.
  - `test_poules` : pour 3 à 20 participants, chaque paire une fois (deux en aller-retour, côtés inversés), jamais deux
    matchs par joueur et par tour ; 6 en aller-retour : 10 journées ; serpent à 4 poules et 14 : tailles 4, 4, 3, 3 et
    têtes de série attendues ; BO2 conservé.
  - `test_table`, **un cas par règle** : points ; confrontation directe à deux ; différence ; manches gagnées ; tirage
    (avec et sans) ; **égalité à trois** en cycle départagée par la différence, puis les deux restants par leur duel ;
    cycle parfait → tirage ; nul 1–1 ; forfait et double forfait ; disqualifié à 1 match sur 4 (résultats ôtés,
    `annules` = ses 4 matchs) et à 2 sur 4 (résultats gardés, dernier) ; forfaits non comptés comme joués.
  - `qualifier` : ordre et origines ; disqualifié sauté ; ex æquo sur la barre refusé ; ex æquo sous la barre accepté.
- [ ] **Étapes 2 et 3** : coder, tester, cocher, commit
  `feat(matchs): organise les poules, départage et désigne les qualifiés`.


### Tâche 5 : classement final

**Fichiers :** modifier `moteur/classement.py` ; créer `moteur/tests/test_classer.py`.

**Interfaces :** `classer(phases: Sequence[PhaseJouee]) -> list[Rang]`, triée par `(de, participant)`. Phases dans l'ordre
joué. Une phase non finie : `ValueError`.

- On remonte de la dernière phase à la première ; les éliminés d'une phase viennent après tous ceux de la suivante.
  Les places sont **contiguës** : un groupe d'ex æquo occupe `de = prochaine place` à `a = de + effectif - 1`.
- Élimination : groupes par tour de sortie. Vainqueur (de la finale ou de la grande finale, même sans jouer) : 1. Simple :
  finaliste ; avec petite finale, son vainqueur puis son perdant ; puis les sortis de chaque tour. Double : perdant de la
  grande finale, puis les sortis des tours perdants, du dernier au premier. Un éliminé par double forfait au tour
  gagnant `r` sort avec ceux du tour perdant `max(1, 2(r-1))`. Double forfait en finale : les deux à 1–2, aucun premier
  unique.
- Championnat : la table (ex æquo non tirés : places partagées). Poules : les non-qualifiés (absents de la phase
  suivante) par rang de poule, toutes poules confondues ; disqualifiés en dernier de la phase, ensemble. `aleatoire`
  reprend celui de la ligne.

- [ ] **Étape 1** : tests, vus en échec : double à 16 → 1, 2, 3, 4, 5–6, 7–8, 9–12, 13–16 ; à 13 → … 9–12, 13 ; simple à 8
  → 1, 2, 3–4, 5–8, puis 3 et 4 avec petite finale ; chaque double forfait de finale (1–2, champion sans jouer, finale
  sans personne → les quatre à 1–4) ; petite finale en double forfait → 3–4 ; championnat ; poules puis simple ;
  championnat puis double ; poules, poules, double (trois étages de places) ; phase inachevée refusée.
- [ ] **Étapes 2 et 3** : coder, tester, cocher, commit
  `feat(matchs): calcule le classement final de chaque enchaînement`.


### Tâche 6 : balayage de 2 à 256 et enchaînements

**Fichiers :** créer `moteur/tests/{test_balayage,test_enchainements}.py` ; corrections dans `moteur/`.

- `test_balayage`, paramétré `simple` et `double`, une boucle de 2 à 256 par cas (message d'échec avec `n`) :
  - matchs joués exacts : `n-1` en simple (`+1` petite finale dès 4) ; `2n-2` en double, `2n-1` avec le second match ;
  - `cle` de 1 à N sans trou, origines antérieures seulement, chaque vainqueur et chaque perdant cité une fois au plus ;
  - byes aux `T-n` meilleures têtes de série ; les `2^k` premières dans des sous-tableaux distincts ;
  - favoris vainqueurs : `n` rangs, places contiguës, tête de série 1 première, 2 deuxième ;
  - second tirage de résultats (outsiders, forfait un match sur sept, choisi par `cle`) : mêmes invariants.
- Doubles forfaits : pour `n` de 2 à 33, chaque match jouable tour à tour en double forfait, puis tous ; la phase finit
  et chacun a une place.
- `test_enchainements` : les cinq suites jouées de bout en bout (`verifier_enchainement`, `generer`, `derouler`, `table`,
  `qualifier`, `classer`), dont 32 poules de 8 (256) vers double, et poules → poules → simple.
- Rapidité : les deux fichiers en moins de 20 s (durée pytest, reportée au rapport). Sinon réduire le travail, jamais
  la plage. Aucune assertion sur le temps.

- [ ] **Étape 1** : écrire les tests ; corriger le moteur sur les échecs.
- [ ] **Étape 2** : `make test-cible T=apps/api/apps/matchs` vert ; cocher ; commit
  `test(matchs): balaie le moteur de 2 à 256 participants et tous les enchaînements`.


### Tâche 7 : vérification du lot

- [ ] `make lint`, `make typecheck`, `make test-cible T=apps/api/apps/matchs`.
- [ ] `make coverage-diff BASE=feature/brackets-matchs` : 100 % du code modifié.
- [ ] `make check-generated` et `make migrations-check` sans écart. e2e et contrôle visuel : sans objet, aucune interface.
- [ ] `make devteam-perimetre LOT=1-moteur PLAN=docs/superpowers/plans/brackets-matchs/1-moteur.md
  BASE=origin/feature/brackets-matchs` : « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, commits, commandes, résultats, durée du balayage, points à signaler.
