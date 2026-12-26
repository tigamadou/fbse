# Lot 3 — Annuaires des joueurs et des teams — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : livrer `c-directory-filters` (`DirectoryFilters`), `c-alphabet-index` (`AlphabetIndex`), `c-view-switch`
(`ViewSwitch`), `c-player-directory` (`PlayerDirectory`), `c-team-directory` (`TeamDirectory`), le nombre de membres de
la carte team de `c-card`, les types et les textes des annuaires. Aucune page réelle, aucun appel à l'API : tout se
prouve dans les démonstrations.

**Architecture** : composants serveur sans état qui reçoivent des données déjà lues et l'adresse de la page (`Liste`).
Une seule exception client : `FormulaireFiltres`, qui applique une liste déroulante dès le choix. Chaque état est un
lien ou un formulaire GET. Les volets « Filtres » et « Trier » emploient l'attribut HTML `popover` (ouverture sans
JavaScript ; sur grand écran, le CSS les remet dans le flux, sans doubler le contenu). `SearchBox`, `Table`, `Button`,
`formaterNombre`, `formaterMois` et `adresseAvec` sont réemployés sans modification.

**Stack** : Next.js 16 (App Router), React 19, TypeScript, SCSS natif, Vitest (+ jsdom, Testing Library), Playwright, axe.

**Spec** : `docs/superpowers/specs/2026-12-25-3b-joueurs-teams.md`, § 4, 5, 7, 15 et 18 (« Organisation du travail » ;
elle fait autorité). Maquettes : écrans 15a, 15b (`design/source/Joueurs.dc.html`), 16a, 16b
(`design/source/Teams.dc.html`) et `design/screens/L3-base/{Joueurs,Teams}.jpg`. Plan de la mission `joueurs-teams`,
lot 3-annuaires, sur 7 lots.

## Exécution

- **Mission** : `joueurs-teams` · **Issue** : à créer
- **Branche** : `feature/joueurs-teams-3-annuaires` · **Base** : `feature/joueurs-teams` · **Profil** : complet
- **Dépendances** : aucune.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- Un commit par tâche autorisé sur la branche du lot : Conventional Commits en français, une ligne, sans numéro
  d'issue, sans trailer, jamais de co-auteur IA. Jamais de `--force` ni de `--no-verify`.

## Avancement

Statut : ✅ fait · Prochaine tâche : aucune

- [x] **Tâche 1** Types et textes des annuaires · `feature/joueurs-teams-3-annuaires`
- [x] **Tâche 2** `c-view-switch`
- [x] **Tâche 3** `c-alphabet-index`
- [x] **Tâche 4** `c-directory-filters`
- [x] **Tâche 5** `c-card` : membres et logo d'une team
- [x] **Tâche 6** `c-player-directory`
- [x] **Tâche 7** `c-team-directory`
- [x] **Tâche 8** Vérification du lot

> Reprise : (vide)

## Fichiers du lot (exclusifs)

- `apps/web/src/api/annuaires*.ts` [nouveau]
- `apps/web/src/i18n/dictionnaires/annuaires.*` [nouveau]
- `apps/web/src/i18n/dictionnaires/cartes.*`
- `apps/web/src/composants/Card/**`
- `apps/web/src/composants/Table/**`
- `apps/web/src/composants/DirectoryFilters/**` [nouveau]
- `apps/web/src/composants/AlphabetIndex/**` [nouveau]
- `apps/web/src/composants/ViewSwitch/**` [nouveau]
- `apps/web/src/composants/PlayerDirectory/**` [nouveau]
- `apps/web/src/composants/TeamDirectory/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-card/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-table/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-directory-filters/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-alphabet-index/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-view-switch/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-player-directory/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-team-directory/**` [nouveau]
- `apps/web/e2e/tests/demo/c-card.spec.ts`
- `apps/web/e2e/tests/demo/c-table.spec.ts`
- `apps/web/e2e/tests/demo/c-directory-filters.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-alphabet-index.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-view-switch.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-player-directory.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-team-directory.spec.ts` [nouveau]
- `docs/composants/c-card.md`
- `docs/composants/c-table.md`
- `docs/composants/c-directory-filters.md` [nouveau]
- `docs/composants/c-alphabet-index.md` [nouveau]
- `docs/composants/c-view-switch.md` [nouveau]
- `docs/composants/c-player-directory.md` [nouveau]
- `docs/composants/c-team-directory.md` [nouveau]
- `docs/superpowers/plans/joueurs-teams/3-annuaires.md` (ce plan : Avancement)

## Fichiers en lecture seule

Tout le reste, en particulier :
`apps/web/src/styles/**` (au lot 4 : un token manquant **se signale**),
`apps/web/src/composants/{SearchBox,FilterChips,Pagination,EmptyState,ErrorState,Field,Button,Demo}/**`,
`apps/web/src/api/{images,schema.d}.ts`, `apps/web/src/i18n/{formats,dictionnaire,langues,metadonnees}.ts`,
`apps/web/src/app/[langue]/(demo)/demo/composants/planche/**`, `apps/web/src/app/[langue]/(site)/**`,
`apps/web/src/{fiches,config}/**`, `apps/web/e2e/outils/**`, `apps/api/**`, `scripts/**`.

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. 100 % du code modifié couvert, démonstrations comprises.
- Pas de mock de la base ni de l'ORM ; fabriques pour les données. Ni `retry` ni attente fixe. Ne pas changer le code de
  production pour faire passer un mauvais test : le signaler.
- Toutes les commandes passent par `make` ; `test-cible` et `coverage-diff` ne tournent jamais en même temps.
- Aucun framework CSS ; couleurs, tailles, espacements et points de rupture tirés des tokens seuls ; BEM ; mobile d'abord
  (375 px, puis `mq()`) ; aucun `@import`.
- Composants serveur par défaut ; contenu et liens utilisables sans JavaScript ; aucun texte en dur dans un composant
  client ; 30 % de longueur en plus pour l'anglais.
- WCAG 2.1 AA (contraste 4,5:1, focus visible, clavier, `prefers-reduced-motion`, zones tactiles de 44 px).
- Noms et signatures du contrat du § 18 : ne pas les changer.
- Dépôt public : démonstrations fictives, aucun nom civil, aucun fichier `jeu-*.jpg`.
- Chaque démonstration suit le modèle de `c-table` : `page.tsx` avec `PageDemo` / `Exemple`, `searchParams`,
  métadonnées `indexer: false`, 404 pour une langue inconnue, `page.test.tsx` (FR, EN, paramètres, métadonnées, 404).
  La liste des démonstrations se découvre seule.
- E2E : seuls les fichiers touchés en local (`make e2e ARGS="tests/demo/<fichier>"`, jeton e2e du superviseur) ; la
  suite complète est laissée à la CI de la PR.

## Décisions de ce lot

| Sujet | Décision | Raison |
|---|---|---|
| Adresse d'un état | Tout lien et tout formulaire garde les autres paramètres et retire `page`, bascule de vue comprise | Spec § 7 |
| Recherche et filtres | Deux formulaires : `SearchBox` (filtres en champs cachés) et le formulaire des listes (`q` en champ caché) | Réemploi sans modifier `c-search-box` |
| Application d'un filtre | Avec JavaScript : au choix, sans paramètre vide, `router.push` sans défilement, annoncé par une aide (WCAG 3.2.2). Sans : bouton « Appliquer » dans `<noscript>` | Spec § 7 |
| Volet | `popover="auto"` sous 1024 px ; dans le flux au-delà. Navigateur sans `popover` : listes toujours visibles, bouton masqué | S'ouvre sans JavaScript, une seule copie des listes (`<details>` fermé ne se rouvre pas fiablement en CSS) |
| Listes déroulantes | `<select>` natif, pas `c-field` | `c-field` impose « (facultatif) » et un libellé visible |
| Tri | Liens ; `tris[].valeur` s'écrit `colonne:sens` ; le premier est le défaut ; volet sous 768 px, rangée « Trier par » au-delà | Sans JavaScript ; seul moyen de trier en liste et en cartes |
| Sens de `anciennete` | `asc` : les plus anciennes d'abord | Le § 18 ne le dit pas : à confirmer par le lot 2 |
| Sous 768 px | La liste est la grille de cartes restylée ; en vue « tableau », le tableau est en plus dans le DOM, `display: none` sous 768 px et la liste `display: none` au-delà | Jamais deux copies annoncées |
| Liste vide | `PlayerDirectory` et `TeamDirectory` ne rendent rien | Les états vides et de panne sont à la page (lot 7) |
| `Adresse` | Rend une adresse **déjà localisée** | Comme `href` de `c-card` |
| Index | « # » après Z ; lettre courante toujours liée (elle la retire) ; ni lettre disponible ni courante : rien | Jamais de cul-de-sac ni de rangée sans arrêt clavier |
| Place de l'index | Le composant est une rangée sous 1024 px, une colonne au-delà ; la page le place à droite | Spec § 7 « grand écran » |
| Carte team | Nouvelle propriété `membres` ; `joueurs` reste | La planche et `c-card` emploient `joueurs` |
| Date de création | Dans le tableau seulement | Cartes et liste des maquettes 16a et 16b |

---

### Tâche 1 : types et textes des annuaires

**Fichiers :**
- Créer : `apps/web/src/api/annuaires.ts`, `apps/web/src/i18n/dictionnaires/annuaires.{fr,en}.ts`
- Test : `apps/web/src/i18n/dictionnaires/annuaires.test.ts`

**Interfaces :**
- Consomme : `ImageServie` (`./images`), `Langue`, `Parametres`, `Traduction`.
- Produit : types seuls (le lot 7 ajoutera les lectures), recopiés du § 18 sans changement : `JeuCite`, `TeamCitee`,
  `DepartementCite`, `Mois`, `LigneJoueur`, `AnnuaireJoueurs`, `LigneTeam`, `AnnuaireTeams`, plus

```ts
export type Adresse = (slug: string) => string | undefined;
export type Liste = { langue: Langue; chemin: string; parametres: Parametres };
```

`annuaires.fr.ts` (espaces insécables écrites `\u00a0` dans le source ; `pluriel = n > 1` en français, `n !== 1` en
anglais ; `nombre` est déjà formaté par `formaterNombre`) :

| Clé | FR | EN |
|---|---|---|
| `recherche.{joueurs,teams,bouton}` | `Pseudo` · `Nom ou tag` · `Rechercher` | `Nickname` · `Name or tag` · `Search` |
| `filtres.{titre,appliquer,fermer,immediat}` | `Filtres` · `Appliquer` · `Fermer` · `Chaque choix s’applique aussitôt.` | `Filters` · `Apply` · `Close` · `Each choice applies immediately.` |
| `filtres.{jeu,tousJeux}` | `Jeu` · `Tous les jeux` | `Game` · `All games` |
| `filtres.{departement,tousDepartements}` | `Département` · `Tous les départements` | `Department` · `All departments` |
| `filtres.{team,toutesTeams}` | `Team` · `Toutes les teams` | `Team` · `All teams` |
| `filtres.{ville,toutesVilles}` | `Ville` · `Toutes les villes` | `City` · `All cities` |
| `filtres.{club,tousClubs,affilie,nonAffilie}` | `Club affilié` · `Club affilié\u00a0: tous` · `Affiliées à un club` · `Sans club` | `Affiliated club` · `Affiliated club: all` · `Affiliated to a club` · `No club` |
| `tri.titre` | `Trier par` | `Sort by` |
| `tri.bouton(v)` | `` `Trier\u00a0: ${v}` `` | `` `Sort: ${v}` `` |
| `tri.joueurs['pseudo:asc' / 'pseudo:desc']` | `Pseudo, A à Z` · `Pseudo, Z à A` | `Nickname, A to Z` · `Nickname, Z to A` |
| `tri.teams['nom:asc' / 'nom:desc']` | `Nom, A à Z` · `Nom, Z à A` | `Name, A to Z` · `Name, Z to A` |
| `tri.teams['anciennete:asc' / 'anciennete:desc']` | `Les plus anciennes` · `Les plus récentes` | `Oldest first` · `Newest first` |
| `vue.{titre,tableau,cartes}` | `Présentation` · `Tableau` · `Cartes` | `Layout` · `Table` · `Cards` |
| `index.{titre,autres}` | `Index alphabétique` · `Autres caractères` | `Alphabetical index` · `Other characters` |
| `index.retirer(l)` | `` `Retirer la lettre ${l}` `` | `` `Remove letter ${l}` `` |
| `colonnes.{pseudo,departement,team,jeux}` | `Pseudo` · `Département` · `Team` · `Jeux` | `Nickname` · `Department` · `Team` · `Games` |
| `colonnes.{tag,nom,ville,membres,creation}` | `Tag` · `Nom` · `Ville` · `Membres` · `Création` | `Tag` · `Name` · `City` · `Members` · `Founded` |
| `absent.{team,departement,jeux,creation}` | `Aucune team` · `Département inconnu` · `Aucun jeu` · `Date inconnue` | `No team` · `Unknown department` · `No game` · `Unknown date` |
| `effacer` | `Tout effacer` | `Clear all` |
| `resultats(nombre, n)` | `résultat` / `résultats` | `result` / `results` |
| `joueurs.{titre,legende}` | `Joueurs` · `Annuaire des joueurs` | `Players` · `Player directory` |
| `joueurs.nomTotal(n)` | `joueur` / `joueurs` | `player` / `players` |
| `joueurs.total(nombre, n)` | `joueur référencé` / `joueurs référencés` | `player listed` / `players listed` |
| `joueurs.aucun` · `joueurs.aucunPour(q)` | `Aucun joueur trouvé` · `` `Aucun joueur trouvé pour «\u00a0${q}\u00a0»` `` | `No player found` · `` `No player found for “${q}”` `` |
| `joueurs.vide.{titre,explication}` | `Aucun joueur pour le moment` · `L’annuaire des joueurs est encore vide.` | `No player yet` · `The player directory is still empty.` |
| `joueurs.panne.{titre,explication}` | `Annuaire indisponible` · `L’annuaire des joueurs n’a pas pu être chargé.` | `Directory unavailable` · `The player directory could not be loaded.` |
| `joueurs.description` | `Les joueurs d’esport au Bénin, à la Fédération Béninoise des Sports Électroniques.` | `Esports players in Benin, listed by the Benin Esports Federation.` |
| `teams.{titre,legende}` | `Teams` · `Annuaire des teams` | `Teams` · `Team directory` |
| `teams.nomTotal(n)` | `team` / `teams` | `team` / `teams` |
| `teams.total(nombre, n)` | `team référencée` / `teams référencées` | `team listed` / `teams listed` |
| `teams.aucun` · `teams.aucunPour(q)` | `Aucune team trouvée` · `` `Aucune team trouvée pour «\u00a0${q}\u00a0»` `` | `No team found` · `` `No team found for “${q}”` `` |
| `teams.vide.{titre,explication}` | `Aucune team pour le moment` · `L’annuaire des teams est encore vide.` | `No team yet` · `The team directory is still empty.` |
| `teams.panne.{titre,explication}` | `Annuaire indisponible` · `L’annuaire des teams n’a pas pu être chargé.` | `Directory unavailable` · `The team directory could not be loaded.` |
| `teams.description` | `Les teams d’esport au Bénin, à la Fédération Béninoise des Sports Électroniques.` | `Esports teams in Benin, listed by the Benin Esports Federation.` |

`total` et `resultats` rendent la phrase entière, nombre compris, liés par `\u00a0` (`` `${nombre}\u00a0joueurs référencés` ``).
La clé `demo` se complète aux tâches suivantes, en FR et EN.

- [ ] **Étape 1** : test, vu en échec : mêmes clés FR et EN à toute profondeur (fonction `cles` de
  `i18n/dictionnaire.test.ts`) ; `total` et `resultats` à 0, 1, 2 (« 0 joueur référencé », « 0 players listed ») avec
  `\u00a0` ; `nomTotal` à 1 et 2 ; `aucunPour('x')` exact dans les deux langues ; `tri.bouton`, `filtres.tousClubs`.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/i18n"` et `make typecheck` verts ; commit
  `feat(site): ajoute les types et les textes des annuaires`.

---

### Tâche 2 : `c-view-switch`

**Fichiers :**
- Créer : `apps/web/src/composants/ViewSwitch/{ViewSwitch.tsx,view-switch.scss}`, `…/c-view-switch/page.tsx`,
  `docs/composants/c-view-switch.md`
- Test : `…/ViewSwitch/ViewSwitch.test.tsx`, `…/c-view-switch/page.test.tsx`,
  `apps/web/e2e/tests/demo/c-view-switch.spec.ts`

**Interfaces :**
- Consomme : `Liste`, textes `vue`, `adresseAvec`, `localiser`.
- Produit : `export type Vue = 'tableau' | 'cartes';`
  `export function ViewSwitch(p: Liste & { vue: Vue; defaut: Vue }): ReactNode;`
  Balisage : `<nav className="c-view-switch" aria-label={vue.titre}><ul role="list">` de deux
  `<a className="c-view-switch__choix">`, `defaut` en premier ; le choix courant porte `aria-current="true"`.

- [ ] **Étape 1** : tests, vus en échec : avec `parametres={{ jeu: ['a','b'], page: '3', vue: 'cartes' }}` et
  `defaut="tableau"`, adresses exactes `…?jeu=a&jeu=b` (défaut : `vue` retiré) et `…?jeu=a&jeu=b&vue=cartes` ;
  `page` absent des deux ; ordre Cartes puis Tableau si `defaut="cartes"` ; un seul `aria-current` ; sous `/en`, adresses
  préfixées et libellés anglais.
- [ ] **Étape 2** : implémenter. `display: none` sous `md` (le `nav` disparaît aussi des lecteurs d'écran) ; au-delà,
  groupe bordé `$color-line`, `$radius-button`, liens `min-height: $control-md`, courant `$color-ink` sur
  `$color-surface` (couleurs redites au survol).
- [ ] **Étape 3** : e2e : `verifierDemo` ; à 375 px le `nav` n'est pas visible ; aux autres largeurs, clic sur « Cartes »
  → `?vue=cartes` et `aria-current`, liens d'au moins 44 px (`zonesTropPetites`) ; fiche ; commit
  `feat(site): ajoute c-view-switch`.

---

### Tâche 3 : `c-alphabet-index`

**Fichiers :**
- Créer : `apps/web/src/composants/AlphabetIndex/{AlphabetIndex.tsx,alphabet-index.scss}`,
  `…/c-alphabet-index/page.tsx`, `docs/composants/c-alphabet-index.md`
- Test : `…/AlphabetIndex/AlphabetIndex.test.tsx`, `…/c-alphabet-index/page.test.tsx`,
  `apps/web/e2e/tests/demo/c-alphabet-index.spec.ts`

**Interfaces :**
- Consomme : `Liste`, textes `index`, `adresseAvec`, `premiere`.
- Produit : `export function AlphabetIndex(p: Liste & { lettres: string[]; courante: string }): ReactNode;`
  `courante` vaut `''` sans lettre choisie. Balisage : `<nav className="c-alphabet-index" aria-label={index.titre}>
  <ul role="list">` de 27 `<li>` (A à Z puis `#`). Lettre disponible ou courante : `<a className="c-alphabet-index__lettre">` ;
  sinon `<span className="c-alphabet-index__lettre is-disabled" aria-hidden="true">`.

- [ ] **Étape 1** : tests, vus en échec :
  - 27 éléments dans l'ordre ; `lettres={['A','#']}` : exactement deux liens, 25 `span` `aria-hidden` ;
  - href de A : autres paramètres gardés, `lettre=A`, sans `page` ; `#` s'écrit `lettre=%23`, `aria-label`
    « Autres caractères » ;
  - courante : `aria-current="true"`, `aria-label` « Retirer la lettre A », href sans `lettre` ; liée même absente de
    `lettres` ;
  - `courante="?"` (inconnue) : aucun `aria-current` ; `lettres={[]}` et `courante=""` → `''` ;
  - `/en`.
- [ ] **Étape 2** : implémenter. Chaque lettre : `min-width` et `min-height: $tap-target`, centrée, sans rétrécir
  (`flex: none`). Sous `lg` : rangée `overflow-x: auto`, contour de focus intérieur (`outline-offset: -2px`), aucun
  débordement de la page (`min-width: 0; max-width: 100%`). À partir de `lg` : colonne. Courante : fond `$color-ink`,
  texte `$color-surface` ; inactive : `$color-line-strong`. Aucun défilement animé.
- [ ] **Étape 3** : e2e : `verifierDemo` ; à 375 px `ul.scrollWidth > ul.clientWidth` et page sans débordement ; au
  clavier, atteindre Z le fait entrer dans l'écran ; à 1024 px et plus, les lettres sont empilées (`y` croissants) ;
  tous les liens ≥ 44 × 44 ; sans JavaScript, clic sur une lettre → `lettre=` dans l'adresse. Captures aux cinq
  largeurs relues ; fiche ; commit `feat(site): ajoute c-alphabet-index`.

---

### Tâche 4 : `c-directory-filters`

**Fichiers :**
- Créer : `apps/web/src/composants/DirectoryFilters/{DirectoryFilters.tsx,FormulaireFiltres.tsx,directory-filters.scss}`,
  `…/c-directory-filters/page.tsx`, `docs/composants/c-directory-filters.md`
- Test : `…/DirectoryFilters/{DirectoryFilters.test.tsx,FormulaireFiltres.test.tsx}`,
  `…/c-directory-filters/page.test.tsx`, `apps/web/e2e/tests/demo/c-directory-filters.spec.ts`

**Interfaces :**
- Consomme : `Liste`, textes `filtres`, `tri`, `recherche.bouton`, `SearchBox`, `Button`, `lireTri`, `adresseAvec`.
- Produit (signature du contrat) :

```ts
export function DirectoryFilters(p: Liste & {
  recherche: { valeur: string; libelle: string };
  filtres: { parametre: string; libelle: string; tous: string; valeur: string;
             choix: { valeur: string; libelle: string }[] }[];
  tris?: { valeur: string; libelle: string }[];   // valeur : « colonne:sens » ; la première est le défaut
}): ReactNode;

// FormulaireFiltres.tsx, « use client » ; aucun texte en dur
export function FormulaireFiltres(p: {
  action: string;                     // localisée
  valeurs: Record<string, string>;    // valeur appliquée de chaque liste, par paramètre
  aide: string;
  idAide: string;
  children: ReactNode;
}): ReactNode;
```

Structure (identifiants par `useId`) :
1. `<SearchBox>` : `action` localisée, `valeur`, `caches` = tous les paramètres sauf `q` et `page` (première valeur) ;
2. si `filtres` non vide : `Button` `popoverTarget` « Filtres » (`__bouton`), puis
   `<div popover="auto" className="c-directory-filters__volet">` contenant titre, `FormulaireFiltres`
   (`<form className="c-directory-filters__formulaire" method="get">`) et un bouton « Fermer »
   (`popoverTargetAction="hide"`). Dans le formulaire : un champ caché par valeur de chaque paramètre qui n'est ni
   filtré ni `page` ; par filtre, `<label className="u-sr-only">` et `<select name aria-describedby={idAide}
   defaultValue={valeur}>` avec `<option value="">{tous}</option>` en tête ; `<noscript>` avec
   `Button type="submit"` « Appliquer » ;
3. si `tris` : `Button` « Trier : {libellé courant} » (`popoverTarget`, `__bouton-tri`), puis
   `<div popover="auto" className="c-directory-filters__tri">` : « Trier par » et une liste de liens
   `tri=…&sens=…` sans `page`, le courant avec `aria-current="true"`.

`FormulaireFiltres` : au `change`, lit `new FormData(form)`, écarte les valeurs vides, appelle
`router.push(action + requête, { scroll: false })` (sans « ? » si vide). Un `useEffect` réaligne chaque liste quand
`valeurs` change, sans recréer le `<select>` (le focus reste, comme dans `SearchBox`). L'aide (`<p id={idAide}
className="u-sr-only">`) n'est rendue qu'après montage : elle serait fausse sans JavaScript.

- [ ] **Étape 1** : tests, vus en échec :
  - avec `parametres={{ q: 'sena', jeu: 'a', vue: 'cartes', lettre: 'S', page: '3' }}` : champs cachés de la recherche
    = `jeu`, `vue`, `lettre` ; du formulaire = `q`, `vue`, `lettre` ; jamais `page` ; paramètre répété : un champ par
    valeur ;
  - une liste par filtre, « tous » en tête, valeur sélectionnée ; valeur inconnue : « tous » affiché ;
  - `filtres={[]}` : ni bouton ni volet ; sans `tris` : ni bouton ni volet de tri ;
  - tri : défaut marqué sans paramètre ; `tri=nom&sens=desc` marque `nom:desc` ; `tri=inconnu` marque le défaut ;
    href exact ; bouton « Trier : Nom, A à Z » avec `\u00a0` ;
  - `<noscript>` contient un bouton `type="submit"` « Appliquer » ;
  - jsdom (`vi.mock('next/navigation')` pour `useRouter` seul) : choisir une valeur pousse
    `/demo?vue=cartes&jeu=b` avec `{ scroll: false }`, sans paramètre vide ; revenir à « tous » retire le paramètre ;
    un `rerender` avec d'autres `valeurs` change les listes sans les remplacer (même nœud) ; aide présente après
    montage, absente de `renderToStaticMarkup` ;
  - `/en`.
- [ ] **Étape 2** : implémenter. Style :
  - sous `lg`, ne poser `display` sur `__volet` **que** sous `:popover-open` (sinon il ne se ferme plus) : feuille en
    bas, `inset: auto 0 0 0`, pleine largeur, `max-height: calc(100dvh - #{sp(16)})`, `overflow-y: auto`,
    `$radius-sheet` en haut, `$shadow-dialog`, `::backdrop` `$color-overlay` ; listes empilées, `min-height:
    $control-md`, `type(field)` (16 px), `width: 100%`, bordure `$color-field-border` ;
  - à partir de `lg` : `__volet` `display: contents` ou `flex` statique (annuler `position`, `inset`, `margin`,
    `border`, `padding`, `overflow` du navigateur), valable aussi s'il est resté ouvert ; `__bouton`, titre et
    « Fermer » masqués ; recherche (`flex: 1`) et listes sur une ligne qui passe à la suivante ;
  - tri : sous `md`, même mécanisme de feuille ; à partir de `md`, rangée « Trier par » de liens, courant sur
    `$color-surface-neutral` ; liens et boutons d'au moins 44 px ;
  - `@supports not selector(:popover-open)` : boutons « Filtres », « Trier » et « Fermer » masqués, contenus visibles ;
  - libellés d'options longs : `min-width: 0; max-width: 100%`.
- [ ] **Étape 3** : démonstration (deux à quatre filtres fictifs, un libellé de team de 60 caractères, deux tris,
  `searchParams` lus). E2E :
  - `verifierDemo` ;
  - 375 et 768 : listes invisibles, « Filtres » ouvre le volet, Échap et « Fermer » le ferment, focus rendu au bouton ;
    1024 et plus : listes visibles sans bouton ;
  - avec JavaScript : choisir un jeu met `jeu=` dans l'adresse, sans `page`, `vue` gardé, focus resté sur la liste, pas
    de bouton « Appliquer », volet resté ouvert ;
  - `javaScriptEnabled: false` : ouvrir le volet, choisir, « Appliquer » → `jeu` choisi, `vue` gardé, `page` absent ;
    recherche « seNA » → `q=seNA` avec les filtres gardés ; trier par un lien ;
  - volet ouvert puis fenêtre portée de 768 à 1024 px : listes visibles et utilisables ;
  - chaque liste, bouton et lien ≥ 44 px.
  Contrôle visuel aux cinq largeurs contre 15a, 15b, 16a, 16b ; fiche ; commit
  `feat(site): ajoute c-directory-filters`.

---

### Tâche 5 : `c-card` : membres et logo d'une team

**Fichiers :**
- Créer : `apps/web/src/composants/Card/vignette.ts`
- Modifier : `apps/web/src/composants/Card/{Card.tsx,card.scss}`, `…/c-card/page.tsx`, `docs/composants/c-card.md`
- Test : `…/Card/{Card.test.tsx,vignette.test.ts}`, `…/c-card/page.test.tsx`, `apps/web/e2e/tests/demo/c-card.spec.ts`

**Interfaces :**
- Consomme : textes `cartes.membre` / `cartes.membres` (déjà présents : `cartes.*` ne change pas), `ImageServie`.
- Produit : `CarteTeam.membres?: number` ;
  `export function vignette(image: ImageServie | null, sizes: string): { src: string; srcSet?: string; sizes: string } | undefined;`
  (`src` : première déclinaison, sinon `adresse` ; `srcSet` : `« adresse largeurw, … »`, absent sans déclinaison).

- [ ] **Étape 1** : tests, vus en échec (les tests existants restent **tels quels**) :
  - `membres={8}` → `8\u00a0membres` ; `1` → `1\u00a0membre` ; `0` → `0\u00a0membre`, en anglais `0\u00a0members` ;
    `1200` → `1\u202f200\u00a0membres` ;
  - `membres` absent : balisage inchangé ;
  - `vignette` : `null` → `undefined` ; avec et sans déclinaisons ;
  - démonstration : une carte à `membres` et un tag de cinq lettres (`data-cas="membres"`) ;
  - e2e : le tag « WWWWW » tient dans la vignette (`scrollWidth <= clientWidth`) ; un logo de team est en
    `object-fit: contain`.
- [ ] **Étape 2** : implémenter. `membres` en tête de la ligne d'effectif, nombre et mot liés par `\u00a0` (ne pas
  changer `compter` pour `joueurs`, `podiums`, `inscrits`). SCSS : `.c-card--team img.c-card__vignette { object-fit:
  contain; }` ; repli team en `type(meta)`.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/composants/Card apps/web/src/app/[langue]/(demo)/demo/composants/c-card apps/web/src/app/[langue]/(demo)/demo/composants/planche"`,
  `make e2e ARGS="tests/demo/c-card.spec.ts"` ; fiche ; commit
  `feat(site): affiche le nombre de membres sur la carte team`.

---

### Tâche 6 : `c-player-directory`

**Fichiers :**
- Créer : `apps/web/src/composants/PlayerDirectory/{PlayerDirectory.tsx,player-directory.scss}`,
  `…/c-player-directory/page.tsx` (données fictives dans `donnees.ts` à côté), `docs/composants/c-player-directory.md`
- Test : `…/PlayerDirectory/PlayerDirectory.test.tsx`, `…/c-player-directory/page.test.tsx`,
  `apps/web/e2e/tests/demo/c-player-directory.spec.ts`

**Interfaces :**
- Consomme : `LigneJoueur`, `Adresse`, `Vue` (tâche 2), `Tri`, `Table`, `Card`, `initiales`, `vignette` ; la
  démonstration compose les tâches 2 à 4 avec `FilterChips` et `Pagination`.
- Produit : `export function PlayerDirectory(p: Liste & { joueurs: LigneJoueur[]; vue: Vue; tri: Tri; adresse: Adresse }): ReactNode;`

Rendu : `<div className={`c-player-directory c-player-directory--${vue}`}>`
- toujours `<ul role="list" className="c-player-directory__liste">` de `Card type="joueur" niveau={2}` :
  `href={adresse(slug)}`, `departement` = nom, `team` = `[TAG] Nom` joints par `, `, `jeux` = noms,
  `image={vignette(image, '52px')}` ;
- en vue `tableau` seulement, `<div className="c-player-directory__tableau">` avec
  `<Table id="annuaire-joueurs" legende={joueurs.legende} tri={tri}>`, colonnes `pseudo` (`triable`, `enTeteLigne`,
  `fort` ; photo `alt=""` différée ou initiales `aria-hidden`, puis lien ou texte), `departement`, `team` (une team par
  ligne, dans l'ordre reçu), `jeux` (joints par ` · `). Cellule vide : `<span aria-hidden="true">—</span>` et le texte
  `absent.*` en `u-sr-only`.

- [ ] **Étape 1** : tests, vus en échec (fabrique `joueur(partiel)`) :
  - `joueurs={[]}` → `''` ;
  - vue `cartes` : aucun `<table` ; vue `tableau` : une liste et un tableau ; ordre reçu dans les deux ;
  - la liste est identique dans les deux vues ;
  - `adresse` rendant `undefined` : aucun lien vers un profil, dans la liste comme dans le tableau ; sinon l'adresse telle
    quelle, une fois par présentation ;
  - deux teams : les deux, dans l'ordre reçu ; sans département, team ni jeu : ni « · » orphelin ni ligne vide dans la
    carte, trois « — » avec leurs textes dans le tableau ;
  - lien de tri de l'en-tête : `tri=pseudo&sens=desc`, autres paramètres gardés, `page` retiré ;
  - `/en` : en-têtes et textes anglais.
- [ ] **Étape 2** : implémenter. Style :
  - `__liste` sous `md` : une colonne ; `.c-card` sans bordure latérale, ombre ni rayon, trait `$color-line` dessous,
    `min-height: sp(16)`, `padding-inline: 0` ;
  - à partir de `md`, `--cartes` : grille 2 colonnes, 3 à `lg`, 4 à `xl`, `gap: sp(3)`, `minmax(0, 1fr)` ; `--tableau` :
    `__liste { display: none; }` ;
  - `__tableau` : `display: none` sous `md` ;
  - pseudos longs : `min-width: 0; overflow-wrap: anywhere` sur cellules et cartes ; lien de cellule `min-height:
    $tap-target` ; vignette de cellule `$avatar-sm`, ronde.
- [ ] **Étape 3** : démonstration à l'adresse (`vue`, `tri`, `sens`, `jeu`, `lettre`, `page`, `q` appliqués sur les
  données fictives en mémoire) : 6 joueurs au moins, 2 par page, dont un à deux teams, un sans rien, un pseudo de
  40 caractères sans espace, un de plusieurs mots ; `adresse` rend `'#'` sauf pour un joueur. E2E :
  - `verifierDemo` (dont `?vue=cartes`, capturé aussi) ;
  - 375 : avec `vue=tableau` comme `vue=cartes`, la liste seule est visible et `getByRole('table')` ne compte rien ; à
    768 et plus : en tableau, les liens de la liste ne sont plus dans l'arbre d'accessibilité (`getByRole('link', { name:
    pseudo })` compte 1) ;
  - 375 : le tri par le volet « Trier » inverse l'ordre ;
  - aucun débordement de la page aux cinq largeurs, FR et EN ; zones ≥ 44 px ;
  - sans JavaScript : recherche, filtre, tri, vue, lettre puis page 2 se cumulent dans l'adresse ; changer de filtre ou
    de lettre retire `page`.
  Contrôle visuel aux cinq largeurs contre 15a et 15b ; fiche ; commit `feat(site): ajoute c-player-directory`.

---

### Tâche 7 : `c-team-directory`

**Fichiers :**
- Créer : `apps/web/src/composants/TeamDirectory/{TeamDirectory.tsx,team-directory.scss}`,
  `…/c-team-directory/page.tsx` (et `donnees.ts`), `docs/composants/c-team-directory.md`
- Test : `…/TeamDirectory/TeamDirectory.test.tsx`, `…/c-team-directory/page.test.tsx`,
  `apps/web/e2e/tests/demo/c-team-directory.spec.ts`

**Interfaces :**
- Consomme : `LigneTeam`, `Card` avec `membres` (tâche 5), `vignette`, `Table`, `formaterMois`, `formaterNombre`, et les
  composants composés comme à la tâche 6.
- Produit : `export function TeamDirectory(p: Liste & { teams: LigneTeam[]; vue: Vue; tri: Tri; adresse: Adresse }): ReactNode;`

Même structure qu'à la tâche 6 (`c-team-directory--{vue}`, `__liste`, `__tableau`). Carte : `type="team"`,
`niveau={2}`, `nom`, `tag`, `jeu` = noms joints par ` · `, `ville`, `membres`, `image={vignette(logo, '52px')}`.
Tableau `id="annuaire-teams"` : `tag`, `nom` (`triable`, `enTeteLigne`, `fort`, lien), `jeux`, `ville`, `membres`
(`numerique`), `anciennete` (titre « Création », `triable`, `<time dateTime={creation}>{formaterMois}</time>`, sinon
« — » et « Date inconnue »).

- [ ] **Étape 1** : tests, vus en échec : liste vide → `''` ; les deux vues ; « 1\u00a0membre » et « 8\u00a0members » ;
  jeux vides : ville seule, sans « · » ; `creation` « 2025-02 » → « févr. 2025 » / « Feb 2025 », `null` → texte
  alternatif ; en-têtes triables : `tri=nom` et `tri=anciennete`, `aria-sort` sur la colonne de `tri`, `page` retiré ;
  adresse absente ou présente ; aucun tri fait par le composant (ordre reçu).
- [ ] **Étape 2** : implémenter, avec les règles de style de la tâche 6 (`--cartes` est la vue par défaut de la
  démonstration ; `ViewSwitch defaut="cartes"`).
- [ ] **Étape 3** : démonstration : 5 teams au moins, 2 par page, dont un nom de 60 caractères, un tag de 5 lettres, une
  sans jeu, une sans création, une à cinq jeux, une sans membre. E2E : mêmes contrôles qu'à la tâche 6, plus tri par
  ancienneté au volet à 375 px et « sans date à la fin » dans les données de la démonstration. Contrôle visuel aux cinq
  largeurs contre 16a et 16b ; fiche ; commit `feat(site): ajoute c-team-directory`.

---

### Tâche 8 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src/i18n apps/web/src/composants/Card apps/web/src/composants/Table apps/web/src/composants/ViewSwitch apps/web/src/composants/AlphabetIndex apps/web/src/composants/DirectoryFilters apps/web/src/composants/PlayerDirectory apps/web/src/composants/TeamDirectory apps/web/src/app/[langue]/(demo)/demo/composants"`
- [ ] `make coverage-diff BASE=feature/joueurs-teams` : 100 % du code modifié.
- [ ] `make check-generated` et `make migrations-check` : sans objet, les lancer quand même.
- [ ] `make e2e-fixtures` puis, avec le jeton e2e du superviseur, `make e2e ARGS="tests/demo/<fichier>"` pour les sept
  fichiers touchés (`c-card`, `c-view-switch`, `c-alphabet-index`, `c-directory-filters`, `c-player-directory`,
  `c-team-directory`, et `planche`, lancé sans être modifié). Suite complète : CI de la PR.
- [ ] Contrôle visuel : captures de `apps/web/e2e/resultats/captures/` relues à 375, 768, 1024, 1440 et 1920 px, FR et
  EN.
- [ ] `make poids` : aucune page livrée ; le lancer quand même.
- [ ] Périmètre :
  `make devteam-perimetre LOT=3-annuaires PLAN=docs/superpowers/plans/joueurs-teams/3-annuaires.md BASE=origin/feature/joueurs-teams` ;
  attendu : « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée, jamais le plan modifié pour la faire
  disparaître).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.

## Points de revue

1. Signatures et types du § 18 inchangés ; aucun composant réemployé hors `c-card` modifié.
2. Sans JavaScript : volet, filtres, recherche, tri, vue, index et pagination fonctionnent et se cumulent.
3. Tout changement d'état garde les autres paramètres et retire `page`.
4. Sous 768 px, une seule présentation ; aux autres largeurs, jamais deux copies annoncées.
5. `c-card` sans `membres` : balisage identique (accueil, planche).
6. Lettre sans résultat sans lien ; zones de 44 px ; rangée défilante sans débordement de la page.
7. Aucune donnée absente ne laisse de séparateur, de cellule muette ou de conteneur orphelin.
8. Aucun débordement avec pseudos et noms longs, FR et EN ; aucune valeur de style hors tokens.

Pour toute UI : un test e2e **et** un contrôle visuel à 375, 768, 1024, 1440 et 1920 px.
