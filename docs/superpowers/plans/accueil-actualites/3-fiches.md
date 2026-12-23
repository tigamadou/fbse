# Fiches introuvables, supprimées ou indisponibles — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : les réponses 404, 410 et 503 d'une fiche arrivent du serveur avec leur contenu et l'habillage, lisibles
sans JavaScript ; la technique est prouvée sur `/demo/fiche/<code>` et déclarée pour `/actualites` et
`/actualites/<slug>`.

**Architecture** : avant tout rendu, `src/proxy.ts` demande à l'API l'état des adresses déclarées dans
`src/fiches/registre.ts`. Contenu présent : requête inchangée. Sinon, **réécriture avec statut** : 404 vers une adresse
sans route (`global-not-found` rend le document), 410 vers `/lien-supprime`, 503 vers `/indisponible`. Le navigateur
garde l'adresse demandée. Aucune page n'appelle `notFound()` pour ces cas.

**Stack** : Next.js 16.5.3 (proxy sur Node, `globalNotFound`), React 19, Vitest, Playwright.

**Spec** : `docs/superpowers/specs/2026-12-23-2a-accueil-actualites.md` (§ 8, § 10 et § 14 « Organisation du
travail » ; elle fait autorité). Plan de la mission `accueil-actualites`, lot `3-fiches` sur 14.

## Exécution

- **Mission** : `accueil-actualites` · **Issue** : à créer
- **Branche** : `feature/accueil-actualites-3-fiches` · **Base** : `feature/accueil-actualites` · **Profil** : complet
- **Dépendances** : aucune.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne,
  Conventional Commits en français, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon,
  aucun commit sans demande explicite. Jamais de commit sur `develop`, `main` ou la branche de la mission, jamais de
  `--force`, jamais de `--no-verify`.

## Avancement

Statut : ✅ terminé · Prochaine tâche : aucune

- [x] **Tâche 1** Preuve : réécriture avec statut rendue par le serveur · `feature/accueil-actualites-3-fiches`
- [x] **Tâche 2** État lu dans l'API et registre des fiches
- [x] **Tâche 3** Démonstration branchée sur les liens `d` et tests navigateur
- [x] **Tâche 4** Points tranchés dans le README des specs
- [x] **Tâche 5** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours
de tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la prochaine
étape.

## Fichiers du lot (exclusifs)

- `apps/web/src/proxy.ts`
- `apps/web/src/proxy.test.ts`
- `apps/web/src/fiches/**` [nouveau]
- `apps/web/src/app/global-not-found*`
- `apps/web/next.config.ts`
- `apps/web/src/app/[langue]/(site)/lien-supprime/**`
- `apps/web/src/app/[langue]/(site)/indisponible/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/fiche/**` [nouveau]
- `apps/web/src/i18n/dictionnaires/erreurs.*`
- `apps/web/src/i18n/dictionnaires/liens.*`
- `apps/web/e2e/tests/fiches.spec.ts` [nouveau]
- `apps/web/e2e/tests/erreurs.spec.ts`
- `docs/superpowers/specs/README.md`
- `apps/web/src/app/[langue]/(site)/erreurs.test.tsx` (ajouter `await` devant `proxy`, rien d'autre)
- `apps/web/src/app/[langue]/(demo)/demo/erreur/page.test.tsx` (idem)
- `docs/superpowers/plans/accueil-actualites/3-fiches.md` (ce plan : Avancement)

`global-not-found*`, `next.config.ts`, `lien-supprime/**` et `liens.*` ne devraient pas changer : ils ne servent qu'en
cas de repli.

## Fichiers en lecture seule

- `apps/web/src/api/{client,liens}.ts`, `apps/web/src/composants/**` (`ErrorState`, `LangSwitch`, `SiteHeader`,
  `Demo`), `apps/web/src/i18n/{langues,dictionnaire,metadonnees}.ts`, `apps/web/src/config/site.ts`
- `apps/web/src/app/[langue]/layout.tsx`, `(site)/layout.tsx`, `(site)/erreurs.scss`, `(demo)/demo/layout.tsx`
- `apps/api/apps/liens/**` (démonstration : `d/otk3` publié, `d/prive` non publié, `d/retire` supprimé)
- `docker/Caddyfile`, `compose.apps.yml`, `apps/web/e2e/outils/**`, `apps/web/e2e/tests/liens.spec.ts`, `scripts/**`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue** (jamais de modification de ces fichiers depuis ce
lot).

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM ; l'API est remplacée dans Vitest par
  un vrai serveur HTTP local (modèle : `src/api/liens.test.ts`), jamais par un `fetch` simulé. Ne pas modifier le code
  de production pour faire passer un mauvais test (le signaler). 100 % du code modifié couvert. Ni `retry` ni attente
  fixe. Commandes par `make`.
- Aucun texte en dur dans un composant client ; FR et EN ; SCSS en BEM, valeurs issues des tokens.
- Contrat du § 14, à l'identique : « `fiches/registre.ts` déclare déjà `/actualites` et `/actualites/<slug>`. Le proxy
  lit l'état avant tout rendu : 404 → page introuvable, 410 → « Ce contenu n'existe plus », API injoignable → page
  indisponible, statut 503. Les pages n'ont donc à traiter que le contenu présent. » API :
  `GET /api/v1/etats/actualites` → 204 ; `GET /api/v1/etats/actualites/{slug}` → 204, 404 ou 410, sans corps (lot 6).

## Ce qui a été lu dans Next 16.5.3 (à confirmer par la tâche 1)

Chemins sous `node_modules/next/dist/` dans le conteneur `web`.

- `server/web/spec-extension/response.js` : `NextResponse.rewrite(url, { status, request: { headers } })` garde
  `status`.
- `server/lib/router-utils/resolve-routes.js` (vers la ligne 394) : `res.statusCode = middlewareRes.status` avant de
  suivre la réécriture ; `server/base-server.js` ne le remet pas à 200 sur ce chemin (`invokePath`).
- `server/app-render/app-render.js` : la page est rendue à partir de `req.url`, l'adresse **demandée**. `usePathname`
  devrait donc la rendre côté serveur, et FR / EN pointer au bon endroit. La documentation de `usePathname` ne
  l'affirme que pour le navigateur : **à vérifier** par le test des `href` FR / EN.
- `client/components/router-reducer/fetch-server-response.js` : une réponse non `ok` à une demande React provoque un
  chargement complet de la page. Une navigation côté client vers une fiche absente reste donc correcte.

## Points de revue

1. § 12 « 404 et 410 corrects, avec leur contenu visible sans JavaScript » : prouvé sur la démonstration.
2. § 12 « API arrêtée : réponses 200 et 503 » : ce lot livre le 503 de la liste et de l'article, habillage compris.
3. L'état est lu **après** la porte des démonstrations et la redirection `/fr`, **avant** la règle des extensions.
4. Aucun appel à l'API pour une adresse hors registre ; aucun slug mal formé n'atteint l'API.
5. `x-fbse-chemin` envoyé par un client est toujours effacé.
6. e2e et contrôle visuel des captures à 375, 768, 1024, 1440 et 1920 px.

---

### Tâche 1 : preuve de la réécriture avec statut

**Fichiers :**
- Créer : `apps/web/e2e/tests/fiches.spec.ts`, `apps/web/src/fiches/registre.ts`,
  `apps/web/src/app/[langue]/(site)/indisponible/{page.tsx,page.test.tsx}`,
  `apps/web/src/app/[langue]/(demo)/demo/fiche/[code]/page.tsx`
- Modifier : `apps/web/src/proxy.ts`, `apps/web/src/proxy.test.ts`, les deux tests hors § 14,
  `apps/web/src/i18n/dictionnaires/erreurs.{fr,en}.ts`

**Interfaces :**
- Produit (`fiches/registre.ts`) :
  ```ts
  export type Etat = 'present' | 'introuvable' | 'supprime' | 'indisponible';
  export type Cible = { api: string } | { etat: Etat };
  /** `chemin` sans préfixe de langue ; `null` : ce n'est pas une fiche. */
  export function cibleFiche(chemin: string): Cible | null;
  ```
- Produit (`proxy.ts`) : `export const ENTETE_CHEMIN = 'x-fbse-chemin'` ;
  `export async function proxy(request: NextRequest): Promise<NextResponse>`.

Réécritures (`langue` vient de `decomposer(pathname)`) ; `url.search` est conservé ; `ENTETE_LANGUE` est toujours posé :

| État | Cible | Statut |
|---|---|---|
| `introuvable` | `/<langue>/_fiche-introuvable` (aucune route : un dossier `_x` n'est jamais routé) | 404 |
| `supprime` | `/<langue>/lien-supprime` | 410 |
| `indisponible` | `/<langue>/indisponible`, avec `ENTETE_CHEMIN` = chemin sans langue + `url.search` | 503 |

`present` suit la règle actuelle (réécriture `/fr…` ou `next()`).

Dans cette tâche, `cibleFiche` ne reconnaît que `^/demo/fiche/([^/]+)$` et rend un état fixe : `zzzz` →
`introuvable`, `retire` → `supprime`, `panne` → `indisponible`, sinon `present`. La page de démonstration est
provisoire : `<main>` avec un `h1` « Fiche de démonstration ».

Page `/indisponible` (serveur, sous `(site)`, donc habillée) :
- `generateMetadata` : `{ title: '<titre> — FBSE', robots: { index: false, follow: false } }`, sans canonique.
- `<main className="l-section"><div className="l-container">` : `h1.p-erreur__titre` = `titre` (import
  `'../erreurs.scss'`), puis `ErrorState({ langue, chemin, parametres, titre: cause, explication })`.
- `chemin` et `parametres` viennent de `(await headers()).get(ENTETE_CHEMIN) ?? '/'`, découpé au premier `?` ;
  `parametres` garde les valeurs répétées (`URLSearchParams.getAll`).
- Langue inconnue : `notFound()`, comme `lien-supprime`.

Dictionnaire `erreurs`, nouvelle clé `indisponible` :

| Clé | fr | en |
|---|---|---|
| `titre` | Page momentanément indisponible | Page temporarily unavailable |
| `cause` | Impossible de charger ce contenu | This content could not be loaded |
| `explication` | Le service ne répond pas. Réessayez dans un instant. | The service is not responding. Please try again in a moment. |

- [ ] **Étape 1** : écrire `fiches.spec.ts`, bloc `test.use({ javaScriptEnabled: false })`. Pour chacun de
  `zzzz` (404, « Page introuvable »), `retire` (410, « Ce contenu n'existe plus ») et `panne` (503, « Page
  momentanément indisponible »), sous `/demo/fiche/<code>?a=1` et `/en/demo/fiche/<code>?a=1` (titres anglais) :
  - `test('<code> répond <statut> avec son contenu rendu par le serveur')` : statut ; `html[lang]` ; `h1` visible ;
    rôles `banner` et `contentinfo` visibles ; chemin de `page.url()` inchangé.
  - `test('FR / EN d’une fiche <statut> gardent l’adresse demandée')` : dans `contentinfo`, le lien
    `EN – English` a `href="/en/demo/fiche/<code>?a=1"` et `FR – Français` a `href="/demo/fiche/<code>?a=1"`.
- [ ] **Étape 2** : `make e2e ARGS="tests/fiches.spec.ts --project=375"` : échec attendu (pas de route).
- [ ] **Étape 3** : tests unitaires. `proxy.test.ts` : `passer` devient asynchrone (les attentes existantes sont
  inchangées) ; ajouter `test.each` « fiche %s : statut et cible » (statut, `x-middleware-rewrite`, FR et EN,
  `x-middleware-request-x-fbse-chemin` pour 503), `test('efface x-fbse-chemin envoyé par le client')`,
  `test('la porte des démonstrations passe avant les fiches')` (production : `/demo/fiche/retire` → 404 sans
  réécriture). Dans les deux tests hors § 14, ajouter seulement `async` / `await`. `indisponible/page.test.tsx`
  (`vi.mock('next/headers')` comme `global-not-found.test.tsx`) : `test.each` FR / EN « titre, cause et Réessayer »,
  `test('Réessayer garde l’adresse et les paramètres répétés')` (`/actualites?q=a&c=1&c=2`, en anglais préfixé `/en`),
  `test('sans en-tête, Réessayer mène à l’accueil')`, `test('n’est pas indexée')`, `test('langue inconnue : 404')`.
- [ ] **Étape 4** : implémenter, puis `make test-cible T="apps/web/src/proxy.test.ts apps/web/src/app apps/web/src/fiches"`
  (retirer `fiches` tant qu'il n'a pas de test), `make typecheck`,
  `make e2e ARGS="tests/fiches.spec.ts --project=375"` : tout vert. Commit
  `feat(web): rend les 404, 410 et 503 des fiches côté serveur`.

**Repli si la preuve échoue** (noter le constat dans l'issue avant d'en changer) :
- *Statut perdu ou contenu vide* : le proxy va chercher lui-même la page d'état
  (`fetch('http://127.0.0.1:' + (process.env.PORT ?? 3000) + '/<langue>/…')`, avec `ENTETE_CHEMIN` ; 404 :
  `/<langue>/_fiche-introuvable`) et répond `new NextResponse(corps, { status, headers: content-type })`, comme Caddy le
  fait pour les liens supprimés. Ces adresses ne sont pas des fiches : pas de boucle. **À vérifier** : le port du
  serveur en développement et sous `make poids` (3000 et 3001).
- *Statut bon mais `href` FR / EN sur l'adresse interne* : la correction passe par `LangSwitch`, hors lot. S'arrêter,
  `etat:bloque`, demander l'amendement.

---

### Tâche 2 : état lu dans l'API et registre des fiches

**Fichiers :**
- Créer : `apps/web/src/fiches/{etat.ts,etat.test.ts,registre.test.ts}`
- Modifier : `apps/web/src/fiches/registre.ts`, `apps/web/src/proxy.ts`, `apps/web/src/proxy.test.ts`

**Interfaces :**
- Consomme : `process.env.API_URL` ; `GET /api/v1/etats/…` (lot 6, pas encore livré : `fetch` direct, pas le client
  typé, dont le schéma ignore ces routes) ; `GET /api/v1/liens/d/{code}` (200, 404, 410).
- Produit : `export async function lireEtat(api: string, delai = 3000): Promise<Etat>` (`fiches/etat.ts`).
  2xx → `present` ; 404 → `introuvable` ; 410 → `supprime` ; tout autre statut (redirection comprise,
  `redirect: 'manual'`), erreur réseau ou délai → `indisponible`. `cache: 'no-store'`. `API_URL` absente : erreur
  levée, comme `api()`.

Registre (commentaire en tête : une spec qui livre une fiche ajoute son entrée ici, et sa route `etats` à l'API) :

| Chemin sans langue | Cible |
|---|---|
| `^/actualites$` | `{ api: '/api/v1/etats/actualites' }` |
| `^/actualites/([^/]+)$`, slug `^[A-Za-z0-9_-]{1,200}$` | `{ api: '/api/v1/etats/actualites/<slug>' }` |
| même motif, autre segment | `{ etat: 'introuvable' }` |
| `^/demo/fiche/panne$` | `{ etat: 'indisponible' }` (l'API ne peut pas être arrêtée depuis les tests navigateur) |
| `^/demo/fiche/([^/]+)$`, code `^[A-Za-z0-9-]{2,16}$` | `{ api: '/api/v1/liens/d/<code>' }` |
| même motif, autre segment | `{ etat: 'introuvable' }` |
| tout le reste, chemins plus profonds compris | `null` |

La table provisoire de la tâche 1 disparaît. Le proxy n'appelle `lireEtat` que si la cible a `api`.

- [ ] **Étape 1** : tests en échec.
  - `registre.test.ts` : `test.each` sur chaque ligne du tableau, dont `/actualites/é`, `/actualites/%2E%2E`,
    `/actualites/x.png`, `/actualites/a/b` → `null`, `/actualites-x` → `null`, `/contact` → `null`.
  - `etat.test.ts` (serveur HTTP local) : « 204 et 200 : présent », « 404 : introuvable », « 410 : supprimé »,
    `test.each([500, 502, 302, 401])` « indisponible », « API injoignable » (`http://127.0.0.1:1`), « délai dépassé »
    (`lireEtat(chemin, 100)` contre un serveur muet), « demande le chemin donné ».
  - `proxy.test.ts` (même serveur, `vi.stubEnv('API_URL', …)`) : `test.each` « `/actualites/x` et `/en/actualites/x` :
    réponse de l'API → statut et cible » (204, 404, 410, 500) ; « API injoignable : 503 pour la liste et l'article » ;
    « un article présent garde ses paramètres » ; « `/actualites/inconnu.png` absent répond 404 par la fiche » ;
    « `/fr/actualites/x` redirige sans appeler l'API » ; « aucune demande pour `/`, `/contact`, `/en/contact` ».
    Les tests de la tâche 1 sur `retire` et `zzzz` reçoivent leur statut du serveur local.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/fiches apps/web/src/proxy.test.ts apps/web/src/app"`,
  `make typecheck`, puis `make e2e-fixtures` et `make e2e ARGS="tests/fiches.spec.ts"` verts ; commit
  `feat(web): lit l'état des fiches dans l'API avant le rendu`.

---

### Tâche 3 : démonstration sur les liens `d` et tests navigateur

**Fichiers :**
- Créer : `apps/web/src/app/[langue]/(demo)/demo/fiche/[code]/page.test.tsx`
- Modifier : `…/demo/fiche/[code]/page.tsx`, `apps/web/e2e/tests/{fiches,erreurs}.spec.ts`

**Interfaces :**
- Consomme : `lireLien('d', code, langue)`, `PageDemo`, `Exemple`, la mise en page `(site)` appelée comme dans
  `demo/mesure/page.tsx`.
- Produit : `/demo/fiche/<code>` affiche `h1` « Fiche de démonstration » / « Demonstration record », puis le
  sur-titre et le titre du lien. Lecture autre que `ok` : `notFound()` (course rare entre le proxy et la page).
  Textes dans la page (composant serveur), comme `demo/mesure`.

- [ ] **Étape 1** : tests en échec.
  - `page.test.tsx` (serveur HTTP local) : `test.each` FR / EN « affiche titre et sur-titre du lien, habillée » ;
    « lien non lu : notFound » ; « langue inconnue : 404 » ; « titre et non-indexation » (`generateMetadata`,
    `chemin` = `/demo/fiche/<code>`, `indexer: false`).
  - `fiches.spec.ts`, ajouts (les cas utilisent `zzzz`, `prive`, `retire`, `panne`, `otk3`) :
    - sans JavaScript : « `otk3` répond 200 avec le titre du lien » ; « `prive` ne se distingue pas d'un code
      inconnu » (404, corps sans « Open National ») ; « Réessayer d'une fiche indisponible mène à la même adresse »
      (`href="/demo/fiche/panne?a=1"`).
    - avec JavaScript, pour les trois statuts : `test('<code> reste affiché après hydratation')` :
      `attendreHydratation` sur le lien de `main`, `h1` toujours visible, liens FR / EN inchangés, aucune erreur de
      console hors la ligne du statut lui-même (`404 (Not Found)`, `410 (Gone)`, `503 (Service Unavailable)`) ni
      `pageerror` ; `verifierAccessibilite` ; débordement horizontal nul ; capture
      `resultats/captures/fiche-<statut>-<largeur>.png`.
    - « HEAD donne 404, 410 et 503 » (`request.head`) : les robots d'aperçu.
  - `erreurs.spec.ts`, ajouts sans JavaScript : `/actualites/inconnu` et `/actualites/inconnu.png` → 404 habillée,
    « Page introuvable ».
- [ ] **Étape 2** : implémenter la page.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/app"`, `make e2e ARGS="tests/fiches.spec.ts"`,
  `make e2e ARGS="tests/erreurs.spec.ts"` verts aux cinq largeurs ; **regarder les captures** ; commit
  `feat(web): démontre les fiches absentes avec les liens d`.

---

### Tâche 4 : points tranchés dans le README des specs

**Fichiers :** `docs/superpowers/specs/README.md`

- [ ] Supprimer les points « Fiches introuvables » et « Erreur au rendu serveur » et écrire à leur place :
  - Fiches (2a à 4c) : le proxy lit l'état avant le rendu (`apps/web/src/fiches/registre.ts`) ; toute nouvelle fiche y
    déclare son entrée et fournit sa route `/api/v1/etats/…`. Ses pages ne traitent que le contenu présent.
  - Limite acceptée : une erreur imprévue pendant le rendu serveur (bogue, API qui tombe entre la lecture de l'état et
    celle de la page) répond encore 500 à corps vide sans JavaScript. À revoir avec la mise en production (spec 8).
- [ ] Dans le point « Adresse inconnue finissant par une extension », ajouter que les adresses de fiche ne sont pas
  concernées.
- [ ] Commit `docs: tranche les fiches introuvables`.

---

### Tâche 5 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src/fiches apps/web/src/proxy.test.ts apps/web/src/app"`.
- [ ] `make coverage-diff BASE=feature/accueil-actualites` : 100 % du code modifié.
- [ ] `make check-generated` et `make migrations-check` (rien de généré ni de migré attendu).
- [ ] `make e2e-fixtures` puis `make e2e` complet, avec le jeton e2e du superviseur (`liens.spec.ts` et
  `habillage.spec.ts` compris).
- [ ] `make poids` : le site compile pour la production et les plafonds tiennent.
- [ ] Panne réelle, sur la pile du lot seulement : `docker compose -p fbse-ag-3-fiches stop api`, puis
  `docker compose -p fbse-ag-3-fiches exec proxy wget -S -O - http://127.0.0.1/actualites` : la sortie montre
  `HTTP/1.1 503`. Relancer : `docker compose -p fbse-ag-3-fiches start api`.
- [ ] Périmètre : `make devteam-perimetre LOT=3-fiches PLAN=docs/superpowers/plans/accueil-actualites/3-fiches.md
  BASE=origin/feature/accueil-actualites` ; attendu : « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler
  (dont : la preuve porte sur le serveur de développement, le comportement compilé n'a pas de test).
