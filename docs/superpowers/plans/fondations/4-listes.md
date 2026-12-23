# Lot 4 — Listes — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : livrer `c-filter-chips`, `c-pagination`, `c-table`, `c-skeleton`, `c-empty-state` et `c-error-state`, avec
leurs démonstrations, fiches et tests.

**Architecture** : composants serveur sans appel à l'API, données reçues en propriétés. Filtres, tri, pagination et
« Réessayer » sont des liens construits par une fonction unique, `adresseAvec`, qui conserve les autres paramètres.
Aucun `'use client'` dans ce lot.

**Stack** : Next.js 16 (App Router), React 19, TypeScript, SCSS natif, Vitest (`renderToStaticMarkup`), Playwright, axe.

**Spec** : `docs/superpowers/specs/2026-12-23-1-fondations.md` (§ 3, 5, 6, 9, 11, 13 « Organisation du travail » ; elle
fait autorité). Plan de la mission `fondations`, lot 4-listes, sur 11 lots.

## Exécution

- **Mission** : `fondations` · **Issue** : à créer
- **Branche** : `feature/fondations-4-listes` · **Base** : `feature/fondations` · **Profil** : web
- **Dépendances** : `1-socle` fusionné dans la base.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- Un commit par tâche autorisé sur la branche du lot : Conventional Commits en français, une ligne, sans numéro
  d'issue, sans trailer, jamais de co-auteur IA. Jamais de `--force` ni de `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 7

- [x] **Tâche 1** Adresses et `c-filter-chips` · `feature/fondations-4-listes`
- [x] **Tâche 2** `c-pagination`
- [x] **Tâche 3** `c-table`
- [x] **Tâche 4** `c-skeleton`
- [x] **Tâche 5** `c-empty-state`
- [x] **Tâche 6** `c-error-state`
- [ ] **Tâche 7** Vérification du lot

> Reprise : e2e c-table, c-skeleton, c-empty-state, c-error-state écrits, pas encore passés ; reste la tâche 7

## Fichiers du lot (exclusifs)

- `apps/web/src/composants/FilterChips/**` [nouveau]
- `apps/web/src/composants/Pagination/**` [nouveau]
- `apps/web/src/composants/Table/**` [nouveau]
- `apps/web/src/composants/Skeleton/**` [nouveau]
- `apps/web/src/composants/EmptyState/**` [nouveau]
- `apps/web/src/composants/ErrorState/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-filter-chips/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-pagination/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-table/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-skeleton/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-empty-state/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-error-state/**` [nouveau]
- `apps/web/e2e/tests/demo/c-filter-chips.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-pagination.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-table.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-skeleton.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-empty-state.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-error-state.spec.ts` [nouveau]
- `docs/composants/c-filter-chips.md` [nouveau]
- `docs/composants/c-pagination.md` [nouveau]
- `docs/composants/c-table.md` [nouveau]
- `docs/composants/c-skeleton.md` [nouveau]
- `docs/composants/c-empty-state.md` [nouveau]
- `docs/composants/c-error-state.md` [nouveau]
- `apps/web/src/i18n/dictionnaires/listes.*` [nouveau]
- `docs/superpowers/plans/fondations/4-listes.md` (ce plan : Avancement)

## Fichiers en lecture seule

Tout le reste, en particulier ceux du socle : `apps/web/src/i18n/{langues,dictionnaire,formats}.ts`,
`apps/web/src/composants/{Button,Demo}/**`, `apps/web/src/styles/**`, `apps/web/e2e/outils/**`, `package.json`.
Maquette : `design/source/Design System.dc.html` (sections 05, 07, 08), capture
`design/screens/L0-fondations/Design System.jpg`.

Besoin d'y toucher (token manquant compris) → **s'arrêter et le signaler dans l'issue**.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. 100 % du code modifié couvert, **pages de démonstration comprises**
  (d'où un `page.test.tsx` par démonstration). Ni `retry`, ni attente fixe, ni mock de la base ou de l'ORM.
- Ne jamais changer le code de production pour faire passer un mauvais test : le signaler.
- SCSS à côté du composant, `@use 'abstracts' as *;`, BEM, mobile d'abord. Couleurs, polices, espacements, rayons :
  tokens seulement. Dimensions (44 px, 48 px…) par `rem()`. Vérifier les noms des tokens ajoutés par le socle dans
  `_tokens.scss` avant d'écrire.
- Titres d'état vide et d'erreur en Rajdhani capitales (`@include display-title(h3)`) ; boutons par `Button` ; tableau,
  pagination, puces et texte courant en Geist (spec § 3, prime sur la planche).
- Texte : `$color-ink-3` au plus clair ; `$color-ink-4` pour icônes décoratives et état désactivé.
- Zone tactile ≥ 44 × 44 px pour tout lien. Texte long (+30 %) : passe à la ligne, la page ne déborde jamais.
- Aucun texte en dur dans un composant : dictionnaire `listes` ou propriété. Les fixtures des démonstrations ont leur
  version anglaise dans le dossier de la démonstration.
- Largeurs : 375, 768, 1024, 1440, 1920 px. Commandes : `make` seulement.

**Avant la tâche 1** : lire la démonstration de `c-button` et son test e2e livrés par le socle, `Demo/`,
`e2e/outils/demo.ts` et `Button.tsx` ; reprendre leur structure. Si `PageDemo` est asynchrone (non rendable par
`renderToStaticMarkup`), tester la page en appelant les fonctions jusqu'à obtenir un arbre synchrone, ou le signaler.

## Points de revue

1. Sans JavaScript : retirer un filtre, trier, changer de page fonctionnent (§ 11, « fonctionne sans JavaScript »).
2. Tout lien conserve les paramètres qui ne le concernent pas, valeurs répétées comprises ; un filtre retiré ou un tri
   changé ramène à la page 1 ; la pagination garde filtres et tri ; « Réessayer » garde tout.
3. `aria-sort` sur la seule colonne triée ; cadre du tableau focalisable, nommé, défilant au clavier à 375 px.
4. Pagination : aucune page, une page, première, dernière, beaucoup de pages, numéro hors bornes dans l'adresse.
5. `c-skeleton` : `animationName` vaut `none` en mouvement réduit (§ 11).
6. Chaque composant : démonstration avec tous ses états, texte long, contenu absent, anglais ; fiche ; axe (WCAG 2.1
   A et AA) sans erreur aux cinq largeurs (§ 11).
7. Contrôle visuel des captures aux cinq largeurs, comparé aux sections 05, 07 et 08, écarts du § 3 admis.

---

### Tâche 1 : adresses et `c-filter-chips`

**Fichiers** (chemins sous `apps/web/`) :
- Créer : `src/composants/FilterChips/{adresse.ts,FilterChips.tsx,filter-chips.scss}`,
  `src/i18n/dictionnaires/listes.{fr,en}.ts`, `src/app/[langue]/(demo)/demo/composants/c-filter-chips/page.tsx`,
  `docs/composants/c-filter-chips.md` (racine)
- Test : `src/composants/FilterChips/{adresse.test.ts,FilterChips.test.tsx}`, `page.test.tsx` de la démonstration,
  `e2e/tests/demo/c-filter-chips.spec.ts`

**Interfaces :**
- Consomme : `Langue`, `localiser`, `choisir`, `PageDemo`, `Exemple`, `verifierDemo`.
- Produit :

```ts
// composants/FilterChips/adresse.ts
export type Parametres = Record<string, string | string[] | undefined>;   // forme de searchParams
export function premiere(parametres: Parametres, nom: string): string | undefined;
// null supprime ; l'ordre des paramètres existants est gardé ; sans paramètre, pas de « ? » ; encodage URLSearchParams
export function adresseAvec(chemin: string, parametres: Parametres,
  changements?: Record<string, string | string[] | null>): string;

// composants/FilterChips/FilterChips.tsx ; chemin SANS préfixe de langue (vaut pour tous les composants du lot)
export type FiltreActif = { parametre: string; valeur: string; libelle: string };
export function FilterChips(p: { langue: Langue; chemin: string; parametres: Parametres;
  filtres: FiltreActif[] }): ReactNode;
```

Chaque lien : `localiser(langue, adresseAvec(chemin, parametres, …))`.

**Rendu** : `filtres` vide → `null`. Sinon `<ul role="list" class="c-filter-chips" aria-label="Filtres actifs">` ; un
`<li>` par filtre, lien sans **cette valeur** (les autres valeurs du même paramètre restent) et sans `page` ; texte caché
« Retirer le filtre » puis le libellé, « × » `aria-hidden`. Dernier `<li>` : « Tout effacer », qui supprime tous les
paramètres cités par `filtres`, plus `page`.

**Valeurs** (section 05) : pastille de 32 px, `$radius-pill`, fond `$color-ink`, texte `$color-surface`, 13 px / 500,
retrait 12 px à gauche et 6 px à droite, « × » dans 22 px ; « Tout effacer » : bordure 1 px `$color-line`, fond blanc,
retrait 12 px ; écart 8 px, retour à la ligne. Le lien fait 44 px de haut, la pastille de 32 px est un `<span>` dedans.

Dictionnaire (chaque tâche y ajoute sa clé ; pas de `as const` ; `en` typé `Traduction<typeof fr>`) :
`filtres: { titre: 'Filtres actifs', retirer: 'Retirer le filtre', toutEffacer: 'Tout effacer' }` /
`{ titre: 'Active filters', retirer: 'Remove filter', toutEffacer: 'Clear all' }`.

**Démonstration** (`params` et `searchParams` sont des promesses, à confirmer par `make typecheck`) : un exemple piloté
par l'adresse (`jeu` répétable, `departement` ; libellés des valeurs connues), liens « Appliquer les filtres d'exemple »
(`?jeu=tekken-8&jeu=fc27&departement=littoral&vue=liste`) ; un exemple à un libellé très long ; un exemple sans filtre.

- [ ] **Étape 1** : tests.
  - `adresseAvec conserve les paramètres non modifiés et les valeurs répétées`
  - `adresseAvec supprime avec null et ne laisse pas de « ? » seul`
  - `adresseAvec encode « & », « = » et les accents` (l'adresse relue par `URLSearchParams` redonne les valeurs)
  - `premiere rend la première valeur d'un paramètre répété et undefined s'il manque`
  - `FilterChips : sans filtre, ne rend rien`
  - `FilterChips : une puce retire sa seule valeur, garde les autres paramètres et retire page`
  - `FilterChips : « Tout effacer » garde vue et tri`
  - `FilterChips en anglais : liens sous /en, libellés anglais`
  - page : `la démonstration affiche les filtres lus dans l'adresse, en fr et en en` (+ cas sans paramètre)
  - e2e : `verifierDemo(page, info, 'c-filter-chips')` ; `sans JavaScript, retirer un filtre garde les autres et vue=liste`
    (URL exacte après clic sur « Retirer le filtre Tekken 8 ») ; `puce d'au moins 44 px de haut` (`boundingBox`).
- [ ] **Étape 2** : voir échouer (`make test-cible T=apps/web/src/composants/FilterChips`), implémenter, fiche.
- [ ] **Étape 3** : tests et `make e2e ARGS="tests/demo/c-filter-chips.spec.ts"` verts ; cocher ; commit
  `feat: ajoute les filtres actifs effaçables`.

---

### Tâche 2 : `c-pagination`

**Fichiers** (sous `apps/web/`) :
- Créer : `src/composants/Pagination/{pages.ts,Pagination.tsx,pagination.scss}`, démonstration `c-pagination/page.tsx`,
  fiche
- Modifier : `listes.{fr,en}.ts`
- Test : `src/composants/Pagination/{pages.test.ts,Pagination.test.tsx}`, `page.test.tsx`,
  `e2e/tests/demo/c-pagination.spec.ts`

**Interfaces :**
- Consomme : `adresseAvec`, `premiere`, `Parametres`, `formaterNombre`.
- Produit :

```ts
// pages.ts ; paramètre d'adresse : « page »
export function pagesAffichees(courante: number, total: number): (number | 'ellipse')[];
export function lirePage(parametres: Parametres, totalPages: number): number;  // toujours dans [1, max(1, totalPages)]
// Pagination.tsx ; total = nombre d'éléments, nomTotal = « joueurs », déjà traduit
export function Pagination(p: { langue: Langue; chemin: string; parametres: Parametres; page: number;
  parPage: number; total: number; nomTotal: string }): ReactNode;
```

**Règle des numéros** : ensemble {1, total, courante−1, courante, courante+1} ; ajouter 3 si courante ≤ 2, total−2 si
courante ≥ total−1 ; borner à [1, total] ; un trou d'un seul numéro est comblé par ce numéro, un trou plus grand devient
`'ellipse'`.

**Rendu** : `total` ≤ 0 → `null`. Toujours le résumé « 1–5 sur 4 812 joueurs » (bornes et total par `formaterNombre`).
Une seule page : résumé seul, pas de `<nav>`. Sinon `<nav aria-label="Pagination">` : précédent « ← », numéros, suivant
« → ». `page` hors bornes est ramenée dans les bornes. Page courante : lien avec `aria-current="page"`. Numéros :
`aria-label="Page 3"` ; flèches : « Page précédente » / « Page suivante ». En première (dernière) page, la flèche
précédente (suivante) n'est pas un lien : `<span aria-hidden="true">` désactivé. Le lien vers la page 1 **retire**
`page`. Sous `md` : flèches et texte « Page 4 sur 963 » (numéros en `display: none`) ; à partir de `md` : l'inverse.

**Valeurs** (section 07) : cases de 44 px (40 sur la planche, § 5), retrait 6 px, `$radius-button`, bordure 1 px
`$color-line`, 14 px / 500, écart 4 px ; courante : fond `$color-ink`, texte blanc ; désactivée : `$color-ink-4` ;
résumé 14 px `$color-ink-2` ; résumé et navigation aux deux bouts, retour à la ligne permis.

Dictionnaire : `pagination: { nom: 'Pagination', precedente: 'Page précédente', suivante: 'Page suivante', page: 'Page',
sur: 'sur' }` / `{ 'Pagination', 'Previous page', 'Next page', 'Page', 'of' }`.

**Démonstration** : un exemple piloté par `?page=` (4 812 joueurs, 5 par page), puis des exemples fixes, chacun dans un
`<div data-testid="…">` : `aucun` (total 0), `une-page`, `premiere`, `milieu`, `derniere`, `nom-long`.

- [ ] **Étape 1** : tests.
  - `pagesAffichees` en table (courante, total → attendu, « … » = ellipse) : (1,1) → 1 ; (1,2) → 1 2 ;
    (1,963) → 1 2 3 … 963 ; (4,963) → 1 2 3 4 5 … 963 ; (5,963) → 1 … 4 5 6 … 963 ; (962,963) et (963,963) →
    1 … 961 962 963 ; (1,5) → 1 2 3 4 5 ; (4,7) → 1 à 7
  - `lirePage : absent, « 0 », « -2 », « abc », « 1.5 » donnent 1 ; au-delà donne la dernière ; répété prend le premier`
  - `Pagination : total nul ne rend rien ; une page rend le résumé sans nav`
  - `Pagination : première page sans lien précédent ; dernière sans lien suivant et résumé jusqu'au total`
  - `Pagination : garde jeu et tri, retire page vers la page 1, marque la seule page courante`
  - `Pagination en anglais : « of », liens sous /en`
  - page : rendu fr et en, `?page=963` compris
  - e2e : `verifierDemo` ; `sans JavaScript, « Page suivante » mène à page=2 et garde vue=liste` ;
    `version courte à 375, numéros à partir de 768` (`toBeVisible` / `toBeHidden` selon la largeur du projet) ;
    `?page=9999 marque la page 963`.
- [ ] **Étape 2** : voir échouer, implémenter, fiche.
- [ ] **Étape 3** : tests et e2e verts ; cocher ; commit `feat: ajoute la pagination par liens`.

---

### Tâche 3 : `c-table`

**Fichiers** (sous `apps/web/`) :
- Créer : `src/composants/Table/{tri.ts,Table.tsx,table.scss}`, démonstration `c-table/page.tsx`, fiche
- Modifier : `listes.{fr,en}.ts`
- Test : `src/composants/Table/{tri.test.ts,Table.test.tsx}`, `page.test.tsx`, `e2e/tests/demo/c-table.spec.ts`

**Interfaces :**
- Consomme : `adresseAvec`, `premiere` ; `Pagination`, `lirePage` (démonstration).
- Produit :

```ts
// tri.ts ; paramètres d'adresse : « tri » (clé de colonne) et « sens » (asc | desc)
export type Sens = 'asc' | 'desc';
export type Tri = { colonne: string; sens: Sens };
export function lireTri(parametres: Parametres, triables: string[], defaut: Tri): Tri;
// Table.tsx ; Table ne trie pas : l'appelant donne les lignes dans l'ordre de « tri »
export type Colonne<L> = { cle: string; titre: string; rendu: (ligne: L) => ReactNode; numerique?: boolean;
  fort?: boolean; enTeteLigne?: boolean; triable?: boolean; premierSens?: Sens };  // premierSens : 'asc' à défaut
export function Table<L>(p: { id: string; langue: Langue; chemin: string; parametres: Parametres; legende: string;
  colonnes: Colonne<L>[]; lignes: L[]; cleLigne: (ligne: L) => string; tri?: Tri }): ReactNode;
```

`lireTri` : colonne inconnue → `defaut` entier ; sens inconnu ou absent → celui de `defaut`.

**Rendu** : `<div class="c-table" role="region" aria-labelledby="{id}-legende" tabindex="0">` (toujours focalisable : le
serveur ignore s'il déborde) contenant `<table>`, `<caption id="{id}-legende">` cachée visuellement (`legende`, puis
« Les en-têtes de colonnes sont des liens de tri. » s'il y en a), `<th scope="col">`, et `<th scope="row">` pour
`enTeteLigne`. En-tête triable : un lien ; colonne triée → `aria-sort="ascending|descending"` et flèche ↑ / ↓
`aria-hidden` ; les autres n'ont **aucun** `aria-sort`. Lien de la colonne triée : sens inverse ; autre colonne :
`premierSens`. Tout lien de tri retire `page`. Aucune ligne : l'appelant affiche `EmptyState` à la place.

**Valeurs** (section 07) : filet haut et filet sous l'en-tête `$color-line` ; en-têtes 12 px / 500, capitales, .05em,
`$color-ink-3`, retrait 10 px 12 px, colonne triée `$color-ink` ; lignes de 48 px, 14 px, retrait 0 12 px, paires en
`$color-surface-alt` ; `numerique` aligné à droite (en-tête compris) ; `fort` en 700. Cadre : `overflow-x: auto`,
`position: relative`, `max-width: 100%` ; tableau `width: 100%`, `min-width: rem(720px)`. Lien d'en-tête : 44 px de haut.

Dictionnaire : `tableau: { aideTri: 'Les en-têtes de colonnes sont des liens de tri.' }` /
`'Column headers are sort links.'`.

**Démonstration** : les cinq joueurs de la maquette (colonnes Rang, Joueur ↑ par défaut, Département, Team, Tournois,
Points ; triables : joueur, tournois, points, les deux dernières `premierSens: 'desc'`), triés dans la page selon
`lireTri`, avec `Pagination` (2 lignes par page) ; une ligne à nom et team très longs ; « — » pour une team absente ;
un exemple sans colonne triable ; le cas sans ligne par une phrase (l'état vide a sa démonstration à la tâche 5).

- [ ] **Étape 1** : tests.
  - `lireTri : valeurs valides ; colonne inconnue ou non triable rend le défaut ; sens inconnu rend celui du défaut`
  - `Table : aria-sort sur la seule colonne triée, ascending puis descending`
  - `Table : le lien trié inverse le sens ; une autre colonne part de premierSens`
  - `Table : un lien de tri garde les filtres et retire page`
  - `Table : colonne non triable sans lien ; en-tête de ligne en th scope=row ; cadre nommé par la légende`
  - `Table en anglais : aide anglaise, liens sous /en`
  - page : `les lignes suivent le tri de l'adresse` (premier nom différent entre points asc et desc), fr et en
  - e2e : `verifierDemo` ; `sans JavaScript, trier garde vue=liste et pose aria-sort` ;
    `à 375 px, le cadre prend le focus et défile aux flèches, sans débordement de la page` (skip hors projet `375` ;
    `focus()`, `ArrowRight`, `expect.poll(scrollLeft) > 0`, `scrollWidth - clientWidth` de la page = 0) ;
    `le cadre est atteint par Tab` (`toBeFocused`).
- [ ] **Étape 2** : voir échouer, implémenter, fiche.
- [ ] **Étape 3** : tests et e2e verts ; cocher ; commit `feat: ajoute le tableau triable`.

---

### Tâche 4 : `c-skeleton`

**Fichiers** (sous `apps/web/`) :
- Créer : `src/composants/Skeleton/{Skeleton.tsx,skeleton.scss}`, démonstration `c-skeleton/page.tsx`, fiche
- Modifier : `listes.{fr,en}.ts` (`squelette: { chargement: 'Chargement…' }` / `'Loading…'`)
- Test : `Skeleton.test.tsx`, `page.test.tsx`, `e2e/tests/demo/c-skeleton.spec.ts`

**Interfaces :** produit `Skeleton(p: { forme: 'ligne' | 'avatar' | 'carte' | 'ligne-tableau'; nombre?: number;
libelle: string }): ReactNode` (`nombre` : 1 à défaut). `libelle` en propriété : utilisable dans un composant client.

**Rendu** : `<div class="c-skeleton c-skeleton--{forme}" aria-busy="true">` ; `libelle` caché visuellement une seule
fois ; `nombre` éléments `c-skeleton__element` `aria-hidden="true"`. Jamais de roue.

**Valeurs** (section 08) : blocs `$color-line-soft`, rayon `$radius-chip` ; `ligne` : 12 px de haut ; `avatar` : disque de `$avatar-sm` (36 px) ; `ligne-tableau` : avatar, deux barres (70 % × 12, 45 % × 10, écart 6), barre 32 × 12, écart 12, 16 entre lignes ;
`carte` : cadre `$color-line` / `$radius-card`, retrait 16, disque 52 et deux barres. Pulsation `c-skeleton-pulsation`,
opacité 1 → .55 → 1, `1.4s ease-in-out infinite`, déclarée **seulement** sous
`@media (prefers-reduced-motion: no-preference)` (la règle globale de `_reset.scss` ne suffit pas).

**Démonstration** : les quatre formes, la « planche » (`ligne-tableau`, 4), un conteneur étroit.

- [ ] **Étape 1** : tests.
  - `Skeleton : nombre d'éléments demandé, un par défaut, masqués aux lecteurs d'écran`
  - `Skeleton : aria-busy et libellé présent une seule fois`
  - `Skeleton : chaque forme porte son modificateur`
  - page : fr et en
  - e2e : `verifierDemo` ; `anime les blocs` (`emulateMedia({ reducedMotion: 'no-preference' })`, `animationName` calculé
    du bloc = `c-skeleton-pulsation`) ; `aucune animation si mouvement réduit` (`'reduce'` → `none`).
- [ ] **Étape 2** : voir échouer, implémenter, fiche.
- [ ] **Étape 3** : verts ; cocher ; commit `feat: ajoute les squelettes de chargement`.

---

### Tâche 5 : `c-empty-state`

**Fichiers** (sous `apps/web/`) :
- Créer : `src/composants/EmptyState/{EmptyState.tsx,empty-state.scss}`, démonstration `c-empty-state/page.tsx`, fiche
- Test : `EmptyState.test.tsx`, `page.test.tsx`, `e2e/tests/demo/c-empty-state.spec.ts`

**Interfaces :** consomme `Button`, `adresseAvec` (démonstration). Produit :
`EmptyState(p: { titre: string; explication: string; action?: { libelle: string; href: string }; niveau?: 2 | 3 }): ReactNode`.
`href` est l'adresse finale, déjà localisée ; `niveau` : 2 à défaut.

**Rendu et valeurs** (section 08) : bloc centré, bordure `$color-line`, `$radius-card`, retrait `sp(8) sp(5)`, écart 10 px
(`sp(2)` ou `sp(3)`) ; disque de 44 px, contour 1,5 px pointillé `$color-ink-4`, `aria-hidden` ; titre `h2|h3` ;
explication 14 px `$color-ink-2`, largeur max `rem(280px)` ; action : `Button` secondaire, taille 44.

**Démonstration** : texte de la planche avec « Effacer les filtres » (lien sans filtres, `vue` gardé), sans action,
texte très long, anglais.

- [ ] **Étape 1** : tests.
  - `EmptyState : titre au niveau 2 par défaut, 3 sur demande, et explication`
  - `EmptyState : action rendue en lien vers href ; sans action, aucun lien ni bouton`
  - page : fr et en
  - e2e : `verifierDemo` ; `sans JavaScript, « Effacer les filtres » retire les filtres et garde vue=liste`.
- [ ] **Étape 2** : voir échouer, implémenter, fiche.
- [ ] **Étape 3** : verts ; cocher ; commit `feat: ajoute l'état vide`.

---

### Tâche 6 : `c-error-state`

**Fichiers** (sous `apps/web/`) :
- Créer : `src/composants/ErrorState/{ErrorState.tsx,error-state.scss}`, démonstration `c-error-state/page.tsx`, fiche
- Modifier : `listes.{fr,en}.ts` (`erreur: { reessayer: 'Réessayer' }` / `'Try again'`)
- Test : `ErrorState.test.tsx`, `page.test.tsx`, `e2e/tests/demo/c-error-state.spec.ts`

**Interfaces :** consomme `adresseAvec`, `localiser`, `Button`. Produit :
`ErrorState(p: { langue: Langue; chemin: string; parametres: Parametres; titre: string; explication: string;
niveau?: 2 | 3 }): ReactNode`.

**Rendu** : comme `c-empty-state` (mêmes valeurs, styles propres à `c-error-state`) ; disque au contour plein 1,5 px
`$color-red` avec « ! » rouge, `aria-hidden`. « Réessayer » : `Button` principal en lien vers
`localiser(langue, adresseAvec(chemin, parametres))`, donc **tous** les paramètres gardés, `page` comprise.

**À vérifier** dans `Button.tsx` : le clic sur un lien vers l'adresse en cours doit redemander la page au serveur. Le plan 1 fixe un `<a>` simple, qui la redemande ; le test e2e ci-dessous le prouve.

**Démonstration** : texte de la planche (« Le classement n'a pas pu être chargé » / « La connexion semble lente ou
interrompue. Vos filtres sont conservés. »), une variante à texte très long, anglais.

- [ ] **Étape 1** : tests.
  - `ErrorState : « Réessayer » reprend chemin, filtres répétés, tri et page`
  - `ErrorState : sans paramètre, lien sans « ? » ; en anglais « Try again » sous /en`
  - `ErrorState : titre au niveau demandé, signe « ! » masqué aux lecteurs d'écran`
  - page : fr et en
  - e2e : `verifierDemo` ; `« Réessayer » redemande la page et garde les filtres`, avec et sans JavaScript (depuis
    `?jeu=tekken-8&page=3`, attendre la requête du document ou RSC vers cette adresse au clic, puis vérifier l'URL).
- [ ] **Étape 2** : voir échouer, implémenter, fiche.
- [ ] **Étape 3** : verts ; cocher ; commit `feat: ajoute l'état d'erreur avec réessai`.

---

### Tâche 7 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src/composants/FilterChips apps/web/src/composants/Pagination apps/web/src/composants/Table apps/web/src/composants/Skeleton apps/web/src/composants/EmptyState apps/web/src/composants/ErrorState"`.
- [ ] `make coverage-diff BASE=feature/fondations` : 100 % du code modifié.
- [ ] `make check-generated` et `make migrations-check` : sans objet (ni API ni modèle).
- [ ] Avec le jeton e2e : les six fichiers, par `make e2e ARGS="tests/demo/c-filter-chips.spec.ts tests/demo/c-pagination.spec.ts tests/demo/c-table.spec.ts tests/demo/c-skeleton.spec.ts tests/demo/c-empty-state.spec.ts tests/demo/c-error-state.spec.ts"`.
- [ ] Contrôle visuel : ouvrir les captures de `verifierDemo` à 375, 768, 1024, 1440 et 1920 px, fr et en ; les comparer
  à la planche.
- [ ] `make devteam-perimetre LOT=4-listes PLAN=docs/superpowers/plans/fondations/4-listes.md BASE=origin/feature/fondations` :
  « Périmètre OK ».
- [ ] Rapport final : `Statut`, tâches, commits, commandes et résultats, points à signaler.
