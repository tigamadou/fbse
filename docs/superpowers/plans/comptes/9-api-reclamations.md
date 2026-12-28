# Comptes, API des réclamations — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : l'API sert la réclamation d'un profil (formulaire, envoi avec capture privée, suivi) et le rattachement par
QR, sans rien dire d'un joueur retenu ni d'une demande d'autrui.

**Architecture** : vues et sérialiseurs dans `apps/reclamations/`, qui ne font qu'appeler les services du lot 3 et les
limites du lot 1. Les règles métier (unicité, quota, fusion, empreinte du code, contrôle de la capture) restent au lot 3.
`apps/liens` rend le préfixe `r` muet : la page `/r/<code>` est celle de Next. Une entrée au registre des fiches pour
`/joueurs/<slug>/reclamer`. Aucune migration, aucune page.

**Stack** : Django 6.1, DRF, drf-spectacular, PostgreSQL 18, Redis, S3, pytest ; TypeScript, Vitest.

**Spec** : `docs/superpowers/specs/2026-12-28-5a-comptes.md` (§ 4, 6, 8, 10, 13 et § 16 ; elle fait autorité). Plan de la
mission `comptes`, lot `9-api-reclamations` sur 16.

## Exécution

- **Mission** : `comptes` · **Issue** : à compléter au lancement
- **Branche** : `feature/comptes-9-api-reclamations` · **Base** : `feature/comptes` · **Profil** : complet
- **Dépendances** (à fusionner avant) : `3-reclamations`, `8-api-compte`.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- Un commit par tâche sur la branche du lot, Conventional Commits en français, une ligne, sans numéro d'issue, sans
  trailer, **jamais de mention de co-auteur IA**. Jamais de commit sur `develop`, `main` ou `feature/comptes`, jamais de
  `--force` ni de `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Profil à réclamer et son état · `feature/comptes-9-api-reclamations`
- [ ] **Tâche 2** Envoi d'une demande
- [ ] **Tâche 3** Suivi des demandes
- [ ] **Tâche 4** Rattachement par QR
- [ ] **Tâche 5** Préfixe `r` muet et registre des fiches
- [ ] **Tâche 6** Vérification du lot

> Reprise : (vide)

⬜ à faire · 🟡 en cours · ✅ terminé. Cocher **seulement après tests verts** ; en cas d'interruption, noter à
« Reprise » l'étape, les fichiers touchés et la suite.

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Le code d'un QR ne passe jamais dans une adresse de l'API (journaux) : `POST /reclamations/qr/apercu { code }`, sans effet, et `POST /reclamations/qr { code }`, qui rattache. Ils remplacent `GET` et `POST /reclamations/qr/{code}`.
- `reclamations.lecture.reclamable(joueur)` est la seule règle : affichable en entier et sans compte ; faux pour un profil réduit, masqué ou fondu.
- 409 : `demande-ouverte`, `quota-mensuel`, `fusion-impossible`. Motifs de refus : codes stables, traduits par le site. `/joueurs/<slug>/reclamer` entre au registre ; rien pour `/r/`.
- Reprend `VueCompte`, `lire_corps`, `refus` et `limiter` du lot 7.

## Fichiers du lot (exclusifs)

- `apps/api/apps/reclamations/serializers.py`
- `apps/api/apps/reclamations/views.py`
- `apps/api/apps/reclamations/urls.py`
- `apps/api/apps/reclamations/tests/test_api*.py`
- `apps/api/apps/liens/views.py`
- `apps/api/apps/liens/urls.py`
- `apps/api/apps/liens/serializers.py`
- `apps/api/apps/liens/tests/test_api.py` (tests des vues et routes)
- `apps/api/apps/liens/tests/test_api_reclamation.py` [nouveau]
- `apps/api/openapi.yaml` (généré : `make generate`)
- `apps/web/src/api/schema.d.ts` (généré : `make generate`)
- `apps/web/src/fiches/**`
- `apps/web/src/proxy.test.ts`
- `docs/superpowers/plans/comptes/9-api-reclamations.md` (ce plan : Avancement)

Le lot ne crée aucun composant : la règle commune des nouveaux composants ne lui ajoute aucun fichier.

## Fichiers en lecture seule

- `apps/api/apps/reclamations/{models,services}.py`, `reclamations/tests/fabriques.py` (lot 3)
- `apps/api/apps/{comptes,accords,joueurs,selections,tournois,inscriptions,noyau,images,jeux}/**`
- `apps/api/apps/liens/{models,services,registre,contrat}.py`
- `apps/api/config/**`, `apps/web/src/proxy.ts`, `docker/**`, `compose*.yml`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## À vérifier au lancement

Non codés à la rédaction. **Avant la tâche 1**, lire le code des lots 1, 2, 3, 7 et 8 (et leurs « Arbitrages reçus ») ;
un nom différent se suit, un comportement manquant arrête le lot.

- `reclamations.models` : le modèle de la demande (compte, joueur, `reference`, état, motif en code d'une liste fermée,
  date d'envoi, date de décision) ; longueurs des champs de preuve.
- `reclamations.services.demander(utilisateur, joueur, <preuves>, capture)` : contrôle le **contenu réel** (JPG ou PNG),
  5 Mo, retire les métadonnées, range en stockage **privé** ; refuse une seconde demande ouverte et la quatrième du mois,
  par deux cas distinguables ; refus de saisie par `SaisieRefusee.champs`.
- `reclamations.services.reclamer_par_qr(utilisateur, code)` : atomique ; code invalide et fusion refusée distincts ; la
  fusion refusée ne consomme pas le code.
- Une lecture **sans effet** d'un code valable (nom supposé `lire_qr(code) -> Joueur | None` : absent, utilisé, expiré,
  annulé ou profil déjà lié à un compte → `None`). Le contrat du § 16 ne la nomme pas : si elle manque, s'arrêter.
- `noyau.limites.prendre(famille, cles, duree) -> bool` : sens de `cles` (supposé clé → limite) et conduite sans Redis.
- `comptes.models.Utilisateur.{confirme_le,suspendu_le,joueur}` ; `comptes.services.SaisieRefusee`.
- `comptes/views.py` (plan 7) : `VueCompte` (session, `never_cache`, `csrf_protect` sur `dispatch`), `refus(champs)`
  (422) ; 429 sans corps, anonyme 403, jamais 401. **Les réemployer.**
- `joueurs.lecture.{affichables,public}` (lot 2) et la règle de `FicheJoueur.reclamable` (lot 8) : une seule fonction
  « réclamable » (affichable et sans compte). La réemployer.
- `inscriptions.lecture.joues_par_joueur(joueur)` (4a) : tournois organisés, **hors Jeunes**.
- `docker/Caddyfile` (lot 3) : ce que devient `/r/<code>`. Attendu : la page est servie par Next, sans redirection.
- `reclamations/liens.py` : si le lot 3 en a livré un pour `r`, la règle de la tâche 5 est à revoir avec l'orchestrateur.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base, de l'ORM ni du stockage ; données par les services ou
  les fabriques. Ne jamais modifier le code de production pour faire passer un test. 100 % du code modifié couvert. Ni
  `retry` ni attente fixe.
- `pytest` : `filterwarnings = error` ; `mypy` strict ; `ruff` avec les règles `S`.
- Toute route : `never_cache`. Écriture : session et jeton CSRF. Saisie refusée : 422 `{champs: Record<string, string[]>}` ;
  abus : 429.
- Jamais dans un journal ni un message d'erreur : code QR, saisie, nom du fichier envoyé, pseudo.
- Noms de composants OpenAPI sans conflit (`--fail-on-warn`) ; le schéma ne contient pas le mot « mineur ».
- Tout commit qui change l'API lance `make generate` et commite les fichiers générés. Aucune dépendance nouvelle.

## Points de revue

1. **Joueur retenu** : inconnu, masqué, mineur sans accord et profil déjà lié donnent la même 404, à l'octet près, en GET,
   POST et état.
2. **Fuite par le suivi** : un profil devenu non affichable après la demande n'a plus ni pseudo ni `slug` chez le
   demandeur, sauf si c'est devenu le sien.
3. **Preuves** : jamais rendues par l'API (ni identifiant, témoin, message, capture, adresse signée, note d'examen) ;
   capture jamais sous `public/`.
4. **Droits** : référence d'autrui = référence inconnue ; e-mail non confirmé et compte suspendu n'écrivent rien.
5. **Envoi** : la taille est bornée **avant** que la vérification CSRF lise le corps.
6. **QR** : GET sans effet ; POST connecté avec CSRF ; rejeu refusé ; code absent des journaux de Django.
7. **Cache** : `no-store` partout, erreurs comprises.

Aucune interface : contrôle visuel (375 à 1920 px) et e2e au lot 13.

---

### Tâche 1 : profil à réclamer et son état

**Fichiers :**
- Modifier : `apps/api/apps/reclamations/{views,urls,serializers}.py` (créés ici s'ils manquent), fichiers générés
- Test : `apps/api/apps/reclamations/tests/{test_api_profil,test_api_schema}.py`

**Interfaces :**
- Consomme : la règle « réclamable », `joueurs.lecture.public`, `joueurs.serializers.JeuCiteSerializer`,
  `joues_par_joueur`, `selections.lecture.instantane`.
- Produit :
  - `GET /api/v1/joueurs/{slug}/reclamation` (`lire_reclamation_possible`), composant `ReclamationPossible` :
    `{ pseudo: string; jeux: JeuCite[]; tournoi: { nom: string; jour: string } | null }`.
  - `GET /api/v1/etats/joueurs/{slug}/reclamation` : 204 réclamable, 404 sinon ; vue `@csrf_exempt @require_safe` sans
    corps, sans connexion.

Règles :
- La lecture exige un compte connecté et confirmé : anonyme 403 ; non confirmé 403
  `{"detail": "courriel-a-confirmer"}` ; suspendu 403 `{"detail": "compte-suspendu"}`. Ces refus précèdent la recherche.
- Non réclamable : 404 `{"detail": "introuvable"}`.
- `tournoi` : le premier de `joues_par_joueur` par début puis `pk` (date de début en `jour`, `AAAA-MM-JJ`) ; `null` sans
  tournoi. Jamais un tournoi Jeunes ni un brouillon. Jamais de créateur, d'identifiant de jeu, d'historique chiffré.

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - JSON entier avec et sans tournoi ; clés exactes `pseudo`, `jeux`, `tournoi`.
  - Inconnu, masqué, marqué mineur sans date, mineur par la date sans accord, avec accord (lié), majeur lié, son propre
    profil : mêmes statut et corps.
  - Tournoi Jeunes plus ancien qu'un tournoi ordinaire : seul l'ordinaire ; Jeunes seul ou brouillon seul : `null`.
  - Anonyme, non confirmé, suspendu : refus identiques pour un `slug` existant et inconnu.
  - État : 204 sans connexion ; 404 dans les mêmes cas ; corps vide ; `post` 405 ; `no-store` sur toutes les réponses.
- [ ] **Étape 2** : implémenter ; `make generate`.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/reclamations`, `make check-generated`, `make typecheck` ; cocher ;
  commit `feat(reclamations): sert le profil à réclamer`.

---

### Tâche 2 : envoi d'une demande

**Fichiers :**
- Modifier : `apps/api/apps/reclamations/{views,urls,serializers}.py`, fichiers générés
- Test : `apps/api/apps/reclamations/tests/{test_api_demande,test_api_schema}.py`

**Interfaces :**
- Consomme : la recherche de la tâche 1, `demander`, `prendre`, `adresse_visiteur`.
- Produit : `POST /api/v1/joueurs/{slug}/reclamation` (`envoyer_reclamation`), `multipart/form-data` : `identifiant`,
  `temoin` (facultatif), `message` (facultatif), `certifie` (`true`), `capture` (facultative) → 201 `Reclamation`.
  `ReclamationSerializer` (composants `Reclamation`, `ProfilReclame`) :

```python
{"reference": str, "profil": {"slug": str, "pseudo": str}, "etat": "envoyee" | "en-examen" | "acceptee" | "refusee",
 "motif": str | None, "envoyee_le": datetime, "decidee_le": datetime | None}
```

Règles :
- Ordre : taille du corps, connexion et CSRF, confirmation et suspension, profil (404), limites, service.
- Corps annoncé (`CONTENT_LENGTH`) au-delà de 6 Mio : 422 `{champs: {capture: [...]}}` par une enveloppe de la route, qui
  agit **avant** la vue : `csrf_protect` et DRF lisent `request.POST`, donc tout le corps. Seul
  `MultiPartParser` est accepté (autre type : 415).
- Une seule capture ; plus de 5 Mio : 422 sur `capture` sans lire son contenu. Le type vient du contenu (service), jamais
  du nom ni de l'en-tête.
- Limites d'abus, famille `reclamation` sur une heure : 5 par compte, 20 par adresse IP → 429. Elles sont distinctes des
  règles métier : demande déjà ouverte → 409 `{"detail": "demande-ouverte"}` ; quatrième du mois → 409
  `{"detail": "quota-mensuel"}`.
- La réponse ne rend rien de la saisie.

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - Demande sans puis avec capture PNG et JPEG : 201, clés exactes, `etat == "envoyee"`, une seule demande en base ; le
    profil (`GET /joueurs/{slug}`) est identique avant et après.
  - Capture : objet sous `prive/`, aucun objet nouveau sous `public/` ; son adresse et son nom absents de la réponse.
  - PDF, texte, HTML, SVG, GIF et WebP nommés `.png` avec `Content-Type: image/png` ; PNG tronqué ; 5 Mio + 1 octet ;
    corps de 7 Mio : 422 sur `capture`, aucune demande, aucun objet.
  - `certifie` absent ou `false`, `identifiant` vide, texte trop long : 422 par champ ; le texte saisi n'est pas recopié.
  - Anonyme ; session sans jeton CSRF (`APIClient(enforce_csrf_checks=True)`) ; non confirmé ; suspendu : refusés, rien
    d'écrit.
  - Profil retenu, lié ou inconnu : 404 identique, avec un corps valide comme invalide ; aucun objet rangé.
  - Seconde demande ouverte ; quatrième du mois : 409 et leur `detail`. Sixième envoi du compte en une heure : 429.
  - JSON au lieu de multipart : 415. `no-store` sur 201, 404, 409, 422, 429.
- [ ] **Étape 2** : implémenter ; `make generate`.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/reclamations`, `make check-generated` ; cocher ; commit
  `feat(reclamations): reçoit une demande de réclamation`.

---

### Tâche 3 : suivi des demandes

**Fichiers :**
- Modifier : `apps/api/apps/reclamations/{views,urls,serializers}.py`, fichiers générés
- Test : `apps/api/apps/reclamations/tests/{test_api_suivi,test_api_schema}.py`

**Interfaces :**
- Consomme : `ReclamationSerializer`, `affichables()`, `examiner`, `accepter`, `refuser` (tests).
- Produit : `GET /api/v1/compte/reclamations` (`lister_reclamations`, tableau de `Reclamation`, la plus récente d'abord) ;
  `GET /api/v1/compte/reclamations/{reference}` (`lire_reclamation`).

Règles :
- Requête toujours filtrée par `request.user` ; autre référence : 404 `{"detail": "introuvable"}`.
- `profil` : `slug` et `pseudo` courants seulement si le joueur est affichable **ou** est celui du compte ; sinon (ou
  joueur supprimé) `{"slug": "", "pseudo": ""}`, et le lot 13 n'affiche alors aucun lien.
- `motif` : le code, seulement si `refusee` ; sinon `null`. La traduction est au lot 13.
- Nombre de requêtes constant.

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - Les quatre états : JSON entier ; `motif` et `decidee_le` selon l'état.
  - Liste : seulement les siennes, ordre ; vide : `[]`. Référence d'autrui et référence inventée : mêmes statut et corps.
  - Demande refusée puis profil masqué ; profil pris par un autre compte mineur sans accord : ni son ancien ni son nouveau
    pseudo, ni le `slug`, dans tout le corps (liste et détail).
  - Acceptée par un mineur sans accord : le demandeur voit son pseudo ; `GET /joueurs/{slug}` reste 404.
  - Corps sans les valeurs reconnaissables de l'identifiant, du témoin, du message, de l'identifiant enregistré.
  - Anonyme refusé ; `post` 405 ; `no-store` ; requêtes constantes avec 1 puis 3 demandes.
  - Schéma : `required` exacts ; annulables `motif`, `decidee_le`.
- [ ] **Étape 2** : implémenter ; `make generate`.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/reclamations`, `make check-generated` ; cocher ; commit
  `feat(reclamations): sert le suivi des demandes`.

---

### Tâche 4 : rattachement par QR

**Fichiers :**
- Modifier : `apps/api/apps/reclamations/{views,urls,serializers}.py`, fichiers générés
- Test : `apps/api/apps/reclamations/tests/{test_api_qr,test_api_schema}.py`

**Interfaces :**
- Consomme : `lire_qr` (voir « À vérifier »), `reclamer_par_qr`, `creer_qr` (tests), `prendre`.
- Produit : `GET /api/v1/reclamations/qr/{code}` (`lire_qr_reclamation`) → 200 `QrApercu` `{ pseudo }` ;
  `POST` même adresse (`confirmer_qr_reclamation`), sans corps → 200 `QrRattache` `{ slug, pseudo }`.

Règles :
- GET ouvert sans connexion (seul le détenteur d'un code valable voit le pseudo) ; il ne crée ni ne modifie rien : ni
  ligne, ni session, ni cookie. Rien d'autre que le pseudo, y compris pour un profil retenu.
- POST : connecté, CSRF, e-mail confirmé, non suspendu (mêmes refus qu'à la tâche 1) ; rattachement immédiat.
- Code mal formé, inconnu, utilisé, expiré, annulé, profil déjà lié : la même 404 `{"detail": "introuvable"}`.
- Fusion refusée : 409 `{"detail": "fusion-impossible"}`, sans nom de tournoi ni de jeu ; code encore valable.
- Limites (famille `qr`, une heure) : GET 300 par adresse IP ; POST 60 par adresse IP et 10 par compte. Une salle partage
  une adresse.
- Toute réponse 4xx de ces routes pose `response._has_been_logged = True` : sinon `django.request` écrit le chemin,
  donc le code, dans le journal.

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - GET et HEAD répétés : demande, joueur, compte et sessions inchangés, pas de `Set-Cookie` ; le code sert ensuite.
  - POST : 200, joueur rattaché au compte ; second POST et GET suivants : 404 ; le profil créé avec le compte est fondu,
    ses résultats gardés.
  - Les six cas d'invalidité : réponses identiques en GET comme en POST (avec `time-machine` pour l'expiration à 48 h,
    la seconde avant et la seconde même), sans pseudo.
  - Anonyme, sans CSRF, non confirmé, suspendu : refus, code encore valable.
  - Même tournoi et même jeu des deux côtés : 409, rien de modifié, GET encore 200.
  - Profil masqué puis marqué mineur : le corps n'a que `pseudo` ; après rattachement par un mineur sans accord,
    `GET /joueurs/{slug}` : 404.
  - 429 au-delà de chaque limite. `caplog` sur 404, 409, 403, 429 : le code n'apparaît dans aucun enregistrement.
- [ ] **Étape 2** : implémenter ; `make generate`.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/reclamations`, `make check-generated`, `make typecheck` ; cocher ;
  commit `feat(reclamations): rattache un profil par QR`.

---

### Tâche 5 : préfixe `r` muet et registre des fiches

**Fichiers :**
- Modifier : `apps/api/apps/liens/{views,urls}.py`, `apps/web/src/fiches/registre.ts`, `apps/web/src/proxy.test.ts`,
  fichiers générés si le schéma change
- Test : `apps/api/apps/liens/tests/test_api_reclamation.py`, `apps/web/src/fiches/registre.test.ts`,
  `apps/web/src/proxy.test.ts`

**Interfaces :**
- Consomme : les routes de `liens`, l'état de la tâche 1.
- Produit : `/api/v1/liens/r/{code}` (404 `{"detail": "introuvable"}`) et `…/aller` (404 sans corps), valable ou non :
  aucune lecture du code, aucune redirection (la page est `/r/<code>` elle-même : une redirection bouclerait), aucune
  ligne de `django.request` (`R` majuscule compris, formes avec service comprises). Le proxy passe toute 404 de l'API à
  Next. Une entrée de `FICHES` : `^/joueurs/([^/]+)/reclamer$`, `identifiant: /^[A-Za-z0-9_-]{1,200}$/`, cible
  `/api/v1/etats/joueurs/<slug>/reclamation`.

**Pas d'entrée de registre pour `/r/`** : `lireEtat` écrit l'adresse appelée dans ses journaux d'erreur.

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - `r` et `R`, code valable (créé par `creer_qr`) et inventé : réponses identiques, sans pseudo ni `Location` ;
    `caplog` sans le code ; le code reste utilisable. Les autres préfixes inchangés (`test_api.py` intact).
  - `registre.test` : le motif, identifiant refusé ; `/joueurs/a/reclamer/b` et `/joueurs/a/b` ne sont pas des fiches ;
    `cibleFiche('/r/abc') === null`.
  - `proxy.test` : `/joueurs/x/reclamer` et `/en/…` lisent l'état ; 404 → `_fiche-introuvable` ; un POST ne le lit pas ;
    `/r/<code de 43 caractères>` est réécrit vers `/fr/r/<code>` sans aucun appel à l'API.
- [ ] **Étape 2** : implémenter ; `make generate`.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/liens apps/web/src/fiches apps/web/src/proxy.test.ts"`,
  `make typecheck` ; cocher ; commit `feat(reclamations): inscrit la page de réclamation et rend le préfixe r muet`.

---

### Tâche 6 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

Critères du § 13 couverts côté API : liens de réclamation à usage unique et expirants ; rien d'un autre compte ; fichier
déguisé refusé ; aucun cache partagé ; rien de public sans accord. Parcours de bout en bout : lots 13 et 16.

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/api apps/web/src"`.
- [ ] `make coverage-diff BASE=feature/comptes` : 100 % du code modifié.
- [ ] `make check-generated` et `make migrations-check` (aucune migration nouvelle).
- [ ] e2e : aucun fichier touché ; suite complète laissée à la CI de la PR.
- [ ] Périmètre : `make devteam-perimetre LOT=9-api-reclamations PLAN=docs/superpowers/plans/comptes/9-api-reclamations.md BASE=origin/feature/comptes` ;
  attendu : « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée, jamais le plan modifié pour la faire
  disparaître).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
