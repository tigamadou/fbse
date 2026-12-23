# Socle des Fondations — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : livrer ce dont les dix autres lots dépendent : tokens et graisses, adresses FR / EN, formats, registre de navigation, configuration du site, modèle de démonstration et `c-button`.

**Architecture** : `src/proxy.ts` réécrit les adresses sans préfixe vers `app/[langue]/`, qui porte le seul layout racine. Les valeurs d'environnement sont lues à chaque requête. Les démonstrations partagent une porte unique, fermée hors `FBSE_ENV=local`.

**Stack** : Next.js 16.5.3 (App Router), React 19, TypeScript strict, SCSS natif, Vitest, Playwright + axe. Aucune dépendance ajoutée.

**Spec** : `docs/superpowers/specs/2026-12-23-1-fondations.md` (section « Organisation du travail », § 13 ; elle fait autorité). Plan de la mission `fondations`, lot 1 sur 11.

## Exécution

- **Mission** : `fondations` · **Issue** : à créer
- **Branche** : `feature/fondations-1-socle` · **Base** : `feature/fondations` · **Profil** : complet
- **Dépendances** : aucune (tous les autres lots dépendent de celui-ci).
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne, au format
  Conventional Commits en français, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon,
  aucun commit sans demande explicite. Jamais de commit sur la branche d'intégration ni sur une branche protégée,
  jamais de `--force`, jamais de `--no-verify`.

## Avancement

Statut : 🟡 en cours · Prochaine tâche : 3

- [x] **Tâche 1** Tokens et graisses · `feature/fondations-1-socle`
- [x] **Tâche 2** Langues, dictionnaires, formats
- [ ] **Tâche 3** Configuration du site, registre de navigation, variables compose
- [ ] **Tâche 4** Adresses : métadonnées, proxy, déplacement de la page provisoire
- [ ] **Tâche 5** `c-button`
- [ ] **Tâche 6** Modèle de démonstration, porte de production, démonstration de `c-button`
- [ ] **Tâche 7** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours
de tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la prochaine
étape.

## Fichiers du lot (exclusifs)

- `apps/web/src/styles/**`
- `apps/web/public/fonts/**`
- `apps/web/src/proxy.ts` [nouveau]
- `apps/web/src/proxy.test.ts` [nouveau]
- `apps/web/src/i18n/*.ts` [nouveau]
- `apps/web/src/i18n/dictionnaires/commun.*` [nouveau]
- `apps/web/src/i18n/dictionnaires/demo.*` [nouveau]
- `apps/web/src/config/**` [nouveau]
- `apps/web/src/app/layout.tsx` (déplacé)
- `apps/web/src/app/page.tsx` (déplacé)
- `apps/web/src/app/page.test.tsx` (déplacé)
- `apps/web/src/app/page.scss` (déplacé)
- `apps/web/src/app/globals.scss`
- `apps/web/src/app/[langue]/layout.tsx` [nouveau]
- `apps/web/src/app/[langue]/(site)/page.tsx` (page provisoire)
- `apps/web/src/app/[langue]/(site)/page.test.tsx`
- `apps/web/src/app/[langue]/(site)/page.scss`
- `apps/web/src/app/[langue]/(demo)/demo/layout.tsx` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/layout.test.tsx` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/page.tsx` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/page.test.tsx` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-button/**` [nouveau]
- `apps/web/src/composants/Demo/**` [nouveau]
- `apps/web/src/composants/Button/**` [nouveau]
- `apps/web/next.config.ts` (aucun changement prévu)
- `apps/web/e2e/outils/**`
- `apps/web/e2e/tests/accueil.spec.ts`
- `apps/web/e2e/tests/langues.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-button.spec.ts` [nouveau]
- `docs/composants/c-button.md` [nouveau]
- `docs/composants/c-demo.md` [nouveau]
- `compose.apps.yml` (variables du § 13 seulement, voir tâche 3)
- `Makefile` (services lancés par `make up`, tâche 3)
- `make/standard.mk` (cible `e2e` seulement, tâche 3)
- `docs/superpowers/plans/fondations/1-socle.md` (ce plan : Avancement)

## Fichiers en lecture seule

`apps/web/src/composants/EtatApi/**`, `apps/web/src/api/**`, `apps/web/package.json`, `apps/web/package-lock.json`, `apps/web/e2e/package*.json`, `apps/web/e2e/playwright.config.ts`, `apps/api/**`, `docker/**`, `make/devteam*.mk`, `.github/**`, `design/**`.

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue** (jamais de modification de ces fichiers depuis ce lot).

## Contraintes globales

- Test écrit d'abord, vu en échec. Aucun mock de la base ni de l'ORM ; fabriques pour les données ; ne jamais modifier le code de production pour faire passer un mauvais test (s'arrêter et le signaler) ; 100 % du code modifié couvert ; ni `retry` ni attente fixe ; commandes `make` seulement (et `docker` là où ce plan le donne).
- Les contrats « Produits par `1-socle` » du § 13 sont repris **à l'identique** : noms et signatures.
- SCSS natif, `@use`, BEM, mobile d'abord ; aucune valeur de style hors `_tokens.scss` ; composants serveur (aucun `'use client'` dans ce lot) ; aucun texte en dur dans un composant.
- Vitest : le conteneur `web` définit `FBSE_ENV` et `SITE_URL`. Un test qui en dépend les fixe avec `vi.stubEnv` (ou les supprime) et appelle `vi.unstubAllEnvs()` après.
- **Next.js n'a pas été vérifié à la rédaction** (`node_modules` est vide sur l'hôte). Avant la tâche 4, lire les types et la documentation embarquée dans le conteneur, après `make up` :
  `. ./.agent.env && docker compose -p fbse-ag-$AGENT_LOT -f compose.apps.yml -f compose.agent.yml run --rm -T --no-deps web sh -c 'ls node_modules/next/dist/docs; grep -rn "NextProxy\|ProxyConfig" node_modules/next/dist/server/web/types.d.ts'`
  Attendu (à vérifier) : fichier `src/proxy.ts` à côté de `app/`, export nommé `proxy(request: NextRequest): NextResponse`, `export const config = { matcher: string[] }`, imports depuis `next/server`.

## Points de revue

1. Contrats du § 13 identiques ; les valeurs de `ClePage` et `Rubrique` (tâche 3) sont celles consommées par le lot 2.
2. Porte des démonstrations : fermée sans `FBSE_ENV`, lue à l'exécution (preuve : même compilation, deux réponses, tâche 7).
3. Redirection `/fr/…` : paramètres conservés, `Location` sur le même hôte ; aucun fichier à extension réécrit.
4. `compose.apps.yml` : le diff ne contient que les trois lignes de variables de la tâche 3.
5. Graisses : Geist 400/500/700, Rajdhani 600/700 ; aucun fichier orphelin dans `public/fonts/`.
6. Critères du § 11 servis par ce lot : `lang`, canonique, `hreflang` ; clé absente qui casse `make typecheck` ; `/demo/…` en 404 en production ; page de démonstration, fiche et états de `c-button`, sans erreur axe aux cinq largeurs ; 100 % couvert ; `ci-ok`. (FR / EN cliquable : lot 2.)

Pour toute UI : un test e2e **et** un contrôle visuel à 375, 768, 1024, 1440 et 1920 px.

---

### Tâche 1 : tokens et graisses

**Fichiers :**
- Créer : `apps/web/src/styles/tokens.test.ts`, `apps/web/src/styles/fonts.test.ts`
- Modifier : `styles/abstracts/_tokens.scss`, `styles/base/_fonts.scss`, `styles/base/_root.scss`
- Supprimer : `public/fonts/Geist-SemiBold.woff2`, `public/fonts/Rajdhani-500.woff2`, `public/fonts/Rajdhani-500-ext.woff2`

**Interfaces :** produit les tokens ci-dessous ; `@include mq(nav)`.

| Token ajouté | Valeur | Source |
|---|---|---|
| `$color-field-border` | `#8a8a8a` | § 3 (bordure des champs, 3:1) |
| `$color-action-hover` | `#333333` | `Design System.dc.html` § 05, principal au survol ; § 5 |
| `$color-line-strong` | `#c8c8c8` | planche § 05 (tertiaire survol, texte désactivé), § 08 (vide) |
| `$color-surface-neutral` | `#f0f0f0` | fond « À venir » (`Tournois.dc.html`), avatars et tertiaire désactivé (planche) |
| `$color-status-soon-bg` | `$color-surface-neutral` | planche `chips`, `Accueil.dc.html` ; § 5 |
| `$color-status-cancelled-bg` | `$color-surface-alt` (`#f7f7f7`) | planche `chips` « Annulé » ; § 5 |
| `$color-dark-line-strong` | `#3a3a3a` | `SiteFooter.dc.html` (réseaux, FR / EN) |
| `$color-overlay` | `rgb(20 20 20 / 55%)` | voile de modale, `Communautés.dc.html` |
| `$shadow-dialog` | `0 8px 32px rgb(0 0 0 / 12%)` | `Tournoi.dc.html` 2c, planche § 04 « modales seules » |
| `$radius-sheet` | `14px` | `Tournoi.dc.html` 2d (`14px 14px 0 0`) |
| `$dialog-width` | `480px` | `Tournoi.dc.html` 2c |
| `$control-sm` / `$control-md` / `$control-lg` | `40px` / `44px` / `48px` | § 5 `c-button` |
| `$tap-target` | `44px` | § 5 (zone tactile) |
| `$tracking-button` | `0.05em` | `.tc-btn`, `Accueil.dc.html` |
| `'button'` dans `$type-scale` | mobile 15px, desktop 15px, lh 1 | `.tc-btn` |
| `'field'` dans `$type-scale` | mobile 16px, desktop 16px, lh 1.4 | § 5 `c-field` (iOS ne zoome pas) ; lots 5 et 9 |
| `'logo-compact'`, `'logo'`, `'logo-pied'` dans `$type-scale` | 26px, 30px, 34px (mobile = desktop), lh 1 | `SiteHeader.dc.html`, `SiteFooter.dc.html` ; lot 2 |
| `$avatar-xs` / `$avatar-sm` / `$avatar-md` / `$avatar-lg` | `28px` / `36px` / `52px` / `64px` | planche § 06 à 08 (tableau, squelette, cartes, podium) |
| `$focus-ring-on-dark` | `2px solid $color-on-dark` | § 5 (anneau blanc sur fond sombre) |
| `'nav'` dans `$breakpoints` | `1280px`, entre `lg` et `xl` | § 4 ; § 5 |

`$radius-card` (10px) et `$color-ink-3/4` existent déjà : ne pas les changer. Garder `$weight-semibold` (600), commenté « Rajdhani seulement » : les onglets du lot 6 l'emploient. Dans `_root.scss`, `--header-h` passe à `$header-height` à `mq(nav)` et non plus `mq(lg)`. Dans `_fonts.scss` : Geist `(400, 500, 700)`, Rajdhani `(600, 700)`, `unicode-range` inchangés.

- [ ] **Étape 1** : écrire les tests (compilation avec le paquet `sass`, `compileString` et `loadPaths: [src/styles]`), les voir échouer.
  - `tokens.test.ts` : « expose les tokens du § 5 avec leurs valeurs » (une règle témoin par token du tableau, CSS comparé à la valeur) ; « mq(nav) produit une media query à 1280px » ; « la bordure de champ contraste à 3:1 au moins sur blanc » (rapport calculé depuis la valeur compilée).
  - `fonts.test.ts` : « ne déclare que les graisses permises » (ensemble famille/graisse = Geist 400, 500, 700 ; Rajdhani 600, 700) ; « chaque police déclarée existe et aucun fichier woff2 n'est orphelin » ; « les polices hors “ext” tiennent sous 170 000 octets » (aujourd'hui : 169 772 après retrait).
- [ ] **Étape 2** : implémenter, supprimer les trois fichiers.
- [ ] **Étape 3** : `make test-cible T=apps/web/src/styles` et `make lint` verts ; commit `feat: ajoute les tokens du socle et limite les graisses`.

### Tâche 2 : langues, dictionnaires, formats

**Fichiers :** créer `src/i18n/{langues,dictionnaire,formats}.ts` et leurs `.test.ts`, `src/i18n/dictionnaires/{commun,demo}.{fr,en}.ts`.

**Interfaces** (dans `apps/web/src/`) :

```ts
// i18n/langues.ts
export const LANGUES = ['fr', 'en'] as const;
export type Langue = (typeof LANGUES)[number];
export const LANGUE_DEFAUT: Langue;                                  // 'fr'
export function estLangue(valeur: string): valeur is Langue;
export function localiser(langue: Langue, chemin: string): string;   // ('en', '/contact?a=1') → '/en/contact?a=1'
export function decomposer(chemin: string): { langue: Langue; chemin: string };  // '/contact' et '/fr/contact' → fr, '/contact'
// i18n/dictionnaire.ts
export type Traduction<T>;                                           // mêmes clés, clé absente = erreur de type
export function choisir<T>(langue: Langue, textes: { fr: T; en: Traduction<T> }): Traduction<T>;
// i18n/formats.ts ; fuseau Africa/Porto-Novo
export function formaterDate(date: Date, langue: Langue): string;
export function formaterHeure(date: Date, langue: Langue): string;
export function formaterNombre(nombre: number, langue: Langue): string;
```

- `Traduction<T>` : toute chaîne (même littérale) devient `string`, une fonction garde ses paramètres, un objet garde toutes ses clés, récursivement.
- `commun` : `description` (« Fédération Béninoise des Sports Électroniques » / « Benin Esports Federation »). `demo` : `titreListe` (« Composants » / « Components »), `retourListe`, et `bouton` avec les titres d'exemples et libellés de la tâche 6.
- Formats : `fr-FR` et `en-GB`, `timeZone: 'Africa/Porto-Novo'`, 24 heures. Heure française composée avec `formatToParts`, heure sans zéro initial et espaces insécables U+00A0.

- [ ] **Étape 1** : tests, vus en échec.
  - `estLangue` : vrai pour `fr`, `en` ; faux pour `de`, `FR`, chaîne vide.
  - `localiser` : `('fr','/contact')` → `/contact` ; `('en','/')` → `/en` ; `('en','/?a=1')` → `/en?a=1` ; `('en','/contact?a=1')` → `/en/contact?a=1` ; ancre `#x` conservée.
  - `decomposer` : `/contact`, `/fr/contact` → `{fr,'/contact'}` ; `/en`, `/fr` → chemin `/` ; `/en/contact?a=1` garde `?a=1` ; `/english` reste `{fr,'/english'}` ; `/fr?a=1` → `/?a=1`.
  - `choisir` : rend le bon objet par langue ; une ligne `// @ts-expect-error` sur un `en` auquel manque une clé imbriquée (elle fait échouer `make typecheck` si le type cesse de protéger) ; « les dictionnaires commun et demo ont les mêmes clés en fr et en ».
  - Formats : `2026-10-09T23:30:00Z` → `sam. 10 oct. 2026` (changement de jour) ; `2026-10-10T09:00:00Z` → `10\u00a0h\u00a000` / `10:00` ; `08:05Z` → `9\u00a0h\u00a005` / `09:05` ; `1284` → `1\u202f284` / `1,284` ; anglais `Sat, 10 Oct 2026` (ponctuation dépendante d'ICU : à confirmer au premier passage, puis figer).
- [ ] **Étape 2** : implémenter. Les `.en.ts` sont typés `Traduction<typeof fr>` (`export default`).
- [ ] **Étape 3** : `make test-cible T=apps/web/src/i18n` et `make typecheck` verts ; commit `feat: ajoute les langues, les dictionnaires et les formats`.

### Tâche 3 : configuration du site, registre de navigation, variables compose

**Fichiers :** créer `src/config/{site,navigation}.ts` et leurs tests ; modifier `compose.apps.yml` (racine).

**Interfaces :**

```ts
// config/navigation.ts
export type ClePage = 'tournois' | 'calendrier' | 'circuits' | 'resultats' | 'classements' | 'jeux' | 'joueurs' | 'teams'
  | 'lieux' | 'communautes' | 'federation' | 'bureau' | 'textes' | 'selections' | 'partenaires' | 'contact' | 'actualites'
  | 'mentions-legales' | 'cgu' | 'confidentialite' | 'protection-des-mineurs' | 'connexion' | 'inscription' | 'compte' | 'recherche';
export type Rubrique = 'competitions' | 'base' | 'federation' | 'actualites' | 'legal';
export type Page = { cle: ClePage; chemin: string; rubrique: Rubrique | null; disponible: boolean };
export const PAGES: Record<ClePage, Page>;
export const NAVIGATION: ClePage[]; export const PIED: { rubrique: Rubrique; pages: ClePage[] }[];
// config/site.ts ; lit SITE_URL et FBSE_ENV, à chaque requête
export function adresseSite(): string;                               // sans barre finale
export function estProduction(): boolean;                            // vrai si FBSE_ENV est absente
export const SITE: { reseaux: { cle: string; nom: string; sigle: string; adresse: string | null }[] };
```

- Chemins : tableau du § 4, `disponible: false` partout. Rubriques = lignes de ce tableau ; `connexion`, `inscription`, `compte`, `recherche` → `null`. Chemins : `/tournois`, …, `bureau` → `/federation/bureau`, `textes` → `/federation/textes`, les autres `/<cle>`.
- Le registre ne porte pas de libellé (contrat) : le lot 2 les met dans `habillage.*`, indexés par `ClePage` et `Rubrique`.
- `NAVIGATION` (`SiteHeader.dc.html`) : `tournois` (libellé « Compétitions »), `jeux`, `joueurs`, `teams`, `communautes`, `federation`, `actualites`.
- `PIED` (`SiteFooter.dc.html`, cet ordre) : `federation` : federation, bureau, textes, contact ; `competitions` : tournois, circuits, calendrier, classements ; `base` : joueurs, teams, lieux, communautes, jeux ; `legal` : mentions-legales, cgu, confidentialite, protection-des-mineurs.
- `estProduction()` : `process.env.FBSE_ENV !== 'local'` (même règle que `LOCAL` dans `apps/api/config/settings.py`). `adresseSite()` : `SITE_URL` sans `/` final ; absente → `Error("Variable d'environnement SITE_URL absente")`.
- `SITE.reseaux` : `facebook`/Facebook/FB, `x`/X/X, `instagram`/Instagram/IG, `tiktok`/TikTok/TT, `adresse: null`.

- [ ] **Étape 1** : tests, vus en échec.
  - « estProduction est vrai sans FBSE_ENV, vrai pour production, faux pour local » ; « la valeur est relue à chaque appel » (deux `stubEnv` successifs sans réimport).
  - « adresseSite retire la barre finale » ; « échoue sans SITE_URL ».
  - « le registre suit les adresses du § 4 » (table clé → chemin, écrite dans le test) ; « chaque clé de NAVIGATION et PIED existe dans PAGES, sans doublon » ; « toute page disponible a un fichier `page.tsx` sous `app/[langue]/(site)<chemin>` » (fonction d'aide du test, elle-même vérifiée : vraie pour `/`, fausse pour `/absente`).
  - « aucun réseau sans adresse n'en invente une » (`adresse === null` pour les quatre).
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3 (compose, action à risque autorisée par exception)** : vérifier que l'exception figure dans l'issue ou le brief. Sinon **s'arrêter**, issue `etat:bloque`. Ajouter exactement, sans rien d'autre toucher :
  - `x-api.environment` (hérité par `api` et `worker`) : `SITE_URL: http://localhost:${AGENT_PORT:-3400}`
  - `services.web.environment` : `FBSE_ENV: local` et `SITE_URL: http://localhost:${AGENT_PORT:-3400}`

  Contrôler avec `git diff compose.apps.yml` (trois lignes ajoutées dans le fichier, qui donnent les variables aux trois services), puis `make up` : pile saine.
- [ ] **Étape 4** : `make test-cible T=apps/web/src/config` vert ; commit `feat: ajoute le registre de navigation et la configuration du site`.
- [ ] **Étape 5 (outils, utile à tous les lots)** : deux corrections, puis commit `fix: adapte make up au profil du lot et reconstruit l'image e2e`.
  - `Makefile` : quand `AGENT_PROFIL` (lu dans `.agent.env`) vaut `web`, `SERVICES_APPS` vaut `web proxy`, comme `DEVTEAM_SERVICES_web` dans `devteam.agent.conf` ; sinon rien ne change. Contrôle : `make -n up AGENT_LOT=essai AGENT_PROFIL=web` ne nomme ni `api` ni `worker` ; sans ces variables, les quatre services sont nommés.
  - `make/standard.mk` : la cible `e2e` emploie `run --build --rm …`, pour que l'image suive `apps/web/e2e/package.json` (le lot 8 y ajoute un lecteur de QR). Contrôle : `make -n e2e` montre `--build`, puis `make e2e ARGS="tests/accueil.spec.ts"` passe.

### Tâche 4 : adresses, métadonnées et page provisoire

**Fichiers :**
- Créer : `src/i18n/metadonnees.ts` (+ test), `src/proxy.ts` (+ `src/proxy.test.ts`), `src/app/[langue]/layout.tsx`, `e2e/tests/langues.spec.ts`
- Déplacer (`git mv`) : `app/page.{tsx,test.tsx,scss}` → `app/[langue]/(site)/` ; `app/layout.tsx` disparaît (remplacé) ; `globals.scss` reste dans `app/`, importé par `'../globals.scss'`
- Modifier : `e2e/tests/accueil.spec.ts`

**Interfaces :** `export function metadonnees(o: { langue: Langue; chemin: string; titre: string; description?: string; indexer?: boolean }): Metadata;` et `proxy` / `config`.

- `metadonnees` : `chemin` sans préfixe ; `title`, `description` ; `alternates.canonical` = `adresseSite() + localiser(langue, chemin)` ; `alternates.languages` = `fr`, `en`, `x-default` (= fr), absolues ; `indexer: false` → `robots: { index: false, follow: false }`, sinon pas de clé `robots` (héritage).
- Proxy, dans cet ordre : (1) `/fr` ou `/fr/…` → redirection **308** vers le chemin sans préfixe, `search` conservé (`request.nextUrl.clone()`) ; (2) dernier segment avec extension (`/\.[a-z0-9]+$/i`) → `NextResponse.next()` ; (3) `/en` ou `/en/…` → `next()` ; (4) sinon réécriture vers `/fr` + chemin (`/` → `/fr`). `matcher: ['/((?!_next/|api/|media/|_proxy).*)']`.
- `[langue]/layout.tsx` : seulement `<html lang={langue}>` et `<body>`, import des styles, `export const dynamic = 'force-dynamic'`, `notFound()` si `!estLangue(langue)`. `params` est une `Promise<{ langue: string }>`.
- Page provisoire : même contenu ; `generateMetadata` avec `metadonnees({ langue, chemin: '/', titre: 'FBSE', description: commun.description })`.

- [ ] **Étape 1** : tests, vus en échec.
  - `proxy.test.ts` (`NextRequest` réel ; en-têtes `x-middleware-rewrite`, `location`) : « réécrit /contact?a=1 vers /fr/contact?a=1 » ; « réécrit / vers /fr » ; « redirige /fr/contact?a=1&b=2 vers /contact?a=1&b=2 en 308 » ; « redirige /fr vers / » ; « ne réécrit ni /en, /en/contact » ; « ne réécrit pas /qr/t/otk3.svg, /icon.png, /fonts/Geist-Bold.woff2 » ; « réécrit /english » ; « le matcher écarte /_next, /api, /media, /_proxy ».
  - `metadonnees.test.ts` : canonique et trois `hreflang` exacts pour `en` + `/contact` avec `SITE_URL=https://fbse.bj/` ; `indexer: false` ; pas de `robots` par défaut.
  - `(site)/page.test.tsx` : le test existant adapté (`<html lang="fr">`, « API indisponible ») ; « rend lang="en" sous /en » ; « une langue inconnue répond 404 » (le layout rejette avec l'erreur de `notFound()`).
  - `langues.spec.ts` : « /fr/?a=1 aboutit à /?a=1 » (et, avec `request.get(..., { maxRedirects: 0 })`, statut 308 et `Location` résolue sur le même hôte que `baseURL`) ; « / a lang fr, /en a lang en » ; « canonique et hreflang pointent vers les deux adresses » (chemins comparés) ; « /inconnu.png répond 404 ».
  - `accueil.spec.ts` : rejouer les tests existants aussi sur `/en` pour l'affichage et le débordement.
- [ ] **Étape 2** : implémenter après la vérification Next.js des contraintes globales. Si `Location` porte un hôte interne (`localhost:3000`), corriger dans `proxy.ts` à partir de l'en-tête `Host`, jamais avec `SITE_URL`.
- [ ] **Étape 3** : `make up`, `make test-cible T="apps/web/src/proxy.test.ts apps/web/src/i18n apps/web/src/app"`, `make e2e ARGS="tests/langues.spec.ts tests/accueil.spec.ts"`, `make typecheck` ; commit `feat: ajoute les adresses françaises et anglaises`.

### Tâche 5 : `c-button`

**Fichiers :** créer `src/composants/Button/{Button.tsx,Button.test.tsx,button.scss}`, `docs/composants/c-button.md`.

**Interfaces :**

```ts
export function Button(p: { variante?: 'principal' | 'secondaire' | 'tertiaire'; taille?: 40 | 44 | 48;
  pleineLargeur?: boolean; icone?: ReactNode; enCours?: boolean; href?: string; children: ReactNode } & …): ReactNode;
```

- `…` = attributs natifs de `<button>` et `<a>` hors propriétés ci-dessus (`className` fusionnée). Défauts : `principal`, `44`, `type="button"`.
- Classes : `c-button c-button--<variante> c-button--<taille>`, `c-button--pleine` ; icône dans `<span class="c-button__icone" aria-hidden="true">` avant le libellé.
- `enCours` : `aria-busy="true"`, libellé conservé ; bouton `disabled` ; lien rendu sans `href`, avec `role="link"` et `aria-disabled="true"`. Même traitement pour un lien `disabled` (sans `aria-busy`). Lien = `<a>` simple (pas `next/link`).
- Style : Rajdhani 700 capitales (`$font-display`, `type(button)`, `type(label)` en 40), `$tracking-button`, rayon `$radius-button`, hauteurs `$control-*` en `min-height` (le texte long passe à la ligne), marges latérales `sp(4)`, `sp(5)`, `sp(6)`. En 40, `::after` porte la zone tactile à `$tap-target`.
  - principal : fond `$color-ink`, texte blanc, survol `$color-action-hover`, désactivé fond `$color-line`, texte `$color-ink-4` ;
  - secondaire : bordure `$color-ink`, survol `$color-surface-alt`, désactivé bordure `$color-line`, texte `$color-ink-4` ;
  - tertiaire : bordure `$color-line`, survol bordure `$color-line-strong` + fond `$color-surface-alt`, désactivé bordure `$color-surface-neutral`, texte `$color-line-strong`.
- Focus : `focus-ring`. Aucune transition hors `$dur-fast` sur les couleurs.

- [ ] **Étape 1** : tests (`renderToStaticMarkup`), vus en échec : « un bouton de type button sans href » ; « un lien avec href » ; « applique principal et 44 par défaut » ; « marque variante, taille et pleine largeur » ; « l'icône est cachée aux lecteurs d'écran » ; « en cours : inactif, aria-busy, libellé conservé » ; « un lien en cours n'a plus de href et s'annonce désactivé » ; « transmet type submit, name, aria-controls et className ».
- [ ] **Étape 2** : implémenter ; fiche au format de `docs/composants/README.md` (lot 1 ; états et propriétés).
- [ ] **Étape 3** : `make test-cible T=apps/web/src/composants/Button` et `make lint` verts ; commit `feat: ajoute le composant c-button`.

### Tâche 6 : modèle de démonstration, porte de production, démonstration de `c-button`

**Fichiers :** créer `src/composants/Demo/{Demo.tsx,Demo.test.tsx,demo.scss,lister.ts,lister.test.ts}`, les fichiers `(demo)/demo/…` de la liste du lot, `e2e/outils/demo.ts`, `e2e/tests/demo/c-button.spec.ts`, `docs/composants/c-demo.md`.

**Interfaces** (les lots 2 à 11 les importent ainsi) :

```ts
// @/composants/Demo/Demo
export function PageDemo(p: { titre: string; langue: Langue; children: ReactNode }): ReactNode;
export function Exemple(p: { titre: string; sombre?: boolean; children: ReactNode }): ReactNode;
// @/composants/Demo/lister
export function listerComposants(dossier: string): Promise<string[]>;  // sous-dossiers avec un page.tsx, triés
// apps/web/e2e/outils/demo.ts
export function verifierDemo(page: Page, info: TestInfo, composant: string): Promise<void>;
```

- `PageDemo` : pose le seul `<main>` de la page, `l-container`, un `h1`, un lien `retourListe` vers `localiser(langue, '/demo/composants')`. `Exemple` : `<section>` avec `h2` ; `sombre` → `c-demo__exemple--sombre` (fond `$color-dark`, anneau de focus `$focus-ring-on-dark`).
- Modèle d'une page : `demo/composants/c-x/page.tsx` lit `params.langue`, exporte `generateMetadata` (`metadonnees({ …, chemin: '/demo/composants/c-x', indexer: false })`) et rend `PageDemo` + des `Exemple`.
- `demo/layout.tsx` : porte unique de toutes les pages `/demo/…` : `export const dynamic = 'force-dynamic'`, `notFound()` si `estProduction()` (appel **dans** la fonction, jamais au chargement du module), `metadata.robots = { index: false, follow: false }`.
- `demo/composants/page.tsx` : liste de liens localisés, lue avec `listerComposants(path.join(process.cwd(), 'src/app/[langue]/(demo)/demo/composants'))`.
- `verifierDemo` : pour `''` puis `'/en'` : `goto(<préfixe>/demo/composants/<composant>)`, statut 200, `html[lang]`, `verifierAccessibilite`, débordement horizontal nul, capture `resultats/captures/<composant>-<langue>-<largeur>.png` (page entière).
- Exemples de `c-button` : 3 variantes × 3 tailles ; pleine largeur ; avec icône ; désactivés ; en cours ; en lien ; libellé long (+30 %) ; sur fond sombre.

- [ ] **Étape 1** : tests, vus en échec.
  - `lister.test.ts` (dossier temporaire) : « liste les dossiers qui ont une page, triés ; ignore les fichiers et les dossiers vides ».
  - `Demo.test.tsx` : « titre en h1 et lien de retour localisé (/en/demo/composants) » ; « un exemple sombre est marqué ».
  - `layout.test.tsx` : « 404 quand FBSE_ENV est absente » ; « 404 en production » ; « rend les enfants en local » ; « le même module répond différemment quand la variable change » ; « la porte est forcée dynamique et non indexée ».
  - `demo/composants/page.test.tsx` : « liste c-button avec un lien localisé en fr et en en ».
  - `c-button/page.test.tsx` : « rend les trois variantes, les trois tailles et les états en fr et en en » ; « ses métadonnées sont non indexées, canoniques sur /demo/composants/c-button ».
  - `c-button.spec.ts` : « conforme en FR et EN » (`verifierDemo`) ; « la liste mène à c-button » ; « non indexée » (`meta[name=robots]` contient `noindex`) ; « survol du principal en rgb(51, 51, 51) » ; « focus clavier : contour de 2px » ; « chaque bouton activable offre au moins 44 px de haut à la zone tactile » (pour la taille 40 : un clic 2 px sous le bord atteint le bouton, via `document.elementFromPoint`).
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make up`, `make test-cible T="apps/web/src/composants apps/web/src/app"`, `make e2e ARGS="tests/demo/c-button.spec.ts"` ; contrôle visuel des captures aux cinq largeurs contre `Design System.dc.html` § 05 (police Rajdhani : écart voulu, § 3) ; commit `feat: ajoute le modèle de démonstration et la page de c-button`.

---

### Tâche 7 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src"` (à part de `coverage-diff` : même base de test).
- [ ] `make coverage-diff BASE=feature/fondations` : 100 % du code modifié.
- [ ] `make check-generated` et `make migrations-check` : attendus verts (aucun changement d'API).
- [ ] Preuve « lue à l'exécution » : une seule compilation, deux démarrages. Dans le conteneur `web` (commande `docker compose … run --rm -T --no-deps web sh -c …` des contraintes globales), lancer `npx next build`, puis `next start` avec `FBSE_ENV=local` (port 3001) et `FBSE_ENV=production` (port 3002), attendre chaque serveur en interrogeant `/` jusqu'à réponse (délai borné), demander `/demo/composants` et `/en/demo/composants/c-button`, arrêter les serveurs. Attendu : 200 en local, 404 en production. Noter la sortie dans le rapport.
- [ ] e2e : `make up`, `make e2e-fixtures`, `make e2e`, avec le jeton e2e du superviseur.
- [ ] Périmètre : `make devteam-perimetre LOT=1-socle PLAN=docs/superpowers/plans/fondations/1-socle.md BASE=origin/feature/fondations` ;
  attendu : « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée, jamais le plan modifié pour la faire disparaître).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler (dont : `EtatApi` reste en français sous `/en` ; la 404 des démonstrations est la page par défaut de Next.js tant que la 404 habillée ne les couvre pas).
