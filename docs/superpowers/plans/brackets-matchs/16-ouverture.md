# Ouverture des brackets et des résultats : plan d'implémentation

> Tâche par tâche, tests d'abord.

**Objectif** : « Résultats » est ouvert, la page d'un tournoi mène au bracket ou aux résultats, les vainqueurs, le format
des phases et « En direct » sont visibles partout, et chaque critère du § 13 a sa preuve.

**Architecture** : registre (`src/config/navigation.ts`), puis branchement de champs servis par les lots 4 et 6. Aucun
changement d'API.

**Stack** : Next.js, Vitest, Playwright.

**Spec** : `docs/superpowers/specs/2026-12-28-4b-brackets-matchs.md` (§ 9, § 13, § 16 ; elle fait autorité). Plan de la
mission `brackets-matchs`, lot `16-ouverture`, 16e de 16 lots.

## Exécution

- **Mission** : `brackets-matchs` · **Issue** : à compléter au lancement
- **Branche** : `feature/brackets-matchs-16-ouverture` · **Base** : `feature/brackets-matchs` · **Profil** : complet
- **Dépendances** (à fusionner avant) : tous les autres lots.
- Commandes `make` dans le worktree du lot. Un commit par tâche (Conventional Commits en français, une ligne, sans
  trailer ni mention d'IA). Ni `--force` ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Ouverture de « Résultats » · `feature/brackets-matchs-16-ouverture`
- [ ] **Tâche 2** « Voir le bracket », « Voir les résultats », liens de match
- [ ] **Tâche 3** Vainqueurs sur jeu, lieu et communauté
- [ ] **Tâche 4** Format des phases dans l'annuaire
- [ ] **Tâche 5** « En direct » partout
- [ ] **Tâche 6** Tests navigateur existants et préchauffage
- [ ] **Tâche 7** Parcours d'ensemble
- [ ] **Tâche 8** Poids, contrôle visuel, § 13
- [ ] **Tâche 9** Vérification du lot

> Reprise : (vide)

## À vérifier au lancement

À confronter au code avant la tâche 1 ; un écart se signale.

- 4a : `PIED`, `adresseDisponible`, `e2e/tests/parcours-4a.spec.ts` ; `tournois` et `calendrier` ouverts.
- 4a : `TournamentHeader(p: { tournoi; langue; partage; agenda?; adresseLieu?; adresseOrganisateur? })`,
  `(site)/tournois/[slug]/{Cadre.tsx,onglets.ts}` et `CleOnglet`.
- Lot 4 : `FicheTournoi.onglets: { bracket, matchs, resultats }`, `LigneTournoi.phases: FormatPhase[]`, `StatutTournoi` avec `'en-direct'`.
- Lot 4, `GET /api/v1/tournois/{slug}/bracket?jeu=&phase=&langue=` : `ETag`, 304, cache de 3 s au plus.
- Lot 4 : un test de l'API prouve « après `saisir`, l'ancienne empreinte reçoit 200 et le nouveau score ».
- Lot 6 : `vainqueur: Camp | null` sur les tournois passés d'un jeu, d'un lieu, d'une communauté.
- API : le `statut_servi` du lot 4 ne couvre qu'annuaire, calendrier et fiche. Accueil, jeu, lieu et communauté doivent
  l'employer (schéma compris) avant ce lot.
- Lot 15 : `adresseMatch(slug, numero)` (`src/api/palmares.ts`) rend `undefined` jusqu'ici.
- Lot 8 : `useRafraichi(initial, source, actif)` relit `source` toutes les 30 s par `fetch` du navigateur.
- Lot 9 : `nomCamp(camp, langue): string` dans `src/api/matchs-camp.ts` ; `Camp` dans `src/api/matchs.ts`.
- Lot 12 : routes `/bracket` et `/bracket/affichage`, et la valeur exacte de leur `source`.
- Lot 13 : « Résultat corrigé le … » et le podium sont posés par lui : ne pas les refaire.
- Lot 3 : adresses de démonstration (étape 3 avec un match en direct, podium avec mineur, championnat).

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- `statut_servi` partout : fait par le lot 6 ; ce lot le prouve par un test par page.
- Score en moins de 35 secondes : la preuve par interception est accordée, avec le test d'`ETag` du lot 4 ; la chaîne entière sera prouvée en 6b.
- `adresseMatch` des profils (`src/api/palmares.ts`) est branchée ici.

## Fichiers du lot (exclusifs)

Registre, habillage, pages, textes :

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

Composants des lots 7 à 10 (défauts vus en page) :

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

Démonstrations, tests et fiches des composants ci-dessus, et de tout nouveau composant :

- `apps/web/src/app/[langue]/(demo)/demo/composants/c-*/**`
- `apps/web/e2e/tests/demo/c-*.spec.ts`
- `docs/composants/c-*.md`

Bout en bout et documents :

- `apps/web/e2e/outils/adresses.json`
- `apps/web/e2e/outils/prechauffage.ts`
- `apps/web/e2e/tests/*.spec.ts`
- `docs/superpowers/specs/README.md`
- `docs/superpowers/plans/brackets-matchs/16-ouverture.md` (ce plan : Avancement)

## Fichiers en lecture seule

`apps/api/**`, `apps/web/src/api/schema.d.ts`, `apps/web/src/proxy.ts`, les autres fichiers de `apps/web/e2e/outils/`,
`apps/web/poids/**`, les autres composants, `scripts/**`, `make/**`, `compose*.yml`, `docker/**`, `design/**`.

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base, de l'ORM ni de `fetch` (fausse API `node:http`).
  Jamais de production changée pour un test. 100 % du code modifié couvert. Ni `retry` ni attente
  fixe. Commandes : cibles `make` seulement.
- Un test unitaire pose lui-même l'état du registre qu'il suppose, et le rend après.
- Composants serveur, liens utilisables sans JavaScript, tokens seuls, BEM, aucun texte en dur, FR et EN.
- Les tests navigateur lisent adresses, numéros et dates par l'API, et **n'écrivent rien en base** (démonstration partagée).
- Un cas absent de la démonstration fait échouer le test : jamais de `skip`.
- Plafonds de `scripts/poids-plafonds.json` inchangés.

## Points de revue

1. Mineurs : « Vainqueur : Joueur non affiché » sans lien, pseudo ni identifiant, charge RSC comprise.
2. Liens morts : aucun bouton vers un onglet absent ; `circuits` et `classements` restent fermés.
3. Pas de lien imbriqué : une ligne de `TournamentList` est déjà un lien.
4. « En direct » : aucun code qui teste `'en-cours'` seul ne perd un tournoi en direct (bouton, agenda, tri, filtre).
5. Vainqueur lisible en noir et blanc (mot et graisse) ; rouge réservé au direct.
6. Parcours du score : l'interception ne prouve que l'écran ; la preuve côté serveur est le test d'API du lot 4.
7. Aucun test existant affaibli.

Toute UI : test de bout en bout **et** contrôle visuel à 375, 768, 1024, 1440 et 1920 px.

---

### Tâche 1 : ouverture de « Résultats »

**Fichiers :**
- Modifier : `config/navigation.ts`, `e2e/outils/adresses.json` (`/resultats`)
- Test : `config/navigation.test.ts`, `SiteFooter.test.tsx`, `SiteHeader/navigation.test.ts`

**Interfaces :** `PAGES.resultats.disponible = true` ; colonne « Compétitions » de `PIED` :
`['tournois', 'circuits', 'calendrier', 'resultats', 'classements']`. Place : ordre du registre (absent de la maquette). `NAVIGATION` et `raccourcis.ts` ne changent pas ; le libellé `habillage.pages.resultats` existe.

- [ ] **Étape 1** : tests : ordre de `PIED` ; liste des pages disponibles avec `resultats` ; « registre réel » du pied :
  colonne « Compétitions » exactement `/tournois`, `/calendrier`, `/resultats` (et `/en/…`) ; « sur /resultats,
  Compétitions est la rubrique courante » (`'true'`) ; `circuits` et `classements` fermés. Voir échouer.
- [ ] **Étape 2** : modifier le registre et `adresses.json`.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/config apps/web/src/composants apps/web/src/proxy.test.ts"` vert ;
  cocher ; commit `feat(web): ouvre le fil des résultats`.

---

### Tâche 2 : « Voir le bracket », « Voir les résultats », liens de match

**Fichiers :**
- Modifier : `TournamentHeader/{TournamentHeader.tsx,*.scss}`, `(site)/tournois/[slug]/Cadre.tsx`,
  `dictionnaires/fiche-tournoi.{fr,en}.ts`, démonstration et fiche `c-tournament-header`
- Test : `TournamentHeader.test.tsx`, `page.test.tsx` du tournoi

**Interfaces :**
- Consomme : `FicheTournoi.statut`, `.onglets`, `CleOnglet`, `localiser`, `Button`.
- Produit : `TournamentHeader` gagne `principal?: { libelle: string; href: string }`, rendu en bouton primaire avant
  `partage` (écran 2a). `Cadre` le calcule :

| Statut | Condition | Bouton (FR / EN) | Adresse |
|---|---|---|---|
| `en-cours`, `en-direct` | `onglets.bracket`, onglet courant autre que `bracket` | Voir le bracket / View bracket | `/tournois/<slug>/bracket` |
| `termine` | `onglets.resultats`, onglet courant autre que `resultats` | Voir les résultats / View results | `/tournois/<slug>/resultats` |
| `a-venir`, `annule` | | aucun | |

**Liens de match** : `adresseMatch` rend `/tournois/<slug>/matchs/<numero>` (préfixe de langue) quand `tournois` est
ouvert ; les matchs des profils et des teams (lot 15) deviennent des liens. Test dans `palmares.test.ts` et leurs pages.

- [ ] **Étape 1** : `test.each` des cinq statuts, onglet présent ou absent, FR et EN, `href` exact ; aucun bouton sur
  l'onglet visé ; agenda toujours présent en `en-direct`. Voir échouer.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/composants/TournamentHeader apps/web/src/app/[langue]/(site)/tournois"`
  vert ; cocher ; commit `feat(web): mène d'un tournoi à son bracket ou à ses résultats`.

---

### Tâche 3 : vainqueurs sur jeu, lieu et communauté

**Fichiers :**
- Modifier : `TournamentList/{TournamentList.tsx,tournament-list.scss}`, `api/fiche-jeu.ts` (et `lieux.ts`,
  `communautes.ts` s'ils redéclarent le type), `dictionnaires/cartes.{fr,en}.ts`, les trois pages `[slug]` si elles
  recopient les champs, démonstration et fiche `c-tournament-list`
- Test : `TournamentList.test.tsx`, les trois `page.test.tsx`

**Interfaces :**
- Consomme : `Camp`, `nomCamp`.
- Produit : `TournoiPasse` gagne `vainqueur: Camp | null`. Carte d'un tournoi passé : « Vainqueur : <nom> » / « Winner:
  <name> » (`span.c-tournament-list__vainqueur`, nom en graisse forte), **sans lien propre**. `null` : rien, sans trou.
  La réduction des champs d'un tournoi passé, dans `TournamentList`, doit garder `vainqueur`. Jamais sur « à venir ».

- [ ] **Étape 1** : joueur ; team ; masqué (« Joueur non affiché » / « Player not shown », aucun `slug` dans le HTML,
  même forcé dans l'objet) ; `null` ; « à venir » inchangé ; les trois pages transmettent le champ. Voir échouer.
- [ ] **Étape 2** : implémenter avec démonstration (les quatre cas).
- [ ] **Étape 3** : `make test-cible` de `TournamentList`, `api` et des trois pages, `make typecheck` ; cocher ; commit
  `feat(web): nomme le vainqueur des tournois passés`.

---

### Tâche 4 : format des phases dans l'annuaire

**Fichiers :**
- Modifier : `TournamentDirectory/**`, `api/tournois.ts`, `dictionnaires/tournois.{fr,en}.ts`, démonstration et fiche
- Test : `TournamentDirectory.test.tsx`

**Interfaces :** consomme `LigneTournoi.phases` et `.format`. Produit, dans `p.__format` :

| Format de phase | FR | EN |
|---|---|---|
| `poules` | Poules | Groups |
| `championnat` | Ligue | League |
| `simple` | Élim. directe | Single elim. |
| `double` | Double élim. | Double elim. |

Plusieurs phases jointes par « → » (maquette 7a). `phases` vide : rendu de la 4a inchangé. Sinon le format d'équipe suit
après « · » seulement s'il s'agit de teams (« Ligue · Teams de 5 »).

- [ ] **Étape 1** : une, deux, trois phases (deux poules de suite) ; avec teams ; en duel ; `phases: []` ; EN. Voir échouer.
- [ ] **Étape 2** : implémenter ; 30 % de longueur en plus sans débordement à 1024 px.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/composants/TournamentDirectory apps/web/src/api"` vert ; cocher ;
  commit `feat(web): montre le format des phases dans l'annuaire des tournois`.

---

### Tâche 5 : « En direct » partout

**Fichiers :**
- Modifier : `api/{fiche-jeu,fiche-tournoi,tournois,calendrier,accueil,lieux,communautes}.ts` (types), pages de
  `(site)` et composants du lot où un test de `'en-cours'` oublie `'en-direct'`
- Test : `Card`, `TournamentList`, `TournamentDirectory`, `TournamentHeader`, `page.test.tsx` de l'accueil et des pages

**Interfaces :** `Status` sait déjà écrire `en-direct` (« En direct », pastille rouge). Les types des statuts annoncés
deviennent `'a-venir' | 'en-cours' | 'en-direct'`.

- [ ] **Étape 1** : `git grep -nE "en-cours" -- apps/web/src` ; chaque condition trouvée reçoit un test avec `en-direct`.
  Un cas par surface : accueil, jeu, lieu, communauté, annuaire, fiche ; FR « En direct », EN « Live » (texte exact lu
  dans `cartes.en.ts`). Voir échouer (noter les verts d'emblée).
- [ ] **Étape 2** : corriger. Un fautif hors des fichiers du lot (calendrier, agenda, `PlayedTournaments`) ou une API qui
  ne rend pas `en-direct` : **signalé**, pas contourné côté site.
- [ ] **Étape 3** : `make test-cible T="apps/web/src"` et `make typecheck` verts ; cocher ; commit
  `feat(web): signale partout un tournoi en direct`.

---

### Tâche 6 : tests navigateur existants et préchauffage

**Fichiers :** `e2e/outils/prechauffage.ts`, `e2e/tests/*.spec.ts`.
Préalable : `make agent-up LOT=16-ouverture PROFIL=complet BASE=feature/brackets-matchs`, `make e2e-fixtures`, jeton e2e.

`prechauffage.ts` : `/resultats` vient de `adresses.json`. Ajouter, depuis l'API, pour un tournoi terminé et un en cours :
`/tournois/<slug>/{bracket,bracket/affichage,matchs,resultats}` et un `/matchs/<numero>` (`/resultats` du tournoi terminé
seulement).

| Fichier | Changement |
|---|---|
| `navigation.spec.ts` | pied « Compétitions » : `/tournois`, `/calendrier`, `/resultats` ; rubrique allumée sur `/resultats` |
| `habillage.spec.ts` | `ouverts` attend `/resultats` et les modèles `/tournois/:slug/{bracket,matchs,resultats}`, `/tournois/:slug/matchs/:numero` ; durée re-mesurée, mesure en commentaire |
| `resultats.spec.ts` | remplacer « aucun lien vers `/tournois/` » : chaque ligne est un lien en 200 |
| `jeu`, `lieu`, `communaute` `.spec.ts` | vainqueur écrit sur les passés, lu par l'API ; masqué en toutes lettres |
| `tournoi.spec.ts` | bouton selon le statut, cible en 200 |
| `tournois.spec.ts` | format des phases égal à l'API ; `statut=en-cours` montre le tournoi « En direct » |

- [ ] **Étape 1** : modifier les tests.
- [ ] **Étape 2** : `make e2e ARGS="<fichiers touchés>"` vert.
- [ ] **Étape 3** : cocher ; commit `test(web): adapte les parcours à l'ouverture des résultats`.

---

### Tâche 7 : parcours d'ensemble

**Fichiers :** créer `e2e/tests/parcours-4b.spec.ts` (traversées seulement ; le détail reste dans le fichier de chaque page).

En `/` et `/en`, sans JavaScript sauf mention :

- [ ] « en cours, de l'accueil au prochain match d'un favori » : carte « En direct », fiche, « Voir le bracket », onglet
  « Matchs », recherche par pseudo, fiche match, retour au bracket.
- [ ] « terminé, du pied de page au podium » : « Résultats », ligne du fil, tournoi, « Voir les résultats », classement,
  match de la finale, profil d'un joueur, son palmarès, retour au tournoi.
- [ ] « vainqueur » : même nom sur le fil, les résultats du tournoi et la page du jeu ; en niveaux de gris, le vainqueur
  d'un match se lit (mot « Vainqueur » ou graisse ≥ 700 contre < 700).
- [ ] « mineur » : le pseudo masqué (lu dans le `demo.py`, comme au parcours 4a) est absent de `page.content()` et des
  réponses d'API du bracket, des matchs, de la fiche match (confrontations), des résultats, du fil, des pages jeu, lieu et
  communauté, du profil de son adversaire et des données structurées. Même preuve pour le nom, le tag et le `slug` d'Abomey
  Royals (`ABM`, `abomey-royals`), non montrée dans `ligue-du-littoral-ea-fc-j6` : matchs, résultats, fil, pages de CTN et d'OUI ;
  sa propre page reste ouverte, sans ce tournoi ni ses matchs.
- [ ] « un score apparaît seul » (avec JavaScript, pour `bracket` puis `bracket/affichage`) :
  1. lire par `request` le bracket réel à l'adresse `source` ; prendre le match `en-direct` entre deux camps affichés ;
  2. ouvrir la page, attendre `attendreHydratation` ;
  3. `page.route('**/api/v1/tournois/<slug>/bracket*')` répond 200, nouvel `ETag`, avec la même charge où ce match est
     `termine` (score gagnant de ses `manches`, `vainqueur: 'a'`) et le camp placé dans `suites.vainqueur` ;
  4. `expect(match).toContainText(nouveau score, { timeout: 35_000 })`, puis le nom dans le match suivant ;
     `test.setTimeout(90_000)`.
  La chaîne serveur (saisie, cache, empreinte) est
  prouvée par le test d'API du lot 4 : le nommer en commentaire.
- [ ] « coupure » : `context.setOffline(true)` ; après une requête échouée (borne 35 s), l'affichage est intact ;
  `setOffline(false)` : `useRafraichi` redemande aussitôt et le score arrive.
- [ ] « clavier » : bouton du tournoi, puis passage de match en match dans le bracket.
- [ ] `verifierAccessibilite` et débordement nul sur les pages de la mission.
- [ ] Les deux cas à attente longue ne tournent qu'aux largeurs 375 et 1440 (condition sur `testInfo.project.name`,
  écrite en commentaire, sans `skip` silencieux : les autres largeurs vérifient l'affichage initial).
- [ ] `make e2e ARGS="tests/parcours-4b.spec.ts"` vert ; cocher ; commit `test(web): parcourt les brackets de bout en bout`.

---

### Tâche 8 : poids, contrôle visuel, § 13

**Fichiers :** `docs/superpowers/specs/README.md` ; styles du lot seulement si un défaut est mesuré.

- [ ] `make poids` vert : accueil, jeu, lieu, communauté, annuaire, tournoi, bracket, affichage, matchs, match,
  résultats. Noter les chiffres et **le nombre de participants du bracket mesuré** (§ 13 demande 128).
- [ ] Contrôle visuel aux cinq largeurs, FR et EN ; affichage à 1920 × 1080. Comparer à 375 et 1440 à `design/screens/L2-competitions/{Bracket,Match,Résultats et Classements,Tournoi,Tournois}.jpg`, § 4 compris.
- [ ] Pour chaque critère, nommer le test exact qui le prouve dans le rapport ; sans preuve : compléter ici si le fichier
  est au lot, sinon signaler.

| Critère du § 13 (abrégé) | Prouvé par (lot) | Contrôle du lot 16 |
|---|---|---|
| 2 à 256 participants, places, matchs, têtes de série, byes | 1, `apps/matchs/moteur` | lire le test paramétré |
| Enchaînements permis et refusés ; forfaits à chaque tour | 1, 2 | lire les tests |
| Second match de grande finale ; départages, égalité à trois | 1 | lire les tests |
| Refus clairs ; deux saisies simultanées | 2 | lire les tests ; l'écran de saisie est à la 6b |
| Noir et blanc, rouge au direct, clavier, lecteur d'écran, sans JavaScript | 7, 8, 12 | « vainqueur », « clavier », parcours sans JavaScript ; `git grep color-red` |
| Score en moins de 35 s ; coupure | 4 (serveur), 8, 12 | « un score apparaît seul », « coupure » |
| Camp non affichable nulle part | 4, 5, 6 | « mineur » |
| Blocs du § 9 exacts, sans trou | 6, 13, 15, **16** | tâches 1 à 5 ; cas `null` et vides |
| Captures 375, 1440, 1920 × 1080 ; FR, EN | 12 à 15 | contrôle visuel |
| `make poids` (128 compris), WCAG, `ci-ok`, 100 % couvert | tous | tâches 8 et 9 |

- [ ] `README.md` des specs, « Points à trancher » : retirer le réglé, ajouter l'ouvert (§ 14, commission sportive).
- [ ] Cocher ; commit `docs(specs): met à jour les points à trancher après la 4b`.

---

### Tâche 9 : vérification du lot

**Fichiers :** aucun nouveau (corrections dans ceux du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src"`.
- [ ] `make coverage-diff BASE=feature/brackets-matchs` : 100 % du code modifié (pas en même temps que `test-cible`).
- [ ] `make check-generated` et `make migrations-check` (sans changement attendu).
- [ ] `make e2e-fixtures`, puis les fichiers e2e touchés avec le jeton du superviseur ; la suite complète est à la CI.
- [ ] `make poids`.
- [ ] Périmètre : `make devteam-perimetre LOT=16-ouverture PLAN=docs/superpowers/plans/brackets-matchs/16-ouverture.md BASE=origin/feature/brackets-matchs` ;
  attendu : « Périmètre OK ». `git diff` ne touche pas `schema.d.ts`.
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, poids mesurés, critères du
  § 13 sans preuve, points à signaler.
