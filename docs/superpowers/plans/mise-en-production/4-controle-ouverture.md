# Contrôle d'ouverture — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : une commande qui dit, en français simple, tout ce qui empêche d'ouvrir `fbse.bj` (spec § 10).

**Architecture** : app `ouverture`. `controles.controler()` enchaîne les contrôles de ses modules et de tout module
`controles_ouverture.py` d'une app (découverte par `config.decouverte.modules_des_apps`). Un balayage générique lit
**tous** les champs texte et JSON de **tous** les modèles des apps, sauf une liste d'exclusions motivées : une app
nouvelle est contrôlée sans rien déclarer. Seul modèle propre : `Relecture`.

**Stack** : Django 6.1, PostgreSQL 18, pytest. Aucune dépendance, aucune route, aucune variable.

**Spec** : `docs/superpowers/specs/2026-12-28-8-mise-en-production.md` (§ 10, 11, 12 ; § 16 « Organisation du
travail » fait autorité). Mission `mise-en-production`, lot `4-controle-ouverture` sur 11.

## Exécution

- **Mission** : `mise-en-production` · **Issue** : à compléter au lancement
- **Branche** : `feature/mise-en-production-4-controle-ouverture` · **Base** : `feature/mise-en-production` · **Profil** : api
- **Dépendances** (à fusionner avant) : aucune.
- `make` dans le worktree du lot. Un commit par tâche, Conventional Commits en français, une ligne, sans trailer ni
  mention de co-auteur IA ; ni `--force` ni `--no-verify` ; jamais sur `develop` ni `main`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** App, points, découverte et commande · `feature/mise-en-production-4-controle-ouverture`
- [ ] **Tâche 2** Super administrateur et commission de discipline
- [ ] **Tâche 3** Textes légaux
- [ ] **Tâche 4** Balayage des contenus : « [à compléter » et adresses fictives
- [ ] **Tâche 5** Traces de démonstration ou d'essai, jeux sans règlement, site déjà ouvert
- [ ] **Tâche 6** Relectures du § 12
- [ ] **Tâche 7** Base de démonstration, base prête et mode d'emploi
- [ ] **Tâche 8** Vérification du lot

> Reprise : (vide)

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- `ouverture.controles.controler()` ne rend que ce qui manque ; `ouverture.relectures.{relectures, cocher, decocher}` ; une coche s'inscrit par `journal.inscrire`, dans la même transaction.
- Cibles : `CIBLE=production` ou `CIBLE=essai` ; un serveur marqué refuse d'agir sans elle. `sauvegarder` et la restauration sont dans `make/sauvegarde.mk` (3) ; `deployer`, `revenir`, `controle-ouverture`, `textes-legaux-preparer` et `demo` d'essai dans `make/production.mk` (5) ; `admin-premier` et `admin-secours` restent dans `make/administration.mk` (6a).
- Bloque aussi « [to be completed », un document légal sans version publiée et un jeu actif sans règlement publié ; ne lit que la dernière version publiée.
- Le contrôle avertit quand le site est ouvert avec un point bloquant ; il n'empêche pas de rouvrir.

## Fichiers du lot (exclusifs)

Règle commune des nouveaux composants : sans objet (aucune interface).

- `apps/api/apps/ouverture/**` [nouveau] (hors `ouverture/admin/**`, créé plus tard par le lot 6)
- `docs/exploitation/ouverture.md` [nouveau]
- `docs/superpowers/plans/mise-en-production/4-controle-ouverture.md` (ce plan : Avancement)

## Fichiers en lecture seule

`apps/api/apps/{administration,parametres,legal,jeux,textes,images,liens,comptes,courriel,contact,demandes}/**` et les
autres apps, `apps/api/config/**`, `apps/web/**`, `Makefile`, `make/**`, `compose*.yml`, `docker/**`. Besoin d'y
toucher → **s'arrêter et le signaler dans l'issue**.

## À vérifier au lancement

Un nom différent se suit ; une fonction **absente** arrête la tâche.

- 6a : `administration.models.{RoleAdmin, MembreCommission}` ; rôle `"super-admin"`.
- 6a : `administration.droits.role_de(utilisateur) -> str | None` (None si inactif, suspendu, non confirmé) et
  `droits.commission(utilisateur) -> bool`.
- 6a : `administration.journal.inscrire` (signature ; exige une transaction).
- 6a : `parametres.lecture.maintenance().active`.
- 6a, 6c, 7a : noms réels des modèles d'historique et de saisies du public (liste `EXCLUS`, tâche 4).
- 5a : forme de l'adresse laissée par un effacement de compte : si elle est en `.example`, l'exclure.
- 9 : versions `1.0` chargées dans `legal.Version` avec `provisoire=False` après le juriste.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base, de l'ORM ni de l'horloge ; fabriques et services.
  Code de production jamais modifié pour un test ; 100 % du code modifié ; ni `retry` ni attente fixe.
- `filterwarnings = error`, `mypy` strict, `ruff` avec `S`.
- **Lecture seule** : le contrôle n'écrit rien et ne corrige rien.
- **Aucune donnée personnelle dans `detail`** (la sortie peut être copiée dans une issue) : ni adresse, ni nom de
  personne, ni valeur d'un champ. Nom du type de contenu, champ, langue, nombre, et titre seulement pour un contenu
  public non personnel.
- Messages sans jargon (ni « modèle », ni « champ JSON », ni trace d'exception) : quoi, où dans le panel, que faire.
- Dépôt public : données de test inventées.

## Points de revue

1. **Faux vert** : un contrôle qui plante, une app nouvelle, un texte coupé en deux segments de bloc, une espace
   insécable ou l'anglais ne doivent jamais laisser passer.
2. **Faux rouge** sans remède : anciennes versions, journal, e-mails envoyés, messages du public ne bloquent pas.
3. **Fuite** : adresses de mineurs ou de responsables dans la sortie ou les journaux.
4. **Commission** : un membre suspendu ou sans rôle ne compte pas ; le repli sur les super administrateurs
   (`destinataires_signalement`) n'est **pas** employé.
5. **Relecture périmée** : un nouveau texte légal publié après la coche la rend à refaire.
6. **Non contrôlé** : contenu des PDF et images, textes écrits dans le code du site. La documentation le dit.

Aucune interface : ni e2e ni contrôle visuel (375, 768, 1024, 1440 et 1920 px au lot 6).

**Fin de chaque tâche** : `make test-cible T=apps/api/apps/ouverture`, cocher, un commit. Chemins ci-dessous sous
`apps/api/apps/ouverture/`.

---

### Tâche 1 : app, points, découverte et commande

**Fichiers :** créer `__init__.py`, `apps.py`, `points.py`, `controles.py`,
`management/{__init__.py,commands/__init__.py,commands/controle_ouverture.py}`, `tests/{__init__,test_controles,test_commande}.py`.

**Interfaces — Produit (contrat du § 16, lu par le lot 6) :**

```python
# points.py
@dataclass(frozen=True, kw_only=True)
class Point: cle: str; bloquant: bool; detail: str
Controle = Callable[[], Iterable[Point]]
# controles.py
def controler() -> list[Point]: ...   # seulement ce qui ne va pas ; [] = rien à signaler ; bloquants d'abord
def pret() -> bool: ...               # aucun point bloquant
def executer(controles: Iterable[tuple[str, Controle]]) -> list[Point]: ...
```

- Contrôles découverts : `CONTROLES: tuple[tuple[str, Controle], ...]` du module `controles_ouverture` de chaque app
  (`modules_des_apps`) ; l'app `ouverture` déclare les siens de la même façon, dans `controles_ouverture.py`, rempli
  par les tâches suivantes. Deux contrôles de même nom : `ImproperlyConfigured`.
- Un contrôle qui lève : point **bloquant** `controle-impossible:<nom>` (« Ce point n'a pas pu être vérifié. Prévenez
  la personne qui s'occupe du serveur. »), trace journalisée, les autres continuent. Chacun dans son `atomic()` pour
  qu'une erreur SQL n'empoisonne pas la suite.
- Commande `controle_ouverture` : titre ; « À corriger avant d'ouvrir (n) » puis « À regarder (n) », une puce par
  `detail` suivie de `[cle]` ; conclusion « Le site peut être ouvert. » ou « Ne levez pas la maintenance. ».
  Code de sortie : 0 aucun bloquant, 1 sinon.

- [ ] **Étape 1** : `test_sans_point_le_site_est_pret` ; `test_bloquants_d_abord` ; `test_un_controle_qui_plante_bloque_et_les_autres_passent` ;
  `test_erreur_sql_n_empoisonne_pas_la_suite` ; `test_nom_en_double_refuse` ; `test_controle_d_une_autre_app_decouvert`
  (module factice remis à `executer`) ; `test_commande_code_1_et_message` ; `test_commande_code_0` (par `executer`).
- [ ] **Étape 2** : implémenter. Commit `feat(ouverture): contrôle ce qui bloque l'ouverture du site`.

### Tâche 2 : super administrateur et commission de discipline

**Fichiers :** créer `equipe.py`, `tests/{fabriques,test_equipe}.py` ; modifier `controles_ouverture.py`.

- `aucun-super-admin` (bloquant) : aucun `RoleAdmin` super-admin dont `droits.role_de` rende `super-admin` **et** dont
  l'adresse ne soit pas fictive.
- `commission-vide` (bloquant) : aucun `MembreCommission` pour qui `droits.commission` est vrai, adresse non fictive.
  Le message dit : un super administrateur nomme un membre dans le panel, et ne peut pas se nommer lui-même.

- [ ] **Étape 1** : `test_base_vide_les_deux_points` ; `test_super_admin_actif_leve_le_point` ;
  `test_super_admin_suspendu_ou_non_confirme_ne_compte_pas` ; `test_super_admin_en_example_ne_compte_pas` ;
  `test_super_admin_n_est_pas_membre_de_la_commission` ; `test_membre_sans_role_ou_suspendu_ne_compte_pas` ;
  `test_detail_sans_adresse_ni_nom`.
- [ ] **Étape 2** : implémenter. Commit `feat(ouverture): exige un super administrateur et une commission de discipline`.

### Tâche 3 : textes légaux

**Fichiers :** créer `legaux.py`, `tests/test_legaux.py` ; modifier `controles_ouverture.py`.

Pour chaque `CleLegale.values`, sur `legal.lecture.derniere_publiee` (lot 9 : aucun fichier commun) :

- `legal-absent:<document>` : aucune version publiée ;
- `legal-provisoire:<document>` : `provisoire` vrai ou `majeur < 1` ;
- `legal-a-completer:<document>:<langue>` : marqueur dans l'introduction, un titre ou un bloc, `fr` et `en` ;
- `legal-sans-anglais:<document>` : non bloquant, anglais absent.

Les quatre premiers sont bloquants, sauf `legal-sans-anglais`. Les anciennes versions ne sont jamais lues. Un brouillon
de numéro supérieur donne `legal-brouillon:<document>` (non bloquant : « une version attend d'être publiée »).

- [ ] **Étape 1** : `test_quatre_documents_absents` ; `test_version_provisoire_bloque` ; `test_0_9_non_provisoire_bloque` ;
  `test_1_0_relue_passe` ; `test_ancienne_version_a_completer_ignoree` ; `test_a_completer_en_anglais_seul` ;
  `test_brouillon_signale_sans_bloquer`. Versions créées par `publier_texte` et `enregistrer_version`.
- [ ] **Étape 2** : implémenter (marqueurs de la tâche 4, écrits dans `texte.py`, créé ici).
  Commit `feat(ouverture): refuse les textes légaux provisoires ou incomplets`.

### Tâche 4 : balayage des contenus

**Fichiers :** créer `balayage.py`, `tests/{test_texte,test_balayage}.py` ; modifier `texte.py`, `controles_ouverture.py`.

**Interfaces — Produit :**

```python
# texte.py
def chaines(valeur: object) -> Iterator[str]: ...   # parcourt JSON ; colle les « texte » d'une suite de segments ; rend aussi les « lien »
def a_completer(texte: str) -> bool: ...            # NFKC, casse repliée, toute espace : « [à compléter » ou « [to be completed »
def adresse_fictive(texte: str) -> bool: ...        # domaine en .example ou example.com|org|net, dans une adresse ou une URL
# balayage.py
EXCLUS: Mapping[str, str]                            # « app.Modele » -> raison, en français
@dataclass(frozen=True) class Valeur: modele: type[Model]; pk: object; champ: str; langue: Literal["fr","en"] | None; texte: str; brouillon: bool
def valeurs() -> Iterator[Valeur]: ...
```

- Modèles : ceux des apps `apps.*` ; champs `CharField` (e-mail, URL, slug compris), `TextField`, `JSONField`.
  `langue` d'après le suffixe `_fr` / `_en`. Lecture par `values(...).iterator()`.
- `EXCLUS` : `legal.Version` (tâche 3), `ouverture.Relecture`, journal, e-mails envoyés, messages de contact, demandes
  et notes, sessions, codes et jetons, historique des versions d'articles, registre des effacements. Rien d'autre.
- `brouillon` : `publie` ou `publiee` faux, ou `etat` / `statut` égal à `brouillon` ; sinon faux (prudence). Les fiches
  rattachées à un brouillon sont traitées comme publiées.
- Points : `a-completer:<app.modele>` et `adresse-fictive:<app.modele>`, un par type de contenu, avec le nombre, les
  langues et au plus 5 titres (`nom`, `titre_fr`, `slug`), **aucun titre** pour `PERSONNELS` (comptes, joueurs,
  accords, inscriptions, administration). Bloquant ; « [à compléter » seulement en brouillon : non bloquant
  (`…:brouillon`). Une adresse fictive bloque même en brouillon.

- [ ] **Étape 1** : `test_a_completer_coupe_en_deux_segments_gras` ; `test_espace_insecable_et_majuscules` ;
  `test_to_be_completed` ; `test_adresse_fictive` (paramétré : `a@x.example`, `https://x.example/p`, `https://example.org/a`
  vrais ; `a@exemple.bj`, « par exemple. », `x.examples.com` faux) ; `test_article_publie_bloc_anglais_bloque` ;
  `test_brouillon_a_completer_ne_bloque_pas` ; `test_compte_example_bloque_sans_montrer_l_adresse` ;
  `test_message_de_contact_et_journal_ignores` ; `test_reglage_de_parametres_lu` ;
  `test_tout_modele_a_texte_est_balaye_ou_exclu_avec_raison` (chaque clé d'`EXCLUS` existe).
- [ ] **Étape 2** : implémenter. Commit `feat(ouverture): cherche les textes à compléter et les adresses fictives`.

### Tâche 5 : traces de démonstration ou d'essai, jeux sans règlement, site déjà ouvert

**Fichiers :** créer `traces.py`, `etat_du_site.py`, `tests/{test_traces,test_etat_du_site}.py` ; modifier
`controles_ouverture.py`.

- `trace-demonstration` (bloquant), une par type : `images.Image.cle_demo` non nul ; `liens.Lien.prefixe == "d"` ;
  texte (par `balayage.valeurs`) contenant `(démo)`, `(demo)`, `(essai)`, `FBSEDemoFactice`, `fbse_demo_factice` ou
  `Prénom Nom` ; champ `slug` commençant par `essai-` ou finissant par `-demo`. Jamais le seul mot « démonstration »
  (un « match de démonstration » est un vrai contenu).
- `jeu-sans-reglement:<slug>` (bloquant) : `Jeu` actif dont `reglement` est nul ou non publié. Message avec le nom.
- `site-deja-ouvert` (non bloquant) : émis par `controler()` quand un bloquant existe et que la maintenance est
  inactive : « Le site est ouvert au public alors que des points restent à corriger. Remettez la maintenance. »
  Le contrôle **ne lève ni ne ferme** la maintenance et n'empêche pas de la lever : après l'ouverture, la fédération
  doit toujours pouvoir rouvrir le site. Fermé pendant le pilote : aucun point.

- [ ] **Étape 1** : `test_image_de_demonstration` ; `test_lien_prefixe_d` ; `test_marqueurs_dans_un_bloc_et_en_anglais` ;
  `test_slug_essai` ; `test_match_de_demonstration_n_est_pas_une_trace` ; `test_jeu_actif_sans_reglement` ;
  `test_reglement_non_publie` ; `test_jeu_retire_ignore` ; `test_site_ouvert_avec_bloquant_signale` ;
  `test_site_ferme_ou_pret_sans_signal`.
- [ ] **Étape 2** : implémenter. Commit `feat(ouverture): repère les données d'essai et les jeux sans règlement`.

### Tâche 6 : relectures du § 12

**Fichiers :** créer `models.py`, `migrations/{__init__,0001_initial}.py`, `relectures.py`,
`management/commands/cocher_relecture.py`, `tests/test_relectures.py` ; modifier `controles_ouverture.py`.

**Interfaces — Produit (lu par le lot 6) :**

```python
class Relecture(Model):   # cle unique ; relu_par (120) ; ou (300) ; cochee_par FK null SET_NULL ; cochee_par_nom ; cochee_le ; versions JSON
@dataclass(frozen=True) class Attendue: cle: str; libelle: str; faite: bool; perimee: bool; relu_par: str; ou: str; cochee_par: str; le: datetime | None
def relectures() -> list[Attendue]: ...
def cocher(cle: str, par: Utilisateur, *, relu_par: str, ou: str) -> None: ...
def decocher(cle: str, par: Utilisateur) -> None: ...
class RelectureRefusee(ValueError): champs: dict[str, str]
```

| `cle` | Libellé |
|---|---|
| `juriste` | Juriste : quatre textes, accord parental, conservation, transfert hors du Bénin |
| `institution` | Informations institutionnelles (fondation, agrément, affiliations, citation, dates, délai) |
| `anglais` | Textes anglais de tout le site |
| `confidentialite` | Engagements de confidentialité et adresse pour les données personnelles |
| `apdp` | Formalités APDP, enregistrement de la fédération, directeur de la publication |
| `contenus` | Contenus réels, droits des photos, accords des responsables de lieux, numéro 138 |

- « Qui » : `relu_par` (la personne qui a relu) et le compte qui coche ; « où » : où trouver la preuve (courrier,
  dossier). Les deux obligatoires, sans retour à la ligne. Données en base, jamais dans le dépôt.
- Super administrateur seul. `juriste` et `anglais` mémorisent les numéros publiés des quatre textes : un numéro
  différent rend la coche périmée.
- `relecture:<cle>` (bloquant) : absente ou périmée.
- Les services n'écrivent pas le journal (le lot 6 les appelle sous `ecriture`) ; la commande le fait, dans la même
  transaction. `cocher_relecture <cle> --par <adresse> --relu-par … --ou …` ou `--decocher` ; sans argument : liste.

- [ ] **Étape 1** : `test_six_points_sans_coche` ; `test_cocher_leve_le_point` ; `test_relu_par_et_ou_obligatoires` ;
  `test_seul_un_super_administrateur` ; `test_cle_inconnue` ; `test_nouveau_texte_publie_perime_juriste_et_anglais` ;
  `test_decocher` ; `test_auteur_supprime_garde_son_nom` ; `test_cocher_deux_fois_une_ligne` ; `test_commande_journalise`.
- [ ] **Étape 2** : implémenter ; `make migrations-check`.
  Commit `feat(ouverture): trace qui a relu quoi avant l'ouverture`.

### Tâche 7 : base de démonstration, base prête et mode d'emploi

**Fichiers :** créer `tests/test_ensemble.py`, `docs/exploitation/ouverture.md`.

- [ ] `test_base_de_demonstration_refusee` : `call_command("donnees_demo")` ; au moins `trace-demonstration`,
  `adresse-fictive`, `legal-provisoire`, `relecture:*` ; aucune `controle-impossible` ; aucune adresse contenant `@`
  dans les `detail`.
- [ ] `test_base_prete_aucun_point` : base montée par services (quatre textes 1.0, super administrateur, commission,
  jeu avec règlement publié, six coches, maintenance active) : `controler() == []`, commande à 0.
- [ ] `test_controle_n_ecrit_rien` : aucune requête d'écriture (`CaptureQueriesContext`).
- [ ] Documentation, pour une personne qui n'est pas développeur : quand lancer le contrôle (avant le pilote, avant
  l'ouverture), `make controle-ouverture`, un tableau « message → où aller → que faire » par famille de clés, les six
  relectures, ce que le contrôle **ne voit pas** (PDF, images, textes du code, justesse des textes), et la règle : on ne
  lève la maintenance qu'avec « Le site peut être ouvert » et l'accord du porteur.
- [ ] Commit `docs(exploitation): explique le contrôle d'ouverture`.

### Tâche 8 : vérification du lot

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T=apps/api/apps/ouverture`.
- [ ] `make coverage-diff BASE=feature/mise-en-production` : 100 %.
- [ ] `make check-generated` (aucune route : inchangé) et `make migrations-check`.
- [ ] e2e et contrôle visuel : sans objet.
- [ ] `make devteam-perimetre LOT=4-controle-ouverture PLAN=docs/superpowers/plans/mise-en-production/4-controle-ouverture.md BASE=origin/feature/mise-en-production` : « Périmètre OK ».
- [ ] Critère du § 13 couvert, côté outil : « Contrôle automatique du § 10 vert » ; et « une donnée de démonstration en
  ligne, un texte légal provisoire » (§ 1, échecs).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, commits, commandes, à signaler :
  - lot 5 : cible `make controle-ouverture` (`manage.py controle_ouverture`, code de sortie conservé) dans
    `make/production.mk` ;
  - lot 6 : afficher `controler()` et `relectures()`, coches inscrites par `journal.inscrire` dans la même transaction, rappel près de la levée de la
    maintenance.
