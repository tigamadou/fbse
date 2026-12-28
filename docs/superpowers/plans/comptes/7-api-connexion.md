# Comptes, API de connexion — Plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche, tests d'abord.

**Objectif** : l'API sert la session, la création et la confirmation d'un compte, la connexion, le mot de passe oublié,
l'acceptation des CGU, la vérification du pseudo et la connexion par Google ou Discord, sans dire si une adresse a un
compte.

**Architecture** : vues DRF dans `apps/comptes/views.py` (socle commun `VueCompte`), formes dans `serializers.py`,
routes dans `urls.py` (découvert). Les règles restent dans les services du lot 1 ; les vues lisent le corps, limitent,
tiennent la session et traduisent en statuts. Aucune migration, aucune page.

**Stack** : Django 6.1, DRF, drf-spectacular, PostgreSQL 18, Redis, pytest.

**Spec** : `docs/superpowers/specs/2026-12-28-5a-comptes.md` (§ 3, 5, 6, 10, 13, 16 ; elle fait autorité). Mission
`comptes`, lot `7-api-connexion` sur 16. Critères du § 13 couverts, côté API : réponses et durées identiques que
l'adresse existe ou non ; liens à usage unique ; Google ou Discord n'ouvre pas un compte existant ; aucune donnée de
compte en cache partagé ; moins de 13 ans, aucune trace en base.

## Exécution

- **Mission** : `comptes` · **Issue** : à compléter
- **Branche** : `feature/comptes-7-api-connexion` · **Base** : `feature/comptes` · **Profil** : complet
- **Dépendances** (à fusionner avant) : `1-comptes`, `17-connexion-externe`.
- `make` se lance dans le worktree du lot.
- En exécution automatisée, un commit par tâche sur la branche du lot : une ligne, Conventional Commits en français,
  sans numéro d'issue ni trailer, **jamais de mention de co-auteur IA**. Sinon, aucun commit sans demande. Jamais sur
  `develop`, `main` ou `feature/comptes` ; ni `--force` ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Socle des vues, session et déconnexion · `feature/comptes-7-api-connexion`
- [ ] **Tâche 2** Connexion, mot de passe et CGU
- [ ] **Tâche 3** Création, confirmation, renvoi et pseudo
- [ ] **Tâche 4** Google et Discord : départ et retour
- [ ] **Tâche 5** Compléments après Google ou Discord
- [ ] **Tâche 6** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher **après tests verts** ; interruption : noter l'étape, les fichiers
et la suite sous `> Reprise :`.

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Attend le lot 17 : importer de `comptes.externe.{client,liaison,erreurs}` et `CompteExistant` de `comptes.erreurs` ; `comptes/urls.py` existe déjà. `ensure_csrf_cookie` sur `GET /compte/session` ; `csrf_protect` sur les écritures anonymes, que DRF ne protège pas.
- La session gagne `confidentialite_a_annoncer`. `POST /compte/cgu { version }`. `renvoi` prend `{ courriel? }`. `POST /compte/confirmation/adresse { courriel }`.
- Refus « moins de 13 ans » : code stable. La confirmation dit si un accord est attendu ; un 422 ne consomme pas le jeton ; confirmer ne connecte pas.
- `GET /compte/services/{service}/aller?langue=&suite=` ; erreurs rendues à `/connexion?erreur=<code>`. Le paramètre de retour s'appelle `suite`. `garderSuite(chemin)` et `reprendreSuite()` (lot 10) : cookie HttpOnly court, chemin interne validé. `/r/<code>` passe par ce cookie, jamais par l'adresse.

## Fichiers du lot (exclusifs)

- `apps/api/apps/comptes/serializers.py` [nouveau]
- `apps/api/apps/comptes/views.py` [nouveau]
- `apps/api/apps/comptes/urls.py` [nouveau]
- `apps/api/apps/comptes/tests/test_api*.py` [nouveau]
- `apps/api/openapi.yaml` (généré : `make generate`)
- `apps/web/src/api/schema.d.ts` (généré : `make generate`)
- `docs/superpowers/plans/comptes/7-api-connexion.md` (ce plan : Avancement)


## Fichiers en lecture seule

- Tout le reste de `apps/api/apps/comptes/**` (services, modèles, signaux, limites et fournisseurs du lot 1)
- `apps/api/apps/noyau/**` (`jetons`, `limites`, `visiteur`), `apps/api/apps/{joueurs,legal,contact,selections}/**`
- `apps/api/config/**`, `apps/api/pyproject.toml`, `compose*.yml`, `docker/**`, `apps/web/**` (hors `schema.d.ts`)

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## À vérifier au lancement

Lire d'abord le code du lot 1 et ses « Arbitrages reçus » : ses noms l'emportent. Un comportement absent qui empêche
une règle : le signaler, ne pas le recoder dans les vues.

- `comptes.services.creer_compte(donnees: DonneesCompte)` : champs de `DonneesCompte` (supposés `pseudo, courriel,
  mot_de_passe, date_naissance, departement, prenom, nom, courriel_responsable, langue`, acceptations) ; où est
  conservé le courriel du responsable.
- `creer_compte` rend un jeton de suivi, **même forme que l'adresse existe ou non** (`-> str`). Le contrat dit
  `-> None` : sans ce jeton, ni renvoi ni correction d'adresse.
- `comptes.services.renvoyer_confirmation(suivi)` et `changer_courriel_en_attente(suivi, courriel)`.
- Quand l'adresse existe déjà, le pseudo demandé est retenu comme pour un compte neuf. Sinon,
  `GET /compte/pseudo` après la création révèle si l'adresse avait un compte.
- `confirmer(jeton) -> Utilisateur | None`, consomme le jeton.
- `authentifier(courriel, mot_de_passe, ip) -> Utilisateur | None` : hache aussi quand le compte manque ; porte
  l'attente après dix échecs et l'alerte ; refuse un compte suspendu.
- `demander_mot_de_passe(courriel)` : silencieux, travail identique ou mis en file.
- Usage et cible du jeton de mot de passe pour `noyau.jetons` (supposés `"mot-de-passe"`, clé du compte) ;
  `changer_mot_de_passe` lève `SaisieRefusee` et ferme les sessions.
- `noyau.limites.prendre(famille, cles, duree)` : sens de `cles`, normalisation IPv6 /64, empreinte des clés ; limites
  déjà prises dans les services (ne pas compter deux fois).
- `pseudo_disponible(pseudo)` ; une lecture qui donne le joueur réclamable d'un pseudo (supposée
  `joueur_reclamable(pseudo) -> Joueur | None`).
- Codes de `SaisieRefusee.champs`, dont celui de l'âge minimum (supposé `date_naissance: "age_minimum"`).
- Acceptation des CGU : service du lot 1 (supposé `accepter_cgu(utilisateur, version)`), à défaut créer
  `Acceptation` ; forme de `Acceptation.version` (supposée `Version.numero`).
- Fournisseurs externes : services configurés ; adresse d'autorisation à partir de `(service, redirection, etat,
  defi)` ; échange `(service, code, redirection, verificateur) -> Identite` ; forme d'`Identite` et de `Complement`.
  PKCE S256.
- `connexion_externe(service, identite) -> Utilisateur | Complement` : signal « un compte existe à cette adresse » et
  « e-mail non vérifié » ; `lier_service(utilisateur, service, identite)` et son refus si l'identité est déjà liée.
- Création d'un compte complété après Google ou Discord (supposée `creer_compte_externe(identite, donnees) ->
  Utilisateur`, compte confirmé, sans mot de passe).
- Le faux service local : son adresse est joignable par le navigateur, hôte et Playwright.
- `config/settings.py` : `CSRF_TRUSTED_ORIGINS = [SITE_URL]` ; cookies de session `HttpOnly`, `SameSite=Lax` (jamais
  `Strict` : le retour de Google ou Discord perdrait la session) ; cookie CSRF `SameSite=Lax`, lisible par JavaScript ;
  hors local `Secure` et noms `__Host-` ; 30 jours renouvelés par l'usage.

## Décisions

**Socle `VueCompte(APIView)`** : authentification par session DRF, `AllowAny` (`IsAuthenticated` sur `/compte/cgu`
seulement), `never_cache` sur chaque route (succès, refus, 405), `csrf_protect` appliqué à `dispatch`. DRF n'exige le
jeton que d'un visiteur **connecté** : sans cela la connexion serait forgeable.

**Corps** : lecteur borné à 10 000 octets, JSON objet seulement (modèle `contact/views._lire_corps`), jamais
`request.data` ; toute valeur attendue est une chaîne ou un booléen, sinon `invalide`. Mot de passe : 128 caractères
au plus avant tout hachage. Aucune saisie, aucun jeton, aucun code dans un journal.

**Statuts** : 422 `{ champs: Record<string, string[]> }` (corps illisible : `champs.corps`) ; 429 sans corps ; 403 du
CSRF. Jamais 401.

**Limites** (par `adresse_visiteur`, plus l'adresse saisie en minuscules quand il y en a une) :

| Famille | Fenêtre | Limite |
|---|---|---|
| `compte-creation` (création et complément) | 1 h | 60 par IP, 3 par adresse |
| `compte-oubli`, `compte-renvoi` | 1 h | 30 par IP, 3 par adresse |
| `compte-connexion` | 15 min | 100 par IP (le compte est protégé par `authentifier`) |
| `compte-jeton` (confirmation, nouveau mot de passe) | 1 h | 60 par IP |
| `compte-pseudo` | 1 min | 120 par IP (une salle partage une adresse) |

**Relais et navigateur** (contrat tenu par l'API, employé par le lot 10) : en direct, le navigateur passe par Caddy et
lit le cookie CSRF pour `X-CSRFToken` ; par le relais de Next, l'appelant transmet `Cookie`, `X-CSRFToken` et
`X-Forwarded-For` tel quel, et rend chaque `Set-Cookie`. Sans cookie CSRF (premier envoi sans JavaScript), il appelle
d'abord `GET /compte/session`, qui le pose. L'API ne lit que la dernière valeur de `X-Forwarded-For`.

**Aucune redirection ne vient du visiteur** : pas de paramètre `suite`, `next` ou `retour`. Destinations fixes et
relatives, préfixées par `/en` selon `langue` (`fr` ou `en`, sinon `fr`).

## Contraintes globales

- Test d'abord, vu en échec. Aucun mock de la base ni de l'ORM ; fabriques ou services du lot 1. Jamais de code de
  production changé pour un mauvais test (le signaler). 100 % du code modifié couvert. Ni `retry` ni attente fixe.
  Commandes par `make` (et `git`).
- `filterwarnings = error`, `mypy` strict.
- Un test d'écriture emploie `Client(enforce_csrf_checks=True)` pour le CSRF ; compteurs isolés par préfixe de cache
  (fixture dans `test_api_outils.py`) ; dates de naissance calculées depuis un « aujourd'hui » fixé.
- Tout commit qui change l'API lance `make generate` et commite les deux fichiers générés.
- Le schéma ne contient jamais le mot « mineur » (`tournois/tests/test_schema.py`) : ni nom, ni aide, ni docstring de
  vue.
- Données en `.example` ; aucune clé Google ou Discord.

## Points de revue

1. Énumération : statut, corps, en-têtes, cookies posés et travail identiques, adresse connue ou non (création, renvoi,
   oubli, connexion) ; le pseudo ne sert pas d'oracle ; la limite par adresse vaut pour toute chaîne saisie.
2. CSRF sur **chaque** écriture anonyme, origine du site acceptée derrière le proxy.
3. Fixation de session : la clé change à la connexion ; aucune session créée pour un simple visiteur.
4. Retour externe : état à usage unique lié à la session, vérificateur jamais envoyé au navigateur, identité prise de
   la session, jamais du corps ; aucune connexion à un compte existant par son adresse.
5. Aucun lien secret consommé par un `GET` ; confirmer ou changer de mot de passe ne connecte pas (un lien envoyé par
   un tiers connecterait la victime à son compte).
6. Aucune fuite de `slug` par la vérification du pseudo (joueur masqué ou non affichable).

---

### Tâche 1 : socle des vues, session et déconnexion

**Fichiers :**
- Créer : `serializers.py`, `views.py`, `urls.py`
- Test : `tests/test_api_outils.py` (aides), `tests/test_api_session.py`, `tests/test_api_schema.py`

**Interfaces :**
- Consomme : `Utilisateur.{joueur,langue,confirme_le}`, `Acceptation`, `legal.lecture.derniere_publiee("cgu")`.
- Produit : `VueCompte`, `lire_corps(request) -> dict[str, object]`, `refus(champs) -> Response` (422),
  `limiter(famille, ip, courriel="") -> bool`, `etat_session(utilisateur) -> dict` ;
  `GET /api/v1/compte/session`, `POST /api/v1/compte/deconnexion` (204, aussi sans session).

`GET /compte/session` : 200 toujours ; `{connecte: false}` ou `{connecte: true, pseudo, langue, cgu_a_accepter}` ;
appelle `get_token` (pose le cookie CSRF). `cgu_a_accepter` : une version publiée existe et aucune `Acceptation` ne la
porte. Schéma : union `SessionAnonyme | SessionConnectee` (`PolymorphicProxySerializer` sans discriminant ajouté).

- [ ] Tests : `test_un_visiteur_recoit_200_non_connecte` (aucune ligne de session créée, cookie CSRF posé) ;
  `test_la_session_d_un_connecte` (quatre clés exactes, ni e-mail ni nom) ; `test_pseudo_null_sans_joueur` ;
  `test_cgu_a_accepter_suit_la_version_publiee` (paramétré : aucune version, acceptée, nouvelle version, brouillon) ;
  `test_jamais_en_cache` (`no-store`) ; `test_la_deconnexion_exige_le_jeton_csrf` ;
  `test_la_deconnexion_ferme_la_session` ; `test_session_anonyme_et_connectee_au_schema`.
- [ ] Code, `make generate`, vert, commit.

---

### Tâche 2 : connexion, mot de passe et CGU

**Fichiers :**
- Modifier : `serializers.py`, `views.py`, `urls.py`
- Test : `tests/test_api_connexion.py`

**Interfaces :**
- Consomme : socle ; `authentifier`, `demander_mot_de_passe`, `changer_mot_de_passe`, `noyau.jetons`.
- Produit :
  - `POST /compte/connexion {courriel, mot_de_passe}` : 200 état de session après `django.contrib.auth.login` ; sinon
    422 `{champs: {connexion: ["identifiants"]}}`, même réponse pour compte inconnu, mot de passe faux, attente,
    compte suspendu.
  - `POST /compte/mot-de-passe/oubli {courriel}` : 202 `{}` toujours (adresse mal formée : 422 `invalide`).
  - `POST /compte/mot-de-passe {jeton, mot_de_passe}` : 204 ; jeton inconnu, expiré, employé ou d'un autre usage :
    422 `jeton: ["invalide"]`. Dans `transaction.atomic()` : `consommer` puis `changer_mot_de_passe` ; un mot de passe
    refusé annule la consommation. Ne connecte pas.
  - `POST /compte/cgu {version}` (connecté) : 204 ; version autre que la dernière publiée : 422
    `version: ["perimee"]` ; répété : 204, une seule acceptation.

- [ ] Tests : `test_la_connexion_change_la_cle_de_session` (session anonyme préexistante, ancienne clé morte) ;
  `test_meme_reponse_compte_inconnu_ou_mot_de_passe_faux` (statut, corps, en-têtes, cookies) ;
  `test_le_hachage_a_lieu_dans_les_deux_cas` (espion sur le hacheur, même nombre d'appels : pas de chronomètre) ;
  `test_sans_jeton_csrf_403` (paramétré sur les quatre routes) ; `test_l_origine_du_site_est_acceptee`
  (`Origin: SITE_URL`, hôte interne) ; `test_les_cookies_de_session` (`HttpOnly`, `SameSite=Lax`) ;
  `test_la_limite_suit_la_derniere_adresse_transmise` (première valeur variée, même compteur ; 429) ;
  `test_corps_trop_long_ou_non_json` ; `test_oubli_identique_et_un_courriel_seulement_si_le_compte_existe` ;
  `test_le_lien_de_mot_de_passe_sert_une_fois` ; `test_un_mot_de_passe_refuse_garde_le_lien` ;
  `test_les_autres_sessions_sont_fermees` ; `test_get_ne_consomme_rien` (405, lien toujours valable) ;
  `test_accepter_les_cgu`.
- [ ] Code, `make generate`, vert, commit.

---

### Tâche 3 : création, confirmation, renvoi et pseudo

**Fichiers :**
- Modifier : `serializers.py`, `views.py`, `urls.py`
- Test : `tests/test_api_creation.py`

**Interfaces :**
- Consomme : `creer_compte`, `confirmer`, renvoi et correction, `pseudo_disponible`, `joueur_reclamable`.
- Produit : `lire_donnees_compte(corps) -> DonneesCompte`, `refus_d_age(request) -> Response | None`,
  `marquer_refus_d_age(response)` (réemployés en tâche 5) ;
  - `POST /compte` : corps `{pseudo, courriel, mot_de_passe, date_naissance (AAAA-MM-JJ), departement, prenom, nom,
    courriel_responsable, langue, accepte, site_web}` : 202 `{}` ; 422 `champs` de `SaisieRefusee`. `site_web`
    rempli : 202, rien. `accepte` faux : `accepte: ["obligatoire"]`. Le jeton de suivi est rangé dans la session
    serveur (`compte.suivi`), jamais dans la réponse.
  - Âge : au refus d'âge minimum, cookie `fbse_refus=1` (1 h, `HttpOnly`, `Lax`, `Secure` hors local), sans donnée
    personnelle ; tant qu'il est là, création et complément rendent le même 422 sans lire la date.
  - `POST /compte/confirmation {jeton}` : 204 ; sinon 422 `jeton: ["invalide"]`. Ne connecte pas.
  - `POST /compte/confirmation/renvoi {courriel?}` : 202 `{}` toujours, avec ou sans suivi en session ; `courriel`
    présent : correction de l'adresse.
  - `GET /compte/pseudo?valeur=` : `{etat, joueur}` ; `joueur` = slug si `reclamable`, sinon `null` ; `valeur` vide ou
    de plus de 40 caractères : `indisponible`, sans requête.

- [ ] Tests : `test_creer_rend_202_et_envoie_la_confirmation` ;
  `test_adresse_deja_employee_reponse_identique` (statut, corps, en-têtes, noms des cookies) ;
  `test_le_pseudo_est_indisponible_dans_les_deux_cas` ; `test_sans_jeton_csrf_403` ; `test_champ_piege` (rien en
  base) ; `test_les_refus_par_champ` (paramétré) ; `test_moins_de_13_ans_aucune_trace` (ni compte, ni joueur, ni
  envoi, ni jeton ; cookie posé) ; `test_nouvel_essai_refuse_avec_le_cookie` ; `test_60_creations_par_heure_et_ip` ;
  `test_confirmer_une_seule_fois` ; `test_un_get_ne_confirme_pas` ; `test_un_jeton_d_un_autre_usage_est_refuse` ;
  `test_renvoi_identique_avec_ou_sans_suivi` ; `test_corriger_l_adresse` ;
  `test_pseudo_reclamable_donne_le_slug` ; `test_pseudo_d_un_joueur_non_affichable_sans_slug` (réponse égale à celle
  d'un mot réservé).
- [ ] Code, `make generate`, vert, commit.

---

### Tâche 4 : Google et Discord, départ et retour

**Fichiers :**
- Modifier : `serializers.py`, `views.py`, `urls.py`
- Test : `tests/test_api_externes.py`

**Interfaces :**
- Consomme : fournisseurs du lot 1 et leur faux service, `connexion_externe`, `lier_service`.
- Produit :
  - `GET /compte/services` : `{google: bool, discord: bool}`.
  - `GET /compte/services/{service}/aller?langue=` : 302 vers le fournisseur ; service inconnu ou sans clés : 404.
    Range dans la session `compte.externe` = `{service, etat, verificateur, langue, compte (clé si connecté), echeance
    10 min}` ; `etat` et vérificateur par `secrets.token_urlsafe(32)`, défi S256. Adresse de retour :
    `SITE_URL + chemin` ; en local, `request.build_absolute_uri` (hôte borné par `ALLOWED_HOSTS`, pour Playwright).
  - `GET /compte/services/{service}/retour` : retire `compte.externe` **avant** tout appel réseau ; compare l'état en
    temps constant ; puis 302, `Referrer-Policy: no-referrer`, vers :

| Cas | Destination |
|---|---|
| Connecté (`login`) | `/compte` |
| `Complement` (identité rangée dans `compte.complement`, 15 min) | `/creer-un-compte/complement` |
| Liaison faite (même compte qu'à l'aller) | `/compte?service=lie` |
| État absent, faux, expiré, service différent, échange en échec | `/connexion?erreur=service` |
| Refus chez le fournisseur (`error=`) | `/connexion?erreur=annule` |
| E-mail non vérifié | `/connexion?erreur=courriel-non-verifie` |
| Un compte existe à cette adresse | `/connexion?erreur=compte-existant` |
| Liaison : identité d'un autre compte | `/compte?service=deja-lie` |

- [ ] Tests (faux service, sans réseau extérieur) : `test_sans_cle_les_services_sont_absents_et_404` ;
  `test_aller_porte_etat_et_defi` (le vérificateur n'est pas dans l'adresse) ;
  `test_retour_connecte_un_compte_lie_et_change_la_session` ; `test_etat_faux_absent_ou_rejoue` (aucune connexion) ;
  `test_etat_d_un_autre_navigateur_refuse` ; `test_le_verificateur_est_presente_a_l_echange` ;
  `test_une_adresse_existante_ne_donne_pas_acces` (ni session, ni `ServiceLie`) ; `test_email_non_verifie_refuse` ;
  `test_lier_depuis_un_compte_connecte` ; `test_liaison_abandonnee_si_le_compte_a_change` ;
  `test_aucun_parametre_ne_change_la_destination` (`suite`, `next`, `redirect_uri`, `langue=//mal.example`).
- [ ] Code, `make generate`, vert, commit.

---

### Tâche 5 : compléments après Google ou Discord

**Fichiers :**
- Modifier : `serializers.py`, `views.py`, `urls.py`
- Test : `tests/test_api_externes.py`

**Interfaces :**
- Consomme : `compte.complement` (tâche 4), `lire_donnees_compte` et le refus d'âge (tâche 3).
- Produit : `POST /compte/services/complement` : corps de la création sans `courriel` ni `mot_de_passe` ; 201 état de
  session après `login` ; identité absente ou expirée : 422 `complement: ["expire"]` ; refus de saisie : 422, identité
  gardée. L'e-mail et le service viennent de la session seule ; identité retirée au succès.

- [ ] Tests : `test_completer_cree_un_compte_confirme_et_connecte` ; `test_sans_retour_prealable_expire` ;
  `test_l_email_du_corps_est_ignore` ; `test_un_complement_sert_une_fois` ;
  `test_moins_de_13_ans_par_complement_aucune_trace` ; `test_un_refus_garde_l_identite` ;
  `test_sans_jeton_csrf_403`.
- [ ] Code, `make generate`, vert, commit.

---

### Tâche 6 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] Tests ciblés : `make test-cible T="apps/api/apps/comptes apps/api/apps/tournois/tests/test_schema.py"`.
- [ ] `make coverage-diff BASE=feature/comptes` : 100 % du code modifié.
- [ ] `make generate` puis `make check-generated` ; `make migrations-check` (aucune migration attendue).
- [ ] e2e et contrôle visuel 375, 768, 1024, 1440, 1920 px : sans objet (aucune page ; parcours aux lots 11 et 16).
- [ ] Périmètre : `make devteam-perimetre LOT=7-api-connexion PLAN=docs/superpowers/plans/comptes/7-api-connexion.md BASE=origin/feature/comptes` ;
  attendu : « Périmètre OK ».
- [ ] Rapport final (`Statut: DONE|PARTIAL|BLOCKED`, commits, commandes), avec les routes et codes livrés pour les
  lots 8, 10 et 11.
