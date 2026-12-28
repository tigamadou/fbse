# Ouverture des comptes : plan d'implémentation

**Objectif** : les comptes sont ouverts sur tout le site, les CGU modifiées sont acceptées de nouveau, aucun lien n'est
mort, aucune donnée d'un mineur ne fuit et chaque critère du § 13 a sa preuve.

**Architecture** : registre (`src/config/navigation.ts`), en-tête du lot 10, une page d'acceptation, un bandeau rempli par
le navigateur, puis des preuves de bout en bout. Les pages publiques restent identiques pour tous. Aucun changement d'API.
Modèle : plan `brackets-matchs/16-ouverture.md`.

**Spec** : `docs/superpowers/specs/2026-12-28-5a-comptes.md` (§ 5 à 8, § 13, § 16 ; elle fait autorité). Plan de la
mission `comptes`, lot `16-ouverture`, 16e de 16 lots.

## Exécution

- **Mission** : `comptes` · **Issue** : à compléter au lancement
- **Branche** : `feature/comptes-16-ouverture` · **Base** : `feature/comptes` · **Profil** : complet
- **Dépendances** (à fusionner avant) : tous les autres lots.
- Commandes `make` dans le worktree du lot. Un commit par tâche (Conventional Commits en français, une ligne, sans
  trailer ni mention d'IA). Ni `--force` ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Ouverture de « Connexion », « Créer un compte » et « Mon compte » · `feature/comptes-16-ouverture`
- [ ] **Tâche 2** Nouvelle acceptation des CGU
- [ ] **Tâche 3** Bandeaux
- [ ] **Tâche 4** Tests navigateur existants, en-tête, cache et cookies
- [ ] **Tâche 5** Parcours du § 13
- [ ] **Tâche 6** Preuve d'absence de fuite d'un mineur et de liens morts
- [ ] **Tâche 7** Poids, contrôle visuel, § 13, README des specs
- [ ] **Tâche 8** Vérification du lot

> Reprise : (vide)

## À vérifier au lancement

Un écart se signale.

- 4a à 4c : `PIED`, `parcours-4{a,b,c}.spec.ts`, `modele()` et les listes de `habillage.spec.ts`.
- Lot 10 : `AccountCorner(p: { langue; textes: TextesCompte })`, sa pose dans `SiteHeader`, sa lecture de session.
- Lot 10 : `relayer<T>(chemin, { methode, corps?, fichier? }): Promise<Reponse<T>>`, `lireSession(): Promise<Session>`, `entete.*`.
- Lot 7 : `GET /api/v1/compte/session` → `{ connecte: false } | { connecte: true; pseudo; langue; cgu_a_accepter }`, 200, `no-store` ; `POST /api/v1/compte/cgu`.
- Lot 7 : champ annonçant un changement de confidentialité (absent du § 16, tâche 3).
- Lot 11 : routes `/connexion`, `/creer-un-compte{,/verification}`, `/confirmer/<jeton>`, `/mot-de-passe…` ; en-tête sur ces pages ; adresse après connexion.
- Lot 12 : mise en page de `/compte` ; visiteur anonyme redirigé en 307 vers `/connexion`.
- Lot 13 : `/compte/reclamations/<référence>`, `/joueurs/<slug>/reclamer`, `/r/<code>`.
- Lot 5 : `/accord/<jeton>` servie par le proxy vers Django ; libellés des champs ; lien de retrait.
- Lot 6 : pseudos et adresses dans les `demo.py` ; compte aux CGU anciennes et codes QR fixes (demandés, absents du § 12).
- Lot 14 : profil réduit (`noindex`, `indexable`), annuaire sans département.
- Envois sans JavaScript : la technique `site-direct` de `contact.spec.ts` vaut-elle ici, `/accord` (Caddy) compris.

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Crée `/accepter-les-cgu` et l'annonce de confidentialité. `PAGES.inscription` devient `/creer-un-compte` ; la 5b s'appuie dessus.
- Une réclamation avec preuve n'est acceptée à l'écran qu'en 6b : le parcours complet est prouvé par le QR, et par les tests des lots 3 et 9.
- `/compte` répond 307 à un visiteur : exception écrite dans `habillage.spec.ts`. `mailpit.ts` vient du lot 6.
- Le code d'un QR ne passe jamais dans une adresse de l'API (journaux) : `POST /reclamations/qr/apercu { code }`, sans effet, et `POST /reclamations/qr { code }`, qui rattache. Ils remplacent `GET` et `POST /reclamations/qr/{code}`.

## Fichiers du lot (exclusifs)

Registre, habillage, pages, textes :

- `apps/web/src/config/**`
- `apps/web/src/fiches/**`
- `apps/web/src/proxy.test.ts`
- `apps/web/src/composants/SiteHeader*/**`
- `apps/web/src/composants/SiteFooter/**`
- `apps/web/src/composants/Introuvable/**`
- `apps/web/src/i18n/dictionnaires/*`
- `apps/web/src/api/**` (sauf `schema.d.ts`, en lecture seule)
- `apps/web/src/app/[langue]/(site)/**`
- `apps/web/src/app/[langue]/(nu)/tournois/**`
- `apps/web/src/styles/**`

Composants du lot 10 :

- `apps/web/src/composants/Form*/**`
- `apps/web/src/composants/AuthCard/**`
- `apps/web/src/composants/PasswordField/**`
- `apps/web/src/composants/DateField/**`
- `apps/web/src/composants/FileField/**`
- `apps/web/src/composants/PseudoField/**`
- `apps/web/src/composants/ProviderButtons/**`
- `apps/web/src/composants/AccountCorner/**`
- `apps/web/src/composants/AccountBanner/**` [nouveau]

Composants repris des 4b et 4c (défauts vus en page) :

- `apps/web/src/composants/Card/**`
- `apps/web/src/composants/Tournament*/**`
- `apps/web/src/composants/Bracket*/**`
- `apps/web/src/composants/Match*/**`
- `apps/web/src/composants/ResultFeed/**`
- `apps/web/src/composants/Podium/**`
- `apps/web/src/composants/Palmares/**`
- `apps/web/src/composants/RankingTable/**`
- `apps/web/src/composants/CircuitStandings/**`
- `apps/web/src/composants/PlayerDirectory/**`
- `apps/web/src/composants/Profile*/**`
- `apps/web/src/composants/Team*/**`
- `apps/web/src/composants/Share*/**`

Démonstrations, tests et fiches :

- `apps/web/src/app/[langue]/(demo)/demo/composants/c-*/**`
- `apps/web/e2e/tests/demo/c-*.spec.ts`
- `docs/composants/c-*.md`

Bout en bout et documents :

- `apps/web/e2e/outils/adresses.json`
- `apps/web/e2e/outils/prechauffage.ts`
- `apps/web/e2e/outils/mailpit.ts`
- `apps/web/e2e/tests/*.spec.ts`
- `docs/superpowers/specs/README.md`
- `docs/superpowers/plans/comptes/16-ouverture.md` (ce plan : Avancement)
- `apps/web/src/app/[langue]/(compte)/**`

## Fichiers en lecture seule

Tout le reste, dont `apps/api/**`, `proxy.ts`, `next.config.ts`, `(compte)/**`, `(nu)/r/**`,
`apps/web/poids/**`, `scripts/**`, `make/**`, `compose*.yml`, `docker/**`. Besoin d'y toucher → **s'arrêter et le signaler
dans l'issue**.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base, de l'ORM ni de `fetch`. Jamais de production changée
  pour un test. 100 % du code modifié couvert. Ni `retry` ni attente fixe.
- **Aucun composant serveur de `(site)` hors `compte/` et `accepter-les-cgu/` ne lit les cookies** ni la session.
- Tests navigateur : pseudo et adresses uniques ; comptes de démonstration **jamais modifiés** ; Mailpit partagé
  (`tag:lot-…`, rien supprimé) ; aucun `skip`.
- Aucun numéro de version légale, aucun secret ni clé Google ou Discord. Plafonds de poids inchangés.

## Points de revue

1. Mineurs : aucun témoin dans le HTML, la charge RSC, les métadonnées, l'API ni les CSV.
2. Cache : HTML public identique avec et sans session ; aucun cookie pour un anonyme.
3. Liens morts : adresse `/creer-un-compte`, `/compte` qui redirige, liens des e-mails.
4. `?retour=` : ni redirection ouverte, ni boucle sur les CGU.
5. Liens secrets : jamais consommés par un `GET`, absents du `Referer`.
6. Aucun test existant affaibli.

Toute UI : test de bout en bout **et** contrôle visuel à 375, 768, 1024, 1440 et 1920 px.

---

### Tâche 1 : ouverture des pages de compte

**Fichiers :**
- Modifier : `config/navigation.ts`, `SiteHeader/{SiteHeader.tsx,site-header.scss}`, `e2e/outils/adresses.json`
- Test : `config/navigation.test.ts`, `SiteHeader.test.tsx`, `SiteHeader/navigation.test.ts`, `proxy.test.ts`

**Interfaces :** `PAGES.connexion`, `.inscription`, `.compte` disponibles ; `inscription.chemin = '/creer-un-compte'`.
`SiteHeader` cherche ce chemin (aujourd'hui `'/inscription'` : le lien disparaîtrait).
L'en-tête rend `AccountCorner` : au serveur, un seul lien « Mon compte » ; « Connexion », « Créer un compte » ou pseudo et
« Se déconnecter » viennent du navigateur. Si le lot 10 l'a déjà posé, seuls le registre et les tests changent.

- [ ] **Étape 1** : tests : liste exacte des pages disponibles ; `inscription.chemin` ; rendu serveur FR et EN avec
  `href="/compte"` / `/en/compte`, sans pseudo ni « Se déconnecter » ; registre où `compte` est fermé : aucun coin ;
  `proxy.test.ts` : `/confirmer/<jeton>` et `/mot-de-passe/<jeton>` réécrits sous `/fr` (un jeton avec « . » passerait
  pour un fichier : prendre l'alphabet de `jetons.creer`, sinon signaler). Voir échouer ; les tests qui disent « ni compte »
  deviennent des `href` exacts.
- [ ] **Étape 2** : registre, en-tête, `adresses.json` ; place réservée au coin (pas de saut).
- [ ] **Étape 3** : `make test-cible T="apps/web/src"` et `make typecheck` verts ; cocher ; commit
  `feat(web): ouvre la connexion et la création de compte`.

---

### Tâche 2 : nouvelle acceptation des CGU

**Fichiers :**
- Créer : `app/[langue]/(site)/accepter-les-cgu/{page.tsx,actions.ts,page.scss}`, `api/cgu.ts`
- Modifier : mise en page de `(site)/compte` (créée par le lot 12, sinon `compte/layout.tsx` nouveau),
  `dictionnaires/entete.{fr,en}.ts`
- Test : `page.test.tsx`, `actions.test.ts`, `api/cgu.test.ts`, test de la mise en page

**Interfaces :**
- Consomme : `lireSession`, `relayer('/compte/cgu', { methode: 'POST' })`.
- Produit : `/accepter-les-cgu?retour=<chemin>` ; `retourSur(valeur): string` rend la valeur seulement si elle commence
  par une seule `/` sans `\`, sinon `/compte`. Page `noindex`, hors registre : liens « CGU » et « Confidentialité », case
  obligatoire, bouton, formulaire d'action serveur utilisable sans JavaScript.
- Les pages `/compte…` redirigent vers elle quand `cgu_a_accepter` ; la connexion (lot 11) mène à `/compte`, donc la
  demande arrive « à la connexion suivante » sans toucher `(compte)`.

- [ ] **Étape 1** : tests : non connecté → `/connexion` ; `cgu_a_accepter: false` → retour ; case non cochée : erreur
  annoncée, aucun POST ; succès : POST reçu avec cookies et CSRF, cookies rendus, redirection ; 429 et API en panne : message,
  rien perdu ; `retour` en `//hote`, `https://…`, `/\hote` → `/compte` ; mise en page : redirige si vrai, pas sinon. Voir échouer.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible` vert ; cocher ; commit
  `feat(web): demande d'accepter les nouvelles conditions à la connexion`.

---

### Tâche 3 : bandeaux

**Fichiers :**
- Créer : `composants/AccountBanner/{AccountBanner.tsx,account-banner.scss}`, sa démonstration, son test
  `demo/c-account-banner.spec.ts`, `docs/composants/c-account-banner.md`
- Modifier : `(site)/layout.tsx`, `AccountCorner` (session partagée), `dictionnaires/entete.{fr,en}.ts`

**Interfaces :**
- Produit : `AccountBanner(p: { langue: Langue; textes })`, composant client. **Une seule requête de session par page**,
  partagée avec `AccountCorner` (promesse de module dans `AccountCorner/session-client.ts`, sauf si le lot 10 en a une).
- `cgu_a_accepter` : « Nos conditions ont changé » → `/accepter-les-cgu?retour=<page courante>` ; absent sur cette page.
- Confidentialité « annoncée » (§ 11) : le contrat ne la porte pas. Attendu du lot 7 : `confidentialite_a_annoncer:
  boolean` dans la session, remis à faux par `POST /compte/cgu`. Texte « Notre politique de confidentialité a changé » avec
  lien. **Champ absent au lancement : ne rien inventer, rapport `PARTIAL`.**
- Anonyme, sans JavaScript, API en panne : aucun bandeau ni erreur.

- [ ] **Étape 1** : tests (fausse API) : les cas ci-dessus, FR et EN, une seule requête reçue avec coin et bandeau montés. Voir échouer.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible` des composants ; cocher ; commit `feat(web): annonce les changements de textes aux comptes`.

---

### Tâche 4 : tests navigateur existants, en-tête, cache et cookies

**Fichiers :** `e2e/outils/prechauffage.ts`, `e2e/tests/*.spec.ts`, créer `e2e/tests/entete-compte.spec.ts`.
Préalable : `make agent-up LOT=16-ouverture PROFIL=complet BASE=feature/comptes`, `make e2e-fixtures`, jeton e2e.

| Fichier | Changement |
|---|---|
| `prechauffage.ts` | `/compte` attendu en 307 dans `STATUTS` |
| `habillage.spec.ts` | `ouverts` attend `/connexion`, `/creer-un-compte`, `/mot-de-passe-oublie` ; `/compte` : **exactement** 307 vers `/connexion` (cas nommé, rien d'autre toléré) ; `modele()` ; 44 px sur le coin après sa réponse ; durée re-mesurée |
| `navigation.spec.ts`, `demo/c-site-header.spec.ts` | coin anonyme et connecté, FR et EN : à 1279 et 1280 px ni chevauchement ni débordement (pseudo de 20 caractères) |
| autres | `git grep -nE "Mon compte|connexion|creer-un-compte|toHaveCount\(0\)" -- apps/web/e2e/tests` : « absent » devient un `href` exact |

`entete-compte.spec.ts` :
- « la même page pour tous » : le HTML brut de `/`, `/joueurs`, un tournoi, demandé avec et sans session, a le même
  `.c-site-header` et ne contient pas le pseudo du connecté ;
- « aucun cookie pour un anonyme » : après accueil, joueurs, tournoi, classements, `context.cookies()` est vide (sinon : signaler au lot 7) ;
- « session » : 200, `no-store`, anonyme puis connecté puis « Se déconnecter » ;
- sans JavaScript : « Mon compte » mène à `/connexion`, ou à `/compte` une fois connecté ;
- profil `web` / API absente : le lien « Mon compte » reste, aucune erreur dans la page.

- [ ] `make e2e ARGS="<fichiers>"` vert ; un défaut hors des fichiers du lot est signalé ; cocher ; commit `test(web): adapte les parcours à l'ouverture des comptes`.

---

### Tâche 5 : parcours du § 13

**Fichiers :** créer `e2e/outils/mailpit.ts` (`chercher`, `lireMessage`, `lienDe(message, motif)`, sur le modèle de
`contact.spec.ts` ; réemployer l'outil des lots 11 à 13 s'il existe) et `e2e/tests/parcours-5a.spec.ts`.

Chaque cas en FR et EN, **avec et sans JavaScript**, adresse IP fictive par test (limite de 60
créations par heure). Parcours longs aux largeurs 375 et 1440 seulement (condition sur `testInfo.project.name`, commentée ;
les autres largeurs contrôlent l'affichage de chaque étape, sans `skip`).

- [ ] « mineur, accord donné » : création (15 ans, parent) → page de vérification → e-mail → `/confirmer/<jeton>` : un
  `GET` seul ne confirme pas, le bouton oui → **seulement alors** l'e-mail au responsable, qui contient le pseudo et ni
  adresse du mineur, ni date → rien de public (tâche 6) → `/accord/<jeton>` sans compte : nom, lien, certification,
  accepter → preuve reçue → profil réduit, `noindex`, ni nom, département, photo, gamertags → lien personnel de la preuve :
  retirer → **à la requête suivante**, profil 404 et absent de l'annuaire et de l'API.
- [ ] « mineur, refus » : mêmes débuts, refus → compte supprimé (connexion : « E-mail ou mot de passe incorrect »), pseudo de nouveau disponible.
- [ ] « moins de 13 ans » : refus poli, aucun e-mail, pseudo disponible, second essai refusé.
- [ ] « majeur » : création, confirmation, profil public, mot de passe oublié (lien à usage unique), nouvelle connexion.
- [ ] « adresse déjà employée » : même page de réussite ; e-mail « vous avez déjà un compte ».
- [ ] « réclamation sans QR » : compte neuf, profil non réclamé de démonstration (un par largeur et mode si une demande le
  bloque : sinon choisir un autre et le signaler au lot 6), formulaire, suivi « envoyée », e-mail ; un autre compte reçoit 404.
- [ ] « réclamation par QR » : code de démonstration du lot 6 → pseudo en grand, confirmation, profil rattaché ; même code
  rejoué : message sans nom. Code absent : échec du test, signalé.
- [ ] « fusion » : un QR sur un compte qui a déjà un profil : l'ancienne adresse redirige vers le profil réclamé.
  L'acceptation d'une demande est à la 6b : nommer les tests des lots 3 et 9 qui la prouvent, avec « même tournoi » bloquant.
- [ ] « suppression » : demande, e-mail, date à 14 jours, annulation ; l'exécution est prouvée par les tests du lot 4.
- [ ] « CGU anciennes » : connexion du compte de démonstration → `/accepter-les-cgu` → `/compte` ; seul écrit permis sur
  la démonstration, donc un compte par largeur et mode, sinon rester sur la preuve unitaire et le signaler.
- [ ] Chaque lien de chaque e-mail lu répond 200 par `GET`, sans rien consommer.
- [ ] `make e2e ARGS="tests/parcours-5a.spec.ts"` vert ; cocher ; commit `test(web): parcourt les comptes de bout en bout`.

---

### Tâche 6 : aucune fuite d'un mineur, aucun lien mort

**Fichiers :** créer `e2e/tests/fuite-mineurs.spec.ts`.

**Témoins** : les mineurs de démonstration sans accord et après retrait (pseudo, slug, lus dans les `demo.py`), un mineur
créé par le test (pseudo et adresses uniques) et, pour tous les comptes, adresses e-mail et dates de naissance.

- [ ] « pages » : parcours par vagues depuis `/` et `/en` (modèle `habillage.spec.ts`, mais **toutes** les adresses, pas
  un rendu par modèle), plus recherche par pseudo dans l'annuaire, filtres par département et par jeu : aucun témoin dans
  le HTML brut (RSC et `<head>` compris) ; tout lien interne répond 200 (seule exception : `/compte`).
- [ ] « API et fichiers » : annuaire, profil et état du témoin (404), bracket, matchs, résultats, classements,
  `export.csv`, circuits et leurs exports, pages jeu, lieu, communauté, sélections, teams, `/qr/…` du profil : aucun témoin.
  Ni `sitemap.xml` ni `robots.txt` au dépôt : assertion 404, à remplacer par la mission 8.
- [ ] « avec accord » : sur son profil, sa ligne d'annuaire et leurs réponses d'API : département, photo, gamertags, nom
  vides ; `noindex` ; ni `og:image` ni JSON-LD ; la page de sélection ne mène pas à son profil ; aucun âge écrit.
- [ ] « secrets » : `/confirmer`, `/mot-de-passe`, `/accord`, `/r` envoient `Referrer-Policy: no-referrer` (ou `same-origin`)
  et `noindex` ; aucune requête vers un autre hôte.
- [ ] Accessibilité et débordement nul sur les pages de la mission ; coin et CGU au clavier.
- [ ] `make e2e ARGS="tests/fuite-mineurs.spec.ts"` vert, durée notée ; une fuite est **bloquante** : corrigée si le
  fichier est au lot, sinon issue signalée. Cocher ; commit `test(web): prouve qu'aucune page ne montre un mineur sans accord`.

---

### Tâche 7 : poids, contrôle visuel, § 13, README

**Fichiers :** `docs/superpowers/specs/README.md` ; styles du lot si un défaut est mesuré.

- [ ] `make poids` vert sur **toutes** les pages : le coin ajoute du JavaScript et une requête à chacune. Aucune réponse
  4xx (session en 200). `/accord` ≤ 30 Ko. Noter les marges ; un dépassement se corrige, aucun plafond relevé.
- [ ] Contrôle visuel aux cinq largeurs, FR et EN : en-tête, menu mobile, bandeau, CGU, pages du § 13 ; à 375 et 1440 contre
  `design/screens/L5-compte-inscription/Compte.jpg`, § 4 compris.
- [ ] Nommer au rapport le test exact de chaque critère ; sans preuve : compléter ou signaler.

| Critère du § 13 (abrégé) | Prouvé par (lot) | Contrôle du lot 16 |
|---|---|---|
| Rien de public sans accord, après refus, retrait | 2 | tâches 5 et 6 |
| Avec accord : réduit, `noindex` | 2, 8, 14 | « avec accord » |
| Frontières d'âge, 29 février, Bénin ; moins de 13 ans | 1, 2, 7 | lire les tests |
| Même réponse et même durée que l'adresse existe ou non | 1, 7 | « adresse déjà employée » ; lire les tests de durée |
| Liens : usage unique, expiration, autre compte | 1, 3, 5 | rejeu dans les parcours |
| Google ou Discord sur un compte existant | 1, 7, 11 | lire les tests |
| Autre compte, fichier déguisé, cache partagé | 8, 9 | « la même page pour tous », 404 |
| Parcours avec et sans JavaScript, Mailpit | 11, 12, 13, 5 | tâche 5 |
| Fusion, même tournoi bloquant | 3 | « fusion » ; lire les tests |
| Captures, FR et EN, poids, WCAG, `ci-ok`, 100 % | tous | tâches 6 à 8 |

- [ ] `README.md` des specs, « Points à trancher » : retirer le point « Poids des pages (5a…) » s'il est réglé ; ajouter
  le § 14 (applications Google et Discord, relecture juridique, APDP, traduction) et le signalé.
- [ ] Cocher ; commit `docs(specs): met à jour les points à trancher après la 5a`.

---

### Tâche 8 : vérification du lot

**Fichiers :** aucun nouveau (corrections dans ceux du lot).

- [ ] `make lint`, `make typecheck`, `make test-cible T="apps/web/src"` verts.
- [ ] `make coverage-diff BASE=feature/comptes` : 100 % du code modifié (pas en même temps que `test-cible`).
- [ ] `make check-generated` et `make migrations-check` (sans changement attendu).
- [ ] `make e2e-fixtures`, les fichiers e2e touchés (jeton du superviseur ; suite complète en CI), `make poids`.
- [ ] Périmètre : `make devteam-perimetre LOT=16-ouverture PLAN=docs/superpowers/plans/comptes/16-ouverture.md BASE=origin/feature/comptes` ;
  attendu : « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, poids mesurés, critères du
  § 13 sans preuve, points à signaler.
