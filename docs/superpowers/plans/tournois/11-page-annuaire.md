# Lot 11 — Annuaire des tournois — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : `/tournois` et `/en/tournois` affichent l'annuaire servi par l'API ; chaque filtre et tri marche par simple
adresse et sans JavaScript ; la page reste **non ouverte** au registre (le lot 15 l'ouvrira).

**Architecture** : une page serveur `(site)/tournois/page.tsx` sur le modèle de `(site)/teams/page.tsx` et
`(site)/lieux/page.tsx` : une lecture (`lireAnnuaireTournois`) partagée avec les métadonnées, un module de critères
d'adresse, les composants du lot 7. Le 503 avant rendu vient du registre des fiches (lot 4).

**Stack** : Next.js 16 (composants serveur), SCSS et BEM, Vitest avec fausse API `node:http`, Playwright, axe.

**Spec** : `docs/superpowers/specs/2026-12-28-4a-tournois.md` (§ 4, 7, 11, 14, 17 « Organisation du travail » ; elle fait
autorité). Maquettes : écrans 7a et 7b (`design/screens/L2-competitions/Tournois.jpg`,
`design/source/Tournois.dc.html`). Plan de la mission `tournois`, lot `11-page-annuaire`, sur 15 lots.

## Exécution

- **Mission** : `tournois` · **Issue** : à compléter au lancement
- **Branche** : `feature/tournois-11-page-annuaire` · **Base** : `feature/tournois` · **Profil** : complet
- **Dépendances** : lots `3-demonstration`, `4-api-annuaire` et `7-annuaire-composants` fusionnés dans la base.
- Toutes les commandes `make` se lancent dans le worktree du lot. Le lot `13-page-tournoi` travaille en même temps dans
  `(site)/tournois/[slug]/` : ne rien y lire ni écrire.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot : Conventional Commits en français,
  une ligne, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon, aucun commit sans demande
  explicite. Jamais de commit sur `develop`, `main` ou `feature/tournois`, jamais de `--force` ni de `--no-verify`.

## Avancement

Statut : 🟡 en cours · Prochaine tâche : 6

- [x] **Tâche 1** La lecture de l'annuaire et la preuve des types · `feature/tournois-11-page-annuaire`
- [x] **Tâche 2** Les critères d'adresse
- [x] **Tâche 3** La page `/tournois`
- [x] **Tâche 4** Bout en bout
- [x] **Tâche 5** Poids et contrôle visuel
- [ ] **Tâche 6** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours de
tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la prochaine étape.

## Fichiers du lot (exclusifs)

Page (**fichiers directs seulement** : `[slug]/` est au lot 13) :

- `apps/web/src/app/[langue]/(site)/tournois/*` [nouveau]

Fichiers du lot 7 (retouche seulement pour un défaut vu sur la vraie page, test d'abord ; lecture ajoutée à l'API) :

- `apps/web/src/api/tournois.ts`
- `apps/web/src/api/tournois.test.ts`
- `apps/web/src/i18n/dictionnaires/tournois.*` (textes du lot 7 ; les seuls manquants s'ajoutent ici)
- `apps/web/src/composants/TournamentDirectory/**`
- `apps/web/src/composants/GameFilter/**`
- `apps/web/src/composants/DirectoryFilters/**`
- `apps/web/src/composants/SearchBox/**`
- `apps/web/src/composants/FilterChips/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-tournament-directory/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-game-filter/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-directory-filters/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-search-box/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-filter-chips/**`
- `apps/web/e2e/tests/demo/c-tournament-directory.spec.ts`
- `apps/web/e2e/tests/demo/c-game-filter.spec.ts`
- `apps/web/e2e/tests/demo/c-directory-filters.spec.ts`
- `apps/web/e2e/tests/demo/c-search-box.spec.ts`
- `apps/web/e2e/tests/demo/c-filter-chips.spec.ts`
- `docs/composants/c-tournament-directory.md`
- `docs/composants/c-game-filter.md`
- `docs/composants/c-directory-filters.md`
- `docs/composants/c-search-box.md`
- `docs/composants/c-filter-chips.md`

Bout en bout, poids, plan :

- `apps/web/e2e/tests/tournois.spec.ts` [nouveau]
- `apps/web/poids/tournois.json` [nouveau]
- `docs/superpowers/plans/tournois/11-page-annuaire.md` (ce plan : Avancement)

## Fichiers en lecture seule

Tout le reste, en particulier :

- `apps/api/**` (`apps/tournois/demo.py` se lit pour les cas de démonstration), `apps/web/src/api/schema.d.ts`
- `apps/web/src/{fiches,config}/**`, `apps/web/src/proxy.ts`, `apps/web/src/styles/**` (un token manquant se signale)
- `apps/web/src/composants/{Pagination,Breadcrumb,EmptyState,ErrorState,Button,Status,Label}/**`
- `apps/web/src/i18n/dictionnaires/{annuaires,listes}.*`, `apps/web/src/app/[langue]/(site)/tournois/[slug]/**`, les
  autres pages de `(site)/`
- `apps/web/e2e/outils/**` (dont `adresses.json`), les autres fichiers de `e2e/tests/`
- `scripts/**`, `make/**`, `compose*.yml`, `docker/**`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## Arbitrages de la relecture croisée

Rendus le 2026-12-28 ; ils l'emportent sur le reste du plan.

- Aucun lien vers le calendrier dans cette page : la bascule Liste / Calendrier est au lot 15.
- Aucun `loading.tsx` : il s'appliquerait aussi à la page d'un tournoi (lot 13) et gênerait la lecture sans JavaScript.
- `src/api/` : seuls `tournois.ts` et `tournois.test.ts` sont à ce lot.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base, de l'ORM ni de `fetch` (fausse API `node:http`) ;
  fabriques pour les données. 100 % du code modifié couvert. Ni `retry` ni attente fixe. Ne jamais modifier le code de
  production pour faire passer un mauvais test : le signaler.
- Toutes les commandes passent par `make` ; `test-cible` et `coverage-diff` ne tournent jamais en même temps.
- Un test unitaire **pose lui-même** l'état du registre qu'il suppose (`tournois`, `calendrier`) et le rend après.
- Composants serveur, aucun `'use client'` nouveau ; contenu et liens utilisables sans JavaScript. Tokens existants
  seuls. BEM : `p-tournois`. Mobile d'abord. WCAG 2.1 AA. FR et EN, aucun texte en dur.
- Aucun nom, lieu ni nombre de démonstration dans le code de production.
- Signatures et paramètres du § 17 inchangés. Plafonds de `scripts/poids-plafonds.json` inchangés.
- **Page non ouverte** : `PAGES.tournois.disponible` et `PAGES.calendrier.disponible` restent `false`. Les liens vers la
  fiche (lot 13) et le calendrier (lot 12) passent par `adresseDisponible` : aucun avant l'ouverture. La page ne se lie
  à elle-même qu'avec `localiser`.
- Attendre l'hydratation (`attendreHydratation`) avant de cliquer un contrôle repris par React.

## Points de revue

1. `AnnuaireTournois` et `CriteresTournois` correspondent à `schema.d.ts` dans les deux sens, **sans `as`**.
2. `jeu` répété survit à tout : recherche, listes (avec et sans JavaScript), puces, tri, pagination, « Réessayer ».
3. Puces, liens, canonique et `noindex` ne reflètent que ce que l'API a appliqué ; une valeur inconnue ne laisse ni puce,
   ni `noindex`, ni erreur. `lieu` et `communaute` venus d'ailleurs ne se perdent pas en changeant un autre filtre.
4. Les états vides ne se confondent pas : base vide, plus rien à venir, rien qui corresponde ; la panne n'est aucun d'eux.
5. Dates : la page n'en calcule ni n'en reformate aucune (le composant affiche `debut` et `fin` sans décalage de fuseau) ;
   « Terminé » va du plus récent au plus ancien, sans `tri` envoyé par la page.
6. Places : « 96 / 128 » seulement quand `places` n'est pas `null` ; « Inscriptions ouvertes » et « S'inscrire »
   n'apparaissent nulle part.
7. Aucun lien mort : ni fiche, ni calendrier tant que le registre est fermé ; aucun brouillon.
8. Mineurs : l'annuaire ne montre que des nombres, aucun participant ; la page n'en demande pas.

Pour toute UI : un test de bout en bout **et** un contrôle visuel à 375, 768, 1024, 1440 et 1920 px, FR et EN.

---

### Tâche 1 : la lecture de l'annuaire et la preuve des types

**Fichiers :**
- Modifier : `apps/web/src/api/tournois.ts` (lot 7)
- Test : `apps/web/src/api/tournois.test.ts` (le créer ou le compléter)

**Interfaces :**
- Consomme : `api()` (`./client`) ; `GET /api/v1/tournois` de `schema.d.ts` (lot 4) ; types `AnnuaireTournois`,
  `LigneTournoi`, `StatutTournoi`, `LabelTournoi`, `CategorieTournoi` (lot 7, contrat du § 17).
- Produit (`CriteresTournois` : reprendre celui du lot 7 s'il existe) :

```ts
export type CriteresTournois = { q?: string; jeu?: string[]; statut?: StatutTournoi; label?: 'officiel' | 'communautaire';
  categorie?: CategorieTournoi; departement?: string; periode?: '30-jours' | '3-mois' | 'saison'; lieu?: string;
  communaute?: string; tri?: 'participants' | 'nom'; sens?: 'asc' | 'desc'; page?: number };
export async function lireAnnuaireTournois(criteres: CriteresTournois, langue: Langue):
  Promise<{ etat: 'ok'; annuaire: AnnuaireTournois } | { etat: 'indisponible' }>;
```

- [ ] **Étape 1** : écrire les tests (modèle `annuaires.test.ts`, `console.error` espionné) :
  - sans critère : chemin `/api/v1/tournois`, seul `langue` envoyé ;
  - `jeu: ['tk8', 'sf6']` → `searchParams.getAll('jeu')` égal à `['tk8', 'sf6']` (paramètre **répété**, jamais
    `tk8,sf6`) ; tous les critères : valeurs exactes, `page` en texte, aucun `undefined` ni tableau vide envoyé ;
  - 200 → `ok` ; 500, 404, 200 vide, 200 en HTML, API injoignable, aucune réponse (plus de 2900 ms,
    `{ timeout: 10_000 }`) → `indisponible`, ligne `Tournois indisponibles : /api/v1/tournois :` sans la recherche ;
  - preuve des types, vérifiée par `make typecheck` :

```ts
type Servie = paths['/api/v1/tournois']['get']['responses'][200]['content']['application/json'];
const lue = (servie: Servie): AnnuaireTournois => servie;
const ecrite = (annuaire: AnnuaireTournois): Servie => annuaire;
```

  et la même dans les deux sens entre `Omit<CriteresTournois, 'page'>` augmenté de `page?: string`, `langue?: Langue` et
  `paths[…]['get']['parameters']['query']`. Voir échouer : `make test-cible T="apps/web/src/api"`.
- [ ] **Étape 2** : écrire la lecture (délai 3000 ms, modèle `lireAnnuaireTeams`).
- [ ] **Étape 3** : `make test-cible T="apps/web/src/api"` et `make typecheck` verts. Types non assignables : **ni `as`
  ni changement de contrat**, s'arrêter et signaler le champ et le lot producteur (4 ou 7). Cocher ; commit
  `feat(web): lit l'annuaire des tournois`.

---

### Tâche 2 : les critères d'adresse

**Fichiers :**
- Créer : `(site)/tournois/criteres.ts`
- Test : `(site)/tournois/criteres.test.ts`

**Interfaces :**
- Consomme : `premiere`, `Parametres` (`composants/FilterChips/adresse`) ; tâche 1.
- Produit :

```ts
export function lireCriteres(parametres: Parametres): CriteresTournois;                                       // forme seule
export function criteresAppliques(criteres: CriteresTournois, annuaire: AnnuaireTournois): CriteresTournois;  // ce que l'API reconnaît
export function parametresDe(criteres: CriteresTournois): Record<string, string | string[]>;                  // dans l'adresse
export function estFiltre(criteres: CriteresTournois): boolean;   // q, jeu, statut, label, categorie, departement, periode, lieu, communaute
```

Règles de forme (première valeur d'un paramètre répété, sauf `jeu` ; vide = absent, car « Appliquer » sans JavaScript
envoie les listes vides) :

| Paramètre | Gardé si |
|---|---|
| `q` | comme `teams/criteres.ts` : sans `\0`, bords ôtés, 100 caractères entiers au plus |
| `jeu` | **toutes** les valeurs conformes à `^[A-Za-z0-9_-]{1,200}$`, dans l'ordre, sans doublon, 20 au plus |
| `departement`, `lieu`, `communaute` | `^[A-Za-z0-9_-]{1,200}$` (`en-ligne` compris pour le département) |
| `statut` | `a-venir`, `en-cours`, `termine`, `annule` |
| `label` · `categorie` | `officiel`, `communautaire` · `open`, `feminin`, `jeunes`, `veterans` |
| `periode` | `30-jours`, `3-mois`, `saison` |
| `tri` | `participants` ou `nom` ; `date` et le reste : absent |
| `sens` | **jamais lu dans l'adresse** : `participants` → `desc`, `nom` → `asc`, sans `tri` → absent |
| `page` | `^\d+$`, entier sûr ≥ 2 |

`criteresAppliques` : chaque `jeu` figure dans `filtres.jeux` ; `departement` dans `filtres.departements` ou vaut
`en-ligne` ; `lieu` seulement si `filtres.lieu?.slug` l'égale, `communaute` de même ; `page` = `annuaire.page`, omise à 1.

`parametresDe` : ordre `q, jeu, statut, label, categorie, departement, periode, lieu, communaute, tri, page` ; jamais
`sens` ; ni clé vide ni tableau vide.

- [ ] **Étape 1** : tests en `test.each` : chaque ligne du tableau (valeurs refusées : `jeu=..`, `jeu=['', 'a', 'a']`,
  `statut=inscriptions-ouvertes`, `statut=brouillon`, `label=homologue`, `tri=date`, `sens=zz`, `page=1`, `page=1e3`,
  `page=99999999999999999999`, `q` de 101 émojis), aucune ne lève ; `criteresAppliques` avec valeurs connues, inconnues,
  `lieu` à `null` ; ordre de `parametresDe` ; `estFiltre` faux pour `tri` et `page` seuls. Voir échouer.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/app/[langue]/(site)/tournois/criteres.test.ts"` vert ; cocher ;
  commit `feat(web): lit les filtres de l'annuaire des tournois dans l'adresse`.

---

### Tâche 3 : la page `/tournois`

**Fichiers :**
- Créer : `(site)/tournois/page.tsx`, `tournois/tournois.scss`
- Modifier : `apps/web/src/i18n/dictionnaires/tournois.{fr,en}.ts` (clés manquantes seulement)
- Test : `(site)/tournois/page.test.tsx`

**Interfaces :**
- Consomme : tâches 1 et 2 ; `TournamentDirectory({ langue, tournois, adresse })` et
  `GameFilter({ langue, chemin, parametres, jeux, choisis })` (lot 7) ; `DirectoryFilters`, `FilterChips`, `Pagination`,
  `Breadcrumb`, `EmptyState`, `ErrorState`, `metadonnees`, `formaterNombre`, `adresseDisponible`, `localiser`.
- Produit : la route `/tournois`.

**Avant d'écrire** : lire les composants du lot 7 fusionnés, leurs fiches et `tournois.*`.

**Textes** (clés du plan du lot 7, à employer sans les recopier) : `titre`, `description`, `total`, `nomTotal`,
`recherche`, `filtres.*`, `labels`, `categories`, `periodes`, `tri`, `enLigne`, `aucun`, `aucunPour`,
`effacerFiltres`, `vide`, `panne`. Choix du statut : `cartes.statuts` (les quatre seuls). Fil, « Tous les départements »,
résultats filtrés, citation : `annuaires.*`. Ajouter, test d'abord :

| Clé | FR | EN |
|---|---|---|
| `aVenirVide.titre` | `Aucun tournoi en cours ni à venir` | `No ongoing or upcoming tournament` |
| `aVenirVide.explication` | `Les tournois terminés restent consultables.` | `Finished tournaments are still available.` |
| `aVenirVide.action` | `Voir les tournois terminés` | `See finished tournaments` |

Structure : fil `Accueil / Tournois` (l'étape « Compétitions » de la maquette n'a pas de page) ; `h1` et total ; zone `role="status"` toujours présente (total filtré seulement) ; `DirectoryFilters` (avec
`puces={<GameFilter … />}`, propriété ajoutée par le lot 7) ; `FilterChips` ; `TournamentDirectory` ; `Pagination`. Ni QR, ni bouton d'inscription, ni bloc de partage.

- **Listes** (dans cet ordre) : `statut`, `label`, `categorie`, `departement`, `periode`. Choix du département :
  `filtres.departements`, plus « En ligne » (`en-ligne`) en tête s'il n'y figure pas. `jeu` n'est pas une liste : il est à
  `GameFilter`, avec `jeux={filtres.jeux}` et `choisis={criteres.jeu ?? []}`, rendu si `filtres.jeux` n'est pas vide.
- **Tris** : `date:asc` (défaut), `participants:desc`, `nom:asc`. `DirectoryFilters` reçoit `parametresDe(criteres)`
  complété de `sens` quand `tri` est posé (sinon le libellé courant retombe sur « Date »). `GameFilter`, `FilterChips` et
  `Pagination` reçoivent `parametresDe(criteres)` sans ajout ; recherche, listes et jeux le reçoivent **sans `page`**.
- **Puces**, dans l'ordre : `q`, une par `jeu`, `statut`, `label`, `categorie`, `departement`, `periode`, `lieu`
  (`filtres.lieu.nom`), `communaute` (`filtres.communaute.nom`). `tri` n'en est pas une.
- `adresse={(slug) => adresseDisponible('tournois', langue, slug)}`.
- **États**, dans cet ordre :

| Cas | Rendu |
|---|---|
| panne | `<meta name="robots" content="noindex" />`, `h1`, `ErrorState` (« Réessayer » garde les critères) |
| `base === 0` | titre et `EmptyState` « aucun tournoi pour l'instant », sans filtre, quels que soient les paramètres |
| `total === 0`, `!estFiltre` | filtres ; `EmptyState` `aVenirVide`, action → `?statut=termine` |
| `total === 0`, `estFiltre` | filtres, jeux, puces ; `EmptyState` `aucun` (`aucunPour(q)` avec `q`), `effacerFiltres` → `/tournois` |

  Sans résultat : ni liste, ni pagination.
- `export const dynamic = 'force-dynamic'` ; lecture partagée avec les métadonnées par `cache` (clé = critères et langue
  sérialisés).
- **Indexation** : sans critère de forme valide, les métadonnées ne demandent rien. Sinon `criteresAppliques` ;
  `indexer: !estFiltre(appliques)`. Canonique : `/tournois` avec les seuls `tri` et `page` si la page est indexée, tous
  les critères appliqués sinon. En panne, les critères de forme valide comptent comme appliqués. Aperçu à l'image du
  site : `partage: { image: null, description: titre, langueContenu: langue }`.

- [ ] **Étape 1** : écrire `page.test.tsx` (fabrique `ligneTournoi()`, fausse API) :
  - un `h1`, le fil, le total (1 et n), FR et EN ; `?langue=` envoyée ;
  - `?jeu=a&jeu=b` : demande répétée, deux puces, chaque puce garde l'autre jeu ; les formulaires portent un champ caché
    par jeu ; liens de tri et de page gardent les deux ;
  - `?lieu=x&communaute=y` reconnus : deux puces aux noms servis, champs cachés conservés ; inconnus (`null`) : ni puce,
    ni `href` qui les contient, pas de `robots` ;
  - `?jeu=zz&statut=brouillon&departement=inconnu&periode=1&tri=x&page=abc` : total sans filtre, aucune puce ;
  - cumul de tous les filtres : puces exactes dans l'ordre, « Tout effacer » ne laisse que `tri` s'il est posé ;
  - tri : sans `tri` « Date » ; `?tri=participants` demande `sens=desc` et marque « Participants » ; `?tri=nom` « Nom » ;
  - `?page=999`, l'API répondant `page: 2` : aucun lien avec `page=999` ;
  - les quatre lignes du tableau des états, avec leurs `href` exacts ; la panne sous `?jeu=a&jeu=b` ;
  - registre fermé : aucun `href` vers `/tournois/<slug>` ni `/calendrier` ; `tournois` ouvert : lignes
    liées, préfixées `/en` en anglais ;
  - métadonnées FR et EN : `/tournois` sans demande, indexable ; `?page=2`, `?tri=nom`, `?statut=zz` sans `robots` ;
    chacun des neuf filtres reconnus → `robots: { index: false, follow: false }` ; canonique avec `jeu` répété ;
    `og:image` finit par `/partage/defaut.jpg` ; langue inconnue : 404.
- [ ] **Étape 2** : écrire la page et son style (mise en page seule).
- [ ] **Étape 3** :
  `make test-cible T="apps/web/src/app/[langue]/(site)/tournois/page.test.tsx apps/web/src/i18n"` et `make typecheck`
  verts ; cocher ; commit `feat(web): ajoute l'annuaire des tournois`.

---

### Tâche 4 : bout en bout

**Fichiers :**
- Créer : `apps/web/e2e/tests/tournois.spec.ts`

**Interfaces :**
- Consomme : la démonstration du lot 3 (`make e2e-fixtures`, datée par rapport au jour) ; **attendus lus par `request`**
  sur `/api/v1/tournois`, jamais de date ni de nom en dur ; `verifierAccessibilite`, `attendreHydratation`,
  `zonesTropPetites`. Modèle : `teams.spec.ts`.
- Produit : captures `resultats/captures/tournois-<fr|en>-<largeur>.png`.

- [ ] **Étape 1**, FR et EN :
  - 200, `html[lang]`, un `h1`, fil, total et noms dans l'ordre de l'API ; accessibilité, débordement 0, capture ;
  - chaque filtre **seul** par son adresse (`jeu`, deux `jeu`, les quatre `statut`, les deux `label`, les quatre
    `categorie`, un département, `en-ligne`, les trois `periode`, `lieu`, `communaute`) : noms égaux à l'API pour la même
    requête, puce présente, son retrait ramène au total d'avant. Slugs de `lieu` et `communaute` : le premier de
    `/api/v1/lieux` et `/api/v1/communautes` que `/api/v1/tournois` applique avec au moins un résultat ;
  - cumul `q` + `jeu` répété + `statut` + `label` + `departement` + `periode`, puis chaque tri par-dessus ; pagination
    gardant les filtres ; « Tout effacer » ;
  - deux pages : la démonstration dépasse 20 tournois par défaut ou avec un filtre qui en donne plus de 20 (lu dans
    l'API ; aucun : le signaler au lot 3) ; `?page=999` ramené à la dernière ;
  - statut « annulé » : présent avec le filtre, absent par défaut ; `?q=zzzz` : message et « Effacer les filtres » ;
  - ni « Inscriptions ouvertes » / « Registration open » ni « S'inscrire » dans le texte de chaque statut ;
  - aucun `main a[href*="/tournois/"]` ni `[href$="/calendrier"]` (le lot 15 changera ces assertions) ;
  - valeurs hostiles : `?q=%25_%27%22%3Cscript%3E`, `?q=%00`,
    `?jeu=..&jeu=zz&statut=x&departement=..&lieu=inconnu&communaute=%27&tri=x&sens=y&page=abc` → 200, aucune erreur de
    console, total par défaut, aucune puce ;
  - `meta[name="robots"]` : `noindex` avec un filtre reconnu ; rien pour l'annuaire nu, `?page=2`, `?tri=nom` ;
  - au clavier et au doigt : jeux, puces, fil et lignes à 44 px ; volets « Filtres » et « Trier » sous leurs points de
    rupture ; avec JavaScript, choisir une liste garde les deux `jeu` de l'adresse ;
  - `javaScriptEnabled: false` : avec deux `jeu` choisis par leurs liens, la recherche les garde, « Appliquer » (volet
    ouvert sous `lg`) les garde, puis tri, puce et page par leurs liens ;
  - nom de tournoi et de lieu très longs remplacés dans le DOM : débordement 0 à toutes les largeurs.
- [ ] **Étape 2** : `make e2e-fixtures`, puis `make e2e ARGS="tests/tournois.spec.ts"` vert. Un défaut de composant se
  corrige avec son test d'abord (et `tests/demo/c-*.spec.ts` rejoué) ; un défaut d'API ou de données se signale. Cocher ;
  commit `test(web): contrôle l'annuaire des tournois`.

---

### Tâche 5 : poids et contrôle visuel

**Fichiers :**
- Créer : `apps/web/poids/tournois.json`

- [ ] **Étape 1** : `{ "chemin": "/tournois", "type": "standard" }` (aucune image : les lignes portent le code du jeu).
  `make poids` vert. Un dépassement se corrige (préchargement de liens, JavaScript superflu) ; aucun plafond relevé.
  Noter les valeurs mesurées dans le rapport.
- [ ] **Étape 2** : relire les captures aux cinq largeurs, FR et EN, face à l'écran 7a (1440) et 7b (375). Écarts voulus
  (spec § 4 et 7) : pagination au lieu de « Charger 20 de plus », « À venir » au lieu de « Inscriptions ouvertes », « En
  cours » au lieu de « En direct », inscrits en texte, catégorie en plus, label en liste, bascule vers le
  calendrier ajoutée par le lot 15, fil sans « Compétitions ». Corriger dans les fichiers du lot. Cocher ; commit
  `chore(web): mesure le poids de l'annuaire des tournois`.

---

### Tâche 6 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make format`, puis `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src/api apps/web/src/i18n apps/web/src/composants/TournamentDirectory apps/web/src/composants/GameFilter apps/web/src/composants/DirectoryFilters apps/web/src/composants/SearchBox apps/web/src/composants/FilterChips apps/web/src/app/[langue]/(site)/tournois/criteres.test.ts apps/web/src/app/[langue]/(site)/tournois/page.test.tsx"`.
- [ ] `make coverage-diff BASE=feature/tournois` : 100 % du code modifié.
- [ ] `make check-generated` ; `make migrations-check` : sans objet.
- [ ] `make e2e-fixtures`, puis `make e2e ARGS="tests/tournois.spec.ts"` (et les `tests/demo/` des composants retouchés),
  avec le jeton e2e du superviseur ; l'e2e complet est laissé à la CI de la PR.
- [ ] `make poids` vert.
- [ ] Panne, que les tests navigateur ne provoquent pas : conteneur `api` du projet Compose du lot arrêté puis relancé :
  `/tournois` et `/en/tournois` répondent 503, « Réessayer » garde les filtres, deux `jeu` compris.
- [ ] Critères du § 14 couverts : annuaire (filtres, tris, états vides, panne, sans JavaScript) ; ni bouton
  d'inscription ni « Inscriptions ouvertes » ; annulé hors de la liste par défaut ; captures et débordement ; poids et
  WCAG. `git diff` ne touche ni `src/config`, ni `src/fiches`, ni `tournois/[slug]`.
- [ ] Périmètre :
  `make devteam-perimetre LOT=11-page-annuaire PLAN=docs/superpowers/plans/tournois/11-page-annuaire.md BASE=origin/feature/tournois` ;
  attendu « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
