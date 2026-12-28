# Ouverture de l'inscription — Plan d'implémentation

> Tâche par tâche, tests d'abord.

**Objectif** : la page d'un tournoi mène à l'inscription selon son état, « Inscriptions ouvertes » et « Complet » se
lisent partout, un tournoi ouvert se partage par le lien `i`, « Mon compte » montre tournois et messages, et le § 12 est
prouvé de bout en bout.

**Architecture** : la page d'un tournoi reste identique pour tous (rendu serveur depuis la fiche publique, aucun cookie
lu) ; l'état personnel est ajouté par le navigateur, seulement si une session est ouverte. Inscription, retrait et
composition restent sur `/tournois/<slug>/inscription` (lots 8 et 9). Aucun changement d'API.

**Stack** : Next.js (composants serveur, un composant client), Vitest avec fausse API `node:http`, Playwright, Mailpit.

**Spec** : `docs/superpowers/specs/2026-12-28-5b-inscription.md` (§ 5 à 8, § 12, § 15 ; elle fait autorité). Plan de la
mission `inscription`, lot `11-ouverture`, 11e de 11 lots.

## Exécution

- **Mission** : `inscription` · **Issue** : à compléter au lancement
- **Branche** : `feature/inscription-11-ouverture` · **Base** : `feature/inscription` · **Profil** : complet
- **Dépendances** (à fusionner avant) : tous les autres lots.
- Commandes `make` dans le worktree du lot. Un commit par tâche : Conventional Commits en français, une ligne, sans
  trailer ni mention d'IA. Ni `--force` ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Statuts « Inscriptions ouvertes » et « Complet » partout · `feature/inscription-11-ouverture`
- [ ] **Tâche 2** Page d'un tournoi : bouton, partage `i`, registre
- [ ] **Tâche 3** Mon état sur la page d'un tournoi
- [ ] **Tâche 4** « Mon compte » : mes tournois et messages
- [ ] **Tâche 5** Tests navigateur existants et préchauffage
- [ ] **Tâche 6** Parcours de bout en bout
- [ ] **Tâche 7** Poids, contrôle visuel, § 12, README des specs
- [ ] **Tâche 8** Vérification du lot

> Reprise : (vide)

## À vérifier au lancement

Non codés à la rédaction. Un écart de nom se suit ; une capacité absente arrête la tâche et se signale.

- Lot 6 : `StatutTournoi` gagne `'ouvert'` et `'complet'`, servis aussi à l'accueil et aux pages jeu, lieu, communauté.
- Lot 6 : `FicheTournoi.inscription: { ouverte: boolean; motif: 'close' | 'complet' | null }`.
- Lot 6 : `FicheTournoi.lien.prefixe` vaut `'i'` si les inscriptions sont ouvertes, `'t'` sinon.
- Lot 6 : préférence des messages. Supposé : `MonCompte.rappels: boolean` et `PATCH /compte/profil { rappels }`, qui
  vaut pour le rappel et les résultats.
- Lot 6 : `complet` déjà ajouté à `Status` (pour garder `typecheck` vert) ?
- Lot 5 : `GET /api/v1/tournois/{slug}/inscription` → `MonInscription` ; réponse sans session.
- Lot 5 : `GET /api/v1/compte/tournois?page=` → `{ a_venir, passes }` : forme d'une entrée, pagination.
- Lot 7 : `RegistrationList`, ses propriétés et textes (`dictionnaires/inscription.*`).
- Lot 8 : route `/tournois/[slug]/inscription`, retour `suite`, retrait, `?jeu=`.
- Lot 4 : champs de `/i/<code>`, page de confirmation, `poids/inscription-qr.json`.
- Lot 3 : comptes, tournois et teams de démonstration ; ceux réservés aux tests qui écrivent.
- 4a, 4b : `TournamentHeader` (`partage`, `agenda?`, `principal?`), `tournois/[slug]/Cadre.tsx`, conditions sur
  `statut === 'a-venir'`.
- 5a : session partagée (`composants/AccountCorner/session-client.ts`), `compte/_composants/Sections`,
  `exigerCompte`, `terminer`, `CheminCompte`, `CleFait`.

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Reçoit `(compte)/**` : la destination gardée par `garderSuite` survit à la création du compte et à la confirmation, y compris depuis `/r/<code>`.
- `Status` et `cartes.*` sont faits au lot 6. Un seul réglage, `Utilisateur.rappels` (5a), pour le rappel et les résultats : `MonCompte.rappels` et `PATCH /compte/profil { rappels }`. Pas de `ReglageAvis`.
- `GET /compte/tournois` rend `{ a_venir: LigneInscription[]; passes: LigneInscription[]; total_passes; page; par_page }`, avec `LigneInscription = { tournoi: { slug, nom, langue, debut, fin }; jeu; team: TeamCitee | null; etat; retirable }`.
- Un joueur aligné va de « Mes tournois » à `/tournois/<slug>/inscription?jeu=`.
- Le parcours réel du QR (envoi, Mailpit, accord, annulation par le responsable) est prouvé ici.
- Les tests qui écrivent emploient le tournoi et la team réservés du lot 3, et n'affirment aucun nombre d'inscrits d'un autre tournoi.

## Fichiers du lot (exclusifs)

- `apps/web/src/config/**`
- `apps/web/src/fiches/**`
- `apps/web/src/proxy.test.ts`
- `apps/web/src/api/**` (sauf `schema.d.ts`, en lecture seule)
- `apps/web/src/i18n/dictionnaires/*`
- `apps/web/src/app/[langue]/(site)/**`
- `apps/web/src/app/[langue]/(nu)/tournois/**`
- `apps/web/src/styles/**`
- `apps/web/src/composants/RegistrationSummary/**`
- `apps/web/src/composants/LineupPicker/**`
- `apps/web/src/composants/RegistrationList/**`
- `apps/web/src/composants/RegistrationAction/**` [nouveau]
- `apps/web/src/composants/Status/**`
- `apps/web/src/composants/Card/**`
- `apps/web/src/composants/HeroCarousel/**`
- `apps/web/src/composants/Tournament*/**`
- `apps/web/src/composants/Calendar*/**`
- `apps/web/src/composants/Agenda/**`
- `apps/web/src/composants/SiteHeader*/**`
- `apps/web/src/composants/SiteFooter/**`
- `apps/web/src/composants/Introuvable/**`
- `apps/web/src/composants/AccountCorner/**`
- `apps/web/src/composants/Share*/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-*/**`
- `apps/web/e2e/tests/demo/c-*.spec.ts`
- `docs/composants/c-*.md`
- `apps/web/e2e/tests/*.spec.ts`
- `apps/web/e2e/outils/adresses.json`
- `apps/web/e2e/outils/prechauffage.ts`
- `apps/web/e2e/outils/mailpit.ts`
- `apps/web/poids/compte-tournois.json` [nouveau]
- `docs/superpowers/specs/README.md`
- `docs/superpowers/plans/inscription/11-ouverture.md` (ce plan : Avancement)
- `apps/web/src/app/[langue]/(compte)/**`

## Fichiers en lecture seule

Tout le reste, dont `apps/api/**`, `apps/web/src/api/schema.d.ts`, `proxy.ts`, `next.config.ts`, `(compte)/**`,
`scripts/**`, `make/**`, `compose*.yml`, `docker/**`, `design/**`. Besoin d'y toucher → **s'arrêter et le signaler dans
l'issue**.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base, de l'ORM ni de `fetch` (fausse API `node:http`).
  Jamais de production changée pour un test. 100 % du code modifié couvert. Ni `retry` ni attente fixe.
- Un test unitaire pose lui-même l'état du registre qu'il suppose, et le rend après.
- Aucun composant serveur de `(site)` hors `compte/`, `accepter-les-cgu/` et la page d'inscription ne lit les cookies.
- Liens utilisables sans JavaScript, tokens seuls (aucun nouveau prévu), BEM, aucun texte en dur côté client, FR et EN.
- Tests navigateur : adresses, codes et places lus par l'API ; comptes créés par le test (pseudo et adresse `.example`
  uniques, IP fictive) ; Mailpit partagé (`tag:lot-<lot>`, rien supprimé) ; aucun `skip`.
- Plafonds de `scripts/poids-plafonds.json` inchangés.

## Points de revue

1. **Cache** : HTML d'un tournoi identique avec et sans session ; anonyme : ni cookie ni requête d'inscription.
2. **Mineurs** : aucune page publique ne dit qu'une demande attend un accord ni n'ajoute un nombre.
3. **Statuts oubliés** : une condition sur `'a-venir'` seul perd la clôture, l'agenda ou le filtre d'un `ouvert` ou
   `complet`.
4. **Liens morts** : aucun bouton si clos, complet, annulé, terminé ou en cours ; `/inscription` d'un brouillon en 404.
5. **Partage** : `i` seulement si ouvert ; titres accordés au préfixe.
6. Aucun jeton d'accord ou de confirmation journalisé par un test ; aucun test existant affaibli.

Toute UI : test de bout en bout **et** contrôle visuel à 375, 768, 1024, 1440 et 1920 px.

Critères du § 12 couverts : 1 (vérifié), 3, 4 (confirmation avant échéance), 7 (réception), 8.

---

### Tâche 1 : statuts « Inscriptions ouvertes » et « Complet » partout

**Fichiers :**
- Modifier : `composants/Status/**`, `dictionnaires/cartes.{fr,en}.ts`, types de `api/`, composants et pages qui passent
  ou testent un statut de tournoi, `docs/composants/c-status.md`, sa démonstration
- Test : `Status.test.tsx`, tests de `Card`, `TournamentList`, `TournamentDirectory`, `TournamentHeader`,
  `TournamentInfo`, `Calendar`, `Agenda`, `page.test.tsx` de l'accueil, jeu, lieu, communauté, tournoi

**Interfaces :**
- Consomme : `StatutTournoi` (lot 6).
- Produit : `STATUTS` gagne `'complet'` (« Complet » / « Full », teinte neutre de `termine`) ;
  `statutAffiche(statut: StatutTournoi): Statut` exportée par `Status.tsx` : `'ouvert'` → `'inscriptions-ouvertes'`,
  le reste inchangé. Reprendre ce que le lot 6 aurait écrit.

- [ ] **Étape 1** : `git grep -nE "a-venir|StatutTournoi" -- apps/web/src` ; par surface, `test.each` `ouvert` et
  `complet` : libellé exact FR et EN ; « Clôture » des informations pratiques et agenda présents ; ordre et filtres
  inchangés. Voir échouer (noter les verts d'emblée).
- [ ] **Étape 2** : implémenter. Une surface que l'API sert encore `a-venir` est **signalée**, pas déduite côté site.
- [ ] **Étape 3** : `make test-cible T="apps/web/src"` et `make typecheck` verts ; cocher ; commit
  `feat(web): signale partout les inscriptions ouvertes et les tournois complets`.

---

### Tâche 2 : page d'un tournoi, bouton, partage, registre

**Fichiers :**
- Modifier : `config/navigation.ts`, `fiches/registre.ts`, `(site)/tournois/[slug]/{Cadre.tsx,page.tsx}`,
  `TournamentHeader/**`, `dictionnaires/fiche-tournoi.{fr,en}.ts`, démonstration et fiche `c-tournament-header`
- Créer : `config/inscription.ts`
- Test : `navigation.test.ts`, `inscription.test.ts`, `registre.test.ts`, `proxy.test.ts`, `page.test.tsx`,
  `TournamentHeader.test.tsx`

**Interfaces :**
- Consomme : `FicheTournoi.{inscription,lien,format}`, `adresseDisponible`, `textesDuPrefixe`.
- Produit : clé de registre `'inscription-tournoi'` (rubrique `null`, chemin `/tournois`, disponible ; `inscription`
  reste `/creer-un-compte`) ; `adresseInscription(langue, slug): string | undefined` =
  `adresseDisponible('inscription-tournoi', langue, slug + '/inscription')`. Entrée de `FICHES` :
  `/tournois/<slug>/inscription` → même état que la fiche. `TournamentHeader` gagne `inscription?: ReactNode`, à la place
  du bouton principal (écran 2a) ; `principal` (bracket, résultats) inchangé.

| Fiche | En-tête du tournoi |
|---|---|
| `inscription.ouverte` | bouton primaire « S'inscrire » / « Register » vers `adresseInscription` ; teams : sous lui « Le capitaine inscrit la team » |
| `motif: 'complet'` | texte « Complet », aucun bouton |
| `motif: 'close'` | texte « Inscriptions closes » / « Registration closed », aucun bouton |
| fermé sans motif | rien de neuf |

Partage : le titre du bloc de la présentation vient de `textesDuPrefixe(…, lien.prefixe)`, plus de `'t'` en dur.
`SharePanel` et `ShareCard` suivent déjà le préfixe (« Scannez pour vous inscrire »).

- [ ] **Étape 1** : tests : la table, `href` exact FR et EN ; registre fermé : aucun bouton ; lien `i` : `/i/<code>`,
  « Partager le lien d'inscription » ; lien `t` : textes de la 4a ; `PAGES.inscription.chemin` inchangé ; brouillon →
  404. Le test 4a « jamais S'inscrire » devient « jamais quand fermé ». Voir échouer.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/config apps/web/src/fiches apps/web/src/proxy.test.ts apps/web/src/composants/TournamentHeader apps/web/src/app/[langue]/(site)/tournois"`
  vert ; cocher ; commit `feat(web): mène d'un tournoi ouvert à son inscription`.

---

### Tâche 3 : mon état sur la page d'un tournoi

**Fichiers :**
- Créer : `composants/RegistrationAction/{RegistrationAction.tsx,registration-action.scss,RegistrationAction.test.tsx}`,
  démonstration `c-registration-action/`, `e2e/tests/demo/c-registration-action.spec.ts`,
  `docs/composants/c-registration-action.md`
- Modifier : `tournois/[slug]/Cadre.tsx`, `dictionnaires/fiche-tournoi.{fr,en}.ts`, `AccountCorner` (seulement si sa
  session n'est pas exportable)
- Test : `page.test.tsx`

**Interfaces :**
- Consomme : la session partagée de la 5a (une seule requête par page), `GET /api/v1/tournois/{slug}/inscription`
  (`no-store`), `MonInscription`.
- Produit : `RegistrationAction(p: { slug: string; adresse: string; ouverte: boolean; motif: 'close' | 'complet' | null;
  teams: boolean; textes })`, composant client. Rendu serveur = la table de la tâche 2. Session ouverte : lit mon état
  sur toutes les épreuves et teams (priorité : ordre de la table) :

| État | Phrase (FR / EN) |
|---|---|
| `inscrit` | Vous êtes inscrit / You are registered |
| `attente-courriel` | Place tenue : confirmez votre e-mail / Spot held: confirm your email |
| `attente-accord` | Demande enregistrée, sans place réservée / Request saved, no spot reserved |
| `retire`, `null` | rendu du serveur inchangé |

Les trois premiers ajoutent le lien « Gérer mon inscription » / « Manage my registration » vers la page d'inscription, y
compris si le tournoi est complet : c'est la désinscription « depuis le tournoi ». Après la clôture, la page du lot 8
renvoie à « Contacter l'organisateur ».

- [ ] **Étape 1** : tests : anonyme → aucune requête, rendu inchangé ; chaque état, complet compris ; plusieurs épreuves ;
  500 et JSON illisible → rendu inchangé ; rendu serveur sans état. Voir échouer.
- [ ] **Étape 2** : implémenter, avec démonstration et fiche ; `aria-live="polite"`, hauteur réservée.
- [ ] **Étape 3** : `make test-cible` des composants et de la page, `make typecheck` ; cocher ; commit
  `feat(web): rappelle mon inscription sur la page d'un tournoi`.

---

### Tâche 4 : « Mon compte », mes tournois et messages

**Fichiers :**
- Créer : `(site)/compte/tournois/{page.tsx,actions.ts,tournois.scss}`
- Modifier : `compte/_composants/Sections.tsx`, `compte/garde.ts`, `api/compte.ts`, `dictionnaires/compte.{fr,en}.ts`
- Test : `compte/tournois/{page.test.tsx,actions.test.ts}`, `api/compte.test.ts`

**Interfaces :**
- Consomme : `exigerCompte`, `terminer`, `RegistrationList`, `Pagination`, `EmptyState`, `ErrorState`, `relayer`.
- Produit : `lireMesTournois(page?: number): Promise<Lecture<MesTournois>>` (type tiré de `schema.d.ts`, sans `as`,
  `no-store`) ; `enregistrerMessages(precedent, donnees): Promise<EtatFormulaire>` (`PATCH /compte/profil`) ;
  `/compte/tournois` et `/en/compte/tournois`, section « Mes tournois » / « My tournaments ».

« À venir » puis « Passés » ; une ligne à venir mène au tournoi et à sa page d'inscription (retrait et composition : rien
de dupliqué) ; une demande en attente d'accord se lit « sans place réservée ». Vide : texte et lien vers `/tournois`.
Bloc « Messages » : une case « Recevoir le rappel de la veille et les résultats », la phrase « Les autres messages sur vos
inscriptions sont toujours envoyés », formulaire sans JavaScript, redirection `?fait=messages`.

- [ ] **Étape 1** : tests : anonyme → connexion avec retour ; panne → `ErrorState` sans redirection ; deux listes, vides,
  page 2 ; liens exacts FR et EN ; case décochée envoie `rappels: false` ; `?fait=` inconnu ignoré ; `noindex` ; compte
  sans profil de joueur : listes vides. Voir échouer.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/app/[langue]/(site)/compte apps/web/src/api/compte.test.ts"` et
  `make typecheck` verts ; cocher ; commit `feat(web): montre mes tournois et mes messages dans mon compte`.

---

### Tâche 5 : tests navigateur existants et préchauffage

**Fichiers :** `e2e/outils/prechauffage.ts`, `e2e/tests/*.spec.ts`.
Préalable : `make agent-up LOT=11-ouverture PROFIL=complet BASE=feature/inscription`, `make e2e-fixtures`, jeton e2e.

| Fichier | Changement |
|---|---|
| `prechauffage.ts` | `/compte/tournois` et un `/tournois/<slug>/inscription` attendus en 307 |
| `habillage.spec.ts` | ces deux modèles : **exactement** 307 vers `/connexion` pour un visiteur |
| `parcours-4a.spec.ts` | « aucune inscription » devient : bouton sur un tournoi ouvert seulement |
| `tournoi.spec.ts` | `/i/<code>` ou `/t/<code>` selon `lien.prefixe` ; bouton et cible |
| `tournois`, `calendrier`, `accueil`, `jeu`, `lieu`, `communaute` `.spec.ts` | statut égal à l'API |
| `entete-compte.spec.ts` | « la même page pour tous » : un tournoi ouvert, tout `<main>` comparé |

- [ ] **Étape 1** : modifier les tests ; chercher le reste par `git grep -nE "inscri|Register|/t/" -- apps/web/e2e/tests`.
- [ ] **Étape 2** : `make e2e ARGS="<fichiers touchés>"` vert ; un défaut hors des fichiers du lot est signalé.
- [ ] **Étape 3** : cocher ; commit `test(web): adapte les parcours à l'ouverture des inscriptions`.

---

### Tâche 6 : parcours de bout en bout

**Fichiers :** créer `e2e/tests/parcours-5b.spec.ts` (traversées ; le détail reste aux fichiers des lots 4, 8, 9).

FR et EN, QR et pages publiques **sans JavaScript** ; parcours qui écrivent aux largeurs 375 et 1440 seulement (condition
sur `testInfo.project.name`, commentée ; ailleurs : affichage des étapes, sans `skip`). Chaque test **retire** à la fin
les places qu'il a prises.

- [ ] « majeur, avec compte » : compte neuf confirmé par Mailpit, fiche, « S'inscrire », règlement, confirmation ;
  « Vous êtes inscrit » ; « Mes tournois » ; un seul e-mail, avec l'agenda joint ; désinscription, absent des
  participants.
- [ ] « majeur, par le QR » : `/i/<code>`, confirmation ; pseudo absent des participants tant que l'e-mail n'est pas
  confirmé, présent après le lien de Mailpit ; renvoi du même formulaire : même page, une seule ligne.
- [ ] « mineur, par le QR » : 15 ans → bloc responsable, saisie gardée sauf mot de passe → confirmation sans place ;
  pseudo absent des participants, de l'API et du HTML, avant et après la confirmation ; `/accord/<jeton>` accepté →
  présent ; e-mail au mineur et copie au responsable.
- [ ] « teams » : le QR mène à la page, « Le capitaine inscrit la team » ; un compte neuf ne peut rien ; le capitaine de
  démonstration réservé aux tests inscrit puis retire sa team (375 seul) ; les non alignables : ni nom ni nombre.
- [ ] « fermés » : `/i/<code>` clos ou complet : état et lien vers la page, sans formulaire ; la fiche partage `t`.
- [ ] « partage » : tournoi ouvert, « Partager » donne `/i/<code>` et `/qr/i/<code>` ; `GET /i/<code>` répond 200 sans
  redirection.
- [ ] Clavier, `verifierAccessibilite`, aucun débordement : fiche ouverte, « Mes tournois », page du QR.
- [ ] `make e2e ARGS="tests/parcours-5b.spec.ts"` vert ; cocher ; commit
  `test(web): parcourt l'inscription de bout en bout`.

---

### Tâche 7 : poids, contrôle visuel, § 12, README

**Fichiers :** créer `apps/web/poids/compte-tournois.json` (`/compte/tournois`, `standard`, si la mesure ouvre une
session ; sinon ne pas le créer et le signaler) ; `docs/superpowers/specs/README.md`.

- [ ] `make poids` vert : accueil, annuaire, tournoi, inscription, mes tournois ; `/i/<code>` ≤ 30 Ko, 0 JavaScript, 0
  police. Noter la marge de la fiche, qui gagne du JavaScript, et le temps de `/i/<code>` estimé à 400 kbit/s.
- [ ] Contrôle visuel aux cinq largeurs, FR et EN : fiche (ouverte, complète, close, team, inscrit), annuaire,
  calendrier, accueil, « Mes tournois », inscription, `/i/<code>` (formulaire, bloc mineur, confirmation, fermé). À 375
  et 1440 contre `design/screens/L2-competitions/Tournoi.jpg` et
  `design/screens/L5-compte-inscription/Inscription QR.jpg`, § 4 compris.
- [ ] Nommer au rapport le test de chaque critère du § 12 ; sans preuve : compléter ou signaler. Lire les tests des lots 1
  (20 demandes pour une place, frontières, 24 h, sur place) et 2 (deux déplacements, un seul message).
- [ ] `README.md` des specs : retirer le réglé, ajouter l'ouvert (relecture juridique du § 10).
- [ ] Cocher ; commit `docs(specs): met à jour les points à trancher après la 5b`.

---

### Tâche 8 : vérification du lot

**Fichiers :** aucun nouveau (corrections dans ceux du lot).

- [ ] `make lint`, `make typecheck`, `make test-cible T="apps/web/src"` verts.
- [ ] `make coverage-diff BASE=feature/inscription` : 100 % du code modifié (pas en même temps que `test-cible`).
- [ ] `make check-generated` et `make migrations-check` (sans changement attendu).
- [ ] `make e2e-fixtures`, les fichiers e2e touchés (jeton du superviseur ; suite complète en CI), `make poids`.
- [ ] Périmètre : `make devteam-perimetre LOT=11-ouverture PLAN=docs/superpowers/plans/inscription/11-ouverture.md BASE=origin/feature/inscription` ;
  attendu : « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, poids, critères sans
  preuve, points à signaler.
