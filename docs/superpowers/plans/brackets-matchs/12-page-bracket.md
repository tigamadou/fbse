# Lot 12 — Page du bracket et mode affichage — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord.

**Objectif** : `/tournois/<adresse>/bracket` et `…/bracket/affichage` (et sous `/en`) affichent le bracket, se mettent à
jour seuls, et l'onglet « Bracket » paraît sur la page du tournoi.

**Architecture** : page serveur sous `(site)` (cadre et onglets de la 4a) rendant tour par tour ou poules ; un composant
client, `VueBracket`, charge le tableau à partir de 1024 px et **remplace** ce rendu. Mode affichage sous `(nu)`.

**Stack** : Next.js, SCSS et BEM, Vitest, Testing Library, Playwright.

**Spec** : `docs/superpowers/specs/2026-12-28-4b-brackets-matchs.md` (§ 4, 7, 8, 10, 13 ; le § 16 fait autorité).
Maquettes : écrans 5a à 5c (`design/screens/L2-competitions/Bracket.jpg`, `design/source/Bracket.dc.html`), corrigées par
le § 4. Plan de la mission `brackets-matchs`, lot `12-page-bracket`, sur 16 lots.

## Exécution

- **Mission** : `brackets-matchs` · **Issue** : à compléter au lancement
- **Branche** : `feature/brackets-matchs-12-page-bracket` · **Base** : `feature/brackets-matchs` · **Profil** : complet
- **Dépendances** (à fusionner avant) : `3-demonstration`, `4-api-bracket`, `8-bracket-interactif`.
- `make` dans le worktree du lot ; un commit d’une ligne par tâche (Conventional Commits en français, sans trailer).

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Lecture du bracket, paramètres d'adresse et tour courant · `feature/brackets-matchs-12-page-bracket`
- [ ] **Tâche 2** La page du bracket rendue par le serveur et son onglet
- [ ] **Tâche 3** Mise à jour et bascule vers le tableau
- [ ] **Tâche 4** Le mode affichage
- [ ] **Tâche 5** Parcours de bout en bout
- [ ] **Tâche 6** Poids et contrôle visuel
- [ ] **Tâche 7** Vérification du lot

> Reprise : (vide)

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- **Partage avec le lot 8** : confirmé tel que ce plan l'écrit. La page rend la vue tour par tour ; le tableau et ses données ne se chargent qu'à partir de 1024 px.
- `tournoi.spec.ts` et les tests de l'onglet des participants sont à ce lot pour le nouvel onglet ; le lot 13 vient après.
- Les types gardent `[number, number]` ; la lecture convertit une seule fois, dans `src/api/bracket.ts`, et la preuve de type porte sur le reste.
- `adresse(jeu, 0)` de `PhaseSwitch` omet `phase`.

## Fichiers du lot (exclusifs)

Pages, textes, bout en bout, poids :

- `apps/web/src/app/[langue]/(site)/tournois/[slug]/*`
- `apps/web/src/app/[langue]/(site)/tournois/[slug]/bracket/**` [nouveau]
- `apps/web/src/app/[langue]/(nu)/tournois/**` [nouveau]
- `apps/web/src/i18n/dictionnaires/fiche-tournoi.*`
- `apps/web/src/i18n/dictionnaires/partage.*`
- `apps/web/e2e/tests/bracket.spec.ts` [nouveau]
- `apps/web/poids/bracket.json` [nouveau]
- `apps/web/poids/affichage.json` [nouveau]

Lots 7 et 8 (lecture ajoutée ici ; le reste seulement pour un défaut vu sur les vraies pages) :

- `apps/web/src/api/bracket*.ts`
- `apps/web/src/i18n/dictionnaires/bracket.*`
- `apps/web/src/composants/BracketMatch/**`
- `apps/web/src/composants/BracketRounds/**`
- `apps/web/src/composants/GroupTable/**`
- `apps/web/src/composants/PhaseSwitch/**`
- `apps/web/src/composants/BracketCanvas/**`
- `apps/web/src/composants/BracketDisplay/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-bracket-*/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-group-table/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-phase-switch/**`
- `apps/web/e2e/tests/demo/c-bracket-*.spec.ts`
- `apps/web/e2e/tests/demo/c-group-table.spec.ts`
- `apps/web/e2e/tests/demo/c-phase-switch.spec.ts`
- `docs/composants/c-bracket-*.md`
- `docs/composants/c-group-table.md`
- `docs/composants/c-phase-switch.md`
- `docs/superpowers/plans/brackets-matchs/12-page-bracket.md` (ce plan : Avancement)
- `apps/web/src/app/[langue]/(site)/tournois/[slug]/participants/**`
- `apps/web/e2e/tests/tournoi.spec.ts`

## Fichiers en lecture seule

- `apps/api/**`, `apps/web/src/api/schema.d.ts`, les autres fichiers de `apps/web/src/api/`
- `apps/web/src/app/[langue]/(site)/tournois/[slug]/participants/**`, `(site)/tournois/*`, `(nu)/qr/**`
- `apps/web/src/composants/**` hors lots 7 et 8
- `apps/web/src/styles/**`, `apps/web/src/fiches/**`, `apps/web/src/proxy.ts`, `apps/web/src/config/**`
- `apps/web/e2e/outils/**`, les autres fichiers de `e2e/tests/`, `scripts/**`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## À vérifier au lancement

- `(site)/tournois/[slug]/{Cadre.tsx,onglets.ts,page.tsx}` : `Cadre({ tournoi, langue, lien, courant, children })`, `CleOnglet`, `ongletsDe(tournoi, langue)`.
- `FicheTournoi.onglets.bracket`, `lien_bracket: { prefixe: 'b'; code } | null`, `statut` avec `en-direct` (lot 4).
- `GET /api/v1/tournois/{slug}/bracket?jeu=&phase=&langue=` : type `Bracket` dans `schema.d.ts`, en-tête `ETag`, 304 sur `If-None-Match`, `phase` absente = phase en cours.
- Registre des fiches (lot 4) : `/tournois/<slug>/bracket` **et** `…/bracket/affichage` répondent 404 ou 503 par le proxy.
- Lien court `b` (lot 2) : `lireLien('b', code, langue)` rend `page` = `/tournois/<slug>/bracket` ; `/b/<code>` y redirige.
- `BracketRounds`, `GroupTable`, `PhaseSwitch`, `BracketMatch`, `nomTour` : signatures du § 16 (lot 7) ; où `BracketRounds` range `petite-finale`, et s'il rend lui-même le sélecteur Gagnants, Perdants, Grande finale.
- `BracketCanvas({ initial, langue, source, base })`, `BracketDisplay({ initial, langue, source, qr, lien })` (lot 8).
- `useRafraichi<T>(initial, source, actif)` : chemin du fichier ; première demande **après 30 s**, non au montage ; même référence sur un 304 ; pause onglet caché ; ralentissement après échec.
- `BracketDisplay` : écrit-il « Suivez le bracket sur votre téléphone » ? rend-il les poules et le championnat ? masque-t-il le bloc QR si `lien === ''` ? suit-il un changement de phase ?
- Démonstration (lot 3) : une phase d'élimination **tirée à 65 participants au moins** (tableau de 128), avec son code `b` ; le § 12 ne la nomme pas.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base, de l'ORM ni de `fetch` côté serveur (fausse API
  `node:http`) ; côté client, `fetch` et `matchMedia` se remplacent par `vi.stubGlobal`, le temps par les horloges
  simulées. Ni `retry` ni attente fixe. 100 % du code modifié. Ne pas modifier le code de production pour un mauvais test.
- Composants serveur sauf `VueBracket` ; tokens seulement, BEM `p-bracket`, `p-affichage` ; WCAG 2.1 AA ; FR et EN.
- **La règle du § 7 reste dans l'API** : les pages ne déduisent rien sur un camp et ne lisent ni `slug` ni `nom` d'un
  camp `masque`.
- Vainqueur par la graisse et le texte ; rouge réservé au direct. Aucune dépendance ajoutée, aucun plafond relevé.

## Points de revue

1. **Mineurs** : aucun pseudo dans les métadonnées ; camp masqué sans lien ; relecture après un changement de visibilité.
2. **Jamais deux vues** dans le DOM.
3. **Poids** : sous 1024 px, ni code du tableau ni JSON ; aucun `initial` passé par le serveur à `VueBracket`.
4. `source` sans `jeu` ni `phase` absents de l’adresse, sinon l’écran de la salle reste sur la phase finie.
5. Aucune demande après la fin du tournoi ; coupure de réseau : l'affichage reste.
6. **Routes** : `(site)` et `(nu)` emploient le même nom `[slug]` (un autre nom casse le démarrage de Next) ; aucune
   adresse servie par les deux ; ni `(nu)/tournois/[slug]/page.tsx` ni `(site)/…/bracket/affichage`.
7. **Liens morts** : la fiche match n'arrive qu'au lot 13.

Critères du § 13 (côté page) : noir et blanc, clavier, lecteur d’écran, sans JavaScript, 35 s et coupure, non
affichable, captures (affichage à 1920 × 1080), poids.

---

### Tâche 1 : lecture, paramètres d'adresse, tour courant

**Fichiers :**
- Modifier : `apps/web/src/api/bracket.ts` (lot 7 : types)
- Créer : `(site)/tournois/[slug]/bracket/adresses.ts`
- Test : `apps/web/src/api/bracket.test.ts`, `bracket/adresses.test.ts`

**Interfaces :**
- Consomme : `api()` de `./client`, `Bracket`, `MatchServi`, `Tableau`, `Parametres` et `premiere`, `localiser`.
- Produit :

```ts
export async function lireBracket(slug: string, criteres: { jeu?: string; phase?: number }, langue: Langue):
  Promise<{ etat: 'ok'; bracket: Bracket } | { etat: 'introuvable' | 'indisponible' }>;
export type Criteres = { jeu?: string; phase?: number; tableau?: Tableau; tour?: number };
export function lireCriteres(parametres: Parametres): Criteres;                 // ne lève jamais
export function adresseBracket(slug: string, criteres: Criteres, langue: Langue): string;
export function sourceBracket(slug: string, c: Pick<Criteres, 'jeu' | 'phase'>, langue: Langue): string; // « /api/v1/… »
export function positionCourante(matchs: MatchServi[], demande: Pick<Criteres, 'tableau' | 'tour'>):
  { tableau: Tableau; tour: number };
```

`lireBracket` suit `lireFicheTournoi` (slug vérifié, 3000 ms, journal). `lireCriteres` : `jeu` au même
motif, `phase` de 1 à 3, `tableau` parmi les cinq, `tour` entier ≥ 1. `positionCourante` : la demande si elle désigne des
matchs ; sinon le tour du premier match en direct, sinon du premier à venir, sinon le dernier (`grande-finale` avant
`perdants` et `gagnants`). Liste vide : `gagnants`, 1.

- [ ] **Étape 1** : tests : demande et critères absents ; 404, 500, 200 en HTML, délai, slug `..` ; `les types
  correspondent au schéma` (deux sens, sans `as`) ; `lireCriteres` hors bornes et répétés ; adresses FR et EN ; source
  sans critère ; `positionCourante` : direct, à venir, tout fini, demande inconnue, liste vide.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/api/bracket.test.ts apps/web/src/app/[langue]/(site)/tournois/[slug]"`
  et `make typecheck` verts ; cocher ; commit `feat(web): lit le bracket d'un tournoi`.

---

### Tâche 2 : la page rendue par le serveur et son onglet

**Fichiers :**
- Créer : `bracket/page.tsx`, `bracket/bracket.scss`
- Modifier : `[slug]/onglets.ts`, `dictionnaires/fiche-tournoi.{fr,en}.ts`, `bracket.{fr,en}.ts`, `partage.{fr,en}.ts`
- Test : `bracket/page.test.tsx`, `[slug]/onglets.test.ts`, `dictionnaires/partage.test.ts`

**Interfaces :**
- Consomme : tâche 1 ; `lireFicheTournoi`, `lireLien`, `Cadre`, `PhaseSwitch`, `BracketRounds`, `GroupTable`,
  `BracketMatch`, `nomTour`, `ErrorState`, `metadonnees`, `adresseDisponible`.
- Produit : la route ; `CleOnglet` gagne `'bracket'` (les clés `matchs` et `resultats` sont au lot 13).

Règles :
- Onglet `bracket` après « participants », présent si `tournoi.onglets.bracket`, adresse
  `adresseBracket(slug, {}, langue)`, libellé « Bracket » / « Bracket ».
- `onglets.bracket` faux → `notFound()` ; `introuvable` → `notFound()` ; fiche indisponible → même bloc de panne que la
  présentation ; bracket seul indisponible → cadre gardé, `ErrorState`, `noindex`.
- `Cadre` reçoit `courant="bracket"` et le lien **`b`** (un seul bouton « Partager », qui partage le bracket ; en panne ou
  `lien_bracket: null` : aucun).
- Sous le cadre : `PhaseSwitch` (adresse = `adresseBracket`) ; lien « Mode affichage » / « Display mode » vers
  `…/bracket/affichage`, avec `jeu` et `phase` demandés ; puis `VueBracket` (tâche 3) autour de la vue.
- Élimination (`simple`, `double`) : `BracketRounds`, `positionCourante`, `adresseTour` avec `jeu` et `phase` demandés.
- Poules et championnat : par groupe, `GroupTable` puis ses matchs en `BracketMatch`, sous un `h3` par tour ou journée
  (`nomTour`), ordre de l'API ; les matchs `exempte` sont omis. Ordre de départage du § 5 : écrit par `GroupTable`,
  sinon ajouté ici.
- `adresseMatch` : `localiser(langue, `/tournois/${slug}/matchs/${numero}`)` ; `adresseCamp` : `adresseDisponible` de
  `joueurs` ou `teams` selon `genre`, sinon `undefined`.
- Partage : `partage.prefixes.b` = « Partager le bracket » / « Share the bracket » et « Suivez le bracket sur votre
  téléphone » / « Follow the bracket on your phone » (sert aussi à `/qr/b/<code>`).
- Métadonnées : `Bracket — <nom> — Tournois` / `— Tournaments`, canonique avec `jeu` et `phase` demandés (jamais
  `tableau` ni `tour`), page **indexée**, aucune donnée structurée.

- [ ] **Étape 1** : tests : onglet présent ou absent selon `onglets.bracket`, ordre et FR/EN ; `sans phase tirée : 404` ;
  élimination : tour courant par défaut, paramètres respectés, aucun `c-group-table` ; poules : un tableau par groupe,
  matchs par tour, `exempte` omis ; championnat : titres de journée ; `un camp masqué : texte seul, ni lien ni nom dans
  les métadonnées` ; lien « Mode affichage » ; partage du lien `b` ; pannes ; métadonnées exactes ; langue inconnue : 404 ;
  texte `b` des deux langues.
- [ ] **Étape 2** : implémenter (`VueBracket` provisoire qui rend ses `children`).
- [ ] **Étape 3** : `make test-cible T="apps/web/src/app/[langue]/(site)/tournois/[slug] apps/web/src/i18n"` et
  `make typecheck` verts ; cocher ; commit `feat(web): ajoute la page du bracket d'un tournoi`.

---

### Tâche 3 : mise à jour et bascule vers le tableau

**Fichiers :**
- Créer : `bracket/VueBracket.tsx`
- Modifier : `bracket/page.tsx`, `bracket/bracket.scss`
- Test : `bracket/VueBracket.test.tsx`

**Interfaces :**
- Consomme : `useRafraichi`, `BracketCanvas`, `sourceBracket` ; `Bracket` en `import type` seulement.
- Produit :

```ts
export function VueBracket(p: { langue: Langue; source: string; base: string; tableau: boolean; actif: boolean;
  children: ReactNode }): ReactNode;   // tableau : format simple ou double ; base : localiser(langue, `/tournois/${slug}`)
```

Comportement :
- Large : `matchMedia` sur `(min-width: 1024px)`, écoute des changements (token `lg`).
- Large et `tableau` : un `fetch(source)`, puis `BracketCanvas` (`next/dynamic`, `ssr: false`) **à la place** des
  `children`. Les `children` restent tant que le tableau n'est pas prêt, et en cas d'échec ; la prochaine relecture
  réussie le monte.
- Sinon : `useRafraichi<Bracket | null>(null, source, actif)` ; à chaque nouvel objet, `router.refresh()`. Inactif quand
  le tableau est monté (il se met à jour seul).
- `actif` faux (`termine`, `annule`) : aucune relecture ; le chargement initial du tableau a lieu.
- `key={source}` : un changement de jeu ou de phase repart de zéro. Aucun texte en dur.

- [ ] **Étape 1** : tests (jsdom, horloges simulées) : `rendu serveur : les seuls children` ; étroit : aucune demande
  avant 30 s ; puis nouvelle donnée → `refresh`, 304 → aucun ; large : une demande, tableau présent, `children` absents
  du DOM ; large en poules : aucune demande immédiate ; échec du chargement : `children` gardés, puis tableau à la
  relecture ; rétrécissement : `children` de retour ; `actif` faux : aucune relecture ; démontage : aucun minuteur.
- [ ] **Étape 2** : implémenter. **Étape 3** : mêmes cibles vertes ; cocher ; commit
  `feat(web): affiche le tableau du bracket et le met à jour`.

---

### Tâche 4 : le mode affichage

**Fichiers :**
- Créer : `(nu)/tournois/[slug]/bracket/affichage/{page.tsx,affichage.scss}`, `(nu)/tournois/error.tsx`
- Test : `affichage/page.test.tsx`, `(nu)/tournois/error.test.tsx`

**Interfaces :**
- Consomme : tâche 1 (importée depuis `(site)/…/bracket/adresses`) ; `lireBracket`, `lireLien`, `BracketDisplay`, `Qr`,
  `adresseComplete`, `sansSchema`, `textesDuPrefixe`.
- Produit : la route, `dynamic = 'force-dynamic'`.

Règles :
- `BracketDisplay` reçoit `initial`, `source = sourceBracket(slug, {jeu, phase} demandés, langue)`, `lien` = adresse
  courte sans schéma (`fbse.bj/b/otk3`), `qr` = `<Qr taille={176} nom={t.nomQr(lien)} …>`, suivi de l'invitation `b` si
  `BracketDisplay` ne l'écrit pas (une seule fois à l'écran). Lien absent ou en panne : `qr={null}`, `lien=""`, le
  bracket s'affiche.
- Aucun en-tête, pied, barre d'outils ni autre lien ; un seul `main` et un seul `h1` (ceux du composant s'il les pose).
- `introuvable` ou sans phase tirée → `notFound()`. Panne : message, « Réessayer » et
  `<meta http-equiv="refresh" content="30">` : l'écran de la salle se rétablit seul. `error.tsx` fait de même (texte
  d'`erreurs.*`, aucun détail technique).
- Métadonnées : `indexer: false`, titre `Affichage — <nom>` / `Display — <nom>`, sans `partage`.

- [ ] **Étape 1** : tests : `noindex, nofollow` ; QR nommé vers `…/b/<code>`, adresse en clair, invitation FR et EN une
  seule fois ; source sans `phase` quand l'adresse n'en a pas ; lien en panne ; 404 ; panne avec rafraîchissement ;
  `aucun c-site-header ni c-site-footer`.
- [ ] **Étape 2** : implémenter. **Étape 3** : `make test-cible T="apps/web/src/app/[langue]/(nu)/tournois
  apps/web/src/app/[langue]/(site)/tournois/[slug]"` et `make typecheck` verts ; cocher ; commit
  `feat(web): ajoute le mode affichage du bracket`.

---

### Tâche 5 : parcours de bout en bout

**Fichiers :**
- Test : `apps/web/e2e/tests/bracket.spec.ts`
- Modifier au besoin : fichiers du lot (test unitaire d'abord)

**Interfaces :**
- Consomme : `make e2e-fixtures` ; les outils de `e2e/outils/` comme `tournoi.spec.ts`.

Les cas (élimination double en cours avec direct, 13 joueurs avec byes, championnat, poules, teams, simple avec petite
finale, terminé, mineur non affiché, 128) se trouvent par leurs propriétés dans l'API, et le test **exige** chacun ; un
manque se signale au lot 3. Un `beforeAll` demande une fois les deux routes (préchauffées au lot 16). Liens de match non suivis (lot 13).

- [ ] **Étape 1** : tests :
  - `375 px : tour par tour, sélecteur, tour précédent et suivant, aucun tableau, aucune demande à l'API` (FR et EN,
    accessible, sans débordement, cibles assez grandes) ;
  - `1440 px : le tableau remplace les tours` (`.c-bracket-rounds` absent), une demande, clavier de match en match,
    panneau, phrase « M…, …, vainqueur … » ;
  - `sans JavaScript à 1440 px` : tour par tour, sélecteur, phases et jeux par liens ; aucun tableau ;
  - poules et championnat : mêmes blocs à 375 et 1440 px ;
  - `un score nouveau apparaît sans recharger` : `page.clock`, réponse de `source` interceptée avec un autre `ETag`,
    avance de 30 s, sur le tableau et sur l'affichage ; à 375 px, demande de rendu observée ;
  - `réseau coupé puis rétabli : l'affichage reste et reprend` ; `tournoi terminé : aucune demande après 2 min` ;
  - `mineur non affiché` : son pseudo absent du HTML et des réponses des deux pages ;
  - affichage à 1920 × 1080 : sans défilement horizontal, match en direct mis en avant, `noindex`, `/b/<code>` mène au
    bracket, `/qr/b/<code>` montre l'invitation ;
  - 404 : sans phase tirée, brouillon, adresse inconnue, sur les deux routes ; onglet « Bracket » depuis la présentation.
- [ ] **Étape 2** : `make e2e-fixtures`, puis `make e2e ARGS="tests/bracket.spec.ts"` avec le jeton e2e ; corriger.
- [ ] **Étape 3** : tout vert ; cocher ; commit `test(web): parcourt le bracket et son affichage`.

---

### Tâche 6 : poids et contrôle visuel

**Fichiers :**
- Créer : `apps/web/poids/bracket.json`, `apps/web/poids/affichage.json`

`type: "standard"`, sur le tournoi au tableau de 128 de la démonstration : `/tournois/<adresse>/bracket` et
`…/bracket/affichage`. `"images": <Ko>` si une page en montre.

- [ ] **Étape 1** : `make poids`. Un dépassement se corrige : sur la page, un seul tour rendu et aucune donnée de match
  passée à un composant client ; sur l'affichage, les données passent une fois au composant client (`detail` retiré s'il
  ne s'en sert pas). Aucun plafond relevé.
- [ ] **Étape 2** : captures à 375, 768, 1024, 1440 et 1920 px, FR et EN, contre 5a à 5c (écarts voulus du § 4 : ni
  arbitre, ni zoom sans JavaScript) ; noms très longs ; niveaux de gris ; affichage à 1920 × 1080 avec le tableau de 13
  puis de 128 (lisible à distance : un défaut du composant se corrige avec son test, un token manquant se signale).
- [ ] **Étape 3** : cocher ; commit `test(web): mesure le poids du bracket`.

---

### Tâche 7 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src/app/[langue]/(site)/tournois apps/web/src/app/[langue]/(nu)/tournois
  apps/web/src/api apps/web/src/i18n apps/web/src/composants"`.
- [ ] `make coverage-diff BASE=feature/brackets-matchs` : 100 % du code modifié.
- [ ] `make check-generated` ; `make migrations-check` : sans objet.
- [ ] e2e : `make e2e-fixtures`, puis `bracket.spec.ts`, `tournoi.spec.ts` et les `tests/demo/` des composants touchés.
- [ ] `make poids` vert.
- [ ] Périmètre : `make devteam-perimetre LOT=12-page-bracket PLAN=docs/superpowers/plans/brackets-matchs/12-page-bracket.md BASE=origin/feature/brackets-matchs` ;
  attendu : « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
