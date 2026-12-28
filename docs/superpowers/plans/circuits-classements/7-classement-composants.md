# Lot 7 — Composants du classement — Plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche, tests d'abord.

**Objectif** : livrer `c-ranking-table` (détail d'un total compris), `c-trend`, `c-scale`, ajouter les points à
`c-podium`, fournir les types et les textes du classement, et poser les tokens des lots 7 à 12. Aucune page, aucun appel
à l'API.

**Architecture** : composants serveur, sans `'use client'` ; le détail est un `<details>` natif. Les noms de camp et les
places s'écrivent par `src/api/resultats-places.ts` (4b), sans seconde règle.

**Stack** : Next.js 16, React 19, TypeScript, SCSS, Vitest, Playwright, axe.

**Spec** : `docs/superpowers/specs/2026-12-28-4c-circuits-classements.md`, § 5, 7, 12 et 15 (« Organisation du travail » ;
elle fait autorité). Maquettes : écrans 12a et 12b (`design/source/Résultats et Classements.dc.html`, capture dans
`design/screens/L2-competitions/`), « Saison 2026 » retirée. Plan de la mission `circuits-classements`, lot 7 sur 13.

**Critères du § 12 (part composants)** : non affichable sans pseudo, département ni détail ; évolution comprise sans
couleur ; tableau lisible au lecteur d'écran et à 375 px ; FR et EN ; WCAG 2.1 AA ; couverture 100 %.

## Exécution

- **Mission** : `circuits-classements` · **Issue** : à compléter au lancement
- **Branche** : `feature/circuits-classements-7-classement-composants` · **Base** : `feature/circuits-classements` · **Profil** : complet
- **Dépendances** (à fusionner avant) : aucune.
- `make` dans le worktree du lot.
- Un commit par tâche sur la branche du lot : Conventional Commits en français, une ligne, sans numéro d'issue, sans
  trailer, jamais de co-auteur IA. Jamais de `--force` ni de `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Types, textes et écritures · `feature/circuits-classements-7-classement-composants`
- [ ] **Tâche 2** Tokens du classement, des circuits et des blocs
- [ ] **Tâche 3** `c-trend`
- [ ] **Tâche 4** `c-scale`
- [ ] **Tâche 5** `c-podium` avec points
- [ ] **Tâche 6** `c-ranking-table` : le tableau
- [ ] **Tâche 7** `c-ranking-table` : détail d'un total et forme compacte
- [ ] **Tâche 8** Vérification du lot

> Reprise : (vide)

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Tokens « Circuits », liste commune avec le lot 8 : `$progress-height` 6px, `$progress-gap` 3px, `$progress-max` 200px, `$stage-marker` 32px (et non `$stage-dot`), `$stage-line` 2px, `$stage-card-width` 112px, `$circuit-aside-width` 320px, `$circuit-row-height` 72px, `$circuit-col-rank` ('base': 40px, 'md': 56px), `$circuit-col-name` ('base': 128px, 'md': 240px), `$circuit-col-trend` 48px, `$circuit-col-points` ('base': 56px, 'md': 64px), `$circuit-col-total` 80px, `$circuit-medal-edge` 3px. `$circuit-col-stage` et `$circuit-list-cols` ne sont pas créés.
- `placesClassement` et `Place.points?` entrent au contrat. Un camp masqué au podium : mention, rang et points, sans initiales ni image.
- `compact` se rend sans composant client. Détail en seconde ligne sous le classé : accordé, pour marcher sans JavaScript.
- `reglement: { adresse, titre } | null` ; `jeu` peut être `null`.

## Fichiers du lot (exclusifs)

- `apps/web/src/api/classements*.ts` [nouveau]
- `apps/web/src/i18n/dictionnaires/classements.*` [nouveau]
- `apps/web/src/styles/**`
- `apps/web/src/composants/Podium/**`
- `apps/web/src/composants/RankingTable/**` [nouveau]
- `apps/web/src/composants/Trend/**` [nouveau]
- `apps/web/src/composants/Scale/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-podium/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-ranking-table/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-trend/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-scale/**` [nouveau]
- `apps/web/e2e/tests/demo/c-podium.spec.ts`
- `apps/web/e2e/tests/demo/c-ranking-table.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-trend.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-scale.spec.ts` [nouveau]
- `docs/composants/c-podium.md`
- `docs/composants/c-ranking-table.md` [nouveau]
- `docs/composants/c-trend.md` [nouveau]
- `docs/composants/c-scale.md` [nouveau]
- `docs/superpowers/plans/circuits-classements/7-classement-composants.md` (ce plan : Avancement)

## Fichiers en lecture seule

Tout le reste, dont les autres fichiers de `src/api/` et dictionnaires, `composants/{Card,Demo}/**`, la planche,
`e2e/outils/**`, les pages `(site)`, `apps/api/**`, `design/**`. Besoin d'y toucher → **s'arrêter, le signaler dans l'issue**.

## À vérifier au lancement

- `src/api/resultats.ts` (4b, lot 10) : `Camp`, `PlaceFinale = { de, a, camp }`.
- `src/api/resultats-places.ts` : `libellePlace(de, a, langue): { court, long }`.
- Même fichier : `nomCamp(camp, langue): string | null` (masqué : « Joueur non affiché » / « Player not shown »).
- Même fichier : `placesPodium(places, langue, adresseCamp): Place[]`.
- `Podium` : `Place = { rang; a? } & ({ masque: true } | { masque?: false; nom; detail?; href?; image? })`.
- `src/api/tournois.ts` (4a) : `Page`, `LabelTournoi`, `CategorieTournoi`.
- `i18n/dictionnaires/tournois.{fr,en}.ts` : `labels.{officiel,homologue}`.
- Démonstration `c-podium` : nombre de podiums rendus après la 4b (tâche 5).

## Contraintes globales

- Test d'abord, vu en échec ; 100 % du code modifié couvert. Pas de mock de la base ni de l'ORM ; fabriques ; ni
  `retry` ni attente fixe ; ne pas changer le code de production pour un mauvais test : le signaler.
- `test-cible` et `coverage-diff` jamais en même temps.
- Tokens seuls ; BEM ; mobile d'abord ; `@use`. Sans JavaScript. Anglais 30 % plus long.
- Contraste 4,5:1, focus visible, cibles de 44 px ; jaune et métaux jamais en texte.
- Signatures du § 15 inchangées. Démonstrations fictives, aucun `jeu-*.jpg`, sur le modèle existant (`PageDemo` /
  `Exemple`, `indexer: false`, 404 de langue, `page.test.tsx`).

## Points de revue

1. Fuite d'un masqué (mineur) : rien de plus que rang et points, **même si l'objet reçu porte le reste** ;
   `adresseCamp` non appelée.
2. Les usages actuels de `Podium` rendent le même HTML ; tests existants non modifiés, hors le compte de la démonstration.
3. Colonnes masquées par `display: none` seulement : rien n'est lu deux fois, rien ne disparaît à 375 px sans repli.
4. Sémantique du tableau intacte (jamais de `display: block` ou `grid` sur `table`, `tbody`, `tr`, `th`, `td`).
5. Évolution lisible sans couleur et annoncée en mots.
6. Liens morts : adresse `undefined` → aucun `<a>` ; dates sans glissement de jour.

---

### Tâche 1 : types, textes et écritures

**Fichiers :**
- Créer : `apps/web/src/api/classements.ts`, `apps/web/src/api/classements-ecritures.ts`,
  `apps/web/src/i18n/dictionnaires/classements.{fr,en}.ts`
- Test : `apps/web/src/api/classements.test.ts`, `apps/web/src/api/classements-ecritures.test.ts`,
  `apps/web/src/i18n/dictionnaires/classements.test.ts`

**Interfaces :**
- Consomme : `Camp` (`./resultats`), `JeuCite`, `DepartementCite` (`./annuaires`), `Page`, `LabelTournoi`,
  `CategorieTournoi` (`./tournois`), `Langue`.
- Produit, `classements.ts`, **types seuls** (le lot 10 ajoutera la lecture) : `Bareme`, `Evolution`, `Retenu`,
  `LigneClassement`, `Classement`, écrits à la lettre du § 15. Le lot 8 importe `Bareme` et `Evolution` d'ici.
- Produit, `classements-ecritures.ts` : `formaterEntier(n, langue): string` et `formaterCoefficient(c, langue): string`
  (`×1`, `×0,5`, `×0.5` en anglais).
- Produit, dictionnaires (le lot 10 y ajoutera les textes de page) :

| Clé | fr | en |
|---|---|---|
| `evolution.monte(n)` | Monte de 1 place / n places | Up 1 place / n places |
| `evolution.descend(n)` | Descend de 1 place / n places | Down 1 place / n places |
| `evolution.stable` | Stable | No change |
| `evolution.nouveau` | Nouveau | New |
| `legende.{joueurs,teams}` | Classement des joueurs / des teams | Player rankings / Team rankings |
| `colonnes` | Rang, Évol., Joueur, Team, Département, Points, Tournois, Dernier résultat | Rank, Change, Player, Team, Department, Points, Tournaments, Latest result |
| `detail.titre` · `detail.de(nom)` | Détail du total · de {nom} | Points breakdown · for {nom} |
| `detail.participants(n)` | 1 participant / n participants | 1 entrant / n entrants |
| `points(nombre, n)` | 1 pt / n pts | 1 pt / n pts |
| `bareme.titre` | Barème de points | Points scale |
| `bareme.auDela(place)` | {place} et au-delà | {place} and below |
| `demo` | titres des pages et des exemples de démonstration du lot | idem |

- [ ] **Étape 1** : tests, vus en échec : un `Classement` complet passe `satisfies` ; `formaterCoefficient` (1 et 0,5,
  deux langues) ; `formaterEntier(1284)` ; mêmes clés fr et en à toute profondeur ; accords à 1 et 2.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/api apps/web/src/i18n"` et `make typecheck` verts ; commit
  `feat(site): ajoute les types et les textes des classements`.

---

### Tâche 2 : tokens du classement, des circuits et des blocs

Les lots 8 à 12 n'écrivent pas dans `src/styles/**` : leurs tokens sont posés ici.

**Fichiers :** modifier `apps/web/src/styles/abstracts/_tokens.scss` ; test `apps/web/src/styles/tokens.test.ts`.

**Interfaces — produit, sous `// ---- Classements et circuits` :**

- Lots 7, 10 et 12 : `$ranking-col-rank` `('base': 40px, 'md': 64px)`, `$ranking-col-trend` 56px,
  `$ranking-col-points` `('base': 64px, 'md': 100px)`, `$ranking-col-count` 90px, `$ranking-col-departement` 140px,
  `$ranking-row-height` 52px, `$ranking-podium-max` 880px, `$ranking-method-title-width` 240px,
  `$ranking-method-text-max` 820px, `$scale-max` 360px.
- Lots 8 et 11 : `$circuit-aside-width` 320px, `$circuit-col-rank` 56px, `$circuit-col-trend` 48px,
  `$circuit-col-stage` 64px, `$circuit-col-total` 80px, `$circuit-row-height` 72px (annuaire), `$circuit-medal-edge`
  3px, `$circuit-list-cols` `('type': 120px, 'saison': 100px, 'participants': 120px, 'statut': 170px)`,
  `$stage-card-width` 112px, `$stage-dot` 32px, `$stage-line` 2px, `$progress-height` 6px, `$progress-gap` 3px,
  `$progress-max` 200px.

Le QR du circuit reprend `$qr-size-display` (4b).

- [ ] **Étape 1** : ces valeurs ajoutées aux tables de `tokens.test.ts`, vues en échec.
- [ ] **Étape 2** : ajouter les tokens ; tout token découvert ensuite s'ajoute ici, avec son test.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/styles"` vert ; commit
  `feat(site): ajoute les tokens des classements et des circuits`.

---

### Tâche 3 : `c-trend`

**Fichiers :**
- Créer : `composants/Trend/{Trend.tsx,trend.scss}`, `…/demo/composants/c-trend/page.tsx`, `docs/composants/c-trend.md`
- Test : `composants/Trend/Trend.test.tsx`, `…/c-trend/page.test.tsx`, `e2e/tests/demo/c-trend.spec.ts`

(`composants/`, `…/demo/`, `e2e/` : sous les chemins des globs.)

**Interfaces :** produit `export function Trend(p: { evolution: Evolution; langue: Langue }): ReactNode;`

Rendu : `null` → rien. `span.c-trend.c-trend--{sens}`. `monte` et `descend` : `span[aria-hidden]` « ▲ 2 » / « ▼ 2 »
(valeur absolue de `ecart`) puis `span.u-sr-only` en mots. `stable` : « = » `aria-hidden` + sr-only. `nouveau` : le mot,
visible, sans flèche. Couleurs, comme la maquette : `$color-green-text`, `$color-red-text`, `$color-ink-3` (stable),
`$color-ink` (nouveau). `tabular-nums`, `white-space: nowrap`.

- [ ] **Étape 1** : tests, vus en échec : `null` → `''` ; les quatre sens en fr et en (flèche distincte, texte lu,
  accord à 1) ; `ecart` négatif reçu écrit sans signe.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : démonstration ; e2e `verifierDemo` ; fiche ; `make test-cible` vert ; commit
  `feat(site): ajoute c-trend`.

---

### Tâche 4 : `c-scale`

**Fichiers :**
- Créer : `composants/Scale/{Scale.tsx,scale.scss}`, `…/demo/composants/c-scale/page.tsx`, `docs/composants/c-scale.md`
- Test : `composants/Scale/Scale.test.tsx`, `…/c-scale/page.test.tsx`, `e2e/tests/demo/c-scale.spec.ts`

**Interfaces :** consomme `libellePlace`, `formaterEntier` ; produit
`export function Scale(p: { bareme: Bareme; langue: Langue; note?: ReactNode }): ReactNode;`

Balisage : `div.c-scale` (largeur au plus `$scale-max`) : `ul[role=list][aria-label="Barème de points"]`, une
`li.c-scale__ligne` par palier (place : `court` `aria-hidden` + `long` sr-only ; points en gras), traits
`$color-line-soft` ; puis `div.c-scale__note` si `note`. **Sans titre** : la page pose le sien (ou un `summary`).
`a === null` → « 17e et au-delà ». Palier à 0 point : omis. Aucun palier à montrer : `null`.

- [ ] **Étape 1** : tests, vus en échec : barème national (« 1er », « 4e–8e », « 17e et au-delà » ; en : « 4th–8th »,
  « 17th and below ») ; barème de circuit à sept paliers ; palier 0 omis ; note présente ou absente ; vide → `''`.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : démonstration (les deux barèmes, avec note) ; e2e `verifierDemo` ; fiche ; commit
  `feat(site): ajoute c-scale`.

---

### Tâche 5 : `c-podium` avec points

**Fichiers :**
- Modifier : `composants/Podium/{Podium.tsx,podium.scss}`, `…/demo/composants/c-podium/page.tsx`,
  `docs/composants/c-podium.md`
- Créer : `apps/web/src/api/classements-podium.ts`
- Test : `Podium.test.tsx`, `c-podium/page.test.tsx`, `e2e/tests/demo/c-podium.spec.ts`,
  `apps/web/src/api/classements-podium.test.ts`

**Interfaces :**
- Produit : `Place` gagne `points?: number` sur sa partie commune (masqué compris). `Podium(p: { langue; places })`
  inchangé.
- Produit, pour le lot 10 : `placesClassement(podium: LigneClassement[], langue: Langue, adresseCamp: (camp: Camp) => string | undefined): Place[]`.
  Chaque ligne passe par `placesPodium` (`de = a = rang`), puis reçoit `points` ; rang > 3 écarté. Passer à
  `placesPodium` un objet **tenu dans une variable non annotée**, `points` compris : le lot 6 ajoute `points` à
  `PlaceFinale`, le code doit compiler avant et après.

Rendu : si `points !== undefined`, `span.c-podium__points` après le nom et le détail (« 148 pts », gras,
`tabular-nums`). Sans `points`, HTML actuel inchangé. Un rang partagé = `rang` répété, écrit « ex æquo » (existant) :
ne pas poser `a`.

- [ ] **Étape 1** : tests, vus en échec (les tests actuels restent verts sans modification) : points affichés, en et fr,
  0 point affiché ; aucun `__points` sans la propriété ; masqué avec points : « Joueur non affiché » et points, ni lien,
  ni image, ni détail ; `placesClassement` : deux rangs 1 puis 3, rang 4 écarté, `adresseCamp` jamais appelée pour un
  masqué, département en `detail` ; lignes vides → `[]`.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : démonstration : un exemple « avec points » (dont un masqué) **ajouté à la fin** (l'e2e vise le
  troisième) ; `page.test.tsx` : compte des podiums + 1. E2E : à 375 px aucune colonne ne déborde. Fiche ; commit
  `feat(site): affiche les points sur le podium`.

---

### Tâche 6 : `c-ranking-table`, le tableau

**Fichiers :**
- Créer : `composants/RankingTable/{RankingTable.tsx,ranking-table.scss}`, `…/demo/composants/c-ranking-table/{page.tsx,donnees.ts}`,
  `docs/composants/c-ranking-table.md`
- Test : `composants/RankingTable/RankingTable.test.tsx`, `…/c-ranking-table/page.test.tsx`,
  `e2e/tests/demo/c-ranking-table.spec.ts`

**Interfaces :**
- Consomme : `Trend`, `nomCamp`, `libellePlace`, `formaterEntier`, `initiales` (`Card/initiales`).
- Produit : `export function RankingTable(p: { lignes: LigneClassement[]; enEquipe: boolean; langue: Langue; adresseCamp: (camp: Camp) => string | undefined; adresseTournoi: (slug: string) => string | undefined; compact?: boolean }): ReactNode;`
- Produit (`donnees.ts`) : fabriques `ligne` et `retenu` (partiels).

Balisage : `null` sans ligne. `table.c-ranking-table` : `caption.u-sr-only` (`legende`) ; `thead` avec `th[scope=col]` ;
**un `tbody.c-ranking-table__groupe` par classé** (la ligne, puis en tâche 7 son détail) ; lignes dans l'ordre reçu.
Colonnes : rang, évolution, `th[scope=row]` joueur ou team, team (absente si `enEquipe`), département, points (gras),
tournois, dernier résultat. Cellule du nom : avatar `$avatar-xs` (image `loading="lazy"` décorative ou initiales
`aria-hidden`), nom (lien si `adresseCamp`), puis `span.c-ranking-table__sous` : département (celui du camp) et `Trend`.
Team d'un joueur : « [TAG] Nom » en texte, « — » si aucune. Dernier résultat : « 1er · {tournoi.nom} » (lien si
`adresseTournoi`, `lang={tournoi.langue}` s'il diffère), vide si `null`.

**Masqué** (`camp.genre === 'masque'`) : rang, points, « Joueur non affiché » (teams comprises), avatar vide ; toutes les
autres cellules vides, pas de `__sous`, quoi que porte l'objet. Clé de ligne : slug, ou `masque-<index>`.

Colonnes selon la largeur (par modificateur de cellule, `th` compris) :

| Largeur | Colonnes visibles | Sous le nom |
|---|---|---|
| < `md` | rang, nom, points | département · évolution |
| `md` à < `lg` | rang, évolution, nom, team, points, tournois | département |
| ≥ `lg` | les huit | rien |

Style : `width: 100%`, sans `min-width`, `overflow-wrap: anywhere` ; en-têtes et nombres comme `c-table` (ne pas
l'importer) ; zébrure par `tbody:nth-of-type(even)` sur `$color-surface-alt` ; hauteur `$ranking-row-height`.

- [ ] **Étape 1** : tests, vus en échec : vide → `''` ; en-têtes fr et en, `enEquipe` sans colonne team et légende des
  teams ; un `th[scope=row]` par ligne, ordre reçu, rang partagé répété ; masqué forcé par `as` avec pseudo,
  département, évolution, tournois et dernier : aucun dans le HTML, `adresseCamp` non appelée ; deux masqués ; adresses
  `undefined` → aucun `<a` ; joueur sans team ni département ; `evolution: null` ; `lang` sur un tournoi non traduit.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : démonstration : joueurs (rang partagé, masqué au rang 3, nom et team très longs, les quatre
  évolutions), teams, anglais. E2E : `verifierDemo` (débordement 0) ; à 375, 768 et 1440 px les colonnes du tableau
  ci-dessus sont visibles et les autres non ; liens de 44 px (`outils/zone-tactile.ts`). Fiche ; commit
  `feat(site): ajoute c-ranking-table`.

---

### Tâche 7 : détail d'un total et forme compacte

**Fichiers :**
- Modifier : `composants/RankingTable/*`, `…/c-ranking-table/{page.tsx,donnees.ts}`, `docs/composants/c-ranking-table.md`
- Test : les trois fichiers de test de la tâche 6

**Interfaces :** consomme `Retenu`, `formaterCoefficient`, `formaterDate`, `labels` du dictionnaire `tournois`.

Détail : pour un classé **non masqué** avec `retenus` non vide, seconde ligne du même `tbody` :
`tr.c-ranking-table__ligne-detail > td[colSpan=nombre de colonnes] > details > summary` (« Détail du total » + sr-only
`detail.de(nom)`, 44 px) puis `ul.c-ranking-table__retenus`, un `li` par résultat : tournoi (lien, `lang`) et date de
`fin`, place (`court` `aria-hidden` + `long`), participants, label et coefficient (« Officiel FBSE ×1 »), points.
Sans `name` (plusieurs détails ouverts à la fois), fermé par défaut, aucun JavaScript. Sous `md` : points à droite,
le reste empilé ; à partir de `md`, une ligne par résultat.

`compact` (blocs du lot 12) : colonnes rang, évolution (à partir de `md`), nom, points ; **aucun détail** ni autre
colonne rendus ; sous le nom, département et, sous `md`, évolution.

- [ ] **Étape 1** : tests, vus en échec : un `details` par classé à résultats, aucun pour un masqué (même avec `retenus`
  forcés) ni pour `retenus: []` ; les résultats montrent place (« 3e–4e »), participants, « ×0,5 », points ; la somme
  des points montrés égale le total de la fabrique ; dates `2026-12-31` et `2027-01-01` sans glissement ; `adresseTournoi`
  `undefined` → texte seul ; `compact` : quatre colonnes, aucun `<details`.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : démonstration : six résultats, compact. E2E avec `javaScriptEnabled: false` : ouvrir un détail au
  clavier, voir les résultats ; à 375 px, détail ouvert, débordement 0 et cellule de détail aussi large que le tableau
  (`colSpan` avec des colonnes masquées). Contrôle visuel à 375, 768, 1024, 1440 et 1920 px, fr et en, contre 12a et 12b.
  Fiche ; commit `feat(site): montre le détail d'un total de classement`.

---

### Tâche 8 : vérification du lot

**Fichiers :** aucun nouveau.

- [ ] `make lint`, `make typecheck`, `make check-generated`, `make migrations-check` (sans objet côté API).
- [ ] `make test-cible T="apps/web/src/api apps/web/src/i18n apps/web/src/styles apps/web/src/composants apps/web/src/app/[langue]"`.
- [ ] `make coverage-diff BASE=feature/circuits-classements` : 100 %.
- [ ] `make e2e-fixtures`, puis avec le jeton e2e du superviseur `make e2e ARGS="tests/demo/<fichier>"` : les quatre du
  lot et `planche.spec.ts`.
- [ ] Captures relues aux cinq largeurs, fr et en ; `make poids` vert, plafonds inchangés.
- [ ] `make devteam-perimetre LOT=7-classement-composants PLAN=docs/superpowers/plans/circuits-classements/7-classement-composants.md BASE=origin/feature/circuits-classements` : « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
