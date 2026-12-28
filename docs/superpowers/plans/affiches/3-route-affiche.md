# Lot 3 : adresse d'une affiche, plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : `GET /affiche/<préfixe>/<code>-<format>.pdf` sert le PDF d'un contenu publié, répond 404 sinon, dans la
langue demandée, et n'est jamais plus vieux que 5 minutes. Le QR lu dans le PDF mène à l'adresse complète du site.

**Architecture** : une route de Next (service `web`, hors `[langue]`) lit l'affiche dans l'API **à chaque demande**, puis
rend le PDF avec `rendre` (lot 2) à travers un cache en mémoire dont la clé contient toute la donnée lue. Un retrait ou un
changement se voit donc aussitôt côté serveur ; seul le navigateur garde le fichier, 5 minutes au plus. Un rendu unique par
clé et un nombre borné de rendus simultanés protègent la mémoire du service.

**Stack** : Next.js (gestionnaire de route, Node), `openapi-fetch`, Vitest, Playwright, `zxing-wasm`, `sharp`. Aucune
dépendance ajoutée par ce lot.

**Spec** : `docs/superpowers/specs/2026-12-28-7b-affiches.md` (§ 5, 6, 7 ; § 9 « Organisation du travail » fait autorité).
Plan de la mission `affiches`, lot `3-route-affiche`, 3e de 4 lots.

## Exécution

- **Mission** : `affiches` · **Issue** : à compléter au lancement
- **Branche** : `feature/affiches-3-route-affiche` · **Base** : `feature/affiches` · **Profil** : complet
- **Dépendances** (à fusionner avant) : `1-api-affiche`, `2-generateur`.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- Un commit par tâche (Conventional Commits en français, une ligne, sans trailer ni mention d'IA). Jamais de commit sur
  `develop`, `main` ou `feature/affiches`, ni `--force`, ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Lecture de l'affiche dans l'API et correspondance des types · `feature/affiches-3-route-affiche`
- [ ] **Tâche 2** Cache de 5 minutes et rendus simultanés bornés
- [ ] **Tâche 3** La route : adresse, en-têtes, 404 et 503
- [ ] **Tâche 4** QR lu dans le PDF, proxy et maintenance
- [ ] **Tâche 5** Bout en bout et contrôle visuel
- [ ] **Tâche 6** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher **seulement après tests verts** ; interruption : noter l'étape, les
fichiers touchés et la suite dans `> Reprise :`.

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Contrat : le « Contrat produit » du plan 1 fait foi (valeurs brutes, dates ISO, clés, ordre des lignes). Le lot 2 met en mots selon `affiche.langue` ; le lot 3 prouve la correspondance.
- Une `plateforme` vide n'est jamais envoyée ; sur autre chose qu'une communauté, ou pour un lien non contrôlé, 404. Langue inconnue : 400 de l'API.
- `rasteriser` est dans `src/affiche/rasteriser-test.ts` ; `serveur.test.ts` existe déjà.
- Livre `lireAffiche(prefixe, code, { langue, plateforme })` et le nom de fichier de chaque modèle, plateforme comprise. 404 et 503 en texte court ; `proxy.ts` inchangé.

## Fichiers du lot (exclusifs)

Globs du § 9. Aucun nouveau composant : la règle commune (4a, § 17) n'ajoute rien.

- `apps/web/src/app/affiche/**` [nouveau]
- `apps/web/src/affiche/**` (repris du lot 2, déjà fusionné)
- `apps/web/src/api/affiche*.ts` [nouveau]
- `apps/web/src/proxy*.ts`
- `apps/web/e2e/tests/affiche.spec.ts` [nouveau]
- `docs/superpowers/plans/affiches/3-route-affiche.md` (ce plan : Avancement)

## Fichiers en lecture seule

- `apps/api/**`, `apps/web/src/api/schema.d.ts`, les autres fichiers de `apps/web/src/api/`
- `apps/web/src/qr/**`, `apps/web/src/composants/**`, `apps/web/src/config/**`, `apps/web/src/fiches/**`,
  `apps/web/src/i18n/**`, `apps/web/src/styles/**`
- `apps/web/package.json`, `apps/web/package-lock.json`, `apps/web/next.config.ts`, `apps/web/vitest.config.ts`
- `apps/web/e2e/outils/**`, `apps/web/e2e/package.json`, les autres fichiers de `apps/web/e2e/tests/`
- `scripts/**`, `make/**`, `compose*.yml`, `docker/**`, `docs/affiches.md`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## À vérifier au lancement

Un nom différent s'adapte ; une capacité absente arrête la tâche et se signale.

- Lot 1 : `GET /api/v1/affiches/{prefixe}/{code}`, paramètres de requête `langue` et `plateforme` ; 200 ou 404.
- Lot 1 : schéma `components['schemas']['Affiche']` dans `schema.d.ts`.
- Lot 1 : `formats` vaut `['a4','a5']` (tournoi), `['a5']` (communauté, lieu), `['a4']` (team).
- Lot 1 : `lien.plateforme` porte la clé à deux lettres (`wa`…) ; `lien.prefixe` vaut `i` ou `t` selon les inscriptions.
- Lot 1 : un `i` et un `t` du même tournoi rendent la même réponse ; plateforme non contrôlée ou retirée : 404 ;
  `plateforme` sur un autre contenu qu'une communauté : ignorée ou 404, jamais une erreur 5xx.
- Lot 2 : `rendre(affiche: Affiche, format: 'a4' | 'a5', aujourdhui: string): Promise<Uint8Array>`, son chemin dans
  `src/affiche/`, et le chemin du type `Affiche`.
- Lot 2 : forme attendue de `aujourdhui` (supposée `AAAA-MM-JJ`, fuseau `Africa/Porto-Novo`).
- Lot 2 : `rendre` bâtit l'adresse du QR et le lien en clair avec `adresseComplete`
  (`composants/SharePanel/adresses.ts`, donc `SITE_URL`). Le § 9 ne dit pas d'où vient l'origine. Une autre source se
  corrige dans `src/affiche/**`.
- Lot 2 : une fonction de rastérisation d'un PDF, **appelable depuis Vitest dans le conteneur `web`** (supposée
  `rasteriser(pdf: Uint8Array, ppp: number): Promise<Buffer>`, PNG de la première page). Absente : la tâche 4 s'arrête.
- Lot 2 : le rendu fonctionne sous `next dev` sans toucher à `next.config.ts` (`serverExternalPackages`) ; les polices se
  lisent sans réseau.
- Lot 2 : existence d'un test interdisant le générateur et sa bibliothèque aux composants clients.
- 6a : `proxy.ts` ferme toute adresse hors `toujoursOuvert` ; `/affiche/` n'y figure pas. Cookie d'essai
  `fbse_essai=maintenance`, `oublierSite()` et fausse route `/api/v1/site` dans `proxy.test.ts`.
- Démonstration : codes à employer en e2e (tournoi à inscriptions ouvertes, tournoi clos, annulé, terminé, brouillon,
  communauté à lien contrôlé et à lien non contrôlé, lieu, team).

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base, de l'ORM ni de `fetch` (fausse API `node:http`,
  comme `api/liens.test.ts`). Ne jamais modifier le code de production pour faire passer un mauvais test. 100 % du code
  modifié. Ni `retry` ni attente fixe (horloge injectée ou fictive). `make` seulement.
- Aucune page HTML ni JavaScript de plus ; la bibliothèque PDF reste côté serveur ; plafonds de poids inchangés.
- Aucune donnée personnelle dans un nom de fichier, une erreur ou un journal. Dépôt public : aucune donnée réelle.
- Aucun texte FR / EN écrit en dur : les refus reprennent les titres de `i18n/dictionnaires/erreurs.*`.

## Points de revue

1. **Retrait** : contenu annulé, terminé, dépublié ou lien retiré : 404 dès la demande suivante, même si le PDF est en
   mémoire. Aucun `stale-while-revalidate`, aucun fichier servi quand l'API est en panne.
2. **Âge** : mémoire du serveur et cache du navigateur ne s'additionnent pas, la donnée étant relue à chaque demande.
3. **Mémoire** : cache borné en nombre, rendus simultanés et file bornés, aucun échec gardé, aucune promesse oubliée.
4. **Adresse** : `..`, barre encodée, préfixe de deux lettres, code de 1 ou 17 caractères, format inconnu : 404 **sans
   appel à l'API**. Code contenant `-a4` : seul le dernier suffixe est le format.
5. **QR imprimé** : origine = `SITE_URL`, jamais l'en-tête `Host` ni l'URL de la requête ; jamais le lien du groupe.
6. **Nom de fichier** tiré de la réponse de l'API, jamais de l'adresse demandée.
7. **Indexation et maintenance** : `noindex` sur toutes les réponses ; 503 du site en maintenance.

Critères du § 7 couverts : QR lu à 150 ppp en noir strict ; inscriptions ouvertes puis closes ; lien retiré 404 ;
poids inchangé ; 100 % du code modifié. La comparaison aux captures (lot 2), le panneau et les preuves restantes (lot 4)
et l'essai sur papier (porteur) sont hors du lot.

---

### Tâche 1 : lecture de l'affiche et correspondance des types

**Fichiers :** créer `apps/web/src/api/affiche.ts`, `affiche.test.ts`.

**Interfaces :**
- Consomme : `api()` (`api/client.ts`), route et schéma du lot 1, type `Affiche` du lot 2.
- Produit :

```ts
export type LectureAffiche = { etat: 'ok'; affiche: Affiche } | { etat: 'introuvable' | 'indisponible' };
export function lireAffiche(prefixe: string, code: string,
  options: { langue: Langue; plateforme: string | null }): Promise<LectureAffiche>;
```

`Affiche` est le type de `src/affiche/**`, non une copie. Formes vérifiées avant l'appel, comme `bienForme` de
`liens.ts` : préfixe `^[A-Za-z]$`, code `^[A-Za-z0-9-]{2,16}$`, plateforme `null` ou `^[A-Za-z]{2}$`. Délai de 3 s.
404 → `introuvable` ; tout autre statut, erreur ou délai → `indisponible`.

- [ ] **Étape 1** : tests, vus en échec. « demande la bonne adresse avec langue et plateforme » ; « sans plateforme, le
  paramètre est absent » ; « 200 rend l'affiche » ; « 404 introuvable » ; « 500, 400, corps vide, API muette :
  indisponible » ; « formes refusées : aucun appel ». Types (`expectTypeOf`, vérifiés par `make typecheck`) :
  `components['schemas']['Affiche']` est affectable à `Affiche`, et leurs clés sont identiques, aussi pour `lien`.
  La lecture rend la donnée sans conversion forcée (`as` interdit). Un écart de type se signale au lot 1 ou se corrige
  dans `src/affiche/**`.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/api"`, `make typecheck` ; commit
  `feat(web): lit les données d'une affiche dans l'API`.

### Tâche 2 : cache et rendus simultanés

**Fichiers :** créer `apps/web/src/affiche/cache.ts`, `cache.test.ts`.

**Interfaces :**
- Consomme : `rendre`, `adresseSite()` (`config/site.ts`).
- Produit :

```ts
export const DUREE_MS = 300_000, ENTREES_MAX = 32, RENDUS_MAX = 2, FILE_MAX = 20;
export class Saturation extends Error {}
export function creerCache(o: { rendre: typeof rendre; maintenant: () => number }):
  (affiche: Affiche, format: 'a4' | 'a5', aujourdhui: string) => Promise<Uint8Array>;
export const rendreEnCache: ReturnType<typeof creerCache>;
```

Décisions :
- Clé : `JSON.stringify([affiche, format, aujourdhui, adresseSite()])`. Langue, plateforme, préfixe, `maj` et date
  sont ainsi couverts.
- On garde la **promesse** : des demandes simultanées de la même clé ne font qu'un rendu.
- Au plus `RENDUS_MAX` rendus à la fois, les suivants attendent leur tour ; au-delà de `FILE_MAX` en attente :
  `Saturation`. La place est rendue aussi en cas d'échec.
- Entrée périmée après `DUREE_MS` depuis le rendu ; au-delà de `ENTREES_MAX`, la plus ancienne sort (moins de 10 Mo au
  total, à 300 Ko par fichier). Un rejet retire l'entrée.

- [ ] **Étape 1** : tests avec un `rendre` factice injecté (promesses résolues à la main, horloge injectée), vus en
  échec : « deux demandes simultanées, un rendu » ; « même clé avant 5 min : pas de rendu ; à 5 min : rendu » ; « titre,
  format, date ou origine changés : nouveau rendu » ; « jamais plus de 2 rendus à la fois » ; « la 23e clé en attente
  lève Saturation » ; « un échec libère la place et n'est pas gardé » ; « 33 clés : la première est oubliée ».
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : tests verts ; commit `feat(web): garde les affiches cinq minutes et borne les rendus`.

### Tâche 3 : la route

**Fichiers :** créer `apps/web/src/app/affiche/[prefixe]/[fichier]/route.ts`, `route.test.ts`.

**Interfaces :**
- Consomme : `lireAffiche`, `rendreEnCache`, `Saturation`, `choisir` et `erreurs.{fr,en}`.
- Produit : l'adresse que le lot 4 écrit dans le panneau Partager :
  `/affiche/<préfixe>/<code>-<a4|a5>.pdf[?plateforme=<xx>][&langue=en]`.

Décisions :
- Code et format dans **un seul segment** : `^([A-Za-z0-9-]{2,16})-(a4|a5)\.pdf$`.
- `langue` absente ou inconnue : `fr`. `plateforme` vide : absente.
- `format` absent de `affiche.formats` : 404.
- `aujourdhui` calculé dans le fuseau `Africa/Porto-Novo`.
- 200 : `Content-Type: application/pdf`, `Content-Length`,
  `Content-Disposition: attachment; filename="fbse-<modele>-<code>[-<plateforme>]-<format>.pdf"` (en minuscules, code et
  plateforme pris dans `affiche.lien`), `Cache-Control: public, max-age=300`.
- Toutes les réponses : `X-Robots-Tag: noindex`, `X-Content-Type-Options: nosniff`.
- Refus, comme les téléchargements de QR (`app/qr/fichier.ts`) : `text/plain; charset=utf-8`, `Content-Language`,
  `Cache-Control: no-store`, titre traduit seul. Introuvable : 404 (`erreurs.introuvable.titre`). API en panne,
  `Saturation` ou échec du rendu : 503 (`erreurs.indisponible.titre`), avec `Retry-After: 5`. Un échec du rendu est
  journalisé avec préfixe et code.

- [ ] **Étape 1** : tests (fausse API, `SITE_URL=https://fbse.bj`, rendu réel), vus en échec : « PDF : %PDF, en-têtes,
  moins de 300 Ko » ; « nom `fbse-tournoi-otk3-a4.pdf`, aussi demandé en `T/OTK3` » ; « nom d'une communauté avec
  plateforme » ; « `i` et `t` : mêmes octets » ; table des formes refusées (dont `otk3.pdf`, `otk3-a3.pdf`,
  `otk3-a4.png`, `a-a4.pdf`, préfixe `tt`) : 404 sans appel ; « `abc-a4-a5.pdf` lit le code `abc-a4` » ; « format sans
  modèle : 404 » ; « 404 en français, en anglais, langue inconnue en français » ; « PDF servi puis API 404 : 404 » ;
  « PDF servi puis API en panne : 503, aucun fichier » ; « aucun nom de contenu dans un refus ».
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/app/affiche"` ; commit
  `feat(web): sert les affiches en PDF à leur adresse`.

### Tâche 4 : QR lu dans le PDF, proxy et maintenance

**Fichiers :** créer `apps/web/src/app/affiche/[prefixe]/[fichier]/qr.test.ts` ; modifier `apps/web/src/proxy.test.ts` ;
créer `apps/web/src/affiche/serveur.test.ts` seulement si le lot 2 n'en a pas ; `proxy.ts` seulement si un test l'exige.

**Interfaces :** consomme `GET` de la route, `rasteriser` (lot 2), `lireQr` (`qr/decoder-test.ts`), `sharp`.

Chaque PDF passe par la route, est rastérisé à **150 ppp**, puis `sharp(png).threshold(128)`, puis lu.

- [ ] **Étape 1** : tests du QR, pour chaque modèle et chaque format : le texte lu est l'adresse complète et la
  correction `H`. Cas : tournoi ouvert `https://fbse.bj/i/<code>` ; clos `https://fbse.bj/t/<code>` ; communauté fiche
  `/k/<code>` et groupe `/k/<code>/wa` ; lieu `/l/<code>` ; team `/e/<code>`. Puis « inscriptions closes après un premier
  fichier : le suivant mène à `t` » ; « l'en-tête `Host` de la requête ne change pas le QR » ; « titre de 120 caractères
  avec `ɖ` et `ɔ` : QR lu, fichier sous 300 Ko ».
- [ ] **Étape 2** : tests du proxy : « laisse passer `/affiche/t/otk3-a4.pdf?langue=en` » ; « en maintenance : 503, avec
  `Retry-After` » ; « `/en/affiche/…` passe sans réécriture : sans route, le site répond sa 404 en anglais ». Ces tests peuvent être verts d'emblée : ils figent le comportement, sans changer `proxy.ts`.
- [ ] **Étape 3** : garde « aucun composant client n'importe `@/affiche` ni la bibliothèque PDF » (modèle :
  `qr/serveur.test.ts`).
- [ ] **Étape 4** : tests verts ; commit `test(web): lit le QR des affiches et ferme leur adresse en maintenance`.

### Tâche 5 : bout en bout et contrôle visuel

**Fichiers :** créer `apps/web/e2e/tests/affiche.spec.ts`.

Lecture seule des données de démonstration, aucun réglage écrit. La lecture du QR dans le PDF reste en Vitest (tâche 4) :
l'image e2e n'a pas de rastériseur.

- [ ] **Étape 1** : écrire les tests :
  - « chaque modèle et format, FR et EN : 200, `application/pdf`, nom, `max-age=300`, `noindex`, moins de 300 Ko » ;
  - « moins de 2 s », mesuré sur un fichier jamais demandé, après une première demande qui a compilé la route ;
  - « annulé, terminé, brouillon, code inconnu, lien non contrôlé, format sans modèle : 404 dans la langue, `no-store` » ;
  - « avec `fbse_essai=maintenance` : 503 » ;
  - « sans JavaScript, ouvrir l'adresse déclenche le téléchargement ».
- [ ] **Étape 2** : écrire les PDF de la démonstration dans `resultats/captures/` (un seul projet de largeur) et les
  ouvrir : marges, QR entier, date, caractères, aucun trou. Comparer aux écrans 37a à 37e. Capturer le refus 404 FR et EN
  à 375, 768, 1024, 1440 et 1920 px : lisible, aucun débordement.
- [ ] **Étape 3** : `make e2e-fixtures`, `make e2e ARGS="tests/affiche.spec.ts"` verts ; commit
  `test(web): parcourt l'adresse des affiches`.

---

### Tâche 6 : vérification du lot

**Fichiers :** aucun nouveau (corrections dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src/affiche apps/web/src/api apps/web/src/app/affiche apps/web/src/proxy.test.ts"`.
- [ ] `make coverage-diff BASE=feature/affiches` : 100 % du code modifié (après les tests ciblés, jamais en même temps).
- [ ] `make check-generated` : sans écart ; `make migrations-check` : sans objet.
- [ ] `make e2e-fixtures`, `make e2e` en entier (jeton e2e du superviseur), `make poids` sans hausse.
- [ ] `make devteam-perimetre LOT=3-route-affiche PLAN=docs/superpowers/plans/affiches/3-route-affiche.md
  BASE=origin/feature/affiches` : « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
