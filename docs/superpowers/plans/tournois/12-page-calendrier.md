# Lot 12 — Page du calendrier — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : `/calendrier` (et `/en/calendrier`) montre le mois des tournois servi par l'API, avec le mois et le jour
dans l'adresse : grille et panneau du jour à partir de 1024 px, agenda en dessous ; filtres jeu et département ;
utilisable sans JavaScript. La page reste **non ouverte** au registre : le lot 15 l'ouvrira.

**Architecture** : une page serveur sous `(site)/calendrier/`, qui lit l'API par `lireCalendrier` et assemble
`Calendar`, `CalendarDay` et `Agenda` (lot 8). Les règles d'adresse (paramètres, jour choisi, liens) sont des fonctions
pures dans `criteres.ts`. Le 503 avant rendu vient du registre des fiches, posé par le lot 4.

**Stack** : Next.js 16 (composants serveur), SCSS et BEM, Vitest avec fausse API `node:http`, Playwright, axe.

**Spec** : `docs/superpowers/specs/2026-12-28-4a-tournois.md` (§ 3, 4, 8, 14 et 17 « Organisation du travail » ; elle
fait autorité). Maquettes : écrans 8a et 8b (`design/source/Tournois.dc.html`,
`design/screens/L2-competitions/Tournois.jpg`). Plan de la mission `tournois`, lot `12-page-calendrier`, sur 15 lots.
Critères du § 14 couverts : 2 (calendrier), 3 (rien sur les inscriptions), et pour cette page 8, 10 et 11.

## Exécution

- **Mission** : `tournois` · **Issue** : à compléter au lancement
- **Branche** : `feature/tournois-12-page-calendrier` · **Base** : `feature/tournois` · **Profil** : complet
- **Dépendances** : lots 3, 4 et 8 fusionnés dans la base avant de démarrer.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot : Conventional Commits en français,
  une ligne, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Jamais de commit sur `develop`,
  `main` ou `feature/tournois`, jamais de `--force` ni de `--no-verify`.

## Avancement

Statut : ✅ terminé · Prochaine tâche : aucune

- [x] **Tâche 1** La lecture de l'API et la preuve des types · `feature/tournois-12-page-calendrier`
- [x] **Tâche 2** Paramètres d'adresse, jour choisi et liens
- [x] **Tâche 3** La page : mois, grille, agenda, mois vide, panne
- [x] **Tâche 4** Filtres et indexation
- [x] **Tâche 5** Bout en bout
- [x] **Tâche 6** Poids et contrôle visuel
- [x] **Tâche 7** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours de
tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la prochaine étape.

## Fichiers du lot (exclusifs)

- `apps/web/src/app/[langue]/(site)/calendrier/**` [nouveau]
- `apps/web/src/api/calendrier*.ts` (types du lot 8, lecture ajoutée ici)
- `apps/web/src/i18n/dictionnaires/calendrier.*` (textes du lot 8 ; les manquants s'ajoutent ici)
- `apps/web/src/styles/abstracts/_tokens.scss` (dérogation lead dev : `$calendar-month-width` seul)

Composants du lot 8 (retouche seulement pour un défaut vu sur la vraie page, test d'abord) :

- `apps/web/src/composants/Calendar/**`
- `apps/web/src/composants/CalendarDay/**`
- `apps/web/src/composants/Agenda/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-calendar/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-calendar-day/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-agenda/**`
- `apps/web/e2e/tests/demo/c-calendar.spec.ts`
- `apps/web/e2e/tests/demo/c-calendar-day.spec.ts`
- `apps/web/e2e/tests/demo/c-agenda.spec.ts`
- `docs/composants/c-calendar.md`
- `docs/composants/c-calendar-day.md`
- `docs/composants/c-agenda.md`

Bout en bout, poids, plan :

- `apps/web/e2e/tests/calendrier.spec.ts` [nouveau]
- `apps/web/poids/calendrier.json` [nouveau]
- `docs/superpowers/plans/tournois/12-page-calendrier.md` (ce plan : Avancement)

## Fichiers en lecture seule

Tout le reste, en particulier :

- `apps/api/**` (la démonstration et la route se lisent), `apps/web/src/api/schema.d.ts`, `apps/api/openapi.yaml`
- `apps/web/src/{fiches,config}/**`, `apps/web/src/proxy.ts`, `apps/web/src/styles/**` (un token manquant se signale)
- `apps/web/src/composants/{DirectoryFilters,FilterChips,Breadcrumb,EmptyState,ErrorState,Button}/**`
- `apps/web/src/i18n/{formats,metadonnees,langues}.ts`, les autres dictionnaires, les autres pages de `(site)/`
- `apps/web/e2e/outils/**`, les autres fichiers de `e2e/tests/`, `scripts/**`, `make/**`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue** (jamais de modification de ces fichiers depuis ce lot).

## Arbitrages de la relecture croisée

Rendus le 2026-12-28 ; ils l'emportent sur le reste du plan.

- Aucun lien « Voir la liste » : la bascule est au lot 15.
- Le choix « En ligne » (`en-ligne`) est ajouté par la page à la liste des départements ; `filtresAppliques` l'accepte.
- `tournoisDuJour` (lot 8) sert à la place d'une seconde fonction. `jourChoisi`, `depuisDe`, les filtres et les états vides sont à cette page. Un seul `jeu` à la fois.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base, de l'ORM ni de `fetch` (fausse API `node:http`,
  modèle de `(site)/lieux/page.test.tsx`). 100 % du code modifié couvert. Ni `retry` ni attente fixe. Ne jamais modifier
  le code de production pour faire passer un mauvais test : le signaler.
- Toutes les commandes passent par `make` ; `test-cible` et `coverage-diff` ne tournent jamais en même temps.
- **La page ne lit jamais l'horloge** (`new Date()` sans argument, `Date.now()` interdits) : « aujourd'hui » et le mois en
  cours viennent de `calendrier.aujourdhui`, calculé par l'API à l'heure du Bénin. Les tests unitaires le fixent ; les
  tests navigateur le lisent dans l'API, sans supposer de mois.
- Une date AAAA-MM-JJ se manipule comme un texte, ou se bâtit et se formate en `timeZone: 'UTC'`.
- Un test unitaire **pose lui-même** l'état du registre qu'il suppose (`calendrier`, `tournois`, `contact`) et le rend.
- Composants serveur, aucun `'use client'` nouveau ; contenu et liens utilisables sans JavaScript. Tokens seuls. BEM
  `p-calendrier`. Mobile d'abord. WCAG 2.1 AA. FR et EN.
- **Pages non ouvertes** : `PAGES.calendrier.disponible` reste `false`. La page se lie à elle-même avec `localiser` ; tout
  lien vers une autre page passe par `adresseDisponible`.
- Signatures du § 17 inchangées. Plafonds de `scripts/poids-plafonds.json` inchangés.

## Points de revue

1. `Calendrier` correspond à `schema.d.ts` dans les deux sens, **sans `as`**.
2. Aucune date ne dépend du fuseau du serveur ou du navigateur ; décembre → janvier juste.
3. `?mois=` et `?jour=` mal formés, inexistants (31 février) ou incohérents : page 200, jamais d'erreur, jour valide.
4. Filtres gardés par tous les liens (mois, jour, « Aujourd'hui ») ; une valeur inconnue n'est ni réécrite ni indexée.
5. Robots : pas de suite de mois vides sans fin (liens bornés par `precedent` / `suivant`, `noindex, nofollow`).
6. Aucun lien mort : ni vers les fiches des tournois ni vers la liste tant que le registre les ferme.
7. Grille et agenda jamais lus deux fois : celui qui est masqué l'est par `display: none`.

Pour toute UI : un test de bout en bout **et** un contrôle visuel à 375, 768, 1024, 1440 et 1920 px, FR et EN.

---

### Tâche 1 : la lecture et la preuve des types

**Fichiers :**
- Modifier : `apps/web/src/api/calendrier.ts` (lot 8, types seuls)
- Test : `apps/web/src/api/calendrier.test.ts`

**Interfaces :**
- Consomme : `api()` (`./client`) ; `GET /api/v1/calendrier` (lot 4) ; types `Calendrier`, `TournoiCalendrier` (lot 8).
- Produit :

```ts
export type CriteresCalendrier = { mois?: string; jeu?: string; departement?: string };   // jamais « jour »
export async function lireCalendrier(criteres: CriteresCalendrier, langue: Langue):
  Promise<{ etat: 'ok'; calendrier: Calendrier } | { etat: 'indisponible' }>;
```

- [ ] **Étape 1** : tests sur le modèle de `lieux.test.ts` : sans critère, chemin `/api/v1/calendrier?langue=fr` ; avec
  les trois, `searchParams` égaux ; 200 → `ok` sans rien journaliser ; 404, 500, 200 vide, HTML, API injoignable, aucune
  réponse (`{ timeout: 10_000 }`) → `indisponible`, ligne `Calendrier indisponible : /api/v1/calendrier :` sans la requête.
  Preuve des types (vérifiée par `make typecheck`) de la réponse et de la requête :

```ts
type Servi = paths['/api/v1/calendrier']['get']['responses'][200]['content']['application/json'];
const lu = (servi: Servi): Calendrier => servi;
const ecrit = (calendrier: Calendrier): Servi => calendrier;
```

- [ ] **Étape 2** : écrire la lecture (délai 3000 ms, modèle `lireAnnuaireLieux`).
- [ ] **Étape 3** : `make test-cible T="apps/web/src/api"` et `make typecheck` verts. Types non assignables : **ni `as` ni
  changement de contrat**, s'arrêter et le signaler. Cocher ; commit `feat(web): lit le calendrier des tournois`.

---

### Tâche 2 : paramètres d'adresse, jour choisi et liens

**Fichiers :**
- Créer : `(site)/calendrier/criteres.ts`
- Test : `(site)/calendrier/criteres.test.ts`

**Interfaces :**
- Consomme : `premiere`, `Parametres`, `adresseAvec` (`composants/FilterChips/adresse`) ; `localiser` ; tâche 1.
- Produit :

```ts
export type Demande = CriteresCalendrier & { jour?: number };
export function lireDemande(parametres: Parametres): Demande;                         // forme seule
export function filtresAppliques(demande: Demande, c: Calendrier): { jeu?: string; departement?: string };
export function jourChoisi(demande: Demande, c: Calendrier): string;                  // AAAA-MM-JJ, toujours dans c.mois
export function adresseCalendrier(langue: Langue, p: { mois?: string | null; jour?: string; jeu?: string;
  departement?: string }): string;                                                    // ordre : mois, jour, jeu, departement
export function depuisDe(c: Calendrier): string;                     // mois d'« aujourdhui » : aujourdhui ; sinon `${mois}-01`
export function nombreDuMois(c: Calendrier, depuis?: string): number;   // tournois distincts des jours de c.mois, dès `depuis`
```

Règles de forme (première valeur d'un paramètre répété ; vide = absent) :

| Paramètre | Gardé si |
|---|---|
| `mois` | `^20\d{2}-(0[1-9]|1[0-2])$` |
| `jour` | `^([1-9]|[12]\d|3[01])$` (le numéro, spec § 8) ; **ignoré si un `mois` est présent mais refusé** |
| `jeu`, `departement` | `^[A-Za-z0-9_-]{1,200}$` |

`jourChoisi`, dans cet ordre : (1) `demande.jour`, s'il existe dans `c.mois` **et** si `demande.mois` est absent ou égal à
`c.mois` ; (2) `c.aujourdhui` s'il est dans `c.mois` ; (3) le premier jour de `c.mois` qui a un tournoi ; (4) le 1er.

`filtresAppliques` : gardés seulement s'ils figurent dans `c.filtres`, ou `en-ligne` pour le département (`departement` par `cle` ; `jeu` par la propriété
de `JeuCite` que l'API attend : lire la vue du lot 4). Le mois affiché est **toujours** `c.mois`, jamais celui demandé.

`adresseCalendrier` : `jour` reçu en AAAA-MM-JJ, écrit en numéro ; si `jour` est donné, `mois` en est déduit (un jour
d'une semaine entière peut appartenir au mois voisin). Sans rien : `/calendrier`, `/en/calendrier`.

- [ ] **Étape 1** : tests `test.each` : `mois` = `2026-13`, `2026-1`, `1999-12`, `abc`, répété ; `jour` = `0`, `05`, `32`,
  `1e1`, `-1` ; `mois=abc&jour=10` sans jour ; `jour=31` en février et `jour=29` en février 2027 (écartés), 29 en 2028
  (gardé) ; `demande.mois` différent de `c.mois` ; les quatre rangs de `jourChoisi` ; un jour voisin (`2026-09-28` depuis
  octobre) → `?mois=2026-09&jour=28` ; `depuisDe` mois courant, passé, à venir ; `nombreDuMois` : un tournoi de trois jours
  compté une fois, les jours voisins exclus. Voir échouer.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/app/[langue]/(site)/calendrier"` vert ; cocher ; commit
  `feat(web): lit le mois et le jour du calendrier dans l'adresse`.

---

### Tâche 3 : la page

**Fichiers :**
- Créer : `(site)/calendrier/page.tsx`, `calendrier/calendrier.scss`
- Modifier : `apps/web/src/i18n/dictionnaires/calendrier.{fr,en}.ts` (et leur test)
- Test : `(site)/calendrier/page.test.tsx`

**Interfaces :**
- Consomme : tâches 1 et 2 ; les composants du lot 8 :

```ts
Calendar({ langue, calendrier, jour, adresse, adresseJour })   // adresseJour = (jour) => adresseCalendrier(langue, { jour, ...filtres })
CalendarDay({ langue, jour, tournois: tournoisDuJour(calendrier, jour), adresse })
Agenda({ langue, calendrier, depuis: depuisDe(calendrier), adresse })
// adresse = (slug) => adresseDisponible('tournois', langue, slug)   : aucun lien avant le lot 15
```

- Produit : la route `/calendrier`.

**Avant d'écrire** : lire les trois composants, leurs fiches et `calendrier.*`. Ne rien doubler : si un composant écrit
déjà un titre, un état vide ou un lien cités ci-dessous, la page ne l'écrit pas ; un texte existant s'emploie tel quel.
Vérifier que `Agenda` ne liste que des jours de `calendrier.mois` à partir de `depuis` ; sinon, corriger, test d'abord.

Ordre du document :

1. Fil `Accueil / Calendrier` (`annuaires.{filAriane,accueil}`).
2. `h1`, puis `nav` des mois (nom accessible « Mois ») : lien précédent (`←`, nom « Mois précédent »), `h2` du mois en
   toutes lettres (« Octobre 2026 », « October 2026 » ; formaté en UTC), lien suivant, « Aujourd'hui ».
3. Filtres (tâche 4).
4. `p.u-sr-only[role="status"]`, toujours présent : mois et nombre de tournois du mois.
5. `.p-calendrier__grille` (visible à partir de `mq(lg)`, deux colonnes `1fr` et panneau) : `Calendar`, `CalendarDay`.
6. `.p-calendrier__agenda` (visible sous `lg`) : `Agenda`, ou l'état vide.
7. `.p-calendrier__liens` : « Organiser un tournoi ».

Liens de mois : `precedent` / `suivant` de l'API, avec les filtres, sans `jour`. `null` : `Button` désactivé (reste
annoncé, sans `href`). « Aujourd'hui » : `adresseCalendrier(langue, filtres)`, sans `mois` ni `jour`.

« Organiser un tournoi » : `` `${adresseDisponible('contact', langue)}?objet=tournoi` `` ; sans adresse, rien.
Ni vue
« Semaine » (§ 4), ni bascule « Mois » en mobile (§ 8).

Mois vide, sous `lg` : quand `nombreDuMois(c, depuisDe(c)) === 0`, `EmptyState` à la place de l'agenda : « Aucun tournoi ce
mois-ci » si `nombreDuMois(c) === 0`, « Plus de tournoi ce mois-ci » sinon, filtré ou non ; action « Mois suivant » (filtres
gardés) si `suivant`. Avec un
filtre actif **et** `nombreDuMois(c) === 0` : « Aucun tournoi avec ces filtres », action « Effacer les filtres » (garde le mois). À partir de `lg`, la
grille reste, même vide ; le panneau dit que le jour n'a aucun tournoi.

Textes à ajouter sous `page` (ou reprendre l'équivalent du lot 8), FR puis EN : `titre` « Calendrier » / « Calendar » ;
`description` « Les tournois d'esport au Bénin, jour par jour. » / « Esports tournaments in Benin, day by day. » ;
`titreMois(mois)` « Calendrier — … » ; `mois`, `precedent`, `suivant`, `aujourdhui`, `nombre(n)` (accords 0, 1, n),
`organiser`, `vide`, `plus`, `videFiltre`, `panne.{titre,explication}`.

Panne : `<meta name="robots" content="noindex" />`, `h1`, `ErrorState` (chemin `/calendrier`, paramètres de la demande,
`jour` compris) ; ni navigation de mois, ni filtres. `export const dynamic = 'force-dynamic'` ; lecture par `cache`
(clé : critères sérialisés et langue), sans `jour`.

- [ ] **Étape 1** : `page.test.tsx` (fabrique `calendrier()` : octobre 2026, `aujourdhui: '2026-10-06'`, semaines entières,
  un tournoi de plusieurs jours) :
  - demande exacte selon les paramètres, sans `jour` ; langue inconnue → `notFound()` ;
  - un `h1`, `h2` du mois FR et EN ; décembre 2026 → `suivant` `?mois=2027-01`, titre « Janvier 2027 » ;
  - panneau : le jour de `?jour=`, sinon aujourd'hui, sinon premier jour avec tournoi (mois à venir) ;
  - liens précédent, suivant, « Aujourd'hui » exacts, filtres compris ; bornes `null` : aucun `href` ;
  - agenda du mois courant sans jour antérieur à `2026-10-06` ; d'un autre mois, dès le 1er ;
  - trois états vides et leurs actions ; grille présente dans les trois cas ;
  - registre `tournois` fermé : aucun `<a>` vers `/tournois` ; ouvert : fiches liées ;
  - contact ouvert : `/contact?objet=tournoi` et `/en/…` ; fermé : pas de lien ;
  - aucun texte « Inscriptions ouvertes » ni « S'inscrire » ;
  - panne : `noindex`, `h1`, `c-error-state`, « Réessayer » avec `mois`, `jour` et filtres ;
  - `vi.setSystemTime('2030-01-01')` avec la même réponse : rendu identique (la page ne lit pas l'horloge).
- [ ] **Étape 2** : écrire la page, le style et les textes.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/app/[langue]/(site)/calendrier apps/web/src/i18n"` et
  `make typecheck` verts ; cocher ; commit `feat(web): ajoute la page du calendrier`.

---

### Tâche 4 : filtres et indexation

**Fichiers :**
- Modifier : `(site)/calendrier/page.tsx`, `calendrier.scss`, `page.test.tsx`

**Interfaces :**
- Consomme : `FormulaireFiltres({ action, valeurs, aide, idAide, children })`
  (`composants/DirectoryFilters/FormulaireFiltres`, importé sans le modifier ; `DirectoryFilters` impose une recherche,
  que le calendrier n'a pas) ; `annuaires.filtres.{jeu,tousJeux,departement,tousDepartements,appliquer,immediat}`.
- Produit : les filtres et `generateMetadata`.

Filtres : formulaire GET vers `localiser(langue, '/calendrier')`, champ caché `mois` égal à `c.mois` s'il n'est pas le mois
en cours, deux `select` `jeu` et `departement` à `label` `u-sr-only`, choix = `c.filtres` (plus « En ligne », `en-ligne`), bouton « Appliquer » (masqué par
le style de la page sous `form[data-monte]`). Pas de `jour` : changer un filtre rend le jour par défaut. La disposition du
formulaire est écrite dans `calendrier.scss` (celle de `directory-filters.scss` n'est pas chargée) ; cibles de 44 px.

Métadonnées :
- sans `mois`, `jeu` ni `departement` de forme valide : **aucune demande** ; canonique `/calendrier`, titre `page.titre` ;
- sinon, lire : titre `titreMois` si `c.mois` n'est pas le mois en cours ; canonique `/calendrier` pour le mois en cours,
  `/calendrier?mois=AAAA-MM` sinon ; **jamais `jour`** ;
- `indexer: false` (soit `noindex, nofollow`) si un filtre est appliqué (canonique alors avec les filtres), **ou** si le
  mois n'est pas le mois en cours et que `nombreDuMois(c) === 0` ;
- panne : titre seul, canonique `/calendrier` (le `noindex` est dans la page) ;
- `partage: { image: null, description: titre, langueContenu: langue }`.

- [ ] **Étape 1** : ajouter à `page.test.tsx` : listes et valeurs choisies ; champ caché présent hors mois en cours
  seulement ; `?jeu=zz&departement=..` : « Tous » choisi, aucun `href` avec `zz`, indexable ; un filtre appliqué puis
  changement de mois : filtre gardé même si le mois est vide ; métadonnées exactes FR et EN pour : nu (zéro demande),
  `?jour=10` (canonique `/calendrier`, indexable), `?mois=<courant>`, mois à venir rempli (indexable, canonique avec
  `mois`), mois vide (`robots: { index: false, follow: false }`), mois courant vide (indexable), filtré, `?mois=abc`, panne.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : mêmes commandes, vertes ; cocher ; commit `feat(web): filtre le calendrier et cadre son indexation`.

---

### Tâche 5 : bout en bout

**Fichiers :**
- Créer : `apps/web/e2e/tests/calendrier.spec.ts`

**Interfaces :**
- Consomme : la démonstration du lot 3 (`make e2e-fixtures`), **datée par rapport au jour du chargement** : aucun mois,
  jour ni nom en dur. Attendus lus par `request` sur `/api/v1/calendrier` ; un mois utile se trouve en suivant
  `precedent` / `suivant` depuis le mois en cours. `verifierAccessibilite`, `zonesTropPetites`, `attendreHydratation`.
- Produit : captures `resultats/captures/calendrier-<fr|en>-<largeur>.png`.

Sous 1024 px on teste l'agenda, sinon la grille et le panneau (`page.viewportSize()`). `/calendrier` n'est pas préchauffé
avant le lot 15 : ouvrir par `page.goto` avant tout clic suivi de `toHaveURL`.

- [ ] **Étape 1**, FR et EN :
  - 200, `html[lang]`, un `h1`, mois d'après l'API, accessibilité, débordement 0, capture ;
  - mois le plus chargé : grille = vrai tableau, lundi en tête, tournoi de plusieurs jours présent chaque jour, chaque jour
    annonce son nombre ; au clavier, atteindre un jour, Entrée : adresse `?mois=&jour=`, panneau égal à l'API ;
  - agenda : noms et jours de l'API ; mois en cours sans jour passé ; intitulés collants au défilement ;
  - précédent, suivant, « Aujourd'hui », jusqu'aux bornes (bouton sans `href`) ;
  - filtres jeu puis département, gardés au mois suivant et au jour cliqué ; « Effacer les filtres » ;
  - `?mois=2030-01` : vide, `meta[name=robots]` `noindex` ; `?mois=abc&jour=99&jeu=..` : 200, mois en cours, aucune erreur
    de console ; nu, `?jour=1`, filtré : règles de la tâche 4 ;
  - aucun lien vers `/tournois` ; « Organiser un tournoi » mène au contact avec l'objet « tournoi » choisi ;
  - fuseau : avec `test.use({ timezoneId: 'Pacific/Kiritimati' })`, même mois et même « aujourd'hui » ;
  - `javaScriptEnabled: false` : mois suivant, jour, filtre puis « Appliquer » ;
  - nom de tournoi remplacé par 120 caractères sans espace : débordement 0.
- [ ] **Étape 2** : `make e2e-fixtures`, puis `make e2e ARGS="tests/calendrier.spec.ts"` vert. Un défaut de composant se
  corrige avec son test d'abord ; un défaut d'API ou de données se signale. Cocher ; commit
  `test(web): contrôle le calendrier des tournois`.

---

### Tâche 6 : poids et contrôle visuel

**Fichiers :**
- Créer : `apps/web/poids/calendrier.json`

- [ ] **Étape 1** : `{ "chemin": "/calendrier", "type": "standard" }` (page sans image), puis `make poids` vert. Un
  dépassement se corrige (liens préchargés, HTML doublé de la grille et de l'agenda) ; aucun plafond relevé. Noter les
  valeurs mesurées.
- [ ] **Étape 2** : relire les captures aux cinq largeurs, FR et EN, face à 8a et 8b. Écarts voulus : ni « Semaine », ni
  bascule « Mois » mobile, pas de statut « Inscriptions ouvertes » ni « En direct » (« En cours »), fil sans
  « Compétitions ». Corriger dans les fichiers du lot. Cocher ; commit `chore(web): mesure le poids du calendrier`.

---

### Tâche 7 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make format`, puis `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src/api apps/web/src/i18n apps/web/src/composants/Calendar apps/web/src/composants/CalendarDay apps/web/src/composants/Agenda apps/web/src/app/[langue]/(site)/calendrier"`.
- [ ] `make coverage-diff BASE=feature/tournois` : 100 % du code modifié.
- [ ] `make check-generated` ; `make migrations-check` : sans objet (aucune migration).
- [ ] `make e2e-fixtures`, puis `make e2e ARGS="tests/calendrier.spec.ts"` (et les `tests/demo/` des composants
  retouchés), avec le jeton e2e du superviseur ; l'e2e complet est laissé à la CI de la PR.
- [ ] `make poids` vert.
- [ ] API du lot arrêtée puis relancée : `/calendrier` et `/en/calendrier` répondent 503, « Réessayer » garde l'adresse.
- [ ] `git diff` ne touche ni `src/config` ni `src/fiches`.
- [ ] Périmètre :
  `make devteam-perimetre LOT=12-page-calendrier PLAN=docs/superpowers/plans/tournois/12-page-calendrier.md BASE=origin/feature/tournois` ;
  attendu « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
