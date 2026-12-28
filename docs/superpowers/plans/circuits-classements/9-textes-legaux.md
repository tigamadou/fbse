# Confidentialité et Protection des mineurs 0.7 — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : publier la version 0.7, provisoire, de la politique de confidentialité et de la page Protection des
mineurs, en français et en anglais (classements, circuits, relevés), sans toucher aux versions précédentes ni aux deux
autres documents.

**Architecture** : une version publiée est immuable. La 0.7 a ses deux fichiers, `contenus/fr-0.7.md` et `en-0.7.md`, qui
portent les deux documents en entier (confidentialité d'abord, mineurs ensuite), repris de la 0.6. `demo.EDITIONS` gagne
une édition de deux documents ; `charger()` ne change pas. Ni modèle, ni migration, ni service, ni route. `legal.spec.ts`
reste le **seul** test navigateur qui écrit un numéro de version.

**Stack** : Django 6.1, pytest, PostgreSQL 18, Playwright.

**Spec** : `docs/superpowers/specs/2026-12-28-4c-circuits-classements.md` (§ 5, § 7, § 10 et § 15 « Organisation du
travail » ; elle fait autorité). Règles des versions : `docs/superpowers/specs/2026-12-24-2c-pages-legales-404.md`. Plan de
la mission `circuits-classements`, lot `9-textes-legaux` sur 13. Critères du § 12 couverts : la part « français et
anglais, `make poids` vert, `ci-ok` vert, 100 % du code modifié couvert » ; aucun critère ne porte sur le texte.

## Exécution

- **Mission** : `circuits-classements` · **Issue** : à compléter au lancement
- **Branche** : `feature/circuits-classements-9-textes-legaux` · **Base** : `feature/circuits-classements` · **Profil** : complet
- **Dépendances** (à fusionner avant) : aucune.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne, Conventional
  Commits en français, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon, aucun commit sans
  demande explicite. Jamais de commit sur `develop`, `main` ou `feature/circuits-classements`, jamais de `--force`, jamais
  de `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Textes 0.7 en français et en anglais · `feature/circuits-classements-9-textes-legaux`
- [ ] **Tâche 2** Édition 0.7 dans le chargement et `legal.spec.ts`
- [ ] **Tâche 3** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours de
tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la prochaine étape.

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Confidentialité et page des mineurs en 0.7. Le retrait passe par la commande `anonymiser_classement` (lot 1) jusqu'à la 6b : le texte promet le retrait des relevés nationaux, rien de plus.

## Fichiers du lot (exclusifs)

Règle commune des nouveaux composants : sans objet, ce lot n'en crée aucun.

- `apps/api/apps/legal/**`
- `apps/web/e2e/tests/legal.spec.ts`
- `docs/superpowers/plans/circuits-classements/9-textes-legaux.md` (ce plan : Avancement)

## Fichiers en lecture seule

- `apps/api/apps/{actualites,noyau,joueurs,selections}/**`
- `apps/web/e2e/outils/**`, `apps/web/e2e/playwright.config.ts`, les autres tests de `apps/web/e2e/tests/`
- `apps/web/src/**`, `docs/superpowers/specs/**`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM ; données créées par les services ou les
  fabriques. Ne jamais modifier le code de production pour faire passer un test (le signaler). 100 % du code modifié
  couvert. Ni `retry` ni attente fixe. Commandes par `make` (et `git`).
- `pytest` tourne avec `filterwarnings = error` ; `mypy` est strict.
- Les fichiers existants de `contenus/` (0.1 à 0.6) ne changent **pas d'un octet**.
- Le texte ajouté est **exactement** celui de la tâche 1. Aucune phrase existante n'est réécrite : une phrase qui paraît
  fausse se signale.
- Aucune donnée réelle (dépôt public). Le test navigateur complet est laissé à la CI.

## À vérifier au lancement

Livré par la 4b (`plans/brackets-matchs/11-textes-legaux.md`), pas encore codé à l'écriture de ce plan :

- `apps/api/apps/legal/contenus/fr-0.6.md`, `en-0.6.md` (confidentialité puis mineurs)
- le point « les résultats de leurs matchs et leur palmarès ; » / « the results of their matches and their honours; »
- `demo.EDITIONS` finit par `Edition("0.6", date(2026, 12, 28), "-0.6", (CONFIDENTIALITE, MINEURS))` ; 11 versions après `charger()`
- `tests/test_contenus.py` : `CHANGEMENTS_0_6` ; `tests/test_demo.py` : `PASSEES`, `ATTENDUES`, `DERNIERES`
- `git grep -nE "version [0-9]+\.[0-9]|'0\.[0-9]+'" -- apps/web/e2e/tests` : seul `legal.spec.ts` (hors `demo/`) ; sinon le signaler
- Aucune autre mission n'a publié de 0.7 (sinon prendre le numéro libre suivant, partout)

Livré par cette mission (autres lots), à relire avant la PR finale car le texte le promet :

- `classements.services` (ou modèle) : `anonymiser(joueur)` ; relevés ni modifiés ni supprimés autrement (lot 1)
- après `anonymiser`, le rang et les points restent, le camp est servi `{ genre: 'masque' }` (lots 1 et 4)
- CSV des classements et des circuits : mêmes informations que la page, lignes masquées comprises (lots 4 et 5)
- camp masqué : ni département, ni team, ni évolution, ni détail ; absent du filtre par département (lot 4)
- libellé « Joueur non affiché » / « Player not shown » (lot 7)

## Points de revue

1. **Versions 0.1 à 0.6 intactes** : mêmes fichiers, mêmes lignes en base après le chargement.
2. **Deux documents** en 0.7 ; mentions légales et CGU restent en 0.1.
3. **Retrait du pseudo** : le texte ne parle que des relevés des classements nationaux. Il ne promet ni effacement des
   pages de tournoi ou de circuit, ni bouton, ni effet sur un fichier déjà téléchargé. Aucun écran ni commande n'est
   prévu pour appeler `anonymiser` avant la 6b : la demande passe par le formulaire et demande une intervention
   technique. Le signaler dans la PR.
4. **Conservation** : « sans suppression automatique » ; aucune durée inventée.
5. **Mineurs** : rien n'est dit du recueil de l'accord (5a). La phrase 0.2 « ni son classement » vise les pages des
   équipes nationales : si le lot 6 y montre le rang d'un mineur sans accord, c'est une fuite à signaler.
6. **Export** : si le lot 4 ou 5 livre un CSV qui montre plus que la page, le texte est faux : le signaler.
7. **Relance** : base neuve ou en 0.6, puis une seconde fois sans rien changer.
8. **Contrôle visuel** des quatre adresses (FR et EN) à 375, 768, 1024, 1440 et 1920 px.

---

### Tâche 1 : textes 0.7 en français et en anglais

**Fichiers :**
- Créer : `apps/api/apps/legal/contenus/fr-0.7.md`, `en-0.7.md`
- Test : `apps/api/apps/legal/tests/test_contenus.py`, `test_redaction.py`

**Interfaces :**
- Consomme : `apps.legal.redaction.lire(source: str) -> list[Texte]` ; `textes(nom)` et `corps(texte, cle)`.
- Produit : deux fichiers de deux documents, dans l'ordre confidentialité, protection des mineurs.

- [ ] **Étape 1** : dans `test_contenus.py`, ajouter `CHANGEMENTS_0_7: dict[str, dict[str, str]]` (clés `point`,
  `releves`, `conservation`, `mineurs`, textes exacts ci-dessous) et `test_seules_les_modifications_de_la_0_7[fr|en]` :
  partir d'une copie de `textes(f"{langue}-0.6")`, puis
  - confidentialité, `personnes-presentees` : insérer `point` dans la liste **juste après** le point des résultats de
    matchs (repéré par son texte) ; ajouter en fin de corps le paragraphe `releves` ;
  - confidentialité, `duree-de-conservation` : ajouter `conservation` à la fin de la liste ;
  - mineurs, `ce-que-le-site-publie` : ajouter en fin de corps le paragraphe `mineurs` ;
  - `assert textes(f"{langue}-0.7") == attendu`.
- [ ] **Étape 2** : ajouter `"fr-0.7"` au paramètre de `test_aucun_mot_perdu` et `"-0.7"` (id `0.7`) à celui de
  `test_anglais_fidele_a_la_structure`.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/legal`. Attendu : `FileNotFoundError` sur les fichiers 0.7, le reste
  vert.
- [ ] **Étape 4** : créer `contenus/fr-0.7.md` : l'en-tête ci-dessous, puis les deux documents de `fr-0.6.md` à
  l'identique, avec les quatre ajouts.

```markdown
# Textes légaux provisoires, version 0.7 (spec 4c, § 10)

Statut : provisoires, **non relus par un juriste**. Version `0.7` de la politique de confidentialité et de la page
Protection des mineurs, datée du 28 décembre 2026. Les versions précédentes restent dans les autres fichiers.
```

  1. « Personnes présentées sur le site », juste après « les résultats de leurs matchs et leur palmarès ; » :

```markdown
- leur rang et leurs points dans les classements nationaux et les circuits ;
```

  2. Même article, dernier paragraphe (séparé par une ligne vide) :

```markdown
Les classements et les circuits peuvent être téléchargés dans un fichier, avec les mêmes informations que les pages. Les relevés des classements
nationaux sont gardés comme archives sportives. Un joueur peut demander, par le [formulaire de contact](/contact), que son pseudo soit retiré de
ces relevés : son rang et ses points y restent, sans nom. Ce retrait ne modifie pas les fichiers déjà téléchargés.
```

  3. « Durée de conservation », dernier point de la liste :

```markdown
- Relevés des classements nationaux : gardés comme archives sportives, sans suppression automatique.
```

  4. Protection des mineurs, « Ce que le site publie », dernier paragraphe, avant `### En cas de doute` :

```markdown
Dans un classement ou un circuit, un joueur mineur dont le responsable légal n'a pas donné son accord garde son rang et ses points sous la
mention « Joueur non affiché », sans département, team, évolution ni détail de ses résultats, y compris dans le fichier téléchargé. Il n'apparaît
pas quand un classement est filtré par département.
```

- [ ] **Étape 5** : créer `contenus/en-0.7.md` de la même façon, depuis `en-0.6.md`.

```markdown
# Provisional legal texts, version 0.7 (spec 4c, § 10) — English translation

For information only. The French version prevails.
```

  1. Juste après « the results of their matches and their honours; » :

```markdown
- their rank and points in the national rankings and the circuits;
```

  2. Dernier paragraphe de « People featured on the site » (titre tel qu'en 0.6) :

```markdown
Rankings and circuits can be downloaded as a file, with the same information as the pages. Snapshots of the national rankings are kept as sporting
archives. A player may ask, through the [contact form](/contact), for their gamer tag to be removed from these snapshots: their rank and points
remain, without a name. This removal does not change files already downloaded.
```

  3. Dernier point de la liste de conservation :

```markdown
- National ranking snapshots: kept as sporting archives, with no automatic deletion.
```

  4. Dernier paragraphe de « What the site publishes » :

```markdown
In a ranking or a circuit, a minor player whose legal guardian has not given consent keeps their rank and points under the label “Player not
shown”, with no department, team, change in rank or result details, including in the downloaded file. They do not appear when a ranking is
filtered by department.
```

- [ ] **Étape 6** : `make test-cible T=apps/api/apps/legal` vert ; `git status` ne montre aucun ancien fichier de
  `contenus/` modifié ; cocher ; commit `feat(legal): rédige la version 0.7 de la confidentialité et de la protection des mineurs`.

---

### Tâche 2 : édition 0.7 dans le chargement et `legal.spec.ts`

**Fichiers :**
- Modifier : `apps/api/apps/legal/demo.py`
- Test : `apps/api/apps/legal/tests/test_demo.py`, `apps/web/e2e/tests/legal.spec.ts`

**Interfaces :**
- Consomme : les fichiers de la tâche 1 ; `Edition(numero, mis_a_jour_le, suffixe, documents)` ; `publier_texte`.
- Produit : après `demo.charger()`, treize versions publiées, dont `confidentialite` et `protection-des-mineurs` 0.7 du
  2026-12-28.

- [ ] **Étape 1** : adapter `test_demo.py`.
  - `PASSEES` (« avant la 0.7 ») : ajouter la 0.6 (`-0.6`, les deux documents).
  - `ATTENDUES` : ajouter la 0.7 des deux documents ; `DERNIERES` : `"0.7"` pour les deux.
  - `test_charger` : textes attendus de `textes(f"{langue}-0.7")`.
  - `test_charger_sur_une_base_existante` : `editions` de 1 à 6, id ajouté « base en 0.6 ».
  - `test_charger_deux_fois` : `len(avant) == 13`.
  - `test_texte_modifie_apres_publication` : cas `(6, "0.7", "confidentialite")` et `(6, "0.7", "protection-des-mineurs")`.
- [ ] **Étape 2** : dans `legal.spec.ts`, `VERSIONS.confidentialite` et `VERSIONS['protection-des-mineurs']` deviennent
  `['0.7', '2026-12-28']`.
- [ ] **Étape 3** : voir les échecs. `make test-cible T=apps/api/apps/legal`, puis, avec le jeton e2e,
  `make e2e-fixtures` et `make e2e ARGS="tests/legal.spec.ts"` (documents encore en 0.6).
- [ ] **Étape 4** : dans `demo.py`, ajouter à la fin de `EDITIONS`
  `Edition("0.7", date(2026, 12, 28), "-0.7", (Version.Cle.CONFIDENTIALITE.value, Version.Cle.MINEURS.value))` et mettre
  le docstring à jour.
- [ ] **Étape 5** : `make test-cible T=apps/api/apps/legal`, `make e2e-fixtures`, `make e2e ARGS="tests/legal.spec.ts"`
  verts ; relancer `make e2e-fixtures` : aucun refus. Cocher ; commit `feat(legal): publie la version 0.7 au chargement`.

---

### Tâche 3 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make format`, puis `make lint` et `make typecheck` verts.
- [ ] `make test-cible T=apps/api/apps/legal`.
- [ ] `make coverage-diff BASE=feature/circuits-classements` : 100 % du code modifié.
- [ ] `make check-generated` et `make migrations-check` : aucun écart attendu.
- [ ] `make poids` vert, plafonds inchangés.
- [ ] Avec le jeton e2e : `make e2e-fixtures`, puis `make e2e ARGS="tests/legal.spec.ts"`.
- [ ] Contrôle visuel : captures `legal-{confidentialite,protection-des-mineurs}-{fr,en}-{375,768,1024,1440,1920}.png` :
  ajouts présents, aucun débordement.
- [ ] Périmètre :
  `make devteam-perimetre LOT=9-textes-legaux PLAN=docs/superpowers/plans/circuits-classements/9-textes-legaux.md BASE=origin/feature/circuits-classements` ;
  attendu : « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
