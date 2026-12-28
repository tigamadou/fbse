# Administration, accès — Plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche, tests d'abord.

**Objectif** : rôles, commission, invitations, code par e-mail, session du panel, secours, journal immuable, base des
routes et écritures du panel.

**Architecture** : `apps/administration` porte modèles et services (seule porte d'écriture). Aucune route métier (lot 5).
`comptes` ne l'importe jamais : il émet des signaux.

**Stack** : Django 6.1, DRF, PostgreSQL 18, Redis, Celery, pytest, bats. Aucune dépendance ni réglage ajouté.

**Spec** : `docs/superpowers/specs/2026-12-28-6a-administration-socle-contenus.md` (§ 5, 6, 10, 11, 14, 17 ; elle fait
autorité). Mission `administration`, lot `1-acces` sur 18.

## Exécution

- **Mission** : `administration` · **Issue** : à compléter au lancement
- **Branche** : `feature/administration-1-acces` · **Base** : `feature/administration` · **Profil** : api
- **Dépendances** (à fusionner avant) : aucune.
- `make` dans le worktree du lot. Un commit par tâche, Conventional Commits en français, une ligne, sans trailer, jamais
  de mention de co-auteur IA. Jamais sur `develop`, `main`, `feature/administration` ; ni `--force` ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Modèles et journal immuable · `feature/administration-1-acces`
- [ ] **Tâche 2** Droits, administrateurs et commission
- [ ] **Tâche 3** Garde-fous du côté des comptes
- [ ] **Tâche 4** Invitations
- [ ] **Tâche 5** Code par e-mail et session du panel
- [ ] **Tâche 6** Lien de secours et commandes `make`
- [ ] **Tâche 7** Base commune des routes du panel
- [ ] **Tâche 8** Écriture journalisée, conflit et purges
- [ ] **Tâche 9** Vérification du lot

> Reprise : (vide)

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Routes d'entrée du plan 5 : `/entree`, `/entree/code`, `/entree/verification`, `/entree/lien/lecture`, `/entree/lien` (invitation, premier administrateur, secours). Pas de `/entree/reconfirmation`.
- Mot de passe redemandé : champ `mot_de_passe_actuel` dans l'écriture, partout. Aucune route de reconfirmation.
- Version d'une fiche : empreinte de ses valeurs (`version_de`, lot 1). Chaque vue fournit `valeurs(objet)`. Écriture sans `If-Match` : 428. 409 : `actuel` est la fiche entière, avec sa `version`. `enregistrer` accepte aussi une liste (empreinte de l'ordre).
- Ajouter `suspendre(utilisateur, par)` et `retablir(utilisateur, par)` d'un administrateur : sessions coupées, jamais soi-même ni le dernier super administrateur.
- `inscrire` accepte `le: datetime | None = None`, refusé hors du local : la démonstration a besoin d'un journal daté.
- `permission` en séquence veut dire « l'une d'elles ». Une vue déclare aussi `lecture = True` pour un `POST` sans effet, admis par le test « écriture sans journal ».
- Le journal ne contient ni adresse IP, ni donnée de mineur, libellé de l'objet compris. `CHAMPS_SECRETS` : `mot_de_passe`, `mot_de_passe_actuel`, `jeton`, `code`.
- Rôles et cases : un super administrateur seul les change, même si la permission ADMINISTRATEURS est cochée pour un autre rôle.

## Fichiers du lot (exclusifs)

- `apps/api/apps/administration/**` [nouveau]
- `apps/api/apps/comptes/**`
- `Makefile`
- `make/standard.mk`
- `make/administration.mk` [nouveau]
- `scripts/tests/admin.bats` [nouveau] (ajout au § 17 : test des cibles)
- `docs/superpowers/plans/administration/1-acces.md` (ce plan : Avancement)

## Fichiers en lecture seule

`make/devteam*.mk`, `apps/api/config/**`, les autres apps, `apps/web/**`, `compose*.yml`, `docker/**`, le reste de
`scripts/**`. Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## À vérifier au lancement

Un nom différent se suit ; une fonction **absente** arrête la tâche.

- `noyau.jetons.{creer, lire, consommer, revoquer}`.
- `noyau.limites.prendre(famille, cles, duree) -> bool`.
- `comptes.erreurs.SaisieRefusee(champs: dict[str, str])`.
- `comptes.services.{suspendre, confirmer_compte, changer_mot_de_passe, authentifier}`, validateurs de mot de passe.
- `comptes.suppression.demander` et la relation inverse de `effacements.DemandeSuppression`.
- `comptes.echeances.{prevenir_inactifs, supprimer_inactifs}`.
- `Utilisateur.{confirme_le, suspendu_le, joueur, date_naissance}`, `comptes.age.age`.
- `request.session["authentifie_le"]`, posé à toute connexion (comptes, lots 7 et 8).
- Forme du 422 des comptes : `{champs: Record<string, string[]>}`.

## Décisions

- **Rôles** : `super-admin`, `moderateur`, `organisateur`, `redacteur`. **Permissions** : les quatorze du § 17, en
  minuscules. Matrice par défaut en code ; la base ne garde que les cases changées. Aucun cache.
- **Seul un super-admin** donne ou retire ce rôle et modifie les cases : sinon la permission `administrateurs`, cochée
  pour un autre rôle, donnerait tous les droits.
- **Super-admin actif** : compte confirmé, actif, non suspendu, sans suppression demandée. Tout geste qui peut en retirer
  un verrouille d'abord les lignes `RoleAdmin` super-admin (ordre des clés), puis compte.
- **Nom** : `RoleAdmin.nom`, saisi à l'acceptation (un administrateur n'a pas de joueur).
- **Session du panel** : cookie `panel` (`__Host-panel` hors local), `HttpOnly`, `SameSite=Lax`, `Secure` hors local,
  `Path=/`. En base, empreintes du jeton et de la clé de session du site : déconnexion, reconnexion ou nouveau mot de
  passe la tuent. 12 h au plus, 2 h sans requête.
- **Code** : lié à la session qui l'a demandé ; `salted_hmac` seul gardé ; 10 min, un usage, 5 essais ; renvoi après
  60 s, 5 codes par heure, **comptés en base** (le frein tient sans Redis).
- **Liens** : jeton dans le **fragment** (`SITE_URL/admin/invitation#<jeton>`, `…/admin/secours#<jeton>`), absent des
  journaux du proxy. Invitation 7 jours, secours 1 heure.
- **Version d'une fiche** : SHA-256 du JSON canonique de ses valeurs : rien à ajouter aux apps, une modification hors
  panel est vue. Auteur et date viennent du journal.
- **Journal immuable** : déclencheurs PostgreSQL. `UPDATE` refusé ; `DELETE` refusé avant 24 mois ; `TRUNCATE` refusé
  sauf base `test_…` (Django vide ainsi les bases des tests transactionnels). `auteur_id` n'est **pas** une clé
  étrangère : supprimer un compte ne réécrit rien.
- **Routes** : `administration/urls.py`, découvert comme les autres, inclut sous `admin/` le `urls.py` de chaque
  sous-paquet `apps/<domaine>/admin/` (chemins relatifs à `/api/v1/admin/`, ex. `path("articles", …)`). Aucune liste
  centrale. Les routes d'`administration` (lot 5) s'ajoutent à ce `urls.py`, celles de `parametres` au sien, préfixées
  `admin/`.

## Contraintes globales

- Test vu en échec d'abord. Aucun mock de la base ni de l'ORM ; fabriques. Ne jamais plier le code à un mauvais test.
  100 % du code modifié couvert. Ni `retry` ni `sleep`.
- `filterwarnings = error`, `mypy` strict, `ruff` (`S`). Données en `.example`.
- Ni mot de passe, code, jeton, adresse ou IP dans les journaux techniques ou les clés Redis.
- Toute écriture s'inscrit au journal dans sa transaction. E-mails par `envoyer_courriel`, en français, types
  `admin-invitation`, `admin-code`, `admin-commission`.

## Points de revue

1. **Dernier super-admin** : retrait, rôle changé, suspension, suppression de compte, gestes croisés.
2. **Code** deviné, réemployé, périmé, vérifié deux fois à la fois ou depuis une autre session.
3. **Escalade** : rôle super-admin et cases réservés ; nul ne se nomme à la commission.
4. **Fuites** : existence d'une route, entrées réservées, mineurs au journal.
5. **Journal** : SQL direct refusé ; aucune écriture sans entrée.
6. **Invitation** sur un compte non confirmé : le mot de passe d'un tiers ne survit pas.
7. **Make** : `COURRIEL` jamais interpolé dans le shell.

Aucune interface : ni e2e ni contrôle visuel.

---

### Tâche 1 : modèles et journal immuable

**Fichiers :** créer `administration/{__init__,apps,models,journal}.py`, `migrations/{0001_initial,0002_journal_immuable}.py`,
`tests/{__init__,fabriques,test_journal,test_journal_immuable}.py`.

```python
# Modèles ; clés vers Utilisateur en CASCADE sauf mention
RoleAdmin(utilisateur 1-1 related_name="role_panel", role, nom, depuis)
CaseDroit(role, permission, accordee)            # unique ; role != super-admin
MembreCommission(utilisateur 1-1, nomme_par null SET_NULL, le)
Invitation(courriel, role, invite_par null SET_NULL, cree_le, expire_le, acceptee_le null)   # une ouverte par adresse
CodePanel(utilisateur 1-1, empreinte, session_site, expire_le null, essais, envois, fenetre_depuis, envoye_le)
SessionPanel(utilisateur, empreinte unique, session_site, ouverte_le, vue_le, reconfirmee_le null)
EntreeJournal(le default=now, auteur_id null, auteur_libelle, action, objet_type, objet_id, objet_libelle, avant JSON, apres JSON, reserve)

# journal.py
CHAMPS_SECRETS: frozenset[str]    # password, mot_de_passe, jeton, code, secret, empreinte (nom entier ou segment « _ »)
CHAMPS_MINEURS: frozenset[str]    # date_naissance, courriel_responsable, nom_responsable, prenom_responsable
def inscrire(auteur: Utilisateur | None, action: str, objet: Model, avant: Mapping, apres: Mapping, *, reserve: bool = False) -> None
def visibles(utilisateur) -> QuerySet[EntreeJournal]           # hors commission : jamais les réservées
def modifie(objet: Model, utilisateur) -> dict[str, str | None] | None   # {par, le}, pour FicheAdmin
```

`inscrire` : `RuntimeError` hors transaction ; champs différents seuls ; parcourt listes et dictionnaires ; valeur
masquée = `"modifié"`. **Toutes** masquées si `reserve`, si l'objet (ou `objet.joueur`) a `mineur` vrai ou moins de 18
ans, et dans tout sous-dictionnaire `mineur: true`. `objet_libelle` : `objet.libelle_journal()`, sinon modèle et clé
(jamais `str(objet)` : adresse ou nom). `auteur_libelle` : nom du rôle, sinon adresse ; `None` : « serveur ».
`0002` (`RunSQL` réversible) : fonction `administration_vidage_permis(base text)`, déclencheurs par ligne
`BEFORE UPDATE OR DELETE` et `BEFORE TRUNCATE`.

- [ ] Tests : `test_une_modification_en_sql_est_refusee` (curseur brut) ; `test_suppression_refusee_a_23_mois_permise_apres_24` ;
  `test_vidage_permis_sur_une_base_de_test_seulement` (`fbse` faux, déclencheur présent) ; `test_supprimer_l_auteur_garde_l_entree` ;
  `test_secrets_et_donnees_de_mineur_remplaces` ; `test_reserve_masque_tout_et_reste_a_la_commission` ;
  `test_champs_inchanges_absents` ; `test_hors_transaction_refuse` (`transaction=True`).
- [ ] `make migrations-check` ; commit `feat(administration): journal que la base refuse de modifier`.

### Tâche 2 : droits, administrateurs et commission

**Fichiers :** créer `droits.py`, `erreurs.py`, `services.py`, `courriels.py`,
`tests/{test_droits,test_administrateurs,test_commission}.py`.

```python
class Permission(TextChoices): TOURNOIS … ADMINISTRATEURS
def role_de(utilisateur) -> str | None          # None : anonyme, inactif, suspendu, non confirmé, sans rôle
def autorise(utilisateur, permission: Permission) -> bool      # super-admin : toujours
def permissions_de(utilisateur) -> list[str]
def commission(utilisateur) -> bool             # MembreCommission et rôle ; jamais déduit du rôle
def destinataires_signalement() -> list[str]    # membres ; aucun : les super-admins actifs (lot 2)

class DernierSuperAdmin(SaisieRefusee)          # champs {"compte": "dernier_super_admin"}
def verrouiller_super_admins(sauf: Utilisateur | None = None) -> int   # actifs restants
def changer_role(utilisateur, role, *, par) -> None
def retirer(utilisateur, *, par) -> None        # rôle, commission, sessions de panel, code
def definir_case(role, permission, accordee: bool, *, par) -> None
def nommer_commission(utilisateur, *, par) -> None ; def retirer_commission(utilisateur, *, par) -> None
```

Refus : `soi_meme`, `reserve_au_super_admin`, `sans_role`. Nommer : `par` super-admin, `utilisateur` doté d'un rôle et
différent de `par`. Tout changement de la commission écrit aux membres (retiré compris) et aux super-admins ; sans
changement : ni journal ni e-mail.

- [ ] Tests : `test_matrice_par_defaut` (4 rôles × 14, recopiée du § 6) ; `test_une_case_decochee_agit_aussitot` ;
  `test_les_cases_du_super_admin_ne_changent_pas` ; `test_le_super_admin_n_a_pas_la_commission` ;
  `test_on_ne_se_nomme_pas_a_la_commission` ; `test_les_prevenus_de_la_commission` (vide ou non) ;
  `test_on_ne_se_retire_pas` ; `test_le_dernier_super_admin_reste` ; `test_deux_retraits_croises_en_gardent_un`
  (`transaction=True`) ; `test_delegue_sans_escalade` ; `test_chaque_changement_au_journal`.
- [ ] Commit `feat(administration): rôles, permissions et commission de discipline`.

### Tâche 3 : garde-fous du côté des comptes

**Fichiers :** modifier `comptes/{signaux,services,connexion,suppression,echeances}.py` ; créer
`administration/branchements.py` (`apps.py::ready`), `administration/tests/test_comptes.py`,
`comptes/tests/test_signaux_acces.py`.

**Produit :** signaux `avant_retrait_acces(utilisateur)` (dans la transaction de `suspendre` et `suppression.demander`)
et `echec_de_connexion(utilisateur)` (compte existant ; retour et hachage d'`authentifier` inchangés). Récepteurs :
`DernierSuperAdmin` sans autre super-admin actif ; sessions de panel fermées ; échec d'un compte à rôle au journal
(`connexion-refusee`). `prevenir_inactifs` et `supprimer_inactifs` excluent `role_panel__isnull=False`.

- [ ] Tests : `test_le_dernier_super_admin_n_est_ni_suspendu_ni_supprime` (service, et 422 à la suppression) ;
  `test_suppression_demandee_ne_compte_plus` ; `test_un_compte_a_role_n_est_jamais_purge` ;
  `test_supprimer_un_compte_retire_role_et_commission` ; `test_seul_l_echec_d_un_administrateur_au_journal` ;
  `test_un_compte_sans_joueur_se_connecte`.
- [ ] Commit `feat(administration): protège le dernier super administrateur et les comptes à rôle`.

### Tâche 4 : invitations

**Fichiers :** créer `invitations.py`, `tests/test_invitations.py` ; compléter `courriels.py`.

```python
def inviter(courriel: str, role: str, *, par: Utilisateur | None) -> tuple[Invitation, str]   # str : le lien
def renvoyer(invitation, *, par) -> None ; def annuler(invitation, *, par) -> None
def lire(jeton: str) -> InvitationLue | None          # courriel, role, compte_existe
def accepter(jeton: str, *, nom: str, mot_de_passe: str | None) -> Utilisateur | None
```

`par=None` : commande du serveur, sans e-mail. Inviter un super-admin exige un super-admin ; adresse dotée d'un rôle :
`deja_administrateur` ; réinviter révoque l'ancien jeton (`admin-invitation`). `accepter`, sous verrou, consomme dans la
transaction (un refus ne brûle pas le lien) : adresse libre → compte confirmé, sans joueur ni date ; compte confirmé →
rôle seul, mot de passe ignoré ; non confirmé → `changer_mot_de_passe` (confirme, ferme les sessions) ; suspendu ou
mineur : refus. Ne connecte pas.

- [ ] Tests : `test_le_jeton_est_dans_le_fragment` ; `test_valable_7_jours` ; `test_une_seule_fois` (et en concurrence) ;
  `test_un_mot_de_passe_refuse_garde_le_lien` ; `test_un_compte_non_confirme_change_de_mot_de_passe` ;
  `test_un_compte_confirme_garde_le_sien` ; `test_annulee_ou_renvoyee_l_ancien_lien_meurt` ;
  `test_au_journal_sans_jeton` ; `test_super_admin_reserve`.
- [ ] Commit `feat(administration): invitations au panel`.

### Tâche 5 : code par e-mail et session du panel

**Fichiers :** créer `entree.py`, `sessions.py`, `tests/{test_code,test_session_panel}.py`.

```python
def demander_code(request) -> Literal["envoye", "trop_tot"]
def verifier_code(request, code: str) -> str | None               # jeton de session ; None : refusé
def ouvrir(utilisateur, request) -> str                           # sessions.py
def session_valide(request, maintenant: datetime | None = None) -> SessionPanel | None
def poser_cookie(response, jeton) -> None ; def fermer(request, response) -> None
def reconfirmer(request, mot_de_passe: str) -> bool
def reconfirmee(request, session: SessionPanel) -> bool           # moins de 10 min
```

Code : `role_de` exigé. Essai compté sous verrou **avant** `constant_time_compare` ; refus et succès **rendus, jamais
levés** (le compteur est gardé) ; succès : code effacé, session ouverte, `connexion` au journal ; échec :
`connexion-refusee`. `reconfirmer` : 5 essais par 15 min (`limites`) ; sans mot de passe utilisable, une connexion de
moins de 10 min vaut. `vue_le` avance au plus une fois par minute.

- [ ] Tests : `test_six_chiffres_et_l_empreinte_seule` ; `test_perime_a_10_minutes` ; `test_un_code_ne_sert_qu_une_fois` ;
  `test_le_sixieme_essai_est_refuse` même juste ; `test_deux_verifications_simultanees_une_session` ;
  `test_renvoi_60_secondes_et_5_par_heure` (Redis coupé compris) ; `test_refuse_depuis_une_autre_session` ;
  `test_12_heures_et_2_heures_d_inactivite` ; `test_le_cookie_seul_ne_vaut_rien` ; `test_la_deconnexion_la_tue` ;
  `test_attributs_du_cookie` ; `test_reconfirmation`.
- [ ] Commit `feat(administration): code par e-mail et session du panel`.

### Tâche 6 : lien de secours et commandes `make`

**Fichiers :** créer `secours.py`, `management/{__init__,commands/{__init__,admin_premier,admin_secours}}.py`,
`make/administration.mk`, `scripts/tests/admin.bats`, `tests/{test_secours,test_commandes}.py` ; `Makefile` :
`include make/administration.mk` après `make/standard.mk`.

```python
def creer_lien(courriel: str) -> str                       # super-admin actif seulement ; révoque le précédent
def employer(request, jeton: str) -> str | None            # login puis session du panel ; une seule fois
```

```make
admin-premier: infra ## Invite le premier super administrateur : make admin-premier COURRIEL=…
admin-secours: infra ## Lien d'accès au panel à usage unique : make admin-secours COURRIEL=…
```

La recette refuse un `COURRIEL` vide puis lance `$(COMPOSE) run --rm -T --no-deps -e COURRIEL api python manage.py
admin_premier` (ou `admin_secours`) ; la commande lit l'environnement, imprime le lien, n'envoie rien. `admin_premier`
refuse s'il existe un super-admin actif. Création et emploi du secours au journal.

- [ ] Tests pytest : lien imprimé, aucun e-mail ; second premier refusé ; secours refusé pour un autre rôle ou un
  suspendu ; employé une fois ; périmé à 1 h ; deux entrées au journal.
- [ ] Tests bats (modèle `worktree.bats`, `load aides`) : bonne commande appelée ; sans `COURRIEL`, aucune ;
  `a@b.example;touch x` n'exécute rien ; worktree sans environnement : échec et `aucun_appel`.
- [ ] `make scripts-test` ; commit `feat(administration): lien de secours et commandes du premier accès`.

### Tâche 7 : base commune des routes du panel

**Fichiers :** créer `routes.py`, `urls.py`, `checks.py`, `tests/{outils,urls_essai,test_routes,test_montage}.py`.

```python
class VueAdmin(APIView):
    permission: Permission | Sequence[Permission]    # plusieurs : une suffit
    reconfirmation: bool = False                     # écritures : mot de passe redemandé
    sans_journal: bool = False                       # à justifier en commentaire
class VueEntree(APIView)     # rôle sans code : demande et vérification du code, seules
class VueOuverte(APIView)    # anonyme, CSRF forcé : invitation et secours
def modules_admin(racine=RACINE) -> Iterator[ModuleType]
def verifier_routes(motifs) -> None                  # ImproperlyConfigured
# tests/outils.py : ouvrir_panel(client, utilisateur), routes_admin() (lots 5 à 8 et 18)
```

Ordre de `VueAdmin` : rôle et `session_valide`, sinon **404** (avant CSRF, méthode et corps) ; permission, sinon 403
`{code: "role"}` ; CSRF sur les écritures (l'authentification ne l'exige donc pas) ; sinon 403
`{code: "reconfirmation"}`. Réponses `no-store`, `noindex`. `SaisieRefusee` → 422 `{champs: {nom: [code]}}`. Écriture :
une transaction, annulée dès 400 ; réussie sans `inscrire` (compteur de contexte dans `journal`) :
`EcritureSansJournal`, tout est annulé. `verifier_routes` : sous `admin/`, toute vue hérite d'une des trois bases et
`VueAdmin` déclare `permission` ; appelé à l'import d'`urls.py` et par une vérification système sur tout l'arbre.

- [ ] Tests (`urlconf` d'essai) : `test_sans_acces_404` (anonyme, sans rôle, sans code, suspendu ; `GET`, `POST` sans
  CSRF, méthode inconnue) ; `test_role_insuffisant_403` ; `test_retrait_coupe_a_la_requete_suivante` ; `test_csrf_exige` ;
  `test_reconfirmation_exigee` ; `test_ecriture_sans_journal_echoue_et_s_annule` ; `test_un_422_n_ecrit_rien` ;
  `test_no_store` ; `test_route_sans_permission_refusee_au_demarrage` ; `test_vue_ordinaire_sous_admin_refusee` ;
  `test_sous_paquet_admin_monte` (racine temporaire, app sans `admin` ignorée).
- [ ] Commit `feat(administration): base commune des routes du panel`.

### Tâche 8 : écriture journalisée, conflit et purges

**Fichiers :** créer `ecriture.py`, `periodique.py`, `tasks.py`, `purges.py`, `tests/{test_ecriture,test_purges}.py`.

```python
def version_de(valeurs: Mapping) -> str                 # FicheAdmin.version
class Conflit(APIException)          # 409 {actuel, auteur, le}
class VersionAbsente(APIException)   # 428 : en-tête If-Match manquant
def enregistrer(vue, objet: Model, version: str, ecrire: Callable[[], T]) -> T
def creer(vue, ecrire: Callable[[], M]) -> M            # création journalisée, sans version
```

`vue` expose `request` et `valeurs(objet) -> dict` (JSON, ordre stable, enfants compris : ce que la fiche édite).
`enregistrer`, atomique : `select_for_update`, `objet.refresh_from_db()`, compare (sinon `Conflit`), `ecrire()`, relit,
`inscrire("modification")`, même sans champ changé. `purges.py` (`administration-purges`, 3 h 15) : journal par
`DELETE … WHERE le < now() - interval '24 months'` ; codes et sessions morts ; invitations 30 jours après leur fin.

- [ ] Tests : `test_version_perimee_409_sans_ecriture` ; `test_deux_ecritures_simultanees_une_409` (`transaction=True`) ;
  `test_une_modification_hors_panel_est_vue` ; `test_ecriture_ou_journal_en_echec_ne_laisse_rien` ;
  `test_sans_if_match_428` ; `test_purge_a_24_mois` ; purge planifiée.
- [ ] Commit `feat(administration): écriture journalisée, conflit de version et purges`.

### Tâche 9 : vérification du lot

**Fichiers :** aucun nouveau.

- [ ] `make lint`, `make typecheck`, `make scripts-test` verts.
- [ ] `make test-cible T="apps/api/apps/administration apps/api/apps/comptes"`, puis `T=.` (déclencheurs, découverte).
- [ ] `make coverage-diff BASE=feature/administration` : 100 %. `make check-generated`, `make migrations-check`. e2e : sans objet.
- [ ] `make devteam-perimetre LOT=1-acces PLAN=docs/superpowers/plans/administration/1-acces.md BASE=origin/feature/administration` :
  « Périmètre OK ».
- [ ] Critères du § 14, côté services : droits par rôle et case décochée ; commission ni d'office ni soi-même ; code
  employé, périmé, sixième essai ; secours ; dernier super-admin. § 10.
- [ ] Rapport final (`Statut: DONE|PARTIAL|BLOCKED`, commits, commandes), à signaler :
  - lot 2 : types `admin-*` jamais coupés ; `droits.destinataires_signalement()` ;
  - lot 5 : routes à ajouter (`/entree/reconfirmation`, `/entree/invitation`, `/entree/secours`), `nom` à l'acceptation,
    limites par IP, `poser_cookie` ; `Moi.permissions` en `string[]` sans énumération au schéma (la valeur `mineurs`
    casserait `tournois/tests/test_schema.py`) ;
  - lots 9 et 10 : relayer le cookie `panel` ou `__Host-panel` et `If-Match` ; liens à jeton en fragment ; session
    expirée : 404 (garder la saisie, renvoyer à l'entrée) ; connexion d'abord sur le site ; message du code
    `dernier_super_admin` sur « Mon compte ».
