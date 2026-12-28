# Lot 14 — Composants de préparation : tirage, étapes, conséquences, menu d'un tournoi — Plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche, tests d'abord.

**Objectif** : les composants de préparation des lots 8, 10 et 11.

**Architecture** : quatre composants **sans lecture ni écriture** : valeurs et fonctions reçues de l'écran. Aucune entrée de menu
ni règle métier dedans.

**Stack** : Next.js, SCSS, vitest, Playwright.

**Spec** : `docs/superpowers/specs/2026-12-28-6b-administration-competitions-base.md`, § 5, 13, 15 et 16 (« Organisation
du travail » ; elle fait autorité). Plan de la mission `administration-competitions`, lot 14 sur 15.

## Exécution

- **Mission** : `administration-competitions` · **Issue** : à compléter au lancement
- **Branche** : `feature/administration-competitions-14-composants-preparation` · **Base** : `feature/administration-competitions` ·
  **Profil** : complet
- **Dépendances** (à fusionner avant) : aucune.
- `make` dans le worktree du lot. Un commit par tâche (Conventional Commits en français, une ligne, sans trailer), sans
  `--force` ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** `DrawPreview`
- [ ] **Tâche 2** `StageOrder`
- [ ] **Tâche 3** `ImpactNotice` et `TournamentNav`
- [ ] **Tâche 4** Vérification du lot

> Reprise : (vide)

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Sa signature de `DrawPreview` fait foi : les têtes de série et la validation sont dans la page du lot 13. `onEchanger(a, b)` : deux places.

## Fichiers du lot (exclusifs)

- `apps/web/src/composants/admin/DrawPreview/**`
- `apps/web/src/composants/admin/StageOrder/**`
- `apps/web/src/composants/admin/ImpactNotice/**`
- `apps/web/src/composants/admin/TournamentNav/**`
- `apps/web/src/i18n/dictionnaires/admin-competitions-preparation.*`
- `apps/web/src/app/[langue]/(demo)/demo/composants/admin/c-admin-draw-preview/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/admin/c-admin-stage-order/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/admin/c-admin-impact-notice/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/admin/c-admin-tournament-nav/**`
- `apps/web/e2e/tests/demo/admin/c-admin-draw-preview.spec.ts`
- `apps/web/e2e/tests/demo/admin/c-admin-stage-order.spec.ts`
- `apps/web/e2e/tests/demo/admin/c-admin-impact-notice.spec.ts`
- `apps/web/e2e/tests/demo/admin/c-admin-tournament-nav.spec.ts`
- `docs/composants/c-admin-draw-preview.md`
- `docs/composants/c-admin-stage-order.md`
- `docs/composants/c-admin-impact-notice.md`
- `docs/composants/c-admin-tournament-nav.md`
- `docs/superpowers/plans/administration-competitions/14-composants-preparation.md` (ce plan : Avancement)

## Fichiers en lecture seule

Ceux de la 6a (dont `SortableList`, `ConfirmDialog`, `styles/**`, `e2e/outils`), ceux du lot 7, `app/(admin)/**`, `apps/api/**`.
Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## Contraintes globales

Test d'abord, vu en échec ; fausse API HTTP, aucun mock de la base ; pas de code de production changé pour un mauvais
test ; 100 % du code modifié couvert ; ni `retry` ni attente fixe (horloge simulée) ; tout par `make`. Tokens, BEM,
mobile d'abord. Panel en français seul, aucun texte en dur, rien d'atteint par une page publique, données de
démonstration fictives. Cibles d'au moins 44 px ; vert et rouge pour les statuts, avec un mot.

Aucun jeton nouveau : `styles/**` appartient au lot 7. Critères du § 13 préparés : « Ensemble » 2.

## Points de revue

1. **Tirage** : places échangées à tort, double échange, aperçu modifié sur un échec.
2. **Clavier et doigt** : ordre impossible sans glisser, focus perdu après un déplacement.
3. **Liens morts** : menu ou lien inventé par un composant.
4. **375 px** : 128 participants, nom long, menu qui déborde.

Chaque démonstration (`/demo/composants/admin/c-admin-<nom>`, API simulée par `page.route`) : `verifierPageDemo`,
`zonesTropPetites`, clavier, contrôle visuel à 375, 768, 1024, 1440 et 1920 px, fiche. Chemins sous `apps/web/src/` ;
`admin/` = `composants/admin/`.

Ces trois tâches ne dépendent pas entre elles : seuls le lot et le dictionnaire les réunissent.

### Tâche 1 : `DrawPreview`

**Fichiers :** `admin/DrawPreview/{DrawPreview.tsx,draw-preview.scss}`,
`i18n/dictionnaires/admin-competitions-preparation.fr.ts`, tests, démonstration, fiche, e2e.

```ts
export type Groupe = { titre: string; places: { place: number; participant: { id: number; nom: string } | null /* exempté */ }[] };
export function DrawPreview(p: { groupes: Groupe[]; onEchanger(a: number, b: number /* places */): Promise<Issue>;
  desactive?: boolean }): ReactNode;
type Issue = { etat: 'ok' } | { etat: 'echec'; message: string };
```

- Têtes de série, clôture et validation restent à l'écran (lot 10).
- Un bloc par rencontre ou poule, une colonne à 375 px. Échange en deux touchers : « Choisir <nom> » (`aria-pressed`),
  puis « Échanger avec <nom> » ; même chemin au clavier, Échap annule ; une place exemptée se choisit aussi. Annonce
  « A et B échangés », focus sur la place d'arrivée. « Trouver » par nom fait défiler jusqu'à lui.
- Pendant un appel, échanges inactifs ; échec : places inchangées, message.

- [ ] Tests : « échange au clavier » ; « Échap annule » ; « deux fois la même place : rien » ; « pas de second échange
  pendant l'appel » ; « échec : places inchangées » ; « trouver un nom ». e2e : au doigt (contexte tactile) et au clavier,
  128 participants à 375 px sans débordement. Commit `feat(admin): ajuste un tirage en échangeant deux places`.

### Tâche 2 : `StageOrder`

**Fichiers :** `admin/StageOrder/{StageOrder.tsx,stage-order.scss}`, tests, démonstration, fiche, e2e.

```ts
export function StageOrder<T>(p: { elements: T[]; cle(e: T): string; libelle(e: T): string;
  rendu(e: T): ReactNode /* statut, coefficient, « Retirer » */; onChange(ordre: T[]): void; desactive?: boolean }): ReactNode;
```

- `SortableList` (6a : glisser au doigt, « Monter » et « Descendre ») avec le numéro d'étape. Contrôlé : l'écran
  n'écrit l'ordre qu'à « Enregistrer ».

- [ ] Tests : « monter garde le focus et annonce » ; « au premier rang, rien » ; « numéros suivant l'ordre reçu » ;
  « contenu de ligne rendu ». e2e au doigt et au clavier, 375 px. Commit `feat(admin): ordonne les étapes d'un circuit`.

### Tâche 3 : `ImpactNotice` et `TournamentNav`

**Fichiers :** `admin/ImpactNotice/{ImpactNotice.tsx,impact-notice.scss}`,
`admin/TournamentNav/{TournamentNav.tsx,tournament-nav.scss}`, tests, démonstrations, fiches, e2e.

```ts
export function ImpactNotice(p: { ton: 'info' | 'attention' | 'alerte'; titre: string; personnes?: number;
  elements?: { cle: string; texte: string; lien?: string }[]; children?: ReactNode }): ReactNode;
export function TournamentNav(p: { entrees: { chemin: string; libelle: string }[]; courant: string }): ReactNode;
```

- `ImpactNotice` : ce qui manque avant de publier, personnes prévenues (0, 1 et plus accordés), champs refusés, matchs
  effacés, mouvements. `role="status"`, ou `alert` pour `alerte` ; icône et titre ; `children` : valeurs et actions de
  l'écran ; `lien` seulement s'il est fourni.
- `TournamentNav` : `<nav aria-label="Tournoi">`, liens `<a>`, `aria-current="page"` sur `courant`, utilisable sans
  JavaScript ; défile à l'horizontale à 375 px, l'entrée courante visible. **Aucune liste, aucun droit** : l'écran filtre
  les entrées ; vide : rien.

- [ ] Tests : « 0, 1 et 12 personnes » ; « rôle selon le ton » ; « sans lien, aucun `<a>` » ; « seules les entrées
  reçues » ; « entrée courante » ; « liste vide : rien ». e2e clavier et 375 px. Commit
  `feat(admin): annonce les conséquences et relie les écrans d'un tournoi`.

### Tâche 4 : vérification du lot

- [ ] `make lint`, `make typecheck`, `make test-cible T="apps/web/src"`.
- [ ] `make coverage-diff BASE=feature/administration-competitions` : 100 %.
- [ ] `make check-generated`, `make migrations-check` : aucun écart.
- [ ] `make e2e-fixtures`, `make e2e` (jeton e2e), `make poids`.
- [ ] `make devteam-perimetre LOT=14-composants-preparation PLAN=docs/superpowers/plans/administration-competitions/14-composants-preparation.md BASE=origin/feature/administration-competitions` : « Périmètre OK ».
- [ ] Rapport : `Statut: DONE|PARTIAL|BLOCKED`, commits, commandes, **exports finals**.

## À vérifier au lancement

- 6a-9 : `SortableList` (propriétés, poignée au doigt) ; la planche `demo/composants/admin` liste seule les démonstrations.
- 6b-5 : l'aperçu (`matchs`) se convertit en `Groupe[]`, places numérotées comme `echange`.
