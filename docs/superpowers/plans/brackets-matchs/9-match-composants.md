# Lot 9 — Composants de la fiche et des listes de matchs — Plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche, tests d'abord (`- [ ]`).

**Objectif** : livrer `c-match-header`, `c-game-scores`, `c-head-to-head`, `c-match-list`, l'extension de `c-match-row`,
leurs types et textes (fr, en). Aucune page réelle, aucun appel à l'API : tout se prouve en démonstration.

**Architecture** : composants serveur sans JavaScript. Titres de bloc, fil d'Ariane, capture, précédent et
suivant, retour au bracket, groupes par journée et pagination sont à la page (lot 13).

**Stack** : Next.js 16, React 19, TypeScript, SCSS natif, Vitest (+ Testing Library), Playwright, axe.

**Spec** : `docs/superpowers/specs/2026-12-28-4b-brackets-matchs.md`, § 4, 5, 7, 8, 13, 16 (« Organisation du travail » ;
elle fait autorité). Écrans 6a et 6b (`design/source/Match.dc.html`, `design/screens/L2-competitions/Match.jpg`) et liste
« Matchs » de `design/source/Profil Joueur.dc.html`. Plan de la mission `brackets-matchs`, lot 9-match-composants, sur 16.

## Exécution

- **Mission** : `brackets-matchs` · **Issue** : à compléter au lancement
- **Branche** : `feature/brackets-matchs-9-match-composants` · **Base** : `feature/brackets-matchs` · **Profil** : complet
- **Dépendances** (à fusionner avant) : `7-bracket-composants`.
- Commandes `make` dans le worktree du lot. Un commit par tâche : Conventional Commits en français, une ligne, sans numéro
  d'issue ni trailer, jamais de co-auteur IA, de `--force` ni de `--no-verify`.

## Avancement

Statut : ✅ fait · Prochaine tâche : aucune

- [x] **Tâche 1** Types, textes, nom d'un camp · `feature/brackets-matchs-9-match-composants`
- [x] **Tâche 2** Extension de `c-match-row`
- [x] **Tâche 3** `c-match-header`
- [x] **Tâche 4** `c-game-scores`
- [x] **Tâche 5** `c-head-to-head`
- [x] **Tâche 6** `c-match-list`
- [x] **Tâche 7** Vérification du lot

> Reprise : (vide)

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Ce lot attend le 7. `HeadToHead` reçoit `tour(ligne)` et `MatchList` les champs facultatifs `jour`, `camp`, `lang` : ils entrent au contrat.
- `Confrontations.derniers[]` porte `format`, `journee`, `groupe` ; `gagnes` et `score` suivent l'ordre des camps a et b.

## Fichiers du lot (exclusifs)

- `apps/web/src/api/matchs*.ts` [nouveau]
- `apps/web/src/i18n/dictionnaires/match.*` [nouveau]
- `apps/web/src/composants/MatchRow/**`
- `apps/web/src/composants/MatchHeader/**` [nouveau]
- `apps/web/src/composants/GameScores/**` [nouveau]
- `apps/web/src/composants/HeadToHead/**` [nouveau]
- `apps/web/src/composants/MatchList/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-match-row/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-match-header/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-game-scores/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-head-to-head/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-match-list/**` [nouveau]
- `apps/web/e2e/tests/demo/c-match-row.spec.ts`
- `apps/web/e2e/tests/demo/c-match-header.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-game-scores.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-head-to-head.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-match-list.spec.ts` [nouveau]
- `docs/composants/c-match-row.md`
- `docs/composants/c-match-header.md` [nouveau]
- `docs/composants/c-game-scores.md` [nouveau]
- `docs/composants/c-head-to-head.md` [nouveau]
- `docs/composants/c-match-list.md` [nouveau]
- `docs/superpowers/plans/brackets-matchs/9-match-composants.md` (ce plan : Avancement)

## Fichiers en lecture seule

Tout le reste, dont `apps/web/src/styles/**` (lot 7), `apps/web/src/api/**` hors `matchs*`, `apps/web/src/i18n/*.ts`,
les autres dictionnaires (dont `cartes.*`) et composants (dont la planche), `apps/web/e2e/outils/**`, `apps/api/**`,
`design/**`. Besoin d'y toucher, ou token manquant → **s'arrêter et le signaler dans l'issue**.

## À vérifier au lancement

- `Page` exporté par `apps/web/src/api/fiche-tournoi.ts` (4a).
- Lot 4 : `MatchServi` et `Camp` servis conformes au § 16.
- Lot 5 : `Confrontations.gagnes` et `derniers[].score` sont **orientés comme les camps `a` et `b` du match affiché**.
- Lot 5 : `derniers[]` porte-t-il `journee` et `groupe` (voir Décisions) ; forme de `jour` = `AAAA-MM-JJ`.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. 100 % du code modifié couvert, démonstrations comprises. Pas de mock de la
  base ni de l'ORM ; fabriques. Ni `retry` ni attente fixe. Jamais de code de production changé pour un mauvais test.
- Tout passe par `make` ; `test-cible` et `coverage-diff` jamais en même temps.
- Tokens seuls, BEM, mobile d'abord (375 px puis `mq()`), `@use`. Aucun `'use client'` ; liens `next/link` avec
  `prefetch={false}`, utilisables sans JavaScript.
- FR / EN (+30 %). WCAG 2.1 AA, zones de 44 px, aucune animation. Couleur jamais seule ; rouge pour le direct seul.
- **Aucun titre** (`h1` à `h6`) dans les composants. **Aucun import du lot 7** : les noms de tour arrivent en texte.
- **L'arbitre n'est jamais montré**, ni son nom ni le mot.
- Données de démonstration fictives, aucun `jeu-*.jpg`.
- Par nouveau composant : démonstration `page.tsx` (`PageDemo` / `Exemple`, `indexer: false`, 404 de langue inconnue),
  `page.test.tsx` (fr, en, métadonnées, 404), spec e2e (`verifierDemo`), fiche, contrôle visuel à 375, 768, 1024, 1440 et
  1920 px. Données partagées dans `c-match-header/donnees.ts`.
- E2E en local : les fichiers du lot seuls (`make e2e ARGS="tests/demo/<fichier>"`, jeton e2e du superviseur).

## Points de revue

1. **Mineurs** : un camp `masque` ne produit ni lien, ni image, ni team, ni département, et `adresseCamp` n'est jamais
   appelé avec lui. Les confrontations disparaissent dès qu'un camp n'est ni `joueur` ni `team`.
2. **Vainqueur** : lu dans `match.vainqueur` seulement, jamais déduit du score ; lisible en noir et blanc.
3. **Forfait, double forfait, nul, annulé** : aucun vainqueur inventé, aucun score affiché sur un forfait.
4. **Accueil et planche** : `MatchRow` sans les nouvelles propriétés rend le même HTML.
5. **Dates** : `horaire` à l’heure du Bénin ; `jour` découpé en texte, sans `Date`.
6. Personnages en texte libre : signaler si la saisie permet d'y écrire un pseudo de joueur masqué.

## Décisions de ce lot

| Sujet | Décision |
|---|---|
| `c-match-row` | Étendu par trois propriétés facultatives (tâche 2), pas de second composant de ligne |
| Nul (BO2) | `etat === 'termine'`, `vainqueur === null`, `forfait === ''` : « Match nul », aucun camp marqué ni grisé |
| Capture | À la page ; texte sans auteur |
| Ajout : `HeadToHead` | Propriété `tour(ligne)` : le contrat ne donne aucun texte pour nommer le tour d'une confrontation ; le lot 13 y passe `nomTour` |
| Ajout : `MatchList` | Champs facultatifs `jour`, `camp`, `lang` : la liste du profil montre la date, le joueur en premier, « Victoire » ou « Défaite » |
| Avatars | `$avatar-lg`, puis dès `md` `$logo-tile-height` (104 px) ; aucun token à ajouter |

---

### Tâche 1 : types, textes, nom d'un camp

**Fichiers :** créer `apps/web/src/api/matchs.ts`, `matchs-camp.ts`,
`apps/web/src/i18n/dictionnaires/match.{fr,en}.ts` ; tests `matchs.test.ts`, `matchs-camp.test.ts`, `match.test.ts`.

**Interfaces :**
- Consomme : `JeuCite`, `TeamCitee`, `DepartementCite` (`./annuaires`), `ImageServie` (`./images`), `Page`
  (`./fiche-tournoi`), `Langue`.
- Produit, types écrits en toutes lettres d'après le § 16 : `Camp`, `EtatMatch`, `Tableau`, `FormatPhase`, `MatchServi`,
  `Manche`, `MatchsTournoi`, `FicheMatch`, `Confrontations`. Aucune lecture de l'API (lot 13).
- Produit : `nomCamp(camp: Camp, langue: Langue): string` ; `estNomme(camp): camp is Extract<Camp, { genre: 'joueur' | 'team' }>` ;
  `estNul(m: Pick<MatchServi, 'etat' | 'vainqueur' | 'forfait'>): boolean`.

| Clé | FR | EN |
|---|---|---|
| `camp.masque` · `.exempt` · `.aDeterminer` | Joueur non affiché · Exempté · À déterminer | Player not shown · Bye · To be decided |
| `camp.vainqueurDe(n)` · `.perdantDe(n)` | Vainqueur de Mn · Perdant de Mn | Winner of Mn · Loser of Mn |
| `vainqueur` · `forfait` · `doubleForfait` · `nul` | Vainqueur · Forfait · Double forfait · Match nul | Winner · Forfeit · Double forfeit · Draw |
| `forfaitDe(nom)` · `annule` · `victoire` · `defaite` | Forfait : nom · Match annulé · Victoire · Défaite | Forfeit: name · Match cancelled · Win · Loss |
| `bo(n)` · `contre` · `corrige(date)` | BOn · contre · Résultat corrigé le date | BOn · versus · Result corrected on date |
| `infos.{tournoi,phase,date,heure,poste}` · `heureDuBenin` | Tournoi · Phase · Date · Heure · Poste · `''` | Tournament · Stage · Date · Time · Station · Benin time |
| `sansTeam` | Sans team | No team |
| `manches.{legende,manche,score,gagnant,personnages(nom),enCours}` · `mancheN(n)` | Manche par manche · Manche · Score · Gagnant · Personnage de nom · En cours · Manche n | Game by game · Game · Score · Winner · name’s character · In progress · Game n |
| `confrontations.total(n, annee)` · `.nuls(n)` · `.liste` | n match(s) depuis annee · dont n nul(s) · Dernières confrontations | n match(es) since annee · including n draw(s) · Latest head-to-head matches |
| `page.{capture,agrandir,precedent,suivant,aucun,retour}` | Capture du résultat · Agrandir · Match précédent · Match suivant · Aucun · Retour au bracket | Result screenshot · Enlarge · Previous match · Next match · None · Back to bracket |

`page.*` sert au lot 13. Clé `demo` complétée aux tâches suivantes.

- [ ] **Étape 1**, vu en échec : `FicheMatch` complète et vide en `satisfies` ; `// @ts-expect-error` sur un `nom` donné à
  un camp `masque` et sur `arbitre` (vu par `make typecheck`) ; `nomCamp` pour les six formes (dont `attente` à `issue` ou
  `match` nuls), fr et en ; `estNul` (nul, victoire, double forfait, `en-direct` à 1-1, annulé) ; mêmes clés fr et en à
  toute profondeur ; accords à 0, 1, 2 ; aucune valeur avec « arbitre » ou « referee ».
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/api apps/web/src/i18n"` et `make typecheck` verts ; commit
  `feat(site): ajoute les types et les textes d'un match`.

---

### Tâche 2 : extension de `c-match-row`

**Fichiers :** modifier `MatchRow/{MatchRow.tsx,match-row.scss,MatchRow.test.tsx}`, la démonstration et son test,
`c-match-row.spec.ts`, la fiche.

**Interfaces :** `MatchRow` gagne `contexte?: string`, `adresse?: string`, `mention?: string` et `lang?: Langue` (du
`contexte`). Les six propriétés existantes ne changent pas.

- `contexte` : `div.c-match-row__contexte` avant la grille ; `mention` : `div.c-match-row__mention` après ; aucun élément
  quand la propriété est absente.
- `adresse` (avec `contexte`) : le contexte est un `a.c-match-row__lien` dont `::after` couvre la ligne ; son nom
  accessible ajoute en texte caché « , camp 1 contre camp 2 » ; focus visible sur toute la ligne.

- [ ] **Étape 1**, vu en échec : les tests existants passent **sans être modifiés** ; ajouter : sans les nouvelles
  propriétés, HTML exact d'une ligne (chaîne figée avant modification) ; contexte et mention posés ; lien avec son nom ;
  `adresse` sans `contexte` → aucun lien ; `lang` sur le contexte seul.
- [ ] **Étape 2** : implémenter, sans toucher aux règles de filet ni au `@container`.
- [ ] **Étape 3** : démonstration : un exemple ajouté **à la fin**, en `div` (les e2e existants comptent exactement trois
  `li > .c-match-row` et visent les exemples par rang) ; textes pris dans `match.*`. E2E : zone du lien ≥ 44 px, clavier.
  Lancer aussi `make test-cible T="apps/web/src/composants/MatchRow apps/web/src/app/[langue]/(demo)/demo/composants/planche"`.
  Commit `feat(site): étend c-match-row avec contexte, lien et mention`.

---

### Tâche 3 : `c-match-header` (écrans 6a, 6b)

**Fichiers :** `MatchHeader/{MatchHeader.tsx,match-header.scss}`, test, démonstration, `donnees.ts`, e2e, fiche.

**Interfaces :** `MatchHeader(p: { match: FicheMatch; tour: string; langue: Langue; adresseCamp: (camp: Camp) => string | undefined }): ReactNode`.
Consomme `nomCamp`, `estNomme`, `estNul`, `Status`, `Photo`, `formaterDate`, `formaterHeure`.

- `p` : « tour · BO5 » ; `Status` selon l'état (`exempte` : aucun) ; face-à-face `camp a`, score, `camp b`.
- Camp : avatar (`Photo prioritaire`, sinon rond `aria-hidden`), nom, ligne « [TAG] team · département » (`joueur` ;
  « Sans team » si `team` nulle ; le département seul pour une `team`), puis « Vainqueur » ou « Forfait ». Lien sur le
  bloc si `estNomme` et adresse. Ni `nom_civil` ni tête de série.
- Score en `type(display)`, vainqueur en gras, l’autre en normal ; « – » plus « contre » caché sans score ou sur forfait.
  Sous le score : « Match nul », « Double forfait » ou « Match annulé ».
- `dl` : Tournoi (nom, `lang` s'il diffère), Phase (`tour`), Date et Heure (si `horaire`), Poste (si non vide).
- `corrige_le` non nul : « Résultat corrigé le … ».

- [ ] **Étape 1**, vu en échec (fabrique `fiche(partiel)`) : terminé (vainqueur `a` puis `b` : classe et mot sur le bon
  camp) ; score inégal avec `vainqueur: null` : aucun marqueur ; forfait `a`, `b`, `double` avec un score servi `[2, 0]` :
  aucun chiffre ; nul 1-1 ; à venir ; `en-direct` (« En direct » écrit) ; annulé ; camp masqué : ni `a`, ni `img`, ni team,
  ni département de son côté, `adresseCamp` jamais appelé avec lui (espion) ; `attente` et `exempt` ; `horaire` nul : ni
  Date ni Heure ; `horaire` `23:30Z` → jour suivant au Bénin ; « Benin time » en `en` seul ; aucun « Arbitre » ; aucun
  titre ; correction présente ou absente.
- [ ] **Étape 2** : implémenter. Sous `md`, trois colonnes, camps en colonne centrée, `dl` en lignes libellé / valeur ;
  dès `md`, camps en ligne, avatars vers le centre, `dl` en colonnes. `overflow-wrap: anywhere`.
- [ ] **Étape 3** : démonstration : `termine`, `direct`, `a-venir` (camps en attente), `forfait`, `double`, `nul`,
  `masque`, `teams` (noms longs, mot sans espace). E2E : `verifierDemo`, lien au clavier, avatars côte à côte à 375 px,
  vainqueur en 700 et perdant en 400, aucun débordement à 320 px. Contrôle visuel, fiche ; commit
  `feat(site): ajoute c-match-header`.

---

### Tâche 4 : `c-game-scores`

**Fichiers :** `GameScores/{GameScores.tsx,game-scores.scss}`, test, démonstration, e2e, fiche.

**Interfaces :** `GameScores(p: { match: FicheMatch; langue: Langue }): ReactNode` ; consomme `nomCamp`.

`null` si `detail` est vide ou si `forfait !== ''`. Un seul `table` (rôles `table`, `row`, `columnheader`, `rowheader`,
`cell` écrits, pour survivre à la mise en grille), `caption` caché. Colonnes : Manche, personnage de A, personnage de B,
Score, Gagnant. Les **deux** colonnes de personnages sont absentes si aucune manche n'en porte ; une case vide d'une
colonne présente vaut « – ». Personnage du gagnant de la manche en gras. Lignes dans l'ordre reçu.

- [ ] **Étape 1**, vu en échec : vide et forfait → `''` ; cinq manches de la maquette (3-1, 2-3, 3-2, 1-3, 3-0) avec
  gagnants ; sans personnages : trois colonnes ; un seul personnage saisi : les deux colonnes, « – » ailleurs ;
  `score: null` → « – » ; « En cours » sur la seule dernière manche d'un match `en-direct` ; manche sans vainqueur d'un
  match terminé : « – » ; camp masqué : « Joueur non affiché » en en-tête et gagnant ; personnage avec `<b>` échappé.
- [ ] **Étape 2** : sous `md` (6b), ligne en grille : manche, « Jin / Kazuya » et le gagnant dessous, score à droite,
  en-têtes cachés visuellement ; dès `md` (6a), tableau, lignes paires sur `$color-surface-alt`.
- [ ] **Étape 3** : démonstration (`complet`, `sans-personnages`, `en-cours`, `long`). E2E : `verifierDemo`, rôles
  présents à 375 px, aucun débordement. Contrôle visuel, fiche ; commit `feat(site): ajoute c-game-scores`.

---

### Tâche 5 : `c-head-to-head`

**Fichiers :** `HeadToHead/{HeadToHead.tsx,head-to-head.scss}`, test, démonstration, e2e, fiche.

**Interfaces :**

```ts
export function HeadToHead(p: { match: FicheMatch; langue: Langue;
  tour: (ligne: Confrontations['derniers'][number]) => string;
  adresseMatch: (slug: string, numero: number) => string | undefined }): ReactNode;
```

`null` si `confrontations` est nul ou si un camp n'est pas nommé (`estNomme`). Total (« 6 matchs depuis 2025 »), nuls si
`total > gagnes[0] + gagnes[1]`, « Kpakpato 4 », barre `aria-hidden` (parts proportionnelles : A, nuls, B), « 2 Zangbéto ».
Puis `ul role="list"` nommée : date « 04.10.2026 », « tournoi — tour » (`lang` sur le tournoi s'il diffère), score, flèche
`aria-hidden` si lien.

- [ ] **Étape 1**, vu en échec : nul → `''` ; camp masqué avec confrontations fournies → `''` et `adresseMatch` jamais
  appelé ; 6 matchs, 4 à 2 ; avec nuls (3, 1, total 5) ; `gagnes: [0, 0]` sans barre cassée ; `jour: '2026-01-01'` →
  « 01.01.2026 » ; adresse `undefined` → texte sans lien ni flèche ; `slug` et `numero` passés exacts.
- [ ] **Étape 2** : sous `md`, date sous le libellé et noms masqués visuellement dans le résumé (6b : « 4 » et « 2 ») ;
  dès `md`, date en colonne.
- [ ] **Étape 3** : démonstration (`complet`, `un-seul`, `nuls`, `sans-lien`). E2E : `verifierDemo`, zones ≥ 44 px,
  clavier, sans JavaScript. Contrôle visuel, fiche ; commit `feat(site): ajoute c-head-to-head`.

---

### Tâche 6 : `c-match-list`

**Fichiers :** `MatchList/{MatchList.tsx,match-list.scss}`, test, démonstration, e2e, fiche.

**Interfaces :**

```ts
export function MatchList(p: { langue: Langue; lignes: { match: MatchServi; tour: string; tournoi?: string;
  adresse?: string; jour?: string; camp?: 'a' | 'b'; lang?: Langue }[] }): ReactNode;
```

`null` si `lignes` est vide ; sinon `ul role="list"`, un `MatchRow` par `li`, ordre reçu (le direct d'abord vient de
l'API). Par ligne :
- `contexte` : « M28 · Grande finale · tournoi · 04.10.2026 » (parties absentes omises) ;
- `camps` : `nomCamp` ; `camp: 'b'` inverse camps, score et vainqueur ;
- `direct` si `en-direct` ; `heure` si `horaire`, hors `annule` et `termine` avec `jour` ;
- `score` si non nul, `forfait === ''` et état ni `annule` ni `a-venir` ; `vainqueur` si non nul ;
- `mention` : « Forfait : nom », « Double forfait », « Match nul » ou « Match annulé » ; avec `camp`, précédée de
  « Victoire · » ou « Défaite · » quand il y a un vainqueur (double forfait : « Défaite »).

- [ ] **Étape 1**, vu en échec : vide → `''` ; ordre conservé ; chaque règle ci-dessus, dont `camp: 'b'` vainqueur et
  perdant ; nul avec `camp` : « Match nul » seul ; camp masqué : « Joueur non affiché » et aucun `slug` dans le HTML ;
  numéro `M28` lu ; `adresse` transmise, absente sans lien.
- [ ] **Étape 2** : implémenter ; le SCSS ne fait que la liste.
- [ ] **Étape 3** : démonstration : `tournoi` (direct, à venir, terminé, forfait, double, nul, annulé, masqué), `profil`
  (`camp` et `jour`), noms longs. E2E : `verifierDemo`, zones ≥ 44 px, clavier, filet absent sur la seule dernière ligne,
  sans JavaScript. Contrôle visuel, fiche ; commit `feat(site): ajoute c-match-list`.

---

### Tâche 7 : vérification du lot

**Critères couverts** (§ 13) : vainqueur lisible en noir et blanc, rouge réservé au direct ; camp non affichable sans pseudo
ni identifiant ; blocs vides sans trou ; captures à 375 et 1440 px (comparer à `Match.jpg`), § 4 compris ; FR, EN, AA.

- [x] `make lint` et `make typecheck` verts.
- [x] `make test-cible T="apps/web/src/api apps/web/src/i18n apps/web/src/composants apps/web/src/app/[langue]/(demo)"`.
- [x] `make coverage-diff BASE=feature/brackets-matchs` : 100 % du code modifié.
- [x] `make check-generated`, `make migrations-check` : sans objet.
- [x] `make e2e` des cinq fichiers du lot (et `tests/demo/planche.spec.ts`), avec le jeton e2e du superviseur.
- [x] Périmètre : `make devteam-perimetre LOT=9-match-composants PLAN=docs/superpowers/plans/brackets-matchs/9-match-composants.md BASE=origin/feature/brackets-matchs` ; « Périmètre OK ».
- [x] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler (dont les
  deux ajouts au contrat, à transmettre aux lots 13 et 15).
