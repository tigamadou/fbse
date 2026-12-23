# Cartes de l'accueil et des actualités — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : livrer `c-news-card`, `c-community-card`, `c-stat-tile`, `c-join-benefits`, `c-logo-row` et `c-card` sans
lien, avec leur démonstration, leur test navigateur et leur fiche.

**Architecture** : composants serveur qui reçoivent données, `langue` et adresses en propriétés, sans appel à l'API. Un
seul composant client : le compteur de `c-stat-tile`. Sans `href`, le contenu s'affiche sans lien.

**Stack** : Next.js 16, React 19, TypeScript, SCSS natif (BEM), Vitest (`renderToStaticMarkup`, jsdom et Testing Library
pour le client), Playwright et axe.

**Spec** : `docs/superpowers/specs/2026-12-23-2a-accueil-actualites.md` (§ 6, et § 14 « Organisation du travail » ; elle
fait autorité). Plan de la mission `accueil-actualites`, lot 8-cartes sur 14.

## Exécution

- **Mission** : `accueil-actualites` · **Issue** : à créer
- **Branche** : `feature/accueil-actualites-8-cartes` · **Base** : `feature/accueil-actualites` · **Profil** : web
- **Dépendances** : `2-socle-web` (lots qui doivent être fusionnés dans la base avant de démarrer).
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne, au format
  Conventional Commits en français, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon,
  aucun commit sans demande explicite. Jamais de commit sur `develop` ni `main`, jamais de `--force`, jamais de
  `--no-verify`.

## Avancement

Statut : 🟡 en cours · Prochaine tâche : 2

- [x] **Tâche 1** `c-news-card` · `feature/accueil-actualites-8-cartes`
- [ ] **Tâche 2** `c-community-card`
- [ ] **Tâche 3** `c-stat-tile`
- [ ] **Tâche 4** `c-join-benefits`
- [ ] **Tâche 5** `c-logo-row`
- [ ] **Tâche 6** `c-card` sans lien
- [ ] **Tâche 7** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours
de tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la prochaine
étape.

## Fichiers du lot (exclusifs)

- `apps/web/src/composants/NewsCard/**` [nouveau]
- `apps/web/src/composants/CommunityCard/**` [nouveau]
- `apps/web/src/composants/StatTile/**` [nouveau]
- `apps/web/src/composants/JoinBenefits/**` [nouveau]
- `apps/web/src/composants/LogoRow/**` [nouveau]
- `apps/web/src/composants/Card/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-news-card/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-community-card/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-stat-tile/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-join-benefits/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-logo-row/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-card/**`
- `apps/web/e2e/tests/demo/c-news-card.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-community-card.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-stat-tile.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-join-benefits.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-logo-row.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-card.spec.ts`
- `docs/composants/c-news-card.md` [nouveau]
- `docs/composants/c-community-card.md` [nouveau]
- `docs/composants/c-stat-tile.md` [nouveau]
- `docs/composants/c-join-benefits.md` [nouveau]
- `docs/composants/c-logo-row.md` [nouveau]
- `docs/composants/c-card.md`
- `apps/web/src/i18n/dictionnaires/accueil-cartes.*` [nouveau]
- `apps/web/src/i18n/dictionnaires/cartes.*`
- `docs/superpowers/plans/accueil-actualites/8-cartes.md` (ce plan : Avancement)

## Fichiers en lecture seule

Tout le reste, notamment :

- `apps/web/src/styles/**` (tokens, mixins, lot 2) ;
- `apps/web/src/composants/Photo/**`, `apps/web/src/api/{images,contenus}.ts`, `apps/web/public/demo/**` (lot 2) ;
- `apps/web/src/i18n/{langues,dictionnaire,formats}.ts`, `apps/web/src/composants/{Demo,Button}/**` ;
- `apps/web/e2e/outils/**`, `design/**`.

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue** (jamais de modification de ces fichiers depuis ce lot).

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM ; 100 % du code modifié couvert ; ni
  `retry` ni attente fixe ; ne jamais changer le code de production pour faire passer un mauvais test. `make` seulement.
- **Avant la tâche 1**, lire le code fusionné du lot 2 : `_tokens.scss`, `Photo.tsx` (balisage rendu), `api/images.ts`,
  `api/contenus.ts` (`ArticleResume`, `Categorie`, `Accueil`), contenu de `public/demo/`. Il faut l'entrée
  `'stat': (mobile: 38px, desktop: 64px, lh: 1)` dans `$type-scale`. Si elle manque sous ce nom ou un équivalent, ou si
  un type ou `Photo` manque, **s'arrêter et le signaler**.
- Composants serveur, sauf `Compteur.tsx`. Aucun texte en dur ; `choisir(langue, { fr, en })`. Dossier `XY/`, fichiers
  `XY.tsx`, `XY.test.tsx`, `x-y.scss` importé par le composant, `@use 'abstracts' as *;`.
- Liens : `<a>`, jamais `next/link` ; `href` reçu déjà localisé. Images : seulement par `Photo` (sauf `Card`, inchangé).
- Couleurs issues des tokens (`color-mix` d'un token permis) ; `font-size`, `margin`, `padding`, `gap`, `border-radius`,
  `box-shadow` sans px ni rem écrits (`sp()`, `type()`, tokens). Texte gris : `$color-ink-3` au minimum.
- Mobile d'abord. `min-width: 0` et `overflow-wrap: anywhere` sur tout texte venu des données.
- Démonstrations sur le modèle de `demo/composants/c-card/page.tsx` (`generateMetadata`, `indexer: false`, `PageDemo`,
  `Exemple`), textes dans `accueil-cartes.demo`, données fictives, images de `public/demo/`, aucune photo ajoutée.

## Points de revue

1. § 12 « Aucun lien vers une page absente » : sans `href`, **aucun `<a>`**, aucun survol qui laisse croire à un clic ;
   avec `href`, le lien revient sans autre changement.
2. § 6 : chiffre final présent dans le HTML serveur, lu une seule fois par un lecteur d'écran ; animation unique, absente
   en mouvement réduit.
3. § 6 : la rangée de logos défile en mobile **au clavier** comme au doigt, sans débordement de la page.
4. § 4 : « Compétition » au singulier ; « sur tous les jeux officiels ».
5. § 12 : texte non traduit marqué `lang="fr"` dans une carte, sans mention.
6. § 12 « Ensemble » : une fiche et une démonstration par nouveau composant ; aucune erreur axe (WCAG 2.1 A et AA) ; aucun
   débordement, en FR et en EN (+30 %).
7. Zone tactile ≥ 44 px, anneau de focus visible (blanc sur fond sombre).

Pour toute UI : un test e2e **et** un contrôle visuel à 375, 768, 1024, 1440 et 1920 px.

---

### Tâche 1 : `c-news-card`

**Fichiers :**
- Créer : `composants/NewsCard/{NewsCard.tsx,news-card.scss}`, `dictionnaires/accueil-cartes.{fr,en}.ts`, démonstration
  `c-news-card/`, `c-news-card.md`
- Test : `composants/NewsCard/NewsCard.test.tsx`, `e2e/tests/demo/c-news-card.spec.ts`

**Interfaces :**
- Consomme : `ArticleResume`, `Categorie`, `Photo`, `formaterDate`, `Langue`.
- Produit (contrat § 14, à l'identique) :

```ts
export function NewsCard(p: { article: ArticleResume; langue: Langue; href?: string;
  variante?: 'accueil' | 'liste' | 'ligne' | 'liee'; niveau?: 2 | 3; sizes: string }): ReactNode;
```

Défauts : `variante='accueil'`, `niveau=3`.

**Noms des catégories** : importés de `dictionnaires/categories.{fr,en}.ts` (lot 2), jamais redéfinis.

Balisage : `<article class="c-news-card c-news-card--<variante>">` ; dans le DOM, le titre
(`<hN class="c-news-card__titre">`, contenant `<a class="c-news-card__lien">` si `href`) vient avant le média
(`c-news-card__media`), placé au-dessus ou à gauche par CSS. Puis `c-news-card__meta` et, selon la variante,
`c-news-card__chapo`. `article.langue !== langue` : `lang={article.langue}` sur le titre et le chapô seulement. Photo :
`<Photo image sizes />` sans description (décorative). Sans image : `<span class="c-news-card__vide" aria-hidden="true">`
sur fond `$color-line`. Lien étendu et anneau de focus comme `card.scss` (`::after`, `isolation: isolate`).

| Variante | Contenu | Mise en forme (maquette) |
|---|---|---|
| `accueil` | catégorie posée sur la photo, titre | cadre 1 px `$color-line`, `$radius-card`, fond `surface` ; corps `sp(4)`, `sp(5)` dès `lg` ; étiquette à `sp(3)` du coin, fond `surface`, `$font-display` 700 capitales, `$tracking-status`, `type(meta)` |
| `liste` | catégorie encadrée, date, titre, chapô | sans cadre, `gap: sp(3)` ; photo `$radius-button` ; chapô `type(label)`, `ink-2` |
| `ligne` | « catégorie · date », titre, chapô | sous `md` : grille `sp(22) + sp(2)` puis `minmax(0, 1fr)`, image carrée, chapô masqué, filet bas, `padding-block: sp(3)` ; dès `md` : même aspect que `liste` |
| `liee` | « catégorie · date », titre | comme `liste`, sans chapô |

Photo en `aspect-ratio: 16 / 10` partout (§ 6), hors vignette carrée de `ligne`. Titre : `@include display-title(h3)` pour `accueil`,
`display-title(titre-carte-sm)` pour les autres variantes.
Date : `formaterDate(new Date(article.publie_le), langue)`, dans `<time datetime={article.publie_le}>`. Survol, **avec
lien seulement** (`:has(.c-news-card__lien)`) : la photo passe à `scale(1.06)` ; rien en mouvement réduit.

- [ ] **Étape 1** : tests, à voir échouer.
  - `avec href, un seul lien qui porte le titre` ; `sans href, aucun lien et le titre reste lisible` (quatre variantes).
  - `écrit la catégorie dans la langue de la page` : 4 catégories × 2 langues, « Compétition » au singulier.
  - `l'accueil ne montre ni date ni chapô` ; `la liste montre date et chapô` ; `l'article lié montre la date sans chapô`.
  - `un article non traduit marque titre et chapô en français, sans mention` (`langue="en"`, `article.langue="fr"` :
    deux `lang="fr"`) ; `un article dans la langue de la page n'ajoute aucun lang`.
  - `sans image, réserve un fond décoratif et ne rend aucune balise img` ; `transmet sizes à la photo, différée`.
  - `le niveau du titre est choisi par la page`.
  - e2e : `verifierDemo` ; `la variante ligne devient une carte à partir de 768 px` (boîtes : image à gauche du titre à
    375, au-dessus ailleurs) ; `un clic sur la photo suit le lien`, y compris `javaScriptEnabled: false` ; `sans href, le
    survol ne bouge pas la photo` ; `un titre très long ne déborde pas` (`scrollWidth <= clientWidth`).
- [ ] **Étape 2** : implémenter ; démonstration : quatre variantes, avec et sans lien, sans image, texte non traduit,
  titre d'un seul mot de 40 caractères.
- [ ] **Étape 3** : tout vert ; cocher ; commit `feat(web): ajoute le composant c-news-card`.

### Tâche 2 : `c-community-card`

**Fichiers :** `composants/CommunityCard/{CommunityCard.tsx,community-card.scss,CommunityCard.test.tsx}`, démonstration
`c-community-card/`, `c-community-card.spec.ts`, `c-community-card.md`, clés `membre`, `membres`, `plateformes` dans
`cartes.{fr,en}.ts`.

**Interfaces :** `CommunityCard(p: { communaute: Accueil['communautes'][number]; langue: Langue; href?: string })`.

Libellés : « membre » / « membres » / « Plateformes » ; « member » / « members » / « Platforms ». Accord par
`Intl.PluralRules`, nombre par `formaterNombre`, comme `compter` de `Card.tsx` (fonction non exportée : la réécrire ici).

Balisage : `<article class="c-community-card">`, titre `h3` (lien étendu si `href`) en premier dans le DOM ; « jeu ·
ville » ; pied : `<p>` `<b>312</b> membres` et `<ul aria-label="Plateformes">` (absente si la liste est vide) ; média en
haut (`order: -1`) avec la couverture et la pastille du sigle (`aria-hidden="true"`). Le nom porte déjà l'information.

Mesures : cadre 1 px `$color-line`, `$radius-card`, fond `surface` ; média de hauteur `sp(22) + sp(8)` (120 px), fond
`$color-ink` sans image, `Photo` en `object-fit: cover`, `sizes="(min-width: 1024px) 25vw, 260px"` ; pastille ronde
`sp(14)`, bordure 3 px `surface`, fond `ink`, texte `on-dark`, `$font-display` 700, à cheval sur le bas du média
(`left: sp(4)`) ; corps `padding: sp(10) sp(4) sp(4)` ; titre `display-title(h3)` ; lieu `type(label)` `ink-2` ; pied
poussé en bas, filet haut ; nombre `$font-display` 700 `type(h3)` ; pastilles de plateforme `$radius-pill`, `type(meta)`,
retour à la ligne. Zoom de la couverture au survol, avec lien seulement, jamais en mouvement réduit.

- [ ] **Étape 1** : tests : `avec href, un seul lien sur le nom ; sans href, aucun` ; `accorde membre selon la langue`
  (1 membre, 312 membres, 0 membre, 0 members) ; `sans plateforme, ni liste ni libellé` ; `la pastille du sigle est
  décorative` ; `sans image, aucune balise img`.
  e2e : `verifierDemo` ; `sans lien, la carte n'a aucun arrêt clavier` ; `avec lien, le focus entoure la carte` ; `un nom
  et cinq plateformes ne débordent pas`.
- [ ] **Étape 2** : implémenter ; démonstration : avec et sans image, avec et sans lien, texte long, grille de 4.
- [ ] **Étape 3** : tout vert ; cocher ; commit `feat(web): ajoute le composant c-community-card`.

Fiche : la rangée mobile (cartes de 260 px, `scroll-snap`) est posée par la page. Elle doit porter `tabindex="0"` et un
nom, car des cartes sans lien n'offrent aucun arrêt clavier (à reprendre par le lot 14).

### Tâche 3 : `c-stat-tile`

**Fichiers :** `composants/StatTile/{StatTile.tsx,Compteur.tsx,stat-tile.scss,StatTile.test.tsx,Compteur.test.tsx}`,
démonstration `c-stat-tile/`, `c-stat-tile.spec.ts`, `c-stat-tile.md`.

**Interfaces :** `StatTile(p: { valeur: number; libelle: string; langue: Langue })` (serveur) rend
`<p class="c-stat-tile"><span class="c-stat-tile__valeur"><Compteur …/></span> <span class="c-stat-tile__libelle">…`.
`Compteur(p: { valeur: number; langue: Langue })` (`'use client'`) rend
`<span class="u-sr-only">{finale}</span><span aria-hidden="true">{affichée}</span>`. Au premier rendu (serveur compris),
`affichée === finale === formaterNombre(valeur, langue)`.

Animation : `IntersectionObserver` sur la partie visible (`threshold: 0`) ; à la première intersection,
`observer.disconnect()`, puis `requestAnimationFrame` de 0 à `valeur` en 1800 ms, `Math.round(valeur * (1 - (1 - t) ** 3))`,
`t` borné à 1. Aucune animation si `matchMedia('(prefers-reduced-motion: reduce)').matches` ou si `IntersectionObserver`
n'existe pas. Nettoyage au démontage : `disconnect` et `cancelAnimationFrame`.

Mesures (pensées pour la section sombre de la page) : `padding: sp(4)`, `sp(6)` dès `lg` ; fond
`color-mix(in srgb, #{$color-ink} 18%, transparent)` ; bordure 1 px `color-mix(in srgb, #{$color-on-dark} 22%,
transparent)`, `$radius-chip` ; deux équerres `::before` (haut gauche) et `::after` (bas droite), côté `sp(3)`, trait 2 px
`$color-on-dark` ; chiffre `$font-display` 700, `type(stat)`, `font-variant-numeric: tabular-nums` ; libellé
`type(label)` 500 ; texte `on-dark`.

- [ ] **Étape 1** : tests.
  - `StatTile` : `la valeur finale est dans le HTML serveur`, FR et EN (`formaterNombre(4812, …)`), lue une fois (un seul
    nœud sans `aria-hidden`).
  - `Compteur` (`// @vitest-environment jsdom`, `IntersectionObserver`, `matchMedia` et `requestAnimationFrame` posés par
    `vi.stubGlobal`, temps piloté par le test) : `compte de zéro à la valeur à l'entrée dans l'écran` (valeurs à 0, 900 et
    1800 ms : 0, `Math.round(v * 0.875)`, v) ; `ne recompte pas à une seconde entrée` ; `hors écran, garde la valeur
    finale` ; `mouvement réduit : aucune animation` ; `sans IntersectionObserver : valeur finale` ; `au démontage, annule
    l'image en attente` ; `le texte lu reste la valeur finale pendant le compte`.
  - e2e : `verifierDemo` (tuiles dans `Exemple sombre`) ; `sans JavaScript, la valeur finale est affichée` ; `une tuile
    hors écran atteint sa valeur après défilement` (`toHaveText` sur la partie visible) ; `mouvement réduit : valeur finale`.
- [ ] **Étape 2** : implémenter ; démonstration : cinq valeurs des données de maquette, 0, un très grand nombre, libellé
  long ; une tuile placée sous la ligne de flottaison. Grille 2 colonnes (la dernière sur 2), 5 dès `lg`.
- [ ] **Étape 3** : tout vert ; cocher ; commit `feat(web): ajoute le composant c-stat-tile`.

Fiche : la section sombre, la grille et le masquage d'un chiffre nul sont à la page.

### Tâche 4 : `c-join-benefits`

**Fichiers :** `composants/JoinBenefits/{JoinBenefits.tsx,icones.tsx,join-benefits.scss,JoinBenefits.test.tsx}`,
démonstration `c-join-benefits/`, `c-join-benefits.spec.ts`, `c-join-benefits.md`, clés de `accueil-cartes.{fr,en}.ts`.

**Interfaces :** `JoinBenefits(p: { langue: Langue; rejoindre?: string; enSavoirPlus?: string })` rend le bloc entier :
sur-titre, `h2`, chapô, six avantages (`<ul>`, titres `h3`) et boutons (`Button` avec `href`). `rejoindre` et
`enSavoirPlus` sont les adresses ; absente, le bouton disparaît ; sans aucune, pas de bloc d'actions.

Sur-titre « Rejoindre la FBSE » (`@include kicker`), titre « Pourquoi nous rejoindre » (`display-title(h2)`), chapô :
« Joueur, team, association ou lieu : rejoindre la FBSE vous ouvre les compétitions officielles, le classement national et
la route vers la sélection. » Boutons : « Nous rejoindre » (principal), « En savoir plus » (secondaire), taille 48.

| Icône | Titre | Texte |
|---|---|---|
| trophée | Compétitions officielles | Accès à tous les tournois FBSE, en salle et en ligne, sur tous les jeux officiels. |
| classement | Classement national | Chaque match officiel compte : votre palmarès est suivi et reconnu dans tout le pays. |
| drapeau | Sélection nationale | Les meilleurs du classement représentent le Bénin dans les compétitions internationales. |
| diplôme | Formation et encadrement | Ateliers, arbitres et coachs certifiés pour progresser dans un cadre structuré. |
| personnes | Communauté | Rejoignez des joueurs, teams et communautés partout au Bénin. |
| bouclier | Cadre équitable | Règlement clair, arbitrage officiel et lutte contre la triche sur chaque compétition. |

Anglais : kicker « Join the FBSE », titre « Why join us », chapô et avantages traduits fidèlement, « on all official
games », boutons « Join us » et « Learn more ».

Icônes : SVG `viewBox="0 0 24 24"`, `stroke="currentColor"`, épaisseur 2, bouts ronds, `aria-hidden="true"` ; recopier les
tracés `d` des classes `.ic-trophy`, `.ic-rank`, `.ic-flag`, `.ic-learn`, `.ic-users`, `.ic-shield` de
`design/source/Accueil.dc.html`. Numéro « 01 » à « 06 » décoratif (`aria-hidden`), `ink-3`, masqué sous `md`.

Mise en page : sous `md`, avantages en une colonne, icône à gauche (boîte `sp(10)`), ordre titre, chapô, liste, bouton ;
« En savoir plus » **masqué sous `lg`** (écran 1b). `md` : liste en 2 colonnes, icône au-dessus (boîte `$control-lg`,
fond `ink`, icône `sp(6)` blanche, `$radius-button`). `lg` : grille `minmax(0, 2fr) minmax(0, 5fr)`, zones
`intro liste` / `actions liste` (le DOM reste intro, liste, actions) ; 3 colonnes de liste dès `xl`. Cartes d'avantage :
1 px `$color-line`, `$radius-card`, `padding: sp(4)`, `sp(6)` dès `lg`.

- [ ] **Étape 1** : tests : `six avantages dans les deux langues` ; `ne nomme aucun nombre de jeux` (ni « six jeux » ni
  « six titres ») ; `chaque bouton n'existe que si son adresse est fournie` (quatre combinaisons) ; `icônes et numéros
  sont cachés aux lecteurs d'écran`.
  e2e : `verifierDemo` ; `« En savoir plus » est visible à partir de 1024 px seulement` ; `en mobile le bouton suit la
  liste, en bureau il est dans la colonne de gauche` (boîtes) ; `les boutons font au moins 44 px` (`zonesTropPetites`).
- [ ] **Étape 2** : implémenter ; démonstration : avec les deux adresses, sans aucune.
- [ ] **Étape 3** : tout vert ; cocher ; commit `feat(web): ajoute le composant c-join-benefits`.

### Tâche 5 : `c-logo-row`

**Fichiers :** `composants/LogoRow/{LogoRow.tsx,logo-row.scss,LogoRow.test.tsx}`, démonstration `c-logo-row/`,
`c-logo-row.spec.ts`, `c-logo-row.md`.

**Interfaces :** `LogoRow(p: { logos: { nom: string; repli: string; image: ImageServie | null; href?: string }[] })`.

Balisage : `<ul class="c-logo-row" tabindex="0">`, un `<li>` par logo, contenant `<a class="c-logo-row__case">` si `href`,
`<span class="c-logo-row__case">` sinon. Avec image : `<Photo image description={nom} sizes="120px" />`,
`object-fit: contain`. Sans image : `repli` visible ; si `repli !== nom`, ajouter `<span class="u-sr-only">{nom}</span>`.
Liste vide : `null`. Si le lint refuse `tabIndex` sur la liste, désactiver la règle sur cette ligne avec sa raison.

Mesures : sous `md`, `display: flex`, `overflow-x: auto`, `scroll-snap-type: x mandatory`, cases `sp(22) + sp(8)` de large
(120 px) et `sp(22)` de haut, `gap: sp(3)`, débord jusqu'aux bords (`margin-inline: calc(-1 * #{$gutter-mobile})`,
`padding-inline` et `scroll-padding-inline: $gutter-mobile`). Dès `md` : `flex-wrap: wrap`, sans débord ni défilement,
`li { flex: 1 1 sp(22); max-width: sp(22) * 2.5; }`, cases de `sp(22) + sp(4)` de haut (104 px). Case : 1 px
`$color-line`, `$radius-card`, fond `surface`, `padding: sp(2)` ; repli `$font-display` 700 `type(h3)`, `ink-2`,
`overflow: hidden`. Survol et focus : bordure `ink`, avec lien seulement. L'anneau de focus de la liste et des liens ne
doit pas être rogné par le défilement (`outline-offset` négatif sur la liste).

- [ ] **Étape 1** : tests : `un lien par logo qui a une adresse, aucun sinon` ; `avec image, le nom sert de description` ;
  `sans image, montre le repli et fait lire le nom` ; `repli égal au nom : écrit une seule fois` ; `liste vide : rien`.
  e2e : `verifierDemo` ; `en mobile la rangée défile au clavier` (375 seulement : focus sur la liste, `ArrowRight`,
  `expect.poll(scrollLeft)` supérieur à 0) ; `dès 768 px tout est visible sans défilement` ; `la page ne déborde pas`.
- [ ] **Étape 2** : implémenter ; démonstration : six associations avec repli, partenaires avec image et lien, sans lien,
  nom long, douze logos.
- [ ] **Étape 3** : tout vert ; cocher ; commit `feat(web): ajoute le composant c-logo-row`.

Fiche : à placer directement dans un `.l-container` (le débord mobile compense sa marge).

### Tâche 6 : `c-card` sans lien

**Fichiers :**
- Modifier : `composants/Card/{Card.tsx,card.scss}`, démonstration `c-card/page.tsx`, `c-card.md`, `accueil-cartes` ou
  `cartes` (clé `demo.carte.sansLien` : « Sans lien » / « Without a link »)
- Test : `composants/Card/Card.test.tsx`, `e2e/tests/demo/c-card.spec.ts`

**Interfaces :** `Commun.href?: string` pour les trois types, et `langueTitre?: Langue` : posée et différente de `langue`,
elle met `lang` sur le seul titre (tournoi non traduit de l'accueil). Sans `href`, `Titre` écrit le texte sans `<a>`. Rien
d'autre ne change : les appelants existants (planche, démonstration) restent valides.

Survol (bordure foncée, zoom de la photo) limité à `.c-card:has(.c-card__lien)`, mouvement réduit compris.

- [ ] **Étape 1** : tests : `sans href, aucun lien et le titre reste dans son niveau` (joueur, team, tournoi compact et
  photo) ; `langueTitre marque le titre seul, et rien si elle égale langue` ; les tests existants à un seul lien restent
  inchangés.
  e2e : `sans lien, le survol ne change ni bordure ni photo` ; `sans lien, la carte n'a aucun arrêt clavier`. Ajouter
  l'exemple « Sans lien » **après** les exemples existants, pour ne pas déplacer les `.first()` des tests actuels.
- [ ] **Étape 2** : implémenter ; mettre la fiche à jour (`href` facultatif ; une rangée défilante de cartes sans lien
  doit porter `tabindex="0"` et un nom).
- [ ] **Étape 3** : tout vert, y compris `e2e/tests/demo/planche.spec.ts` sans le modifier ; cocher ; commit
  `feat(web): permet une carte sans lien`.

---

### Tâche 7 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src/composants/NewsCard apps/web/src/composants/CommunityCard apps/web/src/composants/StatTile apps/web/src/composants/JoinBenefits apps/web/src/composants/LogoRow apps/web/src/composants/Card"`.
- [ ] `make coverage-diff BASE=feature/accueil-actualites` : 100 % du code modifié.
- [ ] `make check-generated` et `make migrations-check` : sans objet. `make poids` : sans objet (aucune page livrée).
- [ ] e2e, avec le jeton e2e du superviseur, un fichier par appel : `make e2e ARGS="tests/demo/c-news-card.spec.ts"`, puis
  `c-community-card`, `c-stat-tile`, `c-join-benefits`, `c-logo-row`, `c-card`, `planche`.
- [ ] Contrôle visuel des captures `resultats/captures/` en FR et EN aux cinq largeurs, comparées à
  `design/screens/L1-accueil-actualites/Accueil.jpg` et aux écrans 29a, 29b, 30a.
- [ ] Périmètre : `make devteam-perimetre LOT=8-cartes PLAN=docs/superpowers/plans/accueil-actualites/8-cartes.md BASE=origin/feature/accueil-actualites` ;
  attendu : « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée, jamais le plan modifié pour la faire disparaître).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
