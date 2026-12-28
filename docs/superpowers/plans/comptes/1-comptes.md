# Comptes, socle — Plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche, tests d'abord, cases `- [ ]`.

**Objectif** : services et e-mails du § 5 : compte, profil caché à la création, confirmation, connexion, sessions, mot
de passe, pseudo, âges, acceptations, limites d'abus ; le socle technique de Google et Discord (lot 17).

**Architecture** : `noyau/{jetons,limites}.py` génériques ; `comptes` porte modèles et services (seule porte
d'écriture). Aucune route (lot 7). `comptes` n'importe ni `accords` ni
`reclamations` : ils écoutent ses signaux.

**Stack** : Django 6.1, PostgreSQL 18, Redis, Celery, pytest ; ajouts `argon2-cffi`, `authlib`, `requests`.

**Spec** : `docs/superpowers/specs/2026-12-28-5a-comptes.md` (§ 5, 6, 9, 16 « Organisation du travail » ; elle fait
autorité). Mission `comptes`, lot `1-comptes` sur 17.

## Exécution

- **Mission** : `comptes` · **Issue** : à compléter au lancement
- **Branche** : `feature/comptes-1-comptes` · **Base** : `feature/comptes` · **Profil** : api
- **Dépendances** (à fusionner avant) : aucune.
- `make` dans le worktree du lot. Un commit par tâche, Conventional Commits en français, une ligne, sans numéro d'issue
  ni trailer, jamais de mention de co-auteur IA ; ni `--force` ni `--no-verify`.

**Préalable au lancement** : l'accord du porteur pour modifier `compose.apps.yml` et créer `.env.example` (actions à
risque) ; sans lui la tâche 1 s'arrête, `etat:bloque`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Dépendances et réglages
- [ ] **Tâche 2** Jetons à usage unique et limites
- [ ] **Tâche 3** Modèles, migration, sessions
- [ ] **Tâche 4** Âge, pseudo, contrôle de saisie
- [ ] **Tâche 5** Création, confirmation et leurs e-mails
- [ ] **Tâche 6** Connexion, mot de passe, changements de compte
- [ ] **Tâche 7** Vérification du lot

> Reprise : (vide)

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- `compte_supprime.send(sender=Utilisateur, utilisateur=…)` part **avant** tout effacement, dans la même transaction : chaque app y retire ses propres données.
- Google, Discord et le faux service vont au lot 17 ; ce lot pose les dépendances, `settings.py`, `compose*.yml` et `.env.example` dont il a besoin.
- `Utilisateur.courriel_responsable` garde l'adresse du responsable entre la création et la confirmation ; il est vidé quand l'accord prend le relais (lot 2).
- `creer_compte` rend un jeton de suivi de même forme que l'adresse existe ou non, et retient le pseudo dans les deux cas. `renvoyer_confirmation(suivi)`, `confirmer_compte(utilisateur)` et l'acceptation d'une version précise des CGU entrent au contrat.
- `utilisateur_du_suivi(suivi) -> Utilisateur | None` : rend le compte créé, `None` si l'adresse existait ; la 5b s'en sert, sans jamais le montrer.
- Un compte non confirmé ne se connecte pas. Le pseudo accepte les lettres latines, accents compris.

## Fichiers du lot (exclusifs)

- `apps/api/apps/comptes/**`
- `apps/api/apps/noyau/limites.py` [nouveau]
- `apps/api/apps/noyau/jetons.py` [nouveau]
- `apps/api/apps/noyau/tests/test_limites.py` [nouveau]
- `apps/api/apps/noyau/tests/test_jetons.py` [nouveau]
- `apps/api/apps/noyau/models.py` [nouveau] (ajout au § 16 : table des empreintes)
- `apps/api/apps/noyau/migrations/0002_jeton.py` [nouveau] (ajout au § 16)
- `apps/api/config/settings.py`
- `apps/api/pyproject.toml`
- `apps/api/uv.lock`
- `compose*.yml`
- `make/standard.mk` (cible `verrou-api` seule)
- `.env.example` [nouveau]
- `docs/superpowers/plans/comptes/1-comptes.md` (ce plan : Avancement)

## Fichiers en lecture seule

`apps/api/apps/{joueurs,contact,courriel,legal,federation,liens,selections}/**`, `Makefile`, `make/devteam*.mk`, `docker/**`,
`apps/web/**`. Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## À vérifier au lancement

- `enregistrer_joueur(DonneesJoueur(…), joueur)` après la 4c (champs ajoutés ?).
- Dernière migration de `joueurs` (dépendance de `comptes/0002`).
- `on_delete` des clés vers `Joueur` de `inscriptions`, `matchs`, `classements`.
- `legal.lecture.derniere_publiee(document)`, `Version.numero`.

## Contraintes globales

- Test vu en échec d'abord. Aucun mock de la base ni de l'ORM ; fabriques. Ne jamais plier le code à un mauvais test.
  100 % du code modifié couvert. Ni `retry` ni `sleep` (le temps se passe en paramètre ou se recule en base).
- `filterwarnings = error` : un avertissement à l'import d'`authlib` se filtre étroitement, avec sa raison.
- Aucune clé ni donnée réelle. Ni adresse, IP, jeton, date de naissance ni pseudo dans les journaux ou les clés Redis.
- `mypy` strict, `ruff` (`S`).

## Points de revue

1. **Énumération** par le retour, la durée, le pseudo ou la correction d'adresse.
2. **Mineurs** : rien de public, aucun nom avant 18 ans ; sous 13 ans, aucune trace.
3. **Concurrence** : même adresse, même pseudo, double consommation, rafale de mots de passe.
4. **Prise de compte** : un compte non confirmé ne se connecte pas ; une adresse prise ne livre aucun accès.
5. **Liens secrets** : empreinte seule en base ; un mot de passe refusé ne brûle pas le lien.
6. **Redis en panne** : frein par compte en base ; les limites par IP laissent passer, avec un avertissement.
7. **Inactivité** : `derniere_connexion` avance au renouvellement de session.
8. **Migration** réversible (les tests de migration de `joueurs` la défont).
9. **Faux service** impossible hors local ; cookies `Secure` et `__Host-` hors local.

Aucune interface : ni e2e ni contrôle visuel.

---

### Tâche 1 : dépendances et réglages

**Fichiers :** `make/standard.mk`, `pyproject.toml`, `uv.lock`, `config/settings.py`, `compose.apps.yml`,
`.env.example` (non ignoré par git) ; créer `comptes/mots_de_passe.py`, `comptes/tests/test_reglages.py`.

**Interfaces — Produit :**
- `make verrou-api` : `@$(API) uv lock` (aucune cible ne réécrit `uv.lock`, et `make build` fait `--frozen`).
- Dépendances `argon2-cffi`, `authlib`, `requests` (les deux dernières pour le lot 17).
- `PASSWORD_HASHERS` : Argon2 puis PBKDF2. Validateurs : longueur 10, courants, `SansPseudoNiAdresse` ; retirer
  « numérique » et « similarité ».
- Cookies (décrits par le lot 7) : session 30 jours, `HttpOnly`, `SameSite=Lax` ; CSRF `Lax`, lisible par
  JavaScript ; hors local `Secure`, noms `__Host-sessionid` et `__Host-csrftoken` (en local `sessionid`, `csrftoken`).
- `CSRF_TRUSTED_ORIGINS = [SITE_URL]` ; `SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")` (Caddy écrase
  l'en-tête reçu).
- `SERVICES_EXTERNES[service]` : `id`, `secret`, `autorisation`, `jeton`, `profil` ; adresses réelles de Google et
  Discord, clés `GOOGLE_CLIENT_ID/SECRET`, `DISCORD_CLIENT_ID/SECRET` vides par défaut.
- `SERVICES_EXTERNES_FAUX = LOCAL and env == "1"` (compose : `1` par défaut, `0` possible). Vrai : il remplace les deux
  configurations (`id` et `secret` factices ; `autorisation` **relative**
  `/api/v1/compte/faux-service/<service>/autoriser`, suivie par tout navigateur, hôte ou Playwright ; `jeton` et
  `profil` sur `http://127.0.0.1:8000/api/v1/compte/faux-service/<service>/…`).
- `compose.apps.yml` passe les quatre clés (`${…:-}`) et le réglage du faux ; `.env.example` les liste, vides.

- [ ] Tests : 9 caractères refusés ; 10 chiffres non courants acceptés ; courant refusé ; contenant le pseudo ou la
  partie locale refusé ; Argon2 ; faux impossible hors local ; réglages hors local (cookies, en-tête TLS) ; sans clés,
  `id` vides.
- [ ] Cible, dépendances, `make verrou-api`, `make build`, réglages ; tout vert.
- [ ] Commit `build(comptes): dépendances, cible de verrouillage et réglages des comptes`.

### Tâche 2 : jetons à usage unique et limites

**Fichiers :** créer `noyau/{models,jetons,limites}.py`, `noyau/migrations/0002_jeton.py`, les deux tests.

```python
# Jeton(usage, cible, empreinte SHA-256 unique, expire_le)
def creer(usage: str, cible: str, duree: timedelta) -> str        # token_urlsafe(32) ; ne révoque rien
def lire(usage: str, jeton: str) -> str | None                    # sans consommer
def consommer(usage: str, jeton: str) -> str | None               # sous verrou, une seule fois
def revoquer(usage: str, cible: str) -> None
def purger(maintenant: datetime | None = None) -> int
def visiteur(ip: str) -> str                                      # limites.py : /64 en IPv6, « inconnue »
def prendre(famille: str, cles: Mapping[str, int], duree: int) -> bool   # tout ou rien ; True si Redis tombe
```

- [ ] Tests : empreinte seule en base ; consommé une fois ; deux consommations simultanées, une seule ; expiré ou autre
  usage refusé ; révocation ciblée ; limites : ceux de `contact/tests/test_limites.py` transposés.
- [ ] Implémenter (copie de `contact/limites`, sans le modifier) ; `make migrations-check`.
- [ ] Commit `feat(noyau): jetons à usage unique et limites d'abus`.

### Tâche 3 : modèles, migration, sessions

**Fichiers :** `comptes/models.py`, `config/settings.py` ; créer `migrations/0002_…`, `sessions.py`, `middleware.py`,
`tests/{fabriques,conftest}.py`,
`tests/{test_migration,test_sessions}.py` ; adapter `test_modele.py`.

**Interfaces — Produit :**
- `Utilisateur` : `date_naissance` null, `langue`, `confirme_le` null, `joueur` OneToOne null `PROTECT`
  (`related_name="compte"`), `courriel_en_attente`, `courriel_responsable` (vide par défaut), `rappels` (True), `suspendu_le` null, `derniere_connexion` null
  (`last_login` renommée, récepteur `update_last_login` remplacé). `create_user` inchangé.
- `Acceptation(utilisateur, document, version, le)`, unique des trois premiers.
- `ServiceLie(utilisateur, service, identifiant)` : uniques `(service, identifiant)` et `(utilisateur, service)`.
- `ReglagesAge(minimum=13, accord=18)` : une ligne, contraintes `>= 13` et `>= 18`.
- `ReservationPseudo(cle unique, utilisateur OneToOne null, expire_le null, change_le null)`.
- `DemandeCompte(utilisateur null, reservation, mot_de_passe haché, date_naissance, departement, langue, prenom, nom,
  courriel_responsable, cree_le)` : ce qui attend la confirmation.
- `EchecConnexion(empreinte unique, nombre, depuis, bloque_jusqu_a null)`.
- `sessions.Session(AbstractBaseSession)` + `utilisateur`, `cree_le`, `vue_le`, `navigateur` ; `SessionStore`
  (`SESSION_ENGINE`), qui lit l'utilisateur dans la session : `django.contrib.auth.login` suffit.
- `middleware.RenouvellementSession` (après l'authentification, seulement si le cookie de session est présent) : une
  fois par jour au plus, prolonge la session et avance `vue_le` et `derniere_connexion` ; aucun appel à faire par les
  vues.

- [ ] Tests : contraintes par insertion directe ; comptes existants confirmés ; migration aller-retour ; session liée à
  l'utilisateur ; le lendemain, une requête prolonge et avance la dernière connexion ; sans cookie, aucune lecture.
- [ ] Implémenter (`confirme_le = cree_le`, inverse vide) ; `make migrations-check` ; tests de `joueurs` verts.
- [ ] Commit `feat(comptes): modèles des comptes et sessions révocables`.

### Tâche 4 : âge, pseudo, contrôle de saisie

**Fichiers :** créer `comptes/{erreurs,age,pseudo,validation}.py` et `tests/{test_age,test_pseudo,test_validation}.py`.

```python
class SaisieRefusee(ValueError): champs: dict[str, str]   # obligatoire, invalide, trop_court, trop_long,
                                                          # indisponible, age_minimum, commun, identique
def age(utilisateur, le: date | None = None) -> int | None          # heure du Bénin
def age_depuis(naissance: date, le: date) -> int
def reglages_age() -> ReglagesAge                                   # défauts sans ligne
def cle_pseudo(pseudo: str) -> str      # NFKD sans accents, casefold, sans espace « _ - . »
def pseudo_disponible(pseudo: str) -> Literal["disponible", "indisponible", "reclamable"]
def joueur_reclamable(pseudo: str) -> Joueur | None                 # affichable et sans compte
def controler_courriel(valeur: object) -> str                       # règles de contact/validation._courriel
```

- Pseudo : NFC, rogné, espaces réduits, 3 à 20 ; lettres **latines**, chiffres, espace, `_ - .`. Réservés (contient
  `fbse` ; `admin`, `administrateur`, `moderateur`, `federation`, `support`, `officiel`) et interdits (liste courte,
  par mot entier) : `indisponible`.
- Comparé à **tous** les `Joueur` (`pseudo__unaccent__iexact`) et aux réservations non expirées (`cle_pseudo`).

- [ ] Tests : veille et jour même à 13 et 18 ans ; né un 29 février (28/02 : non ; 01/03 : oui ; 29/02 bissextile :
  oui) ; bascule à minuit au Bénin ; pris, réservé, interdit, joueur retenu : même `indisponible` ; `reclamable`
  seulement si affichable sans compte ; casse, accents, séparateurs ; cyrillique refusé ; « Scunthorpe » accepté.
- [ ] Commit `feat(comptes): âge, pseudo et contrôle de saisie`.

### Tâche 5 : création, confirmation et leurs e-mails

**Fichiers :** créer `comptes/{services,signaux,courriels}.py`,
`tests/{test_creation,test_confirmation,test_courriels}.py`.

**Consomme :** tâches 2 à 4, `enregistrer_joueur`, `envoyer_courriel`, `derniere_publiee`.

```python
@dataclass(frozen=True, kw_only=True)
class DonneesCompte: courriel, mot_de_passe, pseudo, date_naissance, departement, langue,
                     prenom="", nom="", courriel_responsable="", accepte: bool
def creer_compte(donnees) -> str                       # jeton « suivi », que l'adresse existe ou non
def creer_compte_verifie(donnees, courriel) -> Utilisateur   # lot 17 : confirmé, sans mot de passe ; CompteExistant
def renvoyer_confirmation(suivi: str) -> None
def changer_courriel_en_attente(suivi: str, courriel: str) -> None
def confirmer(jeton: str) -> Utilisateur | None
def confirmer_compte(utilisateur) -> None              # sans jeton (lots 6 et 5b) ; sans effet si déjà confirmé
def effacer_courriel_responsable(utilisateur) -> None  # appelé par `accords` quand l'accord prend le relais
def expirer_demandes(maintenant: datetime | None = None) -> int        # 7 jours
# signaux : compte_confirme(utilisateur), compte_supprime(utilisateur), pseudo_change(utilisateur, joueur)
```

Aucune limite par IP ici : le lot 7 les prend dans ses vues.

`creer_compte`, en une transaction :
1. Tout contrôler sans lire l'adresse, âge d'abord ; sous 18 ans, responsable obligatoire et différent, noms ignorés ;
   majeur : noms obligatoires.
2. Réserver le pseudo (unicité violée → `indisponible`), hacher **une fois**, créer la `DemandeCompte`
   (`suivi = jetons.creer("suivi", demande, 7 j)`).
3. Adresse libre : point de sauvegarde créant joueur (`mineur=True`, `masque=False`, sans nom), utilisateur et
   `Acceptation` (versions publiées lues en base), `courriel_responsable` si mineur ; e-mail de confirmation (24 h, ancien jeton révoqué).
   `IntegrityError` sur l'adresse (deux contraintes) → cas 4. Adresse de joueur prise au même instant : 5 essais.
4. Adresse prise : réservation et demande sans utilisateur, expirant à 7 jours ; e-mail « vous avez déjà un compte »
   avec le lien « mot de passe oublié ».

Renvoi sans utilisateur : de nouveau « déjà un compte ». Correction d'adresse : compte non confirmé, on la change (si
prise, « déjà un compte » à celle-ci, rien d'autre) ; sans utilisateur, **le compte est créé** à la nouvelle adresse,
sinon la différence révélerait l'existence. Jeton inconnu : rien.

`confirmer` consomme puis appelle `confirmer_compte` : pose `confirme_le`, majeur : `mineur=False` et noms sur le
joueur ; émet `compte_confirme` dans la transaction ; supprime la demande. `expirer_demandes` : efface compte non confirmé, joueur (gardé si une clé le
protège) et réservation ; émet `compte_supprime`.

E-mails `fr`/`en`, texte et HTML (pseudo échappé), non persistants (le texte à lien ne reste pas en base) ; liens
`SITE_URL[/en]/confirmer/<jeton>`, `/mot-de-passe-oublie`. Ni mot de passe, ni date, ni nom.

- [ ] Tests : adresse connue ou non : même retour, un hachage (hacheur compteur), un e-mail ; pseudo pris et correction
  identique dans les deux cas ; moins de 13 ans : aucune ligne ni e-mail ; non confirmé absent d'`affichables()` ;
  majeur confirmé affichable ; mineur retenu sans nom ; double confirmation et lien expiré ; même adresse et même pseudo
  en concurrence (`joueurs/tests/concurrence.avant_insertion`) ; expiration à 7 jours, pas la veille ; dernière CGU ;
  `confirmer_compte` deux fois, un seul signal ; `courriel_responsable` présent au signal, vidé sur demande.
- [ ] Implémenter. Commit `feat(comptes): création et confirmation d'un compte`.

### Tâche 6 : connexion, mot de passe, changements de compte

**Fichiers :** `services.py`, `courriels.py` ; créer `connexion.py` (compteur d'échecs), `tasks.py`,
`tests/{test_connexion,test_mot_de_passe,test_profil}.py`.

```python
def authentifier(courriel, mot_de_passe, ip) -> Utilisateur | None
def demander_mot_de_passe(courriel: str) -> None            # publie une tâche, aucune requête SQL
def changer_mot_de_passe(utilisateur, nouveau, *, session: str | None = None) -> None
def demander_changement_courriel(utilisateur, courriel) -> None     # courriel_en_attente, ancienne prévenue
def confirmer_courriel(jeton) -> Utilisateur | None
def changer_pseudo(utilisateur, pseudo) -> None ; def pseudo_modifiable_le(utilisateur) -> date | None
def suivre_joueur(utilisateur) -> None          # réservation réalignée après un rattachement (lot 3)
def cgu_a_accepter(utilisateur) -> bool ; def accepter_cgu(utilisateur, version: str) -> None
def suspendre(utilisateur) -> None
def sessions_ouvertes(utilisateur) -> list[SessionOuverte]     # identifiant opaque, ouverte_le, vue_le, navigateur
def fermer_session(utilisateur, identifiant: str) -> bool ; def fermer_sessions(utilisateur, *, sauf=None) -> None
```

- `authentifier` : `None` pour adresse inconnue, mot de passe faux, non confirmé, suspendu, inactif, attente ou limite ;
  toujours un hachage. Essai compté **avant** vérification, sous verrou d'`EchecConnexion` (relâché avant le hachage),
  adresse connue ou non ; succès : zéro. Au 10e échec en 15 min : attente 1 min, doublée, 1 h au plus, et une alerte par
  fenêtre si le compte existe.
- Mot de passe oublié : la tâche crée le jeton d'usage `mot-de-passe`, cible la clé du compte, 1 h, précédent
  révoqué. Le lot 7 le consomme et appelle `changer_mot_de_passe` dans une même transaction : un refus n'entame rien.
- `changer_mot_de_passe` : contrôle, confirme un compte non confirmé (`confirmer_compte`), ferme les sessions sauf
  `session`, lève l'attente ; ouvert aux comptes sans mot de passe. La vue connectée appelle
  `update_session_auth_hash`.
- `authentifier` : `ip` fait partie du contrat ; la limite par IP est au lot 7.
- `accepter_cgu` : la dernière version publiée seulement (sinon `SaisieRefusee({"version": "perimee"})`), idempotent.
  `Acceptation.version` = `Version.numero`.
- `identifiant` de session : empreinte de la clé, jamais la clé.
- `changer_pseudo` : 90 jours, réservation et joueur verrouillés, réécrit par `enregistrer_joueur` avec toutes ses
  données ; adresse et QR inchangés ; émet `pseudo_change`.

- [ ] Tests : même retour et même nombre de hachages ; non confirmé refusé ; `django_assert_num_queries(0)` à la
  demande de mot de passe ; attente levée avec le temps, une alerte, rafale bornée, frein tenu sans Redis ; jeton
  précédent révoqué ; changer le mot de passe d'un non confirmé le confirme ; autres sessions fermées, jamais celle d'un
  autre compte ; 90 jours la veille et le jour même, jeux conservés ; nouvelle adresse déjà prise : même retour,
  `email` inchangé ; version de CGU périmée refusée.
- [ ] Implémenter. Commit `feat(comptes): connexion, mot de passe et changements de compte`.

### Tâche 7 : vérification du lot

**Fichiers :** aucun nouveau.

- [ ] `make build`, `make lint`, `make typecheck` verts.
- [ ] `make test-cible T="apps/api/apps/comptes apps/api/apps/noyau"`, puis `T=.` (réglages partagés).
- [ ] `make coverage-diff BASE=feature/comptes` : 100 %. `make check-generated`, `make migrations-check`. e2e : sans objet.
- [ ] `make devteam-perimetre LOT=1-comptes PLAN=docs/superpowers/plans/comptes/1-comptes.md BASE=origin/feature/comptes` :
  « Périmètre OK ».
- [ ] Critères du § 13 (côté services) : âges, réponses identiques, liens à usage unique.
- [ ] Rapport final (`Statut: DONE|PARTIAL|BLOCKED`, commits, commandes), à signaler :
  - lot 2 : appeler `effacer_courriel_responsable` après `demander` ; le lien court `j` reprend le pseudo ;
  - lot 4 : planifier `expirer_demandes`, `jetons.purger`, purge des sessions et `EchecConnexion` ;
  - lot 7 : `csrf_protect` aussi pour les visiteurs, champ piège, limites par IP, cookie des moins de 13 ans.
