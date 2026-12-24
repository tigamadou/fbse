# Lot 8 — Présentation de la fédération — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : livrer la page `/federation` (en-tête au sigle, mission, dates clés, chiffres, affiliation, tutelle,
implantation, liens), les composants `c-timeline` et `c-departements` (liste et carte), et les contours des départements.

**Architecture** : page serveur qui lit `GET /api/v1/federation` par `src/api/presentation.ts`. Textes de fond dans le
dictionnaire `federation` ; dates, chiffres et ligues viennent de l'API. API injoignable : 200, textes et liens, sans les
listes. Contours produits une fois depuis Natural Earth et versionnés en tracés SVG dans le composant.

**Stack** : Next.js 16 (App Router), React 19, TypeScript, openapi-fetch, SCSS natif, Vitest, Playwright, axe.

**Spec** : `docs/superpowers/specs/2026-12-24-2b-federation.md`, § 4, 5, 11, 13 et 16 (« Organisation du travail » ;
elle fait autorité). Plan de la mission `federation`, lot 8-presentation, sur 15 lots.

## Exécution

- **Mission** : `federation` · **Issue** : à créer
- **Branche** : `feature/federation-8-presentation` · **Base** : `feature/federation` · **Profil** : complet
- **Dépendances** : `2-outils-web` et `3-institution-api` fusionnés dans la base.
- **Accord requis** : le téléchargement des contours (tâche 3) est une action à risque, autorisée par le porteur au
  lancement. Sans accord écrit dans l'issue : faire les tâches 1 et 2, puis passer l'issue `etat:bloque`.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- Un commit par tâche autorisé sur la branche du lot : Conventional Commits en français, une ligne, sans numéro
  d'issue, sans trailer, jamais de co-auteur IA. Jamais de `--force` ni de `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 4 (e2e de la tâche 2 à faire)

- [x] **Tâche 1** Lecture de la présentation dans l'API · `feature/federation-8-presentation`
- [ ] **Tâche 2** `c-timeline`
- [x] **Tâche 3** Contours des départements
- [ ] **Tâche 4** `c-departements`
- [ ] **Tâche 5** Page `/federation`
- [ ] **Tâche 6** Tests navigateur de la page et poids
- [ ] **Tâche 7** Vérification du lot

> Reprise : (vide)

## Fichiers du lot (exclusifs)

- `apps/web/src/app/[langue]/(site)/federation/*` [nouveau] (racine seule ; `bureau/` et `textes/` sont aux lots 9 et 10)
- `apps/web/src/api/presentation*.ts` [nouveau]
- `apps/web/src/i18n/dictionnaires/federation.*` [nouveau]
- `apps/web/e2e/tests/federation.spec.ts` [nouveau]
- `apps/web/poids/federation.json` [nouveau]
- `design/img/CREDITS.md`
- `apps/web/src/composants/Timeline/**` [nouveau]
- `apps/web/src/composants/Departements/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-timeline/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-departements/**` [nouveau]
- `apps/web/e2e/tests/demo/c-timeline.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-departements.spec.ts` [nouveau]
- `docs/composants/c-timeline.md` [nouveau]
- `docs/composants/c-departements.md` [nouveau]
- `docs/superpowers/plans/federation/8-presentation.md` (ce plan : Avancement)

## Fichiers en lecture seule

Tout le reste, en particulier `apps/api/**`, `apps/web/src/api/{client,schema.d}.ts`, `apps/web/src/styles/**`,
`apps/web/src/{proxy.ts,fiches/**,config/**}`, `apps/web/src/i18n/{langues,dictionnaire,formats,metadonnees}.ts`,
`apps/web/src/composants/{Breadcrumb,LangNotice,Demo}/**`, `apps/web/e2e/outils/**`, `design/source/**`, `scripts/**`.

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue** (jamais de modification de ces fichiers depuis ce
lot).

## Contraintes globales

- **Ouverture des pages** : aucun test, unitaire ou navigateur, ne suppose qu'une page est fermée dans le registre réel ; il pose
  l'état voulu et le restaure. Le lot 15 ouvre tout sans pouvoir modifier ces tests.
- Test écrit d'abord, vu en échec, puis code. 100 % du code modifié couvert, démonstrations comprises (`page.test.tsx`).
- Ni `retry`, ni attente fixe, ni mock de la base ou de l'ORM. L'API est simulée par un vrai serveur HTTP local, comme
  dans `src/api/actualites.test.ts`. Ne jamais changer le code de production pour faire passer un mauvais test.
- SCSS à côté du composant ou de la page, `@use 'abstracts' as *;`, BEM, mobile d'abord, tokens seuls, `rem()`.
- Composants serveur uniquement : aucun `'use client'` dans ce lot. Tout est lisible sans JavaScript.
- Titres en Rajdhani capitales (`display-title`), texte courant en Geist, texte au plus clair `$color-ink-3`, zone
  tactile ≥ 44 × 44 px, texte long (+30 %) sans débordement, WCAG 2.1 AA, FR / EN.
- Largeurs : 375, 768, 1024, 1440, 1920 px.
- **Tokens** : au début des tâches 2, 4 et 5, lire `_tokens.scss` (lot 2). Employer le token demandé s'il existe, sinon
  le repli, et le signaler dans le rapport ; jamais de valeur en dur.

| Usage | Token demandé au lot 2 | Repli |
|---|---|---|
| Sigle de l'en-tête de page | `$type-scale` `'sigle'` 47 / 67 px, lh 1 | `type(stat)` |
| Phrase de mission | `$type-scale` `'accroche'` 21 / 30 px, lh 1.35 | `type(chapo)` |
| Valeur d'un chiffre clair | `$type-scale` `'chiffre'` 24 / 40 px, lh 1 | `type(h3)` |
| Colonne des intertitres (desktop) | `$aside-title-width: 320px` | `sp(20) * 4` |
| Colonne des dates de la frise | `$timeline-date-width: 120px` | `sp(22) + sp(8)` |
| Pastille de la frise | `$timeline-dot: 11px` | `sp(3)` |
| Hauteur maximale de la carte | `$map-height-max: 640px` | `sp(20) * 8` |

## Points de revue

1. § 13 « API arrêtée : 200 pour la présentation » : textes et liens présents, aucune liste, aucun titre de section vide.
2. § 13 « Chaque section vide est masquée ; aucun lien vers une page absente » : les liens passent par
   `adresseDisponible` ; avant le lot 15, seul « Affiliation et tutelle » (ancre) apparaît sur le site.
3. § 5 : chiffre absent ou nul masqué ; départements affichés « n / 12 » ; la phrase compte les ligues actives.
4. § 5 : la carte est `aria-hidden`, doublée par la liste, et absente sous 1024 px.
5. § 11 : **une** mention « Available in French only » au plus, `lang="fr"` sur les seuls textes non traduits.
6. § 13 : conforme aux écrans 22a et 22b à 375 et 1440 px, § 4 compris (tout le contenu à toutes les largeurs, titres en
   Rajdhani) ; aucun débordement à 768, 1024 et 1920 px en FR et EN ; aucune erreur axe ; `make poids` vert (standard),
   plafonds inchangés ; fiche et démonstration des deux composants.
7. Contours : source et licence citées (en-tête de `contours.ts` et `CREDITS.md`) ; aucun GeoJSON ni script de
   conversion dans le dépôt.
8. § 14 : les textes institutionnels viennent de la maquette et restent à confirmer par le porteur.

---

### Tâche 1 : lecture de la présentation dans l'API

**Fichiers** (sous `apps/web/`) : créer `src/api/presentation.ts` ; test `src/api/presentation.test.ts`.

**Interfaces** :
- Consomme : `api()` de `./client` ; route `/api/v1/federation` de `schema.d.ts` (lot 3).
- Produit :

```ts
export type Presentation = paths['/api/v1/federation']['get']['responses'][200]['content']['application/json'];
export type LecturePresentation = { etat: 'ok'; presentation: Presentation } | { etat: 'indisponible' };
export function lirePresentation(langue: Langue): Promise<LecturePresentation>;
```

Modèle : `lireListe` d'`actualites.ts` (délai 3 s, cause écrite par `console.error` avec le préfixe
`Présentation indisponible : /api/v1/federation :`).

- [ ] **Étape 1** : tests, vus en échec.
  - `demande la présentation dans la langue` : un seul chemin reçu, `/api/v1/federation?langue=en`.
  - `rend la présentation` : `{ etat: 'ok', presentation }` égal au corps servi.
  - `est indisponible` (`test.each` : 500, 200 en HTML, API injoignable, aucune réponse) : `indisponible` et une ligne
    de journal qui commence par le préfixe.
  - `le schéma généré respecte le contrat` : des objets typés à la main selon le § 16 (`dates`, `chiffres`, `ligues`)
    sont affectés à `Presentation`, et l'inverse ; écart = échec de `make typecheck` → s'arrêter et le signaler.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/web/src/api/presentation.test.ts` et `make typecheck` verts ; cocher ; commit.

---

### Tâche 2 : `c-timeline`

**Fichiers** (sous `apps/web/`) :
- Créer : `src/composants/Timeline/{Timeline.tsx,timeline.scss}`,
  `src/i18n/dictionnaires/federation.{fr,en}.ts` (clés `demo.frise` d'abord),
  `src/app/[langue]/(demo)/demo/composants/c-timeline/page.tsx`, `docs/composants/c-timeline.md` (racine).
- Test : `src/composants/Timeline/Timeline.test.tsx`, `…/c-timeline/page.test.tsx`, `e2e/tests/demo/c-timeline.spec.ts`.

**Interfaces** :
- Produit (types propres au composant, sans dépendre de l'API) :

```ts
export type DateCle = { mois: string; titre: string; texte: string; langue: Langue };   // mois : AAAA-MM
export function Timeline(p: { dates: DateCle[]; langue: Langue }): ReactNode;          // null si dates vide
```

Rendu : `<ol role="list" className="c-timeline">`, dans l'ordre reçu (l'API trie). Chaque `li.c-timeline__etape` :
`<time dateTime={mois}>` (`formaterMois` de `@/i18n/formats`, lot 2 ;
`text-transform: capitalize` en CSS), pastille et trait `aria-hidden`, `<h3>` titre, `<p>` texte. Si
`date.langue !== langue`, `lang={date.langue}` sur le titre et le texte seuls, jamais sur la date. La dernière étape
porte `c-timeline__etape--derniere` : pastille pleine `$color-ink`, pas de trait sous elle ; les autres : contour 2 px
`$color-ink`, fond blanc, trait 1 px `$color-line-strong`. Mobile : pastille, puis date au-dessus du titre ; dès `md` :
colonnes date | pastille | texte, écart `sp(5)`.

- [ ] **Étape 1** : tests, vus en échec.
  - `ne rend rien sans date` : chaîne vide.
  - `écrit le mois dans la langue` : `2024-05` → `<time dateTime="2024-05">mai 2024</time>` ; en `en`, `May 2024`.
  - `garde l'ordre reçu et marque la seule dernière` : trois titres dans l'ordre ; une seule classe `--derniere`, sur le
    dernier `li`.
  - `marque le seul texte non traduit` : page `en`, une date `fr` et une `en` : `lang="fr"` sur le titre et le texte de la
    première, sur rien d'autre.
  - Démonstration : titre en FR et EN ; exemples « six dates », « une seule date », « titre long » ; métadonnées non
    indexées ; langue inconnue 404 (modèle : `c-stat-tile/page.test.tsx`).
  - e2e : `verifierDemo(page, info, 'c-timeline')` ; `la date est à gauche du texte dès 768 px, au-dessus sinon`
    (comparaison des `boundingBox`).
- [ ] **Étape 2** : implémenter, puis la fiche (modèle : `docs/composants/c-stat-tile.md`).
- [ ] **Étape 3** : tests ciblés, puis `make up` et `make e2e ARGS="tests/demo/c-timeline.spec.ts"` ; cocher ; commit.

---

### Tâche 3 : contours des départements

**Fichiers** (sous `apps/web/`) : créer `src/composants/Departements/contours.ts` (produit par le script) ; test
`src/composants/Departements/contours.test.ts` ; modifier `design/img/CREDITS.md`.

**Interfaces** — produit :

```ts
export const CADRE: { largeur: number; hauteur: 1000 };                       // viewBox "0 0 <largeur> 1000"
export const CONTOURS: { cle: CleDepartement; nom: string; trace: string }[]; // 12, ordre alphabétique français
export type CleDepartement = 'alibori' | 'atacora' | 'atlantique' | 'borgou' | 'collines' | 'couffo' | 'donga'
  | 'littoral' | 'mono' | 'oueme' | 'plateau' | 'zou';
```

- [ ] **Étape 1** : tests, vus en échec (module absent).
  - `douze départements, dans l'ordre` : les douze clés ci-dessus ; `nom` : Alibori, Atacora, Atlantique, Borgou,
    Collines, Couffo, Donga, Littoral, Mono, Ouémé, Plateau, Zou.
  - `chaque tracé est fermé et dans le cadre` : `trace` respecte `^(M[\d ,]+(L[\d ,]+)*Z)+$` (entiers), chaque point dans
    `[0, largeur] × [0, 1000]`, au moins un anneau de trois points.
  - `le nord est en haut` : ordonnée moyenne d'`alibori` < celle de `littoral`.
  - `reste léger` : somme des longueurs de `trace` ≤ 8 192 caractères.
- [ ] **Étape 2** : vérifier l'accord dans l'issue, puis télécharger dans un dossier temporaire neuf **hors du dépôt**
  (`D=<dossier temporaire>/8-presentation-ne`).
  - Adresse exacte (étiquette figée `v5.1.2`, domaine public) :
    `https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_10m_admin_1_states_provinces.geojson`
  - Taille attendue : **40 726 851 octets** (environ 39 Mio, monde entier). Empreinte Git attendue :
    `4a8438f98ac7dfec7dc1739b1eaf91398ad33f22`.

```bash
docker run --rm -v "$D/source:/sortie" node:24-trixie-slim node -e "fetch(process.argv[1]).then(async (r) => {
  if (!r.ok) process.exit(1);
  require('node:fs').writeFileSync('/sortie/admin1.geojson', Buffer.from(await r.arrayBuffer()));
})" <adresse>
git hash-object "$D/source/admin1.geojson"
```

  Empreinte différente → ne rien convertir, s'arrêter et le signaler.
- [ ] **Étape 3** : écrire `$D/script/contours.mjs` (Node seul, aucune dépendance), qui lit le fichier passé en argument
  et écrit `contours.ts` sur sa sortie :
  1. Entités dont `properties.adm0_a3 === 'BEN'` (noms de champs à vérifier dans le fichier). Il en faut **douze**, sinon
     échec. Clé : `properties.name` sans accents, en minuscules, avec `atakora` → `atacora` et `kouffo` → `couffo` ; nom
     inconnu ou clé en double → échec.
  2. Projection : `x = lon × cos(latitude moyenne)`, `y = -lat`, puis mise à l'échelle pour une hauteur de 1000.
  3. Simplification Douglas-Peucker, tolérance **1,5 unité**, sans trou entre voisins : découper chaque anneau en arcs
     aux points où change l'ensemble des départements qui partagent le sommet, simplifier chaque arc dans un sens
     canonique (même résultat pour les deux voisins), puis recoller. Littoral garde au moins trois points.
  4. Arrondi à l'entier, doublons consécutifs retirés. En-tête du fichier produit : source, version, adresse, licence
     (domaine public), tolérance, date. Aucune mention de chemin local.

```bash
docker run --rm --network none -v "$D/source:/source:ro" -v "$D/script:/script:ro" node:24-trixie-slim \
  node /script/contours.mjs /source/admin1.geojson > apps/web/src/composants/Departements/contours.ts
make format
```

  Poids visé : `contours.ts` sous 10 Ko, soit moins de 4 Ko compressés dans la page. Au-dessus de la limite du test :
  augmenter la tolérance (2,5 au plus) et le signaler. Le script et le GeoJSON **ne sont pas commités**.
- [ ] **Étape 4** : ajouter à `CREDITS.md` une section « Contours des départements » : Natural Earth 1:10m, Admin 1
  (v5.1.2), https://www.naturalearthdata.com, domaine public, simplifiés ; fichier concerné. La licence n'exige aucun
  crédit sur la page.
- [ ] **Étape 5** : `make test-cible T=apps/web/src/composants/Departements` vert ; cocher ; commit.

---

### Tâche 4 : `c-departements`

**Fichiers** (sous `apps/web/`) :
- Créer : `src/composants/Departements/{Departements.tsx,departements.scss}`,
  `src/app/[langue]/(demo)/demo/composants/c-departements/page.tsx`, `docs/composants/c-departements.md` (racine).
- Modifier : `src/i18n/dictionnaires/federation.{fr,en}.ts` (`departements`, `demo.departements`).
- Test : `src/composants/Departements/Departements.test.tsx`, `…/c-departements/page.test.tsx`,
  `e2e/tests/demo/c-departements.spec.ts`.

**Interfaces** :
- Consomme : `CONTOURS`, `CADRE` (tâche 3).
- Produit :

```ts
export type LigueDepartement = { departement: string; etat: 'active' | 'en-creation' };
export function cleDepartement(nom: string): CleDepartement | undefined;          // nom ou code, accents et casse ignorés
export function Departements(p: { ligues: LigueDepartement[]; langue: Langue }): ReactNode;  // null si ligues vide
```

Le plan du lot 3 sert le **nom** (« Ouémé ») ; le § 16 dit seulement `string` : `cleDepartement` accepte aussi le code
`oueme`, et les deux graphies Atacora / Atakora, Couffo / Kouffo.

Rendu dans `div.c-departements` :
- `ul[role=list].c-departements__liste` : **douze** lignes dans l'ordre de `CONTOURS` : nom, puis état en toutes lettres
  avec pastille `aria-hidden` : « Ligue active » (`$color-ink`), « En création » (`$color-line-strong`), « Sans ligue »
  (département absent de `ligues`, texte `$color-ink-3`). Anglais : « Active league », « Being set up », « No league ».
  Une colonne, deux dès `md` ; filet `$color-line` entre les lignes.
- `svg.c-departements__carte` : `aria-hidden="true"`, `focusable="false"`, `viewBox` de `CADRE`, un `path` par
  département avec `data-departement`, classe `is-active` pour les seules ligues actives (`fill: $color-ink`), les autres
  `$color-line` ; trait `$color-surface`. `display: none` sous `lg` ; dès `lg`, à droite de la liste (deux colonnes
  égales, écart `sp(12)`), hauteur maximale `$map-height-max`.

- [ ] **Étape 1** : tests, vus en échec.
  - `ne rend rien sans ligue`.
  - `liste les douze départements avec leur état` : 12 `li` ; « Alibori » active, « Atacora » en création, « Zou » sans
    ligue, avec les libellés exacts en FR puis en EN.
  - `reconnaît nom et code` (`test.each`) : `Ouémé`, `oueme`, `Atakora`, `kouffo` ; `Lagos` → `undefined`.
  - `ne noircit que les ligues actives` : `is-active` sur les seuls `path` des ligues `active`.
  - `la carte est décorative` : le `svg` porte `aria-hidden="true"` et ne contient aucun texte ni `title`.
  - Démonstration : exemples « neuf actives et trois en création » et « trois ligues seulement » ; métadonnées, 404.
  - e2e : `verifierDemo(page, info, 'c-departements')` ; `carte visible dès 1024 px, masquée sinon` ; la liste garde
    ses 12 lignes à toutes les largeurs.
- [ ] **Étape 2** : implémenter, puis la fiche.
- [ ] **Étape 3** : tests ciblés et `make e2e ARGS="tests/demo/c-departements.spec.ts"` ; contrôle visuel : douze formes
  sans trou visible, Littoral distinct ; cocher ; commit.

---

### Tâche 5 : page `/federation`

**Fichiers** (sous `apps/web/`) : créer `src/app/[langue]/(site)/federation/{page.tsx,federation.scss}` ; modifier
`src/i18n/dictionnaires/federation.{fr,en}.ts` ; test `src/app/[langue]/(site)/federation/page.test.tsx`.

**Interfaces** : consomme `lirePresentation`, `Timeline`, `Departements`, `cleDepartement`, `LangNotice`, `Breadcrumb`,
`adresseDisponible`, `formaterNombre`, `metadonnees` (chemin `/federation`, indexable même en panne, sans appel à
l'API). `export const dynamic = 'force-dynamic'`, comme l'accueil.

**Structure** (`main.p-federation`, mêmes ordre et contenu à toutes les largeurs, chaque bloc dans `.l-container`) :
1. Fil d'Ariane « Accueil / La Fédération ».
2. En-tête centré, filet dessous : « FBSE » (`p`, Rajdhani 700, **une seule fois** dans la page), `h1`, sous-titre.
3. `section` mission : `h2`, phrase de mission, paragraphe, `figure` > `blockquote` (filet gauche 2 px) + `figcaption`.
4. `section` dates : `h2`, `Timeline`. Masquée si `dates` vide ou API en panne.
5. `section` chiffres (fond `$color-surface-alt`) : `dl`, ordre `joueurs, teams, tournois, departements, lieux` ; valeur
   nulle ou absente omise ; `departements` écrit « 9 / 12 » ; section masquée sans aucune valeur. 2 colonnes, 5 dès `lg`
   avec filet gauche. `h2` en `u-sr-only` « La fédération en chiffres ».
6. `section#affiliation` : deux encadrés (`h2`, noms écrits dans des cases `$radius-box`, texte) ; côte à côte dès `md`.
7. `section` implantation : `h2`, phrase, `Departements`. Masquée si `ligues` vide.
8. `nav` « Dans cette rubrique » : liens en lignes d'au moins 52 px (`sp(12) + sp(1)`) avec « → » `aria-hidden`, dans
   l'ordre `bureau`, `textes`, « Affiliation et tutelle » (`#affiliation`, toujours là), `selections`, `partenaires`,
   `contact` ; une page sans `adresseDisponible` est omise.

Dès `lg`, les blocs 3 et 4 : colonne d'intertitre `$aside-title-width`, écart `sp(16)`, texte limité à
`$reading-width`. Intertitres en `display-title(h3)`, mission en Geist 500.

Si au moins une date a `langue !== langue de la page` : **un seul** `<LangNotice langue={langue} langueServie="fr" />`
en tête de la section des dates (les `lang` sont posés par `Timeline`).

**Textes français** (`federation.fr.ts`, repris de la maquette ; l'anglais est rédigé par l'agent) :

| Clé | Valeur |
|---|---|
| `titre` | Fédération Béninoise des Sports Électroniques |
| `sousTitre` (début masqué sous `md`) | « Instance nationale de l'esport · » puis « fondée en 2024 · Cotonou » |
| `mission.titre` | Mission et objet |
| `mission.phrase` | Organiser, réglementer et développer la pratique compétitive des jeux vidéo au Bénin, dans un cadre sûr, gratuit et ouvert à tous. |
| `mission.texte` | La FBSE délivre le label officiel des compétitions, tient la base nationale des joueurs, teams et lieux, établit les classements nationaux et compose les sélections qui représentent le pays à l'étranger. Elle veille à la protection des joueurs mineurs et à l'intégrité des compétitions. |
| `mission.citation` | « L'esport béninois existait déjà dans chaque cybercafé. Notre rôle est de lui donner une mémoire, des règles et un horizon international. » |
| `mission.auteur` | Président de la FBSE, Assemblée générale constitutive |
| `dates` | Histoire et dates clés |
| `chiffres.libelles` | joueurs référencés, teams, tournois organisés, départements, lieux partenaires |
| `affiliation.titre`, `.noms` | Affiliation internationale ; « IESF », « Confédération africaine » |
| `affiliation.texte` | Membre de l'International Esports Federation et de la confédération africaine, la FBSE inscrit les sélections béninoises aux compétitions continentales et mondiales. |
| `tutelle.titre`, `.nom` | Tutelle ministérielle ; Ministère des Sports et de l'Engagement citoyen |
| `tutelle.texte` | Fédération sportive nationale placée sous la tutelle du Ministère des Sports et de l'Engagement citoyen, qui agrée ses statuts et soutient ses compétitions officielles. |
| `implantation.titre` | Implantation |
| `liens` | Bureau et organisation, Textes officiels, Affiliation et tutelle, Équipes nationales, Partenaires, Contact |

`implantation.phrase(couverts, actives)`, où `couverts` = départements reconnus parmi les ligues :
- début : 12 → « Présente dans les 12 départements » ; 1 → « Présente dans 1 département sur 12 » ; sinon « Présente dans
  n départements sur 12 » ;
- fin : 0 active → « . » ; 1 → « , dont 1 doté d'une ligue départementale active. » ; sinon « , dont n dotés d'une ligue
  départementale active. ».

- [ ] **Étape 1** : tests, vus en échec (faux serveur HTTP, `SITE_URL`, modèle : `actualites/page.test.tsx`).
  - `rend les textes et les sections en FR et EN` : un seul `h1`, un seul « FBSE » hors `h1`, dates, chiffres,
    `section#affiliation`, implantation.
  - `API injoignable : textes sans listes` : rendu réussi avec `h1`, mission et affiliation ; ni `c-timeline`, ni `dl`,
    ni `c-departements`, ni intertitre de dates ou d'implantation ; aucune balise `noindex`.
  - `masque chaque section vide` : `dates`, `chiffres`, `ligues` vides une à une (`test.each`).
  - `masque un chiffre nul ou absent et écrit les départements sur douze` : `teams: 0`, `lieux` absent,
    `departements: 9` → « 9 / 12 » ; `4812` → « 4 812 » (espace insécable) puis « 4,812 » en `en`.
  - `compte les ligues` (`test.each`) : 12/9, 12/12, 3/1, 1/0 → phrases exactes ci-dessus.
  - `une seule mention de non-traduction` : deux dates `fr` sur `/en` → une occurrence de `c-lang-notice` ; aucune en
    `fr`, aucune sur `/en` si tout est traduit.
  - `ne lie que les pages disponibles` : registre tel quel → seul `#affiliation` ; en passant les cinq pages à
    `disponible = true` (restaurées dans `afterEach`) → six liens dans l'ordre, préfixés `/en` en anglais.
  - `métadonnées` : titre, canonique `https://fbse.bj/federation`, `hreflang`, aucun appel à l'API.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/app/[langue]/(site)/federation"`, `make typecheck`, `make lint`
  verts ; cocher ; commit.

---

### Tâche 6 : tests navigateur de la page et poids

**Fichiers** (sous `apps/web/`) : créer `e2e/tests/federation.spec.ts`, `poids/federation.json`
(`{ "chemin": "/federation", "type": "standard" }`).

**Interfaces** : consomme `verifierAccessibilite` ; données de `make e2e-fixtures` (ne figer ni total ni titre de date).

- [ ] **Étape 1** : tests.
  - `/federation et /en/federation : 200, accessible, sans débordement` : `lang`, axe, débordement 0, capture pleine page
    `resultats/captures/federation-<langue>-<largeur>.png`.
  - `mise en page` : au moins une étape de frise, 12 départements ; carte visible et à droite de la liste dès 1024 px,
    masquée sinon ; conteneur ≤ 1440 px ; 5 chiffres sur une ligne dès 1024 px, sur 3 lignes sinon.
  - `la phrase compte les ligues actives` : le nombre écrit égale le nombre de `path.is-active` et de lignes « Ligue
    active ».
  - `sans JavaScript` (`javaScriptEnabled: false`) : mission, frise, liste et lien d'ancre présents.
  - `l'ancre mène à l'affiliation` : clic sur « Affiliation et tutelle » → `#affiliation` dans la fenêtre ; zone tactile
    du lien ≥ 44 px (`zonesTropPetites`).
- [ ] **Étape 2** : `make e2e-fixtures`, puis `make e2e ARGS="tests/federation.spec.ts"` ; comparer les captures 375 et
  1440 aux écrans 22b et 22a (`design/screens/L4-federation/Federation.jpg`, `design/source/Federation.dc.html`),
  écarts du § 4 admis ; corriger dans les fichiers du lot.
- [ ] **Étape 3** : `make poids` vert, plafonds inchangés ; cocher ; commit.

---

### Tâche 7 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] Tests ciblés du lot : `make test-cible T="apps/web/src/api/presentation.test.ts apps/web/src/composants/Timeline
  apps/web/src/composants/Departements apps/web/src/app/[langue]/(site)/federation
  apps/web/src/app/[langue]/(demo)/demo/composants/c-timeline
  apps/web/src/app/[langue]/(demo)/demo/composants/c-departements"`.
- [ ] `make coverage-diff BASE=feature/federation` : 100 % du code modifié.
- [ ] `make check-generated` et `make migrations-check` (sans objet attendu : aucun changement d'API).
- [ ] e2e du lot (`make e2e-fixtures`, puis `make e2e`), avec le jeton e2e du superviseur.
- [ ] `git status` : ni GeoJSON, ni script de conversion dans le dépôt.
- [ ] Périmètre : `make devteam-perimetre LOT=8-presentation PLAN=docs/superpowers/plans/federation/8-presentation.md
  BASE=origin/feature/federation` ; attendu : « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée,
  jamais le plan modifié pour la faire disparaître).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler (tokens
  en repli compris).
