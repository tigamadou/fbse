# Lot 4 — Composants des fiches joueur et team — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : livrer `c-profile-header` (`ProfileHeader`), `c-team-header` (`TeamHeader`), `c-roster` (`Roster`),
`c-history-table` (`HistoryTable`), `c-gamertags` (`Gamertags`), `c-share-card` (`ShareCard`), les types et les textes
des fiches, et les textes de partage des préfixes `j` et `e`. Le lot n'appelle pas l'API et ne livre aucune page : il se
prouve par ses démonstrations.

**Architecture** : six composants serveur sans état qui reçoivent des données déjà lues. Ils ne trient, ne filtrent et ne
dédoublent rien : l'ordre et le contenu viennent de l'API, qui retient seule les joueurs non affichables. `SharePanel`,
`Qr`, `Photo`, `Button`, `initiales`, `formaterMois` et `formaterNombre` sont réutilisés sans modification.

**Stack** : Next.js 16 (App Router), React 19, TypeScript, SCSS natif, Vitest (+ Testing Library), Playwright, axe.

**Spec** : `docs/superpowers/specs/2026-12-25-3b-joueurs-teams.md`, § 4, 5, 6, 8, 9, 10, 15 et 18 (« Organisation du
travail » ; elle fait autorité). Maquettes : écrans 3a, 3b, 3c (`design/source/Profil Joueur.dc.html`) et 17a, 17b
(`design/source/Teams.dc.html`), captures dans `design/screens/L3-base/`. Plan de la mission `joueurs-teams`, lot
4-fiches, sur 7 lots.

## Exécution

- **Mission** : `joueurs-teams` · **Issue** : #284
- **Branche** : `feature/joueurs-teams-4-fiches` · **Base** : `feature/joueurs-teams` · **Profil** : complet
- **Dépendances** : aucune (les types sont écrits à la main d'après le § 18).
- Toutes les commandes `make` se lancent dans le worktree du lot.
- Un commit par tâche autorisé sur la branche du lot : Conventional Commits en français, une ligne, sans numéro
  d'issue, sans trailer, jamais de co-auteur IA. Jamais de `--force` ni de `--no-verify`.

## Avancement

Statut : ✅ terminé · Prochaine tâche : aucune

- [x] **Tâche 1** Types, dictionnaires et textes de partage · `feature/joueurs-teams-4-fiches`
- [x] **Tâche 2** Tokens des fiches
- [x] **Tâche 3** `c-history-table` et libellés de rôle
- [x] **Tâche 4** `c-roster`
- [x] **Tâche 5** `c-gamertags` et `c-share-card`
- [x] **Tâche 6** `c-profile-header`
- [x] **Tâche 7** `c-team-header`
- [x] **Tâche 8** Vérification du lot

> Reprise : (vide)

## Fichiers du lot (exclusifs)

- `apps/web/src/api/fiche-joueur*.ts` [nouveau]
- `apps/web/src/api/fiche-team*.ts` [nouveau]
- `apps/web/src/i18n/dictionnaires/fiche-joueur.*` [nouveau]
- `apps/web/src/i18n/dictionnaires/fiche-team.*` [nouveau]
- `apps/web/src/i18n/dictionnaires/partage.*`
- `apps/web/src/composants/SharePanel/textes.test.ts`
- `apps/web/src/styles/**`
- `apps/web/src/app/[langue]/(nu)/qr/[prefixe]/[code]/qr-plein-ecran.scss`
- `apps/web/src/composants/ProfileHeader/**` [nouveau]
- `apps/web/src/composants/TeamHeader/**` [nouveau]
- `apps/web/src/composants/Roster/**` [nouveau]
- `apps/web/src/composants/HistoryTable/**` [nouveau]
- `apps/web/src/composants/Gamertags/**` [nouveau]
- `apps/web/src/composants/ShareCard/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-profile-header/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-team-header/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-roster/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-history-table/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-gamertags/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-share-card/**` [nouveau]
- `apps/web/e2e/tests/demo/c-profile-header.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-team-header.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-roster.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-history-table.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-gamertags.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-share-card.spec.ts` [nouveau]
- `docs/composants/c-profile-header.md` [nouveau]
- `docs/composants/c-team-header.md` [nouveau]
- `docs/composants/c-roster.md` [nouveau]
- `docs/composants/c-history-table.md` [nouveau]
- `docs/composants/c-gamertags.md` [nouveau]
- `docs/composants/c-share-card.md` [nouveau]
- `docs/superpowers/plans/joueurs-teams/4-fiches.md` (ce plan : Avancement)

## Fichiers en lecture seule

Tout le reste, en particulier :
`apps/web/src/composants/{SharePanel/*.tsx,SharePanel/adresses.ts,SharePanel/textes.ts,Qr,Photo,Button,Demo,Card,Table}/**`,
`apps/web/src/api/{images,liens,schema.d}.ts`, `apps/web/src/i18n/{formats,dictionnaire,langues,metadonnees}.ts`,
`apps/web/src/i18n/dictionnaires/{cartes,annuaires}.*`, `apps/web/src/app/[langue]/(nu)/**` (hors `qr-plein-ecran.scss`),
`apps/web/src/app/[langue]/(demo)/demo/composants/c-photo/images.ts`, `apps/web/src/{fiches,config}/**`,
`apps/web/src/app/[langue]/(site)/**`, `apps/web/e2e/outils/**`, `apps/api/**`, `scripts/**`.

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. 100 % du code modifié couvert, démonstrations comprises.
- Pas de mock de la base ni de l'ORM ; fabriques pour les données. Ni `retry` ni attente fixe. Ne pas changer le code de
  production pour faire passer un mauvais test : le signaler.
- Toutes les commandes passent par `make` ; `test-cible` et `coverage-diff` ne tournent jamais en même temps.
- Aucun framework CSS ; couleurs, tailles, espacements et points de rupture tirés des tokens seuls ; BEM ; mobile d'abord
  (375 px, puis `mq()`).
- Composants serveur, aucun `'use client'` nouveau ; contenu et liens utilisables sans JavaScript ; aucun texte en dur ;
  30 % de longueur en plus pour l'anglais.
- WCAG 2.1 AA (contraste 4,5:1, focus visible, clavier, zones tactiles de 44 px).
- Noms et signatures du contrat du § 18 : ne pas les changer.
- Pseudos et noms de teams **sans capitales forcées** (§ 4) : avec `display-title`, ajouter `text-transform: none`.
- Dépôt public : démonstrations fictives, aucun nom de joueur ni de team des maquettes, aucune photo réelle.
- Chaque démonstration suit le modèle de `c-game-header` : `page.tsx` avec `PageDemo` / `Exemple`, métadonnées
  `indexer: false`, 404 pour une langue inconnue, un `data-cas` par cas, `page.test.tsx` (FR, EN, métadonnées, 404).
  Aucune liste centrale à modifier.
- Chaque e2e de démonstration commence par `verifierDemo(page, info, 'c-x')` (statut, accessibilité, aucun débordement,
  capture, en FR et EN).

## Décisions de ce lot

| Sujet | Décision | Raison |
|---|---|---|
| `adresse(slug)`, `adresseTeam(slug)` | Rendent une adresse **déjà localisée** ; le composant la pose telle quelle | Convention de `adresseDisponible` (page jeu) |
| Conteneur | `ProfileHeader` et `TeamHeader` portent leur `.l-container` (posés directement dans `<main>`). Les quatre autres n'ont ni conteneur, ni titre, ni marge extérieure | Modèle de `GameHeader` ; titres et mise en page au lot 7 |
| Titres de blocs | Dans les dictionnaires (`blocs.*`), non rendus par les composants | § 18 |
| Métadonnées, fil d'Ariane, pannes | Pas de clés ici : le lot 7 les ajoute à ces dictionnaires | Ils n'ont pas de consommateur dans ce lot |
| Dates | `formaterMois` (« janv. 2026 », « Jan 2026 »), pas « 01.2026 » ni « janvier 2025 » ; `<time dateTime="AAAA-MM">` | Format des Fondations, lu en UTC : aucun décalage |
| Historique sur mobile | Le même `<table>`, remis en grille par la feuille de style, rôles ARIA explicites, en-têtes masqués à la vue seulement | Aucun contenu doublé ; la sémantique survit au changement de `display` |
| Rôle | Jeu seul sur la page team (17a), « Joueur · jeu » sur le profil ; « · capitaine » à la suite | 17a ; sur le profil, le jeu seul ne dit pas le rôle |
| Deux rôles | Une carte, une ligne par rôle, dans l'ordre reçu | § 6 |
| Effectif sans personne affichable | « 3 membres, tous non affichés », « 1 membre, non affiché » ; aucune liste | « 3 membres, dont 3 non affichés » se lit mal |
| Séparateurs d'en-tête | Espacement seul, aucun point ni trait entre les données | Une donnée absente ne laisse rien |
| `ShareCard` | QR, lien en clair, lien vers le plein écran ; aucun script, aucun titre | § 18 |

---

### Tâche 1 : types, dictionnaires et textes de partage

**Fichiers :**
- Créer : `apps/web/src/api/{fiche-joueur,fiche-team}.ts`,
  `apps/web/src/i18n/dictionnaires/{fiche-joueur,fiche-team}.{fr,en}.ts`
- Modifier : `apps/web/src/i18n/dictionnaires/partage.{fr,en}.ts`
- Test : `apps/web/src/i18n/dictionnaires/{fiche-joueur,fiche-team}.test.ts`,
  `apps/web/src/composants/SharePanel/textes.test.ts`

**Interfaces :**
- Consomme : `ImageServie` (`./images`), `Traduction`.
- Produit (types seuls ; le lot 7 ajoutera les fonctions de lecture) :

```ts
// api/fiche-joueur.ts
export type JeuCite = { slug: string; nom: string; code: string };
export type TeamCitee = { slug: string; nom: string; tag: string };
export type DepartementCite = { cle: string; nom: string };
export type Mois = string; // AAAA-MM
export type RoleTenu = { role: 'joueur' | 'manager' | 'entraineur'; capitaine: boolean; jeu: JeuCite | null };
export type Periode = { entree: Mois; sortie: Mois | null };
export type FicheJoueur = {
  slug: string;
  pseudo: string;
  image: ImageServie | null;
  departement: DepartementCite | null;
  jeux: JeuCite[];
  depuis: Mois;
  teams: TeamCitee[];
  gamertags: { plateforme: string; identifiant: string }[];
  passages: (RoleTenu & Periode & { team: TeamCitee })[];
  lien: { prefixe: string; code: string };
};

// api/fiche-team.ts (importe les types ci-dessus)
export type JoueurCite = { slug: string; pseudo: string; image: ImageServie | null };
export type FicheTeam = TeamCitee & {
  logo: ImageServie | null;
  ville: string;
  departement: DepartementCite;
  jeux: JeuCite[];
  creation: Mois | null;
  club: { nom: string; sigle: string } | null;
  /** Personnes de l'effectif actuel, puis celles retenues. */
  membres: number;
  non_affiches: number;
  effectif: { joueur: JoueurCite; roles: RoleTenu[]; depuis: Mois }[];
  passages: (RoleTenu & Periode & { joueur: JoueurCite })[];
  /** Personnes, jamais des passages. */
  absents_historique: number;
  lien: { prefixe: string; code: string };
};
```

```ts
// fiche-joueur.fr.ts
const ficheJoueur = {
  blocs: { teams: 'Teams', gamertags: 'Gamertags', partage: 'Partager ce profil' },
  equipes: 'Teams actuelles',
  jeux: 'Jeux',
  depuisBase: (mois: string) => `Dans la base depuis ${mois}`,
  roles: { joueur: 'Joueur', manager: 'Manager', entraineur: 'Entraîneur', capitaine: 'capitaine' },
  colonnes: { team: 'Team', role: 'Rôle', entree: 'Entrée', sortie: 'Sortie' },
  actuel: 'Actuel',
  legende: 'Passages en team',
  demo: { /* titres et données fictives des démonstrations, complétés aux tâches 3 à 6 */ },
};

// fiche-team.fr.ts
const ficheTeam = {
  blocs: { effectif: 'Effectif actuel', historique: 'Historique des passages' },
  jeux: 'Jeux',
  club: (nom: string) => `Club affilié\u00a0: ${nom}`,
  creee: (mois: string) => `Créée en ${mois}`,
  depuis: (mois: string) => `Depuis ${mois}`,
  /** `total` et `caches` sont les nombres `n` et `k` déjà écrits dans la langue. */
  membres: (total: string, n: number, caches: string, k: number) => {
    const base = `${total} ${n > 1 ? 'membres' : 'membre'}`;
    if (k === 0) return base;
    if (k >= n) return n > 1 ? `${base}, tous non affichés` : `${base}, non affiché`;
    return `${base}, dont ${caches} non ${k > 1 ? 'affichés' : 'affiché'}`;
  },
  absents: (ecrit: string, n: number) =>
    `${ecrit} ${n > 1 ? 'personnes ne figurent' : 'personne ne figure'} pas dans cet historique.`,
  joueur: 'Joueur',
  legende: 'Historique des passages',
  demo: { /* idem */ },
};
```

Anglais (`Traduction<typeof fr>`, mêmes clés) :

| Clé | Texte |
|---|---|
| `fiche-joueur.blocs` | `Teams`, `Gamertags`, `Share this profile` |
| `equipes`, `jeux` | `Current teams`, `Games` |
| `depuisBase(m)` | `In the database since ${m}` |
| `roles` | `Player`, `Manager`, `Coach`, `captain` |
| `colonnes` | `Team`, `Role`, `Joined`, `Left` |
| `actuel`, `legende` | `Current`, `Team history` |
| `fiche-team.blocs` | `Current roster`, `Player history` |
| `club`, `creee`, `depuis` | `Affiliated club: ${nom}`, `Founded ${mois}`, `Since ${mois}` |
| `membres` | `1 member` / `8 members` ; `8 members, 2 not shown` ; tous : `3 members, none of them shown`, `1 member, not shown` |
| `absents` | `1 person is not listed in this history.` / `3 people are not listed in this history.` |
| `joueur`, `legende` | `Player`, `Player history` |

```ts
// partage.fr.ts, dans prefixes
j: { titre: 'Partager ce profil', invitation: 'Scannez pour voir ce profil' },
e: { titre: 'Partager la team', invitation: 'Scannez pour voir la team' },
// partage.en.ts
j: { titre: 'Share this profile', invitation: 'Scan to view this profile' },
e: { titre: 'Share the team', invitation: 'Scan to view the team' },
```

- [ ] **Étape 1** : tests, vus en échec :
  - `textes.test.ts` : `test.each` des préfixes `j` et `e`, FR et EN ; les cas inconnus existants restent.
  - `fiche-joueur.test.ts`, `fiche-team.test.ts` : mêmes clés en FR et EN à toute profondeur (fonction `cles` comme dans
    `i18n/dictionnaire.test.ts`) ; texte exact de chaque fonction dans les deux langues ; `membres` pour
    `(n, k)` = (1, 0), (8, 0), (8, 1), (8, 2), (1, 1), (3, 3) ; `absents` à 1 et 3 ; l'espace insécable de `club`.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/i18n apps/web/src/composants/SharePanel"` et `make typecheck` verts ;
  commit `feat(site): ajoute les types et les textes des fiches joueur et team`.

---

### Tâche 2 : tokens des fiches

**Fichiers :**
- Modifier : `apps/web/src/styles/abstracts/_tokens.scss`
- Test : `apps/web/src/styles/tokens.test.ts`

**Interfaces :**
- Produit :

```scss
// ---- Fiches joueur et team
$profile-banner-height: (
  'base': 96px,
  'md': 140px,
);
$profile-avatar-size: (
  'base': 88px,
  'md': 136px,
);
$team-logo-size: (
  'base': 72px,
  'md': 136px,
);
```

Déjà là et à employer : `$avatar-sm` / `$avatar-md` (effectif), `$qr-size-mobile` / `$qr-size-panel` (carte de partage),
`$color-green-text` (« Actuel »), `$color-dark-2` et `$color-on-dark` (tag sans logo), `$font-mono` (identifiants).

- [ ] **Étape 1** : six lignes dans le `test.each` des tokens ; ajouter aussi `['$color-green-text', '#00653d']` et un
  test « « Actuel » contraste à 4,5:1 au moins sur blanc et sur `$color-surface-alt` » (luminance comme le test de la
  bordure de champ). Les vues de tokens échouent.
- [ ] **Étape 2** : ajouter les tokens.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/styles"` ; commit `feat(site): ajoute les tokens des fiches`.

---

### Tâche 3 : `c-history-table` et libellés de rôle

**Fichiers :**
- Créer : `apps/web/src/composants/HistoryTable/{HistoryTable.tsx,roles.ts,history-table.scss}`,
  `…/c-history-table/page.tsx`, `docs/composants/c-history-table.md`
- Modifier : `fiche-joueur.{fr,en}.ts`, `fiche-team.{fr,en}.ts` (`demo`)
- Test : `…/HistoryTable/{HistoryTable.test.tsx,roles.test.ts}`, `…/c-history-table/page.test.tsx`,
  `apps/web/e2e/tests/demo/c-history-table.spec.ts`

**Interfaces :**
- Consomme : types et textes de la tâche 1, `formaterMois`, `formaterNombre`, `next/link`.
- Produit :

```ts
// roles.ts : repris par Roster (tâche 4)
export function libelleRole(tenu: RoleTenu, langue: Langue, nommerJoueur?: boolean): string;

// HistoryTable.tsx ; Adresse : (slug: string) => string | undefined
export function HistoryTable(p: { langue: Langue; adresse: Adresse; absents?: number } &
  ({ de: 'joueur'; passages: FicheJoueur['passages'] } | { de: 'team'; passages: FicheTeam['passages'] })): ReactNode;
```

`libelleRole` (morceaux joints par ` · `, FR) :

| Entrée | Sans `nommerJoueur` | Avec |
|---|---|---|
| joueur, Tekken 8 | `Tekken 8` | `Joueur · Tekken 8` |
| joueur, Tekken 8, capitaine | `Tekken 8 · capitaine` | `Joueur · Tekken 8 · capitaine` |
| joueur, sans jeu | `Joueur` | `Joueur` |
| manager, sans jeu | `Manager` | `Manager` |
| entraineur, Tekken 8 | `Entraîneur · Tekken 8` | `Entraîneur · Tekken 8` |

`capitaine` est ignoré hors du rôle de joueur.

Balisage (`de="joueur"` : `nommerJoueur`, première colonne « Team », cellule `[TAG] Nom` ; `de="team"` : « Joueur », le
pseudo) :

```
div.c-history-table
  table.c-history-table__tableau[role=table]            (si passages.length > 0)
    caption.u-sr-only                                    legende
    thead.c-history-table__tete[role=rowgroup] > tr[role=row] > th[role=columnheader][scope=col] × 4
    tbody[role=rowgroup] > tr.c-history-table__ligne[role=row]
      th.c-history-table__nom[role=rowheader][scope=row]   Link (prefetch={false}) si adresse(slug), sinon span
      td.c-history-table__role[role=cell]
      td.c-history-table__entree[role=cell]                time
      td.c-history-table__sortie[role=cell]                span.c-history-table__fleche[aria-hidden] « → », espace,
                                                           puis time ou span.c-history-table__actuel
  p.c-history-table__absents                             (si absents > 0)
```

Sans passage ni absent : `null`. La clé de ligne est le rang : deux passages peuvent avoir les mêmes champs.

- [ ] **Étape 1** : tests, vus en échec :
  - `roles.test.ts` : le tableau ci-dessus, et `captain`, `Coach`, `Player` en anglais.
  - `HistoryTable.test.tsx` : `passages=[]` et `absents` absent ou 0 → `''` ; `passages=[]`, `absents=3` → la phrase
    seule, aucun `<table>` ; ordre reçu conservé ; en-têtes des deux variantes en FR et EN ; `dateTime="2026-01"` et
    « janv. 2026 » / « Jan 2026 » ; les mêmes sous `vi.stubEnv('TZ', …)` `Pacific/Kiritimati` puis `Pacific/Pago_Pago` ;
    `sortie: null` → « Actuel » dans `__actuel`, aucun second `<time>` ; adresse rendue → un lien qui la porte telle
    quelle, `undefined` → aucun `<a>` ; chaque pseudo apparaît **une seule fois** dans le balisage ; départ puis retour :
    deux lignes ; rôles ARIA ci-dessus présents.
  - `page.test.tsx` : cas `team`, `joueur`, `sans-liens`, `long`, `avec-absents`, `tous-absents`.
  - e2e : dans le cas `team`, `getByRole('table', { name: 'Historique des passages' })` à 375 et 1440 px, avec quatre
    `columnheader` et le même nombre de `row` ; à 375 px l'en-tête mesure au plus 1 px de large, pseudo et rôle sont
    l'un sous l'autre, entrée et sortie à leur droite, la flèche est visible ; à 768 px l'en-tête est visible et la
    flèche cachée ; « Actuel » en `rgb(0, 101, 61)` ; liens ≥ 44 px (`zonesTropPetites`) ; sans JavaScript les liens
    sont là.
- [ ] **Étape 2** : implémenter. Si `make lint` refuse les rôles explicites comme redondants, désactiver la règle sur ces
  seules lignes, avec la raison. Style :
  - sous `md` : `__tableau`, `tbody` en `display: block` ; `__tete` masqué par `@include visually-hidden` (jamais
    `display: none`) ; `__ligne` en grille `minmax(0, 1fr) auto auto`, zones `'nom entree sortie' 'role entree sortie'`,
    `min-height: $control-lg`, trait `$color-line` dessous.
  - à partir de `md` : `display: table` / `table-row-group` / `table-row` / `table-cell`, `width: 100%`, lignes paires
    `$color-surface-alt`, en-têtes comme `c-table` (`type(meta)`, capitales, `$color-ink-3`), `__fleche` cachée.
  - `__nom` : `overflow-wrap: anywhere`, lien d'au moins `$tap-target` de haut ; `__entree`, `__sortie` :
    `white-space: nowrap` ; `__role` : `$color-ink-2` ; `__actuel` : `$color-green-text`, `$weight-medium`.
  - Données de démonstration fictives, dont un pseudo de 40 caractères sans espace et « Joueur · jeu · capitaine ».
- [ ] **Étape 3** : `make test-cible` sur les trois dossiers, `make e2e ARGS="tests/demo/c-history-table.spec.ts"`,
  captures relues à 375, 768, 1024, 1440 et 1920 px (contre 17a et 17b), fiche ; commit
  `feat(site): ajoute c-history-table`.

---

### Tâche 4 : `c-roster`

**Fichiers :**
- Créer : `apps/web/src/composants/Roster/{Roster.tsx,roster.scss}`, `…/c-roster/page.tsx`, `docs/composants/c-roster.md`
- Modifier : `fiche-team.{fr,en}.ts` (`demo`)
- Test : `…/Roster/Roster.test.tsx`, `…/c-roster/page.test.tsx`, `apps/web/e2e/tests/demo/c-roster.spec.ts`

**Interfaces :**
- Consomme : `libelleRole` (tâche 3), `Photo`, `initiales` (`../Card/initiales`), tokens `$avatar-sm` / `$avatar-md`.
- Produit : `Roster(p: { team: FicheTeam; langue: Langue; adresse: Adresse }): ReactNode`.

```
div.c-roster                                   (null si team.membres === 0)
  p.c-roster__nombre                           t.membres(…)
  ul.c-roster__liste[role=list]                (si team.effectif.length > 0)
    li.c-roster__carte
      span.c-roster__avatar[aria-hidden]       Photo (alt vide) ou initiales
      span.c-roster__texte
        Link | span .c-roster__pseudo
        span.c-roster__role                    une par rôle : libelleRole(r, langue)
        span.c-roster__depuis                  t.depuis(<time dateTime>)
```

`depuis` contient un `<time>` : couper la phrase autour d'un repère (`const [avant, apres] = t.depuis('\0').split('\0')`).

- [ ] **Étape 1** : tests, vus en échec :
  - `membres: 0` → `''` ;
  - « 1 membre », « 8 membres, dont 2 non affichés », « 8 members, 2 not shown » ; `membres: 3, non_affiches: 3,
    effectif: []` → « 3 membres, tous non affichés », aucune `<ul>` ; `1, 1` → « 1 membre, non affiché » ;
  - ordre reçu conservé ; photo (`alt=""`) ou initiales, toujours sous `aria-hidden` ;
  - deux rôles : **une** carte, deux `__role`, dans l'ordre reçu ; capitaine ; manager sans jeu (« Manager ») et avec
    (« Manager · Tekken 8 ») ;
  - « Depuis janv. 2026 » / « Since Jan 2026 », `dateTime="2026-01"`, identique sous les deux fuseaux de la tâche 3 ;
  - lien avec l'adresse reçue ; `undefined` : aucun `<a>` ; aucun titre (`h2` à `h4`).
  - `page.test.tsx` : cas `complet`, `sans-liens`, `masques`, `tous-masques`, `long`.
- [ ] **Étape 2** : implémenter. Style : une colonne sous `md`, lignes séparées d'un trait `$color-line`,
  `min-height: $control-lg`, avatar `$avatar-sm` ; à partir de `md`, grille de 2 colonnes (4 à partir de `lg`),
  `gap: sp(3)`, cartes bordées `$radius-box`, `padding: sp(3)`, avatar `$avatar-md`. Carte en `position: relative`, lien
  étendu à la carte par `::after` ; texte `min-width: 0`, `overflow-wrap: anywhere` ; rôle `$color-ink-2`, ancienneté
  `$color-ink-3`, `type(meta)`.
- [ ] **Étape 3** : e2e : `verifierDemo` ; aucun débordement à 375 px avec le pseudo de 40 caractères ; 1, 2 et 4 colonnes
  à 375, 768 et 1440 px ; un clic sur le bas d'une carte suit son lien ; liens ≥ 44 px. Contrôle visuel aux cinq
  largeurs, fiche ; commit `feat(site): ajoute c-roster`.

---

### Tâche 5 : `c-gamertags` et `c-share-card`

**Fichiers :**
- Créer : `apps/web/src/composants/Gamertags/{Gamertags.tsx,gamertags.scss}`,
  `…/ShareCard/{ShareCard.tsx,share-card.scss}`, `…/c-gamertags/page.tsx`, `…/c-share-card/page.tsx`,
  `docs/composants/{c-gamertags,c-share-card}.md`
- Modifier : `fiche-joueur.{fr,en}.ts` (`demo`), `apps/web/src/app/[langue]/(nu)/qr/[prefixe]/[code]/qr-plein-ecran.scss`
- Test : `…/Gamertags/Gamertags.test.tsx`, `…/ShareCard/ShareCard.test.tsx`, les deux `page.test.tsx`,
  `apps/web/e2e/tests/demo/{c-gamertags,c-share-card}.spec.ts`

**Interfaces :**
- Consomme : `Qr`, `Button`, `textesPartage`, `adresseComplete`, `sansSchema`, `cheminQr`, `localiser`, `LienCourt`,
  préfixes `j` et `e` (tâche 1).
- Produit :

```ts
export function Gamertags(p: { gamertags: FicheJoueur['gamertags']; langue: Langue }): ReactNode;
export function ShareCard(p: { lien: LienCourt; langue: Langue }): ReactNode;
```

```
dl.c-gamertags                                 (null si vide)
  div.c-gamertags__ligne > dt (plateforme) + dd[translate=no] (identifiant)

div.c-share-card
  div.c-share-card__qr        <Qr adresse taille={240} nom={t.nomQr(affichage)} />
  p.c-share-card__lien        affichage
  Button variante="tertiaire" pleineLargeur href={localiser(langue, cheminQr(lien))}   t.pleinEcran
```

- [ ] **Étape 1** : tests, vus en échec :
  - Gamertags : `[]` → `''` ; ordre reçu ; textes libres recopiés échappés (`<b>` reste du texte) ; aucun `<a>`, même si
    l'identifiant ressemble à une adresse.
  - ShareCard (`vi.stubEnv('SITE_URL', 'https://fbse.bj')`) : « fbse.bj/j/demo » en clair ; `role="img"` nommé « QR code
    vers fbse.bj/j/demo » ; lien `/qr/j/demo` (« Afficher en plein écran ») et `/en/qr/j/demo` (« Show full screen ») ;
    préfixe `e` de même ; aucun titre, aucun `<button>`.
  - `page.test.tsx` : gamertags `complet` (six), `long` (30 et 40 caractères), `vide` ; partage `joueur`, `code-long`
    (16 caractères).
  - e2e : Gamertags sans débordement à 375 px ; ShareCard : QR de 200 px à 375 px et 240 px à 1440 px, carré, lien de
    plein écran ≥ 44 px ; avec `javaScriptEnabled: false`, QR, lien en clair et lien de plein écran sont présents.
  - e2e, plein écran existant `/qr/d/open-national` : le `h1` a `text-transform: none` (§ 4 : un pseudo ou un nom garde sa
    casse ; vaut pour tous les préfixes).
- [ ] **Étape 2** : implémenter. Gamertags : ligne en `flex-wrap`, `justify-content: space-between`, `gap: sp(1) sp(3)` ;
  `dd` en `$font-mono` ; les deux en `min-width: 0; overflow-wrap: anywhere`. ShareCard : colonne centrée, `gap: sp(3)` ;
  `.c-share-card__qr .c-qr` large de `rem($qr-size-mobile)`, puis `rem($qr-size-panel)` à partir de `md` ; lien en
  `$font-mono`, `overflow-wrap: anywhere`. Le lien de la démonstration est fictif : le dire dans la fiche.
  `.p-qr__titre` : `text-transform: none` après `display-title`, rien d'autre ne change.
- [ ] **Étape 3** : `make test-cible` sur les dossiers des deux composants, e2e des deux fichiers, contrôle visuel aux cinq
  largeurs (contre l'aside de 3a), fiches ; commit `feat(site): ajoute c-gamertags et c-share-card`.

---

### Tâche 6 : `c-profile-header`

**Fichiers :**
- Créer : `apps/web/src/composants/ProfileHeader/{ProfileHeader.tsx,profile-header.scss}`,
  `…/c-profile-header/page.tsx`, `docs/composants/c-profile-header.md`
- Modifier : `fiche-joueur.{fr,en}.ts` (`demo`)
- Test : `…/ProfileHeader/ProfileHeader.test.tsx`, `…/c-profile-header/page.test.tsx`,
  `apps/web/e2e/tests/demo/c-profile-header.spec.ts`

**Interfaces :**
- Consomme : `FicheJoueur`, `LienCourt`, `Photo`, `initiales`, `SharePanel`, `formaterMois`, tokens de la tâche 2.
- Produit :
  `ProfileHeader(p: { joueur: FicheJoueur; langue: Langue; lien: LienCourt | null; adresseTeam: Adresse }): ReactNode`.

```
header.c-profile-header
  div.l-container.c-profile-header__contenu
    div.c-profile-header__bandeau                      neutre, vide
    div.c-profile-header__avatar[aria-hidden sans photo]   Photo ou initiales
    div.c-profile-header__texte
      h1.c-profile-header__pseudo
      p.c-profile-header__departement                  (si departement)
      ul.c-profile-header__teams[aria-label]           (si teams) : lien ou span ; tag en tuile aria-hidden, puis nom
      p.c-profile-header__depuis                       t.depuisBase(<time dateTime={depuis}>)
      ul.c-profile-header__jeux[aria-label]            (si jeux)
    div.c-profile-header__actions                      (si lien) <SharePanel lien langue />
```

- [ ] **Étape 1** : tests, vus en échec (fabrique `fiche(partiel)` dans le test) :
  - un seul `h1`, le pseudo ; photo avec `alt=""`, ou initiales sous `aria-hidden` ;
  - `departement: null`, `teams: []`, `jeux: []` : aucun élément correspondant ; tout absent : restent `h1` et « Dans la
    base depuis » ; aucun « · » ni trait dans le texte ;
  - deux teams, dans l'ordre reçu, avec l'adresse de `adresseTeam` ; `undefined` : aucun `<a>` dans la liste ;
  - « Dans la base depuis mars 2025 » / « In the database since Mar 2025 », identique sous les deux fuseaux ;
  - `lien` : « Partager » et le titre « Partager ce profil » ; `null` : aucun `__actions` ;
  - aucun texte « non réclamé », aucun chiffre de résultat, aucun onglet.
  - `page.test.tsx` : cas `complet`, `minimal`, `sans-partage`, `long` (pseudo de 40 caractères, département long, deux
    teams à noms de 60 caractères, cinq jeux).
  - e2e : à 375, 768, 1024, 1440 et 1920 px aucun débordement ; l'avatar chevauche le bandeau et le `h1` est entièrement
    sous lui ; `text-transform` du `h1` vaut `none` ; à 375 px « Partager » est à droite de l'avatar ; « Partager » ouvre
    le dialogue « Partager ce profil » ; sans JavaScript, « Partager » est un lien vers `/qr/j/…` ; liens et bouton
    ≥ 44 px.
- [ ] **Étape 2** : implémenter. Style :
  - `__bandeau` : `$color-surface-alt`, hauteur `$profile-banner-height` ; pleine largeur sous `md`
    (`margin-inline: -$gutter-mobile`), `$radius-box` au-delà.
  - `__contenu` : grille ; sous `md`, `auto minmax(0, 1fr)`, zones `'bandeau bandeau' 'avatar actions' 'texte texte'` ; à
    partir de `md`, `auto minmax(0, 1fr)`, actions sous le texte ; à partir de `nav`, `auto minmax(0, 1fr) auto`, actions
    en bas à droite (même seuil que `c-game-header`).
  - `__avatar` : cercle `$profile-avatar-size`, bordure `$color-surface`, `overflow: hidden`, `margin-top` négative
    (`sp(11)`, puis `sp(14)`), `position: relative` ; photo en `object-fit: cover`.
  - `__pseudo` : `display-title(h1)`, `text-transform: none`, `overflow-wrap: anywhere` ; `__texte` : `min-width: 0`.
  - `__teams` et `__jeux` : `flex-wrap`, `gap: sp(2)` ; jeux bordés `$radius-chip` ; tuile du tag `$color-dark-2` sur
    `$color-on-dark`, `$radius-chip`.
  - Démonstration : images par `imageDemo`, lien fictif (préfixe `j`, code `demo`).
- [ ] **Étape 3** : `make test-cible` sur les deux dossiers, e2e du fichier, contrôle visuel aux cinq largeurs contre 3a et
  3b, fiche ; commit `feat(site): ajoute c-profile-header`.

---

### Tâche 7 : `c-team-header`

**Fichiers :**
- Créer : `apps/web/src/composants/TeamHeader/{TeamHeader.tsx,team-header.scss}`, `…/c-team-header/page.tsx`,
  `docs/composants/c-team-header.md`
- Modifier : `fiche-team.{fr,en}.ts` (`demo`)
- Test : `…/TeamHeader/TeamHeader.test.tsx`, `…/c-team-header/page.test.tsx`,
  `apps/web/e2e/tests/demo/c-team-header.spec.ts`

**Interfaces :**
- Consomme : `FicheTeam`, `LienCourt`, `Photo`, `SharePanel`, `formaterMois`, tokens de la tâche 2 ; même structure et
  mêmes seuils que `ProfileHeader` (tâche 6), sans bandeau.
- Produit : `TeamHeader(p: { team: FicheTeam; langue: Langue; lien: LienCourt | null }): ReactNode`.

```
header.c-team-header
  div.l-container.c-team-header__contenu
    div.c-team-header__logo[aria-hidden]           Photo (alt vide) ou span.c-team-header__repli (le tag)
    div.c-team-header__nom
      h1.c-team-header__titre
      p.c-team-header__tag                         [CTN]
    ul.c-team-header__infos[role=list]             li, chacun si présent : jeux (« A · B »), « Ville, Département »,
                                                   t.club(nom), t.creee(<time>)
    div.c-team-header__actions                     (si lien) <SharePanel lien langue />
```

- [ ] **Étape 1** : tests, vus en échec :
  - un seul `h1`, le nom ; le tag hors du `h1` ; logo, ou tag dans `__repli` ; les deux sous `aria-hidden` ;
  - `jeux: []`, `club: null`, `creation: null` : aucun `li` correspondant ni libellé ; « Cotonou, Littoral » toujours là ;
  - club sans lien ; « Créée en janv. 2025 » / « Founded Jan 2025 », `dateTime="2025-01"`, identique sous les deux
    fuseaux ;
  - `lien` : « Partager » et « Partager la team » ; `null` : aucun `__actions` ; aucune « Affiche de recrutement ».
  - `page.test.tsx` : cas `complet`, `logo`, `minimal`, `long` (nom de 60 caractères, ville de 60, tag de 5, cinq jeux,
    club à long nom).
  - e2e : aucun débordement aux cinq largeurs ; `text-transform` du `h1` vaut `none` ; à 375 px logo à gauche du nom,
    infos dessous, « Partager » sur toute la largeur ; repli en fond `rgb(20, 20, 20)` et texte blanc ; dialogue
    « Partager la team » ; sans JavaScript, lien vers `/qr/e/…`.
- [ ] **Étape 2** : implémenter. Style : logo carré `$team-logo-size`, `$radius-card`, `overflow: hidden`, photo en
  `object-fit: contain` ; repli `$color-dark-2` / `$color-on-dark`, `$font-display`, `type(h3)` ; grille sous `md`
  `auto minmax(0, 1fr)`, zones `'logo nom' 'infos infos' 'actions actions'` ; à partir de `md`, infos sous le nom ; à
  partir de `nav`, actions à droite ; `__titre` comme le pseudo ; `__tag` en `$color-ink-3` (le gris `$color-ink-4` des
  maquettes ne passe pas 4,5:1) ; `__infos` en `flex-wrap`, `$color-ink-2`, `overflow-wrap: anywhere`.
- [ ] **Étape 3** : `make test-cible` sur les deux dossiers, e2e du fichier, contrôle visuel aux cinq largeurs contre 17a et
  17b, fiche ; commit `feat(site): ajoute c-team-header`.

---

### Tâche 8 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src/i18n apps/web/src/styles apps/web/src/composants/SharePanel apps/web/src/composants/HistoryTable apps/web/src/composants/Roster apps/web/src/composants/Gamertags apps/web/src/composants/ShareCard apps/web/src/composants/ProfileHeader apps/web/src/composants/TeamHeader apps/web/src/app/[langue]/(demo)/demo/composants"`.
- [ ] `make coverage-diff BASE=feature/joueurs-teams` : 100 % du code modifié.
- [ ] `make check-generated` et `make migrations-check` : sans objet (ni API ni migration).
- [ ] e2e : `make e2e-fixtures`, puis les six fichiers du lot et `tests/demo/c-share-panel.spec.ts` un à un par
  `make e2e ARGS="tests/demo/<fichier>"`, avec le jeton e2e du superviseur. La suite complète est laissée à la CI.
- [ ] Contrôle visuel final des six démonstrations à 375, 768, 1024, 1440 et 1920 px, en FR et EN.
- [ ] Périmètre :
  `make devteam-perimetre LOT=4-fiches PLAN=docs/superpowers/plans/joueurs-teams/4-fiches.md BASE=origin/feature/joueurs-teams` ;
  attendu : « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée, jamais le plan modifié pour la faire
  disparaître).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.

## Points de revue

1. Signatures, types et noms du contrat du § 18 inchangés ; aucun composant réutilisé modifié.
2. Aucun contenu doublé entre mobile et grand écran ; l'historique reste un tableau nommé à 375 px.
3. Aucune donnée absente ne laisse de libellé, de liste, de séparateur ou de conteneur orphelin.
4. Membres non affichés : un nombre, jamais un rôle, un jeu ni une date ; phrases justes en FR et EN, cas « tous »
   compris.
5. Mois identiques quel que soit le fuseau de la machine.
6. Pseudos et noms sans capitales forcées ; aucun débordement avec les cas longs.
7. « Actuel » en `$color-green-text`, lisible sans la couleur.
8. Sans JavaScript : partage, plein écran et liens fonctionnent. Aucune valeur de style hors tokens.

Pour toute UI : un test e2e **et** un contrôle visuel à 375, 768, 1024, 1440 et 1920 px.
