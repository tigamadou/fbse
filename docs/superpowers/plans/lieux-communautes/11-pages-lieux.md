# Lot 11 — Pages des lieux — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : `/lieux` et `/lieux/<adresse>` (et sous `/en`) affichent les données de l'API, répondent 404 ou 503 quand
il le faut, restent utilisables sans JavaScript et pèsent dans les plafonds. Les pages restent **non ouvertes** au
registre : le lot 14 les ouvrira.

**Architecture** : deux pages serveur sous `(site)/lieux/`, qui lisent l'API par `lireAnnuaireLieux` et `lireFicheLieu`
et assemblent les composants `c-venue-*` (lot 8), sur le modèle de `(site)/teams/`. Une page = un appel à l'annuaire ou à
la fiche (plus le lien court d'une fiche), partagé avec les métadonnées. Le 404 et le 503 avant rendu viennent du registre
des fiches, posé par le lot 6.

**Stack** : Next.js 16 (composants serveur), SCSS et BEM, Vitest avec fausse API `node:http`, Playwright, axe.

**Spec** : `docs/superpowers/specs/2026-12-27-3c-lieux-communautes-associations.md` (§ 4, 5, 8, 9, 14 et 17
« Organisation du travail » ; elle fait autorité). Maquettes : écrans 18a, 18b, 19a, 19b
(`design/screens/L3-base/Lieux.jpg`, `design/source/Lieux.dc.html`). Plan de la mission `lieux-communautes`, lot
`11-pages-lieux`, sur 14 lots.

## Exécution

- **Mission** : `lieux-communautes` · **Issue** : à créer
- **Branche** : `feature/lieux-communautes-11-pages-lieux` · **Base** : `feature/lieux-communautes` · **Profil** : complet
- **Dépendances** : lots 6 et 8 fusionnés dans la base avant de démarrer.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot : Conventional Commits en français,
  une ligne, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon, aucun commit sans demande
  explicite. Jamais de commit sur `develop`, `main` ou `feature/lieux-communautes`, jamais de `--force` ni de
  `--no-verify`.

## Avancement

Statut : 🟡 en cours · Prochaine tâche : 7

- [x] **Tâche 1** Les deux lectures de l'API et la preuve des types · `feature/lieux-communautes-11-pages-lieux`
- [x] **Tâche 2** Lecture et validation des paramètres d'adresse
- [x] **Tâche 3** La page `/lieux`
- [x] **Tâche 4** La page `/lieux/<adresse>`
- [x] **Tâche 5** Bout en bout de l'annuaire
- [x] **Tâche 6** Bout en bout de la fiche, du lien court et de la protection
- [ ] **Tâche 7** Poids et contrôle visuel
- [ ] **Tâche 8** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours de
tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la prochaine étape.

## Fichiers du lot (exclusifs)

- `apps/web/src/app/[langue]/(site)/lieux/**` [nouveau]
- `apps/web/src/api/lieux*.ts` (types du lot 8, lectures ajoutées ici)
- `apps/web/src/i18n/dictionnaires/lieux.*` (textes du lot 8 ; les seuls manquants s'ajoutent ici)

Composants du lot 8 (retouche seulement pour un défaut vu sur les vraies pages, test d'abord) :

- `apps/web/src/composants/VenueDirectory/**`
- `apps/web/src/composants/VenueHeader/**`
- `apps/web/src/composants/VenueGallery/**`
- `apps/web/src/composants/VenueSpecs/**`
- `apps/web/src/composants/VenueContact/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-venue-directory/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-venue-header/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-venue-gallery/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-venue-specs/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-venue-contact/**`
- `apps/web/e2e/tests/demo/c-venue-directory.spec.ts`
- `apps/web/e2e/tests/demo/c-venue-header.spec.ts`
- `apps/web/e2e/tests/demo/c-venue-gallery.spec.ts`
- `apps/web/e2e/tests/demo/c-venue-specs.spec.ts`
- `apps/web/e2e/tests/demo/c-venue-contact.spec.ts`
- `docs/composants/c-venue-directory.md`
- `docs/composants/c-venue-header.md`
- `docs/composants/c-venue-gallery.md`
- `docs/composants/c-venue-specs.md`
- `docs/composants/c-venue-contact.md`

Bout en bout, poids, plan :

- `apps/web/e2e/tests/lieux.spec.ts` [nouveau]
- `apps/web/e2e/tests/lieu.spec.ts` [nouveau]
- `apps/web/poids/lieux.json` [nouveau]
- `apps/web/poids/lieu.json` [nouveau]
- `docs/superpowers/plans/lieux-communautes/11-pages-lieux.md` (ce plan : Avancement)

## Fichiers en lecture seule

Tout le reste, en particulier :

- `apps/api/**` (`apps/api/apps/lieux/demo.py` se lit pour les adresses de démonstration), `apps/web/src/api/schema.d.ts`
- `apps/web/src/{fiches,config}/**`, `apps/web/src/proxy.ts`, `apps/web/src/styles/**` (un token manquant se signale)
- `apps/web/src/composants/{DirectoryFilters,FilterChips,Pagination,Breadcrumb,EmptyState,ErrorState,LangNotice,TournamentList,SharePanel,ShareCard,Photo,Button}/**`
- `apps/web/src/i18n/dictionnaires/{partage,annuaires,listes,contact}.*`, les autres pages de `(site)/`
- `apps/web/e2e/outils/**` (dont `adresses.json`), les autres fichiers de `e2e/tests/`
- `scripts/**`, `make/**`, `compose*.yml`, `docker/**`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue** (jamais de modification de ces fichiers depuis ce lot).

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base, de l'ORM ni de `fetch` (fausse API par `node:http`,
  modèle de `(site)/teams/[slug]/page.test.tsx`) ; fabriques pour les données. 100 % du code modifié couvert. Ni `retry`
  ni attente fixe. Ne jamais modifier le code de production pour faire passer un mauvais test : le signaler.
- Toutes les commandes passent par `make` ; `test-cible` et `coverage-diff` ne tournent jamais en même temps.
- Un test unitaire **pose lui-même** l'état du registre qu'il suppose (`lieux`, `tournois`, `contact`) et le rend après.
- Composants serveur, aucun `'use client'` nouveau ; contenu et liens utilisables sans JavaScript. Aucune valeur en dur
  dans le style : tokens existants. BEM : `p-lieux`, `p-lieu`. Mobile d'abord. WCAG 2.1 AA.
- Aucun lieu, contact, adresse ni nombre de démonstration dans le code de production.
- Signatures du § 17 inchangées. Plafonds de `scripts/poids-plafonds.json` inchangés.
- **Pages non ouvertes** : `PAGES.lieux.disponible` reste `false`. Les pages des lieux se lient entre elles avec
  `localiser` (§ 17). Aucun lien vers elles depuis ailleurs, aucun lien vers les pages des communautés ni des
  associations. Les autres pages (accueil, contact) passent par `adresseDisponible`.
- Dans un test navigateur, attendre l'hydratation (`attendreHydratation`) avant de cliquer un contrôle repris par React
  ou de modifier le DOM.

## Points de revue

1. `AnnuaireLieux` et `FicheLieu` correspondent à `schema.d.ts` dans les deux sens, **sans `as`**.
2. Puces, liens, titre et pagination ne reflètent que ce que l'API a appliqué ; une valeur inconnue ne laisse ni puce,
   ni `noindex`, ni erreur.
3. Annuaire filtré ou cherché : `noindex` ; page et tri seuls restent indexables.
4. **Aucun contact du responsable** hors du corps de la fiche : ni titre, ni description, ni balise `og:` ou `twitter:`,
   ni annuaire, ni page en panne.
5. Aucune combinaison de blocs ne laisse de trou ni de titre orphelin.
6. Lieu non publié : 404 sur la fiche, l'état et le lien court.
7. Aucune page hors `/lieux` ne gagne un lien vers les lieux ; la fiche n'en a aucun vers les tournois, les communautés
   ni les associations.

Pour toute UI : un test de bout en bout **et** un contrôle visuel à 375, 768, 1024, 1440 et 1920 px, FR et EN.

---

### Tâche 1 : les deux lectures et la preuve des types

**Fichiers :**
- Modifier : `apps/web/src/api/lieux.ts` (lot 8, types seuls)
- Test : `apps/web/src/api/lieux.test.ts` (le créer ou le compléter)

**Interfaces :**
- Consomme : `api()` (`./client`) ; `GET /api/v1/lieux` et `/api/v1/lieux/{slug}` dans `schema.d.ts` (lot 6) ; les types
  `AnnuaireLieux`, `LigneLieu`, `FicheLieu`, `PhotoDeLieu` (lot 8, contrat du § 17).
- Produit :

```ts
export type CriteresLieux = { q?: string; departement?: string; ville?: string; capacite?: 50 | 100 | 300 | 1000;
  equipement?: string; tri?: 'nom'; page?: number };
export async function lireAnnuaireLieux(criteres: CriteresLieux): Promise<{ etat: 'ok'; annuaire: AnnuaireLieux } | { etat: 'indisponible' }>;
export async function lireFicheLieu(slug: string, langue: Langue): Promise<{ etat: 'ok'; lieu: FicheLieu } | { etat: 'introuvable' | 'indisponible' }>;
```

`GET /api/v1/lieux` prend `?langue=` (contrat du § 17) : la signature est
`lireAnnuaireLieux(criteres: CriteresLieux, langue: Langue)`, la langue est envoyée et entre dans la clé de `cache` de la
tâche 3.

- [ ] **Étape 1** : écrire les tests (fausse API, `console.error` espionné), sur le modèle de `annuaires.test.ts` et
  `fiche-jeu.test.ts` :
  - sans critère, chemin demandé exactement `/api/v1/lieux` ; avec tous les critères,
    `Object.fromEntries(searchParams)` égal aux critères (nombres en texte) ; un critère `undefined` n'est pas envoyé ;
  - fiche : `/api/v1/lieux/cyber-akpakpa?langue=en` ;
  - 200 → `{ etat: 'ok', annuaire }` et `{ etat: 'ok', lieu }`, rien de journalisé ; fiche 404 → `introuvable` ;
  - `'..'`, `'é'`, `'a/b'`, `''`, 201 caractères → `introuvable` **sans aucune demande** ;
  - 500, 200 vide, 200 en HTML, API injoignable (`http://127.0.0.1:1`), aucune réponse (plus de 2900 ms,
    `{ timeout: 10_000 }`), annuaire 404 → `indisponible` ; ligne `Lieux indisponibles : <chemin sans requête> :` (la
    recherche saisie n'est jamais journalisée) ;
  - preuve des types, vérifiée par `make typecheck`, pour l'annuaire et la fiche :

```ts
type Servie = paths['/api/v1/lieux']['get']['responses'][200]['content']['application/json'];
const lue = (servie: Servie): AnnuaireLieux => servie;
const ecrite = (annuaire: AnnuaireLieux): Servie => annuaire;
```

  et la même preuve des critères envoyés vers `paths[…]['get']['parameters']['query']`. Voir échouer :
  `make test-cible T="apps/web/src/api"`.
- [ ] **Étape 2** : écrire les lectures (délai 3000 ms, motif `^[A-Za-z0-9_-]{1,200}$` avant l'appel).
- [ ] **Étape 3** : `make test-cible T="apps/web/src/api"` et `make typecheck` verts. Types non assignables : **ni `as`
  ni changement de contrat**, s'arrêter et le signaler (correction au lot producteur). Cocher ; commit
  `feat(web): lit l'annuaire et la fiche des lieux`.

---

### Tâche 2 : lecture et validation des paramètres d'adresse

**Fichiers :**
- Créer : `apps/web/src/app/[langue]/(site)/lieux/criteres.ts`
- Test : `…/lieux/criteres.test.ts`

**Interfaces :**
- Consomme : `premiere`, `Parametres` (`composants/FilterChips/adresse`) ; `CriteresLieux`, `AnnuaireLieux`.
- Produit :

```ts
export function lireCriteres(parametres: Parametres): CriteresLieux;                                    // forme seule
export function criteresAppliques(criteres: CriteresLieux, annuaire: AnnuaireLieux): CriteresLieux;    // ce que l'API reconnaît
export function parametresDe(criteres: CriteresLieux): Record<string, string>;                          // dans l'adresse
```

Règles de forme (première valeur d'un paramètre répété ; vide = absent) :

| Paramètre | Gardé si |
|---|---|
| `q` | comme `teams/criteres.ts` : sans `\0`, espaces de bord ôtés, 100 caractères entiers au plus |
| `departement`, `equipement` | `^[A-Za-z0-9_-]{1,200}$` |
| `ville` | 1 à 60 caractères entiers, telle quelle |
| `capacite` | exactement `50`, `100`, `300` ou `1000` |
| `tri` | `nom` (défaut, les tournois : absent) |
| `page` | `^\d+$`, entier sûr ≥ 2 |

`sens` n'est pas un critère des lieux : il est ignoré et jamais réécrit.

`criteresAppliques` : `departement` (`cle`), `ville` et `equipement` ne sont gardés que s'ils figurent dans
`annuaire.filtres` ; `q`, `capacite` et `tri` sont gardés ; `page` devient `annuaire.page`, omise à 1.

- [ ] **Étape 1** : tests en `test.each` : chaque ligne du tableau, valeurs valides et refusées (`capacite=60`,
  `capacite=050`, `capacite=-1`, `tri=tournois`, `departement=..`, `page=0`, `page=1`, `page=1e3`,
  `page=99999999999999999999`, `q` de 101 caractères dont des émojis, tableau de valeurs, chaîne vide), aucune ne lève ;
  `criteresAppliques` avec valeurs connues, inconnues, listes vides, `page` 999 ramenée à 2, à 1 ; `parametresDe` : ordre
  `q, departement, ville, capacite, equipement, tri, page`, aucune clé à valeur vide. Voir échouer.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/app/[langue]/(site)/lieux"` vert ; cocher ; commit
  `feat(web): lit les filtres de l'annuaire des lieux dans l'adresse`.

---

### Tâche 3 : la page `/lieux`

**Fichiers :**
- Créer : `(site)/lieux/page.tsx`, `lieux/lieux.scss`
- Modifier : `apps/web/src/i18n/dictionnaires/lieux.{fr,en}.ts`
- Test : `(site)/lieux/page.test.tsx`

**Interfaces :**
- Consomme : tâches 1 et 2 ; `VenueDirectory({ langue, lieux, adresse })` (lot 8) ; `DirectoryFilters`, `FilterChips`,
  `Pagination`, `Breadcrumb`, `EmptyState`, `ErrorState`, `metadonnees`, `formaterNombre`.
- Produit : la route `/lieux`.

**Avant d'écrire** : lire les cinq composants du lot 8, leurs fiches et `lieux.*`.

**Textes** : le lot 8 les a tous écrits ; les employer sans les recopier.

| Usage | Clé |
|---|---|
| titre, `meta.titre` · description | `lieux.titre` · `lieux.description` |
| total sans filtre | `lieux.total(…)` et `lieux.departements(…)`, chacun dans son `span`, séparés par un `::before` en CSS |
| total filtré | `annuaires.resultats(…)` |
| recherche, filtres, tris | `lieux.recherche`, `lieux.filtres.*`, `lieux.equipements`, `lieux.tri` ; département et ville : `annuaires.filtres.*` |
| pagination | `lieux.nomTotal(n)` |
| aucun résultat | `lieux.aucun`, `lieux.aucunPour(q)`, `annuaires.modifier`, `annuaires.effacer` |
| base vide · panne | `lieux.vide.*` · `lieux.panne.*` |
| fil, citation | `annuaires.{accueil,filAriane,citation}` |

Structure, sur le modèle de `teams/page.tsx` : fil `Accueil / Lieux` ; `h1` et total ; zone `role="status"` toujours
présente (remplie du total filtré seulement) ; `DirectoryFilters` ; `FilterChips` ; `VenueDirectory` ; `Pagination`.
Ni carte, ni bascule, ni index.

- Puces, dans l'ordre : `q`, `departement` (nom lu dans `filtres`), `ville`, `capacite`, `equipement`. `tri` n'en est pas
  une. Une clé d'équipement sans libellé n'est ni un choix ni une puce.
- `adresse={(slug) => localiser(langue, `/lieux/${slug}`)}`.
- `tris` : `[{ valeur: 'tournois:desc', … }, { valeur: 'nom:asc', … }]`. `DirectoryFilters` écrit `tri` et `sens` dans ses
  liens et lit les deux : lui passer `parametresDe(criteres)` complété de `sens: 'asc'` quand `tri === 'nom'`, sinon le
  libellé courant resterait « Tournois accueillis ». Puces et pagination reçoivent `parametresDe(criteres)` sans ajout.
- La recherche et les filtres reçoivent les paramètres sans `page`.
- `base === 0` : titre et `EmptyState` seuls, quels que soient les paramètres. `total === 0` avec `base > 0` : filtres,
  puces et état vide avec l'action vers `/lieux` (`/en/lieux`) ; ni liste, ni pagination.
- Panne : `<meta name="robots" content="noindex" />`, `ErrorState` (« Réessayer » garde les critères), `h1` présent.
- `export const dynamic = 'force-dynamic'` ; lecture partagée avec les métadonnées par `cache` (clé = critères
  sérialisés).
- Métadonnées : sans critère de forme valide, **aucune demande**. Sinon `criteresAppliques` ; `indexer: false` dès qu'un
  de `q`, `departement`, `ville`, `capacite`, `equipement` est appliqué. Canonique : `/lieux` avec les seuls `tri` et
  `page` appliqués, ou tous les critères appliqués si la page n'est pas indexée. En panne, les critères de forme valide
  comptent comme appliqués. Aperçu avec l'image du site (spec § 9) :
  `partage: { image: null, description: titre, langueContenu: langue }`.

- [ ] **Étape 1** : écrire `page.test.tsx` (fabrique `ligneLieu()`, fausse API) :
  - un `h1`, le fil, le total aux accords 1 et n, FR et EN ; chemin demandé selon les critères ;
  - `?departement=inconnu&capacite=7&equipement=zz&page=abc` : aucune puce, total sans filtre, aucun `href` contenant
    `inconnu` ou `zz`, pas de `robots` ;
  - `?q=cy&departement=littoral&ville=Cotonou&capacite=100&equipement=pc` : cinq puces exactes dans l'ordre, leurs `href`
    de retrait, « Tout effacer » ;
  - `?tri=nom` : le tri courant est « Nom, A à Z » ; sans `tri` : « Tournois accueillis » ;
  - `?page=999`, l'API répondant `page: 2` : pagination sur la page 2, aucun lien avec `page=999` ;
  - base vide avec et sans paramètre ; aucun résultat avec et sans `q` ; panne ;
  - chaque carte mène à `/lieux/<slug>` et `/en/lieux/<slug>` alors que `PAGES.lieux` est fermé ; aucun `href` vers
    `/communautes` ni `/associations` ;
  - métadonnées FR et EN exactes : titre, description, canonique, `hreflang` ; `/lieux` sans demande ; `?page=2`,
    `?tri=nom`, `?ville=inconnue` sans `robots` ; `?q=a`, `?ville=<connue>`, `?capacite=300` avec
    `robots: { index: false, follow: false }` ; `og:image` finit par `/partage/defaut.jpg` ; langue inconnue : 404.
- [ ] **Étape 2** : écrire la page et son style (mise en page de la page seule : la grille des cartes est au composant).
- [ ] **Étape 3** : `make test-cible T="apps/web/src/app/[langue]/(site)/lieux apps/web/src/i18n"` vert ; cocher ; commit
  `feat(web): ajoute l'annuaire des lieux`.

---

### Tâche 4 : la page `/lieux/<adresse>`

**Fichiers :**
- Créer : `(site)/lieux/[slug]/page.tsx`, `lieux/[slug]/lieu.scss`
- Modifier : `apps/web/src/i18n/dictionnaires/lieux.{fr,en}.ts` (clés `fiche.titrePage` et `fiche.description`)
- Test : `(site)/lieux/[slug]/page.test.tsx`, `apps/web/src/i18n/dictionnaires/lieux.test.ts` (les deux clés)

**Interfaces :**
- Consomme : `lireFicheLieu`, `lireLien(prefixe, code, langue)` ; `VenueGallery({ photos, langue })`,
  `VenueHeader({ lieu, langue, partage })` (porte le `h1`, l'homologation, « Itinéraire »),
  `VenueSpecs({ lieu, langue })` et `aDesCaracteristiques(lieu)`, `VenueContact({ responsable, langue })` (lot 8) ;
  `LangNotice({ langue, langueServie })`, `SharePanel({ lien, langue })`,
  `ShareCard({ lien, langue })`, `TournamentList({ type, tournois, langue, adresses })`, `Breadcrumb`, `ErrorState`,
  `Button`.
- Produit : la route ; classes `p-lieu__blocs`, `p-lieu__principal`, `p-lieu__cote`, `p-lieu__organiser`,
  `p-lieu__partage`.

Ordre du document (celui du mobile 19b) : fil `Accueil / Lieux / <nom>` (« Lieux » → `localiser(langue, '/lieux')`) ;
photos ; en-tête ; grille. Colonne principale : Caractéristiques, Tournois en cours et à venir, Tournois passés. Colonne de
côté : Responsable, Organiser ici, Partager ce lieu. À partir de `lg`, deux colonnes (19a). Les titres sont des `h2` de la
page (`lieux.fiche.*`), jamais doublés avec ceux d'un composant. Les composants posent `lang` mais aucune mention :
si `lieu.langue !== langue` et qu'un texte saisi (`detail_postes`, `precision_equipements`, `connexion`,
`accessibilite`, `horaires`, description de photo) est affiché en français sur la page anglaise, la page pose **une
seule** `LangNotice` (sans enfants, `langueServie={lieu.langue}`) sous l'en-tête.

| Bloc | Absent si |
|---|---|
| Photos | `photos.length === 0` |
| Caractéristiques | `!aDesCaracteristiques(lieu)` |
| Tournois en cours et à venir / passés | `tournois.a_venir` / `tournois.passes` vide |
| Responsable | `responsable === null`, ou ses trois champs vides |
| Organiser ici | `!accueille_tournois` |
| Partager ce lieu et le bouton « Partager » | lien court non lu (`partage={null}`) |

Une colonne sans bloc n'est pas écrite et l'autre prend la largeur ; aucun bloc : pas de grille.
`adresses` des tournois : `adresseDisponible('tournois', langue, slug)` (aucun lien jusqu'à la 4a). « Déclarer un
tournoi » : `Button` vers `` `${adresseDisponible('contact', langue)}?objet=tournoi` `` ; sans adresse de contact, pas de
bouton. « Partager » : `partage={<SharePanel …/>}` ; le bloc du côté est `ShareCard`.

Textes : titres `lieux.fiche.{caracteristiques,aVenir,passes,responsable,organiser,partager}` ; phrase et bouton
`fiche.organiserTexte`, `fiche.declarer` ; panne : `h1` `lieux.titre`, `ErrorState` avec `lieux.fiche.panne.*`. Ajouter,
test d'abord :

| Clé | FR | EN |
|---|---|---|
| `fiche.titrePage(nom)` | `` `${nom} — Lieux` `` | `` `${nom} — Venues` `` |
| `fiche.description(nom, ville, departement)` | `` `${nom}, lieu de jeu à ${ville} (${departement}).` `` | `` `${nom}, a place to play in ${ville} (${departement}).` `` |

Métadonnées, **sans aucun contact ni adresse postale** :
- `titre: fiche.titrePage(nom)`, `description: fiche.description(nom, ville, departement.nom)` ;
- canonique `/lieux/<slug>` ;
- avec photo : `partage: { image: photos[0].image.partage, description: photos[0].description || nom, langueContenu:
  photos[0].langue }` ; sans photo : `{ image: null, description: nom, langueContenu: langue }`.

Panne : réponse 200, `noindex`, un `h1`, `ErrorState` vers la fiche (modèle `Panne` de `teams/[slug]/page.tsx`) ; en
métadonnées, le titre seul. `introuvable` → `notFound()`. Lecture partagée par `cache(lireFicheLieu)`.

- [ ] **Étape 1** : écrire `page.test.tsx` (fabrique `ficheLieu()`, fausse API : fiche et lien) :
  - demandes : la fiche avec `?langue=`, puis `/api/v1/liens/l/akp?langue=<langue>` ;
  - chaque bloc vide **seul**, puis **tous** vides : liste exacte et ordonnée des `h2`, aucune classe d'un bloc absent,
    aucun conteneur vide ; tout vide : en-tête seul avec son `h1` ;
  - `responsable` à trois chaînes vides : pas de bloc ; avec le seul téléphone : bloc présent ;
  - lien en panne ou introuvable : page complète, ni QR, ni « Partager » ;
  - page `en`, `lieu.langue: 'fr'` avec un texte saisi : une seule `c-lang-notice` ; `langue: 'en'` ou aucun texte
    saisi : aucune ;
  - tournois : aucun `<a>` dans les listes avec le registre `tournois` fermé ;
  - « Déclarer un tournoi » : `href` `/contact?objet=tournoi` et `/en/contact?objet=tournoi` ;
  - aucun `href` vers `/communautes` ni `/associations` ;
  - 404 → `notFound()` ; panne → `noindex`, `h1`, `c-error-state`, « Réessayer » vers la fiche ;
  - métadonnées exactes avec et sans photo ; avec un responsable rempli, `JSON.stringify(metadata)` ne contient ni son
    nom, ni son téléphone, ni son e-mail, dans les deux langues.
- [ ] **Étape 2** : écrire la page et le style.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/app/[langue]/(site)/lieux apps/web/src/i18n"` et
  `make typecheck` verts ; cocher ; commit `feat(web): ajoute la fiche d'un lieu`.

---

### Tâche 5 : bout en bout de l'annuaire

**Fichiers :**
- Créer : `apps/web/e2e/tests/lieux.spec.ts`

**Interfaces :**
- Consomme : la démonstration (`make e2e-fixtures`) ; attendus lus par `request` sur `/api/v1/lieux` ;
  `verifierAccessibilite`, `attendreHydratation`, `zonesTropPetites`. Modèle : `teams.spec.ts`.
- Produit : captures `resultats/captures/lieux-<fr|en>-<largeur>.png`.

- [ ] **Étape 1**, FR et EN :
  - 200, `html[lang]`, un `h1`, fil, total et départements égaux à l'API, noms dans l'ordre de l'API ; accessibilité,
    débordement 0, capture ;
  - recherche sans accent ni casse ; chaque filtre seul puis sa puce ; département + ville + capacité + équipement
    cumulés ; « Tout effacer » ; tri par nom et retour ; volet « Filtres » sous 1024 px ; 44 px sur cartes, puces et fil ;
  - pagination : la démonstration a 13 lieux publiés, donc deux pages de 12 : lien vers la page 2, son unique lieu, retour,
    `?page=999` ramené à la dernière page ; avec et sans JavaScript ;
  - vide : `?q=zzzz` → « Aucun lieu trouvé pour « zzzz » » et lien qui efface tout ;
  - valeurs hostiles : `?q=%25_%27%22%3Cscript%3E`, `?q=%00`,
    `?page=abc&departement=..&ville=inconnue&capacite=7&equipement=zz&tri=x&sens=y` → 200, aucune erreur de console ; pour
    la dernière, total = `base`, aucune puce ;
  - **ce que l'API applique** : la ville du lieu non publié (si aucune autre ne la porte) n'est pas dans `filtres.villes` ;
    le lieu non publié n'est dans aucune page de l'annuaire ;
  - `meta[name="robots"]` : `noindex` pour `?q=`, `?departement=`, `?capacite=` ; pas pour l'annuaire nu, `?page=2`,
    `?tri=nom`, `?ville=inconnue` ;
  - le texte entier de la réponse (`request.get('/lieux').text()`) ne contient aucun téléphone ni e-mail de responsable
    (valeurs lues dans `/api/v1/lieux/{slug}`) ;
  - noms très longs : débordement 0 à toutes les largeurs ; sans photo : un aplat, pas d'`img` cassée ;
  - `javaScriptEnabled: false` : recherche, filtre puis « Appliquer » (après ouverture du volet sous 1024 px), tri et page
    par leurs liens, carte qui mène à la fiche.
- [ ] **Étape 2** : `make e2e-fixtures`, puis `make e2e ARGS="tests/lieux.spec.ts"` vert. Un défaut de composant se
  corrige avec son test d'abord ; un défaut d'API ou de données se signale. Cocher ; commit
  `test(web): contrôle l'annuaire des lieux`.

---

### Tâche 6 : bout en bout de la fiche, du lien court et de la protection

**Fichiers :**
- Créer : `apps/web/e2e/tests/lieu.spec.ts`

**Interfaces :**
- Consomme : la démonstration du lot 2 : `cyber-akpakpa` (code `akp`, complet, 12 photos, coordonnées) ; « Complexe
  multisports … (démo) » (long nom, ni photo, ni capacité, ni contact) ; « Salle Pahou » (contact **sans accord**) ;
  « Maison des Jeunes » (n'accueille pas de tournois) ; « Palais des Sports » (sans coordonnées) ; « Salle fermée
  (démo) » (non publiée, code `cache`). Adresses lues dans `apps/api/apps/lieux/demo.py`, en constantes commentées.
- Produit : captures `lieu-<cas>-<fr|en>-<largeur>.png`.

- [ ] **Étape 1**, FR et EN :
  - fiche complète : 200, un `h1`, fil, `h2` attendus d'après l'API, accessibilité, débordement 0, capture ;
  - « Itinéraire » : `href` Google Maps avec les coordonnées (`cyber-akpakpa`), avec « nom, adresse, ville, Bénin » sans
    elles (Palais des Sports) ; `target="_blank"` ; aucune requête vers un domaine externe au chargement ;
  - Salle Pahou : ni bloc « Responsable », ni son nom ou son téléphone dans la réponse HTML ou dans l'API ; Maison des
    Jeunes : pas de bloc « Organiser ici » ;
  - « Partager » : `attendreHydratation`, panneau ouvert, lien finissant par `/l/akp` ; le bloc « Partager ce lieu »
    montre le même lien et mène à `/qr/l/akp` (200) ;
  - liens courts : `/l/akp` et `/L/AKP` → 302, `location` finissant par `/lieux/cyber-akpakpa` (`maxRedirects: 0`) ;
  - cas limites : chaque lieu nommé ci-dessus, aucun titre orphelin, aucun `:is(section, div, ul):empty` dans
    `.p-lieu__blocs`, débordement 0 ; nom et adresse remplacés dans le DOM par 80 et 160 caractères sans espace après
    hydratation ;
  - protection : non publié : `/lieux/<slug>`, `/en/…`, `/api/v1/lieux/<slug>`, `/api/v1/etats/lieux/<slug>` et son lien
    court répondent 404, comme `/lieux/inconnu` (`HEAD` et `GET`, habillé) ;
  - aperçu : `head` de la fiche complète sans nom, téléphone ni e-mail du responsable ; `og:image` = la première photo ;
    pour un lieu sans photo, elle finit par `/partage/defaut.jpg` ;
  - `javaScriptEnabled: false` : `/l/akp` mène à la fiche lisible en entier ; **toutes** les photos de l'API sont
    atteignables (défilement ou « + N photos ») ; au clavier de même ; « Partager » ou le plein écran mène à `/qr/l/akp`.
- [ ] **Étape 2** : `make e2e ARGS="tests/lieu.spec.ts"` vert. Cocher ; commit
  `test(web): contrôle la fiche d'un lieu et son lien court`.

---

### Tâche 7 : poids et contrôle visuel

**Fichiers :**
- Créer : `apps/web/poids/lieux.json`, `lieu.json`

- [ ] **Étape 1** : les deux pages ont des photos : déclarer un budget d'images, au niveau de celui de l'accueil :

```json
{ "chemin": "/lieux", "type": "standard", "images": 120 }
{ "chemin": "/lieux/cyber-akpakpa", "type": "standard", "images": 120 }
```

  `make poids` vert. Un dépassement se corrige (`sizes` des `Photo`, chargement différé, préchargement de liens) ; ni
  plafond relevé, ni budget relevé pour faire passer. Si les images de démonstration ne peuvent pas tenir sous 120 Ko,
  le signaler avec les mesures. Noter dans le rapport les quatre valeurs mesurées par page.
- [ ] **Étape 2** : relire les captures à 375, 768, 1024, 1440 et 1920 px, FR et EN, face à
  `design/screens/L3-base/Lieux.jpg`. Écarts voulus (spec § 4 et 5) : ni carte, ni coordonnées, ni filtre « Postes », ni
  bascule carte / liste, grille de cartes au large, « Déclarer un tournoi » à la place du guide, ni affiche A5, ni « Voir
  tout » des tournois, ni étape « Base » au fil d'Ariane. Corriger les défauts dans les fichiers du lot. Cocher ; commit
  `chore(web): mesure le poids des pages des lieux`.

---

### Tâche 8 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make format`, puis `make lint` et `make typecheck` verts.
- [ ] Tests ciblés :
  `make test-cible T="apps/web/src/api apps/web/src/i18n apps/web/src/composants/VenueDirectory apps/web/src/composants/VenueHeader apps/web/src/composants/VenueGallery apps/web/src/composants/VenueSpecs apps/web/src/composants/VenueContact apps/web/src/app/[langue]/(site)/lieux"`.
- [ ] `make coverage-diff BASE=feature/lieux-communautes` : 100 % du code modifié.
- [ ] `make check-generated` ; `make migrations-check` : sans objet (aucune migration).
- [ ] `make e2e-fixtures`, puis `make e2e ARGS="tests/lieux.spec.ts tests/lieu.spec.ts"` (et les `tests/demo/c-venue-*`
  des composants retouchés), avec le jeton e2e du superviseur ; l'e2e complet est laissé à la CI de la PR.
- [ ] `make poids` vert.
- [ ] Panne, que les tests navigateur ne peuvent pas provoquer : API arrêtée (conteneur `api` du projet Compose du lot,
  puis relancé) : les deux pages répondent 503, FR et EN, « Réessayer » garde les filtres ; `/l/akp` répond 502.
- [ ] Aucune page hors `/lieux` ne lie vers les lieux ; `git diff` ne touche ni `src/config` ni `src/fiches`.
- [ ] Périmètre :
  `make devteam-perimetre LOT=11-pages-lieux PLAN=docs/superpowers/plans/lieux-communautes/11-pages-lieux.md BASE=origin/feature/lieux-communautes` ;
  attendu « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
