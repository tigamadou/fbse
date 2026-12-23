# Fondations, lot 8-qr — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : générer de vrais QR codes côté serveur (SVG et PNG), avec le composant `c-qr`, le sigle « FBSE » en tracé
et le favicon, et le prouver avec un lecteur indépendant.

**Architecture** : `src/qr/generer.ts` construit le SVG à partir de la matrice de modules ; le PNG est la rastérisation de
ce même SVG (un seul générateur, spec § 8). `c-qr` est un composant serveur qui insère ce SVG. Le sigle est un tracé
versionné, sans aucune police à l'exécution. Rien n'est envoyé en JavaScript au navigateur.

**Stack** : Next.js 16, React 19, `uqr` (matrice QR), `sharp` (PNG), `fontkit` (tracé du sigle, développement),
`zxing-wasm` (lecteur, tests), Vitest, Playwright.

**Spec** : `docs/superpowers/specs/2026-12-23-1-fondations.md` (§ 8, § 11 et § 13 « Organisation du travail » ; elle fait
autorité). Plan de la mission `fondations`, lot 8 sur 11.

## Exécution

- **Mission** : `fondations` · **Issue** : à créer
- **Branche** : `feature/fondations-8-qr` · **Base** : `feature/fondations` · **Profil** : web
- **Dépendances** : `1-socle` (tokens, langues, `adresseSite()`, `PageDemo`, `Exemple`, `verifierDemo`).
- Toutes les commandes se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne, Conventional
  Commits en français, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon, aucun commit sans
  demande explicite. Jamais de commit sur `develop` ni sur une branche protégée, jamais de `--force`, jamais de
  `--no-verify`.

## Avancement

Statut : ✅ terminé · Prochaine tâche : aucune

- [x] **Tâche 1** Dépendances · `feature/fondations-8-qr`
- [x] **Tâche 2** Sigle « FBSE » en tracé
- [x] **Tâche 3** Générateur `qrSvg` et `qrPng`, lecture par un décodeur indépendant
- [x] **Tâche 4** Composant `c-qr`, dictionnaire, fiche
- [x] **Tâche 5** Démonstration et lecture réelle à l'écran
- [x] **Tâche 6** Favicon
- [x] **Tâche 7** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours
de tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la suite.

## Fichiers du lot (exclusifs)

- `apps/web/package.json`
- `apps/web/package-lock.json`
- `apps/web/e2e/package.json`
- `apps/web/e2e/package-lock.json`
- `apps/web/src/qr/**` [nouveau]
- `apps/web/src/app/icon.*` [nouveau]
- `apps/web/src/i18n/dictionnaires/qr.*` [nouveau]
- `apps/web/src/composants/Qr/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-qr/**` [nouveau]
- `apps/web/e2e/tests/demo/c-qr.spec.ts` [nouveau]
- `docs/composants/c-qr.md` [nouveau]
- `docs/superpowers/plans/fondations/8-qr.md` (ce plan : Avancement)

## Fichiers en lecture seule

`apps/web/src/styles/**`, `apps/web/public/fonts/**`, `apps/web/src/i18n/*.ts`, `apps/web/src/config/**`,
`apps/web/src/composants/Demo/**`, `apps/web/e2e/outils/**`, `apps/web/next.config.ts`, `apps/web/vitest.config.ts`,
`docker/**`, `compose.*.yml`, `Makefile`, `make/**`, `design/**`.

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM ; aucun mock du générateur ni du lecteur.
  Ne jamais modifier le code de production pour faire passer un mauvais test : le signaler. Couverture de 100 % du code
  modifié. Ni `retry` ni attente fixe.
- Sur la machine : `docker`, `make`, `git`, `gh` seulement.
- Contrat du § 13, à l'identique (chemins relatifs à `apps/web/src/`) :
  ```ts
  // qr/generer.ts et composants/Qr/Qr.tsx, côté serveur
  export function qrSvg(adresse: string): string;                      // SVG complet, zone de silence et sigle compris
  export function qrPng(adresse: string, taille: number): Promise<Buffer>;
  export function Qr(p: { adresse: string; taille: number; nom: string }): ReactNode;  // nom : texte de role="img"
  ```
- `uqr` et `sharp` ne sont importés que par `src/qr/`. Aucun fichier `'use client'` n'importe `@/qr/…` ni `Qr`.
  `fontkit` et `zxing-wasm` ne sont importés que par des tests.
- Interface : BEM, SCSS avec `@use`, valeurs tirées des tokens, mobile d'abord à 375 px, WCAG 2.1 AA.
- Dépôt public : adresses de démonstration fictives seulement.

### Bibliothèques retenues

| Besoin | Choix | Licence | Raison | Écartées |
|---|---|---|---|---|
| Matrice QR | `uqr` ^0.1.3 (`dependencies`) | MIT | aucune dépendance, typée, `ecc: 'H'`, rend la matrice : on dessine notre SVG | `qrcode` (dépendances de ligne de commande, types séparés, dernier commit 2024) |
| PNG | `sharp` ^0.35.6 (`dependencies`) | Apache-2.0 ; libvips liée dynamiquement : LGPL-3.0-or-later | déjà dans `package-lock.json` (optionnelle de Next) : aucun poids ajouté ; externe par défaut pour le serveur Next ; un SVG sans texte ne demande aucune police | `@resvg/resvg-js` (MPL-2.0, second binaire natif) |
| Tracé du sigle | `fontkit` ^3.1.1 (`devDependencies`) | MIT | lit le WOFF2 versionné ; ne sert qu'au test qui vérifie le tracé | `opentype.js` (WOFF2 demande un décompresseur à part) |
| Lecteur des tests | `zxing-wasm` ^3.1.9 (`devDependencies` du site et de `e2e`) | MIT ; ZXing-C++ : Apache-2.0 | code sans lien avec `uqr`, lit directement les octets d'un PNG | `jsQR` (peu maintenu, demande les pixels bruts) |

La taille installée se relève en tâche 1 et se note dans la description de la PR. Aucune de ces bibliothèques n'atteint
le navigateur. La police Rajdhani est sous SIL OFL 1.1 (`public/fonts/LICENSE-Rajdhani.txt`) : des glyphes convertis en
tracé dans un logo sont un usage permis.

## Points de revue

1. Critères du § 11 couverts : lecteur indépendant à 120, 200 et 240 px et sur les fichiers SVG et PNG (tâches 3 et 5).
   « Son chemin ouvre la bonne page » et les téléchargements relèvent des lots 7 et 9.
2. Correction H, 4 modules de silence, pastille ≤ 20 %, `#141414` sur blanc même sur section sombre.
3. Aucun `<text>` ni `font-family` dans le SVG ; l'adresse n'apparaît jamais dans le balisage produit (pas d'injection).
4. Les deux `package-lock.json` ne changent que par les quatre paquets et leurs dépendances.
5. `c-qr` ne dessine pas le lien court en clair (le contrat ne le reçoit pas) : **chaque appelant l'affiche** (lots 9
   et 10).
6. Les deux couleurs écrites dans `src/qr/couleurs.ts` sont l'unique exception à « tout vient des tokens » : un SVG
   téléchargé ne lit pas le SCSS. Un test les compare à `_tokens.scss`.
7. Un test e2e **et** un contrôle visuel à 375, 768, 1024, 1440 et 1920 px.

---

### Tâche 1 : dépendances

**Fichiers :**
- Modifier : `apps/web/package.json`, `apps/web/package-lock.json`, `apps/web/e2e/package.json`,
  `apps/web/e2e/package-lock.json`

**Interfaces :**
- Produit : `uqr`, `sharp`, `fontkit`, `zxing-wasm` disponibles dans les images du lot.

Aucune cible `make` n'ajoute une dépendance, et `make build` fait `npm ci` : le fichier de verrouillage doit être écrit
avant. Passer par `docker`, sans installer `node_modules` sur la machine.

- [ ] **Étape 1** : écrire les verrous.
  ```bash
  docker run --rm -v "$PWD/apps/web:/app" -w /app node:24-trixie-slim \
    npm install --package-lock-only --ignore-scripts --no-audit --no-fund uqr@^0.1.3 sharp@^0.35.6
  docker run --rm -v "$PWD/apps/web:/app" -w /app node:24-trixie-slim \
    npm install --package-lock-only --ignore-scripts --no-audit --no-fund -D fontkit@^3.1.1 zxing-wasm@^3.1.9
  docker run --rm -v "$PWD/apps/web/e2e:/app" -w /app node:24-trixie-slim \
    npm install --package-lock-only --ignore-scripts --no-audit --no-fund -D zxing-wasm@^3.1.9
  ```
- [ ] **Étape 2** : `make build`, puis `make up`. (le socle limite `make up` aux services du profil).
- [ ] **Étape 3** : vérifier les licences réellement installées (champ `license` des `package.json` sous `node_modules`) et
  relever les tailles :
  `docker compose -p fbse-ag-8-qr -f compose.apps.yml -f compose.agent.yml run --rm -T --no-deps web du -shL node_modules/uqr node_modules/fontkit node_modules/zxing-wasm node_modules/sharp node_modules/@img`
  Une licence différente du tableau : s'arrêter et le signaler.
- [ ] **Étape 4** : `make typecheck` et `make lint` verts ; commit `build: ajoute les bibliothèques de QR et de lecture`.

### Tâche 2 : sigle « FBSE » en tracé

**Fichiers :**
- Créer : `apps/web/src/qr/sigle.ts` (généré par le test)
- Test : `apps/web/src/qr/sigle.test.ts`

**Interfaces :**
- Consomme : `apps/web/public/fonts/Rajdhani-700.woff2`.
- Produit : `export const SIGLE: { largeur: number; hauteur: number; d: string }` (unités de la police, origine en haut à
  gauche de la boîte englobante, y vers le bas).

**Obtenir le tracé avec `make` seul** : le test construit le texte complet de `sigle.ts` et le compare par
`await expect(texte).toMatchFileSnapshot('./sigle.ts')`. Fichier absent : `make test-cible T=apps/web/src/qr` l'écrit
(le volume de `web` est en écriture). Fichier présent et différent : le test échoue. Pour régénérer, supprimer le fichier
et relancer. Ne jamais le modifier à la main ; l'en-tête du fichier le dit.

Calcul dans le test : `create(readFileSync(...))` de `fontkit`, `font.layout('FBSE')`, chaque glyphe placé à son avance
plus une approche de `0.04 * font.unitsPerEm` entre lettres (maquette `QR.dc.html` : `letter-spacing:.04em`), axe y
retourné (`path.scale(1, -1)`), ramené à l'origine (`path.translate`), `path.toSVG()`, coordonnées arrondies à 2
décimales. Noms d'API vérifiés dans `types/core.d.ts` de fontkit ; `make typecheck` les confirme.

- [ ] **Étape 1** : écrire les tests, les voir échouer (`SIGLE` importé d'un fichier absent).
  - `le tracé versionné est celui de Rajdhani 700` : comparaison au fichier.
  - `la police lue est bien Rajdhani Bold` : `familyName` contient « Rajdhani », quatre glyphes, aucun d'identifiant 0.
  - `le tracé tient dans sa boîte` : `largeur / hauteur` entre 1,5 et 5 ; `d` commence par `M`, sans signe `-`.
- [ ] **Étape 2** : générer le fichier, l'importer ; `make lint` (Prettier doit accepter le texte produit, sinon corriger
  la mise en forme dans le test, pas dans le fichier).
- [ ] **Étape 3** : ouvrir le tracé (favicon de la tâche 6 ou démo) et vérifier à l'œil que « FBSE » se lit à l'endroit ;
  cocher ; commit `feat: trace le sigle FBSE à partir de Rajdhani`.

### Tâche 3 : générateur `qrSvg` et `qrPng`

**Fichiers :**
- Créer : `apps/web/src/qr/couleurs.ts`, `apps/web/src/qr/generer.ts`, `apps/web/src/qr/decoder-test.ts`
- Test : `apps/web/src/qr/generer.test.ts`, `apps/web/src/qr/couleurs.test.ts`, `apps/web/src/qr/serveur.test.ts`

**Interfaces :**
- Consomme : `SIGLE` ; `encode(adresse, { ecc: 'H', border: 0 })` de `uqr`, qui rend `{ size, data: boolean[][] }`
  (`data[y][x]`, `true` = noir). `border` vaut 1 par défaut : passer 0.
- Produit : `qrSvg`, `qrPng` (contrat) ; `ENCRE = '#141414'`, `FOND = '#ffffff'` ;
  `lireQr(png: Uint8Array): Promise<{ texte: string; correction: string }>` pour les tests.

Dessin, `n` = `size`, unité = un module :
- racine : `xmlns`, `viewBox="-4 -4 n+8 n+8"` (valeurs calculées), `width="1024"`, `height="1024"` ;
- fond : rectangle `FOND` couvrant toute la `viewBox` ;
- modules : un seul `<path fill="#141414" shape-rendering="crispEdges">` fait de `Mx yh1v1h-1z` ;
- pastille : `<rect class="pastille">` blanc, centré, `rx="0.6"`, côté = plus grand entier **impair** ≤ `(n+8) * 9/37`
  (maquette : 9 modules sur 37), aligné sur la grille ;
- sigle : `<path fill="#141414">` de `SIGLE.d`, centré dans la pastille, largeur = la moitié du côté de la pastille.

`qrPng` : même SVG avec `width` et `height` égaux à `taille` (pas de rééchantillonnage d'une image), puis
`sharp(Buffer.from(svg)).png().toBuffer()`.

`decoder-test.ts` : `readBarcodes` de `zxing-wasm/reader` avec `{ formats: ['QRCode'], tryHarder: true }` ; **charger le
wasm depuis le disque** par `prepareZXingModule({ overrides: { wasmBinary } })`, chemin résolu avec
`createRequire(import.meta.url).resolve('zxing-wasm/reader/zxing_reader.wasm')` : par défaut la bibliothèque le télécharge
d'un CDN. La correction lue est le champ `ecLevel` de `ReadResult` (à vérifier dans les types installés).

Adresses d'essai : `https://fbse.bj/t/otk3`, `http://localhost:3419/d/otk3`,
`https://fbse.bj/t/abcdefghij-12345` (code de 16 caractères, le plus dense), `https://fbse.bj/k/tkc/wa`.

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - `le SVG rastérisé à 120, 200 et 240 px se lit` : `qrSvg` passé à `sharp(..).resize(taille)`, pour chaque adresse et
    taille ; `texte` égal à l'adresse, `correction` = `H`.
  - `le fichier SVG se lit tel quel` : rastérisation sans redimensionnement.
  - `le PNG de 1024 px se lit` : `metadata()` donne 1024 × 1024 et `png` ; texte égal à l'adresse.
  - `la zone de silence fait 4 modules` : `viewBox` cohérente avec `n` obtenu par `encode` ; dans les pixels bruts d'un PNG
    de `(n+8)*10` px, les 40 px de chaque bord sont tous blancs.
  - `le premier module est à 4 modules du bord` : pixel (45, 45) de ce PNG de couleur `ENCRE` (repère en haut à gauche).
  - `la pastille couvre au plus 20 % du code` : `côté² / n² ≤ 0,2`, centrée, pour chaque adresse.
  - `le sigle est un tracé, sans police` : ni `<text`, ni `font-family` ; contient `SIGLE.d`.
  - `deux couleurs seulement` : tous les `fill` valent `ENCRE` ou `FOND`.
  - `l'adresse n'est jamais recopiée dans le balisage` : adresse `https://fbse.bj/"><script>` : sortie sans `<script`.
  - `couleurs.test.ts` : lit `src/styles/abstracts/_tokens.scss` ; `ENCRE` = `$color-ink` ; `FOND` équivaut à
    `$color-surface` (`#fff`).
  - `serveur.test.ts` : aucun fichier de `src/` commençant par `'use client'` n'importe `@/qr/`, `uqr`, `sharp` ni
    `composants/Qr`.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/web/src/qr` vert ; cocher ; commit
  `feat: génère les QR en SVG et PNG avec le sigle au centre`.

### Tâche 4 : composant `c-qr`, dictionnaire, fiche

**Fichiers :**
- Créer : `apps/web/src/composants/Qr/Qr.tsx`, `apps/web/src/composants/Qr/qr.scss`,
  `apps/web/src/i18n/dictionnaires/qr.fr.ts`, `apps/web/src/i18n/dictionnaires/qr.en.ts`, `docs/composants/c-qr.md`
- Test : `apps/web/src/composants/Qr/Qr.test.tsx`

**Interfaces :**
- Consomme : `qrSvg` ; `Traduction<T>` de `i18n/dictionnaire.ts`.
- Produit : `Qr` (contrat) ; dictionnaire `export default` : `{ nom: 'QR code vers {adresse}', titre, … }` (en :
  `'QR code to {adresse}'`), `{adresse}` recevant le lien court sans `http(s)://`. Les libellés de la démo y vivent aussi.

Rendu : `<div class="c-qr" role="img" aria-label={nom} style={{ '--c-qr-taille': '<t>px' }}>` contenant le SVG
(`dangerouslySetInnerHTML`, contenu issu du seul `qrSvg`). `t = Math.max(120, taille)`. SCSS : largeur
`var(--c-qr-taille)`, `max-width: 100%`, `aspect-ratio: 1`, fond `$color-surface`, rayon `$radius-button`,
`overflow: hidden`, ni ombre ni contour ; le `svg` enfant à 100 %. `taille` est un maximum : un conteneur plus étroit réduit le QR, ce qui permet au lot 9 de viser 60 % de la hauteur.

- [ ] **Étape 1** : tests (`renderToStaticMarkup`), vus en échec.
  - `porte le nom donné avec role="img"`.
  - `contient le QR de l'adresse` : le balisage contient exactement `qrSvg(adresse)`.
  - `applique la taille demandée` : `--c-qr-taille:240px`.
  - `ne descend pas sous 120 px` : `taille={80}` donne `120px`.
- [ ] **Étape 2** : implémenter ; écrire la fiche (rôle, code, propriétés, **le lien court en clair est à la charge de
  l'appelant**, lot 8, statut fait).
- [ ] **Étape 3** : tests, `make typecheck`, `make lint` verts ; cocher ; commit `feat: ajoute le composant c-qr`.

### Tâche 5 : démonstration et lecture réelle à l'écran

**Fichiers :**
- Créer : `apps/web/src/app/[langue]/(demo)/demo/composants/c-qr/page.tsx` (et son SCSS à côté si besoin)
- Test : `…/c-qr/page.test.tsx`, `apps/web/e2e/tests/demo/c-qr.spec.ts`

**Interfaces :**
- Consomme : `PageDemo({ titre, langue, children })`, `Exemple({ titre, sombre?, children })`, `adresseSite()`,
  `verifierDemo(page, info, 'c-qr')`. Lire leur code avant : la forme des `params` de page suit les démos du socle.
- Produit : `/demo/composants/c-qr` et `/en/demo/composants/c-qr`.

Contenu : cinq `Exemple` (120 px ; 200 px ; 240 px ; 240 px sur section `sombre` ; code de 16 caractères), adresses
`${adresseSite()}/d/otk3` et `${adresseSite()}/d/abcdefghij-12345`. Sous chaque QR, le lien sans `http(s)://` en
`$font-mono`, qui passe à la ligne sans déborder. Chaque exemple porte un attribut stable (`data-exemple="120"`, `"200"`,
`"240"`, `"sombre"`, `"long"`) posé sur un conteneur à l'intérieur d'`Exemple`. Pas d'état « contenu absent » : `adresse`
est obligatoire.

- [ ] **Étape 1** : tests, vus en échec.
  - `page.test.tsx` : avec `SITE_URL=https://fbse.bj`, la page rendue en `fr` contient cinq `c-qr`, le nom
    « QR code vers fbse.bj/d/otk3 » et le lien en clair ; en `en`, « QR code to fbse.bj/d/otk3 ». Si `adresseSite()` demande
    un contexte de requête Next, suivre la façon dont le socle le teste.
  - `c-qr.spec.ts` : `verifierDemo` (FR et EN : 200, axe, aucun débordement, capture).
  - `les QR affichés se lisent à 120, 200 et 240 px` : pour chaque exemple, mesurer la boîte de `.c-qr` (largeur égale à la
    taille annoncée), `locator.screenshot()`, lire avec `zxing-wasm` (wasm chargé du disque, comme en tâche 3) ; le texte
    lu, sans `http(s)://`, égale le lien affiché dessous, et commence par `http`.
  - `reste noir sur blanc sur fond sombre` : l'exemple `sombre` se lit de la même façon.
  - `porte un nom lisible` : `getByRole('img', { name: /^QR code vers .*\/d\/otk3$/ })`.
  - `n'a besoin d'aucun JavaScript` (`javaScriptEnabled: false`) : le QR de 200 px est visible et se lit.
- [ ] **Étape 2** : écrire la page.
- [ ] **Étape 3** : `make e2e ARGS="tests/demo/c-qr.spec.ts"` aux cinq largeurs. L'image `e2e` doit contenir `zxing-wasm` : `make e2e` la reconstruit (socle, tâche 3).
- [ ] **Étape 4** : contrôle visuel des captures aux cinq largeurs contre `design/screens/L0-fondations/QR.jpg` et la
  section 09 de la planche (cadre, zone de silence, pastille, sigle centré et lisible à 120 px). Cocher ; commit
  `test: lit les QR affichés avec un lecteur indépendant`.

### Tâche 6 : favicon

**Fichiers :**
- Créer : `apps/web/src/app/icon.svg` (généré par le test)
- Test : `apps/web/src/qr/icone.test.ts` ; ajout dans `apps/web/e2e/tests/demo/c-qr.spec.ts`

**Interfaces :**
- Consomme : `SIGLE`, `ENCRE`, `FOND`.
- Produit : `/icon.svg`, déclaré par la convention de fichier de Next.

Dessin : `viewBox="0 0 32 32"`, carré `ENCRE` à coins `rx="6"`, sigle `FOND` centré, largeur 26. Même mécanisme que la
tâche 2 : `await expect(svg).toMatchFileSnapshot('../app/icon.svg')`.

- [ ] **Étape 1** : tests, vus en échec : `le favicon est le sigle en tracé` (comparaison au fichier ; pas de `<text`) ;
  e2e `le favicon est servi` : la page déclare un `link[rel="icon"]` de type SVG, son adresse répond 200 en
  `image/svg+xml`, sans préfixe de langue.
- [ ] **Étape 2** : générer le fichier. Si Next ne déclare pas l'icône (mise en page racine déplacée sous `[langue]/` par
  le socle), vérifier la doc installée (`node_modules/next/dist/docs/`, « app-icons ») et le signaler : `layout.tsx` n'est
  pas à ce lot.
- [ ] **Étape 3** : tests verts ; cocher ; commit `feat: ajoute le favicon au sigle FBSE`.

### Tâche 7 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src/qr apps/web/src/composants/Qr apps/web/src/app/[langue]/(demo)/demo/composants/c-qr"`.
  `test-cible` passe des filtres à Vitest : si les crochets du dernier chemin posent problème, lancer `T=apps/web`.
- [ ] `make coverage-diff BASE=feature/fondations` : 100 % du code modifié.
- [ ] `make check-generated` et `make migrations-check` : sans changement attendu.
- [ ] e2e du lot : `make e2e ARGS="tests/demo/c-qr.spec.ts"`, avec le jeton e2e du superviseur.
- [ ] Périmètre : `make devteam-perimetre LOT=8-qr PLAN=docs/superpowers/plans/fondations/8-qr.md BASE=origin/feature/fondations` ;
  attendu : « Périmètre OK ».
- [ ] PR : y noter licences, tailles relevées, et qu'après fusion chaque pile déjà lancée (principale, intégration, autres lots) doit refaire `make up`, qui reconstruit ses images.
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
