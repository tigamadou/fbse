# Surveillance : alertes, erreurs, journaux, fiches — Plan d'implémentation

> Exécuter tâche par tâche, tests d'abord.

**Objectif** : la fédération apprend une panne avant ses joueurs ; erreurs et journaux sans donnée indue, 30 jours.

**Architecture** : l'app `apps.surveillance` mesure, regroupe les erreurs et sert un état détaillé protégé par jeton. Un
**veilleur** (Python, bibliothèque standard), sur une **autre machine**, sonde le site chaque minute, lit cet état et
envoie **toutes** les alertes par son propre SMTP : ni Celery, ni le SMTP du site, ni la base sur le chemin d'envoi.
Son code vit dans `surveillance/veilleur/` pour être testé avec le reste. Les journaux vont dans le journal du serveur
(journald), purgé par l'âge. Aucun outil tiers ni conteneur de plus sur le serveur de 8 Go.

**Stack** : Django 6.1, PostgreSQL, Celery, Next.js, Docker Compose, systemd-journald, pytest, Vitest.

**Spec** : `docs/superpowers/specs/2026-12-28-8-mise-en-production.md` (§ 7, § 6 ; § 16 fait autorité). Mission
`mise-en-production`, lot `7-surveillance`, sur 11. **Critères** (§ 13) : chaque alerte déclenchée pour de vrai et reçue
par les deux personnes (en local) ; aucun secret dans le dépôt ni les images.

## Exécution

- **Mission** : `mise-en-production` · **Issue** : à compléter au lancement
- **Branche** : `feature/mise-en-production-7-surveillance` · **Base** : `feature/mise-en-production` · **Profil** : complet
- **Dépendances** (à fusionner avant) : `3-sauvegardes`, `5-deploiement`.
- Commandes `make` dans le worktree du lot ; `docker` pour les piles d'essai.
- Un commit par tâche (Conventional Commits en français, une ligne, sans trailer ni mention d'IA). Ni `--force` ni
  `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Erreurs regroupées de l'API et des tâches · `feature/mise-en-production-7-surveillance`
- [ ] **Tâche 2** Contrôles et état détaillé
- [ ] **Tâche 3** Veilleur : sondes et règles d'alerte
- [ ] **Tâche 4** Veilleur : envoi, mémoire, boucle
- [ ] **Tâche 5** Image, Compose et banc d'essai
- [ ] **Tâche 6** Erreurs du site (arbitrage A1)
- [ ] **Tâche 7** Journaux : 30 jours et PostgreSQL muet sur les valeurs
- [ ] **Tâche 8** Fiches et déclenchement de chaque alerte
- [ ] **Tâche 9** Vérification du lot

> Reprise : (vide)

## Arbitrages demandés avant le lancement

- **A1** — Les erreurs du site demandent `apps/web/src/instrumentation.ts`, hors des globs du § 16 et d'aucun lot.
  Proposition : ajouter `apps/web/src/instrumentation*.ts` ici. Sans accord inscrit, sauter la tâche 6 et le signaler.
- **A2** — Attendu du lot 1, dans ses fichiers :
  - `SURVEILLANCE_JETON` (32 caractères au moins) dans `.env.production.example`, transmis à `api` et `web` ;
  - `compose.prod.yml` : **tous** les services en `logging: {driver: journald}` (la limite en taille passe à journald) ;
  - service `postgres` lancé avec `log_statement=none`, `log_duration=off`, `log_min_duration_statement=-1`,
    `log_min_duration_sample=-1`, `log_transaction_sample_rate=0`, `log_min_error_statement=panic`,
    `log_error_verbosity=terse`, `log_min_messages=log` (les messages `ERROR`, qui citent des valeurs, ne sont plus
    écrits), `log_parameter_max_length=0`, `log_parameter_max_length_on_error=0`.

  Absent : le signaler, sans toucher à ces fichiers ; la tâche 7 reste ouverte.
- **A3** — Machine externe et compte d'envoi distinct de celui du site : choix et coût du porteur.

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Contrat : `sauvegardes.lecture.etat() -> list[Sauvegarde]`, `Sauvegarde(date, taille, reussie, complete, essai_le, essai_reussi)` ; la santé se juge sur les lignes `complete`. Seuils importés : `ANCIENNE_APRES` (26 h), `ESSAI_ANCIEN_APRES` (35 jours), `DEMANDE_SANS_REPONSE_APRES` (15 minutes).
- Journaux : pilote `${PILOTE_JOURNAL:-journald}`, purge à 29 jours (lot 7). Docker Desktop n'a pas `journald` : sa preuve se fait sur le serveur.
- Images nommées par `IMAGE_API`, `IMAGE_WEB` et `IMAGE_PROXY` ; aucune migration au démarrage d'un conteneur ; `stop_grace_period` du worker plus long que sa plus longue tâche. Toute image du serveur est inscrite dans `scripts/deploiement/images.txt` (lot 5).
- Lire `essai_le` et `essai_reussi` ; pas de champ `essai_restauration`.
- `apps/web/src/instrumentation*.ts` est ajouté à ce lot. `parametres.lecture.maintenance()` rend un objet : lire `.active`. Une erreur de base arrive sans `exc_info`, seulement `exc_text`.

## Fichiers du lot (exclusifs)

- `apps/api/apps/surveillance/**` [nouveau]
- `docker/surveillance/**` [nouveau]
- `compose.surveillance.yml` [nouveau]
- `docs/exploitation/alertes/**` [nouveau]
- `docs/superpowers/plans/mise-en-production/7-surveillance.md` (ce plan : Avancement)
- `apps/web/src/instrumentation*.ts`

## Fichiers en lecture seule

`apps/api/apps/{noyau,courriel,parametres,sauvegardes,classements}/**`, `apps/api/config/**`, `apps/web/**` (sauf A1),
`compose.{apps,agent,prod,sauvegarde}.yml`, `docker/Caddyfile*`, `.env.production.example`, `Makefile`, `make/**`,
`.github/**`, `scripts/**`. Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## À vérifier au lancement

Un nom différent s'adapte ; une capacité absente arrête la tâche et se signale.

- Lot 3 : `sauvegardes.lecture.etat() -> list[Sauvegarde]`, champs supposés `date`, `reussie`,
  `complete: bool`, `essai_le: datetime | None`, `essai_reussi: bool | None` ; une nuit manquée ne laisse pas de ligne.
- Lot 3 : les seuils d'ancienneté (sauvegarde, essai de restauration) définis **une fois** dans `sauvegardes`, importables
  (noms supposés `lecture.ANCIENNE_APRES`, `lecture.ESSAI_ANCIEN_APRES`). Absents : les demander, ne pas les recopier.
- 6a : `parametres.lecture.maintenance().active` (plan 2 ; le plan 16 la suppose booléenne) ;
  `parametres.services.modifier(section, donnees, par)`.
- 4c : `classements.models.Releve.{jour, motif}` (`motif == ""` : automatique).
- `courriel.EnvoiCourriel.{etat, tentatives, cree_le}`, `courriel.tasks.TENTATIVES_MAX`, `noyau.sante.etat_des_services()`.
- Lot 2 : Caddy laisse passer `/api/v1/surveillance/*` et ne journalise pas `Authorization`.
- Images `python:3.14-slim-trixie`, `caddy:2.11.9-alpine`, `axllent/mailpit:v1.35.1`, Debian de l'essai des journaux :
  figer l'empreinte (`docker buildx imagetools inspect`), revérifier la licence.
- Documentations officielles : certificats de `tls internal` (Caddy) ; `journald.conf`, `journalctl --vacuum-time`,
  `systemd-journal-remote` ; réglages de journalisation de PostgreSQL 18 ; `onRequestError` de la version de Next.

## Contraintes globales

Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM ; fabriques ; faux serveurs réels pour le
réseau. Ne jamais changer le code de production pour un mauvais test. 100 % du code modifié couvert. Ni `retry` ni
attente fixe : l'heure est un paramètre. `filterwarnings = error`, `mypy` strict, `ruff` avec `S`. Sur l'hôte : `docker`,
`make`, `git`, `gh`. Aucun secret, même d'essai, au dépôt : jetons tirés au lancement. Aucun service réel. Ne supprimer
que ce que le lot a créé, nommément ; jamais de `prune`. Vues Django hors schéma : `openapi.yaml` inchangé.

## Points de revue

1. **Fuite** : message d'exception, adresse, jeton, terme cherché ou formulaire en base, dans l'état détaillé, une alerte
   ou un journal (PostgreSQL compris).
2. **Alerte muette** : envoi du site en panne, worker mort, API arrêtée, un destinataire en échec (à renvoyer), veilleur
   redémarré.
3. **Fermeture** : jeton absent, faux, court, variable vide → 404 comme une adresse inconnue.
4. **Fausses alertes** : déploiement de 30 s, e-mails persistants en reprise, lundi matin.
5. **Silence abusif** : état illisible → rien n'est tu ; la maintenance ne tait que l'accueil et le lien.
6. **Dates** : heure du Bénin ; seuils à la borne ; aucune ligne de journal de plus de 30 jours.
7. **Rafale d'erreurs** : table bornée.
8. **Qui surveille le veilleur** : son message quotidien ; son absence a sa consigne.

Aucune interface : ni e2e ni contrôle visuel (375, 768, 1024, 1440 et 1920 px sans objet).

---

Chemins des tâches 1 à 4 sous `apps/api/apps/surveillance/`.

### Tâche 1 : erreurs regroupées de l'API et des tâches

**Fichiers :** créer `__init__.py`, `apps.py`, `models.py`, `migrations/0001_initial.py`, `erreurs.py`, `periodique.py`,
`tasks.py`, `management/commands/erreurs.py`, `tests/{__init__,fabriques,test_erreurs,test_commande}.py`.

**Produit :**

```python
class GroupeErreur:  # empreinte unique ; origine "api"|"tache"|"site" ; type ; lieu ; route ; premiere_le ; derniere_le
class ErreurMinute:  # groupe FK CASCADE ; minute ; nombre ; unique (groupe, minute)
def noter(origine: str, type_: str, lieu: str, route: str, *, le: datetime | None = None) -> None   # ne lève jamais
def recentes(maintenant: datetime) -> int                       # sur 10 minutes
def principales(limite: int = 10) -> list[dict[str, object]]
```

- **Liste blanche, pas de nettoyage** : classe, `fichier:fonction` de la dernière ligne sous `apps/`, **motif** de route
  (`resolver_match.route`) ou nom de la tâche. Ni `str(exc)`, ni `args`, ni adresse réelle, en-tête ou corps.
- `ready()` branche `got_request_exception` et `task_failure`.
- `surveillance-purge`, quotidienne : efface au-delà de 30 jours.
- `manage.py erreurs [--jours N]` : tableau lisible (quand, combien, où).

- [ ] **Étape 1** : `test_message_avec_adresse_jeton_et_formulaire_absent_de_toute_colonne` ;
  `test_note_le_motif_pas_l_adresse` ; `test_tache_en_echec_sans_argument` ; `test_un_groupe_une_ligne_par_minute` ;
  `test_base_en_panne_noter_se_tait` ; `test_purge_a_30_jours` ; `test_commande_liste_les_groupes`.
- [ ] **Étape 2** : implémenter ; `make migrations-check`. Commit
  `feat(surveillance): regroupe les erreurs sans donnée personnelle`.

### Tâche 2 : contrôles et état détaillé

**Fichiers :** créer `reglages.py` (lit l'environnement : `config/` est au lot 1), `controles.py`, `views.py`, `urls.py`,
`veilleur/{__init__,codes}.py`, `tests/{test_controles,test_vues}.py` ; modifier `periodique.py`, `tasks.py`.

**Produit :**

```python
ALERTES = ("sante", "accueil", "lien-court", "certificat", "etat-illisible",            # vus par le veilleur
           "services", "disque", "memoire", "sauvegarde", "restauration", "releve", "courriels", "erreurs")  # serveur
@dataclass(frozen=True) class Constat: etat: Literal["ok", "alerte", "inconnu"]; mesure: str   # nombres et dates seuls
def constats(maintenant: datetime) -> dict[str, Constat]: ...                           # codes du serveur
```

| Code | En alerte quand |
|---|---|
| `services` | base, cache ou stockage indisponible |
| `disque` | occupation de `SURVEILLANCE_DISQUE` (`/`) ≥ `SURVEILLANCE_SEUIL_DISQUE` (80) % |
| `memoire` | `1 - MemAvailable/MemTotal` de `/proc/meminfo` ≥ `SURVEILLANCE_SEUIL_MEMOIRE` (90) % |
| `sauvegarde` | aucune réussie plus récente que le seuil de `sauvegardes`, ou la dernière a échoué |
| `restauration` | aucun essai plus récent que le seuil de `sauvegardes` |
| `releve` | le mardi 8 h passé (rattrapage compris), aucun relevé automatique daté du lundi ou après |
| `courriels` | envoi `en_attente`, `tentatives < TENTATIVES_MAX`, créé il y a 15 min ou plus ; ou 5 échecs parmi les envois de la dernière heure ; ou battement du worker vieux de 5 min |
| `erreurs` | `recentes() >= 10` |

- Contrôles isolés : une exception donne `inconnu`, traité comme une alerte.
- `surveillance-battement`, chaque minute, écrit l'heure dans le cache.
- `GET /api/v1/surveillance/etat`, `Authorization: Bearer <SURVEILLANCE_JETON>`, `hmac.compare_digest` ; refus : **404**.
  200, `no-store` : `{maintenance: bool, alertes: {code: {etat, mesure}}, erreurs: principales()}`. Maintenance
  illisible : `false`. `/api/v1/sante` inchangée.

- [ ] **Étape 1** : un test `ok` et un `alerte` par ligne, bornes comprises (seuils des sauvegardes importés) ;
  `test_persistant_en_reprise_n_alerte_pas` ; `test_lundi_avant_l_echeance` ; `test_controle_qui_leve_est_inconnu` ;
  `test_sans_jeton_faux_court_ou_variable_absente_404` ; `test_reponse_sans_adresse_ni_sujet` ;
  `test_requetes_constantes`.
- [ ] **Étape 2** : implémenter. Commit `feat(surveillance): sert un état détaillé réservé au veilleur`.

### Tâche 3 : veilleur, sondes et règles

**Fichiers :** créer `veilleur/{config,sondes,regles}.py`, `tests/{test_veilleur_config,test_sondes,test_regles}.py`.
Aucun import de Django dans `veilleur/` ; imports relatifs.

**Produit :**

```python
def lire_config(env: Mapping[str, str]) -> Config                          # ConfigInvalide, sans recopier de valeur
def sonder(config: Config, maintenant: datetime) -> dict[str, Constat]     # tous les codes, moins les suspendus
def decider(memoire: Memoire, constats: Mapping[str, Constat], maintenant: datetime) -> tuple[list[Message], Memoire]
```

- Variables : `VEILLEUR_SITE_URL`, `VEILLEUR_LIEN` (chemin d'un lien court), `VEILLEUR_JETON`,
  `VEILLEUR_DESTINATAIRES`, `VEILLEUR_SMTP_{HOTE,PORT,IDENTIFIANT,MOT_DE_PASSE,CHIFFREMENT}`, `VEILLEUR_EXPEDITEUR`,
  `VEILLEUR_CA` (essai), `VEILLEUR_PERIODE` (60), `VEILLEUR_SEUIL_CERTIFICAT_JOURS` (14).
- Refus de démarrer : moins de **deux** destinataires distincts, un sur le domaine du site ou un sous-domaine, site hors
  https, jeton court, envoi avec identifiant sans chiffrement.
- `sante` : `/api/v1/sante` en 200 ; `accueil` : `/` en 2xx ou 3xx ; `lien-court` : 2xx ou 3xx sans suivre ;
  `certificat` : jours restants sous le seuil ou chaîne refusée ; `etat-illisible` : état injoignable, refusé ou mal
  formé. 10 s par sonde.
- `maintenance: true` retire `accueil` et `lien-court` et remet leurs compteurs à zéro. État illisible : rien n'est
  retiré, les codes du serveur gardent leur dernière valeur (ni « rétabli » ni nouvelle alerte).
- Alerte après **2** constats de suite, une fois, rappel toutes les 6 h ; « rétabli » une fois, après 2 bons. À 8 h
  (Bénin) : « la surveillance fonctionne », avec les alertes en cours.
- Message : quoi, depuis quand, mesure, fiche. Jamais le jeton ni un corps de réponse.

- [ ] **Étape 1** : `test_un_seul_destinataire_refuse` ; `test_destinataire_du_domaine_du_site_refuse` ;
  `test_maintenance_tait_accueil_et_lien_seulement` ; `test_etat_illisible_ne_tait_rien` ;
  `test_coupure_d_un_cycle_sans_alerte` ; `test_alerte_rappel_retabli` ; `test_message_quotidien_une_fois` ;
  `test_api_arretee` ; sondes contre un faux serveur HTTP local.
- [ ] **Étape 2** : implémenter. Commit `feat(surveillance): sonde le site et décide des alertes`.

### Tâche 4 : veilleur, envoi, mémoire et boucle

**Fichiers :** créer `veilleur/{envoi,memoire,__main__,verifier,fiches}.py`,
`tests/{serveur_smtp,test_envoi,test_boucle,test_verifier,test_fiches}.py`.

**Produit :**

- `envoyer(config, message, destinataire) -> bool` (`smtplib`). Un envoi par destinataire ; un échec reste en attente
  dans la mémoire et repart au cycle suivant.
- Mémoire JSON sur volume, remplacée atomiquement ; illisible : repartir de zéro.
- `un_cycle(config, maintenant)` ; `python -m veilleur` boucle ; une panne imprévue est journalisée par son type seul.
- `python -m veilleur.verifier --boite <url> --alerte <code> [--retabli]` : interroge l'API de Mailpit, échoue tant que
  **les deux** n'ont pas le message.
- `python -m veilleur.fiches <dossier>` : une fiche par code de `ALERTES`, cinq rubriques, 45 lignes au plus.

- [ ] **Étape 1** : `test_les_deux_recoivent` ; `test_un_refus_est_renvoye_a_lui_seul` ;
  `test_smtp_injoignable_puis_revenu` ; `test_redemarrage_ne_renvoie_pas` ; `test_memoire_corrompue` ;
  `test_cycle_en_erreur_continue` ; `test_verifier_exige_les_deux` ; `test_fiche_absente_ou_trop_longue`.
- [ ] **Étape 2** : implémenter. Commit `feat(surveillance): envoie les alertes par son propre serveur d'e-mails`.

### Tâche 5 : image, Compose et banc d'essai

**Fichiers :** créer `compose.surveillance.yml`,
`docker/surveillance/{veilleur.Dockerfile,compose.essai.yml,compose.surcharge.yml,Caddyfile.essai}`.

- Image : Python figé par empreinte, contexte `apps/api/apps/surveillance`, seul `veilleur/` copié, sans droits
  d'administrateur, aucune dépendance ni secret.
- `compose.surveillance.yml` (machine externe) : service `veilleur`, volume `veilleur-memoire`, redémarrage
  automatique, 64 Mo, journaux bornés, lecture seule hors volume, aucun port, aucun secret par défaut.
- `compose.essai.yml`, projet `fbse-surveillance-essai`, aucun port publié : `veilleur` (période 5 s), `faux-courriel`
  (Mailpit propre au lot), `https-essai` (Caddy `tls internal` devant le `proxy` du lot, `header_up Host proxy`, racine
  donnée à `VEILLEUR_CA`) ; réseau de la pile du lot déclaré externe.
- `compose.surcharge.yml`, ajouté à la pile du lot (`--env-file .agent.env`) : `SURVEILLANCE_JETON` tiré au lancement,
  `tmpfs` de 16 Mo pour le disque d'essai, variables de panne (cache ou SMTP du site sur un port fermé). La boîte
  commune `mailpit` n'est ni arrêtée ni vidée.

- [ ] **Étape 1** : la configuration Compose échoue sans les variables obligatoires.
- [ ] **Étape 2** : écrire, construire, lancer : un message arrive aux deux adresses factices ; l'image ne contient ni
  Django ni test. Commit `feat(surveillance): emballe le veilleur et son banc d'essai`.

### Tâche 6 : erreurs du site (arbitrage A1)

**Fichiers :** créer `apps/web/src/instrumentation.ts` et `instrumentation.test.ts` ; modifier `views.py`, `urls.py`,
`tests/test_vues.py`.

- `POST /api/v1/surveillance/erreurs`, même jeton, même 404 ; `{type, lieu, route}`, 2 Ko au plus, champs filtrés par
  une expression stricte (sinon `inconnu`) ; 204 ; `noter("site", …)`. Sans CSRF ni session.
- `onRequestError` envoie `error.name`, `context.routeType` et `context.routePath` (le motif). Jamais message, pile,
  `request.path` ni en-têtes. 2 s au plus, échec avalé ; sans jeton, rien.
- Erreurs du navigateur non collectées (aucun JavaScript de plus) : le dire dans la fiche `erreurs`.

- [ ] **Étape 1** : `test_champs_hors_format_ignores` ; `test_sans_jeton_404` ; Vitest contre une fausse API
  `node:http` : `envoie_le_motif_jamais_le_message_ni_l_adresse`, `api_muette_ne_leve_pas`, `sans_jeton_aucun_appel`.
- [ ] **Étape 2** : implémenter. Commit `feat(surveillance): collecte les erreurs serveur du site`.

### Tâche 7 : journaux, 30 jours et PostgreSQL

**Fichiers :** créer `docker/surveillance/journaux/{fbse-journald.conf,fbse-purge.service,fbse-purge.timer,essai.Dockerfile,essai.sh}`,
`docker/surveillance/essai-postgres.sql`, `docs/exploitation/alertes/journaux.md`.

- Durée : journald avec `MaxFileSec=1day` et `MaxRetentionSec=29day`, plus une minuterie quotidienne
  (`journalctl --rotate` puis `--vacuum-time=29d`) qui purge même sans nouvelle écriture. La marge d'un jour tient la
  promesse des 30 jours ; `SystemMaxUse` borne la taille, qui peut raccourcir la durée, jamais l'allonger.
- `journaux.md` : installer les trois fichiers sur le serveur, lire la date de la plus ancienne ligne (à l'ouverture puis
  chaque mois), aucune autre copie des journaux (`docker compose logs` lit journald).
- **Preuve de la durée** (conteneur Debian jetable) : `systemd-journal-remote` fabrique des journaux datés de J-40, J-31,
  J-29 et du jour, avec témoins ; `essai.sh` applique la commande **lue dans `fbse-purge.service`** : J-40 et J-31
  absents, J-29 et le jour présents. Si la fabrication de journaux datés échoue, `PARTIAL` : ne pas déclarer la durée
  prouvée. La minuterie elle-même se constate sur le serveur (à signaler au lot 10).
- **Preuve PostgreSQL** : démarrer le seul `postgres` de `compose.prod.yml` (projet `fbse-surveillance-pg`, secrets tirés
  au lancement), jouer avec un témoin aléatoire : doublon sur clé unique, conversion de type impossible, SQL faux,
  `pg_sleep` lent, requête préparée à paramètre en échec. Témoin **absent** des journaux ; témoin positif (`RAISE LOG`)
  présent. Le même script sur un PostgreSQL sans ces réglages doit trouver le témoin.

- [ ] **Étape 1** : les deux essais vus en échec (sans purge, sans réglages).
- [ ] **Étape 2** : écrire ; verts ; résultats datés dans `journaux.md` ; retirer conteneurs, volumes et image d'essai,
  nommément. Commit `feat(surveillance): purge les journaux à 30 jours et prouve que PostgreSQL ne recopie rien`.

### Tâche 8 : fiches et déclenchement de chaque alerte

**Fichiers :** créer sous `docs/exploitation/alertes/` : `README.md`, `installer-le-veilleur.md`, `essai.md`, les 13
fiches `<code>.md`.

- Fiche d'une page, pour un non-développeur : « Ce que ça veut dire », « Ce que voient les joueurs », « Vérifier »,
  « Faire » (commandes à copier, résultat attendu), « Appeler à l'aide ». Avertissement avant toute commande
  destructrice ; aucun nom, adresse ni secret réel.
- `README.md` : table des alertes, absence du message quotidien, déclarer une maintenance, voir les erreurs.
- `installer-le-veilleur.md` : machine externe, variables, jeton et son remplacement, compte d'envoi distinct, deux
  adresses hors `fbse.bj`, essai à la mise en route.
- Essai sur la pile du lot seulement ; chaque ligne : provoquer, `verifier` (les deux), rétablir, `verifier --retabli`.

| Alerte | Déclenchement |
|---|---|
| `sante`, `etat-illisible` | arrêter `api` |
| `accueil` | arrêter `web` |
| `lien-court` | `VEILLEUR_LIEN` vers un code inexistant |
| `certificat` | certificat court de `https-essai` ; rétabli avec le seuil à 0 |
| `services` | cache sur un port fermé (surcharge) |
| `disque` | remplir le `tmpfs` au-delà de 80 % |
| `memoire` | seuil abaissé (saturer la machine toucherait les autres projets : le dire) |
| `sauvegarde`, `restauration` | base du lot sans sauvegarde |
| `releve` | base neuve sans relevé |
| `courriels` | arrêter `worker` ; puis, à part, SMTP du site sur un port fermé |
| `erreurs` | dix `celery -A config call apps.courriel.tasks.envoyer --args='["x"]'` (échec réel du worker) |

- [ ] **Étape 1** : `python -m veilleur.fiches` (dépôt monté en lecture seule) vu en échec ; écrire les fiches ; vert.
- [ ] **Étape 2** : maintenance déclarée, `web` arrêté : aucune alerte `accueil` après 5 cycles ; levée : elle part.
- [ ] **Étape 3** : les 13 alertes et leur rétablissement ; SMTP du site fermé, les alertes arrivent quand même. Ni jeton
  ni témoin d'erreur dans la boîte factice, les journaux et les tables de `surveillance` (témoin positif exigé).
- [ ] **Étape 4** : commandes et résultats datés dans `essai.md` ; retirer `fbse-surveillance-essai`, ses volumes et son
  image ; relancer `api` et `worker` sans surcharge. Commit `docs(surveillance): ajoute les fiches et l'essai des alertes`.

---

### Tâche 9 : vérification du lot

- [ ] `make lint`, `make typecheck`, `make check-generated` (aucun écart), `make migrations-check`.
- [ ] `make test-cible T="apps/api/apps/surveillance apps/api/apps/noyau apps/api/apps/courriel"` (si A1 : plus
  `apps/web/src/instrumentation.test.ts` et `make e2e` avec le jeton e2e).
- [ ] `make coverage-diff BASE=feature/mise-en-production` : 100 % du code modifié.
- [ ] `make devteam-perimetre LOT=7-surveillance PLAN=docs/superpowers/plans/mise-en-production/7-surveillance.md BASE=origin/feature/mise-en-production` :
  « Périmètre OK » (un écart se corrige ou se signale, sans modifier le plan pour le masquer).
- [ ] Rapport : `Statut: DONE|PARTIAL|BLOCKED`, commits, commandes et résultats, points à signaler.

## Exceptions à demander au porteur

| Fichier ou action | Raison |
|---|---|
| `compose.surveillance.yml` [nouveau] | veilleur sur une machine hors du serveur |
| `docker/surveillance/veilleur.Dockerfile` [nouveau] | image du veilleur |
| `docker/surveillance/compose.essai.yml` [nouveau] | banc d'essai local |
| `docker/surveillance/compose.surcharge.yml` [nouveau] | jeton et pannes provoquées sur la pile du lot |
| `docker/surveillance/journaux/essai.Dockerfile` [nouveau] | conteneur de preuve de la purge |
| `docker/surveillance/journaux/fbse-journald.conf` et `fbse-purge.*` | réglage du serveur, installé seulement à l'ouverture |
| Recréer `api` et `worker` de la pile du lot | appliquer puis retirer la surcharge |
| Démarrer le `postgres` de `compose.prod.yml` sous `fbse-surveillance-pg` | preuve sur une base jetable |
| Créer puis retirer volumes et images d'essai du lot | données factices |
| Migration `surveillance/0001_initial` | deux tables nouvelles |
| `apps/web/src/instrumentation.ts` (A1) | hors des globs du § 16 |
