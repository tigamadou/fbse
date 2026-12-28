# Lot 8 — Composants des circuits — Plan d’implémentation

> **Pour les agents d’exécution** : tâche par tâche, tests d’abord, cases `- [ ]`.

**Objectif** : livrer `c-progress`, `c-circuit-list`, `c-stage-track`, `c-circuit-standings`, les types et les textes des
circuits. Aucune page réelle ni appel à l’API : tout se prouve dans les démonstrations.

**Architecture** : composants serveur sans état ni JavaScript. `c-circuit-standings` reçoit l’évolution en paramètre et
délègue la ligue en un tournoi à `GroupTable` (4b).

**Stack** : Next.js 16, React 19, TypeScript, SCSS natif, Vitest, Playwright, axe.

**Spec** : `docs/superpowers/specs/2026-12-28-4c-circuits-classements.md`, § 6, 7, 12, 15 (elle fait autorité).
Maquettes 9a, 9b, 10a, 10b (`design/source/Circuits.dc.html`, `design/screens/L2-competitions/Circuits.jpg`). Mission
`circuits-classements`, lot 8 sur 13.

**Critères du § 12 couverts (part composants)** : étape sans tournoi, ligue en un tournoi, finale double ; aucun pseudo
ni département d’un non affichable ; évolution comprise sans couleur ; tableau lisible au lecteur d’écran et à 375 px
sans défilement horizontal de la page ; captures, fr et en, WCAG 2.1 AA. Pages, CSV, poids : lot 11.

## Exécution

- **Mission** : `circuits-classements` · **Issue** : à compléter au lancement
- **Branche** : `feature/circuits-classements-8-circuit-composants` · **Base** : `feature/circuits-classements` ·
  **Profil** : complet
- **Dépendances** (à fusionner avant) : `7-classement-composants`.
- `make` se lance dans le worktree du lot. Un commit par tâche : Conventional Commits en français, une ligne, sans
  trailer ni co-auteur IA ; jamais `--force` ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Types et textes des circuits · `feature/circuits-classements-8-circuit-composants`
- [ ] **Tâche 2** `c-progress`
- [ ] **Tâche 3** `c-circuit-list`
- [ ] **Tâche 4** `c-stage-track`
- [ ] **Tâche 5** `c-circuit-standings`
- [ ] **Tâche 6** Vérification du lot

> Reprise : (vide)

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Tokens : liste arrêtée au lot 7, reprise telle quelle ; `$circuit-col-rank` vaut 40px puis 56px.
- `points` et `retenues` ont un élément par entrée de `etapes`, annulées comprises. Camp masqué : rang et total gardés, `points` tous `null`, `retenues` toutes `false`, `evolution` `null`. `debut` : `AAAA-MM-JJ` ; `mois` : `AAAA-MM`.
- En ligue, la page rend `GroupTable` seule : `CircuitStandings` ne la rend pas. Les colonnes d'étapes restent à 375 px, dans un cadre défilant.

## Fichiers du lot (exclusifs)

- `apps/web/src/api/circuits*.ts` [nouveau]
- `apps/web/src/i18n/dictionnaires/circuits.*` [nouveau]
- `apps/web/src/composants/Progress/**` [nouveau]
- `apps/web/src/composants/CircuitList/**` [nouveau]
- `apps/web/src/composants/StageTrack/**` [nouveau]
- `apps/web/src/composants/CircuitStandings/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-progress/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-circuit-list/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-stage-track/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-circuit-standings/**` [nouveau]
- `apps/web/e2e/tests/demo/c-progress.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-circuit-list.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-stage-track.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-circuit-standings.spec.ts` [nouveau]
- `docs/composants/c-progress.md` [nouveau]
- `docs/composants/c-circuit-list.md` [nouveau]
- `docs/composants/c-stage-track.md` [nouveau]
- `docs/composants/c-circuit-standings.md` [nouveau]
- `docs/superpowers/plans/circuits-classements/8-circuit-composants.md` (ce plan : Avancement)

## Fichiers en lecture seule

Tout le reste, dont `apps/web/src/styles/**` et `apps/web/src/api/classements*.ts` (lot 7),
`apps/web/src/api/{bracket,bracket-tours,tournois,annuaires,schema.d}.ts`,
`apps/web/src/composants/{Status,GroupTable,Table,Demo,Trend,Scale}/**`,
`apps/web/src/i18n/dictionnaires/{tournois,cartes,bracket}.*`, `apps/web/e2e/outils/**`, `apps/api/**`, `design/**`.
Besoin d’y toucher → **s’arrêter et le signaler dans l’issue**.

## Tokens attendus du lot 7

Ce lot n’écrit pas dans `src/styles/**`. Le lot 7 les pose sous `// ---- Circuits`, testés :

| Token | Valeur | Usage |
|---|---|---|
| `$progress-height` · `$progress-gap` · `$progress-max` | `6px` · `3px` · `200px` | segments de progression |
| `$stage-marker` · `$stage-line` | `32px` · `2px` | pastille d’étape ; trait et bord « en direct » |
| `$stage-card-width` | `112px` | carte d’étape mobile |
| `$circuit-col-rank` | `40px` | colonne du rang |
| `$circuit-col-name` | `('base': 128px, 'md': 240px)` | colonne du participant |
| `$circuit-col-points` | `('base': 56px, 'md': 64px)` | colonnes d’étape et total |
| `$circuit-medal-edge` | `3px` | liseré des rangs 1 à 3 |

Les couleurs (dont or, argent, bronze), contrôles, rayons et polices existent. Token absent au démarrage : s’arrêter,
jamais de valeur en dur.

## Contraintes globales

- Test écrit d’abord, vu en échec, puis code ; 100 % du code modifié couvert, démonstrations comprises.
- Pas de mock de la base ni de l’ORM ; fabriques. Ni `retry` ni attente fixe. Ne pas changer le code de production pour
  faire passer un mauvais test : le signaler.
- Tout par `make` ; `test-cible` et `coverage-diff` jamais en même temps.
- Aucun framework CSS ; tokens seuls ; BEM ; mobile d’abord ; `@use`. Aucun `'use client'` ; utilisable sans
  JavaScript ; aucun texte en dur ; +30 % en anglais ; zones de 44 px, focus visible, contraste 4,5:1.
- Noms et signatures du § 15 inchangés. Dépôt public : données fictives, aucun `jeu-*.jpg`.
- Démonstrations : `PageDemo` / `Exemple`, `indexer: false`, 404 si langue inconnue, `page.test.tsx` (fr, en,
  métadonnées, 404) ; e2e avec `verifierDemo`.

## Décisions de ce lot

| Sujet | Décision | Raison |
|---|---|---|
| Étapes du cumul à 375 px | Gardées, le tableau défile dans son cadre ; rang et participant collés à gauche, total à droite | 10b les retire ; le § 6 veut le tableau par étape |
| Évolution sous `md` | Sous le nom, colonne masquée | 10b |
| Résultat non retenu | « (40) », légende visible et « non retenu » masqué | Jamais la couleur seule ; `<s>` n’est pas lu |
| Camp masqué | Nom par `nomCamp` ; ni lien, département, évolution ni points par étape ; rang et total seuls | § 7 « sans … détail », même si l’API les envoyait |
| Colonnes | `points[i]`, `retenues[i]` vont avec `etapes[i]` ; une étape `annule` n’a pas de colonne | « un par étape » ; arbitrage « étape annulée » |
| Tableau | Balisage propre, pas `Table` | `Table.titre` est une chaîne : « Ét. 2 » serait lu tel quel |
| Statut d’une étape | Dictionnaire (« Terminée ») ; en liste, `Status` | Accord ; 10a sans pastille |
| Finale | `coefficient > 1`, « ×2 » | Le contrat n’a pas de drapeau « finale » |
| Liste sous `md` | Code, nom, « 2 / 6 étapes · 148 participants », segments | 9b |
| Catégorie | Après le jeu si différente de `open` | Deux circuits d’un jeu seraient identiques |

---

### Tâche 1 : types et textes des circuits

**Fichiers :** créer `apps/web/src/api/circuits.ts`, `apps/web/src/i18n/dictionnaires/circuits.{fr,en}.ts` ;
tests `circuits.test.ts` à côté de chacun.

**Interfaces :**
- Consomme : `JeuCite` (`./annuaires`), `Page`, `LabelTournoi`, `CategorieTournoi` (`./tournois`), `Camp`, `Bracket`
  (`./bracket`), `Evolution`, `Bareme` (`./classements`).
- Produit (**types seuls** ; la lecture est au lot 11) : `LigneCircuit`, `Circuits`, `EtapeServie`, `LigneCumul`,
  `FicheCircuit`, recopiés du § 15, et `StatutCircuit = LigneCircuit['statut']`.
- Produit : export par défaut de `circuits.{fr,en}.ts` ; `nombre` arrive formaté, `n` sert à l’accord.

| Clé | FR · EN |
|---|---|
| `titre` | Circuits et ligues · Circuits and leagues |
| `types.{circuit,ligue,championnat,coupe}` | Circuit, Ligue, Championnat, Coupe · Circuit, League, Championship, Cup |
| `colonnes.{competition,saison,etapes,progression,participants,statut}` | Compétition, Saison, Étapes, Progression, Participants, Statut · Competition, Season, Stages, Progress, Participants, Status |
| `unites.{etape,journee}(n)` | étape(s), journée(s) · stage(s), matchday(s) |
| `progression(faites, total, unite, n)` | 2 / 6 étapes · 2 / 6 stages |
| `participants(nombre, n)` · `inconnu` | 148 participants, non communiqué · 148 participants, not available |
| `etape.{numero,court}(n)` | Étape n, Ét. n · Stage n, St. n |
| `etape.statuts.{a-venir,en-cours,en-direct,termine,annule}` | À venir, En cours, En direct, Terminée, Annulée · Upcoming, Ongoing, Live, Finished, Cancelled |
| `etape.{dateInconnue,sansTournoi}` | Date à confirmer, Tournoi à annoncer · Date to be confirmed, Tournament to be announced |
| `etape.{coefficient,compte}(c)` | ×2, compte 2 fois · ×2, counts 2 times |
| `etapes` (nom de la liste) | Étapes du circuit · Circuit stages |
| `cumul.{legende,rang,evolution,joueur,team,participant,total}` | Classement cumulé, Rang, Évol., Joueur, Team, Participant, Total · Overall standings, Rank, Change, Player, Team, Participant, Total |
| `cumul.apres(n)` | Après l’étape n · After stage n |
| `cumul.{nonRetenu,legendeNonRetenu}` | non retenu, « ( ) : résultat non retenu » · not counted, “( ): result not counted” |
| `cumul.{sansPoints,nonDetaille,vide}` | pas de points, non détaillé, « Le classement commence après la première étape. » · no points, not detailed, “Standings start after the first stage.” |
| `regle.comptees(n, total)` · `regle.toutes` | Les n meilleures étapes sur total comptent. Toutes les étapes comptent. · The best n of total stages count. All stages count. |
| `regle.egalite` | Égalité départagée par les victoires d’étape, puis la meilleure place. · Ties are broken by stage wins, then best placing. |

`regle.*` sert à la note de `Scale`, posée par le lot 11. Clé `demo` complétée ensuite.

- [ ] **Étape 1** : tests vus en échec : une `FicheCircuit` complète et une aux champs `null` (`participants`, `apres`,
  `ligue`, `etapes_comptees`, étape sans `tournoi`, `debut`, `mois`) passent `satisfies` ; `// @ts-expect-error` sur
  `unite: 'match'` (échec vu par `make typecheck`) ; mêmes clés fr et en ; accords à 0, 1, 2.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/api apps/web/src/i18n"` et `make typecheck` verts ; commit
  `feat(site): ajoute les types et les textes des circuits`.

---

### Tâche 2 : `c-progress`

**Fichiers :** `apps/web/src/composants/Progress/{Progress.tsx,progress.scss,Progress.test.tsx}`, démonstration, e2e,
fiche.

**Interfaces :** `export function Progress(p: { faites: number; total: number; libelle: string }): ReactNode;`

`span.c-progress` : `span.__segments[aria-hidden="true"]` de `total` `span.__segment` (`is-faite` pour les premiers),
puis `span.__libelle`, qui porte seul l’information.

- [ ] **Étape 1** : tests : 2/6 → six segments, deux faits ; `total: 0` → pas de bloc de segments, libellé gardé ;
  `faites` borné entre 0 et `total`.
- [ ] **Étape 2** : style : segments `flex: 1; min-width: 0`, barre limitée à `$progress-max` ; fait `$color-ink`, sinon
  `$color-line` ; libellé `type(meta)`, `tabular-nums`, insécable.
- [ ] **Étape 3** : démonstration (0, 2/6, complet, 3/22 journées) ; e2e sans débordement à 375 px ; fiche ; commit
  `feat(site): ajoute c-progress`.

---

### Tâche 3 : `c-circuit-list`

**Fichiers :** `apps/web/src/composants/CircuitList/{CircuitList.tsx,circuit-list.scss,CircuitList.test.tsx}`,
démonstration (`page.tsx`, `donnees.ts`), e2e, fiche.

**Interfaces :**
- Consomme : `Progress`, `Status`, textes, `categories` de `tournois.*`, `formaterNombre`.
- Produit : `export function CircuitList(p: { lignes: LigneCircuit[]; langue: Langue; adresse: (slug: string) => string }): ReactNode;`

En-têtes `div.__entetes[aria-hidden]` (dès `lg`), puis `ul role="list"` ; `li > a.__ligne` (`next/link`,
`prefetch={false}`) : code du jeu (`aria-hidden`), nom (`lang` si la langue diffère), « type · jeu[ · catégorie] »,
saison, « 6 étapes », `Progress`, participants, `Status`. Saison, étapes et participants portent leur libellé en
`u-sr-only`. Morceaux séparés par des espaces, « · » posé en CSS.

- [ ] **Étape 1** : tests (fabrique `circuit(partiel)`) : `[]` → `''` ; ordre reçu ; `href` = `adresse(slug)` ;
  `journee` : « journées » dans la colonne et la progression, jamais « étape » ; `participants: null` : « — »
  (`aria-hidden`) et « non communiqué » ; 0 et milliers, fr et en ; catégorie absente pour `open`, présente pour
  `jeunes` ; `lang="fr"` sur le nom seul en page anglaise ; quatre statuts en toutes lettres.
- [ ] **Étape 2** : style : sous `md`, 9b (code `$control-sm`, saison, type, étapes et statut masqués) ; de `md` à `lg`,
  deux rangées avec saison et statut ; dès `lg`, 9a, colonnes proportionnelles sans `auto`. Trait `$color-line`,
  `overflow-wrap: anywhere`.
- [ ] **Étape 3** : démonstration : sept circuits fictifs, nom de 80 caractères, ligue en journées, vide. E2E : aucun
  débordement ; `zonesTropPetites` vide ; liens suivis sans JavaScript ; colonnes alignées à 1440 px. Contrôle visuel
  9a, 9b ; fiche ; commit `feat(site): ajoute c-circuit-list`.

---

### Tâche 4 : `c-stage-track`

**Fichiers :** `apps/web/src/composants/StageTrack/{StageTrack.tsx,stage-track.scss,StageTrack.test.tsx}`,
démonstration, e2e, fiche.

**Interfaces :**
- Consomme : `EtapeServie`, textes, `formaterMois`.
- Produit : `export function StageTrack(p: { etapes: EtapeServie[]; langue: Langue; adresse: (slug: string) => string }): ReactNode;`

`ol role="list" tabIndex={0} aria-label={etapes}` (la rangée défile et une étape sans lien n’est pas focalisable). Par
étape, `li.__etape.is-<statut>` contenant `a` si `tournoi`, sinon `div` : pastille (`aria-hidden`), « Étape n » (visible
sous `md`, masqué à l’œil ensuite), ville (`lang` du tournoi), nom du tournoi en `u-sr-only`, date, statut, « ×2 »
(`aria-hidden`) avec « compte 2 fois ».

| Cas | Rendu |
|---|---|
| `debut` | `<time dateTime={debut}>` « 4 oct. 2026 », bâtie et lue en UTC |
| sinon `mois` | `<time dateTime={mois}>` par `formaterMois` |
| ni l’un ni l’autre | « Date à confirmer » |
| `tournoi: null` | aucun lien ; « Tournoi à annoncer » |
| `ville` vide | le nom du tournoi devient visible à sa place ; sans tournoi, rien |
| `annule` | « Annulée » ; lien gardé si tournoi |

- [ ] **Étape 1** : tests : `[]` → `''` ; chaque cas ; `2026-12-31` sans glissement sous `TZ=Pacific/Auckland` et
  `America/Los_Angeles` ; `adresse` jamais appelé pour `tournoi: null` ; cinq statuts, fr et en ; `coefficient: 1` sans
  « × » ; ordre reçu ; `lang="fr"` en page `en`.
- [ ] **Étape 2** : style : sous `md`, rangée `overflow-x: auto` de cartes `$stage-card-width` bordées (en direct :
  `$stage-line` `$color-red`), focus non coupé ; dès `md`, grille `repeat(auto-fit, minmax($stage-card-width, 1fr))` ;
  dès `lg`, pastille `$stage-marker` et trait `$stage-line` (`$color-ink` si terminée), comme 10a.
- [ ] **Étape 3** : démonstration : six étapes de la maquette, puis douze avec sans tournoi, sans date, annulée, sans
  ville. E2E : à 375 px la liste prend le focus, les flèches la font défiler (`scrollLeft > 0`), la page ne déborde pas ;
  liens ≥ 44 px. Contrôle visuel 10a, 10b ; fiche ; commit `feat(site): ajoute c-stage-track`.

---

### Tâche 5 : `c-circuit-standings`

**Fichiers :** `apps/web/src/composants/CircuitStandings/` (`CircuitStandings.tsx`, `circuit-standings.scss`,
`CircuitStandings.test.tsx`), démonstration (`page.tsx`, `donnees.ts`), e2e, fiche.

**Interfaces :**
- Consomme : `FicheCircuit`, `nomCamp`, `GroupTable`, textes ; `Trend` (démonstration et tests).
- Produit : `export function CircuitStandings(p: { fiche: FicheCircuit; langue: Langue; adresseCamp: (camp: Camp) => string | undefined; evolution: (evolution: Evolution) => ReactNode }): ReactNode;`

Rendu :
1. `ligue !== null` : `<GroupTable groupe={fiche.ligue} format="championnat" …>`, rien d’autre.
2. `cumul` vide : `p` avec `cumul.vide`.
3. Sinon : « Après l’étape n » si `apres` non nul ; cadre `role="region" aria-labelledby tabIndex={0}` ; `table` à
   `caption` masquée ; colonnes Rang, Participant (`th scope="row"`), Évol., une par étape non annulée (« Ét. n »
   `aria-hidden`, « Étape n, ville » masqué, « ×2 » s’il y a lieu), Total ; légende « ( ) » si un résultat est écarté.

Cellules : retenu « 90 » ; écarté « (40) » + « non retenu » ; `null` « — » + « pas de points » ; `0` écrit « 0 ».
Joueur ou team : nom (lien si `adresseCamp`), département d’un joueur. Masqué : voir « Décisions ». Colonne « Évol. »
absente si toutes les évolutions des camps visibles sont `null`. En-tête « Team » si un camp est une team, « Joueur » si
un est un joueur, sinon « Participant ». Ordre et rangs partagés tels que reçus.

- [ ] **Étape 1** : tests vus en échec (fabriques `fiche`, `ligne`) :
  - les quatre valeurs de cellule ; tout retenu : ni parenthèses ni légende ;
  - étape annulée : pas de colonne, les valeurs suivantes restent sous leur étape ;
  - **masqué** avec `points`, `retenues`, `evolution` remplis : « Joueur non affiché » / « Player not shown », rang et
    total, aucun point d’étape ni `<a>`, `adresseCamp` et `evolution` jamais appelés pour lui ;
  - adresse `undefined` : aucun lien ; `scope` des en-têtes ; cadre nommé et focalisable ;
  - `apres: null` sans texte ; `ligue` : seul le tableau de `GroupTable`, même si `cumul` est rempli ;
  - douze étapes : quinze colonnes ; aucune évolution : pas de colonne.
- [ ] **Étape 2** : style : cadre `overflow-x: auto`, table `width: 100%; min-width: max-content;
  border-collapse: separate` ; rang et participant `sticky` à gauche (`0`, puis `$circuit-col-rank`), total à droite,
  fonds opaques héritant de la rayure ; participant à largeur fixe `$circuit-col-name`, `overflow-wrap: anywhere` ;
  `scroll-padding-inline` égal aux parties collées (lien focalisé jamais dessous) ; sous `md`, évolution sous le nom.
  Rangs 1 à 3 : liseré métal `$circuit-medal-edge` (ombre intérieure) et nom en `$weight-bold` ; `tabular-nums`.
- [ ] **Étape 3** : démonstration : maquette (finale double), douze étapes avec écartés et camp masqué (`Trend`), teams,
  ligue, vide. E2E : à 375 px sur douze étapes, page sans débordement, `Tab` atteint le cadre, `→` fait défiler, le nom
  garde son `x`, le total reste visible ; liens sans JavaScript ; `zonesTropPetites` vide. Contrôle visuel 10a, 10b, fr,
  en et niveaux de gris ; fiche ; commit `feat(site): ajoute c-circuit-standings`.

---

### Tâche 6 : vérification du lot

**Fichiers :** aucun nouveau.

- [ ] `make lint`, `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src/api apps/web/src/i18n apps/web/src/composants apps/web/src/app/[langue]/(demo)/demo/composants"`
- [ ] `make coverage-diff BASE=feature/circuits-classements` : 100 %.
- [ ] `make check-generated`, `make migrations-check` (sans objet, les lancer).
- [ ] `make e2e-fixtures`, puis avec le jeton e2e `make e2e ARGS="tests/demo/<fichier>"` pour les quatre fichiers.
- [ ] Contrôle visuel à 375, 768, 1024, 1440 et 1920 px, fr et en.
- [ ] `make poids` : aucune page livrée ; plafonds inchangés.
- [ ] `make devteam-perimetre LOT=8-circuit-composants PLAN=docs/superpowers/plans/circuits-classements/8-circuit-composants.md BASE=origin/feature/circuits-classements` :
  « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.

## À vérifier au lancement

Non codés à la rédaction (plan du lot 7 non écrit) ; lire aussi ses « Arbitrages reçus ».

- `Evolution`, `Bareme` dans `apps/web/src/api/classements.ts` (lot 7).
- `Trend({ evolution, langue })` dans `apps/web/src/composants/Trend/`, et son rendu pour `null`.
- Les tokens du tableau ci-dessus dans `_tokens.scss` (lot 7).
- `Camp`, `Bracket['groupes']` dans `apps/web/src/api/bracket.ts` (4b).
- `nomCamp(camp, langue)` dans `apps/web/src/api/bracket-tours.ts` (4b).
- `GroupTable({ groupe, format, langue, adresseCamp })` (4b).
- `Page`, `CategorieTournoi` dans `apps/web/src/api/tournois.ts` ; `categories` dans `tournois.{fr,en}.ts` (4a).
- `zonesTropPetites` dans `apps/web/e2e/outils/zone-tactile.ts`.
- Lot 5 : `points` et `retenues` alignés sur `etapes`, annulées comprises ; `debut` `AAAA-MM-JJ`, `mois` `AAAA-MM`.

## Points de revue

1. **Mineurs** : d’un camp `masque`, ni nom, slug, département, lien ni détail par étape, visible, lu ou en attribut.
2. Une étape annulée ne décale aucune colonne.
3. À 375 px : page sans débordement ; colonnes collées opaques, au moins une colonne d’étape visible entre elles ; lien
   focalisé jamais caché ; défilement au clavier.
4. Rien par la couleur seule : écartés, statut d’étape, évolution, progression, podium.
5. Liens morts : étape sans tournoi ; camp sans adresse.
6. Dates sans glissement ; étape sans date ni ville sans séparateur ni case vide.
7. Ligue : « journées » dans sa ligne, jamais « étapes ».
8. Aucune valeur de style hors tokens ; aucun `'use client'`.
