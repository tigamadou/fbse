# Tournois joués, tri des annuaires et chiffre « tournois », API — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : l'API sert les tournois joués d'un joueur et d'une team (bloc de la fiche et page par 20), les annuaires
donnent et trient ce nombre, le chiffre clé « tournois » est calculé ; états, registre des fiches et fichiers générés suivent.

**Architecture** : la lecture des tournois joués est un nouveau module `apps/inscriptions/joues.py`, au-dessus de
`apps/inscriptions/nombres.py` (lot 2). Les formes JSON partagées vont dans `apps/joueurs/serializers.py`, comme les
autres formes que les teams citent. Lectures dans `selections.lecture.instantane()`, en un nombre constant de requêtes.
Aucune migration, aucune page.

**Stack** : Django 6.1, DRF, drf-spectacular, PostgreSQL 18, pytest ; Next.js, TypeScript, Vitest, Playwright.

**Spec** : `docs/superpowers/specs/2026-12-28-4a-tournois.md` (§ 5, 6, 10, 11 et § 17 « Organisation du travail » ; elle
fait autorité). Plan de la mission `tournois`, lot `6-api-joues` sur 15.
Critères du § 14 couverts côté API : « un participant non affichable est absent de toute réponse », « un tournoi Jeunes
ne montre aucun participant », « une team ne dit jamais combien de joueurs elle aligne », « brouillon / annulé hors des
nombres », « les changements du § 10 » (données), « 100 % du code modifié couvert ».

## Exécution

- **Mission** : `tournois` · **Issue** : à compléter au lancement
- **Branche** : `feature/tournois-6-api-joues` · **Base** : `feature/tournois` · **Profil** : complet
- **Dépendances** : `3-demonstration` et `5-api-fiche` fusionnés (donc aussi 1, 2 et 4). Ce lot est alors le seul à
  régénérer `apps/api/openapi.yaml` et `apps/web/src/api/schema.d.ts`.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne, Conventional
  Commits en français, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon, aucun commit
  sans demande explicite. Jamais de commit sur `develop`, `main` ou `feature/tournois`, jamais de `--force`, jamais de
  `--no-verify`.

## Tests de types du site (accordés à ce lot)

**A1 : les tests de types du site cassent.** `apps/web/src/api/{annuaires,fiche-joueur,fiche-team}.test.ts` vérifient
le schéma « dans les deux sens ». Des champs en plus passent dans le sens `servi → type`, **pas** dans le sens
`type → servi` : `tournois`, obligatoire au schéma, manque à `LigneJoueur`, `LigneTeam`, `FicheJoueur`, `FicheTeam`, et
`make typecheck` échoue dès la tâche 3. Ces fichiers et les types sont au lot 14, qui attend celui-ci.
Ces **trois seuls fichiers de test** sont donc à ce lot ; le sens « écrit » y vise le type servi
privé de `tournois` (`Omit`, à la ligne près pour les annuaires), avec un commentaire ; le lot 14 rétablit l'égalité en
ajoutant les champs aux types.

## Avancement

Statut : ✅ terminé · Prochaine tâche : aucune

- [x] **Tâche 1** Chiffre « tournois » calculé · `feature/tournois-6-api-joues`
- [x] **Tâche 2** Lecture des tournois joués
- [x] **Tâche 3** Bloc « Tournois » des fiches joueur et team, `?langue=`
- [x] **Tâche 4** Pages paginées et états
- [x] **Tâche 5** Annuaires : nombre de tournois et tri
- [x] **Tâche 6** Registre des fiches et proxy
- [x] **Tâche 7** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours
de tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la prochaine
étape.

## Fichiers du lot (exclusifs)

Règle commune des nouveaux composants : sans objet (aucun composant).

- `apps/api/apps/joueurs/**`
- `apps/api/apps/teams/**`
- `apps/api/apps/chiffres/**`
- `apps/api/apps/inscriptions/**`
- `apps/api/apps/accueil/tests/**`
- `apps/api/apps/federation/tests/**`
- `apps/api/openapi.yaml` (généré : `make generate`)
- `apps/web/src/api/schema.d.ts` (généré : `make generate`)
- `apps/web/src/fiches/**`
- `apps/web/src/proxy.test.ts`
- `apps/web/e2e/tests/accueil.spec.ts`
- `apps/web/e2e/tests/federation.spec.ts`
- `apps/web/src/api/annuaires.test.ts`
- `apps/web/src/api/fiche-joueur.test.ts`
- `apps/web/src/api/fiche-team.test.ts`
- `docs/superpowers/plans/tournois/6-api-joues.md` (ce plan : Avancement)

## Fichiers en lecture seule

- `apps/api/apps/{tournois,jeux,liens,selections,noyau,federation,accueil,images,associations,lieux}/**` hors les tests
  listés ci-dessus
- `apps/web/src/**` hors la liste, en particulier `src/api/{annuaires,fiche-joueur,fiche-team}.ts` (lot 14)
- `apps/api/config/**`, `apps/api/conftest.py`, `compose*.yml`, `make/**`, `scripts/**`, `docs/superpowers/specs/**`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue** (jamais de modification de ces fichiers depuis ce
lot).

## Arbitrages de la relecture croisée

Rendus le 2026-12-28 ; ils l'emportent sur le reste du plan.

- A1 est accordé : les trois tests de types sont dans les fichiers du lot.
- Le chiffre « tournois » compte les tournois Jeunes.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM ; données par les services ou les
  fabriques. Ne jamais modifier le code de production pour faire passer un test (le signaler). 100 % du code modifié
  couvert. Ni `retry` ni attente fixe. Commandes par `make` (et `git`). Un test adapté prouve au moins autant qu'avant.
- Aucune route d'écriture, aucune migration, aucune dépendance, aucune page, aucun lien vers des pages non ouvertes.
- Toute route : `never_cache`, `AllowAny`, `authentication_classes = []`. Le schéma ne contient jamais le mot « mineur ».
- Tout commit qui change l'API lance `make generate` et commite les deux fichiers générés.
- **Imports (pas de cycle)** :

  | Module | Peut importer | N'importe jamais |
  |---|---|---|
  | `inscriptions.nombres` (lot 2) | modèles, `tournois.lecture` | `joueurs.*`, `teams.lecture` |
  | `inscriptions.joues` | `inscriptions.{models,nombres}`, `tournois.*` modèles et lecture, modèles joueurs et teams, `joueurs.recherche` | `joueurs.{lecture,serializers}`, `teams.lecture`, `jeux.lecture`, `inscriptions.{lecture,serializers}` |
  | `joueurs.lecture`, `teams.lecture` | `inscriptions.{nombres,joues}` | `inscriptions.{lecture,serializers}` |
  | `joueurs.serializers` | `inscriptions.joues`, `tournois.lecture`, `noyau.traduction` | `inscriptions.serializers`, `tournois.serializers`, `jeux.serializers` |
  | `chiffres.lecture` | `tournois.{lecture,models}` | |

  `inscriptions.{lecture,serializers}` importent `joueurs` : l'inverse fermerait la boucle.

## Ce que les lots amont livrent

**Avant la tâche 1**, vérifier dans le code ; un écart qui empêche une règle : s'arrêter et le signaler.

- `inscriptions.nombres` : `COMPTEES`, `joues_par_joueur(joueur)`, `joues_par_team(team)` (en cours et terminés, hors
  Jeunes ; seul ou aligné), `nombre_joues_joueur()`, `nombre_joues_team()` (`Subquery`).
- `inscriptions.models` : `Inscription(epreuve, joueur | team, etat)`, `Aligne(inscription, joueur)` ; services
  `inscrire`, `retirer`, `pointer` ; fabriques dans `inscriptions/tests/`.
- `tournois` : `Tournoi.categorie`, `TournoiJeu.participants`, `lecture.langue_du_tournoi(tournoi, demandee)`, fabrique
  `creer_tournoi` (lire sa signature après le lot 1 : `definir_jeux` disparaît).
- Démonstration (lot 3) : des joueurs et des teams fictifs inscrits à des tournois en cours ou terminés.

## Points de revue

1. **Mineurs** : joueur non affichable en 404 sur sa page de tournois comme un inconnu, état compris ; tournoi Jeunes
   absent des listes, des nombres et du tri, joueur marqué majeur compris.
2. **Aucune composition** : une page de team ne porte ni nom ni nombre de joueurs alignés (`team: null`).
3. **Doublons** : un tournoi compte une fois, quels que soient le nombre d'épreuves et la façon d'y jouer ; retirée,
   brouillon, annulé et à venir ne comptent pas.
4. Le nombre affiché, la longueur de la liste et la clé du tri sont toujours égaux (même définition).
5. Requêtes constantes ; tris stables ; aucune valeur d'adresse ne provoque d'erreur (sauf `langue` : 400).
6. Aucun cycle d'import ; noms de composants OpenAPI sans conflit (`make generate` avec `--fail-on-warn`).
7. Chiffre « tournois » : la saisie est ignorée, sur l'accueil et la fédération.

Aucune interface nouvelle ; la valeur du chiffre change : test de bout en bout **et** contrôle visuel à 375, 768, 1024,
1440 et 1920 px (tâche 7).

---

### Tâche 1 : chiffre « tournois » calculé

**Fichiers :**
- Créer : `apps/api/apps/chiffres/tests/test_lecture.py`
- Modifier : `apps/api/apps/chiffres/{lecture,demo}.py`
- Test : `chiffres/tests/{test_demo,test_chargement}.py`, `accueil/tests/{test_sections,test_requetes}.py`,
  `federation/tests/test_api_presentation.py`, `apps/web/e2e/tests/{accueil,federation}.spec.ts`

**Interfaces :**
- Consomme : `tournois.lecture.ORGANISES` (en cours, terminé).
- Produit : `chiffres.lecture.CALCULES` contient `TOURNOIS` ;
  `valeurs()["tournois"] == Tournoi.objects.filter(statut__in=ORGANISES).count()`. Les tournois **Jeunes comptent** : ce
  total ne désigne personne (l'arbitrage du § 17 ne vise que les tournois d'un joueur et d'une team). Libellés
  inchangés.

- [ ] **Étape 1** : écrire ou adapter les tests, les voir échouer.
  - `test_lecture` : saisie 142 sans tournoi → `valeurs()["tournois"] == 0` ; un tournoi de chaque statut (six) → 2 ; un
    Jeunes terminé → compté ; un tournoi à trois jeux compte 1.
  - `test_demo` : `MAQUETTE == {"matchs": 3274}` ; la relance altère la ligne `matchs`. `test_chargement` : `ChiffreCle` 1.
  - `test_sections` et `test_api_presentation` : la saisie `("tournois", 3)` est remplacée par trois tournois terminés
    (mêmes valeurs et ordres) ; ajouter : saisie 142 et aucun tournoi → pas de tuile « tournois ».
  - `test_requetes.completer` : ne plus saisir `TOURNOIS`, passer un des cinq tournois en cours (`"chiffres": 5`
    inchangé). `PLAFOND = 20` ne se relève pas : dépassé, le signaler.
  - e2e accueil (FR et EN) et fédération : la valeur « tournois organisés » / libellé anglais égale celle de l'API, qui
    égale `total(/api/v1/tournois?statut=en-cours) + total(?statut=termine)`, et diffère de 142.
- [ ] **Étape 2** : implémenter ; `chiffres/demo.py` ne saisit plus que `MATCHS` (docstring mise à jour).
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/chiffres apps/api/apps/accueil apps/api/apps/federation"` ; cocher ;
  commit `feat(chiffres): compte les tournois organisés`.

---

### Tâche 2 : lecture des tournois joués

**Fichiers :**
- Créer : `apps/api/apps/inscriptions/joues.py`, `apps/api/apps/inscriptions/tests/test_joues.py`
- Modifier (seulement si un test le montre) : `apps/api/apps/inscriptions/nombres.py`

**Interfaces :**
- Consomme : `nombres.{COMPTEES,joues_par_joueur,joues_par_team,nombre_joues_joueur,nombre_joues_team}`,
  `joueurs.recherche.page_bornee`.
- Produit :

```python
DERNIERS = 10
PAR_PAGE = 20
@dataclass(frozen=True, kw_only=True)
class Joue: tournoi: Tournoi; team: Team | None          # liaisons__jeu préchargées
@dataclass(frozen=True, kw_only=True)
class Resume: nombre: int; derniers: list[Joue]
@dataclass(frozen=True, kw_only=True)
class PageJouee: total: int; page: int; par_page: int; tournois: list[Joue]
def resume_joueur(joueur: Joueur) -> Resume: ...
def resume_team(team: Team) -> Resume: ...
def page_joueur(joueur: Joueur, page: str) -> PageJouee: ...
def page_team(team: Team, page: str) -> PageJouee: ...
```

Règles :
- Ordre : `-debut`, `-fin`, `-pk` (posé ici, sans dépendre du lot 2).
- `Joue.team` d'un joueur : la team de l'inscription comptée qui l'aligne ; s'il y en a plusieurs (une par jeu), celle de
  la première épreuve (`TournoiJeu.ordre`) ; `None` s'il n'a joué que seul. Une seule requête pour la page. Toujours
  `None` pour une team, sans lire les alignés.

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - Seul → `team is None` ; aligné (titulaire, puis remplaçant) → la team.
  - Seul sur l'épreuve 1 et aligné sur l'épreuve 2 ; aligné par deux teams sur deux jeux ; team inscrite à deux
    épreuves : une ligne, `nombre == 1`, `nombre_joues_*` annoté `== 1`, team de la première épreuve.
  - Exclus des listes **et** des nombres : brouillon, à venir, inscriptions ouvertes, annulé, inscription retirée, tournoi
    Jeunes (seul et aligné, joueur marqué majeur). « Présente » compte.
  - Joueur qui a quitté la team après le début : toujours cité avec elle.
  - 0, 10, 11, 21 tournois : `derniers` à 10, `nombre` exact ; `page` `""`, `"0"`, `"99"`, `"x"` bornées.
  - Requêtes : même nombre avec 1 puis 12 tournois (à plusieurs jeux, alignés compris).
- [ ] **Étape 2** : implémenter. Si `joues_par_*` ou `nombre_joues_*` rendent des doublons ou un Jeunes, corriger
  `nombres.py` (il est dans les globs) et le signaler au rapport.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/inscriptions` ; cocher ; commit
  `feat(inscriptions): lit les tournois joués d'un joueur et d'une team`.

---

### Tâche 3 : bloc « Tournois » des fiches, `?langue=`

**Fichiers :**
- Modifier : `apps/api/apps/joueurs/{lecture,serializers,views}.py`, `apps/api/apps/teams/{lecture,serializers,views}.py`,
  fichiers générés, et (A1) les trois tests de types
- Test : `joueurs/tests/{test_api_fiche,test_schema}.py`, `teams/tests/{test_api_fiche,test_schema}.py`

**Interfaces :**
- Consomme : `resume_joueur`, `resume_team`, `langue_du_tournoi`, `traduit`, `lire_langue`, `PARAMETRE_LANGUE`.
- Produit : `FicheLue.tournois: Resume` (joueurs et teams) ; dans `joueurs/serializers.py` :

```python
class TournoiJoueSerializer      # composant « TournoiJoue » ; context["langue"]
class TournoisDuProfilSerializer # composant « TournoisDuProfil » {nombre, derniers}
```

```ts
type TournoiJoue = { slug: string; nom: string; langue: Langue; debut: string; fin: string;
  statut: 'en-cours' | 'termine'; jeux: JeuCite[]; team: TeamCitee | null };
// FicheJoueur, FicheTeam : + tournois: { nombre: number; derniers: TournoiJoue[] }
```

`jeux` : tous les jeux du tournoi, dans l'ordre saisi. `statut` décrit en ligne (`oneOf`, une valeur par choix, comme
`STATUTS_PUBLICS` de `jeux.serializers`) : aucune énumération nommée. `langue` / `nom` : `langue_du_tournoi` seule.
Les deux vues lisent `?langue=` avant la base (valeur inconnue : 400, même sur une adresse inconnue) et passent
`context={"langue": …}`, transmis aux sérialiseurs imbriqués.

- [ ] **Étape 1** : écrire ou adapter les tests, les voir échouer.
  - Fiches complètes comparées en entier : `tournois` rempli ; fiche nue : `{"nombre": 0, "derniers": []}`.
  - `?langue=en` : nom anglais et `langue == "en"` ; nom anglais absent → français, `"fr"` ; sans paramètre → `fr` ;
    `?langue=de` → 400. Le reste de la fiche est identique dans les deux langues.
  - Team : `team is null` sur chaque ligne ; aucune valeur ne nomme un aligné non affichable.
  - Requêtes : mêmes nombres avec 1 puis 12 tournois (étendre les deux tests existants).
  - Instantané (`transaction=True`, `lire_pendant` de `jeux.tests.test_lecture_coherente`, table
    `inscriptions_inscription`) : une inscription ajoutée pendant la lecture reste hors de la réponse.
  - Schéma : `tournois` ajouté aux `FICHE` ; `required` de `TournoiJoue` (les huit champs) et `TournoisDuProfil` ;
    `team` annulable.
- [ ] **Étape 2** : implémenter ; `make generate` ; (A1) adapter les trois tests de types.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/joueurs apps/api/apps/teams apps/web/src/api"`, `make typecheck`,
  `make check-generated` ; cocher ; commit `feat(joueurs): montre les tournois joués sur les fiches`.

---

### Tâche 4 : pages paginées et états

**Fichiers :**
- Créer : `joueurs/tests/test_api_tournois.py`, `teams/tests/test_api_tournois.py`
- Modifier : `joueurs/{serializers,views,urls}.py`, `teams/{views,urls}.py`, `tests/test_schema.py` des deux, fichiers
  générés

**Interfaces :**
- Consomme : `page_joueur`, `page_team`, `TournoiJoueSerializer`, `affichables()`, `ErreurFicheSerializer`.
- Produit : composant `TournoisJoues` = `{base, total, page, par_page, tournois}` (`base == total` : aucun filtre) ;
  routes `joueurs/<slug:slug>/tournois` (`lister_tournois_joueur`), `teams/<slug:slug>/tournois`
  (`lister_tournois_team`), `etats/joueurs/<slug:slug>/tournois`, `etats/teams/<slug:slug>/tournois`. Paramètres
  `page`, `langue`.

Règles : joueur inconnu **ou non affichable** : 404 `{"detail": "introuvable"}`, état 404. Joueur ou team présents sans
tournoi : 200 avec liste vide, état 204. État : vue Django simple `@csrf_exempt @require_safe`, mêmes présents que la
fiche (`etat_joueur`, `etat_team`).

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - Page entière comparée ; 21 tournois : 20 puis 1 ; `page=99` → 2 ; vide : `total == 0`, `page == 1`.
  - Chaque cas de `teams.tests.donnees.CAS` (mineur, âge inconnu, Jeunes, masqué), avec des inscriptions : réponse
    identique à celle d'une adresse inconnue, en-têtes de cache compris ; état 404.
  - Tournoi Jeunes, brouillon, annulé : absents, `total` juste. `?langue=en`, `de` (400).
  - `post` 405, `Cache-Control` `no-store` sur les quatre routes ; requêtes constantes (1 puis 12) ; schéma exact.
- [ ] **Étape 2** : implémenter ; `make generate`.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/joueurs apps/api/apps/teams"`, `make check-generated` ; cocher ;
  commit `feat(joueurs): sert les pages des tournois joués`.

---

### Tâche 5 : annuaires, nombre et tri

**Fichiers :**
- Modifier : `joueurs/{lecture,serializers,views}.py`, `teams/{lecture,serializers,views}.py`, fichiers générés, (A1)
  `annuaires.test.ts`
- Test : `test_api_annuaire.py` et `test_schema.py` des deux apps

**Interfaces :**
- Consomme : `nombre_joues_joueur()`, `nombre_joues_team()`.
- Produit : `LigneLue.tournois: int` ; `LigneJoueur.tournois`, `LigneTeam.tournois: number` ;
  `joueurs.lecture.annuaire(..., tri: str, ...)` ; `?tri=tournois` des deux annuaires.

Règles :
- Annotation `Coalesce(nombre_joues_*(), 0)`, sur la requête de la page seulement : `total` et `lettres` se calculent
  comme avant, le tri ne les change pas.
- `sens` garde son sens actuel : absent = croissant, `desc` = le plus de tournois d'abord. À égalité : pseudo (ou nom)
  puis `slug`, **croissants dans les deux sens**. `tri` inconnu : tri actuel (pseudo ; nom ou ancienneté).
- Aide OpenAPI : joueurs `tri` « tournois, sinon pseudo » ; teams « anciennete ou tournois, sinon nom ».

- [ ] **Étape 1** : écrire ou adapter les tests, les voir échouer.
  - Lignes entières : `tournois` (0 compris) ; égal au `nombre` de la fiche du même joueur ou de la même team.
  - `tri=tournois`, puis `&sens=desc` : ordres exacts avec deux ex aequo et un zéro.
  - Combinés : `tri=tournois&lettre=K` (et `lettre=#`) avec `sens` : mêmes `total` et `lettres` que sans `tri`, ordre
    attendu ; avec `jeu`, `departement`, `team`, `q`.
  - Un Jeunes, un annulé, un à venir ne changent ni nombre ni ordre.
  - Pagination stable : 25 ex aequo sur deux pages, sans doublon ni oubli ; `tri=x` = tri par défaut.
  - Teams : `membres` reste juste avec des tournois (pas de produit de jointures).
  - Requêtes constantes (tests existants étendus avec des inscriptions, pour les deux tris).
- [ ] **Étape 2** : implémenter ; `make generate` ; (A1).
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/joueurs apps/api/apps/teams apps/web/src/api"`, `make typecheck`,
  `make check-generated` ; cocher ; commit `feat(joueurs): trie les annuaires par tournois joués`.

---

### Tâche 6 : registre des fiches et proxy

**Fichiers :**
- Modifier : `apps/web/src/fiches/registre.ts`
- Test : `apps/web/src/fiches/registre.test.ts`, `apps/web/src/proxy.test.ts`

**Interfaces :**
- Consomme : les états de la tâche 4.
- Produit : deux entrées de `FICHES`, `^/joueurs/([^/]+)/tournois$` et `^/teams/([^/]+)/tournois$`, identifiant
  `/^[A-Za-z0-9_-]{1,200}$/`, vers `/api/v1/etats/{joueurs,teams}/<slug>/tournois`. Les entrées des lots 4 et 5 restent.

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - `registre.test`, pour les deux : adresse valide, `..`, `x.png`, 201 caractères ; `/joueurs/x/tournois/`,
    `/joueurs/x/tournois/y`, `/joueurs/x/autre` ne sont pas des fiches.
  - `proxy.test` : `/joueurs/x/tournois` et `/teams/x/tournois` lisent leur état (FR, EN), 404 → `_fiche-introuvable`,
    API injoignable → 503.
- [ ] **Étape 2** : implémenter. (Sans page avant le lot 14 : un état 204 finit sur la 404 de Next, voulu.)
- [ ] **Étape 3** : `make test-cible T="apps/web/src/fiches apps/web/src/proxy.test.ts"` ; cocher ; commit
  `feat(web): inscrit les pages de tournois joués au registre`.

---

### Tâche 7 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/api apps/web/src"`.
- [ ] `make coverage-diff BASE=feature/tournois` : 100 % du code modifié.
- [ ] `make check-generated` et `make migrations-check` (aucune migration nouvelle).
- [ ] `make e2e-fixtures`, puis avec le jeton e2e : `make e2e ARGS="tests/accueil.spec.ts"`,
  `"tests/federation.spec.ts"`, `"tests/joueurs.spec.ts"`, `"tests/joueur.spec.ts"`, `"tests/teams.spec.ts"`,
  `"tests/team.spec.ts"` (les quatre derniers sans modification).
- [ ] Contrôle visuel à 375, 768, 1024, 1440 et 1920 px, FR et EN : chiffres de l'accueil et de `/federation`.
- [ ] `make poids` vert, plafonds inchangés.
- [ ] Périmètre : `make devteam-perimetre LOT=6-api-joues PLAN=docs/superpowers/plans/tournois/6-api-joues.md BASE=origin/feature/tournois` ;
  attendu : « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée, jamais le plan modifié pour la faire
  disparaître).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
