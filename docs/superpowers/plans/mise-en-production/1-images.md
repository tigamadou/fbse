# Images de production — Plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche, tests d'abord, cases `- [ ]`.

**Objectif** : des images de production et deux piles Compose (production, essai) qui démarrent en local, sans code monté
ni droits d'administrateur, et refusent de démarrer avec un message clair si la configuration est mauvaise.

**Architecture** : trois images du projet (`api`, qui sert aussi au worker et aux migrations ; `web`, sortie autonome de
Next ; `proxy`, Caddy et sa configuration). `compose.prod.yml` se suffit ; `compose.essai.yml` le surcharge. Les secrets
sont dans un fichier **hors du dépôt**. La variable `PILE` fait viser aux cibles `make` la production ou l'essai.

**Stack** : Docker Compose, Django 6.1, gunicorn, Celery, Next.js, Caddy 2.11, pytest, Vitest, bats.

**Spec** : `docs/superpowers/specs/2026-12-28-8-mise-en-production.md` (§ 4, 8, 16 ; elle fait autorité). Plan de la
mission `mise-en-production`, lot `1-images`, 1er de 10 lots.

## Exécution

- **Mission** : `mise-en-production` · **Issue** : à compléter au lancement
- **Branche** : `feature/mise-en-production-1-images` · **Base** : `feature/mise-en-production` · **Profil** : complet
- **Dépendances** (à fusionner avant) : aucune.
- **Préalable** : accord sur les « Exceptions à demander » ; arbitrages A1 à A3.
- `make` dans le worktree du lot. Un commit par tâche (Conventional Commits en français, une ligne, sans numéro d'issue,
  trailer ni **mention de co-auteur IA**). Ni `--force` ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Refus de démarrer et environnement d'essai · `feature/mise-en-production-1-images`
- [ ] **Tâche 2** Images de production
- [ ] **Tâche 3** Pile de production et cibles `make`
- [ ] **Tâche 4** Pile d'essai
- [ ] **Tâche 5** Preuve sur les images réelles
- [ ] **Tâche 6** Documentation des secrets
- [ ] **Tâche 7** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ · 🟡 · ✅. Cocher **après tests verts** ; en cas d'interruption, noter sous `> Reprise :` l'étape et les fichiers.

## Arbitrages à rendre avant le lancement

- **A1** : permettre la démonstration en essai change les refus `FBSE_ENV != "local"` de `noyau/…/donnees_demo.py` (lot 2)
  et des `demo*.py` qui se gardent (à aucun lot). Proposition : les donner à ce lot, qui précède le 2.
- **A2** : le lot 2 ajoute `docker/prod/Caddyfile*` et `routes.caddy` à ses fichiers (en-têtes, secours, limites).
- **A3** : aucun fichier `make` pour les cibles des lots 3 et 4. Proposition : `make/sauvegarde.mk` au 3,
  `make/ouverture.mk` au 4.

## Exceptions à demander au porteur

| Fichier ou action | Raison |
|---|---|
| `docker/prod/*.Dockerfile` et leurs `.dockerignore` (créés) | images de production |
| `compose.prod.yml`, `compose.essai.yml` (créés) | piles de production et d'essai |
| `.env.production.example` (créé, sans aucune valeur) | liste unique des variables |
| `Makefile` | cibles de production, `PILE`, inclusion de `make/*.mk` |
| En local : réseaux et volumes des projets `fbse-verif*`, créés puis supprimés **nommément** | preuve sur les images ; jamais de `prune` |

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Mailpit : présent dans `compose.essai.yml` seulement, derrière le mot de passe de la pile d'essai ; jamais en production. Aucun e-mail ne sort de l'essai.
- Journaux : pilote `${PILOTE_JOURNAL:-journald}`, purge à 29 jours (lot 7). Docker Desktop n'a pas `journald` : sa preuve se fait sur le serveur.
- Domaine local en `.test`, `CADDY_TLS=interne` : aucune autorité de certification réelle n'est contactée.
- Images nommées par `IMAGE_API`, `IMAGE_WEB` et `IMAGE_PROXY` ; aucune migration au démarrage d'un conteneur ; `stop_grace_period` du worker plus long que sa plus longue tâche. Toute image du serveur est inscrite dans `scripts/deploiement/images.txt` (lot 5).
- `FBSE_ENV` est transmis à `api`, `worker` et `web`, à l'exécution.
- `noyau/management/commands/donnees_demo.py` et les `demo*.py` gardés par « local » sont à ce lot, pour la pile d'essai.
- Variables réservées au lot 3 : `SAUVEGARDE_S3_{ENDPOINT,REGION,BUCKET,BUCKET_MENSUEL,ACCESS_KEY,SECRET_KEY}` et `SAUVEGARDE_CLES_PUBLIQUES` (au pluriel). Au lot 7 : `SURVEILLANCE_*`. Au lot 2 : `CSP_MODE`, transmise à `web` (absente : simple observation).
- `.gitignore` n'ignorait aucun `.env` : y ajouter `.env` et `.env.*`, sauf `*.example`.

## Fichiers du lot (exclusifs)

- `docker/prod/**` [nouveau]
- `compose.prod.yml` [nouveau]
- `compose.essai.yml` [nouveau]
- `apps/api/config/**`
- `apps/web/next.config.ts`
- `apps/web/src/config/**`
- `.env.production.example` [nouveau]
- `Makefile`
- `docs/exploitation/secrets.md` [nouveau]
- `docs/superpowers/plans/mise-en-production/1-images.md` (ce plan : Avancement)
- `apps/api/apps/noyau/management/commands/donnees_demo.py`
- `apps/api/apps/*/demo*.py`
- `.gitignore`

## Fichiers en lecture seule

`docker/*` (hors `docker/prod/`), les autres `compose*.yml`, `make/**`, `scripts/**`, `apps/**` hors des fichiers ci-dessus
(A1 excepté), `.gitignore`, `.github/**`. Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## À vérifier au lancement

- Réglages de 5a, 6a, 7a : `CSRF_TRUSTED_ORIGINS`, `SECURE_PROXY_SSL_HEADER`, `SERVICES_EXTERNES_FAUX`, clés Google et
  Discord, `SECRET_KEY_FALLBACKS`, `LOGGING`.
- `os.environ` et `process.env` ajoutés depuis la 3c : tous dans l'exemple.
- `parametres` : sans serveur saisi, envoi par `MAILERS["default"]` ; `0002_maintenance` ferme une base neuve.
- `make/administration.mk` (`admin-premier`, `admin-secours`), `donnees_essais` ; `scripts/tests/admin.bats` et
  `verifier-kit.sh` face aux `include`.
- Adresse de santé du site (6a) ; routes et filtres de `docker/Caddyfile` après 7b.
- 7b : polices lues par `process.cwd()` + `src/affiche/polices` ; fichiers de données des paquets PDF.
- Aucune URL signée privée n'atteint le navigateur (6c) ; aucun `demo*.py` n'importe `tests/` ni `factory`.

## Contraintes globales

Test d'abord, vu en échec ; aucun mock de la base ni de l'ORM ; 100 % du code modifié ; ni `retry` ni attente fixe.
Sur l'hôte : `docker`, `make`, `git`, `gh`. Projets, ports (3480 à 3489, sur `127.0.0.1`), réseaux et volumes propres à
la mission ; **une seule pile de production à la fois**. Aucun secret, même d'essai, dans le dépôt. Aucun registre,
serveur, DNS ni service réel. Images tierces aux versions du dépôt, figées `nom:version@sha256:…` (empreinte lue par
`docker buildx imagetools inspect`). gunicorn : version, licence (à vérifier) et entretien sur sa documentation.

## Points de revue

1. Secrets absents des couches, variables d'image, messages et journaux.
2. `essai` traité comme la production partout où le code compare à `"local"`.
3. E-mail en essai : un SMTP saisi au panel ne sort pas.
4. Aucune valeur de compilation (`SITE_URL`, `FBSE_ENV`) dans les pages.
5. `web` n'atteint ni base, ni Redis, ni S3 ; `redis` n'évince jamais la file.
6. Fichiers lus à l'exécution absents de la sortie autonome.
7. Cibles de développement lancées par erreur sur le serveur.

---

### Tâche 1 : refus de démarrer et environnement d'essai

**Fichiers :** créer `apps/api/config/{environnement,wsgi}.py`, `config/tests/{__init__,test_environnement,
test_reglages}.py` ; modifier `config/settings.py`, `apps/web/src/config/{site.ts,site.test.ts}`.

**Interfaces — Produit :**

```python
def verifier(env: Mapping[str, str]) -> None   # ImproperlyConfigured : TOUS les défauts à la fois, noms sans valeurs
# settings : DEMONSTRATION_PERMISE = FBSE_ENV in ("local", "essai")
```

- `verifier` ne fait rien si `FBSE_ENV == "local"` **et** `FBSE_IMAGE != "deploiement"` (marque des images, tâche 2).
  Sinon refus : `FBSE_ENV` autre que « production » ou « essai » (absent, vide, `local` dans une image) ; absent parmi
  `SECRET_KEY`, `ALLOWED_HOSTS`, `SITE_URL`, `DB_*`, `REDIS_URL_*`, `S3_*`, `EMAIL_HOST`, `EMAIL_PORT` ; valeur de
  développement (`cle-locale-sans-valeur`, `DB_PASSWORD=fbse`, `S3_ACCESS_KEY=fbse`, `S3_SECRET_KEY=fbse-local`) ;
  `SURVEILLANCE_JETON` absent ou sous 32 caractères ; `SECRET_KEY` sous 50, autres secrets sous 16 ; `SITE_URL` sans `https://` ; `AGENT_LOT` non vide ;
  **`EMAIL_HOST` : `mailpit` refusé en production, seul accepté en essai**. Clés Google et Discord facultatives.
- `settings.py` appelle `verifier(os.environ)` avant toute lecture. `essai` : `LOCAL` faux (`DEBUG` faux, cookies
  `Secure`).
- `SECRET_KEY_FALLBACKS` (liste facultative), sauf si 6a l'a déjà fait.
- Les erreurs 500 sortent sur la console (compléter `LOGGING`, filtres de 7a gardés). `site.ts` : inchangé.

- [ ] **Étape 1** : `test_environnement.py` : `local_hors_image_ne_verifie_rien` ; `env_inconnu_ou_vide_refuse`
  (`""`, `Production`, `preprod`) ; `local_dans_une_image_refuse` ; `chaque_variable_manquante_est_nommee` ;
  `chaque_valeur_de_developpement_refusee` ; `secret_trop_court` ; `mailpit_refuse_en_production_exige_en_essai` ;
  `tous_les_defauts_en_un_message_sans_aucune_valeur` ; `configuration_complete_acceptee`.
  `test_reglages.py` (sous-processus réel important `config.settings`) : `essai_regle_comme_la_production`,
  `demonstration_permise_en_local_et_essai_seulement`, `demarrage_sans_secret_sort_en_erreur_avec_son_nom`.
  `site.test.ts` : `['essai', true]`. `make test-cible T="apps/api/config apps/web/src/config"` : échec, puis vert.
- [ ] **Étape 2** : commit `feat(config): refuse de démarrer sans configuration sûre et ajoute l'environnement d'essai`.

### Tâche 2 : images de production

**Fichiers :** créer `docker/prod/{api,web,proxy}.Dockerfile` et leurs `<nom>.Dockerfile.dockerignore`, `serveur.txt`,
`web-demarrage.sh`, `Caddyfile`, `Caddyfile.essai`, `routes.caddy`, `tests/web-demarrage.bats` ; modifier
`next.config.ts`.

**Consomme :** tâche 1. **Produit :** `fbse-prod-api`, `fbse-prod-web`, `fbse-prod-proxy`.

- **api** (contexte `apps/api`) : deux étages ; `uv sync --frozen --no-dev` ; gunicorn et ses dépendances épinglés avec
  empreintes dans `serveur.txt` (`--require-hashes`) ; utilisateur `10001` ; `ENV FBSE_IMAGE=deploiement` ;
  `gunicorn config.wsgi:application`, `gthread`, 3 processus de 4 fils, **aucun journal d'accès** (7a : ni chaîne de
  requête ni `Referer`). `.dockerignore` : `**/tests/`, `conftest.py`, `settings_test.py`, `.env*`, `*.pem`, `*.key`.
- **web** (contexte `apps/web`) : `output: 'standalone'` **seulement si** `SORTIE_AUTONOME=1` (argument de construction ;
  `next dev` et `make poids` inchangés ; réglages de 7a gardés). Compilation avec
  `SITE_URL=http://construction.invalid`, sans API. Image finale : `server.js`, `.next/static`, `public`, et
  **`src/affiche/polices/**` (TTF et licences) au même chemin relatif** ; utilisateur `node`. `web-demarrage.sh` refuse
  (message clair, code non nul) `FBSE_ENV` hors « production » et « essai », `SITE_URL` sans `https://`, `API_URL`
  absente. `.dockerignore` : `node_modules`, `.next`, `e2e`, `poids`, `**/*.test.ts*`, `.env*`.
- **proxy** (contexte `docker/prod`) : Caddy sur **8080 et 8443** (`http_port`, `https_port`), utilisateur non root,
  propriétaire de `/data` et `/config`. `routes.caddy` reprend les routes et filtres de journaux de `docker/Caddyfile`
  (santé, `/api`, `/media` en lecture seule, liens courts, `web`). Santé sur 8081, interne.
  - `Caddyfile` : `{$DOMAINE}`, `www.` en 301 vers lui, et `{$ESSAI_DOMAINE}` relayé tel quel à `essai-proxy:8080`.
    HTTPS public par défaut ; `CADDY_TLS=interne` emploie l'**autorité interne** (`tls internal`, un nom en `.test`
    n'ayant pas de certificat public), par deux fragments `(tls_)` vide et `(tls_interne)`.
  - `Caddyfile.essai` : HTTP sur 8080 ; `basic_auth` sur **tout** le site (`header_up -Authorization` vers les
    services) ; `/_mailpit/*` vers `mailpit:8025` ; `trusted_proxies private_ranges`.

- [ ] **Étape 1** : `web-demarrage.bats` (refus par variable, aucune valeur affichée), lancé dans `fbse-outils` ; échec.
- [ ] **Étape 2** : écrire et construire les images ; `caddy validate` des deux configurations.
- [ ] **Étape 3** : bats vert, `make poids` sans changement ; commit
  `feat(production): construit les images de l'API, du site et du proxy`.

### Tâche 3 : pile de production et cibles `make`

**Fichiers :** créer `compose.prod.yml`, `.env.production.example`,
`docker/prod/{controler-compose.py,generer-secrets.py,tests/compose.bats}` ; modifier `Makefile`.

**Services :** `postgres`, `redis`, `s3`, `api`, `worker` (`celery … worker -B --concurrency 2`, planification dans
`/tmp`), `web`, `proxy`, et `migrer` (profil `outils` : `migrate` puis `preparer_stockage`). **Pas de Mailpit.**

- **Rien de figé** : ni `name:` de projet ou de volume, ni `container_name` ; les noms viennent de `-p`. Une autre pile
  (`fbse-charge`, lot 8) se monte des mêmes fichiers avec `PROJET`, `FICHIER_SECRETS`, ses ports et `RESEAU_AMONT`.
- Images `${IMAGE_API:-fbse-prod-api:local}`, `IMAGE_WEB`, `IMAGE_PROXY` (empreintes au lot 5) ; `build:` en local.
- Tous : `user` non root, `cap_drop: [ALL]`, `no-new-privileges`, `read_only` et `tmpfs` quand l'image le permet,
  `restart: unless-stopped`, santé, limite de mémoire. Aucun montage de fichier : volumes
  pour les seules données (`postgres`, `redis`, `s3`, `caddy`). `proxy` seul a `cap_add: [NET_BIND_SERVICE]` (capacité
  portée par le binaire).
- **Journaux** : tous les services, `migrer` compris, en `logging: {driver: ${PILOTE_JOURNAL:-journald}}`, sans option
  (`max-size` est refusée par `journald`). Docker Desktop n'a pas `journald` : en local, `PILOTE_JOURNAL=local` (borné en
  taille d'office). La purge à 29 jours et la borne de taille sont réglées sur le serveur par le lot 7, où `journald`
  se prouve.
- Mémoire (Mo) : postgres 1536, redis 384 (`maxmemory 256mb`, `noeviction`, `appendonly`), s3 768, api 1536,
  worker 768, web 1024, proxy 256 ; total 6272.
- **PostgreSQL** (noms vérifiés dans la documentation de la version 18) : `log_statement=none`, `log_duration=off`,
  `log_min_duration_statement=-1`, `log_min_duration_sample=-1`, `log_transaction_sample_rate=0`,
  `log_min_error_statement=panic`, `log_error_verbosity=terse`, `log_min_messages=log` (ni `ERROR` ni `WARNING` écrits),
  `log_parameter_max_length=0`, `log_parameter_max_length_on_error=0`. `pg_trgm` :
  livrée par l'image, « de confiance » ; le rôle de l'application, propriétaire de la base, la crée par la migration de
  7a.
- Réseaux : `facade` (proxy, web, api ; interne ; `proxy` y porte l'alias `${DOMAINE}`) ; `donnees` (postgres, redis,
  s3, api, worker, migrer ; interne) ; `fichiers` (proxy, s3 ; interne) ; `entree` (proxy) ; `sortie-api` ;
  `sortie-courriel` (worker) ; `amont` (proxy), externe, `${RESEAU_AMONT:-fbse_essai_amont}`.
- `ALLOWED_HOSTS=${DOMAINE},api,127.0.0.1` ; `API_URL=http://api:8000` ; `S3_ENDPOINT_NAVIGATEUR=http://s3:9000`
  (injoignable du dehors, voulu). Ports `${PROXY_ECOUTE:-127.0.0.1}:${PORT_HTTP:-3480}:8080` et
  `…:${PORT_HTTPS:-3443}:8443` ; le serveur met `0.0.0.0`, 80, 443. Variables requises `${NOM:?message en français}`.

**`.env.production.example`** (noms et commentaires, **aucune valeur**) : `FBSE_ENV`, `DOMAINE`, `SITE_URL`,
`CADDY_TLS`, `SECRET_KEY`, `SECRET_KEY_FALLBACKS`, `DB_PASSWORD`, `S3_ACCESS_KEY`, `S3_SECRET_KEY`, `EMAIL_HOST`,
`EMAIL_PORT`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `DISCORD_CLIENT_ID`, `DISCORD_CLIENT_SECRET`, `IMAGE_API`,
`IMAGE_WEB`, `IMAGE_PROXY`, `PROXY_ECOUTE`, `PORT_HTTP`, `PORT_HTTPS`, `PORT_ESSAI`, `RESEAU_AMONT`, `ESSAI_DOMAINE`,
`ESSAI_UTILISATEUR`, `ESSAI_MOT_DE_PASSE_HACHE`, `PILOTE_JOURNAL`, `SURVEILLANCE_JETON` (transmis à `api` et `web`) ; réservées au lot 3 : `SAUVEGARDE_S3_ENDPOINT`,
`SAUVEGARDE_S3_REGION`, `SAUVEGARDE_S3_BUCKET`, `SAUVEGARDE_S3_BUCKET_MENSUEL`, `SAUVEGARDE_S3_ACCESS_KEY`, `SAUVEGARDE_S3_SECRET_KEY`,
`SAUVEGARDE_CLES_PUBLIQUES`.

**`Makefile` — Produit** (contrat : `prod-construire`, `prod-demarrer`) :

```make
PILE ?=                      # vide = développement ; production ou essai
DOSSIER_SERVEUR ?= /etc/fbse
FICHIER_SECRETS ?= $(DOSSIER_SERVEUR)/$(PILE).env
PROJET ?= fbse-$(if $(filter essai,$(PILE)),essai,prod)
prod-construire  prod-secrets  prod-demarrer  prod-arreter  prod-tests  prod-verifier
```

- `PILE` défini : `COMPOSE` = `docker compose -p $(PROJET) --env-file $(FICHIER_SECRETS) -f compose.prod.yml`
  (+ `-f compose.essai.yml`) ; `infra` lance `postgres redis s3` ; `ps`, `logs`, `down`, `admin-premier`,
  `admin-secours` marchent ainsi ; `up` et `build` refusent. `down` ne supprime aucun volume. Autre valeur : refus.
- `PILE` vide et `$(DOSSIER_SERVEUR)` présent : `up`, `infra`, `demo` refusent.
- `prod-demarrer` (défaut `PILE=production`) : crée le réseau amont s'il manque, lance l'infrastructure,
  `run --rm migrer`, puis `up -d --wait --no-build`.
- `prod-secrets` : fichier neuf (droits 600), clés et mots de passe tirés au hasard ; refuse d'écraser et refuse un
  chemin dans le dépôt.
- `prod-tests` : `bats docker/prod/tests` et `shellcheck` de `docker/prod/*.sh` (`scripts-test` et `lint` ne voient que
  `scripts/`).
- `include make/standard.mk`, puis `-include $(filter-out make/standard.mk,$(sort $(wildcard make/*.mk)))` à la place
  des inclusions une à une (standard reste premier, rien n'est inclus deux fois).

- [ ] **Étape 1** : `compose.bats` sur `controler-compose.py` (entrée : `docker compose config --format json`) refuse :
  montage de fichier, `user` absent ou `root`, limite absente ou total au-delà de 6500 Mo, port publié hors `proxy`,
  service `mailpit` en production, pilote de journaux autre que `journald` par défaut, `SURVEILLANCE_JETON` non transmis à
  `api` ou `web`, nom de volume ou de réseau interne figé, image tierce sans empreinte, variable du
  fichier absente de l'exemple, ligne de l'exemple avec une valeur. Refus de `make` vérifiés en `-n`. Échec.
- [ ] **Étape 2** : implémenter ; lancer avec `FICHIER_SECRETS` temporaire, `DOMAINE=fbse.test`, `CADDY_TLS=interne` :
  tous les services sains (`PILOTE_JOURNAL=local`).
- [ ] **Étape 3** : `make prod-tests` ; `make up`, `make help`, `make lint` inchangés ; commit
  `feat(production): ajoute la pile de production et ses commandes`.

### Tâche 4 : pile d'essai

**Fichiers :** créer `compose.essai.yml` ; modifier `Makefile`, `compose.bats` ; si A1 accordé, `donnees_demo.py`, les
`demo*.py` gardés et leurs tests.

**Consomme :** tâche 3, `DEMONSTRATION_PERMISE`. **Produit :** `make prod-demarrer PILE=essai`, `make demo PILE=essai`.

- Surcharge : `FBSE_ENV=essai`, `EMAIL_HOST=mailpit`, `EMAIL_PORT=1025` écrits en dur ; `sortie-courriel` devient
  `internal: true`.
- Service `mailpit` (ici seulement) : `MP_WEBROOT=_mailpit`, **aucun relais SMTP**, aucun port, réseau `sortie-courriel`
  avec `worker` et `proxy`.
- `proxy` : `--config` sur `Caddyfile.essai` (déjà dans l'image), rejoint `amont` sous l'alias `essai-proxy`, publie
  seulement `127.0.0.1:${PORT_ESSAI:-3481}:8080` (`ports: !override`). Le mot de passe y est donc exigé aussi.
- Limites (Mo) : postgres 512, redis 192, s3 384, api 640, worker 384, web 512, proxy 128, mailpit 128 : les deux piles
  tiennent sous 8 Go. La pile d'essai est éteinte hors des essais.
- `make demo PILE=essai` : `run --rm api python manage.py donnees_demo`. `PILE=production` : refusé par `make` **et** par
  Django.
- A1 : les refus deviennent `if not settings.DEMONSTRATION_PERMISE`. Le préfixe `d` et `/demo/…` restent fermés en
  essai : ne pas les toucher.

- [ ] **Étape 1** : `compose.bats` : `mailpit` en essai seulement et sans port ni relais, aucun port public,
  `sortie-courriel` interne, `FBSE_ENV=essai` sur `api`, `worker`, `web`, `migrer`, limites sous 3000 Mo. Si A1 :
  `test_demo_permise_en_essai`, `test_demo_refusee_en_production_sans_aucune_ecriture`. Échec.
- [ ] **Étape 2** : implémenter. Sans A1 : livrer la pile sans `demo` et le signaler (`Statut: PARTIAL`).
- [ ] **Étape 3** : vert ; commit `feat(production): ajoute la pile d'essai, dont les e-mails ne sortent pas`.

### Tâche 5 : preuve sur les images réelles

**Fichiers :** créer `docker/prod/verifier.sh`, `docker/prod/tests/verifier.bats` ; modifier `Makefile`.

**Produit :** `make prod-verifier` (rejouée par les lots 5 et 10). Secrets au hasard dans un dossier temporaire, projets
`fbse-verif` puis `fbse-verif-essai`, **l'un après l'autre** ; un `trap` supprime nommément conteneurs, volumes, réseaux
et fichiers. Attentes bornées sur la santé. Un échec nomme le point, jamais un secret.

1. **Couches** : aucune valeur tirée dans `docker save`, `history --no-trunc` ni `image inspect` ; aucun `.env*`,
   `tests/` ni `*.pem` dans les trois images ; polices TTF présentes dans `web`.
2. **Refus** : sans `SECRET_KEY` ; `DB_PASSWORD=fbse` ; `FBSE_ENV=local` ; `FBSE_ENV` vide ; `EMAIL_HOST=mailpit` en
   production : `api`, `worker`, `web` (pour ses variables) sortent en erreur avec le nom.
3. **Droits** : `id -u` non nul dans chaque service ; aucun montage `bind`.
4. **Production** (`https://fbse.test`, certificat interne) : accueil 200, `www` redirigé, `/api/v1/sante` 200 ; aucune
   réponse ne contient `construction.invalid` ; pas de service `mailpit` ; `/demo/composants`, `/en/demo/mesure`,
   `/fr/demo/composants`, avec et sans `RSC: 1`, et un lien `/d/…` : 404 ; `make demo` refusé, zéro `@demo.example`.
5. **Cloisonnement** : ports du `proxy` seuls ; depuis `web`, `postgres`, `redis`, `s3` ne se résolvent pas.
6. **Journaux de PostgreSQL** : après une instruction en erreur portant un terme témoin au hasard, le terme est absent ;
   la migration `pg_trgm` est passée ; les dix réglages sont lus par `SHOW`. Le script tourne en `PILOTE_JOURNAL=local`.
7. **Essai** : 401 sans mot de passe (site et `/_mailpit/`) ; `demo` réussit ; `/demo/composants` reste 404 ; une
   affiche se génère (200) ; un code de connexion au panel arrive dans Mailpit ; depuis `worker` et `mailpit`, aucune
   connexion hors du réseau, même avec un serveur SMTP extérieur saisi au panel.
8. **Essai derrière la production** : le seul `proxy` de production à côté de l'essai : `ESSAI_DOMAINE` rend 401 puis
   200.

- [ ] **Étape 1** : `verifier.bats` (faux `docker` dans le `PATH`) : nettoyage après un échec ; jamais `prune` ni
  `down -v` hors des projets `fbse-verif*`. Échec.
- [ ] **Étape 2** : écrire le script ; `make prod-verifier` vert ; chaque point vu rouge une fois en retirant sa
  protection, puis remis.
- [ ] **Étape 3** : commit `test(production): prouve les refus, les droits et l'absence de secrets dans les images`.

### Tâche 6 : documentation des secrets

**Fichiers :** créer `docs/exploitation/secrets.md`.

En français simple : le fichier, ses droits (600) ; **toutes** les variables (rôle, obligatoire, qui la fournit,
remplacement, effet) ; `make prod-secrets` ; empreinte du mot de passe d'essai (`caddy hash-password`, entre apostrophes
à cause des `$`) ; `SECRET_KEY_FALLBACKS` ; `DB_PASSWORD` à changer aussi dans PostgreSQL ; secret fuité ; en essai, les
codes se lisent à `/_mailpit/`.

- [ ] Test d'abord (`compose.bats` : chaque variable de l'exemple figure dans le document), rouge, puis rédaction ;
  commit `docs(exploitation): liste les secrets et leur remplacement`.

### Tâche 7 : vérification du lot

- [ ] `make lint`, `make typecheck`, `make prod-tests`, `make scripts-test`.
- [ ] `make test-cible T=.` ; `make coverage-diff BASE=feature/mise-en-production` : 100 %.
- [ ] `make check-generated` ; `make migrations-check` : sans objet.
- [ ] `make prod-construire`, `make prod-verifier`.
- [ ] `make e2e-fixtures`, `make e2e` sur la pile de développement (jeton e2e du superviseur) ; `make poids`.
- [ ] Aucune interface nouvelle. Contrôle visuel de l'accueil **servi par la pile de production** à 375, 768, 1024, 1440
  et 1920 px : styles, polices et images présents.
- [ ] Périmètre : `make devteam-perimetre LOT=1-images PLAN=docs/superpowers/plans/mise-en-production/1-images.md
  BASE=origin/feature/mise-en-production` : « Périmètre OK ».
- [ ] Critères (§ 13), parts couvertes : aucun secret dans les images ; seuls les ports prévus répondent ;
  démonstrations refusées sur les images réelles (§ 8).
- [ ] Rapport final : `Statut`, tâches, commits, commandes et résultats ; à signaler :
  - lot 2 : tenir `routes.caddy` avec `docker/Caddyfile` ; en essai, deux proxys devant le visiteur ;
  - lot 3 : réseau `donnees` interne, prévoir sa sortie ; lot 7 : preuve de `journald` sur le serveur ;
  - lot 5 : `IMAGE_*` par empreinte, `migrer` séparé, `make prod-verifier` en CI ;
  - lot 8 : mesurer sur `fbse-charge` (`compose.prod.yml` seul), l'essai ayant des limites plus basses ;
  - porteur : l'`EMAIL_HOST` de secours n'a ni identifiant ni chiffrement.
