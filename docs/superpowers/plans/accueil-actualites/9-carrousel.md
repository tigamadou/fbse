# Carrousel de l'accueil (`c-hero-carousel`) — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : livrer le carrousel des articles en vedette et son repli, la présentation de la fédération, avec
démonstration, tests et fiche.

**Architecture** : `HeroCarousel` (serveur) choisit les textes, porte le `h1` et rend soit la présentation, soit
`Carrousel` (client), qui reçoit ses libellés en propriétés. Le rendu serveur du client est lisible sans JavaScript ;
les commandes n'apparaissent qu'après hydratation. Le défilement vient de `useDefilement` (lot 2).

**Stack** : Next.js 16, React 19, SCSS natif (BEM), Vitest + Testing Library (jsdom), Playwright, `sharp` (déjà là).

**Spec** : `docs/superpowers/specs/2026-12-23-2a-accueil-actualites.md` (§ 4, § 6, § 9, § 14 « Organisation du
travail » ; elle fait autorité). Plan de la mission `accueil-actualites`, lot `9-carrousel` sur 14.

## Exécution

- **Mission** : `accueil-actualites` · **Issue** : à créer
- **Branche** : `feature/accueil-actualites-9-carrousel` · **Base** : `feature/accueil-actualites` · **Profil** : web
- **Dépendances** : `2-socle-web` (fusionné dans la base avant de démarrer).
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne, Conventional
  Commits en français, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon, aucun commit sans
  demande explicite. Jamais de commit sur `develop` ni `main`, jamais de `--force`, jamais de `--no-verify`.

## Avancement

Statut : ✅ terminé · Prochaine tâche : aucune

- [x] **Tâche 1** Photo, dictionnaire et présentation de la fédération · `feature/accueil-actualites-9-carrousel`
- [x] **Tâche 2** Rendu serveur des articles (sans JavaScript)
- [x] **Tâche 3** Interactions et chargement des photos
- [x] **Tâche 4** Démonstration et tests navigateur
- [x] **Tâche 5** Styles, animations, contrôle visuel et fiche
- [x] **Tâche 6** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours
de tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la prochaine
étape.

## Fichiers du lot (exclusifs)

- `apps/web/src/composants/HeroCarousel/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-hero-carousel/**` [nouveau]
- `apps/web/e2e/tests/demo/c-hero-carousel.spec.ts` [nouveau]
- `docs/composants/c-hero-carousel.md` [nouveau]
- `apps/web/src/i18n/dictionnaires/carrousel.*` [nouveau]
- `apps/web/public/accueil/presentation-*.webp` [nouveau] (§ 14, « Présentation de la fédération »)
- `docs/superpowers/plans/accueil-actualites/9-carrousel.md` (ce plan : Avancement)

## Fichiers en lecture seule

- Lot 2 : `apps/web/src/styles/**`, `apps/web/src/defilement/**`, `apps/web/src/composants/Photo/**`,
  `apps/web/src/api/{images,contenus}.ts`, `apps/web/public/demo/**`
- `apps/web/src/composants/{Button,Demo}/**`, `apps/web/src/i18n/*.ts`, `apps/web/e2e/outils/**`
- `apps/web/package.json`, `apps/web/vitest.config.ts`, `design/**`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. 100 % du code modifié couvert. Pas de `retry` ni d'attente fixe (horloge
  simulée : `vi.useFakeTimers`, `page.clock`). Ne pas changer le code de production pour faire passer un test. Aucun mock
  de la base ni de l'ORM (sans objet). Aucune dépendance ajoutée. Commandes : `make` seulement.
- Styles : `@use 'abstracts' as *;`, mobile d'abord, BEM, aucune valeur en dur. Une transparence s'écrit
  `color.change($token, $alpha: …)` (`sass:color`) : stylelint interdit `rgb()` hors des tokens. Tailles de texte par
  `type()` seulement.
- Aucun texte en dur dans le composant client.
- **Avant la tâche 1**, lire le code fusionné du lot 2 : `useDefilement`, `BoutonPause`, `Photo`, les types, les noms
  des fichiers de `public/demo/` et les tokens. Une signature différente du § 14 → s'arrêter.
- **Tokens attendus du lot 2** (absents aujourd'hui ; un manquant → s'arrêter et le signaler) :
  `$color-on-dark-soft`, `$hero-height-mobile: 640px`, `$hero-height: 860px`, `$hero-content-max: 900px`,
  `$gradient-hero`, `$gradient-hero-mobile`, `$color-on-dark-border`, `$color-on-dark-track`, `$color-on-dark-fill`,
  `$hero-text-max: 680px`, `$dur-wipe: 0.85s`, `$dur-rise: 0.7s`, `$dur-zoom: 7.5s`, `$dur-glitch: 0.5s`,
  `$ease-wipe: cubic-bezier(0.76, 0, 0.24, 1)`, `$ease-zoom: cubic-bezier(0.2, 0.6, 0.2, 1)`.

## Points de revue

1. § 12 « zéro, un et cinq articles en vedette » : présentation, image fixe sans commandes, carrousel complet.
2. § 12 « utilisable au clavier et au doigt, avec pause ; aucun mouvement automatique en mouvement réduit ».
3. § 12 « aucun lien vers une page absente » : adresse absente, donc bouton absent.
4. § 9 : à l'ouverture, **une seule** photo demandée ; présentation à 120 Ko au plus. Le poids de la photo d'un article
   dépend de l'encodage du lot 1 ; `make poids` (lots 4 et 14) le contrôle sur l'accueil.
5. **Un seul `h1`, rendu par `HeroCarousel`** : visible dans la présentation, caché visuellement avec des articles. La
   page (lot 14) n'en ajoute aucun, y compris API injoignable (elle passe `articles={[]}`).
6. Sans JavaScript : premier article et ses liens, aucun bouton mort.
7. Une image cachée est `inert` : ni lue, ni atteignable. Annonce seulement après une action du visiteur.
8. § 4 : aucune étiquette « En direct » ni « Inscriptions ouvertes » ; « Compétition » au singulier ; glitch en gris.
9. Choix à confirmer par le porteur : pas d'animation d'entrée à l'ouverture (seulement aux changements), pour
   l'affichage en 3G ; onglets en simples boutons (pas de `tablist`) ; flèches masquées sous 1024 px, comme la maquette.
10. FR et EN, aucun débordement à 375, 768, 1024, 1440 et 1920 px, contenu limité à 1440 px ; axe sans erreur.

Pour toute UI : un test e2e **et** un contrôle visuel à 375, 768, 1024, 1440 et 1920 px.

---

### Tâche 1 : photo, dictionnaire et présentation de la fédération

**Fichiers :**
- Créer : `apps/web/public/accueil/presentation-{480,768,1200,1920}.webp`,
  `src/i18n/dictionnaires/carrousel.{fr,en}.ts`, `src/composants/HeroCarousel/{HeroCarousel.tsx,presentation.ts,hero-carousel.scss}`
  (chemins `src/` sous `apps/web/`)
- Test : `src/composants/HeroCarousel/{presentation.test.ts,HeroCarousel.test.tsx}`

**Interfaces :**
- Consomme : `Photo`, `ImageServie`, `Button` (`taille={48}`), `choisir`, `Langue`.
- Produit : `HeroCarousel` avec la signature exacte du § 14 ; `PHOTO_PRESENTATION: ImageServie`.

```ts
export function HeroCarousel(p: { articles: ArticleResume[]; langue: Langue; adresses: { articles: string[]; toutes?: string };
  presentation: { voirCompetitions?: string; explorerBase?: string } }): ReactNode;
```

**Photo** (source : `design/img/hero-1.jpg`, 2000 × 1464, `design/` n'étant pas monté dans le conteneur) :
1. `git show HEAD:design/img/hero-1.jpg > apps/web/public/accueil/source.jpg`
2. fichier **temporaire** `src/composants/HeroCarousel/produire.test.ts` : `sharp('public/accueil/source.jpg')`,
   `.resize({ width }).webp({ quality: 70 })` vers les quatre fichiers ; lancer
   `make test-cible T=apps/web/src/composants/HeroCarousel/produire.test.ts`
3. supprimer le test temporaire et `source.jpg` (jamais commités).

`PHOTO_PRESENTATION` : `adresse` = le fichier 1920, `largeur: 1920`, `hauteur` lue sur le fichier produit (1405 attendu),
`partage` = le fichier 1200 (inutilisé), `declinaisons` = les quatre.

**Dictionnaire** (`fr` ; `en` à rédiger, mêmes clés) :
- `region: 'Temps forts de la fédération'`, `roledescription: 'carrousel'`, `diapositive: 'article'`
- `titre: 'Fédération Béninoise des Sports Électroniques'` ; en : `'Benin Esports Federation'` (nom déjà employé par le site)
- noms des catégories : importés de `dictionnaires/categories.{fr,en}.ts` (lot 2), absents d'ici
- `lire: 'Lire l’article'`, `toutes: 'Toutes les actualités'`, `precedent: 'Article précédent'`,
  `suivant: 'Article suivant'`, `pause: 'Mettre en pause'`, `reprendre: 'Reprendre le défilement'`,
  `position: '{rang} sur {total}'` (remplacement par `replace`, une chaîne traverse la frontière serveur / client)
- `presentation.surtitre: 'Fédération sportive nationale · République du Bénin'` ; `texte: "L'instance officielle de
  l'esport au Bénin : compétitions, classements et archives de chaque joueur, sur les 12 départements."` ; `texteCourt:
  "L'instance officielle de l'esport au Bénin, sur les 12 départements."` ; `voirCompetitions: 'Voir les compétitions'` ;
  `explorerBase: 'Explorer la base'`
- `demo` : titre de la page et libellés des cas de la tâche 4.

**Rendu de la présentation** : `<section class="c-hero-carousel">`, photo `prioritaire`, `sizes="100vw"`, sans
description (décorative) ; surtitre, `<h1 class="c-hero-carousel__titre">`, texte long (≥ 1024 px) et court (dessous),
l'autre en `display: none` ; boutons principal et secondaire seulement si l'adresse est fournie.

- [ ] **Étape 1** : tests, à voir échouer.
  - « les déclinaisons de la présentation existent, aux largeurs annoncées » (`sharp().metadata()` égale à
    `declinaisons[].largeur` ; hauteur du 1920 égale à `hauteur`)
  - « jusqu'à 1200 px, chaque déclinaison pèse 120 Ko au plus » (`statSync(...).size <= 120 * 1024`)
  - « sans article, rend la présentation avec un h1 visible » (un seul `h1`, sans `u-sr-only` ; en `fr` et `en`)
  - « sans article ni adresse, aucun lien » ; « chaque adresse fournie donne son bouton, et lui seul »
  - « la présentation n'a aucun bouton de carrousel » (aucun `<button>`)
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : tout vert ; cocher ; commit.

### Tâche 2 : rendu serveur des articles (sans JavaScript)

**Fichiers :** créer `src/composants/HeroCarousel/{Carrousel.tsx,Carrousel.test.tsx}` ; modifier `HeroCarousel.tsx`,
`HeroCarousel.test.tsx`.

**Interfaces :**
- Consomme : `ArticleResume`, `formaterDate`, `Photo`, `Button`.
- Produit (interne) : `Carrousel` (`'use client'`), qui reçoit des diapositives déjà préparées
  `{ slug; categorie: string; date: string; titre; chapo; lang?: 'fr' | 'en'; image: ImageServie | null; href?: string;
  position: string }[]`, `toutes?: string` et les libellés. `href` = `adresses.articles[i]` : un tableau vide ou court
  veut dire « pas de page », donc pas de bouton.

**Structure** : `h1.u-sr-only` (rendu par `HeroCarousel`), puis `<section aria-roledescription aria-label>` ; une
`div.c-hero-carousel__diapo` par article (`role="group"`, `aria-roledescription`, `aria-label` = position), la courante
avec `is-active`, les autres avec `inert`. Contenu : surtitre « catégorie · date », `h2`, chapô, boutons « Lire
l’article » et « Toutes les actualités ». `lang={article.langue}` sur titre et chapô **seulement** s'il diffère de la
langue de la page. Au rendu serveur, **seule la première diapositive contient un `img`** (`prioritaire`).

- [ ] **Étape 1** : tests sur `renderToStaticMarkup`, à voir échouer.
  - « avec des articles, le seul h1 est le nom de la fédération, caché visuellement » ; les titres d'articles sont des `h2`
  - « seul le premier article est actif ; les autres sont inertes »
  - « une seule image est dans la page au départ » (un seul `<img`, adresse de l'article 1)
  - « sans photo, aucune image » (article 1 avec `image: null` : aucun `<img`)
  - « sans JavaScript, aucun bouton » (aucun `<button` avec cinq articles)
  - « chaque bouton suit son adresse » (`articles: []` et `toutes` absent : aucun `<a`)
  - « un article non traduit porte lang="fr" sous /en » ; pas d'attribut `lang` quand les langues concordent
  - « la date et la catégorie sont dans la langue de la page » (« Compétition » / « Competition »)
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : tout vert ; cocher ; commit.

### Tâche 3 : interactions et chargement des photos

**Fichiers :** modifier `Carrousel.tsx`, `Carrousel.test.tsx` (`// @vitest-environment jsdom`, `afterEach(cleanup)`,
`matchMedia` posé par `vi.stubGlobal`), `hero-carousel.scss`.

**Interfaces :** consomme `useDefilement({ nombre, duree: 6500 })` et `BoutonPause`. `useDefilement` réel, jamais simulé.

**Comportement :**
- Hydratation connue par `useSyncExternalStore` (motif de `TabsPanneaux.tsx`). Commandes rendues seulement si hydraté
  **et** au moins deux articles : un bouton par article (texte « 01 » + catégorie, `aria-current="true"` sur le courant),
  compteur « 01 / 05 » (`aria-hidden`), `BoutonPause`, flèches (`aria-label` précédent, suivant).
- `{...zone}` sur la `section`, commandes comprises.
- Précédente (`is-leaving`, visible sous le balayage, mais `inert`), vues et « a déjà changé » (`has-changed` sur la
  section) : état ajusté pendant le rendu quand `courant` change, sans effet.
- **Photos** : montées pour la diapositive courante et celles déjà vues (jamais démontées). La suivante est montée
  `6500 - 1500` ms après un changement, seulement si `anime` et non `enPause` (`setTimeout` annulé au démontage).
- **Doigt** : `pointerdown` puis `pointerup` avec `pointerType !== 'mouse'` ; écart horizontal d'au moins 50 px et
  supérieur au vertical : vers la gauche `suivant()`, vers la droite `precedent()`. `pointercancel` annule.
  `touch-action: pan-y` sur la section.
- **Annonce** : un `p.u-sr-only[aria-live="polite"]`, toujours présent, rempli (« 2 sur 5 : titre ») si `parVisiteur`,
  vide sinon.
- Barre de progression (`aria-hidden`) dans le bouton courant : arrêtée si `automatique` et non `anime` (pause, survol, focus,
  onglet caché), pleine si non `automatique`. Elle doit
  coller au minuteur : si le hook repart d'une durée entière à la reprise, la remonter (`key`) pour qu'elle reparte de 0.

- [ ] **Étape 1** : tests, à voir échouer (horloge simulée).
  - « une image toutes les 6,5 s, en boucle » (à 6499 ms rien ne change ; à 6500 l'article 2 est actif ; après le 5, le 1)
  - « avec un seul article, ni commandes ni défilement » (aucun bouton ; 20 s après, même état, une seule image)
  - « la photo suivante arrive avant d'être montrée, pas à l'ouverture » (1 `img` à 0 et 4999 ms ; 2 à 5000 ms)
  - « en pause, aucune photo n'est chargée d'avance »
  - « un bouton d'article y mène et charge sa photo » ; « les flèches bouclent dans les deux sens »
  - « la pause tient jusqu'à la reprise » (60 s sans changement, même après `pointerleave` et `blur` ; reprise : avance)
  - « le survol, le focus et l'onglet caché suspendent le défilement » (un cas chacun, puis reprise)
  - « en mouvement réduit, rien ne défile » (`matchMedia` vrai ; les boutons changent quand même l'image)
  - « seul un changement du visiteur est annoncé » (vide après 6,5 s ; rempli après un clic sur « suivant »)
  - « un balayage horizontal change d'image ; un geste court, vertical ou à la souris ne fait rien »
    (à vérifier : jsdom transmet `pointerType` et `clientX` avec `fireEvent.pointerDown` ; sinon construire l'événement)
  - « après un changement, une seule diapositive n'est pas inerte »
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : tout vert ; cocher ; commit.

### Tâche 4 : démonstration et tests navigateur

**Fichiers :** créer `src/app/[langue]/(demo)/demo/composants/c-hero-carousel/{page.tsx,page.test.tsx,articles.ts}`
(sous `apps/web/`) et `apps/web/e2e/tests/demo/c-hero-carousel.spec.ts`.

**Interfaces :** consomme `PageDemo`, `metadonnees` (`indexer: false`), `HeroCarousel` ; modèle : démonstration de
`c-dialog`. Produit : **un seul carrousel par page**, choisi par `?cas=` : `cinq` (défaut ; valeur inconnue aussi),
`un`, `aucun`, `sans-photo`, `longs` (titres, chapôs et catégorie les plus longs, +30 %), `sans-lien`. La page donne un
lien vers chaque cas, hors du composant. Cinq articles aux adresses d'image **distinctes** (fichiers de
`public/demo/`, complétés par un suffixe `?s=n` s'il y en a moins de cinq). `PageDemo` a son propre `h1` : les tests
visent celui du composant par son texte.

- [ ] **Étape 1** : `page.test.tsx` à voir échouer : « chaque cas rend le bon nombre de diapositives » (5, 1, 0) ; « une
  langue inconnue répond 404 » ; « la page n'est pas indexée ».
- [ ] **Étape 2** : spec Playwright (hydratation par `attendreHydratation`, temps par `page.clock.install()` avant
  `goto`, puis `runFor`) :
  - « démonstration conforme » : `verifierDemo`, puis `verifierPageDemo` pour chaque cas
  - « à l'ouverture, une seule photo est demandée » (requêtes d'images de `/demo/` et `/accueil/` après `load` : 1)
  - « à 375 px, la photo de présentation pèse 120 Ko au plus » (`?cas=aucun`, corps de la réponse ; projet `375`)
  - « défile seul, puis tient la pause » (6500 ms : article 2 ; pause cliquée, souris et focus sortis : 20 s immobile)
  - « le survol suspend » ; « au doigt, pause puis reprendre relance le défilement » ; « mouvement réduit : rien ne bouge, aucune animation » (`emulateMedia`, `animation-name`
    à `none`, bouton pause masqué)
  - « au clavier, on atteint onglets, flèches et pause, jamais un lien caché » (parcours `Tab` complet de la section ;
    flèches à partir de 1024 px seulement ; `Entrée` sur un onglet change l'image)
  - « au doigt, un balayage change d'image » (`test.use({ hasTouch: true })`, `Input.dispatchTouchEvent` par session CDP)
  - « sans JavaScript, le premier article et ses liens sont là, sans bouton » (`test.use({ javaScriptEnabled: false })`)
  - « zones tactiles de 44 px » (`zonesTropPetites` sur tous les boutons et liens visibles du composant)
  - « un texte long est coupé à trois lignes sans déborder » (`?cas=longs` : hauteur ≤ 3 × interligne, débordement 0)
- [ ] **Étape 3** : `make up`, `make e2e ARGS="tests/demo/c-hero-carousel.spec.ts"` (jeton e2e), tout vert sauf ce qui
  dépend des styles (zones tactiles, lignes, animations), terminé à la tâche 5 ; cocher ; commit.

### Tâche 5 : styles, animations, contrôle visuel et fiche

**Fichiers :** modifier `hero-carousel.scss` ; créer `docs/composants/c-hero-carousel.md`.

**Mise en page** (valeurs de `design/source/Accueil.dc.html`, écrans 1a et 1b) :
- Fond `$color-dark-2`, texte `$color-on-dark`, `overflow: hidden`, `isolation: isolate`. Hauteur **minimale**
  `$hero-height-mobile`, `$hero-height` à partir de `xl`. Les diapositives sont empilées dans la même cellule de grille
  (pas en `absolute`) : hauteur stable, aucun débordement. Inactives : `visibility: hidden`, sauf `is-leaving`.
- Photo : couvre la diapositive (`object-fit: cover`, centrée).
- Voile : `$gradient-hero-mobile` sous 1024 px, `$gradient-hero` au-delà (tokens du lot 2).
- Contenu dans `.l-container`, aligné en bas, `max-width: $hero-content-max` ; marge basse `sp(22)`, double à partir de
  `lg`. Surtitre `type(meta)` capitales `$color-on-dark-soft` ; titre `display-title(display)` ; chapô `type(lead)`
  `$color-on-dark-soft`, `max-width: $hero-text-max`. Titre et chapô : `-webkit-line-clamp: 3`.
- Boutons `c-button` 48 px : empilés pleine largeur sous 768 px, côte à côte ensuite. Principal : fond blanc, texte
  `$color-ink`, survol `$color-line-soft`. Secondaire : bordure blanche à 70 %, survol fond blanc à 10 %. Focus blanc
  (`$focus-ring-on-dark`) partout dans le composant.
- Commandes en bas (`sp(6)` sous `lg`, `sp(8)` ensuite). Sous 1024 px : segments (trait 2 px blanc à 30 %, numéro et
  catégorie en `visually-hidden`), zone de 44 × 44 px, sans écart entre zones ; compteur ; pause. Cinq segments tiennent
  à 375 px. À partir de `lg` : onglets (bordure haute 2 px blanche à 28 %, numéro en Rajdhani 700, catégorie sur une
  ligne avec points de suspension, `$color-on-dark-2`, blanc au survol et courant), compteur, pause, flèches rondes
  `$control-lg` (fond blanc à 8 %, bordure à 40 % ; survol : fond blanc, texte `$color-ink`).

**Animations**, toutes dans `@media (prefers-reduced-motion: no-preference)`, et pour les changements seulement
(`.has-changed .is-active`), sauf la barre :
- balayage `$dur-wipe $ease-wipe both` : `clip-path: polygon(0 0, 0 0, -22% 100%, 0 100%)` vers
  `polygon(0 0, 122% 0, 100% 100%, 0 100%)` ;
- zoom de la photo `$dur-zoom $ease-zoom both` : `scale(1.14) translateX(2%)` vers `scale(1) translateX(0)` ;
- montée `$dur-rise $ease-out both` : `opacity: 0; translateY(26px)` vers `1; 0`, délais : surtitre .16 s, titre .28 s,
  chapô .42 s, boutons .56 s ;
- glitch du titre `$dur-glitch steps(1) .62s`, en gris (`A` = `$color-ink-4`, `B` = `$color-on-dark-2`) : 0 % et 100 %
  rien ; 14 % `-5px 0 A, 5px 0 B`, `inset(8% 0 52% 0)` ; 28 % `5px 0 A, -5px 0 B`, `inset(46% 0 18% 0)` ; 42 %
  `-3px 0 A, 3px 0 B`, sans découpe ; 58 % `2px 0 A, -2px 0 B` ; 72 % sans ombre ;
- barre : `width: 0` à `100%` en `6.5s linear both` ; `animation-play-state: paused` en pause ; pleine sans animation en
  mouvement réduit, où le bouton pause est masqué.

- [ ] **Étape 1** : les tests de la tâche 4 liés aux styles sont rouges ; ajouter « après un changement, le titre a
  l'animation de glitch, et aucune à l'ouverture » (`animation-name`), à voir échouer.
- [ ] **Étape 2** : implémenter ; e2e du composant vert aux cinq largeurs.
- [ ] **Étape 3** : contrôle visuel des captures `apps/web/e2e/resultats/captures/c-hero-carousel*` à 375, 768, 1024,
  1440 et 1920 px, FR et EN, comparées à `design/screens/L1-accueil-actualites/Accueil.jpg` (375 et 1920), § 4 compris.
- [ ] **Étape 4** : fiche (modèle `docs/composants/c-dialog.md`) : signature, les trois états, `h1` porté par le
  composant, `adresses.articles` alignées sur `articles` (vide = pas de bouton), chargement des photos, clavier, doigt,
  sans JavaScript, mouvement réduit. Cocher ; commit.

---

### Tâche 6 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src/composants/HeroCarousel apps/web/src/app"`.
- [ ] `make coverage-diff BASE=feature/accueil-actualites` : 100 % du code modifié (pas en même temps que `test-cible`).
- [ ] `make check-generated` et `make migrations-check` : sans objet (profil web).
- [ ] `make e2e ARGS="tests/demo/c-hero-carousel.spec.ts"`, avec le jeton e2e du superviseur.
- [ ] `apps/web/public/accueil/` ne contient que les quatre `presentation-*.webp` ; aucun test temporaire ne reste.
- [ ] Périmètre : `make devteam-perimetre LOT=9-carrousel PLAN=docs/superpowers/plans/accueil-actualites/9-carrousel.md BASE=origin/feature/accueil-actualites` ;
  attendu : « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
