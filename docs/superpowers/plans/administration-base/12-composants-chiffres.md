# Lot 12 — Composants des chiffres : graphiques, tuiles, période, activité — Plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche, tests d'abord.

**Objectif** : les composants du tableau de bord (lot 9).

**Architecture** : composants **serveur** à propriétés, utilisables sans JavaScript, sans lecture, sans droit ni calcul
métier : ils n'affichent que ce qu'ils reçoivent. Le tableau des compétitions emploie `AdminList` (6a), sans composant
neuf.

**Stack** : Next.js, SCSS, SVG écrit à la main, vitest, Playwright ; aucune dépendance nouvelle.

**Spec** : `docs/superpowers/specs/2026-12-28-6b-administration-competitions-base.md`, § 9, 13, 15 et 16 (« Organisation
du travail », mission 6c ; elle fait autorité). Plan de la mission `administration-base`, lot 12 sur 16 (né de la
scission du lot 7). Maquette : `design/screens/A-admin/Admin Tableau de bord.jpg`,
`design/source/Admin Tableau de bord.dc.html`.

## Exécution

- **Mission** : `administration-base` · **Issue** : à compléter au lancement
- **Branche** : `feature/administration-base-12-composants-chiffres` · **Base** : `feature/administration-base` ·
  **Profil** : complet
- **Dépendances** (à fusionner avant) : aucune.
- `make` dans le worktree du lot. Un commit par tâche (Conventional Commits en français, une ligne, sans trailer), sans
  `--force` ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Jetons et graphiques : `BarList`, `AreaChart`
- [ ] **Tâche 2** `KpiTiles` et `PeriodSwitch`
- [ ] **Tâche 3** `ActivityFeed`
- [ ] **Tâche 4** Vérification du lot

> Reprise : (vide)

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Seul à écrire `src/styles/**`.

## Fichiers du lot (exclusifs)

- `apps/web/src/composants/admin/BarList/**`
- `apps/web/src/composants/admin/AreaChart/**`
- `apps/web/src/composants/admin/KpiTiles/**`
- `apps/web/src/composants/admin/PeriodSwitch/**`
- `apps/web/src/composants/admin/ActivityFeed/**`
- `apps/web/src/i18n/dictionnaires/admin-pilotage.*`
- `apps/web/src/styles/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/admin/c-admin-bar-list/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/admin/c-admin-area-chart/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/admin/c-admin-kpi-tiles/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/admin/c-admin-period-switch/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/admin/c-admin-activity-feed/**`
- `apps/web/e2e/tests/demo/admin/c-admin-bar-list.spec.ts`
- `apps/web/e2e/tests/demo/admin/c-admin-area-chart.spec.ts`
- `apps/web/e2e/tests/demo/admin/c-admin-kpi-tiles.spec.ts`
- `apps/web/e2e/tests/demo/admin/c-admin-period-switch.spec.ts`
- `apps/web/e2e/tests/demo/admin/c-admin-activity-feed.spec.ts`
- `docs/composants/c-admin-bar-list.md`
- `docs/composants/c-admin-area-chart.md`
- `docs/composants/c-admin-kpi-tiles.md`
- `docs/composants/c-admin-period-switch.md`
- `docs/composants/c-admin-activity-feed.md`
- `docs/superpowers/plans/administration-base/12-composants-chiffres.md` (ce plan : Avancement)

## Fichiers en lecture seule

Ceux de la 6a (`api/admin/**`, `AdminList`, `etancheite.test.ts`, `i18n/formats.ts`, `e2e/outils/**`), ceux de la 6b et
du lot 7, `app/(admin)/**`, `apps/api/**`. Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## Contraintes globales

Test d'abord, vu en échec ; aucun mock de la base ; pas de code de production changé pour un mauvais test ; 100 % du
code modifié couvert ; ni `retry` ni attente fixe ; tout par `make`. Tokens seuls, BEM, mobile d'abord. Panel en français
seul, aucun texte en dur, rien d'atteint par une page publique. Dates et nombres par `i18n/formats.ts` (fuseau de
Porto-Novo), « maintenant » reçu en propriété. Cibles d'au moins 44 px ; vert et rouge avec un signe et un mot.
Données de démonstration fictives et neutres, sans aucun signalement.

Critères du § 13 préparés (preuve au lot 11) : « Ensemble » 1 (graphiques accessibles, capture à 1440 px) et 2.

## Points de revue

1. **Graphiques** : série vide, à zéro ou d'un seul point (division par zéro) ; tableau différent du tracé.
2. **Évolution** : pourcentage affiché sans comparaison ; sens lisible par la seule couleur.
3. **Droits et signalements** : une tuile, un type ou un libellé ajouté par le composant ; place vide qui trahit une
   donnée retirée.
4. **Dates** : âge faux autour de minuit à Porto-Novo.
5. **375 px** : cinq tuiles, quatre périodes, grands nombres, débordement.

Chaque démonstration (`/demo/composants/admin/c-admin-<nom>`) : `verifierPageDemo`, `zonesTropPetites`, clavier,
JavaScript coupé, contrôle visuel à 375, 768, 1024, 1440 et 1920 px, fiche. Chemins sous `apps/web/src/` ;
`admin/` = `composants/admin/`.

---

### Tâche 1 : jetons et graphiques

**Fichiers :** `styles/abstracts/_tokens.scss`, `styles/tokens.test.ts`, `admin/BarList/{BarList.tsx,bar-list.scss}`,
`admin/AreaChart/{AreaChart.tsx,echelle.ts,area-chart.scss}`, `i18n/dictionnaires/admin-pilotage.fr.ts`, tests,
démonstrations, fiches, e2e.

**Produit** (composants serveur) :

```ts
export type Point = { cle: string; libelle: string /* « 8 oct. », « Tekken 8 » */; valeur: number };
export function AreaChart(p: { titre: string; description: string; colonnes: [string, string];
  points: Point[]; total?: number }): ReactNode;
export function BarList(p: { titre: string; description: string; colonnes: [string, string];
  barres: Point[] }): ReactNode;
export function echelle(valeurs: number[]): { max: number; reperes: number[] };   // max « rond », jamais 0
```

- Jetons : `$admin-chart-height: 260px`, `$admin-bar-label: 110px`, `$admin-bar-height: 14px`.
- Une seule série, anthracite : **rien n'est codé par la couleur**. Titre et description visibles ; SVG `role="img"`
  nommé par eux (`aria-labelledby`, `aria-describedby`), `preserveAspectRatio="none"`, trait `non-scaling-stroke` ;
  repères et libellés en HTML. Valeur de chaque point dans un `<title>` SVG (survol sans JavaScript).
- **Tableau** : `AreaChart` rend un `<details>` « Voir les données » avec `<table>` (`caption` = titre, deux `th`),
  utilisable au clavier et sans JavaScript. `BarList` **est** le tableau : nom, barre (`aria-hidden`), valeur écrite.
- Aucun point : phrase « Aucune donnée sur la période », ni SVG ni tableau. Un point : un repère, pas de ligne. Libellés
  d'abscisse éclaircis à 375 px (le tableau les garde tous). Nombres par `formaterNombre`.

- [ ] **Étape 1** : tests : `test.each` d'`echelle` (vide, zéros, 1, 350, 1 486) ; « nom et description du SVG » ;
  « le tableau porte chaque point, dans l'ordre » ; « série vide : ni SVG ni tableau » ; « un seul point, aucun NaN » ;
  « barre proportionnelle, valeur en texte » ; jetons.
- [ ] **Étape 2** : implémenter ; e2e : JavaScript coupé, tableau ouvert au clavier, capture en niveaux de gris relue,
  52 points à 375 px sans débordement. Commit `feat(admin): trace des graphiques accompagnés de leurs données`.

### Tâche 2 : `KpiTiles` et `PeriodSwitch`

**Fichiers :** `admin/KpiTiles/{KpiTiles.tsx,kpi-tiles.scss}`,
`admin/PeriodSwitch/{PeriodSwitch.tsx,period-switch.scss}`, dictionnaire `admin-pilotage`, tests, démonstrations,
fiches, e2e.

```ts
export type Chiffre = { cle: string; libelle: string; valeur: number;
  evolution: { valeur: number; unite: 'nombre' | 'pourcent' } | null; precision: string /* « sur 30 jours » */ };
export function KpiTiles(p: { chiffres: Chiffre[] }): ReactNode;
export type Periode = '7j' | '30j' | '90j' | '12m';
export function PeriodSwitch(p: { courante: Periode; chemin: string; parametres?: Record<string, string> }): ReactNode;
```

- Tuiles : liste dans l'ordre reçu ; nombre par `formaterNombre`. Évolution `null` : **aucun badge ni pourcentage**,
  la précision seule. Sinon signe écrit (« +124 », « −4 % »), « en hausse » ou « en baisse » pour le lecteur d'écran ;
  zéro : « stable », neutre. Aucune tuile attendue : la grille suit leur nombre (1 à 5), liste vide : rien.
- Aucun calcul d'évolution dans le composant.
- Période : `<nav aria-label="Période">`, quatre liens « 7 j », « 30 j », « 90 j », « 12 mois » (`?periode=`, autres
  paramètres gardés), `aria-current="page"` sur la courante ; aucun JavaScript.

- [ ] Tests : « sans comparaison, aucun % » ; « hausse, baisse et zéro en toutes lettres » ; « seules les tuiles
  reçues » ; « liste vide : rien » ; « quatre liens, la courante marquée » ; « paramètres gardés ». e2e : 375 px,
  clavier, JavaScript coupé. Commit `feat(admin): montre les chiffres clés et le choix de la période`.

### Tâche 3 : `ActivityFeed`

**Fichiers :** `admin/ActivityFeed/{ActivityFeed.tsx,activity-feed.scss}`, `i18n/dictionnaires/admin-pilotage.fr.ts`, tests,
démonstration, fiche, e2e.

```ts
export type Activite = { cle: string; auteur: string | null; action: string; objet: string; le: string /* ISO */;
  lien: string | null };
export function ActivityFeed(p: { activites: Activite[]; maintenant: string }): ReactNode;
```

- Liste `<ul>`, initiales décoratives (`aria-hidden`), `<time dateTime>` : « il y a 4 min », « il y a 3 h »,
  « hier, 16 h 05 », puis la date. `auteur` nul : « Automatique ». `lien` seulement s'il commence par `/admin/`.
  Deux colonnes dès `lg`, ordre de lecture conservé. Vide : « Aucune activité ».

- [ ] Tests : `test.each` des âges (dont 23 h 30 la veille à Porto-Novo) ; « sans lien, aucun `<a>` » ; « auteur nul » ;
  « liste vide ». Commit `feat(admin): liste l'activité récente`.

### Tâche 4 : vérification du lot

- [ ] `make lint`, `make typecheck`, `make test-cible T="apps/web/src"` (dont `etancheite.test.ts`).
- [ ] `make coverage-diff BASE=feature/administration-base` : 100 %.
- [ ] `make check-generated`, `make migrations-check` : aucun écart.
- [ ] `make e2e-fixtures`, `make e2e` (jeton e2e), `make poids` : poids publics inchangés.
- [ ] `make devteam-perimetre LOT=12-composants-chiffres PLAN=docs/superpowers/plans/administration-base/12-composants-chiffres.md BASE=origin/feature/administration-base` : « Périmètre OK ».
- [ ] Rapport : `Statut: DONE|PARTIAL|BLOCKED`, commits, commandes, **exports finals** (lus par le lot 9).

## À vérifier au lancement

- 6a-9 : `etancheite.test.ts` couvre `dictionnaires/admin*` ; `formaterNombre`, `formaterDate`, `formaterHeure`.
- 6c-6 : codes de période ; chiffres avec évolution déjà calculée (nulle sans comparaison) ; la courbe et « joueurs par
  jeu » se convertissent en `Point[]`, l'activité en `Activite[]`.
