# Paramètres de la plateforme — Plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche, tests d'abord, cases `- [ ]`.

**Objectif** : app `parametres` (§ 9) : réglages avec défauts, SMTP chiffré et essai, messages facultatifs,
maintenance, accès pilote ; branchements. Ni route (lot 5), ni écran (15), ni 503 (16).

**Architecture** : `parametres.lecture` n'importe que ses modèles : tout domaine peut la lire. `parametres.services`,
seule porte d'écriture, délègue à `contact`, `comptes`, `classements` les données qu'ils possèdent.

**Stack** : Django 6.1, PostgreSQL 18, Redis, Celery, pytest ; ajout `cryptography`.

**Spec** : `docs/superpowers/specs/2026-12-28-6a-administration-socle-contenus.md` (§ 9, § 17 « Organisation du
travail » ; elle fait autorité). Mission `administration`, lot `2-parametres` sur 18.

## Exécution

- **Mission** : `administration` · **Issue** : à compléter au lancement
- **Branche** : `feature/administration-2-parametres` · **Base** : `feature/administration` · **Profil** : api
- **Dépendances** (à fusionner avant) : `1-acces`.
- `make` dans le worktree du lot. Un commit par tâche, Conventional Commits en français, une ligne, sans trailer ni
  mention de co-auteur IA ; ni `--force` ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** App, lecture avec valeurs par défaut, cache
- [ ] **Tâche 2** Secret chiffré, section courriel, connexion SMTP gardée
- [ ] **Tâche 3** Envoi par le serveur saisi, secours et essai
- [ ] **Tâche 4** Identité, contact, maintenance, accès pilote
- [ ] **Tâche 5** Inscriptions : ouvertures, âges, pseudos
- [ ] **Tâche 6** Barème, catégories, messages facultatifs
- [ ] **Tâche 7** Vérification du lot

> Reprise : (vide)

## Arbitrages demandés avant le lancement

Sans arbitrage inscrit ici, s'arrêter à la partie concernée et le signaler.

- **A1 — `reclamations` manque au § 17**, alors que « fermer les réclamations » et le message facultatif
  « réclamation traitée » s'y branchent. **Proposition** : ajouter aux globs
  `apps/api/apps/reclamations/services.py`, `…/courriels.py`, `…/tests/test_parametres*.py` (tâches 5 et 6).

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- `reclamations/{services,courriels}.py` sont à ce lot. `accords` n'a rien à changer.
- Ajouter `contact.services.supprimer_question(question)`, qui refuse une question publiée, et le contrôle des balises du § 8 pour les textes de `contact` ; les réseaux et coordonnées restent écrits par `parametres`.
- Maintenance : ouverte par défaut, donc un réglage illisible laisse le site ouvert. Une base neuve de production démarre fermée par une valeur écrite ; en local et en CI, ouverte.
- Changer serveur, port, chiffrement ou identifiant sans ressaisir le mot de passe SMTP est refusé.
- Les messages `admin-*` ne se coupent jamais. Destinataires d'un signalement : `droits.destinataires_signalement()` (lot 1).
- Accès pilote : l'API rend `{ jeton }` ; l'écran montre `<site>/pilote/<jeton>`. `{ lien }` n'existe pas.
- Vider le cache : jamais `cache.clear()`, qui remettrait à zéro les limites d'essais.
- `essayer_smtp` rend `envoye`, `refuse`, `injoignable` ou `sans-reponse`.

## Fichiers du lot (exclusifs)

Nommés un par un : les `demo*.py` des mêmes dossiers sont au lot 4. Aucun composant.

- `apps/api/apps/parametres/**` [nouveau]
- `apps/api/apps/courriel/models.py`
- `apps/api/apps/courriel/tasks.py`
- `apps/api/apps/courriel/migrations/**`
- `apps/api/apps/courriel/tests/**`
- `apps/api/apps/contact/courriels.py`
- `apps/api/apps/contact/services.py`
- `apps/api/apps/contact/tests/**`
- `apps/api/apps/comptes/services.py`
- `apps/api/apps/comptes/pseudo.py`
- `apps/api/apps/comptes/reglages.py` [nouveau]
- `apps/api/apps/comptes/tests/test_parametres*.py` [nouveau]
- `apps/api/apps/inscriptions/conditions.py`
- `apps/api/apps/inscriptions/services.py`
- `apps/api/apps/inscriptions/pages.py`
- `apps/api/apps/inscriptions/formulaires.py`
- `apps/api/apps/inscriptions/templates/**`
- `apps/api/apps/inscriptions/tests/test_parametres*.py` [nouveau]
- `apps/api/apps/classements/services.py`
- `apps/api/apps/classements/tests/test_parametres*.py` [nouveau]
- `apps/api/apps/avis/services.py`
- `apps/api/apps/avis/tests/test_parametres*.py` [nouveau]
- `apps/api/config/settings.py`
- `apps/api/pyproject.toml` (absent du § 17 ; lots 1 puis 2)
- `apps/api/uv.lock`
- `docs/superpowers/plans/administration/2-parametres.md` (ce plan : Avancement)
- `apps/api/apps/reclamations/services.py`
- `apps/api/apps/reclamations/courriels.py`
- `apps/api/apps/reclamations/tests/test_parametres*.py`

## Fichiers en lecture seule

`apps/api/apps/{administration,accords,images,tournois,noyau,jeux,federation,legal,actualites,selections,partenaires,associations}/**`,
les `demo*.py`, `apps/api/openapi.yaml`, `apps/web/**`, `compose*.yml`, `.env*`, `docker/**`, `make/**`. Besoin d'y
toucher → **s'arrêter et le signaler dans l'issue**. Aucune variable d'environnement nouvelle.

## À vérifier au lancement

- Lot 1 : `administration.droits.commission` et la façon de **lister** commission et super administrateurs (hors
  contrat).
- Lot 1 : `journal.CHAMPS_SECRETS` contient `mot_de_passe` et `jeton` ; d'où `ecriture.enregistrer` tire `version`.
- Lot 1 : ce qu'il a déjà changé dans `courriel`, `contact`, `comptes`.
- 4c : `classements.services.{relever,changer_bareme,BaremeRefuse}`, `calcul.classer`, `lecture.{dernier,montrables}`.
- 5a : `comptes.services.{creer_compte,creer_compte_verifie}`, `SaisieRefusee`, `pseudo.cle_pseudo`, `ReglagesAge`,
  `noyau.limites.prendre`, cible `make verrou-api`.
- 5a : `reclamations.services.{demander,reclamer_par_qr}`, e-mail de décision de `reclamations.courriels`.
- 5a : extension du nom de `images.Image.original`.
- 5b : `inscriptions.conditions.empechement(…, source)`, `services.{demander,retenir_place}`, appel de `creer_compte`
  dans `inscriptions.pages`.
- 5b : `avis.services.traiter`, genres `confirmation`, `rappel`, `resultats`.
- Django 6.1 : constructeur (`alias`) et `connection_class` du backend SMTP avec `MAILERS`.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base, de l'ORM ni de l'horloge ; fabriques. Ne jamais
  changer le code de production pour un mauvais test. 100 % du code modifié couvert. Ni `retry` ni attente fixe en test.
- `filterwarnings = error`, `mypy` strict, `ruff` avec `S`. Tout `RunPython` a son inverse.
- Mot de passe SMTP et jeton pilote : jamais rendus, journalisés, mis en cache en clair ni recopiés dans une erreur.
- Aucune route : `openapi.yaml` inchangé. Chemins des tâches sous `apps/api/apps/`.

## Points de revue

1. **Secret** : absent de `lire()`, `valeurs()`, `repr`, cache, file, journaux. Changer de serveur ne lui envoie pas le
   mot de passe **enregistré**.
2. **Réseau interne** : adresses publiques, quatre ports, connexion à l'adresse contrôlée, aucune réponse ne disant
   qu'un nom interne existe.
3. **Codes de connexion** : un serveur faux ou un secret illisible ne retient aucun e-mail.
4. `SMTPException` hérite de `OSError` : l'ordre des `except` décide « refusé » ou « injoignable ».
5. **Cache** périmé après écriture, Redis en panne, valeur d'ancien format.
6. **Mineurs** : âges jamais sous 13 et 18 ; l'aperçu du barème ne nomme que des lignes montrables.
7. **Relevés passés** identiques après un changement de barème.
8. **Fermé** : ni compte par Google ou Discord, ni place par QR ; réponse identique que l'adresse existe ou non.

Aucune interface : ni e2e ni contrôle visuel (375, 768, 1024, 1440 et 1920 px aux lots 15 et 16).

**Fin de chaque tâche** : `make test-cible` des apps touchées, `make migrations-check`, cocher, un commit.

---

### Tâche 1 : app, lecture avec valeurs par défaut, cache

**Fichiers :** créer `parametres/{__init__,apps,models,lecture}.py`, `migrations/{__init__,0001_initial,0002_maintenance}.py`,
`tests/{__init__,fabriques,test_lecture,test_migration}.py`.

**Interfaces — Produit :**

```python
class Reglage:   # section (str 30, unique) ; valeurs: JSONField ; image FK images.Image null PROTECT
                 # related_name="reglages" ; modifie_le (auto_now) ; modifie_par FK null SET_NULL
@dataclass(frozen=True, kw_only=True)
class Parametres:
    nom: str; slogan_fr: str; slogan_en: str; annee: int | None; logo: str | None   # adresse publique
    reseaux: Mapping[str, str]                      # facebook, x, instagram, tiktok, whatsapp
    compte_ouvert: bool; qr_ouvert: bool; reclamations_ouvertes: bool; pseudos_interdits: tuple[str, ...]
    categories_ouvertes: frozenset[str]; messages_coupes: frozenset[str]; smtp: Smtp
@dataclass(frozen=True) class Smtp: hote: str; port: int; chiffrement: str; identifiant: str
                                    expediteur: str; nom_expediteur: str; reponse: str; mot_de_passe_defini: bool
@dataclass(frozen=True) class Maintenance: active: bool; message_fr: str; message_en: str
def lire() -> Parametres: ...
def maintenance() -> Maintenance: ...
def pilote(jeton: str) -> bool: ...
```

- Défauts : nom officiel de la fédération, tout ouvert, rien coupé, catégories `open, feminin, jeunes` (Vétérans fermé,
  comme la maquette), `smtp.hote` vide, maintenance inactive, aucun accès pilote.
- Chaque champ est contrôlé seul (type, bornes) ; invalide → **son** défaut, avertissement nommant le champ, jamais la
  valeur. Section qui n'est pas un objet = absente. Les erreurs de base ne sont pas avalées.
- Cache : le **dictionnaire brut** des sections, clé `parametres:v1`, 30 s, vidé `on_commit` à chaque écriture
  (`lecture.perimer()`). Redis en panne : lecture en base, avertissement.
- `0002_maintenance` : si non `settings.LOCAL` **et** aucun `Utilisateur` (base neuve), maintenance active avec un
  message dans les deux langues ; inverse `noop`.

- [ ] **Étape 1** : `test_base_vide_rend_les_defauts` ; `test_champ_illisible_prend_son_defaut_les_autres_gardes`
  (mauvais type, hors bornes, liste, `null`) ; `test_deux_lectures_une_requete` ;
  `test_perimer_apres_validation_seulement` ; `test_redis_injoignable_lit_la_base` (`CACHES` vers un port fermé) ;
  `test_base_neuve_hors_local_en_maintenance`, `test_base_avec_comptes_ou_locale_sans_maintenance` (fonction de
  migration sous `override_settings`).
- [ ] **Étape 2** : implémenter. Commit `feat(parametres): lit les réglages avec une valeur par défaut`.

### Tâche 2 : secret chiffré, section courriel, connexion SMTP gardée

**Fichiers :** créer `parametres/{secrets_chiffres,smtp,services}.py`,
`tests/{serveur_smtp,test_secrets,test_services_courriel,test_smtp}.py` ; modifier `pyproject.toml`, `uv.lock`
(`make verrou-api`, `make build`), `config/settings.py`.

**Interfaces — Produit :**

```python
class SaisieRefusee(ValueError): champs: dict[str, str]
def modifier(section: str, donnees: Mapping[str, object], par: Utilisateur) -> Reglage: ...
def valeurs(section: str) -> dict[str, object]: ...   # pour le lot 5 ; jamais de secret
def reglage(section: str) -> Reglage: ...             # créé au besoin : version et « modifié par »
def chiffrer(clair: str) -> str: ...; def dechiffrer(jeton: str) -> str | None: ...
def configuration() -> ConfigurationSmtp | None: ...  # smtp.py, sans cache ; mot de passe en repr=False
def ouvrir(c: ConfigurationSmtp) -> BaseEmailBackend: ...
```

- Chiffrement : Fernet, clé dérivée de `SECRET_KEY` (HKDF, contexte `fbse.parametres.smtp`), avec
  `SECRET_KEY_FALLBACKS`. Illisible → `None`.
- `modifier` : atomique, section remplacée en entier, `modifie_par` posé, cache périmé. Sections : `identite,
  coordonnees, destinataires, competitions, inscriptions, courriel, maintenance` ; inconnue refusée. **N'écrit pas le
  journal** : le lot 5 l'appelle dans `ecriture.enregistrer`.
- `courriel` : `hote` vide = serveur du déploiement ; sinon nom d'hôte sans schéma, port parmi `25, 465, 587, 2525`,
  chiffrement `aucun|starttls|tls`, expéditeur valide obligatoire, aucun retour à la ligne. `mot_de_passe` absent =
  inchangé, `""` = effacé. L'enregistré n'est conservé que si hôte, port, chiffrement et identifiant sont inchangés,
  sinon `{"mot_de_passe": "a_ressaisir"}`. Identifiant avec `aucun` : refusé.
- `ouvrir` : résout l'hôte une fois ; **toutes** les adresses doivent être globales (`ipaddress`, IPv4 mappée
  comprise), sinon `ConnectionRefusedError` ; sous-classes de `smtplib.SMTP` et `SMTP_SSL` (`_get_socket`) qui se
  connectent à l'adresse contrôlée en gardant le nom pour le certificat. Délai 10 s. `SMTP_HOTES_SANS_CONTROLE` (réglage
  vide, jamais lu de l'environnement) exempte adresse et port : tests seuls.
- `serveur_smtp` : vrai serveur local dans un fil (bibliothèque standard) : accepte, refuse l'identification ou se tait.

- [ ] **Étape 1** : `test_mot_de_passe_chiffre_en_base` ; `test_absent_des_valeurs_de_lire_du_cache_et_du_repr` ;
  `test_cle_changee_rend_none` ; `test_changer_d_hote_exige_de_ressaisir` (les quatre champs) ;
  `test_port_hors_liste_refuse` ; `test_adresse_interne_jamais_jointe` (`127.0.0.1`, `10.0.0.1`, `169.254.169.254`,
  `::1`, `::ffff:127.0.0.1`, `localhost`, `db`) ; `test_connexion_a_l_adresse_controlee`.
- [ ] **Étape 2** : implémenter. Commit `feat(parametres): enregistre le serveur SMTP, mot de passe chiffré`.

### Tâche 3 : envoi par le serveur saisi, secours et essai

**Fichiers :** modifier `courriel/{models,tasks}.py` ; créer `courriel/migrations/` (suivante),
`parametres/{essai,tasks}.py`, `courriel/tests/test_parametres_envoi.py`, `parametres/tests/test_essai.py`.

**Interfaces — Produit :**

```python
EnvoiCourriel.secours = models.BooleanField(default=False)   # parti par le serveur du déploiement après un échec
@dataclass(frozen=True) class Resultat: etat: Literal["reussi", "refuse", "injoignable", "sans-reponse"]
def essayer_smtp(donnees: Mapping[str, object], vers: str) -> Resultat: ...   # réexportée par services
```

- `_expedier` : en `LOCAL`, inchangé (Mailpit quoi qu'on règle). Sinon, avec `configuration()` : par `ouvrir`,
  expéditeur et adresse de réponse saisis (`repondre_a` de l'envoi prioritaire). **Tout** échec (connexion, TLS,
  identification, refus) → envoi immédiat par `MAILERS["default"]` avec `DEFAULT_FROM_EMAIL`, `secours=True`,
  avertissement avec le seul type d'erreur. Pour tous les messages : aucune liste de types à tenir pour que les codes de
  connexion partent. Les deux en échec : reprise actuelle. Secret illisible : déploiement, `secours=True`. Sans
  configuration : comportement actuel.
- Limite : un serveur qui accepte puis ne remet pas n'est pas détecté ; reste `make admin-secours`.
- Essai : saisie contrôlée comme à l'enregistrement, rien d'écrit ; mot de passe absent = l'enregistré, mêmes conditions
  qu'en tâche 2. `limites.prendre("essai-smtp", {"global": 10}, 600)`, sinon `SaisieRefusee({"vers": "limite"})`. Par la
  file : `tasks.essayer.apply_async(args=(cle, chiffrer(json), vers), expires=30)`, le seul `etat` rendu par le cache,
  relu toutes les 0,2 s, 25 s au plus, puis `sans-reponse`. Jamais de secours ici. En `LOCAL` : vers Mailpit.
- États, dans cet ordre : `SMTPConnectError`, `SMTPServerDisconnected` → injoignable ; autre `SMTPException` → refuse ;
  `OSError` (adresse interdite, nom inconnu, TLS) → injoignable.

- [ ] **Étape 1**, `settings.LOCAL = False` : `test_part_par_le_serveur_saisi_avec_son_expediteur` ;
  `test_serveur_faux_le_message_part_quand_meme` (injoignable, refuse, interne, secret illisible : `secours` vrai,
  envoyé) ; `test_local_ignore_le_serveur_saisi` ; `test_reussi_refuse_injoignable` (contre `serveur_smtp`) ;
  `test_mot_de_passe_absent_de_la_file_des_journaux_et_du_resultat` (`caplog`) ;
  `test_nom_interne_et_nom_inconnu_meme_reponse` ; `test_onzieme_essai_refuse` ; `test_rien_n_est_enregistre`.
- [ ] **Étape 2** : implémenter. Commit `feat(courriel): envoie par le serveur réglé, avec secours et essai`.

### Tâche 4 : identité, contact, maintenance, accès pilote

**Fichiers :** modifier `parametres/{services,lecture}.py`, `contact/{services,courriels}.py`, `contact/tests/` ; créer
`parametres/tests/{test_identite,test_contact,test_maintenance}.py`.

**Interfaces — Produit :**

```python
def retirer_destinataire(objet: str) -> None: ...            # contact.services
def creer_acces_pilote(par: Utilisateur) -> str: ...         # jeton rendu une fois ; remplace le précédent
def revoquer_acces_pilote(par: Utilisateur) -> None: ...
def vider_cache() -> None: ...                               # périme les réglages ; jamais cache.clear()
```

- `identite` : nom 120, slogan 200, année de 1990 à l'année courante ; logo = `Image` existante d'extension `png` ou
  `webp`, sinon `{"logo": "format"}` ; réseaux vides ou `https://` sur l'hôte du service. Sigle, domaine, départements,
  langues : jamais acceptés.
- `coordonnees` → `enregistrer_coordonnees` (tous les champs, position comprise). `destinataires` : une adresse par
  `Objet` et une par défaut, vide = retirée ; `signalement` refusé. `ContactRefuse` devient `SaisieRefusee`.
- `contact.courriels` (§ 6) : un signalement va à chaque membre de la commission (un e-mail chacun, type
  `contact_signalement`) ; commission vide : à chaque super administrateur ; personne : erreur journalisée sans contenu,
  message gardé. Jamais l'adresse par défaut.
- `maintenance` : actif et deux messages de 500 caractères, obligatoires si actif.
- Pilote : `secrets.token_urlsafe(32)`, empreinte SHA-256 seule en base, `compare_digest`. `vider_cache` : les pages
  publiques sont servies sans cache, et `cache.clear()` remettrait à zéro les limites d'abus.

- [ ] **Étape 1** : `test_logo_jpg_refuse` ; `test_logo_employe_ne_se_supprime_pas` (`ProtectedError`) ;
  `test_reseau_non_https_ou_autre_hote_refuse` ; `test_refus_n_ecrit_rien` ; `test_signalement_a_la_commission_seule` ;
  `test_commission_vide_aux_super_administrateurs` ; `test_jeton_pilote_empreinte_seule` ; `test_revoque_ou_remplace_faux` ;
  `test_vider_le_cache_garde_les_limites`.
- [ ] **Étape 2** : implémenter ; adapter les tests de signalement du contact.
  Commit `feat(parametres): règle l'identité, le contact, la maintenance et l'accès pilote`.

### Tâche 5 : inscriptions — ouvertures, âges, pseudos

**Fichiers :** créer `comptes/reglages.py` ; modifier `parametres/services.py`, `comptes/{services,pseudo}.py`,
`inscriptions/{conditions,services,pages,formulaires}.py` et gabarits, `reclamations/services.py` (A1) ; tests
`*/tests/test_parametres*.py`.

**Interfaces — Produit :**

```python
def regler_ages(minimum: int, accord: int) -> ReglagesAge: ...     # >= 13, >= 18, accord >= minimum, <= 25
def creer_compte(donnees: DonneesCompte, *, par_qr: bool = False) -> str: ...
```

- Section `inscriptions` : trois interrupteurs, `age_minimum`, `age_accord` (par `regler_ages`), 200 pseudos interdits
  de 2 à 20 caractères.
- Compte fermé : `creer_compte` (`compte_ouvert`, ou `qr_ouvert` si `par_qr`) et `creer_compte_verifie`
  (`compte_ouvert`) lèvent `SaisieRefusee({"inscriptions": "fermees"})` **avant** toute lecture d'adresse ou écriture.
  Confirmer et se connecter restent possibles.
- QR fermé : `empechement(…, source="qr")` rend `ferme` ; `demander(source="qr")` et `retenir_place` refusent ; la page
  QR l'annonce sans formulaire. `source="compte"` reste ouverte.
- Réclamations fermées : `demander` et `reclamer_par_qr` refusent (code `fermees`) sans consommer le code ; les demandes
  déposées se traitent.
- Pseudos : liste **ajoutée** aux réservés et interdits codés, mêmes règles (mot entier, `cle_pseudo`), réponse
  `indisponible` ; les pseudos existants restent.

- [ ] **Étape 1** : `test_ages_sous_les_minima_refuses` ; `test_age_releve_applique_a_la_creation_suivante` ;
  `test_fermee_rien_ecrit_ni_envoye` (compte, Google, QR ; adresse connue ou non) ;
  `test_qr_ouvert_compte_ferme_cree_par_qr` ; `test_comptes_existants_se_connectent` ;
  `test_reclamation_fermee_code_non_consomme` ; `test_pseudo_interdit_saisi_indisponible`.
- [ ] **Étape 2** : implémenter. Commit `feat(parametres): ouvre et ferme les inscriptions et les réclamations`.

### Tâche 6 : barème, catégories, messages facultatifs

**Fichiers :** modifier `parametres/services.py`, `classements/services.py`, `avis/services.py`,
`reclamations/courriels.py` (A1) ; tests `*/tests/test_parametres*.py`.

**Interfaces — Produit :**

```python
@dataclass(frozen=True) class Mouvement: jeu: str; categorie: str; nom: str; rang_avant: int | None; rang_apres: int | None
def apercu_bareme(donnees: Mapping[str, object]) -> list[Mouvement]: ...   # parametres.services
```

- `classements.services` : extraire de `relever` le calcul sans écriture, et de `changer_bareme` le contrôle. L'aperçu
  compare le calcul du jour avec ce barème au dernier relevé ; seuls les rangs changés, lignes montrables seules ; ni
  verrou ni écriture. Sans relevé : `rang_avant` nul.
- Section `competitions` : places, coefficient, seuil, `motif` → `changer_bareme` (nouvelle version,
  `resultats_comptes` repris) **seulement si le barème diffère** ; `BaremeRefuse` devient `SaisieRefusee`.
  `categories_ouvertes` : sous-ensemble de `Tournoi.Categorie`, `open` compris ; **appliqué à la création de tournoi
  par la 6b**.
- Messages facultatifs : `inscription-confirmee`, `rappel-tournoi`, `resultats`, `reclamation-traitee` (section
  `courriel`, `messages_coupes`) ; toute autre clé refusée (sécurité et accord parental ne se coupent pas).
  `avis.services.traiter` : genre coupé → échéance vidée, rien d'envoyé (copie au responsable comprise), sans
  rattrapage. Réclamation : même contrôle avant l'e-mail de décision.

- [ ] **Étape 1** : `test_apercu_dit_qui_monte_et_descend_sans_ecrire` ; `test_apercu_tait_les_non_montrables` ;
  `test_nouveau_bareme_releves_passes_identiques` (`values()`) ; `test_bareme_inchange_aucune_version` ;
  `test_message_coupe_non_envoye` (trois genres et réclamation) ; `test_cle_de_securite_refusee`.
- [ ] **Étape 2** : implémenter. Commit `feat(parametres): règle le barème et les messages facultatifs`.

### Tâche 7 : vérification du lot

- [ ] `make build`, `make lint`, `make typecheck` verts.
- [ ] `make test-cible T=apps/api` (réglages partagés, six domaines touchés).
- [ ] `make coverage-diff BASE=feature/administration` : 100 %. `make check-generated`, `make migrations-check`.
- [ ] e2e et contrôle visuel : sans objet.
- [ ] `make devteam-perimetre LOT=2-parametres PLAN=docs/superpowers/plans/administration/2-parametres.md
  BASE=origin/feature/administration` : « Périmètre OK ».
- [ ] Critères du § 14, côté services : essai réussi, refusé, injoignable ; mot de passe absent des réponses et des
  journaux ; barème changé sans modifier un relevé ; réglage de maintenance lu.
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, commits, commandes, à signaler :
  - lot 5 : `modifier` sous `ecriture.enregistrer` ; journaliser accès pilote et cache ;
  - lot 15 : afficher les envois `secours` ; en local, seul l'essai réussi est jouable ;
  - lot 16 : `maintenance()`, `pilote()`, `lire()` ; code `fermees` à traduire ;
  - 6b : `categories_ouvertes` ; les e-mails `contact_signalement` sont réservés à la commission.
