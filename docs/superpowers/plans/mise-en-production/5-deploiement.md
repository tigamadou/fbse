# Déploiement et retour en arrière : plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche, tests d'abord, cases `- [ ]`.

**Objectif** : déployer par un bouton validé par le porteur, revenir sans toucher à la base, refuser les migrations
incompatibles, et le prouver en local.

**Architecture** : la logique est dans des scripts testés, appelés par le workflow. La configuration ne passe jamais par
la clé SSH : le serveur la prend à l'étiquette dans le dépôt public. `make deployer` sauvegarde, migre, remplace,
contrôle, et revient seul en cas d'échec.

**Stack** : GitHub Actions, Docker Compose, Bash, Python, Django, bats.

**Spec** : `docs/superpowers/specs/2026-12-28-8-mise-en-production.md` (§ 5 ; § 16 « Organisation du travail » fait
autorité). Mission `mise-en-production`, lot `5-deploiement` sur 11. Critères du § 13 : déploiement, échec, retour et page
de secours démontrés (en local) ; aucun secret dans le dépôt.

## Exécution

- **Mission** : `mise-en-production` · **Issue** : à compléter au lancement
- **Branche** : `feature/mise-en-production-5-deploiement` · **Base** : `feature/mise-en-production` · **Profil** : complet
- **Dépendances** (à fusionner avant) : `1-images`, `2-durcissement`.
- `make` dans le worktree du lot. Un commit par tâche, Conventional Commits en français, une ligne, sans trailer ni
  mention d'IA. Jamais de commit sur `develop`, `main` ou la branche de mission, ni `--force`, `--no-verify`, fusion ou
  **étiquette dans le vrai dépôt**.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Juge des migrations compatibles · `feature/mise-en-production-5-deploiement`
- [ ] **Tâche 2** Migrations depuis la dernière version
- [ ] **Tâche 3** `make deployer`, `make revenir`, contrôles
- [ ] **Tâche 4** Commandes d'exploitation sur la pile déployée
- [ ] **Tâche 5** Porte du serveur et arrivée d'une version
- [ ] **Tâche 6** Répétition sur une pile locale
- [ ] **Tâche 7** Workflow inactif et jobs de CI
- [ ] **Tâche 8** Documentation
- [ ] **Tâche 9** Vérification du lot

> Reprise : (vide)

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Cibles : `CIBLE=production` ou `CIBLE=essai` ; un serveur marqué refuse d'agir sans elle. `sauvegarder` et la restauration sont dans `make/sauvegarde.mk` (3) ; `deployer`, `revenir`, `controle-ouverture`, `textes-legaux-preparer` et `demo` d'essai dans `make/production.mk` (5) ; `admin-premier` et `admin-secours` restent dans `make/administration.mk` (6a).
- Images nommées par `IMAGE_API`, `IMAGE_WEB` et `IMAGE_PROXY` ; aucune migration au démarrage d'un conteneur ; `stop_grace_period` du worker plus long que sa plus longue tâche. Toute image du serveur est inscrite dans `scripts/deploiement/images.txt` (lot 5).
- La CI lance aussi `make prod-tests` (1), `make securite-proxy` (2) et `make charge-test` (8), chacun quand ses fichiers changent.
- Sans registre, une version arrive par une archive vérifiée. Une migration sous dérogation demande la maintenance, activée au panel et vérifiée par `deployer`.

## Fichiers du lot (exclusifs)

Règle commune des nouveaux composants : sans objet.

- `.github/workflows/**`
- `scripts/deploiement/**` [nouveau] (tests dans `tests/`, répétition dans `essai/`)
- `scripts/migrations-compatibles*` [nouveau]
- `Makefile`
- `make/production.mk` [nouveau]
- `docs/exploitation/deployer.md` [nouveau]
- `docs/superpowers/plans/mise-en-production/5-deploiement.md` (ce plan : Avancement)

## Fichiers en lecture seule

`compose*.yml`, `docker/**`, `apps/**`, `charge/**`, `.env.production.example`, les autres `make/*.mk`,
`scripts/tests/**`, `scripts/ci-portee.sh`. Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## À vérifier au lancement

Un nom différent s'adapte ; une capacité absente arrête la tâche.

- Lot 1 : `make prod-construire` (version en argument), `make prod-demarrer` ; images `fbse-api`, `fbse-web`.
- Lot 1 : images de `compose.prod.yml` et `compose.essai.yml` données par `IMAGE_API`, `IMAGE_WEB`, `IMAGE_PROXY` ; services
  `api`, `worker`, `web`, `proxy` avec contrôle de santé ; images tierces figées par empreinte.
- Lot 1 : l'API ne lance **pas** `migrate` au démarrage.
- Lot 1 : `worker` reçoit `SIGTERM` ; `stop_grace_period` au moins égal à la plus longue tâche (proposé : 5 min).
- Lot 1 : pile démarrable en local ; nom de projet, ports, fichier de secrets par variable ; essai et production
  cohabitent (un seul port 443) ; variables du déploiement dans `.env.production.example`.
- Lot 1 : `Makefile` inclut `make/*.mk` ; sinon inclure `production`, `charge`, `sauvegarde` nommément, sans doublon.
- Lot 2 : page de secours (503, FR et EN) ; fichiers montés par le proxy ; mot de passe de la pile d'essai.
- Lot 3 : `make sauvegarder` (`make/sauvegarde.mk`), sur `$(COMPOSE)`, sortie non nulle en échec.
- Lots 3 et 7 : toute image construite pour le **serveur** s'ajoute à `scripts/deploiement/images.txt`.
- `manage.py controle_ouverture` (lot 4), `preparer_textes_legaux` (lot 9) ; `make charge-test` (lot 8).
- 6a : `admin-premier`, `admin-secours` sur `$(COMPOSE)` (`make/administration.mk`) ; `/api/v1/sante` répond en
  maintenance ; `/api/v1/site` rend `maintenance` ; `manage.py preparer_stockage`.
- 7a : extensions créées par les migrations de `recherche` (`pg_trgm`, `unaccent`).
- Les dix adresses d'`adresses.txt` (`/`, `/en`, `/actualites`, `/jeux`, `/tournois`, `/classements`, `/federation`,
  `/contact`, `/partenaires`, `/mentions-legales`) répondent 200 sur une base vide.

## Exceptions à demander au porteur

| Fichier ou action | Raison |
|---|---|
| `.github/workflows/deploiement.yml` [nouveau] | Déploiement, livré inactif |
| `.github/workflows/ci.yml` | Jobs `migrations`, `repetition`, `charge`, ajoutés à `ci-ok` |
| `Makefile`, `make/production.mk` | Choix de la pile (`CIBLE`), cibles d'exploitation |
| `scripts/deploiement/essai/{compose.repetition.yml,casse.Dockerfile}` | Surcharge et image cassée de la répétition |
| Pile locale `fbse-repetition*` | Crée puis supprime par leur nom volumes, réseaux, images ; aucun `prune` |
| Scripts destinés au serveur | `migrate`, retrait nommé des vieilles images ; rien n'est lancé sur un serveur |

## Contraintes globales

- Test écrit d'abord, vu en échec. Aucun mock de la base ni de l'ORM ; fausses commandes (`docker`, `make`, `ssh`, `gh`)
  pour les seuls scripts. 100 % du code modifié. Ni `retry` ni attente fixe : sonder jusqu'à une échéance. Code de
  production jamais modifié pour un mauvais test.
- **Aucune connexion** à un serveur, registre, DNS ou service réel ; aucun secret, même d'essai, dans le dépôt : valeurs
  au hasard à chaque lancement.
- Scripts : `set -euo pipefail`, Bash 3.2 (ni `flock` ni `timeout` : verrou par `mkdir`), `shellcheck` ; GNU Make 3.81.
  Aucun outil tiers ; actions `actions/*` seules, figées par empreinte relevée dans leur dépôt officiel.

## Points de revue

1. **Clé volée** : seulement envoyer une version étiquetée de `develop` ou revenir ; ni shell, ni tunnel, ni fichier
   Compose. Limite : des images forgées liraient les données, d'où l'environnement protégé.
2. **Journaux publics** : la porte n'affiche que ses messages, ni environnement ni journal de conteneur.
3. **Retour** : ni `migrate` ni restauration ; interdit après une dérogation.
4. **Fausses alertes** du juge. **Mauvaise pile** visée sur le serveur.
5. **Celery** (arrêt en douceur, ordre, un seul Beat) ; échecs à mi-chemin (connexion coupée, disque, deux à la fois).
6. **CI** : `ci-ok` seul check requis ; un job sauté à tort ne le rend pas vert.

---

### Tâche 1 : juge des migrations compatibles

**Fichiers :** créer `scripts/migrations-compatibles.py`, `scripts/deploiement/tests/test_migrations_compatibles.py`,
`scripts/deploiement/derogations-migrations.txt` (en-tête seul), `make/production.mk`.

**Produit :** `juger(nouvelles: list[tuple[str, str]], chargeur) -> list[Refus]` (`migration`, `operation`, `raison`) ;
`extensions(nouvelles, chargeur) -> list[str]`. L'état **avant** vient du `MigrationLoader`. Lu par `python -` dans un
conteneur `api` : `--migrations app.nom…` ou `--non-appliquees`, `--derogations`. Sorties 0, 1 (refus), 2 (usage).

Permis : tout sur un modèle créé par les migrations examinées ; la création d'une extension. Sinon :

| Refusé | Permis |
|---|---|
| `RemoveField`, `DeleteModel`, `RenameField`, `RenameModel`, table renommée | M2M ajoutée ; retrait d'index ou de contrainte |
| `AddField` sans `null=True` ni `db_default` (`default` Python insuffisant) | champ nul, à `db_default` ou généré |
| `AlterField` : type changé, longueur réduite, `NULL` interdit, unicité ajoutée, colonne renommée, `db_default` retiré | `choices`, libellés, aide, validateurs, `blank`, `default`, `related_name`, longueur augmentée |
| contrainte ou `unique_together` sur une colonne existante | contrainte sur les seuls champs nouveaux ; index ordinaire |
| opération inconnue ; `RunSQL` ou `RunPython` non déclaré | déclaré par `# compatibilite: oui : <raison>` dans le fichier |

`SeparateDatabaseAndState` sans opération de base : retrait permis d'un champ nul ou à `db_default` (première moitié d'un
retrait en deux versions) ; ses opérations de base sont jugées comme les autres.

**Dérogation** (accord écrit) : ligne `app.nom : raison : accord <qui> <AAAA-MM-JJ>`, relue dans la PR ; mal formée :
sortie 2. Elle impose la maintenance au déploiement.

- [ ] Tests (opérations en mémoire) : un refus et un permis par ligne ; `test_modele_neuf_tout_permis` ;
  `test_modele_cree_puis_modifie` ; `test_extensions_relevees` ; `test_derogation_leve_le_refus` ;
  `test_derogation_mal_formee`.
- [ ] Cible `migrations-compatibles-test` (conteneur `api`, `scripts/` en lecture seule, `--cov-fail-under=100`),
  prérequis de `scripts-test`.
- [ ] Implémenter ; essayer sur les migrations du dépôt, noter les refus au rapport (aucun test figé sur elles).
  Commit `feat(deploiement): juge la compatibilité des migrations`.

### Tâche 2 : migrations depuis la dernière version

**Fichiers :** créer `scripts/migrations-compatibles.sh`, `scripts/deploiement/tests/migrations.bats` ; modifier
`make/production.mk`.

**Produit :** `make migrations-compatibles [BASE=<ref>]`, sur les seules migrations **ajoutées depuis la dernière
version** : `BASE` = par défaut la dernière étiquette `vX.Y.Z` ancêtre de `HEAD`. Aucune étiquette (avant l'ouverture,
base neuve) : sortie 0, dite à l'écran. Migration de `BASE` **modifiée** : refus ; `BASE` illisible : échec. La CI ne
connaît pas le serveur : au déploiement, `--non-appliquees` fait foi.

- [ ] Tests bats (dépôt jetable, faux `docker`) : « sans étiquette : aucun conteneur » ; « seulement depuis la dernière
  étiquette » ; « ancienne migration modifiée : refus » ; « base inconnue : échec ». `scripts-test` joue aussi
  `scripts/deploiement/tests`, `lint-scripts` relit `scripts/deploiement/` (prérequis dans `production.mk`).
- [ ] Implémenter ; commit `feat(deploiement): contrôle les migrations depuis la dernière version`.

### Tâche 3 : déployer, revenir, contrôler

**Fichiers :** créer `scripts/deploiement/{commun,deployer,revenir}.sh`, `{controler.py,extensions.py,adresses.txt}`,
`tests/{deployer,revenir,controler}.bats`, `tests/fakes/` ; modifier `make/production.mk`, `Makefile`.

**Produit :** `make deployer VERSION=vX.Y.Z [CIBLE=essai|production]` (défaut `essai`), `make revenir [CIBLE=…]`. Docker
**local** seulement. Avec `CIBLE`, `COMPOSE` vise la pile `fbse-<cible>` et `infra` ne lance rien. État dans
`$FBSE_RACINE/<cible>/` (défaut `/srv/fbse`) : `versions/<v>/` (absent, en répétition : copié du dépôt), `courant/`
(employé par Compose, réécrit **en place** pour garder les montages), `historique` (version, identifiants d'images,
dérogation, date).

Ordre de `deployer` :

1. Verrou ; forme de la version ; images présentes, identifiants égaux à ceux notés à la réception ; 5 Go libres.
2. **Extensions**, aussi à la première installation : chacune que créent les migrations en attente existe, ou est
   disponible et créable par le rôle (super-utilisateur, ou extension de confiance et `CREATE` sur la base). Sinon arrêt :
   « La recherche a besoin de l'extension pg_trgm. Le compte de la base n'a pas le droit de la créer : demandez à
   l'administrateur de lancer CREATE EXTENSION pg_trgm; puis relancez. »
3. Juge `--non-appliquees` (nouvelle image, base en ligne). Refus : arrêt. Dérogation en attente : exige
   `maintenance: true`, activée dans le panel, sinon arrêt avec la marche à suivre.
4. `make sauvegarder` en production ; échec ou cible absente : arrêt. En essai : sauté, dit à l'écran.
5. `preparer_stockage`, puis `migrate` dans la nouvelle image, l'ancienne version servant toujours.
6. Un service à la fois, chacun attendu sain (90 s) : `worker` (la tâche en cours finit), `api`, `web` ; `caddy reload`
   seulement si les fichiers du proxy changent.
7. `controler.py` ; échec ou service malsain : `revenir.sh`, sortie 1.
8. Inscrit la version ; garde les images des trois dernières, retire les autres par leur nom.

Première installation : ni juge, ni sauvegarde, ni retour.

`revenir` : version précédente, **aucun `migrate`** ; ordre `api`, `web`, `worker` (plus de nouvelles tâches publiées
avant que l'ancien `worker` les lise) ; mêmes contrôles. Refusé sans précédente, ou après une migration sous dérogation
(le site reste en maintenance). Deux retours ne remontent pas à la version quittée.

`controler.py` (conteneur `api`) passe par le proxy sous le nom du site (mot de passe en essai, certificat vérifié en
production) : `/api/v1/sante` 200 et `ok` ; `/api/v1/site` ; hors maintenance, les dix adresses en 200 ; sinon la santé
seule, et il le dit.

- [ ] Tests bats : « ordre des étapes » ; « version mal formée » ; « verrou tenu » ; « extension non créable : message,
  aucun migrate » ; « extension présente » ; « migration refusée » ; « dérogation sans maintenance » ; « sauvegarde en
  échec » ; « essai sans sauvegarde » ; « contrôle en échec : retour » ; « le retour ne migre jamais » ; « refusé après
  dérogation » ; « proxy intact » ; « trois versions gardées, aucun prune » ; `controler.py` contre un faux serveur HTTP
  (vert, 503, `degrade`, maintenance).
- [ ] Implémenter ; commit `feat(deploiement): déploie une version et revient à la précédente`.

### Tâche 4 : commandes d'exploitation sur la pile déployée

**Fichiers :** créer `tests/exploitation.bats` ; modifier `Makefile`, `make/production.mk`.

| Commande | Pile visée |
|---|---|
| `make admin-premier COURRIEL=…`, `make admin-secours COURRIEL=…` | recettes 6a inchangées ; `CIBLE=production` les fait viser la production |
| `make textes-legaux-preparer`, `make controle-ouverture` [nouveaux, `[CIBLE=…]`] | `production` par défaut, jamais la pile locale |
| `make demo CIBLE=essai` | démonstration sur l'essai ; `CIBLE=production` refusée avant tout appel à Docker |

**Serveur** : la marque `/etc/fbse/serveur` (chemin réglable pour les tests) ; présente et sans `CIBLE`, toute cible qui
emploie `COMPOSE` s'arrête : « Sur le serveur, préciser CIBLE=production ou CIBLE=essai ». Autre valeur : refusée. Sur
une machine de développement sans `CIBLE`, rien ne change. Sur le serveur, les commandes se lancent dans `courant/`.
L'échec d'une commande est transmis (`make` rend 2).

- [ ] Tests bats : une ligne du tableau par test ; « marque sans CIBLE : aucun appel » ; « sans marque ni CIBLE : pile
  locale » ; « contrôle d'ouverture en échec : sortie non nulle » ; « aucune version déployée : message ».
- [ ] Implémenter ; commit `feat(deploiement): lance les commandes d'exploitation sur la pile déployée`.

### Tâche 5 : porte du serveur et arrivée d'une version

**Fichiers :** créer `scripts/deploiement/{porte.sh,verifier-archive.py,archiver.sh,envoyer.sh,images.txt}`,
`tests/{porte,archive,envoyer}.bats` ; modifier `make/production.mk`.

**Sans registre**, une version arrive ainsi :

1. La CI construit à l'étiquette ; `make prod-archiver VERSION=…` fait des images d'`images.txt` une archive
   `fbse-<v>.tar.gz` (`docker save`) et son SHA-256, gardés en artefact 30 jours.
2. `envoyer.sh` revérifie l'empreinte et envoie `deployer <v> <sha256>`, l'archive sur l'entrée standard.
   `StrictHostKeyChecking=yes` ; hôte, utilisateur, clé, empreinte du serveur obligatoires, sans valeur par défaut.
3. `porte.sh` : `git fetch` du dépôt public ; refuse une étiquette inconnue ou hors de `origin/develop` ; `git archive`
   dans `versions/<v>/` ; reçoit (3 Go au plus) ; compare le SHA-256 ; `verifier-archive.py` n'admet que les images
   d'`images.txt` étiquetées `<v>` (`manifest.json` **et** `index.json`) ; `docker load` ; note les identifiants ;
   supprime l'archive ; `make deployer`. Même version, autre empreinte : refus. Les images tierces sont tirées par
   empreinte.

Le SHA-256 prouve l'intégrité, pas la provenance, qui tient à la clé. **Avec un registre** (choix du porteur) : la CI y
pousse les images ; la demande devient `deployer <v> <empreinte api> <empreinte web>`, sans fichier ; la porte tire par
empreinte (accès en lecture seule ajouté aux secrets si le registre est privé) ; `archiver.sh` et `verifier-archive.py`
disparaissent ; `deployer` et `revenir` ne changent pas.

**Clé**, une par cible, `authorized_keys` appartenant à `root` :
`restrict,command="/usr/local/lib/fbse/porte.sh essai" ssh-ed25519 …`. Porte et vérificateur sont installés à la main,
non modifiables par le compte `deploiement`, qui accède à Docker (équivalent `root`) : la commande forcée est la limite.
`SSH_ORIGINAL_COMMAND` vaut exactement `deployer …`, `revenir` ou `etat`, sans évaluation. La cible vient de la clé.

- [ ] Tests bats : « `;`, `$( )`, option ou chemin : rien d'exécuté » ; « étiquette hors de develop » ; « empreinte
  fausse ou archive tronquée : rien chargé » ; « autre image dans l'un des index » ; « même version, autre contenu » ;
  « cible tirée de la clé » ; « envoi sans hôte : ssh non appelé » ; « aucun secret dans la sortie ».
- [ ] Implémenter ; commit `feat(deploiement): limite la clé du serveur à la réception d'une version`.

### Tâche 6 : répétition sur une pile locale

**Fichiers :** créer `scripts/deploiement/essai/{repeter.sh,sonder.py,compose.repetition.yml,tache_lente.py,casse.Dockerfile}` ;
modifier `make/production.mk`.

**Produit :** `make repetition-deploiement` : vrai Docker, tout au nom `fbse-repetition` (suffixe du lot chez un agent),
ports propres ; `FBSE_ENV=essai` ; secrets au hasard ; dépôt `git` jetable pour les étiquettes ; nettoyage nommé à la
sortie, même en échec ; refus si une pile de production tourne. La porte est jouée avec `SSH_ORIGINAL_COMMAND` et
l'archive, sans serveur SSH.

`sonder.py`, dans un conteneur, interroge `/` et la santé en continu. Chaque ligne est une assertion :

1. Première installation depuis une racine vide, par la porte.
2. Nouvelle version pendant qu'une tâche de `tache_lente.py` (ajoutée au `worker` par la seule surcharge) tourne : elle
   **finit** ; plus longue coupure **< 30 s**.
3. Version cassée : sortie 1, retour automatique, table des migrations identique.
4. `make revenir` en moins de 5 min, même table.
5. `web` arrêté puis `api` arrêtée : `/`, un lien court, un `/qr/…` rendent 503, page en deux langues.

- [ ] Écrire les assertions, voir échouer, corriger ; vert, et plus rien au nom `fbse-repetition` ; commit
  `test(deploiement): répète déploiement, échec et retour sur une pile locale`.

### Tâche 7 : workflow inactif et jobs de CI

**Fichiers :** créer `.github/workflows/deploiement.yml`, `scripts/deploiement/{preparer.sh,portee.sh}`,
`tests/{preparer,workflow}.bats` ; modifier `ci.yml`.

`deploiement.yml` :

- Seul `workflow_dispatch` : `version`, `cible` (`essai` par défaut), `action` (`deployer`, `revenir`).
  `permissions: contents: read` ; `concurrency` par cible, sans annulation.
- **Inactif** : chaque job porte `if: vars.FBSE_DEPLOIEMENT_ACTIF == 'oui'` ; ni environnement, ni secret, ni variable
  créés par ce lot.
- `preparer` : étiquette bien formée, commit dans `develop`, `ci-ok` réussi sur lui (`gh api`), environnement existant,
  avec relecteur obligatoire pour `production`.
- `construire` : aucun secret. `envoyer` : `environment: <cible>` (validation du porteur), secrets
  `DEPLOIEMENT_{CLE,HOTE,UTILISATEUR,EMPREINTE_HOTE}` de l'environnement seul.
- Les entrées passent par `env:`, jamais dans le texte d'un `run:`.

`ci.yml` : trois jobs hors matrice, `needs: portee`, ajoutés à `ci-ok` (`needs` et `jq` : « sauté » admis seulement si
`code == 'false'`) ; `ci-ok` reste le seul check requis.

| Job | Lance | Quand (`portee.sh <job> BASE HEAD` ; sinon réussit sans rien lancer) |
|---|---|---|
| `migrations` (`fetch-depth: 0`, 10 min) | `make migrations-compatibles` | tout changement de code |
| `repetition` (20 min) | `make repetition-deploiement` | `docker/**`, `compose*.yml`, `scripts/deploiement/**`, `Makefile`, `make/production.mk`, workflows, dépendances, `apps/api/config/**`, `next.config.ts` |
| `charge` (15 min) | `make charge-test` | **seulement** `charge/**`, `make/charge.mk` |

Diff illisible : oui. Ces jobs tournent à côté des e2e : une PR qui ne touche pas `charge/` ne s'allonge pas ; relever la
durée de `repetition`, qui doit finir avant les e2e.

- [ ] Tests : `preparer.bats` (faux `gh` : hors develop, `ci-ok` rouge ou absent, production sans relecteur) ;
  `workflow.bats` : « seul `workflow_dispatch` », « chaque job gardé », « secrets dans `envoyer` seul », « aucune entrée
  dans un `run` », « actions figées », « `ci-ok` dépend de tous les jobs », « portées : documentation, Dockerfile,
  `charge/`, diff illisible ».
- [ ] Implémenter ; commit `ci: ajoute les contrôles de mise en production et le déploiement inactif`.

Le workflow de déploiement ne s'exécute pas en local : sa première exécution a lieu avec le porteur.

### Tâche 8 : documentation

**Fichiers :** créer `docs/exploitation/deployer.md`, en français simple, commandes à copier, résultat attendu.

Préparer le serveur (compte, marque, porte, secrets renvoyés à `secrets.md`, première installation) ; clés et
environnements GitHub, activer, désactiver, remplacer une clé ; arrivée d'une version, avec ou sans registre ; déployer
(essai puis production) ; messages d'échec, dont l'extension refusée ; revenir ; dérogation (maintenance ; en cas
d'échec **appeler un développeur**) ; commandes de la tâche 4 ; mettre à jour la porte ; disque ; ce que la clé permet.

- [ ] Chaque commande citée existe ; aucune valeur réelle ; commit
  `docs(exploitation): explique comment déployer et revenir en arrière`.

---

### Tâche 9 : vérification du lot

- [ ] `make lint`, `make typecheck`, `make scripts-test`, `make migrations-compatibles` verts.
- [ ] `make repetition-deploiement` vert, une seule pile à la fois ; coupure, retour, durée au rapport.
- [ ] `coverage-diff`, `check-generated`, `migrations-check`, e2e, contrôle visuel : sans objet (rien sous `apps/` ; la
  page de secours est au lot 2).
- [ ] Aucune clé, mot de passe ni adresse de serveur dans le diff.
- [ ] `make devteam-perimetre LOT=5-deploiement PLAN=docs/superpowers/plans/mise-en-production/5-deploiement.md BASE=origin/feature/mise-en-production` :
  « Périmètre OK ».
- [ ] Rapport : `Statut: DONE|PARTIAL|BLOCKED`, commits, commandes, à signaler (workflow jamais exécuté, variables
  demandées au lot 1, refus du juge sur l'histoire).
