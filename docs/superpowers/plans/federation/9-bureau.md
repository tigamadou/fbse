# Lot 9 — Bureau et organisation — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : livrer la page `/federation/bureau` (organigramme, bureau exécutif, commissions, ligues
départementales) et les composants `c-org-chart` et `c-member-card`.

**Architecture** : page serveur qui lit `GET /api/v1/federation/bureau` par `src/api/bureau.ts`. Les deux composants
sont des composants serveur sans JavaScript. Commissions et ligues sont du balisage de la page. L'organigramme est une
liste imbriquée ; ses traits sont des pseudo-éléments CSS.

**Stack** : Next.js 16 (App Router), React 19, TypeScript, openapi-fetch, SCSS natif, Vitest, Playwright, axe.

**Spec** : `docs/superpowers/specs/2026-12-24-2b-federation.md`, § 4, 6, 11, 13 et 16 (« Organisation du travail » ;
elle fait autorité). Plan de la mission `federation`, lot 9-bureau, sur 15 lots.

## Exécution

- **Mission** : `federation` · **Issue** : à créer
- **Branche** : `feature/federation-9-bureau` · **Base** : `feature/federation` · **Profil** : complet
- **Dépendances** : `2-outils-web` et `3-institution-api` fusionnés dans la base.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- Un commit par tâche autorisé sur la branche du lot : Conventional Commits en français, une ligne, sans numéro
  d'issue, sans trailer, jamais de co-auteur IA. Jamais de `--force` ni de `--no-verify`.

## Avancement

Statut : en revue · Prochaine tâche : 6 (e2e complet seul)

- [x] **Tâche 1** Lecture du bureau dans l'API · `feature/federation-9-bureau`
- [x] **Tâche 2** Textes et `c-member-card`
- [x] **Tâche 3** `c-org-chart`
- [x] **Tâche 4** Page `/federation/bureau`
- [x] **Tâche 5** Tests navigateur de la page et poids
- [ ] **Tâche 6** Vérification du lot

> Reprise : tâche 6, tout est vert sauf `make e2e` complet, non lancé (jeton e2e tenu par une autre issue). Prochaine
> étape : avec le jeton, `make e2e-fixtures` puis `make e2e`, et cocher.

## Fichiers du lot (exclusifs)

- `apps/web/src/app/[langue]/(site)/federation/bureau/**` [nouveau] (la racine `federation/` est au lot 8)
- `apps/web/src/api/bureau*.ts` [nouveau]
- `apps/web/src/i18n/dictionnaires/bureau.*` [nouveau]
- `apps/web/e2e/tests/bureau.spec.ts` [nouveau]
- `apps/web/poids/bureau.json` [nouveau]
- `apps/web/src/composants/OrgChart/**` [nouveau]
- `apps/web/src/composants/MemberCard/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-org-chart/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-member-card/**` [nouveau]
- `apps/web/e2e/tests/demo/c-org-chart.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-member-card.spec.ts` [nouveau]
- `docs/composants/c-org-chart.md` [nouveau]
- `docs/composants/c-member-card.md` [nouveau]
- `docs/superpowers/plans/federation/9-bureau.md` (ce plan : Avancement)

## Fichiers en lecture seule

Tout le reste, en particulier : `apps/web/src/composants/{Breadcrumb,Photo,ErrorState,LangNotice,Demo}/**`,
`apps/web/src/api/{client,images,schema.d}.ts`, `apps/web/src/{styles/**,proxy.ts,fiches/**,config/**}`,
`apps/web/src/i18n/{langues,dictionnaire,metadonnees}.ts`, `apps/api/**`, `apps/web/e2e/outils/**`,
`apps/web/public/demo/**`, `scripts/**`.

Besoin d'y toucher (token manquant compris) → **s'arrêter et le signaler dans l'issue**.

## Contraintes globales

- **Ouverture des pages** : aucun test, unitaire ou navigateur, ne suppose qu'une page est fermée dans le registre réel ; il pose
  l'état voulu et le restaure. Le lot 15 ouvre tout sans pouvoir modifier ces tests.
- Test écrit d'abord, vu en échec, puis code. 100 % du code modifié couvert, démonstrations comprises.
- Ni `retry`, ni attente fixe, ni mock de la base ou de l'ORM. L'API est simulée par un vrai serveur HTTP local, comme
  dans `src/api/liens.test.ts`. Ne jamais changer le code de production pour faire passer un mauvais test.
- SCSS à côté du composant ou de la page, `@use 'abstracts' as *;`, BEM, mobile d'abord, tokens seuls, `rem()`.
- Titres en `display-title` (Rajdhani capitales) ; texte courant en Geist. Texte au plus clair `$color-ink-3` (le
  `#8A8A8A` de la maquette devient `$color-ink-3`).
- Texte +30 % en anglais : passe à la ligne, jamais de débordement (`overflow-wrap: anywhere` sur la page et les nœuds).
- WCAG 2.1 AA, FR / EN, tout le contenu lisible sans JavaScript. Largeurs : 375, 768, 1024, 1440, 1920 px.
- Aucune donnée réelle dans les démonstrations et les tests : « Prénom Nom ».
- **Tokens attendus du lot 2** : `$orgchart-width: 1000px` et `$portrait-width` (map `base` 64px, `md` 120px). Les noms réels sont ceux de
  `_tokens.scss` à la fusion du lot 2 ; s'ils manquent sous tout nom, s'arrêter et le signaler.

## Points de revue

1. § 13 : conforme aux écrans 23a (1440) et 23b (375) de `design/source/Federation.dc.html`
   (`design/screens/L4-federation/Federation.jpg`), § 4 compris ; aucun débordement à 768, 1024 et 1920 px, FR et EN.
2. § 4 : **tout** le contenu à toutes les largeurs, y compris les commissions et les sous-titres de l'organigramme que
   23b omet. Sous 768 px les commissions sont sous les ligues ; à partir de 768 px, l'ordre de 23a. Le nombre d'élus
   est le nombre de membres reçus.
3. § 6 : organigramme en liste imbriquée, traits absents de l'arbre d'accessibilité ; section vide masquée,
   l'organigramme n'affiche que ce qui existe.
4. § 11 : « Available in French only » une seule fois par page, `lang="fr"` sur chaque texte concerné ; API en panne :
   503 rendu par le proxy (lot 2), la page ne traite que la panne survenue après ce contrôle.
5. § 13 : `make poids` vert (type standard), aucune erreur axe aux cinq largeurs, fiche et démonstration de chaque
   composant. Aucun lien vers une page absente.
6. Écarts admis à la maquette : mention visible « En création » devant un correspondant (la couleur seule ne suffit
   pas, WCAG 1.4.1).

---

### Tâche 1 : lecture du bureau dans l'API

**Fichiers** (sous `apps/web/`) : créer `src/api/bureau.ts` ; test `src/api/bureau.test.ts`.

**Interfaces** :
- Consomme : `api()` de `./client` ; route `/api/v1/federation/bureau` de `schema.d.ts` (lot 3). Modèle :
  `src/api/actualites.ts`.
- Produit :

```ts
export type Bureau = paths['/api/v1/federation/bureau']['get']['responses'][200]['content']['application/json'];
export type LectureBureau = { etat: 'ok'; bureau: Bureau } | { etat: 'indisponible' };
export function lireBureau(langue: Langue): Promise<LectureBureau>;
```

Délai `AbortSignal.timeout(3000)`. Exception, statut autre que 200 ou corps absent → `indisponible`, après
`console.error` commençant par `Bureau indisponible : /api/v1/federation/bureau :`.

Contrat attendu (§ 16), à comparer au schéma généré :

```ts
type Ligue = { departement: string; etat: 'active' | 'en-creation'; responsable: string;
  role: 'president' | 'correspondant' | '' };
type Attendu = { mandat: { debut: number; fin: number } | null;
  membres: { nom: string; fonction: string; presentation: string; langue: 'fr' | 'en'; image: Image | null }[];
  commissions: { nom: string; role: string; description: string; langue: 'fr' | 'en'; presidence: string;
    membres: number }[];
  ligues: Ligue[] };
```

`departement` est le nom affiché (« Ouémé »). Si le lot 3 sert un code, **s'arrêter et le signaler**.

- [ ] **Étape 1** : tests, vus en échec.
  - `demande le bureau dans la langue` : chemin reçu `/api/v1/federation/bureau?langue=en`.
  - `rend le bureau` ; `indisponible` pour 500, 200 en HTML, API injoignable, pas de réponse en 3 s ; la cause est
    écrite (`console.error` espionné).
  - `le schéma généré respecte le contrat` : une fonction typée qui reçoit `Bureau` et le rend comme `Attendu` (échoue à
    `make typecheck` si le schéma s'écarte). Écart → s'arrêter et le signaler, ne pas forcer le type.
- [ ] **Étape 2** : implémenter. **Étape 3** : `make test-cible T=apps/web/src/api/bureau.test.ts` et
  `make typecheck` verts ; cocher ; commit.

### Tâche 2 : textes et `c-member-card`

**Fichiers** : créer `src/i18n/dictionnaires/bureau.{fr,en}.ts` ;
`src/composants/MemberCard/{MemberCard.tsx,member-card.scss}` ; la démonstration (`page.tsx`, `textes.ts`, sur le
modèle de `c-empty-state/`) ; `docs/composants/c-member-card.md` ; tests `MemberCard.test.tsx`, `page.test.tsx`,
`e2e/tests/demo/c-member-card.spec.ts`.

**Interfaces** :
- Consomme : `Bureau` (tâche 1) ; `Photo`.
- Produit : `MemberCard(p: { membre: Bureau['membres'][number]; langue: Langue; niveau?: 2 | 3 }): ReactNode`
  (`niveau` du nom, 3 par défaut). `langue` est celle de la page.

Dictionnaire (`en` typé `Traduction<typeof fr>`) :

| Clé | Français | Anglais |
|---|---|---|
| `titre` | Bureau et organisation | Board and organisation |
| `description` | Le bureau exécutif, les commissions et les ligues départementales de la Fédération Béninoise des Sports Électroniques. | The executive board, committees and departmental leagues of the Benin Esports Federation. |
| `federation` / `filAriane` | La Fédération / Fil d'Ariane | The Federation / Breadcrumb |
| `organigramme` | Organigramme | Organisation chart |
| `souverain` / `assemblee` | Organe souverain / Assemblée générale | Supreme body / General assembly |
| `bureau` | Bureau exécutif | Executive board |
| `elus(n)` | `1 membre élu` / `n membres élus` | `1 elected member` / `n elected members` |
| `mandat(debut, fin)` | `mandat 2025–2029` (tiret demi-cadratin) | `2025–2029 term` |
| `departements(n)` | `1 département` / `n départements` | `1 department` / `n departments` |
| `commissions` / `presidence` | Commissions / Président·e : | Committees / Chair: |
| `membres(n)` | `1 membre` / `n membres` | `1 member` / `n members` |
| `ligues.titre` / `.active` | Ligues départementales / Ligue active | Departmental leagues / Active league |
| `ligues.enCreation` / `.enCreationCourt` | Ligue en création / En création | League being set up / Being set up |
| `ligues.correspondant(nom)` | `Correspondant : <nom>` | `Contact: <nom>` |
| `panne.titre` / `.explication` | Organisation indisponible / Le service ne répond pas. Réessayez dans un instant. | Organisation unavailable / The service is not responding. Try again shortly. |

Balisage : `article.c-member-card` contenant, dans cet ordre, le média (`div.c-member-card__media`) puis le texte :
fonction (`p`), nom (`h3` ou `h2`), présentation (`p`). Avec image : `<Photo image description=""
sizes="(min-width: 768px) 120px, 64px" />` (le nom voisin identifie la personne). Sans image : le média vide, fond
`$color-surface-neutral`, `aria-hidden="true"`. `lang={membre.langue}` sur fonction et présentation s'il diffère de
`langue`, jamais sur le nom. Fonction ou présentation vide : élément absent.

Styles : grille `$avatar-lg 1fr`, `gap: sp(3)` ; à partir de `md`, `$portrait-width 1fr`, `gap: sp(5)`,
`align-items: start`. Média `aspect-ratio: 4 / 5`, `$radius-media`, `overflow: hidden`, `.c-photo { height: 100% }`.
Fonction : `type(meta)`, `$weight-medium`, capitales, `$tracking-button`, `$color-ink-2`. Nom :
`display-title(titre-carte-sm)`. Présentation : `type(label)`, `$color-ink-2`. Filet et marges entre cartes : à la
page, pas au composant.

- [ ] **Étape 1** : tests, vus en échec.
  - `montre fonction, nom en h3 et présentation` ; `niveau 2 rend un h2`.
  - `avec photo, image décorative` (`alt=""`, `sizes` ci-dessus) ; `sans photo, fond neutre masqué et aucune img`.
  - `un texte non traduit porte lang="fr" sous /en, pas le nom` ; `aucun lang quand la langue est celle de la page` ;
    `présentation vide : pas de paragraphe`.
  - `page` de démonstration : FR et EN, `robots` non indexé, langue inconnue en 404. Exemples : avec photo (image de
    `demo/composants/c-photo/images.ts`, en lecture), sans photo, textes longs.
  - e2e démo : `verifierDemo` ; `la photo garde le rapport 4/5` (boîte du média, à 1 px près) ; `média de 64 px sous
    768, 120 px au-delà`.
- [ ] **Étape 2** : implémenter. **Étape 3** : `make test-cible T="apps/web/src/composants/MemberCard"` et la
  démonstration verts ; cocher ; commit.

### Tâche 3 : `c-org-chart`

**Fichiers** : créer `src/composants/OrgChart/{OrgChart.tsx,org-chart.scss}`, la démonstration,
`docs/composants/c-org-chart.md` ; tests `OrgChart.test.tsx`, `page.test.tsx`, `e2e/tests/demo/c-org-chart.spec.ts`.

**Interfaces** :
- Consomme : `Bureau` ; dictionnaire `bureau`.
- Produit :

```ts
export function OrgChart(p: { membres: number; mandat: Bureau['mandat']; commissions: Bureau['commissions'];
  departements: number; langue: Langue }): ReactNode;
```

Structure (tous les `ul` en `role="list"`) :

```text
ul.c-org-chart [aria-label=organigramme]
└ li  nœud « Organe souverain » / « Assemblée générale »           (toujours)
  └ ul └ li  nœud « n membres élus · mandat … » / « Bureau exécutif »   (si membres > 0)
       └ ul.c-org-chart__branches └ li  une par commission : nom / role
                                  └ li  « Ligues départementales » / departements(n)   (si departements > 0)
```

- `membres === 0` : pas de nœud bureau ; les branches sont directement sous l'assemblée. Ni commission ni
  département : pas de liste de branches.
- `mandat === null` : sous-titre `elus(n)` seul, sans « · ».
- Branche de commission : `lang` de la commission sur nom et rôle s'il diffère de `langue` ; rôle vide : absent.
- Plus de 4 branches : `ul` avec le modificateur `c-org-chart__branches--grille`.
- Chaque nœud est un `div.c-org-chart__noeud` de deux `span` en bloc (dans le DOM, l'ordre visuel de 23a : sur-titre
  puis nom pour l'assemblée et le bureau, nom puis détail pour les branches). Aucun titre `h*` dans le composant.

Styles (23a, 23b) : nœuds centrés, `$radius-box`, `padding: sp(3)` (assemblée et bureau à partir de `md` :
`sp(3) sp(7)`, largeur ajustée au contenu et centrée ; en mobile, pleine largeur). Assemblée : bordure `2px solid
$color-ink`. Bureau : fond `$color-ink`, texte `$color-surface`, sur-titre `$color-line-strong`. Branche : bordure
`1px solid $color-line`. Nom : `display-title(titre-carte-sm)` ; sur-titre : `type(meta)`, `$weight-medium`,
`$tracking-status`, capitales ; détail : `type(label)`, `$color-ink-2`.

Traits, en `::before` / `::after` de `content: ''` seulement, `$color-line-strong`, 1 px :
- vertical entre deux niveaux : hauteur `sp(3)` en mobile, `sp(7)` à partir de `md` ;
- branches : 2 colonnes `gap: sp(2)` en mobile et `md`, sans barre ; à partir de `lg`, sans le modificateur :
  `grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); gap: sp(4)`, `max-width: $orgchart-width`, centré, une
  tige verticale `sp(6)` au-dessus de chaque branche et une barre horizontale du centre de la première au centre de la
  dernière (chaque `li` trace son segment, gouttière comprise ; les extrêmes n'en tracent que la moitié) ;
- `--grille` à partir de `lg` : 4 colonnes, sans barre ni tige.

- [ ] **Étape 1** : tests, vus en échec.
  - `liste imbriquée : assemblée, bureau, puis commissions et ligues` (analyser le DOM rendu, vérifier la
    parenté des `li`, pas seulement l'ordre des textes).
  - `compte les élus et le mandat` ; `singulier` ; `mandat absent`.
  - `sans membre, les branches passent sous l'assemblée` ; `sans commission, les ligues seules` ; `sans rien,
    l'assemblée seule, sans liste vide`.
  - `au-delà de quatre branches, disposition en grille` ; `rôle non traduit : lang="fr"` ; `libellés anglais`.
  - `page` de démonstration : mêmes contrôles qu'à la tâche 2 ; exemples : complet (3 commissions), sans commission,
    5 commissions, noms longs.
  - e2e démo : `verifierDemo` ; à 375, `les branches sont sur deux colonnes` ; à 1024 et plus, `les quatre branches
    de l'exemple complet sont sur une ligne` (même ordonnée) ; `les traits n'ajoutent aucun nœud` : instantané ARIA
    (`ariaSnapshot`) de l'organigramme fait de listes, d'éléments et de textes seuls.
- [ ] **Étape 2** : implémenter. **Étape 3** : `make test-cible T="apps/web/src/composants/OrgChart"` vert, capture
  relue ; cocher ; commit.

### Tâche 4 : page `/federation/bureau`

**Fichiers** : créer sous `src/app/[langue]/(site)/federation/bureau/` : `page.tsx`, `bureau.scss` ; test
`page.test.tsx`.

**Interfaces** :
- Consomme : `lireBureau` ; `OrgChart`, `MemberCard` ; `Breadcrumb`, `ErrorState`, `LangNotice` ;
  `adresseDisponible`, `metadonnees`, `localiser`.
- Produit : la page, `generateMetadata`, `export const dynamic = 'force-dynamic'`.

**Comportement**
- Langue inconnue : `notFound()`. `<main class="p-bureau">` et `.l-container`.
- Fil d'Ariane : `federation` (`href: adresseDisponible('federation', langue)`) puis `titre`. Puis `h1`.
- Si un membre ou une commission a `langue !== langue` : **une** mention, par
  `<LangNotice langue={langue} langueServie="fr" />` sous le `h1`.
- Section organigramme : `h2.u-sr-only` `organigramme`, puis `OrgChart` avec `membres = bureau.membres.length`,
  `departements = bureau.ligues.length`.
- `section.p-bureau__membres` (si membres) : `h2` `bureau`, `ul` d'une `MemberCard` par membre, dans l'ordre reçu.
- `section.p-bureau__commissions` (si commissions) : `h2`, `ul` de cartes : `h3` nom, `p` description, pied
  « Président·e : **nom** · n membres » ; présidence vide : sans la première partie ; `membres === 0` : sans la
  seconde ; les deux : pas de pied. `lang` sur nom et description si non traduits.
- `section.p-bureau__ligues` (si ligues) : `h2`, `ul` dans l'ordre reçu ; chaque `li` : département (gras) et état :

| Cas | Texte | Couleur |
|---|---|---|
| `responsable` vide, `active` | Ligue active | `$color-ink` |
| `responsable` vide, `en-creation` | Ligue en création | `$color-ink-3` |
| `active`, `role` président ou vide | le responsable | `$color-ink` |
| `active`, `role` correspondant | Correspondant : X | `$color-ink` |
| `en-creation`, correspondant | En création · Correspondant : X | `$color-ink-3` |
| `en-creation`, président ou vide | En création · X | `$color-ink-3` |

- `indisponible` : `h1`, `<meta name="robots" content="noindex" />`, `ErrorState` (`chemin="/federation/bureau"`,
  `parametres={{}}`, textes `panne`).
- `generateMetadata` : `metadonnees({ langue, chemin: '/federation/bureau', titre, description })`, sans appel à l'API.

**Styles** : `h1` `display-title(h1)`, `padding-block: sp(2) sp(5)`. `h2` `display-title(h3)`, `margin-bottom: sp(2)`
(`sp(4)` à partir de `md`). `.p-bureau__corps` (les trois sections) en colonne flex, `gap: sp(6)`, `sp(14)` à partir de
`md` ; marge haute identique, marge basse `sp(8)` puis `sp(16)`. **Sous `md`, `.p-bureau__commissions { order: 1 }`**
(sous les ligues, § 4) ; le DOM garde l'ordre membres, commissions, ligues.
- Membres : 1 colonne, filet `$color-line` sous chaque `li`, `padding-block: sp(3)` ; `md` : 2 colonnes, `lg` : 3,
  `gap: sp(6) sp(5)`, sans filet.
- Commissions : 1 colonne `gap: sp(3)`, `md` 2, `lg` 3 `gap: sp(4)` ; carte `padding: sp(6)`, `1px solid $color-line`,
  `$radius-box`, colonne `gap: sp(3)` ; pied `padding-top: sp(3)`, filet `$color-line-soft`, `type(label)`,
  `margin-top: auto`.
- Ligues : sous `md`, `li` en ligne (`justify-content: space-between`, `gap: sp(3)`, `min-height: $tap-target`, état
  aligné à droite) ; `md` : grille 2 colonnes, `lg` 4, `li` en colonne, `padding-block: sp(3)`, filet haut sur la liste,
  filet bas par `li`. Attention à la remise à zéro de `ul[role='list']` (voir `.p-actualites__grille`).

- [ ] **Étape 1** : tests (fausse API, comme `actualites/page.test.tsx`), vus en échec.
  - `demande le bureau dans la langue de la page`.
  - `montre les quatre blocs dans l'ordre du document` ; `l'organigramme compte les membres reçus` (6 membres →
    « 6 membres élus · mandat 2025–2029 ») et les ligues (12 → « 12 départements »).
  - `chaque section vide est masquée` : un cas par tableau vide (pas de `h2` ni de liste) ; `tout vide : titre et
    assemblée seule`.
  - `ligues` : `test.each` sur les six cas du tableau (texte, et classe d'état « en création »).
  - `commission sans présidence ni membres : pas de pied`.
  - `sous /en, une seule mention et lang="fr" sur chaque texte non traduit` ; `tout traduit : aucune mention`.
  - `« La Fédération » ne devient un lien que si la page est disponible` (`PAGES.federation.disponible` basculé puis
    restauré dans `afterEach` à sa valeur d'origine).
  - `panne : c-error-state, noindex, Réessayer vers /federation/bureau` (et `/en/…`).
  - `métadonnées : canonique et hreflang, indexable, sans appel à l'API` ; `langue inconnue : 404` ;
    `dynamic vaut force-dynamic`.
- [ ] **Étape 2** : implémenter. **Étape 3** :
  `make test-cible T="apps/web/src/app/[langue]/(site)/federation/bureau"`, `make typecheck`, `make lint` verts ;
  cocher ; commit.

### Tâche 5 : tests navigateur de la page et poids

**Fichiers** : créer `e2e/tests/bureau.spec.ts`, `poids/bureau.json`.

**Interfaces** : consomme les données de `make e2e-fixtures` (§ 12 : six membres, trois commissions, douze ligues,
mandat 2025–2029). La page n'est liée nulle part avant le lot 15 : l'ouvrir par son adresse. Aucun test ne fige un nom
de personne. `poids/bureau.json` : `{ "chemin": "/federation/bureau", "type": "standard" }`.

- [ ] **Étape 1** : tests, chacun vu en échec en cassant le comportement visé.
  - `/federation/bureau` et `/en/federation/bureau` : `200, accessible, sans débordement`, capture
    `resultats/captures/bureau-<langue>-<largeur>.png`.
  - `tout le contenu à toutes les largeurs` : organigramme (« 6 membres élus », « 2025–2029 », « 12 départements »),
    6 `.c-member-card`, 3 commissions et 12 ligues visibles.
  - `ordre à l'écran` (ordonnées des sections) : sous 768, membres, ligues, commissions ; au-delà, membres,
    commissions, ligues.
  - `colonnes` : membres 1 à 375, 2 à 768, 3 à partir de 1024 ; ligues 4 à partir de 1024 ; à 1920, contenu ≤ 1440 px
    et organigramme ≤ 1000 px.
  - sans JavaScript (`javaScriptEnabled: false`) : mêmes comptes, `h1` présent.
- [ ] **Étape 2** : `make e2e-fixtures`, `make e2e ARGS="tests/bureau.spec.ts tests/demo/c-org-chart.spec.ts tests/demo/c-member-card.spec.ts"`
  verts aux cinq largeurs ; comparer les captures à 23a (1440) et 23b (375).
- [ ] **Étape 3** : `make poids` vert. En cas de dépassement, corriger ; ne pas relever un plafond. Cocher ; commit.

### Tâche 6 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src"`.
- [ ] `make coverage-diff BASE=feature/federation` : 100 % du code modifié (pas en même temps que `test-cible`).
- [ ] `make check-generated` et `make migrations-check` (aucun fichier généré ni migration dans ce lot).
- [ ] `make e2e-fixtures`, `make e2e` complet et `make poids`, avec le jeton e2e du superviseur.
- [ ] Périmètre :
  `make devteam-perimetre LOT=9-bureau PLAN=docs/superpowers/plans/federation/9-bureau.md BASE=origin/feature/federation` ;
  attendu : « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée, jamais le plan modifié pour la
  faire disparaître).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
