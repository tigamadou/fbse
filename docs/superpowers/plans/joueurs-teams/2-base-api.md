# Joueurs et teams, API — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : l'API sert les annuaires et les fiches des joueurs et des teams et leurs états ; les jeux et les
sélections gagnent les champs du § 11 ; les chiffres « joueurs » et « teams » sont calculés ; aucun joueur retenu ne
sort d'une route ; les fichiers générés et les types du site suivent.

**Architecture** : lectures dans `apps/joueurs` et `apps/teams` (`lecture.py`, `serializers.py`, `views.py`,
`urls.py`, découvert). Toute lecture publique d'un joueur part de `joueurs.lecture.affichables()`. Chaque réponse est
composée dans `selections.lecture.instantane()`, en un nombre constant de requêtes. Aucune migration.

**Stack** : Django 6.1, DRF, drf-spectacular 0.30, PostgreSQL 18, pytest ; TypeScript, Vitest, Playwright.

**Spec** : `docs/superpowers/specs/2026-12-25-3b-joueurs-teams.md` (§ 5 à 9, 11, 12, 14, 15 et § 18 « Organisation du
travail » ; elle fait autorité). Plan de la mission `joueurs-teams`, lot `2-base-api` sur 7.

## Exécution

- **Mission** : `joueurs-teams` · **Issue** : à créer
- **Branche** : `feature/joueurs-teams-2-base-api` · **Base** : `feature/joueurs-teams` · **Profil** : complet
- **Dépendances** : `1-base-modeles` fusionné dans la base. Ce lot est le seul de la mission à régénérer
  `apps/api/openapi.yaml` et `apps/web/src/api/schema.d.ts`.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne, Conventional
  Commits en français, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon, aucun commit
  sans demande explicite. Jamais de commit sur `develop`, `main` ou `feature/joueurs-teams`, jamais de `--force`,
  jamais de `--no-verify`.

## Avancement

Statut : 🟡 en cours · Prochaine tâche : 4

- [x] **Tâche 1** Fiche d'un joueur et états des joueurs · `feature/joueurs-teams-2-base-api`
- [x] **Tâche 2** Fiche d'une team et états des teams
- [x] **Tâche 3** Annuaire des joueurs
- [ ] **Tâche 4** Annuaire des teams
- [ ] **Tâche 5** Jeux et sélections : champs ajoutés
- [ ] **Tâche 6** Chiffres « joueurs » et « teams » calculés
- [ ] **Tâche 7** Preuve d'étanchéité sur toutes les routes
- [ ] **Tâche 8** Fichiers générés et site
- [ ] **Tâche 9** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours
de tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la prochaine
étape.

## Fichiers du lot (exclusifs)

- `apps/api/apps/joueurs/**`
- `apps/api/apps/teams/**`
- `apps/api/apps/jeux/**`
- `apps/api/apps/selections/**`
- `apps/api/apps/accueil/**`
- `apps/api/apps/federation/**`
- `apps/api/apps/chiffres/**`
- `apps/api/openapi.yaml` (généré : `make generate`)
- `apps/web/src/api/schema.d.ts` (généré : `make generate`)
- `apps/web/src/api/jeux.ts`
- `apps/web/src/api/jeux.test.ts`
- `apps/web/src/api/fiche-jeu.ts`
- `apps/web/src/api/fiche-jeu.test.ts`
- `apps/web/src/api/selections.test.ts`
- `apps/web/src/app/[langue]/(site)/jeux/page.test.tsx` (jeu d'essai)
- `apps/web/src/app/[langue]/(site)/jeux/[slug]/page.test.tsx` (jeu d'essai)
- `apps/web/src/app/[langue]/(site)/selections/[slug]/page.test.tsx` (jeu d'essai)
- `apps/web/src/app/[langue]/(site)/selections/[slug]/Effectif.test.tsx` (jeu d'essai)
- `apps/web/src/composants/GameCard/GameCard.test.tsx`
- `apps/web/src/composants/GameHeader/GameHeader.test.tsx`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-game-card/page.tsx`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-game-header/page.tsx`
- `apps/web/e2e/tests/accueil.spec.ts`
- `apps/web/e2e/tests/federation.spec.ts`
- `docs/superpowers/plans/joueurs-teams/2-base-api.md` (ce plan : Avancement)

**Fichiers d'essai du lot 6 et de `GameHeader`, attribués à ce lot (§ 18)** : les quatre derniers fichiers `.tsx` marqués construisent un `JeuResume`
ou une `FicheJeu` ; sans un champ ajouté, `make typecheck` échoue dans ce lot. On n'y ajoute **que** ce champ. Ceux de
`GameCard` sont au lot 6, qui démarre après : aucun travail simultané. Ceux de `GameHeader` ne sont à aucun lot.

## Fichiers en lecture seule

- `apps/api/apps/{noyau,images,liens,associations,communautes,tournois,actualites,textes,legal}/**`
- `apps/api/config/**`, `apps/api/conftest.py`, `apps/api/pyproject.toml`, `apps/api/uv.lock`
- `apps/web/src/api/{accueil,presentation,selections,contenus}.ts` (dérivés du schéma ou inchangés)
- Tout le reste de `apps/web/**`, `docs/superpowers/specs/**`, `compose*.yml`, `make/**`, `scripts/**`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue** (jamais de modification de ces fichiers depuis ce
lot).

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM ; données créées par les services ou
  les fabriques. Ne jamais modifier le code de production pour faire passer un test (le signaler). 100 % du code
  modifié couvert. Ni `retry` ni attente fixe. Commandes par `make` (et `git`).
- `pytest` tourne avec `filterwarnings = error` ; `mypy` est strict ; `ruff` sélectionne les règles `S`.
- Aucune route d'écriture, aucune dépendance ajoutée, aucune migration. Aucun nom civil.
- **Seul `RegleMineurs` décide** qui est retenu ; jamais de `mineur=` ni `masque=` dans une lecture.
- **Aucun nombre de membres par jeu**, nulle part.
- Un test existant adapté doit prouver au moins autant qu'avant.
- Le schéma ne contient jamais le mot « mineur » (`selections/tests/test_schema.py`) : docstrings et `help_text` compris.
- Tests e2e complets laissés à la CI ; en local, seuls les deux fichiers du lot.

## Ce que le lot 1 livre

D'après `docs/superpowers/plans/joueurs-teams/1-base-modeles.md` ; **avant la tâche 1**, vérifier dans le code.

- `Joueur.{masque, departement ("" si absent), gamertags (liste de {plateforme, identifiant}), depuis}`.
- `Joueur.jeux` et `Team.jeux` ne sont **pas** des `ManyToManyField` : ce sont des lignes (`JeuDuJoueur`,
  `JeuDeLaTeam`) ordonnées par `ordre`, avec `.jeu`. Filtre : `jeux__jeu=<jeu>` ; précharger les lignes avec `jeu`.
- `affichables()` : paresseux, une seule requête ; `RegleMineurs.est_retenu` inclut les masqués.
- `Team.{nom, tag, slug, ville, departement, creation, association, logo}` ; `Passage.Role` ;
  `joueurs.liens.PREFIXE`, `teams.liens.PREFIXE` ; tables `teams_team`, `teams_passage`.
- Fabriques `teams.tests.fabriques.creer_team(jeux, **champs)` et `creer_passage(team, joueur, **champs)` (rôle manager
  et entrée 2025-01-01 par défaut ; aucun lien court : `creer_lien` dans les tests qui en ont besoin).
- Démonstration : 41 joueurs, **35 affichables**, **13 teams** ; Cotonou Titans 8 membres dont 1 non affiché.

Un écart qui empêche une règle de ce plan : **s'arrêter et le signaler**.

## Points de revue

1. **Étanchéité** (§ 5, 15) : un joueur retenu n'apparaît nulle part et ne change ni total, ni lettre, ni choix.
2. Seuls `membres`, `non_affiches` et `absents_historique` le comptent, en **personnes**.
3. **Sélections** : `joueur` nul pour toute la ligne d'effectif dès qu'un seul joueur est retenu.
4. **Lecture** : instantané unique, nombre de requêtes constant, tris stables, dates absentes à la fin.
5. Aucune valeur d'adresse ne provoque d'erreur.
6. Noms de composants OpenAPI sans conflit (`make generate` avec `--fail-on-warn`).
7. Pas d'interface dans ce lot.

---

### Tâche 1 : fiche d'un joueur et états des joueurs

**Fichiers :**
- Créer : `apps/api/apps/joueurs/{serializers,views,urls}.py`
- Modifier : `apps/api/apps/joueurs/lecture.py`
- Test : `apps/api/apps/joueurs/tests/{test_api_fiche,test_schema}.py`

**Interfaces :**
- Consomme : `affichables()`, `selections.lecture.instantane`, `liens.models.Lien`, `ImageSerializer`,
  `federation.models.Departement`.
- Produit :

```python
# joueurs/lecture.py
def code_court(prefixe: str, cible: int) -> str: ...      # le lien le plus récent (-cree_le, -pk) ; "" s'il n'y en a pas
def lire_fiche(slug: str) -> FicheLue | None: ...          # None si absent OU non affichable ; à lire dans un instantané
# joueurs/serializers.py : formes partagées, importées par teams ; nom du composant = nom de classe sans « Serializer »
#   JeuCite{slug, nom, code}      nom = Jeu.nom (nom court), jeux désactivés compris
#   TeamCitee{slug, nom, tag}
#   DepartementCite{cle, nom}     null si le joueur n'en a pas
#   LienFiche{prefixe, code}
#   PassageJoueur{role, capitaine, jeu: JeuCite|null, entree, sortie: str|null, team: TeamCitee}
#   Gamertag{plateforme, identifiant}
#   FicheJoueur{slug, pseudo, image|null, departement|null, jeux, depuis, teams, gamertags, passages, lien}
#   ErreurFiche{detail}
MOIS = "%Y-%m"
```

`role` est décrit en ligne (`oneOf` à une énumération `["joueur","manager","entraineur"]`, comme `_enumeration` des
sélections) pour ne créer aucun composant nommé « role ».

Règles : `passages` = tous, actuels d'abord, puis `sortie` décroissante, `entree` décroissante, `pk`. `teams` = teams
des passages actuels, sans doublon, `entree` la plus récente d'abord, puis nom et adresse.

Routes (toutes `never_cache`, `AllowAny`, `authentication_classes = []`, sans `?langue`) :
`joueurs/<slug:slug>` (`lire_joueur`, 200 ou 404 `{"detail": "introuvable"}`) ; `etats/joueurs` (204 après
`affichables().exists()`) ; `etats/joueurs/<slug:slug>` (204 ou 404). Vues d'état : `@csrf_exempt @require_safe`,
comme `jeux/views.py`.

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - Fiche complète : égalité du JSON entier. Jeux dans l'ordre saisi (non alphabétique), jeu désactivé cité,
    `depuis == "AAAA-MM"`, gamertags dans l'ordre, `lien == {"prefixe": "j", "code": <code du lien>}`.
  - Fiche nue : `image`, `departement` à `null` ; `jeux`, `teams`, `gamertags`, `passages` vides.
  - Départ puis retour dans la même team : deux passages, `teams` la cite une fois ; deux teams actuelles : la plus
    récente d'abord ; ordre exact des passages.
  - Pour `mineur=True`, masqué, sélection Jeunes et adresse inconnue : fiche 404 avec **le même corps**, état 404.
  - `etats/joueurs` : 204 base vide, corps vide ; `post` : 405 ; `Cache-Control` contient `no-store`.
  - Requêtes : même nombre avec 1 et avec 5 passages, teams, jeux et gamertags.
  - Schéma : `required` exact de chaque composant ci-dessus ; `image`, `departement`, `jeu`, `sortie` annulables ;
    l'énumération de `role` en ligne.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/joueurs`, tout vert ; cocher ; commit
  `feat(joueurs): sert la fiche d'un joueur et ses états`.

---

### Tâche 2 : fiche d'une team et états des teams

**Fichiers :**
- Créer : `apps/api/apps/teams/{lecture,serializers,views,urls}.py`, `apps/api/apps/teams/tests/donnees.py`
- Test : `apps/api/apps/teams/tests/{test_api_fiche,test_schema,test_lecture_coherente}.py`

**Interfaces :**
- Consomme : les formes et `code_court` de la tâche 1.
- Produit :

```python
# teams/lecture.py
def membres_actuels() -> Count: ...   # Count("passages__joueur", filter=Q(passages__sortie__isnull=True), distinct=True)
def lire_fiche(slug: str) -> FicheLue | None: ...
# teams/serializers.py
#   JoueurCite{slug, pseudo, image|null}
#   ClubCite{nom, sigle}
#   RoleTenu{role, capitaine, jeu|null}
#   MembreEffectif{joueur: JoueurCite, roles: RoleTenu[], depuis}
#   PassageTeam{role, capitaine, jeu|null, entree, sortie|null, joueur: JoueurCite}
#   FicheTeam{slug, nom, tag, logo|null, ville, departement, jeux, creation|null, club|null,
#             membres, non_affiches, effectif, passages, absents_historique, lien}
```

Règles :
- `membres` : personnes ayant au moins un passage actuel. `non_affiches` : parmi elles, les retenues.
- `effectif` : une entrée par personne affichable ; `roles` : `joueur`, `manager`, `entraineur`, puis par `entree` ;
  `depuis` : la plus ancienne `entree` actuelle. Ordre : les personnes ayant un rôle `joueur` d'abord, puis les autres ;
  dans chaque groupe `depuis`, pseudo sans accent ni casse, adresse.
- `passages` : ceux des personnes affichables, même ordre qu'en tâche 1, sans pagination.
- `absents_historique` : **personnes** retenues ayant au moins un passage, actuel ou non.
- Routes : `teams/<slug:slug>` (`lire_team`), `etats/teams` (204 après `Team.objects.exists()`),
  `etats/teams/<slug:slug>` (204 ou 404). La 404 a le corps de la tâche 1.

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - Ordre de l'effectif : A manager depuis 2024-01, B joueur depuis 2024-05, C joueur depuis 2024-03 et entraîneur
    depuis 2025-01, D entraîneur depuis 2024-02 → `["C","B","A","D"]` ; C a `depuis == "2024-03"` et
    `roles` = joueur puis entraineur ; `membres == 4`.
  - Huit membres dont deux retenus (un mineur, un masqué) : `membres == 8`, `non_affiches == 2`, six cartes,
    `absents_historique == 2`.
  - Un retenu parti, à deux passages : `non_affiches == 0`, `absents_historique == 1`.
  - Tous retenus : `effectif == []`, `passages == []`, les trois nombres exacts.
  - Départ et retour, capitaine, manager sans jeu (`jeu is None`), `club`, `creation` et `logo` présents puis `null`.
  - Team sans passage : listes vides, zéros. Inconnue : 404. États, 405, `no-store`.
  - Requêtes : même nombre avec 1 et avec 6 membres et passages, retenus compris.
  - Instantané (`transaction=True`, `lire_pendant` importé de `apps.jeux.tests.test_lecture_coherente`) : un membre
    masqué juste avant la lecture de la table des passages reste dans la réponse et `non_affiches == 0` ; la lecture
    suivante le retient.
  - Schéma : `required` et annulables exacts.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/teams apps/api/apps/joueurs"` ; cocher ; commit
  `feat(teams): sert la page d'une team et ses états`.

---

### Tâche 3 : annuaire des joueurs

**Fichiers :**
- Créer : `apps/api/apps/joueurs/recherche.py`
- Modifier : `apps/api/apps/joueurs/{lecture,serializers,views,urls}.py`, `tests/test_schema.py`
- Test : `apps/api/apps/joueurs/tests/{test_recherche,test_api_annuaire}.py`

**Interfaces :**
- Consomme : formes de la tâche 1, teams actuelles.
- Produit :

```python
# recherche.py (employé aussi par teams)
RECHERCHE_MAX = 100
def mots(q: str) -> list[str]: ...                        # sans NUL, coupé à 100, découpé aux espaces
def page_bornee(page: str, total: int, par_page: int) -> int: ...   # 1 à max(1, plafond(total/par_page))
# lecture.py
PAR_PAGE = 20
def annuaire(*, q: str, jeu: str, departement: str, team: str, lettre: str, sens: str, page: str) -> Annuaire: ...
# LigneJoueur{slug, pseudo, image|null, departement|null, teams, jeux}
# FiltresJoueurs{jeux: JeuCite[], departements: DepartementCite[], teams: TeamCitee[]}
# AnnuaireJoueurs{base, total, page, par_page, joueurs, lettres: str[], filtres}
```

Règles :
- `base` : tous les affichables. `total` : après recherche, filtres et lettre. Aucun paramètre ne permet de changer
  `par_page`.
- Recherche : chaque mot dans le pseudo (`pseudo__unaccent__icontains`, qui échappe `%`, `_` et `\`).
- Filtres cumulés (ET). `jeu` : adresse d'un jeu actif. `departement` : une des douze clés. `team` : adresse d'une team
  des choix ; filtrer par `pk__in` d'une sous-requête de passages **à la fois** de cette team et sans sortie.
  `lettre` : `A` à `Z` ou `#`. `sens` : `desc`, sinon croissant. Toute autre valeur est ignorée.
- Initiale : `Upper(Substr(Unaccent("pseudo"), 1, 1))` ; hors `^[A-Z]$` : `#`.
- `lettres` : initiales après recherche et filtres, **sans** la lettre ; de A à Z puis `#`.
- Tri : `Lower(Unaccent("pseudo"))` puis `slug`, les deux renversés par `desc`.
- Choix, indépendants de la requête : `jeux` = tous les jeux actifs (`ordre`, `nom`, `pk`) ; `departements` = les douze ;
  `teams` = celles ayant un membre actuel affichable (nom sans casse, adresse).
- Route `joueurs` (`lister_joueurs`), paramètres déclarés en `str`, sans énumération.

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - `mots("  a  b ") == ["a","b"]`, `mots("\x00") == []`, longueur 100. `page_bornee` : `""`, `"0"`, `"-1"`, `"abc"`,
    `"1.5"`, `"9"*5000` → 1, 1, 1, 1, 1, dernière page ; total 0 → 1.
  - 21 joueurs : page 1 de 20, page 2 d'un, `page=99` rend la page 2 et `"page": 2`.
  - `q=seNA` trouve `Sèna`. Pour `%`, `_`, `\`, `'`, `"`, `％`, NUL et 300 caractères : 200, et seuls les pseudos qui
    contiennent le signe (`%` ne rend pas tout).
  - `Éloi` → E, `Ælis` → A, `229Boy` et `_zed` → `#` (`?lettre=%23`) ; `lettres` ordonnées, `#` en dernier ;
    `lettre=e`, `lettre=AB` ignorées.
  - Chaque filtre seul puis tous cumulés avec `q` et `lettre` : liste exacte, `total`, `base` inchangé, `lettres`
    calculées sans la lettre.
  - `?team=x` écarte le joueur parti de x mais actuel ailleurs ; team dont les seuls membres sont retenus : absente des
    choix et `?team=` ignoré.
  - Jeu désactivé : absent des choix, ignoré en filtre, encore cité dans les lignes.
  - Tri dans les deux sens avec `émile`, `Eric`, et deux pseudos identiques (ordre par adresse), stable d'une page à
    l'autre.
  - Base vide : `{"base":0,"total":0,"page":1,"par_page":20,"joueurs":[],"lettres":[],...}`.
  - `par_page=1000` sans effet. Requêtes : même nombre avec 1 et 25 joueurs avec photo, teams et jeux.
  - Schéma : `required` exact des trois composants.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/joueurs` ; cocher ; commit
  `feat(joueurs): sert l'annuaire des joueurs`.

---

### Tâche 4 : annuaire des teams

**Fichiers :**
- Modifier : `apps/api/apps/teams/{lecture,serializers,views,urls}.py`, `tests/test_schema.py`
- Test : `apps/api/apps/teams/tests/test_api_annuaire.py`

**Interfaces :**
- Consomme : `mots`, `page_bornee`, `membres_actuels`.
- Produit :

```python
PAR_PAGE = 12
def annuaire(*, q: str, jeu: str, ville: str, departement: str, club: str, tri: str, sens: str, page: str) -> Annuaire: ...
# LigneTeam{slug, nom, tag, logo|null, ville, departement, jeux, membres, creation|null}
# FiltresTeams{jeux: JeuCite[], villes: str[], departements: DepartementCite[]}
# AnnuaireTeams{base, total, page, par_page, teams, filtres}
```

Règles : chaque mot dans le nom (`unaccent__icontains`) **ou** le tag (`icontains`). `club` : `affilie` /
`non-affilie`. `ville` : valeur exacte d'un des choix. `tri` : `anciennete`, sinon `nom` ; `sens` : `desc`, sinon
croissant (ancienneté `asc` = les plus anciennes d'abord, comme les libellés du lot 3). Nom : `Lower(Unaccent("nom"))`, `slug`. Ancienneté :
`F("creation")` avec `nulls_last=True` **dans les deux sens**, puis nom et adresse croissants. Choix : jeux actifs et
douze départements comme en tâche 3 ; `villes` présentes, une fois chacune, triées sans accent ni casse.
Route `teams` (`lister_teams`).

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - 13 teams : 12 puis 1, `page=50` → 2. Recherche par nom accentué et par tag en minuscules ; signes spéciaux : 200.
  - Chaque filtre seul puis cumulés ; valeurs inconnues ignorées ; jeu désactivé ignoré.
  - `tri=anciennete` : ordre exact en `asc` et `desc`, les deux teams sans date à la fin, par nom.
  - `membres` compte les retenus et une seule fois une personne à deux rôles.
  - `villes` : deux teams de Cotonou, une entrée. Base vide. Requêtes constantes (1 puis 13 teams). Schéma exact.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/teams` ; cocher ; commit
  `feat(teams): sert l'annuaire des teams`.

---

### Tâche 5 : jeux et sélections, champs ajoutés

**Fichiers :**
- Modifier : `apps/api/apps/jeux/{lecture,serializers,views}.py`,
  `apps/api/apps/selections/{mineurs,serializers}.py`, `apps/api/apps/selections/README.md`
- Test : `apps/api/apps/jeux/tests/{test_api,test_requetes,test_schema,test_demo,test_lecture_coherente}.py`,
  `apps/api/apps/selections/tests/{test_mineurs,test_api_fiche,test_schema,test_etancheite}.py`

**Interfaces :**
- Consomme : `affichables()`, `membres_actuels`, `TeamCitee`.
- Produit :
  - `JeuResume.joueurs: int` ; `FicheJeu.chiffres` = `{tournois, joueurs, teams, communautes}` ;
    `FicheJeu.teams: JeuTeam[]` avec `JeuTeam{slug, nom, tag, logo|null, ville, membres}` ;
  - `RegleMineurs.profils_liables(selection: Selection) -> bool` : faux dès qu'une ligne de l'effectif (préchargé) est
    retenue ;
  - `LigneSelection.joueur: str|null` (`allow_null=True`), adresse du profil, calculée une fois par sélection dans
    `SelectionSerializer` et passée par le contexte.

Règles des jeux : « joueurs » = affichables ayant le jeu dans leur liste (une requête groupée sur `jeux__jeu` pour la
liste) ; « teams » = toutes les teams l'ayant dans leur liste, avec ou sans membre ; bloc : celles-là avec au moins un
membre actuel, `-membres`, nom sans casse, adresse, **quatre au plus**. `ListeJeuxView` lit désormais dans
`instantane()`.

- [ ] **Étape 1** : écrire ou adapter les tests, les voir échouer.
  - Adapter les égalités de `test_api` (`"joueurs": 0` dans la carte ; les deux chiffres et `"teams": []` dans les
    fiches), les listes `RESUME`, `FICHE`, `JeuChiffres`, `JeuTeam` de `test_schema`.
  - `joueurs` : deux affichables du jeu, un d'un autre, un mineur et un masqué du jeu → 2, en liste et en fiche.
  - `teams` : cinq teams avec membres et une sans → `chiffres.teams == 6`, bloc de quatre, ordre exact (égalité
    départagée par le nom), `membres` total, retenus compris.
  - `test_demo` des jeux : les chiffres égalent les comptes de la base de démonstration et `joueurs > 0`.
  - `test_requetes` : `remplir` ajoute joueurs, teams et passages ; même égalité.
  - Instantané : une team créée juste avant la lecture de la table des teams reste hors de la fiche.
  - `profils_liables` : effectif vide → vrai ; tous affichables → vrai ; un mineur, masqué ou Jeunes → faux.
  - `test_api_fiche` : la ligne attendue gagne `"joueur": <adresse>` ; une sélection à un retenu donne
    `[None, None]`.
  - `test_schema` : `joueur` obligatoire et annulable sur `LigneSelection`.
  - `test_ligne_de_mineur_indiscernable` : la seconde sélection reçoit, après « Sika » majeur, un joueur retenu ; on
    compare `une == deux[:1]`, et `une[0]["joueur"] is None`.
- [ ] **Étape 2** : implémenter ; ajouter la règle des liens au `README.md` des sélections.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/jeux apps/api/apps/selections"` ; cocher ; commit
  `feat(jeux): ajoute joueurs et teams aux jeux et les profils aux sélections`.

---

### Tâche 6 : chiffres « joueurs » et « teams » calculés

**Fichiers :**
- Créer : `apps/api/apps/chiffres/lecture.py`, `apps/api/apps/accueil/tests/test_lecture_coherente.py`
- Modifier : `apps/api/apps/chiffres/demo.py`, `apps/api/apps/accueil/{services,views}.py`,
  `apps/api/apps/federation/{lecture,views}.py`
- Test : `apps/api/apps/chiffres/tests/{test_demo,test_chargement}.py`,
  `apps/api/apps/accueil/tests/{test_sections,test_requetes,test_demo}.py`,
  `apps/api/apps/federation/tests/test_api_presentation.py`

**Interfaces :**
- Consomme : `affichables()`, `Team`.
- Produit :

```python
# chiffres/lecture.py
CALCULES = (ChiffreCle.Cle.JOUEURS, ChiffreCle.Cle.TEAMS)
def valeurs() -> dict[str, int]: ...   # saisies, sauf CALCULES ; « joueurs » = affichables(), « teams » = toutes les teams
```

**Anciennes valeurs** : une ligne `joueurs` ou `teams` déjà en base est **ignorée**, sans migration ni suppression ;
le modèle et ses choix restent (ils fixent l'ordre). `chiffres.demo` ne saisit plus que `tournois`, `matchs`, `lieux`
(docstring ajustée). `accueil.services._chiffres` rend des `ChiffreCle` non enregistrés, dans l'ordre des clés, les
nuls omis. `AccueilView` et `PresentationView` composent et sérialisent dans `instantane()`.

- [ ] **Étape 1** : écrire ou adapter les tests, les voir échouer.
  - `test_demo` : `MAQUETTE = {"tournois": 142, "matchs": 3274, "lieux": 57}` ; le test de relance altère `tournois`.
  - `test_chargement` : `ChiffreCle` compté 3 au lieu de 5.
  - Accueil et Fédération : avec `joueurs=4812` et `teams=386` saisis et une base sans joueur ni team, ni l'un ni
    l'autre n'est servi ; avec un affichable, un mineur, un masqué et deux teams : 1 et 2, dans l'ordre.
  - `test_les_chiffres_suivent_l_ordre…` (les deux apps) : `joueurs` et `teams` viennent de fabriques, mêmes
    assertions.
  - `accueil/test_requetes` : `remplir_un_de_chaque` crée un joueur (sur le jeu) et une team au lieu de
    `chiffre(JOUEURS, 1)` ; `completer` saisit `values[2:]` et ajoute joueurs et teams ; 5 chiffres, `PLAFOND` inchangé.
  - `accueil/test_demo` : `joueurs == 35` et `teams == 13`.
  - `federation` : `django_assert_num_queries(3)` devient une égalité entre la mesure à 1 et à 5 éléments (joueurs et
    teams compris), et au plus 10 requêtes.
  - Instantané de l'accueil : une team créée juste avant la lecture de la table des teams n'est pas comptée.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** :
  `make test-cible T="apps/api/apps/chiffres apps/api/apps/accueil apps/api/apps/federation"` ; cocher ; commit
  `feat(chiffres): calcule les joueurs et les teams de l'accueil et de la fédération`.

---

### Tâche 7 : preuve d'étanchéité

**Fichiers :**
- Test : `apps/api/apps/teams/tests/test_etancheite.py`

**Interfaces :**
- Consomme : toutes les routes des tâches 1 à 6.
- Produit : la preuve des critères « Protection » du § 15.

Quatre joueurs retenus, chacun avec photo, gamertag `GT-SECRET-n`, adresse `adresse-secrete-n`, lien `j`, un passage
terminé et un actuel à dates en 2018 ou 2019 (aucune autre donnée de ces années) : **mineur** (`mineur=True`),
**âge inconnu** (créé sans dire `mineur` : valeur par défaut), **Jeunes** (`mineur=False`, dans une sélection Jeunes en
brouillon sur un jeu existant), **masqué** (`mineur=False, masque=True`).

Routes parcourues, en `fr` et `en` là où `?langue` existe : `joueurs` (nue, `?q=<pseudo>`, `?team=`, `?jeu=`,
`?departement=`, `?lettre=`), `joueurs/<s>`, `teams` (nue, `?q=`, `?jeu=`), `teams/<s>`, `etats/{joueurs,teams}[/<s>]`,
`jeux`, `jeux/<s>`, `etats/jeux[/<s>]`, `accueil`, `federation`, `federation/bureau`, `etats/federation/bureau`,
`liens/j/<code>`, `liens/e/<tag>`.

- [ ] **Étape 1** : écrire les tests.
  - Aucune réponse ne contient un pseudo, `adresse-secrete`, `GT-SECRET`, un dossier de leurs images, `"2018-` ni
    `"2019-`. `?q=<pseudo>` rend `total == 0` (ne pas chercher le pseudo dans l'adresse demandée).
  - Fiche, état et `liens/j/<code>` de chacun : même statut et même corps que pour un inconnu.
  - **Invariance** : relever toutes les réponses d'un monde d'affichables (teams pourvues chacune d'un membre
    affichable), ajouter les retenus (avec et sans team), relire : égalité après retrait des clés `membres`,
    `non_affiches`, `absents_historique` ; puis vérifier ces trois nombres exacts. Aucune ligne de l'effectif, aucun
    choix, aucune lettre, aucun total ne bouge.
  - Une team aux seuls membres retenus : effectif réduit à son nombre, absente du filtre `team` des joueurs.
  - Sélection publiée Open à un affichable et un masqué : `joueur` nul partout.
  - Aller-retour : masquer (`update`) puis démasquer : disparu à la requête suivante, puis même adresse et même code.
- [ ] **Étape 2** : un test rouge est un défaut des tâches 1 à 6 : corriger là (ou signaler s'il vient du lot 1).
- [ ] **Étape 3** : `make test-cible T=apps/api/apps` ; cocher ; commit
  `test(teams): prouve qu'aucun joueur retenu ne sort d'une route`.

---

### Tâche 8 : fichiers générés et site

**Fichiers :**
- Modifier : `apps/api/openapi.yaml` et `apps/web/src/api/schema.d.ts` (`make generate`),
  `apps/web/src/api/{jeux,fiche-jeu}.ts`, les tests et pages de démonstration listés plus haut,
  `apps/web/e2e/tests/{accueil,federation}.spec.ts`

**Interfaces :**
- Produit :

```ts
// jeux.ts : JeuResume
joueurs: number;
// fiche-jeu.ts : FicheJeu
chiffres: { tournois: number; joueurs: number; teams: number; communautes: number };
teams: { slug: string; nom: string; tag: string; logo: ImageServie | null; ville: string; membres: number }[];
// contrat recopié de selections.test.ts : ContratFiche.effectif[]
joueur: string | null;
```

`accueil.ts`, `presentation.ts`, `selections.ts` et leurs types ne changent pas. Les tests qui servent `4812` et `386`
depuis une fausse API (`(site)/page.test.tsx`, `federation/page.test.tsx`, `presentation.test.ts`) restent vrais :
**ne pas les toucher**. Aucun test navigateur n'attend ces deux nombres.

| Fichier (sous `apps/web/src/`) | Ajout |
|---|---|
| `api/jeux.test.ts` (`JEU`), `jeux/page.test.tsx` (`jeu()`), `GameCard.test.tsx` (`jeu()`), démo `c-game-card` (`jeu()`) | `joueurs: 0` |
| `api/fiche-jeu.test.ts` (`FICHE`) | `joueurs`, `teams` des chiffres ; une entrée dans `teams` |
| `jeux/[slug]/page.test.tsx` (`FICHE`, et les deux `chiffres:` du tableau des blocs et du `test.each`) | `joueurs: 0, teams: 0`, `teams: []` |
| `GameHeader.test.tsx` (`fiche()`), démo `c-game-header` (`complet`) | `joueurs: 0, teams: 0`, `teams: []` |
| `selections/[slug]/page.test.tsx` (deux lignes ; l'objet `sans`) | `joueur: 'zangbeto'`, `'sena'` ; `joueur: null` |
| `selections/[slug]/Effectif.test.tsx` (`joueur()`) | `joueur: null` |

- [ ] **Étape 1** : `make generate`, puis `make typecheck` : les erreurs attendues sont **exactement** dans les fichiers
  du tableau et `selections.test.ts`. Une autre : la signaler.
- [ ] **Étape 2** : faire les ajouts.
- [ ] **Étape 3** : e2e, un test par fichier : lire les chiffres de `/api/v1/accueil` (resp. `/api/v1/federation`),
  vérifier `joueurs == 35` et `teams == 13`, et que le texte final des tuiles (`.c-stat-tile
  .u-sr-only`, resp. `.p-federation__chiffre`) montre ces valeurs. `make e2e-fixtures`, puis
  `make e2e ARGS="tests/accueil.spec.ts tests/federation.spec.ts"`.
- [ ] **Étape 4** : `make typecheck`, `make lint`, `make check-generated`,
  `make test-cible T="apps/web/src/api apps/web/src/app apps/web/src/composants"` ; cocher ; commit
  `feat(web): suit les champs des joueurs et des teams dans le contrat d'API`.

---

### Tâche 9 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/api/apps apps/web/src"`.
- [ ] `make coverage-diff BASE=feature/joueurs-teams` : 100 % du code modifié.
- [ ] `make check-generated` et `make migrations-check` (aucune migration attendue).
- [ ] e2e : `make e2e-fixtures`, puis `make e2e ARGS="tests/accueil.spec.ts tests/federation.spec.ts tests/jeu.spec.ts tests/jeux.spec.ts tests/selection.spec.ts"`,
  avec le jeton e2e du superviseur. Le reste est laissé à la CI.
- [ ] Périmètre : `make devteam-perimetre LOT=2-base-api PLAN=docs/superpowers/plans/joueurs-teams/2-base-api.md BASE=origin/feature/joueurs-teams` ;
  attendu : « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée, jamais le plan modifié pour la faire
  disparaître).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
