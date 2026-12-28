# Sauvegardes et restauration — Plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche, tests d'abord, cases `- [ ]`.

**Objectif** : base et fichiers copiés chiffrés chez un tiers, que le serveur ne peut ni relire ni effacer ; restauration essayée et écrite ; effacements rejoués.

**Architecture** : un service `sauvegarde` (image de l'API + `pg_dump` + `age`) boucle sur `apps/sauvegardes` ; logique en Python (boto3), binaires remplaçables dans les tests ; `scripts/sauvegarde/` n'orchestre que Docker.

**Stack** : Django 6.1, PostgreSQL 18, boto3, age, Docker Compose, RustFS (faux dépôt), pytest, bats.

**Spec** : `docs/superpowers/specs/2026-12-28-8-mise-en-production.md` (§ 6 et 16 ; elle fait autorité). Mission `mise-en-production`, lot `3-sauvegardes` sur 11. Critères du § 13 (part locale) : restauration complète sur une machine vide, chronométrée, comparée, effacements rejoués ; aucun secret dans le dépôt.

## Exécution

- **Mission** : `mise-en-production` · **Issue** : à compléter au lancement
- **Branche** : `feature/mise-en-production-3-sauvegardes` · **Base** : `feature/mise-en-production` · **Profil** : api
- **Dépendances** (à fusionner avant) : `1-images`, `4-controle-ouverture`.
- `make` dans le worktree ; une pile de production à la fois. Un commit par tâche, une ligne, sans trailer ni mention d'IA ; ni `--force` ni `--no-verify`.
- **Interdits** : aucune connexion à Wasabi ni à un serveur ; aucune clé, même d'essai, dans le dépôt (tirées au lancement, hors du dépôt) ; jamais de `prune` ; ne supprimer que ce que le script a créé, nommément.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** État, demande et lecture
- [ ] **Tâche 2** Échéances
- [ ] **Tâche 3** Contenu cohérent : base et fichiers
- [ ] **Tâche 4** Dépôt extérieur et sauvegarde complète
- [ ] **Tâche 5** Registre des effacements et service
- [ ] **Tâche 6** Restauration et rejeu
- [ ] **Tâche 7** Conteneurs, cibles, essai de bout en bout et guide
- [ ] **Tâche 8** Démonstration et contrôle d'ouverture
- [ ] **Tâche 9** Vérification du lot

> Reprise : (vide)

## Décisions

- **Jeu** = `base.dump.age` + `fichiers.tar.age` + `manifeste.json` (sans donnée personnelle : date, nature, tailles, SHA-256 chiffrés, lignes par table, migrations, nombre de fichiers). Clés `jeux/<horodatage UTC>-<nature>/…`, jamais réécrites. **Manifeste déposé en dernier : sans lui, pas de jeu.**
- **Complet à chaque fois** : aucun objet partagé entre jeux, une expiration n'en ampute aucun.
- **Copies horaires** (tournoi) : base seule, **chiffrées et envoyées au S3 externe comme les autres**, dépôt quotidien, **gardées 30 jours**, jamais au mensuel. Restauration : fichiers du dernier jeu complet, manquants listés.
- **Deux dépôts** : `quotidien` (verrou d'objets 30 jours puis expiration) et `mensuel` (verrou 365 jours, registre compris, expiration à 13 mois). Réglés sur les buckets par le propriétaire du compte, **après les vérifications du porteur** ; le serveur n'en a pas le droit.
- **Clé du serveur** : `PutObject`, `GetObject`, `ListBucket` seulement. Une réécriture crée une version ; on restaure **la plus ancienne version**.
- **Cohérence** : (1) copie des fichiers présents, (2) `pg_dump` sur un instantané exporté, lignes comptées dedans, (3) ajout des fichiers apparus depuis (1). Un fichier effacé pendant la sauvegarde est déjà pris. `prive/exports/` exclu.
- **Rien en clair sur disque** (tubes).
- **La clé privée ne va jamais sur le serveur** : « extraire » (télécharger, vérifier, déchiffrer) tourne sur le poste d'une des deux personnes et produit un paquet en flux ; « restaurer » le lit. Même code pour l'essai mensuel et la restauration complète.
- **Registre** : pas de tâche Celery (le worker n'a ni `age` ni la clé du dépôt) ; le service compare toutes les 60 s et dépose une **copie entière** s'il a changé.

## Contrat publié (lots 4, 6, 7, 10)

```python
# sauvegardes/lecture.py ; seuils définis ici seulement, bornes strictes (« au-delà de »)
ANCIENNE_APRES = timedelta(hours=26)
ESSAI_ANCIEN_APRES = timedelta(days=35)
DEMANDE_SANS_REPONSE_APRES = timedelta(minutes=15)

@dataclass(frozen=True)
class Sauvegarde:                  # ces six champs, pas d'autre
    date: datetime                 # fin, avec fuseau
    taille: int | None             # octets
    reussie: bool
    complete: bool                 # base ET fichiers (nuit ou demande) ; False : copie horaire de la base
    essai_le: datetime | None      # dernier essai de restauration, identique sur toutes les entrées
    essai_reussi: bool | None      # None : aucun essai
@dataclass(frozen=True)
class Demande: demandee_le: datetime; prise_le: datetime | None; sans_reponse: bool  # non prise après le délai
@dataclass(frozen=True)
class Essai: le: datetime; reussi: bool
def etat() -> list[Sauvegarde]: ...          # terminées, la plus récente d'abord
def demande_en_cours() -> Demande | None: ...
def dernier_essai() -> Essai | None: ...     # utile si etat() est vide
# sauvegardes/services.py
def demander(par: Utilisateur) -> Demande: ...   # une seule ouverte, sinon DemandeEnCours
```

La santé se juge sur les entrées `complete` : une copie horaire réussie ne masque pas une nuit en échec. Le panel écrit la demande ; le service la **prend**, sauvegarde, la **clôt**, échec compris.

Cibles : `make sauvegarder` ; `make restaurer-essai CLE= ENV=` ; `make extraire CLE= ENV= [AVANT=] [REGISTRE_JUSQUA=]` (paquet sur la sortie) ; `make restaurer` (paquet sur l'entrée) ; `make restaurer-ecarter-base` ; `make sauvegarde-essai`.

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Contrat : `sauvegardes.lecture.etat() -> list[Sauvegarde]`, `Sauvegarde(date, taille, reussie, complete, essai_le, essai_reussi)` ; la santé se juge sur les lignes `complete`. Seuils importés : `ANCIENNE_APRES` (26 h), `ESSAI_ANCIEN_APRES` (35 jours), `DEMANDE_SANS_REPONSE_APRES` (15 minutes).
- Cibles : `CIBLE=production` ou `CIBLE=essai` ; un serveur marqué refuse d'agir sans elle. `sauvegarder` et la restauration sont dans `make/sauvegarde.mk` (3) ; `deployer`, `revenir`, `controle-ouverture`, `textes-legaux-preparer` et `demo` d'essai dans `make/production.mk` (5) ; `admin-premier` et `admin-secours` restent dans `make/administration.mk` (6a).
- Images nommées par `IMAGE_API`, `IMAGE_WEB` et `IMAGE_PROXY` ; aucune migration au démarrage d'un conteneur ; `stop_grace_period` du worker plus long que sa plus longue tâche. Toute image du serveur est inscrite dans `scripts/deploiement/images.txt` (lot 5).
- Attend aussi le lot 4 (type `Point`). Contrôle d'ouverture : essai de restauration absent, échoué ou vieux de plus de 35 jours.
- Copies horaires : base seule, 30 jours. Un fichier envoyé le jour d'une panne est perdu : à dire au porteur. Rien n'est supposé de l'offre Wasabi.

## Fichiers du lot (exclusifs)

Règle commune des nouveaux composants : sans objet.

- `scripts/sauvegarde/**` [nouveau]
- `docker/sauvegarde/**` [nouveau]
- `compose.sauvegarde.yml` [nouveau]
- `make/sauvegarde.mk` [nouveau] (ajouté par le coordinateur)
- `apps/api/apps/effacements/**`
- `apps/api/apps/sauvegardes/**` [nouveau]
- `docs/exploitation/sauvegardes.md` [nouveau]
- `docs/superpowers/plans/mise-en-production/3-sauvegardes.md` (ce plan : Avancement)
- `apps/api/apps/ouverture/tests/test_ensemble.py`

## Fichiers en lecture seule

`compose.{prod,essai}.yml`, `docker/prod/**`, `.env.production.example`, `apps/api/config/**`, `Makefile`, les autres `make/*.mk`, `scripts/tests/**`, `apps/web/**`, `apps/api/apps/{noyau,images,courriel,tournois,comptes,joueurs,ouverture}/**`. Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## Arbitrages demandés

1. Ajouter aux globs `apps/api/apps/ouverture/tests/test_ensemble.py` (lot 4) : `test_base_prete_aucun_point` cassera avec la tâche 8 ; y fabriquer un essai réussi.
2. Variables à créer par le lot 1 : `SAUVEGARDE_S3_ENDPOINT`, `_REGION`, `_BUCKET`, `_BUCKET_MENSUEL`, `_ACCESS_KEY`, `_SECRET_KEY` (préfixe `SAUVEGARDE_S3`), `SAUVEGARDE_CLES_PUBLIQUES` (deux destinataires `age`). Lues par `sauvegardes/reglages.py` ; une absente arrête le service en la nommant.
3. Preuves de match d'un jour de tournoi perdues en cas de panne (spec : base seule) : le dire au porteur.

## À vérifier au lancement

- Lot 1 : image de production de l'API, services, réseaux, volumes, secrets, `FBSE_ENV=essai`, inclusion de `make/*.mk`, `make demo` en essai
- Lot 4 : `ouverture.points.Point`, `CONTROLES` dans `controles_ouverture.py`
- 5a : `effacements.models.{Effacement, FichierAEffacer}`, `effacements.rejeu.{exporter, rejouer}`, `effacements.services.vider`
- 4a : `tournois.models.Tournoi.{debut, fin, statut}`
- 5a : `comptes.Export.fichier` sous `exports/`
- `courriel.models.EnvoiCourriel.{etat, persistant, essai_prevu_le}` (codé)
- `images` : déclinaisons et images de partage hors `FileField`
- Sur leur documentation : version, licence, entretien, empreinte de `age`, du client PostgreSQL 18 et de RustFS ; verrou d'objets et clé restreinte chez RustFS

## À vérifier par le porteur sur l'offre Wasabi

Rien n'est supposé acquis ; avant de fixer les 30 jours, puis à noter dans le guide :

- durée minimale de stockage facturée et volume minimal facturé (effet sur une garde de 30 jours, horaires comprises) ;
- verrou d'objets : disponibilité sur l'offre et la région, mode, activation à la création du bucket ou non, durée par défaut ;
- expiration automatique, anciennes versions comprises, compatible avec le verrou ; sinon qui supprime, hors du serveur ;
- clé limitée à ajouter, lire et lister ;
- région, prix, frais ou plafonds de téléchargement, compte au nom de la fédération.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Ni mock de la base, de l'ORM ou de S3, ni `retry`, ni attente fixe ; fabriques ; 100 % du code modifié couvert ; `mypy` strict ; `filterwarnings = error`. Ne jamais changer le code de production pour faire passer un test.
- `maintenant` en paramètre ; heures et jours `Africa/Porto-Novo`.
- Buckets de test `<S3_BUCKET>--test-sauvegardes[-mensuel]`, créés et vidés par une fixture, **sans verrou** (indestructible) : le verrou ne s'éprouve que dans l'essai de bout en bout.
- Journaux : type d'exception et clé d'objet ; jamais un secret, une ligne de base ou un nom de fichier envoyé.

## Points de revue

1. **Jamais « réussie » à tort** : sorties de `pg_dump` ET de `age`, lecture en erreur, dépôt partiel, `SIGTERM`, `SIGKILL`, disque plein.
2. **Cohérence** base et fichiers pendant créations et effacements.
3. **Serveur compromis** : ni suppression, ni recul du verrou, ni effet d'une réécriture ; registre falsifié qui effacerait tout.
4. **Aucun envoi** d'e-mail, essai comme restauration complète.
5. **Clé privée** jamais sur le serveur, dans une image ou un journal ; rien en clair après un essai interrompu.
6. **Base occupée** jamais écrasée ; l'écarter demande une saisie.
7. **Dates** : 3 h du Bénin, tournoi de deux jours, mois sans copie, redémarrage à 3 h 05.

Contrôle visuel : sans objet (écran au lot 6).

**Fin de chaque tâche** : `make test-cible` des apps touchées, `make migrations-check`, cocher, commit.

---

### Tâche 1 : état, demande et lecture

**Fichiers :** créer `sauvegardes/{__init__,apps,models,services,lecture}.py`, `migrations/0001_initial.py`, `tests/{__init__,fabriques,test_services,test_lecture}.py`.

**Interfaces** : le contrat publié, plus

```python
# Execution(nature nuit|heure|demande, etat en_cours|reussie|echec, debut, fin, taille, prefixe, erreur, mensuelle)
# DemandeSauvegarde(demandee_le, par SET_NULL, prise_le, close_le) : une seule ouverte (contrainte partielle)
# EssaiRestauration(le unique, reussi, duree_s, prefixe)
def commencer(nature, *, maintenant) -> Execution: ...
def reussir(execution, *, taille, prefixe, maintenant) -> None: ...   # refuse hors « en_cours »
def echouer(execution, erreur: str, *, maintenant) -> None: ...
def prendre_demande(*, maintenant) -> DemandeSauvegarde | None: ...
def clore_demande(demande, *, maintenant) -> None: ...
def clore_abandonnees(*, maintenant) -> int: ...  # verrou tenu : tout « en_cours » ou demande prise est mort
```

- [ ] **Étape 1** : en cours absente de `etat` ; échec jamais réussie ; réussir une close refusé ; horaire non `complete` ; dernier essai échoué l'emporte ; deux demandes simultanées : une ligne ; 15 minutes pile puis au-delà ; demande prise jamais « sans réponse ».
- [ ] **Étape 2** : implémenter. Commit `feat(sauvegardes): tient l'état des sauvegardes, des demandes et des essais`.

### Tâche 2 : échéances

**Fichiers :** créer `sauvegardes/horloge.py`, `tests/test_horloge.py`.

**Interfaces** : `jour_de_tournoi(jour) -> bool` (`debut ≤ jour ≤ fin`, ni brouillon ni annulé) ; `echeance(maintenant) -> Literal["demande","nuit","heure"] | None` (dans cet ordre) ; `mensuelle_due(maintenant) -> bool`.

- `nuit` : 3 h passées, aucune nuit réussie depuis ; après un échec, nouvel essai 30 minutes plus tard.
- `heure` : jour de tournoi, aucune réussie depuis le début de l'heure.
- `mensuelle_due` : aucune réussie `mensuelle` dans le mois civil.

- [ ] **Étape 1** : 2 h 59 et 3 h 00 ; redémarrage à 3 h 05 ; rien à 3 h 10 si réussie ; reprise à 30 min ; veille, deux jours, lendemain ; annulé ; changement de mois.
- [ ] **Étape 2** : implémenter. Commit `feat(sauvegardes): calcule les échéances de sauvegarde`.

### Tâche 3 : contenu cohérent

**Fichiers :** créer `sauvegardes/{contenu,outils,reglages}.py`, `tests/{test_contenu,test_outils}.py`.

```python
@dataclass(frozen=True) class Outils: dump: list[str]; chiffrer: list[str]; dechiffrer: list[str]; restaurer: list[str]
def tube(*commandes, entree: IO[bytes] | None, sortie: Path) -> None: ...  # ProcessusEchoue si un seul code ≠ 0
def archiver_base(dossier, outils, *, entre: Callable[[], None]) -> dict[str, int]: ...  # table -> lignes
class ArchiveFichiers:  # tar en flux chiffré ; type de contenu en en-tête PAX
    def ajouter_nouveaux(self) -> int: ...   # avant et après le dump ; jamais deux fois la même clé
    def fermer(self) -> int: ...
```

`archiver_base` : transaction `REPEATABLE READ`, `pg_export_snapshot()`, `COUNT(*)` des tables de `public`, `pg_dump --format=custom --snapshot=…` transaction ouverte. Un fichier disparu avant lecture est ignoré ; toute autre erreur S3 remonte.

- [ ] **Étape 1** (`transaction=True`, commandes factices en `sh`) : un seul maillon en échec fait échouer ; lignes insérées pendant le dump non comptées ; fichier effacé ou ajouté pendant le dump pris ; exports exclus ; aucun clair.
- [ ] **Étape 2** : implémenter. Commit `feat(sauvegardes): prend la base et les fichiers dans un ordre cohérent`.

### Tâche 4 : dépôt extérieur et sauvegarde complète

**Fichiers :** créer `sauvegardes/{depot,sauvegarde}.py`, `management/{__init__,commands/__init__,commands/sauvegarder}.py`, `tests/{aides,test_depot,test_sauvegarde}.py`.

```python
class Depot:  # aucune méthode de suppression
    def deposer(self, bucket, cle, chemin: Path) -> int: ...  # HEAD ensuite ; taille différente → DepotIncomplet
    def lister(self, bucket, prefixe) -> list[str]: ...
    def lire_premiere_version(self, bucket, cle, sortie: IO[bytes]) -> None: ...
def sauvegarder(nature, *, maintenant, depot, outils) -> Execution: ...
```

Ordre : `pg_try_advisory_lock` (pris → `DejaEnCours`) ; `clore_abandonnees` ; `commencer` ; contenu (`heure` : sans fichiers) ; parties ; manifeste ; copie mensuelle si due et jeu complet ; `reussir`. Toute exception, `SIGTERM` compris : `echouer`, dossier temporaire vidé. Échec de la seule copie mensuelle : jeu réussi, `mensuelle=False`. La commande rend 1 en échec.

- [ ] **Étape 1** : manifeste **en dernier**, SHA-256 justes ; dump ou chiffrement en échec, dépôt injoignable, taille différente, `SIGTERM` réel : `echec`, aucun manifeste ; deux appels : un jeu ; processus tué : `echec` ; horaire chiffrée, au quotidien seul ; mensuelle au premier succès du mois.
- [ ] **Étape 2** : implémenter. Commit `feat(sauvegardes): dépose un jeu chiffré chez un tiers`.

### Tâche 5 : registre des effacements et service

**Fichiers :** créer `sauvegardes/{registre,droits,service}.py`, `management/commands/service_sauvegardes.py`, `migrations/0002_copieregistre.py`, `tests/{test_registre,test_droits,test_service}.py`.

- `copier_registre(...) -> bool` : `effacements.rejeu.exporter`, chiffré, sous `registre/<horodatage>.jsonl.age` du dépôt mensuel, si l'empreinte a changé.
- `verifier_droits(depot)` : dépose un témoin, **tente** d'en supprimer la version puis la clé ; une réussite lève `DroitsTropLarges`. Au démarrage puis chaque nuit.
- `relever_essais(depot) -> int` : `essais/*.json` → `EssaiRestauration`.
- `tour(maintenant)` : registre, essais, demande ou échéance ; étapes isolées ; demande close quel que soit le résultat. Boucle de 60 s, témoin de santé (tolérance 2 h).

- [ ] **Étape 1** : un effacement → une copie chiffrée ; rien de changé → aucune ; dépôt en panne → repris ; suppression permise → `DroitsTropLarges` ; essai relevé une fois ; demande close après échec ; rien d'échu : rien.
- [ ] **Étape 2** : implémenter. Commit `feat(sauvegardes): copie le registre des effacements et tient les échéances`.

### Tâche 6 : restauration et rejeu

**Fichiers :** créer `sauvegardes/{extraction,restauration,neutralisation}.py`, `management/commands/{extraire_sauvegarde,restaurer_paquet}.py`, `tests/{test_extraction,test_restauration}.py`, `effacements/tests/test_rejeu_restauration.py`.

```python
def extraire(sortie, *, depot, outils, avant: datetime | None, registre_jusqu_a: datetime | None) -> Manifeste: ...
def restaurer(entree, *, outils) -> Rapport: ...  # tables, fichiers, manquants, effacements, durée
def neutraliser() -> None: ...
```

- `extraire` (sans base) : dernier jeu **avec manifeste** avant `avant` ; SHA-256 vérifiés ; jeu horaire : fichiers du dernier complet ; union des copies du registre, bornée par `registre_jusqu_a` (serveur compromis).
- `restaurer` : **refuse une base qui contient une table** ; paquet tronqué ou lignes différentes : échec ; `pg_restore --exit-on-error --no-owner` ; `preparer_bucket`, fichiers ; `migrate` ; `neutraliser` ; `rejouer` ; `vider` ; `neutraliser` ; fichiers cités en base présents (manquant : échec pour un jeu complet, liste pour un horaire).
- `neutraliser` : `EnvoiCourriel` en attente ou persistants en échec → `ECHEC`, `essai_prevu_le=None` ; sessions supprimées ; exécutions et demandes ouvertes closes.

- [ ] **Étape 1** : sans manifeste ignoré, partie altérée refusée, version réécrite ignorée, borne du registre ; paquet tronqué ; base occupée ; `courriel.tasks.reprendre()` rend 0 ensuite ; compte effacé après le jeu : effacé, aucun envoi en attente ; second rejeu : 0.
- [ ] **Étape 2** : implémenter. Commit `feat(sauvegardes): restaure un jeu, le contrôle et rejoue les effacements`.

### Tâche 7 : conteneurs, cibles, essai de bout en bout et guide

**Fichiers :** créer `docker/sauvegarde/{Dockerfile,compose.restauration.yml,compose.faux.yml}`, `compose.sauvegarde.yml`, `make/sauvegarde.mk`, `scripts/sauvegarde/{extraire,restaurer,restaurer-ecarter-base,restaurer-essai,essai-complet}.sh`, `scripts/sauvegarde/tests/**`, `docs/exploitation/sauvegardes.md`.

- `Dockerfile` : `FROM ${IMAGE_API}`, `pg_dump` 18 et `age` figés, sans droits d'administrateur.
- `compose.sauvegarde.yml` : service ajouté à la production (sortie Internet, aucun port, mémoire et journaux bornés, santé). Absent de la pile d'essai.
- `compose.restauration.yml` : projet `fbse-restauration-<horodatage>`, réseau `internal: true`, ni port, web, worker, Mailpit ; `FBSE_ENV=essai`.
- `make/sauvegarde.mk` : les cibles du contrat, plus shellcheck et bats ajoutés en prérequis de `lint-scripts` et `scripts-test`.
- `restaurer-essai.sh` : refuse sans `CLE`, avec une clé dans le dépôt, ou là où `sauvegarde` tourne ; `extraire` (seul avec réseau sortant et clé en lecture) en tube vers `restaurer` ; `trap` qui détruit **ce projet et ses volumes** ; dépose `essais/<horodatage>.json`, échec compris.
- `restaurer.sh` (serveur vide) : démarre base, Redis, stockage ; arrête proxy, web, API, worker, sauvegarde ; lit le paquet ; **ne relance pas le proxy**. Base occupée : refus. Aucune connexion distante.
- `restaurer-ecarter-base.sh` : terminal exigé, la personne **tape le nom de la base**, qui est renommée `<nom>_avant_<horodatage>` ; une vide est créée. Rien ne contourne la saisie.
- `essai-complet.sh` : projet `fbse-8-sauvegardes-essai`, faux dépôt (RustFS séparé, verrou, clé restreinte), clés jetables, `make demo` ; sauvegarde, effacement d'un compte, `extraire | restaurer` vers des **volumes neufs** ; vérifie lignes, fichiers, compte absent, aucun envoi, base occupée refusée, **suppression refusée** ; affiche la durée.
- Guide en français simple : copié, gardé, perdu (24 h ; 1 h et fichiers du jour en tournoi ; 60 s d'effacements) ; créer et confier les clés ; **garder hors du serveur une copie des secrets** ; réglage du dépôt avec le porteur (liste Wasabi) ; essai mensuel ; **serveur perdu** pas à pas jusqu'à la réouverture en moins de deux heures (`make extraire … | ssh … make -s restaurer`) ; piratage (borne du registre, mots de passe et liens révoqués redevenus valables) ; données hors du Bénin, présence d'une donnée effacée (30 jours, 12 mois).

- [ ] **Étape 1** (bats, faux `docker`) : sans `CLE` : aucun appel ; échec ou interruption : détruit, « échec », code ≠ 0 ; écarter sans terminal ou nom faux : rien ne change ; jamais `prune`.
- [ ] **Étape 2** : implémenter ; `make sauvegarde-essai` vert, durée notée. Si RustFS ne sait ni restreindre ni verrouiller : le dire, ne pas simuler la preuve.
- [ ] **Étape 3** : commit `feat(sauvegardes): sauvegarde et restaure en conteneurs, avec leur guide`.

### Tâche 8 : démonstration et contrôle d'ouverture

**Fichiers :** créer `sauvegardes/{demo,controles_ouverture}.py`, `tests/{test_demo,test_controles_ouverture}.py` ; compléter `ouverture/tests/test_ensemble.py` (arbitrage 1).

- `demo.charger()` : états fictifs relatifs à maintenant, préfixe `demo/` (cinq nuits réussies, un échec, deux horaires, un essai réussi), aucune demande ; relançable, ne remplace que ses lignes.
- `CONTROLES` : point bloquant `restauration-non-essayee` sans essai, dernier essai échoué ou plus vieux que `ESSAI_ANCIEN_APRES` ; `detail` : lancer `make restaurer-essai`.

- [ ] **Étape 1** : deux `charger()` : mêmes comptes ; vraie ligne gardée ; aucun essai, échec, 35 jours pile (rien), au-delà ; `controler()` découvre le point.
- [ ] **Étape 2** : implémenter. Commit `feat(sauvegardes): bloque l'ouverture sans restauration essayée`.

### Tâche 9 : vérification du lot

- [ ] `make lint`, `make typecheck`, `make scripts-test`.
- [ ] `make test-cible T="apps/api/apps/sauvegardes apps/api/apps/effacements apps/api/apps/ouverture"`.
- [ ] `make coverage-diff BASE=feature/mise-en-production` : 100 % ; `make migrations-check` ; `make check-generated`.
- [ ] `make sauvegarde-essai` ; rien du lot ne reste dans Docker ; aucun secret dans `git grep`.
- [ ] `make devteam-perimetre LOT=3-sauvegardes PLAN=docs/superpowers/plans/mise-en-production/3-sauvegardes.md BASE=origin/feature/mise-en-production` : « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes, points à signaler.

## Exceptions à demander au porteur

| Fichier ou action | Raison |
|---|---|
| `compose.sauvegarde.yml` | Service de sauvegarde en production |
| `docker/sauvegarde/Dockerfile` | Image avec `pg_dump` et `age` |
| `docker/sauvegarde/compose.restauration.yml` | Pile isolée et jetable de l'essai |
| `docker/sauvegarde/compose.faux.yml` | Faux S3 extérieur, local |
| `make/sauvegarde.mk` | Cibles de sauvegarde et de restauration |
| `scripts/sauvegarde/restaurer.sh`, `restaurer-ecarter-base.sh` | Restauration et renommage d'une base ; essayés sur piles jetables |
| `.env.production.example` (lot 1) | Sept noms de variables, sans valeur |
| Volumes et réseaux `fbse-8-sauvegardes-*`, `fbse-restauration-*` | Créés puis détruits par les essais |
