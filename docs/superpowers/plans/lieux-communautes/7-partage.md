# Lot 7 — Partage d'un lien à trois parties — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : le panneau Partager gagne un choix « Fiche, WhatsApp, Discord… » (écran 21c) ; le plein écran et les
fichiers QR existent pour les liens `/{préfixe}/{code}/{service}` ; les préfixes `l` et `k` ont leurs textes.

**Architecture** : le serveur compose, pour chaque choix, l'adresse, les canaux, les téléchargements et le QR ; le
composant client n'ajoute qu'un état « choix courant ». Le générateur de QR reste sur le serveur. Sans `services`, le
panneau et ses propriétés sont ceux d'aujourd'hui.

**Stack** : Next.js 16 (App Router), React 19, TypeScript, SCSS natif, Vitest (+ Testing Library), Playwright, axe,
zxing-wasm.

**Spec** : `docs/superpowers/specs/2026-12-27-3c-lieux-communautes-associations.md`, § 6 (« Partager »), 9 (« Liens
courts »), 14 et 17 (« Organisation du travail » ; elle fait autorité). Maquette : écran 21c
(`design/source/Communautés.dc.html`, capture `design/screens/L3-base/Communautés.jpg`). Plan de la mission
`lieux-communautes`, lot 7-partage, sur 14 lots.

## Exécution

- **Mission** : `lieux-communautes` · **Issue** : à créer
- **Branche** : `feature/lieux-communautes-7-partage` · **Base** : `feature/lieux-communautes` · **Profil** : complet
- **Dépendances** : `1-liens-externes` fusionné dans la base (route de lecture à trois parties, `schema.d.ts`,
  redirection, `joindre` du fournisseur de démonstration « d »).
- Toutes les commandes `make` se lancent dans le worktree du lot.
- Un commit par tâche autorisé sur la branche du lot : Conventional Commits en français, une ligne, sans numéro
  d'issue, sans trailer, jamais de co-auteur IA. Jamais de `--force` ni de `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 4

- [x] **Tâche 1** Lecture et adresses d'un lien à trois parties · `feature/lieux-communautes-7-partage`
- [x] **Tâche 2** Textes des préfixes `l`, `k` et du choix
- [x] **Tâche 3** Fichiers QR à trois parties
- [ ] **Tâche 4** Plein écran à trois parties et passage par le proxy
- [ ] **Tâche 5** Choix de la destination dans le panneau
- [ ] **Tâche 6** Démonstration, fiche et tests navigateur du panneau
- [ ] **Tâche 7** Vérification du lot

> Reprise : (vide)

## Fichiers du lot (exclusifs)

- `apps/web/src/composants/SharePanel/**`
- `apps/web/src/composants/ShareCard/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-share-panel/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-share-card/**`
- `apps/web/e2e/tests/demo/c-share-panel.spec.ts`
- `apps/web/e2e/tests/demo/c-share-card.spec.ts`
- `docs/composants/c-share-panel.md`
- `docs/composants/c-share-card.md`
- `apps/web/src/api/liens*.ts`
- `apps/web/src/app/qr/**`
- `apps/web/src/app/[langue]/(nu)/qr/**`
- `apps/web/src/i18n/dictionnaires/partage.*`
- `apps/web/src/proxy*.ts`
- `apps/web/e2e/tests/partage.spec.ts`
- `apps/web/e2e/tests/qr.spec.ts`
- `docs/superpowers/plans/lieux-communautes/7-partage.md` (ce plan : Avancement)

## Fichiers en lecture seule

`apps/api/**`, `apps/web/src/api/schema.d.ts`, `apps/web/src/styles/**` (lot 8), `apps/web/src/composants/{Qr,Dialog,Button,Demo}/**`,
`apps/web/src/qr/**`, `apps/web/src/{config,fiches,i18n/langues.ts}`, `apps/web/e2e/outils/**`, `docker/Caddyfile`,
`apps/web/e2e/tests/liens.spec.ts` (lot 1).

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Pas de mock de la base ni de l'ORM. Ne jamais changer le code de
  production pour faire passer un mauvais test : le signaler. 100 % du code modifié couvert. Ni `retry` ni attente fixe.
- Composants serveur par défaut. Aucun texte en dur dans le composant client. BEM, valeurs par les tokens seulement,
  mobile d'abord, WCAG 2.1 AA, anglais 30 % plus long.
- **Le générateur de QR ne va jamais au navigateur** : `PanneauPartage.tsx` n'importe ni `@/qr/*` ni `Qr`.
- **Sans `services` (ou liste vide)** : même balisage et mêmes propriétés client qu'aujourd'hui. Les tests existants du
  panneau passent **sans être modifiés**.
- Aucun test ne suit une redirection externe : il lit `Location`.
- Sur la machine : `docker`, `make`, `git`, `gh` seulement.

## Démonstration « d » (à lire avant la tâche 1)

Après fusion du lot 1, lire `apps/api/apps/liens/liens.py` : quels services le `joindre` de la cible `open-national`
sert, et vers quelles adresses. Ce plan écrit `wa` pour le service publié et suppose le code `otk3`. S'ils diffèrent,
adapter les constantes des tests (jamais le fournisseur). S'il n'existe aucun service publié pour une cible « d »,
s'arrêter et le signaler. Relever aussi dans `schema.d.ts` le nom de la route
(`/api/v1/liens/{prefixe}/{code}/{service}` au contrat) et de ses paramètres.

## Points de revue

1. Aucune autre page ne change : `SharePanel` sans `services` est identique ; `ShareCard` n'a pas à changer.
2. Poids : le seul ajout envoyé à toutes les pages avec un panneau est l'état du choix dans `PanneauPartage`. Un
   `next/dynamic` depuis un composant serveur ne découpe pas un composant client : ne pas compter dessus. `make poids`
   reste vert, plafonds inchangés.
3. Changer de choix remet « Copier » à zéro et ignore une réponse tardive du presse-papiers : on ne doit jamais
   annoncer « Lien copié » pour une autre adresse que celle affichée.
4. Les adresses affichées, copiées, encodées et téléchargées sont celles du lien court, jamais celle du groupe.
5. `/qr/.../{service}.svg` s'affiche dans une balise `<img>` (modale du lot 9), malgré `Content-Disposition`.

---

### Tâche 1 : lecture et adresses d'un lien à trois parties

**Fichiers :**
- Modifier : `apps/web/src/api/liens.ts`, `apps/web/src/composants/SharePanel/adresses.ts`
- Test : `apps/web/src/api/liens.test.ts`, `apps/web/src/composants/SharePanel/adresses.test.ts`

**Interfaces :**
- Consomme : `GET /api/v1/liens/{prefixe}/{code}/{service}?langue=` (lot 1), réponse
  `LienCourt & { service: { cle: string; nom: string } }`.
- Produit :
  ```ts
  export type LienCourt = { /* champs actuels */ service?: { cle: string; nom: string } };
  export async function lireLienService(prefixe: string, code: string, service: string, langue: Langue): Promise<LectureLien>;
  // adresses.ts : adresseComplete et cheminQr acceptent le service
  type Lien = { prefixe: string; code: string; service?: { cle: string } };
  ```

- [ ] **Étape 1** : écrire les tests, les voir échouer. Dans `liens.test.ts` (même fausse API HTTP) :
  - `rend le lien d'un service` : `lireLienService('d', 'otk3', 'wa', 'en')` rend `{ etat: 'ok', lien }` avec
    `lien.service` ; chemin demandé `['/api/v1/liens/d/otk3/wa?langue=en']`.
  - `test.each` 404 → `introuvable`, 410 → `supprime`, 500 → `indisponible` ; 502 et 200 en `text/html` → `indisponible` ;
    API injoignable → `indisponible`.
  - `n'appelle pas l'API pour un service mal formé` : `..`, `w`, `wap`, `w1`, `w/`, et aussi un préfixe et un code
    refusés → `introuvable`, aucun chemin demandé.

  Dans `adresses.test.ts`, `le service est la troisième partie` : avec `{ prefixe: 'k', code: 'tkc', service: { cle: 'wa' } }`
  et `SITE_URL=https://fbse.bj`, `adresseComplete` rend `https://fbse.bj/k/tkc/wa` et `cheminQr` rend `/qr/k/tkc/wa`.
  Les tests à deux parties restent inchangés.
- [ ] **Étape 2** : implémenter. `lireLien` et `lireLienService` partagent la traduction des statuts et le délai de 3 s
  (une fonction privée) ; forme du service vérifiée avant l'appel : `/^[A-Za-z]{2}$/`.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/api/liens.test.ts apps/web/src/composants/SharePanel"` vert ;
  `make typecheck` ; cocher ; commit `feat(partage): lit et compose les liens à trois parties`.

---

### Tâche 2 : textes des préfixes `l`, `k` et du choix

**Fichiers :**
- Modifier : `apps/web/src/i18n/dictionnaires/partage.fr.ts`, `partage.en.ts`
- Test : `apps/web/src/i18n/dictionnaires/partage.test.ts`

**Produit** (mêmes clés dans les deux langues, `Traduction<typeof fr>`) :

| Clé | FR | EN |
|---|---|---|
| `prefixes.l.titre` | Partager le lieu | Share the venue |
| `prefixes.l.invitation` | Scannez pour voir le lieu | Scan to view the venue |
| `prefixes.k.titre` | Partager la communauté | Share the community |
| `prefixes.k.invitation` | Scannez pour voir la communauté | Scan to view the community |
| `invitationService` | Scannez pour rejoindre la communauté | Scan to join the community |
| `choix.titre` | Choisissez vers où pointe le QR | Choose where the QR code leads |
| `choix.fiche` | Fiche | Page |
| `choix.versFiche` | Vers la fiche sur le site de la FBSE | To the page on the FBSE website |
| `choix.versService(nom)` | Vers ${nom}, par le lien de la FBSE | To ${nom}, through the FBSE link |
| `demo.cas.choix` | Communauté et ses groupes | Community and its groups |
| `demo.cas.choixComplet` | Six plateformes | Six platforms |
| `demo.choixSansPage` | Ces groupes sont fictifs : leur plein écran et leurs téléchargements répondent 404. | These groups are fictitious: their full screen page and downloads answer 404. |

- [ ] **Étape 1** : dans `partage.test.ts`, ajouter `préfixes l et k : leurs textes (%s, %s)` (quatre lignes, par
  `textesDuPrefixe`) et `les textes du choix suivent la langue` (`choix.titre`, `choix.versService('WhatsApp')`,
  `invitationService`, en FR et EN). Les voir échouer.
- [ ] **Étape 2** : remplir les deux dictionnaires.
- [ ] **Étape 3** : `make test-cible T=apps/web/src/i18n` vert ; cocher ; commit
  `feat(partage): ajoute les textes des lieux, des communautés et du choix du QR`.

---

### Tâche 3 : fichiers QR à trois parties

Next refuse deux noms de paramètre au même niveau (`[fichier]` contre `[code]`) : le dossier actuel est renommé.

**Fichiers :**
- Renommer (`git mv`) : `apps/web/src/app/qr/[prefixe]/[fichier]/{route,route.test}.ts` →
  `apps/web/src/app/qr/[prefixe]/[code]/`
- Créer : `apps/web/src/app/qr/fichier.ts`, `apps/web/src/app/qr/[prefixe]/[code]/[fichier]/route.ts` et
  `route.test.ts`
- Modifier : `apps/web/src/app/qr/[prefixe]/[code]/route.ts`
- Test : les deux `route.test.ts`, `apps/web/e2e/tests/qr.spec.ts`

**Interfaces :**
- Consomme : `lireLien`, `lireLienService`, `adresseComplete`, `qrSvg`, `qrPng`.
- Produit : `/qr/{prefixe}/{code}/{service}.{svg,png}` ; `fichier.ts` :
  ```ts
  export type Format = 'svg' | 'png';
  export function refuser(etat: 'introuvable' | 'supprime' | 'indisponible'): Response;
  export function servir(lecture: LectureLien, format: Format): Promise<Response>; // refus ou fichier ; nom tiré du lien
  ```
  Route à deux parties : paramètres `{ prefixe, code }`, où `code` vaut `otk3.svg`. Route à trois parties :
  `{ prefixe, code, fichier }`, où `fichier` vaut `wa.svg` ; elle vérifie `^[A-Za-z]{2}\.(svg|png)$`, le préfixe et la
  forme du code avant tout appel. Nom : `fbse-{prefixe}-{code}-{service}.{ext}`, en minuscules.

- [ ] **Étape 1** : renommer. Dans le test à deux parties, seule la fonction `demander` change (`params` devient
  `{ prefixe, code: fichier }`) ; toutes les assertions restent. Le voir vert.
- [ ] **Étape 2** : écrire le test à trois parties (même simulation de `@/api/liens`), le voir échouer :
  - `svg : type, nom de fichier, QR de l'adresse à trois parties` : statut 200, `image/svg+xml; charset=utf-8`,
    `attachment; filename="fbse-k-tkc-wa.svg"`, `no-store`, `nosniff`, corps égal à `qrSvg('https://fbse.bj/k/tkc/wa')`,
    appel `('k', 'tkc', 'wa', 'fr')`.
  - `png : signature et largeur de 1024 px`.
  - `majuscules : le nom suit le lien, en minuscules` (`K/TKC/WA.svg`).
  - `test.each` mal formés (`wa`, `wa.gif`, `w.svg`, `wap.svg`, `wa.svg.png`, code `a`, préfixe `kk`) : 404 sans appel.
  - `lien %s : ni fichier ni nom de contenu` pour les trois états (404, 410, 503).

  Dans `qr.spec.ts`, sous « téléchargements » :
  - `le fichier %s d'un service publié` : `/qr/d/otk3/wa.svg` et `.png` → 200, type, nom `fbse-d-otk3-wa.*`.
  - `service inconnu, lien non publié ou supprimé : aucun fichier` : `/qr/d/otk3/zz.svg` 404, `/qr/d/prive/wa.svg` 404,
    `/qr/d/retire/wa.png` 410.
  - `le SVG d'un service s'affiche dans une image` : sur `/qr/d/otk3`, créer par `page.evaluate` un `Image` de source
    `/qr/d/otk3/wa.svg`, attendre `decode()` : `naturalWidth > 0`. (Seul garde-fou de la modale du lot 9.)
- [ ] **Étape 3** : implémenter ; `fichier.ts` reprend `TYPES`, `ENTETES`, `REFUS`, `COTE_PNG` de la route actuelle,
  chaque route ne garde que l'analyse de son adresse et sa lecture.
- [ ] **Étape 4** : `make test-cible T=apps/web/src/app/qr` et `make e2e ARGS="tests/qr.spec.ts"` verts ; cocher ;
  commit `feat(partage): télécharge le QR d'un lien à trois parties`.

---

### Tâche 4 : plein écran à trois parties et passage par le proxy

**Fichiers :**
- Créer : `apps/web/src/app/[langue]/(nu)/qr/plein-ecran.tsx`,
  `apps/web/src/app/[langue]/(nu)/qr/[prefixe]/[code]/[service]/page.tsx` et `page.test.tsx`
- Modifier : `apps/web/src/app/[langue]/(nu)/qr/[prefixe]/[code]/page.tsx`
- Test : les deux `page.test.tsx`, `apps/web/src/proxy.test.ts`, `apps/web/e2e/tests/qr.spec.ts`

**Interfaces :**
- Produit : `/qr/{prefixe}/{code}/{service}` et `/en/qr/…`, non indexées. `plein-ecran.tsx` porte le rendu et les
  métadonnées communs aux deux pages ; il importe `qr-plein-ecran.scss`, qui reste à sa place.
  ```ts
  type Demande = { prefixe: string; code: string; service?: string };
  export function metadonneesQr(langue: Langue, lecture: LectureLien): Metadata;
  export function PleinEcran(p: { langue: Langue; demande: Demande; lecture: LectureLien }): ReactNode;
  ```
  Chaque page garde son `cache(lireLien…)`, pour un seul appel à l'API.

Différences d'un service : sur-titre = nom du service (rendu par l'API, champ `surtitre`) ; invitation
`t.invitationService` quand `lien.service` existe ; « Réessayer » et la canonique portent les trois parties ; un lien
absent renvoie vers `/{prefixe}/{code}/{service}`, chaque segment passé par `encodeURIComponent` ; « Fermer » mène à
`lien.page` (la fiche).

- [ ] **Étape 1** : écrire `[service]/page.test.tsx`, le voir échouer :
  - `affiche le nom, le service, le QR à trois parties et son invitation` : `h1` = titre, sur-titre `WhatsApp`,
    `aria-label="QR code vers fbse.bj/k/tkc/wa"`, texte `fbse.bj/k/tkc/wa`, « Scannez pour rejoindre la communauté »,
    `href` de « Fermer » = `lien.page`, appel `('k', 'tkc', 'wa', 'fr')`.
  - `en anglais` : « Scan to join the community », « Close » vers `/en…`.
  - `introuvable` et `supprime` : `NEXT_REDIRECT;replace;/k/tkc/wa;307;` en FR et EN.
  - `le renvoi ne peut pas sortir du site` : service `a?b` → segment encodé.
  - `API injoignable` : « Réessayer » vers `/qr/k/tkc/wa` puis `/en/qr/k/tkc/wa`, aucun `c-qr`.
  - métadonnées : canonique `https://fbse.bj/qr/k/tkc/wa`, `index: false` ; états non lus : titre « Partager » sans nom
    de contenu ; langue inconnue → 404.
  - Ajouter au test à deux parties `préfixes l et k : leur invitation`.
- [ ] **Étape 2** : extraire `plein-ecran.tsx` (les tests à deux parties existants restent verts, inchangés), puis écrire
  la page du service.
- [ ] **Étape 3** : proxy. Dans `proxy.test.ts`, `les adresses de QR à trois parties` :
  `/qr/k/tkc/wa` et `/qr/k/tkc/wa?a=1` réécrites sous `/fr` ; `/en/qr/k/tkc/wa`, `/qr/k/tkc/wa.svg` et `.png` rendent
  `x-middleware-next: 1` ; `/qr/k/demo/wa` répond 200 avec `FBSE_ENV=production` (pas la porte des démonstrations).
  Ces tests **doivent passer sans modifier `proxy.ts`** : les règles actuelles couvrent ces adresses, et la redirection
  `/k/…` est faite par Caddy puis l'API. Si l'un échoue, corriger `proxy.ts`.
- [ ] **Étape 4** : dans `qr.spec.ts`, `le plein écran d'un service, en FR et en EN` sur `/qr/d/otk3/wa` : 200, `h1`,
  nom du service, invitation, `noindex`, accessibilité, aucun débordement, capture
  `qr-service-<langue>-<projet>.png` ; le QR lu a le chemin `/d/otk3/wa` ; `request.get` de ce chemin avec
  `maxRedirects: 0` rend 302 et un `location` en `https://` (non suivi). Puis `/qr/d/otk3/zz` : 404, adresse `/d/otk3/zz`.
- [ ] **Étape 5** : `make test-cible T="apps/web/src/app apps/web/src/proxy.test.ts"` et
  `make e2e ARGS="tests/qr.spec.ts"` verts (cinq largeurs) ; relire les captures ; cocher ; commit
  `feat(partage): affiche en plein écran le QR d'un lien à trois parties`.

---

### Tâche 5 : choix de la destination dans le panneau

**Fichiers :**
- Modifier : `apps/web/src/composants/SharePanel/{SharePanel,PanneauPartage}.tsx`, `share-panel.scss`
- Test : `apps/web/src/composants/SharePanel/{SharePanel,PanneauPartage}.test.tsx`

**Interfaces :**
- Produit (contrat du § 17, consommé par les lots 9 et 12) :
  ```ts
  export function SharePanel(p: { lien: LienCourt; langue: Langue; declencheur?: 'bouton' | 'compact';
    services?: { service: string; nom: string }[] }): ReactNode;
  // PanneauPartage.tsx, propriété facultative en plus des actuelles (qui décrivent la fiche)
  type Destination = { cle: string; nom: string; legende: string; adresse: string; affichage: string; canaux: Canal[];
    telechargements: { png: string; svg: string }; pleinEcran: string; qr: ReactNode };
  choix?: { titre: string; fiche: { nom: string; legende: string }; services: Destination[] };
  ```
- `SharePanel` passe `choix` **seulement** si `services` est non vide. Adresse d'un service :
  `adresseComplete({ ...lien, service: { cle: service } })` ; mêmes canaux que la fiche (`lien.titre`) ; QR rendu côté
  serveur. Titre et sous-titre du dialogue inchangés (préfixe `k`, nom du contenu).

Balisage, avant le QR, quand `choix` existe :

```tsx
<fieldset className="c-share-panel__choix">
  <legend className="c-share-panel__consigne">{choix.titre}</legend>
  {/* un par destination, « Fiche » d'abord et cochée ; name = useId() */}
  <label className="c-share-panel__option"><input type="radio" className="u-sr-only" />{nom}</label>
</fieldset>
```

puis, sous le QR, `<p className="c-share-panel__legende">{légende courante}</p>`. Le déclencheur garde toujours le
`pleinEcran` de la fiche (sans JavaScript, il y mène).

- [ ] **Étape 1** : tests, vus en échec. `PanneauPartage.test.tsx` (deux services `wa` et `dc`, QR =
  `<div data-testid="qr-wa">`) :
  - `avec un choix : un groupe nommé, « Fiche » cochée` : `getByRole('group', { name: 'Choisissez vers où pointe le QR' })`,
    trois boutons radio dans l'ordre, un seul QR, celui de la fiche.
  - `choisir un service change QR, légende, adresse, canaux, téléchargements et plein écran` : après clic sur
    « WhatsApp », chacun vaut la valeur du service ; le QR de la fiche a disparu ; le `href` du déclencheur est inchangé.
  - `la copie porte sur l'adresse choisie` (`writeText` appelé avec `https://fbse.bj/k/tkc/wa`).
  - `changer de choix remet « Copier » à zéro` : annonce vide, `vi.getTimerCount()` à 0.
  - `une copie acceptée ou refusée après un changement de choix est ignorée` (promesse différée).
  - `après un repli sélectionné, le champ suit le nouveau choix`.
  - `la fermeture revient à la fiche`.
  - `sans choix : ni groupe ni légende` (`queryByRole('radio')` nul).

  `SharePanel.test.tsx` :
  - `sans services ou avec une liste vide, le balisage est le même` (`===` sur `renderToStaticMarkup`) et ne contient ni
    `c-share-panel__choix` ni `c-share-panel__legende`.
  - `avec des services : un radio par destination, la fiche affichée` : valeur du champ `fbse.bj/k/tkc`, libellés
    « Fiche », « WhatsApp », « Discord », et `href="/qr/k/tkc"` sur le déclencheur.
  - `la destination d'un service porte ses adresses` : en inspectant l'élément rendu (`SharePanel(...).props.choix`),
    `adresse`, `telechargements`, `pleinEcran` localisé (`/en/qr/k/tkc/wa` en anglais, fichiers sans préfixe de langue).
  - `le composant client n'importe pas le générateur` : la source de `PanneauPartage.tsx` ne contient aucun import de
    `@/qr/` ni de `Qr/Qr`.
- [ ] **Étape 2** : implémenter. Un index « service choisi » (`null` : la fiche) ; la destination courante est
  `choix.services[i]` ou les propriétés de base. Au changement et à la fermeture : abandonner la session de copie,
  effacer « Copié » et l'annonce, remettre le champ (le remonter par `key={adresse}` suffit au changement).
- [ ] **Étape 3** : styles, à 375 px d'abord. `fieldset` sans bordure ni marge ; options en grille
  `repeat(auto-fit, minmax(calc(2 * #{$control-lg}), 1fr))` (jusqu'à sept choix sans débordement), hauteur
  `$control-md`, bordure `$color-line`, `$radius-button` ; cochée par `&:has(:checked)` (fond `$color-ink`, texte
  `$color-surface`) ; focus visible par `&:has(:focus-visible)` ; légende centrée en `$color-ink-2`. Un token manquant
  se signale (`styles/**` est au lot 8).
- [ ] **Étape 4** : `make test-cible T=apps/web/src/composants/SharePanel`, `make lint`, `make typecheck` verts ;
  cocher ; commit `feat(partage): choisit la destination du QR dans le panneau`.

---

### Tâche 6 : démonstration, fiche et tests navigateur du panneau

**Fichiers :**
- Modifier : `apps/web/src/app/[langue]/(demo)/demo/composants/c-share-panel/{page,page.test}.tsx`,
  `docs/composants/c-share-panel.md`, `apps/web/e2e/tests/partage.spec.ts`

**Interfaces :** deux cas de plus sur la démonstration : `data-cas="choix"` (`d/otk3`, services `wa` publié puis `dc`)
et `data-cas="choix-complet"` (fictif, code `demo`, les six : WhatsApp, Discord, Telegram, Facebook, TikTok, Instagram),
précédé de `demo.choixSansPage`. Un service du premier cas que « d » ne publie pas est couvert par la même phrase.

- [ ] **Étape 1** : `page.test.tsx` : « les sept cas sont rendus en %s », 7 `<dialog `, les deux nouveaux repères, trois
  puis sept `type="radio"`. Le voir échouer, puis ajouter les cas.
- [ ] **Étape 2** : `partage.spec.ts` (les tests existants restent, dont les 11 zones tactiles du cas `defaut`) :
  - `le choix change le QR, l'adresse, le téléchargement et le plein écran` (cas `choix`) : cliquer le libellé
    « WhatsApp » ; le QR photographié se lit `…/d/otk3/wa` ; le champ vaut cette adresse sans schéma ; le
    téléchargement PNG se nomme `fbse-d-otk3-wa.png` ; chaque canal contient `%2Fd%2Fotk3%2Fwa` ; « Afficher en plein
    écran » mène à `/qr/d/otk3/wa`. Revenir à « Fiche » : tout vaut de nouveau `d/otk3`.
  - `au clavier` : les flèches changent le choix, le focus est visible sur l'option.
  - `panneau à choix, cas « %s » : accessible et sans débordement, FR et EN` pour les deux cas : axe, débordement nul
    (page, panneau, `.c-dialog__contenu`), capture `partage-<cas>-<langue>-<projet>.png`.
  - `chaque option mesure au moins 44 px` (`zonesTropPetites` sur les `.c-share-panel__option`, cas `choix-complet`).
  - `sur les autres pages, aucun choix` : `/jeux/tekken-8`, panneau ouvert, aucun `radio`.
  - sans JavaScript : « Partager » du cas `choix` mène à `/qr/d/otk3`.
- [ ] **Étape 3** : fiche `c-share-panel.md` : signature avec `services`, le choix et son retour à « Fiche » à la
  fermeture, adresses et fichiers à trois parties (dont l'usage en `<img>`), préfixes livrés
  `i, a, s, g, j, e, l, k`.
- [ ] **Étape 4** : `make test-cible T="apps/web/src/app apps/web/src/composants/SharePanel apps/web/src/composants/ShareCard"`
  puis `make e2e ARGS="tests/partage.spec.ts tests/demo/c-share-panel.spec.ts tests/demo/c-share-card.spec.ts"` verts.
  Comparer les captures à 21c à 375, 768, 1024, 1440 et 1920 px (« Affiche A5 » est hors périmètre, spec 7b). Cocher ;
  commit `test(partage): démontre et contrôle le choix du QR`.

---

### Tâche 7 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src/api apps/web/src/app apps/web/src/composants/SharePanel apps/web/src/composants/ShareCard apps/web/src/i18n apps/web/src/proxy.test.ts"`.
- [ ] `make coverage-diff BASE=feature/lieux-communautes` : 100 % du code modifié.
- [ ] `make check-generated` (aucun fichier généré modifié) ; `make migrations-check` : sans objet.
- [ ] e2e : `make e2e-fixtures`, puis, avec le jeton e2e du superviseur,
  `make e2e ARGS="tests/qr.spec.ts tests/partage.spec.ts tests/demo/c-share-panel.spec.ts tests/demo/c-share-card.spec.ts tests/liens.spec.ts"`.
- [ ] `make poids` vert, plafonds inchangés.
- [ ] Périmètre : `make devteam-perimetre LOT=7-partage PLAN=docs/superpowers/plans/lieux-communautes/7-partage.md BASE=origin/feature/lieux-communautes` ;
  attendu : « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
