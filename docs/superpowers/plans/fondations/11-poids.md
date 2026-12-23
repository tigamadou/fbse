# Contrôle du poids des pages : plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : `make poids` mesure le site compilé pour la production et échoue quand une page dépasse ses plafonds, sur
la machine comme dans la CI, sous `ci-ok`.

**Architecture** : `scripts/poids.sh` lance `next build` puis `next start` dans un conteneur jetable du service `web`
(son `.next` est un volume anonyme neuf), mesure les pages avec le Chromium du service `e2e`, puis rend le verdict avec
`scripts/poids-verdict.py` dans l'image `fbse-outils`. Aucun Dockerfile ni fichier Compose n'est modifié.

**Stack** : bash, bats, Python 3.14 (bibliothèque standard), Playwright 1.66.1 (protocole CDP), Next.js 16.

**Spec** : `docs/superpowers/specs/2026-12-23-1-fondations.md` §§ 9, 10, 11 et 13 (elle fait autorité). Plan de la
mission `fondations`, lot `11-poids`, onzième de 11.

## Exécution

- **Mission** : `fondations` · **Issue** : à créer
- **Branche** : `feature/fondations-11-poids` · **Base** : `feature/fondations` · **Profil** : complet
- **Dépendances** : `2-habillage`, `5-formulaires`, `9-partage` (et, par eux, 1, 6, 7, 8) fusionnés dans la base.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne, Conventional
  Commits en français, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon, aucun commit sans
  demande explicite. Jamais de commit sur `develop` ni sur une branche protégée, jamais de `--force` ni de `--no-verify`.

## Avancement

Statut : ✅ terminé (job « poids » à lire sur la PR)

- [x] **Tâche 1** Plafonds et verdict · `feature/fondations-11-poids`
- [x] **Tâche 2** Page `/demo/mesure`
- [x] **Tâche 3** Mesure du site compilé et `make poids`
- [x] **Tâche 4** CI et documentation des commandes
- [x] **Tâche 5** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours
de tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la suite.

## Fichiers du lot (exclusifs)

- `apps/web/poids/**` [nouveau] (un fichier JSON par page mesurée)
- `apps/web/src/app/[langue]/(demo)/demo/mesure/**` [nouveau]
- `apps/web/e2e/tests/demo/mesure.spec.ts` [nouveau]
- `make/standard.mk`
- `.github/workflows/ci.yml`
- `CLAUDE.md`
- `.claude/devteam.projet.md`
- `scripts/poids*` [nouveau]
- `scripts/tests/poids*` [nouveau]
- `docs/superpowers/plans/fondations/11-poids.md` (ce plan : Avancement)

## Fichiers en lecture seule

- `apps/web/src/app/[langue]/(site)/layout.tsx` (lot 2), `apps/web/src/composants/{SiteHeader,SiteFooter}/**`
- `apps/web/src/composants/{Field,Form,SharePanel}/**`, `apps/web/src/app/[langue]/(demo)/demo/composants/c-form/**`
- `apps/web/src/{i18n,config,styles,api}/**`, `apps/web/next.config.ts`, `apps/web/package.json`
- `apps/web/e2e/**`, `docker/**`, `compose.*.yml`, `scripts/tests/{aides.bash,fakes/**}`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM. Ne jamais modifier le code de
  production pour faire passer un test. 100 % du code modifié couvert. Ni `retry`, ni attente fixe.
- Sur la machine : `docker`, `make`, `git`, `gh` seulement.
- Aucun Dockerfile ni fichier Compose modifié. Si une étape l'exige : arrêt, issue `etat:bloque`.
- **Plafonds du § 10, repris tels quels ; un dépassement se corrige, relever un plafond demande l'accord du porteur.**
  Un dépassement constaté dans le code d'un autre lot se signale dans l'issue, avec la sortie de `make poids`.
- 1 Ko = 1 000 octets (les cinq graisses permises font 169 772 octets, les « 170 Ko » de la spec).

## Points de revue

1. § 11 : « `make poids` passe et échoue quand un plafond est dépassé » (tests bats **et** preuve réelle, tâche 5),
   « `ci-ok` vert », « `/demo/…` répond 404 en production » (la page de mesure est sous la porte commune).
2. La mesure ne peut pas réussir à vide : page en 404 ou en erreur, mesure sans document ou dossier sans page échouent.
3. Le `.next` du serveur de développement n'est pas touché ; aucun conteneur `fbse-poids-*` ne reste, même après échec.
4. La page mesurée porte l'en-tête, le pied de page, le formulaire et le panneau Partager (sinon le poids est minoré).
5. `/demo/mesure` a son test navigateur et un contrôle visuel à 375, 768, 1024, 1440 et 1920 px (tâche 2).

---

### Tâche 1 : plafonds et verdict

**Fichiers :**
- Créer : `scripts/poids-plafonds.json`, `scripts/poids-verdict.py`
- Test : `scripts/tests/poids.bats`, `scripts/tests/poids-plafonds-nuls.json`

**Interfaces :**
- Produit : `python3 scripts/poids-verdict.py <plafonds.json>`, mesures lues sur l'entrée standard. Sorties : 0 tout
  passe, 1 dépassement ou page invalide, 2 entrée ou configuration invalide.
- Format des mesures (produit par la tâche 3) :

```json
{"pages": [{"nom": "demo-mesure", "chemin": "/demo/mesure", "type": "standard", "statut": 200,
  "ressources": [{"url": "http://x/_next/a.js", "genre": "Script", "mime": "application/javascript", "octets": 1234}]}]}
```

`scripts/poids-plafonds.json`, en Ko :

```json
{
  "standard": { "javascript": 200, "polices": 175, "total": 405 },
  "accueil": { "javascript": 230, "polices": 175, "total": 435 },
  "inscription-qr": { "javascript": 0, "polices": 0, "total": 30 }
}
```

`poids-plafonds-nuls.json` : mêmes trois types, toutes les valeurs à 0.

**Règles de comptage :**
- `javascript` : `genre == "Script"` ou `mime` contenant `javascript`.
- `polices` : `genre == "Font"` ou `mime` commençant par `font/`.
- `total` : tout sauf les images (`genre == "Image"` ou `mime` commençant par `image/`, SVG et favicon compris).
- Fichiers `Rajdhani-<graisse>-ext…woff2` (motif `Rajdhani-\d{3}-ext[^/]*\.woff2`) : exclus de `polices` et de `total`,
  listés « hors plafond ».
- Dépassement : `octets > plafond × 1000` (l'égalité passe).

**Sortie :** une ligne par page réussie
`OK /demo/mesure (standard) : JavaScript 180,1/200 Ko · polices 125,0/175 Ko · total 340,2/405 Ko`. Par catégorie
dépassée : `DÉPASSEMENT /demo/mesure (standard) : JavaScript 212,4 Ko pour 200 Ko (+12,4 Ko)`, puis les cinq plus gros
fichiers de la catégorie (chemin et Ko), puis une seule fois à la fin : « Un dépassement se corrige ; relever un plafond
demande l'accord du porteur. » Toutes les pages et catégories sont évaluées avant de sortir.

- [ ] **Étape 1** : écrire les tests (le `setup` du fichier est propre à `poids`, sans `aides.bash::preparer`), les voir
  échouer par `make scripts-test`.

| Test | Assertions |
|---|---|
| `une page pile au plafond passe` | 200000 octets de script, plafonds réels : statut 0, sortie `OK` |
| `un octet de JavaScript en trop fait échouer` | 200001 : statut 1, `DÉPASSEMENT`, chemin, `JavaScript`, URL du fichier, phrase du porteur |
| `les polices au-delà de 175 Ko font échouer` | statut 1, `polices` |
| `le total au-delà de 405 Ko fait échouer, chaque type restant sous son plafond` | statut 1, `total`, pas de `DÉPASSEMENT` sur JavaScript |
| `les images ne comptent pas` | 900 Ko d'`image/jpeg` et de `image/svg+xml` : statut 0 |
| `les fichiers Rajdhani ext ne comptent pas` | 170 Ko de polices permises + 39 Ko d'ext : statut 0, `hors plafond` |
| `l'accueil a ses propres plafonds` | 220 Ko de script : type `accueil` statut 0, type `standard` statut 1 |
| `toutes les pages sont jugées` | deux pages en dépassement : les deux chemins dans la sortie |
| `une page qui ne répond pas 200 échoue` | `statut` 404, poids minime : statut 1, message avec `404` |
| `une page sans document mesuré échoue` | `ressources` vide : statut 1 |
| `un type inconnu ou aucune page : configuration refusée` | statut 2, le type nommé dans le premier cas |

- [ ] **Étape 2** : écrire `poids-verdict.py` et les deux fichiers de plafonds.
- [ ] **Étape 3** : `make scripts-test` et `make lint` verts ; cocher l'Avancement ; commit
  `feat: ajoute les plafonds de poids et leur verdict`.

---

### Tâche 2 : page `/demo/mesure`

**Fichiers :**
- Créer : `apps/web/src/app/[langue]/(demo)/demo/mesure/page.tsx` (et son `mesure.scss` seulement si une mise en page
  propre est nécessaire, en BEM, `p-mesure`)
- Test : `apps/web/src/app/[langue]/(demo)/demo/mesure/page.test.tsx`

**Interfaces :**
- Consomme : `choisir`, `metadonnees({ langue, chemin: '/demo/mesure', titre, indexer: false })`,
  `PageDemo({ titre, langue, children })`, `SharePanel({ lien, langue })`, `LienCourt` de `@/api/liens`, la mise en page
  `(site)/layout.tsx` (import `../../../(site)/layout`, qui apporte l'en-tête et le pied de page sans deviner leurs
  propriétés), le formulaire de démonstration de `c-form`.
- Produit : la route `/demo/mesure` (et `/en/demo/mesure`), rendue **sans API**.

**Ce que la page contient, dans la mise en page du site** : un titre `choisir(langue, { fr: 'Mesure du poids', en:
'Page weight' })` (pas de fichier de dictionnaire : le lot n'en a pas) ; le formulaire de démonstration de `c-form`,
avec ses champs, tel que le lot 5 l'a livré (importer `FormulaireDemo({ langue, textes })` de `demo/composants/c-form/`, plan 5, tâche 6) ; un `SharePanel`
alimenté par un lien **constant**, sans appel à `lireLien` :
`prefixe: 'd'`, `code: 'otk3'`, `page: '/demo/composants'`, `titre` et `surtitre` repris de la démonstration `/d/otk3`
du lot 7. `adresse_courte` = `adresseSite() + '/d/otk3'` (schéma compris, § 13) ; `langue` = celle de la page.

`PageDemo` pose le seul `<main>`, la mise en page `(site)` l'en-tête et le pied de page (§ 13).

- [ ] **Étape 1** : écrire `page.test.tsx` (`renderToStaticMarkup`, comme `src/app/page.test.tsx` avant son déplacement
  par le socle), le voir échouer. Si un composant client de l'habillage lit le routeur, simuler `next/navigation` avec
  `vi.mock` (`usePathname` → `/demo/mesure`).
  - `réunit l'habillage, le formulaire et le partage` : le HTML contient `c-site-header`, `c-site-footer`, `<form`, et
    un lien dont le `href` finit par `/qr/d/otk3` (repli sans JavaScript du § 8).
  - `n'appelle pas l'API` : `vi.spyOn(globalThis, 'fetch')` qui rejette ; la page se rend et `fetch` n'est pas appelé.
  - `n'est pas indexée et suit la langue` : `generateMetadata` avec `en` donne `robots.index === false` (forme exacte à
    vérifier dans `i18n/metadonnees.ts`) et le rendu contient `Page weight`.
- [ ] **Étape 2** : écrire la page. `params` est une `Promise<{ langue: string }>` (à vérifier sur les pages du socle).
- [ ] **Étape 3** : `mesure.spec.ts`, en FR et EN : statut 200, un seul `<main>`, `verifierAccessibilite`, aucun débordement
  horizontal, capture `resultats/captures/mesure-<langue>-<largeur>.png` (`verifierDemo` ne vise que `demo/composants/`).
- [ ] **Étape 4** : `make test-cible T="apps/web/src/app/[langue]/(demo)/demo/mesure"`, `make typecheck`, `make lint` et
  `make e2e ARGS="tests/demo/mesure.spec.ts"` (jeton e2e) verts ; captures regardées aux cinq largeurs ; cocher ; commit
  `feat: ajoute la page de mesure du poids`.

---

### Tâche 3 : mesure du site compilé et `make poids`

**Fichiers :**
- Créer : `scripts/poids.sh` (exécutable), `scripts/poids-mesure.mjs`, `apps/web/poids/accueil.json`,
  `apps/web/poids/demo-mesure.json`
- Modifier : `make/standard.mk`
- Test : `scripts/tests/poids.bats`

**Interfaces :**
- Consomme : `poids-verdict.py`, la route `/demo/mesure`, les variables `COMPOSE` et `AGENT_LOT`.
- Produit : `make poids [PLAFONDS=<fichier>]`. Un fichier par page : `{ "chemin": "/", "type": "accueil" }` et
  `{ "chemin": "/demo/mesure", "type": "standard" }` ; le nom du fichier est le `nom` de la page. **Livrer une page =
  ajouter son fichier.**

Dans `make/standard.mk` (ajouter `poids` à `.PHONY`) :

```make
poids: outils ## Poids des pages sur le site compilé pour la production : make poids
	@COMPOSE="$(COMPOSE)" PLAFONDS="$(PLAFONDS)" scripts/poids.sh
```

**`scripts/poids.sh`** (`set -euo pipefail`, `cd` à la racine, `PLAFONDS` par défaut `scripts/poids-plafonds.json`,
chemin relatif au dépôt), dans cet ordre :

1. `nom="fbse-poids-${AGENT_LOT:-principal}"` ; `$COMPOSE build web e2e >&2` (image à jour après un changement de
   dépendances) ; `docker rm -f -v "$nom"` d'un reliquat ; `trap` de sortie qui refait `docker rm -f -v "$nom"` et
   efface le fichier temporaire.
2. `$COMPOSE run -d --no-deps --name "$nom" -e FBSE_ENV=local -e SITE_URL=http://localhost:3400 web sh -c
   "npx next build && exec npx next start --hostname 0.0.0.0 --port 3000"`.
3. Attendre que le serveur réponde : boucle bornée (180 s) sur `docker exec "$nom" node -e "fetch(…127.0.0.1:3000…)"`
   (toute réponse HTTP vaut prêt ; pause d'une seconde entre deux essais : condition d'arrêt, pas une attente fixe). Si
   `docker inspect -f '{{.State.Running}}' "$nom"` ne vaut plus `true`, ou au bout du délai : `docker logs "$nom" >&2`,
   sortie 1.
4. `$COMPOSE run --rm -T --no-deps -v "$PWD/scripts:/poids:ro" -v "$PWD/apps/web/poids:/pages:ro" e2e node
   /poids/poids-mesure.mjs "http://$nom:3000" /pages > "$mesures"`.
5. `docker run --rm -i -v "$PWD:/depot:ro" -w /depot fbse-outils python3 scripts/poids-verdict.py "$PLAFONDS" <
   "$mesures"` ; son code de sortie est celui du script.

**`scripts/poids-mesure.mjs <adresse> <dossier>`** :
- Playwright n'est pas résoluble depuis `/poids` : `createRequire('/e2e/package.json')('@playwright/test').chromium`.
- Pages : les `*.json` du dossier, triés ; aucun → sortie 2.
- Par page, un contexte neuf (cache vide), `viewport` 375 × 812, `locale: 'fr-FR'`, `serviceWorkers: 'block'`.
- Tailles par CDP (`context.newCDPSession(page)`, `Network.enable`) : `requestWillBeSent` et `responseReceived` donnent
  `url`, `type` (→ `genre`) et `mimeType` (→ `mime`), `loadingFinished.encodedDataLength` donne `octets` : taille
  réellement transférée, compressée (`next start` compresse en gzip), en-têtes compris. URL `data:` ignorées. Un
  `loadingFailed` non annulé (`canceled` faux) fait sortir en 1 avec l'URL.
- Premier chargement : `goto(adresse + chemin, { waitUntil: 'networkidle' })`, puis `document.fonts.ready`. Les
  préchargements de liens faits avant le repos du réseau comptent. `statut` = statut de la réponse du document.
- Écrit sur la sortie standard uniquement le JSON de la tâche 1.

- [ ] **Étape 1** : ajouter à `poids.bats` des tests de `poids.sh` avec un faux `docker` écrit par le test dans
  `$BATS_TEST_TMPDIR` (il journalise chaque appel, répond `true` à `inspect`, et son `run` de `fbse-outils` sort avec
  `$FAUX_VERDICT`). Les voir échouer.

| Test | Assertions |
|---|---|
| `compile et sert dans un conteneur jetable, supprimé à la fin` | statut 0 ; appels `next build`, `next start`, `FBSE_ENV=local`, `rm -f -v fbse-poids-principal` ; aucun `exec web`, `up` ni `down` |
| `un lot a son propre conteneur` | `AGENT_LOT=11-poids` : `fbse-poids-11-poids` |
| `un verdict en échec fait échouer et supprime le conteneur` | `FAUX_VERDICT=1` : statut 1, dernier appel `rm -f -v` |
| `un serveur arrêté échoue avec ses journaux, sans mesurer` | `inspect` répond `false`, `exec` échoue : statut 1, appel `logs`, aucun `poids-mesure.mjs` |
| `PLAFONDS choisit le fichier de plafonds` | le chemin donné figure dans l'appel du verdict |

- [ ] **Étape 2** : écrire `poids.sh`, `poids-mesure.mjs`, les deux fichiers de page et la cible.
- [ ] **Étape 3** : `make scripts-test`, puis `make poids`. Attendu : deux lignes `OK`, environ une minute hors première
  construction des images. Contrôler la sortie : JavaScript non nul et du même ordre que les 176 Ko du § 10 (des valeurs
  plusieurs fois supérieures signaleraient des tailles décompressées ou un serveur de développement), polices non
  nulles. Si une page dépasse : ne rien relever, signaler.
- [ ] **Étape 4** : isolation, pile du lot lancée (`make up`). Relever avec `docker inspect -f '{{range
  .Mounts}}{{if eq .Destination "/app/.next"}}{{.Name}}{{end}}{{end}}'` le volume du service `web`, et le comparer
  pendant un `make poids` à celui de `fbse-poids-11-poids` : ils **doivent différer** (hypothèse à vérifier : `compose
  run` ne reprend pas les volumes anonymes du service). Après la mesure, `make ps` montre tout sain et l'accueil du lot
  répond. S'ils sont identiques, donner explicitement un volume neuf au `run` (`-v /app/.next`) et revérifier.
- [ ] **Étape 5** : depuis le worktree d'intégration ou le dépôt principal, rien de plus à faire : la cible suit
  `COMPOSE`. `make lint` vert ; cocher ; commit `feat: ajoute make poids`.

`next build` écrit `next-env.d.ts` et `tsconfig.tsbuildinfo` dans le dossier monté (ignorés par git) : vérifier que
`git status` reste propre, `tsconfig.json` compris ; sinon le signaler.

---

### Tâche 4 : CI et documentation des commandes

**Fichiers :**
- Modifier : `.github/workflows/ci.yml`, `CLAUDE.md`, `.claude/devteam.projet.md`

**Interfaces :** consomme `make poids` ; produit le job `poids`, couvert par `ci-ok`.

- [ ] **Étape 1** : dans `ci.yml`, ajouter `- poids` à `jobs.make.strategy.matrix.cible`. Rien d'autre : `ci-ok` dépend
  déjà de `make`, et le saut « documentation seule » s'applique.
- [ ] **Étape 2** : `CLAUDE.md`, section « Commandes » : ajouter `` `make poids` `` à la liste, et une phrase : chaque
  page livrée ajoute son fichier dans `apps/web/poids/` ; un dépassement se corrige, relever un plafond
  (`scripts/poids-plafonds.json`) demande l'accord du porteur.
- [ ] **Étape 3** : `.claude/devteam.projet.md`, section `cibles` : ajouter `make poids` à la liste, et une puce
  « `poids` : compile le site pour la production dans un conteneur jetable et le mesure ; ne touche pas à la pile en
  cours ». Ne recopier aucun chiffre ; ne pas toucher aux libellés `- Libellé : …`.
- [ ] **Étape 4** : `make lint` (contrôle du kit compris) vert ; cocher ; commit `ci: vérifie le poids des pages`.

---

### Tâche 5 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src/app/[langue]/(demo)/demo/mesure"` et `make scripts-test` verts.
- [ ] `make coverage-diff BASE=feature/fondations` : 100 % du code modifié (les scripts sont couverts par bats, hors
  du rapport).
- [ ] `make check-generated` et `make migrations-check` : attendus verts sans changement.
- [ ] `make e2e-fixtures` puis `make e2e` (suite entière) avec le jeton e2e du superviseur.
- [ ] `make poids` passe. Preuve réelle de l'échec :
  `make poids PLAFONDS=scripts/tests/poids-plafonds-nuls.json` échoue avec `DÉPASSEMENT` sur les deux pages ;
  `docker ps -a` ne montre aucun `fbse-poids-*`. Recopier les deux sorties dans la PR.
- [ ] Périmètre :
  `make devteam-perimetre LOT=11-poids PLAN=docs/superpowers/plans/fondations/11-poids.md BASE=origin/feature/fondations`,
  attendu « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée, jamais le plan modifié pour la faire
  disparaître).
- [ ] Sur la PR : job `poids` vert sous `ci-ok` (première exécution : les images sont construites, durée plus longue).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
