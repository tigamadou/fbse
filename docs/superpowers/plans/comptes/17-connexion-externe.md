# Comptes, connexion par Google et Discord — Plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche, tests d'abord.

**Objectif** : parler à Google et à Discord (PKCE), rattacher une identité à un compte sans jamais le prendre par son
adresse, créer un compte après compléments, et un faux service local pour le développement et les tests.

**Architecture** : `apps/comptes/externe/` : `client.py` (sans état), `liaison.py` (règles, seule écriture de
`ServiceLie`), `faux.py` (vues Django simples). **L'état, le vérificateur et le complément en session sont au lot 7**,
avec les routes `aller`, `retour`, `complement` ; ce lot ne monte que les routes du faux service.

**Stack** : Django 6.1, Authlib, requests, pytest (`live_server`).

**Spec** : `docs/superpowers/specs/2026-12-28-5a-comptes.md` (§ 3, 5, 13, 16 « Organisation du travail » ; elle fait
autorité). Mission `comptes`, lot `17-connexion-externe` sur 17.

## Exécution

- **Mission** : `comptes` · **Issue** : à compléter au lancement
- **Branche** : `feature/comptes-17-connexion-externe` · **Base** : `feature/comptes` · **Profil** : api
- **Dépendances** (à fusionner avant) : `1-comptes`.
- `make` dans le worktree du lot. Un commit par tâche, Conventional Commits en français, une ligne, sans numéro d'issue
  ni trailer, jamais de mention de co-auteur IA ; ni `--force` ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Faux service local
- [ ] **Tâche 2** Client : autorisation PKCE et lecture de l'identité
- [ ] **Tâche 3** Connexion, liaison et compléments
- [ ] **Tâche 4** Vérification du lot

> Reprise : (vide)

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Né de la scission du lot 1. Le lot 7 l'attend.

## Fichiers du lot (exclusifs)

- `apps/api/apps/comptes/externe/**` [nouveau] (tests dans `externe/tests/`)
- `apps/api/apps/comptes/urls.py` [nouveau] (routes du faux service seules ; le lot 7 y ajoute les siennes)
- `docs/superpowers/plans/comptes/17-connexion-externe.md` (ce plan : Avancement)

## Fichiers en lecture seule

Le reste de `apps/api/apps/comptes/**` (lot 1), `apps/api/config/**`, `apps/api/pyproject.toml`, `uv.lock`,
`compose*.yml`, `.env.example`, `docker/**`, `apps/web/**`. Besoin d'y toucher → **s'arrêter et le signaler**.

## À vérifier au lancement

- `settings.SERVICES_EXTERNES[service]` (`id`, `secret`, `autorisation`, `jeton`, `profil`), `SERVICES_EXTERNES_FAUX`.
- `comptes.models.ServiceLie(utilisateur, service, identifiant)` et ses deux unicités ; `Utilisateur.suspendu_le`.
- `comptes.services.creer_compte_verifie(donnees: DonneesCompte, courriel)`, `controler_courriel`, `SaisieRefusee`,
  `CompteExistant` (dans `comptes.erreurs`).
- `comptes.tests.fabriques`.
- Authlib : transport `http` accepté vers le faux service ; avertissement à l'import sous `filterwarnings = error`.

## Contraintes globales

- Test vu en échec d'abord. Aucun mock de la base, de l'ORM ni du réseau : le faux service répond vraiment. 100 % du
  code modifié couvert. Ni `retry` ni attente fixe.
- **Jamais les vrais fournisseurs** en test ; aucune clé dans le dépôt. Ni adresse, code, jeton ni identifiant dans les
  journaux. `mypy` strict, `ruff` (`S`). Commandes par `make` et `git`.

## Points de revue

1. **Prise de compte** : une adresse connue n'ouvre et ne lie rien ; identité = (service, identifiant).
2. **Adresse non vérifiée** : refusée partout, liaison comprise.
3. **PKCE** S256 réellement vérifié ; le vérificateur ne part qu'à l'échange.
4. **Données** : identifiant, adresse, « vérifiée » ; rien d'autre lu, gardé ou demandé.
5. **Faux service** : 404 hors local ; jamais de redirection vers un autre site.
6. **Concurrence** : deux liaisons de la même identité ; adresse prise pendant les compléments.
7. **Panne** du fournisseur (lenteur, 500, réponse sans champ) : refus propre.

Aucune interface du site : ni e2e ni contrôle visuel (lot 11).

---

### Tâche 1 : faux service local

**Fichiers :** créer `externe/{__init__,faux}.py`, `comptes/urls.py`, `externe/tests/{__init__,test_faux}.py`.

**Interfaces — Produit :** sous `/api/v1/compte/faux-service/<service>/` (`google` ou `discord`), vues simples hors
schéma, `csrf_exempt`, `never_cache`, 404 si `SERVICES_EXTERNES_FAUX` est faux :
- `GET autoriser` : page HTML avec libellés (pour Playwright) « Identifiant », « Adresse », « Adresse vérifiée »
  (cochée), boutons « Autoriser » et « Refuser » ; refuse (400) sans `state` ni `code_challenge` S256.
- `POST autoriser` : 302 vers `redirect_uri` avec `code` et `state`, ou `error=access_denied`. `redirect_uri` admis :
  chemin exact `/api/v1/compte/services/<service>/retour`, sur l'origine de `SITE_URL` ou celle de la requête
  (`localhost` pour l'hôte, `proxy` pour Playwright).
- `POST jeton` : vérifie code (signé, 5 min), client, `redirect_uri` et `code_verifier` ; rend un jeton signé.
- `GET profil` : au format du service (`sub, email, email_verified` ; `id, email, verified`).

- [ ] Tests : parcours GET puis POST ; refus ; vérificateur faux ou absent ; code expiré ; autre service ; redirection
  étrangère, `//hôte` et autre chemin refusés ; réglage faux : 404 partout.
- [ ] Implémenter ; commit `feat(comptes): faux service de connexion pour le local`.

### Tâche 2 : client

**Fichiers :** créer `externe/{client,erreurs}.py`, `externe/tests/{conftest,test_client}.py`.

**Consomme :** tâche 1, réglages du lot 1. **Produit** (noms attendus par le lot 7) :

```python
@dataclass(frozen=True) class Identite: service: str; identifiant: str; courriel: str; courriel_verifie: bool
def services_configures() -> dict[str, bool]                 # {"google": …, "discord": …} : id et secret présents
def adresse_autorisation(service: str, redirection: str, etat: str, defi: str) -> str
def defi_pkce(verificateur: str) -> str                      # S256
def echanger(service: str, code: str, redirection: str, verificateur: str) -> Identite
class ServiceInconnu(Exception) ; class EchangeRefuse(Exception)
```

- Authlib `OAuth2Session` ; portées exactes `openid email` (Google), `identify email` (Discord) ; identité lue à
  `profil` (aucun jeton d'identité à décoder) ; jeton d'accès jeté. Délai 5 s. Toute panne ou réponse incomplète :
  `EchangeRefuse`, sans recopier la réponse.
- Service inconnu ou sans clés : `ServiceInconnu` (404 au lot 7 ; bouton absent).
- L'adresse d'autorisation reste relative avec le faux service.

- [ ] Tests (`live_server`, adresses `jeton` et `profil` pointées dessus) : sans clés, deux `False` et
  `ServiceInconnu` ; un seul configuré ; adresse portant état, défi, portées, sans vérificateur ni secret ; échange
  des deux services ; mauvais vérificateur, code faux, serveur injoignable, champ absent : `EchangeRefuse` ; rien
  d'autre que l'identité dans le résultat.
- [ ] Implémenter ; commit `feat(comptes): client Google et Discord avec PKCE`.

### Tâche 3 : connexion, liaison et compléments

**Fichiers :** créer `externe/liaison.py`, `externe/tests/test_liaison.py`.

**Consomme :** tâche 2, lot 1. **Produit :**

```python
@dataclass(frozen=True) class Complement: service: str; identifiant: str; courriel: str   # sérialisable (asdict)
def connexion_externe(service: str, identite: Identite) -> Utilisateur | Complement
def lier_service(utilisateur, service: str, identite: Identite) -> None
def delier_service(utilisateur, service: str) -> None
def creer_compte_externe(identite: Complement, donnees: DonneesCompte) -> Utilisateur
class CourrielNonVerifie(Exception) ; class DejaLie(Exception)          # CompteExistant vient du lot 1
```

- `connexion_externe` : non vérifiée → `CourrielNonVerifie` ; (service, identifiant) connu → ce compte, quelle que soit
  l'adresse reçue ; suspendu ou inactif → `EchangeRefuse` ; adresse (normalisée par `controler_courriel`, sans casse)
  d'un compte, confirmé ou non → `CompteExistant`, **rien n'est écrit** ; sinon `Complement`.
- `lier_service` (utilisateur connecté, que le lot 7 compare à celui de l'aller) : adresse vérifiée exigée ; identité
  liée à un autre compte, ou autre identité du même service déjà liée → `DejaLie` ; répété : sans effet ; les
  contraintes tranchent la concurrence.
- `delier_service` : refuse (`SaisieRefusee`) de retirer le seul moyen de connexion (ni mot de passe, ni autre
  service).
- `creer_compte_externe` : en une transaction, `creer_compte_verifie(donnees, identite.courriel)` (âge, pseudo,
  acceptations, `compte_confirme`, `CompteExistant`) puis `ServiceLie` ; le courriel et le mot de passe de `donnees`
  sont ignorés.

- [ ] Tests : première venue → `Complement`, aucune ligne ; retour d'un lié, adresse changée chez le fournisseur ;
  `test_adresse_d_un_compte_existant_ne_donne_aucun_acces` (confirmé, non confirmé, casse, les deux services) ; non
  vérifiée ; suspendu ; liaison prise, répétée, simultanée ; dernier moyen gardé ; compte créé confirmé, sans mot de
  passe, lié ; moins de 13 ans : aucune trace ; adresse prise entre-temps : ni compte ni liaison.
- [ ] Implémenter ; commit `feat(comptes): rattache Google et Discord sans prise de compte`.

---

### Tâche 4 : vérification du lot

**Fichiers :** aucun nouveau.

- [ ] `make lint`, `make typecheck` ; `make test-cible T=apps/api/apps/comptes`.
- [ ] `make coverage-diff BASE=feature/comptes` : 100 %. `make check-generated` (schéma inchangé),
  `make migrations-check` (aucune). e2e : sans objet (lot 11).
- [ ] `make devteam-perimetre LOT=17-connexion-externe PLAN=docs/superpowers/plans/comptes/17-connexion-externe.md BASE=origin/feature/comptes` :
  « Périmètre OK ».
- [ ] Critère du § 13 : Google ou Discord avec l'adresse d'un compte existant n'y donne pas accès.
- [ ] Rapport final (`Statut: DONE|PARTIAL|BLOCKED`, commits, commandes), avec les signatures livrées pour le lot 7.
