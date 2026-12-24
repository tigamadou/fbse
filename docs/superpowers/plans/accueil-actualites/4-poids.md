# Poids des pages avec l'API, les données de démonstration et le budget d'images : plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : `make poids` mesure les pages servies avec une vraie API, les données de démonstration et les images
`/media/…`, et échoue quand une page dépasse son budget d'images facultatif.

**Architecture** : `scripts/poids.sh` monte sa propre pile jetable, avec `docker run`, sur un réseau à son nom :
PostgreSQL, Redis, S3, API, site compilé et proxy Caddy (le `docker/Caddyfile` du projet). Elle ne partage rien avec la
pile principale ni avec celle d'un lot, et disparaît à la fin. Le Chromium du service `e2e` mesure par le proxy. Aucun
Dockerfile ni fichier Compose n'est modifié : Compose ne sert qu'à construire les images et à donner leurs noms.

**Stack** : bash, bats, Python 3.14 (bibliothèque standard), Playwright 1.66.1 (protocole CDP), Next.js 16, Django 6.1,
Caddy 2.11.

**Spec** : `docs/superpowers/specs/2026-12-23-2a-accueil-actualites.md`, § 9 (budget), § 10 « Mesure du poids », § 12 et
§ 14 « Organisation du travail » (elle fait autorité). Plan de la mission `accueil-actualites`, lot `4-poids` sur 14.

## Exécution

- **Mission** : `accueil-actualites` · **Issue** : à créer
- **Branche** : `feature/accueil-actualites-4-poids` · **Base** : `feature/accueil-actualites` · **Profil** : complet
- **Dépendances** : aucune. Les lots 12, 13 et 14 attendent celui-ci.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne, Conventional
  Commits en français, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon, aucun commit sans
  demande explicite. Jamais de commit sur `develop` ni sur une branche protégée, jamais de `--force` ni de `--no-verify`.

## Avancement

Statut : ✅ terminé · Prochaine tâche : aucune

- [x] **Tâche 1** Budget d'images dans le verdict · `feature/accueil-actualites-4-poids`
- [x] **Tâche 2** La mesure transmet le budget et pèse l'ouverture sans défilement
- [x] **Tâche 3** Pile jetable : API, données de démonstration et `/media/`
- [x] **Tâche 4** Documentation
- [x] **Tâche 5** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours
de tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la suite.

## Fichiers du lot (exclusifs)

- `scripts/poids*`
- `scripts/tests/poids*`
- `make/standard.mk`
- `.github/workflows/ci.yml` (aucun changement attendu : le job `poids` existe déjà)
- `CLAUDE.md`
- `.claude/devteam.projet.md`
- `docs/superpowers/plans/accueil-actualites/4-poids.md` (ce plan : Avancement)

## Fichiers en lecture seule

- `compose.apps.yml`, `compose.infra.yml`, `compose.agent.yml`, `docker/**` (dont `docker/Caddyfile`), `Makefile`
- `apps/api/**`, `apps/web/**`, **`apps/web/poids/*.json` compris** : les lots 12 à 14 y ajoutent leurs pages
- `scripts/devteam/**`, `scripts/devteam-adaptateurs/**`, `devteam.agent.conf`, `scripts/tests/{aides.bash,fakes/**}`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue** (jamais de modification de ces fichiers depuis ce
lot).

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM. Ne jamais modifier le code de
  production pour faire passer un test. 100 % du code modifié couvert. Ni `retry`, ni attente fixe : les boucles
  d'attente ont une condition d'arrêt et un délai borné.
- Sur la machine : `docker`, `make`, `git`, `gh` seulement.
- **Aucun fichier Compose ni Dockerfile modifié** (action à risque : arrêt, issue `etat:bloque`).
- **Les plafonds de `scripts/poids-plafonds.json` ne changent pas.** Un dépassement se signale avec la sortie de
  `make poids`.
- 1 Ko = 1 000 octets.
- La mesure ne lit, n'écrit ni ne supprime rien dans la pile principale ou celle d'un lot. Elle ne supprime que ce
  qu'elle a créé, sous le préfixe `fbse-poids-<lot>`.
- Le dépôt est public : les seuls identifiants écrits sont les valeurs locales déjà présentes dans les fichiers Compose.

## Points de revue

1. § 12 « `make poids` mesure les vraies pages, pas celles de secours » : API prête et peuplée **avant** `next build`, le
   site la joint (`API_URL=http://api:8000`), `/media/` est prouvé par un témoin ; sinon sortie 1 sans mesure.
2. § 12 « échoue si le budget d'images est dépassé » : tâches 1 et 2. « Vert pour l'accueil, la liste et l'article » se
   vérifie dans les lots 12 à 14, qui ajoutent leurs fichiers de page.
3. `make poids` reste vert sans aucune page de la mission : seuls `/` et `/demo/mesure` sont mesurés.
4. Isolation : après succès comme après échec, ni conteneur, ni réseau, ni volume `fbse-poids-*` ; la pile en cours est
   intacte.
5. Aucune interface dans ce lot : test navigateur et contrôle visuel sans objet.

## Pour les lots consommateurs (12, 13, 14)

- Fichier de page : `{ "chemin": "/", "type": "accueil", "images": 120 }`. `images` est facultatif, entier en Ko ; toute
  autre clé est refusée.
- Comptées : **toutes** les images transférées à l'ouverture en 375 × 812, densité 1, cache vide, sans défilement
  (photos, fonds CSS, SVG, icône).
- Chromium charge aussi les images `loading="lazy"` proches sous la ligne de flottaison (marge annoncée : 1 250 px en
  connexion rapide ; à vérifier avec la sortie de `make poids`). `loading="lazy"` seul ne garantit donc pas « seule la
  première photo du carrousel » (§ 9) : le lot qui dépasse le signale, il ne relève pas le budget.

---

### Tâche 1 : budget d'images dans le verdict

**Fichiers :**
- Modifier : `scripts/poids-verdict.py`
- Test : `scripts/tests/poids.bats`

**Interfaces :**
- Consomme : les mesures sur l'entrée standard ; chaque page peut porter `"images": <entier, Ko>`.
- Produit : la ligne `OK` se termine par `· images 84,2/120 Ko` quand le budget est déclaré, et reste inchangée sinon.
  Dépassement : `DÉPASSEMENT / (accueil) : images 130,0 Ko pour 120 Ko (+10,0 Ko)`, les cinq plus grosses, puis la
  phrase du porteur ; sortie 1. Budget invalide (non entier, booléen, négatif) : sortie 2, page nommée.

Image = `genre == "Image"` ou `mime` commençant par `image/`. Les images restent hors de `javascript`, `polices` et
`total`. Le budget vient de la page, pas de `poids-plafonds.json`. Égalité au budget : passe.

- [ ] **Étape 1** : ajouter à `poids.bats` une aide `page_images <budget> <chemin> <type> <statut> [ressource…]` et les
  tests ; `make scripts-test` en échec.

| Test | Assertions |
|---|---|
| `des images pile au budget passent` | budget 120, image de 120000 octets : statut 0, `images 120,0/120 Ko` |
| `un octet d'image en trop fait échouer` | 120001 : statut 1, `DÉPASSEMENT / (accueil) : images`, URL, phrase du porteur |
| `toutes les images comptent ensemble` | JPEG 70000 (`genre` Image) + SVG 60000 (`genre` Other, `mime` image/svg+xml), budget 120 : statut 1 |
| `sans budget, les images ne sont ni jugées ni affichées` | 900 Ko d'images : statut 0, pas de `images` dans la sortie |
| `un budget nul refuse la moindre image` | budget 0, image de 1 octet : statut 1 |
| `les images ne pèsent pas dans le total` | image de 500000, budget 600 : statut 0, `total 1,0/405 Ko` |
| `un budget d'images invalide est refusé` | `"120"`, `true`, `-1` : statut 2 pour chacun, chemin nommé |

- [ ] **Étape 2** : implémenter (le test existant `les images ne comptent pas` reste vert, inchangé).
- [ ] **Étape 3** : `make scripts-test` et `make lint` verts ; cocher ; commit
  `feat: ajoute le budget d'images au verdict de poids`.

---

### Tâche 2 : la mesure transmet le budget, à l'ouverture sans défilement

**Fichiers :**
- Modifier : `scripts/poids-mesure.mjs`
- Test : `scripts/tests/poids-mesure.test.mjs`

**Interfaces :**
- Consomme : `<dossier>/*.json` = `{ chemin, type, images? }`.
- Produit : chaque page de la sortie porte `images` si et seulement si son fichier la déclare. Clé inconnue : sortie 2,
  message `poids : <fichier> : clé inconnue : <clé>`, avant d'ouvrir le navigateur.

Les conditions de mesure ne changent pas (375 × 812, densité 1, `fr-FR`, `networkidle`) : aucun défilement, aucun
`reducedMotion`.

- [ ] **Étape 1** : écrire les tests. L'aide `mesurer` accepte, à la place d'un chemin, un objet décrivant la page. Le
  faux site sert `/image.svg` et `/loin.svg` (SVG valides d'au moins 2 000 octets) et la page `/illustree` :
  `<img src="/image.svg">`, puis un bloc de 20 000 px de haut, puis `<img src="/loin.svg" loading="lazy" width="10"
  height="10">`.

| Test | Assertions |
|---|---|
| `le budget d'images de la page est transmis au verdict` | `{chemin:'/juste', type:'standard', images:120}` : `pages[0].images === 120` |
| `une page sans budget n'en porte pas` | `'images' in pages[0]` faux |
| `une clé inconnue est refusée` | `{…, image: 120}` : code 2, message avec `clé inconnue : image`, `pages` vide |
| `seules les images chargées à l'ouverture sont pesées, sans défilement` | `/image.svg` présente avec `octets > 2000` et `mime` `image/svg+xml` ; `/loin.svg` absente |

  Ces tests tournent dans `make poids`, avant la compilation. Après la tâche 3, ils ne demandent plus Compose ; avant,
  les lancer par `make poids` : attendu, échec sur les nouveaux tests.
- [ ] **Étape 2** : implémenter. Le dernier test doit passer sans changement de la mesure : s'il échoue, le signaler au
  lieu d'allonger le bloc.
- [ ] **Étape 3** : `make poids` vert (les deux pages actuelles), `make lint` vert ; cocher ; commit
  `feat: transmet le budget d'images de chaque page à la mesure`.

---

### Tâche 3 : pile jetable avec API, données de démonstration et `/media/`

**Fichiers :**
- Modifier : `scripts/poids.sh`, `make/standard.mk` (commentaire d'aide seulement)
- Test : `scripts/tests/poids.bats`

**Interfaces :**
- Consomme : `COMPOSE`, `AGENT_LOT`, `PLAFONDS`, `POIDS_DELAI` ; `docker/Caddyfile` ; `python manage.py {migrate,
  preparer_stockage,donnees_demo}` ; `GET /api/v1/sante` (503 tant qu'un service manque) ; `StockagePublic`.
- Produit : `make poids` inchangé à l'appel et dans ses codes de sortie (0, 1, 2).

**Noms** : `base="fbse-poids-${AGENT_LOT:-principal}"`. Réseau `$base` ; conteneur du site `$base` (nom actuel) ;
`$base-{postgres,redis,s3,api,proxy}` ; les conteneurs de mesure et de test (`--rm`) s'appellent `$base-mesure` pour
pouvoir être nettoyés après une interruption.

**Images** :
- projet : `"${compose[@]}" build api web e2e`, puis le nom de chacune par `"${compose[@]}" config --images <service>`
  (`--profile e2e` pour `e2e`) ; `proxy` de la même façon ;
- infrastructure : lignes `^postgres:`, `^redis:`, `^rustfs/rustfs:` de `docker compose -f compose.infra.yml config
  --images`, pour que les versions restent écrites à un seul endroit. Une ligne absente : message, sortie 2.

**Déroulement** :
1. Construction, puis nettoyage d'un reliquat et `trap` de sortie : `docker rm -f -v` des sept noms, puis
   `docker network rm "$base"` (l'absence n'est pas une erreur).
2. Tests de la mesure dans l'image `e2e` (`docker run --rm --network none`, `scripts` monté sur `/poids` en lecture
   seule), avant tout démarrage.
3. `docker network create "$base"`. `docker run -d --network "$base" --network-alias <alias>` pour chacun, **sans port
   publié ni volume nommé** :

| Alias | Environnement | Prêt quand (`docker exec`) |
|---|---|---|
| `postgres` | `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` = `fbse` | `pg_isready -h 127.0.0.1 -U fbse -d fbse` |
| `redis` | | `redis-cli ping` |
| `s3` | `RUSTFS_ACCESS_KEY=fbse`, `RUSTFS_SECRET_KEY=fbse-local` | `curl -fsS http://127.0.0.1:9000/health` |

4. `api` (alias `api`, `-v "$PWD/apps/api:/app:ro"`), environnement : `FBSE_ENV=local`,
   `SITE_URL=http://localhost:3400`, `DB_HOST=postgres`, `DB_NAME=fbse`, `DB_USER=fbse`, `DB_PASSWORD=fbse`,
   `REDIS_URL_CACHE=redis://redis:6379/0`, `REDIS_URL_FILE=redis://redis:6379/1`, `S3_ENDPOINT=http://s3:9000`,
   `S3_ENDPOINT_NAVIGATEUR=http://proxy`, `S3_BUCKET=fbse`, `S3_ACCESS_KEY=fbse`, `S3_SECRET_KEY=fbse-local`,
   `EMAIL_HOST=mailpit` (non lancé : aucun envoi attendu), `EMAIL_PORT=1025`. Commande : `migrate --noinput`,
   `preparer_stockage`, `donnees_demo`, puis `exec python manage.py runserver 0.0.0.0:8000 --noreload`. Prêt quand
   `python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/api/v1/sante', timeout=3)"` réussit.
5. **Ensuite seulement**, le site (alias `web`) : `-v "$PWD/apps/web:/app" -v /app/node_modules -v /app/.next`,
   `FBSE_ENV=local`, `SITE_URL=http://localhost:3400`, `API_URL=http://api:8000`, même commande qu'aujourd'hui (une
   compilation, ports 3000 « local » et 3001 « production »). Une page prérendue à la compilation lit ainsi l'API.
6. `proxy` (alias `proxy`) : `-v "$PWD/docker/Caddyfile:/etc/caddy/Caddyfile:ro" -e S3_BUCKET=fbse`. Attendre les deux
   ports du site (sonde actuelle), puis `http://127.0.0.1:80/_proxy` (`wget -q -O /dev/null`, dans le proxy).
7. Témoin `/media/` : dans `api`, `python manage.py shell -v 0 -c` enregistre `poids/temoin.txt` avec
   `storages["public"]` et affiche son `url(...)` ; depuis le site, `fetch('http://proxy' + adresse)` doit répondre 200.
   Sinon journaux de `proxy` et `s3`, message `poids : /media/ n'est pas servi`, sortie 1.
8. Mesure : `docker run --rm --name "$base-mesure" --network "$base" --init --ipc host`, `scripts` et `apps/web/poids`
   montés en lecture seule, `node /poids/poids-mesure.mjs http://proxy /pages`.
9. Verdict et contrôles de production : inchangés (`--network "container:$base"`, port 3001).

Une seule fonction `attendre <conteneur> <commande…>` sert à toutes les attentes : boucle d'une seconde, abandon si le
conteneur s'arrête (champ `State.Running` de `docker inspect`) ou après `POIDS_DELAI` secondes (180) ; dans les deux cas,
`docker logs <conteneur> >&2`, message qui le nomme, sortie 1. Le message du délai garde pour le site « au bout de N s,
compilation comprise (POIDS_DELAI) ».

- [ ] **Étape 1** : vérifier que `config --images <service>` rend bien le nom des images construites (`api`, `web`,
  `e2e`, `proxy`), dans le worktree. S'il diffère de cette attente (dépendances listées, profil), adapter la lecture des
  noms sans toucher aux fichiers Compose.
- [ ] **Étape 2** : adapter le faux `docker` de `poids.bats` : répondre à `*"config --images web"` (idem `api`, `e2e`,
  `proxy`) par `img-<service>`, à `*compose.infra.yml\ config\ --images*` par les trois images (liste remplaçable par
  `$FAUX_INFRA`) ; permettre l'échec d'une attente précise (`FAUX_SONDE_DE=<nom>`) et du témoin (`FAUX_MEDIA`). Écrire
  les tests, les voir échouer.

| Test | Assertions |
|---|---|
| `la mesure a sa propre pile, sans toucher à une pile existante` | réseau et six conteneurs `fbse-poids-principal*` ; aucun appel contenant ` up`, ` down`, ` exec -p`, `compose … run`, `fbse_infra`, `-p 127.0.0.1` ni ` --publish` |
| `un lot a sa propre pile` | `AGENT_LOT=4-poids` : tous les noms en `fbse-poids-4-poids` |
| `l'API est peuplée et prête avant la compilation du site` | ordre des appels : `donnees_demo`, sonde `api/v1/sante`, puis `next build` ; `API_URL=http://api:8000` ; aucun `127.0.0.1:9` |
| `la mesure passe par le proxy, qui sert /media/` | `Caddyfile` monté ; `poids-mesure.mjs http://proxy /pages` |
| `un /media/ non servi échoue sans mesurer` | `FAUX_MEDIA=1` : statut 1, message, aucun `poids-mesure.mjs http` |
| `une API qui ne démarre pas échoue avec ses journaux` | sonde de `api` en échec, `POIDS_DELAI=1` : statut 1, `logs fbse-poids-principal-api`, aucun `next build` |
| `tout est supprimé à la fin, succès ou échec` | avec `FAUX_VERDICT` 0 puis 1 : `rm -f -v` des noms et `network rm` après le dernier usage |
| `une image d'infrastructure introuvable arrête tout` | `FAUX_INFRA=""` : statut 2, `compose.infra.yml` nommé |

  Adapter les tests existants à l'API joignable et au nouvel ordre sans retirer d'assertion de comportement
  (`compile et sert dans un conteneur jetable` : le dernier appel devient `docker network rm` ; `des tests de la mesure
  en échec arrêtent tout` : ni `next build` ni `network create`).
- [ ] **Étape 3** : réécrire `poids.sh` (l'en-tête du script dit ce qu'il monte) ; dans `make/standard.mk`, aide
  `## Poids des pages, avec leur propre API et les données de démonstration : make poids`. La cible garde `outils` pour
  seul prérequis : elle n'a pas besoin de `infra`.
- [ ] **Étape 4** : `make scripts-test`, `make lint`, puis `make poids`. Attendu : deux lignes `OK`, les contrôles de
  production `OK`, JavaScript et polices du même ordre qu'avant (relever les valeurs avant de commencer la tâche). Un
  écart de total dû aux en-têtes ajoutés par Caddy est noté dans le rapport.
- [ ] **Étape 5** : isolation, pile du lot lancée (`make up`) : noter `docker volume ls -q` et `docker network ls`,
  lancer `make poids`, comparer (identiques) ; `make ps` tout sain ; `git status` propre ; `docker ps -a` sans
  `fbse-poids-*`.
- [ ] **Étape 6** : cocher ; commit `feat: mesure le poids avec l'API et les données de démonstration`.

---

### Tâche 4 : documentation

**Fichiers :**
- Modifier : `CLAUDE.md`, `.claude/devteam.projet.md`

**Interfaces :** consomme le comportement des tâches 1 à 3.

- [ ] **Étape 1** : `CLAUDE.md`, section « Commandes » : compléter le paragraphe sur le poids : la mesure lance sa
  propre API avec les données de démonstration ; une page peut déclarer un budget d'images `"images": <Ko>` dans son
  fichier de `apps/web/poids/`, mesuré à l'ouverture en 375 px sans défilement.
- [ ] **Étape 2** : `.claude/devteam.projet.md`, section `cibles`, puce `poids` : « compile le site pour la production et
  le mesure avec sa propre pile jetable (base, stockage, API, données de démonstration) ; ne touche à aucune pile en
  cours ». Aucun chiffre recopié, libellés `- Libellé : …` intacts.
- [ ] **Étape 3** : `.github/workflows/ci.yml` : rien à changer (`poids` est dans la matrice, sous `ci-ok`).
  `make lint` vert ; cocher ; commit `docs: décrit la mesure du poids avec l'API et le budget d'images`.

---

### Tâche 5 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make scripts-test` vert (tests du lot ; `test-cible` sans objet : aucun test sous `apps/`).
- [ ] `make coverage-diff BASE=feature/accueil-actualites` : vert (les scripts sont couverts par bats, hors du rapport).
- [ ] `make check-generated` et `make migrations-check` : attendus verts sans changement.
- [ ] e2e : sans objet (aucun code du site ni test navigateur modifié).
- [ ] `make poids` passe. Preuve réelle de l'échec : `make poids PLAFONDS=scripts/tests/poids-plafonds-nuls.json` échoue
  avec `DÉPASSEMENT` sur les deux pages ; `docker ps -a` et `docker network ls` sans `fbse-poids-*`. Recopier les deux
  sorties dans la PR, avec la durée.
- [ ] Périmètre :
  `make devteam-perimetre LOT=4-poids PLAN=docs/superpowers/plans/accueil-actualites/4-poids.md BASE=origin/feature/accueil-actualites`,
  attendu « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée, jamais le plan modifié pour la faire
  disparaître).
- [ ] Sur la PR : job `poids` vert sous `ci-ok`, durée relevée (limite du job : 15 minutes).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
