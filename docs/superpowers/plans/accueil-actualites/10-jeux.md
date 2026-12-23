# Jeux en perspective (`c-games-coverflow`) — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : livrer la section « Les jeux officiels » de l'accueil (jeu actif au centre, panneaux latéraux en
perspective), avec sa démonstration, ses tests et sa fiche.

**Architecture** : `GamesCoverflow` (serveur) prépare textes et adresses, et les passe à `Coverflow` (client). Le rendu
serveur est la rangée à faire défiler ; le navigateur la remplace par la perspective quand le mouvement est permis. Le
composant possède **toute la section** (fond pleine largeur, sur-titre, titre, commandes, scène) : la page le pose tel
quel, hors de tout `l-container`.

**Stack** : Next.js 16, React 19, SCSS natif (BEM), Vitest + Testing Library (jsdom), Playwright 1.66.

**Spec** : `docs/superpowers/specs/2026-12-23-2a-accueil-actualites.md` (§ 6 « Jeux », § 12, § 14 « Organisation du
travail » ; elle fait autorité). Plan de la mission `accueil-actualites`, lot `10-jeux` sur 14.

## Exécution

- **Mission** : `accueil-actualites` · **Issue** : à créer
- **Branche** : `feature/accueil-actualites-10-jeux` · **Base** : `feature/accueil-actualites` · **Profil** : web
- **Dépendances** : `2-socle-web` (fusionné dans la base avant de démarrer).
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne, Conventional
  Commits en français, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon, aucun commit sans
  demande explicite. Jamais de commit sur `develop` ni `main`, jamais de `--force`, jamais de `--no-verify`.

## Avancement

Statut : ✅ terminé · Prochaine tâche : aucune

- [x] **Tâche 1** Préalables, dictionnaire, rendu serveur (rangée, côte à côte, vide) · `feature/accueil-actualites-10-jeux`
- [x] **Tâche 2** Mode perspective : géométrie, défilement, commandes, fond
- [x] **Tâche 3** Balayage au doigt, inclinaison et reflet à la souris
- [x] **Tâche 4** Démonstration, tests navigateur et fiche
- [x] **Tâche 5** Vérification du lot

> Reprise : (vide)
>
> Écart après revue : la scène porte `touch-action: pan-y pinch-zoom`, et non `pan-y` (tâche 3), qui bloquait le zoom à
> deux doigts (WCAG 1.4.4).
>
> Écarts après la revue 6486242366 : points inactifs en `$color-on-dark-2` et non `$color-ink-2` (2,1:1, WCAG 1.4.11),
> point actif plus épais ; `overflow: clip` sur la scène et la section ; `sizes` propre au mode côte à côte ; voile
> assombri aussi en haut et liseré sombre autour de l'anneau de focus.

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours
de tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la prochaine
étape.

## Fichiers du lot (exclusifs)

- `apps/web/src/composants/GamesCoverflow/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-games-coverflow/**` [nouveau]
- `apps/web/e2e/tests/demo/c-games-coverflow.spec.ts` [nouveau]
- `apps/web/src/i18n/dictionnaires/coverflow.*` [nouveau]
- `docs/composants/c-games-coverflow.md` [nouveau]
- `docs/superpowers/plans/accueil-actualites/10-jeux.md` (ce plan : Avancement)

## Fichiers en lecture seule

- Du lot 2 : `apps/web/src/defilement/**`, `apps/web/src/composants/Photo/**`, `apps/web/src/api/{images,contenus}.ts`,
  `apps/web/src/styles/**`, `apps/web/public/demo/**`
- `apps/web/src/i18n/*.ts`, `apps/web/src/composants/Demo/**`, `apps/web/e2e/outils/**`, `apps/web/vitest.config.ts`,
  `apps/web/package.json`
- Modèles : la démonstration et le test navigateur de `c-dialog`
- `design/source/Accueil.dc.html` : styles « Jeux : panneaux centrés », blocs `gdark` (bureau et mobile), script `gStep`,
  `gTilt`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. 100 % du code modifié couvert (`coverage-diff` compte `src/`, démonstration
  comprise, pas les tests navigateur). Pas de `retry` ni d'attente fixe : `vi.useFakeTimers()` en unitaire,
  `page.clock` au navigateur. Ne pas changer le code de production pour faire passer un test. Fabriques pour les données.
- Aucune dépendance ajoutée. Toutes les commandes passent par `make`.
- **Aucun nom ni code de vrai jeu** dans le composant, le dictionnaire, la démonstration ou les tests : les jeux sont des
  données. Données d'exemple : « Jeu Alpha » (`ALP`), « Jeu Bravo » (`BRV`), etc. Aucun fichier `jeu-*.jpg`.
- Aucun texte en dur dans `Coverflow` : tout arrive en propriétés.
- Styles : `@use 'abstracts' as *;`, tokens seulement (couleurs translucides par `color-mix` sur un token, comme
  `card.scss`), mobile d'abord, BEM `c-games-coverflow__*`, états `is-*`. Zones tactiles d'au moins 44 × 44 px.
- Tests de composant client : `// @vitest-environment jsdom` en première ligne, `afterEach(cleanup)`, `window.matchMedia`
  posé par `vi.stubGlobal` (jsdom ne l'a pas). Le vrai `useDefilement` est utilisé.

## Points de revue

1. § 12 : deux et six jeux, zéro jeu (rien) ; utilisable au clavier et au doigt, avec pause ; aucun mouvement
   automatique en mouvement réduit ; aucun lien sans adresse.
2. § 12 : aucun débordement aux 375, 768, 1024, 1440 et 1920 px, FR et EN ; contenu limité à 1440 px, fond pleine
   largeur ; axe WCAG 2.1 A et AA sans erreur.
3. Sans JavaScript et en mouvement réduit : tous les jeux visibles dans la rangée, atteignable au clavier, sans commandes.
4. Lecteurs d'écran : un panneau latéral n'est ni lu ni atteignable ; chaque jeu reste accessible par son point nommé ;
   annonce seulement après un geste du visiteur.
5. Aucun doublon de jeu dans le DOM (la maquette répète cinq fois la liste : ne pas reprendre).
6. Conformité aux écrans 1a et 1b sous la réserve du § 3 des Fondations ; écarts voulus : bouton pause, flèches de 44 px
   (46 dans la maquette), points de 44 px de zone, aplat à la place des dégradés de la maquette.
7. Contraste du `BoutonPause` sur fond sombre : à contrôler à l'œil et par axe.

Pour toute UI : un test e2e **et** un contrôle visuel à 375, 768, 1024, 1440 et 1920 px.

---

### Tâche 1 : préalables, dictionnaire et rendu serveur

**Fichiers :**
- Créer : `apps/web/src/i18n/dictionnaires/coverflow.{fr,en}.ts`,
  `apps/web/src/composants/GamesCoverflow/{GamesCoverflow.tsx,Coverflow.tsx,Panneau.tsx,games-coverflow.scss}`
- Test : `apps/web/src/composants/GamesCoverflow/GamesCoverflow.test.tsx`

**Interfaces :**
- Consomme : `Accueil['jeux']` (`@/api/contenus`, à vérifier), `Photo`, `useDefilement`, `BoutonPause` (§ 14).
- Produit (contrat du § 14, à l'identique) :

```ts
export function GamesCoverflow(p: { jeux: Accueil['jeux']; langue: Langue; adresses: (string | undefined)[] }): ReactNode;
// adresses[i] est la page de jeux[i], déjà localisée ; absente : aucun lien

// Interne (GamesCoverflow → Coverflow) : que des données sérialisables, aucune fonction
type JeuPret = Accueil['jeux'][number] & { adresse?: string; afficher: string; voirPage: string; position: string };
```

- [ ] **Étape 0 — préalables.** Lire le code fusionné du lot 2 et vérifier :
  - `useDefilement` : `duree` en millisecondes ; `automatique` vaut `false` au rendu serveur et en mouvement réduit, et
    **ne change pas** avec la pause, le survol ou le focus ; `aller`, `suivant`, `precedent` bouclent et mettent
    `parVisiteur` à `true` ; avec `nombre: 1`, rien ne défile.
  - Les tokens ci-dessous existent, ainsi que `$gradient-game-panel`, `$gradient-game-section`, `$gradient-glare`,
    `$filter-game-background` et `$filter-game-side`, à employer à la place des dégradés et filtres décrits plus bas.

| Token | Valeur |
| --- | --- |
| `$coverflow-height` (map `base`, `md`, `lg`) | 380px, 460px, 540px |
| `$coverflow-active` (map `base`, `md`, `lg`, `xl`) | 231px, 440px, 600px, 760px |
| `$coverflow-side` (map `base`, `md`, `lg`, `xl`) | 52px, 96px, 120px, 150px |
| `$coverflow-perspective` | 1800px |
| `$type-scale` `jeu` | mobile 42px, desktop 88px, lh 0.9 |
| `$type-scale` `jeu-code` | mobile 15px, desktop 24px, lh 1 |
| `$type-scale` `jeu-vertical` | mobile 16px, desktop 22px, lh 1 |
| `$type-scale` `jeu-marque` | mobile 150px, desktop 260px, lh 1 |

  Token manquant ou comportement différent → **s'arrêter (`BLOCKED`) et le signaler** ; ni valeur en dur, ni
  contournement du hook.

- [ ] **Étape 1** : tests (`renderToStaticMarkup`, fabrique `jeux(n)` locale au test), vus en échec :
  - « sans jeu, ne rend rien » : chaîne vide ;
  - « la section porte son titre et ses textes dans la langue » : `section.c-games-coverflow` nommée par
    `aria-labelledby` vers le `h2` « Les jeux officiels » (FR) puis son équivalent EN, sur-titre présent ;
  - « avec un ou deux jeux, les panneaux sont côte à côte » (`test.each([1, 2])`) : classe `is-cote`, un panneau par jeu,
    aucun `<button>`, aucun `aria-live`, aucun `aria-roledescription` ;
  - « au rendu serveur, six jeux forment une rangée » : classe `is-rangee`, six noms en `h3`, zone
    `role="region"` nommée avec `tabindex="0"`, aucun `<button>` ;
  - « un jeu avec adresse est un lien, un jeu sans adresse ne l'est pas » : un seul `<a>` pour `['/x', undefined, …]`,
    `aria-label="Voir la page Jeu Alpha"`, `href="/x"` ;
  - « sans image, le code tient lieu de visuel » : aucun `<img>`, classe `is-sans-image` sur le panneau, code présent ;
  - « avec image, elle est décorative et différée » : `alt=""`, `loading="lazy"`, `srcset`.
- [ ] **Étape 2** : implémenter.
  - Dictionnaire (FR ; l'anglais typé `Traduction<typeof fr>`) : `surtitre` « Jeux officiels FBSE », `titre` « Les jeux
    officiels », `liste` « Jeux officiels », `choix` « Choisir un jeu », `precedent` « Jeu précédent », `suivant` « Jeu
    suivant », `pause` « Mettre le défilement en pause », `reprendre` « Relancer le défilement », `carrousel`
    « carrousel », `diapositive` « diapositive », `afficher(nom)` « Afficher {nom} », `voirPage(nom)` « Voir la page
    {nom} », `position(nom, i, n)` « {nom}, {i} sur {n} », `demo` (titres des exemples de la tâche 4). Les fonctions sont
    appelées côté serveur seulement.
  - `GamesCoverflow` rend `null` si `jeux` est vide ; sinon `Coverflow` avec `key` de jeu = `slug`.
  - Mode : `jeux.length < 3` → `cote` ; sinon `automatique ? 'perspective' : 'rangee'`. `useDefilement` est toujours appelé :
    `{ nombre: jeux.length < 3 ? 1 : jeux.length, duree: 3800 }`.
  - Structure, dans cet ordre du DOM : `.l-container` > `.l-section-head` (sur-titre et `h2` ; commandes en perspective)
    puis la scène. Classes `l-section c-games-coverflow is-<mode>`. `useId` pour le `h2` (plusieurs sections en démo).
  - `Panneau` : visuel (`<span aria-hidden>` contenant `Photo`, ou rien), voile, code, nom (`h3`), lien éventuel couvrant
    le panneau. Fond `$color-dark-2` pour la section, `$color-dark-line` pour un panneau sans image.
  - Même `sizes` pour toutes les images du composant (le fond de la tâche 2 compris), pour qu'une seule déclinaison soit
    téléchargée : `(min-width: 1440px) 760px, (min-width: 1024px) 600px, (min-width: 768px) 440px, 231px`.
  - SCSS : texte `$color-on-dark`, sur-titre `$color-on-dark-2` (sélecteur `.c-games-coverflow
    .c-games-coverflow__surtitre`, plus fort que `.l-section-head__kicker`). Voile des images :
    `linear-gradient(0deg, color-mix(in srgb, #{$color-dark} 95%, transparent), … 45% … 45%, … 5%)` (95 % en bas, 45 % au
    milieu, 5 % en haut). Rayon `$radius-card`. Noms : `overflow-wrap: anywhere`.
  - Rangée : `ul` en flex, `overflow-x: auto`, `scroll-snap-type: x mandatory`, écart `sp(2)` puis `sp(3)` ; éléments de
    largeur `$coverflow-active` base (231 px), hauteur de la scène à chaque point de rupture ; nom en
    `display-title(h3)`. La `region` défilante a un focus visible `$focus-ring-on-dark`.
  - Côte à côte : flex, `flex: 1 1 0`, `max-width` `$coverflow-active` `xl`, centrés ; nom en `h3` sous `md`,
    `jeu` à partir de `lg`. Aucun fond flouté hors perspective.
- [ ] **Étape 3** : `make test-cible T=apps/web/src/composants/GamesCoverflow` vert ; cocher ; commit.

### Tâche 2 : mode perspective

**Fichiers :**
- Créer : `apps/web/src/composants/GamesCoverflow/geometrie.ts`
- Modifier : `Coverflow.tsx`, `Panneau.tsx`, `games-coverflow.scss`
- Test : `apps/web/src/composants/GamesCoverflow/{geometrie.test.ts,Coverflow.test.tsx}`

**Interfaces :**
- Consomme : la tâche 1 ; `useDefilement`, `BoutonPause`.
- Produit :

```ts
/** Place signée de l'élément par rapport à l'actif, au plus court ; à égalité (n pair, n/2), à droite. */
export function decalage(index: number, courant: number, nombre: number): number;
/** Vrai si l'élément passe d'un bord à l'autre : il doit changer de place sans transition. */
export function saute(index: number, precedent: number, courant: number, nombre: number): boolean;
// saute ⇔ decalage(index,courant) - decalage(index,precedent) ≠ -decalage(courant,precedent)
```

- [ ] **Étape 1** : tests, vus en échec :
  - géométrie : pour 6 jeux et `courant` 0, places `[0,1,2,3,-2,-1]` ; pour 3, `[0,1,-1]` ; de 0 à 1, seul l'index 4
    saute ; de 1 à 0, seul l'index 4 saute aussi ; un choix direct à deux crans ne fait sauter que les deux éléments qui
    changent de bord ;
  - « passe en perspective quand le mouvement est permis » : `is-perspective`, `aria-roledescription="carrousel"`, un seul
    panneau `is-actif`, autant de panneaux que de jeux ;
  - « en mouvement réduit, reste une rangée sans commandes » ;
  - « avance toutes les 3,8 s et boucle » : `vi.advanceTimersByTime(3800)`, puis retour au premier après n pas ;
  - « la pause garde la perspective et tient jusqu'à la relance » ; « le survol de la section et le focus suspendent le défilement » ;
  - « flèches, points et panneau latéral changent le jeu actif » ; le point actif porte `aria-current="true"` ;
  - « un panneau latéral est masqué aux lecteurs d'écran et hors de l'ordre de tabulation » : `aria-hidden` sur le
    panneau, `tabindex="-1"` sur son bouton, et aucun lien à l'intérieur ;
  - « annonce le jeu seulement après un geste » : région `aria-live="polite"` vide après le défilement automatique,
    « Jeu Bravo, 2 sur 6 » après « Jeu suivant » ;
  - « le fond flouté suit le jeu actif et manque sans image ».
- [ ] **Étape 2** : implémenter.
  - `zone` du hook posée sur la `section` (survol et focus de toute la section, comme la maquette).
  - Commandes (ordre) : points (`role="group"` nommé par `choix`, boutons `aria-label={afficher}`), précédent « ← »,
    suivant « → », `BoutonPause`. Sous `md`, `order` CSS les place sous la scène ; points sur leur ligne, avec retour à la
    ligne. Point : bouton 44 × 44, barre `::before` de 3 px (`$color-ink-2`, actif `$color-on-dark`). Flèches :
    `$control-md`, rondes, bordure `color-mix` de `$color-on-dark` à 55 %, inversées au survol, focus
    `$focus-ring-on-dark`.
  - Panneaux en position absolue dans une scène `overflow: hidden`, `perspective: $coverflow-perspective`, à
    `left: 50%`, avec `--place` (decalage) et `--sens` (-1, 0, 1) en style. Propriété `translate` pour la position, et
    `transform` pour la 3D (l'inclinaison ne gêne pas le déplacement) :

```scss
translate: calc(-50% + var(--sens) * (var(--actif) / 2 + var(--ecart) + var(--cote) / 2
  + (var(--sens) * var(--place) - 1) * (var(--cote) + var(--ecart)))) 0;   // actif : -50 %, --sens nul
```

  - `--actif`, `--cote` : tokens par point de rupture (base, md, lg, xl) ; `--ecart` : `sp(2)`, `sp(3)` dès `md`.
  - Gauche : `rotateY(24deg) scale(0.9)` ; droite : `rotateY(-24deg) scale(0.9)` ; actif : `$shadow-raised`. Transitions
    `width`, `translate`, `transform` en `$dur-slow $ease-inout` ; `is-saut` : `transition: none`.
  - Panneau latéral : visuel `filter: brightness(0.55)`, code centré sous `md`, nom vertical (`writing-mode:
    vertical-rl; rotate: 180deg`, tronqué par ellipse), bouton couvrant le panneau (`aria-hidden`, `tabIndex={-1}`).
  - Panneau actif : nom en `jeu`, qui apparaît (opacité et 24 px de montée, `$dur-base $ease-out`, retard
    `$dur-fast`) ; grand code en filigrane (`jeu-marque`, `color-mix` à 7 %, `aria-hidden`) ; nom vertical masqué.
    `role="group"`, `aria-roledescription` diapositive, `aria-label={position}`.
  - Fond : un calque par jeu avec image, `position: absolute; inset: -60px` (`calc(-1 * #{sp(14)})`),
    `filter: $filter-game-background`, opacité 0 sauf actif (`$dur-slow`), sous un
    dégradé `color-mix` de `$color-dark` (55 %, 20 % à 45 %, 70 %). Section `overflow: hidden; isolation: isolate`.
  - `@include reduced-motion` : `transition: none` sur scène, panneaux et fonds (ceinture, le mode est déjà `rangee`).
- [ ] **Étape 3** : mêmes tests verts ; cocher ; commit.

### Tâche 3 : au doigt et à la souris

**Fichiers :**
- Créer : `apps/web/src/composants/GamesCoverflow/gestes.ts`
- Modifier : `Coverflow.tsx`, `Panneau.tsx`, `games-coverflow.scss`
- Test : `apps/web/src/composants/GamesCoverflow/{gestes.test.ts,Coverflow.test.tsx}`

**Interfaces :**

```ts
/** 1 : suivant (glissé vers la gauche) ; -1 : précédent ; 0 sous 40 px ou si le geste est plutôt vertical. */
export function balayage(dx: number, dy: number): -1 | 0 | 1;
/** x, y dans [0, 1] ; rx = (0,5 − y) × 8 deg, ry = (x − 0,5) × 10 deg, gx et gy en pourcentage. */
export function inclinaison(x: number, y: number): Record<'--rx' | '--ry' | '--gx' | '--gy', string>;
```

- [ ] **Étape 1** : tests, vus en échec : seuils de `balayage` (39 et 40 px, diagonale) ; valeurs de `inclinaison` aux
  coins et au centre ; « un glissé au doigt change de jeu, pas un glissé à la souris » ; « le panneau actif s'incline à la
  souris et se redresse à la sortie, jamais au doigt ».
- [ ] **Étape 2** : événements de pointeur sur la scène (`pointerType` différent de `mouse` pour le balayage ;
  `pointercancel` annule) ; `touch-action: pan-y`. Après un balayage, le clic éventuel sur un panneau ou un lien est
  ignoré. Inclinaison sur le seul panneau actif : classe `is-incline`, variables posées sur l'élément,
  `transform: rotateX(var(--rx)) rotateY(var(--ry))`, transition de `transform` en `$dur-fast linear` ; reflet
  `radial-gradient(circle at var(--gx) var(--gy), color-mix(… $color-on-dark 22%, transparent), transparent 45%)`,
  `aria-hidden`, `pointer-events: none`. Aucune inclinaison hors perspective.
- [ ] **Étape 3** : tests verts ; cocher ; commit.

### Tâche 4 : démonstration, tests navigateur et fiche

**Fichiers :**
- Créer : `apps/web/src/app/[langue]/(demo)/demo/composants/c-games-coverflow/{page.tsx,donnees.ts,demo-coverflow.scss}`,
  `docs/composants/c-games-coverflow.md`
- Test : `…/c-games-coverflow/page.test.tsx`, `apps/web/e2e/tests/demo/c-games-coverflow.spec.ts`

**Interfaces :**
- Consomme : `PageDemo`, `Exemple`, `metadonnees`, `GamesCoverflow`, les images de `public/demo/` (lister les fichiers
  posés par le lot 2 ; en déduire `Image` avec leurs dimensions réelles dans `donnees.ts`).

Exemples, dans l'ordre : six jeux avec images (adresses : la page des démonstrations pour le premier seulement) ; six
sans image ; deux ; un ; noms longs (dont un mot de 30 lettres). La section est élargie au bord du conteneur de la
démonstration (marges négatives `$gutter-mobile`, `$gutter-desktop` dès `md`) pour être comparée aux captures.

- [ ] **Étape 1** : test de page (modèle `c-dialog`) : « rend les cinq exemples en fr et en en » (cinq
  `c-games-coverflow`), métadonnées non indexées et canoniques, langue inconnue en 404. Vu en échec.
- [ ] **Étape 2** : page et fiche (rôle, code, pages, lot, propriétés, les trois modes, pause, clavier, doigt, « le
  composant possède sa section »).
- [ ] **Étape 3** : tests navigateur, chacun visant l'exemple par le titre de sa `.c-demo__exemple` et attendant le bouton
  pause visible (signe d'hydratation). Pour le temps : `page.clock.install()` avant `goto`, puis `page.clock.runFor`.
  Avant de compter sur le défilement, éloigner la souris et retirer le focus. Avant de mesurer, attendre
  `getAnimations({ subtree: true })`.
  - « démonstration conforme » (`verifierDemo(page, info, 'c-games-coverflow')`) ;
  - « le jeu actif est au centre, plus large que ses voisins » : centres à 1 px près ; largeur 231, 440, 600, 760 et 760 ;
  - « avance après 3,8 s et s'arrête au survol, au focus et par le bouton » ;
  - « tout se fait au clavier » : Tab jusqu'aux points, flèches et pause, Entrée, puis lien du jeu actif atteint ; aucun
    élément d'un panneau latéral ne reçoit le focus ;
  - « un balayage au doigt change de jeu » : `test.use({ hasTouch: true })`, `Input.dispatchTouchEvent` par session CDP ;
  - « sans JavaScript, tous les jeux sont dans une rangée qui défile » (`javaScriptEnabled: false`) : six noms,
    aucun bouton, le dernier visible après `scrollIntoViewIfNeeded` ;
  - « en mouvement réduit, rangée immobile » (`emulateMedia` avant `goto`) : `is-rangee`, inchangée après `runFor(10000)` ;
  - « la souris incline le panneau actif » : classe `is-incline` au survol, retirée en sortant ;
  - « commandes d'au moins 44 px » : `zonesTropPetites` vide pour points, flèches et pause ;
  - « un ou deux jeux restent côte à côte sans déborder » : même `top`, dans l'écran ;
  - captures `c-games-coverflow-{perspective,rangee,deux}-<projet>.png`.
- [ ] **Étape 4** : `make e2e ARGS="tests/demo/c-games-coverflow.spec.ts"` vert ; comparer les captures 375 et 1920 à la
  maquette ; cocher ; commit.

---

### Tâche 5 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src/composants/GamesCoverflow apps/web/src/app/[langue]/(demo)/demo/composants/c-games-coverflow"`.
- [ ] `make coverage-diff BASE=feature/accueil-actualites` : 100 % du code modifié.
- [ ] `make check-generated` et `make migrations-check` : sans objet (ni API, ni modèle).
- [ ] `make e2e ARGS="tests/demo/c-games-coverflow.spec.ts"`, avec le jeton e2e du superviseur.
- [ ] Périmètre : `make devteam-perimetre LOT=10-jeux PLAN=docs/superpowers/plans/accueil-actualites/10-jeux.md BASE=origin/feature/accueil-actualites` ;
  attendu : « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée, jamais le plan modifié pour la faire
  disparaître).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
