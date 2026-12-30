# Lot 7 — Composants de l’annuaire des tournois — Plan d’implémentation

> **Pour les agents d’exécution** : exécuter tâche par tâche, tests d’abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : livrer `c-tournament-directory` et `c-game-filter`, rendre sûrs les paramètres d’adresse à plusieurs
valeurs dans la recherche, les filtres et les puces, et fournir les types et les textes de l’annuaire des tournois.
Aucune page réelle, aucun appel à l’API : tout se prouve dans les démonstrations.

**Architecture** : deux composants serveur sans état et sans JavaScript propre. `c-game-filter` n’est fait que de liens.
`DirectoryFilters` gagne un emplacement facultatif pour ces puces ; rien ne change pour les autres annuaires.

**Stack** : Next.js 16 (App Router), React 19, TypeScript, SCSS natif, Vitest, Playwright, axe.

**Spec** : `docs/superpowers/specs/2026-12-28-4a-tournois.md`, § 4, 5, 7, 14 et 17 (« Organisation du travail » ; elle
fait autorité). Maquettes : écrans 7a et 7b (`design/source/Tournois.dc.html`,
`design/screens/L2-competitions/Tournois.jpg`), **corrigés par le § 4 et le § 7**. Plan de la mission `tournois`, lot
7-annuaire-composants, sur 15 lots.

**Critères du § 14 couverts, pour la part composants** : filtres cumulés par simple adresse et sans JavaScript ; aucun
bouton d’inscription et « Inscriptions ouvertes » nulle part ; conformité aux captures à 375 et 1440 px et aucun
débordement à 768, 1024 et 1920 px, fr et en ; WCAG 2.1 AA. Le reste (états vides et panne en page, poids) est au
lot 11.

## Exécution

- **Mission** : `tournois` · **Issue** : #403
- **Branche** : `feature/tournois-7-annuaire-composants` · **Base** : `feature/tournois` · **Profil** : complet
- **Dépendances** : aucune.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- Un commit par tâche sur la branche du lot : Conventional Commits en français, une ligne, sans numéro d’issue, sans
  trailer, jamais de co-auteur IA. Jamais de `--force` ni de `--no-verify`.

## Avancement

Statut : ✅ fait · Prochaine tâche : aucune

- [x] **Tâche 1** Types et textes des tournois · `feature/tournois-7-annuaire-composants`
- [x] **Tâche 2** Paramètres à plusieurs valeurs et emplacement des puces
- [x] **Tâche 3** `c-game-filter`
- [x] **Tâche 4** `c-tournament-directory`
- [x] **Tâche 5** Vérification du lot

> Reprise : (vide)

Reprise de revue (#421), qui prime sur « aucun `'use client'` » et sur la place unique des puces :

- [x] Puces à deux emplacements dans `DirectoryFilters`, sans `order` : l’ordre du clavier suit l’écran
- [x] Puce qui prend le focus amenée à l’écran (`GameFilter/RangeeJeux`, composant client)

## Fichiers du lot (exclusifs)

- `apps/web/src/api/tournois.ts` [nouveau]
- `apps/web/src/api/tournois.test.ts` [nouveau]
- `apps/web/src/i18n/dictionnaires/tournois.*` [nouveau]
- `apps/web/src/composants/DirectoryFilters/**`
- `apps/web/src/composants/SearchBox/**`
- `apps/web/src/composants/FilterChips/**`
- `apps/web/src/composants/GameFilter/**` [nouveau]
- `apps/web/src/composants/TournamentDirectory/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-directory-filters/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-search-box/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-filter-chips/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-game-filter/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-tournament-directory/**` [nouveau]
- `apps/web/e2e/tests/demo/c-directory-filters.spec.ts`
- `apps/web/e2e/tests/demo/c-search-box.spec.ts`
- `apps/web/e2e/tests/demo/c-filter-chips.spec.ts`
- `apps/web/e2e/tests/demo/c-game-filter.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-tournament-directory.spec.ts` [nouveau]
- `docs/composants/c-directory-filters.md`
- `docs/composants/c-search-box.md`
- `docs/composants/c-filter-chips.md`
- `docs/composants/c-game-filter.md` [nouveau]
- `docs/composants/c-tournament-directory.md` [nouveau]
- `docs/superpowers/plans/tournois/7-annuaire-composants.md` (ce plan : Avancement)

## Fichiers en lecture seule

Tout le reste, en particulier :
`apps/web/src/api/{annuaires,schema.d}.ts`, `apps/web/src/i18n/{formats,langues,dictionnaire}.ts`,
`apps/web/src/i18n/dictionnaires/{annuaires,cartes,listes}.*`, `apps/web/src/styles/**` (lot 8),
`apps/web/src/composants/{Button,Status,Label,Table,Pagination,Demo}/**`, `apps/web/src/app/[langue]/(site)/**`,
`apps/web/e2e/outils/**`, `apps/api/**`, `design/**`.

Besoin d’y toucher → **s’arrêter et le signaler dans l’issue**. Un token manquant en particulier : ne pas écrire la
valeur en dur, ne pas toucher `_tokens.scss`, signaler son nom, sa valeur et son usage.

## Arbitrages de la relecture croisée

Rendus le 2026-12-28 ; ils l'emportent sur le reste du plan.

- `src/api/` : ce lot ne possède que `tournois.ts` et `tournois.test.ts` (`tournois-joues*.ts` est au lot 14). Les lots 8 et 9 écrivent leurs types eux-mêmes ; aucun lot n'attend celui-ci pour compiler.
- Anglais aligné sur la page d'un tournoi : « FBSE-approved », « registered ». La bascule Liste / Calendrier et ses textes sont au lot 15.

## Contraintes globales

- Test écrit d’abord, vu en échec, puis code. Les tests qui décrivent un comportement déjà bon (puces) passent d’emblée :
  le dire dans le rapport. 100 % du code modifié couvert, démonstrations comprises.
- Pas de mock de la base ni de l’ORM ; fabriques pour les données. Ni `retry` ni attente fixe. Ne pas changer le code de
  production pour faire passer un mauvais test : le signaler.
- Toutes les commandes passent par `make` ; `test-cible` et `coverage-diff` ne tournent jamais en même temps.
- Aucun framework CSS ; couleurs, polices, tailles, espacements, rayons, points de rupture tirés des tokens seuls ; BEM ;
  mobile d’abord (375 px, puis `mq()`) ; `@use`, jamais `@import`.
- Aucun nouveau `'use client'`. Contenu et liens utilisables sans JavaScript.
- 30 % de longueur en plus pour l’anglais. Zones tactiles de 44 px, focus visible, contraste 4,5:1.
- Noms, types et signatures du § 17 : ne pas les changer.
- Dépôt public : démonstrations fictives, aucun `jeu-*.jpg`.
- Démonstrations sur le modèle existant : `page.tsx` avec `PageDemo` / `Exemple`, `indexer: false`, 404 pour une langue
  inconnue, `page.test.tsx` (fr, en, métadonnées, 404). La liste des démonstrations est automatique.
- E2E : seuls les fichiers du lot en local (`make e2e ARGS="tests/demo/<fichier>"`, jeton e2e du superviseur).

## Décisions de ce lot

| Sujet | Décision | Raison |
|---|---|---|
| Barre de progression, « Charger 20 de plus », bascule Liste / Calendrier, « Agenda » | Aucune des quatre dans ces composants | § 7 « en texte » ; § 4 pagination ; aucun lien vers une page non ouverte |
| Place des puces | `DirectoryFilters` reçoit `puces?: ReactNode` | 7a : sous les listes, avant « Trier par » ; 7b : entre recherche et boutons |
| Carte mobile | Code, nom, « date · lieu » ; puis statut et inscrits. Label, jeux, département, format masqués en CSS | Écran 7b |
| Label « homologué » | Texte « Homologué FBSE » rendu par le composant, au style du label dense, sans pastille | `Label` ne connaît que deux types et n’est pas au lot |
| Année | Montrée seulement si elle diffère de l’année en cours au Bénin ; la date complète est toujours dans `datetime` | Maquette sans année ; les terminés remontent loin |
| Plusieurs jours | Date de début en grand, « au 12 oct. » dessous | Une date de début seule tromperait |
| `format: null` | « Plusieurs formats » si plusieurs jeux, sinon rien | Contrat § 17 |
| Choix « sans statut » | « En cours et à venir » (la maquette dit « Tous les statuts ») | § 7 : c’est ce que montre la liste par défaut |
| Catégorie | Pas montrée dans la ligne | Liste des champs du § 7 |

---

### Tâche 1 : types et textes des tournois

**Fichiers :**
- Créer : `apps/web/src/api/tournois.ts`, `apps/web/src/i18n/dictionnaires/tournois.{fr,en}.ts`
- Test : `apps/web/src/api/tournois.test.ts`, `apps/web/src/i18n/dictionnaires/tournois.test.ts`

**Interfaces :**
- Consomme : `JeuCite`, `DepartementCite` (`./annuaires`), `Langue`.
- Produit : `tournois.ts`, **types seuls** (le lot 11 ajoutera `lireAnnuaireTournois`) : `Page`, `StatutTournoi`,
  `LabelTournoi`, `CategorieTournoi`, `FormatEpreuve`, `AnnuaireTournois`, `LigneTournoi`, tous exportés et recopiés du
  § 17 sans changement. Les lots 8 et 9, parallèles, écrivent les leurs.
- Produit : export par défaut de `tournois.{fr,en}.ts`. `nombre` arrive formaté ; `n` sert à l’accord (`n > 1` en
  français, `n !== 1` en anglais) ; nombre et mot liés par `\u00a0`. Ne pas recopier ce qui est dans `annuaires.*`
  (département, filtres, « Trier par », « résultats », fil d’Ariane) ni les statuts de `cartes.statuts`.

| Clé | FR | EN |
|---|---|---|
| `titre` · `legende` | `Tournois` · `Annuaire des tournois` | `Tournaments` · `Tournament directory` |
| `description` | `Les tournois d’esport au Bénin, à la Fédération Béninoise des Sports Électroniques.` | `Esports tournaments in Benin, from the Benin Esports Federation.` |
| `total(nombre, n)` · `nomTotal(n)` | `tournoi` / `tournois` | `tournament` / `tournaments` |
| `recherche` · `rechercheCourte` | `Rechercher un tournoi, un lieu…` · `Rechercher` | `Search a tournament or a venue…` · `Search` |
| `filtres.{statut,tousStatuts}` | `Statut` · `En cours et à venir` | `Status` · `Ongoing and upcoming` |
| `filtres.{label,tousLabels}` | `Label` · `Tous les labels` | `Label` · `All labels` |
| `filtres.{categorie,toutesCategories}` | `Catégorie` · `Toutes les catégories` | `Category` · `All categories` |
| `filtres.{periode,toutesPeriodes}` | `Période` · `Toutes les périodes` | `Period` · `Any time` |
| `labels.{officiel,homologue,communautaire}` | `Officiel FBSE` · `Homologué FBSE` · `Communautaire` | `FBSE official` · `FBSE-approved` · `Community` |
| `categories.{open,feminin,jeunes,veterans}` | `Open` · `Féminin` · `Jeunes` · `Vétérans` | `Open` · `Women` · `Youth` · `Veterans` |
| `periodes['30-jours','3-mois','saison']` | `30 jours` · `3 mois` · `Saison en cours` | `30 days` · `3 months` · `Current season` |
| `tri.{date,participants,nom}` | `Date` · `Participants` · `Nom` | `Date` · `Participants` · `Name` |
| `enLigne` | `En ligne` | `Online` |
| `jeux.{titre,retirer}` | `Filtrer par jeu` · `(sélectionné, retirer)` | `Filter by game` · `(selected, remove)` |
| `ligne.autres(n)` | `+ n` | `+ n` |
| `ligne.au(date)` | `au ${date}` | `to ${date}` |
| `ligne.{duel,teams,formats}` | `1v1` · `Teams` · `Plusieurs formats` | `1v1` · `Teams` · `Several formats` |
| `ligne.teamsDe(n)` | `Teams de n` | `Teams of n` |
| `ligne.inscrits(nombre, n)` | `inscrit` / `inscrits` | `registered` |
| `ligne.surPlaces(nombre, places)` | `96 / 128 inscrits` | `96 / 128 registered` |
| `ligne.places(nombre, n)` | `place` / `places` | `spot` / `spots` |
| `ligne.ouverture(date)` | `ouverture le ${date}` | `opens ${date}` |
| `aucun.{titre,explication}` | `Aucun tournoi ne correspond à ces filtres` · `Essayez d’élargir la période, de retirer un jeu ou de changer de statut.` | `No tournament matches these filters` · `Try a longer period, remove a game or change the status.` |
| `aucunPour(q)` | `Aucun tournoi trouvé pour « q »` | `No tournament found for “q”` |
| `effacerFiltres` | `Effacer les filtres` | `Clear filters` |
| `vide.{titre,explication}` | `Aucun tournoi pour le moment` · `Aucun tournoi n’est annoncé.` | `No tournament yet` · `No tournament has been announced.` |
| `panne.{titre,explication}` | `Annuaire indisponible` · `L’annuaire des tournois n’a pas pu être chargé.` | `Directory unavailable` · `The tournament directory could not be loaded.` |

Clé `demo` (titres et noms d’exemples), complétée aux tâches suivantes.

- [ ] **Étape 1** : tests, vus en échec :
  - api : une `LigneTournoi` complète et une aux champs `null` (`format`, `departement`, `places`, `ouverture`) passent
    `satisfies` ; `// @ts-expect-error` sur `statut: 'inscriptions-ouvertes'` (échec vu avec `make typecheck`) ;
  - dictionnaires : mêmes clés fr et en à toute profondeur ; accords à 0, 1, 2 ; aucune chaîne ne contient
    « Inscriptions ouvertes » ; `Object.keys(periodes)`, `categories`, `labels`, `tri` égaux aux valeurs du contrat.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/api apps/web/src/i18n"` et `make typecheck` verts ; commit
  `feat(site): ajoute les types et les textes des tournois`.

---

### Tâche 2 : paramètres à plusieurs valeurs et emplacement des puces

**Constat à partir du code** : `adresseAvec` garde déjà les valeurs répétées ; `FilterChips` retire déjà une seule
valeur ; le formulaire des listes recopie déjà toutes les valeurs. Le seul défaut est `DirectoryFilters`, qui passe à
`SearchBox` `premiere(parametres, nom)` : une recherche perd le deuxième jeu.

**Fichiers :**
- Modifier : `SearchBox.tsx`, `DirectoryFilters.tsx`, `directory-filters.scss`, les démonstrations
  `c-directory-filters` et `c-search-box`, leurs fiches et celle de `c-filter-chips`
- Test : `SearchBox.test.tsx`, `DirectoryFilters.test.tsx`, `FilterChips.test.tsx`, les `page.test.tsx` concernés, les
  trois `e2e/tests/demo/` existants

**Interfaces :**
- Produit : `SearchBox` : `caches?: Record<string, string | string[]>` (un `input hidden` par valeur, clé
  `nom-rang` ; les appels actuels à une chaîne restent valides : actualités, `DocumentList`).
- Produit : `DirectoryFilters` : `caches` reçoit toutes les valeurs ; nouvelle propriété `puces?: ReactNode`, rendue dans
  `div.c-directory-filters__puces` **après le volet des filtres et avant le bouton de tri** ; absente, aucun `div`.

- [ ] **Étape 1** : tests, vus en échec :
  - `SearchBox` : `caches={{ jeu: ['a', 'b'], statut: 'termine' }}` → trois `input hidden` dans cet ordre ; `[]` → aucun ;
  - `DirectoryFilters` : `parametres={{ jeu: ['a', 'b'], lieu: 'x', page: '2', q: 'z' }}` avec des filtres sans `jeu` :
    le formulaire de recherche **et** celui des listes portent `jeu=a`, `jeu=b`, `lieu=x`, sans `page` ; les liens de tri
    gardent les deux `jeu` ; `puces` : présent à la place dite, absent sans la propriété ;
  - les tests actuels restent verts **sans être modifiés** (comportement à une valeur inchangé) ;
  - `FilterChips` : `jeu: ['a', 'b', 'c']`, la puce de `b` mène à `jeu=a&jeu=c` ; dernière valeur retirée : plus de
    `jeu` ; « Tout effacer » retire toutes les valeurs et garde `tri`.
- [ ] **Étape 2** : implémenter. Style : `&__puces { flex: 1 1 100%; min-width: 0 }` ; sous `lg`, `order` place la
  recherche puis les puces avant les boutons « Filtres » et « Trier » (7b) ; à partir de `lg`, ordre du document (7a).
  Ne rien changer aux autres règles.
- [ ] **Étape 3** : démonstrations : `c-search-box` transmet aussi les valeurs `jeu` de l’adresse dans `caches` ;
  `c-directory-filters` inchangée à l’écran. E2E, sur les deux : ouvrir `?plateforme=a&plateforme=b` (ou `jeu=` pour la
  recherche), chercher puis choisir une liste : les deux valeurs restent, avec et sans JavaScript.
  `make test-cible T="apps/web/src/composants apps/web/src/app/[langue]"` vert ; commit
  `fix(site): garde les paramètres à plusieurs valeurs dans la recherche et les filtres`.

---

### Tâche 3 : `c-game-filter`

**Fichiers :**
- Créer : `apps/web/src/composants/GameFilter/{GameFilter.tsx,game-filter.scss}`, `…/c-game-filter/page.tsx`,
  `docs/composants/c-game-filter.md`
- Test : `GameFilter.test.tsx`, `…/c-game-filter/page.test.tsx`, `apps/web/e2e/tests/demo/c-game-filter.spec.ts`

**Interfaces :**
- Consomme : `Liste`, `JeuCite`, `adresseAvec`, `localiser`, textes `jeux`, `puces` de la tâche 2.
- Produit : `export function GameFilter(p: Liste & { jeux: JeuCite[]; choisis: string[] }): ReactNode;`

Balisage : `<ul role="list" className="c-game-filter" aria-label={jeux.titre}>` ; par jeu
`li > a.c-game-filter__lien` : `span.__code` (`aria-hidden`), `span.__nom`, et pour un jeu choisi `is-active`,
`aria-current="true"` et `span.u-sr-only` `jeux.retirer`. L’adresse part des valeurs `jeu` de `parametres` : ajouter
(à la fin, sans doublon) ou retirer toutes les occurrences ; `page` supprimé ; tout le reste gardé.

- [ ] **Étape 1** : tests, vus en échec :
  - `jeux={[]}` → `''` ; ordre reçu conservé ;
  - rien de choisi, `{ q: 'x', page: '3' }` : `…?q=x&jeu=tekken-8` ;
  - `jeu: ['a', 'b']`, choisis les deux : le lien de `a` garde `jeu=b` seul, celui de `c` donne `a, b, c` ;
  - `jeu: 'a'` retiré : adresse sans `jeu` (chemin nu s’il n’y a rien d’autre) ;
  - `jeu: ['a', 'a', 'inconnu']` : retirer `a` garde `inconnu` ;
  - `aria-current` sur les seuls choisis ; en anglais, liens sous `/en`.
- [ ] **Étape 2** : implémenter. Style : puces `$radius-pill`, bord `$color-line`, hauteur `$tap-target`,
  `white-space: nowrap` ; choisie : fond `$color-ink`, texte `$color-on-dark`, bord `$color-ink`. Code en `$font-mono`,
  `type(doc-ext)`, rond de `$avatar-xs`, affiché à partir de `md` (7b montre le nom seul). Sous `md`, une seule rangée
  défilante (`overflow-x: auto`, la page ne déborde pas, anneau de focus non coupé) ; à partir de `md`,
  `flex-wrap: wrap`.
- [ ] **Étape 3** : démonstration : six jeux fictifs et un nom long, dans un `DirectoryFilters` complet (`puces`,
  listes des tournois, tris) avec `FilterChips`. E2E : `verifierDemo` ; avec `javaScriptEnabled: false`, choisir deux
  jeux, chercher, retirer un seul jeu par sa puce, l’autre et `q` restent ; à 375 px, puces entre recherche et « Filtres »,
  zones ≥ 44 px (`zonesTropPetites`), dernier jeu atteint au clavier ; à 1024 px et plus, puces sous les listes et avant
  « Trier par » ; aucun débordement. Contrôle visuel aux cinq largeurs contre 7a et 7b ; fiche ; commit
  `feat(site): ajoute c-game-filter`.

---

### Tâche 4 : `c-tournament-directory`

**Fichiers :**
- Créer : `apps/web/src/composants/TournamentDirectory/{TournamentDirectory.tsx,dates.ts,tournament-directory.scss}`,
  `…/c-tournament-directory/{page.tsx,donnees.ts}`, `docs/composants/c-tournament-directory.md`
- Test : `TournamentDirectory.test.tsx`, `dates.test.ts`, `…/c-tournament-directory/page.test.tsx`,
  `apps/web/e2e/tests/demo/c-tournament-directory.spec.ts`

**Interfaces :**
- Consomme : `LigneTournoi`, `Adresse`, textes de la tâche 1, `Status`, `Label`, `formaterNombre`.
- Produit : `export function TournamentDirectory(p: { langue: Langue; tournois: LigneTournoi[]; adresse: Adresse }): ReactNode;`
- Produit : `dates.ts` : `morceaux(jour: string, langue: Langue): { numero: string; semaine: string; mois: string; annee: string }`
  et `jourCourt(jour, langue)`. Dates `AAAA-MM-JJ` construites et lues **en UTC** (comme `formaterMois`) : le jour ne
  glisse jamais. Année en cours : lue dans le fuseau `Africa/Porto-Novo`.

Balisage : `<ul role="list" className="c-tournament-directory">` ; par tournoi `li > article.__ligne`, dans cet ordre du
document (la grille place à l’écran) :
1. `h2.__nom` : lien si `adresse(slug)`, `lang` si `tournoi.langue !== langue` ;
2. `p.__date` : `<time dateTime={debut}>` (numéro, « sam. · oct. », année si autre que l’année en cours) puis, si
   `fin !== debut`, `ligne.au` avec `<time dateTime={fin}>` ;
3. `span.__code` : `jeux[0].code` et « + n » au-delà, `aria-hidden` (les noms sont dans `__jeux`) ;
4. `p.__origine` : label (dense) puis `span.__jeux` : tous les noms, joints par « , » ;
5. `p.__lieu` : `lieu` (`lang` comme le nom) et `span.__departement` si `departement` ;
6. `p.__format` si non vide ; 7. `p.__inscrits` ; 8. `p.__statut` : `<Status statut={statut}>`.

Texte des inscrits :

| Cas | Texte |
|---|---|
| un jeu, `places` non nul | `ligne.surPlaces` « 96 / 128 inscrits » |
| `places: null` ou plusieurs jeux | « 96 inscrits » (jamais « sur ») |
| `a-venir`, `ouverture`, `inscrits: 0`, `places` | « 128 places · ouverture le 20 oct. » |
| `a-venir`, `ouverture`, `inscrits: 0`, sans places | « Ouverture le 20 oct. » (majuscule) |
| `a-venir`, `ouverture`, `inscrits > 0` | le nombre, puis « · ouverture le 20 oct. » |
| autre statut | jamais d’ouverture |

- [ ] **Étape 1** : tests, vus en échec (fabrique `tournoi(partiel)` ; `vi.setSystemTime`) :
  - `tournois={[]}` → `''` ; ordre reçu conservé ; lien exact, ou aucun `<a>` si `adresse` rend `undefined` ;
  - chaque ligne du tableau des inscrits, à 0, 1 et 2, et milliers en fr et en ;
  - un, deux, trois jeux : « + 1 », « + 2 », noms complets ; format « 1v1 », « Teams de 5 », « Teams »,
    « Plusieurs formats », absent ;
  - en ligne : « En ligne », aucun département ;
  - les quatre statuts et les trois labels ; aucun « Inscriptions ouvertes » dans le HTML ;
  - dates : `2026-12-31` et `2027-01-01` sans glissement avec `TZ=Pacific/Auckland` et `America/Los_Angeles` ; année
    absente ou présente autour de `2026-12-31T23:30:00Z` (déjà 2027 au Bénin) ; période à cheval sur deux années ;
  - page `en`, tournoi `fr` : `lang="fr"` sur nom et lieu seulement.
- [ ] **Étape 2** : implémenter. Style (aucun séparateur dans le texte, « · » posé en `::before`) :
  - sous `md`, 7b : grille `$control-sm minmax(0, 1fr)` ; rangée 1 code, nom puis « date · lieu » (date courte sur une
    ligne) ; rangée 2, sous le texte, statut et inscrits ; `__origine`, `__departement`, `__format` en `display: none` ;
    trait `$color-line` entre lignes ;
  - de `md` à `lg` : colonnes date (`sp(18)`), code (`$control-md`), texte, statut ; lieu, format et inscrits sous le nom ;
  - à partir de `lg`, 7a : une rangée de colonnes en fractions (nom `2fr`, lieu `1.3fr`, format et inscrits `1fr`, statut
    et flèche `auto`) ; numéro en `$font-display`, `type(h3)` ; code dans un carré `$control-md`, `$radius-media`,
    `$color-surface-alt`, « + n » dessous ; flèche « → » en CSS seulement si la ligne a un lien ;
  - ligne entière cliquable (`a::after { position: absolute; inset: 0 }`), focus visible sur la ligne ; noms longs :
    `overflow-wrap: anywhere` ; chiffres `tabular-nums`.
  - Chaque rangée de la liste a sa propre grille à colonnes fixes ou proportionnelles : les colonnes restent alignées
    d’une ligne à l’autre (la colonne `auto` du statut est la seule exception : lui donner une fraction si elle danse).
- [ ] **Étape 3** : démonstration : au moins 8 lignes (les quatre statuts, trois labels, trois jeux, en ligne, complet,
  ouverture à venir, sur plusieurs jours, sans format, nom de 80 caractères, sans lien, non traduit) et l’exemple vide ;
  dates d’une année éloignée (2099) pour un rendu stable. E2E : `verifierDemo` ; aucun débordement ; à 375 px,
  département et format invisibles, statut sous le nom ; à 1440 px, colonnes alignées ; zones ≥ 44 px ; sans JavaScript
  les liens sont là. Contrôle visuel aux cinq largeurs, fr et en, contre 7a et 7b ; fiche ; commit
  `feat(site): ajoute c-tournament-directory`.

---

### Tâche 5 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src/api apps/web/src/i18n apps/web/src/composants apps/web/src/app/[langue]"`
  (les annuaires existants prouvent qu’ils n’ont pas changé).
- [ ] `make coverage-diff BASE=feature/tournois` : 100 % du code modifié.
- [ ] `make check-generated` et `make migrations-check` : sans objet, les lancer quand même.
- [ ] `make e2e-fixtures`, puis avec le jeton e2e du superviseur `make e2e ARGS="tests/demo/<fichier>"` pour les cinq
  fichiers du lot, et `c-player-directory`, `c-team-directory` (ils emploient les filtres). Suite complète : CI de la PR.
- [ ] Contrôle visuel : captures de `apps/web/e2e/resultats/captures/` relues à 375, 768, 1024, 1440 et 1920 px, fr et en.
- [ ] `make poids` : aucune page livrée, mais les annuaires embarquent la recherche et les filtres ; plafonds inchangés.
- [ ] Périmètre :
  `make devteam-perimetre LOT=7-annuaire-composants PLAN=docs/superpowers/plans/tournois/7-annuaire-composants.md BASE=origin/feature/tournois` ;
  attendu : « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée, jamais le plan modifié pour la faire
  disparaître).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.

## Points de revue

1. Les annuaires existants rendent le même HTML pour un paramètre à une valeur ; leurs tests n’ont pas été modifiés.
2. Plusieurs jeux : aucun chemin (recherche, liste, tri, puce, pagination) n’en perd un ; `page` retiré à chaque
   changement de filtre.
3. Dates : aucun glissement de jour selon le fuseau du serveur ; année au passage du 31 décembre.
4. Inscrits : jamais « sur » avec plusieurs jeux ou sans limite ; aucune ouverture après le début ; « Inscriptions
   ouvertes » et tout bouton d’inscription absents.
5. Liens morts : `adresse` qui rend `undefined` donne une ligne sans lien ni flèche ; aucun lien vers `/calendrier`.
6. Aucune donnée absente ne laisse de séparateur ou de case vide ; `lang` sur les textes saisis seulement.
7. Aucun participant ni nom de personne dans ces composants (mineurs : rien à afficher ici).
8. Aucune valeur de style hors tokens ; aucun `'use client'` ajouté ; ordre de tabulation cohérent avec l’écran à 1440 px.
