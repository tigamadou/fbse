# Confidentialité et Protection des mineurs 0.6 — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : publier la version 0.6, provisoire, de la politique de confidentialité et de la page Protection des
mineurs, en français et en anglais, sans toucher aux versions précédentes ni aux deux autres documents.

**Architecture** : une version publiée est immuable. La 0.6 a ses deux fichiers, `contenus/fr-0.6.md` et `en-0.6.md`, qui
portent les deux documents en entier (confidentialité d'abord, mineurs ensuite). `demo.EDITIONS` gagne une édition de deux
documents ; `charger()` ne change pas. La page des mineurs passe de 0.2 à 0.6 : les numéros suivent la suite des éditions.
Ni modèle, ni migration, ni service, ni route ne changent. Côté navigateur, `legal.spec.ts` reste le **seul** test qui
écrit un numéro de version ; les parcours le lisent dans l'API.

**Stack** : Django 6.1, pytest, PostgreSQL 18, Playwright.

**Spec** : `docs/superpowers/specs/2026-12-28-4b-brackets-matchs.md` (§ 7, § 11 et § 16 « Organisation du travail » ; elle
fait autorité). Règles des versions : `docs/superpowers/specs/2026-12-24-2c-pages-legales-404.md`. Plan de la mission
`brackets-matchs`, lot `11-textes-legaux` sur 16. Critères du § 13 couverts : la part « `make poids` vert, `ci-ok` vert,
100 % du code modifié couvert » ; aucun critère ne porte sur le texte.

## Exécution

- **Mission** : `brackets-matchs` · **Issue** : à compléter au lancement
- **Branche** : `feature/brackets-matchs-11-textes-legaux` · **Base** : `feature/brackets-matchs` · **Profil** : complet
- **Dépendances** (à fusionner avant) : aucune.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne, Conventional
  Commits en français, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon, aucun commit sans
  demande explicite. Jamais de commit sur `develop`, `main` ou `feature/brackets-matchs`, jamais de `--force`, jamais de
  `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Textes 0.6 en français et en anglais · `feature/brackets-matchs-11-textes-legaux`
- [ ] **Tâche 2** Édition 0.6 dans le chargement et `legal.spec.ts`
- [ ] **Tâche 3** Parcours indépendants du numéro de version
- [ ] **Tâche 4** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours de
tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la prochaine étape.

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Version `0.6` pour la confidentialité et pour la page des mineurs.
- `parcours-3c.spec.ts` et `parcours-4a.spec.ts` sont à ce lot : plus aucun numéro de version hors de `legal.spec.ts`. Le lot 3 vient après.

## Fichiers du lot (exclusifs)

- `apps/api/apps/legal/**`
- `apps/web/e2e/tests/legal.spec.ts`
- `apps/web/e2e/tests/parcours-4a.spec.ts` (le seul test de la version de la confidentialité)
- `docs/superpowers/plans/brackets-matchs/11-textes-legaux.md` (ce plan : Avancement)

Règle commune des nouveaux composants : sans objet, ce lot n'en crée aucun.
- `apps/web/e2e/tests/parcours-3c.spec.ts`

## Fichiers en lecture seule

- `apps/api/apps/{actualites,noyau,joueurs,selections}/**`
- `apps/web/e2e/outils/**`, `apps/web/e2e/playwright.config.ts`, les autres tests de `apps/web/e2e/tests/`
- `apps/web/src/**`
- `docs/superpowers/specs/**`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

`apps/web/e2e/tests/parcours-3c.spec.ts` porte aussi un numéro de version et casse avec la 0.6. Le § 16 ne le donne pas à
ce lot : la tâche 3 ne le modifie que si le coordinateur l'a ajouté ci-dessus avant le lancement.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM ; données créées par les services ou les
  fabriques. Ne jamais modifier le code de production pour faire passer un test (le signaler). 100 % du code modifié
  couvert. Ni `retry` ni attente fixe. Commandes par `make` (et `git`).
- `pytest` tourne avec `filterwarnings = error` ; `mypy` est strict.
- Les fichiers existants de `contenus/` (0.1 à 0.5) ne changent **pas d'un octet**.
- Le texte ajouté est **exactement** celui de la tâche 1. Aucune phrase existante n'est réécrite : une phrase qui paraît
  fausse se signale.
- Aucune donnée réelle (dépôt public).
- Un test existant adapté doit prouver au moins autant qu'avant.
- Le test navigateur complet est laissé à la CI ; en local, seuls les fichiers touchés sont joués.

## À vérifier au lancement

Livrés par la 4a, pas encore codés à l'écriture de ce plan :

- `apps/api/apps/legal/contenus/fr-0.5.md`, `en-0.5.md` ; le point « la participation des joueurs aux tournois où ils sont inscrits en leur nom ; » / « players' participation in tournaments they enter in their own name; » (texte corrigé le 2026-12-30) et le paragraphe « Dans un tournoi, la composition des teams n'est pas publiée. »
- `demo.EDITIONS` finit par `Edition("0.5", date(2026, 12, 28), "-0.5", (CONFIDENTIALITE,))` ; la page des mineurs est toujours en 0.2
- `tests/test_contenus.py` : `CHANGEMENTS_0_5`, `test_seules_les_modifications_de_la_0_5`
- `tests/test_demo.py` : `PASSEES`, `ATTENDUES`, `DERNIERES`, `publier_les_editions`, 9 versions après `charger()`
- `apps/web/e2e/tests/parcours-4a.spec.ts` : test « confidentialité » (version 0.5 en FR et EN)
- `apps/web/e2e/tests/parcours-3c.spec.ts` : « la confidentialité est en version 0.5 »
- Aucune autre mission n'a publié de 0.6 entre-temps (sinon prendre le numéro libre suivant, partout)

## Points de revue

1. **Versions 0.1 à 0.5 intactes** : mêmes fichiers, mêmes lignes en base après le chargement.
2. **Deux documents** en 0.6 ; mentions légales et CGU restent en 0.1.
3. **Texte** : confidentialité, un point ajouté ; mineurs, un paragraphe ajouté ; rien d'autre, dans les deux langues.
   La page 0.6 des mineurs part bien de la 0.2, sa dernière version.
4. **Mineurs** : la phrase promet « Joueur non affiché » dans les tableaux ; le § 7 le garantit (lots 4 et 7). Si la base
   recueille déjà un accord ou si un autre texte est servi par l'API, le signaler. En anglais, « Player not shown » doit
   être le libellé exact de l'interface (lots 7 et 9).
5. **Pas de contradiction** avec le paragraphe de la 0.5 (composition jamais publiée ; team non montrée et mineur jamais nommés, seulement comptés) ni avec la page des
   mineurs (pas de profil, compté sans être nommé) : un mineur n'a aucun palmarès publié sous son nom.
6. **Relance** : base neuve ou en 0.5, puis une seconde fois sans rien changer.
7. **Date** : 28 décembre 2026 ; une date future est refusée par `publier_texte`.
8. **Parcours** : lire la version dans l'API ne doit pas rendre le test vide (minimum exigé, texte de la mission vérifié).
9. **Contrôle visuel** des quatre adresses (FR et EN) à 375, 768, 1024, 1440 et 1920 px.

---

### Tâche 1 : textes 0.6 en français et en anglais

**Fichiers :**
- Créer : `apps/api/apps/legal/contenus/fr-0.6.md`, `en-0.6.md`
- Test : `apps/api/apps/legal/tests/test_contenus.py`, `test_redaction.py`

**Interfaces :**
- Consomme : `apps.legal.redaction.lire(source: str) -> list[Texte]` ; `textes(nom)` et `corps(texte, cle)` de
  `test_contenus.py`.
- Produit : deux fichiers de deux documents, dans l'ordre confidentialité, protection des mineurs.

- [ ] **Étape 1** : dans `test_contenus.py`, ajouter `CHANGEMENTS_0_6: dict[str, dict[str, str]]` (clés `point` et
  `mineurs`, textes exacts ci-dessous) et `test_seules_les_modifications_de_la_0_6[fr|en]` :
  - confidentialité : copie de `textes(f"{langue}-0.5")[0]` ; dans `corps(..., "personnes-presentees")[1]["elements"]`,
    insérer `[{"texte": point}]` **juste après** le point des tournois de la 0.5 (repéré par son texte, pas par un indice) ;
  - mineurs : copie de `textes(f"{langue}-0.2")[1]` ; ajouter à la fin de `corps(..., "ce-que-le-site-publie")`
    `{"type": "paragraphe", "texte": [{"texte": mineurs}]}` ;
  - `assert textes(f"{langue}-0.6") == [confidentialite, mineurs_attendus]`.
- [ ] **Étape 2** : ajouter `"fr-0.6"` au paramètre de `test_aucun_mot_perdu` et `"-0.6"` (id `0.6`) à celui de
  `test_anglais_fidele_a_la_structure`.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/legal`. Attendu : `FileNotFoundError` sur les fichiers 0.6, le reste
  vert.
- [ ] **Étape 4** : créer `contenus/fr-0.6.md` : l'en-tête ci-dessous, puis, à l'identique, le document
  `## Politique de confidentialité` de `fr-0.5.md`, puis le document `## Protection des mineurs` de `fr-0.2.md`, avec les
  deux ajouts.

```markdown
# Textes légaux provisoires, version 0.6 (spec 4b, § 11)

Statut : provisoires, **non relus par un juriste**. Version `0.6` de la politique de confidentialité et de la page
Protection des mineurs, datée du 28 décembre 2026. Les versions précédentes restent dans les autres fichiers.
```

  1. « Personnes présentées sur le site », juste après « la participation des joueurs aux tournois où ils sont
     inscrits en leur nom ; » :

```markdown
- les résultats de leurs matchs et leur palmarès ;
```

  2. Protection des mineurs, « Ce que le site publie », paragraphe ajouté en dernier, avant `### En cas de doute` :

```markdown
Dans un tableau de tournoi, un joueur mineur dont le responsable légal n'a pas donné son accord apparaît comme « Joueur non affiché ».
```

- [ ] **Étape 5** : créer `contenus/en-0.6.md` de la même façon (`## Privacy policy` de `en-0.5.md`,
  `## Protection of minors` de `en-0.2.md`).

```markdown
# Provisional legal texts, version 0.6 (spec 4b, § 11) — English translation

For information only. The French version prevails.
```

  1. Juste après « players' participation in tournaments they enter in their own name; » :

```markdown
- the results of their matches and their honours;
```

  2. Dernier paragraphe de « What the site publishes » :

```markdown
In a tournament bracket, a minor player whose legal guardian has not given consent appears as “Player not shown”.
```

- [ ] **Étape 6** : `make test-cible T=apps/api/apps/legal` vert ; `git status` ne montre aucun ancien fichier de
  `contenus/` modifié ; cocher ; commit `feat(legal): rédige la version 0.6 de la confidentialité et de la protection des mineurs`.

---

### Tâche 2 : édition 0.6 dans le chargement et `legal.spec.ts`

**Fichiers :**
- Modifier : `apps/api/apps/legal/demo.py`
- Test : `apps/api/apps/legal/tests/test_demo.py`, `apps/web/e2e/tests/legal.spec.ts`

**Interfaces :**
- Consomme : les fichiers de la tâche 1 ; `Edition(numero, mis_a_jour_le, suffixe, documents)` ;
  `publier_texte(donnees: DonneesVersion) -> Version`.
- Produit : après `demo.charger()`, onze versions publiées, dont `confidentialite` et `protection-des-mineurs` 0.6 du
  2026-12-28.

- [ ] **Étape 1** : adapter `test_demo.py`.
  - `PASSEES` (« avant la 0.6 ») : ajouter `("0.5", date(2026, 12, 28), "-0.5", ["confidentialite"])`.
  - `ATTENDUES` : ajouter la 0.6 des deux documents (`NOUVEAUX`) ; `DERNIERES` : `"0.6"` pour les deux.
  - `test_charger` : leurs textes attendus viennent de `textes(f"{langue}-0.6")`.
  - `test_charger_sur_une_base_existante` : `editions` dans `[1, 2, 3, 4, 5]`, id ajouté « base en 0.5 ».
  - `test_charger_deux_fois` : `len(avant) == 11`.
  - `test_texte_modifie_apres_publication` : paramètre `document` ajouté ; cas `(5, "0.6", "confidentialite")` et
    `(5, "0.6", "protection-des-mineurs")`, message attendu au nom du document.
- [ ] **Étape 2** : dans `legal.spec.ts`, `VERSIONS.confidentialite` et `VERSIONS['protection-des-mineurs']` deviennent
  `['0.6', '2026-12-28']`.
- [ ] **Étape 3** : voir les échecs. `make test-cible T=apps/api/apps/legal`, puis, avec le jeton e2e,
  `make e2e-fixtures` et `make e2e ARGS="tests/legal.spec.ts"` (les deux documents encore en 0.5 et 0.2).
- [ ] **Étape 4** : dans `demo.py`, ajouter à la fin de `EDITIONS`
  `Edition("0.6", date(2026, 12, 28), "-0.6", (Version.Cle.CONFIDENTIALITE.value, Version.Cle.MINEURS.value))` et mettre
  le docstring à jour.
- [ ] **Étape 5** : `make test-cible T=apps/api/apps/legal`, `make e2e-fixtures`, `make e2e ARGS="tests/legal.spec.ts"`
  verts ; relancer `make e2e-fixtures` : aucun refus. Cocher ; commit
  `feat(legal): publie la version 0.6 au chargement`.

---

### Tâche 3 : parcours indépendants du numéro de version

**Fichiers :**
- Modifier : `apps/web/e2e/tests/parcours-4a.spec.ts` (et `parcours-3c.spec.ts` **seulement** s'il est au lot)

**Interfaces :**
- Consomme : `GET /api/v1/legal/confidentialite?langue=<fr|en>` → `{ numero, articles: [{ cle, corps }] }` ; la classe
  `.c-legal-layout__numero-version`.
- Produit : aucun numéro de version exact hors de `legal.spec.ts`.

- [ ] **Étape 1** : recenser par `git grep -nE "version [0-9]+\.[0-9]|'0\.[0-9]+'" -- apps/web/e2e`. Attendu :
  `legal.spec.ts`, `parcours-3c.spec.ts`, `parcours-4a.spec.ts`. Tout autre fichier se signale.
- [ ] **Étape 2** : avec la 0.6 chargée, `make e2e ARGS="tests/parcours-4a.spec.ts"` : le test « confidentialité » échoue
  (0.5 attendu).
- [ ] **Étape 3** : réécrire ce test, en `/` et `/en` :
  - titre sans numéro : « la confidentialité publiée parle des tournois » (parcours-3c : « … parle des lieux ») ;
  - `numero` lu dans l'API ; la page affiche `version ${numero}` ;
  - minimum : le couple `numero.split('.').map(Number)` est au moins `[0, 5]` (parcours-3c : `[0, 4]`) ;
  - texte : la page contient « la participation des joueurs aux tournois » / « players' participation in tournaments »
    (parcours-3c : « pour les lieux de l'annuaire » / « for venues in the directory »).
  Le contrôle reste local au fichier : `e2e/outils/` n'est pas à ce lot.
- [ ] **Étape 4** : `make e2e ARGS="tests/parcours-4a.spec.ts"` (et `tests/parcours-3c.spec.ts`) vert ; l'étape 1 ne sort
  plus que `legal.spec.ts` (plus `parcours-3c.spec.ts` s'il n'est pas au lot : le signaler dans l'issue, la PR sera rouge
  sur ce test). Cocher ; commit `test(web): lit la version de la confidentialité dans l'API`.

---

### Tâche 4 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make format`, puis `make lint` et `make typecheck` verts.
- [ ] `make test-cible T=apps/api/apps/legal`.
- [ ] `make coverage-diff BASE=feature/brackets-matchs` : 100 % du code modifié.
- [ ] `make check-generated` et `make migrations-check` : aucun écart attendu.
- [ ] `make poids` vert, plafonds inchangés.
- [ ] Avec le jeton e2e : `make e2e-fixtures`, puis `make e2e` sur `tests/legal.spec.ts`, `tests/parcours-4a.spec.ts` et
  `tests/parcours-3c.spec.ts`.
- [ ] Contrôle visuel : captures `legal-{confidentialite,protection-des-mineurs}-{fr,en}-{375,768,1024,1440,1920}.png`
  (`resultats/captures`) : ajouts présents, aucun débordement.
- [ ] Périmètre :
  `make devteam-perimetre LOT=11-textes-legaux PLAN=docs/superpowers/plans/brackets-matchs/11-textes-legaux.md BASE=origin/feature/brackets-matchs` ;
  attendu : « Périmètre OK » (jamais le plan modifié pour faire disparaître une ligne `HORS PÉRIMÈTRE`).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
