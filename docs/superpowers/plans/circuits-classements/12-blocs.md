# Lot 12 — Rangs et points sur les pages existantes — Plan d'implémentation

> Tâche par tâche, tests d'abord.

**Objectif** : la page d'un jeu montre son top 10 national et ses circuits ; les profils, les teams et l'annuaire des
joueurs montrent les rangs ; le palmarès et les résultats montrent les points ; la page d'un tournoi nomme son circuit ;
une sélection montre le rang du dernier relevé.

**Architecture** : composants serveur, ni nouveau composant ni `'use client'`. L'API (lot 6) calcule et masque tout. Un bloc sans donnée ne laisse aucun nœud.

**Spec** : `docs/superpowers/specs/2026-12-28-4c-circuits-classements.md`, § 7, 8, 12, 15 (« Organisation du travail » ;
elle fait autorité). Mission `circuits-classements`, lot `12-blocs`, sur 13 lots. Maquettes : `design/source/{Jeux,
Joueurs,Profil Joueur,Tournoi,Selections}.dc.html`. Départ : plans `brackets-matchs/13`, `15`, `16`.

Critères du § 12 (côté pages) : non affichables, tableaux à 375 px et au lecteur d'écran, captures, FR et EN,
`make poids`, WCAG 2.1 AA, couverture 100 %.

## Exécution

- **Mission** : `circuits-classements` · **Issue** : à compléter au lancement
- **Branche** : `feature/circuits-classements-12-blocs` · **Base** : `feature/circuits-classements` · **Profil** : complet
- **Dépendances** (à fusionner avant) : `3-demonstration`, `6-api-blocs`, `7-classement-composants`.
- `make` dans le worktree du lot. Un commit par tâche, d'une ligne (Conventional Commits en français, sans numéro
  d'issue ni trailer, **jamais de co-auteur IA**) ; jamais sur `develop` ni `main`, ni `--force`, ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Types, textes et jeux d'essai
- [ ] **Tâche 2** Page d'un jeu et sélections
- [ ] **Tâche 3** Annuaire des joueurs : rang et tri
- [ ] **Tâche 4** Profils : rang par jeu et points du palmarès
- [ ] **Tâche 5** Tournoi : circuit et points attribués
- [ ] **Tâche 6** Poids et contrôle visuel
- [ ] **Tâche 7** Vérification du lot

> Reprise : (vide)

Cocher **seulement après tests verts**. Interruption : noter sous `> Reprise :` l'étape, les fichiers et la suite.

Scission possible : la tâche 2 ne partage rien avec les tâches 3 à 5.

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Ajoutés : `fiche-jeu*.ts`, `ProfileResults`, `ResultFeed` et les démonstrations que les champs ajoutés cassent. `SquadTable` n'existe pas : le rang d'une sélection se montre là où il est déjà affiché.
- La colonne du rang est masquée quand le jeu choisi se joue en équipe (`en_equipe` des filtres).
- Les liens vers classements et circuits passent par `adresseDisponible`. Lot gardé entier.
- Poids mesuré à la première tâche ; page proche du plafond : le Top 10 se réduit à cinq lignes avant toute demande de relèvement.

## Fichiers du lot (exclusifs)

- `apps/web/src/app/[langue]/(site)/jeux/**`
- `apps/web/src/app/[langue]/(site)/joueurs/**`
- `apps/web/src/app/[langue]/(site)/teams/**`
- `apps/web/src/app/[langue]/(site)/selections/**`
- `apps/web/src/app/[langue]/(site)/tournois/**`
- `apps/web/src/api/jeux*.ts`
- `apps/web/src/api/annuaires*.ts`
- `apps/web/src/api/fiche-joueur*.ts`
- `apps/web/src/api/fiche-team*.ts`
- `apps/web/src/api/palmares*.ts`
- `apps/web/src/api/selections*.ts`
- `apps/web/src/api/fiche-tournoi*.ts`
- `apps/web/src/api/resultats*.ts`
- `apps/web/src/composants/PlayerDirectory/**`
- `apps/web/src/composants/ProfileHeader/**`
- `apps/web/src/composants/TeamHeader/**`
- `apps/web/src/composants/TournamentHeader/**`
- `apps/web/src/composants/FinalStandings/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-player-directory/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-profile-header/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-team-header/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-tournament-header/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-final-standings/**`
- `apps/web/e2e/tests/demo/c-player-directory.spec.ts`
- `apps/web/e2e/tests/demo/c-profile-header.spec.ts`
- `apps/web/e2e/tests/demo/c-team-header.spec.ts`
- `apps/web/e2e/tests/demo/c-tournament-header.spec.ts`
- `apps/web/e2e/tests/demo/c-final-standings.spec.ts`
- `docs/composants/c-player-directory.md`
- `docs/composants/c-profile-header.md`
- `docs/composants/c-team-header.md`
- `docs/composants/c-tournament-header.md`
- `docs/composants/c-final-standings.md`
- `apps/web/src/i18n/dictionnaires/fiche-jeu.*`
- `apps/web/src/i18n/dictionnaires/annuaires.*`
- `apps/web/src/i18n/dictionnaires/fiche-joueur.*`
- `apps/web/src/i18n/dictionnaires/fiche-team.*`
- `apps/web/src/i18n/dictionnaires/fiche-selection.*`
- `apps/web/src/i18n/dictionnaires/fiche-tournoi.*`
- `apps/web/src/i18n/dictionnaires/resultats.*`
- `apps/web/e2e/tests/jeu.spec.ts`
- `apps/web/e2e/tests/joueurs.spec.ts`
- `apps/web/e2e/tests/joueur.spec.ts`
- `apps/web/e2e/tests/teams.spec.ts`
- `apps/web/e2e/tests/team.spec.ts`
- `apps/web/e2e/tests/selection.spec.ts`
- `apps/web/e2e/tests/tournoi.spec.ts`
- `apps/web/poids/jeu.json`
- `apps/web/poids/joueur*.json`
- `apps/web/poids/team*.json`
- `apps/web/poids/selection.json`
- `apps/web/poids/tournoi*.json`
- `apps/web/poids/participants.json`
- `apps/web/poids/resultats-tournoi.json`
- `docs/superpowers/plans/circuits-classements/12-blocs.md` (ce plan : Avancement)
- `apps/web/src/api/fiche-jeu*.ts`
- `apps/web/src/composants/ProfileResults/**`
- `apps/web/src/composants/ResultFeed/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-profile-results/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-result-feed/**`
- `apps/web/e2e/tests/demo/c-profile-results.spec.ts`
- `apps/web/e2e/tests/demo/c-result-feed.spec.ts`
- `docs/composants/c-profile-results.md`
- `docs/composants/c-result-feed.md`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-roster/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-tournament-steps/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-tournament-info/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-tournament-rules/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-participant-list/**`

## Fichiers hors globs à accorder avant le lancement

Absents du § 15. Sans accord sous « Arbitrages reçus » : **s'arrêter avant la tâche concernée**.

- Tâches 1 et 2 : apps/web/src/api/fiche-jeu.ts et son test (type `FicheJeu`, écrit à la main ; `jeux*.ts` n'est que
  l'annuaire des jeux).
- Tâches 1 et 4 : apps/web/src/composants/ProfileResults/** (points d'une ligne de palmarès), sa démonstration
  c-profile-results, son test e2e/tests/demo et sa fiche.

## Fichiers en lecture seule

- `apps/api/**`, `apps/web/src/api/schema.d.ts`, `apps/web/src/api/classements*.ts`, `apps/web/src/api/circuits*.ts`
- `apps/web/src/composants/{RankingTable,Trend,StatStrip,Card,Table,Podium,DirectoryFilters,SquadTable}/**`
- `apps/web/src/{config,fiches,styles}/**`, `apps/web/src/proxy.ts`, `apps/web/e2e/outils/**`, `scripts/**`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## À vérifier au lancement

- Fiche d'un jeu : `classement: LigneClassement[]` (dix, Open) et `circuits` avec `slug, nom, langue,
  progression{faites,total,unite}` (lot 6).
- `en_equipe` sur la fiche d'un jeu : absent du contrat (lot 6).
- `FicheJoueur.rangs`, `FicheTeam.rangs : {jeu, categorie, rang, points}[]`, ordre stable (lot 6).
- `LigneJoueur.rang: number | null` ; `?tri=rang`, ignoré sans `jeu` ; sens par défaut : 1er d'abord ; non classés à la
  fin dans les deux sens (lot 6).
- `LignePalmares.points`, `PlaceFinale.points : number | null` (lot 6).
- `FicheTournoi.etapes : {circuit:{slug,nom,langue}, ordre, total}[]` (lot 6).
- Effectif d'une sélection : `rang` calculé, `null` pour un jeu en équipe (lot 6).
- `RankingTable({ lignes, enEquipe, langue, adresseCamp, adresseTournoi, compact })` : ce que `compact` montre, son
  détail, son poids, sans `'use client'` (lot 7).
- `LigneClassement`, `Camp` dans `api/classements.ts` (lot 7).
- Registre : clés `classements`, `circuits` ; `adresseDisponible('circuits', langue, slug)` (lots 10, 11, 13).
- `StatStrip({ chiffres })`, `ProfileResults`, `joueurs/[slug]/_profil/` (`chiffresDe`), `ecrirePlace(de, a, langue)`
  dans `api/palmares.ts` (4b, lot 15).
- `TournamentHeader` (dont `principal`), `[slug]/Cadre.tsx`, `FinalStandings({ places, langue, adresseCamp })`,
  `[slug]/resultats/` (4a, 4b).
- `CriteresJoueurs.tri` (`'tournois' | 'palmares'`), colonnes et masquage sous `lg` de `PlayerDirectory` (4b, lot 15).
- Démonstration : joueur et team classés, profil à deux rangs, ligne masquée au top 10, jeu sans classé, jeu sans
  circuit, sélection d'un jeu en équipe, tournoi étape d'un circuit, tournoi à deux jeux (lot 3).
- Tests de types des fiches : le lot 6 les laisse-t-il avec un `Omit` ? La tâche 1 rétablit l'égalité.

## Décisions

1. **Jeu** : « Top 10 national » (`RankingTable compact`) puis « Circuits associés » dans `p-jeu__blocs`, après « À
   propos » et « À venir ». La condition qui ouvre ce conteneur les compte.
2. **Circuits du jeu** : lignes simples écrites par la page (nom, « 2 / 6 étapes » ou « journées »), comme la maquette
   14a. Pas de `CircuitList` : le lot n'attend pas le 8.
3. **Liens** vers classements et circuits : toujours par `adresseDisponible` ; fermé (jusqu'au lot 13) : texte seul, pas
   de « Voir tout ». « Classement complet » ajoute `?jeu=<slug>`.
4. **Rang au profil** : une tuile de `StatStrip` par entrée de `rangs`, après les tuiles existantes : « 2e » /
   « classement Tekken 8 », « · <catégorie> » hors Open. Pas de points dans la tuile (maquette).
5. **Annuaire** : colonne « Classement » en dernier, seulement si un jeu est appliqué ; « — » lu « Non classé ». Sous
   768 px, le rang est une ligne sous la carte, dans le `li` (`Card` inchangée).
6. **Points** : « 120 points » (`formaterNombre`, accord) ; `null` : rien ; `0` s'écrit.
7. **Tournoi** : une ligne par entrée de `etapes`, « <circuit> · étape 3 sur 6 » / « stage 3 of 6 », dans l'en-tête.
8. **Sélections** : aucune ligne de page à changer ; le rang vient de l'API, `null` ne laisse rien (déjà le cas).

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base, de l'ORM ni de `fetch` (fausse API `node:http`). Ne
  jamais modifier la production pour faire passer un test. 100 % du code modifié. Ni `retry` ni attente fixe.
- Un test unitaire pose lui-même l'état du registre qu'il suppose et le rend.
- SCSS natif, BEM, tokens seuls (posés par le lot 7 : un manquant se signale), mobile d'abord, WCAG 2.1 AA, FR et EN,
  aucun texte en dur.
- **Poids** : aucune image ni dépendance ajoutée, liens en `prefetch={false}`. Les plafonds de
  `scripts/poids-plafonds.json` ne se relèvent pas.
- Les tests navigateur lisent les attendus dans l'API et n'écrivent rien en base ; un cas absent fait échouer, sans
  `skip`.

## Points de revue

1. **Mineurs** : ligne masquée du top 10 « Joueur non affiché » / « Player not shown », sans lien, département ni slug,
   HTML **et** charge RSC ; pages Jeunes et métadonnées sans pseudo.
2. **Aucun bloc vide** : ni titre, conteneur, colonne, tuile ou ligne « · » pour `[]` ou `null` ; page d'un jeu sans
   rien inchangée.
3. **Liens morts** : aucun `href` vers une page fermée.
4. **Annuaire** : la colonne ajoutée en dernier décale les sélecteurs `nth-last-child` de la 4b ; `tri=rang` sans jeu
   (adresse tapée, filtre retiré) ne casse rien et n'est pas reflété.
5. Aucun calcul de rang, de points ni d'ordre dans le site.
6. **Poids** : page d'un jeu (dix lignes et leur détail) la plus exposée.

Toute UI : e2e **et** contrôle à 375, 768, 1024, 1440 et 1920 px.

---

### Tâche 1 : types, textes et jeux d'essai

**Fichiers :** modifier `api/{fiche-jeu,annuaires,fiche-joueur,fiche-team,palmares,fiche-tournoi,resultats}.ts`, les
dictionnaires du lot, et les objets écrits à la main dans les tests et démonstrations des fichiers du lot.

**Interfaces :** consomme le lot 6, `LigneClassement` (lot 7). Produit :

```ts
export type CircuitCite = { slug: string; nom: string; langue: Langue;
  progression: { faites: number; total: number; unite: 'etape' | 'journee' } };
export type Rang = { jeu: JeuCite; categorie: CategorieTournoi; rang: number; points: number };   // api/fiche-joueur.ts
// FicheJeu : + classement: LigneClassement[] ; circuits: CircuitCite[] ; en_equipe?: boolean (si servi)
// FicheJoueur, FicheTeam : + rangs: Rang[]          // api/fiche-team.ts importe Rang
// LigneJoueur : + rang: number | null ; CriteresJoueurs.tri : + 'rang'
// LignePalmares, PlaceFinale : + points: number | null
// FicheTournoi : + etapes: { circuit: { slug; nom; langue }; ordre: number; total: number }[]
```

Objets écrits à la main **hors fichiers du lot** qui peuvent casser à `typecheck` : tests et démonstrations de
`ProfileResults`, `c-roster`, `TournamentSteps`, `TournamentInfo`, `TournamentRules`, `ParticipantList`,
`ResultFeed`. Les relever par `make typecheck` et les signaler.

Textes fr / en : « Top 10 national » ; « Classement complet » / « Full standings » ; « Circuits associés » / « Related
circuits » ; « 2 / 6 étapes|journées » / « stages|rounds » ; « classement {jeu} » / « {jeu} ranking » ; colonne
« Classement » / « Ranking » ; « Non classé » / « Unranked » ; « Classement : du 1er » et « du dernier » ; « 1 point »,
« n points » ; « étape n sur m » / « stage n of m ».

- [ ] **Étape 1** : tests : `les types correspondent au schéma` (deux sens, sans `as` ni `Omit` restant) ; `tri=rang
  transmis avec jeu` ; dictionnaires : mêmes clés, accords à 1 et 2.
- [ ] **Étape 2** : coder.
- [ ] **Étape 3** : `make test-cible T="apps/web/src"`, `make typecheck` ; commit
  `feat(web): lit les rangs et les points des fiches`.

---

### Tâche 2 : page d'un jeu et sélections

**Fichiers :** modifier `jeux/[slug]/{page.tsx,jeu.scss}`, `e2e/tests/{jeu,selection}.spec.ts` ; tests
`jeux/[slug]/page.test.tsx`, `selections/[slug]/page.test.tsx`.

**Interfaces :** consomme `RankingTable`, le composant local `Bloc`, `adresseDisponible`. `enEquipe` :
`jeu.en_equipe ?? jeu.classement.some(({ camp }) => camp.genre === 'team')`. `adresseCamp` : `joueur` et `team` ouverts,
sinon `undefined`. `adresseTournoi` : `adresseDisponible('tournois', langue, slug)`.

- [ ] **Étape 1** : tests :
  - `classement vide : ni titre « Top 10 » ni nœud` ; `circuits vides` de même ; `seul le classement : le conteneur
    existe` ; `rien : page identique à l'actuelle` ;
  - `dix lignes dans l'ordre reçu` ; `camp masqué : ni lien ni slug` ; `jeu en équipe : en-tête team` ;
  - `registre fermé : aucun href vers /classements ni /circuits` ; ouvert : `?jeu=<slug>`, FR et EN ;
  - `progression en étapes et en journées` ; `nom non traduit : lang="fr"` ;
  - sélection : `rang null : aucune mention « national »` ;
  - e2e jeu : top 10 égal à l'API (rangs, noms, points), bloc absent pour un jeu sans classé, aucun pseudo masqué, à
    375 px `scrollWidth <= clientWidth`, sans JavaScript, `verifierAccessibilite` ;
  - e2e sélection : rang égal à l'API (dernier relevé, catégorie de la sélection) ; jeu en équipe : aucun rang.
- [ ] **Étape 2** : coder. Noter avant et après le poids de `/jeux/tekken-8` (`make poids`).
- [ ] **Étape 3** : `make test-cible T="apps/web/src/app/[langue]/(site)/jeux apps/web/src/app/[langue]/(site)/selections"`,
  e2e `jeu` et `selection` ; commit `feat(web): montre le classement et les circuits d'un jeu`.

---

### Tâche 3 : annuaire des joueurs

**Fichiers :** modifier `composants/PlayerDirectory/{PlayerDirectory.tsx,*.scss}`, sa démonstration et sa fiche,
`joueurs/{page.tsx,criteres.ts,joueurs.scss}`, `e2e/tests/joueurs.spec.ts` ; tests à côté.

**Interfaces :** `PlayerDirectory` gagne `avecRang?: boolean` (la page : jeu appliqué). Colonne
`{ cle: 'rang', numerique: true, triable: true, premierSens: 'asc' }`, rendu `ecrirePlace(rang, rang, langue)`.
`lireCriteres` accepte `tri=rang` ; `criteresAppliques` l'efface (avec `sens`) sans jeu appliqué ; les deux choix de tri
ne sont proposés qu'avec un jeu. Changer de jeu garde `tri=rang`.

Sous `lg` avec `avecRang` : « Classement » reste visible ; masquer « Jeux » (le jeu est choisi) en plus des colonnes déjà
masquées par la 4b. Modificateur `c-player-directory--avec-rang` ; réécrire les sélecteurs positionnels et les commenter.
`teams/` ne change pas : `_annuaire.scss` n'est pas touché.

- [ ] **Étape 1** : tests :
  - `sans jeu : ni colonne, ni ligne de rang, ni choix de tri` ; `jeu : colonne en dernier` ;
  - `rang null : « — » et « Non classé » lu ; aucune ligne sous la carte` ;
  - `tri=rang sans jeu : écarté des puces, de la canonique et de la pagination` ; `un seul aria-sort` ;
    `premier clic : tri=rang sans sens=desc` ;
  - ordre des colonnes existantes inchangé ;
  - e2e : ordre égal à l'API dans les deux sens ; sans JavaScript ; à 768 px, FR et EN, sans `tri` et pour `tournois`,
    `palmares`, `rang` : aucun débordement et colonne triée visible ; à 375 px le rang se lit.
- [ ] **Étape 2** : coder.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/composants/PlayerDirectory apps/web/src/app/[langue]/(site)/joueurs"`,
  e2e `joueurs`, `teams`, `demo/c-player-directory` ; commit `feat(web): classe l'annuaire des joueurs par rang`.

---

### Tâche 4 : profils

**Fichiers :** modifier `joueurs/[slug]/_profil/*`, `teams/[slug]/page.tsx`, `composants/ProfileResults/**` (après accord),
`e2e/tests/{joueur,team}.spec.ts` ; tests à côté.

**Interfaces :** `chiffresDe(joueur, langue)` (et son équivalent team) ajoute les tuiles de la décision 4, dans l'ordre
reçu ; la bande apparaît dès qu'il reste une tuile. `ProfileResults` écrit `points` sous le tournoi, dans ses deux
dispositions : pages de base et `/palmares`. `ProfileHeader` et `TeamHeader` ne changent pas.

- [ ] **Étape 1** : tests :
  - `aucun rang : bande identique à la 4b` ; `deux rangs : deux tuiles` ; `catégorie Féminin nommée`, Open non ;
    « 1er » / « 1st » ;
  - `points null : rien, sans séparateur` ; `1 point` ; `100 points` en liste et en grille ;
  - team d'un jeu en équipe : tuile de rang ;
  - e2e : tuiles et points égaux à l'API ; à 375 et 768 px, le profil aux deux rangs sans débordement, FR et EN ;
    profil non affichable : toujours 404.
- [ ] **Étape 2** : coder. Si `StatStrip` déborde avec les tuiles ajoutées : le signaler (hors lot).
- [ ] **Étape 3** : tests des dossiers touchés verts, e2e `joueur`, `team`, `demo/c-profile-results` ; commit
  `feat(web): montre le rang et les points sur les profils`.

---

### Tâche 5 : tournoi

**Fichiers :** modifier `composants/TournamentHeader/{TournamentHeader.tsx,*.scss}`,
`composants/FinalStandings/{FinalStandings.tsx,*.scss}`, leurs démonstrations et fiches,
`tournois/[slug]/Cadre.tsx`, `e2e/tests/tournoi.spec.ts` ; tests à côté.

**Interfaces :** `TournamentHeader` gagne `adresseCircuit?: (slug: string) => string | undefined` ; `Cadre` la passe par
`adresseDisponible('circuits', langue, slug)`. `FinalStandings` garde sa signature et écrit les points de chaque place ;
aucune colonne ni en-tête si toutes sont `null`. `Podium` inchangé.

- [ ] **Étape 1** : tests :
  - `etapes vide : aucun nœud` ; `deux circuits : deux lignes` ; `adresse undefined : texte seul` ; `lang="fr"` ;
  - `toutes les places null : rendu identique à la 4b` ; `mélange : rien sur la ligne null` ; place masquée : points
    servis gardés, ni lien ni slug ;
  - e2e : ligne de circuit et points égaux à l'API (FR, EN) sur une étape terminée ; tournoi hors circuit : rien ;
    `/resultats` à 375 px sans débordement.
- [ ] **Étape 2** : coder.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/composants/TournamentHeader apps/web/src/composants/FinalStandings apps/web/src/app/[langue]/(site)/tournois"`,
  e2e `tournoi` et les deux démonstrations ; commit `feat(web): montre le circuit et les points d'un tournoi`.

---

### Tâche 6 : poids et contrôle visuel

**Fichiers :** `poids/*.json` du lot, styles du lot si un défaut est mesuré.

- [ ] `make poids` vert, plafonds inchangés : jeu, joueurs, joueur, team, sélection, tournoi, résultats d'un tournoi ;
  noter chaque chiffre et la marge. Ajouter la mesure de `/joueurs?jeu=tekken-8` (`poids/joueurs-jeu.json`, couvert par
  `joueur*.json`). Un dépassement se corrige dans le balisage ; venu de `RankingTable`, il se signale au lot 7.
- [ ] Contrôle visuel aux cinq largeurs, FR et EN, contre `design/screens` (Jeux 14a et 14b, Joueurs, Profil, Tournoi,
  Selections). Vérifier noms longs, ligne masquée, clavier, focus, niveaux de gris.
- [ ] Commit `test(web): mesure le poids des pages classées`.

---

### Tâche 7 : vérification du lot

**Fichiers :** aucun nouveau.

- [ ] `make lint`, `make typecheck`, `make test-cible T="apps/web/src"` verts.
- [ ] `make coverage-diff BASE=feature/circuits-classements` : 100 % du code modifié.
- [ ] `make check-generated` ; `make migrations-check` : sans objet.
- [ ] `make e2e-fixtures`, puis avec le jeton e2e les sept fichiers du lot et les démonstrations touchées. Un échec dans
  un autre fichier (`parcours-4b`, `match`) est signalé, pas modifié.
- [ ] `make poids`.
- [ ] `make devteam-perimetre LOT=12-blocs PLAN=docs/superpowers/plans/circuits-classements/12-blocs.md BASE=origin/feature/circuits-classements` :
  « Périmètre OK » (les fichiers accordés sont à ajouter au plan sur la base avant le lancement).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, poids mesurés, points à
  signaler.
