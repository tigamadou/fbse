# API du contact — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : l'app `contact` sert les coordonnées et les questions, reçoit les messages (première route d'écriture
publique), les enregistre, envoie deux e-mails, limite les abus et purge à 12 et 24 mois.

**Architecture** : une app Django `contact`. `services.py` porte les écritures et leurs contrôles, `limites.py` les
compteurs en cache, `courriels.py` les deux textes, `views.py` les trois routes. Les e-mails passent par
`envoyer_courriel` (lot 1) ; chaque message garde le lien vers ses lignes du journal, pour que la purge les supprime.

**Stack** : Django 6.1.4, DRF 3.18, drf-spectacular, Celery 5.7, Redis (cache Django), PostgreSQL 18, pytest.

**Spec** : `docs/superpowers/specs/2026-12-24-2b-federation.md` (§ 10, § 11, § 12, § 13 « Contact », § 16 ; elle fait
autorité). Plan de la mission `federation`, lot `7-contact-api` sur 15.

## Exécution

- **Mission** : `federation` · **Issue** : à créer
- **Branche** : `feature/federation-7-contact-api` · **Base** : `feature/federation` · **Profil** : api
- **Dépendances** : `1-courriel-api` (fusionné dans la base avant de démarrer).
- Toutes les commandes `make` se lancent dans le worktree du lot.
- Un commit par tâche sur la branche du lot ; une ligne, Conventional Commits en français, sans numéro d'issue, sans
  trailer, **jamais de mention de co-auteur IA**. Jamais de commit sur `develop`, `main` ou `feature/federation`, jamais
  de `--force` ni de `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 4

- [x] **Tâche 1** Modèles, coordonnées, questions, lecture · `feature/federation-7-contact-api`
- [x] **Tâche 2** Contrôle et enregistrement d'un message
- [x] **Tâche 3** Les deux e-mails
- [ ] **Tâche 4** Route d'écriture, champ piège, limites
- [ ] **Tâche 5** Purge périodique
- [ ] **Tâche 6** Données de démonstration
- [ ] **Tâche 7** Contrat OpenAPI et types générés
- [ ] **Tâche 8** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours
de tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la prochaine
étape.

## Fichiers du lot (exclusifs)

- `apps/api/apps/contact/**` [nouveau]
- `apps/api/openapi.yaml` (généré : `make generate`)
- `apps/web/src/api/schema.d.ts` (généré : `make generate`)
- `docs/superpowers/plans/federation/7-contact-api.md` (ce plan : Avancement)

## Fichiers en lecture seule

- `apps/api/apps/{courriel,noyau}/**`, `apps/api/config/**`, `compose.apps.yml` (lot 1)
- `apps/api/conftest.py`, `apps/api/pyproject.toml`, `Makefile`, `make/**`, `docker/**`
- Tout `apps/web/**` hors `schema.d.ts`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM ; fabriques pour les données. Ne jamais
  modifier le code de production pour faire passer un mauvais test (le signaler). 100 % du code modifié couvert. Ni
  `retry` ni attente fixe. Commandes par `make` (et `docker` pour créer la migration).
- `pytest` tourne avec `filterwarnings = error` ; `mypy` est strict.
- Aucune liste centrale : l'app est découverte par `apps.py`, ses routes par `urls.py`, sa démonstration par `demo.py`,
  ses tâches périodiques par `periodique.py`.
- **Rien de la saisie dans les journaux** : aucun `logging` ne reçoit un champ du message, une adresse e-mail, une IP ni
  un message d'exception qui les reprendrait. Les seuls arguments permis sont des compteurs, des identifiants et des
  noms de genre.
- Dépôt public : adresses `.test` ou `example.org`, aucun organisme ni lieu réel.

## Avant la tâche 1 : lire le code du lot 1

| À relever | Où | Attendu (§ 16) |
|---|---|---|
| Signature d'envoi | `apps/courriel/services.py` | `envoyer_courriel(destinataire, type_message, sujet, texte, html="", *, repondre_a="", persistant=False)` |
| Adresse du visiteur | `apps/noyau/visiteur.py` | `adresse_visiteur(request: HttpRequest) -> str` |
| Découverte des tâches | `apps/api/config/` | `apps/<domaine>/periodique.py` → `PLANIFICATION` versé dans `CELERY_BEAT_SCHEDULE` |
| Dernière migration | `apps/courriel/migrations/` | dépendance de la migration `contact` |
| Journal d'erreur final | tâche de reprise | il ne doit écrire ni destinataire, ni `erreur`, ni `repondre_a` |

Un écart de nom, de signature ou de forme, ou une adresse écrite dans les journaux : **s'arrêter et le signaler**.

## Points de revue

1. § 13 « un envoi valide enregistre le message et envoie deux e-mails » : la part API (tâches 3 et 4) ; Mailpit et le
   parcours sans JavaScript sont au lot 14.
2. § 13 « signalement : ni nom, ni adresse, ni contenu ; l'accusé n'emploie pas le mot » : ni dans le sujet, le texte,
   le HTML, **ni en adresse de réponse** (tâche 3).
3. § 13 « champ obligatoire vide, trop long, objet inconnu : erreur sur le champ » (tâches 2 et 4) ; la conservation de
   la saisie est au lot 14.
4. § 13 « limite d'envois et champ piège » (tâche 4).
5. § 13 « la purge supprime à 12 et 24 mois, journal compris, et rien avant » (tâche 5) ; la reprise est au lot 1, ce
   lot n'apporte que `persistant=True` (tâche 3).
6. Sécurité : corps borné avant lecture complète ; longueur contrôlée avant toute expression régulière ; aucune saisie
   dans un en-tête d'e-mail hors `repondre_a` contrôlée ; aucune saisie ne provoque de 500 ni n'apparaît dans les
   journaux ; aucune route ne relit un message.
7. Aucune UI : ni test navigateur, ni contrôle visuel.

---

### Tâche 1 : modèles, coordonnées, questions, lecture

**Fichiers :**
- Créer : `apps/api/apps/contact/{__init__,apps,models,services,serializers,views,urls}.py`,
  `apps/api/apps/contact/migrations/{__init__,0001_initial}.py`
- Test : `apps/api/apps/contact/tests/{__init__,fabriques,test_lecture,test_services_contenus}.py`

**Interfaces :**
- Consomme : `lire_langue`, `langue_servie`, `traduit`, `PARAMETRE_LANGUE` (`apps.noyau.traduction`).
- Produit : `ContactConfig(name="apps.contact", verbose_name="Contact")` et les modèles :

| Modèle | Champs |
|---|---|
| `Coordonnees` | `siege_fr/en` (200), `horaires_fr/en` (120), `courriel` (EmailField), `telephone` (30), `whatsapp` (30), `latitude`, `longitude` (FloatField, null). Tous `blank`. Un seul enregistrement : `pk=1`, `CheckConstraint(condition=Q(pk=1))` |
| `Question` | `question_fr/en` (200), `reponse_fr/en` (1000), `ordre` (PositiveSmallIntegerField), `publiee` (bool, défaut vrai) ; `ordering = ["ordre", "pk"]` |
| `Destinataire` | `objet` (CharField 20, unique, `blank` : la chaîne vide est l'adresse par défaut), `courriel` |
| `Message` | `reference` (CharField 20, unique), `objet` (20, choices), `nom` (120), `courriel` (254), `message` (TextField), `media` (120, blank), `page_concernee` (300, blank), `langue` (2), `accord_le`, `recu_le` (`db_index=True`), `envois = ManyToManyField("courriel.EnvoiCourriel", related_name="+", blank=True)` |

- `Objet(models.TextChoices)`, valeurs et libellés : `general` « Question générale », `presse` « Presse »,
  `partenariat` « Partenariat », `affiliation` « Affiliation d'une association », `tournoi` « Organisation d'un
  tournoi », `signalement` « Signalement ».
- `services.py` : `class ContactRefuse(ValueError)` ;
  `enregistrer_coordonnees(*, siege_fr="", siege_en="", horaires_fr="", horaires_en="", courriel="", telephone="",
  whatsapp="", latitude: float | None = None, longitude: float | None = None) -> Coordonnees` ;
  `enregistrer_question(*, question_fr, reponse_fr, question_en="", reponse_en="", ordre=0, publiee=True,
  question: Question | None = None) -> Question` ; `regler_destinataire(objet: str, courriel: str) -> Destinataire`.
  Contrôles : textes rognés, longueurs ci-dessus, `verifier_sans_balise` non requis (texte simple, échappé par le
  site) ; e-mail validé ; téléphone et WhatsApp `\+?[0-9 ]*` (après la longueur) ; latitude et longitude ensemble,
  dans [-90, 90] et [-180, 180] ; question et réponse françaises obligatoires ; `objet` vide ou dans `Objet`.
- Routes (`never_cache`, sur le modèle d'`actualites`) : `GET contact` (`ContactView`, sans authentification,
  `AllowAny`, `operation_id="lire_contact"`, composant `Contact`) et `etats/contact` (`require_safe`, `csrf_exempt`,
  lit `Question.objects.exists()`, répond 204 sans corps).
- Forme exacte : `{coordonnees: {siege, courriel, telephone, whatsapp, horaires, langue, latitude, longitude} | null,
  questions: [{question, reponse, langue}]}` ; `coordonnees.langue` = `langue_servie(c, ("siege", "horaires"), l)`,
  celle d'une question porte sur `("question", "reponse")`.
- Migration (worktree du lot) : `docker compose -p fbse-ag-7-contact-api -f compose.apps.yml -f compose.agent.yml run
  --rm -T --no-deps api python manage.py makemigrations contact`. Les quatre modèles y sont d'emblée.

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - `test_sans_contenu_les_coordonnees_sont_nulles_et_les_questions_vides`.
  - `test_les_coordonnees_suivent_la_langue` : traduites → `en` ; `horaires_en` vide → siège et horaires français,
    `langue == "fr"`.
  - `test_un_champ_non_renseigne_sort_vide` : `whatsapp == ""`, `latitude is None`.
  - `test_les_questions_publiees_dans_l_ordre_choisi` : une non publiée est absente ; chaque `langue` est la sienne.
  - `test_une_langue_inconnue_est_refusee` (400) ; `test_la_route_d_etat_repond_204_sans_corps`.
  - `test_un_second_enregistrement_remplace_les_coordonnees` : `Coordonnees.objects.count() == 1`.
  - `test_contenu_refuse` (paramétré : siège de 201 caractères, e-mail invalide, téléphone avec lettres, latitude
    seule, latitude 91, question vide, objet de destinataire inconnu) : `ContactRefuse`, rien en base.
  - `test_regler_deux_fois_un_destinataire_le_remplace`.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/contact`, `make migrations-check` ; commit.

---

### Tâche 2 : contrôle et enregistrement d'un message

**Fichiers :**
- Créer : `apps/api/apps/contact/validation.py`
- Modifier : `services.py`, `tests/fabriques.py`
- Test : `tests/{test_validation,test_messages}.py`

**Interfaces :**
- Produit :
  - `validation.py` : `@dataclass(frozen=True, kw_only=True) class Saisie` (`objet, nom, courriel, message, media,
    page_concernee, langue`) ; `class SaisieRefusee(ValueError)` avec `erreurs: dict[str, list[str]]` ;
    `valider(donnees: Mapping[str, object]) -> Saisie`. Toutes les erreurs sont rendues ensemble, un code par champ.
  - `services.py` : `ALPHABET_REFERENCE = "23456789ABCDEFGHJKMNPQRSTUVWXYZ"` ; `generer_reference(le: datetime) ->
    str` (`FBSE-AAMM-XXXXXX`, mois pris avec `timezone.localtime`, `secrets.choice`) ;
    `enregistrer_message(saisie: Saisie, *, recu_le: datetime | None = None) -> Message` : `atomic`, `accord_le =
    recu_le`, référence retirée sur collision (5 essais, chacun dans son point de sauvegarde, puis l'`IntegrityError`
    remonte).
  - `fabriques.py` : `saisie(**champs: object) -> dict[str, object]` (corps valide, objet `general`) ;
    `message(*, objet="general", recu_le=None, **champs) -> Message`.

Règles de `valider`, **dans cet ordre pour chaque champ** : type → rognage (`strip`) → présence → longueur →
caractères → format. Aucun `validate_email` ni expression régulière avant la longueur.

| Champ | Présence | Longueur | Suite |
|---|---|---|---|
| `objet` | obligatoire | — | hors `Objet` : `invalide` |
| `nom` | obligatoire | 120 | une ligne |
| `courriel` | obligatoire | 254 | une ligne ; aucun de `espace , ; < > " \ ( )` ; partie locale ASCII ; `validate_email` |
| `message` | obligatoire | 20 à 2000 | `\r\n` et `\r` deviennent `\n` **avant** de compter ; `\n` et `\t` permis |
| `media` | obligatoire si `presse` | 120 | une ligne ; `""` pour un autre objet, sans contrôle |
| `page_concernee` | facultatif | 300 | une ligne ; `""` hors `signalement`, sans contrôle |
| `accord` | exactement `True` ; absent ou `False` : `obligatoire` ; autre : `invalide` | | |
| `langue` | obligatoire | — | `fr` ou `en`, sinon `invalide` |

- Codes : `obligatoire`, `trop_court`, `trop_long`, `invalide`. `None` vaut absent ; un type non `str` : `invalide`.
- « Une ligne » : refuser toute catégorie Unicode `Cc`, `Cs`, `Zl`, `Zp`. Message : les mêmes, sauf `\n` et `\t`.
  `\x00` ferait échouer PostgreSQL et un substitut isolé (`\ud800`) l'encodage : sans ce contrôle, 500.
- Partie locale ASCII : un envoi SMTP vers une partie locale accentuée lève une exception que la tâche d'envoi
  n'attrape pas.

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - `test_une_saisie_valide_est_rognee_et_normalisee`.
  - `test_un_champ_obligatoire_vide` (paramétré : `objet, nom, courriel, message, accord, langue`, et des espaces
    seuls) : erreurs exactes `{champ: ["obligatoire"]}`.
  - `test_les_bornes_de_longueur` (paramétré, limite acceptée et limite + 1 refusée pour `nom, courriel, message,
    media, page_concernee` ; message de 19 et 20).
  - `test_les_fins_de_ligne_crlf_comptent_pour_un` : 2000 caractères avec des `\r\n` acceptés.
  - `test_une_injection_d_en_tete_est_refusee` (paramétré : `\r\nBcc: x@example.org` dans `courriel` et `nom`,
    `\u2028`, `a@b.test,c@d.test`, `"a b"@x.test`, `<a@b.test>`).
  - `test_un_caractere_impossible_a_enregistrer_est_refuse` : `\x00` et `\ud800` dans `nom` et `message`.
  - `test_une_partie_locale_accentuee_est_refusee`.
  - `test_un_type_inattendu_est_refuse` (liste, nombre, objet ; `accord="true"`, `objet=["presse"]`).
  - `test_media_obligatoire_pour_la_presse_seulement` ; `test_un_champ_hors_objet_est_ignore` (`page_concernee` de 500
    caractères avec objet `general` : acceptée, vide).
  - `test_toutes_les_erreurs_sont_rendues_ensemble`.
  - `test_le_message_est_enregistre_avec_la_date_de_l_accord` : `accord_le == recu_le`.
  - `test_la_reference_porte_l_annee_et_le_mois_locaux` : `2026-12-31T23:30Z` → `FBSE-2701-` ; motif
    `FBSE-\d{4}-[ALPHABET]{6}` ; l'alphabet est disjoint de `0O1IL`.
  - `test_une_reference_deja_prise_est_retiree` : `monkeypatch` de `secrets.choice` du module (suite de tirages
    identiques puis différente) ; deux messages, deux références.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/contact` ; commit.

---

### Tâche 3 : les deux e-mails

**Fichiers :**
- Créer : `apps/api/apps/contact/courriels.py`
- Modifier : `services.py`
- Test : `tests/test_courriels.py`

**Interfaces :**
- Consomme : `envoyer_courriel` (lot 1).
- Produit : `courriels.envoyer(message: Message) -> list[EnvoiCourriel]`, `adresse_de_l_objet(objet: str) -> str`,
  `ADRESSE_DE_REPLI = "contact@fbse.bj"`. `enregistrer_message` l'appelle dans sa transaction et fait
  `message.envois.add(*…)` : les envois ne partent qu'après validation.

Destinataire : ligne de l'objet, sinon ligne `objet=""`, sinon `Coordonnees.courriel`, sinon `ADRESSE_DE_REPLI` (un
message n'est jamais enregistré sans que personne ne soit prévenu). Les deux envois : `persistant=True`, **texte seul**
(`html=""` : rien à échapper). Types : `contact_federation` et `contact_accuse`.

| E-mail | Sujet | Texte | `repondre_a` |
|---|---|---|---|
| Fédération | `[Contact] {libellé} — {reference}` | lignes `Référence :`, `Reçu le :` (`%d/%m/%Y %H:%M`, heure locale), `Objet :`, `Nom :`, `Adresse :`, `Média :` (presse), `Langue :`, ligne vide, le message | adresse de l'auteur |
| Fédération, signalement | `Signalement — {reference}` | `Référence :` et `Reçu le :`, **rien d'autre** | `""` |
| Accusé `fr` | `FBSE — votre message a bien été reçu ({reference})` | `Bonjour,` · `Votre message a bien été reçu sous la référence {reference}.` · `Nous répondons sous cinq jours ouvrés.` · `Fédération Béninoise des Sports Électroniques` | `""` |
| Accusé `en` | `FBSE — your message has been received ({reference})` | `Hello,` · `Your message has been received under reference {reference}.` · `We reply within five working days.` · `Benin Esports Federation` | `""` |

Le sujet ne contient aucune saisie. L'accusé ne reprend ni le nom ni le message : l'adresse saisie peut être celle
d'un tiers, la route ne doit pas servir à lui écrire un texte libre.

- [ ] **Étape 1** : écrire `test_courriels.py`, le voir échouer. Fixture `celery_app.conf.task_always_eager` comme
  `apps/courriel/tests/test_envoi.py`, `django_capture_on_commit_callbacks(execute=True)`, assertions sur
  `mail.outbox` (`to`, `subject`, `body`, `reply_to`, `alternatives == []`).
  - `test_un_message_envoie_un_e_mail_a_la_federation_et_un_accuse`.
  - `test_le_destinataire_suit_l_objet_puis_les_replis` (paramétré sur les quatre niveaux).
  - `test_un_signalement_ne_transmet_que_la_reference_et_la_date` : avec des marqueurs uniques dans nom, adresse,
    message et page ; aucun dans sujet, texte, HTML ; `reply_to == []` ; le texte a deux lignes.
  - `test_l_accuse_d_un_signalement_n_emploie_pas_le_mot` (fr et en) : ni « signalement » ni « report ».
  - `test_l_accuse_ne_recopie_ni_le_nom_ni_le_message` ; `test_l_accuse_part_dans_la_langue_de_l_envoi`.
  - `test_les_deux_envois_sont_lies_au_message_et_persistants` : `message.envois.count() == 2` ; enveloppe
    (`monkeypatch`) autour du vrai `envoyer_courriel` qui note `persistant`.
  - `test_une_transaction_annulee_n_envoie_rien` : ni message, ni envoi, ni e-mail.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/contact` ; commit.

---

### Tâche 4 : route d'écriture, champ piège, limites

**Fichiers :**
- Créer : `apps/api/apps/contact/limites.py`
- Modifier : `views.py`, `urls.py`, `serializers.py`
- Test : `tests/{test_limites,test_api_messages}.py`

**Interfaces :**
- Consomme : `adresse_visiteur` (lot 1), `valider`, `enregistrer_message`, `generer_reference`.
- Produit : `POST /api/v1/contact/messages` ; `limites.py` : `DUREE = 3600`, `PAR_IP = 5`, `PAR_COURRIEL = 3`,
  `reserver(ip: str, courriel: str) -> bool`, `liberer(ip: str, courriel: str) -> None`.

**Compteurs** (cache Django, Redis). Clés `contact:limite:{ip|courriel}:{sha256}` (e-mail en `casefold`) : ni adresse
en clair, ni espace (avertissement de clé, fatal en test). Une adresse IPv6 est comptée par son réseau `/64`, qu'un visiteur
ne peut pas changer à volonté, contrairement à l'adresse. IP vide (inconnue) : compteur commun `inconnue`. Fenêtre fixe d'une heure ouverte au premier envoi.
Par compteur : `cache.add(cle, 0, DUREE)`, puis `n = cache.incr(cle)` — atomique, deux envois simultanés ne prennent
pas la même place (jamais `get` puis `set`) ; si `n == 1`, `cache.touch(cle, DUREE)` (une clé expirée entre les deux
appels serait recréée sans échéance) ; `ValueError` de `incr` : recommencer une fois. À vérifier dans
`django/core/cache/backends/redis.py` du conteneur.

**Redis en panne** : `redis.exceptions.RedisError` est attrapée dans `reserver` et `liberer` ; l'envoi est **accepté**
et un avertissement sans argument ni trace est journalisé (`Limites d'envoi indisponibles`). Un message n'est jamais
perdu ; l'e-mail est repris par le lot 1.

**Vue** `MessageView(APIView)` : `authentication_classes = []`, `permission_classes = [AllowAny]`, `never_cache`, POST
seul. `request.data` n'est **jamais** lu (DRF contourne `DATA_UPLOAD_MAX_MEMORY_SIZE`). Ordre :

Le corps est typé dans le schéma (`Envoi` du § 16, `objet` et `langue` en énumérations en ligne) : le lot 14 en tire ses types.

1. `CORPS_MAX = 40_000` octets (le plus long corps valide, tout échappé en `\uXXXX`, tient dessous) :
   `request._request.read(CORPS_MAX + 1)` ; dépassé → 400 `{"corps": ["trop_long"]}`.
2. `json.loads` ; `ValueError` ou `RecursionError`, ou autre chose qu'un objet, ou `Content-Type` autre que
   `application/json` (un formulaire d'un site tiers ne peut pas écrire) → 400 `{"corps": ["invalide"]}`.
3. `site_web` ni absent, ni `None`, ni `""` → 201 `{reference}` tirée par `generer_reference`, rien d'autre.
4. `valider` → 400 avec `erreurs`.
5. `reserver` → 429 sans corps. Seuls les envois valides comptent : corriger une saisie ne consomme rien.
6. `enregistrer_message` ; s'il lève, `liberer` puis relancer. → 201 `{reference}`.

- [ ] **Étape 1** : écrire les tests, les voir échouer. Fixture `autouse` : `settings.CACHES` avec un `KEY_PREFIX`
  `uuid4().hex` propre au test (les compteurs ne passent pas d'un test à l'autre ; jamais de `cache.clear()`).
  `test_limites.py` :
  - `test_des_reservations_simultanees_ne_depassent_pas_la_limite` : 20 fils derrière une `Barrier`, même IP,
    adresses différentes → exactement 5 `True`.
  - `test_le_compteur_a_une_echeance` : après `reserver`, `ttl` de la clé Redis dans ]0, 3600] (client brut tiré de
    `settings.CACHES`, clé par `cache.make_key`).
  - `test_deux_adresses_ipv6_du_meme_reseau_partagent_la_limite`, et deux réseaux `/64` différents non.
  - `test_liberer_rend_la_place` ; `test_redis_injoignable_laisse_passer` (`LOCATION = redis://127.0.0.1:1`) : `True`,
    avertissement dans `caplog` sans adresse ni IP.
  `test_api_messages.py` :
  - `test_un_envoi_valide_rend_la_reference_seule` : 201, clés `== {"reference"}`, message en base, deux envois.
  - `test_la_route_accepte_un_visiteur_sans_jeton_csrf` (`Client(enforce_csrf_checks=True)`) ; `test_la_lecture_est_
    impossible` (`GET` → 405).
  - `test_une_saisie_refusee_rend_les_codes_par_champ` : 400, corps exact, rien en base.
  - `test_un_corps_trop_grand_est_refuse` ; `test_un_corps_illisible_est_refuse` (paramétré : vide, JSON tronqué,
    liste, `"[" * 30_000`, octets non UTF-8, formulaire `x-www-form-urlencoded`) : 400, jamais 500.
  - `test_le_champ_piege_simule_un_succes` : 201, référence au format, ni message, ni `EnvoiCourriel`.
  - `test_le_sixieme_envoi_d_une_adresse_ip_est_refuse` (adresses e-mail différentes,
    `HTTP_X_FORWARDED_FOR`) : 429, corps vide ; une autre IP passe.
  - `test_le_quatrieme_envoi_d_une_adresse_e_mail_est_refuse` (IP différentes, casse différente).
  - `test_une_valeur_de_x_forwarded_for_ajoutee_par_le_client_ne_compte_pas` : seule la dernière valeur.
  - `test_les_saisies_refusees_ne_consomment_pas_la_limite`.
  - `test_redis_injoignable_le_message_est_enregistre` : 201, un message.
  - `test_rien_de_la_saisie_dans_les_journaux` : marqueurs uniques dans chaque champ, envois accepté, refusé, limité,
    piégé et avec Redis en panne ; `caplog.at_level(logging.DEBUG)` ; aucun marqueur ni IP dans `caplog.text` (hors
    journaux `django.db.backends`, inactifs hors `DEBUG`).
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/contact` ; commit.

---

### Tâche 5 : purge périodique

**Fichiers :**
- Créer : `apps/api/apps/contact/{tasks,periodique}.py`
- Modifier : `services.py`
- Test : `tests/test_purge.py`

**Interfaces :**
- Consomme : le mécanisme `PLANIFICATION` du lot 1.
- Produit : `purger(maintenant: datetime | None = None) -> int` ; `tasks.purger_messages` (`@shared_task`) ;
  `PLANIFICATION = {"contact-purge": {"task": "apps.contact.tasks.purger_messages", "schedule": crontab(hour=3,
  minute=30)}}` (`periodique.py` n'importe que `celery.schedules`).
- Règle : supprimé si `recu_le <= maintenant - 12 mois` (24 pour `signalement`), en années calendaires (29 février →
  28 février). Dans une transaction : d'abord les `EnvoiCourriel` liés, quel que soit leur état, puis les messages.
  Journal : le nombre seul.

- [ ] **Étape 1** : écrire les tests, les voir échouer (`maintenant` toujours passé, jamais d'horloge réelle).
  - `test_la_purge_respecte_les_deux_durees` (paramétré : `general` à 12 mois − 1 s gardé, à 12 mois supprimé ;
    `signalement` à 12 mois gardé, à 24 mois − 1 s gardé, à 24 mois supprimé).
  - `test_la_purge_supprime_les_lignes_du_journal_du_message` : les deux envois du message purgé disparaissent ; ceux
    d'un message récent et un e-mail sans rapport restent.
  - `test_la_purge_depuis_un_29_fevrier` ; `test_la_tache_purge_et_rend_le_nombre`.
  - `test_la_purge_est_planifiee_chaque_jour` : `settings.CELERY_BEAT_SCHEDULE["contact-purge"]` et, après
    `celery_app.loader.import_default_modules()`, sa tâche figure dans `celery_app.tasks`.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/contact` ; commit.

---

### Tâche 6 : données de démonstration

**Fichiers :**
- Créer : `apps/api/apps/contact/demo.py`
- Test : `tests/test_demo.py`

**Interfaces :** consomme les services de la tâche 1 ; produit `charger() -> None`, relançable (`Question` retrouvée
par `question_fr`).

- Coordonnées : `siege_fr` « Siège de la fédération (démo), Cotonou », `siege_en` « Federation headquarters (demo),
  Cotonou », `courriel` `contact@fbse.bj`, `telephone` `+229 01 21 00 00 00`, `whatsapp` vide, `horaires_fr`
  « Lun.–ven. 9 h – 17 h », `horaires_en` « Mon–Fri 9 am – 5 pm », `latitude` 6.37, `longitude` 2.39.
- Destinataires : `""` → `contact@fbse.bj` ; `presse`, `partenariat`, `affiliation`, `tournoi`, `signalement` →
  `<objet>@fbse.test`.
- Cinq questions (ordre 1 à 5), sans fonction absente du site :
  1. « Combien coûte l'inscription à un tournoi ? » — « Rien. Les services de la FBSE sont gratuits. » / « How much
     does it cost to enter a tournament? » — « Nothing. FBSE services are free. »
  2. « Comment faire homologuer mon tournoi ? » — « Écrivez-nous avec l'objet Organisation d'un tournoi, en précisant
     le jeu, la date et le lieu. » / « How can I get my tournament sanctioned? » — « Write to us using the Tournament
     organisation subject, with the game, date and venue. »
  3. « Comment affilier mon association ? » — « Écrivez-nous avec l'objet Affiliation d'une association. » / « How can
     my association join? » — « Write to us using the Association affiliation subject. »
  4. « Mon enfant de 14 ans peut-il participer ? » — « La participation d'un mineur demande l'accord d'un responsable
     légal. Écrivez-nous pour connaître les conditions. » / « Can my 14-year-old child take part? » — « A minor needs
     the consent of a legal guardian. Write to us for the conditions. »
  5. « Comment intégrer une sélection nationale ? » — « La méthode de sélection est publiée sur la fiche de chaque
     sélection. » / « How do I join a national team? » — « The selection method is published on each team's page. »

- [ ] **Étape 1** : écrire les tests, les voir échouer : `test_la_demo_est_relancable` (deux appels : 1, 5 et 6
  lignes) ; `test_la_demo_est_bilingue_et_sans_whatsapp` (route en `?langue=en` : tout `en`, `whatsapp == ""`).
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/contact` ; `make demo` ; commit.

---

### Tâche 7 : contrat OpenAPI et types générés

**Fichiers :**
- Modifier : `serializers.py`, `views.py`, `apps/api/openapi.yaml`, `apps/web/src/api/schema.d.ts` (générés)
- Test : `tests/test_schema.py`

**Interfaces :** produit pour le lot 14 les composants `Contact`, `Envoi` (requête, `objet` et `langue` en
énumérations, `media`, `page_concernee`, `site_web` facultatifs), `Reference` (`{reference}`) et `ErreursEnvoi`
(listes facultatives : `corps`, `objet`, `media`, `page_concernee`, `nom`, `courriel`, `message`, `accord`,
`langue`). `operation_id="envoyer_message"`, réponses 201 `Reference`, 400 `ErreursEnvoi`, 429 sans corps. Ces
sérialiseurs ne servent qu'au schéma : le contrôle reste dans `validation.py`.

- [ ] **Étape 1** : écrire `test_schema.py` (modèle : `apps/actualites/tests/test_schema.py`), le voir échouer :
  champs requis de `Envoi` `== {objet, nom, courriel, message, accord, langue}` ; les six valeurs d'`objet` ;
  `coordonnees` nullable ; réponses 201, 400, 429 déclarées.
- [ ] **Étape 2** : déclarer, puis `make generate` (`--fail-on-warn` : un conflit de noms d'énumération se résout dans
  les sérialiseurs du lot, pas dans `config/`).
- [ ] **Étape 3** : `make check-generated` après commit des fichiers générés ; `make typecheck`.

---

### Tâche 8 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make format`, puis `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/api/apps/contact apps/api/apps/courriel apps/api/apps/noyau"`, puis une fois
  `make test-cible T=.` (jamais en même temps que `coverage-diff`).
- [ ] `make coverage-diff BASE=feature/federation` : 100 % du code modifié.
- [ ] `make check-generated` et `make migrations-check`. En conflit sur un fichier généré avec un autre lot d'API :
  prendre un côté, `make generate`, `make check-generated`.
- [ ] e2e : sans objet (profil api).
- [ ] Périmètre : `make devteam-perimetre LOT=7-contact-api PLAN=docs/superpowers/plans/federation/7-contact-api.md
  BASE=origin/feature/federation` ; attendu : « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
