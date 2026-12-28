# Ouverture des circuits et des classements : plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche, tests d'abord, cases `- [ ]`.

**Objectif** : « Circuits » et « Classements » sont ouverts sur tout le site, chaque lien entre pages a son test, aucun
lien n'est mort, et chaque critère du § 12 a sa preuve.

**Architecture** : l'ouverture tient au registre (`src/config/navigation.ts`) : le pied de page et tous les liens écrits
avec `adresseDisponible` le suivent. Le reste est des tests : liens, parcours d'ensemble, parcours existants. Aucun
changement d'API. Modèle : plan `brackets-matchs/16-ouverture.md`.

**Stack** : Next.js (composants serveur), Vitest avec fausse API `node:http`, Playwright.

**Spec** : `docs/superpowers/specs/2026-12-28-4c-circuits-classements.md` (§ 7, § 8, § 12, § 15 ; elle fait autorité).
Plan de la mission `circuits-classements`, lot `13-ouverture`, 13e de 13 lots.

## Exécution

- **Mission** : `circuits-classements` · **Issue** : à compléter au lancement
- **Branche** : `feature/circuits-classements-13-ouverture` · **Base** : `feature/circuits-classements` · **Profil** : complet
- **Dépendances** (à fusionner avant) : tous les autres lots.
- Commandes `make` dans le worktree du lot.
- En exécution automatisée, un commit par tâche sur la branche du lot : Conventional Commits en français, une ligne,
  sans numéro d'issue, sans trailer, **sans mention de co-auteur IA**. Sinon, aucun commit sans demande. Ni `--force`
  ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Ouverture de « Circuits » et « Classements » · `feature/circuits-classements-13-ouverture`
- [ ] **Tâche 2** Tests navigateur existants, robot des liens et préchauffage
- [ ] **Tâche 3** Parcours des liens entre pages
- [ ] **Tâche 4** Parcours des critères d'acceptation
- [ ] **Tâche 5** Poids, contrôle visuel, § 12, README des specs
- [ ] **Tâche 6** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ · 🟡 · ✅. Cocher **après tests verts** ; en cas d'interruption, noter sous `> Reprise :` l'étape et les fichiers.

## À vérifier au lancement

À confronter au code avant la tâche 1 ; un écart se signale.

- 4a : `PIED`, `e2e/tests/parcours-4a.spec.ts`, `tournois` et `calendrier` ouverts, `modele()` de `habillage.spec.ts`.
- 4b : `resultats` ouvert ; colonne « Compétitions » = `['tournois','circuits','calendrier','resultats','classements']` ;
  `e2e/tests/parcours-4b.spec.ts` ; `adresseMatch` (`src/api/palmares.ts`).
- Lot 3 : adresses de démonstration ; slug et code `tk26` du circuit Tekken 2026 ; circuit de 2025 ; ligue en un tournoi ;
  pseudo et département du mineur au rang 3 (lus dans son `demo.py`) ; égalité parfaite ; catégorie Féminin ; team MLBB.
- Lot 4 : `GET /api/v1/classements?jeu=&categorie=&departement=&page=&langue=` rend `Classement` (§ 15) ;
  `/api/v1/classements/export.csv` ; `etats/classements`.
- Lot 5 : `GET /api/v1/circuits`, `/circuits/{slug}` (`Circuits`, `FicheCircuit`), exports, états.
- Lot 6 : `FicheJeu.classement` et `.circuits` ; `rangs` de `FicheJoueur` et `FicheTeam` ; `LigneJoueur.rang`, `tri=rang` ;
  `FicheTournoi.etapes` ; rang calculé d'une sélection ; `points` des palmarès et des places.
- Lot 7 : `RankingTable`, `Trend`, `Scale` ; classes et libellés du détail d'un total.
- Lot 8 : `CircuitList`, `Progress`, `StageTrack`, `CircuitStandings`.
- Lot 10 : route de l'export côté site, adresse des filtres, lien vers le règlement sportif.
- Lot 11 : routes des exports ; `/c/<code>` répond 302 vers le circuit et `/qr/c/<code>` 200 ; dictionnaire `partage.prefixes.c`.
- Lot 12 : liens posés avec `adresseDisponible` (et non `localiser`) ; sinon ils étaient morts avant ce lot : le signaler.

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Liens à ouvrir : Top 10 d'un jeu et rang d'un profil ou d'une sélection vers `/classements?jeu=…` ; étape d'un tournoi vers le circuit ; circuit vers le classement.
- Les composants du lot 12 et `Share*` sont ajoutés, pour un défaut vu en page. Rien n'est ajouté à l'accueil ; le plan du site vient avec la mission 8.
- L'export du site est servi sans extension : `/classements/export` et `/circuits/<slug>/export` (le proxy ne réécrit pas une adresse à extension). La route de l'API garde `export.csv` et accepte `langue`.

## Fichiers du lot (exclusifs)

Registre, habillage, pages, textes (ceux du lot 16 de la 4b) :

- `apps/web/src/config/**`
- `apps/web/src/fiches/**`
- `apps/web/src/proxy.test.ts`
- `apps/web/src/composants/SiteHeader/**`
- `apps/web/src/composants/SiteFooter/**`
- `apps/web/src/composants/Introuvable/**`
- `apps/web/src/composants/TournamentList/**`
- `apps/web/src/composants/TournamentDirectory/**`
- `apps/web/src/composants/TournamentHeader/**`
- `apps/web/src/composants/Card/**`
- `apps/web/src/i18n/dictionnaires/*`
- `apps/web/src/api/**` (sauf `schema.d.ts`, en lecture seule)
- `apps/web/src/app/[langue]/(site)/**`
- `apps/web/src/app/[langue]/(nu)/tournois/**`
- `apps/web/src/styles/**`

Composants repris de la 4b (défauts vus en page) :

- `apps/web/src/composants/Bracket*/**`
- `apps/web/src/composants/GroupTable/**`
- `apps/web/src/composants/PhaseSwitch/**`
- `apps/web/src/composants/MatchHeader/**`
- `apps/web/src/composants/GameScores/**`
- `apps/web/src/composants/HeadToHead/**`
- `apps/web/src/composants/MatchList/**`
- `apps/web/src/composants/MatchRow/**`
- `apps/web/src/composants/ResultFeed/**`
- `apps/web/src/composants/FinalStandings/**`
- `apps/web/src/composants/Podium/**`
- `apps/web/src/composants/Palmares/**`

Composants des lots 7 et 8 :

- `apps/web/src/composants/RankingTable/**`
- `apps/web/src/composants/Trend/**`
- `apps/web/src/composants/Scale/**`
- `apps/web/src/composants/CircuitList/**`
- `apps/web/src/composants/Progress/**`
- `apps/web/src/composants/StageTrack/**`
- `apps/web/src/composants/CircuitStandings/**`

Démonstrations, tests et fiches des composants ci-dessus, et de tout nouveau composant :

- `apps/web/src/app/[langue]/(demo)/demo/composants/c-*/**`
- `apps/web/e2e/tests/demo/c-*.spec.ts`
- `docs/composants/c-*.md`

Bout en bout et documents :

- `apps/web/e2e/outils/adresses.json`
- `apps/web/e2e/outils/prechauffage.ts`
- `apps/web/e2e/tests/*.spec.ts`
- `docs/superpowers/specs/README.md`
- `docs/superpowers/plans/circuits-classements/13-ouverture.md` (ce plan : Avancement)
- `apps/web/src/composants/PlayerDirectory/**`
- `apps/web/src/composants/ProfileHeader/**`
- `apps/web/src/composants/ProfileResults/**`
- `apps/web/src/composants/TeamHeader/**`
- `apps/web/src/composants/Share*/**`

## Fichiers en lecture seule

`apps/api/**`, `apps/web/src/api/schema.d.ts`, `apps/web/src/proxy.ts`, les autres fichiers de `apps/web/e2e/outils/`,
`apps/web/poids/**`, les autres composants, `scripts/**`, `make/**`, `compose*.yml`, `docker/**`, `design/**`,
`docs/kit/lots/L2-competitions.md`.

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base, de l'ORM ni de `fetch` (fausse API `node:http`).
  Jamais de production changée pour un test. 100 % du code modifié couvert. Ni `retry` ni attente fixe.
  Commandes : cibles `make` seulement (`git grep` pour chercher).
- Un test unitaire **pose lui-même** l'état du registre qu'il suppose, et le rend après.
- Composants serveur, liens utilisables sans JavaScript, tokens seuls, BEM, aucun texte en dur, FR et EN.
- Les tests navigateur lisent adresses, rangs, points et dates par l'API, et **n'écrivent rien en base**.
- Un cas absent de la démonstration fait échouer le test : jamais de `skip`.
- Plafonds de `scripts/poids-plafonds.json` et signatures du § 15 inchangés.

## Points de revue

1. Mineurs : « Joueur non affiché » / « Player not shown » garde rang et points, sans pseudo, identifiant, département,
   team, évolution, tournois ni détail : page, charge RSC, API, CSV, filtre par département et blocs des autres pages.
2. Liens morts : registre et `adresses.json` ouverts dans le même commit ; règlement non publié, camp masqué, catégorie
   sans classé, étape annoncée sans tournoi : aucun lien.
3. CSV : un lien `export.csv` suit les filtres affichés ; il se télécharge (le robot des liens ne l'« ouvre » pas).
4. Rang national affiché : le même sur le classement, la fiche jeu, le profil, l'annuaire et la sélection ; le filtre
   par département ne le renumérote pas.
5. Dates : la page montre la date du dernier relevé, jamais celle du jour ; « 12 derniers mois » seul (pas de « Saison »).
6. Flèches et vainqueurs lisibles sans couleur ; aucun défilement horizontal de page à 375 px.
7. Aucun test existant affaibli : « fermé » devient un `href` exact, jamais une assertion retirée.

Pour toute UI : test de bout en bout **et** contrôle visuel à 375, 768, 1024, 1440 et 1920 px, FR et EN.

---

### Tâche 1 : ouverture de « Circuits » et « Classements »

**Fichiers :**
- Modifier : `config/navigation.ts`, `e2e/outils/adresses.json` (`/circuits`, `/classements`)
- Test : `config/navigation.test.ts`, `SiteFooter.test.tsx`, `SiteHeader/navigation.test.ts`, `SiteHeader.test.tsx`,
  `proxy.test.ts`, `fiches/registre.test.ts`, et les `page.test.tsx` qui supposaient une de ces pages fermée

**Interfaces :**
- Produit : `PAGES.circuits.disponible = true`, `PAGES.classements.disponible = true`. `PIED`, `NAVIGATION`,
  `raccourcis.ts` et les libellés `habillage.pages` ne changent pas.
- Vérifie, sans les refaire : entrées `/classements`, `/circuits`, `/circuits/<slug>` de `FICHES` (lots 4 et 5).

**Accueil** : le code n'a aucun bloc « classements » ni « circuits » (`page.tsx`, `page-sections.tsx`,
`JoinBenefits`, `HeroCarousel`), et le § 8 n'en demande aucun. Rien à y ajouter ; le prouver (`git grep -niE
"classements|circuits" -- apps/web/src/app apps/web/src/composants`). Un bloc masqué apparu depuis se branche ici.

- [ ] **Étape 1** : tests. « pages disponibles » : la liste exacte, avec `circuits` et `classements` dans l'ordre du
  registre ; « registre réel » du pied : colonne « Compétitions » exactement `/tournois`, `/circuits`, `/calendrier`,
  `/resultats`, `/classements` (et `/en/…`) ; « sur /classements et /circuits/x, Compétitions est courante » (`'true'`) ;
  `proxy.test.ts` : `/classements`, `/circuits`, `/circuits/tekken-2026` lisent leur état, `/circuits/..` est 404.
  Voir échouer. Remplacer les tests « `circuits` et `classements` restent fermés » par leur contraire.
- [ ] **Étape 2** : ouvrir les deux clés, compléter `adresses.json`.
- [ ] **Étape 3** : `make test-cible T="apps/web/src"` et `make typecheck` verts ; cocher ; commit
  `feat(web): ouvre les circuits et les classements`.

---

### Tâche 2 : tests navigateur existants, robot des liens et préchauffage

**Fichiers :** `e2e/outils/prechauffage.ts`, `e2e/tests/*.spec.ts`.
Préalable : `make agent-up LOT=13-ouverture PROFIL=complet BASE=feature/circuits-classements`, `make e2e-fixtures`, jeton e2e.

| Fichier | Changement |
|---|---|
| `prechauffage.ts` | `/circuits` dans `LISTES_A_FICHES` ; `/classements` vient de `adresses.json` ; `/qr/c/tk26` dans `AUTRES` |
| `navigation.spec.ts` | pied « Compétitions » : les cinq adresses ; rubrique allumée sur `/classements` et une fiche circuit |
| `habillage.spec.ts` | `modele()` : `/circuits/:slug` ; `liens` : `fichier` aussi pour un chemin en `.csv` ; `ouverts` attend `/classements`, `/circuits`, `/circuits/:slug` ; les `.csv` trouvés sont non vides et en 200 ; 44 px et fil d'Ariane sur les trois pages ; durée re-mesurée, mesure en commentaire |
| `parcours-4a.spec.ts`, `parcours-4b.spec.ts` | toute attente « fermé » ou « aucun lien » vers ces pages devient un `href` exact en 200 |
| `jeu`, `joueur`, `team`, `joueurs`, `selection`, `tournoi`, `resultats` `.spec.ts` | idem (le reste est au lot 12) |

Chercher le reste : `git grep -nE "circuits|classements|toHaveCount\(0\)" -- apps/web/e2e/tests`.

- [ ] **Étape 1** : modifier les tests ; adresses lues par l'API.
- [ ] **Étape 2** : `make e2e ARGS="<fichiers touchés>"` vert. Défaut de production : corrigé dans les fichiers du lot,
  test d'abord ; hors lot : signalé.
- [ ] **Étape 3** : cocher ; commit `test(web): adapte les parcours à l'ouverture des classements`.

---

### Tâche 3 : parcours des liens entre pages

**Fichiers :** créer `e2e/tests/parcours-4c.spec.ts` (traversées seulement ; le détail reste dans le fichier de chaque
page, sur le modèle de `parcours-3c.spec.ts`).

**Interfaces :** consomme les routes `/api/v1/…` des lots 4 à 6. En `/` et `/en`, sans JavaScript. **Un test par ligne**,
nommé « lien : <départ> → <arrivée> » : clic, `href` exact, page d'arrivée en 200 avec le bon titre.

| Départ | Vers | Contrôle en plus |
|---|---|---|
| Pied de page | `/classements`, `/circuits` | rubrique « Compétitions » courante |
| Fiche jeu, Top 10 | `/classements?jeu=<slug>` si le lot 12 pose ce lien ; `/joueurs/<slug>` d'un classé | même rang et mêmes points des deux côtés |
| Fiche jeu, circuits associés | `/circuits/<slug>` | jeu désactivé : règle de la 3c inchangée |
| Profil d'un joueur, rang | `/classements?jeu=&categorie=` | la ligne du joueur y porte ce rang |
| Page d'une team, rang | `/classements?jeu=mlbb…` | idem, jeu en équipe |
| Annuaire des joueurs | `?jeu=…&tri=rang`, puis le profil | ordre des rangs égal à l'API ; sans jeu : pas de tri par rang |
| Sélection, rang | rang égal au dernier relevé ; lien s'il existe | jeu en équipe : aucun rang |
| Tournoi, « étape n sur N » | `/circuits/<slug>` | un lien par circuit (tournoi à deux jeux) |
| Classement, camp | `/joueurs/<slug>` ; `/teams/<slug>` | retour par l'historique : filtres gardés |
| Classement, dernier résultat et détail | `/tournois/<slug>` | détail ouvert au clavier |
| Classement, règlement sportif | adresse lue à l'API | non publié : aucun lien |
| Annuaire des circuits, ligne | `/circuits/<slug>` | filtres jeu et saison |
| Circuit, étape | `/tournois/<slug>` | étape sans tournoi : ville et mois, aucun lien |
| Circuit, ligne du cumul | `/joueurs/<slug>` ou `/teams/<slug>` | masqué : aucun lien |
| Circuit, règlement et exports | fichier et `export.csv` | 200, lus par `request` |
| Circuit, partage | `/c/tk26` (302 vers la page), `/qr/c/tk26` | « Scannez pour voir le classement » |

Un lien de la table que le lot 10, 11 ou 12 n'a pas posé : ajouté dans la page (test de page d'abord) si le § 5, 6 ou 8
ou la maquette le demande ; sinon signalé, sans l'inventer.

- [ ] **Étape 1** : écrire les tests ; noter ceux qui échouent.
- [ ] **Étape 2** : corriger dans les fichiers du lot.
- [ ] **Étape 3** : `make e2e ARGS="tests/parcours-4c.spec.ts"` vert ; cocher ; commit
  `test(web): parcourt les liens des circuits et des classements`.

---

### Tâche 4 : parcours des critères d'acceptation

**Fichiers :** `e2e/tests/parcours-4c.spec.ts`.

En FR et EN ; sans JavaScript sauf mention.

- [ ] « un total se refait à la main » : pour chaque ligne montrée d'un classement individuel et d'un de teams, la somme
  des `retenus[].points` vaut `points`, au plus `resultats_comptes` retenus, chacun égal au barème de sa place (`de`)
  × `coefficient`, arrondi au supérieur ; la page, ligne ouverte, montre ces mêmes résultats, places et points.
- [ ] « un total de circuit se refait » : `total` = somme des `points[i]` où `retenues[i]` ; la page et le CSV disent
  le même nombre.
- [ ] « méthode » : les valeurs de `bareme`, `minimum_participants` et `resultats_comptes` sont écrites en bas de page,
  avec la date du relevé (`releve`).
- [ ] « mineur au rang 3 » : ligne « Joueur non affiché » / « Player not shown » avec rang et points, sans lien ni
  détail ; son pseudo et son slug absents de `page.content()` et des réponses d'API de : classement, `export.csv`, fiche
  jeu, circuits, annuaire des joueurs, sélections, résultats et données structurées des tournois.
- [ ] « filtre par département » : sous son département (lu dans `demo.py`), ni sa ligne ni aucune ligne masquée, page,
  API et CSV ; pas de podium ; les rangs restent nationaux.
- [ ] « export » : `export.csv` sous filtres = les lignes de l'API sous les mêmes filtres ; BOM, séparateur « ; » ;
  aucune cellule ne commence par `=`, `+`, `-` ou `@`.
- [ ] « sans couleur » : en niveaux de gris, chaque `c-trend` a son texte (monte, descend, stable, nouveau) ; chaque
  progression a son texte « n / N » ; « En direct » / « Live » écrit.
- [ ] « états » : catégorie sans classé sans onglet ; jeu sans classé : état vide ; circuit de 2025 « terminé » ; ligue en
  un tournoi : tableau et journées.
- [ ] `verifierAccessibilite` (tableaux à en-têtes) et débordement de page nul sur `/classements`, `/circuits`, un
  circuit, une ligne ouverte comprise, aux cinq largeurs (avec JavaScript) ; au clavier : onglets, ligne, export.
- [ ] Aucun test n'ajoute de plan du site ni de données structurées : le dépôt n'a pas de plan du site (lot 8, mise en
  production), et la 4c ne demande rien aux moteurs au-delà des métadonnées des lots 10 et 11.
- [ ] `make e2e ARGS="tests/parcours-4c.spec.ts"` vert ; cocher ; commit
  `test(web): prouve les critères des classements de bout en bout`.

---

### Tâche 5 : poids, contrôle visuel, § 12, README des specs

**Fichiers :** `docs/superpowers/specs/README.md` ; styles du lot seulement si un défaut est mesuré.

- [ ] `make poids` vert, sans relever de plafond : accueil, jeu, joueurs, joueur, team, sélection, tournoi,
  classements, circuits, circuit. Noter les chiffres dans le rapport.
- [ ] Contrôle visuel aux cinq largeurs, FR et EN : pied, classements (détail ouvert), circuits, circuit, partage, et les
  blocs du § 8. Comparer à 375 et 1440 à `design/screens/L2-competitions/{Circuits,Résultats et Classements}.jpg`, § 4
  compris.
- [ ] Pour chaque critère, nommer le test exact qui le prouve dans le rapport ; sans preuve : compléter ici si le fichier
  est au lot, sinon signaler.

| Critère du § 12 (abrégé) | Prouvé par (lot) | Contrôle du lot 13 |
|---|---|---|
| Total de chaque classé refait dans un test | 3 | « un total se refait à la main » |
| 7e résultat, 12 mois, homologué, non homologué, ex æquo, forfait, moins de 8, égalité | 1 | lire les huit tests |
| Relevé jamais modifié ; tâche lancée deux fois | 1 | lire les tests |
| N meilleures, finale double, étape corrigée, sans tournoi, ligue | 2, 5, 11 | tâches 3 et 4 |
| Non affichable : API, page, CSV, filtre | 4, 5, 6, 10, 11, 12 | « mineur », « filtre par département » |
| Flèches sans couleur ; lecteur d'écran ; 375 px | 7, 8, 10, 11 | « sans couleur », accessibilité, débordement |
| CSV neutralisé | 4, 5 | lire les tests (`=`, `+`, `-`, `@`) ; « export » |
| Captures, FR et EN, `make poids`, WCAG, `ci-ok`, 100 % | tous | tâches 5 et 6 |

- [ ] `README.md` des specs, « Points à trancher » : retirer « 3b à 4c » (bloc et chiffre de la page d'un jeu) si la
  page les a bien ; ajouter le § 13 (barème, coefficient, seuil, égalités, annexe du règlement : commission sportive,
  avant mise en ligne) et ce qui reste signalé.
- [ ] Cocher ; commit `docs(specs): met à jour les points à trancher après la 4c`.

---

### Tâche 6 : vérification du lot

**Fichiers :** aucun nouveau (corrections dans ceux du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src"`.
- [ ] `make coverage-diff BASE=feature/circuits-classements` : 100 % du code modifié (pas en même temps que `test-cible`).
- [ ] `make check-generated` et `make migrations-check` (sans changement attendu).
- [ ] `make e2e-fixtures`, puis les fichiers e2e touchés avec le jeton du superviseur ; la suite complète est à la CI.
- [ ] `make poids`.
- [ ] Périmètre : `make devteam-perimetre LOT=13-ouverture PLAN=docs/superpowers/plans/circuits-classements/13-ouverture.md BASE=origin/feature/circuits-classements` ;
  attendu : « Périmètre OK ». `git diff` ne touche pas `schema.d.ts`.
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, poids mesurés, critères du
  § 12 sans preuve, points à signaler.
