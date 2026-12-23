# Socle web de l'accueil et des actualités — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : livrer ce que les lots 8 à 14 consomment : tokens des maquettes, types des réponses JSON, `Photo`,
`adresseDisponible`, `useDefilement` et `BoutonPause`.

**Architecture** : aucun appel à l'API. `Photo` est un composant serveur ; `useDefilement` et `BoutonPause` sont clients.
Les démonstrations `c-photo` et `c-bouton-pause` prouvent le tout avec des images locales de `public/demo/`.

**Stack** : Next.js 16, React 19, SCSS natif, Vitest (jsdom pour le client), Playwright, axe.

**Spec** : `docs/superpowers/specs/2026-12-23-2a-accueil-actualites.md` (§ 6, § 9, § 10 ; section « Organisation du
travail » § 14 ; elle fait autorité). Plan de la mission `accueil-actualites`, lot 2 sur 14.

## Exécution

- **Mission** : `accueil-actualites` · **Issue** : à créer
- **Branche** : `feature/accueil-actualites-2-socle-web` · **Base** : `feature/accueil-actualites` · **Profil** : web
- **Dépendances** : aucune.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne, au format
  Conventional Commits en français, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon,
  aucun commit sans demande explicite. Jamais de commit sur la branche d'intégration ni sur une branche protégée, jamais
  de `--force`, jamais de `--no-verify`.

## Avancement

Statut : ✅ terminé · Prochaine tâche : aucune

- [x] **Tâche 1** Tokens de la mission · `feature/accueil-actualites-2-socle-web`
- [x] **Tâche 2** Types JSON et `Photo`
- [x] **Tâche 3** Démonstration `c-photo` et images de `public/demo/`
- [x] **Tâche 4** `adresseDisponible`
- [x] **Tâche 5** `useDefilement`
- [x] **Tâche 6** `BoutonPause` et sa démonstration
- [x] **Tâche 7** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours
de tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la prochaine
étape.

## Fichiers du lot (exclusifs)

- `apps/web/src/styles/**`
- `apps/web/src/api/images.ts` [nouveau]
- `apps/web/src/api/contenus.ts` [nouveau] (contrat « Types » du § 14, absent de sa table des lots)
- `apps/web/src/api/contenus.test.ts` [nouveau]
- `apps/web/src/config/disponibilite*.ts` [nouveau]
- `apps/web/src/defilement/**` [nouveau]
- `apps/web/src/i18n/dictionnaires/defilement.*` [nouveau]
- `apps/web/src/i18n/dictionnaires/categories.*` [nouveau]
- `apps/web/src/composants/Photo/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-photo/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-bouton-pause/**` [nouveau]
- `apps/web/e2e/tests/demo/c-photo.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-bouton-pause.spec.ts` [nouveau]
- `apps/web/public/demo/**` [nouveau] (« `c-photo` et démonstrations web » du § 14, absent de sa table des lots)
- `docs/composants/c-photo.md` [nouveau]
- `docs/composants/c-bouton-pause.md` [nouveau]
- `docs/superpowers/plans/accueil-actualites/2-socle-web.md` (ce plan : Avancement)

## Fichiers en lecture seule

Tout le reste, en particulier `apps/web/src/config/{navigation,site}.ts`, `src/i18n/*.ts`,
`src/composants/{Button,Demo}/**`, `src/proxy.ts`, `apps/web/e2e/outils/**`, `package.json`, `design/**`.

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue** (jamais de modification de ces fichiers depuis ce lot).

## Contraintes globales

- Test écrit d'abord et vu en échec ; aucun mock de la base ni de l'ORM ; ne jamais modifier le code de production pour
  faire passer un test ; 100 % du code modifié couvert, pages de démonstration comprises ; ni `retry` ni attente fixe
  (fausses horloges de Vitest et `page.clock` de Playwright) ; toutes les commandes passent par `make`.
- Tests de composants clients : première ligne `// @vitest-environment jsdom`.
- Styles : tokens seulement, BEM, mobile d'abord. Stylelint refuse couleurs en dur, `rgb()` hors `abstracts/`, et
  `px`/`rem` dans `font-size`, `margin`, `padding`, `gap`, `border-radius`, `box-shadow`.
- Chemins `src/…`, `public/…`, `e2e/…` relatifs à `apps/web/` dans les tâches.

## Points de revue

1. § 14 : `ImageServie`, `Photo`, `adresseDisponible`, `useDefilement`, `BoutonPause` ont exactement les noms et
   signatures du contrat ; les types JSON le recopient sans champ ajouté ni retiré.
2. § 12 « utilisables au clavier… avec pause ; aucun mouvement automatique en mouvement réduit » : prouvé ici par le hook
   et la démonstration `c-bouton-pause` (WCAG 2.2.2) ; les lots 9 et 10 le reprouvent sur leurs composants. Le balayage au
   doigt leur revient.
3. § 12 « Aucun lien vers une page absente » : `adresseDisponible` rend `undefined` tant que le registre ne déclare pas
   la page, et le test passe quel que soit l'état du registre (lot 12 fusionné ou non).
4. § 9 : `Photo` réserve la place (`width`, `height`), compose `srcset` et diffère sauf `prioritaire`. **Différée ne veut
   pas dire jamais chargée** : une image cachée mais dans l'écran est téléchargée ; le lot 9 ne doit rendre les photos
   suivantes du carrousel que juste avant de les montrer.
5. § 12 « chaque nouveau composant a sa fiche et sa démonstration » et axe aux cinq largeurs pour les deux composants.
6. Les tokens de la tâche 1 sont complets : un lot aval ne peut pas en ajouter.

Pour toute UI : un test e2e **et** un contrôle visuel à 375, 768, 1024, 1440 et 1920 px.

---

### Tâche 1 : tokens de la mission

**Fichiers :**
- Modifier : `src/styles/abstracts/_tokens.scss`
- Test : `src/styles/tokens.test.ts`

**Interfaces :**
- Produit : les tokens ci-dessous, relevés dans `design/source/Accueil.dc.html` et `Actualites.dc.html`.

Couleurs :

| Token | Valeur | Usage (lot) |
|---|---|---|
| `$color-ink-prose` | `#2a2a2a` | texte d'un article (11, 13) |
| `$color-on-dark-soft` | `#d6d6d6` | sur-titre et chapô du carrousel (9) |
| `$color-on-dark-hover` | `#ececec` | survol du bouton blanc du carrousel (9) |
| `$color-on-dark-border` | `rgb(255 255 255 / 70%)` | bouton secondaire et flèches sur fond sombre (9, 10) |
| `$color-on-dark-border-soft` | `rgb(255 255 255 / 40%)` | flèches rondes du carrousel (9) |
| `$color-on-dark-track` | `rgb(255 255 255 / 30%)` | piste des onglets, bordure des chiffres clés (8, 9) |
| `$color-on-dark-fill` | `rgb(255 255 255 / 10%)` | fond des flèches, survols sur fond sombre (9, 10) |
| `$color-kpi-cell` | `rgb(0 0 0 / 18%)` | fond d'une tuile de chiffre (8) |

Dégradés, ombre et filtres (les couleurs en `rgb()` ne sont permises qu'ici) :

```scss
$gradient-hero: (
  linear-gradient(90deg, rgb(20 20 20 / 94%) 0%, rgb(20 20 20 / 62%) 48%, rgb(20 20 20 / 18%) 100%),
  linear-gradient(0deg, rgb(20 20 20 / 96%) 0%, rgb(20 20 20 / 30%) 38%, transparent 62%)
);
$gradient-hero-mobile: linear-gradient(0deg, rgb(20 20 20 / 97%) 0%, rgb(20 20 20 / 55%) 50%, rgb(20 20 20 / 15%) 100%);
$gradient-game-panel: linear-gradient(0deg, rgb(14 14 14 / 95%) 0%, rgb(14 14 14 / 45%) 45%, rgb(14 14 14 / 5%) 100%);
$gradient-game-section: linear-gradient(180deg, rgb(14 14 14 / 55%) 0%, rgb(14 14 14 / 20%) 45%, rgb(14 14 14 / 70%) 100%);
$gradient-kpi: radial-gradient(ellipse at 85% 0%, rgb(255 255 255 / 14%) 0%, transparent 55%);
$gradient-glare: radial-gradient(circle at var(--gx, 50%) var(--gy, 50%), rgb(255 255 255 / 22%), transparent 45%);
$shadow-panel-edge: inset 0 0 0 1px rgb(255 255 255 / 8%);
$filter-game-background: blur(30px) brightness(0.45) saturate(1.15);
$filter-game-side: brightness(0.55);
```

Échelle typographique, nouvelles clés de `$type-scale` (mobile / desktop / interligne). Les maquettes des pages
d'actualités sont en Geist : en Rajdhani capitales (spec § 4), tailles reprises, interlignes resserrés.

| Clé | Valeurs | Usage |
|---|---|---|
| `stat` | 38px / 64px / 1 | valeur d'un chiffre clé (8) |
| `jeu` | 42px / 88px / 0.9 | nom du jeu actif (10) |
| `titre-vedette` | 22px / 38px / 1.1 | titre de la grande image (12) |
| `jeu-code` | 15px / 24px / 1 | code d'un jeu (10) |
| `jeu-vertical` | 16px / 22px / 1 | nom vertical d'un panneau latéral (10) |
| `jeu-marque` | 150px / 260px / 1 | code en filigrane (10) |
| `tableau` | 15px / 15px / 1.4 | cellules d'un tableau d'article (11) |
| `titre-carte-sm` | 15px / 19px / 1.2 | carte `liste`, `ligne`, `liee` ; tournoi lié (8, 13) |
| `chapo` | 18px / 21px / 1.5 | chapô de l'article (13) |
| `article` | 17px / 18px / 1.7 | paragraphes et listes (11) |
| `article-h2` | 21px / 26px / 1.2 | intertitre 2 (11) |
| `article-h3` | 18px / 20px / 1.3 | intertitre 3 (11) |
| `citation` | 19px / 24px / 1.45 | citation (11) |

Le reste des maquettes prend les clés existantes : titre du carrousel `display` ; titre de page et « Pourquoi nous
rejoindre » `h1` ; titres de section `h2` ; titres de carte et d'avantage `h3` ; textes `lead` ou `body` ; métadonnées,
légendes et en-têtes de tableau `meta` ; boutons et onglets `button`.

Espacements : ajouter à `$space` les clés `7: 28px`, `9: 36px`, `11: 44px`, `12: 48px`, `16: 64px`, `20: 80px`.
Une valeur de maquette hors grille de 4 s'arrondit au multiple de 4 supérieur (6 → 8, 10 → 12, 14 → 16, 18 → 20).

Tailles, rayons, mouvement :

| Tokens | Valeurs |
|---|---|
| `$radius-media`, `$radius-box` | `6px` (images d'article et de liste), `8px` (tuile d'icône, tournoi lié) |
| `$reading-width`, `$article-header-width`, `$article-figure-width` | `680px`, `880px`, `1200px` |
| `$hero-height-mobile`, `$hero-height`, `$hero-content-max`, `$hero-text-max` | `640px`, `860px`, `900px`, `680px` |
| `$intro-max` (chapô d'une section de l'accueil) | `640px` |
| `$hero-nav-reserve-mobile`, `$hero-nav-reserve` | `84px`, `170px` |
| `$coverflow-height`, map `base`, `md`, `lg` | `380px`, `460px`, `540px` |
| `$coverflow-active`, map `base`, `md`, `lg`, `xl` | `231px`, `440px`, `600px`, `760px` |
| `$coverflow-side`, map `base`, `md`, `lg`, `xl` | `52px`, `96px`, `120px`, `150px` |
| `$coverflow-perspective`, `$coverflow-content` | `1800px`, `640px` |
| `$coverflow-angle`, `$coverflow-scale` | `24deg`, `0.9` |
| `$icon-box-sm`, `$icon-box`, `$icon-size` | `42px`, `48px`, `24px` |
| `$stat-corner` | `14px` |
| `$join-intro-width` | `380px` |
| `$community-cover-height`, `$avatar-community` | `120px`, `56px` |
| `$logo-tile-height-sm`, `$logo-tile-height`, `$logo-tile-width-sm` | `88px`, `104px`, `120px` |
| `$rail-card-community`, `$rail-card-tournament` | `260px`, `296px` |
| `$news-thumb`, `$search-width` | `96px`, `320px` |
| `$glitch-offset` | `5px` |
| `$ease-wipe`, `$ease-zoom` | `cubic-bezier(0.76, 0, 0.24, 1)`, `cubic-bezier(0.2, 0.6, 0.2, 1)` |
| `$dur-glitch`, `$dur-rise`, `$dur-wipe`, `$dur-fade` | `0.5s`, `0.7s`, `0.85s`, `1s` |
| `$dur-game`, `$dur-slide`, `$dur-zoom` | `3.8s`, `6.5s`, `7.5s` |

Déjà là, à ne pas dupliquer : `#e0e0e0` → `$color-line` ; bordure `#c8c8c8` de la recherche → `$color-field-border` ;
texte `#8a8a8a` → `$color-ink-3` ; `.04em` → `$tracking-button` ; effet glitch en gris (spec § 4) : `$color-line-strong`
et `$color-ink-4`. Ne pas reprendre le bandeau « flash » (`.tk`), absent du § 6.

- [ ] **Étape 1** : dans `tokens.test.ts`, ajouter une ligne `test.each` par couleur, dégradé, ombre, filtre et token de
  taille ou de mouvement (valeur ci-dessus) ; une par clé typographique (test « ajoute %s à l'échelle ») ; un
  `test.each` « sp(%s) vaut %s » sur `sp(7)`, `sp(9)`, `sp(11)`, `sp(12)`, `sp(16)`, `sp(20)`.
- [ ] **Étape 2** : `make test-cible T=apps/web/src/styles` : rouge. Ajouter les tokens : vert.
- [ ] **Étape 3** : `make lint` ; cocher ; commit.

### Tâche 2 : types JSON, noms des catégories et `Photo`

**Fichiers :**
- Créer : `src/i18n/dictionnaires/categories.{fr,en}.ts`, `src/api/images.ts`, `src/api/contenus.ts`, `src/composants/Photo/Photo.tsx`, `src/composants/Photo/photo.scss`
- Test : `src/api/contenus.test.ts`, `src/composants/Photo/Photo.test.tsx`

**Interfaces :**
- Produit :

```ts
// api/images.ts
export type Image = { adresse: string; largeur: number; hauteur: number; partage: string;
  declinaisons: { largeur: number; adresse: string }[] };
export type ImageServie = Image;
// composants/Photo/Photo.tsx (composant serveur)
export function Photo(p: { image: ImageServie; description?: string; sizes: string; prioritaire?: boolean }): ReactNode;
```

- `api/contenus.ts` exporte `Categorie`, `ArticleResume`, `Segment`, `Bloc`, `Accueil`, recopiés **à l'identique** du
  § 14 (« Réponses JSON ») ; `Image` vient de `./images`. Ni `Liste` ni `Article` : ils restent aux lots 12 et 13.
- `dictionnaires/categories.{fr,en}.ts`, chacun `satisfies Record<Categorie, string>`, seule source des noms (lots 8, 9, 12,
  13) : `competition` Compétition / Competition, `institution` Institution / Institution, `selection` Sélection nationale /
  National team, `communaute` Communauté / Community.
- `Photo` rend un seul `<img class="c-photo">` : `src={image.adresse}`, `srcSet` « `adresse largeur w` » joint par
  `, ` dans l'ordre reçu, `sizes`, `width`, `height`, `alt={description ?? ''}`, `decoding="async"` ;
  `prioritaire` : `loading="eager"` et `fetchPriority="high"` ; sinon `loading="lazy"` sans `fetchPriority`.
  Sans déclinaison : ni `srcset` ni `sizes`. Désactiver `@next/next/no-img-element` avec son motif, comme `Card.tsx`.
- `photo.scss` : `.c-photo { display: block; width: 100%; height: auto; object-fit: cover; }`. Pas de propriété
  `className` : un composant parent cadre par `.c-x__media .c-photo`.

- [ ] **Étape 1** : tests (`renderToStaticMarkup`, cibler la balise `<img …>` : React 19 peut ajouter un
  `<link rel="preload">` devant une image non différée).
  - « compose srcset et réserve la place » : `srcset="/a-480.webp 480w, /a-768.webp 768w"` (casse ignorée), `sizes`,
    `width="1200"`, `height="675"`, `alt="Stage"`.
  - « différée sauf si prioritaire » : par défaut `loading="lazy"` et aucun `fetchpriority` ; prioritaire :
    `loading="eager"` et `/fetchpriority="high"/i`.
  - « sans description, l'image est décorative » : `alt=""`.
  - « sans déclinaison, ni srcset ni sizes ».
  - `contenus.test.ts` : un objet `satisfies Bloc` par type de bloc (six), dont les `type` collectés valent la liste
    attendue ; sous `// @ts-expect-error`, un bloc `type: 'video'`, un intertitre `niveau: 4`, un alignement
    `'centre'`, une catégorie `'competitions'`. L'échec se voit avec `make typecheck`.
- [ ] **Étape 2** : rouge, implémenter, `make test-cible T="apps/web/src/api apps/web/src/composants/Photo"` et
  `make typecheck` verts (vérifie au passage le nom `fetchPriority` dans les types React installés).
- [ ] **Étape 3** : cocher ; commit.

### Tâche 3 : démonstration `c-photo` et images de démonstration

**Fichiers :**
- Créer : `public/demo/photo-{1,2,3}-{480,768,1200}.svg` ; `demo/composants/c-photo/{page.tsx,textes.ts,images.ts,demo-photo.scss}` ;
  `docs/composants/c-photo.md`
- Test : `demo/composants/c-photo/{page.test.tsx,images.test.ts}`, `e2e/tests/demo/c-photo.spec.ts`

(`demo/composants/…` désigne `src/app/[langue]/(demo)/demo/composants/…`)

**Interfaces :**
- Consomme : `Photo`, `PageDemo`, `Exemple`, `metadonnees`, `choisir`, `verifierDemo`.
- Produit, pour les démonstrations des lots 8 à 11 :
  `export function imageDemo(numero: 1 | 2 | 3 | 4 | 5): ImageServie;` (dans `images.ts`). Les numéros 4 et 5 reprennent
  les motifs 1 et 2. `largeur: 1200`, `hauteur: 675`, `adresse` et `partage` = la déclinaison 1200.

Images : SVG écrits à la main, formes abstraites en gris (dépôt public, et aucune commande permise ne redimensionne une
photo), `viewBox="0 0 1600 900"`, `width`/`height` propres à la déclinaison (480×270, 768×432, 1200×675). Une
déclinaison porte sa largeur en texte dans le dessin. Le proxy sert `/demo/*.svg` en local et le refuse en production,
comme le reste des démonstrations.

Démonstration : « Différée » (`sizes="100vw"`), « Prioritaire », « Sans déclinaison », « Décorative ». Textes FR et EN
dans `textes.ts`, forme de `c-skeleton/textes.ts`.

- [ ] **Étape 1** : tests.
  - `images.test.ts` : « chaque déclinaison désigne un fichier de public/ aux dimensions annoncées » : pour 1 à 5, le
    fichier existe et son attribut `width` égale `largeur`.
  - `page.test.tsx` : modèle de `c-card/page.test.tsx` (titres FR/EN, métadonnées non indexées, langue inconnue 404).
  - e2e « conforme en FR et EN » : `verifierDemo(page, info, 'c-photo')`.
  - e2e « la déclinaison suit la largeur de l'écran » : `currentSrc` de l'image « Différée » finit par `-480.svg` à
    375, `-768.svg` à 768, `-1200.svg` à 1024, 1440 et 1920.
  - e2e « la place est réservée avant le chargement » : `page.route('**/demo/*.svg', r => r.abort())`, puis hauteur de
    l'image prioritaire = largeur × 9 / 16 à 1 px près.
- [ ] **Étape 2** : rouge, implémenter, `make test-cible T="apps/web/src/app/[langue]/(demo)/demo/composants/c-photo"`,
  puis `make e2e ARGS="tests/demo/c-photo.spec.ts"` (jeton e2e).
- [ ] **Étape 3** : fiche (forme de `c-card.md`, « Lot : Accueil et actualités, socle web ») ; cocher ; commit.

### Tâche 4 : `adresseDisponible`

**Fichiers :**
- Créer : `src/config/disponibilite.ts`
- Test : `src/config/disponibilite.test.ts`

**Interfaces :**
- Consomme : `PAGES`, `ClePage`, `localiser`, `Langue`.
- Produit : `export function adresseDisponible(cle: ClePage, langue: Langue, slug?: string): string | undefined;`

- [ ] **Étape 1** : tests. Ils posent eux-mêmes `PAGES.jeux.disponible` (vrai ou faux) et le restaurent en `afterEach` :
  - « une page non déclarée n'a pas d'adresse » : `undefined`, avec et sans slug ;
  - « une page déclarée a l'adresse de sa langue » : `/jeux`, `/en/jeux` ;
  - « le slug s'ajoute au chemin » : `/jeux/tekken-8`, `/en/jeux/tekken-8` ;
  - « un chemin à deux segments est repris du registre » : `bureau` déclaré → `/federation/bureau`.
- [ ] **Étape 2** : rouge, implémenter, `make test-cible T=apps/web/src/config`.
- [ ] **Étape 3** : cocher ; commit.

### Tâche 5 : `useDefilement`

**Fichiers :**
- Créer : `src/defilement/useDefilement.ts`, `src/defilement/substitut.ts`
- Test : `src/defilement/useDefilement.test.tsx`

**Interfaces :**
- Produit (signature du § 14, `'use client'`, `duree` en millisecondes, `FocusEvent` et `PointerEvent` de React) :

```ts
export function useDefilement(o: { nombre: number; duree: number }): { courant: number; aller(n: number): void;
  suivant(): void; precedent(): void; enPause: boolean; basculerPause(): void; parVisiteur: boolean;
  automatique: boolean; anime: boolean;
  zone: { onPointerEnter(e: PointerEvent): void; onPointerLeave(e: PointerEvent): void;
    onFocus(e: FocusEvent): void; onBlur(e: FocusEvent): void } };
// substitut.ts, pour les tests (jsdom n'a pas matchMedia)
export function installerSubstitutMatchMedia(reduit?: boolean): { changer(reduit: boolean): void; retirer(): void };
```

Règles (elles précisent la signature) :
- `enPause` : **seulement** la pause demandée par le bouton. Survol, focus, onglet caché et mouvement réduit ne la
  changent pas : ils mettent `anime` à faux. Le libellé du bouton ne bouge donc pas au survol.
- `automatique` : le défilement est **possible** (`nombre > 1`, page hydratée, mouvement non réduit). Faux au rendu serveur.
  Pause, survol, focus et onglet caché ne le changent pas : le lot 10 y lit son mode d'affichage.
- `anime` : le défilement **court en ce moment** (`automatique`, et ni pause, ni survol, ni focus, ni onglet caché).
- **Écran tactile** : seul un pointeur `mouse` compte comme survol (`pointerType`), et seul un focus visible
  (`e.target.matches(':focus-visible')`) suspend. Sinon, toucher « Reprendre » laisserait le focus sur le bouton et le
  défilement resterait arrêté. À vérifier : `:focus-visible` et `pointerType` dans le jsdom installé ; à défaut, le prouver au
  navigateur.
- Minuteur d'une `duree` entière, relancé à chaque changement d'image et à chaque reprise (pas de reste conservé).
- `aller`, `suivant`, `precedent` bouclent et posent `parVisiteur: true` ; l'avance automatique le remet à faux.
- `onBlur` ne lève la pause que si `relatedTarget` est hors de `currentTarget`.
- `nombre` à 0 ou 1 : `courant` 0, pas de minuteur ; `nombre` qui diminue : `courant` revient à 0 s'il en sort.
- Onglet et mouvement réduit : `useSyncExternalStore` sur `visibilitychange` et sur
  `matchMedia('(prefers-reduced-motion: reduce)')`, avec désabonnement.

- [ ] **Étape 1** : tests (`renderHook`, `vi.useFakeTimers`, substitut) :
  - « avance après la durée et boucle » (3 images, 6500 : rien à 6499, puis 1, 2, 0 ; `parVisiteur` faux) ;
  - « le survol suspend et la sortie relance pour une durée entière » ;
  - « le focus suspend ; passer d'un élément à l'autre dans la zone ne relance pas ; en sortir relance » ;
  - « un onglet caché suspend » (`visibilityState` redéfini, événement émis) ;
  - « en mouvement réduit rien n'avance, et le réglage changé en cours de route est suivi » ;
  - « la pause du bouton tient après la sortie du survol et du focus, jusqu'à la relance » ;
  - « le survol ne change ni enPause ni automatique ; la pause ne change pas automatique » ;
  - « un toucher ne vaut pas un survol » (`pointerType: 'touch'` : le défilement continue) ;
  - « aller, suivant, précédent bouclent et marquent le visiteur » (`aller(-1)` → 2) ; la durée repart de zéro ;
  - « zéro ou une image : rien ne défile, `courant` reste 0 » ;
  - « moins d'images : courant revient dans les bornes » ;
  - « au rendu serveur, automatique et anime sont faux » (`renderToStaticMarkup` d'un composant d'essai) ;
  - « au démontage, minuteur et écouteurs sont retirés » (`vi.getTimerCount()` à 0).
- [ ] **Étape 2** : rouge, implémenter, `make test-cible T=apps/web/src/defilement`.
- [ ] **Étape 3** : cocher ; commit.

### Tâche 6 : `BoutonPause` et sa démonstration

**Fichiers :**
- Créer : `src/defilement/{BoutonPause.tsx,bouton-pause.scss}` ; `src/i18n/dictionnaires/defilement.{fr,en}.ts` ;
  `demo/composants/c-bouton-pause/{page.tsx,Demonstration.tsx,demo-bouton-pause.scss}` ; `docs/composants/c-bouton-pause.md`
- Test : `src/defilement/BoutonPause.test.tsx`, `demo/composants/c-bouton-pause/{page,Demonstration}.test.tsx`,
  `e2e/tests/demo/c-bouton-pause.spec.ts`

**Interfaces :**
- Produit :
  `export function BoutonPause(p: { enPause: boolean; onBascule(): void; libelles: { pause: string; reprendre: string } }): ReactNode;`
- Dictionnaire : `pause` « Mettre en pause le défilement » / « Pause automatic scrolling » ; `reprendre` « Reprendre le
  défilement » / « Resume automatic scrolling » ; `demo` : titre, précédent, suivant, « Image {n} sur {total} » (fonction).
  Les lots 9 et 10 y lisent `pause` et `reprendre`.

`BoutonPause` : `<button type="button" class="c-bouton-pause">`, `aria-label` selon `enPause` (pas d'`aria-pressed`,
le libellé change déjà), icône SVG `aria-hidden` (deux barres, ou triangle). Rendu nul avant hydratation (sans
JavaScript, pas de bouton mort) et masqué par `@include reduced-motion` (rien ne défile). Carré de `$control-lg`, rond,
`color: inherit`, bordure `currentColor`, anneau `focus-ring` à `outline-color: currentColor` : lisible sur fond sombre.

Démonstration (cliente, libellés en propriétés) : zone portant `{...zone}`, trois images textuelles, précédent,
suivant, `BoutonPause`, `duree: 6500` ; l'image courante est annoncée (`aria-live="polite"`) seulement si `parVisiteur`,
`off` sinon ; exemple sur fond sombre (`Exemple sombre`).

- [ ] **Étape 1** : tests.
  - `BoutonPause.test.tsx` : « nomme l'action possible » (pause, puis reprendre) ; « un clic bascule » ; « rien au rendu
    serveur » (`renderToStaticMarkup` = `''`).
  - `Demonstration.test.tsx` : « suivant change d'image et l'annonce » ; « l'avance automatique n'est pas annoncée ».
  - `page.test.tsx` : modèle de `c-card/page.test.tsx`.
  - e2e, `page.clock.install()` avant `goto`, `attendreHydratation`, souris hors zone :
    - « conforme en FR et EN » (`verifierDemo`) ;
    - « défile seul » : `page.clock.runFor(6500)` → « Image 2 sur 3 » ;
    - « la pause tient jusqu'à la relance » : clic, focus et souris retirés, `runFor(20000)` → image inchangée ;
      « Reprendre », focus et souris retirés, `runFor(6500)` → image suivante ;
    - « le survol et le focus clavier suspendent » ;
    - « au doigt, pause puis reprendre relance le défilement » (`hasTouch`, `tap()` deux fois, `runFor(6500)` → image
      suivante) ;
    - « au clavier, précédent, suivant et pause sont atteignables et agissent » ;
    - « mouvement réduit : rien ne défile et le bouton est masqué » (`emulateMedia`) ;
    - « zone tactile d'au moins 44 px » (`zonesTropPetites` vide) ;
    - sans JavaScript : aucun `.c-bouton-pause`.
- [ ] **Étape 2** : rouge, implémenter,
  `make test-cible T="apps/web/src/defilement apps/web/src/app/[langue]/(demo)/demo/composants/c-bouton-pause"`,
  puis `make e2e ARGS="tests/demo/c-bouton-pause.spec.ts"` (jeton e2e).
- [ ] **Étape 3** : fiche (composant, contrat de `useDefilement` et règles de la tâche 5 ; « avec une seule image, le
  parent ne rend pas le bouton ») ; cocher ; commit.

---

### Tâche 7 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] Tests ciblés du lot : `make test-cible T="apps/web/src/styles apps/web/src/api apps/web/src/config apps/web/src/defilement apps/web/src/composants/Photo apps/web/src/app/[langue]/(demo)/demo/composants"`.
- [ ] `make coverage-diff BASE=feature/accueil-actualites` : 100 % du code modifié.
- [ ] `make check-generated` et `make migrations-check` : sans objet (ni API, ni modèle), attendus verts.
- [ ] `make poids` vert (les tokens ne doivent pas alourdir les pages mesurées).
- [ ] `make e2e ARGS="tests/demo/c-photo.spec.ts tests/demo/c-bouton-pause.spec.ts tests/demo/composants.spec.ts"`, avec
  le jeton e2e du superviseur ; contrôle visuel des captures à 375, 768, 1024, 1440 et 1920 px.
- [ ] Périmètre : `make devteam-perimetre LOT=2-socle-web PLAN=docs/superpowers/plans/accueil-actualites/2-socle-web.md BASE=origin/feature/accueil-actualites` ;
  attendu : « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée, jamais le plan modifié pour la faire
  disparaître).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
