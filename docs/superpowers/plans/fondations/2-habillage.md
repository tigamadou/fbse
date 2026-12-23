# Habillage du site — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : en-tête, menu mobile, pied de page, lien d'évitement, choix FR / EN, fil d'Ariane, mention de contenu non
traduit, page 404 et page d'erreur, sans aucun lien mort sur le site réel.

**Architecture** : composants serveur qui lisent le registre `config/navigation.ts` et les dictionnaires ; trois composants
clients seulement (liens de navigation, menu mobile, choix de langue), plus les écrans 404 et erreur. Le groupe de routes
`(site)` les assemble.

**Stack** : Next.js 16 (App Router), React 19, SCSS natif, Vitest (jsdom pour les composants clients), Playwright, axe.

**Spec** : `docs/superpowers/specs/2026-12-23-1-fondations.md` (§ 4, § 6, § 10, § 11 ; section « Organisation du
travail » § 13 ; elle fait autorité). Plan de la mission `fondations`, lot 2 sur 11.

## Exécution

- **Mission** : `fondations` · **Issue** : à créer
- **Branche** : `feature/fondations-2-habillage` · **Base** : `feature/fondations` · **Profil** : web
- **Dépendances** : `1-socle` (lot qui doit être fusionné dans la base avant de démarrer).
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne, au format
  Conventional Commits en français, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon, aucun
  commit sans demande explicite. Jamais de commit sur la branche d'intégration ni sur une branche protégée, jamais de
  `--force`, jamais de `--no-verify`.

## Avancement

Statut : 🟡 en cours · Prochaine tâche : 7 (arbitrage), puis 9

- [x] **Tâche 1** Libellés et composition de la navigation · `feature/fondations-2-habillage`
- [x] **Tâche 2** `c-lang-switch`
- [x] **Tâche 3** `c-site-header` en grand écran et barre compacte
- [x] **Tâche 4** Menu mobile
- [x] **Tâche 5** `c-site-footer`
- [x] **Tâche 6** Mise en page `(site)`, lien d'évitement, parcours des liens
- [ ] **Tâche 7** Page 404 et page d'erreur
- [x] **Tâche 8** `c-breadcrumb` et `c-lang-notice`
- [ ] **Tâche 9** Vérification du lot

> Reprise : tâche 7 codée et commitée, non cochée. Seul le test « sans JavaScript, le texte de la 404 est visible » (e2e/tests/erreurs.spec.ts) échoue : la correction touche le socle (voir l’issue 5). Tâches 8 faite ; vérifications de la tâche 9 passées (lint, types, tests, couverture 100 %, générés, migrations, périmètre ; e2e : 180 verts, 5 échecs sur ce seul test). Prochaine étape : appliquer l’arbitrage, rejouer les e2e, cocher 7 et 9.

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours de
tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la prochaine étape.

## Fichiers du lot (exclusifs)

- `apps/web/src/composants/SiteHeader/**` [nouveau]
- `apps/web/src/composants/SiteFooter/**` [nouveau]
- `apps/web/src/composants/LangSwitch/**` [nouveau]
- `apps/web/src/composants/Breadcrumb/**` [nouveau]
- `apps/web/src/composants/LangNotice/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-site-header/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-site-footer/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-lang-switch/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-breadcrumb/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-lang-notice/**` [nouveau]
- `apps/web/e2e/tests/demo/c-site-header.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-site-footer.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-lang-switch.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-breadcrumb.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-lang-notice.spec.ts` [nouveau]
- `docs/composants/c-site-header.md` [nouveau]
- `docs/composants/c-site-footer.md` [nouveau]
- `docs/composants/c-lang-switch.md` [nouveau]
- `docs/composants/c-breadcrumb.md` [nouveau]
- `docs/composants/c-lang-notice.md` [nouveau]
- `apps/web/src/app/[langue]/(site)/layout.tsx` [nouveau]
- `apps/web/src/app/[langue]/(site)/not-found.tsx` [nouveau]
- `apps/web/src/app/[langue]/(site)/error.tsx` [nouveau]
- `apps/web/src/app/[langue]/(site)/[...reste]/**` [nouveau] (contient aussi les tests des trois fichiers ci-dessus)
- `apps/web/src/i18n/dictionnaires/habillage.*` [nouveau]
- `apps/web/src/i18n/dictionnaires/erreurs.*` [nouveau]
- `apps/web/e2e/tests/habillage.spec.ts` [nouveau]
- `apps/web/e2e/tests/erreurs.spec.ts` [nouveau]
- `docs/superpowers/plans/fondations/2-habillage.md` (ce plan : Avancement)
- `apps/web/src/app/global-not-found*.tsx`
- `apps/web/next.config.ts`
- `apps/web/src/proxy.ts`
- `apps/web/src/proxy.test.ts`

## Fichiers en lecture seule

Tout le reste, en particulier ce que livre `1-socle` : `apps/web/src/styles/**`, `src/i18n/*.ts`, `src/config/**`,
`src/proxy.ts`, `src/composants/{Button,Demo}/**`, `src/app/[langue]/layout.tsx`, `src/app/[langue]/(site)/page*`,
`apps/web/e2e/outils/**`, `e2e/tests/{accueil,langues}.spec.ts`, `next.config.ts`. Maquettes (`design/**`).

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue** (jamais de modification de ces fichiers depuis ce lot).

## Contraintes globales

- Test écrit d'abord et vu en échec ; aucun mock de la base ni de l'ORM ; fabriques pour les données ; ne jamais modifier
  le code de production pour faire passer un test ; 100 % du code modifié couvert (pages de démonstration comprises) ; ni
  `retry` ni attente fixe ; toutes les commandes passent par `make`.
- Tests Vitest de composants clients : première ligne `// @vitest-environment jsdom` ; `next/navigation` peut y être
  simulé (`vi.mock`).
- Styles : tokens seulement, BEM, mobile d'abord. Stylelint refuse `px`/`rem` en dur dans `font-size`, `margin`, `padding`,
  `gap`, `border-radius`, `box-shadow`, `rem(30px)` compris : `sp()`, `calc(sp(a) + sp(b))`, `type()`.
- En-tête et pied de page : liens et boutons en **Geist** (spec § 3), donc sans `c-button`. Sigle en `$font-display` 700.
  Les titres et boutons des pages 404 et d'erreur sont en Rajdhani (`display-title`, `Button`).
- Aucun appel à l'API dans ce lot. Composants clients : libellés reçus en propriétés (exception : 404 et erreur, qui n'ont
  pas de paramètre de langue et importent le seul dictionnaire `erreurs`).
- Tout composant client qui lit `usePathname()` passe par `decomposer` (le serveur voit `/fr/x`, le navigateur `/x`).
- Liens en `<a>` simple (pas de `next/link`) : rien à précharger, et le menu se referme avec la navigation.

**Attendu du socle** (vérifier avant la tâche 1 ; s'il manque quelque chose, s'arrêter et le signaler) : contrats du § 13
(`langues`, `dictionnaire`, `navigation`, `site`, `Button`, `PageDemo`, `Exemple`, `verifierDemo`) ; point de rupture
`nav` à 1280 px ; tokens de texte `logo-compact` 26 px, `logo` 30 px, `logo-pied` 34 px utilisables avec `type()` ; bordure sur fond sombre `$color-dark-line-strong` (`#3A3A3A`) ; `--header-h` qui change à `nav`. Les tailles 11, 12,5 et 13 px des maquettes prennent les clés `meta` ou `label` existantes.

## Points de revue

1. § 11 Habillage : démonstration conforme aux captures `design/screens/L0-fondations/Site{Header,Footer}.jpg` à 375, 1440
   et 1920 px ; aucun débordement à 768, 1024, 1279 et 1280 px, en FR et en EN.
2. § 11 : aucun lien du site réel vers une page absente ; menu utilisable au clavier et sans JavaScript.
3. § 11 Langues : FR / EN garde page et paramètres, sans erreur d'hydratation. Mention de contenu non traduit en
   démonstration, `lang="fr"` sur le contenu.
4. § 11 Composants : fiche, démonstration, axe aux cinq largeurs pour les cinq composants ; aucune animation automatique.
5. § 10 : 404 en statut 404 dans les deux langues ; erreur sans détail technique ; habillage sans dépendance à l'API.

Pour toute UI : un test e2e **et** un contrôle visuel à 375, 768, 1024, 1440 et 1920 px.

---

### Tâche 1 : libellés et composition de la navigation

**Fichiers :**
- Créer : `src/i18n/dictionnaires/habillage.{fr,en}.ts`, `src/composants/SiteHeader/navigation.ts`
- Test : `src/composants/SiteHeader/navigation.test.ts`

(chemins `src/…` relatifs à `apps/web/`, ici et ensuite)

**Interfaces :**
- Consomme : `PAGES`, `NAVIGATION`, `PIED`, `Page`, `ClePage`, `Rubrique`, `localiser`, `Traduction`.
- Produit :

```ts
export function parChemin(pages: Record<ClePage, Page>, chemin: string): Page | undefined; // seulement si disponible
export function liensPrincipaux(pages: Record<ClePage, Page>): Page[];                   // NAVIGATION filtrée
export function colonnesPied(pages: Record<ClePage, Page>): { rubrique: Rubrique; pages: Page[] }[]; // colonne vide retirée
export function toutesDisponibles(pages: Record<ClePage, Page>): Record<ClePage, Page>;  // copie, pour les démonstrations
/** 'page' si l'adresse est la page courante, 'true' si elle est sa rubrique, sinon undefined. Chemins sans langue. */
export function courant(lien: Page, chemin: string, pages: Record<ClePage, Page>): 'page' | 'true' | undefined;
```

Règle de `courant` : `'page'` si égalité ; `'true'` si `chemin` commence par `lien.chemin + '/'`, ou si la page du registre
qui préfixe `chemin` a la même rubrique que `lien` **et** que cette rubrique n'a qu'une entrée dans `NAVIGATION` (ainsi
`/circuits` allume « Compétitions », mais `/teams` n'allume pas « Jeux »).

Dictionnaire ; `navigation` et `pages` sont indexés par **`ClePage`** (valeurs fixées par le plan 1, tâche 3), pour qu'un libellé absent casse `make typecheck` ; les chemins ci-dessous désignent les pages. FR / EN :
- `evitement` Aller au contenu / Skip to content ; `accueil` Accueil FBSE / FBSE home
- `navigationPrincipale` Navigation principale / Main navigation ; `menu` Menu / Menu ; `langue` Langue / Language
- `recherche` Rechercher / Search ; `connexion` Connexion / Log in ; `inscription` Créer un compte / Create an account
- `navigation` : `/tournois` Compétitions / Competitions, `/jeux` Jeux / Games, `/joueurs` Joueurs / Players, `/teams` Teams /
  Teams, `/communautes` Communautés / Communities, `/federation` La Fédération / The Federation, `/actualites` Actualités / News
- `pages` (pied) : Présentation / About, Bureau / Board, Textes officiels / Official documents, Contact, Tournois /
  Tournaments, Circuits, Calendrier / Calendar, Classements / Rankings, Joueurs, Teams, Lieux / Venues, Communautés, Jeux,
  Mentions légales / Legal notice, CGU / Terms of use, Confidentialité / Privacy, Protection des mineurs / Protection of
  minors (chemins du § 4)
- `rubriques: Record<Rubrique, string>` : Fédération / Federation, Compétitions / Competitions, Base / Directory, Légal / Legal
- `presentation` Instance nationale de l'esport au Bénin. Siège : Cotonou. Service entièrement gratuit. / The national
  esports body of Benin. Headquarters: Cotonou. Entirely free service.
- `tutelle` Sous la tutelle du Ministère des Sports et de l'Engagement citoyen / Under the authority of the Ministry of
  Sports and Civic Engagement ; `reseaux` Réseaux sociaux / Social media

- [ ] **Étape 1** : tests, vus en échec :
  `ne garde que les pages disponibles, dans l'ordre du registre` ; `retire une colonne du pied sans page disponible` ;
  `ne modifie pas le registre réel` ; `allume la rubrique Compétitions sur /circuits` ;
  `n'allume pas Jeux sur /teams` ; `donne « page » sur la page exacte et « true » sur une fiche` ;
  `chaque page de NAVIGATION et de PIED a un libellé non vide en français et en anglais`.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/web/src/composants/SiteHeader` vert ; `make typecheck` ; commit.

### Tâche 2 : `c-lang-switch`

**Fichiers :** `src/composants/LangSwitch/{LangSwitch.tsx,LangSwitch.test.tsx,lang-switch.scss}`, démonstration
`.../c-lang-switch/{page.tsx,page.test.tsx}`, `e2e/tests/demo/c-lang-switch.spec.ts`, `docs/composants/c-lang-switch.md`.

**Interfaces :** `'use client'` ; `LangSwitch(p: { libelle: string; sombre?: boolean })`. Deux `<a>` dans un élément
`role="group"` nommé par `libelle` ; `href={localiser(l, chemin + requête)}` où `chemin = decomposer(usePathname()).chemin`
et la requête vient de `useSearchParams()` ; la langue courante (celle de `decomposer`) porte `aria-current="true"` ;
chaque lien a `hrefLang`, `lang` et `aria-label` « Français (FR) » / « English (EN) ». `useSearchParams` exige une limite
`<Suspense>` : le composant exporté l'entoure, avec pour repli les mêmes liens sans paramètres.
**Lien court supprimé (lot 7)** : l'adresse du navigateur reste `/d/retire` alors que le serveur rend `/lien-supprime`. Les
deux liens portent donc `suppressHydrationWarning` : React garde le `href` du serveur (`/en/lien-supprime`), le seul qui
mène à une vraie page.

Valeurs : 32 px de haut, `$radius-button`, bordure `$color-line` (sombre : `#3A3A3A`), courant fond `$color-ink` texte
`$color-on-dark` (inversé en sombre), autre `$color-ink-2`. Zone tactile de 44 px par pseudo-élément.

- [ ] **Étape 1** : tests Vitest :
  `garde la page et ses paramètres dans l'autre langue` (pathname `/contact`, `?a=1&b=x%20y` → `/en/contact?a=1&b=x+y`) ;
  `rend les mêmes adresses pour /fr/contact (serveur) et /contact (navigateur)` ;
  `depuis /en, le lien français mène à /` ; `marque la langue courante` ;
  `une page servie sous une autre adresse garde les liens du serveur, sans erreur` (HTML rendu avec `/fr/lien-supprime`, puis
  `hydrateRoot` avec `/d/retire` : `href` toujours `/en/lien-supprime`, `console.error` jamais appelé).
  e2e : `verifierDemo(page, info, 'c-lang-switch')` ; `le serveur rend déjà les paramètres` (`javaScriptEnabled: false`,
  `/demo/composants/c-lang-switch?a=1` : lien EN = `/en/demo/composants/c-lang-switch?a=1`) ;
  `aucune erreur d'hydratation` (écouteur `console` : aucun message contenant `hydrat`, en FR et EN avec `?a=1`, après que
  le clic sur EN a changé `<html lang>`).
- [ ] **Étape 2** : implémenter ; la page de démonstration exporte `dynamic = 'force-dynamic'`.
- [ ] **Étape 3** : `make test-cible` des deux dossiers, `make e2e ARGS="tests/demo/c-lang-switch.spec.ts"` ; fiche ; commit.

### Tâche 3 : `c-site-header` (hors menu)

**Fichiers :** `src/composants/SiteHeader/{SiteHeader.tsx,SiteHeader.test.tsx,NavLinks.tsx,NavLinks.test.tsx,site-header.scss}`,
démonstration `.../c-site-header/{page.tsx,page.test.tsx}`, `e2e/tests/demo/c-site-header.spec.ts`, fiche.

**Interfaces :**
- Produit : `SiteHeader(p: { langue: Langue; pages?: Record<ClePage, Page> })` serveur, `pages = PAGES` par défaut ;
  `NavLinks(p: { libelle: string; liens: Page[]; libelles: Record<string,string>; langue: Langue; pages; className: string })`
  client, qui pose `aria-current` avec `courant()`. Aucun `<nav>` si `liens` est vide. Le menu de la tâche 4 le réutilise.
- Recherche, Connexion, Créer un compte : affichés seulement si `parChemin(pages, '/recherche' | '/connexion' | '/inscription')`.

Valeurs (`SiteHeader.dc.html`) : filet bas 1 px `$color-line`, fond `$color-surface`, non collant. Sous `nav` :
`$header-height-sm`, `padding-inline` `sp(4)` / `sp(2)`, sigle `logo-compact`, `letter-spacing: .06em`, recherche 44 × 44.
À partir de `mq(nav)` : `$header-height`, `.l-container`, contenu max 1360 px, écart `sp(8)` ; sigle `logo` ; liens
`label` 500, `$color-ink-2`, `padding-inline: calc(sp(5) / 2)`, sur toute la hauteur ; courant : `$color-ink` et
`border-bottom` 2 px ; à droite (écart `sp(2)`) recherche (icône 18 px), `LangSwitch`, Connexion (44 px de haut,
`padding-inline: sp(3)` + 2 px, survol `$color-surface-alt`), Créer un compte (44 px, fond `$color-ink`, texte blanc).
Capture à 40 px : les 44 px de zone tactile l'emportent, hauteur visible 40 px par pseudo-élément.

Démonstration : la page rend `<SiteHeader pages={toutesDisponibles(PAGES)} />` **hors de** `PageDemo` (frère, pleine
largeur, dans un fragment), puis `PageDemo` avec `Exemple` : site réel (registre réel), libellés longs en anglais (lien vers
`/en/…`). `dynamic = 'force-dynamic'`.

- [ ] **Étape 1** : tests Vitest : `registre réel tout indisponible : ni nav, ni recherche, ni compte, seulement le sigle vers
  l'accueil et la langue` ; `registre complet : sept liens dans l'ordre, préfixés /en en anglais` ;
  `la rubrique courante porte aria-current` ; `une rubrique indisponible disparaît, les autres restent`.
  e2e : `verifierDemo(…, 'c-site-header')` ; `à 1279 px : 56 px de haut, bouton Menu visible, liens masqués` ;
  `à 1280 px : 72 px de haut, sept liens visibles, pas de bouton Menu` ; `aucun débordement à 768, 1024, 1279 et 1280 en FR
  et EN` (`scrollWidth - clientWidth === 0`, et à 1280 la boîte de « Create an account » finit avant 1280) ; capture
  `resultats/captures/site-header-<largeur>.png`.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : tests verts ; comparer les captures 1440 et 1920 à `SiteHeader.jpg` ; fiche ; commit.

### Tâche 4 : menu mobile (sous 1280 px)

**Fichiers :** `src/composants/SiteHeader/{MenuMobile.tsx,MenuMobile.test.tsx,inerte.ts,inerte.test.ts}` ; modifier
`SiteHeader.tsx`, `site-header.scss`, la démonstration et son e2e.

**Technique** (ouvre sans JavaScript) : `<button popoverTarget={id} aria-controls={id}>` + `<div id={id} popover="auto">`,
`id` par `useId`. Le navigateur gère ouverture, fermeture et Échap. Avec JavaScript, l'écouteur `toggle` (posé par
`addEventListener` dans un effet) ajoute le reste. `aria-expanded` est posé et tenu à jour après hydratation ; sans script,
le navigateur expose lui-même l'état du bouton. À l'hydratation, reprendre un menu déjà ouvert
(`matches(':popover-open')` dans un `try`, jsdom ne connaît pas ce sélecteur).

**Interfaces :**
- `rendreInerte(element: HTMLElement): () => void` : pose `inert` sur tous les frères de l'élément et de ses ancêtres
  jusqu'à `body` ; la fonction rendue retire seulement ce qu'elle a posé.
- `MenuMobile(p: { libelle: string; children: ReactNode })` : bouton (icône barres, croix quand ouvert, `aria-label`
  constant) et panneau.

À l'ouverture : `window.scrollTo(0, 0)`, classe `is-menu-ouvert` sur `<html>` (`overflow: hidden`), `rendreInerte(header)`,
Tab et Maj+Tab bouclent entre le premier et le dernier élément focalisable du `<header>`. À la fermeture : tout est défait,
focus au bouton. Clic sur un lien du panneau : `hidePopover()`. `resize` : si le menu est ouvert et que le bouton a
`display: none`, `hidePopover()` et focus sur le sigle (le bouton n'existe plus à 1280).

Panneau : `position: fixed`, `inset: $header-height-sm 0 0 0`, sans bordure ni marge, `overflow-y: auto`, fond blanc. Liens
en lignes de 56 px (`sp(14)`) séparées par un filet `$color-line` ; Connexion puis Créer un compte pleine largeur (48 px) ;
puis `LangSwitch`. Masqué à partir de `mq(nav)`. Navigateur sans Popover : sous `@supports not selector(:popover-open)`,
le panneau reste affiché dans le flux et le bouton est masqué (les règles de position vont sous `@supports selector(...)`).

- [ ] **Étape 1** : tests Vitest : `rendreInerte rend inertes les frères à chaque niveau, puis restaure sans toucher un inert
  préexistant` ; `à l'ouverture : aria-expanded true, défilement bloqué, page inerte` ; `à la fermeture : tout est défait et
  le focus revient au bouton` (événement `toggle` avec `newState` simulé) ; `un lien suivi ferme le menu` ;
  `ferme quand le bouton disparaît au redimensionnement` ; `Tab depuis le dernier élément revient au premier`.
  e2e sur la démonstration, à 375 px sauf mention : `s'ouvre et se ferme par le bouton` ; `Échap ferme et rend le focus au
  bouton` ; `ouvert : la page derrière est inerte et ne défile pas` (`mouse.wheel` puis `scrollY === 0` ; le contenu de
  `PageDemo` est sous un `[inert]`) ; `au clavier : 30 Tab ne sortent jamais de l'en-tête` ; `un lien suivi mène à son
  adresse et le menu est fermé au retour` ; `passer de 1279 à 1280 ferme le menu et libère la page` ;
  `ouvert, aucune erreur axe ni débordement` (FR et EN, 1024 et 1279) ;
  `sans JavaScript : le bouton ouvre le menu et un lien mène à son adresse` (`javaScriptEnabled: false`).
  Les liens de la démonstration mènent à des pages absentes : vérifier l'URL, pas le contenu.
- [ ] **Étape 2** : implémenter. jsdom n'a pas `hidePopover` : le simuler dans le test, pas dans le code.
- [ ] **Étape 3** : tests verts ; capture menu ouvert ; fiche complétée ; commit.

### Tâche 5 : `c-site-footer`

**Fichiers :** `src/composants/SiteFooter/{SiteFooter.tsx,SiteFooter.test.tsx,site-footer.scss}`, démonstration
`.../c-site-footer/{page.tsx,page.test.tsx}`, `e2e/tests/demo/c-site-footer.spec.ts`, fiche.

**Interfaces :** `SiteFooter(p: { langue: Langue; pages?: Record<ClePage, Page>; reseaux?: typeof SITE.reseaux })`, serveur.
Année : celle de la date du rendu dans le fuseau `Africa/Porto-Novo` (« © <année> FBSE »). Réseau sans `adresse` : masqué ;
aucun réseau : pas de liste. Liens externes avec `rel="noopener noreferrer"`, texte = `sigle`, `aria-label` = `nom`.
Une colonne = un titre `<h2>` et une liste dans un `<nav aria-labelledby>`.

Valeurs (`SiteFooter.dc.html`) : fond `$color-dark-2`, `padding` `sp(10) sp(5) sp(6)` puis, à `mq(md)`,
`calc(sp(8) * 2) sp(10) sp(6)` ; contenu max 1360 px dans 1440. Sigle `logo-pied` blanc ; présentation `meta`, interligne
1.55, `$color-on-dark-2`, `max-width` 280 px. Grille : 2 colonnes, marque sur toute la ligne, écart `sp(8)` (28 sur la
maquette) ; à `mq(lg)` marque de poids 1,4 et colonnes de poids 1 sur une ligne (flex : le nombre de colonnes varie),
écart `sp(10)`. Titres en capitales `meta` 700 blanc (Geist), liens `label` `$color-on-dark-2`, survol blanc. Barre basse :
marge haute `sp(10)`, filet `$color-dark-line`, `padding-top: sp(5)`, `meta`, à la ligne avec `gap: sp(4) sp(6)`, réseaux et
`<LangSwitch sombre>` poussés à droite dès `md`. Réseaux 44 × 44, bordure `#3A3A3A`, `$radius-button`. Liens : 44 px de haut
sous `nav` ; à partir de `nav`, 24 px et écart `sp(2)` + 2 px comme la capture. Focus : anneau blanc sur fond sombre.

Démonstration : pied complet (registre complet, quatre réseaux d'adresse `https://example.com/<cle>`) hors de `PageDemo`,
puis l'exemple « registre réel, sans réseau ».

- [ ] **Étape 1** : tests Vitest : `registre réel : aucune colonne, sigle, présentation, tutelle, année et FR / EN présents` ;
  `quatre colonnes avec leurs liens préfixés /en` ; `un réseau sans adresse est masqué` ;
  `le 31 décembre à 23 h 30 UTC, affiche l'année suivante` (`vi.setSystemTime`).
  e2e : `verifierDemo(…, 'c-site-footer')` ; `deux colonnes par ligne à 375, cinq blocs sur une ligne à 1440` (positions) ;
  `aucun débordement à 768, 1024, 1279, 1280 en FR et EN` ; `focus visible blanc sur un lien` ; captures.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : tests verts ; comparer à `SiteFooter.jpg` à 375, 1440, 1920 ; fiche ; commit.

### Tâche 6 : mise en page `(site)`, lien d'évitement, parcours des liens

**Fichiers :** `src/app/[langue]/(site)/layout.tsx`, `src/app/[langue]/(site)/[...reste]/pages.test.tsx`,
`e2e/tests/habillage.spec.ts`. Le style du lien d'évitement (`c-skip-link`) va dans `SiteHeader/site-header.scss`, rendu par
un fichier `SiteHeader/SkipLink.tsx` (+ test).

**Interfaces :** `Layout({ children, params }: { children: ReactNode; params: Promise<{ langue: string }> })` ;
`!estLangue` → `notFound()`. Ordre : lien « Aller au contenu » (`href="#contenu"`, visible au focus seulement),
`SiteHeader`, `<div id="contenu" tabIndex={-1}>` (pas de `<main>` : la page fournit le sien), `SiteFooter`.
`export const dynamic = 'force-dynamic'` : les paramètres de FR / EN sont rendus par le serveur et `adresse`/année sont
lues à chaque requête. Ajouter aussi le lien d'évitement à la démonstration de l'en-tête.

- [ ] **Étape 1** : tests Vitest (`pages.test.tsx` rend `await Layout(...)`, `next/navigation` simulé) :
  `le lien d'évitement précède tout et vise le contenu` ; `l'habillage s'affiche sans appeler l'API`
  (`API_URL=http://127.0.0.1:1`, `vi.spyOn(globalThis, 'fetch')` jamais appelé) ; `une langue inconnue donne 404`.
  e2e (`habillage.spec.ts`), sur `/` et `/en` :
  `le premier Tab montre « Aller au contenu », Entrée y porte le focus` ; `en-tête et pied présents, axe, aucun
  débordement, à la largeur du projet et à 1279 et 1280` ; `aucun lien affiché ne mène ailleurs qu'en 200` : collecter tous
  les `a[href]` du document (menu fermé compris), même origine, hors ancres ; exiger au moins `/` et `/en` dans la liste
  (le test ne passe pas à vide) ; `request.get(url, { maxRedirects: 0 })` → 200 ; suivre les pages trouvées une fois
  chacune. `FR / EN garde les paramètres` (`/?a=1` → `/en?a=1`, puis retour) ; `sans JavaScript, l'habillage et FR / EN
  fonctionnent`. Ne rien affirmer sur l'état de l'API : en profil web elle est absente, en CI présente.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : tests verts, `e2e/tests/accueil.spec.ts` non modifié (ses tests hors « API disponible » restent verts) ;
  commit.

### Tâche 7 : page 404 et page d'erreur

**Fichiers :** `src/i18n/dictionnaires/erreurs.{fr,en}.ts`, `src/app/[langue]/(site)/{not-found,error}.tsx`,
`src/app/[langue]/(site)/[...reste]/page.tsx`, modifier `pages.test.tsx`, `e2e/tests/erreurs.spec.ts`.

Dictionnaire : `introuvable.titre` Page introuvable / Page not found ; `introuvable.message` Cette page n'existe pas ou n'est
plus en ligne. / This page does not exist or is no longer online. ; `introuvable.accueil` Retour à l'accueil / Back to home ;
`erreur.titre` Une erreur est survenue / Something went wrong ; `erreur.message` Réessayez dans un instant. / Please try
again in a moment. ; `erreur.reessayer` Réessayer / Try again.

**Interfaces :**
- `[...reste]/page.tsx` : appelle `notFound()`, rien d'autre.
- `not-found.tsx` et `error.tsx` : `'use client'`, langue = `decomposer(usePathname()).langue`, `<main class="l-section">` +
  `.l-container`, un `<h1>` en `display-title`, message, puis `Button` (`href={localiser(langue,'/')}` ; `onClick`).
- `error.tsx` reçoit `{ error, reset }` ; **ne lit pas `error`** ; « Réessayer » =
  `startTransition(() => { router.refresh(); reset(); })` (`reset` seul ne relance pas un rendu serveur). Next 16 propose
  peut-être `unstable_retry` : à vérifier dans `node_modules/next/dist/client/components/error-boundary.d.ts` du conteneur
  `web`, facultatif.
- Titre d'onglet de la 404 : « Page introuvable — FBSE ». Essayer `<title>` dans `not-found.tsx` (React 19 le remonte) et
  vérifier par le test qu'aucun titre de mise en page ne le masque ; sinon `generateMetadata` dans `[...reste]/page.tsx`.

- [ ] **Étape 1** : tests Vitest (jsdom) : `404 en anglais sur /en/inconnu, avec lien vers /en` ;
  `404 en français sur /fr/inconnu (serveur) comme sur /inconnu` ; `la page d'erreur n'affiche ni message, ni pile, ni
  digest` (erreur portant `SECRET-123`) ; `Réessayer relance le rendu et réinitialise` ; `[...reste] appelle notFound`.
  e2e : pour `/inconnu`, `/en/inconnu`, `/a/b/c`, `/tournois` : statut **404**, `<html lang>` juste, titre du `<h1>` et de
  l'onglet, en-tête et pied présents, lien d'accueil qui répond 200 ; `FR / EN d'une 404 garde adresse et paramètres`
  (`/inconnu?a=1` → `/en/inconnu?a=1`, lui aussi en 404) ; axe et aucun débordement ; `sans JavaScript, le texte de la 404
  est visible`. Capture par largeur.
- [ ] **Étape 2** : implémenter. **À vérifier** : le test sans JavaScript (Next peut ne rendre la 404 que côté client). S'il
  échoue, ou si le statut n'est pas 404, s'arrêter et le signaler avec la trace : la correction touche des fichiers du socle.
- [ ] **Étape 3** : tests verts. Contrôle visuel de la vraie page d'erreur, **sans le commiter** : faire temporairement
  `throw new Error('SECRET-123')` dans `[...reste]/page.tsx`, lancer un test temporaire dans `erreurs.spec.ts` (habillage
  présent, « Réessayer », pas de `SECRET-123` dans `main`, captures aux cinq largeurs), puis retirer les deux et vérifier
  `git diff` ; commit.

### Tâche 8 : `c-breadcrumb` et `c-lang-notice`

**Fichiers :** `src/composants/{Breadcrumb,LangNotice}/` (composant, test, SCSS), leurs démonstrations, e2e et fiches.

**Interfaces (serveur, fixées ici) :**

```ts
export function Breadcrumb(p: { libelle: string; etapes: { libelle: string; href?: string }[] }): ReactNode;
export function LangNotice(p: { langue: Langue; langueServie: Langue; children: ReactNode }): ReactNode;
```

`Breadcrumb` : `<nav aria-label={libelle}>` + `<ol>` ; la dernière étape n'a jamais de lien et porte `aria-current="page"` ;
séparateurs décoratifs hors du texte lu ; une étape sans `href` reste du texte ; aucune étape → rien. Retour à la ligne
permis, liens de 44 px de haut, `meta` `$color-ink-3`.
`LangNotice` : si `langueServie !== langue`, mention (dictionnaire `habillage`, clé `nonTraduit` : « Disponible seulement en
français » / « Available in French only ») puis `<div lang={langueServie}>` ; sinon `children` seuls. Ajouter la clé aux
deux dictionnaires.

- [ ] **Étape 1** : tests Vitest : `la page courante n'est pas un lien, même avec un href` ; `sans étape, ne rend rien` ;
  `en anglais, un contenu français est annoncé et marqué lang="fr"` ; `dans la bonne langue, ni mention ni attribut lang`.
  e2e : `verifierDemo` pour les deux ; fil d'Ariane à libellé très long sans débordement à 375 ; sur
  `/en/demo/composants/c-lang-notice`, « Available in French only » visible et contenu sous `[lang="fr"]`.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : tests verts ; fiches ; commit.

---

### Tâche 9 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src/composants/SiteHeader apps/web/src/composants/SiteFooter apps/web/src/composants/LangSwitch apps/web/src/composants/Breadcrumb apps/web/src/composants/LangNotice apps/web/src/app"`.
- [ ] `make coverage-diff BASE=feature/fondations` : 100 % du code modifié (jamais en même temps que `test-cible`).
- [ ] `make check-generated` et `make migrations-check` : sans objet (ni API ni modèle).
- [ ] e2e, avec le jeton e2e du superviseur :
  `make e2e ARGS="tests/habillage.spec.ts tests/erreurs.spec.ts tests/demo/c-site-header.spec.ts tests/demo/c-site-footer.spec.ts tests/demo/c-lang-switch.spec.ts tests/demo/c-breadcrumb.spec.ts tests/demo/c-lang-notice.spec.ts"`.
  La suite entière tourne dans la CI de la PR.
- [ ] Contrôle visuel des captures à 375, 768, 1024, 1440, 1920 px.
- [ ] Périmètre : `make devteam-perimetre LOT=2-habillage PLAN=docs/superpowers/plans/fondations/2-habillage.md BASE=origin/feature/fondations` ;
  attendu : « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler (dont : focus au sigle à 1280 px ; 404 des pages `(demo)` sans habillage).
