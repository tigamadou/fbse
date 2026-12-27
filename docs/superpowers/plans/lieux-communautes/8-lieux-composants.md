# Lot 8 — Composants des lieux — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : livrer `c-venue-directory`, `c-venue-header`, `c-venue-gallery`, `c-venue-specs`, `c-venue-contact`, les
types des lieux, tous les textes des pages lieux (fr, en) et les tokens qui manquent. Aucune page réelle, aucun appel à
l'API : tout se prouve dans les démonstrations.

**Architecture** : cinq composants serveur sans état, sans un octet de JavaScript propre. Ils reçoivent des données déjà
lues. La galerie montre ses photos en trop avec `<details>`. « Itinéraire » est un simple lien vers Google Maps.

**Stack** : Next.js 16 (App Router), React 19, TypeScript, SCSS natif, Vitest (+ Testing Library), Playwright, axe.

**Spec** : `docs/superpowers/specs/2026-12-27-3c-lieux-communautes-associations.md`, § 4, 5, 9, 14 et 17
(« Organisation du travail » ; elle fait autorité). Maquettes : écrans 18b, 19a, 19b (`design/source/Lieux.dc.html`,
`design/screens/L3-base/Lieux.jpg`), **corrigés par le § 4** : ni carte, ni bascule Liste / Carte, ni coordonnées
affichées, ni filtre « Postes », ni affiche A5. Plan de la mission `lieux-communautes`, lot 8-lieux-composants, sur 14
lots.

## Exécution

- **Mission** : `lieux-communautes` · **Issue** : à créer
- **Branche** : `feature/lieux-communautes-8-lieux-composants` · **Base** : `feature/lieux-communautes` · **Profil** :
  complet
- **Dépendances** : aucune.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- Un commit par tâche autorisé sur la branche du lot : Conventional Commits en français, une ligne, sans numéro
  d'issue, sans trailer, jamais de co-auteur IA. Jamais de `--force` ni de `--no-verify`.

## Avancement

Statut : 🔨 en cours · Prochaine tâche : 7

- [x] **Tâche 1** Types et textes des lieux · `feature/lieux-communautes-8-lieux-composants`
- [x] **Tâche 2** Tokens des lieux
- [x] **Tâche 3** `c-venue-directory`
- [x] **Tâche 4** `c-venue-header` et « Itinéraire »
- [x] **Tâche 5** `c-venue-gallery`
- [x] **Tâche 6** `c-venue-specs`
- [ ] **Tâche 7** `c-venue-contact`
- [ ] **Tâche 8** Vérification du lot

> Reprise : (vide)

## Fichiers du lot (exclusifs)

- `apps/web/src/api/lieux*.ts` [nouveau]
- `apps/web/src/i18n/dictionnaires/lieux.*` [nouveau]
- `apps/web/src/styles/**`
- `apps/web/src/composants/VenueDirectory/**` [nouveau]
- `apps/web/src/composants/VenueHeader/**` [nouveau]
- `apps/web/src/composants/VenueGallery/**` [nouveau]
- `apps/web/src/composants/VenueSpecs/**` [nouveau]
- `apps/web/src/composants/VenueContact/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-venue-directory/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-venue-header/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-venue-gallery/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-venue-specs/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-venue-contact/**` [nouveau]
- `apps/web/e2e/tests/demo/c-venue-directory.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-venue-header.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-venue-gallery.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-venue-specs.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-venue-contact.spec.ts` [nouveau]
- `docs/composants/c-venue-directory.md` [nouveau]
- `docs/composants/c-venue-header.md` [nouveau]
- `docs/composants/c-venue-gallery.md` [nouveau]
- `docs/composants/c-venue-specs.md` [nouveau]
- `docs/composants/c-venue-contact.md` [nouveau]
- `docs/superpowers/plans/lieux-communautes/8-lieux-composants.md` (ce plan : Avancement)

## Fichiers en lecture seule

Tout le reste, en particulier :
`apps/web/src/api/{annuaires,fiche-jeu,images,schema.d}.ts`,
`apps/web/src/i18n/{dictionnaire,formats,langues,metadonnees}.ts`, `apps/web/src/i18n/dictionnaires/annuaires.*`,
`apps/web/src/composants/{Button,Photo,Demo,LangNotice,DirectoryFilters,SharePanel}/**`,
`apps/web/src/app/[langue]/(demo)/demo/composants/c-photo/**` (`imageDemo` s'importe), `apps/web/src/app/[langue]/(site)/**`,
`apps/web/e2e/outils/**`, `apps/web/public/**`, `apps/api/**`, `design/**`.

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. 100 % du code modifié couvert, démonstrations comprises.
- Pas de mock de la base ni de l'ORM ; fabriques pour les données. Ni `retry` ni attente fixe. Ne pas changer le code de
  production pour faire passer un mauvais test : le signaler.
- Toutes les commandes passent par `make` ; `test-cible` et `coverage-diff` ne tournent jamais en même temps.
- Aucun framework CSS ; couleurs, tailles, espacements, rayons et points de rupture tirés des tokens seuls ; BEM ;
  mobile d'abord (375 px, puis `mq()`) ; `@use`, jamais `@import`.
- Composants serveur seulement : aucun `'use client'` dans ce lot. Contenu et liens utilisables sans JavaScript.
- 30 % de longueur en plus pour l'anglais. Vert réservé au statut « homologué », jamais seul porteur du sens.
- WCAG 2.1 AA (contraste 4,5:1, focus visible, clavier, `prefers-reduced-motion`, zones tactiles de 44 px).
- 3G : images différées sous la ligne de flottaison ; aucune photo cachée n'est demandée avant d'être montrée.
- Noms, types et signatures des contrats du § 17 : ne pas les changer.
- **Aucun composant ne pose de titre de bloc** (ils sont à la page, lot 11). Seuls titres : le `h1` de l'en-tête et le
  `h2` du nom sur chaque carte.
- Dépôt public : démonstrations fictives (contacts en `.example`, numéros `+229 01 00 00 00 00`), aucun `jeu-*.jpg`.
- Chaque démonstration suit le modèle de `c-team-directory` : `page.tsx` avec `PageDemo` / `Exemple`, métadonnées
  `indexer: false`, 404 pour une langue inconnue, `page.test.tsx` (fr, en, métadonnées, 404). Données partagées dans
  `c-venue-directory/donnees.ts`.
- E2E : seuls les fichiers du lot en local (`make e2e ARGS="tests/demo/<fichier>"`, jeton e2e du superviseur).

## Décisions de ce lot

| Sujet | Décision | Raison |
|---|---|---|
| Carte d'annuaire | Balisage unique ; sous 768 px, la ligne de 18b : vignette, nom, « ville · postes · tournois » (département et places masqués en CSS) ; au-delà, carte complète | Spec § 5 « en mobile, la liste de l'écran 18b » |
| Nombre nul | Places, postes et tournois à `0` ou `null` : rien | Spec § 3 et § 6 : bloc sans données masqué |
| Galerie, 5 photos ou plus | 4 montrées, puis `<details>` « + N photos » qui montre les autres sur la page | Spec § 4 ; sans JavaScript, au clavier, photos non demandées tant que fermé |
| Galerie sous 768 px | Une seule rangée défilante ; ouvrir « + N photos » prolonge la rangée. La rangée est focalisable (`tabIndex={0}`, nommée) | Spec § 5 ; défilement au clavier |
| Conteneur | `VenueHeader` et `VenueGallery` portent `l-container` ; `VenueSpecs`, `VenueContact` et `VenueDirectory` n'en portent pas | Modèle de `c-team-header` ; les trois autres vont dans des colonnes de page |
| Mention « non traduit » | Aucun composant du lot ne la rend : ils posent `lang` ; la page (lot 11) pose une seule `LangNotice` | Une mention par page, plusieurs blocs traduits |
| Bloc « Caractéristiques » vide | `VenueSpecs` rend `null` et exporte `aDesCaracteristiques(lieu)` pour que la page masque son titre | Titre à la page, pas de titre orphelin |
| Destination | Coordonnées si les deux sont là ; sinon « nom, adresse, ville, Bénin », parties vides omises, « Bénin » dans les deux langues | Spec § 5 |

---

### Tâche 1 : types et textes des lieux

**Fichiers :**
- Créer : `apps/web/src/api/lieux.ts`, `apps/web/src/i18n/dictionnaires/lieux.{fr,en}.ts`
- Test : `apps/web/src/api/lieux.test.ts`, `apps/web/src/i18n/dictionnaires/lieux.test.ts`

**Interfaces :**
- Consomme : `DepartementCite`, `Adresse`, `Liste` (`./annuaires`), `ImageServie` (`./images`), `TournoiAnnonce`,
  `TournoiPasse` (`./fiche-jeu`), `Langue`, `Traduction`.
- Produit : `lieux.ts`, **types seuls** (le lot 11 ajoutera les lectures) : `Page`, `Rattaches`, `LienCree`,
  `LigneLieu`, `PhotoDeLieu`, `AnnuaireLieux`, `FicheLieu`, recopiés du contrat du § 17 sans changement, plus

```ts
export type Responsable = NonNullable<FicheLieu['responsable']>;
```

- Produit : export par défaut de `lieux.{fr,en}.ts`. `nombre` arrive formaté par `formaterNombre` ; `n` sert à
  l'accord (`n > 1` en français, `n !== 1` en anglais) ; nombre et mot liés par `\u00a0`. Ce qui est commun
  (département, ville, « Filtres », « Rechercher », « Tout effacer », « résultats », fil d'Ariane) se lit dans
  `annuaires.*` et n'est pas recopié.

| Clé | FR | EN |
|---|---|---|
| `titre` · `legende` | `Lieux` · `Annuaire des lieux` | `Venues` · `Venue directory` |
| `description` | `Les salles et cybers où jouer au Bénin, référencés par la Fédération Béninoise des Sports Électroniques.` | `Places to play esports in Benin, listed by the Benin Esports Federation.` |
| `total(nombre, n)` | `lieu` / `lieux` | `venue` / `venues` |
| `departements(nombre, n)` | `département` / `départements` | `department` / `departments` |
| `nomTotal(n)` | `lieu` / `lieux` | `venue` / `venues` |
| `recherche` | `Nom du lieu` | `Venue name` |
| `filtres.{capacite,toutesCapacites}` | `Capacité` · `Toutes les capacités` | `Capacity` · `Any capacity` |
| `filtres.auMoins(nombre)` | `` `Au moins ${nombre} places` `` | `` `At least ${nombre} seats` `` |
| `filtres.{equipement,tousEquipements}` | `Équipement` · `Tous les équipements` | `Equipment` · `Any equipment` |
| `tri['tournois:desc' / 'nom:asc']` | `Tournois accueillis` · `Nom, A à Z` | `Tournaments hosted` · `Name, A to Z` |
| `places(nombre, n)` | `place` / `places` | `seat` / `seats` |
| `postes(nombre, n)` | `poste` / `postes` | `station` / `stations` |
| `tournois(nombre, n)` | `tournoi` / `tournois` | `tournament` / `tournaments` |
| `homologue` · `itineraire` | `Lieu homologué FBSE` · `Itinéraire` | `FBSE-approved venue` · `Directions` |
| `nouvelOnglet` | `(nouvel onglet)` | `(opens in a new tab)` |
| `galerie.titre` | `Photos du lieu` | `Venue photos` |
| `galerie.plus(n)` · `galerie.moins` | `+ n photo` / `photos` · `Masquer ces photos` | `+ n photo` / `photos` · `Hide these photos` |
| `specs.{capacite,postes,equipements}` | `Capacité` · `Postes` · `Équipement` | `Capacity` · `Stations` · `Equipment` |
| `specs.{connexion,accessibilite,horaires,tournois}` | `Connexion` · `Accessibilité` · `Horaires` · `Tournois accueillis` | `Internet` · `Accessibility` · `Opening hours` · `Tournaments hosted` |
| `specs.personnes(nombre, n)` | `personne` / `personnes` | `person` / `people` |
| `equipements.pc` · `.consoles` | `PC` · `Consoles` | `PCs` · `Consoles` |
| `equipements['ecrans-144']` · `['sticks-arcade']` | `Écrans 144 Hz` · `Sticks arcade` | `144 Hz screens` · `Arcade sticks` |
| `equipements.videoprojecteur` · `.scene` · `.diffusion` | `Vidéoprojecteur` · `Scène` · `Diffusion en direct` | `Projector` · `Stage` · `Live streaming` |
| `equipements.climatisation` · `['secours-electrique']` | `Climatisation` · `Secours électrique` | `Air conditioning` · `Backup power` |
| `fiche.{caracteristiques,aVenir,passes}` | `Caractéristiques` · `Tournois en cours et à venir` · `Tournois passés` | `Features` · `Current and upcoming tournaments` · `Past tournaments` |
| `fiche.{responsable,organiser,partager}` | `Responsable` · `Organiser ici` · `Partager ce lieu` | `Contact person` · `Organise here` · `Share this venue` |
| `fiche.organiserTexte` | `Ce lieu accueille des tournois. Déclarez le vôtre à la fédération.` | `This venue hosts tournaments. Register yours with the federation.` |
| `fiche.declarer` | `Déclarer un tournoi` | `Register a tournament` |
| `fiche.panne.{titre,explication}` | `Fiche indisponible` · `La fiche de ce lieu n’a pas pu être chargée.` | `Page unavailable` · `This venue page could not be loaded.` |
| `aucun` · `aucunPour(q)` | `Aucun lieu trouvé` · `` `Aucun lieu trouvé pour «\u00a0${q}\u00a0»` `` | `No venue found` · `` `No venue found for “${q}”` `` |
| `vide.{titre,explication}` | `Aucun lieu pour le moment` · `L’annuaire des lieux est encore vide.` | `No venue yet` · `The venue directory is still empty.` |
| `panne.{titre,explication}` | `Annuaire indisponible` · `L’annuaire des lieux n’a pas pu être chargé.` | `Directory unavailable` · `The venue directory could not be loaded.` |

Clé `demo` (titres et noms d'exemples), complétée aux tâches suivantes, fr et en.

- [ ] **Étape 1** : tests, vus en échec :
  - `lieux.test.ts` (api) : une `FicheLieu` complète et une aux champs absents (`capacite: null`, `responsable: null`,
    `photos: []`, chaînes vides) passent `satisfies` ; `// @ts-expect-error` sur une fiche portant `photo` ou `tournois`
    numérique (la forme de `LigneLieu`). L'échec se voit avec `make typecheck`.
  - dictionnaires : mêmes clés fr et en à toute profondeur (fonction `cles` de `i18n/dictionnaire.test.ts`) ; `total`,
    `departements`, `places`, `postes`, `tournois`, `personnes` à 0, 1, 2 avec `\u00a0` (« 0 lieu », « 0 venues ») ;
    `galerie.plus(1)` et `plus(8)` ; `aucunPour('x')` exact ; `Object.keys(equipements)` égal, dans l'ordre, aux neuf clés
    de `Lieu.Equipement` du contrat ; `tri` a exactement `tournois:desc` puis `nom:asc`.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/api apps/web/src/i18n"` et `make typecheck` verts ; commit
  `feat(site): ajoute les types et les textes des lieux`.

---

### Tâche 2 : tokens des lieux

**Fichiers :**
- Modifier : `apps/web/src/styles/abstracts/_tokens.scss`
- Test : `apps/web/src/styles/tokens.test.ts`

**Interfaces :**
- Produit, sous un titre `// ---- Lieux` :

| Token | Valeur | Usage |
|---|---|---|
| `$venue-thumb-width` · `$venue-thumb-height` | `72px` · `56px` | vignette de la liste (18b) |
| `$venue-card-ratio` | `16 / 9` | photo d'une carte à partir de 768 px |
| `$venue-gallery-row` | `150px` | rangée de la grille (19a) |
| `$venue-photo-mobile` | `('width': 300px, 'height': 180px)` | photo de la rangée (19b) |
| `$venue-spec-label-width` | `220px` | colonne des libellés (19a) |

- [ ] **Étape 1** : ajouter ces valeurs à la table `test.each` de `tokens.test.ts`, les voir échouer.
- [ ] **Étape 2** : ajouter les tokens. Tout autre token découvert aux tâches 3 à 7 s'ajoute ici, avec sa ligne de test.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/styles"` vert ; commit
  `feat(site): ajoute les tokens des lieux`.

---

### Tâche 3 : `c-venue-directory`

**Fichiers :**
- Créer : `apps/web/src/composants/VenueDirectory/{VenueDirectory.tsx,venue-directory.scss}`,
  `…/c-venue-directory/{page.tsx,donnees.ts}`, `docs/composants/c-venue-directory.md`
- Test : `…/VenueDirectory/VenueDirectory.test.tsx`, `…/c-venue-directory/page.test.tsx`,
  `apps/web/e2e/tests/demo/c-venue-directory.spec.ts`

**Interfaces :**
- Consomme : `LigneLieu`, `Adresse`, textes de la tâche 1, `Photo`, `formaterNombre`, tokens de la tâche 2.
- Produit : `export function VenueDirectory(p: { langue: Langue; lieux: LigneLieu[]; adresse: Adresse }): ReactNode;`

Balisage : `<ul role="list" className="c-venue-directory">` ; par lieu
`<li><article className="c-venue-directory__carte">` : `div.c-venue-directory__image` (`Photo image={photo.image}`
sans description, `sizes="(min-width: 1440px) 25vw, (min-width: 1024px) 33vw, (min-width: 768px) 50vw, 72px"` ; sans
photo, le bloc reste, vide et `aria-hidden`), `h2.c-venue-directory__nom` (lien si `adresse(slug)`),
puis deux listes `role="list"` : `ul.c-venue-directory__lieu` (`li` `--ville`, `--departement`) et
`ul.c-venue-directory__chiffres` (`li` `--places`, `--postes`, `--tournois` ; liste absente si les trois manquent).

- [ ] **Étape 1** : tests, vus en échec (fabrique `lieu(partiel)`) :
  - `lieux={[]}` → `''` ; ordre reçu conservé ;
  - lien exact quand `adresse` rend une chaîne, aucun `<a>` quand elle rend `undefined` ;
  - complet : les cinq `li` des deux listes dans l'ordre ci-dessus, « 2\u202f000\u00a0places », « 1\u00a0tournoi », en anglais
    « 2,000\u00a0seats » ;
  - `capacite: null`, `postes: 0`, `tournois: 0` : ni ces `li` ni la liste `__chiffres`, aucun « · » dans le texte du HTML ;
  - `photo: null` : aucune `<img>`, le bloc image est là avec `aria-hidden` ; avec photo : `alt=""`, `loading="lazy"`.
- [ ] **Étape 2** : implémenter. Style :
  - séparateur « · » posé en CSS (`::before`), jamais dans le texte. Sous `md`, les deux listes se suivent sur une
    ligne et tout `li` sauf `--ville` (toujours présent) le porte ; à partir de `md`, chaque liste a sa ligne et seul
    `li + li` le porte ;
  - sous `md` : ligne en grille `$venue-thumb-width minmax(0, 1fr)`, vignette `$venue-thumb-height` `object-fit: cover`,
    trait `$color-line` dessous ; `--departement` et `--places` en `display: none` ;
  - à partir de `md` : grille 2 colonnes, 3 à `lg`, 4 à `xl`, `minmax(0, 1fr)` ; carte bordée (`$radius-card`,
    `$shadow-card`), image en `aspect-ratio: $venue-card-ratio` ;
  - aplat sans photo : `$color-surface-neutral` ;
  - toute la carte cliquable (`a::after { position: absolute; inset: 0 }`), focus visible sur la carte ; nom long :
    `overflow-wrap: anywhere`.
- [ ] **Étape 3** : démonstration : au moins 6 lieux (complet avec `imageDemo`, sans photo ni capacité ni postes ni
  tournoi, nom de 80 caractères, ville de 60 caractères, un sans lien), et l'exemple vide. E2E : `verifierDemo` ; aucun
  débordement ; à 375 px, département et places invisibles, vignette de 72 × 56 ; à 768 px et plus, visibles, 2 / 3 / 4
  colonnes ; zones ≥ 44 px (`zonesTropPetites`) ; contrôle visuel aux cinq largeurs contre 18b (mobile) et 18a pour les
  informations de la carte ; fiche ; commit `feat(site): ajoute c-venue-directory`.

---

### Tâche 4 : `c-venue-header` et « Itinéraire »

**Fichiers :**
- Créer : `apps/web/src/composants/VenueHeader/{VenueHeader.tsx,itineraire.ts,venue-header.scss}`,
  `…/c-venue-header/page.tsx`, `docs/composants/c-venue-header.md`
- Test : `…/VenueHeader/{VenueHeader.test.tsx,itineraire.test.ts}`, `…/c-venue-header/page.test.tsx`,
  `apps/web/e2e/tests/demo/c-venue-header.spec.ts`

**Interfaces :**
- Consomme : `FicheLieu`, `Button`, textes `homologue`, `itineraire`, `nouvelOnglet`, données de la tâche 3.
- Produit :

```ts
// itineraire.ts
export function adresseItineraire(
  lieu: Pick<FicheLieu, 'nom' | 'adresse' | 'ville' | 'latitude' | 'longitude'>,
): string;   // « https://www.google.com/maps/dir/?api=1&destination= » + encodeURIComponent(destination)

export function VenueHeader(p: { lieu: FicheLieu; langue: Langue; partage: ReactNode }): ReactNode;
```

Balisage : `<header className="c-venue-header"><div className="l-container …">` : si `homologue`,
`p.c-venue-header__homologue` (pastille `aria-hidden` et texte) ; `h1` ; `p.__adresse` si `adresse` non vide ;
`p.__lieu` « ville · département » ; `div.__actions` : `Button variante="tertiaire" href={adresseItineraire(lieu)}
target="_blank" rel="noopener noreferrer"` avec « Itinéraire » et `<span className="u-sr-only">` `nouvelOnglet`,
puis `{partage}`.

- [ ] **Étape 1** : tests, vus en échec :
  - avec coordonnées `6.3604`, `2.4632` : adresse exacte
    `https://www.google.com/maps/dir/?api=1&destination=6.3604%2C2.4632` ;
  - sans coordonnées, nom « Cyber & Co #1 ? », adresse « Rue 1.024, Sègbèya », ville « Cotonou » :
    `new URL(u).searchParams.get('destination')` vaut « Cyber & Co #1 ?, Rue 1.024, Sègbèya, Cotonou, Bénin » ; la
    chaîne brute ne contient ni espace, ni `#`, et seul `&` est celui qui suit `api=1` ; `[...searchParams.keys()]` vaut
    `['api', 'destination']` ;
  - `adresse: ''` : « Nom, Cotonou, Bénin », sans « , , » ; une seule coordonnée `null` : destination par le texte ;
  - en-tête : un seul `h1` ; homologation présente ou absente ; adresse vide : pas de paragraphe ; aucune latitude ni
    longitude dans le texte visible ; lien avec `target` et `rel` exacts ; `partage={null}` : Itinéraire seul ; `en` :
    « Directions », « FBSE-approved venue », destination identique à la française.
- [ ] **Étape 2** : implémenter. Style : titre `display-title(h1)` avec `text-transform: none` et
  `overflow-wrap: anywhere` ; pastille `$color-green`, texte `$color-ink-2` ; sous `md`, actions en grille de colonnes
  égales (`grid-auto-flow: column; grid-auto-columns: 1fr`), enfant étiré ; à partir de `md`, actions à droite, alignées
  en bas ; à partir de `md` seulement si la largeur suffit, sinon sous le texte (nom long).
- [ ] **Étape 3** : démonstration (homologué avec coordonnées ; non homologué sans coordonnées, adresse vide, nom de 80
  caractères ; `partage` = un `Button` factice « Partager »). E2E : `verifierDemo` ; aucune requête vers `google.com` au
  chargement (`page.on('request')`) ; `href` lu sans le suivre, avec et sans coordonnées ; à 375 px les deux boutons de
  même largeur, ≥ 44 px ; sans JavaScript le lien est là. Contrôle visuel aux cinq largeurs contre 19a et 19b ; fiche ;
  commit `feat(site): ajoute c-venue-header`.

---

### Tâche 5 : `c-venue-gallery`

**Fichiers :**
- Créer : `apps/web/src/composants/VenueGallery/{VenueGallery.tsx,venue-gallery.scss}`, `…/c-venue-gallery/page.tsx`,
  `docs/composants/c-venue-gallery.md`
- Test : `…/VenueGallery/VenueGallery.test.tsx`, `…/c-venue-gallery/page.test.tsx`,
  `apps/web/e2e/tests/demo/c-venue-gallery.spec.ts`

**Interfaces :**
- Consomme : `PhotoDeLieu`, `Photo`, textes `galerie`, tokens de la tâche 2.
- Produit : `export function VenueGallery(p: { photos: PhotoDeLieu[]; langue: Langue }): ReactNode;`

Balisage, `n = photos.length` :
`<div className="c-venue-gallery c-venue-gallery--{min(n, 5)} l-container">`
`<ul role="list" className="c-venue-gallery__rangee" tabIndex={0} aria-label={galerie.titre}>` : quatre `<li>` au plus,
chacun `<li lang={photo.langue === langue ? undefined : photo.langue}><Photo image description={photo.description}/></li>` ;
si `n > 4`, un `<li className="c-venue-gallery__suite"><details><summary>` (deux `span` : `__plus` `galerie.plus(n - 4)`,
`__moins` `galerie.moins`) `</summary><ul role="list" className="c-venue-gallery__autres">` mêmes `<li>`.
La première photo est `prioritaire`, toutes les autres différées.

- [ ] **Étape 1** : tests, vus en échec (fabrique `photo(i, partiel)`) :
  - `photos={[]}` → `''` ;
  - 1, 2, 3, 4 photos : classe `--n`, n `<img>`, aucun `<details>` ;
  - 5 : « + 1 photo » ; 12 : « + 8 photos », quatre hors `<details>` et huit dedans, ordre conservé, `<details>` sans
    `open` ;
  - `loading="eager"` sur la première seule, `lazy` sur les autres ; `alt` = description ;
  - photo `langue: 'fr'` en page `en` : `lang="fr"` sur son `li` ; langue égale : aucun `lang` ;
  - `en` : nom de la rangée et libellés anglais.
- [ ] **Étape 2** : implémenter. Style :
  - sous `md` : `__rangee` flex, `overflow-x: auto`, `scroll-snap-type: x mandatory`, `li` `flex: none` de
    `$venue-photo-mobile`, `$radius-box`, `object-fit: cover` ; `__autres` flex de même écart, et
    `li.__suite:has(details[open])` prend sa largeur naturelle : la rangée se prolonge ; contour de focus intérieur ;
    aucun débordement de la page (`min-width: 0`) ;
  - à partir de `md` : grille `2fr 1fr 1fr`, `grid-auto-rows: $venue-gallery-row`, écart `sp(2)`, première photo sur
    deux rangées ; `--1` : une colonne ; `--2` : deux colonnes égales ; `--3` : les deux petites empilées, `2fr 1fr` ;
    `--4` : la dernière sur deux colonnes (aucun trou) ; `--5` : la cinquième case est `__suite` ;
  - ouvert, à partir de `md` : `li.__suite:has(details[open]) { grid-column: 1 / -1; height: auto; }`, `__autres` en
    grille de quatre colonnes de `$venue-gallery-row` ;
  - `summary` : pleine case, `$color-surface-alt`, sans marqueur, `min-height: $tap-target`, focus visible ; `__moins`
    montré seulement sous `details[open]`, `__plus` seulement fermé. Aucune animation.
- [ ] **Étape 3** : démonstration : exemples à 1, 2, 3, 4 et 12 photos (`imageDemo(1..3)`, adresses et déclinaisons
  suffixées `?n=<i>` pour les distinguer), une description non traduite. E2E :
  - `verifierDemo` ;
  - aucune requête des photos 5 à 12 avant ouverture ; après clic sur « + 8 photos », les douze sont visibles (ou
    atteignables par défilement sous 768 px) ;
  - clavier : tabulation jusqu'à `summary`, Entrée ouvre, Entrée referme ; sous 768 px, rangée focalisée puis flèche
    droite : `scrollLeft > 0` ;
  - `javaScriptEnabled: false` : même ouverture, douze images ;
  - aucun débordement de la page aux cinq largeurs, ouvert compris ; capture ouverte et fermée.
  Contrôle visuel aux cinq largeurs contre 19a et 19b ; fiche ; commit `feat(site): ajoute c-venue-gallery`.

---

### Tâche 6 : `c-venue-specs`

**Fichiers :**
- Créer : `apps/web/src/composants/VenueSpecs/{VenueSpecs.tsx,venue-specs.scss}`, `…/c-venue-specs/page.tsx`,
  `docs/composants/c-venue-specs.md`
- Test : `…/VenueSpecs/VenueSpecs.test.tsx`, `…/c-venue-specs/page.test.tsx`,
  `apps/web/e2e/tests/demo/c-venue-specs.spec.ts`

**Interfaces :**
- Consomme : `FicheLieu` (dont `tournois.nombre`), textes `specs`, `equipements`, `formaterNombre`.
- Produit : `export function aDesCaracteristiques(lieu: FicheLieu): boolean;`
  `export function VenueSpecs(p: { lieu: FicheLieu; langue: Langue }): ReactNode;`

Balisage : `<dl className="c-venue-specs">`, une `<div className="c-venue-specs__ligne"><dt><dd>` par ligne remplie, dans
l'ordre : capacité (`specs.personnes`), postes (`24 · 16 PS5, 8 PC` ; nombre seul ou détail seul si l'autre manque),
équipement (libellés joints par `, ` dans l'ordre reçu, puis ` · ` et la précision), connexion, accessibilité, horaires,
tournois accueillis (nombre). Les textes saisis (`detail_postes`, `precision_equipements`, `connexion`,
`accessibilite`, `horaires`) sont chacun dans un élément portant `lang={lieu.langue}` si `lieu.langue !== langue`.

- [ ] **Étape 1** : tests, vus en échec (fabrique `fiche(partiel)`, ajoutée à `donnees.ts`) :
  - tout rempli : sept lignes dans l'ordre ; rien (`null`, `''`, `[]`, `tournois.nombre: 0`) : `''` et
    `aDesCaracteristiques` faux ;
  - chaque ligne seule : une seule `div`, `aDesCaracteristiques` vrai ;
  - `capacite: 0`, `postes: 0` : lignes absentes ; postes sans détail, détail sans postes : aucun « · » orphelin ;
  - précision seule (équipements vides) : ligne « Équipement » avec le seul texte ; clé d'équipement inconnue ignorée,
    et pas de ligne vide si elle est seule ;
  - page `en`, `lieu.langue: 'fr'` : `lang="fr"` sur les cinq textes, jamais sur les libellés ni sur les équipements
    traduits ; `lieu.langue: 'en'` : aucun `lang`.
- [ ] **Étape 2** : implémenter. Sous `md` : libellé (`$color-ink-3`, `type(meta)`) au-dessus de la valeur
  (`$weight-medium`), trait `$color-line` au-dessus de chaque ligne (19b). À partir de `md` : grille
  `$venue-spec-label-width minmax(0, 1fr)`, une ligne sur deux sur `$color-surface-alt` (19a), contraste du libellé
  `$color-ink-2`. `font-variant-numeric: tabular-nums`, `overflow-wrap: anywhere`.
- [ ] **Étape 3** : démonstration (complète ; deux lignes seulement ; textes de 160 caractères ; non traduite). E2E :
  `verifierDemo`, aucun débordement, libellé à gauche de la valeur à 768 px et plus, au-dessus en dessous. Contrôle
  visuel aux cinq largeurs contre 19a et 19b ; fiche ; commit `feat(site): ajoute c-venue-specs`.

---

### Tâche 7 : `c-venue-contact`

**Fichiers :**
- Créer : `apps/web/src/composants/VenueContact/{VenueContact.tsx,venue-contact.scss}`, `…/c-venue-contact/page.tsx`,
  `docs/composants/c-venue-contact.md`
- Test : `…/VenueContact/VenueContact.test.tsx`, `…/c-venue-contact/page.test.tsx`,
  `apps/web/e2e/tests/demo/c-venue-contact.spec.ts`

**Interfaces :**
- Consomme : `Responsable`.
- Produit : `export function VenueContact(p: { responsable: NonNullable<FicheLieu['responsable']>; langue: Langue }): ReactNode;`
  (`langue` fait partie du contrat ; la documentation dit qu'aucun texte n'en dépend aujourd'hui).

Balisage : `<address className="c-venue-contact">` : nom (`p`), `a href="tel:…"` (chiffres et `+` seuls dans l'adresse,
texte tel quel), `a href="mailto:…"` ; chaque champ vide est omis ; les trois vides : `null`.

- [ ] **Étape 1** : tests, vus en échec : trois champs ; chacun seul ; les trois vides → `''` ;
  `'+229 01 00 00 00 00'` → `href="tel:+2290100000000"` ; courriel en `mailto:` exact.
- [ ] **Étape 2** : implémenter : `font-style: normal`, cadre `$color-line` `$radius-box` (19a), liens en bloc
  `min-height: $tap-target`, `overflow-wrap: anywhere`.
- [ ] **Étape 3** : démonstration fictive (complet, téléphone seul, courriel très long). E2E : `verifierDemo`, liens
  ≥ 44 px, aucun débordement, présents sans JavaScript. Contrôle visuel aux cinq largeurs contre 19a ; fiche ; commit
  `feat(site): ajoute c-venue-contact`.

---

### Tâche 8 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src/api apps/web/src/i18n apps/web/src/styles apps/web/src/composants/VenueDirectory apps/web/src/composants/VenueHeader apps/web/src/composants/VenueGallery apps/web/src/composants/VenueSpecs apps/web/src/composants/VenueContact apps/web/src/app/[langue]/(demo)/demo/composants"`
- [ ] `make coverage-diff BASE=feature/lieux-communautes` : 100 % du code modifié.
- [ ] `make check-generated` et `make migrations-check` : sans objet, les lancer quand même.
- [ ] `make e2e-fixtures` puis, avec le jeton e2e du superviseur, `make e2e ARGS="tests/demo/<fichier>"` pour les cinq
  `c-venue-*.spec.ts`. Suite complète : CI de la PR.
- [ ] Contrôle visuel : captures de `apps/web/e2e/resultats/captures/` relues à 375, 768, 1024, 1440 et 1920 px, fr et
  en.
- [ ] `make poids` : aucune page livrée ; le lancer quand même, plafonds inchangés.
- [ ] Périmètre :
  `make devteam-perimetre LOT=8-lieux-composants PLAN=docs/superpowers/plans/lieux-communautes/8-lieux-composants.md BASE=origin/feature/lieux-communautes` ;
  attendu : « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée, jamais le plan modifié pour la faire
  disparaître).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.

## Points de revue

1. Types et signatures du § 17 inchangés ; aucun fichier hors lot, aucun composant existant modifié.
2. Aucun `'use client'` ; photos, « + N photos », « Itinéraire » et contacts fonctionnent sans JavaScript.
3. « Itinéraire » : destination encodée, avec et sans coordonnées ; aucune requête vers Google avant le clic ;
   coordonnées jamais affichées.
4. 3G : une seule image prioritaire ; aucune photo cachée demandée.
5. Aucune donnée absente ne laisse de séparateur, de case vide, de ligne muette ni de conteneur orphelin, de 1 à 12
   photos.
6. `lang` sur tout texte saisi servi en français en page anglaise, et là seulement ; aucun texte d'interface hors
   `lieux.*` et `annuaires.*`.
7. Aucun titre de bloc dans les composants ; aucun débordement avec des noms de 80 caractères ; aucune valeur de style
   hors tokens.

Pour toute UI : un test e2e **et** un contrôle visuel à 375, 768, 1024, 1440 et 1920 px.
