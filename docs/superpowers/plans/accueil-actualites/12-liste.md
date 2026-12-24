# Lot 12 — Liste des actualités — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : livrer la page `/actualites` (grande image, filtres, recherche, grille, pagination), les composants
`c-category-filter` et `c-search-box`, la lecture des actualités dans l'API, et déclarer « Actualités » disponible.

**Architecture** : page serveur qui lit ses critères dans l'adresse, les normalise et appelle l'API par
`src/api/actualites.ts`. Filtres en `next/link` et recherche en `next/form` : liens et formulaire ordinaires sans
JavaScript, navigation sans rechargement avec. La pagination est `c-pagination`, existante (liens `<a>`).

**Stack** : Next.js 16 (App Router), React 19, TypeScript, openapi-fetch, SCSS natif, Vitest, Playwright, axe.

**Spec** : `docs/superpowers/specs/2026-12-23-2a-accueil-actualites.md`, § 5, 7, 12 et 14 (« Organisation du travail » ;
elle fait autorité). Plan de la mission `accueil-actualites`, lot 12-liste, sur 14 lots.

## Exécution

- **Mission** : `accueil-actualites` · **Issue** : à créer
- **Branche** : `feature/accueil-actualites-12-liste` · **Base** : `feature/accueil-actualites` · **Profil** : complet
- **Dépendances** : `3-fiches`, `4-poids`, `6-actualites`, `8-cartes` (donc aussi `1`, `2`, `5`) fusionnés dans la base.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- Un commit par tâche autorisé sur la branche du lot : Conventional Commits en français, une ligne, sans numéro
  d'issue, sans trailer, jamais de co-auteur IA. Jamais de `--force` ni de `--no-verify`.

## Avancement

Statut : ✅ fait · Prochaine tâche : aucune

- [x] **Tâche 1** Lecture des actualités dans l'API · `feature/accueil-actualites-12-liste`
- [x] **Tâche 2** Textes et `c-category-filter`
- [x] **Tâche 3** `c-search-box`
- [x] **Tâche 4** Page `/actualites`
- [x] **Tâche 5** « Actualités » déclarée disponible
- [x] **Tâche 6** Tests navigateur de la page et poids
- [x] **Tâche 7** Vérification du lot

> Reprise : (vide)

## Fichiers du lot (exclusifs)

- `apps/web/src/app/[langue]/(site)/actualites/*` [nouveau] (racine du dossier ; `[slug]/` est au lot 13)
- `apps/web/src/api/actualites*.ts` [nouveau]
- `apps/web/src/config/navigation*.ts`
- `apps/web/src/composants/SiteHeader/SiteHeader.test.tsx` (tests seuls, tâche 5)
- `apps/web/src/composants/SiteHeader/navigation.test.ts` (tests seuls, tâche 5)
- `apps/web/e2e/tests/habillage.spec.ts` (le seul parcours des liens, tâche 5)
- `apps/web/src/i18n/dictionnaires/actualites.*` [nouveau]
- `apps/web/e2e/outils/adresses.json`
- `apps/web/e2e/tests/actualites.spec.ts` [nouveau]
- `apps/web/e2e/tests/navigation.spec.ts`
- `apps/web/poids/actualites.json` [nouveau]
- `apps/web/src/composants/CategoryFilter/**` [nouveau]
- `apps/web/src/composants/SearchBox/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-category-filter/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-search-box/**` [nouveau]
- `apps/web/e2e/tests/demo/c-category-filter.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-search-box.spec.ts` [nouveau]
- `docs/composants/c-category-filter.md` [nouveau]
- `docs/composants/c-search-box.md` [nouveau]
- `docs/superpowers/plans/accueil-actualites/12-liste.md` (ce plan : Avancement)

## Fichiers en lecture seule

Tout le reste, en particulier : `apps/web/src/composants/{NewsCard,Photo,Pagination,EmptyState,ErrorState,Breadcrumb,FilterChips,Demo,SiteHeader,SiteFooter}/**`,
`apps/web/src/api/{client,contenus,images,schema.d}.ts`, `apps/web/src/{config/disponibilite*,fiches/**,proxy.ts,styles/**}`,
`apps/web/src/i18n/{langues,dictionnaire,formats,metadonnees}.ts`, `apps/api/**`, `apps/web/e2e/outils/*.ts`. Pour
`SiteHeader`, seuls les deux tests listés plus haut sont modifiables.

Besoin d'y toucher (token manquant compris) → **s'arrêter et le signaler dans l'issue**.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. 100 % du code modifié couvert, démonstrations comprises (`page.test.tsx`).
- Ni `retry`, ni attente fixe, ni mock de la base ou de l'ORM. L'API est simulée par un vrai serveur HTTP local, comme
  dans `src/api/liens.test.ts`. Ne jamais changer le code de production pour faire passer un mauvais test.
- SCSS à côté du composant ou de la page, `@use 'abstracts' as *;`, BEM, mobile d'abord, tokens seuls, `rem()`.
- Composants serveur par défaut ; seul `SearchBox` est client, ses textes arrivent en propriétés.
- Titres en Rajdhani capitales (`display-title`) ; texte courant, filtres et champ en Geist. Texte au plus clair
  `$color-ink-3`. Zone tactile ≥ 44 × 44 px. Texte long (+30 %) : passe à la ligne, jamais de débordement.
- WCAG 2.1 AA, FR / EN, contenu et liens utilisables sans JavaScript. Largeurs : 375, 768, 1024, 1440, 1920 px.
- `next/form` et `next/link` : les types ne sont lisibles que dans le conteneur ; les propriétés employées ici
  (`action` en chaîne, `scroll`, `prefetch`) sont à vérifier par `make typecheck`.

## Points de revue

1. § 12 : filtre, recherche et pagination se combinent, avec et sans JavaScript ; « selection » trouve « sélection ».
2. § 12 : aucun lien vers une page absente. Les fiches d'article n'existent pas dans ce lot : cartes et grande image
   sont **sans lien**, par le seul `lien-article.ts`.
3. § 12 : « Actualités » dans l'en-tête ; fiche et démonstration de chaque nouveau composant ; aucune erreur axe aux cinq
   largeurs ; `make poids` vert (type standard) avec les vraies données.
4. § 12 : brouillon, article futur ou retiré absents : garanti par l'API (lot 6), la page n'affiche que sa réponse.
5. API en panne : 503 rendu par le proxy (lot 3). La page ne traite que la panne survenue après ce contrôle
   (`c-error-state`).
6. Filtre ou recherche : `noindex`. Paramètre inconnu ou page hors bornes : jamais d'erreur.
7. Contrôle visuel des captures contre les écrans 29a et 29b (`design/source/Actualites.dc.html`,
   `design/screens/L1-accueil-actualites/`), écarts du § 4 et ceux de la tâche 4 admis.

---

### Tâche 1 : lecture des actualités dans l'API

**Fichiers** (sous `apps/web/`) : créer `src/api/actualites.ts` ; test `src/api/actualites.test.ts`.

**Interfaces** :
- Consomme : `api()` de `./client` ; `ArticleResume`, `Categorie`, `Bloc` écrits par le lot 2 (`./contenus` ou `./images` :
  lire les fichiers) ; `ImageServie` ; routes `/api/v1/actualites` et `/api/v1/actualites/{slug}` de `schema.d.ts`.
- Produit (**signature fixe, le lot 13 s'en sert**) :

```ts
export type Liste = { vedette: ArticleResume | null; articles: ArticleResume[]; page: number; par_page: number; total: number };
export type Article = ArticleResume & { description_photo: string; legende: string; credit: string; signature: string;
  corps: Bloc[]; tournoi: { slug: string; nom: string; code: string; debut: string; lieu: string; langue: Langue } | null;
  lies: ArticleResume[]; lien: { prefixe: string; code: string } };
export type CriteresListe = { categorie?: Categorie; q?: string; page?: number };
export type LectureListe = { etat: 'ok'; liste: Liste } | { etat: 'indisponible' };
export type LectureArticle = { etat: 'ok'; article: Article } | { etat: 'introuvable' | 'supprime' | 'indisponible' };
export function lireListe(criteres: CriteresListe, langue: Langue): Promise<LectureListe>;
export function lireArticle(slug: string, langue: Langue): Promise<LectureArticle>;
```

Règles (modèle : `src/api/liens.ts`) : délai `AbortSignal.timeout(3000)` ; exception, autre statut ou corps absent →
`indisponible` ; 404 → `introuvable`, 410 → `supprime` (article). `lireArticle` n'appelle pas l'API si le slug ne
respecte pas `^[A-Za-z0-9_-]{1,200}$`. Pas de mémoïsation : un appel avec `signal` n'est pas dédoublonné par Next ; le
lot 13 enveloppe `lireArticle` dans `cache` de React s'il l'appelle deux fois.

- [ ] **Étape 1** : tests, vus en échec.
  - `lireListe transmet critères et langue` : chemin `/api/v1/actualites`, `URLSearchParams` égaux à
    `categorie=competition&q=sélection&page=2&langue=en` ; `n'envoie pas les critères absents` : seul `langue`.
  - `lireListe rend la liste` ; `indisponible` pour 500, 200 en HTML, API injoignable, pas de réponse en 3 s.
  - `lireArticle rend l'article` (`/api/v1/actualites/mon-article?langue=fr`) ; 404 → introuvable ; 410 → supprime ;
    500 → indisponible ; injoignable → indisponible.
  - `n'appelle pas l'API` pour `..`, `a/b`, `''`, 201 caractères : `introuvable`, aucun chemin reçu.
  - `le schéma généré respecte les contrats` : fonctions typées qui rendent comme `Liste` puis `Article` une valeur du
    type `paths[<route>]['get']['responses'][200]['content']['application/json']` ; échoue à `make typecheck` si le
    schéma s'écarte. Écart → s'arrêter et le signaler (ne pas forcer le type).
- [ ] **Étape 2** : implémenter. **Étape 3** : `make test-cible T=apps/web/src/api/actualites.test.ts` et
  `make typecheck` verts ; cocher ; commit.

### Tâche 2 : textes et `c-category-filter`

**Fichiers** : créer `src/i18n/dictionnaires/actualites.{fr,en}.ts`,
`src/composants/CategoryFilter/{CategoryFilter.tsx,category-filter.scss}`, la démonstration
(`page.tsx`, `textes.ts`, sur le modèle de `c-empty-state/`), `docs/composants/c-category-filter.md` ; tests
`CategoryFilter.test.tsx`, `page.test.tsx`, `e2e/tests/demo/c-category-filter.spec.ts`.

**Interfaces** : produit
`CategoryFilter(p: { libelle: string; filtres: { libelle: string; href: string; actif: boolean }[] }): ReactNode`
(`href` déjà localisé) : `<nav aria-label={libelle}>`, une liste de `next/link` avec `scroll={false}` et
`prefetch={false}` (le préchargement pèserait dans `make poids`), `aria-current="true"` sur l'actif seul.

Les noms des catégories viennent de `dictionnaires/categories.{fr,en}.ts` (lot 2). Dictionnaire (`en` typé
`Traduction<typeof fr>`) :

| Clé | Français | Anglais |
|---|---|---|
| `titre` | Actualités | News |
| `description` | Les actualités de la Fédération Béninoise des Sports Électroniques. | News from the Benin Esports Federation. |
| `accueil` / `filAriane` | Accueil / Fil d'Ariane | Home / Breadcrumb |
| `filtres` / `toutes` | Catégories / Toutes | Categories / All |
| `recherche.libelle` / `.bouton` | Rechercher un article / Rechercher | Search articles / Search |
| `lire` | Lire l'article | Read the article |
| `nomTotal` | articles | articles |
| `resultats(n)` | `1 résultat` / `n résultats` (0 → « 0 résultat ») | `1 result` / `n results` |
| `vide.titre` / `.explication` / `.action` | Aucun article trouvé / Essayez d'autres mots ou une autre catégorie. / Effacer le filtre et la recherche | No articles found / Try other words or another category. / Clear filter and search |
| `aucun.titre` / `.explication` | Aucune actualité pour le moment / Les articles de la fédération apparaîtront ici. | No news yet / Federation articles will appear here. |
| `panne.titre` / `.explication` | Actualités indisponibles / Le service ne répond pas. Réessayez dans un instant. | News unavailable / The service is not responding. Try again shortly. |

Styles (29a, 29b) : mobile en une rangée `overflow-x: auto`, `gap: sp(2)`, `padding-block: sp(3)` (l'anneau de focus
n'est pas rogné) ; à partir de `md`, `flex-wrap: wrap`. Lien : zone de 44 px ; pastille intérieure de 40 px,
`padding-inline: sp(3)`, `$radius-pill`, bordure `$color-line`, `type(label)`, `$weight-medium`, `white-space: nowrap` ;
actif : fond et bordure `$color-ink`, texte `$color-surface` (redit au survol, voir `pagination.scss`).

- [ ] **Étape 1** : tests, vus en échec.
  - `un lien par filtre, dans l'ordre, dans une nav nommée` ; `seul le filtre actif porte aria-current`.
  - e2e démo : `conforme en FR et EN` (`verifierDemo`) ; à 375, `la rangée défile sans faire déborder la page`
    (`scrollWidth > clientWidth` de la rangée, débordement de page 0) ; `chaque filtre offre 44 px`
    (`zonesTropPetites` rend `[]`) ; `le focus clavier atteint le dernier filtre et le montre`.
- [ ] **Étape 2** : implémenter. **Étape 3** : tests verts, capture relue ; cocher ; commit.

### Tâche 3 : `c-search-box`

**Fichiers** : créer `src/composants/SearchBox/{SearchBox.tsx,search-box.scss}`, la démonstration et
`docs/composants/c-search-box.md` ; tests `SearchBox.test.tsx` (`// @vitest-environment jsdom`), `page.test.tsx`,
`e2e/tests/demo/c-search-box.spec.ts`.

**Interfaces** : produit
`SearchBox(p: { action: string; libelle: string; bouton: string; valeur?: string; caches?: Record<string, string> })`.

- Client. `Form` de `next/form` (`action` localisée, `role="search"`, `scroll={false}`) ; `<input type="hidden">` par
  entrée de `caches` ; `<label class="u-sr-only">` ; `<input type="search" name="q" maxLength={100}>` avec
  `placeholder={libelle}` et `defaultValue={valeur ?? ''}` ; `<button type="submit" aria-label={bouton}>` portant la
  loupe de `SiteHeader.tsx` (SVG `aria-hidden`), absent de la maquette mais nécessaire au doigt.
- **Piège** : le champ n'est pas contrôlé et survit à la navigation. Resynchroniser par `useEffect` sur `valeur` (ref),
  **sans `key`**, qui ferait perdre le focus après l'envoi.
- Styles : cadre de 44 px, bordure `$color-field-border`, `$radius-button`, largeur 100 %, `rem(320px)` à partir de
  `lg` ; saisie `type(field)` (16 px, pas de zoom iOS), `min-width: 0` ; anneau de focus sur le cadre ou le champ.

- [ ] **Étape 1** : tests, vus en échec.
  - `formulaire GET vers action, champ q borné à 100, champs cachés repris`.
  - `un changement de valeur remplace la saisie` : `rerender` avec `valeur=''` après une frappe → champ vide.
  - e2e démo : `verifierDemo` ; `Entrée envoie q et le champ caché` (URL) ; `le champ garde le focus après l'envoi` ;
    sans JavaScript : le bouton mène à la même adresse.
- [ ] **Étape 2** : implémenter. **Étape 3** : tests verts ; cocher ; commit.

### Tâche 4 : page `/actualites`

**Fichiers** : créer sous `src/app/[langue]/(site)/actualites/` : `page.tsx`, `actualites.scss`, `criteres.ts`,
`lien-article.ts` ; tests `page.test.tsx`, `criteres.test.ts`, `lien-article.test.ts` (même dossier).

**Interfaces** :
- Consomme : `lireListe` ; `NewsCard` (lot 8 : `article, langue, href?, variante, niveau, sizes`) ; `Photo` (lot 2) ;
  `CategoryFilter`, `SearchBox`, `Pagination`, `EmptyState`, `ErrorState`, `Breadcrumb` ; `adresseAvec`, `premiere`,
  `metadonnees`, `formaterDate`, `localiser`.
- Produit :

```ts
// criteres.ts
export function lireCriteres(parametres: Parametres): CriteresListe;
// categorie : une des quatre, sinon absente ; q : premier, `trim`, coupé à 100, absent si vide ;
// page : entier sûr >= 2 écrit en chiffres, sinon absente
// lien-article.ts : la fiche n'est pas livrée par ce lot ; le lot 13 possède ensuite ce fichier et son test
export const adresseArticle: (langue: Langue, slug: string) => string | undefined; // rend undefined
```

**Comportement**
- `q`, `categorie`, `page` normalisés servent à l'appel et à `Pagination` (`chemin="/actualites"`, `page` = `liste.page`,
  `parPage` = `liste.par_page`) ; les paramètres inconnus ne sont pas propagés.
- Filtres : « Toutes » puis les quatre, dans l'ordre du dictionnaire ; chaque `href` garde `q`, retire `page`.
- Recherche : `caches = { categorie }` si un filtre est actif ; jamais `page`.
- `<main>` dans `.l-container` : fil d'Ariane (Accueil → `localiser(langue, '/')`), `h1`, grande image, barre (filtres
  puis recherche), résultats, pagination.
- Grande image : si `vedette` et ni `categorie`, ni `q`, et `liste.page === 1`. Photo `prioritaire`,
  `description=""` (l'API n'en donne pas au résumé ; le titre nomme le lien),
  `sizes="(min-width: 1440px) 780px, (min-width: 768px) 55vw, calc(100vw - 40px)"` ; sans image : fond `$color-dark`,
  même rapport 16/10. Catégorie, `formaterDate(new Date(publie_le), langue)`, titre en `h2`, chapô et « Lire
  l'article → » (ces deux derniers masqués sous `md`). Avec `href` : tout le bloc est un seul `<a>` ; sans : un `div`,
  sans « Lire l'article ». `lang={article.langue}` sur titre et chapô s'il diffère de la page.
- Grille : une `ul`, un `li` par article, avec **une seule** `NewsCard variante="ligne" niveau={2}` : le lot 8 la rend en
  ligne sous `md` et comme `liste` au-dessus (29b, 29a). `sizes="(min-width: 1440px) 440px, (min-width: 1024px) 31vw,
  (min-width: 768px) 46vw, 96px"`. Le filet entre les cartes appartient à la variante : la page ne l'ajoute pas.
- Avec `categorie` ou `q` : `<p role="status" class="u-sr-only">` = `resultats(total)` (rendu aussi à 0).
- `total === 0` avec filtre ou recherche : `EmptyState` `vide`, action vers `localiser(langue, '/actualites')`. Sans
  critère, sans article ni vedette : `aucun`, sans action. Vedette seule : pas d'état vide.
- `indisponible` : `h1` puis `ErrorState` avec les paramètres normalisés.
- `generateMetadata` : titre `titre`, `description`, `indexer: false` si `categorie` ou `q` ; `chemin` =
  `adresseAvec('/actualites', {categorie, q, page})`. Si `page` ≥ 2, lire `liste.page` par `lireListe` pour que la
  canonique ne désigne jamais une page hors bornes (retour à `/actualites` si elle vaut 1). Langue inconnue : `notFound()`.

**Styles** : mobile : `h1` en `display-title(h1)` ; grande image en colonne, `gap: sp(3)`, filet `$color-line` dessous,
titre 22 px ; cartes en ligne séparées par un filet, `padding-block: sp(4)`. `md` : grande image en grille `1.4fr 1fr`,
`gap: sp(10)`, `$radius-card`, titre 38 px ; barre avec filet, `margin-top: sp(10)`, filtres à gauche, recherche à
droite (passe à la ligne si la place manque) ; grille 2 colonnes, 3 à `lg`, `gap: sp(10) sp(6)`. Pagination :
`padding-block: sp(10) sp(14)`. Titre de la grande image : `display-title(titre-vedette)`.

- [ ] **Étape 1** : tests, vus en échec.
  - `criteres` : `une catégorie inconnue est ignorée` ; `q vide, blanc, répété, de 101 caractères` ; `page` pour `0`,
    `1`, `-2`, `abc`, `1e3`, `99999999999999999999` → absente, `3` → 3.
  - `lien-article` : `ne rend une adresse que si la fiche existe` :
    `expect(adresseArticle('fr','x') !== undefined).toBe(existsSync(<dossier>/[slug]/page.tsx))`.
  - `page` (fausse API) : `grande image sur la première page sans filtre` ; `aucune grande image avec catégorie, avec q,
    en page 2`, même si l'API en renvoie une ; `les six articles sont là, une fois chacun` ; `les liens des cartes
    sont ceux d'adresseArticle` (comparer à la fonction, sans figer « aucun lien » : le lot 13 la branche) ; `un filtre garde q et retire page` ;
    `la recherche garde la catégorie` ; `la pagination garde filtre et recherche` ; `les paramètres inconnus ne sont
    pas propagés` ; `vide avec critère propose d'effacer`, `vide sans critère n'a pas d'action`, `vedette seule sans
    état vide` ; `un article non traduit porte lang="fr" sous /en` ; `panne : c-error-state et Réessayer vers la même
    recherche` ; `liens préfixés /en`.
  - métadonnées : `indexée sans critère, canonique /actualites` ; `noindex avec catégorie et avec q` ;
    `canonique de la page 2` ; `page 999 ramenée à la dernière` ; `hreflang fr et en`.
- [ ] **Étape 2** : implémenter. **Étape 3** : `make test-cible T="apps/web/src/app/[langue]/(site)/actualites"`,
  `make typecheck`, `make lint` verts ; cocher ; commit.

### Tâche 5 : « Actualités » déclarée disponible

**Fichiers** : modifier `src/config/navigation.ts`, `src/config/navigation.test.ts`, `e2e/outils/adresses.json`,
`e2e/tests/navigation.spec.ts`.

**Interfaces** : produit `PAGES.actualites.disponible === true` (seule page livrée) ; `adresses.json` = `["/actualites"]`.
Effets : lien « Actualités » dans l'en-tête et le menu mobile ; pied de page inchangé (aucune colonne ne la liste).

**Parcours des liens** (`habillage.spec.ts`, « aucun lien affiché ne mène ailleurs qu'en 200 ») : il visiterait désormais
chaque filtre et chaque page. Contrôler le statut de **toutes** les adresses trouvées, mais n'ouvrir dans le navigateur
qu'une page par modèle d'adresse et par langue (adresse sans paramètres, slug d'article remplacé par un repère). Aucun
délai allongé, aucune adresse ignorée.

**Deux tests existants deviennent faux** (ajoutés aux fichiers du lot) :
- `src/composants/SiteHeader/SiteHeader.test.tsx`, « registre réel tout indisponible » : construire le registre tout
  indisponible dans le test (`sans(...toutes les clés)`, passé en `pages`), mêmes assertions ; ajouter « le registre
  réel montre Actualités » (`/actualites` présent, ni recherche ni compte).
- `src/composants/SiteHeader/navigation.test.ts`, « ne modifie pas le registre réel » : comparer `PAGES` à un
  `structuredClone` pris avant l'appel de `toutesDisponibles`.

- [ ] **Étape 1** : tests, vus en échec : `navigation.test.ts` : `seules les actualités sont livrées`
  (clés disponibles = `['actualites']`) ; `navigation.spec.ts` : `Actualités est dans l'en-tête et mène à sa page`
  (FR et EN ; à moins de 1280 px, ouvrir le menu après `attendreHydratation`), `aria-current="page"` sur place.
- [ ] **Étape 2** : modifier registre et `adresses.json`, adapter les deux tests autorisés.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/config apps/web/src/composants/SiteHeader apps/web/src/composants/SiteFooter apps/web/src/app"`
  vert ; `make e2e ARGS="tests/navigation.spec.ts tests/habillage.spec.ts"` vert ; cocher ; commit. Le parcours
  « aucun lien affiché ne mène ailleurs qu'en 200 » tient dans le délai existant.

### Tâche 6 : tests navigateur de la page et poids

**Fichiers** : créer `e2e/tests/actualites.spec.ts`, `poids/actualites.json`.

**Interfaces** : consomme les données de `make e2e-fixtures` (≥ 20 articles, 6 en vedette, article 30a « La sélection
Tekken… »). Aucun test ne fige un titre, un slug ou un total. `poids/actualites.json` :
`{ "chemin": "/actualites", "type": "standard" }` (pas de budget `images` : le § 9 n'en fixe que pour l'accueil).

- [ ] **Étape 1** : tests, chacun vu en échec en cassant le comportement visé (ou avant correction) :
  - pour `/actualites` et `/en/actualites` : `200, accessible, sans débordement` + capture
    `resultats/captures/actualites-<langue>-<largeur>.png`.
  - `mise en page` : sous 768, cartes en ligne visibles, champ de recherche sous les filtres ; 2 colonnes à 768,
    3 à partir de 1024 (positions des cartes) ; contenu ≤ 1440 px à 1920.
  - `un filtre change la liste sans recharger` : marque posée sur `window`, clic « Institution » après
    `attendreHydratation`, URL `?categorie=institution`, marque intacte, grande image disparue, `aria-current`, toutes
    les catégories affichées = « Institution ».
  - `recherche combinée au filtre` : filtre « Sélection nationale », saisir `selection`, URL avec `categorie` et `q`,
    au moins un titre ou chapô contient « sélection », marque intacte, champ toujours focalisé.
  - `effacer vide le champ` : `?q=zzzzqx` montre l'état vide ; clic sur l'action → `/actualites`, champ vide ;
    puis retour arrière → champ de nouveau `zzzzqx`.
  - `pagination` : page 2 par « Page suivante » (à 375) ou « Page 2 » : d'autres titres qu'en page 1, pas de grande
    image ; le titre de la grande image de la page 1 n'est dans aucune page.
  - `paramètres invalides` : `?categorie=xx&page=9999&q=` et `?categorie=competition&page=9999` répondent 200, avec des
    articles, la dernière page marquée.
  - `indexation` : `meta[name=robots]` contient `noindex` avec `categorie` ou `q`, pas sur `/actualites` ni `?page=2`.
  - `aucun lien vers une fiche absente` : tout `a[href]` de `main` répond 200.
  - sans JavaScript : filtre, puis recherche (bouton), puis page suivante : URL et contenu corrects à chaque pas.
- [ ] **Étape 2** : `make e2e-fixtures`, `make e2e ARGS="tests/actualites.spec.ts"` verts aux cinq largeurs ; comparer les
  captures à 29a (1440) et 29b (375).
- [ ] **Étape 3** : `make poids` vert. En cas de dépassement, corriger `sizes`, préchargement ou scripts ; ne pas relever
  un plafond. Cocher ; commit.

### Tâche 7 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src"`.
- [ ] `make coverage-diff BASE=feature/accueil-actualites` : 100 % du code modifié.
- [ ] `make check-generated` et `make migrations-check` (aucun fichier généré ni migration dans ce lot).
- [ ] `make e2e-fixtures`, `make e2e` complet et `make poids`, avec le jeton e2e du superviseur.
- [ ] Périmètre :
  `make devteam-perimetre LOT=12-liste PLAN=docs/superpowers/plans/accueil-actualites/12-liste.md BASE=origin/feature/accueil-actualites` ;
  attendu : « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée, jamais le plan modifié pour la
  faire disparaître).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
