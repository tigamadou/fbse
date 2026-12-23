# Planche des composants — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : la page `/demo/composants/planche` (et `/en/demo/composants/planche`) rassemble les sections 05 à 09 de
la planche Design System avec les vrais composants, et sert à la comparaison avec la capture.

**Architecture** : une page serveur qui assemble `Button` (lot 1) et les composants des lots 3, 4 et 8 **sans les
modifier**. Elle n'ajoute que la mise en page de la planche, ses données fictives et ses textes propres. Les états
Survol et Focus sont forcés par le test navigateur, pas imités en SCSS.

**Stack** : Next.js 16, React 19, SCSS natif, Vitest, Playwright (Chromium).

**Spec** : `docs/superpowers/specs/2026-12-23-1-fondations.md` (§ 3, § 5, § 9, § 13 « Organisation du travail » ; elle
fait autorité). Plan de la mission `fondations`, lot `10-planche` sur 11.

## Exécution

- **Mission** : `fondations` · **Issue** : à créer
- **Branche** : `feature/fondations-10-planche` · **Base** : `feature/fondations` · **Profil** : web
- **Dépendances** : `3-cartes`, `4-listes`, `8-qr` (donc `1-socle`), fusionnés dans la base avant de démarrer.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne en français, au
  format Conventional Commits, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon, aucun
  commit sans demande explicite. Jamais de commit sur `develop` ni sur une branche protégée, jamais de `--force`,
  jamais de `--no-verify`.

## Avancement

Statut : 🟡 en cours · Prochaine tâche : 6

- [x] **Tâche 1** Page, textes et section 05 · `feature/fondations-10-planche`
- [x] **Tâche 2** Section 06 : cartes, ligne de match, podium
- [x] **Tâche 3** Sections 07 et 08 : tableau, pagination, états
- [x] **Tâche 4** Section 09 : règles du QR
- [x] **Tâche 5** Captures et comparaison visuelle
- [ ] **Tâche 6** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours
de tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la prochaine
étape.

## Fichiers du lot (exclusifs)

- `apps/web/src/app/[langue]/(demo)/demo/composants/planche/**` [nouveau]
- `apps/web/src/i18n/dictionnaires/planche.*` [nouveau]
- `apps/web/e2e/tests/demo/planche.spec.ts` [nouveau]
- `docs/superpowers/plans/fondations/10-planche.md` (ce plan : Avancement)

## Fichiers en lecture seule

- `apps/web/src/composants/**` (`Button`, `Demo`, composants des lots 3, 4, 8) et leurs dictionnaires
  (`cartes.*`, `listes.*`, `qr.*`)
- `apps/web/src/qr/**`, `src/i18n/*.ts`, `src/config/**`, `src/styles/**`, `apps/web/e2e/outils/**`
- `design/**` : `source/Design System.dc.html` (balisage des sections 05 à 09 et données dans `renderVals()`),
  `screens/L0-fondations/Design System.jpg` (capture)

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue** (jamais de modification de ces fichiers depuis ce
lot).

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM. 100 % du code modifié couvert.
- Ne pas changer le code de production pour faire passer un mauvais test. Ni `retry` ni attente fixe.
- Toutes les commandes passent par `make` ; sur la machine, seulement `docker`, `make`, `git`, `gh`.
- SCSS : `@use`, tokens seuls (aucune couleur, police, taille ou espacement en dur), BEM sous `.p-planche`, mobile
  d'abord. **Aucun sélecteur `.c-*`** dans le SCSS de la page : on ne restyle pas un composant.
- Composants serveur uniquement : la page ne contient aucun `'use client'`.
- **Avant la tâche 1** : lire le code fusionné de `Button`, `Demo/` (`PageDemo`), `e2e/outils/demo.ts`, `Status`,
  `Label`, `FilterChips`, `Card`, `MatchRow`, `Podium`, `Table`, `Pagination`, `Skeleton`, `EmptyState`, `ErrorState`,
  `Qr`, `qr/generer.ts`, leurs fiches `docs/composants/` et leurs démonstrations. Leurs propriétés ne sont pas fixées
  par la spec (sauf `Button` et `Qr`, § 13) : le code fait foi.
- Si un composant ne permet pas de montrer un état ou une donnée ci-dessous : **ne pas le recopier ni le restyler**.
  Signaler le composant, la propriété manquante et la section dans l'issue (`Statut: PARTIAL` si la planche en reste
  incomplète).

## Points de revue

1. § 11 « la planche est conforme, § 3 compris » : sections 05 à 09 dans l'ordre, vrais composants, seuls les écarts
   listés ci-dessous.
2. § 11 accessibilité : aucune erreur axe (WCAG 2.1 A et AA) en FR et EN aux cinq largeurs ; aucun débordement.
3. § 11 mouvement réduit : aucune animation active sur la page (squelettes compris).
4. § 11 `/demo/…` : 404 en production par la porte du socle (testée par `1-socle`, rien à refaire ici) ; non indexée.
5. Aucun composant modifié ni dupliqué ; aucun lien mort (tout `href` pointe vers une page de démonstration).

Pour toute UI : un test e2e **et** un contrôle visuel à 375, 768, 1024, 1440 et 1920 px.

## Écarts avec la capture

**Acceptés (tableau du § 3, pour les sections 05 à 09)** :

| Sur la capture | Sur la page |
|---|---|
| Boutons et titres en Geist minuscules | Rajdhani capitales (boutons, titres, chiffres mis en avant) ; texte courant, libellés et tableau en Geist |
| Cartes et cadres à rayon 8 px | 10 px (`$radius-card`) |
| Barre d'inscrits de la carte tournoi | Pas de barre : « 96 / 128 inscrits » en texte |
| Petits textes en `#8A8A8A` | `$color-ink-3` ; `$color-ink-4` seulement pour le décor et le désactivé |

La ligne « Sigle réduit » du § 3 s'applique au centre du QR : « FBSE » en Rajdhani 700 tracé. La bordure de champ du
§ 3 ne concerne que la recherche, exclue.

**Exclus de la comparaison (§ 9)** : la barre de recherche et les quatre filtres déroulants (Jeu, Département, Team,
Statut) de la section 07 ; le lien « Exporter CSV » et son séparateur « · ». Rien ne les remplace. Sont aussi hors
planche : le chapeau « Design system · v0.1 » et les sections 01 à 04. Le titre « 07 · Filtres, tableau, pagination »
reste tel quel.

**Différences imposées par d'autres règles de la spec** (à répéter dans la PR, pour le porteur) :

- § 6 formats : « 14 h 00 » au lieu de « 14:00 » ; la date de la carte tournoi suit `formaterDate` (année comprise).
- § 7 et § 9 : le QR et son lien montrent `<SITE_URL sans http(s)://>/d/otk3`, pas `fbse.bj/t/otk3`.
- § 5 « sans image » : initiales ou tag sur fond neutre là où la capture a un rond vide ou un carré noir.
- § 5 zone tactile : boutons des états vide et d'erreur, et cases de pagination, à 44 px au lieu de 40.
- Tri : lignes réellement rangées par joueur, la colonne marquée comme triée.

Tout autre écart venant d'un composant est **signalé** dans la PR (composant, attendu, obtenu), jamais compensé ici.

---

### Tâche 1 : page, textes et section 05

**Fichiers :**
- Créer : `apps/web/src/app/[langue]/(demo)/demo/composants/planche/page.tsx`, `planche.scss` (même dossier),
  `apps/web/src/i18n/dictionnaires/planche.fr.ts`, `planche.en.ts`
- Test : `…/planche/page.test.tsx`, `apps/web/e2e/tests/demo/planche.spec.ts`

**Interfaces :**
- Consomme : `Button`, `PageDemo({ titre, langue, children })`, `choisir`, `Traduction`, `estLangue`, `metadonnees`,
  `Status`, `Label`, `FilterChips`, `verifierDemo(page, info, nom)`.
- Produit : page serveur ; `generateMetadata` par `metadonnees({ langue, chemin: '/demo/composants/planche', titre,
  indexer: false })`. Même lecture de `params` que les autres démonstrations du socle (dans Next 16, une promesse ; à
  confirmer par `make typecheck`). Dictionnaire : `export default` ; l'anglais typé `Traduction<typeof fr>`.

**Textes** : le dictionnaire `planche` ne porte que les textes de la planche (titres des cinq sections, noms des lignes
et colonnes d'états, légendes, boutons, règles). Les libellés internes d'un composant viennent de ses propres
propriétés ou dictionnaire. Les valeurs françaises sont copiées de la maquette ; l'anglais est rédigé. Noms de joueurs,
de teams et de lieux : constantes de la page, identiques dans les deux langues.

**Mise en page** (maquette à 1440 px) : écart entre sections `sp(10) * 2`, dans une section `sp(6)` ; titre de section
`h2` en `type(meta)`, Rajdhani 700, capitales, interlettrage .08em, filet `1px solid $color-ink` dessous (marge interne
`sp(3)`). À `mq(xl)`, marge latérale supplémentaire `sp(6)` pour un contenu de 1312 px (vérifier d'abord que
`PageDemo` utilise le conteneur standard). Racine : `<div class="p-planche" data-planche>`.

**Section 05**, dans cet ordre :
1. Grille des boutons, `taille={44}`. Lignes : Principal « S'inscrire », Secondaire « Partager », Tertiaire
   « Calendrier ». Colonnes : Repos, Survol, Focus, Désactivé (attribut `disabled`). Chaque cellule porte
   `data-etat="repos|survol|focus|desactive"` ; Survol et Focus rendent le même bouton que Repos.
   Dès `md` : `100px repeat(4, 1fr)` avec ligne d'en-têtes. En dessous : 2 colonnes, nom de la variante sur toute la
   largeur, et nom de l'état visible dans chaque cellule (masqué visuellement dès `md`).
2. Statuts : À venir, Inscriptions ouvertes, En direct, Terminé, Annulé (version teintée).
3. Labels : Officiel FBSE encadré, Communautaire, Officiel FBSE dense suivi de « — variante dense, en liste ».
4. Puces : « Tekken 8 », « Littoral », « Tout effacer », puis « ← puces de filtres actifs ». Chaque `href` = la page
   sans ce filtre (`localiser(langue, '/demo/composants/planche')` avec `?departement=littoral`, `?jeu=tekken-8`, rien).

Dès `lg`, grille et colonne de droite côte à côte (`1fr 1fr`, écart `sp(6) * 2`).

- [ ] **Étape 1** : tests, vus en échec.
  - Vitest « rend la section des boutons avec trois variantes et un désactivé par variante » : avec `SITE_URL`
    défini, `renderToStaticMarkup(await Page({ params: Promise.resolve({ langue: 'fr' }) }))` ; 12 boutons dans la
    grille, 3 `disabled`, les cinq statuts en toutes lettres.
  - Vitest « rend les textes de la planche en anglais » : titre 05 anglais présent, titre français absent.
  - e2e « la planche passe en français et en anglais » : `verifierDemo(page, info, 'planche')`. L'outil accepte tout nom de dossier de `demo/composants/`.
  - e2e « la planche n'est pas indexée » : `meta[name="robots"]` contient `noindex`.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/app/[langue]/(demo)/demo/composants/planche"` et
  `make e2e ARGS="tests/demo/planche.spec.ts"` verts ; cocher ; commit.

### Tâche 2 : section 06, cartes et lignes

**Fichiers :** modifier `page.tsx`, `planche.scss`, `planche.{fr,en}.ts`, les deux tests.

**Interfaces :** consomme `Card` (compacte), `MatchRow`, `Podium`, `formaterDate`, `formaterHeure` ; produit la section.

Chaque bloc a sa légende au-dessus. Première rangée (3 colonnes dès `lg`, écart `sp(4)`) :
- « Carte joueur » : Kpakpato · « Littoral · [CTN] Cotonou Titans » · « Tekken 8 · Street Fighter 6 », sans image.
- « Carte team » : Cotonou Titans [CTN] · « EA FC 27 · Cotonou » · « 8 joueurs · 5 podiums », sans image, tag CTN.
- « Ligne de match » : `2026-10-24T14:00:00+01:00`, Kpakpato **2 – 1** Ayaba, Kpakpato vainqueur ; puis en direct,
  Sèna 1 – 1 Gbèto, sans vainqueur.

Seconde rangée (2 colonnes dès `lg`) :
- « Carte tournoi » **compacte** : code FC27, Officiel FBSE dense, « Inscriptions ouvertes », « Coupe du Bénin EA FC
  27 », date `2026-10-24T14:00:00+01:00` · « Stade de l'Amitié, Cotonou », « 96 / 128 inscrits ».
- « Bloc podium » : rang 1 Kpakpato, 2 Zangbéto, 3 Ayaba, fournis **dans l'ordre 1, 2, 3** (le composant place le 1 au
  centre).

Liens des cartes : la démonstration `/demo/composants/c-card`, localisée.

- [ ] **Étape 1** : Vitest « montre les trois cartes, les deux matchs et le podium » (noms présents ; « 96 / 128
  inscrits » présent ; aucun élément `progress` ni `role="progressbar"` ; texte « Vainqueur : Kpakpato » présent une
  seule fois) ; e2e « le podium se lit 1, 2, 3 » (ordre des noms dans le texte de la section : Kpakpato, Zangbéto,
  Ayaba) et « chaque carte est un seul lien qui répond 200 ». Vus en échec.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : mêmes commandes que la tâche 1, vertes ; cocher ; commit.

### Tâche 3 : sections 07 et 08

**Fichiers :** modifier `page.tsx`, `planche.scss`, `planche.{fr,en}.ts`, les deux tests.

**Interfaces :** consomme `Table`, `Pagination`, `Skeleton`, `EmptyState`, `ErrorState`, `Button`, `formaterNombre`.

**07** : colonnes Rang, Joueur (colonne triée, croissant, comme la capture), Département, Team, Tournois (à droite),
Points (à droite, gras). Rang en gras. La cellule Joueur a un rond neutre décoratif de 28 px avant le nom. Cinq lignes (données, avant tri) :

| Rang | Joueur | Département | Team | Tournois | Points |
|---|---|---|---|---|---|
| 1 | Zangbéto | Ouémé | — | 9 | 1284 |
| 2 | Kpakpato | Littoral | [CTN] Cotonou Titans | 11 | 1210 |
| 3 | Ayaba | Atlantique | [AKP] Akpakpa FC | 8 | 917 |
| 4 | Mawuena | Mono | — | 7 | 804 |
| 5 | Sèna | Ouémé | [PNV] Porto-Novo Vaillants | 10 | 788 |

**Le tri affiché est exact** : la page lit `lireTri(searchParams, …, { colonne: 'joueur', sens: 'asc' })` et trie vraiment les cinq lignes. Par défaut : Ayaba, Kpakpato, Mawuena, Sèna, Zangbéto (comparaison `localeCompare` en français). La capture montre la flèche sur Joueur avec des lignes rangées par rang : écart voulu. Pagination : page 1 sur 963, « 1–5 sur
4 812 joueurs », liens vers `?page=<n>`, nombres par `formaterNombre`.

**08** : trois cadres (`md` et plus : 3 colonnes ; bordure `$color-line`, `$radius-card`).
1. Cadre avec la légende « Chargement · squelettes, jamais de spinner centré » et `<Skeleton forme="ligne-tableau" nombre={4}>`, qui porte lui-même `aria-busy`.
2. `EmptyState` : « Aucun tournoi ne correspond » ; « Aucun tournoi Clash Royale dans le Zou ce mois-ci. Élargissez la
   période ou le département. » ; action « Effacer les filtres » (secondaire, 44 fixé par le composant), lien vers la planche.
3. `ErrorState` : « Le classement n'a pas pu être chargé » ; « La connexion semble lente ou interrompue. Vos filtres
   sont conservés. » ; action « Réessayer » (principal, 44 fixé par le composant), lien vers la planche.

- [ ] **Étape 1** : tests vus en échec.
  - Vitest « montre le tableau trié et sa pagination sans recherche ni export » : 5 lignes de corps, première ligne Ayaba, un seul `aria-sort="ascending"` ; avec `?tri=points&sens=desc`, première ligne Zangbéto ; « 4 812 » (espace du formateur, à normaliser avant comparaison), aucun `input`, aucun
    `select`, pas de « CSV ».
  - Vitest « montre le chargement, le vide et l'erreur » : un `aria-busy="true"`, les deux titres, les deux actions.
  - e2e « le tableau défile dans son cadre à 375 px » : débordement de la page nul (couvert par `verifierDemo`) et
    dernière colonne atteignable après `scrollIntoViewIfNeeded`.
  - e2e « aucune animation avec mouvement réduit » : `page.emulateMedia({ reducedMotion: 'reduce' })`, puis
    `document.getAnimations().filter((a) => a.playState === 'running')` vaut `[]`.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : mêmes commandes, vertes ; cocher ; commit.

### Tâche 4 : section 09, règles du QR

**Fichiers :** modifier `page.tsx`, `planche.scss`, `planche.{fr,en}.ts`, les deux tests.

**Interfaces :** consomme `Qr({ adresse, taille, nom })`, `qrSvg`, `adresseSite()`.

Dès `lg`, deux colonnes (`auto 1fr`, écart `sp(6) * 2`) :
- Cadre `$color-surface-alt` : `<Qr adresse={adresseSite() + '/d/otk3'} taille={240} nom="QR code vers <lien>">`, le
  lien sans `http(s)://` en `$font-mono`, puis « Pointillés : zone de silence de 4 modules, comprise dans le cadre ».
  Deux contours pointillés `$color-ink-4`, `aria-hidden`, sans capter le pointeur : le bord du QR, et la limite
  intérieure de la zone de silence. Retrait = `240 × 4 / côté`, où `côté` est la largeur en modules du `viewBox` rendu
  par `qrSvg` (vérifier dans `generer.ts` qu'il est bien en modules, zone de silence comprise ; passer le retrait en
  variable CSS calculée). La maquette écrit 26 px : ne pas le recopier. Les contours ne doivent masquer aucun module.
- Huit règles, dans l'ordre de `qrRules` (2 colonnes dès `md`, filet en tête) : Monochrome, Zone de silence, Monogramme
  au centre, Toujours doublé du lien, Liens courts, Cadre, Mode sombre, Jamais sur (titre en `$color-red-text`).

Puis les quatre tailles de `qrSizes` (2 colonnes, 4 dès `lg`) : « 240 px », « 200 px », « 60 % h », « ≥ 120 px ·
2 cm », chiffres en Rajdhani.

`/d/otk3` est livré par le lot `7-liens`, dont ce lot ne dépend pas : **aucun test ne suit cette adresse**. La page
reste rendue à la requête (l'adresse vient de l'environnement) : `export const dynamic = 'force-dynamic'` si la porte
de production du socle ne le garantit pas déjà.

- [ ] **Étape 1** : tests vus en échec.
  - Vitest « le QR porte l'adresse de démonstration du site » : avec `SITE_URL=https://fbse.bj`, un `role="img"` nommé
    « QR code vers fbse.bj/d/otk3 », le texte « fbse.bj/d/otk3 », huit règles, quatre tailles.
  - e2e « le QR mesure 240 px et reste entier » : boîte du `role="img"` de 240 × 240, y compris à 375 px.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : mêmes commandes, vertes ; cocher ; commit.

### Tâche 5 : captures et comparaison visuelle

**Fichiers :** modifier `apps/web/e2e/tests/demo/planche.spec.ts` ; corrections éventuelles dans les fichiers du lot.

**Interfaces :** consomme `data-etat` et `data-planche` (tâche 1).

Test « capture la planche avec les états forcés », en français, mouvement réduit, après `document.fonts.ready` :
forcer les pseudo-classes par le protocole Chromium, ce qui montre les styles réels de `Button` sans les copier.

```ts
const cdp = await page.context().newCDPSession(page);
await cdp.send('DOM.enable');
await cdp.send('CSS.enable');
const { root } = await cdp.send('DOM.getDocument');
// pour 'survol' → ['hover'] ; pour 'focus' → ['focus', 'focus-visible']
const { nodeIds } = await cdp.send('DOM.querySelectorAll', { nodeId: root.nodeId, selector: '[data-etat="survol"] button' });
await cdp.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: ['hover'] }); // pour chaque nodeId
```

Si la colonne rend des liens, adapter le sélecteur. Assertions avant la capture : fond du bouton principal en Survol
`rgb(51, 51, 51)` ; chacun des trois boutons en Focus a `outline-width: 2px` ; les boutons en Repos gardent
`outline-style: none`. Puis `page.locator('[data-planche]').screenshot({ path:
`resultats/captures/planche-${info.project.name}.png` })` (nom distinct de celui de `verifierDemo` : le vérifier).

- [ ] **Étape 1** : écrire le test ; le voir échouer en retirant le forçage (les assertions d'état doivent tomber),
  puis le remettre.
- [ ] **Étape 2** : **comparer à la main** (pas de comparaison de pixels : polices et rayons diffèrent par décision).
  Ouvrir avec `Read` la capture `apps/web/e2e/resultats/captures/planche-1440.png` et
  `design/screens/L0-fondations/Design System.jpg` (à partir de « 05 »). Section par section, contrôler : ordre et
  nombre des éléments, colonnes et alignements, tailles (boutons 44, ronds 52, podium 1 plus haut, QR 240), couleurs de
  statut, états des boutons, textes. Exclusions et écarts : liste « Écarts avec la capture » ci-dessus, rien d'autre.
- [ ] **Étape 3** : ouvrir les captures 375, 768, 1024 et 1920 : rien de coupé, chevauché ou débordant ; textes
  longs à la ligne. La version anglaise (capture de `verifierDemo`) à 375 px de même.
- [ ] **Étape 4** : corriger ce qui relève de la page ; noter pour la PR, section par section, « conforme » ou l'écart
  d'un composant ; `make e2e ARGS="tests/demo/planche.spec.ts"` vert ; cocher ; commit.

### Tâche 6 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src/app/[langue]/(demo)/demo/composants/planche"`.
- [ ] `make coverage-diff BASE=feature/fondations` : 100 % du code modifié (pas en même temps que `test-cible`).
- [ ] `make check-generated` et `make migrations-check` : sans objet attendu (aucun fichier d'API ni modèle).
- [ ] `make e2e ARGS="tests/demo/planche.spec.ts"` aux cinq largeurs, avec le jeton e2e du superviseur (profil web,
  sans API : pas de `make e2e-fixtures`).
- [ ] Périmètre : `make devteam-perimetre LOT=10-planche PLAN=docs/superpowers/plans/fondations/10-planche.md
  BASE=origin/feature/fondations` ; attendu : « Périmètre OK ».
- [ ] PR : joindre le résultat de la comparaison, les différences imposées et les écarts signalés.
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
