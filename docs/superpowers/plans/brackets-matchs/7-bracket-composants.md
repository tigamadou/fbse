# Lot 7 — Composants du bracket — Plan

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Étapes à cases `- [ ]`.

**Objectif** : livrer `c-bracket-match`, `c-bracket-rounds`, `c-group-table`, `c-phase-switch`, les types du bracket, les
noms de tours et la phrase d'un match (fr, en), et les tokens des lots 7 à 10. Aucune page réelle, aucun appel à l'API.

**Architecture** : composants sans état ni `'use client'`, tout en liens. Le lot 8 importera côté client
`BracketMatch` et `bracket-tours.ts` : ni module réservé au serveur, ni client d'API.

**Stack** : Next.js 16, React 19, SCSS natif, Vitest, Playwright, axe.

**Spec** : `docs/superpowers/specs/2026-12-28-4b-brackets-matchs.md`, § 4, 5, 7, 8, 13, 16 (fait autorité). Maquettes : écran 5b, cartes de 5a et 5c (`design/source/Bracket.dc.html`,
`design/screens/L2-competitions/Bracket.jpg`). Critères du § 13 couverts (part composants) : « Pages »
(1er et 3e), « Ensemble » (captures, FR/EN).

## Exécution

- **Mission** : `brackets-matchs` · **Issue** : à compléter au lancement
- **Branche** : `feature/brackets-matchs-7-bracket-composants` · **Base** : `feature/brackets-matchs` · **Profil** :
  complet · **Dépendances** : aucun lot (la 4a fusionnée dans `develop` avant la branche de mission).
- Un commit par tâche sur la branche du lot, `make` dans son worktree : Conventional Commits en français, une ligne,
  sans numéro d'issue ni trailer, jamais de co-auteur IA, de `--force` ni de `--no-verify`.

## Avancement

Statut : ✅ fait · Prochaine tâche : aucune

- [x] **Tâche 1** Types, textes, noms de tours et phrase · `feature/brackets-matchs-7-bracket-composants`
- [x] **Tâche 2** Tokens du bracket, du match et des résultats
- [x] **Tâche 3** `c-bracket-match`
- [x] **Tâche 4** `c-bracket-rounds`
- [x] **Tâche 5** `c-group-table` et `c-phase-switch`
- [x] **Tâche 6** Vérification du lot

> Reprise : (vide)

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- `MatchServi` porte aussi `format: FormatPhase` ; `nomTour` et `phraseMatch` le reçoivent toujours (« Finale gagnants » en double élimination, « Finale » en simple). Le champ est donc obligatoire, non facultatif.
- Les tokens des lots 8 à 10 sont posés ici ; les lots 9 et 10 attendent ce lot et peuvent importer `nomTour`.
- Les composants sont importables par un composant client : ni `async`, ni `server-only`.
- « Joueur non affiché » s'écrit « Player not shown » en anglais, dans tous les lots.

## Fichiers du lot (exclusifs)

- `apps/web/src/api/bracket*.ts` [nouveau]
- `apps/web/src/i18n/dictionnaires/bracket.*` [nouveau]
- `apps/web/src/styles/**`
- `apps/web/src/composants/BracketMatch/**` [nouveau]
- `apps/web/src/composants/BracketRounds/**` [nouveau]
- `apps/web/src/composants/GroupTable/**` [nouveau]
- `apps/web/src/composants/PhaseSwitch/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-bracket-match/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-bracket-rounds/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-group-table/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-phase-switch/**` [nouveau]
- `apps/web/e2e/tests/demo/c-bracket-match.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-bracket-rounds.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-group-table.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-phase-switch.spec.ts` [nouveau]
- `docs/composants/c-bracket-match.md` [nouveau]
- `docs/composants/c-bracket-rounds.md` [nouveau]
- `docs/composants/c-group-table.md` [nouveau]
- `docs/composants/c-phase-switch.md` [nouveau]
- `docs/superpowers/plans/brackets-matchs/7-bracket-composants.md` (ce plan : Avancement)

## Fichiers en lecture seule

Tout le reste, dont `apps/web/src/api/{annuaires,images,tournois,schema.d}.ts`, `apps/web/src/composants/{Table,Demo}/**`,
`apps/web/e2e/outils/**`, `apps/api/**`, `design/**`. Besoin d'y toucher → **s'arrêter, le signaler dans l'issue**.

## À vérifier au lancement

- `StatutTournoi` exporté par `@/api/tournois` (4a) ; le lot 4 y ajoutera `'en-direct'`.
- `$agenda-day-height` (4a) présent dans `_tokens.scss` : le lot 10 le reprend.
- Lot 1 : `tour` commence à 1 ; `tours` = nombre de tours du tableau du match ; `position` ordonne un tour.
- Lot 1 : second match de grande finale en `tour: 2`, `tours: 2` ; `tableau: 'petite-finale'`.
- Lot 1 : élimination simple en `'gagnants'` ; poule en `'poule'`, `groupe` dès 1, `journee` remplie en championnat.
- Lot 4 : `Bracket.jeu` est le slug d'un des `jeux` ; match `exempte` : un camp `{ genre: 'exempt' }`.

## Contraintes globales

- Test d'abord, vu en échec ; 100 % du code modifié couvert. Pas de mock de la base ; fabriques ; ni `retry` ni attente
  fixe ; ne pas changer le code de production pour un mauvais test : le signaler. Tout passe par `make`.
- Aucun framework CSS ; valeurs des tokens seuls ; BEM ; mobile d'abord ; `@use`. Aucun texte en dur.
- **Vainqueur par la graisse** et un texte lu, jamais par la couleur, et d'après `match.vainqueur`, jamais le score.
- **Rouge réservé au direct** : aucun `$color-red*` hors d'un état `en-direct`.
- WCAG 2.1 AA ; anglais 30 % plus long ; tout fonctionne sans JavaScript. Signatures du § 16, plus `format` facultatif.
- Démonstrations fictives, dates fixes, modèle `c-venue-specs` ; e2e par `verifierDemo`.

## Décisions de ce lot

- `format?` s'ajoute à `nomTour`, `titreTour`, `phraseMatch`, `BracketMatch` : `tableau`, `tour`, `tours` ne
  distinguent pas « Finale » de « Finale gagnants ». `nomTour` au singulier, `titreTour` au pluriel.
- Carte : nom accessible = la phrase seule ; un seul lien, vers le match. Exempté : ni lien ni score. Arbitre absent.
- Gris des perdants et byes : `$color-ink-3` (la maquette ne contraste pas assez).
- `BracketRounds` porte le sélecteur de tableau (la page ne donne que `tableau`), la petite finale sous la finale et les
  matchs de poule (`'poule'`, un titre par poule).
- La page pose `departage` une fois (lot 12). « Q » : place qualificative, la fin de phase étant inconnue.
- Changement de jeu : `adresse(jeu, 0)`, 0 = phase par défaut.

---

### Tâche 1 : types, textes, noms de tours et phrase

**Fichiers :**
- Créer : `apps/web/src/api/{bracket,bracket-tours}.ts`, `apps/web/src/i18n/dictionnaires/bracket.{fr,en}.ts`
- Test : `apps/web/src/api/{bracket,bracket-tours}.test.ts`, `apps/web/src/i18n/dictionnaires/bracket.test.ts`

**Interfaces :**
- Consomme : `JeuCite`, `TeamCitee`, `DepartementCite` (`./annuaires`), `ImageServie`, `StatutTournoi`, `Langue`, `choisir`.
- Produit (`bracket.ts`, types seuls ; le lot 12 ajoutera la lecture) : `Camp`, `EtatMatch`, `Tableau`, `FormatPhase`,
  `MatchServi`, `Manche`, `LigneGroupe`, `Bracket`, **en toutes lettres** d'après le § 16 ; `Bracket.tournoi.statut` :
  `StatutTournoi | 'en-direct'`.
- Produit (`bracket-tours.ts`) :

```ts
type Tour = Pick<MatchServi, 'tableau' | 'tour' | 'tours' | 'journee' | 'groupe'>;
export function nomTour(m: Tour, langue: Langue, format?: FormatPhase): string;
export function titreTour(m: Tour, langue: Langue, format?: FormatPhase): string;
export function nomCamp(camp: Camp, langue: Langue): string;
export function phraseMatch(match: MatchServi, langue: Langue, format?: FormatPhase): string;
```

Noms des tours (`reste = tours - tour`) :

| Cas | FR (singulier ; `(s)` au titre) | EN |
|---|---|---|
| gagnants, reste 0 | `Finale` ; `double` : `Finale gagnants` | `Final` ; `Winners final` |
| reste 1 à 4 | `Demi-finale(s)`, `Quart(s) de finale`, `Huitième(s) de finale`, `Seizième(s) de finale` | `Semi-final(s)`, `Quarter-final(s)`, `Round of 16`, `Round of 32` |
| reste 5 à 7 | `32e(s)`, `64e(s)`, `128e(s) de finale` | `Round of 64`, `Round of 128`, `Round of 256` |
| perdants | reste 0 : `Finale perdants` ; sinon `Perdants, tour n` | `Losers final`, `Losers round n` |
| grande finale | `Grande finale` ; `tour: 2` : `Grande finale, second match` | `Grand final`, `Grand final reset` |
| petite finale | `Match pour la 3e place` | `Third-place match` |
| poule | `Poule n` (omise en `championnat`), `Journée n`, séparés par une virgule ; aucun : `Tour n` | `Group n`, `Matchday n`, `Round n` |

`nomCamp` : joueur ou team : `nom` ; `masque` : `Joueur non affiché` / `Player not shown` (§ 7, team comprise) ;
`exempt` : `exempté` / `bye` ; `attente` : `vainqueur de M12`, `perdant de M12` (`winner of M12`, `loser of M12`) ; sans
`issue` ou `match` : `à déterminer` / `to be decided`.

`phraseMatch` : `M<numéro>, <nomTour, minuscule initiale>, …` puis :

| Cas | Suite (FR) |
|---|---|
| terminé | `Kpakpato 2, Ayaba 1, vainqueur Kpakpato` |
| nul (BO2) | `Kpakpato 1, Ayaba 1, match nul` |
| en direct | `Kpakpato 2, Ayaba 1, en direct` (sans score : `Kpakpato contre Ayaba, en direct`) |
| à venir | `Kpakpato contre Ayaba, à venir` |
| forfait `a` ou `b` | `Kpakpato contre Ayaba, forfait de Kpakpato, vainqueur Ayaba` |
| double forfait ; annulé | `…, double forfait` ; `…, annulé` |
| exempté | `Kpakpato, exempté` (camp `exempt` non répété) |

Dictionnaire (export par défaut, lu aussi côté client) : ces noms et tous les libellés des tâches 3 à 5, les tableaux
(`Gagnants`, `Perdants`, `Grande finale`), les formats (`Poules`, `Championnat`, `Élimination simple`, `Élimination
double`), `departage` (les cinq critères du § 5, dans l'ordre), `demo` ; anglais correspondant.

- [ ] **Étape 1** : tests, vus en échec :
  - types : un `Bracket` complet passe `satisfies` ; `// @ts-expect-error` sur `{ genre: 'masque', nom: 'x' }` (échec vu
    avec `make typecheck`) ;
  - chaque ligne des deux tableaux, fr et en ; `tour: 1, tours: 8` donne « 128es de finale » ; finale `double` contre
    `simple` ; `championnat` sans « Poule » ;
  - la phrase du § 8, exacte : `M12, quart de finale, Kpakpato 2, Ayaba 1, vainqueur Kpakpato` ; score 2–1 avec
    `vainqueur: 'b'` annonce B ; deux camps masqués ;
  - dictionnaire : mêmes clés fr et en à toute profondeur.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/api apps/web/src/i18n"` et `make typecheck` verts ; commit
  `feat(site): ajoute les types et les textes du bracket`.

---

### Tâche 2 : tokens du bracket, du match et des résultats

Les lots 9, 10 et 13 à 15 n'écrivent pas dans `src/styles/**` : leurs tokens sont posés ici.

**Fichiers :** modifier `apps/web/src/styles/abstracts/_tokens.scss` ; test `apps/web/src/styles/tokens.test.ts`.

**Interfaces — produit, sous `// ---- Bracket et matchs` :**

- Lots 7 et 8 : `$bracket-node-width` 196px, `$bracket-column-gap` 52px, `$bracket-dot` 6px, `$bracket-line`
  `1px solid $color-line-strong`, `$bracket-line-display` `2px solid $color-line-strong`, `$bracket-panel-width` 360px,
  `$minimap-size` `('width': 172px, 'height': 124px)`, `$qr-size-display` 176px.
- Lot 9 : `$match-avatar-size` `('base': 64px, 'md': 104px)`, `$match-winner-ring` `2px solid $color-ink`,
  `$match-aside-width` 380px, `$match-capture-ratio` `#{'16 / 9'}`, `$match-col-round` 100px, `$match-col-score` 80px,
  `$match-date-width` 110px.
- Lot 10 : `$result-feed-max` 1100px, `$result-podium-width` 420px, `$result-rank-width` 48px (« 3e–4e »),
  `$standings-rank-width` 96px (« 129e–192e »), `$medal-dot` `('base': 8px, 'md': 10px)`.

`$type-scale`, `clé mobile/desktop lh` : `bracket-meta` 12/12 1.3, `bracket-nom` 13/13 1.3, `bracket-score` 28/28 1,
`affichage-titre` 26/26 1.2, `affichage-texte` 18/19 1.25 (lots 7 et 8) ; `match-nom` 17/36 1.2, `match-score` 44/84 1,
`match-tiret` 24/40 1 (lot 9).

- [ ] **Étape 1** : ces valeurs ajoutées aux tables de `tokens.test.ts`, vues en échec.
- [ ] **Étape 2** : ajouter les tokens ; tout token découvert ensuite s'ajoute ici, avec son test.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/styles"` vert ; commit
  `feat(site): ajoute les tokens du bracket et des matchs`.

---

### Tâche 3 : `c-bracket-match`

**Fichiers :**
- Créer : `apps/web/src/composants/BracketMatch/{BracketMatch.tsx,bracket-match.scss}`,
  `…/demo/composants/c-bracket-match/{page.tsx,donnees.ts}`, `docs/composants/c-bracket-match.md`
- Test : `…/BracketMatch/BracketMatch.test.tsx`, `…/c-bracket-match/page.test.tsx`,
  `apps/web/e2e/tests/demo/c-bracket-match.spec.ts`

**Interfaces :**
- Consomme : tâches 1 et 2, `formaterHeure`.
- Produit : `export function BracketMatch(p: { match: MatchServi; langue: Langue; adresse?: string; dense?: boolean;
  format?: FormatPhase }): ReactNode;`
- Produit (`donnees.ts`, repris ensuite) : fabriques `joueur`, `match`, `bracket` (partiels) et
  `tableauDouble(participants)`, tous les matchs d'une double élimination.

Balisage : racine `a.c-bracket-match` (avec `adresse`) ou `div` ; `--dense`, `is-direct`, `is-exempte`.
`span.u-sr-only` : `phraseMatch`, puis heure et poste (à venir ou en direct), puis `corrige`. Puis `span aria-hidden` :
ligne `M9 · 15 h 00 · Poste 10` (+ « En direct » en `$color-red-text`) et deux lignes de camp (`is-winner` /
`is-loser`) : `camp.tete`, `nomCamp` (une ligne, coupé), score. « forfait » à la place du score du camp fautif (les deux
si `double`). Jamais de `nom_civil`, d'image ni de département.

- [ ] **Étape 1** : tests, vus en échec (`renderToStaticMarkup`) :
  - `is-winner` sur le camp de `vainqueur`, `is-loser` sur l'autre ; `vainqueur: null` : ni l'un ni l'autre ;
  - `masque` : « Joueur non affiché », ni tête de série, ni slug, ni nom dans tout le HTML, même si l'objet reçu porte
    des champs en trop ;
  - attente ; exempté (aucun `<a>` même avec `adresse`) ; à venir sans score ; en direct (`is-direct`) ; forfait simple
    et double ; corrigé ; sans horaire ni poste (aucun séparateur orphelin) ;
  - hors `.u-sr-only`, tout texte est sous `aria-hidden="true"` ; un `<a>` au plus ;
  - `en` : aucun texte d'interface français ; heure au fuseau du Bénin avec `TZ` extrême.
- [ ] **Étape 2** : implémenter : `width: 100%` (le parent fixe la largeur) ; cadre `$color-line`, `is-direct`
  `$color-red` ; lignes `min-height: $control-md`, `sp(7)` en dense ; gagnant `$weight-bold`, perdant `$weight-regular`
  et `$color-ink-3` ; `min-width: 0`, ellipse ; focus visible.
- [ ] **Étape 3** : démonstration (chaque état, dense ou non, nom de 40 caractères, largeur `$bracket-node-width`). E2E :
  `verifierDemo` ; nom accessible d'un lien égal à la phrase ; graisses calculées 700 et 400 ; aucun rouge calculé hors
  `.is-direct` ; aucun débordement. Contrôle visuel contre 5a et 5b ; fiche ; commit
  `feat(site): ajoute c-bracket-match`.

---

### Tâche 4 : `c-bracket-rounds`

**Fichiers :**
- Créer : `apps/web/src/composants/BracketRounds/{BracketRounds.tsx,bracket-rounds.scss}`,
  `…/c-bracket-rounds/page.tsx`, `docs/composants/c-bracket-rounds.md`
- Test : `…/BracketRounds/BracketRounds.test.tsx`, `…/c-bracket-rounds/page.test.tsx`,
  `apps/web/e2e/tests/demo/c-bracket-rounds.spec.ts`

**Interfaces :**
- Consomme : `Bracket`, `BracketMatch`, `titreTour`, fabriques.
- Produit : `export function BracketRounds(p: { bracket: Bracket; langue: Langue; tableau: Tableau; tour: number;
  adresseTour: (tableau: Tableau, tour: number) => string; adresseMatch: (numero: number) => string }): ReactNode;`

Format : `bracket.phases` à l'`ordre` `bracket.phase`. Tableau absent : le premier présent ; tour hors bornes : ramené
dans les bornes. `div.c-bracket-rounds` : `nav` des tableaux (deux au moins, `aria-current="true"`) ; `nav` des tours :
lien précédent (`←`, nom masqué), `h2` `titreTour`, « Tour 2 sur 4 » (masqué, doublé de points `aria-hidden`), lien
suivant ; au premier et au dernier tour, case vide `aria-hidden` ; `ol role="list"` des matchs par `position`. En poule :
un `h3` « Poule n » et un `ol` par poule (aucun `h3` en championnat). Aucun match : `aucunMatch`. `next/link`,
`prefetch={false}`. Visible à toutes les largeurs (le lot 8 et la page décident du masquage), centré, limité à
`$reading-width`.

- [ ] **Étape 1** : tests, vus en échec :
  - seuls les matchs du tableau et du tour demandés, par position ; `adresseMatch` appelé pour eux seuls, jamais pour un
    `exempte` ;
  - sélecteur absent en simple et en poules ; deux ou trois entrées en double selon les matchs présents ;
  - petite finale sous la finale au dernier tour seulement ; `tableau: 'petite-finale'` rend ce tour ;
  - premier et dernier tour : un seul lien ; `tour: 0` ou `99`, tableau absent : pas d'exception ;
  - grande finale à deux matchs : deux tours ; poules : un titre par poule ; `matchs: []` : la phrase, aucune liste ;
  - **poids** : `tableauDouble(128)`, tour 1 (64 matchs) : `gzipSync` du rendu ≤ 8 Ko, aucun match d'un autre tour.
    Au-delà : alléger le balisage, ne pas relever la borne.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : démonstration (quarts à 13 joueurs de la maquette ; grande finale ; championnat ; poules ; 64
  matchs). E2E : `verifierDemo` ; tabulation : tableaux, tours, puis matchs de haut en bas ; `Entrée` suit l'adresse ;
  sans JavaScript, mêmes liens ; `zonesTropPetites` vide ; aucun débordement, anglais compris. Contrôle visuel contre
  5b ; fiche ; commit `feat(site): ajoute c-bracket-rounds`.

---

### Tâche 5 : `c-group-table` et `c-phase-switch`

**Fichiers :**
- Créer : `apps/web/src/composants/GroupTable/{GroupTable.tsx,group-table.scss}`,
  `…/PhaseSwitch/{PhaseSwitch.tsx,phase-switch.scss}`, `…/c-group-table/page.tsx`, `…/c-phase-switch/page.tsx`, leurs
  deux fiches
- Test : un `*.test.tsx` par composant, les deux `page.test.tsx`, les deux e2e `tests/demo/`

**Interfaces :**
- Consomme : `Bracket`, `LigneGroupe`, `Table` (sans colonne triable, `id` `poule-<n>`), `nomCamp`.
- Produit : `export function GroupTable(p: { groupe: Bracket['groupes'][number]; format: FormatPhase; langue: Langue;
  adresseCamp: (camp: Camp) => string | undefined }): ReactNode;`
- Produit : `export function PhaseSwitch(p: { bracket: Bracket; langue: Langue;
  adresse: (jeu: string, phase: number) => string }): ReactNode;`

`GroupTable` : `section`, `h2` « Poule n » (« Championnat » dans ce format) ; Rang, Participant (`th scope="row"`), J, V,
N (championnat, ou si un nul existe), D, Manches (`4–1`), Pts (championnat) ; en-têtes courts avec `abbr` long.
`rang <= qualifies` : « Q » (`aria-hidden`) et texte masqué ; `aleatoire` : astérisque et texte masqué ; légende des
seules marques présentes. `adresseCamp` pour `joueur` et `team` seuls. Ordre reçu.

`PhaseSwitch` : `nav` des jeux si `jeux.length > 1`, `nav` des phases si `phases.length > 1`, `aria-current="true"` sur
le choix ; sinon `null`. Phases de même format numérotées (« Poules 1 », « Poules 2 »). Défilement local, comme `c-tabs`.

- [ ] **Étape 1** : tests, vus en échec :
  - colonnes selon format et nuls ; `qualifies: 0` : ni « Q » ni légende ; tirage au sort signalé ;
  - camp masqué : texte seul, `adresseCamp` jamais appelé pour lui, points et manches présents ; adresse `undefined` :
    aucun `<a>` ;
  - `PhaseSwitch` : un jeu et une phase : `''` ; jeux : `adresse(slug, 0)` ; phases : `adresse(bracket.jeu, ordre)` ;
  - **poids** : 32 poules de 4 : `gzipSync` des 32 tableaux ≤ 10 Ko.
- [ ] **Étape 2** : implémenter ; `overflow-wrap: anywhere` ; sous `md`, défilement dans le cadre de `Table`.
- [ ] **Étape 3** : démonstrations (championnat à six avec nuls ; poule de huit avec tirage au sort et camp masqué ;
  trois phases et deux jeux). E2E : `verifierDemo` ; à 375 px le cadre défile au clavier, la page ne déborde pas ; liens
  ≥ 44 px ; sans JavaScript. Contrôle visuel ; fiches ; commit `feat(site): ajoute c-group-table et c-phase-switch`.

---

### Tâche 6 : vérification du lot

- [ ] `make lint`, `make typecheck`, `make check-generated`, `make migrations-check` verts.
- [ ] `make test-cible T="apps/web/src/api apps/web/src/i18n apps/web/src/styles apps/web/src/composants apps/web/src/app/[langue]/(demo)/demo/composants"`
- [ ] `make coverage-diff BASE=feature/brackets-matchs` : 100 % du code modifié.
- [ ] `make e2e-fixtures` puis, avec le jeton e2e, `make e2e ARGS="tests/demo/<fichier>"` pour les quatre fichiers.
- [ ] Contrôle visuel : 375, 768, 1024, 1440 et 1920 px, fr et en, et une passe en niveaux de gris.
- [ ] `make poids` : aucune page livrée ; plafonds inchangés.
- [ ] `make devteam-perimetre LOT=7-bracket-composants PLAN=docs/superpowers/plans/brackets-matchs/7-bracket-composants.md BASE=origin/feature/brackets-matchs` :
  « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.

## Points de revue

1. **Mineurs** : d'un camp `masque`, ni nom, ni slug, ni tête de série, ni lien, visibles, lus ou en attribut.
2. Liens morts : bye, camp sans adresse, au-delà du premier ou dernier tour.
3. Poids : au lot 12, le budget « standard » laisse environ 30 Ko hors JavaScript et polices, données sérialisées
   comprises.
