# Onglets et dialogue (`c-tabs`, `c-dialog`) — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : livrer les onglets (liens et panneaux) et le dialogue (modale en desktop, feuille en mobile), avec leurs
démonstrations, tests et fiches.

**Architecture** : `Tabs` (liens) est un composant serveur ; `TabsPanneaux` est un composant client qui améliore un rendu
déjà lisible sans JavaScript ; `Dialog` est un composant client contrôlé autour de `<dialog>` natif.

**Stack** : Next.js 16, React 19, SCSS natif (BEM), Vitest + Testing Library (jsdom), Playwright.

**Spec** : `docs/superpowers/specs/2026-12-23-1-fondations.md` (§ 5, § 11, § 13 « Organisation du travail » ; elle fait
autorité). Plan de la mission `fondations`, lot `6-interactions` sur 11.

## Exécution

- **Mission** : `fondations` · **Issue** : à créer
- **Branche** : `feature/fondations-6-interactions` · **Base** : `feature/fondations` · **Profil** : web
- **Dépendances** : `1-socle` (fusionné dans la base avant de démarrer).
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne, Conventional
  Commits en français, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon, aucun commit sans
  demande explicite. Jamais de commit sur `develop` ni `main`, jamais de `--force`, jamais de `--no-verify`.

## Avancement

Statut : 🟡 en cours · Prochaine tâche : 4

- [x] **Tâche 1** Dictionnaire et onglets-liens · `feature/fondations-6-interactions`
- [x] **Tâche 2** Onglets-panneaux
- [x] **Tâche 3** Démonstration, tests navigateur et fiche de `c-tabs`
- [ ] **Tâche 4** `Dialog`
- [ ] **Tâche 5** Démonstration, tests navigateur et fiche de `c-dialog`
- [ ] **Tâche 6** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours
de tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la prochaine
étape.

## Fichiers du lot (exclusifs)

- `apps/web/src/composants/Tabs/**` [nouveau]
- `apps/web/src/composants/Dialog/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-tabs/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-dialog/**` [nouveau]
- `apps/web/e2e/tests/demo/c-tabs.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-dialog.spec.ts` [nouveau]
- `docs/composants/c-tabs.md` [nouveau]
- `docs/composants/c-dialog.md` [nouveau]
- `apps/web/src/i18n/dictionnaires/interactions.*` [nouveau]
- `docs/superpowers/plans/fondations/6-interactions.md` (ce plan : Avancement)

## Fichiers en lecture seule

- `apps/web/src/styles/**` (tokens et mixins), `apps/web/src/i18n/*.ts`, `apps/web/src/composants/{Button,Demo}/**`
- `apps/web/e2e/outils/**`, la démonstration de `c-button` (modèle à copier), `apps/web/package.json`, `vitest.config.ts`
- `design/source/Tournoi.dc.html` : onglets des écrans 2a et 2b, modale 2c, feuille 2d

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. 100 % du code modifié couvert (`coverage-diff` compte tout `src/`, pages de
  démonstration comprises, et **pas** les tests navigateur). Pas de `retry` ni d'attente fixe. Ne pas changer le code de
  production pour faire passer un test. Aucun mock de la base ni de l'ORM (sans objet ici).
- Toutes les commandes passent par `make`. Aucune dépendance ajoutée.
- Aucun texte en dur dans un composant : les libellés arrivent en propriétés.
- Styles : tokens seulement, `@use 'abstracts' as *;`, mobile d'abord, BEM. Titres et onglets en `$font-display`
  capitales (spec § 3) ; le reste en Geist. Texte jamais en `$color-ink-4`. Zones tactiles d'au moins 44 × 44 px.
- Tokens du socle nécessaires : `$color-overlay`, `$shadow-dialog`, `$radius-sheet`, `$dialog-width`, `$weight-semibold` ; un manquant → s'arrêter et le signaler.
- Dimensions : modale `$dialog-width` (480 px), poignée `sp(10)` × `sp(1)`, zone tactile `$tap-target` (44 px), onglet `$control-lg` (48 px).
- Tests de composant client : `// @vitest-environment jsdom` en première ligne, `afterEach(cleanup)`.
- Tests navigateur : attendre un signe d'hydratation observable (`tablist` présent, bouton activé), jamais un délai.

## Points de revue

1. Sans JavaScript : tous les panneaux visibles à la suite avec leur titre, aucun rôle `tab` inopérant, liens utilisables.
2. Clavier : flèches (avec boucle), Début, Fin ; un seul onglet dans l'ordre de tabulation.
3. Dialogue : `<dialog>` natif ouvert par `showModal`, focus retenu et rendu, Échap, clic hors du cadre (mais pas un
   glissé parti du cadre), page derrière fixe, contenu haut qui défile dans le cadre, mouvement réduit.
4. `onFermer` appelé exactement une fois par fermeture ; signature de `Dialog` identique au § 13.
5. § 11 pour ce lot : démonstrations et fiches de `c-tabs` et `c-dialog` avec tous leurs états ; axe WCAG 2.1 A et AA sans
   erreur aux 375, 768, 1024, 1440 et 1920 px (dialogue ouvert compris) ; aucune animation en mouvement réduit.
6. Conformité aux captures sous la réserve du § 3 ; FR et EN ; aucun débordement avec un libellé long.
7. Le substitut de `showModal` (tâche 4) ne sert qu'au câblage React : aucun test unitaire n'affirme focus, Échap ou
   inertie.

Pour toute UI : un test e2e **et** un contrôle visuel à 375, 768, 1024, 1440 et 1920 px.

---

### Tâche 1 : dictionnaire et onglets-liens

**Fichiers :**
- Créer : `apps/web/src/i18n/dictionnaires/interactions.{fr,en}.ts`, `apps/web/src/composants/Tabs/{Tabs.tsx,tabs.scss}`
- Test : `apps/web/src/composants/Tabs/Tabs.test.tsx`

**Interfaces :**
- Consomme : `Traduction<T>` (`i18n/dictionnaire.ts`).
- Produit :

```ts
export type OngletLien = { cle: string; libelle: string; adresse: string; compteur?: string };
// compteur : déjà formaté par l'appelant (formaterNombre)
export function Tabs(p: { libelle: string; onglets: OngletLien[]; courant: string }): ReactNode;  // serveur
// dictionnaires : export default { fermer: 'Fermer' | 'Close', demo: { … textes des tâches 3 et 5 } }
```

`en` est typé `Traduction<typeof fr>`. Vérifier dans `dictionnaire.ts` que le type accepte des objets imbriqués.

Rendu : `<nav class="c-tabs" aria-label={libelle}>` > `<ul class="c-tabs__liste" role="list">` > `<li>` >
`<a class="c-tabs__onglet" href>` ; le courant reçoit `aria-current="page"` et `is-actif` ; compteur dans
`<span class="c-tabs__compteur">`. `<a>` simple, comme `Button`.

Styles (maquette, lignes des `tabs`) : liste en `flex`, `overflow-x: auto`, filet bas 1 px `$color-line`, écart 0 puis
`sp(1)` à partir de `md`. Onglet : `flex: none`, hauteur 48 px, marges latérales `sp(3)` (maquette 12 px mobile, 14 px
desktop), `$font-display`, `$weight-semibold`, capitales, `type(body)`, sans soulignement, `$color-ink-2` ; actif :
`$color-ink` et `box-shadow: inset 0 -2px $color-ink`. Compteur : `type(meta)`, `$color-ink-3`, écart `sp(2)` ; sous `md`
il est masqué visuellement (la capture 2b ne le montre pas) mais reste lu (`visually-hidden`, annulé à `mq(md)`).
Focus : `outline-offset: -2px` sur l'onglet, sinon le cadre défilant coupe l'anneau (écart à signaler dans la PR).

- [ ] **Étape 1** : tests (`renderToStaticMarkup`), les voir échouer :
  - « chaque onglet est un lien vers son adresse » : un `<a>` par onglet, `href` exacts, `nav` nommée ;
  - « seul l'onglet courant porte aria-current » : une seule occurrence, sur `courant` ;
  - « le compteur n'est rendu que s'il est fourni ».
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/web/src/composants/Tabs` vert ; commit.

### Tâche 2 : onglets-panneaux

**Fichiers :**
- Créer : `apps/web/src/composants/Tabs/TabsPanneaux.tsx` (`'use client'`, importe `./tabs.scss`)
- Modifier : `apps/web/src/composants/Tabs/tabs.scss`
- Test : `apps/web/src/composants/Tabs/TabsPanneaux.test.tsx`

**Interfaces :**
- Consomme : les classes `c-tabs*` de la tâche 1.
- Produit :

```ts
export type OngletPanneau = { cle: string; libelle: string; compteur?: string; contenu: ReactNode };
export function TabsPanneaux(p: { libelle: string; onglets: OngletPanneau[]; initial?: string;
  niveau?: 2 | 3 }): ReactNode;  // initial : clé, sinon le premier ; niveau des titres sans JavaScript, 2 par défaut
```

Deux rendus, choisis par un indicateur d'hydratation `useSyncExternalStore(abonnement vide, () => true, () => false)` :

- **Serveur et sans JavaScript** : `<nav aria-label>` avec la même barre, en liens d'ancre `#<id du panneau>`, puis un
  `<section id>` par onglet, chacun avec son titre `h2`/`h3` (`c-tabs__titre`) ; aucun attribut `hidden`, aucun rôle
  d'onglet. La barre garde la même hauteur avant et après hydratation.
- **Hydraté** : `role="tablist"` (`aria-label`), un `<button type="button" role="tab">` par onglet avec `aria-selected`,
  `aria-controls`, `tabIndex` 0 pour le sélectionné et -1 pour les autres ; chaque `<section role="tabpanel">` a
  `aria-labelledby`, `tabIndex={0}`, et `hidden` s'il n'est pas sélectionné ; les titres disparaissent.

Identifiants issus de `useId`. Activation automatique : `←` / `→` (avec boucle), `Début`, `Fin` sélectionnent **et**
donnent le focus, avec `preventDefault` ; les autres touches ne sont pas interceptées. Styles en plus : remettre à zéro le
bouton (fond transparent, sans bordure) ; titre en `display-title(h3)` ; marge de panneau `sp(6)`.

- [ ] **Étape 1** : tests, les voir échouer :
  - « sans JavaScript, tous les panneaux sont visibles à la suite » (`renderToStaticMarkup`) : les trois contenus et les
    trois titres présents, ni `hidden` ni `role="tab"`, chaque `href="#…"` égale l'`id` d'un `section` ;
  - « hydraté, seul le panneau initial est visible » : avec et sans `initial` ;
  - « un clic sélectionne l'onglet et montre son panneau » ;
  - « la flèche droite passe au suivant et boucle au premier », « la flèche gauche boucle au dernier » : focus,
    `aria-selected`, `tabIndex`, panneau visible ;
  - « Début et Fin vont au premier et au dernier » ;
  - « les autres touches gardent leur effet » : `fireEvent.keyDown` avec `ArrowDown` rend `true`, sélection inchangée.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/web/src/composants/Tabs` vert ; commit.

### Tâche 3 : démonstration, tests navigateur et fiche de `c-tabs`

**Fichiers :**
- Créer : `apps/web/src/app/[langue]/(demo)/demo/composants/c-tabs/page.tsx`, `apps/web/e2e/tests/demo/c-tabs.spec.ts`,
  `docs/composants/c-tabs.md`
- Modifier : `interactions.{fr,en}.ts`
- Test : `…/c-tabs/page.test.tsx`

**Interfaces :**
- Consomme : `Tabs`, `TabsPanneaux`, `PageDemo`, `Exemple`, `choisir`, `localiser`, `formaterNombre`,
  `verifierDemo(page, info, 'c-tabs')`.
- Produit : `/demo/composants/c-tabs` et `/en/…`.

Exemples, sur le modèle de `c-button` (params, métadonnées) : (a) liens avec les cinq onglets de la maquette
(Présentation, Participants 112, Bracket, Calendrier, Résultats), courant lu dans `?onglet=` (`searchParams` est une
promesse), adresses par `localiser`, valeur inconnue → premier ; (b) liens sans compteur avec libellés longs ;
(c) panneaux à trois onglets, dont un au contenu vide remplacé par un texte « rien à afficher ».

- [ ] **Étape 1** : `page.test.tsx` : « l'onglet de l'adresse est courant », « un onglet inconnu retombe sur le premier »,
  « la version anglaise est en anglais ». Spec navigateur :
  - « démonstration conforme » : `verifierDemo` ;
  - « chaque onglet-lien mène à son adresse » : clic sur Participants → URL `?onglet=participants`, `aria-current` ;
  - « panneaux au clavier » : attendre le `tablist`, focus sur l'onglet 1, `ArrowRight`, `End`, `Home`, vérifier focus et
    panneau visible ; `Tab` mène ensuite au panneau ;
  - « la barre défile sans faire défiler la page » (projet `375`, `test.skip` ailleurs) : `scrollWidth > clientWidth` sur
    la liste des libellés longs, aucun débordement du document ; `End` amène le dernier onglet dans la fenêtre
    (`toBeInViewport`) ;
  - bloc `javaScriptEnabled: false` : « tous les panneaux sont visibles à la suite » (trois `toBeVisible`, zéro rôle
    `tab`) et « les liens d'onglets fonctionnent ».
- [ ] **Étape 2** : page, textes, fiche (rôle, propriétés, choix liens / panneaux, code, lot `6-interactions`).
- [ ] **Étape 3** : `make test-cible T="apps/web/src/composants/Tabs apps/web/src/app/[langue]/(demo)/demo/composants/c-tabs"`
  puis `make e2e ARGS="tests/demo/c-tabs.spec.ts"` (jeton e2e) ; comparer les captures aux écrans 2a (1440) et 2b (375),
  contrôler 768, 1024, 1920 ; commit.

### Tâche 4 : `Dialog`

**Fichiers :**
- Créer : `apps/web/src/composants/Dialog/{Dialog.tsx,dialog.scss,substitut.ts}`
- Test : `apps/web/src/composants/Dialog/Dialog.test.tsx`

**Interfaces :**
- Produit (contrat § 13, à l'identique ; composant client) :

```ts
export function Dialog(p: { ouvert: boolean; onFermer: () => void; titre: string; sousTitre?: ReactNode;
  libelleFermer: string; children: ReactNode }): ReactNode;
// substitut.ts, pour les tests seulement
export function installerSubstitutDialog(): () => void;  // pose showModal et close, rend la fonction qui les retire
```

**jsdom** : la version 31.0.1 laisse `HTMLDialogElementImpl` vide (ni `showModal` ni `close`). Le projet verrouille
31.3.0 : **à vérifier** en premier, en lançant un test `typeof HTMLDialogElement.prototype.showModal`. S'il vaut
`'function'`, ne pas créer `substitut.ts`. Sinon, le substitut se limite à : `showModal` pose `open` ; `close` retire
`open` et émet `close`. Il n'imite ni focus, ni Échap, ni inertie : ces comportements se testent **au navigateur**
(tâche 5). Il n'existe que pour couvrir le câblage React. Ne rien ajouter à `Dialog.tsx` pour jsdom.

Comportement :
- effet sur `ouvert` : `showModal()` si vrai et fermé, `close()` si faux et ouvert ; le `<dialog>` reste toujours monté
  (c'est ce qui permet au navigateur de rendre le focus) ; jamais l'attribut `open` en JSX ;
- un seul chemin de fermeture native : sur l'événement `close`, appeler `onFermer` seulement si `ouvert` est encore vrai
  (Échap). Ne pas bloquer `cancel` ;
- bouton de fermeture et clic sur le voile appellent `onFermer` ; le parent ferme ;
- voile : fermer seulement si `pointerdown` **et** `click` ont pour cible le `<dialog>` lui-même ; le `<dialog>` a donc
  `padding: 0` et tout son contenu est dans un enveloppant `c-dialog__cadre`.

Structure : `dialog.c-dialog` (`aria-labelledby`, `aria-describedby` si `sousTitre`) > `div.c-dialog__cadre` >
`span.c-dialog__poignee[aria-hidden]`, `div.c-dialog__entete` (`h2.c-dialog__titre`, `p.c-dialog__sous-titre`,
`button.c-dialog__fermer[type=button][aria-label=libelleFermer]` avec « × » en `aria-hidden`),
`div.c-dialog__contenu[tabindex=0]` (focalisable pour défiler au clavier ; le bouton, avant lui, reçoit le focus initial).

Styles :
- `display: flex` **seulement** sur `.c-dialog[open]` (sinon le dialogue fermé s'affiche) ; neutraliser les `max-width`,
  `max-height`, bordure et marges par défaut du navigateur ; `::backdrop` = token du voile ;
- mobile (2d) : collé en bas, pleine largeur, rayon de feuille en haut, `max-height: calc(100dvh - sp(10))` ; marges
  `sp(3) sp(5) sp(6)`, écart `sp(4)` ; poignée visible, `$color-line` ;
- à partir de `md` (2c) : centré, 480 px, `$radius-card`, ombre de modale, `max-height: calc(100dvh - sp(14))`, marges
  `sp(6)`, écart `sp(5)`, sans poignée ;
- titre `display-title(h3)` ; sous-titre `type(label)`, `$color-ink-2` ; fermer 44 × 44, `$color-surface-alt`,
  `$radius-button`, sans bordure ;
- `__cadre` : colonne, `min-height: 0` ; `__contenu` : `min-height: 0`, `overflow-y: auto`, `overscroll-behavior:
  contain` ; l'en-tête reste visible ; titre et sous-titre longs passent à la ligne (`overflow-wrap: anywhere`) ;
- `html:has(.c-dialog[open]) { overflow: hidden; }` ;
- animation d'entrée sur `[open]` : montée de la feuille (`translateY(100%)` → 0, `$dur-base`, `$ease-out`), fondu en
  modale (`$dur-fast`) ; `@include reduced-motion { animation: none; }`.

- [ ] **Étape 1** : tests, les voir échouer (espionner `onFermer` avec `vi.fn`) :
  - « nomme et décrit le dialogue » : `aria-labelledby` et `aria-describedby` pointent sur titre et sous-titre ; sans
    `sousTitre`, pas d'`aria-describedby` ;
  - « s'ouvre et se ferme avec la propriété ouvert » : `open` suit `rerender` ;
  - « une fermeture native appelle onFermer une fois » : `dialog.close()` à la main ;
  - « une fermeture demandée par le parent ne rappelle pas onFermer » ;
  - « le bouton et un clic sur le voile appellent onFermer une fois » ;
  - « un clic dans le cadre, ou un glissé parti du cadre, ne ferme pas ».
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/web/src/composants/Dialog` vert ; commit.

### Tâche 5 : démonstration, tests navigateur et fiche de `c-dialog`

**Fichiers :**
- Créer : `apps/web/src/app/[langue]/(demo)/demo/composants/c-dialog/{page.tsx,Demonstration.tsx}`,
  `apps/web/e2e/tests/demo/c-dialog.spec.ts`, `docs/composants/c-dialog.md`
- Modifier : `interactions.{fr,en}.ts`
- Test : `…/c-dialog/{page.test.tsx,Demonstration.test.tsx}`

**Interfaces :**
- Consomme : `Dialog`, `installerSubstitutDialog`, `PageDemo`, `Exemple`, `Button` (vérifier qu'il transmet `onClick` et
  `disabled`), `verifierDemo(page, info, 'c-dialog')`.
- Produit : `Demonstration` (client) : `{ textes }` reçus de la page, aucun dictionnaire importé côté client.

Trois exemples : « court » (titre et sous-titre de la maquette 2c, un lien et un bouton), « long » (30 paragraphes et un
lien final), « titre long, sans sous-titre ». Chaque déclencheur est `disabled` avant hydratation. Sous les exemples,
assez de paragraphes pour que la page défile à 1920 × 1080.

- [ ] **Étape 1** : `page.test.tsx` (FR et EN rendues) et `Demonstration.test.tsx` (chaque déclencheur ouvre son
  dialogue, le bouton Fermer le referme). Spec navigateur :
  - « démonstration conforme » : `verifierDemo` ;
  - « ouvert, le dialogue est modal et accessible » : `:modal` vrai, focus sur Fermer, `verifierAccessibilite` ;
  - « le focus est retenu » : 10 `Tab` puis 10 `Shift+Tab` ; à chaque pas l'élément actif est dans le dialogue ou est
    `body` (passage par l'interface du navigateur), jamais un élément de la page ; un clic forcé n'est pas employé ;
  - « Échap, Fermer et le clic hors du cadre ferment et rendent le focus au déclencheur » : trois cas, dont une
    réouverture après chacun ; ouvrir puis Échap deux fois de suite doit marcher ;
  - « un clic dans le cadre ne ferme pas » et « un glissé du cadre vers le voile ne ferme pas » (`mouse.down` / `up`) ;
  - « la page derrière ne défile pas » : `overflow` calculé de `html` = `hidden` ; `mouse.wheel` sur le voile, attendre
    deux `requestAnimationFrame`, `scrollY` inchangé ; témoin après fermeture : la même molette fait défiler
    (`expect.poll`) ;
  - « un contenu plus haut que l'écran défile dans le cadre » : boîte du dialogue dans la fenêtre, Fermer visible,
    `__contenu` avec `scrollHeight > clientHeight`, lien final atteint après `scrollIntoViewIfNeeded`, `scrollY` de la
    page inchangé ;
  - « feuille en bas sous 768 px, modale centrée de 480 px au-delà » : `boundingBox` selon la largeur du projet ;
  - « mouvement réduit : aucune animation » : `emulateMedia({ reducedMotion: 'reduce' })` → `animationName` = `none` ;
    avec `no-preference`, différent de `none`.
- [ ] **Étape 2** : page, démonstration, textes, fiche (signature, « le parent porte l'état », déclencheur à fournir).
- [ ] **Étape 3** : `make test-cible T="apps/web/src/composants/Dialog apps/web/src/app/[langue]/(demo)/demo/composants/c-dialog"`
  puis `make e2e ARGS="tests/demo/c-dialog.spec.ts"` (jeton e2e) ; captures **dialogue ouvert** aux cinq largeurs
  (`resultats/captures/c-dialog-ouvert-<projet>.png`), comparées à 2c et 2d ; commit.

---

### Tâche 6 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src/composants/Tabs apps/web/src/composants/Dialog apps/web/src/app/[langue]/(demo)/demo/composants/c-tabs apps/web/src/app/[langue]/(demo)/demo/composants/c-dialog"`.
- [ ] `make coverage-diff BASE=feature/fondations` : 100 % du code modifié.
- [ ] `make check-generated` et `make migrations-check` : sans effet attendu (ni API, ni modèle).
- [ ] `make e2e ARGS="tests/demo/c-tabs.spec.ts tests/demo/c-dialog.spec.ts"`, avec le jeton e2e du superviseur.
- [ ] Périmètre : `make devteam-perimetre LOT=6-interactions PLAN=docs/superpowers/plans/fondations/6-interactions.md BASE=origin/feature/fondations` ;
  attendu : « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée, jamais le plan modifié pour la faire
  disparaître).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
