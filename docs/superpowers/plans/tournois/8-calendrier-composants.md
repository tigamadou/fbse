# Lot 8 — Composants du calendrier — Plan

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : livrer `c-calendar`, `c-calendar-day`, `c-agenda`, les types du calendrier, les textes de la page (fr, en)
et les tokens qui manquent. Aucune page réelle, aucun appel à l'API : tout se prouve dans les démonstrations.

**Architecture** : trois composants serveur sans état, sans JavaScript propre. Ils reçoivent des données déjà lues. La
grille et l'agenda sont tous deux dans la page ; la feuille en montre un seul (`display: none`, qui retire aussi l'autre
de l'arbre d'accessibilité).

**Stack** : Next.js 16 (App Router), React 19, TypeScript, SCSS natif, Vitest, Playwright, axe.

**Spec** : `docs/superpowers/specs/2026-12-28-4a-tournois.md`, § 4, 8, 14 et 17 (« Organisation du travail » ; elle fait
autorité). Maquettes : écrans 8a et 8b (`design/source/Tournois.dc.html`,
`design/screens/L2-competitions/Tournois.jpg`), **corrigés par les § 4 et 8**. Mission `tournois`, lot
8-calendrier-composants, sur 15 lots. Critères du § 14 couverts (part composants) : calendrier (deux années, plusieurs
semaines, jour vide, clavier et lecteur d'écran), pas d'« Inscriptions ouvertes », captures, cinq largeurs, FR/EN.

## Exécution

- **Mission** : `tournois` · **Issue** : à compléter au lancement
- **Branche** : `feature/tournois-8-calendrier-composants` · **Base** : `feature/tournois` · **Profil** : complet
- **Dépendances** : aucune (démarre avec les lots 1, 7, 9 et 10).
- Les `make` se lancent dans le worktree du lot.
- Un commit par tâche autorisé sur la branche du lot : Conventional Commits en français, une ligne, sans numéro d'issue,
  sans trailer, jamais de co-auteur IA. Jamais de `--force` ni de `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : aucune

- [x] **Tâche 1** Types, textes et calculs de dates · `feature/tournois-8-calendrier-composants`
- [x] **Tâche 2** Tokens du calendrier
- [x] **Tâche 3** `c-calendar`
- [x] **Tâche 4** `c-calendar-day`
- [x] **Tâche 5** `c-agenda` et l'ensemble grille / agenda
- [x] **Tâche 6** Vérification du lot

> Reprise : (vide)

## Fichiers du lot (exclusifs)

- `apps/web/src/api/calendrier*.ts` [nouveau]
- `apps/web/src/i18n/dictionnaires/calendrier.*` [nouveau]
- `apps/web/src/styles/**`
- `apps/web/src/composants/Calendar/**` [nouveau]
- `apps/web/src/composants/CalendarDay/**` [nouveau]
- `apps/web/src/composants/Agenda/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-calendar/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-calendar-day/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-agenda/**` [nouveau]
- `apps/web/e2e/tests/demo/c-calendar.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-calendar-day.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-agenda.spec.ts` [nouveau]
- `docs/composants/c-calendar.md` [nouveau]
- `docs/composants/c-calendar-day.md` [nouveau]
- `docs/composants/c-agenda.md` [nouveau]
- `docs/superpowers/plans/tournois/8-calendrier-composants.md` (ce plan : Avancement)

## Fichiers en lecture seule

Tout le reste, en particulier `apps/web/src/api/{annuaires,schema.d}.ts`,
`apps/web/src/i18n/{dictionnaire,formats,langues,metadonnees}.ts`, `apps/web/src/i18n/dictionnaires/cartes.*`,
`apps/web/src/composants/{Status,Button,Demo,DirectoryFilters,SiteHeader}/**`, `apps/web/src/config/**`,
`apps/web/e2e/outils/**`, `apps/web/src/app/[langue]/(site)/**`, `apps/api/**`, `design/**`.

Besoin d'y toucher → **s'arrêter, le signaler dans l'issue**.

## Arbitrages de la relecture croisée

Rendus le 2026-12-28 ; ils l'emportent sur le reste du plan.

- Le choix du jour, le début de l'agenda, les filtres et les états vides du mois sont à la page (lot 12). Ce lot ne livre ni `jourChoisi`, ni `depuisAgenda`, ni les textes `filtres` et `agendaVide`.
- `Agenda` sans aucun jour à montrer rend `null`. `CalendarDay` garde sa phrase et son lien vers le contact.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. 100 % du code modifié couvert, démonstrations comprises.
- Pas de mock de la base ni de l'ORM ; fabriques pour les données. Ni `retry` ni attente fixe. Ne pas changer le code de
  production pour faire passer un mauvais test : le signaler.
- Toutes les commandes passent par `make` ; `test-cible` et `coverage-diff` ne tournent jamais en même temps.
- Aucun framework CSS ; couleurs, tailles, espacements, rayons et points de rupture des tokens seuls ; BEM ; mobile
  d'abord ; `@use`, jamais `@import`.
- Composants serveur seulement : aucun `'use client'`. Tout fonctionne sans JavaScript.
- Dates : jamais `new Date()` sans argument ni fuseau du serveur ou du navigateur. « Aujourd'hui » est
  `calendrier.aujourdhui` (heure du Bénin) ; les jours `AAAA-MM-JJ` se lisent et s'écrivent en UTC.
- WCAG 2.1 AA ; aucun état dit par la couleur seule. 30 % de longueur en plus pour l'anglais.
- Noms, types et signatures du § 17 inchangés.
- Démonstrations fictives, aux dates fixes ; aucun `jeu-*.jpg`. Modèle des pages de démonstration :
  `c-venue-specs` (`PageDemo` / `Exemple`, `indexer: false`, 404 pour une langue inconnue, `page.test.tsx` fr, en,
  métadonnées, 404). E2E : `verifierDemo` de `e2e/outils/demo.ts` ; seuls les fichiers du lot en local.

## Décisions de ce lot

| Sujet | Décision | Raison |
|---|---|---|
| Écarts à 8a et 8b | Ni « Semaine », ni bascule « Mois / Agenda », ni « Liste » dans les composants ; ni « En direct » ni rouge ; « À venir » au lieu d'« Inscriptions ouvertes » ; pas de format de phases (4b) | Spec § 4 et § 8 |
| Mois précédent / suivant, « Aujourd'hui », filtres, états vides du mois | Pas de composant : la page les pose (lot 12) | Contrat du § 17 |
| Vocabulaire | « tournoi » partout (la maquette dit parfois « compétition ») | Spec § 8 |
| Clavier | Tableau HTML et liens, sans `role="grid"` ni touches fléchées | Sans JavaScript, un `grid` mentirait |
| Numéro du jour | Lien vers `adresseJour(jour)` pour chaque jour du mois, même vide | Le panneau dit « Aucun tournoi » |
| Jours hors du mois | Numéro et tournois atténués (`$color-ink-3`, contraste gardé) ; numéro et « + n » sans lien | Le `jour` de l'adresse ne vaut que dans le mois affiché |
| « + 2 » | Trois tournois au plus ; au-delà, lien « + n » vers le jour | Spec § 8 |
| Aujourd'hui | Pastille de texte « Auj. » (« Today »), texte masqué, `aria-current="date"` sur la case | Sans couleur |
| Jour choisi | Bordure de 2 px (élément `::after`, visible en couleurs forcées), numéro gras, texte masqué « jour affiché », `aria-current="true"` sur son lien | Sans couleur |
| Plusieurs jours | Répété chaque jour ; la période « 10 – 12 oct. » dans le panneau et l'agenda, texte masqué dans la grille | Spec § 8 ; sans la période, on croit à des tournois différents |
| Titres | La grille n'a qu'un `caption` masqué (le titre du mois est à la page). Le panneau et chaque jour de l'agenda portent leur `h2` | Titres tirés des données |
| Panneau sous 1024 px | Masqué avec la grille : l'agenda le remplace | Spec § 8 |
| Code du jeu | Code du premier jeu, « + n » au-delà ; noms complets en texte masqué (panneau, agenda) | Règle de la ligne d'annuaire |
| Zones tactiles | Numéro du jour 44 × 44 ; entrées et « + n » d'une case : 24 px de haut au moins | Trois entrées dans une case ; à signaler si la revue exige 44 |
| En-tête du site | Il n'est pas collant (`site-header.scss` sans `sticky`) : les intitulés de l'agenda collent à `top: 0` | Vérifié dans le code |

---

### Tâche 1 : types, textes et calculs de dates

**Fichiers :**
- Créer : `apps/web/src/api/calendrier.ts`, `apps/web/src/i18n/dictionnaires/calendrier.{fr,en}.ts`,
  `apps/web/src/composants/Calendar/dates.ts`
- Test : `apps/web/src/api/calendrier.test.ts`, `apps/web/src/i18n/dictionnaires/calendrier.test.ts`,
  `apps/web/src/composants/Calendar/dates.test.ts`

**Interfaces :**
- Consomme : `JeuCite`, `DepartementCite`, `Adresse` (`@/api/annuaires`), `Langue`, `Traduction`.
- Produit (`calendrier.ts` ; le lot 12 y ajoutera `lireCalendrier`) :

```ts
// TournoiCalendrier : champs écrits en clair. « LigneTournoi » est au lot 7, qui n'est pas en amont.
export type TournoiCalendrier = {
  slug: string; nom: string; langue: Langue; debut: string; fin: string;
  statut: 'a-venir' | 'en-cours' | 'termine' | 'annule';
  jeux: JeuCite[]; format: { participants: 'joueurs' | 'teams'; titulaires: number | null } | null;
  en_ligne: boolean; lieu: string;
};
export type Calendrier = { /* forme exacte du § 17 */ };
export function tournoisDuJour(c: Calendrier, jour: string): TournoiCalendrier[]; // ordre reçu ; slug inconnu ignoré
```

- Produit (`dates.ts`, partagé par les trois composants et la page) :
  `formaterJour(jour, langue)` « Samedi 10 octobre » / « Saturday 10 October » ; `formaterJourMois` « 10 octobre » (« 1er
  octobre » en français) ; `formaterMoisEntier(mois, langue)` « Octobre 2026 » ;
  `formaterPeriode(debut, fin, langue)` « 10 – 12 oct. », « 28 sept. – 3 oct. », avec les deux années si elles diffèrent.
  Composer avec `formatToParts`, `timeZone: 'UTC'`, pour ne pas dépendre de la ponctuation d'ICU.
- Produit : export par défaut de `calendrier.{fr,en}.ts`.

| Clé | FR | EN |
|---|---|---|
| `titre` · `description` | `Calendrier` · `Les tournois d’esport au Bénin, mois par mois.` | `Calendar` · `Esports tournaments in Benin, month by month.` |
| `precedent` · `suivant` | `Mois précédent` · `Mois suivant` | `Previous month` · `Next month` |
| `aujourdhui` · `aujourdhuiCourt` | `Aujourd’hui` · `Auj.` | `Today` · `Today` |
| `jourAffiche` | `jour affiché` | `day shown` |
| `jours` (7, `{court, long}`) | `Lun` / `lundi` … `Dim` / `dimanche` | `Mon` / `Monday` … `Sun` / `Sunday` |
| `nombre(n)` | `aucun tournoi` / `1 tournoi` / `2 tournois` | `no tournament` / `1 tournament` / `2 tournaments` |
| `plus(n)` · `autres(n, jour)` | `+ n` · `n autres tournois le <jour>` (singulier à 1) | `+ n` · `n more tournaments on <jour>` |
| `du(debut, fin)` (texte masqué) | `du … au …` | `from … to …` |
| `format.{joueurs,teams,teamsDe(n)}` | `1v1` · `Teams` · `Teams de n` | `1v1` · `Teams` · `Teams of n` |
| `jourVide` · `organiser` | `Aucun tournoi ce jour.` · `Organiser un tournoi` | `No tournament on this day.` · `Organise a tournament` |
| `panne.{titre,explication}` | `Calendrier indisponible` · `Le calendrier n’a pas pu être chargé.` | `Calendar unavailable` · `The calendar could not be loaded.` |

« En ligne » n'a pas de clé : `lieu` arrive traduit de l'API. Nombre et mot liés par `\u00a0`. Clé `demo` (titres d'exemples) complétée aux tâches
suivantes.

- [ ] **Étape 1** : tests, vus en échec :
  - `calendrier.test.ts` (api) : `tournoisDuJour` (ordre, slug absent, jour absent → `[]`) ; `// @ts-expect-error` sur `statut: 'inscriptions-ouvertes'`.
  - `dates.test.ts` : chaînes exactes des deux langues ; `1er` ; période dans un mois, entre deux mois, du `2026-12-28`
    au `2027-01-03` (deux années écrites) ; mêmes sorties avec `TZ` = `Pacific/Kiritimati` et `Pacific/Pago_Pago`.
  - dictionnaire : mêmes clés fr et en à toute profondeur ; `nombre` à 0, 1, 2 ; `autres` à 1 et 2 ; sept jours.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/api apps/web/src/i18n apps/web/src/composants/Calendar"` et
  `make typecheck` verts ; commit `feat(site): ajoute les types et les textes du calendrier`.

---

### Tâche 2 : tokens du calendrier

**Fichiers :**
- Modifier : `apps/web/src/styles/abstracts/_tokens.scss`
- Test : `apps/web/src/styles/tokens.test.ts`

**Interfaces :**
- Produit, sous `// ---- Calendrier` :

| Token | Valeur | Usage |
|---|---|---|
| `$calendar-day-width` | `('lg': 260px, 'xl': 340px)` | colonne du panneau du jour, posée par la page |
| `$calendar-cell-height` | `118px` | hauteur minimale d'une case |
| `$calendar-entry-height` | `24px` | entrée et « + n » d'une case |
| `$agenda-day-height` | `36px` | intitulé collant ; marge de défilement des liens |
| `$type-scale` `calendrier-entree` | 12px / 12px, lh 1.3 | nom dans une case (11,5 px sur la maquette) |
| `$type-scale` `code-jeu` | 9px / 9px, lh 1 | code du jeu, `$font-mono` |

La boîte du code reprend `$avatar-sm` (36 px), la ligne d'agenda `$control-lg` au moins : pas de nouveau token.

- [ ] **Étape 1** : ajouter ces valeurs aux tables de `tokens.test.ts`, les voir échouer.
- [ ] **Étape 2** : ajouter les tokens. Tout autre token découvert aux tâches 3 à 5 s'ajoute ici, avec sa ligne de test.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/styles"` vert ; commit
  `feat(site): ajoute les tokens du calendrier`.

---

### Tâche 3 : `c-calendar`

**Fichiers :**
- Créer : `apps/web/src/composants/Calendar/{Calendar.tsx,calendar.scss}`, `…/demo/composants/c-calendar/{page.tsx,donnees.ts}`,
  `docs/composants/c-calendar.md`
- Test : `…/Calendar/Calendar.test.tsx`, `…/c-calendar/page.test.tsx`, `apps/web/e2e/tests/demo/c-calendar.spec.ts`

**Interfaces :**
- Consomme : tâches 1 et 2, `Adresse`.
- Produit : `export function Calendar(p: { langue: Langue; calendrier: Calendrier; jour: string; adresse: Adresse;
  adresseJour: (jour: string) => string }): ReactNode;`
- Produit (`donnees.ts`, repris par les tâches 4 et 5) : fabriques `tournoi(partiel)` et `mois(aaaaMm, parJour, partiel)`
  qui bâtit des semaines entières du lundi au dimanche ; exemples octobre 2026 (celui de la maquette) et décembre 2026
  (grille jusqu'au 3 janvier 2027, un tournoi du 14 décembre au 3 janvier).

Balisage : `<table className="c-calendar">`, `<caption className="u-sr-only">` mois entier ; `th scope="col"` avec
`abbr` long, court visible (`aria-hidden`) et long masqué ; une `tr` par semaine ; par jour
`<td className="c-calendar__case [is-hors-mois] [is-choisi] [is-aujourdhui]">` :
`div.__tete` (lien ou `span` : numéro visible puis texte masqué « octobre, 2 tournois[, jour affiché][, aujourd'hui] » ;
pastille « Auj. » `aria-hidden`, **hors du lien**), `<time dateTime>` autour du numéro, puis
`ul role="list".__liste` (trois `li` au plus : code, nom avec `lang` si `tournoi.langue !== langue`, période masquée si
plusieurs jours ; lien si `adresse(slug)`), puis `__plus`. Liens `next/link`, `prefetch={false}`.

- [ ] **Étape 1** : tests, vus en échec (`renderToStaticMarkup`) :
  - un seul `<table>`, un `caption` « Octobre 2026 », sept `th scope="col"`, autant de `tr` dans `tbody` que de semaines ;
  - jour vide : texte « aucun tournoi » ; 1, 3 tournois : pas de `__plus` ; 4 : trois entrées et « + 1 » ; 5 : « + 2 »,
    lien vers `adresseJour(jour)` avec le texte masqué « 2 autres tournois le 10 octobre » ;
  - jour du mois : lien du numéro avec l'adresse rendue par `adresseJour`, telle quelle ; hors mois : aucun lien sur le
    numéro ni sur « + n », classe `is-hors-mois`, tournois présents ;
  - `aria-current="true"` sur le seul jour choisi, `aria-current="date"` sur la seule case d'aujourd'hui, les deux sur le
    même jour quand ils coïncident ; `aujourdhui` hors de la grille : ni l'un ni la pastille ;
  - tournoi du 14 décembre au 3 janvier : présent dans chaque case de la période, période masquée avec les deux années ;
  - `adresse` → `undefined` : entrée sans `<a>` ; `lang="fr"` sur les noms en page `en` seulement ; aucun texte français
    d'interface en `en` ; `TZ` extrême : mêmes cases.
- [ ] **Étape 2** : implémenter. Style : `display: none` sous `lg`, `display: table` à partir de `lg` ; `width: 100%`,
  `table-layout: fixed` ; bordures `$color-line-soft`, cadre `$color-line` ; en-tête `$color-surface-alt` ; case
  `height: $calendar-cell-height`, `vertical-align: top`, `position: relative` ; `is-choisi::after` : `inset: 0`,
  `border: 2px solid $color-ink`, `pointer-events: none` ; entrée : `min-height: $calendar-entry-height`, une ligne,
  `text-overflow: ellipsis`, `min-width: 0` ; lien du numéro `$tap-target` ; focus visible non recouvert.
- [ ] **Étape 3** : démonstration (octobre ; décembre ; un jour à cinq tournois ; noms de 80 caractères ; un sans lien),
  avec la mention « visible à partir de 1024 px ». E2E :
  - `verifierDemo` ; sous 1024 px, la table est invisible et `getByRole('table')` compte zéro ;
  - à 1024 px et plus : sept colonnes de même largeur (à 1 px près), aucun débordement, noms longs compris ;
  - clavier : après le lien d'un jour, `Tab` atteint ses tournois, puis le jour suivant ; contour de focus présent ;
    `Entrée` sur un jour suit son adresse ;
  - `page.emulateMedia({ forcedColors: 'active' })` : la bordure du jour choisi mesure 2 px (`::after`) ;
  - le nom accessible d'un lien de jour vaut « 10 octobre, 2 tournois, jour affiché ».

  Contrôle visuel contre 8a ; fiche ; commit `feat(site): ajoute c-calendar`.

---

### Tâche 4 : `c-calendar-day`

**Fichiers :**
- Créer : `apps/web/src/composants/CalendarDay/{CalendarDay.tsx,calendar-day.scss}`, `…/c-calendar-day/page.tsx`,
  `docs/composants/c-calendar-day.md`
- Test : `…/CalendarDay/CalendarDay.test.tsx`, `…/c-calendar-day/page.test.tsx`,
  `apps/web/e2e/tests/demo/c-calendar-day.spec.ts`

**Interfaces :**
- Consomme : `TournoiCalendrier`, `Adresse`, textes, dates, tokens, `Status`, `localiser`, données de la tâche 3.
- Produit : `export function CalendarDay(p: { langue: Langue; jour: string; tournois: TournoiCalendrier[]; adresse:
  Adresse }): ReactNode;`

Balisage : `<section className="c-calendar-day">` : `h2.__jour` `formaterJour` ; `p.__nombre` `nombre(n)` (majuscule
initiale par CSS `::first-letter`) ; `ul role="list"`, par tournoi une carte : code (`aria-hidden`) et noms des jeux
masqués, `Status`, nom (`lang`), `p` « lieu · format » (+ période si plusieurs jours) ; séparateurs posés en CSS.
Sans tournoi : `p` `jourVide` et lien `localiser(langue, '/contact?objet=tournoi')` (page Contact déjà ouverte).

- [ ] **Étape 1** : tests, vus en échec :
  - titre et nombre à 0, 1, 2 ; un seul `h2`, aucun autre titre ;
  - vide : phrase et `href="/contact?objet=tournoi"` / `/en/contact?objet=tournoi`, aucune liste ;
  - format : `null` → rien ; joueurs → « 1v1 » ; teams 5 → « Teams de 5 » ; teams `null` → « Teams » ;
  - trois jeux : code du premier et « + 2 » ; aucun jeu : pas de boîte vide ; `lieu: ''` : aucun séparateur orphelin ;
  - quatre statuts en toutes lettres, jamais « Inscriptions ouvertes » ;
  - `lang` sur nom et lieu ; sans adresse, aucun `<a>` ; avec, un seul lien par carte.
- [ ] **Étape 2** : implémenter : `display: none` sous `lg` ; cadre `$color-line` `$radius-box` ; carte entière cliquable
  (`a::after`), focus visible sur la carte ; `overflow-wrap: anywhere`.
- [ ] **Étape 3** : démonstration (deux tournois ; vide ; huit tournois aux textes longs), largeur limitée à
  `$calendar-day-width`. E2E : `verifierDemo` ; invisible sous 1024 px ; à 1024 px et plus aucun débordement, liens
  cliquables sur toute la carte, présents sans JavaScript. Contrôle visuel contre 8a ; fiche ; commit
  `feat(site): ajoute c-calendar-day`.

---

### Tâche 5 : `c-agenda` et l'ensemble grille / agenda

**Fichiers :**
- Créer : `apps/web/src/composants/Agenda/{Agenda.tsx,agenda.scss}`, `…/c-agenda/page.tsx`, `docs/composants/c-agenda.md`
- Test : `…/Agenda/Agenda.test.tsx`, `…/c-agenda/page.test.tsx`, `apps/web/e2e/tests/demo/c-agenda.spec.ts`

**Interfaces :**
- Consomme : `Calendrier`, `tournoisDuJour`, textes, dates, `Status`, données de la tâche 3, `Calendar`, `CalendarDay`.
- Produit : `export function Agenda(p: { langue: Langue; calendrier: Calendrier; depuis: string; adresse: Adresse }):
  ReactNode;`

Balisage : `<ol role="list" className="c-agenda">` ; par jour **du mois affiché**, `>= depuis`, avec au moins un
tournoi : `li` → `h2.c-agenda__jour` (deux `span` : `formaterJour`, `nombre(n)`) puis `ul role="list"` ; par ligne : code,
nom (`lang`), « lieu · statut » (`Status`), période si plusieurs jours. Aucun jour à montrer : `null`.

- [ ] **Étape 1** : tests, vus en échec :
  - jours sans tournoi, jours hors du mois et jours avant `depuis` absents ; `depuis` compris ;
  - chaque intitulé dit son nombre, « 1 tournoi » compris ; un tournoi de trois semaines est répété chaque jour avec sa
    période ; commencé le mois précédent, il figure dès le 1er ;
  - décembre : les 1er au 3 janvier absents ;
  - aucun jour : rendu `''` ; sans adresse, aucun `<a>` sur la ligne ; `lang` ;
  - **poids** : mois chargé (31 jours, 40 tournois dont 3 sur tout le mois, noms de 80 caractères) : `gzipSync` de
    `Calendar` + `CalendarDay` + `Agenda` rendus ensemble ≤ 15 Ko. Au-delà : alléger le balisage, ne pas relever la borne.
- [ ] **Étape 2** : implémenter : `display: none` à partir de `lg` ; intitulé `position: sticky; top: 0; z-index: 1`, fond
  `$color-surface-alt`, `min-height: $agenda-day-height`, trait `$color-line` ; aucun `overflow` sur un ancêtre ;
  `scroll-margin-top: $agenda-day-height` sur les liens (le focus n'est pas caché sous l'intitulé) ; ligne en flex,
  `min-height` de la maquette (56 px = `sp(14)`), entièrement cliquable.
- [ ] **Étape 3** : démonstration : octobre depuis le 10 ; décembre ; puis `data-cas="ensemble"` : grille et panneau
  du 10 octobre côte à côte (`minmax(0, 1fr)` et `$calendar-day-width`) et l'agenda, sans `id`. E2E :
  - `verifierDemo` (axe aux cinq largeurs) ;
  - dans `ensemble`, à 375 et 768 px : `getByRole('table')` compte 0 et la liste d'agenda est visible ; à 1024 px et
    plus : table visible, `.c-agenda` invisible et sans aucun rôle exposé. Un tournoi n'est jamais lu par les deux ;
  - sous 1024 px, après défilement au milieu d'un jour, son intitulé a `boundingBox().y` = 0 ; `Shift+Tab` vers le haut :
    le lien focalisé n'est pas sous l'intitulé ;
  - sans JavaScript, mêmes résultats ; zones ≥ 44 px (`zonesTropPetites`) sur les lignes d'agenda et les numéros de jour.

  Contrôle visuel contre 8b (375, 768) et 8a (1024 à 1920) ; fiche ; commit `feat(site): ajoute c-agenda`.

---

### Tâche 6 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src/api apps/web/src/i18n apps/web/src/styles apps/web/src/composants/Calendar apps/web/src/composants/CalendarDay apps/web/src/composants/Agenda apps/web/src/app/[langue]/(demo)/demo/composants"`
- [ ] `make coverage-diff BASE=feature/tournois` : 100 % du code modifié.
- [ ] `make check-generated` et `make migrations-check` : sans objet, les lancer quand même.
- [ ] `make e2e-fixtures` puis, avec le jeton e2e du superviseur, `make e2e ARGS="tests/demo/<fichier>"` pour les trois
  fichiers du lot. Suite complète : CI de la PR.
- [ ] Contrôle visuel : captures relues à 375, 768, 1024, 1440 et 1920 px, fr et en.
- [ ] `make poids` : aucune page livrée ; plafonds inchangés.
- [ ] Périmètre :
  `make devteam-perimetre LOT=8-calendrier-composants PLAN=docs/superpowers/plans/tournois/8-calendrier-composants.md BASE=origin/feature/tournois` ;
  attendu : « Périmètre OK » (un `HORS PÉRIMÈTRE` est corrigé ou signalé, jamais le plan modifié pour le masquer).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.

## Points de revue

1. Aucune date tirée de l'horloge ou du fuseau local ; `AAAA-MM-JJ` jamais décalé ; décembre → janvier, deux années.
2. Tableau réel : `caption`, `th scope="col"`, nombre dit pour chaque jour, ordre de tabulation chronologique, aucun
   `role="grid"`.
3. Aujourd'hui et jour choisi lisibles en niveaux de gris, en couleurs forcées et au lecteur d'écran, réunis compris.
4. Jamais grille et agenda exposés ensemble ; rien de masqué par `visibility` ou hors écran à la place de `display: none`.
5. Aucun lien mort : `adresse` → `undefined` laisse du texte ; hors mois sans lien de jour ; seul `/contact` en dur.
6. « Inscriptions ouvertes », « En direct » et le rouge absents ; aucune donnée de participant (aucun mineur en jeu).
7. Agenda : intitulés vraiment collants, focus jamais caché ; aucune valeur de style hors tokens ; aucun débordement
   à 1024 px (cases de 90 px environ) avec des noms longs et en anglais.
8. Poids du HTML : borne de la tâche 5 tenue (le budget « standard » ne laisse qu'environ 30 Ko hors JavaScript et polices).

Pour toute UI : un e2e **et** un contrôle visuel aux cinq largeurs.
