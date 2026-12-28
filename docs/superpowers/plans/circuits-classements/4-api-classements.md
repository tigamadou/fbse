# Circuits et classements, API des classements — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : l'API sert le classement national d'un jeu et d'une catégorie (détail des totaux, filtre par département,
export CSV) et son état ; `/classements` entre au registre des fiches ; les fichiers générés suivent.

**Architecture** : choix et formes dans `apps/classements/serializers.py`, CSV dans `export.py`, vues et routes dans
`views.py` et `urls.py`. Lecture seule du dernier relevé du lot 1, dans `selections.lecture.instantane()`, en un nombre
constant de requêtes. Aucune migration, page ni écriture.

**Stack** : Django 6.1, DRF, drf-spectacular, PostgreSQL 18, pytest ; Next.js, TypeScript, Vitest.

**Spec** : `docs/superpowers/specs/2026-12-28-4c-circuits-classements.md` (§ 5, 7, 9, 12 et § 15 « Organisation du
travail » ; elle fait autorité). Plan de la mission `circuits-classements`, lot `4-api-classements` sur 13.

## Exécution

- **Mission** : `circuits-classements` · **Issue** : à compléter au lancement
- **Branche** : `feature/circuits-classements-4-api-classements` · **Base** : `feature/circuits-classements` · **Profil** : complet
- **Dépendances** (à fusionner avant) : `1-classements`.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- Un commit par tâche sur la branche du lot, Conventional Commits en français, une ligne, sans numéro d'issue ni trailer,
  **jamais de mention de co-auteur IA**. Jamais de commit sur `develop`, `main` ou `feature/circuits-classements`, jamais
  de `--force` ni de `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Classement servi, camps masqués, pagination et état · `feature/circuits-classements-4-api-classements`
- [ ] **Tâche 2** Détail des totaux, évolution, barème et règlement
- [ ] **Tâche 3** Filtre par département et podium
- [ ] **Tâche 4** Export CSV
- [ ] **Tâche 5** Registre des fiches et proxy
- [ ] **Tâche 6** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption : cocher ce
qui est fini et noter ici `> Reprise :` l'étape, les fichiers touchés et la suite.

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- `apps/api/apps/noyau/tableur.py` (`neutraliser`, écriture CSV avec BOM et « ; ») est à ce lot ; le lot 5 l'importe. `classements/export.py` ne garde pas sa copie.
- `lignes` contient aussi les rangs du podium. `jeu` est `null` seulement sans jeu actif. Jeu ou catégorie inconnus : ignorés.
- `reglement: { adresse: string; titre: string } | null` : l'adresse est celle de la page qui le montre, non localisée. Pas de `slug`.
- `departements` : ceux des classés affichables. `LigneClassementSerializer`, `preparer_lignes` et `lignes_ordonnees` servent au lot 6.
- L'export du site est servi sans extension : `/classements/export` et `/circuits/<slug>/export` (le proxy ne réécrit pas une adresse à extension). La route de l'API garde `export.csv` et accepte `langue`.

## Fichiers du lot (exclusifs)

- `apps/api/apps/classements/serializers.py` [nouveau]
- `apps/api/apps/classements/views.py` [nouveau]
- `apps/api/apps/classements/urls.py` [nouveau]
- `apps/api/apps/classements/export.py` [nouveau]
- `apps/api/apps/classements/tests/test_api*.py` [nouveau]
- `apps/api/openapi.yaml` (généré : `make generate`)
- `apps/web/src/api/schema.d.ts` (généré : `make generate`)
- `apps/web/src/fiches/**`
- `apps/web/src/proxy.test.ts`
- `docs/superpowers/plans/circuits-classements/4-api-classements.md` (ce plan : Avancement)

Règle commune des nouveaux composants : sans objet, ce lot n'en crée aucun.
- `apps/api/apps/noyau/tableur.py`
- `apps/api/apps/noyau/tests/test_tableur.py`

## Fichiers en lecture seule

Le reste, dont `apps/api/apps/classements/{models,calcul,resultats,services,lecture,tasks,periodique}.py`, ses
migrations, fabriques et autres tests (lot 1), les autres apps, `apps/api/config/**`, `apps/web/src/proxy.ts`. Besoin d'y
toucher → **s'arrêter et le signaler dans l'issue**.

## À vérifier au lancement

Non codés à l'écriture (plan `1-classements`, 4a, 4b). Un écart qui empêche une règle : s'arrêter et le signaler.

- `classements.lecture.dernier() -> Releve | None` ; `Releve.{jour, bareme}`
- `classements.lecture.lignes(jeu, categorie) -> QuerySet[LigneReleve]` (dernier relevé, `select_related` joueur, team)
- `classements.lecture.montrables(lignes: Sequence[LigneReleve]) -> set[int]` : pk des lignes nommables, une requête
- `classements.lecture.bareme_en_vigueur(jour) -> Bareme` ; `bareme_modifie_le() -> date | None`
- `LigneReleve.{releve, jeu, categorie, joueur, team, rang, points, tournois, retenus, dernier, evolution, nouveau, anonyme}`
- entrées de `retenus` et `dernier`, figées : `epreuve, tournoi, slug, nom_fr, nom_en, fin, de, a, participants, label,
  coefficient, points` ; `evolution` positif = monte
- `Bareme.{places, coefficient_homologue, minimum_participants, resultats_comptes}`
- `classements.tests.fabriques.{creer_releve, creer_bareme}` ; `jeux.Jeu.en_equipe`
- `tournois.lecture.publies`, `Tournoi.Categorie`
- `matchs.noms.camp`, `CampJoueur`, `CampTeam`, `CampMasque` ; `matchs.serializers.CampField` (composant `Camp`)

## Décisions

**Routes** (`never_cache`, `AllowAny`, `authentication_classes = []`, lecture seule) : `classements`
(`lire_classement` ; `jeu`, `categorie`, `departement`, `page`, `langue`), `classements/export.csv`
(`exporter_classement`, sans `page`), `etats/classements` (`@csrf_exempt @require_safe`, toujours 204 après
`LigneReleve.objects.exists()` : base en panne, 503).

**Paramètres** : valeur ou paramètre inconnu, ignoré ; seule `langue` inconnue : 400. Valeurs comparées en Python,
jamais passées brutes à la base (`\x00`).

**Choix** : `jeux` = **tous les jeux actifs** (`ordre, nom, pk`), un jeu sans classé a son état vide. `jeu` : celui
demandé s'il est actif (même sans classé) ; sinon le premier qui a une ligne ; sinon le premier ; `null` sans jeu actif.
`categories` : celles du jeu qui ont une ligne, dans l'ordre `Tournoi.Categorie` ; `categorie` : celle demandée si elle y
est, sinon la première, sinon `open`.

**Aucun relevé** : 200, `releve: null`, `categories`, `departements`, `podium`, `lignes` vides, `base == total == 0` ;
barème en vigueur servi.

**Masque : la règle est `lecture.montrables`** (lot 1), jamais réécrite ici, pour la page, le détail, les départements,
le filtre et le CSV ; jugée **à la lecture**. Elle écarte les lignes anonymes, la catégorie Jeunes (joueurs et teams) et
les joueurs non affichables. Ligne masquée, **exactement** : `{rang, camp: {"genre": "masque"}, points, evolution: null,
tournois: null, dernier: null, retenus: []}`.

**Ordre, en SQL** : `rang`, masquées après les montrées, puis pseudo ou nom de team sans accent ni casse, puis `pk`. La
clé de tri d'une masquée vaut `""` : son nom ne la situe jamais.

**Pages** : `PAR_PAGE = 50`, `joueurs.recherche.page_bornee`. `base` : lignes du jeu et de la catégorie ; `total` : après
filtre. `lignes` contient **toute** la page, trois premiers compris (détail ouvrable).

**Camp montré** : la forme de `noms.camp`, `tete: null`. Joueur : `nom` = pseudo, `nom_civil` = `nom_complet`, `team` =
première de `teams_actuelles` ou `null`. Team : `logo` en `image`, `nom_civil` et `team` `null`.

**Schéma** : forme `Classement` du § 15, composants `Classement`, `LigneClassement`, `Retenu`, `TournoiRetenu`,
`Evolution`, `PalierBareme`, `JeuClasse`, `ReglementCite` ; `Camp`, `JeuCite`, `DepartementCite` réemployés ;
énumérations en ligne (`oneOf`).

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM ; données par les services et fabriques
  (les aides propres à ce lot vont dans un `test_api*.py`). Ne jamais modifier le code de production pour faire passer un
  test (le signaler). 100 % du code modifié couvert. Ni `retry` ni attente fixe. Commandes par `make` (et `git`).
- `pytest` : `filterwarnings = error` ; `mypy` strict ; `ruff` avec `S`. Le schéma ne contient jamais le mot « mineur ».
  Aucune dépendance nouvelle. Dates des tests en littéraux.
- Tout commit qui change l'API lance `make generate` et commite les deux fichiers générés.

## Points de revue

1. **Fuite d'un masqué** : pseudo, nom, `slug`, département, team, tournois ou évolution dans la page, le podium, le
   détail, les départements proposés ou le CSV ; position parmi des ex æquo ; présence sous un filtre.
2. **Masque figé** : un joueur devenu mineur ou masqué après le relevé disparaît à la demande suivante.
3. **CSV** : formule dans un pseudo, un nom de team ou de tournoi ; `;`, guillemet, saut de ligne.
4. **Requêtes** constantes quel que soit le nombre de lignes, de retenus et de tournois cités.
5. **Aucun relevé**, jeu inconnu ou désactivé, catégorie sans classé : jamais de 500 ni de 404.
6. **Tournoi retiré** de la publication depuis le relevé : ni nom ni `slug`, points gardés.

Aucune interface : ni test de bout en bout ni contrôle visuel ici (lot 10 : 375, 768, 1024, 1440 et 1920 px). Critères du
§ 12 couverts côté API : non affichable sans pseudo ni département (API, CSV, filtre) ; CSV neutralisé.

---

### Tâche 1 : classement servi, camps masqués, pagination et état

**Fichiers :**
- Créer : `classements/{serializers,views,urls}.py` (chemins sous `apps/api/apps/`)
- Modifier : fichiers générés
- Test : `classements/tests/{test_api,test_api_masques,test_api_schema}.py`

**Interfaces :**
- Consomme : `lecture.{dernier,lignes,montrables}`, `teams_actuelles`, `page_bornee`, `image_servie`,
  `departement_cite`, `TeamCiteeSerializer`, `CampField`, `noyau.traduction`, `instantane`.
- Produit (le lot 6 réemploie les trois dernières pour le top 10 d'un jeu) :

```python
# classements/serializers.py
PAR_PAGE = 50
@dataclass(frozen=True, kw_only=True)
class Choix: releve: Releve | None; jeux: list[Jeu]; jeu: Jeu | None; categories: list[str]; categorie: str
def choisir(jeu: str, categorie: str) -> Choix: ...
def lignes_ordonnees(jeu: Jeu, categorie: str) -> QuerySet[LigneReleve]: ...     # annotée « masquee », triée
def preparer_lignes(lignes: Sequence[LigneReleve]) -> list[LigneLue]: ...        # masque, teams, tournois ; en lot
class LigneClassementSerializer      # représente une LigneLue, context["langue"] ; composant LigneClassement
```

Ici, les sept clés d'une ligne sont rendues ; `evolution`, `dernier`, `retenus`, `podium`, `departements`, barème et
règlement restent `null` ou vides jusqu'aux tâches 2 et 3.

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - `test_reponse_entiere` : JSON complet, deux joueurs ; `releve == "2026-10-05"`.
  - `test_jeu_en_equipe` : camp `team` entier, `jeu.en_equipe is True`.
  - `test_camp_comme_un_match` : mêmes clés et valeurs que `noms.camp` pour le même joueur (`tete` nul).
  - `test_masque` (mineur, masqué, sélection Jeunes, catégorie Jeunes en joueur puis team, anonymisée) : forme exacte ;
    pseudo, nom, `slug`, département, team absents du corps ; rangs et points de tous inchangés.
  - `test_masque_apres_le_releve` : `update(mineur=True)` → masqué à la demande suivante.
  - `test_ex_aequo_ne_situe_pas` : masqué nommé « aaa » puis « zzz », même rang que deux montrés : corps identiques.
  - `test_choix` : `jeu` absent, inconnu, `\x00`, désactivé, actif sans classé ; `categorie` absente, inconnue, sans
    classé ; `categories` ordonnées. `test_sans_releve`, `test_sans_jeu_actif` : 200.
  - `test_pagination` : 51 → 50 puis 1 ; `page` = `0`, `abc`, `999`, 30 chiffres ; ex æquo à cheval sur deux pages sans
    perte ni doublon ; `base`, `total`, `par_page`.
  - `test_dernier_releve_seul`. `test_requetes_constantes` : 1 puis 50 joueurs (image, team), 1 et 12 teams.
  - `test_instantane` (`transaction=True`, `lire_pendant` de `jeux.tests.test_lecture_coherente`).
  - `test_entetes` : `no-store`, `post` 405, `langue=de` 400. `test_etat` : 204 vide.
  - Schéma : `required` exacts ; annulables `jeu`, `releve`, `evolution`, `tournois`, `dernier` ; `camp` est `Camp`.
- [ ] **Étape 2** : implémenter ; `make generate`.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/classements`, `make check-generated`, `make typecheck` ; cocher ;
  commit `feat(classements): sert le classement national`.

---

### Tâche 2 : détail des totaux, évolution, barème et règlement

**Fichiers :**
- Modifier : `classements/{serializers,views}.py`, fichiers générés
- Test : `classements/tests/{test_api_detail,test_api_masques,test_api_schema}.py`

**Interfaces :**
- Consomme : `tournois.lecture.publies`, `lecture.{bareme_en_vigueur,bareme_modifie_le}`, `Document`.
- Produit :

```python
def paliers(places: Sequence[Sequence[int]]) -> list[dict[str, int | None]]: ...   # {de, a, points}
def reglement_cite(langue: Langue) -> dict[str, str] | None: ...
```

Règles :
- `retenus` : jamais lus sur une ligne masquée ; ordre du relevé. Places, `participants`, `label`, `coefficient`,
  `points` viennent du relevé, jamais recalculés. `dernier` : la colonne (retenu ou non) ; `tournois` : la colonne.
- `tournoi` : `{slug, nom, langue, fin}` **figés** au relevé ; `en` si demandé et `nom_en` rempli, sinon `fr`. Tournoi
  hors `publies()` (une requête pour tous les `pk` cités) : `slug: ""`, `nom` « Tournoi retiré » / « Withdrawn
  tournament ».
- `evolution` : `nouveau` → `{sens: "nouveau", ecart: 0}` ; `None` → `null` ; `> 0` `monte`, `< 0` `descend`, `0`
  `stable` ; `ecart` en valeur absolue.
- Barème : celui **du relevé affiché**, sinon `bareme_en_vigueur(localdate())`. `paliers([[1,100],[2,70],[4,30],[17,0]])` :
  `a` = `de` suivant − 1 ; le palier final à 0 point est omis, sinon `a: null`.
- `bareme_modifie_le` : date ISO ou `null`.
- `reglement` : premier `Document` publié de la famille `reglement-sportif` (`ordre, -adopte_le, -pk`) :
  `{slug: "reglement-sportif", titre}` (un document n'a pas de `slug` : la valeur est sa famille). Aucun : `null`.

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - `test_detail_entier` : retenus officiel et homologué ; leur somme égale les `points` de la ligne ; `dernier` hors des
    six retenus.
  - `test_tournoi_retire` ; `test_langue` (nom anglais présent puis vide) ; tournoi renommé : ancien nom.
  - `test_evolution` (monte, descend, stable, nouveau, premier relevé).
  - `test_bareme` : paliers nationaux entiers ; barème changé après le relevé : l'ancien est servi, avec la date.
  - `test_reglement` : publié, non publié, autre famille, ordre, langue.
  - `test_masque_sans_detail` : aucun nom du tournoi propre au masqué dans le corps.
  - `test_requetes_constantes` : 1 puis 50 lignes de six retenus sur des tournois différents.
- [ ] **Étape 2** : implémenter ; `make generate`.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/classements`, `make check-generated`, `make typecheck` ; cocher ;
  commit `feat(classements): détaille chaque total et le barème`.

---

### Tâche 3 : filtre par département et podium

**Fichiers :**
- Modifier : `classements/{serializers,views}.py`, fichiers générés au besoin
- Test : `classements/tests/{test_api_filtre,test_api_masques}.py`

**Interfaces :**
- Produit : `def filtrees(lignes: QuerySet[LigneReleve], departement: str) -> QuerySet[LigneReleve]`, reprise par le CSV.

Règles :
- `departement` dans `Departement.values` : lignes **non masquées** dont le joueur ou la team est de ce département ;
  sinon ignoré. Le rang reste le rang national.
- `departements` : ceux des lignes **non masquées** du jeu et de la catégorie, dans l'ordre de `Departement`, identiques
  quel que soit le filtre (Jeunes : vide).
- `podium` : sans filtre reconnu et page servie 1, les trois premières de l'ordre dont `rang <= 3` (masquées comprises) ;
  sinon `[]`.

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - `test_filtre` : rangs nationaux gardés (4 et 9), `total` filtré, `base` inchangé ; joueurs et teams.
  - `test_filtre_sans_masques` : le masqué de Littoral est absent sous `littoral` ; seul de son département, `littoral`
    n'est pas proposé. Jeunes filtré : vide.
  - `test_filtre_inconnu` (`x`, `\x00`, `en-ligne`) : comme sans filtre.
  - `test_podium` : trois ; ex æquo au rang 3 ; deux classés ; page 2 et filtre : `[]` ; masqué premier.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/classements`, `make check-generated` ; cocher ; commit
  `feat(classements): filtre par département et sert le podium`.

---

### Tâche 4 : export CSV

**Fichiers :**
- Créer : `classements/export.py`
- Modifier : `classements/{views,urls}.py`, fichiers générés
- Test : `classements/tests/{test_api_export,test_api_masques,test_api_schema}.py`

**Interfaces :**

```python
# classements/export.py
def neutraliser(cellule: str) -> str: ...   # « ' » devant si lstrip() commence par = + - @, ou cellule par \t ou \r
def fichier_csv(lignes: Sequence[dict[str, Any]], *, en_equipe: bool, langue: Langue) -> bytes: ...
```

Règles :
- Mêmes `choisir`, `lignes_ordonnees`, `filtrees`, `preparer_lignes` et sérialiseur que la page : aucune seconde lecture
  de visibilité.
- **Toutes** les lignes du jeu, de la catégorie et du département ; `page` ignorée.
- `utf-8-sig`, séparateur `;`, `CRLF`, `csv.writer`. En-têtes `Rang;Évolution;Joueur;Département;Team;Points;Tournois;
  Dernier résultat` ; EN `Rank;Change;Player;Department;Team;Points;Tournaments;Last result`. Jeu en équipe : `Team` en
  troisième, sans la colonne `Team` de droite.
- Évolution en mots, sans signe : « Monte de 2 », « Descend de 1 », « Stable », « Nouveau » (`Up 2`, `Down 1`, `Same`,
  `New`). Dernier résultat : `<de> · <nom du tournoi> · <AAAA-MM-JJ>`.
- Masquée : rang, « Joueur non affiché » / « Player not shown », points ; les autres cellules vides.
- Toute cellule de texte passe par `neutraliser`.
- `HttpResponse`, `text/csv; charset=utf-8`, `attachment; filename="classement-<slug du jeu>-<categorie>.csv"`
  (`classement.csv` sans jeu). `Accept` et `?format=` ignorés (classe de négociation qui rend `JSONRenderer`, comme
  l'agenda des tournois). Schéma : `responses={(200, "text/csv"): OpenApiTypes.STR}`.

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - `test_fichier_entier` (FR puis EN, octets, BOM compris) ; jeu en équipe.
  - `test_neutraliser` : `=1+1`, `+33`, `-x`, `@a`, `  =x`, `\tx`, `\rx` préfixés ; `a=b`, `""`, `Sèna` intacts.
  - `test_formules` (pseudo, team, tournoi) relues par `csv.reader` : la cellule commence par `'`.
  - `test_guillemets` : `;`, `"`, saut de ligne : colonnes en place.
  - `test_masques` : aucun pseudo, département, team ni tournoi d'un masqué dans les octets ; sous `departement`, absent.
  - `test_complet` : 51 lignes → 51. `test_sans_releve` : en-tête seul. `Accept` absent, `text/csv`, `text/html` : 200.
    `langue=de` 400 ; `no-store` ; `post` 405. Requêtes constantes à 1 et 120 lignes. Schéma : `text/csv` seul.
- [ ] **Étape 2** : implémenter ; `make generate` (sans avertissement).
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/classements`, `make check-generated`, `make typecheck` ; cocher ;
  commit `feat(classements): exporte le classement en CSV`.

---

### Tâche 5 : registre des fiches et proxy

**Fichiers :**
- Modifier : `apps/web/src/fiches/registre.ts`
- Test : `apps/web/src/fiches/registre.test.ts`, `apps/web/src/proxy.test.ts`

Entrée `{ motif: /^\/classements$/, cible: () => ({ api: '/api/v1/etats/classements' }) }`. Aucun lien ni navigation ne
change : la page vient au lot 10, qui sert l'export à `/classements/export` (sans extension, pour le proxy).

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - `registre.test` : `/classements` est une fiche ; `/classements/`, `/classements/export`, `/classements/x`,
    `/classements-x` n'en sont pas.
  - `proxy.test` : `/classements?jeu=x` et `/en/classements` lisent `/api/v1/etats/classements`, sans les paramètres ;
    API en échec : réécriture vers `indisponible`, 503.
- [ ] **Étape 2** : ajouter l'entrée.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/fiches apps/web/src/proxy.test.ts"`, `make typecheck` ; cocher ;
  commit `feat(web): inscrit la page des classements au registre`.

---

### Tâche 6 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/api/apps/classements apps/web/src"`.
- [ ] `make coverage-diff BASE=feature/circuits-classements` : 100 % du code modifié.
- [ ] `make check-generated` et `make migrations-check` (aucune migration nouvelle).
- [ ] e2e : aucun fichier touché ; la suite complète est laissée à la CI de la PR.
- [ ] Périmètre : `make devteam-perimetre LOT=4-api-classements PLAN=docs/superpowers/plans/circuits-classements/4-api-classements.md BASE=origin/feature/circuits-classements` ;
  attendu : « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée, jamais le plan modifié pour la faire
  disparaître).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
