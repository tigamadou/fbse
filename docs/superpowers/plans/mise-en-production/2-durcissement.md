# Durcissement : en-têtes, secours, débit, journaux — plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche, tests d'abord.

**Objectif** : en-têtes et politique de contenu stricts, secours en deux langues, limite sur les QR et affiches, adresse
du visiteur infalsifiable, ni jeton, ni terme, ni valeur de la base dans un journal.

**Architecture** : routes écrites en regard dans `docker/Caddyfile` (local) et `docker/prod/routes.caddy` (production et
essai, cuit dans l'image du lot 1), éprouvées par le même banc. CSP posée par le proxy de Next avec un **nonce** par
requête : les pages sont déjà `force-dynamic`, aucun HTML en cache. Django masque chaque ligne à sa création.

**Stack** : Caddy 2.11, Next.js 16, Django 6.1, pytest, Vitest, Playwright, bash, Docker.

**Spec** : `docs/superpowers/specs/2026-12-28-8-mise-en-production.md` (§ 4, § 5, § 7, § 8 ; § 16 « Organisation du
travail » fait autorité). Plan de la mission `mise-en-production`, lot 2-durcissement, 2e de 10 lots.

## Exécution

- **Mission** : `mise-en-production` · **Issue** : à compléter au lancement
- **Branche** : `feature/mise-en-production-2-durcissement` · **Base** : `feature/mise-en-production` · **Profil** : complet
- **Dépendances** (à fusionner avant) : `1-images`.
- Commandes `make` dans le worktree du lot ; un commit par tâche, une ligne, sans trailer ; ni `--force` ni
  `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Banc d'essai, adresse du visiteur, en-têtes · `feature/mise-en-production-2-durcissement`
- [ ] **Tâche 2** Pages de secours et erreur 500
- [ ] **Tâche 3** Journaux sans jeton, terme, e-mail ni valeur de la base
- [ ] **Tâche 4** Limite de débit des QR et des affiches
- [ ] **Tâche 5** Politique de contenu avec nonce
- [ ] **Tâche 6** Preuves dans le navigateur et sur la pile de production
- [ ] **Tâche 7** Vérification du lot

> Reprise : (vide)

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Domaine local en `.test`, `CADDY_TLS=interne` : aucune autorité de certification réelle n'est contactée.
- Mailpit : présent dans `compose.essai.yml` seulement, derrière le mot de passe de la pile d'essai ; jamais en production. Aucun e-mail ne sort de l'essai.
- Fichiers de production : `docker/prod/Caddyfile*` et `docker/prod/routes.caddy`. Sur l'essai, le visiteur passe par deux proxys : adresse juste dans les deux cas.
- Débit : `/qr`, `/affiche` et `/api/v1/affiches/…`. Filtre des journaux : un seul par champ, `Referer`, jetons (5a) et terme cherché (7a) compris.
- Une erreur de base journalisée par Django ne recopie jamais la valeur.

## Fichiers du lot (exclusifs)

- `docker/Caddyfile*`
- `docker/prod/Caddyfile*` (**ajout au § 16**)
- `docker/prod/routes.caddy` (**ajout au § 16**)
- `docker/secours/**` (prévu au § 16 ; rien n'y est créé : les pages sont écrites dans les fichiers Caddy)
- `apps/api/apps/noyau/**`
- `apps/web/src/proxy*.ts`
- `apps/web/src/app/qr/**`
- `apps/web/src/app/affiche/**`
- `apps/web/src/app/global-error*`
- `tests/**`
- `apps/web/e2e/tests/securite.spec.ts` [nouveau]
- `make/securite.mk` [nouveau] (**ajout au § 16** : sans cible, rien ne lance `tests/**`)
- `docs/superpowers/plans/mise-en-production/2-durcissement.md` (ce plan : Avancement)

## Fichiers en lecture seule

Tout le reste, dont `apps/api/config/**`, `apps/web/next.config.ts`, `compose*.yml`, `docker/prod/*.Dockerfile`,
`Makefile`, `.env*`, `.github/**`, `scripts/**`. Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## À vérifier au lancement

Un nom différent s'adapte ; une capacité absente arrête la tâche.

- Lot 1 : `docker/prod/{Caddyfile,Caddyfile.essai,routes.caddy}`, les deux premiers important le troisième ;
  `{$DOMAINE}`, `{$ESSAI_DOMAINE}` relayé à `essai-proxy:8080`, `CADDY_TLS=interne` (nom en `.test`), ports 8080 / 8443,
  santé 8081, `basic_auth` et `/_mailpit/*` en essai seul, `trusted_proxies private_ranges` en essai.
- Lot 1 : `make prod-construire`, `prod-demarrer`, `PILOTE_JOURNAL=local`, `-include make/*.mk`, `CSP_MODE` dans
  `.env.production.example` et transmise à `web`.
- 5a : `noyau.limites.{prendre, visiteur}`, `noyau.pages.masquer_dans_les_journaux`, filtre Caddy des jetons.
- 6a : `(porte)` du Caddyfile, `fbse_essai`, `proxy.ts` (maintenance, `/pilote/<jeton>`, `/admin`).
- 5a à 6b : liste réelle des adresses à jeton ; 7a : filtre `log default`, `make journaux-recherche` ; 7b : routes
  `/api/v1/affiches/…` et `/affiche/…`.
- Documentation officielle (Next, Caddy 2.11.9) : nonce lu dans la CSP **de la requête** ; suppression d'en-têtes avec
  `*`, `multi_regexp`, `handle_response`, `{client_ip}`, ordre de `forward_auth`.

## Contraintes globales

Test d'abord, vu en échec ; aucun mock de la base ni de l'ORM ; jamais de code de production changé pour un mauvais test ;
100 % du code modifié ; ni `retry` ni attente fixe ; `make` et `docker` ; aucun secret commité ; aucun appel hors de la
machine ; objets Docker `fbse-secu-`, retirés nommément, jamais de `prune` ; une pile de production à la fois.

## Points de revue

Maintenance 6a (ses 503 passent tels quels) ; adresse à un et deux proxys ; en-tête CSP du visiteur effacé avant Next ;
valeurs en journal (502, 404, erreur de base, `Referer`, encodage, `/en`), chaque preuve avec sa ligne témoin ; CSP trop
stricte (connexion Google / Discord, attributs `style`, panel, `addStyleTag` des tests) ; limite en local, les e2e
sortant d'une seule adresse ; Mailpit jamais joignable sans mot de passe ; toute règle d'un fichier Caddy portée à l'autre.

---

### Tâche 1 : banc d'essai, adresse du visiteur, en-têtes

**Fichiers :** créer `tests/securite/proxy.sh`, `tests/securite/faux-service.Caddyfile`, `make/securite.mk` ; modifier
`docker/Caddyfile`, `docker/prod/{routes.caddy,Caddyfile,Caddyfile.essai}`.

**Banc.** `make securite-proxy` : shellcheck de `tests/securite/*.sh` (conteneur `fbse-outils`), puis trois montages sur
un réseau jetable `fbse-secu-<aléa>` **`--internal`** : local (`docker/Caddyfile`), production (image proxy du lot 1),
essai (**proxy de production puis proxy d'essai**). Derrière, de faux services (Caddy) d'alias `web`, `api`, `s3`,
`mailpit`, qui renvoient les en-têtes reçus. Aucun port publié ; `trap` qui retire les seuls objets créés.

**Adresse du visiteur.**
- Proxy exposé : supprimer tout en-tête de requête contenant un souligné, plus `Forwarded` et `X-Real-IP`, **aussi dans
  le bloc qui relaie l'essai** ; aucun `trusted_proxies` : il écrase `X-Forwarded-For` (garantie de `noyau.visiteur`).
- Essai : `Caddyfile.essai` fait confiance au proxy de production (`private_ranges`) ; Caddy **ajouterait** alors
  l'adresse de celui-ci en dernière valeur, celle que lit l'API : tous les visiteurs n'en feraient qu'un. Poser
  `header_up X-Forwarded-For {client_ip}` sur chaque relais vers `api` et `web`, `forward_auth` compris.

**En-têtes de réponse** (`?` = si absent : ceux de Next, Django et `/media` gagnent) :
`Strict-Transport-Security "max-age=31536000"` ; `X-Content-Type-Options nosniff` ;
`?Referrer-Policy strict-origin-when-cross-origin` ; `?X-Frame-Options DENY` (pas sous `/_mailpit`, à cadres) ;
`?Cross-Origin-Opener-Policy same-origin` ; `Permissions-Policy` (caméra, micro, position, paiement fermés) ; `-Server` ;
sur `/api/*`, `?Content-Security-Policy "default-src 'none'; frame-ancestors 'none'"`.

- [ ] **Étape 1** : cas du banc, à voir échouer. Chaque cas d'adresse envoie un `X-Forwarded-For` forgé, ses variantes à
  souligné et de casse, depuis **deux clients distincts**, et exige au faux `api` la seule adresse du client :
  `adresse_en_production_un_proxy` ; `adresse_en_essai_deux_proxys`. Puis `en_tetes_a_souligne_absents` ;
  `en_tetes_de_securite` (page, `/api/x`, `/media/x`) ; `en_tete_du_service_conserve`. Gardes sur les acquis du lot 1 :
  `nom_en_test_certifie_en_interne` (`www` compris) ; `essai_401_sans_mot_de_passe` (site et `/_mailpit/`) ;
  `mailpit_absent_de_la_production`.
- [ ] **Étape 2** : implémenter ; `make securite-proxy` vert, `make up`, `make e2e ARGS="tests/liens.spec.ts"`.
- [ ] **Étape 3** : commit `feat(proxy): tient l'adresse du visiteur et pose les en-têtes de sécurité`.

### Tâche 2 : pages de secours et erreur 500

**Fichiers :** modifier les fichiers Caddy, `tests/securite/proxy.sh` ; créer `apps/web/src/app/global-error.tsx` et son
test.

**Secours (503)** : `handle_errors 502 503 504` → `respond` d'une page entière en heredoc, **FR et EN sur la même page**
(deux blocs avec `lang`), sigle « FBSE » en texte, lien « Réessayer / Try again » (`href=""`), aucun script ni ressource
externe, style en ligne aux couleurs des tokens (`#141414` sur `#fff`). En-têtes : `Retry-After: 60`,
`Cache-Control: no-store`, `noindex`, CSP `default-src 'none'; style-src 'unsafe-inline'`. `dial_timeout 2s`,
`response_header_timeout 30s` (au-delà du rendu d'une affiche). Vaut pour toute adresse : liens courts, `/i/`, `/accord/`,
`/qr/`, `/affiche/`, `/api/`. `GET /_secours` déclenche `error 503` : la page se contrôle sans arrêter de service.

**Erreur 500** : extrait `(web)` employé par **chaque** `reverse_proxy web:3000` (repli des liens courts, 410, maintenance,
`handle` final). Pour une réponse **500** à une requête dont `Accept` contient `text/html` (chargement ou formulaire sans
JavaScript), sauf `/demo/*` et `/en/demo/*`, Caddy remplace le corps vide par « Une erreur est survenue / Something went
wrong » (mêmes règles, statut 500, sans `Retry-After`). Les requêtes RSC gardent `error.tsx`. Un chargement
direct en échec montre donc cette page même avec JavaScript (à écrire en commentaire).

**`global-error.tsx`** : document entier, langue de l'adresse, textes `erreurs.erreur`, « Réessayer », titre propre.

- [ ] **Étape 1** : à voir échouer. Banc : `web_arrete_secours_503` (`/`, `/en/jeux`, `/qr/t/otk3.svg`) ;
  `api_arretee_secours` (`/t/otk3`, `/T/OTK3/wa`, `/i/x`, `/accord/x`, repli d'un 404) ; `deux_langues_et_en_tetes` ;
  `couleurs_dans_les_tokens` ; `503_des_services_inchanges` (maintenance, santé) ; `500_html_remplace` ;
  `500_rsc_et_demo_intacts`. Vitest : FR, EN, message d'erreur jamais rendu, « Réessayer » appelle `reset`.
- [ ] **Étape 2** : implémenter ; `make securite-proxy`, `make e2e ARGS="tests/demo/erreur.spec.ts tests/liens.spec.ts
  tests/maintenance.spec.ts"` verts.
- [ ] **Étape 3** : commit `feat(proxy): affiche une page de secours en deux langues quand un service échoue`.

### Tâche 3 : journaux

**Fichiers :** modifier les fichiers Caddy, `tests/securite/proxy.sh`, `noyau/apps.py` ; créer `noyau/journaux.py`,
`noyau/tests/test_journaux.py`.

**Caddy**, journal par défaut : **un seul filtre par champ**, qui reprend et complète ceux de la 5a (jetons) et de la 7a
(terme), **fermé par défaut** (aucune liste d'adresses à tenir) : `request>uri` réduit à la langue, `api/v1` et **le
premier segment** (`/en/r/…` → `/en/r` ; `/api/v1/accords/…` → `/api/v1/accords`), sans chaîne de requête ;
`request>headers` supprimé en entier (`Referer`, `Next-Url`, `Authorization`, cookies) ; `resp_headers` supprimé
(`Location`). L'adresse IP reste (§ 7). Aucun journal d'accès. `/api/v1/recherche` reste lisible (témoin de la 7a).

**Django** (`noyau.journaux`, installé par `NoyauConfig.ready`) : `logging.setLogRecordFactory` qui masque le message
formaté et la trace (`exc_text` rempli d'avance) de **toute** ligne, `django.request`, Celery et gunicorn compris.

```python
def masquer(texte: str) -> str
def installer() -> None      # idempotente
```

| Motif | Devient |
|---|---|
| chemin du site à jeton : `accord`, `accord/inscription`, `confirmer`, `mot-de-passe`, `r`, `pilote`, `actualites/apercu`, `admin/invitation`, `admin/secours` (et `/en/…`), `Referer` compris | jeton → `***` |
| `/api/v1/<domaine>/<reste>` | `/api/v1/<domaine>/***` |
| chaîne de requête après un chemin | `?***` |
| adresse e-mail | `***@***` |

**Erreurs de base** (PostgreSQL recopie la valeur : terme, e-mail, jeton ; aucun motif ne la reconnaît, et rendre le
serveur muet n'y change rien). Si la chaîne d'exceptions (`__cause__`, `__context__`, argument de la ligne) contient une
erreur `django.db` ou `psycopg` :

- la trace garde les appels et, pour chaque exception de la chaîne, le **type et le SQLSTATE seuls** ; `exc_info` est
  ensuite vidé, aucun gestionnaire ne peut la reformater ;
- dans le message et les arguments (dictionnaire de Celery compris), l'exception, son `str` et son `repr` sont remplacés
  par le type ;
- filet pour une erreur passée en simple texte : `DETAIL:…`, `Key (…)=(…)` et `invalid input …: "…"` sont coupés.

Ligne réécrite seulement si quelque chose change ; les filtres de la 5a et de la 7a restent.

- [ ] **Étape 1** : à voir échouer. `test_journaux` (témoin aléatoire, sortie **formatée** lue) : `chaque_adresse_a_jeton` ;
  `404_de_django_request` ; `message_et_arguments` ; `adresse_e_mail` ; `message_ordinaire_intact` ;
  `installer_deux_fois`. **Vraies erreurs de base** : transtypage du témoin en entier (`DataError`) et double insertion du
  témoin dans une table temporaire unique (`IntegrityError`, `DETAIL`), chacune par une vue d'essai qui lève
  (`django.request`), une tâche passée au traceur réel de Celery (journal du worker), `raise … from`, et
  `logger.error("%s", exc)`. Attendu : témoin absent ; type, SQLSTATE et appels présents. Banc :
  `journal_du_proxy_sans_jeton` (web puis api arrêtés ; chaque adresse à jeton, `?q=`, `%61ccord`, `Referer` ; témoins
  exigés : une erreur `/accord` et une `/api/v1/recherche`).
- [ ] **Étape 2** : implémenter ; `make test-cible T="apps/api/apps"` (aucun test de journaux existant cassé),
  `make securite-proxy`, `make journaux-recherche`.
- [ ] **Étape 3** : commit `fix(journaux): masque jetons, termes et valeurs de la base`.

### Tâche 4 : limite de débit

**Fichiers :** modifier les fichiers Caddy, `tests/securite/proxy.sh`, `noyau/urls.py` ; créer `noyau/securite.py`,
`noyau/tests/test_securite_debit.py`.

**API** : `GET|HEAD /api/v1/debit/fichiers`, vue Django simple, hors schéma, sans session, `no-store`.

```python
def limite() -> int   # 600 si settings.LOCAL, 30 sinon (essai comme production)
# prendre("debit-fichiers", {visiteur(adresse_visiteur(request)): limite()}, 60)
```

204 si accepté ; sinon 429, `Retry-After: 60`, texte « Trop de demandes. Réessayez dans une minute. / Too many requests.
Try again in a minute. ». **Un seul compteur** pour les trois familles. Redis en panne : 204. En local seulement, le cookie
`fbse_essai=debit` force le 429 sans compter.

**Caddy** : `@fichier` = `path_regexp ^/(qr/.+\.png|affiche/.+|api/v1/affiches/.+)$` → `forward_auth api:8000` vers cette
route (un refus est relayé tel quel), placé **dans** le `handle /api/*` et dans le `handle` final, après le nettoyage.
Les appels internes de `web` à l'API ne passent pas par Caddy : un PDF compte une fois. La maintenance reste jugée par
Next.

- [ ] **Étape 1** : à voir échouer. API (`override_settings(LOCAL=False)`) : `la_31e_429` ; `autre_adresse_libre` ;
  `ipv6_du_meme_64_partage` ; `premieres_valeurs_de_x_forwarded_for_sans_effet` ; `redis_injoignable_204` ;
  `cookie_d_essai_ignore_hors_local`. Banc : `png_affiche_et_api_affiches_interroges` ; `le_reste_non` ;
  `429_relaye_sans_atteindre_le_service` ; `extension_encodee_interrogee`.
- [ ] **Étape 2** : implémenter ; `make securite-proxy`, `make e2e ARGS="tests/qr.spec.ts tests/affiche.spec.ts"` verts ;
  `make check-generated` sans écart.
- [ ] **Étape 3** : commit `feat(noyau): limite le débit des QR et des affiches`.

### Tâche 5 : politique de contenu

**Fichiers :** créer `apps/web/src/proxy-securite.ts` et son test, `noyau/tests/test_securite_csp.py` ; modifier
`proxy.ts`, `proxy.test.ts`, `noyau/securite.py`, `noyau/urls.py`.

```ts
export function politique(nonce: string, local: boolean): string;
export function enTeteCsp(): 'Content-Security-Policy' | 'Content-Security-Policy-Report-Only';
// CSP_MODE=stricte ou observation ; absente : stricte en local, observation sinon
```

`default-src 'self'; script-src 'self' 'nonce-…' 'strict-dynamic'; style-src 'self' 'nonce-…'; style-src-attr
'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self';
frame-ancestors 'none'; form-action 'self' https://accounts.google.com https://discord.com; report-uri
/api/v1/securite/csp`. En local seulement : `'unsafe-eval'`, et `style-src 'self' 'unsafe-inline'` sans nonce (serveur de
développement).

`proxy.ts` : un nonce aléatoire par requête ; les en-têtes `content-security-policy` et `-report-only` **reçus sont
effacés** ; la politique est posée sur la requête transmise (Next y lit le nonce) et sur **toute** réponse du proxy
(réécriture, 308, 404, maintenance 503, pilote). L'aiguillage ne change pas.

**Rapports** : `POST /api/v1/securite/csp`, sans session ni CSRF, hors schéma, corps de 8 Ko au plus, 60 par minute et par
adresse, toujours 204. Journalise la seule directive, l'origine bloquée et le premier segment de la page.

- [ ] **Étape 1** : à voir échouer. Vitest : `nonce_different_a_chaque_requete` ; `meme_nonce_requete_et_reponse` ;
  `en_tete_du_visiteur_efface` ; `mode_observation_stricte_et_defaut` ; `production_sans_unsafe_eval` ;
  `toutes_les_sorties_du_proxy_portent_la_politique`. Pytest : `rapport_reduit` (témoin dans l'adresse et l'extrait, absent
  du journal) ; `corps_geant_ou_illisible_204_sans_ligne` ; `au_dela_de_60_silence` ; `get_405`.
- [ ] **Étape 2** : implémenter ; `make down`, `make up` ; `make e2e` en entier vert sans affaiblir la politique (un
  blocage se corrige ou se signale).
- [ ] **Étape 3** : commit `feat(web): pose une politique de contenu à nonce, observée avant d'être imposée`.

### Tâche 6 : preuves navigateur et pile de production

**Fichiers :** créer `apps/web/e2e/tests/securite.spec.ts`, `tests/securite/pile.sh` ; modifier `make/securite.mk`.

**`securite.spec.ts`** (violations de CSP écoutées) : aucune sur `/`, `/en/jeux`, `/inconnu`, une fiche, `/contact`,
`/connexion` hydratées ; un script sans nonce refusé ; en-têtes ; `/_secours` (503, deux langues, accessible, sans
débordement ni JavaScript) ; `fbse_essai=debit` : 429 sur un PNG, pas sur le SVG ; `fbse_essai=maintenance` inchangée.

**`make securite-pile`** (après `make prod-demarrer`, nom en `.test`, `CADDY_TLS=interne` ; jamais une adresse distante) :
chaque `<script>` porte le nonce de l'en-tête, en `CSP_MODE=stricte` ; 31 PNG avec des `X-Forwarded-For` et
`X_Forwarded_For` tous différents → le 31e reçoit 429 ; secours vue avec `web` arrêté, puis `api` arrêtée (remis par
`trap`) ; témoin aléatoire demandé sur chaque adresse à jeton et en recherche, puis lu dans les journaux de **tous** les
services : absent, avec ses lignes témoins (affiche le service et le nombre, jamais la ligne).

- [ ] **Étape 1** : écrire spec et script, les voir échouer en retirant un instant la règle visée.
- [ ] **Étape 2** : `make e2e-fixtures`, `make e2e ARGS="tests/securite.spec.ts"` ; `make down`, `prod-construire`,
  `prod-demarrer`, `securite-pile`, puis arrêt par la cible du lot 1.
- [ ] **Étape 3** : contrôle visuel à 375, 768, 1024, 1440 et 1920 px : secours 503 et 500 ; en production, accueil,
  bracket et panel sans style perdu.
- [ ] **Étape 4** : commit `test(securite): prouve les en-têtes, la secours, la limite et les journaux`.

---

### Tâche 7 : vérification du lot

- [ ] `make lint`, `typecheck`, `test-cible T="apps/api/apps/noyau apps/web/src"`, `coverage-diff
  BASE=feature/mise-en-production` (100 %), `check-generated` ; `migrations-check` : sans objet.
- [ ] `make securite-proxy`, `journaux-recherche`, `e2e-fixtures`, `e2e` entier (jeton e2e du superviseur), `poids`,
  `securite-pile`.
- [ ] `make devteam-perimetre LOT=2-durcissement
  PLAN=docs/superpowers/plans/mise-en-production/2-durcissement.md BASE=origin/feature/mise-en-production` :
  « Périmètre OK ».
- [ ] Critères : § 13 (secours avec Next.js puis l'API arrêtés ; part du lot dans la revue de sécurité), § 7, § 8.
- [ ] Rapport final (`Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes, résultats). À signaler : CI
  `securite-proxy` (lot 5) ; erreur de base sans `exc_info`, seulement `exc_text` (lot 7) ; `/api/v1/affiches/…` limitée
  (lot 8) ; au lot 10 : `CSP_MODE=stricte` dans `ouverture.md`, `/_secours` toujours 503 (à ne pas surveiller),
  `globalNotFound` revérifié, ligne « 500 à corps vide » des specs à clore.

## Exceptions à demander au porteur

| Fichier ou action | Raison |
|---|---|
| `docker/Caddyfile` | en-têtes, secours, débit, journaux du proxy local |
| `docker/prod/routes.caddy` | les mêmes règles en production et en essai |
| `docker/prod/Caddyfile` | nettoyage des en-têtes (relais d'essai compris) et HSTS sur le proxy exposé |
| `docker/prod/Caddyfile.essai` | adresse du visiteur derrière deux proxys |
| `make/securite.mk` (nouveau) | deux cibles d'essai, `securite-proxy` et `securite-pile` |
| conteneurs et réseau jetables `fbse-secu-*` | créés puis retirés nommément par le banc ; aucun volume |
| pile de production locale | démarrée et arrêtée par les cibles du lot 1 ; arrêt de `web` puis `api` ; aucun volume supprimé |
