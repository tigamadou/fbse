# Lot 13 — Matchs, fiche match et résultats — Plan d'implémentation

> Exécuter tâche par tâche, tests d'abord.

**Objectif** : sous `/tournois/<adresse>` (et `/en`), les onglets « Matchs » et « Résultats », la fiche d'un match
(`…/matchs/<numero>`), et sur la présentation le podium et « Résultat corrigé le … ».

**Architecture** : pages serveur sous `(site)/tournois/[slug]/`. Les deux onglets passent par `Cadre.tsx` et
`onglets.ts` ; la fiche match n'a pas d'onglets. Blocs des lots 9 (match), 10 (classement) et `Podium` ; données de
l'API (lot 5), dont le proxy tire les 404 et 503. Aucune page ouverte au registre de navigation (lot 16). Modèle : plan
`tournois/13-page-tournoi.md`.

**Stack** : Next.js (composants serveur), SCSS et BEM, Vitest, Playwright.

**Spec** : `docs/superpowers/specs/2026-12-28-4b-brackets-matchs.md` (§ 4, 5, 7, 8, 9, 10, 13 ; le § 16 « Organisation
du travail » fait autorité). Maquettes : écrans 6a et 6b (`design/screens/L2-competitions/Match.jpg`,
`design/source/Match.dc.html`), corrigées par le § 4. Les onglets « Matchs » et « Résultats » n'ont pas de maquette.
Plan de la mission `brackets-matchs`, lot `13-pages-matchs`, sur 16 lots.

## Exécution

- **Mission** : `brackets-matchs` · **Issue** : à compléter au lancement
- **Branche** : `feature/brackets-matchs-13-pages-matchs` · **Base** : `feature/brackets-matchs` · **Profil** : complet
- **Dépendances** (à fusionner avant) : `3-demonstration`, `5-api-matchs`, `9-match-composants`, `10-resultats-composants`, `12-page-bracket`.
- `make` dans le worktree du lot. Un commit par tâche (automatisé, sinon sur demande) : une ligne, Conventional Commits
  en français, sans numéro d'issue, sans trailer, **jamais de co-auteur IA**. Jamais de commit sur `develop`, `main` ou
  `feature/brackets-matchs`, ni `--force`, ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Les trois lectures de l'API et la preuve des types · `feature/brackets-matchs-13-pages-matchs`
- [ ] **Tâche 2** L'onglet « Matchs » et sa recherche
- [ ] **Tâche 3** L'onglet « Résultats »
- [ ] **Tâche 4** Podium et « Résultat corrigé le » sur la page du tournoi
- [ ] **Tâche 5** La fiche match
- [ ] **Tâche 6** Parcours de bout en bout
- [ ] **Tâche 7** Poids et contrôle visuel
- [ ] **Tâche 8** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ 🟡 ✅. Cocher **après tests verts** ; interruption : étape, fichiers et suite dans `> Reprise :`.

## À vérifier au lancement

Lire le code fusionné avant la tâche 1 ; un écart avec le § 16 se signale dans l'issue.

- `[slug]/Cadre.tsx` : signature ; écrit-il déjà `corrige_le` ?
- `[slug]/onglets.ts` : `CleOnglet`, `ongletsDe`, apport du lot 12.
- `FicheTournoi.onglets: { bracket, matchs, resultats }`, `FicheTournoi.corrige_le`.
- `api/matchs.ts` : `Camp`, `MatchServi`, `MatchsTournoi`, `FicheMatch`, `Confrontations`.
- `api/resultats.ts` : `ResultatsTournoi`, `PlaceFinale`.
- `api/bracket-tours.ts` : `nomTour(match, langue)`.
- `schema.d.ts` : les trois routes `matchs`, `matchs/{numero}`, `resultats`.
- `src/fiches/registre.ts` : leurs états et motifs (404 des résultats avant la fin).
- `MatchHeader({ match, tour, langue, adresseCamp })` : porte-t-il le `h1`, les lignes Tournoi, Date, Poste ?
- `GameScores`, `HeadToHead` : titres, capture, bloc vide.
- `MatchList({ lignes: { match, tour, tournoi?, adresse? }[], langue })`.
- `FinalStandings({ places, langue, adresseCamp })`.
- `Podium` : forme de `Place` après le lot 10 (ex aequo, camp masqué sans initiales).
- `JeuCite.slug` ; format de `corrige_le` (date ou instant).
- `demo.py` du lot 3 : les cas de la tâche 6.

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Lecture de `/tournois/{slug}/resultats` : dans `src/api/fiche-tournoi.ts`, types importés du lot 10. Podium par `placesPodium`.
- Pour les scores, même conversion que le lot 12, dans `src/api/matchs.ts`. Aucun numéro de match en dur dans un test.

## Fichiers du lot (exclusifs)

Pages, lectures, textes :

- `apps/web/src/app/[langue]/(site)/tournois/[slug]/*`
- `apps/web/src/app/[langue]/(site)/tournois/[slug]/matchs/**` [nouveau]
- `apps/web/src/app/[langue]/(site)/tournois/[slug]/resultats/**` [nouveau]
- `apps/web/src/api/matchs*.ts`
- `apps/web/src/api/fiche-tournoi*.ts`
- `apps/web/src/i18n/dictionnaires/match.*`
- `apps/web/src/i18n/dictionnaires/fiche-tournoi.*`

Composants du lot 9 (seulement pour un défaut vu sur les vraies pages ; `MatchList` est à ce lot, le lot 15 le consomme) :

- `apps/web/src/composants/Match*/**`
- `apps/web/src/composants/GameScores/**`
- `apps/web/src/composants/HeadToHead/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-match-*/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-game-scores/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-head-to-head/**`
- `apps/web/e2e/tests/demo/c-match-*.spec.ts`
- `apps/web/e2e/tests/demo/c-game-scores.spec.ts`
- `apps/web/e2e/tests/demo/c-head-to-head.spec.ts`
- `docs/composants/c-match-*.md`
- `docs/composants/c-game-scores.md`
- `docs/composants/c-head-to-head.md`

Bout en bout, poids, plan :

- `apps/web/e2e/tests/matchs.spec.ts` [nouveau]
- `apps/web/e2e/tests/match.spec.ts` [nouveau]
- `apps/web/e2e/tests/tournoi.spec.ts`
- `apps/web/poids/matchs.json` [nouveau]
- `apps/web/poids/match.json` [nouveau]
- `apps/web/poids/resultats-tournoi.json` [nouveau]
- `docs/superpowers/plans/brackets-matchs/13-pages-matchs.md` (ce plan : Avancement)

## Fichiers en lecture seule

`apps/api/**`, `schema.d.ts`, `api/{resultats,bracket}*.ts`, dictionnaires `resultats.*`, `bracket.*`, `partage.*`,
composants des lots 7 et 10, `Podium`, `SearchBox`, `Tabs`, `Breadcrumb`, `Pagination`, `EmptyState`, `ErrorState`,
`[slug]/{participants,bracket}/**`, `src/{config,fiches,styles}/**`, `proxy*.ts`, `e2e/outils/**`, `poids/tournoi.json`,
`scripts/**`, `make/**`, `compose*.yml`, `docker/**`. Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base, de l'ORM ni de `fetch` (fausse API `node:http`).
  Ne pas modifier la production pour faire passer un test. 100 % du code modifié. Ni `retry` ni attente fixe.
- Composants serveur, utilisables sans JavaScript ; tokens, BEM `p-tournoi` et `p-match` ; WCAG 2.1 AA ; FR et EN.
- **L'API retient les données** : les pages ne filtrent, ne trient ni ne déduisent rien sur les camps ou les scores.
- Liens : routes du tournoi par `localiser` ; joueurs et teams par `adresseDisponible` (registre posé par chaque test).
- Plafonds de poids et signatures du § 16 inchangés.

## Points de revue

1. **Camp masqué** : le texte seul, sans lien, photo, initiales, tête de série, département ni identifiant, dans le HTML
   **et** la charge RSC ; ni confrontation ni capture.
2. Métadonnées sans pseudo (un aperçu de partage survit à un retrait) ; aucun JSON-LD ajouté.
3. Fiche match `noindex`, panne comprise ; aucune fiche pour un bye.
4. Résultats : ni onglet, ni podium, ni page avant « terminé ».
5. Ni motif de correction ni nom d'arbitre.
6. Vainqueur lisible sans couleur et au lecteur d'écran ; forfait ; double forfait (places 1–2, aucun vainqueur).
7. Heure du Bénin identique depuis tout fuseau.
8. Liens morts : précédent, suivant, confrontations, retour au bracket.
9. Types prouvés contre `schema.d.ts`, **sans `as`**.

Toute UI : test de bout en bout **et** contrôle visuel à 375, 768, 1024, 1440 et 1920 px, FR et EN.

Critères du § 13 (côté pages) : vainqueur lisible, camp non affichable, sans JavaScript, blocs sans trou, captures,
FR et EN, poids, accessibilité.

---

### Tâche 1 : les trois lectures et la preuve des types

**Fichiers :** modifier `api/matchs.ts`, `api/fiche-tournoi.ts` ; tests `api/matchs.test.ts`, `api/fiche-tournoi.test.ts`.

**Interfaces :** consomme `api()` de `./client`, les types des lots 9 et 10. Produit :

```ts
type Lecture<T> = { etat: 'ok'; donnees: T } | { etat: 'introuvable' | 'indisponible' };
// api/matchs.ts
export function lireMatchsTournoi(slug: string, c: { jeu?: string; q?: string; page?: number }, langue: Langue): Promise<Lecture<MatchsTournoi>>;
export function lireFicheMatch(slug: string, numero: string, langue: Langue): Promise<Lecture<FicheMatch>>;
// api/fiche-tournoi.ts : « resultats*.ts » est au lot 14, actif en même temps ; on en importe les types seulement
export function lireResultatsTournoi(slug: string, c: { jeu?: string; page?: number }, langue: Langue): Promise<Lecture<ResultatsTournoi>>;
```

Si les lectures de `fiche-tournoi.ts` ont une autre forme de retour, suivre la leur. Même patron qu'elles : slug
`^[A-Za-z0-9_-]{1,200}$` et numéro `^[1-9]\d{0,3}$` vérifiés avant l'appel, délai 3000 ms, journal sans la requête.

- [ ] **Étape 1** : tests : `envoie jeu, q, page et langue ; aucun critère absent` ; 404 → `introuvable` sans journal ;
  slug `..` ou numéro `0`, `M28`, `1.5`, `12345` → `introuvable` **sans demande** ; 500, corps vide, HTML, injoignable,
  plus de 3 s → `indisponible`, une ligne journalisée ; `les types correspondent au schéma` : affectation dans les deux
  sens pour les trois réponses 200, sans `as`, `Camp` compris (preuve à `make typecheck`).
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/api"`, `make typecheck` verts ; cocher ; commit
  `feat(web): lit les matchs et les résultats d'un tournoi`.

---

### Tâche 2 : l'onglet « Matchs » et sa recherche

**Fichiers :** créer `[slug]/matchs/{page.tsx,criteres.ts,matchs.scss}`, `[slug]/adresses.ts`, `[slug]/JeuxTournoi.tsx` ;
modifier `[slug]/onglets.ts`, `dictionnaires/fiche-tournoi.{fr,en}.ts` ; tests à côté, `onglets.test.ts`.

**Interfaces :** consomme tâche 1, `Cadre`, `MatchList`, `nomTour`, `SearchBox`, `Pagination`, `EmptyState`,
`ErrorState`. Produit :

```ts
// adresses.ts
export function adresseCamp(langue: Langue): (camp: Camp) => string | undefined;   // joueur, team ; sinon undefined
export function adresseMatch(langue: Langue, slug: string, numero: number): string;
// criteres.ts : ne lève jamais ; q rogné, 100 caractères au plus, vide absent ; page >= 2
export function lireCriteres(p: Parametres): { jeu?: string; q?: string; page?: number };
// JeuxTournoi.tsx : null avec un seul jeu ; le premier jeu s'écrit sans paramètre ; ni q ni page repris
export function JeuxTournoi(p: { chemin: string; jeux: JeuCite[]; courant: string; langue: Langue }): ReactNode;
```

`CleOnglet` gagne `matchs` et `resultats` (cette dernière sert à la tâche 3, mais son entrée n'est ajoutée qu'alors).
Ordre : Présentation, Participants, Bracket, Matchs. « Matchs » si `tournoi.onglets.matchs`.

Page (`force-dynamic`) : fiche, puis `notFound()` sans onglet ou sur `introuvable` ; en panne, cadre conservé,
`ErrorState`, `noindex`. `h2` « Matchs » / « Matches ». `SearchBox` : `action` localisée, libellé « Pseudo ou team » /
« Player or team », `caches: { jeu }`. Chaque groupe de l'API, **dans son ordre**, a un `h3` : « En direct » si tous ses
matchs le sont ; sinon « Journée n » (date en plus s'il y en a une) ; sinon la date ; sinon « Horaire à fixer » / « Time
to be set ». Puis `MatchList` avec `tour: nomTour(m, langue)` et `adresse: adresseMatch(…)`. Aucun résultat avec `q` :
`EmptyState` « Aucun match pour « q » » et lien « Effacer la recherche ». `Pagination` : 50, `{ jeu, q }` gardés.

Métadonnées : `Matchs — <nom> — Tournois` ; canonique avec `jeu` (sauf premier) et `page` ; avec `q` : `indexer: false`.

- [ ] **Étape 1** : tests : `onglet absent sans matchs, et 404` ; `l'ordre des groupes est celui de l'API` ;
  `test.each` des quatre intitulés ; `la recherche garde le jeu et revient page 1` ; `q affiché échappé, noindex` ;
  `aucun résultat : phrase et lien, ni liste ni pagination` ; `page 2 garde jeu et q` ; `camp masqué : aucun lien, aucun
  slug dans le rendu` ; `registre fermé : noms sans lien` ; `en anglais` ; panne ; `lireCriteres` en `test.each`.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/app/[langue]/(site)/tournois/[slug] apps/web/src/i18n"`,
  `make typecheck` verts ; cocher ; commit `feat(web): ajoute l'onglet des matchs d'un tournoi`.

---

### Tâche 3 : l'onglet « Résultats »

**Fichiers :** créer `[slug]/resultats/{page.tsx,criteres.ts,resultats.scss}` ; modifier `onglets.ts`, dictionnaires ;
tests à côté.

**Interfaces :** consomme `lireResultatsTournoi`, `FinalStandings`, `MatchList`, `JeuxTournoi`, `adresseCamp`.

« Résultats » / « Results », dernier onglet, **seulement** si `tournoi.onglets.resultats` ; sinon `notFound()` sans
demander les résultats. Page : `h2` « Classement final » / « Final standings », `FinalStandings`, `Pagination` (50) ; puis
`h2` « Matchs du dernier tour » / « Final round matches », `MatchList`, absent si `derniers` est vide. `places` vide
(tournoi repris sans phase) : `EmptyState`, sans titre orphelin. Panne, métadonnées et canonique comme la tâche 2.

- [ ] **Étape 1** : tests : `avant la fin : aucun onglet, 404, aucune demande` ; ordre des blocs ; `derniers vide : un
  seul h2` ; `double forfait en finale : deux places 1–2, aucun vainqueur` ; `place masquée gardée, sans lien` ; choix du
  jeu ; page 2 garde `jeu` ; panne ; métadonnées sans pseudo ; anglais.
- [ ] **Étape 2** : implémenter. **Étape 3** : mêmes cibles vertes ; cocher ; commit
  `feat(web): ajoute les résultats d'un tournoi`.

---

### Tâche 4 : podium et « Résultat corrigé le » sur la page du tournoi

**Fichiers :** créer `[slug]/{PodiumTournoi.tsx,CorrigeLe.tsx,podium.ts}` ; modifier `[slug]/{page.tsx,Cadre.tsx,
tournoi.scss}`, dictionnaires ; tests `podium.test.ts`, `page.test.tsx`.

**Interfaces :** consomme `lireResultatsTournoi`, `Podium`, textes de `resultats.*` pour le camp masqué. Produit :

```ts
// podium.ts : places dont « de » <= 3, dans l'ordre reçu ; rang = de ; aucun autre calcul
export function placesDuPodium(places: PlaceFinale[], langue: Langue): Place[];
```

- Camp affichable : `nom`, `detail` (département pour un joueur), `href` par `adresseCamp`, image petite déclinaison.
  Masqué : le texte seul, sans `href`, image ni détail.
- Si `onglets.resultats` : avant « Présentation », `h2` « Podium » ; un podium par jeu (`h3` au nom du jeu s'il y en a
  plusieurs ; lectures en parallèle) ; sous chacun, « Classement complet » / « Full standings » vers l'onglet. Lecture en
  échec ou podium vide : ce jeu n'est pas montré ; aucun : ni titre ni bloc. La page reste en 200.
- `CorrigeLe` dans `Cadre`, sous l'en-tête, si `corrige_le` : « Résultat corrigé le <date> » / « Result corrected on
  <date> », `<time dateTime>`, `formaterDate` au fuseau du Bénin. Rien si le Cadre du lot 12 l'écrit déjà.
- « Voir le bracket » et « Voir les résultats » sont au lot 16.

- [ ] **Étape 1** : tests : `3–4 : deux ex aequo au rang 3` ; `petite finale : la 4e absente` ; `1–2 partagée : deux au
  rang 1` ; `camp masqué : ni slug ni image` ; `en cours : aucun podium, aucune demande` ; deux jeux, l'un en panne ;
  `corrige_le` null ou présent, FR et EN, `TZ` différent.
- [ ] **Étape 2** : implémenter. **Étape 3** : mêmes cibles vertes ; cocher ; commit
  `feat(web): montre le podium et la correction d'un tournoi`.

---

### Tâche 5 : la fiche match

**Fichiers :** créer `[slug]/matchs/[numero]/{page.tsx,match.scss}` ; modifier `dictionnaires/match.{fr,en}.ts` ; test à
côté.

**Interfaces :** consomme `lireFicheMatch`, `MatchHeader`, `GameScores`, `HeadToHead`, `nomTour`, `Breadcrumb`,
`LangNotice`, `adresseCamp`, `adresseMatch`, `CorrigeLe`.

**Lire d'abord les trois composants** : ne rien doubler, ne rien laisser manquer.

- Fil : « Compétitions » sans lien, nom du tournoi, « Bracket » (`…/bracket?jeu=&phase=` du match), `M28 · <tour>`.
  Sous `md` : « ← Bracket » seul.
- Un seul `h1` (`M28 · <tour>`, en `u-sr-only` si `MatchHeader` n'en porte pas).
- Lignes remplies seulement : Tournoi, Phase (le tour), Date, Heure (le début seul), Poste. Jamais d'arbitre ni de fin.
- `GameScores` si `detail` non vide ; `HeadToHead` si `confrontations` non nul, avec
  `adresseMatch={(s, n) => adresseMatch(langue, s, n)}`. Pas de titre sans bloc.
- `precedent`, `suivant` : « ← M27 », « M29 → » (numéro seul) ; `null` : rien. Lien « Retour au bracket ».
- `CorrigeLe` si `corrige_le`. `LangNotice` et `lang` si `tournoi.langue !== langue`. Aucun QR ni partage.
- Métadonnées : `M28 · <tour> — <nom du tournoi>`, `indexer: false`, **aucun nom de camp**. 404 → `notFound()` ; panne →
  `ErrorState`, un `h1`, `noindex`.

- [ ] **Étape 1** : tests : `noindex en ok et en panne` ; `métadonnées sans pseudo` ; `test.each` à venir, en direct,
  terminé, annulé, forfait, camp en attente, camp masqué (ni confrontations, ni capture, ni slug) ; `détail vide : pas de
  titre` ; `premier et dernier match : un seul lien` ; liens exacts vers le bracket ; `un seul h1` ; anglais.
- [ ] **Étape 2** : implémenter. **Étape 3** : mêmes cibles vertes ; cocher ; commit `feat(web): ajoute la fiche d'un match`.

---

### Tâche 6 : parcours de bout en bout

**Fichiers :** `e2e/tests/{matchs,match,tournoi}.spec.ts` ; fichiers du lot si défaut (test unitaire d'abord).

Attendus lus dans l'API, cas trouvés par leurs propriétés ; le test **exige** chacun (manquant : signaler au lot 3) :
étape terminée et sa grande finale, tournoi en cours avec un match en direct, championnat avec un nul, teams, forfait,
résultat corrigé, mineur sur un podium. `beforeAll` : chaque route demandée une fois (préchauffage au lot 16).
`tournoi.spec.ts` : adapter les onglets attendus du 4a sans affaiblir ses autres assertions.

- [ ] **Étape 1** : tests :
  - `FR et EN : un h1, accessible, sans débordement, cibles assez grandes, capture` (trois pages et présentation) ;
  - clic onglet → recherche d'un pseudo → fiche → retour au bracket ; recherche d'une team ;
  - `en cours : pas d'onglet Résultats, /resultats répond 404` ;
  - `le mineur n'est nommé nulle part` : ni pseudo ni slug (relevés dans `demo.py`) dans le HTML des quatre pages ; le
    chercher ne rend aucun match ;
  - fiche : balise `robots` `noindex` ; numéro d'un bye et numéro inconnu : 404 ;
  - `heure identique depuis America/Los_Angeles` ;
  - `tout lien interne de main répond moins de 400` ;
  - `javaScriptEnabled: false` : onglets, recherche envoyée, pagination, fiche, précédent et suivant, jeux.
- [ ] **Étape 2** : `make e2e-fixtures`, puis `make e2e ARGS="tests/matchs.spec.ts"` (puis `match`, `tournoi`), jeton e2e.
- [ ] **Étape 3** : tout vert ; cocher ; commit `test(web): parcourt les matchs et les résultats d'un tournoi`.

---

### Tâche 7 : poids et contrôle visuel

**Fichiers :** créer `poids/{matchs,match,resultats-tournoi}.json` (`type: "standard"`) : l'onglet le plus chargé
(championnat ou grand tableau), la grande finale de l'étape 2, les résultats de l'étape 2.

- [ ] **Étape 1** : images `loading="lazy"`, dimensions, petite déclinaison (capture comprise) ; `make poids` ; déclarer
  `"images": <Ko>` mesuré, arrondi à la dizaine au-dessus. Aucun plafond relevé.
- [ ] **Étape 2** : relire les captures aux cinq largeurs, FR et EN, contre 6a et 6b. Écarts voulus : ni arbitre, ni heure
  de fin, ni auteur de la capture ; précédent et suivant sans intitulé. Vérifier noms très longs, clavier, focus, niveaux
  de gris. Un token manquant se signale.
- [ ] **Étape 3** : cocher ; commit `test(web): mesure le poids des pages de matchs`.

---

### Tâche 8 : vérification du lot

**Fichiers :** aucun nouveau.

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src/app/[langue]/(site)/tournois/[slug] apps/web/src/api apps/web/src/i18n"`, plus
  `apps/web/src/composants/<nom>` pour chaque composant retouché.
- [ ] `make coverage-diff BASE=feature/brackets-matchs` : 100 % du code modifié.
- [ ] `make check-generated` ; `make migrations-check` : sans objet.
- [ ] e2e des trois fichiers (et des `tests/demo/` des composants retouchés), jeton e2e du superviseur.
- [ ] API arrêtée (conteneur `api` du projet du lot, puis relancé) : les trois routes, FR et EN, répondent 503.
- [ ] `make poids` vert (`tournoi.json` compris).
- [ ] Périmètre : `make devteam-perimetre LOT=13-pages-matchs PLAN=docs/superpowers/plans/brackets-matchs/13-pages-matchs.md BASE=origin/feature/brackets-matchs` ;
  attendu : « Périmètre OK ».
- [ ] Rapport final : `Statut`, commits, commandes et résultats, points à signaler.
