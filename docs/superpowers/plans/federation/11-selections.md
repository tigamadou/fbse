# Lot 11 — Équipes nationales — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : livrer la page `/selections` (bandeau, deux filtres, cartes, palmarès, prochaines compétitions), les
composants `c-selection-card`, `c-palmares`, `c-echeances`, et la lecture de la liste et d'une fiche dans l'API
(`src/api/selections.ts`), que le lot 12 réutilise.

**Architecture** : page serveur qui lit `?jeu=` et `?categorie=` dans l'adresse et appelle l'API. Les filtres sont des
liens (`CategoryFilter`, existant, réutilisé deux fois) : tout fonctionne sans JavaScript. Les trois composants sont
des composants serveur qui reçoivent leurs données en propriétés ; la page porte les titres de section.

**Stack** : Next.js 16 (App Router), React 19, TypeScript, openapi-fetch, SCSS natif, Vitest, Playwright, axe.

**Spec** : `docs/superpowers/specs/2026-12-24-2b-federation.md`, § 4, 8, 11, 13 et 16 (« Organisation du travail » ;
elle fait autorité). Plan de la mission `federation`, lot 11-selections, sur 15 lots.

## Exécution

- **Mission** : `federation` · **Issue** : à créer
- **Branche** : `feature/federation-11-selections` · **Base** : `feature/federation` · **Profil** : complet
- **Dépendances** : `2-outils-web`, `5-selections-api` (lots qui doivent être fusionnés dans la base avant de démarrer).
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne, Conventional
  Commits en français, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon, aucun commit
  sans demande explicite. Jamais de commit sur `develop` ni sur une branche protégée, jamais de `--force`, jamais de
  `--no-verify`.

## Avancement

Statut : ✅ terminé · Prochaine tâche : aucune

- [x] **Tâche 1** Lecture des sélections dans l'API · `feature/federation-11-selections`
- [x] **Tâche 2** Textes, dates et `c-palmares`
- [x] **Tâche 3** `c-echeances`
- [x] **Tâche 4** `c-selection-card`
- [x] **Tâche 5** Page `/selections`
- [x] **Tâche 6** Tests navigateur de la page et poids
- [x] **Tâche 7** Vérification du lot

> Reprise : (vide). Suite e2e complète jouée par la CI de la PR, pas en local (consigne du superviseur : machine chargée).

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**.

## Fichiers du lot (exclusifs)

- `apps/web/src/app/[langue]/(site)/selections/*` [nouveau] (racine du dossier ; `[slug]/` est au lot 12)
- `apps/web/src/api/selections*.ts` [nouveau]
- `apps/web/src/i18n/dictionnaires/selections.*` [nouveau]
- `apps/web/e2e/tests/selections.spec.ts` [nouveau]
- `apps/web/poids/selections.json` [nouveau]
- `apps/web/src/composants/SelectionCard/**` [nouveau]
- `apps/web/src/composants/Palmares/**` [nouveau]
- `apps/web/src/composants/Echeances/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-selection-card/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-palmares/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-echeances/**` [nouveau]
- `apps/web/e2e/tests/demo/c-selection-card.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-palmares.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-echeances.spec.ts` [nouveau]
- `docs/composants/c-selection-card.md` [nouveau]
- `docs/composants/c-palmares.md` [nouveau]
- `docs/composants/c-echeances.md` [nouveau]
- `docs/superpowers/plans/federation/11-selections.md` (ce plan : Avancement)

## Fichiers en lecture seule

Tout le reste, en particulier : `apps/web/src/composants/{CategoryFilter,Photo,EmptyState,ErrorState,LangNotice,Demo,FilterChips}/**`,
`apps/web/src/api/{client,images,schema.d}.ts`, `apps/web/src/{config/**,fiches/**,proxy.ts,styles/**}`,
`apps/web/src/i18n/{langues,dictionnaire,formats,metadonnees}.ts`, `apps/api/**`, `apps/web/e2e/outils/**`,
`apps/web/src/app/[langue]/(demo)/demo/composants/c-photo/images.ts`.

Besoin d'y toucher (token manquant compris) → **s'arrêter et le signaler dans l'issue** (jamais de modification de ces
fichiers depuis ce lot).

## Contraintes globales

- **Ouverture des pages** : aucun test, unitaire ou navigateur, ne suppose qu'une page est fermée dans le registre réel ; il pose
  l'état voulu et le restaure. Le lot 15 ouvre tout sans pouvoir modifier ces tests.
- Test écrit d'abord, vu en échec, puis code. 100 % du code modifié couvert, démonstrations comprises (`page.test.tsx`).
- Aucun mock de la base ni de l'ORM ; l'API est simulée par un vrai serveur HTTP local, comme dans
  `src/api/actualites.test.ts`. Ni `retry`, ni attente fixe. Ne jamais changer le code de production pour faire passer un
  mauvais test : le signaler. Toutes les commandes passent par `make`.
- SCSS à côté du composant ou de la page, `@use 'abstracts' as *;`, BEM, mobile d'abord, tokens seuls, `rem()`, `sp()`.
- Composants serveur seulement : aucun `'use client'` dans ce lot.
- Titres en Rajdhani capitales (`display-title`) ; texte courant et filtres en Geist. Zone tactile ≥ 44 × 44 px. Texte
  long (+30 %) : passe à la ligne, jamais de débordement.
- WCAG 2.1 AA, FR / EN, contenu et liens utilisables sans JavaScript. Largeurs : 375, 768, 1024, 1440, 1920 px.
- **Token attendu du lot 2** : `$event-date-width: 110px` (colonne des dates, écran 25a). S'il est absent de
  `_tokens.scss` après fusion du lot 2 : le signaler dans l'issue et s'arrêter avant la tâche 3.
- Dépôt public : noms fictifs seulement dans les tests et les démonstrations.

## Points de revue

1. § 13 : filtres jeu et catégorie combinés, et état vide, avec et sans JavaScript.
2. § 13 : conforme aux écrans 25a (1440) et 25b (375), § 4 compris (titres en Rajdhani capitales, filtres en liens,
   toutes les sections à toutes les largeurs) ; aucun débordement à 768, 1024 et 1920 px, en FR et EN.
3. § 13 : chaque section vide est masquée ; aucun lien vers une page absente (`adresseDisponible` partout : la page
   `selections` n'est déclarée qu'au lot 15, les cartes sont donc sans lien ; les liens se prouvent par les tests).
4. § 8 : les filtres n'agissent que sur les cartes. Ordres (cartes, palmarès, échéances) et limites (8, 6) viennent de
   l'API : le site n'y touche pas. Rangs 1 à 3 : liseré métal **et** chiffre.
5. Mineurs : la page n'affiche que ce que l'API envoie (`joueur: null` → nom de la sélection) ; elle ne reconstitue
   aucun nom ni aucune photo.
6. § 11 : une seule mention « Available in French only » par page, `lang="fr"` sur chaque texte concerné. API en
   panne : 503 rendu par le proxy (registre du lot 2) ; la page ne traite que la panne survenue ensuite.
7. § 13 : `make poids` vert (type standard) ; aucune erreur axe aux cinq largeurs ; fiche et démonstration de chaque
   composant.

---

### Tâche 1 : lecture des sélections dans l'API

**Fichiers** (sous `apps/web/`) : créer `src/api/selections.ts` ; test `src/api/selections.test.ts`.

**Interfaces** :
- Consomme : `api()` de `./client` ; routes `/api/v1/selections` et `/api/v1/selections/{slug}` de `schema.d.ts`
  (lot 5 ; vérifier les chemins et noms de paramètres dans ce fichier).
- Produit (**le lot 12 s'en sert**), types **tirés du schéma** (`paths[…]['get']['responses'][200]['content']['application/json']`) :

```ts
export type Selections;                                        // réponse de la liste
export type Selection;                                         // réponse d'une fiche
export type Categorie = SelectionResume['categorie'];          // 'open' | 'feminin' | 'jeunes'
export type SelectionResume = Selections['selections'][number];
export type Echeance = Selections['echeances'][number];
export type Resultat = Selections['palmares'][number];
export type CriteresSelections = { jeu?: string; categorie?: Categorie };
export type LectureSelections = { etat: 'ok'; selections: Selections } | { etat: 'indisponible' };
export type LectureSelection = { etat: 'ok'; selection: Selection } | { etat: 'introuvable' | 'supprime' | 'indisponible' };
export function lireSelections(criteres: CriteresSelections, langue: Langue): Promise<LectureSelections>;
export function lireSelection(slug: string, langue: Langue): Promise<LectureSelection>;
```

Règles, identiques à `src/api/actualites.ts` : `AbortSignal.timeout(3000)` ; exception, autre statut ou corps absent →
`indisponible`, cause écrite par `console.error` avec le préfixe `Sélections indisponibles :` et le chemin **sans
requête** ; 404 → `introuvable`, 410 → `supprime` (fiche). `lireSelection` n'appelle pas l'API si le slug ne respecte
pas `^[A-Za-z0-9_-]{1,200}$`.

- [ ] **Étape 1** : tests, vus en échec.
  - `lireSelections transmet les filtres et la langue` : chemin `/api/v1/selections`, paramètres égaux à
    `jeu=TK8&categorie=open&langue=en` ; `n'envoie pas les filtres absents` : seul `langue`.
  - `rend la liste` ; `indisponible` pour 500, 200 en HTML, API injoignable, pas de réponse en 3 s ;
    `le journal ne contient pas les filtres`.
  - `lireSelection rend la fiche` (`/api/v1/selections/tekken-8-open?langue=fr`) ; 404 → introuvable ; 410 → supprime ;
    500 → indisponible.
  - `n'appelle pas l'API` pour `..`, `a/b`, `''`, 201 caractères : `introuvable`, aucun chemin reçu.
  - `le schéma généré respecte les contrats` : écrire dans le test les types `Echeance`, `Resultat`, `SelectionResume`,
    `Selections`, `Selection` du § 16 de la spec, et des fonctions typées qui convertissent dans les deux sens
    (contrat ↔ schéma). Écart → `make typecheck` échoue : s'arrêter et le signaler, ne pas forcer le type.
- [ ] **Étape 2** : implémenter. **Étape 3** : `make test-cible T=apps/web/src/api/selections.test.ts` et
  `make typecheck` verts ; cocher ; commit.

### Tâche 2 : textes, dates et `c-palmares`

**Fichiers** : créer `src/i18n/dictionnaires/selections.{fr,en}.ts`, `src/composants/Echeances/dates.ts`,
`src/composants/Palmares/{Palmares.tsx,palmares.scss}`, `demo/composants/c-palmares/{page.tsx,textes.ts}` (modèle :
`c-category-filter/`), `docs/composants/c-palmares.md` ; tests `Echeances/dates.test.ts`, `Palmares/Palmares.test.tsx`,
`demo/composants/c-palmares/page.test.tsx`, `e2e/tests/demo/c-palmares.spec.ts`.

**Interfaces** :

```ts
// composants/Echeances/dates.ts : aussi pour le lot 12 (« Prochaine échéance : …, févr. 2027 »)
export function formaterEcheance(e: { debut: string; precision: 'jour' | 'mois' }, langue: Langue): string;
    // 'mois' → formaterMois ; 'jour' → formaterDate (format commun, jour de la semaine compris)
// composants/Palmares/Palmares.tsx (signature fixée par la spec)
export function Palmares(p: { resultats: Resultat[]; langue: Langue; avecSelection?: boolean }): ReactNode;
```

`formaterMois` vient de `@/i18n/formats` (lot 2). `debut` vaut `AAAA-MM` au mois, `AAAA-MM-JJ` au jour. Pour un jour, bâtir la date à `T12:00:00Z`.

Dictionnaire (`en` typé `Traduction<typeof fr>`) :

| Clé | Français | Anglais |
|---|---|---|
| `titre` | Équipes nationales | National teams |
| `description` | Les sélections nationales d'esport du Bénin : effectifs, palmarès et prochaines compétitions. | Benin's national esports teams: squads, results and upcoming competitions. |
| `surtitre` | République du Bénin | Republic of Benin |
| `chapo` | Les sélections qui portent les couleurs du Bénin dans les compétitions continentales et mondiales. | The teams that carry Benin's colours in continental and world competitions. |
| `chapoCourt` | Les sélections du Bénin | Benin's national teams |
| `filtreJeu` / `tousLesJeux` | Filtrer par jeu / Tous les jeux | Filter by game / All games |
| `filtreCategorie` / `toutes` | Filtrer par catégorie / Toutes | Filter by category / All |
| `categories.open` / `.feminin` / `.jeunes` | Open / Féminin / Jeunes | Open / Women / Youth |
| `liste` | Les sélections | The teams |
| `joueurs(n)` | `1 joueur` / `n joueurs` (0 → « 0 joueur ») | `1 player` / `n players` |
| `resultats(n)` | `1 sélection` / `n sélections` (0 → « 0 sélection ») | `1 team` / `n teams` |
| `prochaine` | Prochaine échéance | Next event |
| `vide.titre` | Aucune sélection constituée pour cette combinaison. | No team formed for this combination. |
| `vide.explication` | Les sélections sont formées à l'approche de chaque échéance internationale. | Teams are formed ahead of each international event. |
| `palmares` / `competitions` | Palmarès international / Prochaines compétitions | International record / Upcoming competitions |
| `rang(n)` | `1er`, `2e`, `5e` | `1st`, `2nd`, `3rd`, `5th`, `11th`, `21st` |
| `place(n)` | `1re place`, `2e place` | `1st place`, `2nd place` |
| `selection(jeu, categorie)` | `Sélection EA FC 27 Open` | `EA FC 27 Open team` |
| `panne.titre` / `.explication` | Sélections indisponibles / Le service ne répond pas. Réessayez dans un instant. | Teams unavailable / The service is not responding. Try again shortly. |

En anglais, les ordinaux viennent de `Intl.PluralRules('en', { type: 'ordinal' })`.

**`Palmares`** : liste vide → `null`. Sinon `<ul role="list" class="c-palmares">`, ordre reçu, **sans titre** (la page ou
la fiche pose son `h2`). Par ligne :
- pastille `c-palmares__rang` (+ `--or`, `--argent`, `--bronze` pour 1, 2, 3) : chiffre seul pour 1 à 3, `rang(n)`
  au-delà, en `aria-hidden`, suivi d'un `u-sr-only` `place(n)` ;
- `competition`, avec `lang={resultat.langue}` s'il diffère de la page ;
- `avecSelection` vrai (écran 25a) : sous-ligne = `joueur`, sinon `selection(jeu, categories[categorie])` ; date
  `formaterMois(mois)` en `<time dateTime={mois}>` dans une colonne à droite ;
- `avecSelection` absent (écran 26a) : sous-ligne = `joueur · date` (la date seule sans joueur), pas de colonne à droite.

Styles : ligne en grille `$avatar-sm minmax(0, 1fr) auto` (`auto 1fr` sans la sélection), `gap: sp(3)`,
`min-height: sp(14)`, filet bas `$color-line`, `overflow-wrap: anywhere`. Pastille ronde `$avatar-xs`, `type(meta)`,
`$weight-bold`, texte `$color-ink` ; bordure 1 px `$color-line-strong`, ou 2 px `$color-gold` / `$color-silver` /
`$color-bronze` (liseré, **jamais d'aplat**, contrairement à la capture). Titre `type(body)` `$weight-medium` ;
sous-ligne et date `type(meta)` `$color-ink-2`.

- [ ] **Étape 1** : tests, vus en échec.
  - `dates` : `2027-02` et `2027-02-01` → « févr. 2027 » / « Feb 2027 » ; précision `jour`, `2026-11-15` →
    « dim. 15 nov. 2026 » (FR) ; précision `mois` sans jour de semaine.
  - `Palmares` : `sans résultat, rien n'est rendu` (`''`) ; `garde l'ordre reçu` ; `les rangs 1 à 3 ont leur liseré et
    leur chiffre, le 5e n'a pas de liseré et s'écrit « 5e »` (et « 5th » en anglais, « 1re place » lu) ; `avec la
    sélection : le joueur, sinon « Sélection EA FC 27 Open »` ; `sans la sélection : joueur et date, aucun nom de
    sélection` ; `lang="fr" sur la compétition non traduite, absent sinon`.
  - démonstration (deux exemples : avec et sans sélection, un nom très long, un sans joueur) ; e2e : `verifierDemo`.
- [ ] **Étape 2** : implémenter. **Étape 3** : tests verts, capture relue ; cocher ; commit.

### Tâche 3 : `c-echeances`

**Fichiers** : créer `src/composants/Echeances/{Echeances.tsx,echeances.scss}`, la démonstration `c-echeances/`,
`docs/composants/c-echeances.md` ; tests `Echeances.test.tsx`, `page.test.tsx`, `e2e/tests/demo/c-echeances.spec.ts`.

**Interfaces** : consomme `formaterEcheance` et le dictionnaire ; produit (signature fixée)
`Echeances(p: { echeances: Echeance[]; langue: Langue; avecSelection?: boolean }): ReactNode`.

Liste vide → `null`. Sinon `<ul role="list" class="c-echeances">`, ordre reçu, sans titre. Par ligne : date
(`<time dateTime={debut}>`, coupée à `AAAA-MM` en précision `mois`), `nom`, et une sous-ligne : `lieu`, puis, avec
`avecSelection`, les sélections (`jeu` + nom de catégorie, séparées par « , »), le tout joint par « · » sans séparateur
orphelin ; ligne absente si vide. `lang` sur nom et lieu s'ils ne sont pas traduits. Le `type` n'est pas affiché : le
nom le dit.

Styles : avec la sélection (`c-echeances--selections`, écran 25a) grille `$event-date-width minmax(0, 1fr)`,
`gap: sp(4)`, `align-items: center`, `min-height: sp(16)`. Sans (écran 26a) : colonne, date au-dessus,
`padding-block: sp(3)`. Filet bas `$color-line`. Date `type(label)` `$weight-bold`, `display: block` et
`::first-letter { text-transform: uppercase }` (« Janv. 2027 ») ; nom `type(body)` `$weight-medium` ; sous-ligne
`type(meta)` `$color-ink-2`.

- [ ] **Étape 1** : tests, vus en échec : `sans échéance, rien` ; `date au mois près sans jour, date au jour près avec` ;
  `les sélections ne sont nommées qu'avec avecSelection` ; `lieu vide : pas de « · » orphelin` ; `lieu vide sans
  sélection : pas de sous-ligne` ; `lang="fr" sur une échéance non traduite`. Démonstration (les deux variantes, texte
  long) ; e2e `verifierDemo`.
- [ ] **Étape 2** : implémenter. **Étape 3** : tests verts ; cocher ; commit.

### Tâche 4 : `c-selection-card`

**Fichiers** : créer `src/composants/SelectionCard/{SelectionCard.tsx,selection-card.scss}`, la démonstration
`c-selection-card/`, `docs/composants/c-selection-card.md` ; tests `SelectionCard.test.tsx`, `page.test.tsx`,
`e2e/tests/demo/c-selection-card.spec.ts`.

**Interfaces** : consomme `Photo`, `imageDemo` (démonstration), `formaterEcheance` ; produit
`SelectionCard(p: { selection: SelectionResume; langue: Langue; href?: string; niveau?: 2 | 3 }): ReactNode`.

- `<article class="c-selection-card">` : titre d'abord dans le document (`niveau` 3 par défaut), « Tekken 8 — Open »
  (`jeu.nom — categories[categorie]`) ; avec `href`, un seul `<a>` étendu à la carte (mécanisme de `.c-card__lien`,
  anneau autour de la carte).
- « Open · 5 joueurs » (`joueurs` = total de l'effectif).
- `prochaine` présente : libellé `prochaine`, puis « nom · date » ; `lang` sur le nom s'il n'est pas traduit.
  `prochaine === null` : libellé et ligne absents.
- Image : `<Photo image sizes="(min-width: 1440px) 450px, (min-width: 1024px) 31vw, (min-width: 768px) 46vw, 96px" />`,
  décorative ; `image === null` : fond `$color-surface-neutral` avec `jeu.code` en `aria-hidden`.
- Mobile (25b) : grille `$news-thumb minmax(0, 1fr)`, image sur toute la hauteur (`object-fit: cover`), corps
  `padding: sp(3)`, libellé « Prochaine échéance » masqué visuellement. À partir de `md` (25a) : colonne, média 16/9,
  corps `padding: sp(5)`, libellé visible (`type(meta)` capitales `$color-ink-3`), filet haut `$color-line-soft`.
- Bordure `$color-line`, `$radius-card`, survol (avec lien) `$color-ink-4` ; titre
  `display-title(titre-carte-sm)` ; ligne de catégorie `type(meta)` `$color-ink-2`.

- [ ] **Étape 1** : tests, vus en échec : `titre, catégorie et total de joueurs` (accord 1 / 5, en FR et EN « Women ») ;
  `la prochaine échéance avec sa date` ; `sans échéance, la ligne disparaît` ; `un seul lien avec href, aucun sans` ;
  `sans photo, le code du jeu et aucune image` ; `échéance non traduite : lang="fr"`. Démonstration (avec et sans
  photo, avec et sans lien, sans échéance, textes longs) ; e2e `verifierDemo` et, à 375, `l'image est à gauche du
  titre`, à partir de 768 `au-dessus`.
- [ ] **Étape 2** : implémenter. **Étape 3** : tests verts, captures relues ; cocher ; commit.

### Tâche 5 : page `/selections`

**Fichiers** : créer sous `src/app/[langue]/(site)/selections/` : `page.tsx`, `selections.scss`, `criteres.ts` ; tests
`page.test.tsx`, `criteres.test.ts`.

**Interfaces** :
- Consomme : `lireSelections` ; les trois composants ; `CategoryFilter({ libelle, filtres })` ; `EmptyState`,
  `ErrorState`, `LangNotice` ; `adresseDisponible` ; `adresseAvec`, `premiere`, `metadonnees`, `localiser`.
- Produit : `lireCriteres(parametres: Parametres): CriteresSelections` : `jeu` = première valeur si elle respecte
  `^[A-Za-z0-9-]{1,8}$`, `categorie` = une des trois ; sinon absents. Jamais d'erreur.

**Comportement** (`<main class="p-selections">`, sections contenues par `.l-container`) :
- Bandeau pleine largeur : surtitre, `h1`, `chapo` et `chapoCourt` (un seul affiché selon la largeur), sigle « FBSE »
  `aria-hidden` (une seule fois ; au-dessus du titre en mobile).
- Filtres : `jeuActif` = `criteres.jeu` s'il figure dans `selections.jeux` (code exact), sinon rien. Deux
  `CategoryFilter` : « Tous les jeux » puis `jeux` dans l'ordre reçu ; « Toutes », Open, Féminin, Jeunes. Chaque lien
  garde l'autre critère : `localiser(langue, adresseAvec('/selections', { jeu, categorie }))`.
- `h2.u-sr-only` `liste`, puis `<ul role="list">` de `SelectionCard niveau={3}`,
  `href={adresseDisponible('selections', langue, slug)}`.
- Filtre actif : `<p role="status" class="u-sr-only">` = `resultats(n)` (élément toujours présent, vide sans filtre).
  Filtre actif et aucune carte : `EmptyState` `vide`, sans action. Sans filtre et aucune sélection : ni filtres, ni
  grille, ni état vide (§ 13, section vide masquée).
- Puis palmarès (`h2` `palmares`, `Palmares avecSelection`) et compétitions (`h2` `competitions`,
  `Echeances avecSelection`) : **chaque section, titre compris, est absente si sa liste est vide**. Les filtres n'y
  changent rien.
- Mention : si une `prochaine.langue`, `palmares[].langue` ou `echeances[].langue` diffère de la page, **une**
  `<LangNotice langue={langue} langueServie="fr" />` sous le bandeau.
- `indisponible` : bandeau, `ErrorState` (`chemin="/selections"`, paramètres normalisés), `<meta name="robots"
  content="noindex">`.
- `generateMetadata` : `titre`, `description`, `chemin` = `adresseAvec('/selections', { jeu, categorie })`,
  `indexer: false` si un critère. Aucun appel à l'API. Langue inconnue : `notFound()`.

**Styles** : bandeau fond `$color-dark-2`, texte `$color-on-dark`, chapô et surtitre `$color-on-dark-soft` ; mobile :
colonne centrée, `gap: sp(3)`, `padding-block: sp(8) sp(9)` ; `md` : grille `minmax(0, 1fr) auto`, `gap: sp(12)`,
`padding-block: sp(14)`, chapô `max-width: $intro-max` ; sigle `$font-display` `$weight-bold`, `type(display)`,
`letter-spacing: $tracking-status` ; `h1` `display-title(h1)`. Barre de filtres : filet bas `$color-line`,
`padding-block: sp(2)` ; `md` : `flex-wrap`, `gap: sp(4)`, `padding-block: sp(3)`, catégories à droite
(`margin-left: auto`) et, sous la classe `.p-selections__categories`, pastilles jointes en un sélecteur (cadre
`$color-line`, `$radius-button`, sans écart ni rayon propre ; actif fond `$color-ink`), zone de 44 px conservée et
anneau de focus non rogné. Grille `[role='list']` : 1 colonne `gap: sp(3)`, 2 à `md`, 3 à `lg` avec `gap: sp(4)`,
`padding-top: sp(3)` puis `sp(7)`. Listes : une colonne `gap: sp(10)`, deux à `lg` `gap: sp(12)`,
`padding-block: sp(10) sp(16)`, `h2` `display-title(h3)` ; une seule section présente garde sa colonne.

- [ ] **Étape 1** : tests (fausse API), vus en échec.
  - `criteres` : `une catégorie inconnue est ignorée` ; `jeu vide, de 9 caractères ou avec « & » est ignoré` ;
    `première valeur d'un paramètre répété`.
  - `page` : `transmet filtres et langue` ; `les cartes dans l'ordre reçu` ; `un filtre de jeu garde la catégorie, et
    inversement` ; `aria-current sur le jeu et la catégorie actifs` ; `code de jeu absent de la liste : « Tous les
    jeux » actif, non repris dans les liens` ; `filtre sans résultat : texte de la maquette, palmarès et compétitions
    toujours là` ; `aucune sélection sans filtre : ni filtres ni état vide` ; `palmarès vide : ni titre ni liste` ;
    `compétitions vides : idem` ; `cartes sans lien tant que le registre ne déclare pas la page` puis, avec
    `PAGES.selections.disponible = true` (remis en `afterEach`), `liens /en/selections/<slug>` ; `une seule mention sous
    /en pour plusieurs contenus non traduits, aucune en français` ; `panne : c-error-state, Réessayer vers les mêmes
    filtres, noindex`.
  - métadonnées : `indexée sans filtre` ; `noindex avec jeu, avec catégorie` ; `canonique et hreflang`.
- [ ] **Étape 2** : implémenter. **Étape 3** : `make test-cible T="apps/web/src/app/[langue]/(site)/selections"`,
  `make typecheck`, `make lint` verts ; cocher ; commit.

### Tâche 6 : tests navigateur de la page et poids

**Fichiers** : créer `e2e/tests/selections.spec.ts`, `poids/selections.json`
(`{ "chemin": "/selections", "type": "standard" }`).

**Interfaces** : données de `make e2e-fixtures` (six sélections publiées, lot 5). La page s'ouvre par son adresse
(aucun menu avant le lot 15). Aucun titre ni total de sélections figé, hormis « au moins une carte ».

- [ ] **Étape 1** : tests, chacun vu en échec en cassant le comportement visé.
  - `/selections` et `/en/selections` : `200, accessible, sans débordement`, capture
    `resultats/captures/selections-<langue>-<largeur>.png`.
  - `mise en page` : 1 colonne à 375, 2 à 768, 3 à partir de 1024 ; palmarès et compétitions visibles à toutes les
    largeurs, côte à côte à partir de 1024 ; conteneur ≤ 1440 px à 1920 ; un seul sigle « FBSE » dans `main`.
  - `les deux filtres se combinent` : clic sur un jeu (celui de la première carte), puis sur « Open » : l'URL porte
    `jeu` et `categorie`, toutes les cartes sont de ce jeu et de cette catégorie, les deux liens ont `aria-current` ;
    palmarès et compétitions ont le même nombre de lignes qu'avant.
  - `combinaison sans sélection` : pour ce jeu, parcourir les trois catégories ; au moins une montre
    `.c-empty-state` et aucune carte.
  - `paramètres invalides` : `?jeu=zz&categorie=zz` → 200, autant de cartes que sans paramètre.
  - `indexation` : `noindex` avec filtre seulement.
  - `filtres` : `zonesTropPetites` rend `[]` pour tous les liens des deux filtres.
  - sans JavaScript (`javaScriptEnabled: false`) : jeu, puis catégorie, puis « Tous les jeux » : URL et cartes justes.
- [ ] **Étape 2** : `make e2e-fixtures`, `make e2e ARGS="tests/selections.spec.ts"` verts aux cinq largeurs ; comparer les
  captures à `design/screens/L4-federation/Selections.jpg` (25a à 1440, 25b à 375). Écarts admis : Rajdhani capitales,
  liseré au lieu d'aplat, filtre de catégorie visible en mobile.
- [ ] **Étape 3** : `make poids` vert. En cas de dépassement, corriger (`sizes`, scripts) ; ne pas relever un plafond.
  Cocher ; commit.

### Tâche 7 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src"`.
- [ ] `make coverage-diff BASE=feature/federation` : 100 % du code modifié.
- [ ] `make check-generated` et `make migrations-check` (aucun fichier généré ni migration dans ce lot).
- [ ] `make e2e-fixtures`, `make e2e` complet et `make poids`, avec le jeton e2e du superviseur.
- [ ] Périmètre :
  `make devteam-perimetre LOT=11-selections PLAN=docs/superpowers/plans/federation/11-selections.md BASE=origin/feature/federation` ;
  attendu : « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée, jamais le plan modifié pour la faire
  disparaître).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
