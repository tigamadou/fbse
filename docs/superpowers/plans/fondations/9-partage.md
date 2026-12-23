# Lot 9 : partage (panneau Partager, téléchargements, QR plein écran) — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : livrer `c-share-panel` (écrans 2c et 2d), les fichiers `/qr/<préfixe>/<code>.svg|.png` et la page QR plein écran (2e).

**Architecture** : `SharePanel` (serveur) compose textes, adresses, canaux et `Qr`, puis les passe à un composant client qui ouvre le `Dialog` et copie. Les téléchargements sont un gestionnaire de route hors langue ; le plein écran est une page du groupe `(nu)`. Tout vient de `lireLien`, `qrSvg`, `qrPng`, `Qr`, `Dialog`, **sans les modifier**.

**Stack** : Next.js 16, React 19, SCSS natif, Vitest 5, Playwright 1.66, `zxing-wasm` (lecture des QR dans les tests, posé par le lot 8).

**Spec** : `docs/superpowers/specs/2026-12-23-1-fondations.md`, § 7, 8, 11 et 13 (section « Organisation du travail » ; elle fait autorité). Plan de la mission `fondations`, lot 9 sur 11.

## Exécution

- **Mission** : `fondations` · **Issue** : à créer
- **Branche** : `feature/fondations-9-partage` · **Base** : `feature/fondations` · **Profil** : complet
- **Dépendances** : `6-interactions`, `7-liens`, `8-qr` (et donc `1-socle`), fusionnés dans la base avant de démarrer. Le lot 2 (en-tête, 404) **n'est pas** requis.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne, Conventional Commits en français, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon, aucun commit sans demande explicite. Jamais de commit sur `develop` ni `main`, jamais de `--force`, jamais de `--no-verify`.

## Avancement

Statut : 🟡 en cours · Prochaine tâche : 5

- [x] **Tâche 1** Textes, adresses et canaux · `feature/fondations-9-partage`
- [x] **Tâche 2** Téléchargements SVG et PNG
- [x] **Tâche 3** Page QR plein écran
- [x] **Tâche 4** Composant `SharePanel`
- [ ] **Tâche 5** Démonstration, fiche et tests navigateur du panneau
- [ ] **Tâche 6** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours de tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la prochaine étape.

## Fichiers du lot (exclusifs)

- `apps/web/src/composants/SharePanel/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-share-panel/**` [nouveau]
- `apps/web/e2e/tests/demo/c-share-panel.spec.ts` [nouveau]
- `docs/composants/c-share-panel.md` [nouveau]
- `apps/web/src/app/qr/**` [nouveau]
- `apps/web/src/app/[langue]/(nu)/**` [nouveau]
- `apps/web/src/i18n/dictionnaires/partage.*` [nouveau]
- `apps/web/e2e/tests/partage.spec.ts` [nouveau]
- `apps/web/e2e/tests/qr.spec.ts` [nouveau]
- `docs/superpowers/plans/fondations/9-partage.md` (ce plan : Avancement)

## Fichiers en lecture seule

Tout le reste, en particulier :

- `apps/web/src/composants/{Button,Dialog,Qr,Demo}/**`, `apps/web/src/qr/**`, `apps/web/src/api/**`
- `apps/web/src/i18n/{langues,dictionnaire,metadonnees}.ts`, `apps/web/src/config/site.ts`, `apps/web/src/proxy.ts`
- `apps/web/src/styles/**` (tokens), `apps/web/e2e/outils/**`, `apps/web/e2e/package*.json`, `apps/web/package*.json`
- `apps/api/**`, `docker/**`, `compose*.yml`, `design/**`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## Contraintes globales

- Test écrit d'abord, **vu en échec**, puis code. Aucun mock de la base ni de l'ORM ; aucun mock du générateur ni du lecteur de QR. Couverture de 100 % du code modifié (page de démonstration comprise). Ni `retry`, ni attente fixe (temps piloté par `vi.useFakeTimers` et `page.clock`). Ne jamais tordre le code de production pour un test.
- Aucun texte en dur dans le composant client : libellés en propriétés ; les dictionnaires restent côté serveur.
- **Aucun fichier `'use client'` n'importe `@/qr/…` ni `Qr`** (un test du lot 8 le vérifie) : le QR arrive en propriété `ReactNode`.
- BEM `c-share-panel`, `p-qr` ; `@use 'abstracts' as *;` ; mobile d'abord ; aucune couleur en dur ; espacements et polices par `sp()`, `type()`, tokens. Un token manque → s'arrêter et signaler. Les dimensions propres au lot sans token (QR 200/240/320) : variables Sass locales en tête de feuille, signalées dans la PR.
- Titres et boutons en Rajdhani (§ 3) ; lien en `$font-mono` ; texte à 16 px dans le champ du lien (`type(field)`).
- Zones tactiles d'au moins 44 × 44 px. Aucun script ni ressource d'un réseau social.

**Avant la tâche 1**, lire le code réellement livré par les lots amont et vérifier ce que leurs plans annoncent :

1. `Button` : lien = `<a>` simple ; vérifier qu'il transmet `onClick`, `download`, `aria-haspopup`, `className`.
2. `Qr` : `<div class="c-qr" role="img" style={{ '--c-qr-taille': … }}>`, largeur `var(--c-qr-taille)` en SCSS. Pour changer la taille : redéfinir **`width`** avec un sélecteur plus précis (la variable en ligne ne se redéfinit pas sans `!important`).
3. `Dialog` : 480 px dès `md`, feuille montante avec poignée en mobile, `titre`/`sousTitre`, contenu défilable, `<dialog>` toujours monté ; `installerSubstitutDialog` (`composants/Dialog/substitut.ts`) pour jsdom s'il existe.
4. Données de démonstration (lot 7) : `d/otk3` publié (page `/demo/composants`, sur-titre « Tournoi · Tekken 8 »), `d/retire` supprimé, `d/prive` non publié.
5. `zxing-wasm` présent dans `apps/web/e2e/package.json` ; lire `apps/web/src/qr/decoder-test.ts` et `e2e/tests/demo/c-qr.spec.ts` (chargement du wasm **depuis le disque**, jamais d'un CDN). `make e2e` reconstruit l'image si besoin.

Un écart qui obligerait à modifier un de ces fichiers → s'arrêter et le signaler.

## Points de revue

1. § 11 « un lecteur de QR indépendant décode… à 200 et 240 px et les fichiers SVG et PNG ; son chemin ouvre la bonne page » : `qr.spec.ts` et `partage.spec.ts` (120 px relève du lot 8).
2. § 11 « Copier, canaux et téléchargements fonctionnent ; sans JavaScript, le partage passe par la page plein écran » : `partage.spec.ts` et `qr.spec.ts`.
3. § 11 « 302, 404 et 410 » côté `/qr/…` ; « aucune erreur d'accessibilité » sur `c-share-panel` aux cinq largeurs ; fiche et démonstration ; mouvement réduit (le lot n'ajoute aucune animation).
4. Aucun nom de contenu dans une réponse 404 ou 410.
5. L'adresse du QR est complète (`http(s)://`) ; l'adresse affichée ne l'est pas ; elle vient de `adresseSite()`, jamais en dur.
6. Contrôle visuel contre 2c, 2d, 2e à 375, 768, 1024, 1440 et 1920 px, FR et EN.

---

### Tâche 1 : textes, adresses et canaux

**Fichiers :**
- Créer : `apps/web/src/i18n/dictionnaires/partage.fr.ts`, `partage.en.ts`, `apps/web/src/composants/SharePanel/{textes,adresses,canaux}.ts`
- Test : `apps/web/src/composants/SharePanel/{textes,adresses,canaux}.test.ts`

**Interfaces :**
- Consomme : `choisir`, `Langue`, `adresseSite()`, type `LienCourt`.
- Produit :

```ts
// textes.ts
export type TextesPrefixe = { titre: string; invitation: string };
export function textesDuPrefixe(t: { general: TextesPrefixe; prefixes: object }, prefixe: string): TextesPrefixe;
export function textesPartage(langue: Langue): /* dictionnaire `partage` dans la langue */;
// adresses.ts (serveur)
export function adresseComplete(lien: { prefixe: string; code: string }): string; // `${adresseSite()}/t/otk3`
export function sansSchema(adresse: string): string;                             // 'fbse.bj/t/otk3'
export function cheminQr(lien: { prefixe: string; code: string }): string;        // '/qr/t/otk3'
// canaux.ts
export type Canal = { cle: 'whatsapp' | 'facebook' | 'x' | 'telegram' | 'email'; sigle: string; nom: string; href: string };
export function canaux(adresse: string, titre: string): Canal[];
```

`adresseComplete` se construit avec `adresseSite()` ; elle égale `lien.adresse_courte`, qui porte le schéma (§ 13).

**Langue du contenu** : `lien.langue` est la langue réellement servie. Si elle diffère de la langue de la page, `titre` et `surtitre` sont rendus dans un `<span lang={lien.langue}>` (panneau et plein écran ; `sousTitre` de `Dialog` accepte un `ReactNode`). Test à ajouter aux tâches 3 et 4 : page en anglais, lien servi en français → `lang="fr"` sur le nom ; attribut absent si les langues sont les mêmes.

**Textes** (`export default` ; fr objet littéral, en typé `Traduction<typeof fr>`) :

| Clé | FR | EN |
|---|---|---|
| `general.titre` / `general.invitation` | Partager / Scannez pour ouvrir la page | Share / Scan to open the page |
| `prefixes.i.titre` / `.invitation` | Partager le lien d'inscription / Scannez pour vous inscrire | Share the registration link / Scan to register |
| `bouton`, `fermer` | Partager, Fermer | Share, Close |
| `copier`, `copie` | Copier, Copié | Copy, Copied |
| `annonceCopie`, `annonceSelection` | Lien copié / Copie impossible : le lien est sélectionné | Link copied / Copy failed: the link is selected |
| `lien` (nom du champ), `canaux` | Lien à partager, Envoyer par | Link to share, Send via |
| `telecharger` | Télécharger le QR | Download the QR code |
| `pleinEcran`, `nomQr` | Afficher en plein écran / QR code vers {adresse} | Show full screen / QR code to {adresse} |
| `indisponible`, `reessayer` | Le lien est momentanément indisponible. / Réessayer | This link is temporarily unavailable. / Try again |

`prefixes` reste un littéral (pas de `Record<string, …>`) pour qu'une clé absente en anglais casse `typecheck`.

**Canaux** (toutes les valeurs par `encodeURIComponent`, jamais `URLSearchParams` qui encode l'espace en `+`) :

| `sigle` / `nom` | `href` |
|---|---|
| WA / WhatsApp | `https://wa.me/?text=` + enc(`titre adresse`) |
| FB / Facebook | `https://www.facebook.com/sharer/sharer.php?u=` + enc(adresse) |
| X / X | `https://x.com/intent/tweet?url=` + enc(adresse) + `&text=` + enc(titre) |
| TG / Telegram | `https://t.me/share/url?url=` + enc(adresse) + `&text=` + enc(titre) |
| @ / Email | `mailto:?subject=` + enc(titre) + `&body=` + enc(adresse) |

- [ ] **Étape 1** : tests, vus en échec.
  - `préfixe connu : ses textes` (`i`, fr et en) ; `préfixe inconnu : texte général` (`t` → « Partager », « Scannez pour ouvrir la page »).
  - `adresse complète depuis SITE_URL` (`vi.stubEnv`, `https://fbse.bj` puis `http://localhost:3410`) ; `l'affichage omet le schéma` (les deux).
  - `cinq canaux dans l'ordre, liens exacts` : égalité stricte des cinq `href` pour `https://fbse.bj/t/otk3` et un titre contenant espace, `&`, `#`, `—`, `É`.
- [ ] **Étape 2** : implémenter. **Étape 3** : `make test-cible T=apps/web/src/composants/SharePanel` vert ; commit.

---

### Tâche 2 : téléchargements SVG et PNG

**Fichiers :**
- Créer : `apps/web/src/app/qr/[prefixe]/[fichier]/route.ts`
- Test : `route.test.ts` à côté ; `apps/web/e2e/tests/qr.spec.ts`

**Interfaces :**
- Consomme : `lireLien(prefixe, code, 'fr')`, `qrSvg`, `qrPng(adresse, 1024)`, `adresseComplete`.
- Produit : `GET(requete: Request, contexte: { params: Promise<{ prefixe: string; fichier: string }> }): Promise<Response>`.

Le proxy ne réécrit pas un chemin à extension : la route vit hors de `[langue]`. `fichier` = `<code>.svg|.png`, `prefixe` = une lettre, `code` = 2 à 16 `[a-z0-9-]` (majuscules acceptées) ; sinon 404 **sans appeler l'API**.

| Cas | Statut | `Content-Type` |
|---|---|---|
| `ok`, svg | 200 | `image/svg+xml; charset=utf-8` |
| `ok`, png | 200 | `image/png` |
| format refusé, `introuvable` | 404 | `text/plain; charset=utf-8` |
| `supprime` | 410 | idem |
| `indisponible` | 503 | idem |

En 200 : `Content-Disposition: attachment; filename="fbse-<prefixe>-<code>.<ext>"` (valeurs de `lien`, en minuscules). Partout : `Cache-Control: no-store`, `X-Content-Type-Options: nosniff`.

- [ ] **Étape 1** : `route.test.ts` (`vi.mock('@/api/liens')` ; générateur **réel**).
  - `svg : type, nom fbse-t-otk3.svg, corps égal à qrSvg de l'adresse complète`
  - `png : signature PNG, largeur 1024` (octets 16 à 19 de l'en-tête), nom `fbse-t-otk3.png`
  - `code en majuscules : nom en minuscules`
  - `extension ou code refusé : 404 et lireLien non appelé` (`otk3.gif`, `otk3`, `a.svg`, préfixe `tt`)
  - `introuvable 404`, `supprimé 410`, `API injoignable 503` : sans `Content-Disposition`, corps sans le titre.
- [ ] **Étape 2** : `qr.spec.ts`, bloc « téléchargements » (`request`) : statut, type et nom des deux fichiers de `d/otk3` ; `/qr/d/inconnu.svg`, `/qr/d/prive.svg` et `/qr/d/otk3.gif` → 404 ; `/qr/d/retire.png` → 410.
- [ ] **Étape 3** : implémenter ; `make test-cible T=apps/web/src/app/qr`, puis `make up`, `make e2e-fixtures`, `make e2e ARGS="tests/qr.spec.ts"` ; commit.

---

### Tâche 3 : page QR plein écran

**Fichiers :**
- Créer : `apps/web/src/app/[langue]/(nu)/qr/[prefixe]/[code]/{page.tsx,qr-plein-ecran.scss}`
- Test : `page.test.tsx` à côté ; compléter `apps/web/e2e/tests/qr.spec.ts`

**Interfaces :**
- Consomme : tâche 1, `lireLien(…, langue)`, `Qr`, `metadonnees`, `localiser`, `estLangue`.
- Produit : la page `/qr/<préfixe>/<code>` et `/en/qr/<préfixe>/<code>` ; `generateMetadata`.

`params` est une promesse. Langue inconnue → `notFound()`.

- `ok` : `<main class="p-qr">` ; lien « Fermer » (`aria-label`, « × », 44 px, en haut à droite, `href={localiser(langue, lien.page)}`) ; `surtitre` en `kicker` (absent si vide) ; `h1` = titre (`display-title(h2)`, `h3` en paysage) ; `Qr` (nom `nomQr`) ; invitation du préfixe ; adresse sans schéma en mono ; « FBSE » en Rajdhani 700 en bas. Colonne centrée, `min-height: 100dvh`, fond blanc (2e).
- `introuvable` ou `supprime` : `redirect('/<préfixe>/<code>')`. Le lien court donne alors la 404 du site ou la page 410 du lot 7, avec leur statut, sans dupliquer ces pages (une page Next ne peut pas répondre 410).
- `indisponible` : message `indisponible`, lien « Réessayer » (`<a>` vers la même page), aucun QR.
- Métadonnées : `metadonnees({ langue, chemin: cheminQr(lien), titre: lien.titre, indexer: false })` ; hors `ok` : `robots: { index: false }`, sans titre du contenu.
- **Taille du QR** : passer `taille={320}` ; redéfinir `.p-qr__code .c-qr { width: … }` : `min(100%, rem(320px))` en portrait ; dès que l'écran est en paysage **ou** large d'au moins 1024 px (deux règles : `@media (orientation: landscape)`, puis `mq(lg)`), `min(100%, 60dvh)` (le `aspect-ratio: 1` de `c-qr` donne la hauteur).

- [ ] **Étape 1** : `page.test.tsx` (`vi.mock` de `@/api/liens` et `next/navigation`, rendu `renderToStaticMarkup(await Page(...))`).
  - `affiche sur-titre, nom, QR nommé « QR code vers fbse.bj/d/otk3 », invitation, lien sans schéma, sigle`
  - `préfixe i : « Scannez pour vous inscrire »` ; `anglais : textes en et « Close » vers /en/…`
  - `sur-titre vide : pas d'élément vide` ; `supprimé et introuvable : redirige vers /d/otk3` ; `injoignable : Réessayer, aucun QR`
  - `jamais indexée` : `generateMetadata` donne `robots.index === false` dans les quatre états.
- [ ] **Étape 2** : `qr.spec.ts`, bloc « plein écran » (lien `d/otk3`) :
  - `affiche le contenu et passe axe` (`verifierAccessibilite`), aucun débordement horizontal, `meta[name=robots]` contient `noindex`, capture `resultats/captures/qr-plein-ecran-<largeur>.png` (FR et EN).
  - `taille du QR` : 320 px à 375 et 768 ; hauteur = 0,6 × hauteur de la vue (± 2 px) à 1024, 1440, 1920, et après `setViewportSize(812, 375)` (projet 375) ; aucun défilement vertical à 1024, 1440, 1920.
  - `QR décodé, puis chemin ouvert` : capture de l'élément `.c-qr`, décodage (`zxing-wasm`), texte commençant par `http` et se terminant par `/d/otk3` ; puis sur `new URL(texte).pathname` (donc sur `http://proxy`, le port local étant inaccessible depuis le conteneur), `request.get(chemin, { maxRedirects: 0 })` → 302 ; ouvrir `new URL(location, baseURL).pathname` → 200, `/demo/composants`, même chemin que le lien « Fermer ».
  - `fichiers téléchargés décodés` : PNG directement ; SVG chargé par `page.setContent` en `<img src="data:image/svg+xml,…">`, capturé puis décodé ; même texte.
  - `inconnu, non publié, supprimé` : `/qr/d/inconnu` et `/qr/d/prive` finissent en 404 sur le lien court ; `/qr/d/retire` en **410** avec « Ce contenu n'existe plus ».
- [ ] **Étape 3** : implémenter ; `make test-cible T="apps/web/src/app/[langue]/(nu)"`, `make e2e ARGS="tests/qr.spec.ts"` ; commit.

---

### Tâche 4 : composant `SharePanel`

**Fichiers :**
- Créer : `apps/web/src/composants/SharePanel/{SharePanel.tsx,PanneauPartage.tsx,share-panel.scss}`
- Test : `SharePanel.test.tsx` (serveur), `PanneauPartage.test.tsx` (`// @vitest-environment jsdom`)

**Interfaces :**
- Consomme : tâches 1 à 3, `Button`, `Dialog`, `Qr`.
- Produit : `SharePanel(p: { lien: LienCourt; langue: Langue }): ReactNode` (contrat). `PanneauPartage` (`'use client'`, interne) reçoit uniquement des données sérialisables et `qr: ReactNode` : `adresse`, `affichage`, `titre`, `sousTitre`, `libelles`, `canaux`, `telechargements: { png: string; svg: string }`, `pleinEcran: string`.

**Comportement** :

- Déclencheur : `Button` secondaire 44, icône d'envoi du 2a, `href={localiser(langue, cheminQr(lien))}`. Sans JavaScript, c'est un simple lien. Au clic principal sans modificateur : `preventDefault` et ouverture ; Ctrl, Cmd, Maj ou clic milieu gardent le lien.
- `aria-haspopup="dialog"` posé **seulement après hydratation** (`useSyncExternalStore`, instantané serveur `false`) : les tests navigateur l'attendent avant de cliquer.
- `Dialog` : `titre` = titre du préfixe, `sousTitre` = `lien.titre`, `libelleFermer`.
- Contenu, dans cet ordre : QR ; champ `<input readOnly>` (`aria-label`, valeur = adresse sans schéma, `useId`) et bouton « Copier » (principal, 44) ; liste des cinq canaux (pastille ronde `$control-lg`, 48 px, `aria-hidden` avec le sigle, nom dessous ; `target="_blank" rel="noopener noreferrer"` sauf `mailto:`) ; « Télécharger le QR » avec deux liens « PNG » et « SVG » (`download`) ; « Afficher en plein écran » (lien souligné en desktop, bouton bordé pleine largeur en mobile). Le bouton d'affiche n'est **pas rendu** (spec 7b).
- **Copier** : `navigator.clipboard.writeText(adresse)` (adresse complète). Succès : libellé « Copié » 2000 ms, `annonceCopie` dans une région `role="status"` présente en permanence **dans** la modale ; un second clic relance le délai ; minuterie annulée au démontage et à la fermeture, état remis à zéro.
- **Presse-papiers absent** (`navigator.clipboard` indéfini : cas de `http://proxy`, contexte non sûr) **ou refusé** : le champ reçoit l'adresse complète, le focus et `select()` ; `annonceSelection` ; le libellé reste « Copier ».
- QR : `Qr taille={240}` ; sous `md`, `.c-share-panel__qr .c-qr { width: rem(200px); }`.

- [ ] **Étape 1** : tests (pour jsdom : `installerSubstitutDialog()` s'il existe ; le `Dialog` reste le vrai).
  - Serveur : `sans JavaScript, « Partager » mène à /qr/d/otk3` ; `en anglais : /en/qr/d/otk3` ; `aucune mention d'affiche`.
  - Client : `clic principal : ouvre et empêche la navigation` ; `Ctrl+clic : laisse le lien` ; `titre du préfixe et nom du contenu en tête du dialogue` ; `ordre des blocs` ; `cinq canaux, rel et target, mailto sans target` ; `deux liens de téléchargement avec download`.
  - `copie réussie : adresse complète, « Copié », annonce, retour à « Copier » après 2000 ms` (horloge factice : toujours « Copié » à 1999).
  - `second clic : délai relancé` ; `presse-papiers refusé : champ sélectionné avec l'adresse complète, annonce` ; `presse-papiers absent : idem` ; `fermeture : état remis à zéro`.
- [ ] **Étape 2** : implémenter, SCSS d'après 2c et 2d (gap 22 px → `sp(5)` en desktop, `sp(4)` en mobile ; filet `$color-line` avant le bloc du bas).
- [ ] **Étape 3** : `make test-cible T=apps/web/src/composants/SharePanel`, `make lint`, `make typecheck` ; commit.

---

### Tâche 5 : démonstration, fiche et tests navigateur

**Fichiers :**
- Créer : `apps/web/src/app/[langue]/(demo)/demo/composants/c-share-panel/page.tsx`, `apps/web/e2e/tests/partage.spec.ts`, `apps/web/e2e/tests/demo/c-share-panel.spec.ts`, `docs/composants/c-share-panel.md`
- Test : `page.test.tsx` à côté de la page

**Interfaces :**
- Consomme : `SharePanel`, `PageDemo`, `Exemple`, `verifierDemo(page, info, 'c-share-panel')`.
- Produit : `/demo/composants/c-share-panel` (`params.langue`, `generateMetadata` avec `indexer: false`, comme les autres démos). Propriétés fictives, sans appel à l'API, chaque cas dans un `<div data-cas="…">` : `defaut` (`d/otk3`, « Open National Tekken 8 — Étape 3 », « Tournoi · Tekken 8 »), `inscription` (préfixe `i`, celui des captures ; ses liens mènent à une 404, l'indiquer sur la page), `long` (titre allongé de plus de 30 %, code de 16 caractères), `sans-surtitre`.

Fiche : rôle, code, propriétés, textes par préfixe (comment une spec ajoute son entrée), largeur et ordre des blocs, lot `fondations` 9, statut fait.

- [ ] **Étape 1** : `page.test.tsx` : `les quatre cas sont rendus, en fr et en en`.
- [ ] **Étape 2** : `c-share-panel.spec.ts` : `verifierDemo`. `partage.spec.ts` (attendre `aria-haspopup` avant tout clic) :
  - `ouvre le panneau, Échap le ferme et rend le focus au bouton « Partager »` ;
  - `panneau ouvert` : axe sans erreur, aucun débordement horizontal (page et modale), cas `long` compris, FR et EN ; captures `partage-<cas>-<largeur>.png` ;
  - `contenu défilable` à `setViewportSize(375, 600)` : le lien plein écran est atteignable ;
  - `copier` : presse-papiers simulé par `addInitScript` (valeur reçue = adresse complète), `page.clock.install()`, « Copié », `clock.runFor(2000)`, « Copier » ;
  - `copie refusée` (writeText rejette) et `presse-papiers absent` (celui de `http://proxy`, sans script) : champ focalisé, texte entièrement sélectionné (`selectionStart`/`End`), se terminant par `/d/otk3` avec schéma ;
  - `aucune requête vers un autre hôte` pendant l'ouverture (liste des `request` filtrée sur l'hôte) ;
  - `QR du panneau décodé` à 200 px (375) et 240 px (autres) : largeur mesurée et texte lu ;
  - `sans JavaScript` (`javaScriptEnabled: false`) : « Partager » mène à `/qr/d/otk3`, qui affiche nom et QR.
- [ ] **Étape 3** : page et fiche ; `make e2e ARGS="tests/partage.spec.ts tests/demo/c-share-panel.spec.ts"` ; comparer les captures à `design/screens/L2-competitions/Tournoi.jpg` (2c, 2d, 2e) ; commit.

---

### Tâche 6 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src/composants/SharePanel apps/web/src/app"`.
- [ ] `make coverage-diff BASE=feature/fondations` : 100 % du code modifié (pas en même temps que `test-cible`).
- [ ] `make check-generated` et `make migrations-check` (aucun changement attendu).
- [ ] `make up`, `make e2e-fixtures`, puis, avec le jeton e2e du superviseur, `make e2e ARGS="tests/partage.spec.ts tests/qr.spec.ts tests/demo/c-share-panel.spec.ts"` aux cinq largeurs.
- [ ] Contrôle visuel des captures à 375, 768, 1024, 1440 et 1920 px (2c, 2d, 2e ; § 3 appliqué).
- [ ] Périmètre : `make devteam-perimetre LOT=9-partage PLAN=docs/superpowers/plans/fondations/9-partage.md BASE=origin/feature/fondations` ; attendu « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
