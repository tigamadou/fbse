# Valeurs du projet pour devteam

Réponses de ce projet au contrat de devteam : une section par clé. Les lignes de la forme `- Libellé : …` sont lues
par le diagnostic : garder leur libellé exact. Les chiffres de budget ne sont **jamais recopiés ici** : ils vivent
dans le document cité par `budget`.

## docker

Toutes les commandes de build, test, lint et génération passent par des cibles `make` qui lancent des conteneurs.
Sur l'hôte : `docker`, `make`, `git`, `gh` seulement. Après un changement de dépendances : `make build`, puis `make up`.

## agent_env

- `make agent-up LOT=<lot> PROFIL=<profil> BASE=<branche>`, `make agent-down LOT=<lot>`, `make agent-status`.
- Profils : `web` (site sans API), `api` (API et file de tâches), `complet` (les deux ; nécessaire pour `make e2e`).
- Worktree `../fbse-wt-<lot>` ; projet Compose `fbse-ag-<lot>` ; site du lot sur `http://localhost:<AGENT_PORT>`, port
  écrit dans `.agent.env` (3410 à 3419).
- Worktree d'intégration `../fbse-wt-integration` sur `feature/<slug>`. Juste après sa création, y lancer
  `make env-worktree`, puis `make up` : il reçoit ses propres base, bucket et port. De même pour tout worktree créé à la
  main, qui doit s'appeler `../fbse-wt-<nom>`. Sans cela, les cibles `make` y refusent de tourner.
- « Pas de place » de `agent-up` : ligne `agent-env : pas de place : …` (code 75 du script, réessayer plus tard) ;
  autres échecs = erreur.
- La stack principale se lance toujours depuis le dépôt principal.
- Nettoyage final d'un lot fusionné, en plus du worktree et de la branche : base `fbse_<lot>` (tirets remplacés par
  `_`), buckets `fbse-<lot>` et `fbse-<lot>--test`, images `fbse-ag-<lot>-*`.

## isolation

- Ressources isolées par lot : base et base de test, deux bases Redis (cache et file), bucket S3 et bucket de test, port
  du site. Mailpit est commun : chaque lot retrouve ses messages par l'étiquette `tag:lot-<lot>` ; un test ne vide jamais
  la boîte.
- Garde-fou : `apps/api/garde_fou.py`

## cibles

Toutes lancées depuis le worktree : `make test-cible T=<chemins>`, `make coverage-diff BASE=<branche>`, `make lint`,
`make typecheck`, `make generate`, `make check-generated`, `make migrations-check`, `make e2e-fixtures`, `make e2e`, `make poids`.

- `test-cible` : chemins depuis la racine, `apps/api/…` ou `apps/web/…`, plusieurs permis ; `.` lance tout. Un chemin inconnu ou
  sans test échoue.
- `test-cible` et `coverage-diff` emploient la même base de test : ne pas les lancer en même temps dans un même lot.
- `e2e` : pile du lot lancée et `make e2e-fixtures` passé ; tests dans `apps/web/e2e/tests/` ; un seul fichier avec `ARGS="tests/<fichier>"`.
- `poids` : compile le site pour la production et le mesure avec sa propre pile jetable (base, stockage, API, données de
  démonstration) ; ne touche à aucune pile en cours.
- `format` corrige la mise en forme avant `lint`.

## branches

- Intégration : `develop`
- Protégées : `main`, `develop`.
- Nommage : `feature/<slug>`, `feature/<slug>-<lot>`, `fix/<slug>-<sujet>`.
- PR de lot vers `feature/<slug>`, fusionnée en merge commit par le lead dev ; PR finale vers la branche
  d'intégration, **jamais fusionnée par un agent**.
- Commits : Conventional Commits en français, une ligne ; aucune mention d'IA, aucun trailer.

## ci

- Check requis : `ci-ok`
- Déclenché sur toute PR. `gh` authentifié (`gh auth status`).

## budget

- Document : `devteam.agent.conf`
- Jeton e2e : 1

## generes_migrations

- Générés : `apps/api/openapi.yaml`, `apps/web/src/api/schema.d.ts`
- En conflit sur un fichier généré : prendre un côté, `make generate`, puis `make check-generated`.
- Migrations : les modèles et migrations d'une app appartiennent à **un seul lot actif** ; un modèle partagé remonte
  dans un lot amont. `make migrations-check` à chaque fusion.

## taches_planifiees

Application de bureau Claude ouverte, machine éveillée, Docker lancé.

## stack_principale

Démarrage : `make up` ; vérification : `docker compose -p fbse ps` (tous les services sains).

## notification

Outil `PushNotification` s'il est disponible dans la session, sinon une ligne `NOTIF …` dans
`.superpowers/sdd/<slug>/state.md`.

## plans

- Specs : `docs/superpowers/specs` ; plans : `docs/superpowers/plans/<slug>/<n>-<lot>.md` + `README.md` de la mission.
- Labels : `devteam:<slug>`, `lot:<id>`, `role:dev`, `role:testeur`, `role:planificateur`, `type:lot`, `type:ci`,
  `type:test`, `type:revue`, `etat:pret`, `etat:en-cours`, `etat:en-revue`, `etat:a-corriger`, `etat:bloque`,
  `revue:ok`.
