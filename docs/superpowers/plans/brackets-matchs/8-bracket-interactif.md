# Lot 8 — Bracket interactif et mode affichage — Plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche, tests d'abord (`- [ ]`).

**Objectif** : livrer `c-bracket-canvas` (déplacer, zoomer, mini-carte, panneau de détail, clavier), `c-bracket-display`
(mode affichage) et le rafraîchissement `useRafraichi`.

**Architecture** : `BracketCanvas` est un composant client, monté par la page (lot 12) à partir de 1024 px ;
`BracketDisplay` est une enveloppe serveur autour d'un composant client. La géométrie (disposition, vue, voisinage
clavier, découpage en écrans) est en fonctions pures, testées sans DOM. Code maison.

**Stack** : Next.js, React, SCSS, Vitest, Playwright.

**Spec** : `docs/superpowers/specs/2026-12-28-4b-brackets-matchs.md`, § 3, 4, 7, 8, 10, 13, 16 (« Organisation du
travail » ; elle fait autorité). Écrans 5a et 5c (`design/source/Bracket.dc.html`,
`design/screens/L2-competitions/Bracket.jpg`), **corrigés par § 4** : pas d'arbitre, onglets et QR selon la spec. Mission
`brackets-matchs`, lot 8-bracket-interactif, sur 16.

## Exécution

- **Mission** : `brackets-matchs` · **Issue** : à compléter au lancement
- **Branche** : `feature/brackets-matchs-8-bracket-interactif` · **Base** : `feature/brackets-matchs` · **Profil** : complet
- **Dépendances** (à fusionner avant) : `7-bracket-composants`.
- `make` dans le worktree du lot. Un commit par tâche : Conventional Commits en français, une ligne, sans numéro
  d'issue ni trailer, jamais de co-auteur IA, de `--force` ni de `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Rafraîchissement · `feature/brackets-matchs-8-bracket-interactif`
- [ ] **Tâche 2** Géométrie pure
- [ ] **Tâche 3** Canevas : déplacer, zoomer, mini-carte, clavier
- [ ] **Tâche 4** Panneau de détail
- [ ] **Tâche 5** `c-bracket-canvas` : assemblage, rafraîchissement, démonstration
- [ ] **Tâche 6** `c-bracket-display`
- [ ] **Tâche 7** Vérification du lot

> Reprise : (vide)

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- **Partage avec le lot 12** : la page rend `BracketRounds` et `GroupTable` ; `BracketCanvas` ne rend que le tableau interactif d'une phase à élimination, à partir de 1024 px, et le panneau. Il n'a ni `tableau`, ni `tour`.
- `useRafraichi` : première demande 30 s après le montage, même référence sur un 304, arrêt quand l'onglet est caché ou le tournoi fini.
- `BracketDisplay` écrit lui-même « Suivez le bracket sur votre téléphone », montre poules et championnat, masque le bloc du QR si `lien` est vide, et suit la phase en cours.
- Affichage en salle : la lisibilité à dix mètres prime sur la capture 5c ; texte d'au moins 28 px à 1920 × 1080, écrans qui se relaient au-delà.

## Fichiers du lot (exclusifs)

- `apps/web/src/api/bracket*.ts`
- `apps/web/src/i18n/dictionnaires/bracket.*`
- `apps/web/src/styles/**`
- `apps/web/src/composants/BracketMatch/**`
- `apps/web/src/composants/BracketRounds/**`
- `apps/web/src/composants/GroupTable/**`
- `apps/web/src/composants/PhaseSwitch/**`
- `apps/web/src/composants/BracketCanvas/**` [nouveau]
- `apps/web/src/composants/BracketDisplay/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-bracket-match/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-bracket-rounds/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-group-table/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-phase-switch/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-bracket-canvas/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-bracket-display/**` [nouveau]
- `apps/web/e2e/tests/demo/c-bracket-match.spec.ts`
- `apps/web/e2e/tests/demo/c-bracket-rounds.spec.ts`
- `apps/web/e2e/tests/demo/c-group-table.spec.ts`
- `apps/web/e2e/tests/demo/c-phase-switch.spec.ts`
- `apps/web/e2e/tests/demo/c-bracket-canvas.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-bracket-display.spec.ts` [nouveau]
- `docs/composants/c-bracket-match.md`
- `docs/composants/c-bracket-rounds.md`
- `docs/composants/c-group-table.md`
- `docs/composants/c-phase-switch.md`
- `docs/composants/c-bracket-canvas.md` [nouveau]
- `docs/composants/c-bracket-display.md` [nouveau]
- `docs/superpowers/plans/brackets-matchs/8-bracket-interactif.md`

## Fichiers en lecture seule

Tout le reste : `apps/web/src/proxy.ts`, `apps/web/src/api/client.ts` et `schema.d.ts`, `apps/web/src/i18n/*.ts`,
`apps/web/src/composants/{Dialog,Qr,Photo,Demo}/`, `apps/web/poids/**`, `apps/web/e2e/outils/**`, `apps/web/package.json`,
`docker/**`, `apps/api/**`, `design/**`. Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## À vérifier au lancement

Lots 7 et 4, non codés. Un écart se signale.

- `src/api/bracket*.ts` : types `Bracket`, `MatchServi`, `Camp`, `Manche`, `Tableau`, `FormatPhase`, `LigneGroupe`, `Langue`
- `BracketMatch({ match, langue, adresse?, dense? })`, dans `composants/BracketMatch/`
- `nomTour(m, langue)` (`src/api/bracket-tours.ts`) et `phraseMatch(match, langue)` (emplacement à relever)
- Les composants du lot 7 sont importables par un composant client (ni `async` ni `server-only`)
- `src/i18n/dictionnaires/bracket.{fr,en}.ts` : noms des clés (statuts, masqué, exempté, formats)
- `GET /api/v1/tournois/{slug}/bracket` : `ETag`, 304 sur `If-None-Match`, joignable par le navigateur sous `/api/`
- `StatutTournoi` contient `en-direct`, `termine`, `annule`
- Ordre des `tour` et `position` par `tableau` ; `tour` du second match de grande finale ; `suites.vainqueur` des byes

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. 100 % du code modifié couvert, démonstrations comprises. Pas de mock de la
  base ni de l'ORM. Ni `retry` ni attente fixe : horloge factice (Vitest) et `page.clock` (Playwright). Jamais de code de
  production changé pour un mauvais test.
- Tout par `make` ; `test-cible` et `coverage-diff` jamais ensemble.
- Tokens seuls, BEM, mobile d'abord, `@use`. FR / EN (+30 %). WCAG 2.1 AA, zones de 44 px (boutons), couleur jamais seule,
  rouge réservé au direct, vainqueur par la graisse.
- **Aucun texte en dur dans un composant client** : libellés lus dans `dictionnaires/bracket` selon `langue` (ou reçus de
  l'enveloppe serveur pour l'affichage) ; phrases dépendant des données par `nomTour` et `phraseMatch`.
- Aucun `Camp` copié dans un état : tout se redérive des données courantes.
- Signatures du § 16 conservées.
- Démonstrations au format habituel (`PageDemo`, `indexer: false`, 404 de langue, `page.test.tsx`, `verifierDemo`, fiche).
- Contrôle visuel : 375, 768, 1024, 1440, 1920 px.

## Décisions de ce lot

| Sujet | Décision |
|---|---|
| Partage avec le lot 12 | La page rend `BracketRounds` et `GroupTable` (sans JavaScript et sous 1024 px), teste la largeur, lit les premières données et monte `BracketCanvas` à la demande (`next/dynamic`, `ssr: false`). `BracketCanvas` ne teste pas la largeur et ne charge rien à la demande |
| `base` | Adresse du tournoi, déjà localisée. Match : `${base}/matchs/{numero}`. Tour : `${base}/bracket?jeu=&phase=&tableau=&tour=`. Affichage : `${base}/bracket/affichage?jeu=` |
| Barre | Le canevas porte zoom, « Ajuster », « Plein écran » (absent sans l'API du navigateur) et « Mode affichage ». Le reste de la barre de 5a est à la page |
| Zoom | De `min(0,4 ; ajustement)` à 1,6 : un tableau de 128 tient dans « Ajuster ». La molette zoome ; en butée, elle laisse défiler la page |
| Mise à jour | Première demande 30 s après le montage, puis toutes les 30 s ; après échec 60 puis 120 s (plafond) ; abandon à 10 s ; arrêt onglet caché, tournoi `termine` ou `annule` ; reprise immédiate au retour de l'onglet et à l'évènement `online` |
| Byes | Gris, ni bouton, ni panneau, ni étape au clavier |
| Affichage | Lisibilité d'abord : jamais de texte sous 28 px à 1920 × 1080. Un tableau qui ne tient pas est montré par écrans qui se relaient, contrairement à 5c |

## Points de revue

1. **Mineurs** : un camp masqué n’a ni nom, ni tête de série, ni image, ni lien, dans le nœud, le panneau, la phrase lue,
   l'annonce et l'affichage. Masqué en cours de route, il disparaît à la mise à jour, panneau ouvert compris.
2. **Données périmées** : changement de `source` ou de phase, aucune réponse de l'ancienne ne s'affiche ; 404 ou 410 ne
   laisse pas les anciens noms à l'écran.
3. **Charge** : jamais deux requêtes ni deux minuteries à la fois ; rien onglet caché ; rien après démontage.
4. **Liens morts** : la fiche match n'arrive qu'au lot 13 (acceptable sur la branche de mission seulement) ; aucun `href="#"`.
5. **Poids** : `useRafraichi.ts` n’importe rien du tableau (la page le charge à toute largeur) ; pas 255 nœuds re-rendus
   par mouvement de pointeur.
6. **Clavier** : un seul arrêt de tabulation dans l'arbre ; aucun piège ; le focus n'entraîne pas le défilement natif.
7. **Dates** : heure par `formaterHeure` / `formaterDate` (Porto-Novo), jamais le fuseau du navigateur.

---

### Tâche 1 : rafraîchissement

**Fichiers :** Créer `composants/BracketCanvas/useRafraichi.ts` · Test : `useRafraichi.test.tsx` (jsdom).

**Interfaces :**
- Produit, dans un module `'use client'` autonome, utilisé aussi seul par la page (lot 12) :
  `useRafraichi<T>(initial: T, source: string, actif: boolean): { donnees: T; retard: boolean }`. `initial` peut être
  `null` (`useRafraichi<Bracket | null>`) ; seul un changement de `source` remet à zéro.
- `donnees` garde **la même référence** tant qu'aucun 200 n'arrive (304 compris) : la page s'en sert pour décider d'un
  `router.refresh()`.
- `fetch(source, { cache: 'no-store', headers, signal })` ; `If-None-Match` reprend l'`ETag` reçu, tel quel.
- Chaîne de `setTimeout` (pas d'intervalle). 200 : remplace ; 304 : garde ; réseau, délai, autre statut ou JSON illisible :
  échec, données gardées, `retard = true` jusqu'au prochain succès. 404 ou 410 : `location.reload()`, une fois.

- [ ] Tests, horloge factice et `fetch` substitué : `aucune demande au montage, la première après 30 s` · `renvoie l'ETag reçu` ·
  `même référence sur un 304` · `initial nul` · `ralentit à 60 puis 120 s et revient à 30 après un succès` · `signale le retard et garde
  les données hors réseau` · `ne demande rien onglet caché, redemande aussitôt au retour` · `redemande au retour du réseau` ·
  `ne demande rien inactif` · `s'arrête quand actif devient faux` · `oublie l'ancienne source et abandonne sa requête` ·
  `recharge sur 404` · `ne laisse ni minuterie ni écouteur au démontage`.
- [ ] Vert, commit `feat(web): rafraîchit le bracket toutes les 30 secondes par ETag`.

### Tâche 2 : géométrie pure

**Fichiers :** Créer `composants/BracketCanvas/{disposition,vue,voisin}.ts` · Test : un `.test.ts` par module, avec une
fabrique `fabrique.ts` (tableau simple ou double de N participants, byes compris), reprise en démo.

**Interfaces :**
- `disposer(matchs: MatchServi[]): { noeuds: { numero; x; y }[]; traits: string; titres: { x; y; match: number; genre:
  'tableau' | 'tour' }[]; largeur; hauteur }`. Colonnes par `tour` ; gagnants puis perdants dessous ; `y` = moyenne des
  matchs du même tableau qui y mènent (`suites.vainqueur`), sinon par `position` ; grande finale à droite, entre les deux
  finales ; petite finale sous la finale. Constantes de taille exportées (nœud 196 × 74, pas 248 × 80).
- `vue.ts` : `type Vue = { x; y; z }` ; `ajuster(contenu, cadre)`, `zoomer(vue, facteur, point, limites)`,
  `deplacer(vue, dx, dy, contenu, cadre)` (une partie du tableau reste visible), `montrer(vue, rectangle, cadre)`,
  `limites(contenu, cadre)`.
- `voisin(noeuds, numero, touche): number` : haut/bas dans la colonne, gauche/droite vers la colonne voisine au `y` le plus
  proche (perdants et grande finale compris), Origine/Fin au premier et dernier de la colonne ; les exemptés sont sautés.

- [ ] Tests : `13 joueurs : 30 matchs placés sans chevauchement` · `un match se place entre ses deux sources` · `perdants
  sous les gagnants` · `simple avec petite finale` · `128 joueurs tient dans Ajuster à 1024 × 700` · `zoomer garde le point
  visé immobile` · `bornes de zoom` · `deplacer ne perd pas le tableau` · `montrer ne bouge pas si déjà visible` ·
  `voisin : chaque match non exempté est atteignable depuis le premier` · `voisin en bord reste sur place`.
- [ ] Vert, commit `feat(web): calcule la disposition et la vue du tableau`.

### Tâche 3 : canevas

**Fichiers :** Créer `composants/BracketCanvas/{Canevas,MiniCarte}.tsx`, `canevas.scss` · Test : `Canevas.test.tsx`.

**Interfaces :**
- `Canevas({ bracket, langue, textes, selection: number | null, onChoisir(numero), lienAffichage })`, client.
- Une couche transformée (`translate` + `scale`) : un SVG `aria-hidden` pour les traits, les titres, les nœuds mémorisés
  (`React.memo`). Nœud = `BracketMatch dense` (`aria-hidden`) et, par-dessus, un `button` de même taille nommé par
  `phraseMatch` (pas de bloc dans le bouton). Nœuds groupés par tableau et tour, `role="group"` nommé par `nomTour`.
  Au-dessus du nœud : `M{n} · heure · Poste` et « EN DIRECT » écrit.
- `tabindex` itinérant (départ : match en direct, sinon premier à venir, sinon dernier). Flèches, Origine, Fin : `voisin` ;
  Entrée, Espace : `onChoisir` ; `+`, `-` : zoom ; `0` : ajuster ; rien si un modificateur est tenu. Aide clavier liée par
  `aria-describedby`. Le focus appelle `montrer` ; `focus({ preventScroll: true })`, défilement du cadre remis à zéro.
- Pointeur : capture, seuil de 4 px avant de déplacer (sinon clic), pincement à deux doigts, `touch-action: none` ;
  `wheel` par `addEventListener` non passif.
- `MiniCarte` : SVG `aria-hidden`, un rectangle par match (direct en rouge **et** plus haut, choisi en anthracite), cadre de
  la vue ; clic ou glissement recentre.
- Transition du `transform` pour les boutons et le clavier seulement, jamais pendant un glissement, nulle sous
  `reduced-motion`.

- [ ] Tests : `un bouton par match non exempté, nommé par la phrase` · `un seul tabindex 0` · `les flèches déplacent le
  focus` · `Entrée choisit` · `un glissement ne choisit pas` · `boutons de zoom et pourcentage` · `Ajuster` · `molette en
  butée non retenue` · `mini-carte recentre` · `Plein écran absent sans l'API` · `lien Mode affichage`.
- [ ] Vert, commit `feat(web): ajoute le tableau à déplacer et zoomer`.

### Tâche 4 : panneau de détail

**Fichiers :** Créer `composants/BracketCanvas/Panneau.tsx`, `panneau.scss` ; textes dans `dictionnaires/bracket.*` ·
Test : `Panneau.test.tsx`.

**Interfaces :**
- `Panneau({ match: Bracket['matchs'][number], langue, textes, adresse, onFermer })`. `aside` non modal (360 px),
  `aria-labelledby` sur son titre (`nomTour`), qui reçoit le focus à l'ouverture ; Échap et « Fermer le panneau » ferment et
  rendent le focus au nœud.
- Contenu : `M29 · BO5`, statut (point et texte) ; deux camps (image par `Photo`, `alt=""`, différée ; nom lié à
  `/joueurs/…` ou `/teams/…` localisé ; « Tête de série n » ; score ; « Vainqueur » écrit) ; manches en `table`, colonne
  personnages absente si toutes vides, bloc absent sans manche ; forfait écrit ; Heure, Poste, Format (ligne absente si
  vide) ; « Fiche match complète ».

- [ ] Tests : `masqué : mention seule, ni lien, ni image, ni tête de série` · `vainqueur écrit` · `colonne personnages
  absente` · `sans manche, sans heure, sans poste` · `forfait et double forfait` · `en attente : « Vainqueur M12 »` · `lien
  vers la fiche` · `Échap ferme`.
- [ ] Vert, commit `feat(web): détaille un match dans un panneau du bracket`.

### Tâche 5 : `c-bracket-canvas`

**Fichiers :** Créer `composants/BracketCanvas/BracketCanvas.tsx`, `bracket-canvas.scss`, démonstration, spec e2e, fiche ·
Test : `BracketCanvas.test.tsx`, `page.test.tsx`.

**Interfaces :**
- `BracketCanvas(p: { initial: Bracket; langue: Langue; source: string; base: string })`, `'use client'`, export nommé.
  Phase à élimination seulement (simple ou double) ; ni `BracketRounds`, ni `GroupTable`.
- `useRafraichi(initial, source, actif)`, `actif` tombant à faux quand les données disent `termine` ou `annule` ; rend
  `Canevas` et `Panneau`. La page ne relit rien tant qu'il est monté.
- Sélection = numéro ; match disparu : panneau fermé. Retard : « Mise à jour interrompue » visible, sans masquer le
  tableau. Région `aria-live="polite"` : phrase du dernier match dont l'état ou le score a changé.
- Sous 1024 px (démonstration seulement) : panneau sous le tableau, aucun débordement.
- Démonstration : 13 joueurs double (maquette), 128 joueurs double, simple avec petite finale, un camp masqué ; `source`
  interceptée par la spec (`page.route`).

- [ ] Tests unitaires : `tableau et panneau, sans vue tour par tour` · `un score reçu s'affiche sans recharger` · `un joueur
  masqué à la mise à jour disparaît du panneau ouvert` · `match disparu : panneau fermé` · `tournoi terminé : plus de
  demande` · `retard signalé` · `annonce le changement`.
- [ ] E2E : `verifierDemo` · (≥ 1024) `clavier de match en match, panneau, Échap rend le focus` · `glisser déplace,
  Ajuster montre tout` · `score reçu après 30 s` (`page.clock`) · `réseau coupé puis rétabli : affichage gardé puis
  repris` · `mouvement réduit : aucune transition` · `axe panneau ouvert`.
- [ ] Contrôle visuel aux cinq largeurs, comparaison à 5a, noir et blanc (vainqueur lisible). Commit
  `feat(web): assemble le bracket interactif`.

### Tâche 6 : `c-bracket-display`

**Fichiers :** Créer `composants/BracketDisplay/{BracketDisplay,Affichage}.tsx`, `ecrans.ts`, `bracket-display.scss`,
démonstration avec sous-route `c-bracket-display/plein/page.tsx` (composant seul, plein écran), spec e2e, fiche ; `affichage?:
boolean` sur `BracketMatch` et `GroupTable` si le lot 7 ne permet pas d'agrandir par héritage ; tokens `$affichage-*` · Test :
`ecrans.test.ts`, `BracketDisplay.test.tsx`, `page.test.tsx`.

**Interfaces :**
- `BracketDisplay(p: { initial: Bracket; langue: Langue; source: string; qr: ReactNode; lien: string })`, serveur, puis
  `Affichage` (client, `useRafraichi`).
  `Affichage` (client, `useRafraichi`). La page passe une `source` sans `phase` quand l'adresse n'en a pas : l'écran suit
  la phase en cours (les écrans sont recalculés, le relais repart du premier).
- `ecrans(bracket): Ecran[]` avec `Ecran` = `{ genre: 'tableau'; tableau; matchs: MatchServi[][] }` (au plus 3 colonnes de
  4 matchs, une branche entière par écran) ou `{ genre: 'groupe'; numero; lignes: LigneGroupe[] }` (10 lignes au plus).
  Sont retenus les écrans avec un match à jouer ou en direct, ceux en direct d'abord ; tout fini : l'écran de la finale (ou
  les classements).
- Bandeau : nom (`lang` du tournoi), format, « EN DIRECT · tour » ; matchs en direct en grand (deux au plus à la fois, les
  autres au relais), sinon le prochain match, sinon la finale. Colonne de droite : `qr`, « Suivez le bracket sur votre
  téléphone » (écrit ici, jamais par la page), `lien` ; bloc entier absent si `lien` est vide.
- Poules et championnat : `GroupTable`, sans lien.
- Relais toutes les 15 s, arrêté onglet caché ; Espace met en pause, flèches changent d'écran, bouton « Pause » visible au
  focus (WCAG 2.2.2) ; aucune animation.
- Racine en `container-type: size`, hauteur `100dvh` ; tailles en `min(cqw, cqh)` rapportées à 1920 × 1080 (noms et scores
  32 px, direct 44 px, métadonnées 28 px). Sous 768 px : empilé, en `rem`.

- [ ] Tests unitaires : `128 joueurs : chaque match à jouer est dans un écran, jamais plus de 12 matchs` · `direct d'abord` ·
  `tout fini : la finale` · `poule de 8 et championnat de 20 découpés` · `met le direct en avant` · `relais, pause, onglet
  caché` · `masqué sans nom` · `retard signalé sans vider l’écran` · `lien vide : aucun bloc QR` · `changement de phase suivi`.
- [ ] E2E : `verifierDemo` · sur `/plein` en 1920 : `aucun défilement` · `aucun texte sous 28 px` ·
  `tableau de 128 : noms non tronqués de 12 caractères` · `direct visible` · `un score reçu apparaît` · `QR présent`.
- [ ] Contrôle visuel aux cinq largeurs et à 1920 × 1080, comparaison à 5c. Commit
  `feat(web): ajoute le mode affichage du bracket`.

### Tâche 7 : vérification du lot

**Fichiers :** aucun nouveau.
- [ ] `make lint`, `make typecheck`.
- [ ] `make test-cible T=` sur les dossiers des composants du lot, leurs démonstrations et `apps/web/src/styles`.
- [ ] `make coverage-diff BASE=feature/brackets-matchs`.
- [ ] `make check-generated`, `make migrations-check` : sans objet. `make e2e-fixtures`, specs `tests/demo/` du lot (jeton e2e).
- [ ] `make poids` vert ; le bracket (128 compris) n’est mesuré qu’au lot 12 : le noter au rapport.
- [ ] Périmètre : `make devteam-perimetre LOT=8-bracket-interactif
  PLAN=docs/superpowers/plans/brackets-matchs/8-bracket-interactif.md BASE=origin/feature/brackets-matchs` ; « Périmètre
  OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, commits, commandes, résultats, points à signaler.

**Critères du § 13** (composants) : noir et blanc, clavier, lecteur d'écran, 35 s et coupure, camp non affichable,
affichage à 1920 × 1080. Sans JavaScript et poids : lot 12.
