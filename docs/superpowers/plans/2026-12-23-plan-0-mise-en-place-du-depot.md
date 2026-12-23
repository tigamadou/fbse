# Plan 0 : mise en place du dépôt

> **Chemins** : ce plan a été exécuté avec `api/`, `web/` et `e2e/` à la racine. Ils sont depuis dans `apps/api/`,
> `apps/web/` et `apps/web/e2e/`.

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Objectif :** un dépôt où Next.js, Django et leurs services tournent dans Docker, avec tests, CI et environnements d'agent, prêt pour `/devteam:demarrer`.

**Architecture :** un seul dépôt. Une pile d'infrastructure partagée (PostgreSQL, Redis, S3, Mailpit) et une pile applicative (api, worker, web, proxy) lancée une fois pour le dépôt principal et une fois par lot d'agent. Un proxy Caddy sert le web, l'API et les fichiers publics sous une seule origine.

**Stack :** Python 3.14, Django 6.1, Django REST Framework, drf-spectacular, Celery ; Node 24, Next.js 16, React 19, TypeScript, Sass ; PostgreSQL 18, Redis 8, RustFS 1.1.0, Mailpit 1.35, Caddy 2 ; pytest, Vitest, Playwright.

**Spec :** [conception d'ensemble v1](../specs/2026-12-23-plateforme-fbse-v1-design.md), surtout § 3, § 5 et § 9.

## Contraintes globales

- Sur la machine : seulement `docker`, `make`, `git`, `gh`. `make` est en version 3.81 et bash en 3.2 (macOS) : pas de syntaxe plus récente.
- Aucun framework CSS, aucune bibliothèque de composants UI. SCSS natif avec `@use`, jamais `@import`.
- Pas d'admin Django : `django.contrib.admin` n'est pas installé.
- Next.js ne se connecte jamais à la base.
- Dépôt public : aucun secret, aucune donnée réelle. Les identifiants écrits dans Compose ne servent qu'en local.
- Aucun fichier `jeu-*.jpg` dans git. `fbse-handoff/` reste ignoré et n'est jamais modifié ni supprimé.
- Aucun déploiement.
- Images Docker à version fixée, jamais `latest`. Bibliothèques : dernière version stable compatible avec les majeures ci-dessus, figée par `uv.lock` et `package-lock.json`. Si la dernière version de TypeScript ou d'ESLint n'est pas gérée par Next.js, prendre la plus récente qui l'est.
- Code, commentaires et textes en français, avec accents dans les textes. Commits Conventional Commits en français, une ligne.
- Ports locaux, sur `127.0.0.1` : site `3400`, Mailpit `3401`, S3 `3402`, agents `3410` à `3419`. (8025, 8080 et 8081 sont pris par un autre projet.)

## Points de vigilance

Chaque ligne a son test dans la tâche indiquée.

1. L'API ne répond pas : la page d'accueil s'affiche quand même et le signale (tâche 5).
2. Un e-mail demandé dans une transaction annulée ne part pas, et une tâche rejouée ne l'envoie pas deux fois (tâche 3).
3. Une commande de test lancée avec un chemin vide ou inconnu échoue au lieu de passer sans rien tester (tâche 7).
4. Deux lots actifs en même temps : le proxy de l'un n'appelle jamais l'API de l'autre (tâche 9).
5. Tests lancés contre une base qui n'est pas la base de test du lot : refus avant toute écriture (tâche 2).

## Carte des fichiers

| Chemin | Rôle |
|---|---|
| `CLAUDE.md` | Règles du projet pour les agents |
| `docs/kit/`, `docs/composants/` | Fiches du kit ; un fichier par composant |
| `design/` | Maquettes, captures, images d'illustration |
| `compose.infra.yml` | postgres, redis, s3, mailpit |
| `compose.apps.yml` | api, worker, web, proxy, e2e, outils |
| `compose.agent.yml` | Réseaux externes pour un lot |
| `docker/` | `api.Dockerfile`, `web.Dockerfile`, `outils.Dockerfile`, `Caddyfile` |
| `api/config/` | Réglages, URLs, Celery |
| `api/apps/<domaine>/` | Une app Django par domaine : `noyau`, `comptes`, `courriel` |
| `web/src/app/`, `web/src/composants/`, `web/src/api/`, `web/src/styles/` | Pages, composants, client d'API, socle SCSS |
| `e2e/` | Playwright |
| `make/standard.mk`, `scripts/` | Cibles du contrat et leurs scripts |
| `devteam.agent.conf`, `scripts/devteam-adaptateurs/` | Environnements d'agent |

**Règles qui évitent les conflits entre agents**, à respecter dès maintenant :

- Une app Django est découverte par la présence de `api/apps/<domaine>/apps.py`. Ses routes sont dans son propre `urls.py`, ses données de démonstration dans son propre `demo.py`. Aucune liste centrale à modifier.
- Un composant React importe son propre fichier SCSS, placé à côté de lui. Pas d'index central de composants.
- Le registre des composants devient un dossier : un fichier par composant.

**Réseaux Docker.** Docker rend un service joignable par son nom sur chaque réseau où il se trouve : si `web` et `proxy` partageaient le réseau d'infrastructure, `api` pourrait désigner l'API d'un autre lot. D'où trois réseaux :

| Réseau | Membres |
|---|---|
| `default` (un par projet) | api, web, proxy, e2e |
| `fbse_infra` (partagé) | postgres, redis, s3, mailpit, et tous les api et worker |
| `fbse_fichiers` (partagé) | s3 et tous les proxy |

---

### Task 1: versionner le kit et poser les règles

**Fichiers :**
- Créer : `CLAUDE.md`, `design/`, `docs/kit/`, `docs/composants/README.md`, `web/src/styles/`, `web/public/fonts/`, `scripts/verifier-kit.sh`
- Modifier : `.gitignore`, `README.md`
- Retirer de git : `.DS_Store`

**Interfaces :**
- Produit : `design/source/`, `design/screens/`, `design/img/`, `docs/kit/lots/<lot>.md`, `web/src/styles/{abstracts,base,layout}/`, polices servies sous `/fonts/`.

- [ ] **Étape 1 :** créer la branche `feature/mise-en-place` depuis `develop`.
- [ ] **Étape 2 :** écrire `scripts/verifier-kit.sh`, qui échoue avec la liste des écarts si une de ces conditions est fausse :
  - `git ls-files` ne contient ni `jeu-*.jpg`, ni `.DS_Store`, ni `fbse-handoff/` ;
  - `docs/kit/` et `CLAUDE.md` ne contiennent ni `vanilla`, ni `npm run css`, ni `styleguide.html`, ni `Prompt à donner` ;
  - les 9 fiches de lot, les 29 sources `.dc.html` et les 29 captures `.jpg` sont présentes.
- [ ] **Étape 3 :** le lancer. Attendu : échec.
- [ ] **Étape 4 :** `.gitignore` : `/fbse-handoff`, `.DS_Store`, `jeu-*.jpg`, `.agent.env`, `.superpowers/`, `node_modules/`, `.next/`, `__pycache__/`, `.venv/`, `couverture/`, `e2e/resultats/`. Retirer `.DS_Store` de l'index.
- [ ] **Étape 5 :** copier le kit : `design/{source,screens,README.md}`, `docs/` vers `docs/kit/`, `scss/{abstracts,base,layout}` vers `web/src/styles/`, polices et licences vers `web/public/fonts/`, `hero-*.jpg` et `CREDITS.md` vers `design/img/`. Ne pas copier `package.json`, `scss/components`, `scss/pages`, ni les images `jeu-*`.
- [ ] **Étape 6 :** adapter les fiches :
  - retirer la section « Prompt à donner à Claude Code » de chaque lot ;
  - remplacer « JavaScript vanilla » par « composants serveur par défaut, composants client seulement pour une interaction ; contenu et liens utilisables sans JavaScript » ;
  - remplacer `npm run css` par « `make lint` et la construction du web passent », et `site/styleguide.html` par la route `/demo/composants` ;
  - `04-conventions-js.md` : modules `data-component` remplacés par des composants React dans `web/src/composants/<Nom>/` ; attributs ARIA, mouvement réduit et textes en dictionnaire inchangés ;
  - `05-composants.md` remplacé par `docs/composants/README.md` : un fichier `<nom-bem>.md` par composant (rôle, fichiers, pages, statut) ;
  - `01-lots.md` : ajouter en tête que l'ordre qui fait foi est celui de la spec § 4 ;
  - mettre à jour les chemins du kit.
- [ ] **Étape 7 :** `$font-path` vaut `'/fonts/'` dans `web/src/styles/base/_fonts.scss`.
- [ ] **Étape 8 :** écrire `CLAUDE.md` : règles du kit conservées (spec § 3), contraintes globales et règles anti-conflits de ce plan, commandes `make`, et ces règles de test : test écrit d'abord ; pas de mock de la base ni de l'ORM ; fabriques pour les données ; 100 % du code modifié couvert ; pas de `retry` pour masquer une instabilité ; contrôle visuel à 375, 768, 1024, 1440 et 1920 px.
- [ ] **Étape 9 :** relancer `scripts/verifier-kit.sh`. Attendu : code 0. Vérifier aussi `git diff --cached --name-only | grep jeu-` : vide.
- [ ] **Étape 10 :** commit `chore: versionne le kit de maquettes et les règles du projet`. La spec et ce plan en font partie.

### Task 2: infrastructure et squelette de l'API

**Fichiers :**
- Créer : `Makefile`, `compose.infra.yml`, `compose.apps.yml`, `docker/api.Dockerfile`, `api/pyproject.toml`, `api/uv.lock`, `api/manage.py`, `api/config/{settings,urls,celery,decouverte}.py`, `api/apps/noyau/`, `api/apps/comptes/`, `api/garde_fou.py`, `api/conftest.py`
- Tests : `api/tests/test_garde_fou.py`, `api/apps/noyau/tests/test_sante.py`, `api/apps/noyau/tests/test_demo.py`, `api/apps/comptes/tests/test_modele.py`

**Interfaces :**
- Produit :
  - Make : `COMPOSE`, `make help`, `make infra`, `make build`, `make up`, `make down`, `make logs`, `make demo`.
  - `config.decouverte.apps_locales() -> list[str]` : `["apps.comptes", "apps.courriel", …]`, trié.
  - `GET /api/v1/sante` : `{"statut": "ok"|"degrade", "services": {"base": bool, "cache": bool, "stockage": bool}}`, code 200 ou 503. `stockage` arrive en tâche 4.
  - `apps.comptes.models.Utilisateur` : `email` unique comme identifiant, pas de `username`. `AUTH_USER_MODEL = "comptes.Utilisateur"`.
  - `garde_fou.verifier_base_de_test(nom_base: str, lot: str) -> None`, lève `BaseInterdite`.
  - `manage.py donnees_demo` : appelle `charger() -> None` du module `demo` de chaque app qui en a un, dans une transaction.
  - Variables : `DB_NAME` (défaut `fbse`), `REDIS_DB_1` (cache, défaut 0), `REDIS_DB_2` (file, défaut 1), `S3_BUCKET` (défaut `fbse`), `AGENT_LOT` (défaut vide), `AGENT_PORT` (défaut 3400).

- [ ] **Étape 1 :** `compose.infra.yml` : `postgres:18` (volume nommé sur `/var/lib/postgresql`), `redis:8`, `rustfs/rustfs:1.1.0`, `axllent/mailpit:v1.35.1`, réseaux `fbse_infra` et `fbse_fichiers` avec `name:` fixé. Chaque service a un `healthcheck`. Aucun montage de fichier du dépôt : la pile doit être identique vue de n'importe quel worktree.
- [ ] **Étape 2 :** `compose.apps.yml` avec `api` et `worker`. Pas de `depends_on` vers l'infrastructure (un lot en lancerait une copie), pas de `container_name`. `api` applique les migrations puis lance le serveur de développement ; code monté depuis `./api`. Fins de ligne et propriétaire des fichiers créés : l'utilisateur de l'hôte.
- [ ] **Étape 3 :** `Makefile`, avec ce choix de pile, qui sert à toutes les cibles :

```make
-include .agent.env
ifdef AGENT_LOT
COMPOSE := docker compose -p fbse-ag-$(AGENT_LOT) -f compose.apps.yml -f compose.agent.yml
else
COMPOSE := docker compose -p fbse -f compose.infra.yml -f compose.apps.yml
endif
```

  `make infra` lance l'infrastructure et attend qu'elle soit saine ; dans un lot, elle ne fait rien. `make up` recrée les volumes anonymes (`-V`) pour suivre les changements de dépendances.
- [ ] **Étape 4 :** écrire les tests :

```python
# api/tests/test_garde_fou.py
@pytest.mark.parametrize("nom,lot", [("test_fbse", ""), ("test_fbse_2_actus", "2-actus")])
def test_accepte_la_base_de_test_du_lot(nom, lot):
    verifier_base_de_test(nom, lot)

@pytest.mark.parametrize("nom,lot", [
    ("fbse", ""), ("fbse_2_actus", "2-actus"), ("test_fbse", "2-actus"), ("test_fbse_3_x", "2-actus"), ("", ""),
])
def test_refuse_toute_autre_base(nom, lot):
    with pytest.raises(BaseInterdite):
        verifier_base_de_test(nom, lot)

# api/apps/noyau/tests/test_sante.py
def test_sante_ok(client, db):                     # 200, statut "ok", base et cache à True
def test_sante_degradee_si_le_cache_tombe(...):    # adresse Redis invalide : 503, "degrade", cache False, base True
def test_pas_d_admin_django(client, db):           # GET /admin/ : 404 ; "django.contrib.admin" absent d'INSTALLED_APPS

# api/apps/comptes/tests/test_modele.py
def test_email_unique_sans_tenir_compte_de_la_casse(db):   # "A@fbse.test" puis "a@fbse.test" : IntegrityError
def test_creation_sans_email_refusee(db):                  # ValueError

# api/apps/noyau/tests/test_demo.py
def test_donnees_demo_peut_etre_relancee(db):              # deux appels de suite sans erreur
```

- [ ] **Étape 5 :** les lancer : `$(COMPOSE) run --rm api pytest`. Attendu : échec, modules absents.
- [ ] **Étape 6 :** écrire le code. Le garde-fou compare à `test_fbse` ou `test_fbse_<lot, tirets remplacés par _>`. `conftest.py` l'appelle avant la création de la base, avec le nom de test réellement calculé par Django. Fuseau `Africa/Porto-Novo`, langue `fr`, langues `fr` et `en`. Réglages lus dans l'environnement ; hors local, une clé secrète absente empêche le démarrage.
- [ ] **Étape 7 :** relancer les tests, puis `make up` et `docker compose -p fbse ps`. Attendu : tests verts, tous les services `healthy`.
- [ ] **Étape 8 :** commit `feat(api): pose l'infrastructure et le squelette Django`.

### Task 3: e-mails en file

**Fichiers :**
- Créer : `api/apps/courriel/{apps,models,services,tasks}.py`, migration
- Tests : `api/apps/courriel/tests/test_envoi.py`, `api/apps/courriel/tests/test_mailpit.py`

**Interfaces :**
- Consomme : `config.celery`, `AGENT_LOT`.
- Produit :
  - `services.envoyer_courriel(destinataire: str, type_message: str, sujet: str, texte: str, html: str = "") -> EnvoiCourriel`, seul point d'envoi du projet.
  - `EnvoiCourriel` : `destinataire`, `type_message`, `sujet`, `texte`, `html`, `etat` (`en_attente`, `envoye`, `echec`), `erreur`, `tentatives`, `cree_le`, `envoye_le`.
  - `tasks.envoyer(envoi_id: int)`.

- [ ] **Étape 1 :** écrire les tests :

```python
def test_l_envoi_passe_par_la_file(...):          # à l'appel : etat "en_attente", aucun e-mail ; après la tâche : "envoye"
def test_transaction_annulee_rien_ne_part(...):   # rollback : aucune tâche publiée
def test_tache_rejouee_un_seul_envoi(...):        # envoyer(id) deux fois : un seul e-mail
def test_corps_efface_apres_envoi(...):           # texte et html vides une fois "envoye" (ils peuvent contenir des liens secrets)
def test_echec_definitif_est_journalise(...):     # serveur injoignable : 5 tentatives, etat "echec", erreur non vide
def test_retour_a_la_ligne_dans_le_sujet(...):    # "a\nBcc: x@y.z" : ValueError à l'appel, rien en base

# test_mailpit.py : vrai Mailpit
def test_message_marque_avec_le_lot(...):         # recherche « tag:lot-<lot ou principal> » : le message y est
```

- [ ] **Étape 2 :** les lancer. Attendu : échec.
- [ ] **Étape 3 :** écrire le code. Publication avec `transaction.on_commit`. Nouvelles tentatives espacées : 30 s, puis le double à chaque fois. Verrou de ligne pour éviter un double envoi. En-tête `X-Tags: lot-<AGENT_LOT ou "principal">`, que Mailpit transforme en étiquette (vérifié avec la version 1.35.1). Aucun réglage SMTP en base : c'est le plan 6.
- [ ] **Étape 4 :** relancer. Attendu : vert.
- [ ] **Étape 5 :** commit `feat(courriel): envoie les e-mails en file avec journal`.

### Task 4: stockage S3

**Fichiers :**
- Créer : `api/apps/noyau/stockage.py`, `api/apps/noyau/management/commands/preparer_stockage.py`
- Modifier : `api/config/settings.py`, `api/apps/noyau/sante.py`, `compose.apps.yml`
- Test : `api/apps/noyau/tests/test_stockage.py`

**Interfaces :**
- Produit : `StockagePublic` (préfixe `public/`, URL `/media/<chemin>`) et `StockagePrive` (préfixe `prive/`, URL signée valable 300 s), déclarés dans `STORAGES` sous `public` et `default`. Le stockage par défaut est le privé : un oubli ne publie rien.

- [ ] **Étape 1 :** écrire les tests, contre le vrai service, dans un bucket `<S3_BUCKET>-test` :

```python
def test_fichier_public_lisible_sans_identifiant(...):    # GET direct sur S3 : 200
def test_fichier_prive_refuse_sans_signature(...):        # GET direct : 403 ; URL signée : 200
def test_url_publique(...):                               # "/media/jeux/a.png"
def test_deux_fichiers_de_meme_nom_ne_s_ecrasent_pas(...)
def test_preparer_stockage_peut_etre_relancee(...)
def test_sante_signale_le_stockage(...):                  # bucket absent : 503, stockage False
```

- [ ] **Étape 2 :** les lancer. Attendu : échec.
- [ ] **Étape 3 :** écrire le code avec `django-storages`. `preparer_stockage` crée le bucket s'il manque et autorise `s3:GetObject` à tous sur `public/*` seulement (vérifié avec RustFS 1.1.0 : public 200, privé 403, signé 200). `api` la lance avant le serveur.
- [ ] **Étape 4 :** relancer. Attendu : vert.
- [ ] **Étape 5 :** commit `feat(api): stocke les fichiers dans S3, publics et privés séparés`.

### Task 5: web, proxy et contrat d'API

**Fichiers :**
- Créer : `docker/web.Dockerfile`, `docker/Caddyfile`, `web/package.json`, `web/package-lock.json`, `web/tsconfig.json`, `web/next.config.ts`, `web/vitest.config.ts`, `web/src/app/{layout,page}.tsx`, `web/src/app/globals.scss`, `web/src/api/{client.ts,schema.d.ts}`, `web/src/composants/EtatApi/{EtatApi.tsx,etat-api.scss,EtatApi.test.tsx}`, `api/openapi.yaml`
- Modifier : `compose.apps.yml`
- Test : `web/src/api/client.test.ts`

**Interfaces :**
- Consomme : `GET /api/v1/sante`.
- Produit : `lireSante(): Promise<Sante | null>` (`null` si l'API ne répond pas en 3 s) ; `<EtatApi sante={Sante | null} />` ; `api/openapi.yaml` et `web/src/api/schema.d.ts`, générés et versionnés ; site complet sur `http://localhost:3400`.

- [ ] **Étape 1 :** écrire les tests : `lireSante` rend l'objet typé sur 200 **et** sur 503, `null` sur erreur réseau et sur délai dépassé ; `EtatApi` affiche « API disponible », « API dégradée » avec les services en panne, ou « API indisponible ».
- [ ] **Étape 2 :** les lancer. Attendu : échec.
- [ ] **Étape 3 :** écrire le web. Page rendue à la demande, client `openapi-fetch` typé par le schéma, adresse interne `http://api:8000`. `globals.scss` charge `base` et `layout` ; `sassOptions` permet `@use 'abstracts' as *` depuis tout composant. `allowedDevOrigins` contient `proxy`, sinon Playwright est refusé par le serveur de développement. `node_modules` et `.next` dans des volumes anonymes.
- [ ] **Étape 4 :** `Caddyfile` : `/api/*` vers `api:8000` ; `/media/*` vers `s3:9000/<S3_BUCKET>/public/*`, en lecture seule (`GET`, `HEAD`) ; le reste vers `web:3000`. Proxy publié sur `127.0.0.1:${AGENT_PORT:-3400}`.
- [ ] **Étape 5 :** lancer `make up`, puis vérifier avec `docker compose -p fbse exec` : `/` contient « API disponible », `/api/v1/sante` rend 200, un fichier public passe par `/media/`, un `PUT` sur `/media/` est refusé, `/media/../prive/<fichier>` ne rend jamais le fichier. Arrêter `api` : `/` rend toujours 200 avec « API indisponible ».
- [ ] **Étape 6 :** commit `feat(web): affiche l'état de l'API derrière un proxy unique`.

### Task 6: tests de bout en bout

**Fichiers :**
- Créer : `e2e/package.json`, `e2e/package-lock.json`, `e2e/playwright.config.ts`, `e2e/tests/accueil.spec.ts`
- Modifier : `compose.apps.yml` (service `e2e`, profil Compose `e2e`)

**Interfaces :**
- Produit : cinq projets Playwright nommés `375`, `768`, `1024`, `1440`, `1920` ; `verifierAccessibilite(page: Page): Promise<void>` dans `e2e/outils/accessibilite.ts` ; captures dans `e2e/resultats/`.

- [ ] **Étape 1 :** écrire les tests de l'accueil : état de l'API visible ; état toujours visible avec JavaScript désactivé ; aucune violation axe WCAG 2.1 A et AA ; aucun défilement horizontal ; police Geist chargée depuis `/fonts/` ; une capture par largeur.
- [ ] **Étape 2 :** les lancer avec `BASE_URL=http://proxy`. Corriger la page jusqu'au vert. L'image Playwright a exactement la version du paquet npm.
- [ ] **Étape 3 :** les casser exprès (retirer `lang` de `<html>`), vérifier l'échec, puis rétablir.
- [ ] **Étape 4 :** commit `test(e2e): vérifie l'accueil aux cinq largeurs`.

### Task 7: cibles `make` du contrat

**Fichiers :**
- Créer : `make/standard.mk`, `scripts/test-cible.sh`, `scripts/coverage-diff.sh`, `docker/outils.Dockerfile`, configurations ruff, mypy, ESLint, Stylelint et Prettier
- Modifier : `Makefile`
- Tests : `scripts/tests/test-cible.bats`, `scripts/tests/coverage-diff.bats`

**Interfaces :**
- Produit, toutes utilisables depuis le dépôt principal et depuis un lot :

| Cible | Effet |
|---|---|
| `test-cible T="…"` | `api/…` vers pytest, `web/…` vers Vitest, `.` vers les deux ; plusieurs chemins permis |
| `coverage-diff BASE=…` | 100 % des lignes modifiées couvertes, API et web |
| `lint` | ruff (règles et format), ESLint, Stylelint, Prettier, `scripts/verifier-kit.sh` |
| `format` | Corrige ce qui peut l'être |
| `typecheck` | mypy strict, `tsc --noEmit` |
| `generate` | `api/openapi.yaml` puis `web/src/api/schema.d.ts` |
| `check-generated` | `generate`, puis échec si git voit une différence |
| `migrations-check` | `makemigrations --check --dry-run` |
| `e2e-fixtures` | Migrations puis `donnees_demo` |
| `e2e` | Playwright sur la pile en cours |
| `scripts-test` | Tests bats de `scripts/`, en conteneur |

- [ ] **Étape 1 :** écrire les tests bats de `test-cible.sh`, avec un faux `docker` : chemins mixtes répartis vers les bons outils ; `T` vide, chemin inexistant ou hors de `api/` et `web/` : code 2 et message ; échec de pytest **ou** de Vitest : code non nul, les deux ayant tourné.
- [ ] **Étape 2 :** écrire ceux de `coverage-diff.sh` : `BASE` absente ou introuvable, code 2.
- [ ] **Étape 3 :** les lancer. Attendu : échec. Écrire ensuite scripts et cibles.
- [ ] **Étape 4 :** `coverage-diff.sh` suit cette méthode, vérifiée dans un worktree avec diff-cover 12.0.0 :
  - rapports produits sur **tout** le code source (un fichier jamais importé serait sinon ignoré) : XML pour l'API, LCOV pour le web ;
  - conteneur `outils` avec le worktree **et** le dossier git commun montés à leur chemin réel, le second en lecture seule : le `.git` d'un worktree pointe hors de celui-ci ;
  - `<source>/app</source>` remplacé par le chemin réel de `api/` ; lignes `SF:` préfixées par `web/` ;
  - deux appels à `diff-cover`, qui refuse de mélanger XML et LCOV ; code non nul si l'un échoue.
- [ ] **Étape 5 :** Stylelint interdit les couleurs en dur et `@import` hors de `web/src/styles/abstracts/`, et impose les préfixes `l-`, `c-`, `p-`, `u-`, `is-`, `has-`.
- [ ] **Étape 6 :** vérifier que chaque contrôle détecte vraiment une faute, une par une, puis annuler : couleur `#fff` dans `etat-api.scss` (`lint`) ; champ ajouté à la réponse de santé (`check-generated`) ; champ ajouté à `EnvoiCourriel` (`migrations-check`) ; fonction non testée (`coverage-diff BASE=develop`) ; type faux (`typecheck`).
- [ ] **Étape 7 :** lancer toutes les cibles. Attendu : code 0 partout.
- [ ] **Étape 8 :** commit `build: ajoute les cibles make du contrat devteam`.

### Task 8: intégration continue

**Fichiers :**
- Créer : `.github/workflows/ci.yml`

**Interfaces :**
- Produit : le check `ci-ok`.

- [ ] **Étape 1 :** écrire le workflow : sur toute PR et sur push vers `develop` ; `permissions: contents: read` ; un job par cible (`lint`, `typecheck`, `test-cible T=.`, `check-generated`, `migrations-check`, `scripts-test`, `e2e-fixtures` puis `e2e`) ; captures Playwright gardées en artefact si échec ; `ci-ok` dépend de tous. Contrairement au modèle devteam, `ci-ok` n'accepte que `success` : aucun job n'est facultatif.
- [ ] **Étape 2 :** commit `ci: vérifie chaque PR avec un check unique`.
- [ ] **Étape 3 :** **demander l'accord du porteur**, puis pousser la branche et ouvrir la PR vers `develop`. Attendu : `ci-ok` vert.
- [ ] **Étape 4 :** pousser un commit qui casse un test, vérifier que `ci-ok` est rouge, puis l'annuler par un nouveau commit.

### Task 9: environnements d'agent

**Fichiers :**
- Créer : `compose.agent.yml`, `devteam.agent.conf`, `scripts/devteam-adaptateurs/{postgres,redis,s3,port}.sh`, `scripts/tests/adaptateurs.bats`
- Copiés par le kit devteam : `make/devteam.mk`, `make/devteam-agent.mk`, `scripts/devteam/`
- Modifier : `Makefile` (inclusions du modèle `makefile-inclusions.mk`)

**Interfaces :**
- Consomme : les variables de la tâche 2, `COMPOSE`.
- Produit : `make agent-up LOT= PROFIL= BASE=`, `make agent-down LOT=`, `make agent-status`. Profils : `web` (web, proxy), `api` (api, worker), `complet` (les quatre).

- [ ] **Étape 1 :** écrire les tests bats des adaptateurs :
  - `postgres.sh variables 2-actus fbse_2-actus` rend `export DB_NAME=fbse_2_actus` : le modèle fourni refuse les tirets, alors que les noms de lot en contiennent ;
  - `s3.sh variables 2-actus fbse-2-actus` rend `export S3_BUCKET=fbse-2-actus` ;
  - ports 3410 à 3419 tous pris : code 75.
- [ ] **Étape 2 :** les lancer. Attendu : échec. Copier ensuite les modèles du plugin et les ajuster. `s3.sh` ne crée rien : `preparer_stockage` s'en charge au démarrage de l'API. `postgres.sh` crée la base.
- [ ] **Étape 3 :** `compose.agent.yml` déclare `fbse_infra` et `fbse_fichiers` comme réseaux externes.
- [ ] **Étape 4 :** `devteam.agent.conf` : projet `fbse`, ressources `postgres:fbse_{lot} redis:2 s3:fbse-{lot} port:3410-3419`, services d'infrastructure `postgres redis s3 mailpit`, fichiers `compose.apps.yml compose.agent.yml`, marge 1500 Mo. Copier le kit avec `outils/kit.sh appliquer`.
- [ ] **Étape 5 :** commiter (le moteur lit les fichiers depuis la branche de base), puis lancer deux lots `essai-a` et `essai-b`, profil `complet`, base `feature/mise-en-place`. Vérifier :
  - chaque site répond sur son port ;
  - après arrêt de l'`api` de `essai-a`, son site affiche « API indisponible » alors que `essai-b` tourne : preuve qu'il n'appelle pas l'API de l'autre lot ;
  - un e-mail et un fichier créés dans `essai-a` sont invisibles depuis `essai-b` ;
  - `make test-cible T=.` passe dans les deux lots en même temps ;
  - `make coverage-diff BASE=develop` et `make e2e` passent dans un lot.
- [ ] **Étape 6 :** mesurer la mémoire : pile principale au repos, puis chaque profil seul, au repos et pendant tests, types et e2e. Inscrire le pic arrondi dans `devteam.agent.conf`.
- [ ] **Étape 7 :** `make agent-down` des deux lots. Supprimer ensuite uniquement ce que cet essai a créé : worktrees, branches, bases et buckets `essai-a` et `essai-b`.
- [ ] **Étape 8 :** commit `build: ajoute les environnements d'agent isolés`.

### Task 10: conformité devteam et clôture

**Fichiers :**
- Créer : `.claude/devteam.projet.md`, `.claude/settings.json`
- Modifier : `README.md`

- [ ] **Étape 1 :** `.claude/devteam.projet.md` à partir du modèle du plugin, libellés exacts conservés. Valeurs :
  - Garde-fou : `api/garde_fou.py` ; Intégration : `develop` ; protégées : `main`, `develop` ; Check requis : `ci-ok` ;
  - Document : `devteam.agent.conf` ; Jeton e2e : 1 ; Générés : `api/openapi.yaml`, `web/src/api/schema.d.ts` ;
  - stack principale : `make up`, vérifiée par `docker compose -p fbse ps` ;
  - specs : `docs/superpowers/specs`, plans : `docs/superpowers/plans/<slug>/<n>-<lot>.md` ;
  - commits : Conventional Commits en français, une ligne.
- [ ] **Étape 2 :** `.claude/settings.json` à partir du modèle du plugin.
- [ ] **Étape 3 :** `README.md` : prérequis, `make up`, adresses locales (site, Mailpit, S3), commandes courantes, liens vers la spec et les plans.
- [ ] **Étape 4 :** lancer `diagnostic.sh`. Attendu : `structure ok`, neuf lignes `rempli`, code 0. Vérifier à la main que le fichier projet ne cite aucune commande hôte interdite et que l'outil `create_scheduled_task` est disponible.
- [ ] **Étape 5 :** depuis un clone neuf dans un dossier temporaire, avec la pile principale arrêtée : `make up` et `make test-cible T=.` passent sans étape manuelle.
- [ ] **Étape 6 :** commit `docs: déclare le projet conforme à devteam`, puis pousser. Attendu : `ci-ok` vert.
- [ ] **Étape 7 :** **demander l'accord du porteur** pour protéger `develop` : `ci-ok` obligatoire, administrateurs compris (les agents utilisent son compte), pas de push forcé.
- [ ] **Étape 8 :** remettre la PR au porteur, qui la fusionne.

## Reporté volontairement

- Budget de poids des pages, langues, page de démonstration des composants : plan 1.
- Accès du navigateur aux fichiers privés : plan 5, avec la réclamation de profil.
- Reprise des e-mails restés « en attente » parce que la file était injoignable à l'envoi : au plus tard au plan 5, avant
  les liens de confirmation de compte.
- Réglages SMTP dans l'administration et leur test : plan 6.
- Images Docker de production : plan 8.
