# Lot 10 — Textes officiels — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : livrer la page `/federation/textes` (total, recherche, filtre par famille, documents groupés,
téléchargement) et le composant `c-document-list`. Critère de réussite : un texte se trouve et se télécharge en moins
d'une minute sur un téléphone, **dans un vrai navigateur et à travers le proxy**.

**Architecture** : page serveur qui lit `?famille=` et `?q=`, appelle `GET /api/v1/federation/textes` par
`src/api/textes.ts` et passe le résultat à `DocumentList` (composant serveur). Filtres en liens, recherche par
`c-search-box` : tout fonctionne sans JavaScript. Les fichiers sont des liens `<a download>` vers `/media/…` ; c'est le
stockage (lot 4) qui force le téléchargement, le proxy n'est pas touché.

**Stack** : Next.js 16 (App Router), React 19, TypeScript, openapi-fetch, SCSS natif, Vitest, Playwright, axe.

**Spec** : `docs/superpowers/specs/2026-12-24-2b-federation.md`, § 4, 7, 11, 13 et 16 (« Organisation du travail » ;
elle fait autorité). Plan de la mission `federation`, lot 10-textes, sur 15 lots. Maquettes : écrans 24a et 24b
(`design/source/Federation.dc.html`, lignes 16 à 45 et 141 à 150 ; `design/screens/L4-federation/Federation.jpg`).

## Exécution

- **Mission** : `federation` · **Issue** : à créer
- **Branche** : `feature/federation-10-textes` · **Base** : `feature/federation` · **Profil** : complet
- **Dépendances** : `2-outils-web` et `4-textes-api` fusionnés dans la base.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- Un commit par tâche autorisé sur la branche du lot : Conventional Commits en français, une ligne, sans numéro
  d'issue, sans trailer, jamais de co-auteur IA. Jamais de `--force` ni de `--no-verify`.

## Avancement

Statut : ✅ fait (suite e2e complète jouée par la CI de la PR)

- [x] **Tâche 1** Preuve du téléchargement à travers le proxy · `feature/federation-10-textes`
- [x] **Tâche 2** Lecture des textes dans l'API
- [x] **Tâche 3** `c-document-list`, ses textes, sa démonstration et sa fiche
- [x] **Tâche 4** Page `/federation/textes` et poids
- [x] **Tâche 5** Tests navigateur de la page
- [x] **Tâche 6** Vérification du lot

> Reprise : (vide)

## Fichiers du lot (exclusifs)

- `apps/web/src/app/[langue]/(site)/federation/textes/**` [nouveau]
- `apps/web/src/api/textes*.ts` [nouveau]
- `apps/web/src/i18n/dictionnaires/textes.*` [nouveau]
- `apps/web/e2e/tests/textes.spec.ts` [nouveau]
- `apps/web/poids/textes.json` [nouveau]
- `apps/web/src/composants/DocumentList/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-document-list/**` [nouveau]
- `apps/web/e2e/tests/demo/c-document-list.spec.ts` [nouveau]
- `docs/composants/c-document-list.md` [nouveau]
- `docs/superpowers/plans/federation/10-textes.md` (ce plan : Avancement)

## Fichiers en lecture seule

Tout le reste, en particulier : `apps/web/src/composants/{SearchBox,CategoryFilter,Breadcrumb,EmptyState,ErrorState,LangNotice,FilterChips,Demo}/**`,
`apps/web/src/api/{client,schema.d}.ts`, `apps/web/src/{styles/**,fiches/**,proxy.ts,config/**}`,
`apps/web/src/i18n/{langues,dictionnaire,formats,metadonnees}.ts`, `apps/web/src/i18n/dictionnaires/habillage.*`,
`apps/web/e2e/outils/**`, `apps/api/**`, `docker/Caddyfile`, `compose*.yml`, `scripts/**`.

Besoin d'y toucher (token manquant compris) → **s'arrêter et le signaler dans l'issue**.

## Contraintes globales

- **Ouverture des pages** : aucun test, unitaire ou navigateur, ne suppose qu'une page est fermée dans le registre réel ; il pose
  l'état voulu et le restaure. Le lot 15 ouvre tout sans pouvoir modifier ces tests.
- Test écrit d'abord, vu en échec, puis code. 100 % du code modifié couvert, démonstrations comprises (`page.test.tsx`).
- Pas de mock de la base ni de l'ORM ; côté site, une vraie fausse API HTTP (`node:http`), comme
  `apps/web/src/api/actualites.test.ts`. Ni `retry`, ni attente fixe. Ne pas changer le code de production pour faire
  passer un mauvais test : le signaler.
- Aucun framework CSS ; valeurs de style tirées des tokens seuls ; BEM ; mobile d'abord (375 px, puis `mq()`).
- Composants serveur ; aucun texte en dur dans un composant ; prévoir 30 % de longueur en plus pour l'anglais.
- WCAG 2.1 AA ; contenu, liens et recherche utilisables sans JavaScript.
- `/federation/textes` n'est liée par aucun menu avant le lot 15 : les tests ouvrent son adresse directement. Ne pas
  toucher au registre de navigation.
- Dépôt public : aucune donnée réelle.

**Tokens attendus du lot 2** (à vérifier dans `_tokens.scss` avant la tâche 3 ; l'un d'eux absent → s'arrêter) :

| Token | Valeur | Usage |
|---|---|---|
| `$admin-sidebar` | `260px` | colonne des familles à partir de 1024 px |
| `$doc-icon-width` (map `base`, `md`) | `30px`, `36px` | tuile « PDF » / « XLSX » |
| `$doc-icon-height` (map `base`, `md`) | `38px`, `44px` | tuile « PDF » / « XLSX » |
| `$search-width-wide` | `560px` | largeur maximale de la recherche |

Un token de même valeur et de même rôle sous un autre nom convient.

## Points de revue

1. **Téléchargement** (§ 7) : prouvé par un clic réel et par une navigation sans attribut `download` ; en-tête
   `Content-Disposition: attachment`, nom lisible, contenu PDF, taille exacte ; la protection de `/media/` est intacte.
2. Critères du § 13 couverts par ce lot : conformité 375 et 1440 px, aucun débordement aux cinq largeurs en FR et EN ;
   section vide masquée et aucun lien vers une page absente ; filtre et recherche combinés avec et sans JavaScript ;
   « reglement » trouve « Règlement » ; `make poids` vert (type standard) ; axe A et AA sans erreur ; fiche et
   démonstration de `c-document-list`. Le refus des faux PDF et des macros est au lot 4.
3. Le compteur d'une famille ne change pas avec la recherche ; le total en tête suit filtre et recherche.
4. Format et taille sont dans le nom accessible de chaque lien.
5. Titre non traduit sous `/en` : `lang="fr"` sur ce titre et **une seule** mention par page.
6. `c-search-box` est repris sans modification. `c-category-filter` **ne l'est pas** : il n'a ni compteur distinct ni
   disposition verticale (écran 24a) ; `c-document-list` porte sa propre navigation des familles.

Pour toute UI : un test e2e **et** un contrôle visuel à 375, 768, 1024, 1440 et 1920 px.

---

### Tâche 1 : preuve du téléchargement à travers le proxy

Avant tout code de page. Caddy sert `/media/*` avec `Content-Security-Policy: …; sandbox` et **supprime la requête**
(`rewrite … {path}?`) : aucun paramètre S3 (`response-content-disposition`) ne passe. Le nom et le mode pièce jointe
doivent donc être portés par l'objet stocké, ce qui revient au lot 4.

**Fichiers :**
- Créer : `apps/web/e2e/tests/textes.spec.ts`

**Interfaces :**
- Consomme : `GET /api/v1/federation/textes` (lot 4, joint par le proxy sous `/api/`), les documents de démonstration.
- Produit : l'aide `documents(request, requete = ''): Promise<Textes>` du fichier de tests, réutilisée en tâche 5 (type
  local : le conteneur e2e ne voit pas `src/`).

- [ ] **Étape 1** : pile du lot lancée, `make e2e-fixtures`, puis écrire :
  - `'le stockage force le téléchargement sous un nom lisible'` : pour le premier document `PDF` **et** le premier
    `XLSX` de la réponse (les deux existent dans les données de démonstration), `adresse` commence par `/media/` ;
    `request.get(adresse)` répond 200 avec `content-disposition` conforme à
    `/^attachment; filename="?fbse-[a-z0-9-]+\.(pdf|xlsx)"?/`, `content-security-policy` contenant `sandbox`,
    `x-content-type-options: nosniff` ; corps de `taille` octets, commençant par `%PDF-` (PDF) ou `PK` (XLSX) ; pour le
    PDF, `content-type: application/pdf`.
  - `'le navigateur télécharge sans attribut download'` : sur `/`, `Promise.all([page.waitForEvent('download'),
    page.evaluate((a) => location.assign(a), adresse)])` ; `suggestedFilename()` conforme à
    `/^fbse-[a-z0-9-]+\.pdf$/` ; `page` reste sur `/` ; le fichier (`await download.path()`) commence par `%PDF-`.
  Ces deux contrôles sont nécessaires : le navigateur sans écran de Playwright télécharge un PDF même sans
  `Content-Disposition`, seul l'en-tête prouve le comportement d'un téléphone ou d'un ordinateur.
- [ ] **Étape 2** : `make e2e ARGS="tests/textes.spec.ts"` (jeton e2e). Attendu : vert aux cinq largeurs. **Si rouge**
  (en-tête absent, nom illisible, 403, 404) : ne contourner ni dans le site ni dans le proxy ; s'arrêter, rapport
  `BLOCKED` avec la réponse et ses en-têtes, à corriger au lot 4.
- [ ] **Étape 3** : commit `test(site): prouve le téléchargement des textes à travers le proxy`.

---

### Tâche 2 : lecture des textes dans l'API

**Fichiers :**
- Créer : `apps/web/src/api/textes.ts`
- Test : `apps/web/src/api/textes.test.ts`

**Interfaces** (modèle : `api/actualites.ts`) :

```ts
export type Famille = 'statuts' | 'reglement-interieur' | 'reglement-sportif' | 'reglement-disciplinaire'
  | 'politiques' | 'assemblees';
export type Document = { famille: Famille; titre: string; langue: Langue; version: string; adopte_le: string;
  format: 'PDF' | 'XLSX'; taille: number; langue_fichier: Langue; adresse: string };
export type Textes = { total: number; familles: { cle: Famille; total: number }[]; documents: Document[] };
export type CriteresTextes = { famille?: Famille; q?: string };
export function lireTextes(criteres: CriteresTextes, langue: Langue):
  Promise<{ etat: 'ok'; textes: Textes } | { etat: 'indisponible' }>;
```

Délai de 3 s (`AbortSignal.timeout`), journal `Textes indisponibles : /api/v1/federation/textes : …` sans la saisie.
Vérifier dans `schema.d.ts` le nom et le type des paramètres de l'opération.

- [ ] **Étape 1** : tests, vus en échec :
  - `'transmet famille, recherche et langue, sans les critères absents'` : avec les deux critères, requête `famille`,
    `q`, `langue=en` ; sans critère, exactement `/api/v1/federation/textes?langue=fr`.
  - `'rend les textes sans rien journaliser'`.
  - `'une réponse 500, un 200 vide ou en HTML donnent « indisponible », cause écrite sans la saisie'` (`test.each`).
  - `'API injoignable : « indisponible », sans la saisie dans la cause'`.
  - `'pas de réponse en trois secondes : « indisponible »'` (délai du test 10 s, durée mesurée > 2 900 ms).
  - `'le schéma généré respecte les contrats'` : affectation typée de
    `paths['/api/v1/federation/textes']['get']['responses'][200]['content']['application/json']` à `Textes`. Un écart
    casse `make typecheck` : ne pas assouplir le type, le signaler.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/api"`, `make typecheck` ; commit `feat(site): lit les textes officiels`.

---

### Tâche 3 : `c-document-list`, ses textes, sa démonstration et sa fiche

**Fichiers :**
- Créer : `apps/web/src/composants/DocumentList/{DocumentList.tsx,document-list.scss,taille.ts}`,
  `apps/web/src/i18n/dictionnaires/textes.{fr,en}.ts`,
  `apps/web/src/app/[langue]/(demo)/demo/composants/c-document-list/{page.tsx,textes.ts}`,
  `docs/composants/c-document-list.md`
- Test : `apps/web/src/composants/DocumentList/{DocumentList.test.tsx,taille.test.ts}`, `…/c-document-list/page.test.tsx`,
  `apps/web/e2e/tests/demo/c-document-list.spec.ts`

**Interfaces :**

```ts
// taille.ts : base 1000 ; en Ko entiers (1 au moins) sous 999 500 octets, sinon en Mo à une décimale au plus,
// par formaterNombre ; espace insécable avant l'unité (Ko / Mo, KB / MB)
export function formaterTaille(octets: number, langue: Langue): string;
export function DocumentList(p: { langue: Langue; chemin: string;            // sans préfixe de langue
  documents: Document[]; familles: Textes['familles']; famille?: Famille; q?: string }): ReactNode;
```

**Dictionnaire `textes`** (`en` typé `Traduction<typeof fr>`) :

| Clé | fr | en |
|---|---|---|
| `titre` | Textes officiels | Official documents |
| `description` | Les textes officiels de la Fédération Béninoise des Sports Électroniques. | The official documents of the Benin Esports Federation. |
| `federation` / `filAriane` | La Fédération / Fil d’Ariane | The Federation / Breadcrumb |
| `familles.statuts` | Statuts | Articles of association |
| `familles['reglement-interieur']` | Règlement intérieur | Internal rules |
| `familles['reglement-sportif']` | Règlement sportif et annexes | Competition rules and appendices |
| `familles['reglement-disciplinaire']` | Règlement disciplinaire | Disciplinary rules |
| `familles.politiques` / `familles.assemblees` | Politiques / Assemblées générales | Policies / General assemblies |
| `filtres` / `tous` | Familles de textes / Tous les textes | Document categories / All documents |
| `recherche.libelle` / `.bouton` | Rechercher un texte / Rechercher | Search documents / Search |
| `total(n)` | `n document` si n ≤ 1, sinon `n documents` | `1 document`, sinon `n documents` |
| `adopte` / `telecharger` | Adopté le / Télécharger | Adopted / Download |
| `langueFichier.fr` / `.en` | Fichier en français / Fichier en anglais | File in French / File in English |
| `vide.recherche(q)` | Aucun texte ne correspond à « q » | No document matches “q” |
| `vide.famille` | Aucun texte dans cette famille | No document in this category |
| `vide.explication` | Essayez « règlement », « statuts » ou « mineurs ». | Try “rules”, “policy” or “minors”. |
| `vide.action` | Effacer le filtre et la recherche | Clear filter and search |
| `aucun.titre` / `.explication` | Aucun texte publié pour le moment / Les textes de la fédération apparaîtront ici. | No documents published yet / The federation’s documents will appear here. |
| `panne.titre` / `.explication` | Textes indisponibles / Le service ne répond pas. Réessayez dans un instant. | Documents unavailable / The service is not responding. Please try again shortly. |

**Structure et comportement :**

- Racine `div.c-document-list`, dans cet ordre de lecture : recherche, `nav` des familles, résultats.
  `SearchBox` avec `action={localiser(langue, chemin)}`, `valeur={q}`, `caches={{ famille }}` si une famille est active.
- `nav.c-document-list__familles` (`aria-label` = `filtres`) : « Tous les textes » (somme des `familles[].total`) puis,
  dans l'ordre du dictionnaire, les familles de total > 0, plus la famille active même à 0. `next/link` avec
  `scroll={false}` et `prefetch={false}`, `aria-current="true"` sur l'actif. Chaque lien :
  `adresseAvec(chemin, { famille, q })` localisé ; il garde `q`. Compteur dans
  `span.c-document-list__compte`.
- Un `section` par famille présente dans `documents`, dans l'ordre du dictionnaire, `h2` = nom de la famille ;
  l'ordre des documents d'une famille est celui de l'API.
- Un document = **un seul lien** `a.c-document-list__lien` sur toute la ligne : `href={adresse}`, `download`,
  `hrefLang={langue_fichier}`. Balise `<a>`, pas `Link`. Enfants, dans l'ordre : tuile
  `span.c-document-list__format` (texte `PDF` ou `XLSX`) ; `span.__titre` (`lang="fr"` si `document.langue !== langue`) ;
  `span.__infos` contenant `__version` (`v2.0`, absent si `version` vide), `__date` (`adopte` + `<time
  dateTime={adopte_le}>` formaté par `formaterDate(new Date(adopte_le), langue)`), `__taille` (`formaterTaille`), et,
  **sous `/en` seulement**, `__langue` (`langueFichier[langue_fichier]`) ; `span.__action` : flèche `svg`
  `aria-hidden` et « Télécharger » (masqué à l'écran sous `lg`, toujours dans le nom du lien). La tuile reste lisible
  par les lecteurs d'écran : avec la taille, elle donne format et taille dans le nom du lien.
- Au moins un `document.langue !== langue` : **une** mention, `<LangNotice langue={langue} langueServie="fr" />`
  sans enfant, avant les groupes. Ne pas envelopper la liste : tout serait marqué `lang="fr"`.
- Aucun document : avec `q` ou `famille`, `EmptyState` (`vide.recherche(q)` si `q`, sinon `vide.famille`) avec l'action
  vers `localiser(langue, chemin)`. Sans critère : `EmptyState` `aucun`, **ni recherche ni familles**.

**Style** (`document-list.scss`, `@use 'abstracts' as *;`, `overflow-wrap: anywhere` à la racine) :

- Sous `lg` : recherche pleine largeur, filet `$color-line` ; familles en pastilles sur une rangée défilante, zone de
  `$tap-target`, pastille active `$color-ink` sur `$color-surface`, compteur affiché ; marge intérieure autour de la
  rangée pour l'anneau de focus (même principe que `category-filter.scss`). Lien de document en trois colonnes (tuile,
  titre et infos, action), `min-height: sp(16)`, filet bas `$color-line` ; infos séparées par « · » (`::before`).
- À partir de `lg` : grille `$admin-sidebar minmax(0, 1fr)`, écart `sp(12)` ; familles en colonne collante
  (`position: sticky; top: sp(4)`), libellé à gauche, compteur à droite. Recherche limitée à `$search-width-wide`
  (le `.c-search-box` est élargi depuis le parent : `.c-document-list .c-search-box`, sans toucher à son fichier).
- Colonnes alignées d'une famille à l'autre **sans largeur en dur** : le conteneur des groupes est une grille (tuile,
  titre `minmax(0,1fr)`, version, date, taille, action) ; section, liste, ligne et lien sont en
  `grid-template-columns: subgrid`, `.__infos` en `display: contents`. Une version absente laisse sa case vide
  (`grid-column` explicite par élément). La mention de langue passe sous le titre.
- `h2` : style `kicker`, couleur `$color-ink`, filet bas `1px solid $color-ink`. Tuile : `$doc-icon-width` ×
  `$doc-icon-height`, bordure `$color-line-strong`, `$radius-chip`, `$font-mono`, `type(meta)`. Infos :
  `$color-ink-3`, chiffres tabulaires.

**Démonstration** : quatre `Exemple` avec des données fixes (`chemin` = la démonstration, `adresse` =
`/partage/defaut.jpg`, fichier existant) : liste complète (deux familles, un XLSX, un document sans version) ; titre
très long non traduit ; recherche sans résultat ; aucun texte publié. La liste complète reflète `?famille=` dans
`famille` (pastille active) sans filtrer.

- [ ] **Étape 1** : tests, vus en échec.
  - `taille.test.ts` : `'écrit la taille en Ko puis en Mo'` (`test.each` : 500 → `1 Ko` ; 412 000 → `412 Ko` ;
    999 600 → `1 Mo` ; 1 100 000 → `1,1 Mo` ; en anglais `1.1 MB`, `412 KB`).
  - `DocumentList.test.tsx` (`renderToStaticMarkup`) : `'les familles gardent la recherche et montrent leur compteur'`
    (hrefs exacts, compteurs, somme sur « Tous les textes », un seul `aria-current`) ;
    `'une famille à zéro est masquée, sauf si elle est active'` ; `'la recherche garde la famille'` (champ caché
    `famille`, aucun champ caché sans famille) ; `'les groupes suivent l’ordre des familles et gardent l’ordre de
    l’API'` ; `'chaque document est un lien à télécharger qui dit format et taille'` (`href`, `download`, `hrefLang`,
    texte du lien contenant `PDF` et `412 Ko`, `<time dateTime="2025-03-14">`) ; `'une version vide n’est pas écrite'` ;
    `'la langue du fichier n’est indiquée que sous /en'` ; `'des titres non traduits : lang="fr" sur eux et une seule
    mention'` (deux documents `fr` sous `/en`, un traduit sans `lang`) ; `'aucun résultat avec critère : état vide et
    effacement'` (les deux titres) ; `'aucun texte publié : ni recherche ni familles'`.
  - `page.test.tsx` de la démonstration, sur le modèle de celui de `c-search-box` : FR et EN, `?famille=`, métadonnées
    non indexées, langue inconnue en 404.
- [ ] **Étape 2** : implémenter composant, dictionnaires, démonstration.
- [ ] **Étape 3** : écrire `c-document-list.spec.ts` : `'conforme en FR et EN'` (`verifierDemo`) ; `'les familles et les
  lignes offrent 44 px'` (`zonesTropPetites`) ; `'à partir de 1024 px, familles à gauche et actions alignées d’une
  famille à l’autre'` (boîtes : `nav.x + nav.width <= groupes.x` ; même `x` pour tous les `__action` du premier
  exemple) ; `'sous 1024 px, familles sur une rangée au-dessus de la liste'`. Puis
  `make e2e ARGS="tests/demo/c-document-list.spec.ts"` et **regarder les captures** des cinq largeurs contre 24a et 24b.
- [ ] **Étape 4** : fiche (rôle, code, pages, lot, signature, comportements ci-dessus, pourquoi pas
  `c-category-filter`) ; `make test-cible T="apps/web/src/composants/DocumentList apps/web/src/app"` ; commit
  `feat(site): ajoute c-document-list`.

---

### Tâche 4 : page `/federation/textes` et poids

**Fichiers :**
- Créer : `apps/web/src/app/[langue]/(site)/federation/textes/{page.tsx,criteres.ts,textes.scss}`,
  `apps/web/poids/textes.json`
- Test : `…/federation/textes/{page.test.tsx,criteres.test.ts}`

**Interfaces :**
- Consomme : `lireTextes`, `DocumentList`, `Breadcrumb`, `ErrorState`, `metadonnees`, `adresseDisponible`.
- Produit : `lireCriteres(parametres: Parametres): CriteresTextes` ; `famille` inconnue ignorée ; `q` normalisée comme
  dans `actualites/criteres.ts` (nul retiré, espaces, 100 caractères entiers).

**Page** (`main.p-textes` > `.l-container`) : fil d'Ariane « La Fédération (lien `adresseDisponible('federation',
langue)`) / Textes officiels » ; `h1` et, sur la même ligne de base, `p.p-textes__total` = `total(textes.total)` ;
`p.u-sr-only[role=status]` toujours présent, rempli du total seulement avec un critère ; `DocumentList` avec
`chemin="/federation/textes"`. Panne : `<meta name="robots" content="noindex" />` et `ErrorState` avec
`parametres={{ famille, q }}`, sans total ni liste. `generateMetadata` : titre, description, canonique
`adresseAvec(chemin, { famille, q })`, `indexer: false` avec un critère, **sans appel à l'API**.
`poids/textes.json` : `{ "chemin": "/federation/textes", "type": "standard" }`.

- [ ] **Étape 1** : tests, vus en échec (fausse API, modèle `actualites/page.test.tsx`) :
  - `criteres.test.ts` : `'une famille inconnue et une recherche vide sont ignorées'` ; `'la recherche est coupée à
    100 caractères entiers, sans caractère nul'`.
  - `page.test.tsx` : `'transmet à l’API les critères normalisés et la langue'` ; `'montre le total de l’API'` (FR et
    EN) ; `'annonce le total seulement avec un critère'` ; `'le fil d’Ariane ne lie La Fédération que si la page est
    disponible'` (bascule `PAGES.federation.disponible`, remis après) ; `'panne : erreur, Réessayer vers la même
    recherche, non indexée'` ; `'indexée sans critère, canonique /federation/textes, hreflang'` et `'non indexée avec
    famille ou recherche'`, sans aucune demande à l'API ; `'une langue inconnue répond 404'` ; `'le proxy lit l’état
    de la page'` : `cibleFiche('/federation/textes')` vaut `{ api: '/api/v1/etats/federation/textes' }` (registre du
    lot 2, lecture seule : un écart se signale).
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/web/src"`, `make poids` (vert ; un dépassement se corrige, aucun plafond
  relevé) ; commit `feat(site): ajoute la page des textes officiels`.

---

### Tâche 5 : tests navigateur de la page

**Fichiers :**
- Modifier : `apps/web/e2e/tests/textes.spec.ts`

**Interfaces :**
- Consomme : la page, `documents()` (tâche 1), `verifierAccessibilite`, `attendreHydratation`, `zonesTropPetites`.

Aucun total ni titre figé hors les mots « Règlement » des données de démonstration : les comptes viennent de l'API.

- [ ] **Étape 1** : ajouter, et voir passer (une anomalie se corrige dans la page ou le composant, d'abord reproduite
  par le test) :
  - `'<adresse> : 200, accessible, sans débordement'` pour `/federation/textes` et `/en/federation/textes` : `lang`,
    axe, débordement 0, une ligne par document de l'API, capture `textes-<langue>-<largeur>.png`.
  - `'un clic télécharge le texte, sous son nom lisible'` : cliquer le premier lien ; événement `download`,
    `suggestedFilename()` conforme à `/^fbse-[a-z0-9-]+\.(pdf|xlsx)$/`, contenu identique en taille à l'API, URL de la
    page inchangée.
  - `'un filtre change la liste sans recharger'` (marque sur `window`) : URL `?famille=statuts`, un seul `h2`,
    total en tête égal à celui de l'API pour ce filtre, compteurs des familles inchangés.
  - `'« reglement » trouve « Règlement »'` : saisir, Entrée ; chaque titre affiché contient « règlement » (casse
    ignorée), au moins un ; compteurs inchangés ; puis filtre `reglement-interieur` : URL avec `famille` et `q`.
  - `'aucun résultat : état vide, puis effacer'` : `?q=zzzzqx` ; aucun lien de document ; l'action ramène à la liste
    entière et vide le champ.
  - `'paramètres inconnus ignorés'` : `?famille=xx&q=` répond 200 avec la liste entière.
  - `'aucun lien vers une page absente'` : statut 200 de chaque `main a[href]`, téléchargements compris.
  - `'la route d’état répond 204'` : `/api/v1/etats/federation/textes`.
  - `describe('sans JavaScript')` : filtre, puis recherche par le bouton (les deux critères dans l'URL), puis clic de
    téléchargement réussi.
- [ ] **Étape 2** : `make e2e ARGS="tests/textes.spec.ts"` (jeton e2e) ; regarder les captures des cinq largeurs en FR
  et EN contre 24a et 24b (écarts admis : Rajdhani en capitales, « Télécharger » dans la ligne, loupe à droite, date au
  format commun).
- [ ] **Étape 3** : commit `test(site): couvre la page des textes officiels`.

---

### Tâche 6 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] Tests ciblés du lot :
  `make test-cible T="apps/web/src/api apps/web/src/composants/DocumentList apps/web/src/app"`.
- [ ] `make coverage-diff BASE=feature/federation` : 100 % du code modifié (pas en même temps que `test-cible`).
- [ ] `make check-generated` vert (aucun fichier généré modifié par ce lot) ; `make migrations-check` : sans objet.
- [ ] `make e2e-fixtures`, puis `make e2e` complet, avec le jeton e2e du superviseur ; `make poids` vert.
- [ ] Périmètre : `make devteam-perimetre LOT=10-textes PLAN=docs/superpowers/plans/federation/10-textes.md
  BASE=origin/feature/federation` ; attendu : « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée,
  jamais le plan modifié pour la faire disparaître).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
