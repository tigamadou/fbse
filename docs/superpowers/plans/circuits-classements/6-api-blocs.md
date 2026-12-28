# Rangs et points sur les autres pages, API — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : l'API sert les points nationaux (palmarès, résultats), les rangs (fiches joueur et team, annuaire des
joueurs et son tri, sélections), le top 10 et les circuits d'un jeu, et les étapes de circuit d'un tournoi.

**Architecture** : `apps/classements/blocs.py` et `apps/circuits/blocs.py` sont les seules portes (avec `lecture`) des
deux apps. Chaque bloc se lit en un nombre constant de requêtes, dans l'instantané de la page. Aucun modèle, aucune
migration, aucune route, aucune page.

**Stack** : Django, DRF, drf-spectacular, PostgreSQL, pytest ; TypeScript, Vitest.

**Spec** : `docs/superpowers/specs/2026-12-28-4c-circuits-classements.md` (§ 7, 8, 9 et § 15 « Organisation du travail » ;
elle fait autorité). Plan de la mission `circuits-classements`, lot `6-api-blocs` sur 13.
Critères du § 12 couverts côté API : « un non affichable : aucun pseudo ni département dans l'API » (blocs), 100 % couvert.

## Exécution

- **Mission** : `circuits-classements` · **Issue** : à compléter au lancement
- **Branche** : `feature/circuits-classements-6-api-blocs` · **Base** : `feature/circuits-classements` · **Profil** : complet
- **Dépendances** (à fusionner avant) : `3-demonstration`, `5-api-circuits`.
- `make` dans le worktree du lot. Un commit par tâche, Conventional Commits en français, une ligne, sans numéro d'issue ni
  trailer, **jamais de mention de co-auteur IA** ; jamais sur `develop`, `main` ou la branche de mission, ni `--force`, ni
  `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Points au palmarès et aux résultats · `feature/circuits-classements-6-api-blocs`
- [ ] **Tâche 2** Rangs sur les fiches d'un joueur et d'une team
- [ ] **Tâche 3** Rang et tri de l'annuaire des joueurs
- [ ] **Tâche 4** Rang calculé d'une sélection
- [ ] **Tâche 5** Top 10 et circuits d'un jeu
- [ ] **Tâche 6** Étapes de circuit d'un tournoi
- [ ] **Tâche 7** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher **seulement après tests verts** ; interrompu : noter sous
« Reprise » l'étape, les fichiers touchés, la suite.

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Les tests de types modifiables sont nommés (globs ajoutés) ; `*.test.ts` est retiré, car il couvrait des fichiers des lots 7, 8, 10 et 11.
- `points_des_epreuves` (lot 1) sert aux listes. `FicheJeu` porte `en_equipe`. Rangs et points passent par `montrables`.
- Rang d'une sélection : absent pour un membre non affichable (règle de la page des mineurs, 0.2).
- Points `null` pour un joueur aligné par une team ; aucun rang Jeunes sur un profil ; rang de l'annuaire : catégorie Open, non classés en dernier dans les deux sens ; les filtres de l'annuaire disent `en_equipe` pour chaque jeu.
- `tournois/services.py` : supprimer un brouillon ou retirer un jeu lié à une étape répond « … est une étape du circuit … ».

## Fichiers du lot (exclusifs)

Règle commune des nouveaux composants : sans objet.

- `apps/api/apps/classements/blocs.py` [nouveau]
- `apps/api/apps/classements/tests/test_blocs*.py` [nouveau]
- `apps/api/apps/circuits/blocs.py` [nouveau]
- `apps/api/apps/circuits/tests/test_blocs*.py` [nouveau]
- `apps/api/apps/joueurs/**`
- `apps/api/apps/teams/**`
- `apps/api/apps/jeux/**`
- `apps/api/apps/selections/**`
- `apps/api/apps/tournois/**`
- `apps/api/apps/matchs/**`
- `apps/api/apps/accueil/tests/**`
- `apps/api/apps/federation/tests/**`
- `apps/api/openapi.yaml` (généré : `make generate`)
- `apps/web/src/api/schema.d.ts` (généré : `make generate`)
- `docs/superpowers/plans/circuits-classements/6-api-blocs.md` (ce plan : Avancement)
- `apps/web/src/api/fiche-jeu.test.ts`
- `apps/web/src/api/fiche-joueur.test.ts`
- `apps/web/src/api/fiche-team.test.ts`
- `apps/web/src/api/annuaires.test.ts`
- `apps/web/src/api/palmares.test.ts`
- `apps/web/src/api/resultats*.test.ts`
- `apps/web/src/api/fiche-tournoi.test.ts`
- `apps/web/src/api/selections.test.ts`

## Fichiers en lecture seule

`apps/api/apps/{classements,circuits}/**` hors `blocs.py` et leurs tests ; les autres apps, `apps/api/config/**` ;
les types `apps/web/src/api/*.ts` (lot 12), `apps/web/src/{app,composants,i18n,fiches,styles}/**`, `apps/web/e2e/**`,
`make/**`, `scripts/**`, les specs. Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## À vérifier au lancement

Non codés à l'écriture. Un écart qui empêche une règle : s'arrêter et le signaler ; jamais de seconde règle de points,
de rang ni de visibilité.

- `classements.models.{Releve,LigneReleve}` (champs du § 15), catégories de `LigneReleve.categorie`, `jeux.Jeu.en_equipe`.
- `classements.lecture.{dernier,lignes,points_du_tournoi}` ; `points_du_tournoi` : clé = pk d'inscription, inscription qui
  ne marque pas absente ou à 0, dictionnaire vide si le tournoi ne compte pas.
- **Manque au contrat** : `classements.lecture.points_des_epreuves(epreuves) -> dict[int, dict[int, int]]` (pk d'épreuve),
  requêtes constantes. Le palmarès, le fil et les profils lisent plusieurs épreuves : appeler `points_du_tournoi` par ligne
  est interdit, recopier sa règle aussi. Absente : s'arrêter avant la tâche 1.
- `circuits.lecture.{publies,etape_de,du_jeu}` (`du_jeu` : publiés seuls ?), `circuits.models.{Circuit,Etape}`,
  `related_name` de `Etape.epreuve`.
- Lot 4 : `classements.serializers.LigneClassementSerializer` (composant `LigneClassement`) et la fonction qui prépare ses
  lignes (masque du § 7, tournois retenus) en requêtes constantes.
- Lot 5 : `circuits.serializers.LigneCircuitSerializer` (composant `LigneCircuit`) et la préparation de la progression, des
  participants et du statut en lot.
- `classements.{lecture,serializers}` et `circuits.{lecture,serializers,cumul}` n'importent pas, directement ou non, un
  module de ce lot qui les importerait en retour.
- 4b : `matchs.palmares.{Place,derniers_resultats,page_palmares}`, `matchs.resultats.{places_triees,fil}`, les modules qui
  portent `LignePalmares` (`joueurs.serializers`) et `PlaceFinale` (`matchs.serializers`), `JeuDuJoueur`.
- 4a : `tournois.fiche.lire_fiche`, `FicheTournoi` sans champ `etapes` existant (son déroulé est `deroule`).

## Règles du lot (décisions)

**Imports (pas de cycle)**

- Hors de leurs apps, seuls `lecture` et `blocs` de `classements` et `circuits` sont importés.
- `blocs.py` : au niveau du module, seulement ses modèles, sa `lecture` (et `calcul`, `cumul`), la bibliothèque.
  **Aucun sérialiseur au niveau du module** ; les formes des lots 4 et 5 sont importées dans la fonction qui les emploie.
  Les modules `lecture`, `palmares` et `serializers` des autres apps peuvent ainsi importer `blocs`.
- `FicheJeuSerializer` sort de `jeux/serializers.py` (importé par `tournois.serializers`, donc dans la boucle) vers un
  module feuille `apps/jeux/fiche.py`, importé par `jeux.views` seul. Même nom de composant.

**Points** (`number | null`) : `null` si le tournoi ne compte pas ; `0` seulement si la lecture rend 0. Barème en vigueur
à la fin du tournoi (lot 1). Un camp masqué garde ses points. **Profil d'un joueur, ligne jouée par sa team**
(`team` non nul) : `null`, les points sont ceux de la team.

**Rangs** : toujours ceux du dernier relevé ; aucun relevé : rien. Jamais de catégorie **Jeunes** sur un profil ni dans
l'annuaire. Jeux actifs seulement, ordre du jeu puis Open, Féminin, Vétérans. Un jeu en équipe ne donne aucun rang à un
joueur, un jeu individuel aucun à une team.

**Annuaire** : `rang` = rang **Open** du jeu choisi, sinon `null`. `tri=rang` n'agit qu'avec un jeu valide (sinon tri par
défaut). `sens` absent : rang 1 d'abord ; `desc` : l'inverse ; sans rang toujours **en dernier** ; à égalité pseudo puis
`slug`, croissants dans les deux sens. `total`, `lettres` et filtres inchangés.

**Sélection** : rang du joueur dans (jeu de la sélection, catégorie de la sélection). `Effectif.rang` n'est **plus lu**
(la colonne et les services restent). Jeu en équipe : `null`. Joueur retenu, donc toute sélection Jeunes : `null`.

**Jeu** : `classement` = les dix premières lignes **Open** (rangs partagés : dix lignes, pas dix rangs), masque et forme
de la page `/classements` ; `circuits` = les circuits publiés du jeu, toutes saisons, dans l'ordre de l'annuaire. Sans
relevé, sans classé, jeu désactivé : listes vides.

**Tournoi** : `etapes` = une entrée par épreuve qui est l'étape d'un circuit **publié**, dans l'ordre des jeux.
`total` = étapes non annulées du circuit ; `ordre` = position parmi elles (pas la valeur stockée). Tournoi annulé : `[]`.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM ; services (`relever`, `creer_circuit`,
  `enregistrer_etapes`, `publier`) et fabriques. Jamais de code de production modifié pour un mauvais test (le signaler).
  100 % du code modifié couvert. Ni `retry` ni attente fixe. Commandes par `make` (et `git`).
- **Requêtes en lot, jamais par ligne** : chaque bloc a un test au même nombre de requêtes à petit et grand volume.
- `filterwarnings = error`, `mypy` strict, `ruff` avec `S`. Le schéma ne contient jamais le mot « mineur ».
- Clore une tâche : `make generate`, `make test-cible` des chemins touchés, `make check-generated`, `make typecheck`
  verts ; cocher ; un commit.
- **Tests de types du site** : les champs ajoutés, obligatoires au schéma, cassent le sens « type écrit → type servi ».
  Ce sens vise le type servi privé de ces champs (`Omit`, à la ligne près), avec un commentaire ; le lot 12 rétablit
  l'égalité. Les types, pages et démonstrations écrits à la main ne changent pas. Seul `selections.ts` dérive du schéma,
  et la forme des sélections ne change pas. Tout autre échec de `typecheck` hors du lot : le signaler.

## Points de revue

1. **Mineurs** : rang, top 10, étapes et tri ne nomment ni ne situent un non affichable ; aucun rang Jeunes sur un profil ;
   le tri de l'annuaire reste filtré sur `affichables()`.
2. **Sélection** : aucune valeur saisie ne sort, même sans relevé.
3. **Un seul calcul** : points, rang et masque viennent des lots 1, 4 et 5 ; la fiche, l'annuaire, la sélection et le top
   10 donnent le même rang.
4. **Cycles d'import** ; noms de composants OpenAPI sans conflit (`--fail-on-warn`).
5. **N+1** : palmarès, fil (20 tournois), top 10, circuits d'un jeu, annuaire.
6. Circuit non publié : ni nom ni `slug` nulle part.

Aucune interface : ni e2e ni contrôle visuel ici (lot 12, à 375, 768, 1024, 1440 et 1920 px).

---

### Tâche 1 : points au palmarès et aux résultats

**Fichiers :**
- Créer : `classements/blocs.py`, `classements/tests/test_blocs.py` (chemins sous `apps/api/apps/`)
- Modifier : `matchs/{palmares,resultats,serializers}.py`, `joueurs/serializers.py`, fichiers générés,
  `apps/web/src/api/{fiche-joueur,fiche-team,palmares,resultats,fiche-tournoi}.test.ts`
- Test : les tests de `matchs`, `joueurs`, `teams` qui comparent `LignePalmares` ou `PlaceFinale`

**Interfaces :**

```python
# classements/blocs.py
def points(epreuves: Collection[TournoiJeu]) -> dict[int, int]: ...   # inscription -> points ; requêtes constantes
```

Produit : `LignePalmares.points`, `PlaceFinale.points` (`int | None`, toujours présents) ; `Place` (palmares) et la ligne
de place des résultats gagnent `points` ; `places_triees` reçoit le dictionnaire, lu une fois pour toute la réponse (tout
le fil compris).

- [ ] **Étape 1** : tests, vus en échec.
  - `blocs.points` : officiel, homologué ×0,5 arrondi au supérieur, sept participants et non homologué → absent ; deux
    épreuves ; barème changé après la fin : anciennes valeurs ; mêmes requêtes pour 1 et 8 épreuves.
  - Résultats et fil : points par place, places partagées égales, camp masqué avec ses points et sans pseudo.
  - Palmarès : joueur seul → points ; aligné par une team → `null` ; la team → ses points ; bloc de fiche et page par 20.
  - Requêtes constantes (fil de 1 puis 20 lignes, palmarès de 1 puis 12 tournois) ; schéma : `required`, annulable.
  - `test_imports` (dans `test_blocs.py`, par `ast` sur `apps/**`) : hors de leur app, `classements` et `circuits` ne sont
    importés que par `lecture` et `blocs` (tests et `demo*.py` exceptés) ; aucun `serializers` en tête d'un `blocs.py`.
- [ ] **Étape 2** : implémenter, clore la tâche.
- [ ] **Étape 3** : commit `feat(classements): montre les points nationaux au palmarès et aux résultats`.

---

### Tâche 2 : rangs sur les fiches

**Fichiers :** modifier `classements/blocs.py`, `{joueurs,teams}/{lecture,serializers}.py`, fichiers générés,
`apps/web/src/api/{fiche-joueur,fiche-team}.test.ts` ; test `test_blocs.py`, `test_api_fiche.py` et `test_schema.py` des
deux apps.

**Interfaces :**

```python
# classements/blocs.py
@dataclass(frozen=True, kw_only=True)
class RangLu: jeu: Jeu; categorie: str; rang: int; points: int
def rangs(profil: Joueur | Team) -> list[RangLu]: ...                 # une requête après celle du relevé
```

Produit : composant `RangProfil` `{jeu: JeuCite, categorie, rang, points}` dans `joueurs/serializers.py` (réemployé par
les teams ; `categorie` en ligne par `oneOf`) ; `FicheJoueur.rangs`, `FicheTeam.rangs`.

- [ ] **Étape 1** : tests, vus en échec.
  - Aucun relevé → `[]` ; deux relevés : seul le dernier ; un résultat saisi depuis ne change rien.
  - Ordre sur deux jeux et trois catégories ; Jeunes et jeu désactivé absents.
  - Joueur d'une team classée en équipe : `rangs == []` ; la team : son rang.
  - Joueur non affichable : 404 inchangé ; fiche de team : aucun aligné nommé.
  - Fiches comparées en entier ; requêtes identiques avec 1 et 6 rangs.
- [ ] **Étape 2** : implémenter, clore la tâche.
- [ ] **Étape 3** : commit `feat(classements): donne le rang national sur les fiches`.

---

### Tâche 3 : rang et tri de l'annuaire

**Fichiers :** modifier `classements/blocs.py`, `joueurs/{lecture,serializers,views}.py`, fichiers générés,
`apps/web/src/api/annuaires.test.ts` ; test `test_blocs.py`, `joueurs/tests/{test_api_annuaire,test_schema}.py`.

**Interfaces :**

```python
# classements/blocs.py
def rang_open(jeu: Jeu) -> Expression: ...   # sous-requête sur OuterRef("pk") d'un joueur ; NULL sans relevé ou non classé
```

Produit : `LigneLue.rang`, `LigneJoueur.rang: int | None` ; `?tri=rang` (aide OpenAPI : « rang (avec un jeu), palmares,
tournois, sinon pseudo »).

- [ ] **Étape 1** : tests, vus en échec.
  - Sans jeu : `rang` partout `null`, `tri=rang` identique au défaut ; jeu inconnu : de même.
  - Avec jeu : ordres exacts avec et sans `sens=desc`, deux ex aequo, deux non classés en dernier dans les deux sens.
  - Rang égal à celui de la fiche ; Féminin et Jeunes sans effet ; jeu en équipe : tous `null`, ordre par pseudo.
  - Combiné à `lettre`, `q`, `departement`, `team` : mêmes `total` et `lettres` que sans `tri`.
  - Un masqué classé est absent ; les rangs des autres ne sont pas décalés.
  - 25 ex aequo sur deux pages sans doublon ; requêtes constantes.
- [ ] **Étape 2** : implémenter, clore la tâche.
- [ ] **Étape 3** : commit `feat(joueurs): montre et trie le rang national dans l'annuaire`.

---

### Tâche 4 : rang d'une sélection

**Fichiers :** modifier `classements/blocs.py`, `selections/{mineurs,serializers,views}.py` ; test `test_blocs.py`,
`selections/tests/{test_api_fiche,test_mineurs,test_etancheite,test_demo,test_requetes}.py`, `donnees.py` au besoin.

**Interfaces :**

```python
# classements/blocs.py
def rangs_selection(jeu: Jeu, categorie: str, joueurs: Collection[int]) -> dict[int, int]: ...   # {} si jeu.en_equipe
# selections/mineurs.py
def ligne(self, ligne: Effectif, *, rang: int | None = None, effectif_affichable: bool = False) -> LignePublique: ...
```

La vue lit les rangs une fois, dans l'instantané, et les passe au contexte. Forme JSON inchangée.

- [ ] **Étape 1** : tests, vus en échec.
  - Saisie 987 sans relevé → `rang is None`, « 987 » absent ; avec relevé : le rang du relevé, pas la saisie.
  - Catégorie : un rang Open ne sort pas sur la sélection Féminin ; jeu en équipe → `null`.
  - Retenu (mineur, masqué, Jeunes), même classé : `null`. `nombre_selections` reste la saisie.
  - `test_etancheite` et `test_mineurs` : le rang « témoin » vient désormais d'un relevé ; l'assertion d'absence reste.
  - `test_demo` : sans relevé, `rang` `null` ; après `relever`, le rang calculé ; sélections toujours saisies.
  - Requêtes constantes (1 puis 8 joueurs classés).
- [ ] **Étape 2** : implémenter, clore la tâche.
- [ ] **Étape 3** : commit `feat(selections): lit le rang au dernier relevé`.

---

### Tâche 5 : top 10 et circuits d'un jeu

**Fichiers :** créer `apps/api/apps/jeux/fiche.py`, `circuits/blocs.py`, `circuits/tests/test_blocs.py` ; modifier
`classements/blocs.py`, `jeux/{serializers,views}.py`, fichiers générés, `apps/web/src/api/fiche-jeu.test.ts` ; test
`jeux/tests/{test_api,test_schema,test_requetes}.py`.

**Interfaces :**

```python
# classements/blocs.py
DIX = 10
def champ_top() -> serializers.BaseSerializer: ...          # LigneClassementSerializer(many=True), import local
def top(jeu: Jeu, langue: Langue) -> list[dict[str, Any]]: ...
# circuits/blocs.py
def champ_circuits() -> serializers.BaseSerializer: ...     # LigneCircuitSerializer(many=True), import local
def circuits_du_jeu(jeu: Jeu, langue: Langue) -> list[dict[str, Any]]: ...
```

`jeux/fiche.py` appelle `champ_*()` à la définition de la classe et les deux lectures dans `to_representation` (la vue
sérialise déjà dans `instantane()`). Produit : `FicheJeu.classement`, `FicheJeu.circuits`.

- [ ] **Étape 1** : tests, vus en échec.
  - 12 classés → 10, égaux aux 10 premières lignes de `GET /classements?jeu=` ; rang 3 non affichable :
    `{"genre": "masque"}`, `dernier` nul, `retenus` vide, ni pseudo ni département dans le corps.
  - Catégories autres qu'Open absentes ; jeu en équipe : camps `team` ; sans relevé ou jeu désactivé : `[]`.
  - Circuits : publiés seuls, du jeu seul, lignes égales à celles de `GET /circuits?jeu=` ; `?langue=en`.
  - Requêtes identiques à 1 et 12 classés, 1 et 4 circuits ; schéma : composants `LigneClassement` et `LigneCircuit`
    uniques, `required` complété.
- [ ] **Étape 2** : implémenter, clore la tâche.
- [ ] **Étape 3** : commit `feat(jeux): montre le classement et les circuits sur la page d'un jeu`.

---

### Tâche 6 : étapes de circuit d'un tournoi

**Fichiers :** modifier `circuits/blocs.py`, `tournois/{fiche,serializers}.py`, fichiers générés,
`apps/web/src/api/fiche-tournoi.test.ts` ; test `circuits/tests/test_blocs.py`, `tournois/tests/{test_api_fiche,test_schema}.py`.

**Interfaces :**

```python
# circuits/blocs.py
@dataclass(frozen=True, kw_only=True)
class EtapeLue: circuit: Circuit; ordre: int; total: int
def etapes_du_tournoi(tournoi: Tournoi) -> list[EtapeLue]: ...   # requêtes constantes ; pas d'etape_de par épreuve
```

Produit : composant `EtapeCircuitTournoi` `{circuit: {slug, nom, langue}, ordre, total}` dans
`tournois/serializers.py` ; `FicheTournoi.etapes`. `nom` et `langue` : `langue_servie` du circuit.

- [ ] **Étape 1** : tests, vus en échec.
  - Sans circuit → `[]` ; étape 3 sur 6 ; finale ; étape sans tournoi comptée dans `total` ; étape annulée avant : ordre
    et total recalculés ; tournoi annulé → `[]`.
  - Deux jeux, deux circuits : deux entrées dans l'ordre des jeux ; circuit non publié absent (`slug` hors du corps).
  - `?langue=en`, anglais incomplet → `fr` ; requêtes identiques à une et deux épreuves étapes ; schéma.
- [ ] **Étape 2** : implémenter, clore la tâche.
- [ ] **Étape 3** : commit `feat(tournois): situe le tournoi dans son circuit`.

---

### Tâche 7 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/api apps/web/src"`.
- [ ] `make coverage-diff BASE=feature/circuits-classements` : 100 % du code modifié.
- [ ] `make check-generated`, `make migrations-check` (aucune migration).
- [ ] `make e2e-fixtures`, puis avec le jeton e2e `make e2e ARGS="tests/<nom>.spec.ts"` pour `jeu`, `joueur`, `joueurs`,
  `team`, `selection`, `tournoi` (inchangés ; un échec dû aux données servies se signale, il est au lot 12).
- [ ] Périmètre : `make devteam-perimetre LOT=6-api-blocs PLAN=docs/superpowers/plans/circuits-classements/6-api-blocs.md BASE=origin/feature/circuits-classements` ;
  attendu « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
