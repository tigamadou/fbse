# Politique de confidentialité 0.5 — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : publier la version 0.5, provisoire, de la seule politique de confidentialité, en français et en anglais,
sans toucher aux versions 0.1 à 0.4 ni aux trois autres documents.

**Architecture** : une version publiée est immuable (service et déclencheur en base). La 0.5 a ses deux fichiers,
`contenus/fr-0.5.md` et `en-0.5.md`, qui portent le document en entier. `demo.EDITIONS` gagne une édition d'un seul
document ; `charger()` ne change pas : `publier_texte` ne fait rien quand la version est déjà publiée à l'identique, donc
le chargement vaut pour une base neuve, en 0.1 à 0.4 ou déjà en 0.5. Ni modèle, ni migration, ni service, ni route ne
changent.

**Stack** : Django 6.1, pytest, PostgreSQL 18, Playwright.

**Spec** : `docs/superpowers/specs/2026-12-28-4a-tournois.md` (§ 6, § 12 et § 17 « Organisation du travail » ; elle fait
autorité). Règles des versions : `docs/superpowers/specs/2026-12-24-2c-pages-legales-404.md`. Plan de la mission
`tournois`, lot `10-confidentialite` sur 15. Critères du § 14 couverts : la part « `make poids` vert, `ci-ok` vert, 100 %
du code modifié couvert » ; aucun critère ne porte sur le texte lui-même.

## Exécution

- **Mission** : `tournois` · **Issue** : à compléter au lancement
- **Branche** : `feature/tournois-10-confidentialite` · **Base** : `feature/tournois` · **Profil** : complet
- **Dépendances** : aucune.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne, Conventional
  Commits en français, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon, aucun commit sans
  demande explicite. Jamais de commit sur `develop`, `main` ou `feature/tournois`, jamais de `--force`, jamais de
  `--no-verify`.

## Avancement

Statut : 🟡 en cours · Prochaine tâche : 3

- [x] **Tâche 1** Textes 0.5 en français et en anglais · `feature/tournois-10-confidentialite`
- [x] **Tâche 2** Édition 0.5 dans le chargement et test navigateur
- [ ] **Tâche 3** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours de
tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la prochaine étape.

## Fichiers du lot (exclusifs)

- `apps/api/apps/legal/**`
- `apps/web/e2e/tests/legal.spec.ts`
- `apps/web/e2e/tests/parcours-3c.spec.ts`
- `docs/superpowers/plans/tournois/10-confidentialite.md` (ce plan : Avancement)

## Fichiers en lecture seule

- `apps/api/apps/{actualites,noyau,joueurs,selections}/**` (`valider_blocs`, `donnees_demo`, règle des mineurs)
- `apps/web/e2e/outils/**`, `apps/web/e2e/playwright.config.ts`
- `apps/web/src/**`
- `docs/superpowers/specs/**` (dont `2026-12-24-2c-textes-legaux.md`, que `contenus/fr.md` copie à l'octet près)

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue** (jamais de modification de ces fichiers depuis ce lot).

`apps/web/e2e/tests/parcours-3c.spec.ts` (test « la confidentialité est en version 0.4 ») est à ce lot : la tâche 2 y remplace la
version attendue par 0.5, sans autre changement.

## Arbitrages de la relecture croisée

Rendus le 2026-12-28 ; ils l'emportent sur le reste du plan.

- `apps/web/e2e/tests/parcours-3c.spec.ts` est à ce lot, pour la seule version attendue (0.4 → 0.5).

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM ; données créées par les services ou les
  fabriques. Ne jamais modifier le code de production pour faire passer un test (le signaler). 100 % du code modifié
  couvert. Ni `retry` ni attente fixe. Commandes par `make` (et `git`).
- `pytest` tourne avec `filterwarnings = error` ; `mypy` est strict.
- `contenus/fr.md`, `en.md` et les fichiers `-0.2`, `-0.3`, `-0.4` ne changent **pas d'un octet**.
- Le texte ajouté est **exactement** celui de la tâche 1. Aucune phrase existante n'est réécrite : une phrase qui paraît
  fausse se signale.
- Aucune donnée réelle (dépôt public).
- Un test existant adapté doit prouver au moins autant qu'avant.
- La 0.4 reste en base, inchangée ; l'API et le site ne servent que la dernière version publiée.
- Le test navigateur complet est laissé à la CI ; en local, seuls les fichiers touchés sont joués.

## Points de revue

1. **Versions 0.1 à 0.4 intactes** : mêmes fichiers, mêmes lignes en base après le chargement.
2. **Un seul document** en 0.5 ; mentions légales et CGU restent en 0.1, protection des mineurs en 0.2.
3. **Texte** : entre la 0.4 et la 0.5, un point et un paragraphe ajoutés, rien d'autre, dans les deux langues.
4. **Mineurs** : la phrase reste vraie avec ce que fait la 4a (§ 6). Inscrit seul, un mineur est compté ; aligné par une
   team, il n'est ni nommé ni compté (aucun nombre d'alignés n'est publié). En 4a aucun accord n'est recueilli (5a) :
   aucun mineur n'est donc nommé. Rien n'est promis sur les brackets, les résultats ni le recueil de l'accord.
5. **Pas de contradiction** avec la page Protection des mineurs 0.2 (pas de profil public, compté sans être nommé sur la
   page de sa team, âge inconnu traité comme mineur).
6. **Relance** : base neuve ou en 0.1 à 0.4, puis une seconde fois sans rien changer.
7. **Date de mise à jour** : 28 décembre 2026 pour la 0.5 ; une date future est refusée par `publier_texte`.
8. **Contrôle visuel** de `/confidentialite` et `/en/confidentialite` à 375, 768, 1024, 1440 et 1920 px.

---

### Tâche 1 : textes 0.5 en français et en anglais

**Fichiers :**
- Créer : `apps/api/apps/legal/contenus/fr-0.5.md`, `apps/api/apps/legal/contenus/en-0.5.md`
- Test : `apps/api/apps/legal/tests/test_contenus.py`, `test_redaction.py`, `test_demo.py`

**Interfaces :**
- Consomme : `apps.legal.redaction.lire(source: str) -> list[Texte]` ; `textes(nom)` et `corps(texte, cle)` de
  `test_contenus.py`.
- Produit : deux fichiers d'un seul document chacun, la politique de confidentialité.

- [ ] **Étape 1** : dans `tests/test_contenus.py`, ajouter `CHANGEMENTS_0_5: dict[str, dict[str, str]]` (clés `point` et
  `paragraphe`, pour `fr` et `en`, avec les textes exacts ci-dessous) et
  `test_seules_les_modifications_de_la_0_5[fr|en]` : partir d'une copie de `textes(f"{langue}-0.4")[0]` ; dans
  `corps(..., "personnes-presentees")`, insérer le point dans `[1]["elements"]` par `points[-3:-3] = [...]` (après les
  joueurs de l'annuaire, avant les deux points des lieux) ; ajouter à la fin du corps
  `{"type": "paragraphe", "texte": [{"texte": paragraphe}]}` ; `assert textes(f"{langue}-0.5") == [attendu]`.
- [ ] **Étape 2** : ajouter `"fr-0.5"` au paramètre de `test_aucun_mot_perdu` et `"-0.5"` (id `0.5`) à celui de
  `test_anglais_fidele_a_la_structure`.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/legal`. Attendu : `FileNotFoundError` sur les fichiers 0.5, le reste
  vert.
- [ ] **Étape 4** : créer `contenus/fr-0.5.md` : l'en-tête ci-dessous, puis une copie à l'identique de `fr-0.4.md` à partir
  de `## Politique de confidentialité`, avec les deux ajouts.

```markdown
# Textes légaux provisoires, version 0.5 (spec 4a, § 12)

Statut : provisoires, **non relus par un juriste**. Version `0.5` de la seule politique de confidentialité, datée du 28
décembre 2026. Les versions précédentes restent dans `fr.md`, `fr-0.2.md`, `fr-0.3.md` et `fr-0.4.md`.
```

  1. « Personnes présentées sur le site » : un point juste avant « pour les lieux de l'annuaire, … » :

```markdown
- la participation des joueurs aux tournois et la team qui les aligne ;
```

  2. Même article, un paragraphe séparé par une ligne vide, après « … peut demander un retrait par le même formulaire. »
     et avant `### Qui reçoit vos données` :

```markdown
Dans un tournoi, un joueur mineur sans l'accord de son responsable légal n'est jamais nommé : inscrit en son nom, il est seulement compté ;
aligné par une team, il n'apparaît pas.
```

- [ ] **Étape 5** : créer `contenus/en-0.5.md` de la même façon, depuis `## Privacy policy` de `en-0.4.md`.

```markdown
# Provisional legal texts, version 0.5 (spec 4a, § 12) — English translation

For information only. The French version prevails.
```

  1. Avant « for venues in the directory, … » :

```markdown
- players' participation in tournaments and the team that fields them;
```

  2. Paragraphe ajouté, après « … may ask for removal through the same form. » :

```markdown
In a tournament, a minor player without the consent of their legal guardian is never named: when registered in their own name, they are only
counted; when fielded by a team, they do not appear.
```

- [ ] **Étape 6** : `make test-cible T=apps/api/apps/legal` vert ; `git diff --stat` ne montre aucun ancien fichier de
  `contenus/` ; cocher l'Avancement ; commit `feat(legal): rédige la version 0.5 de la politique de confidentialité`.

---

### Tâche 2 : édition 0.5 dans le chargement et test navigateur

**Fichiers :**
- Modifier : `apps/api/apps/legal/demo.py` (et `apps/web/e2e/tests/parcours-3c.spec.ts` **seulement** s'il figure dans les
  fichiers du lot)
- Test : `apps/api/apps/legal/tests/test_demo.py`, `apps/web/e2e/tests/legal.spec.ts`

**Interfaces :**
- Consomme : `contenus/fr-0.5.md`, `en-0.5.md` (tâche 1) ; `publier_texte(donnees: DonneesVersion) -> Version` ;
  `Edition(numero: str, mis_a_jour_le: date, suffixe: str, documents: tuple[str, ...])`.
- Produit : après `demo.charger()`, neuf versions publiées, dont `confidentialite` 0.5 du 2026-12-28.

- [ ] **Étape 1** : adapter `tests/test_demo.py`.
  - `PASSEES` (commentaire « avant la 0.5 ») : ajouter `("0.4", date(2026, 12, 27), "-0.4", ["confidentialite"])`.
  - `ATTENDUES` : ajouter `("confidentialite", "0.5", date(2026, 12, 28), True, True)` ;
    `DERNIERES["confidentialite"] = "0.5"`.
  - `test_charger` : la confidentialité attendue vient de `textes(f"{langue}-0.5")`.
  - `test_charger_sur_une_base_existante` : `editions` dans `[1, 2, 3, 4]`, id ajouté « base en 0.4 ».
  - `test_charger_deux_fois` : `len(avant) == 9`.
  - `test_texte_modifie_apres_publication` : cas ajouté `(4, "0.5")`.
- [ ] **Étape 2** : dans `legal.spec.ts`, `VERSIONS.confidentialite` devient `['0.5', '2026-12-28']`. Si
  `parcours-3c.spec.ts` est au lot : le titre du test et le texte attendu passent à « version 0.5 ».
- [ ] **Étape 3** : voir les échecs. `make test-cible T=apps/api/apps/legal` (confidentialité encore en 0.4), puis, avec
  le jeton e2e, `make e2e-fixtures` et `make e2e ARGS="tests/legal.spec.ts"` : échouent les tests « affiche le texte de
  l'API » de la confidentialité.
- [ ] **Étape 4** : dans `demo.py`, ajouter à la fin de `EDITIONS`
  `Edition("0.5", date(2026, 12, 28), "-0.5", (Version.Cle.CONFIDENTIALITE.value,))` et, dans le docstring, « puis les
  0.3, 0.4 et 0.5 de la politique de confidentialité ».
- [ ] **Étape 5** : `make test-cible T=apps/api/apps/legal`, `make e2e-fixtures` (la base du lot passe de 0.4 à 0.5),
  `make e2e ARGS="tests/legal.spec.ts"` : vert aux cinq largeurs. Relancer `make e2e-fixtures` : aucun refus. Cocher
  l'Avancement ; commit `feat(legal): publie la politique de confidentialité 0.5 au chargement`.

---

### Tâche 3 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make format`, puis `make lint` et `make typecheck` verts.
- [ ] Tests ciblés du lot : `make test-cible T=apps/api/apps/legal`.
- [ ] `make coverage-diff BASE=feature/tournois` : 100 % du code modifié.
- [ ] `make check-generated` et `make migrations-check` : aucun écart attendu.
- [ ] `make poids` vert, plafonds inchangés.
- [ ] Avec le jeton e2e : `make e2e-fixtures`, `make e2e ARGS="tests/legal.spec.ts"` vert, et
  `make e2e ARGS="tests/parcours-3c.spec.ts"` s'il est au lot.
- [ ] Contrôle visuel : captures `legal-confidentialite-{fr,en}-{375,768,1024,1440,1920}.png` (dossier
  `resultats/captures`) : point et paragraphe présents, aucun débordement.
- [ ] Périmètre :
  `make devteam-perimetre LOT=10-confidentialite PLAN=docs/superpowers/plans/tournois/10-confidentialite.md BASE=origin/feature/tournois` ;
  attendu : « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée, jamais le plan modifié pour la faire
  disparaître).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler (dont le
  point de revue 4, pour la relecture du § 12 par le porteur).
