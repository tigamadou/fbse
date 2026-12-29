# Ouverture des tournois — Plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche, tests d'abord, cases `- [ ]`.

**Objectif** : « Tournois » et « Calendrier » sont ouverts ensemble sur tout le site, tous les changements du § 10 sont
visibles, aucun lien n'est mort, et le § 14 est parcouru critère par critère.

**Architecture** : l'ouverture tient au registre (`src/config/navigation.ts`) : en-tête, pied, raccourcis 404 et les liens
écrits avec `adresseDisponible` le suivent (accueil, article, lignes de `TournamentList` d'un jeu, d'un lieu, d'une
communauté). Restent à écrire : la bascule liste et calendrier, les liens entre les pages des lots 11 à 14, les « Voir
tout » filtrés. Aucun changement d'API.

**Stack** : Next.js (composants serveur), Vitest avec fausse API `node:http`, Playwright.

**Spec** : `docs/superpowers/specs/2026-12-28-4a-tournois.md` (§ 17 ; elle fait autorité). Plan de la mission `tournois`,
lot `15-ouverture`, 15e de 15 lots.

## Exécution

- **Mission** : `tournois` · **Issue** : à compléter au lancement
- **Branche** : `feature/tournois-15-ouverture` · **Base** : `feature/tournois` · **Profil** : complet
- **Dépendances** : lots 1 à 14 fusionnés dans la base avant de démarrer.
- Commandes `make` dans le worktree du lot.
- En exécution automatisée, un commit par tâche sur la branche du lot (ailleurs, jamais) : Conventional Commits en
  français, une ligne, sans numéro d'issue, sans trailer, **sans mention de co-auteur IA**. Sinon, aucun commit sans
  demande. Ni `--force` ni `--no-verify`.

## Avancement

Statut : 🟡 en cours · Prochaine tâche : 4

- [x] **Tâche 1** Bascule liste et calendrier · `feature/tournois-15-ouverture`
- [x] **Tâche 2** Liens entre les pages de la mission
- [x] **Tâche 3** « Voir tout » filtrés d'un jeu, d'un lieu et d'une communauté
- [ ] **Tâche 4** Ouverture des deux clés et tests unitaires
- [ ] **Tâche 5** Tests navigateur existants
- [ ] **Tâche 6** Parcours d'ensemble
- [ ] **Tâche 7** En-tête, poids, contrôle visuel, § 14, README des specs
- [ ] **Tâche 8** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ · 🟡 · ✅. Cocher **après tests verts** ; en cas d'interruption, noter sous `> Reprise :` l'étape et les fichiers.

## Fichiers du lot (exclusifs)

Registre, proxy, habillage, textes, pages :

- `apps/web/src/config/**`
- `apps/web/src/fiches/**`
- `apps/web/src/proxy.test.ts`
- `apps/web/src/composants/SiteHeader/**`
- `apps/web/src/composants/SiteFooter/**`
- `apps/web/src/composants/Introuvable/**`
- `apps/web/src/composants/TournamentList/**`
- `apps/web/src/composants/Card/**`
- `apps/web/src/i18n/dictionnaires/habillage.*`
- `apps/web/src/i18n/dictionnaires/erreurs.*`
- `apps/web/src/i18n/dictionnaires/accueil.*`
- `apps/web/src/i18n/dictionnaires/article.*`
- `apps/web/src/i18n/dictionnaires/fiche-jeu.*`
- `apps/web/src/i18n/dictionnaires/lieux.*`
- `apps/web/src/i18n/dictionnaires/communautes.*`
- `apps/web/src/app/[langue]/(site)/*`
- `apps/web/src/app/[langue]/(site)/actualites/**`
- `apps/web/src/app/[langue]/(site)/jeux/**`
- `apps/web/src/app/[langue]/(site)/lieux/**`
- `apps/web/src/app/[langue]/(site)/communautes/**`
- `apps/web/src/app/[langue]/(site)/tournois/**`
- `apps/web/src/app/[langue]/(site)/calendrier/**`
- `apps/web/src/app/[langue]/(site)/joueurs/**`
- `apps/web/src/app/[langue]/(site)/teams/**`
- `apps/web/src/styles/**`

Composants des lots 7, 8, 9, 14 (défauts vus en page) :

- `apps/web/src/composants/DirectoryFilters/**`
- `apps/web/src/composants/SearchBox/**`
- `apps/web/src/composants/FilterChips/**`
- `apps/web/src/composants/TournamentDirectory/**`
- `apps/web/src/composants/GameFilter/**`
- `apps/web/src/composants/Calendar/**`
- `apps/web/src/composants/CalendarDay/**`
- `apps/web/src/composants/Agenda/**`
- `apps/web/src/composants/TournamentHeader/**`
- `apps/web/src/composants/TournamentSteps/**`
- `apps/web/src/composants/TournamentRules/**`
- `apps/web/src/composants/TournamentInfo/**`
- `apps/web/src/composants/ParticipantList/**`
- `apps/web/src/composants/PlayedTournaments/**`
- `apps/web/src/composants/PlayerDirectory/**`
- `apps/web/src/composants/TeamDirectory/**`
- `apps/web/src/composants/ProfileHeader/**`
- `apps/web/src/composants/TeamHeader/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-directory-filters/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-search-box/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-filter-chips/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-game-filter/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-calendar*/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-agenda/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-tournament-*/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-participant-list/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-play*/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-team-*/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-profile-header/**`
- `apps/web/e2e/tests/demo/c-directory-filters.spec.ts`
- `apps/web/e2e/tests/demo/c-search-box.spec.ts`
- `apps/web/e2e/tests/demo/c-filter-chips.spec.ts`
- `apps/web/e2e/tests/demo/c-game-filter.spec.ts`
- `apps/web/e2e/tests/demo/c-calendar*.spec.ts`
- `apps/web/e2e/tests/demo/c-agenda.spec.ts`
- `apps/web/e2e/tests/demo/c-tournament-*.spec.ts`
- `apps/web/e2e/tests/demo/c-participant-list.spec.ts`
- `apps/web/e2e/tests/demo/c-play*.spec.ts`
- `apps/web/e2e/tests/demo/c-team-*.spec.ts`
- `apps/web/e2e/tests/demo/c-profile-header.spec.ts`
- `docs/composants/c-directory-filters.md`
- `docs/composants/c-search-box.md`
- `docs/composants/c-filter-chips.md`
- `docs/composants/c-game-filter.md`
- `docs/composants/c-calendar*.md`
- `docs/composants/c-agenda.md`
- `docs/composants/c-tournament-*.md`
- `docs/composants/c-participant-list.md`
- `docs/composants/c-play*.md`
- `docs/composants/c-team-*.md`
- `docs/composants/c-profile-header.md`

Nouveau composant (démonstration, test et fiche : `c-tournament-*` ci-dessus) :

- `apps/web/src/composants/TournamentViewSwitch/**` [nouveau]

Bout en bout et documents :

- `apps/web/e2e/outils/adresses.json`
- `apps/web/e2e/tests/*.spec.ts`
- `docs/superpowers/specs/README.md`
- `apps/web/e2e/outils/prechauffage.ts`
- `apps/web/src/i18n/dictionnaires/tournois.*`
- `apps/web/src/i18n/dictionnaires/calendrier.*`
- `apps/web/src/i18n/dictionnaires/fiche-tournoi.*`
- `apps/web/src/i18n/dictionnaires/fiche-joueur.*`
- `apps/web/src/i18n/dictionnaires/fiche-team.*`
- `apps/web/src/i18n/dictionnaires/annuaires.*`
- `docs/superpowers/plans/tournois/15-ouverture.md` (ce plan : Avancement)

## Fichiers en lecture seule

- `apps/api/**` (`demo.py` : adresses de démonstration), `apps/web/src/api/**`
- `apps/web/src/proxy.ts`, les autres fichiers de `apps/web/e2e/outils/`, `apps/web/poids/**`, `scripts/**`, `make/**`, `compose*.yml`, `docker/**`
- le dictionnaire `partage` ; `design/**`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## Arbitrages de la relecture croisée

Rendus le 2026-12-28 ; ils l'emportent sur le reste du plan.

- `apps/web/e2e/outils/prechauffage.ts` est à ce lot : `/tournois` rejoint `LISTES_A_FICHES`, et l'onglet des participants est compilé avant les tests.
- Les dictionnaires `tournois`, `calendrier`, `fiche-tournoi`, `fiche-joueur`, `fiche-team` et `annuaires` sont aussi à ce lot, pour un défaut vu en page.
- Les liens des lots 11 à 14 passent déjà par `adresseDisponible` : la tâche 2 prouve qu'ils s'ouvrent, et n'ajoute que ceux qui manquent.
- Bascule : `departement` est gardé ; `jeu` ne passe au calendrier que s'il y en a un seul.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base, de l'ORM ni de `fetch` (fausse API par `node:http`).
  Ne jamais modifier le code de production pour faire passer un test (le signaler). 100 % du code modifié couvert. Ni
  `retry` ni attente fixe. Commandes : cibles `make` seulement (`git grep` pour chercher).
- Un test unitaire **pose lui-même** l'état du registre qu'il suppose, ouvert ou fermé, et le rend après chaque test.
- Composants serveur, liens utilisables sans JavaScript, tokens existants, aucun texte en dur, FR et EN.
- Aucun nom, adresse ni date de démonstration dans le code de production. La démonstration est datée du jour du
  chargement : les tests navigateur **lisent adresses et dates par l'API**, et n'écrivent aucune date.
- Signatures du § 17 et plafonds de `scripts/poids-plafonds.json` inchangés.
- Dans un test navigateur, attendre `attendreHydratation` avant de cliquer un contrôle repris par React.
- Les noms de fichiers et de tests des lots 1 à 14 sont ceux du § 17 : **relire chaque fichier** avant de l'écrire.

## Points de revue

1. Les deux clés s'ouvrent dans le même commit, avec `adresses.json` ; `circuits`, `resultats`, `classements` restent fermés.
2. Registre fermé : aucun lien vers les tournois. Ouvert : aucun lien mort (brouillon nulle part, agenda absent si terminé
   ou annulé, onglet « Participants » seulement avec des inscrits).
3. Mineurs : aucun nouveau lien vers un participant non affichable ; une team inscrite ne dit aucun nombre d'alignés ; un
   tournoi Jeunes n'a ni participant, ni ligne dans un profil.
4. « Voir tout » : le filtre de l'adresse est bien appliqué et montré par l'annuaire (jamais ignoré en silence) ; « passés »
   mène à `statut=termine`.
5. Aucun « S'inscrire » ; « Inscriptions ouvertes » nulle part, FR et EN.
6. En-tête à sept rubriques sur une ligne à 1280 px en anglais.
7. Aucun test existant affaibli : une liste ou un compte change, l'assertion reste exacte.

Pour toute UI : test de bout en bout **et** contrôle visuel à 375, 768, 1024, 1440 et 1920 px, FR et EN.

---

### Tâche 1 : bascule liste et calendrier

**Fichiers :**
- Créer : `composants/TournamentViewSwitch/{TournamentViewSwitch.tsx,tournament-view-switch.scss,TournamentViewSwitch.test.tsx}`,
  démonstration `c-tournament-view-switch/`, `e2e/tests/demo/c-tournament-view-switch.spec.ts`,
  `docs/composants/c-tournament-view-switch.md`
- Modifier : `(site)/tournois/page.tsx`, `(site)/calendrier/page.tsx`, `dictionnaires/habillage.{fr,en}.ts`
- Test : les `page.test.tsx` des deux pages

**Interfaces :**
- Consomme : `Parametres`, `adresseAvec` (`FilterChips/adresse`), `adresseDisponible`.
- Produit : `TournamentViewSwitch(p: { langue: Langue; vue: 'liste' | 'calendrier'; parametres: Parametres }): ReactNode`.
  Un `<nav>` nommé, deux liens : « Liste » vers `/tournois`, « Calendrier » vers `/calendrier` ; sur le calendrier le
  second se lit « Mois » (maquette 8a). `aria-current="true"` sur la vue affichée. Rien si l'une des deux pages est fermée.
  Libellés : `habillage.vues` (`titre`, `liste`, `calendrier`, `mois` ; EN « List », « Calendar », « Month »).
- Paramètres portés d'une vue à l'autre : `departement`, et `jeu` s'il y en a un seul ; rien d'autre. Vérifier ce que lit le
  calendrier livré (un ou plusieurs `jeu`, `departement=en-ligne`) : ne porter que ce que la page visée applique.

Placement : à droite de la ligne « Trier par » de l'annuaire et de la barre de filtres du calendrier (captures 7a et 8a),
à toutes les largeurs ; en mobile il tient lieu du bouton « Agenda » de 7b. « Semaine » n'existe pas (§ 4). Si le lot 11 ou
12 a déjà une bascule, la reprendre.

- [ ] **Étape 1** : tests « deux liens, la vue affichée courante » (FR, EN, `href` et textes exacts), « garde jeu et
  departement, retire page, tri, mois, jour », « une page fermée : rien » ; dans chaque page, « la bascule est présente ».
  Voir échouer.
- [ ] **Étape 2** : implémenter, avec démonstration (registre complet) et fiche.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/composants/TournamentViewSwitch apps/web/src/app/[langue]/(site)/tournois apps/web/src/app/[langue]/(site)/calendrier"`
  vert ; `make e2e ARGS="tests/demo/c-tournament-view-switch.spec.ts"` ; cocher ; commit
  `feat(web): bascule entre la liste et le calendrier des tournois`.

---

### Tâche 2 : liens entre les pages de la mission

**Fichiers :**
- Modifier : `(site)/tournois/page.tsx`, `(site)/tournois/[slug]/**`, `(site)/calendrier/page.tsx`,
  `(site)/joueurs/**`, `(site)/teams/**` (seulement là où un lien manque)
- Test : leurs `page.test.tsx`

**Interfaces :**
- Consomme : `TournamentDirectory adresse`, `Calendar adresse`, `Agenda adresse`, `CalendarDay adresse`,
  `TournamentHeader agenda? adresseLieu? adresseOrganisateur?`, `ParticipantList adresseJoueur adresseTeam`,
  `PlayedTournaments adresse adresseTeam?` (§ 17).
- Produit : toute adresse vers la page d'un autre lot s'écrit avec `adresseDisponible(cle, langue, slug)`
  (`tournois`, `lieux`, `communautes`, `joueurs`, `teams`, `contact`).

Table des liens attendus, registre ouvert :

| Depuis | Vers |
|---|---|
| Ligne de l'annuaire, case et agenda du calendrier, panneau du jour | `/tournois/<slug>` |
| En-tête d'un tournoi : lieu publié, communauté organisatrice (rien pour « FBSE ») | `/lieux/<slug>`, `/communautes/<slug>` |
| Participants : joueur, team | `/joueurs/<slug>`, `/teams/<slug>` |
| Bloc « Tournois » d'un joueur et d'une team, pages paginées | `/tournois/<slug>` |
| « Organiser un tournoi » (calendrier), « Contacter l'organisateur » (si livré) | `/contact?objet=tournoi`, `/contact` |

Les onglets, filtres, pagination et fils d'Ariane écrits avec `localiser` restent.

- [ ] **Étape 1** : pour chaque ligne de la table, un test par page : registre ouvert → `href` exact (FR, EN) ; fermé → nom
  écrit, aucun `href` ; lieu non publié ou organisateur nul → aucun lien. Voir échouer (noter les tests verts d'emblée).
  Les tests des lots 11 à 14 qui attendent « aucun lien » posent désormais le registre fermé.
- [ ] **Étape 2** : brancher les adresses manquantes.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/app/[langue]/(site)"` et `make typecheck` verts ; cocher ; commit
  `feat(web): relie les pages des tournois au reste du site`.

---

### Tâche 3 : « Voir tout » filtrés

**Fichiers :**
- Modifier : `(site)/jeux/[slug]/page.tsx`, `(site)/lieux/[slug]/page.tsx`, `(site)/communautes/[slug]/page.tsx`, leurs
  `.scss`, `dictionnaires/{lieux,communautes}.{fr,en}.ts`
- Test : leurs `page.test.tsx`

**Interfaces :**
- Consomme : paramètres `jeu`, `lieu`, `communaute`, `statut=termine` de `/tournois` (§ 17).
- Produit, avec `base = adresseDisponible('tournois', langue)` :

| Page | Bloc « à venir » | Bloc « passés » |
|---|---|---|
| Jeu actif | `base?jeu=<slug>` | `base?jeu=<slug>&statut=termine` |
| Jeu désactivé | pas de « Voir tout » (règle de la 3c) | idem |
| Lieu | `base?lieu=<slug>` | `base?lieu=<slug>&statut=termine` |
| Communauté | `base?communaute=<slug>` | `base?communaute=<slug>&statut=termine` |

Lieux et communautés : même balisage que le « Voir tout » de `jeux/[slug]` (`Link`, `prefetch={false}`, titre du bloc en
`u-sr-only`, flèche masquée) ; textes `voirTout` « Voir tout » / « See all ». L'accueil garde `/tournois` sans filtre.

- [ ] **Étape 1** : tests. `jeux` : les deux adresses `/tournois` de « pages ouvertes », « tournois %s, communautés %s » et
  « tout ouvert » prennent le filtre ; ajouter « jeu désactivé : aucun “Voir tout” de tournois, les lignes gardent leur
  lien ». `lieux` et `communautes` : « Voir tout filtré par bloc » (adresses et noms accessibles exacts), « bloc vide : ni
  titre ni lien », « registre fermé : aucun ». Voir échouer.
- [ ] **Étape 2** : implémenter. Puis vérifier sur la page réelle que `/tournois?lieu=` et `?communaute=` montrent le filtre
  appliqué et l'effacent seul ; sinon corriger dans `tournois/page.tsx`, test d'abord.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/app/[langue]/(site)/jeux apps/web/src/app/[langue]/(site)/lieux apps/web/src/app/[langue]/(site)/communautes"`
  vert ; cocher ; commit `feat(web): filtre les « Voir tout » des tournois d'un jeu, d'un lieu et d'une communauté`.

---

### Tâche 4 : ouverture des deux clés et tests unitaires

**Fichiers :**
- Modifier : `config/navigation.ts` (`disponible: true` sur `tournois` et `calendrier`), `e2e/outils/adresses.json`
  (`/tournois`, `/calendrier`), `e2e/outils/prechauffage.ts`
- Test : voir la table

`NAVIGATION`, `PIED`, `raccourcis.ts` et les libellés ne changent pas. `courant()` allume « Compétitions » en `true` sur
`/calendrier`. La 404 donne alors « Compétitions », « Joueurs », « Communautés », « La Fédération » ; « Actualités » sort.
Fiches et proxy : entrées posées par les lots 4 et 5 ; les vérifier, sans les refaire.

| Fichier | Attente à changer |
|---|---|
| `config/navigation.test.ts`, « pages disponibles » | la liste commence par `tournois`, `calendrier` ; titre |
| `SiteHeader.test.tsx`, « registre réel » | barre : `/tournois` en tête ; titre |
| `SiteFooter.test.tsx`, « registre réel » | **4** `<nav>` ; colonne « Compétitions » : `/tournois`, `/calendrier` ; repérer les colonnes par titre |
| `Introuvable.test.tsx`, « registre réel » | « Compétitions » / « Competitions » premier, « Communautés » troisième |
| `raccourcis.test.ts`, « registre réel » | `tournois, joueurs, communautes, federation` |
| `communautes/[slug]/page.test.tsx`, `lieux/[slug]/page.test.tsx`, `actualites/[slug]/page.test.tsx` | posent leur état (tâche 3) ; relancer |

Ajouter : `navigation.test.ts` « “tournois” et “calendrier” sont ouvertes, “circuits”, “resultats”, “classements” fermées » ;
`SiteHeader/navigation.test.ts` « sur /calendrier, Compétitions est la rubrique courante » ; `proxy.test.ts` : `/calendrier`,
`/tournois/x/participants` dans les tables de fiches si les lots 4 et 5 ne l'ont pas fait.

- [ ] **Étape 1** : modifier les tests ; voir échouer `make test-cible T="apps/web/src/config apps/web/src/composants apps/web/src/proxy.test.ts"`.
- [ ] **Étape 2** : ouvrir le registre, compléter `adresses.json`.
- [ ] **Étape 3** : `make test-cible T="apps/web/src"` et `make typecheck` verts ; cocher ; commit
  `feat(web): ouvre les tournois et le calendrier`.

---

### Tâche 5 : tests navigateur existants

**Fichiers (tests seuls) :** `e2e/tests/*.spec.ts`.
Préalable : `make agent-up LOT=15-ouverture PROFIL=complet BASE=feature/tournois`, `make e2e-fixtures`, jeton e2e.

| Fichier | Changement |
|---|---|
| `jeu.spec.ts` (« tous les blocs ») | remplacer `toHaveCount(0)` sur `/tournois` : chaque ligne est un lien en 200 ; les deux « Voir tout » filtrés |
| `communaute.spec.ts` (« La page des tournois n'est pas ouverte ») | idem ; adapter aussi le titre et le commentaire |
| `lieu.spec.ts` | lignes liées en 200 et « Voir tout » filtré |
| `article.spec.ts` (« Tournoi lié ») | `a.p-article__tournoi` : un lien, « Voir », cible en 200 |
| `accueil.spec.ts` | cartes de tournoi liées en 200 ; « Voir tout » vers `/tournois` ; bouton « Voir les compétitions » quand le héros sans article est montré |
| `erreurs.spec.ts` | premier raccourci `${prefixe}/tournois`, deuxième `/joueurs`, troisième `/communautes` |
| `navigation.spec.ts` | 7 rubriques à 1024, 1279, 1280 ; pied « Compétitions » : `/tournois`, `/calendrier` ; « Compétitions » / « Competitions » allumée `page` puis `true` sur une fiche et sur `/calendrier` |
| `habillage.spec.ts` | `modele()` : `/tournois/:slug` et `/tournois/:slug/participants` distincts ; `*.ics` compté comme fichier (jamais `page.goto`) ; `ouverts` attend `/tournois`, `/calendrier`, les deux modèles ; 44 px et fil d'Ariane sur les nouvelles pages (FR, EN) ; durée re-mesurée, `setTimeout` ajusté avec la mesure en commentaire |
| `joueur`, `team`, `tournois`, `tournoi`, `calendrier` `.spec.ts` | toute attente « aucun lien » devient un `href` exact en 200 |

Chercher le reste : `git grep -nE "tournois|calendrier|toHaveCount\(0\)" -- apps/web/e2e/tests`.

- [ ] **Étape 1** : modifier les tests ; adresses lues par l'API.
- [ ] **Étape 2** : `make e2e ARGS="<fichiers touchés>"` vert. Défaut de production : corrigé dans les fichiers du lot, test
  d'abord ; hors lot : signalé.
- [ ] **Étape 3** : cocher ; commit `test(web): adapte les parcours à l'ouverture des tournois`.

---

### Tâche 6 : parcours d'ensemble

**Fichiers :**
- Créer : `e2e/tests/parcours-4a.spec.ts` (traversées entre pages, sur le modèle de `parcours-3c.spec.ts` ; le détail de
  chaque page reste dans son fichier)

En `/` et `/en`, sans JavaScript sauf mention ; slugs et dates lus par `/api/v1/…`. Un cas introuvable dans la
démonstration fait échouer le test (jamais de `skip`).

- [ ] « de l'accueil à un tournoi, puis à ses participants » : carte, fiche, onglet, un joueur, son bloc « Tournois », retour.
- [ ] « trouver un tournoi » : en-tête « Compétitions », filtre par jeu puis département, ligne, fiche.
- [ ] « liste, calendrier, jour, tournoi » : la bascule garde le jeu ; un jour occupé, son panneau ou son agenda, la fiche.
- [ ] « jeu, lieu, communauté → annuaire filtré » : chaque « Voir tout » ; toutes les lignes affichées sont dans la réponse
  de l'API avec ce filtre ; le filtre s'efface.
- [ ] « article → tournoi » ; « tournoi → lieu → Voir tout » ; « team inscrite → team → tournoi joué ».
- [ ] « agenda » : `agenda.ics` répond 200 en `text/calendar`, `DTSTART` en temps universel = heure du Bénin moins une heure
  (contexte Playwright en `Pacific/Auckland`) ; absent d'un tournoi terminé, 404 pour un annulé.
- [ ] « partage » : `/t/<code>` mène à la fiche ; `/qr/t/<code>` répond 200.
- [ ] « brouillon » : absent de l'annuaire et du calendrier ; page, `/participants` et `agenda.ics` en 404 (le slug et le code
  du brouillon se lisent dans les `demo.py` ; lien court en 404).
- [ ] « annulé » : absent de la liste par défaut et du calendrier, visible par `statut=annule`, fiche en 200.
- [ ] « mineurs » : tournoi à non affichés : compte écrit, aucun de leurs noms (charge RSC comprise, `page.content()`) ; team
  inscrite sans nombre d'alignés ; tournoi Jeunes sans participant.
- [ ] « aucune inscription » : ni « S'inscrire » / « Register » en bouton ou lien, ni « Inscriptions ouvertes » /
  « Registration open » sur l'accueil, l'annuaire, le calendrier, les fiches.
- [ ] « confidentialité » : version 0.5 en FR et EN (mettre à jour `parcours-3c.spec.ts` si le lot 10 ne l'a pas fait).
- [ ] `verifierAccessibilite` et débordement nul (avec JavaScript) sur l'annuaire, le calendrier, la fiche, les
  participants, aux cinq largeurs ; au clavier : bascule, puis un jour de la grille.
- [ ] `make e2e ARGS="tests/parcours-4a.spec.ts"` vert ; cocher ; commit `test(web): parcourt les tournois de bout en bout`.

---

### Tâche 7 : en-tête, poids, contrôle visuel, § 14, README

**Fichiers :**
- Modifier : `docs/superpowers/specs/README.md` ; `SiteHeader/*.scss`, `src/styles/**` seulement si un défaut est mesuré

- [ ] En-tête : `navigation.spec.ts` « sur une ligne autour de son seuil » pour `/en/tournois` et `/en/communautes`. Un échec
  se corrige par les espacements existants, jamais en masquant une entrée ni en déplaçant le seuil sans le signaler.
- [ ] `make poids` vert, sans relever de plafond : `/`, `/jeux/…`, `/lieux/…`, `/communautes/…`, `/actualites/…`, annuaire,
  calendrier, fiche, participants (48), joueurs, teams. Noter les chiffres dans le rapport.
- [ ] Contrôle visuel à 375, 768, 1024, 1440 et 1920 px, FR et EN : en-tête, menu, pied à quatre colonnes, 404, accueil,
  jeu, lieu, communauté, article, joueur, team, les quatre pages des tournois. Comparer à 375 et 1440 à
  `design/screens/L2-competitions/{Tournois,Tournoi}.jpg`, § 4 compris.
- [ ] Pour chaque critère du § 14, nommer le test qui le prouve ; un critère sans preuve est complété ou signalé.

| Critère du § 14 (abrégé) | Prouvé par | Contrôle du lot 15 |
|---|---|---|
| Filtres, tri, états vides, panne, sans JavaScript | 4, 11 | `tournois.spec`, « trouver un tournoi » |
| Calendrier : deux années, plusieurs semaines, jour vide, clavier | 4, 8, 12 | `calendrier.spec`, parcours |
| Aucun bouton d'inscription ni « Inscriptions ouvertes » | 1, 9, 13 | « aucune inscription » |
| Non affichable absent de l'API et compté | 2, 5 | « mineurs » |
| Team sans nombre d'alignés ; Jeunes sans participant | 2, 5, 6, 9 | « mineurs » |
| Deux inscriptions à la dernière place | 2 | relecture du test |
| Agenda à la bonne heure depuis un autre fuseau | 5, 13 | « agenda » ; Google et Apple : vérification **à la main par le porteur** |
| Brouillon en 404 ; annulé visible, hors des nombres | 1, 5, 6 | « brouillon », « annulé » |
| § 10 visible, sans lien mort | 14, **15** | tâches 1 à 6, `habillage.spec` |
| Captures à 375 et 1440, pas de débordement ailleurs | 11, 12, 13 | contrôle visuel |
| `make poids`, WCAG, `ci-ok`, 100 % du code modifié | tous | tâches 7 et 8 |

- [ ] `README.md` des specs, « Points à trancher » : **retirer** les deux points réglés par la 4a (déclencheur « Partager » ;
  tournois des fiches d'un lieu et d'une communauté, « Voir tout » et texte « lieu »). Garder « 3b à 4c » et « 4a à 5a ».
  N'ajouter qu'un point réellement resté ouvert et signalé.
- [ ] Cocher ; commit `docs(specs): retire les points réglés par la 4a`.

---

### Tâche 8 : vérification du lot

**Fichiers :** aucun nouveau (corrections dans ceux du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src"`.
- [ ] `make coverage-diff BASE=feature/tournois` : 100 % du code modifié (pas en même temps que `test-cible`).
- [ ] `make check-generated` et `make migrations-check` (sans changement attendu).
- [ ] `make e2e-fixtures`, puis les fichiers e2e touchés avec le jeton du superviseur ; la suite complète est laissée à la CI.
- [ ] `make poids`.
- [ ] Périmètre : `make devteam-perimetre LOT=15-ouverture PLAN=docs/superpowers/plans/tournois/15-ouverture.md BASE=origin/feature/tournois` ;
  attendu : « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, poids mesurés, critères du
  § 14 sans preuve, points à signaler.
