# Ouverture des joueurs et des teams — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : `/joueurs`, `/joueurs/<adresse>`, `/teams` et `/teams/<adresse>` (et sous `/en`) affichent les données de
l'API, répondent 404 ou 503 quand il le faut, et « Joueurs » et « Teams » sont ouverts sur tout le site.

**Architecture** : quatre pages serveur sous `(site)/`, qui assemblent les composants des lots 3 et 4 et lisent l'API par
`lireAnnuaireJoueurs`, `lireAnnuaireTeams`, `lireFicheJoueur` et `lireFicheTeam`. Le proxy lit l'état avant le rendu
(registre des fiches). L'ouverture tient au registre de navigation.

**Stack** : Next.js (composants serveur), SCSS et BEM, Vitest avec fausse API `node:http`, Playwright.

**Spec** : `docs/superpowers/specs/2026-12-25-3b-joueurs-teams.md` (§ 18 « Organisation du travail » ; elle fait autorité).
Plan de la mission `joueurs-teams`, lot `7-ouverture-base`, 7e de 7 lots.

## Exécution

- **Mission** : `joueurs-teams` · **Issue** : à créer
- **Branche** : `feature/joueurs-teams-7-ouverture-base` · **Base** : `feature/joueurs-teams` · **Profil** : complet
- **Dépendances** : lots 1 à 6 fusionnés dans la base avant de démarrer.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne, Conventional
  Commits en français, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon, aucun commit sans
  demande explicite. Jamais de commit sur `develop`, `main` ou `feature/joueurs-teams`, jamais de `--force`, jamais de
  `--no-verify`.

## Avancement

Statut : 🟡 en cours · Prochaine tâche : 13

- [x] **Tâche 1** Les quatre lectures de l'API et la preuve des types · `feature/joueurs-teams-7-ouverture-base`
- [x] **Tâche 2** Lecture et validation des paramètres d'adresse
- [x] **Tâche 3** La page `/joueurs`
- [x] **Tâche 4** La page `/teams`
- [x] **Tâche 5** La page `/joueurs/<adresse>`
- [x] **Tâche 6** La page `/teams/<adresse>`
- [x] **Tâche 7** Registre des fiches
- [x] **Tâche 8** Ouverture et tests unitaires existants
- [x] **Tâche 9** Parcours de bout en bout des annuaires
- [x] **Tâche 10** Parcours de bout en bout des fiches, de la protection et des liens courts
- [x] **Tâche 11** Parcours de bout en bout de l'ouverture
- [x] **Tâche 12** Poids, contrôle visuel, README des specs
- [ ] **Tâche 13** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours de
tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la prochaine étape.

## Fichiers du lot (exclusifs)

Pages et ouverture :

- `apps/web/src/app/[langue]/(site)/joueurs/**` [nouveau]
- `apps/web/src/app/[langue]/(site)/teams/**` [nouveau]
- `apps/web/src/app/[langue]/(site)/page.test.tsx`
- `apps/web/src/app/[langue]/(site)/jeux/[slug]/page.test.tsx` (arbitrage du lead dev sur #287 : espace insécable
  attendue dans « 8 membres » des teams)
- `apps/web/src/api/annuaires*.ts` (types du lot 3, lectures ajoutées ici)
- `apps/web/src/api/fiche-joueur*.ts` (types du lot 4, lecture ajoutée ici)
- `apps/web/src/api/fiche-team*.ts` (idem)
- `apps/web/src/i18n/dictionnaires/annuaires.*`
- `apps/web/src/i18n/dictionnaires/fiche-joueur.*`
- `apps/web/src/i18n/dictionnaires/fiche-team.*`
- `apps/web/src/i18n/dictionnaires/cartes.*`
- `apps/web/src/fiches/**`
- `apps/web/src/config/**`
- `apps/web/src/proxy.test.ts`
- `apps/web/src/styles/**` (un token manquant seulement, avec son test)

Composants des lots 3, 4 et 6, en-tête, pied et 404 (défaut vu sur les vraies pages seulement) :

- `apps/web/src/composants/DirectoryFilters/**`
- `apps/web/src/composants/AlphabetIndex/**`
- `apps/web/src/composants/ViewSwitch/**`
- `apps/web/src/composants/PlayerDirectory/**`
- `apps/web/src/composants/TeamDirectory/**`
- `apps/web/src/composants/Card/**`
- `apps/web/src/composants/Table/**`
- `apps/web/src/composants/ProfileHeader/**`
- `apps/web/src/composants/TeamHeader/**`
- `apps/web/src/composants/Roster/**`
- `apps/web/src/composants/HistoryTable/**`
- `apps/web/src/composants/Gamertags/**`
- `apps/web/src/composants/ShareCard/**`
- `apps/web/src/composants/TeamList/**`
- `apps/web/src/composants/GameCard/**`
- `apps/web/src/composants/SiteHeader/**`
- `apps/web/src/composants/SiteFooter/**`
- `apps/web/src/composants/Introuvable/**`


- `apps/web/src/app/[langue]/(demo)/demo/composants/c-directory-filters/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-alphabet-index/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-view-switch/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-player-directory/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-team-directory/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-card/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-table/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-profile-header/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-team-header/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-roster/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-history-table/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-gamertags/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-share-card/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-team-list/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-game-card/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-site-header/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-site-footer/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-404/**`
- `apps/web/e2e/tests/demo/c-directory-filters.spec.ts`
- `apps/web/e2e/tests/demo/c-alphabet-index.spec.ts`
- `apps/web/e2e/tests/demo/c-view-switch.spec.ts`
- `apps/web/e2e/tests/demo/c-player-directory.spec.ts`
- `apps/web/e2e/tests/demo/c-team-directory.spec.ts`
- `apps/web/e2e/tests/demo/c-card.spec.ts`
- `apps/web/e2e/tests/demo/c-table.spec.ts`
- `apps/web/e2e/tests/demo/c-profile-header.spec.ts`
- `apps/web/e2e/tests/demo/c-team-header.spec.ts`
- `apps/web/e2e/tests/demo/c-roster.spec.ts`
- `apps/web/e2e/tests/demo/c-history-table.spec.ts`
- `apps/web/e2e/tests/demo/c-gamertags.spec.ts`
- `apps/web/e2e/tests/demo/c-share-card.spec.ts`
- `apps/web/e2e/tests/demo/c-team-list.spec.ts`
- `apps/web/e2e/tests/demo/c-game-card.spec.ts`
- `apps/web/e2e/tests/demo/c-site-header.spec.ts`
- `apps/web/e2e/tests/demo/c-site-footer.spec.ts`
- `apps/web/e2e/tests/demo/c-404.spec.ts`
- `docs/composants/c-directory-filters.md`
- `docs/composants/c-alphabet-index.md`
- `docs/composants/c-view-switch.md`
- `docs/composants/c-player-directory.md`
- `docs/composants/c-team-directory.md`
- `docs/composants/c-card.md`
- `docs/composants/c-table.md`
- `docs/composants/c-profile-header.md`
- `docs/composants/c-team-header.md`
- `docs/composants/c-roster.md`
- `docs/composants/c-history-table.md`
- `docs/composants/c-gamertags.md`
- `docs/composants/c-share-card.md`
- `docs/composants/c-team-list.md`
- `docs/composants/c-game-card.md`
- `docs/composants/c-site-header.md`
- `docs/composants/c-site-footer.md`
- `docs/composants/c-404.md`

Bout en bout, poids, documents :

- `apps/web/e2e/outils/adresses.json`
- `apps/web/e2e/tests/joueurs.spec.ts` [nouveau]
- `apps/web/e2e/tests/joueur.spec.ts` [nouveau]
- `apps/web/e2e/tests/teams.spec.ts` [nouveau]
- `apps/web/e2e/tests/team.spec.ts` [nouveau]
- `apps/web/e2e/tests/accueil.spec.ts`
- `apps/web/e2e/tests/navigation.spec.ts`
- `apps/web/e2e/tests/habillage.spec.ts`
- `apps/web/e2e/tests/fiches.spec.ts`
- `apps/web/e2e/tests/liens.spec.ts`
- `apps/web/e2e/tests/partage.spec.ts`
- `apps/web/e2e/tests/qr.spec.ts`
- `apps/web/e2e/tests/erreurs.spec.ts`
- `apps/web/e2e/tests/jeu.spec.ts`
- `apps/web/e2e/tests/selection.spec.ts`
- `apps/web/poids/joueurs.json` [nouveau]
- `apps/web/poids/joueur.json` [nouveau]
- `apps/web/poids/teams.json` [nouveau]
- `apps/web/poids/team.json` [nouveau]
- `docs/superpowers/specs/README.md`
- `docs/superpowers/plans/joueurs-teams/7-ouverture-base.md` (ce plan : Avancement)

## Fichiers en lecture seule

- `apps/api/**` (les `demo.py` de `joueurs`, `teams` et `selections` se lisent pour les adresses de démonstration),
  `apps/web/src/api/schema.d.ts`
- `apps/web/src/i18n/dictionnaires/partage.*`, `apps/web/src/composants/SharePanel/**`
- `apps/web/src/app/[langue]/(site)/page.tsx`, `(site)/{jeux,selections}/**` (lot 6, **tests compris**), les autres pages
- `apps/web/src/proxy.ts`
- `apps/web/e2e/outils/*.ts`, les autres fichiers de `e2e/tests/`
- `scripts/**`, `make/**`, `compose*.yml`, `docker/**`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue** (jamais de modification de ces fichiers depuis ce lot).

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base, de l'ORM ni de `fetch` (fausse API par `node:http`,
  modèle de `src/api/selections.test.ts`). Ne jamais modifier le code de production pour faire passer un test (le
  signaler). 100 % du code modifié couvert. Ni `retry` ni attente fixe.
- Commandes : cibles `make` ; `docker` seulement pour l'arrêt et le redémarrage de l'API du lot (tâche 13).
- Un test unitaire **pose lui-même** l'état du registre qu'il suppose, ouvert ou fermé, et le rend après chaque test.
- Composants serveur ; contenu et liens utilisables sans JavaScript. Aucune valeur en dur : tokens existants. Aucun texte
  en dur dans un composant client. BEM : `p-joueurs`, `p-joueur`, `p-teams`, `p-team`.
- Aucun pseudo, team, adresse ni nombre de démonstration dans le code de production.
- Une page = un appel à l'annuaire ou à la fiche (plus le lien court d'une fiche), partagé avec les métadonnées.
- Signatures du § 18 inchangées. Plafonds de `scripts/poids-plafonds.json` inchangés.
- Dans un test navigateur, attendre l'hydratation (`attendreHydratation`) avant de cliquer un contrôle repris par React
  ou de modifier le DOM.

## Points de revue

1. `AnnuaireJoueurs`, `AnnuaireTeams`, `FicheJoueur`, `FicheTeam` correspondent à `schema.d.ts` dans les deux sens,
   **sans `as`**.
2. Puces, liens, titre et pagination ne reflètent que ce que l'API a appliqué ; une valeur inconnue ne laisse ni puce,
   ni `noindex`, ni erreur.
3. Un joueur non affichable : 404 partout, absent du **corps de la réponse** (charge RSC comprise), ni photo ni pseudo
   dans un aperçu. Jamais de 410.
4. Aperçu de partage : l'image du site, jamais la photo d'un joueur ni le logo d'une team.
5. Aucune combinaison de blocs ne laisse de trou ni de titre orphelin.
6. Annuaire filtré ou cherché : `noindex` ; page, tri et vue seuls restent indexables.
7. Registre fermé : aucun lien vers un profil ou une team. Ouvert : aucun lien mort.
8. Aucun test existant n'est affaibli : une liste ou un compte change, l'assertion reste exacte.

Pour toute UI : un test de bout en bout **et** un contrôle visuel à 375, 768, 1024, 1440 et 1920 px, FR et EN.

---

### Tâche 1 : les quatre lectures et la preuve des types

**Fichiers :**
- Modifier : `apps/web/src/api/annuaires.ts`, `fiche-joueur.ts`, `fiche-team.ts` (lots 3 et 4, types seuls)
- Test : `apps/web/src/api/annuaires.test.ts`, `fiche-joueur.test.ts`, `fiche-team.test.ts`

**Interfaces :**
- Consomme : `api()` ; `GET /api/v1/joueurs`, `/teams`, `/joueurs/{slug}`, `/teams/{slug}` dans `schema.d.ts` (lot 2) ;
  `AnnuaireJoueurs`, `AnnuaireTeams`, `FicheJoueur`, `FicheTeam` (lots 3 et 4).
- Produit (signatures du § 18, et les critères qu'il ne définit pas) :

```ts
export type CriteresJoueurs = { q?: string; jeu?: string; departement?: string; team?: string; lettre?: string; sens?: 'desc'; page?: number };
export type CriteresTeams = { q?: string; jeu?: string; ville?: string; departement?: string; club?: 'affilie' | 'non-affilie';
  tri?: 'anciennete'; sens?: 'desc'; page?: number };
export async function lireAnnuaireJoueurs(criteres: CriteresJoueurs): Promise<{ etat: 'ok'; annuaire: AnnuaireJoueurs } | { etat: 'indisponible' }>;
export async function lireAnnuaireTeams(criteres: CriteresTeams): Promise<{ etat: 'ok'; annuaire: AnnuaireTeams } | { etat: 'indisponible' }>;
export async function lireFicheJoueur(slug: string): Promise<{ etat: 'ok'; joueur: FicheJoueur } | { etat: 'introuvable' | 'indisponible' }>;
export async function lireFicheTeam(slug: string): Promise<{ etat: 'ok'; team: FicheTeam } | { etat: 'introuvable' | 'indisponible' }>;
```

Aucune de ces routes ne prend `langue`. Si le schéma en exige une, le signaler avant de continuer.

- [ ] **Étape 1** : écrire les tests (fausse API, `console.error` espionné) :
  - sans critère, chemin demandé exactement `/api/v1/joueurs` et `/api/v1/teams` ; avec tous les critères, comparer le
    chemin et `Object.fromEntries(new URL(chemin, 'http://api').searchParams)` aux critères (nombres en texte) ;
    `lettre: '#'` est demandée `%23` ; un critère `undefined` n'est pas envoyé ;
  - 200 → `{ etat: 'ok', annuaire }`, `{ etat: 'ok', joueur }`, `{ etat: 'ok', team }`, rien de journalisé ;
  - fiche 404 → `introuvable`, rien de journalisé ; 410 → `indisponible` (cette API n'en rend jamais) ;
  - `'..'`, `'é'`, `'a/b'`, `''`, 201 caractères → `introuvable` **sans aucune demande** ; `dossou_fc` est demandé ;
  - 500, 200 vide, 200 en HTML, API injoignable (`http://127.0.0.1:1`), aucune réponse (plus de 2900 ms,
    `{ timeout: 10_000 }`) → `indisponible` ; ligne `Joueurs indisponibles : <chemin sans requête> :` ou
    `Teams indisponibles : …` (la recherche saisie n'est jamais journalisée) ; annuaire 404 → `indisponible` ;
  - « le schéma généré respecte les contrats », vérifié par `make typecheck`, pour les quatre types :

```ts
type Servie = paths['/api/v1/joueurs']['get']['responses'][200]['content']['application/json'];
const lue = (servie: Servie): AnnuaireJoueurs => servie;
const ecrite = (annuaire: AnnuaireJoueurs): Servie => annuaire;
```

  et, pour les critères, `const requete = ({ page, ...c }: CriteresJoueurs): paths['/api/v1/joueurs']['get']['parameters']['query'] => ({ ...c, page: page && String(page) });`
  (le schéma déclare `page` en texte, comme les actualités : la lecture convertit de même)
  (de même pour les teams). Voir échouer : `make test-cible T="apps/web/src/api"`.
- [ ] **Étape 2** : écrire les lectures sur le modèle de `selections.ts` (délai 3000 ms, motif de slug
  `^[A-Za-z0-9_-]{1,200}$` avant l'appel).
- [ ] **Étape 3** : `make test-cible T="apps/web/src/api"` et `make typecheck` verts. Types non assignables : **ni `as` ni
  changement de contrat**, s'arrêter et le signaler (correction au lot producteur). Cocher ; commit
  `feat(web): lit les annuaires et les fiches des joueurs et des teams`.

---

### Tâche 2 : lecture et validation des paramètres d'adresse

**Fichiers :**
- Créer : `apps/web/src/app/[langue]/(site)/joueurs/criteres.ts`, `(site)/teams/criteres.ts`
- Test : `joueurs/criteres.test.ts`, `teams/criteres.test.ts`

**Interfaces :**
- Consomme : `premiere`, `Parametres` ; types de la tâche 1 ; `Vue` (lot 3).
- Produit, pour les joueurs (et de même pour les teams) :

```ts
export function lireCriteres(parametres: Parametres): CriteresJoueurs;       // forme seule
export function lireVue(parametres: Parametres): Vue;                        // 'tableau' par défaut (teams : 'cartes')
export function criteresAppliques(criteres: CriteresJoueurs, annuaire: AnnuaireJoueurs): CriteresJoueurs;
export function parametresDe(criteres: CriteresJoueurs, vue: Vue): Record<string, string>; // dans l'adresse
```

Règles de forme (première valeur d'un paramètre répété ; vide = absent, un formulaire GET envoie `jeu=`) :

| Paramètre | Gardé si |
|---|---|
| `q` | après retrait de `\0`, espaces de bord ôtés, 100 caractères entiers au plus (modèle `actualites/criteres.ts`) |
| `jeu`, `team`, `departement` | `^[A-Za-z0-9_-]{1,200}$` |
| `ville` | 1 à 60 caractères entiers, telle quelle |
| `lettre` | `^[A-Z#]$` |
| `club` | `affilie` ou `non-affilie` |
| `tri` (teams) | `anciennete` (`nom`, défaut : absent) |
| `sens` | `desc` (`asc`, défaut : absent) |
| `vue` | `tableau` ou `cartes`, omise si elle est la vue par défaut |
| `page` | `^\d+$`, entier sûr ≥ 2 |

`criteresAppliques` : l'API ne dit pas ce qu'elle a ignoré, mais `filtres` porte toujours tous les choix. `jeu`,
`departement`, `team`, `ville` ne sont gardés que s'ils figurent dans `filtres` (`slug`, `cle`, `slug`, la ville) ; `q`,
`lettre`, `club`, `tri`, `sens` sont gardés ; `page` devient `annuaire.page`, omise à 1.

- [ ] **Étape 1** : tests en `test.each` : chaque ligne du tableau, valeurs valides et refusées (`lettre=a`, `lettre=AB`,
  `jeu=..`, `page=0`, `page=1`, `page=1e3`, `page=99999999999999999999`, `q` de 101 caractères dont des émojis, tableau de
  valeurs, chaîne vide) ; aucune ne lève ; `criteresAppliques` avec valeur connue, inconnue, liste vide, `page` 999
  ramenée à 2, à 1 ; `parametresDe` : ordre `q, jeu, departement|ville, team|departement, lettre|club, tri, sens, vue,
  page`, aucune clé à valeur vide. Voir échouer.
- [ ] **Étape 2** : implémenter. **Étape 3** : `make test-cible T="apps/web/src/app/[langue]/(site)/joueurs apps/web/src/app/[langue]/(site)/teams"`
  vert ; cocher ; commit `feat(web): lit les filtres des annuaires dans l'adresse`.

---

### Tâche 3 : la page `/joueurs`

**Fichiers :**
- Créer : `(site)/joueurs/page.tsx`, `joueurs/joueurs.scss`
- Modifier : `apps/web/src/i18n/dictionnaires/annuaires.{fr,en}.ts`
- Test : `(site)/joueurs/page.test.tsx`

**Interfaces :**
- Consomme : tâches 1 et 2 ; `DirectoryFilters`, `AlphabetIndex`, `ViewSwitch`, `PlayerDirectory` (lot 3) ;
  `FilterChips`, `Pagination`, `Breadcrumb`, `EmptyState`, `ErrorState`, `metadonnees`, `adresseDisponible`.
- Produit : la route `/joueurs`.

**Avant d'écrire** : lire les quatre composants du lot 3, leurs fiches et `annuaires.*`. Employer leurs clés ; ajouter les
textes manquants. Si un texte ci-dessous existe sous une autre formulation, garder celle du lot 3 et l'attendre.

| Texte | FR | EN |
|---|---|---|
| titre | Joueurs | Players |
| total sans filtre (n = 1, puis n) | 1 joueur référencé · n joueurs référencés | 1 player listed · n players listed |
| total filtré | 0 résultat · 1 résultat · n résultats | 0 results · 1 result · n results |
| aucun résultat, avec `q` | Aucun joueur trouvé pour « q » | No player found for “q” |
| aucun résultat, sans `q` | Aucun joueur trouvé | No player found |
| action | Tout effacer | Clear all |
| base vide | Aucun joueur pour le moment. | No player yet. |
| panne | Joueurs indisponibles · Le service ne répond pas. Réessayez dans un instant. | Players unavailable · The service is not responding. Try again shortly. |
| `meta.titre` | Joueurs | Players |
| `meta.description` | L’annuaire des joueurs d’esport du Bénin, tenu par la Fédération Béninoise des Sports Électroniques. | The directory of Benin’s esports players, kept by the Benin Esports Federation. |

Structure, dans cet ordre : fil `Accueil / Joueurs` (pas d'étape « Base », qui n'a pas de page) ; `h1` et total ;
`DirectoryFilters` ; `ViewSwitch` ; `FilterChips` ; un conteneur `p-joueurs__resultats` avec `AlphabetIndex` **avant**
`PlayerDirectory` (à partir de `lg` : grille, index en colonne à droite ; en dessous : rangée au-dessus de la liste) ;
`Pagination`.

- Puces, dans l'ordre : `q` (« « q » »), `jeu`, `departement`, `team` (nom lu dans `filtres`), `lettre`
  (« Lettre K » / « Letter K »). `tri`, `sens`, `vue` ne sont pas des puces.
- `DirectoryFilters` et `AlphabetIndex` reçoivent les paramètres sans `page` ; `ViewSwitch`, `FilterChips`,
  `PlayerDirectory` et `Pagination` les reçoivent tous. `tri={{ colonne: 'pseudo', sens: criteres.sens ?? 'asc' }}`.
- `tris` : les deux sens du pseudo, au format `colonne:sens` (§ 18), que `DirectoryFilters` écrit en `tri` et `sens`.
- `base === 0` : titre et `c-empty-state` seuls (ni filtres, ni index, ni puces, ni bascule), quels que soient les
  paramètres. `total === 0` avec `base > 0` : filtres, puces, index et état vide avec l'action vers `/joueurs` (`/en/…`) ;
  ni liste, ni bascule, ni pagination.
- Zone `role="status"` toujours présente, remplie du total filtré seulement.
- Métadonnées : sans aucun critère de forme valide, **aucune demande**. Sinon, lecture partagée avec la page
  (`cache` de React, clé = la requête sérialisée) puis `criteresAppliques`. `indexer: false` dès qu'un de `q`, `jeu`,
  `departement`, `team`, `lettre` est appliqué. Canonique : `/joueurs` avec les seuls `sens` et `page` appliqués, ou tous
  les critères appliqués si la page n'est pas indexée. En panne, les critères de forme valide comptent comme appliqués.

- [ ] **Étape 1** : écrire `page.test.tsx` (fausse API, `PAGES.joueurs` et `PAGES.teams` posés par chaque test) :
  - un `h1`, le fil, le total aux trois accords, FR et EN ; chemin demandé selon les critères ;
  - `?jeu=inconnu&lettre=zz&page=abc` : aucune puce, total « référencés », aucun `href` contenant `inconnu` ;
  - `?jeu=<slug connu>&q=sé&lettre=S` : trois puces exactes, leurs `href` de retrait, « Tout effacer » ;
  - `?page=999`, l'API répondant `page: 2` : pagination sur la page 2, liens sans `page=999` ;
  - base vide, avec et sans paramètre ; aucun résultat avec et sans `q` ; panne : `meta robots noindex`,
    `c-error-state`, « Réessayer » vers l'adresse **avec ses filtres**, `h1` présent ;
  - registre `joueurs` fermé : aucun `href` vers un profil ; ouvert : `/joueurs/<slug>` et `/en/joueurs/<slug>` ;
  - `vue=cartes` passée à `PlayerDirectory` et à `ViewSwitch` ; valeur inconnue → `tableau` ;
  - métadonnées FR et EN exactes : titre, description, canonique et `hreflang` ; `/joueurs` sans demande ; `?page=2`,
    `?sens=desc`, `?vue=cartes`, `?jeu=inconnu` sans `robots` ; `?q=a`, `?jeu=<connu>`, `?lettre=A` avec
    `robots: { index: false, follow: false }` ; langue inconnue : 404.
- [ ] **Étape 2** : écrire la page (`export const dynamic = 'force-dynamic'`).
- [ ] **Étape 3** : `make test-cible T="apps/web/src/app/[langue]/(site)/joueurs apps/web/src/i18n"` vert ; cocher ; commit
  `feat(web): ajoute l'annuaire des joueurs`.

---

### Tâche 4 : la page `/teams`

**Fichiers :**
- Créer : `(site)/teams/page.tsx`, `teams/teams.scss`
- Modifier : `apps/web/src/i18n/dictionnaires/annuaires.{fr,en}.ts`
- Test : `(site)/teams/page.test.tsx`

**Interfaces :**
- Consomme : tâches 1 à 3 ; `TeamDirectory` (lot 3).
- Produit : la route `/teams`.

Mêmes règles et mêmes tests que la tâche 3, avec ces différences :

| Texte | FR | EN |
|---|---|---|
| titre, `meta.titre` | Teams | Teams |
| total sans filtre | 1 team référencée · n teams référencées | 1 team listed · n teams listed |
| aucun résultat | Aucune team trouvée pour « q » · Aucune team trouvée | No team found for “q” · No team found |
| base vide | Aucune team pour le moment. | No team yet. |
| panne | Teams indisponibles (même explication) | Teams unavailable |
| `meta.description` | L’annuaire des teams d’esport du Bénin, tenu par la Fédération Béninoise des Sports Électroniques. | The directory of Benin’s esports teams, kept by the Benin Esports Federation. |

- Pas d'index. Vue par défaut `cartes`. Recherche « Nom ou tag ». `tri={{ colonne: criteres.tri ?? 'nom', sens:
  criteres.sens ?? 'asc' }}` ; la colonne « création » de `TeamDirectory` doit porter la clé `anciennete` (valeur du
  paramètre de l'API) : sinon corriger le composant, test d'abord.
- Puces : `q`, `jeu`, `ville`, `departement`, `club` (« Affiliées à un club » / « Sans club » ; « Affiliated with a
  club » / « No club »).
- `indexer: false` pour `q`, `jeu`, `ville`, `departement`, `club` ; canonique avec `tri`, `sens`, `page`.
- Liens des teams par `adresseDisponible('teams', langue, slug)`.

- [ ] **Étape 1** : tests (avec une ville à espaces et accents, `ville=inconnue` ignorée, `tri=anciennete&sens=desc`).
- [ ] **Étape 2** : écrire la page.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/app/[langue]/(site)/teams apps/web/src/i18n"` vert ; cocher ; commit
  `feat(web): ajoute l'annuaire des teams`.

---

### Tâche 5 : la page `/joueurs/<adresse>`

**Fichiers :**
- Créer : `(site)/joueurs/[slug]/page.tsx`, `joueurs/[slug]/joueur.scss`
- Modifier : `apps/web/src/i18n/dictionnaires/fiche-joueur.{fr,en}.ts`
- Test : `(site)/joueurs/[slug]/page.test.tsx`

**Interfaces :**
- Consomme : `lireFicheJoueur`, `lireLien(prefixe, code, langue)` ; `ProfileHeader` (porte le `h1` et « Partager »),
  `HistoryTable` (`de="joueur"`), `Gamertags`, `ShareCard` (lot 4) ; `Breadcrumb`, `ErrorState`.
- Produit : la route, classes `p-joueur__blocs`, `p-joueur__passages`, `p-joueur__cote`.

Structure : fil `Accueil / Joueurs / <pseudo>` ; `ProfileHeader` avec `adresseTeam` ; grille : bloc « Teams » (`h2`), puis
colonne de côté avec « Gamertags » et « Partager ce profil » / « Share this profile ». Titres des blocs : la page les écrit
sauf si le composant les porte déjà (le lire) ; jamais deux fois. Bloc « Teams » absent sans passage ; gamertags absents si
la liste est vide ; partage absent si le lien n'est pas lu (`lien={null}`). Sans passage, la colonne de côté prend la
largeur ; aucun bloc : aucun nœud de grille. Ni onglets, ni chiffres, ni bandeau « non réclamé », ni nom civil.

Métadonnées : titre `${pseudo} — Joueurs` / `— Players` ; description « Profil de ${pseudo} à la Fédération Béninoise des
Sports Électroniques. » / « Profile of ${pseudo} at the Benin Esports Federation. » ; canonique `/joueurs/<slug>` ;
`partage: { image: null, description: pseudo, langueContenu: langue }` (image du site, **jamais** `joueur.image`).

- [ ] **Étape 1** : écrire `page.test.tsx` (fausse API : fiche et lien) :
  - demandes : la fiche, puis `/api/v1/liens/j/kpakpato?langue=<langue>` ;
  - les 2³ combinaisons (passages, gamertags, lien) : liste exacte et ordonnée des `h2`, aucune classe d'un bloc absent,
    aucun conteneur vide ;
  - lien en panne ou introuvable : page complète, ni QR, ni « Partager » ;
  - registre `teams` fermé : aucun `href` de team ; ouvert : `/teams/<slug>`, `/en/teams/<slug>` ;
  - 404 de l'API → `notFound()` ; panne → 200, `noindex`, un `h1`, `c-error-state`, « Réessayer » vers la fiche ;
  - métadonnées exactes ; avec une photo, ni `og:image`, ni `twitter:image`, ni préchargement ne la citent ;
    `og:image` finit par `/partage/defaut.jpg` ; en panne, le titre seul.
- [ ] **Étape 2** : écrire la page sur le modèle de `jeux/[slug]/page.tsx` (`cache(lireFicheJoueur)`, `demander`, `Panne`).
- [ ] **Étape 3** : `make test-cible T="apps/web/src/app/[langue]/(site)/joueurs"` et `make typecheck` verts ; cocher ;
  commit `feat(web): ajoute le profil d'un joueur`.

---

### Tâche 6 : la page `/teams/<adresse>`

**Fichiers :**
- Créer : `(site)/teams/[slug]/page.tsx`, `teams/[slug]/team.scss`
- Modifier : `apps/web/src/i18n/dictionnaires/fiche-team.{fr,en}.ts`
- Test : `(site)/teams/[slug]/page.test.tsx`

**Interfaces :**
- Consomme : `lireFicheTeam`, `lireLien` ; `TeamHeader`, `Roster`, `HistoryTable` (`de="team"`, `absents`) (lot 4).
- Produit : la route, classes `p-team__effectif`, `p-team__historique`.

Structure : fil `Accueil / Teams / <nom>` ; `TeamHeader` ; « Effectif actuel » / « Current roster » avec le nombre
(« 1 membre », « n membres », « n membres, dont k non affiché(s) » ; « 1 member », « n members », « n members, k not
shown ») puis `Roster` ; « Historique des passages » / « Membership history » avec `HistoryTable`. Le
partage est dans `TeamHeader` seul (spec § 9) : aucun bloc `ShareCard` ici. Effectif absent si `membres === 0` ; historique absent si `passages` est vide **et**
`absents_historique === 0`. Le nombre et la phrase des absents ne sont écrits qu'une fois : lire `Roster` et
`HistoryTable` avant de les ajouter dans la page.

Métadonnées : titre `${nom} [${tag}] — Teams` ; description « La page de la team ${nom} : effectif et historique des
passages. » / « ${nom} team page: roster and history. » ; partage avec l'image du site, jamais le logo.

- [ ] **Étape 1** : écrire `page.test.tsx` : mêmes cas que la tâche 5 (lien `/api/v1/liens/e/ctn`, registre `joueurs`),
  plus : les combinaisons (membres, passages, absents) donnent les `h2` exacts ; `membres: 8, non_affiches: 1` →
  « 8 membres, dont 1 non affiché » exactement une fois ; `non_affiches: 0` sans « dont » ; tous non affichés
  (`effectif: []`, `membres: 2`) : le nombre, aucune carte, l'historique réduit à sa phrase ; `membres: 0` sans passage :
  en-tête seul.
- [ ] **Étape 2** : écrire la page. **Étape 3** : `make test-cible T="apps/web/src/app/[langue]/(site)/teams"` et
  `make typecheck` verts ; cocher ; commit `feat(web): ajoute la page d'une team`.

---

### Tâche 7 : registre des fiches

**Fichiers :**
- Modifier : `apps/web/src/fiches/registre.ts`
- Test : `apps/web/src/fiches/registre.test.ts`, `apps/web/src/proxy.test.ts`

**Interfaces :**
- Consomme : `GET /api/v1/etats/{joueurs,teams}` (204) et `…/{slug}` (204 ou 404).
- Produit : 404 et 503 avant rendu pour les quatre pages (FR et EN). Quatre entrées, forme de celles des jeux.

- [ ] **Étape 1** : `registre.test.ts` : `/joueurs`, `/joueurs/kpakpato`, `/joueurs/dossou_fc`, `/teams`,
  `/teams/cotonou-titans` → leur route d'état ; `/joueurs/..`, `/joueurs/x.png`, 201 caractères (et de même `teams`) →
  `introuvable` ; `/joueurs/`, `/joueurs/a/b`, `/joueurs-x`, `/teams/`, `/teams/a/b` → `null`.
  `proxy.test.ts` :
  - `/joueurs` y sert de page **sans** fiche : le remplacer par `/lieux` partout (`['/joueurs?a=1', '/fr/joueurs?a=1']`,
    `'/en/joueurs'`, `'/joueurs/demo'`, les cas `x-fbse-chemin` et « aucune demande ») ;
  - ajouter aux cas « API injoignable : 503 » : `/joueurs`, `/en/joueurs`, `/joueurs/x`, `/teams`, `/en/teams`,
    `/teams/x` ; « GET lit » : les quatre paires ; « 404 » : `/joueurs/x`, `/en/joueurs/x`, `/teams/x` →
    `_fiche-introuvable` ;
  - `/joueurs?q=a&jeu=b` en panne : `x-fbse-chemin` garde les paramètres.

  Voir échouer.
- [ ] **Étape 2** : ajouter les quatre entrées.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/fiches apps/web/src/proxy.test.ts"` vert ; cocher ; commit
  `feat(web): lit l'état des pages des joueurs et des teams avant le rendu`.

---

### Tâche 8 : ouverture et tests unitaires existants

**Fichiers :**
- Modifier : `apps/web/src/config/navigation.ts`, `apps/web/e2e/outils/adresses.json`
- Test : `config/navigation.test.ts`, `composants/SiteHeader/SiteHeader.test.tsx`, `composants/SiteFooter/SiteFooter.test.tsx`,
  `(site)/page.test.tsx`, `composants/Introuvable/*.test.ts(x)`

**Interfaces :**
- Consomme : les quatre pages.
- Produit : `PAGES.joueurs.disponible` et `PAGES.teams.disponible` à `true`.

| Test | Changement attendu |
|---|---|
| `navigation.test.ts`, pages disponibles | `'jeux', 'joueurs', 'teams'` en tête ; titre du test ajusté |
| `navigation.test.ts`, `adresses.json` | ajouter `"/joueurs"` et `"/teams"` |
| `SiteHeader.test.tsx`, registre réel | `['/jeux', '/joueurs', '/teams', '/federation', '/actualites']` |
| `SiteFooter.test.tsx`, registre réel | colonne « Base » : `['/joueurs', '/teams', '/jeux']` |
| `Introuvable.test.tsx`, `raccourcis.test.ts` | posent leur état : inchangés (les rejouer) |

Raccourcis de la 404 ainsi obtenus : Joueurs, La Fédération, Actualités, Équipes nationales (Contact sort des quatre).
Accueil : le bouton « Explorer la base » paraît dans la présentation, montrée quand aucun article n'est en vedette.

- [ ] **Étape 1** : modifier ces tests ; ajouter à `page.test.tsx`, sans toucher au registre et **sans article au carrousel**, « « Explorer la base » mène à
  l'annuaire des joueurs » : `href="/joueurs"` et `/en/joueurs`. Voir échouer.
- [ ] **Étape 2** : ouvrir les deux pages dans le registre ; compléter `adresses.json`.
- [ ] **Étape 3** : `make test-cible T=apps/web`. Un échec dans `(site)/jeux/**` ou `(site)/selections/**` vient d'un test
  du lot 6 qui supposait le registre fermé sans le poser : **hors périmètre, s'arrêter et le signaler** (correctif
  attendu : `vi.spyOn(PAGES.<clé>, 'disponible', 'get').mockReturnValue(false)` dans le test). Cocher ; commit
  `feat(web): ouvre les pages des joueurs et des teams`.

---

### Tâche 9 : parcours de bout en bout des annuaires

**Fichiers :**
- Créer : `apps/web/e2e/tests/joueurs.spec.ts`, `teams.spec.ts`

**Interfaces :**
- Consomme : la démonstration (`make e2e-fixtures`) ; attendus lus par `request` sur `/api/v1/joueurs` et `/teams` (le
  conteneur e2e ne voit pas `src/`) ; `verifierAccessibilite`, `attendreHydratation`, `zonesTropPetites`.
- Produit : captures `resultats/captures/{joueurs,teams}-<fr|en>-<largeur>.png`.

- [ ] **Étape 1**, les deux fichiers, FR et EN :
  - 200, `html[lang]`, un `h1`, fil, total égal à `base` ; pseudos (ou noms) de la page dans l'ordre de l'API ; 20 et 12
    par page ; accessibilité, débordement 0, capture ;
  - recherche : « seNA » trouve « Sèna » ; chaque filtre seul, puis jeu + département + lettre (teams : jeu + ville +
    `club`) cumulés ; chaque puce retire son filtre, « Tout effacer » revient à `/joueurs` ;
  - pagination : page 2 différente de la page 1 ; `?page=999` montre la dernière ; tri dans les deux sens (teams : nom et
    ancienneté, sans date de création à la fin) ; bascule Tableau / Cartes à partir de 768 px, absente dessous ; le tri
    reste possible à 375 px ; volet « Filtres » sous 1024 px ;
  - index (joueurs) : une lettre hors `lettres` n'est pas un lien ; colonne à droite à 1440, rangée au-dessus en dessous
    de `lg` ;
  - `?q=zzzz` : message « Aucun joueur trouvé pour « zzzz » » et lien qui efface tout ;
  - valeurs hostiles : `?q=%25_%27%22%3Cscript%3E`, `?q=%00`, `?page=abc&jeu=inconnu&departement=..&lettre=zz&sens=x&tri=y&vue=z`
    → 200, aucune erreur de console ; pour la dernière, total = `base` et aucune `.c-filter-chips` ;
  - **ce que l'API applique** : pour chaque filtre, une valeur absente de `filtres` mais existante en base (slug de la
    team sans membre pour `team`, jeu désactivé pour `jeu`) rend dans l'API le même `total` que sans filtre ; un échec est
    un défaut du lot 2 (signaler) ;
  - `meta[name="robots"]` : contient `noindex` pour `?q=`, `?jeu=`, `?lettre=` (ou `?ville=`, `?club=`) ; pas pour
    l'annuaire nu, `?page=2`, `?sens=desc`, `?vue=cartes`, `?jeu=inconnu` ;
  - `test.describe` sans JavaScript (`javaScriptEnabled: false`) : saisir une recherche et « Appliquer » ; choisir un
    filtre et « Appliquer » (après ouverture du volet sous 1024 px) ; lettre, tri, vue et page par leurs liens ;
    l'adresse porte le critère et les autres sont conservés.
- [ ] **Étape 2** : `make e2e-fixtures`, puis `make e2e ARGS="tests/joueurs.spec.ts tests/teams.spec.ts"` vert. Un défaut
  de composant se corrige avec son test d'abord ; un défaut d'API ou de données se signale. Cocher ; commit
  `test(web): contrôle les annuaires des joueurs et des teams`.

---

### Tâche 10 : fiches, protection et liens courts

**Fichiers :**
- Créer : `apps/web/e2e/tests/joueur.spec.ts`, `team.spec.ts`
- Modifier : `apps/web/e2e/tests/partage.spec.ts`, `qr.spec.ts`, `liens.spec.ts`, `fiches.spec.ts`

**Interfaces :**
- Consomme : `/joueurs/kpakpato`, `/teams/cotonou-titans`, `/j/kpakpato`, `/e/ctn` ; non affichables connus `dossou_fc` et
  `lys` ; le joueur masqué et le joueur d'âge inconnu : adresses lues dans `apps/api/apps/joueurs/demo.py` et écrites en
  constantes commentées ; lecteur de QR de `partage.spec.ts`.
- Produit : captures `joueur-*`, `team-*`, `qr-joueur-*`.

- [ ] **Étape 1**, `joueur.spec.ts` et `team.spec.ts`, FR et EN : 200, un `h1`, fil, blocs attendus d'après l'API ;
  accessibilité, débordement 0, capture ; « Actuel » présent ; chaque joueur à deux teams, parti puis revenu, la team sans
  membre (trouvés en parcourant l'API) : blocs conformes, aucun conteneur ni titre vide ; `cotonou-titans` : « 8 membres,
  dont 1 non affiché », manager et capitaine montrés ; `/j`, `/e` sans JavaScript lisibles.
  Noms longs à 375, 768, 1024, 1920 px : `attendreHydratation` sur le bouton « Partager », **puis** remplacer pseudo, nom
  et libellés dans le DOM par 80 caractères avec et sans espace ; débordement 0. Disposition des blocs : retirer après
  hydratation chaque bloc à son tour, aucune colonne vide à 1440 px.
- [ ] **Étape 2**, protection (`joueur.spec.ts`), pour chacun des quatre non affichables :
  - `/joueurs/<slug>`, `/en/…`, `/j/<slug>`, `/qr/j/<slug>`, `/qr/j/<slug>.png`, `.svg`,
    `/api/v1/joueurs/<slug>`, `/api/v1/etats/joueurs/<slug>` : 404 (jamais 410), comme `/joueurs/inconnu` ; même `h1` et
    même titre de document que l'inconnu ;
  - son pseudo n'est dans aucune page de `/api/v1/joueurs` ; `?q=<pseudo>` affiche « Aucun joueur trouvé » ;
  - le texte **entier** de la réponse (`request.get(...).text()`) de `/teams/cotonou-titans`, de chaque team où il est
    membre et de `/jeux/tekken-8` ne contient ni son pseudo ni son adresse (casse ignorée), sauf le pseudo saisi par
    l'auteur de la requête.
- [ ] **Étape 3**, liens et partage :
  - `liens.spec.ts` : `/j/kpakpato` et `/e/ctn` (et `/J/KPAKPATO`) → 302, `cache-control: no-store`, `location` finissant
    par la page ; `HEAD` de même ;
  - `qr.spec.ts` : `/qr/j/kpakpato` : `h1` « Kpakpato », « Profil joueur · Littoral », « Scannez pour voir ce profil » (et
    l'anglais de `partage.en.ts`), `noindex`, « Fermer », débordement 0, capture face à 3c ; le QR lu finit par
    `/j/kpakpato` ; fichiers `.png` et `.svg` 200 ; de même `/qr/e/ctn` avec les textes `e` de `partage.*` ;
  - `partage.spec.ts` : depuis chaque fiche, FR et EN, ouvrir « Partager » : nom du panneau égal au titre du préfixe, QR
    lu finissant par le lien court ; « Afficher en plein écran » mène à `/qr/…` ;
  - `fiches.spec.ts` : `/joueurs/inconnu`, `/teams/inconnu` (et `/en`) : 404 en `HEAD` et `GET`, habillé.
- [ ] **Étape 4** : `make e2e ARGS="tests/joueur.spec.ts tests/team.spec.ts tests/liens.spec.ts tests/qr.spec.ts tests/partage.spec.ts tests/fiches.spec.ts"`
  vert. Cocher ; commit `test(web): contrôle les fiches, leurs liens courts et la protection des joueurs`.

---

### Tâche 11 : parcours de bout en bout de l'ouverture

**Fichiers :**
- Modifier : `apps/web/e2e/tests/{accueil,navigation,habillage,erreurs,jeu,selection}.spec.ts`

**Interfaces :**
- Consomme : la tâche 8.
- Produit : preuve que tout lien « Joueurs » et « Teams » mène en 200.

- [ ] **Étape 1** :
  - `navigation.spec.ts` : l'en-tête mène à `/joueurs` et `/teams` (FR, EN ; `aria-current="page"`, puis `"true"` sur une
    fiche) ; le pied « Base » porte exactement `/joueurs`, `/teams`, `/jeux` (le test « seuls dans leur colonne » change
    de nom) ; à 1280 px, **cinq** rubriques sur une seule ligne, FR et EN, sans débordement. Si elles ne tiennent pas,
    corriger `SiteHeader`, test d'abord ;
  - `habillage.spec.ts` : `modele` remplace `/joueurs/<x>` et `/teams/<x>` ; ajouter `/joueurs`, `/joueurs/:slug`,
    `/teams`, `/teams/:slug` aux pages ouvertes exigées ; 44 px et fil d'Ariane sur les quatre pages. Si une page affiche
    un lien court `/j/…` ou `/e/…` en `<a>`, le parcours attend **302** pour ces seules adresses ;
  - `erreurs.spec.ts` : le premier raccourci de la 404 est `/joueurs` (`/en/joueurs`), toujours quatre, tous en 200 ;
  - `accueil.spec.ts` : rejoué tel quel ; « Explorer la base » n'y paraît pas (la démonstration a cinq vedettes), sa preuve est
    dans `page.test.tsx` (tâche 8) ;
  - `jeu.spec.ts` : remplacer l'assertion du lot 6 « aucun lien vers teams ou joueurs » par : « Voir tout » du bloc
    « Teams actives » = `/teams?jeu=tekken-8` (absent du jeu désactivé) ; chaque vignette mène à sa page en 200 ;
    l'annuaire filtré montre la puce du jeu et le total `chiffres.teams` ;
  - `selection.spec.ts` : `tekken-8-open` : un lien `/joueurs/<joueur>` par ligne d'après l'API, en 200 ;
    `ea-fc-27-jeunes` et `clash-royale-feminin` : `.p-selection__effectif a` compte 0.
- [ ] **Étape 2** : `make e2e ARGS="tests/accueil.spec.ts tests/navigation.spec.ts tests/habillage.spec.ts tests/erreurs.spec.ts tests/jeu.spec.ts tests/selection.spec.ts tests/demo/c-site-header.spec.ts"`
  vert. Noter la durée du parcours des liens (`habillage.spec.ts`, délai `test.slow`) ; s'il s'en approche, le signaler :
  ni délai rallongé sans mesure, ni `retry`. Cocher ; commit `test(web): contrôle l'ouverture des joueurs et des teams`.

---

### Tâche 12 : poids, contrôle visuel, README

**Fichiers :**
- Créer : `apps/web/poids/{joueurs,joueur,teams,team}.json`
- Modifier : `docs/superpowers/specs/README.md`

- [ ] **Étape 1** :

```json
{ "chemin": "/joueurs", "type": "standard" }
{ "chemin": "/joueurs/kpakpato", "type": "standard" }
{ "chemin": "/teams", "type": "standard" }
{ "chemin": "/teams/cotonou-titans", "type": "standard" }
```

  `make poids` vert. Un dépassement se corrige (préchargement de liens, JavaScript client, images), aucun plafond relevé.
- [ ] **Étape 2** : relire les captures à 375, 768, 1024, 1440 et 1920 px, FR et EN, face à
  `design/screens/L3-base/{Joueurs,Profil Joueur,Teams}.jpg`, blocs livrés seulement. Écarts voulus (spec § 4) : pseudo
  seul, ni export, ni « Charger plus », « membres », aucun statut de profil, tournois, classement, palmarès, chiffres ni
  onglets, Rajdhani sans capitales forcées sur pseudos et noms, gamertags à 375 px. Vérifier aussi `/jeux`,
  `/jeux/tekken-8`, une sélection, l'accueil et la 404. Corriger les défauts dans les fichiers du lot.
- [ ] **Étape 3** : dans le README des specs, une ligne dans « Points à trancher » : « 4a à 5a : les blocs des joueurs et des
  teams s'ajoutent à `/joueurs/<adresse>` et `/teams/<adresse>` sans les refaire. » Cocher ; commit
  `chore(web): mesure le poids des pages des joueurs et des teams`.

---

### Tâche 13 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make format`, puis `make lint` et `make typecheck` verts.
- [ ] `make test-cible T=apps/web`.
- [ ] `make coverage-diff BASE=feature/joueurs-teams` : 100 % du code modifié (pas en même temps que `test-cible`).
- [ ] `make check-generated` ; `make migrations-check` : sans objet (aucune migration dans ce lot).
- [ ] `make e2e-fixtures`, puis e2e des fichiers touchés, avec le jeton e2e du superviseur ; l'e2e complet est laissé à la
  CI de la PR (§ 18).
- [ ] `make poids` vert.
- [ ] API arrêtée (conteneur `api` du projet `fbse-ag-7-ouverture-base`, puis relancé) : les quatre pages répondent 503,
  FR et EN, « Réessayer » garde les filtres ; `/j/kpakpato` répond 502.
- [ ] Périmètre :
  `make devteam-perimetre LOT=7-ouverture-base PLAN=docs/superpowers/plans/joueurs-teams/7-ouverture-base.md BASE=origin/feature/joueurs-teams` ;
  attendu « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
