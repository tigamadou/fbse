# Lot 13 — Page des partenaires — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : livrer la page `/partenaires` (FR et EN), les partenaires groupés par niveau dans le composant
`c-partner-grid`, et l'appel « Devenir partenaire » vers le contact.

**Architecture** : page serveur qui lit `GET /api/v1/partenaires` par `src/api/partenaires.ts` et passe les niveaux à
`PartnerGrid`, composant serveur sans JavaScript. Le registre de navigation décide des liens (`adresseDisponible`). Les
503 sont rendus par le proxy (registre des fiches, lot 2 ; route d'état, lot 6).

**Stack** : Next.js 16 (App Router), React 19, TypeScript, openapi-fetch, SCSS natif, Vitest, Playwright, axe.

**Spec** : `docs/superpowers/specs/2026-12-24-2b-federation.md`, § 4, 9, 11, 13 et 16 (« Organisation du travail » ;
elle fait autorité). Plan de la mission `federation`, lot 13-partenaires, sur 15 lots.

## Exécution

- **Mission** : `federation` · **Issue** : à créer
- **Branche** : `feature/federation-13-partenaires` · **Base** : `feature/federation` · **Profil** : complet
- **Dépendances** : `2-outils-web` et `6-partenaires-api` fusionnés dans la base.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- Un commit par tâche autorisé sur la branche du lot : Conventional Commits en français, une ligne, sans numéro
  d'issue, sans trailer, jamais de co-auteur IA. Jamais de `--force` ni de `--no-verify`.

## Avancement

Statut : ✅ terminé (suite e2e complète jouée par la CI de la PR)

- [x] **Tâche 1** Lecture des partenaires et textes · `feature/federation-13-partenaires`
- [x] **Tâche 2** `c-partner-grid`
- [x] **Tâche 3** Page `/partenaires`, tests navigateur et poids
- [x] **Tâche 4** Vérification du lot

> Reprise : (vide)

## Fichiers du lot (exclusifs)

- `apps/web/src/app/[langue]/(site)/partenaires/**` [nouveau]
- `apps/web/src/api/partenaires*.ts` [nouveau]
- `apps/web/src/i18n/dictionnaires/partenaires.*` [nouveau]
- `apps/web/e2e/tests/partenaires.spec.ts` [nouveau]
- `apps/web/poids/partenaires.json` [nouveau]
- `apps/web/src/composants/PartnerGrid/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-partner-grid/**` [nouveau]
- `apps/web/e2e/tests/demo/c-partner-grid.spec.ts` [nouveau]
- `docs/composants/c-partner-grid.md` [nouveau]
- `docs/superpowers/plans/federation/13-partenaires.md` (ce plan : Avancement)

## Fichiers en lecture seule

Tout le reste, en particulier : `apps/web/src/{config/**,fiches/**,proxy.ts,styles/**}`,
`apps/web/src/api/{client,images,schema.d}.ts`, `apps/web/src/composants/{Photo,LogoRow,Breadcrumb,Button,ErrorState,LangNotice,Demo}/**`,
`apps/web/src/i18n/{langues,dictionnaire,metadonnees}.ts`, `apps/web/e2e/outils/**`, `apps/web/public/demo/**`,
`apps/api/**`.

Besoin d'y toucher (token manquant compris) → **s'arrêter et le signaler dans l'issue**.

## Contraintes globales

- **Ouverture des pages** : aucun test, unitaire ou navigateur, ne suppose qu'une page est fermée dans le registre réel ; il pose
  l'état voulu et le restaure. Le lot 15 ouvre tout sans pouvoir modifier ces tests.
- Test écrit d'abord, vu en échec, puis code. 100 % du code modifié couvert, démonstration comprise (`page.test.tsx`).
- Ni `retry`, ni attente fixe, ni mock de la base ou de l'ORM. L'API est simulée par un vrai serveur HTTP local, comme
  dans `app/[langue]/(site)/actualites/page.test.tsx`. Ne jamais changer le code de production pour un mauvais test.
- Un test qui change `PAGES[...].disponible` pose l'état qu'il suppose et le restaure en `afterEach` (modèle :
  `config/disponibilite.test.ts`). Aucun test ne suppose que `contact` ou `federation` sont fermés dans le registre réel :
  le lot 15 les ouvrira.
- SCSS à côté du composant ou de la page, `@use 'abstracts' as *;`, BEM, mobile d'abord, tokens seuls.
- Composants serveur uniquement. Titres en Rajdhani capitales. Texte au plus clair `$color-ink-3`.
- WCAG 2.1 AA, FR / EN, contenu et liens utilisables sans JavaScript. Largeurs : 375, 768, 1024, 1440, 1920 px.
- Données de démonstration : noms fictifs du lot 6, aucun organisme réel, dans les tests et la démonstration aussi.

## Points de revue

1. § 9 : ordre des niveaux et des partenaires repris de l'API sans tri côté site ; niveau vide absent ; « Site
   officiel » seulement avec un lien ; sans logo, le nom, écrit une seule fois ; gris, puis couleur au survol et au focus.
2. § 4 : descriptions et « Site officiel » visibles aussi à 375 px (la maquette 27b les omet), comme le fil d'Ariane et
   le chapô.
3. « Devenir partenaire » : bloc entier absent tant que `contact` n'est pas disponible ; ouvert, il mène à
   `/contact?objet=partenariat` (`/en/...`). Prouvé par le test de page (§ 16, « Pages ouvertes ensemble »).
4. § 11 : une seule mention « Available in French only » par page ; les seuls textes non traduits portent `lang="fr"`.
   API injoignable : 503 par le proxy ; la page ne traite que la panne survenue après ce contrôle.
5. § 13 : aucun débordement FR / EN aux cinq largeurs, aucune erreur axe, fiche et démonstration du composant,
   `make poids` vert (type standard, plafonds inchangés), 100 % couvert.
6. Contrôle visuel contre les écrans 27a et 27b (`design/source/Partenaires et Contact.dc.html`, capture dans
   `design/screens/L4-federation/`).

---

### Tâche 1 : lecture des partenaires et textes

**Fichiers** (sous `apps/web/src/`) : créer `api/partenaires.ts`, `i18n/dictionnaires/partenaires.{fr,en}.ts` ; test
`api/partenaires.test.ts`.

**Interfaces** :
- Consomme : `api()` de `./client` ; route `/api/v1/partenaires` de `schema.d.ts` (lot 6).
- Produit :

```ts
export type Partenaires = paths['/api/v1/partenaires']['get']['responses'][200]['content']['application/json'];
export type Niveau = Partenaires['niveaux'][number]['cle'];
export type LecturePartenaires = { etat: 'ok'; partenaires: Partenaires } | { etat: 'indisponible' };
export function lirePartenaires(langue: Langue): Promise<LecturePartenaires>;
```

Mêmes règles que `lireListe` (`api/actualites.ts`) : `AbortSignal.timeout(3000)` ; exception, autre statut que 200 ou
corps absent → `indisponible`, cause écrite par `console.error` sous la forme
`Partenaires indisponibles : /api/v1/partenaires : …`.

Dictionnaire (`en` typé `Traduction<typeof fr>`) :

| Clé | Français | Anglais |
|---|---|---|
| `titre` | Partenaires | Partners |
| `chapo` (aussi la description de la page) | Ils rendent possibles des compétitions gratuites et ouvertes à tous, sur tout le territoire. | They make free competitions possible, open to everyone, across the whole country. |
| `filAriane` / `federation` | Fil d'Ariane / La Fédération | Breadcrumb / The Federation |
| `niveaux.institutions` | Tutelle et institutions | Supervisory authority and institutions |
| `niveaux.federations` | Fédérations internationales | International federations |
| `niveaux.officiels` | Partenaires officiels | Official partners |
| `niveaux.locaux` | Partenaires locaux | Local partners |
| `siteOfficiel` | Site officiel | Official website |
| `devenir.titre` | Devenir partenaire | Become a partner |
| `devenir.texte` | Soutenez le développement de l'esport béninois : compétitions nationales, sélections, équipement des lieux en région. | Support the growth of esports in Benin: national competitions, national teams, equipment for venues across the regions. |
| `devenir.action` | Nous contacter | Contact us |
| `panne.titre` / `.explication` | Partenaires indisponibles / Le service ne répond pas. Réessayez dans un instant. | Partners unavailable / The service is not responding. Try again shortly. |

- [ ] **Étape 1** : tests, vus en échec.
  - `lirePartenaires demande la langue` : chemin `/api/v1/partenaires`, seul paramètre `langue=en`.
  - `rend les niveaux dans l'ordre reçu`.
  - `indisponible` pour 500, 200 en HTML, API injoignable, pas de réponse en 3 s.
  - `le schéma généré respecte le contrat` : une fonction typée rend une valeur `Partenaires` comme le type du § 16 écrit
    en toutes lettres dans le test, et inversement (échoue à `make typecheck` si le schéma s'écarte, par exemple si `cle`
    n'est qu'un `string`). Écart → s'arrêter et le signaler, sans forcer le type.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/web/src/api/partenaires.test.ts` et `make typecheck` verts ; cocher ;
  commit.

### Tâche 2 : `c-partner-grid`

**Fichiers** : créer `src/composants/PartnerGrid/{PartnerGrid.tsx,partner-grid.scss}`, la démonstration
(`page.tsx`, `textes.ts`, sur le modèle de `c-empty-state/`), `docs/composants/c-partner-grid.md` ; tests
`PartnerGrid.test.tsx`, `page.test.tsx`, `e2e/tests/demo/c-partner-grid.spec.ts`.

**Interfaces** :
- Consomme : `Partenaires` (tâche 1), `Photo`, le dictionnaire `partenaires`, `imageDemo` de la démonstration
  `c-photo/images` (démonstration seule).
- Produit : `PartnerGrid(p: { niveaux: Partenaires['niveaux']; langue: Langue }): ReactNode`.

**Structure**
- Aucun niveau : rend `null`. Un niveau sans partenaire est ignoré.
- Par niveau : `<section class="c-partner-grid__niveau c-partner-grid__niveau--<cle>">`, `h2` (nom du niveau),
  `<ul role="list">`, un `li` par partenaire.
- Carte : avec `lien`, toute la carte est un `<a class="c-partner-grid__carte" href={lien}>` (même onglet) ; sans lien,
  un `div` de même classe.
- Avec image : `div.c-partner-grid__zone` contenant `<Photo image sizes="(min-width: 768px) 320px, 45vw">` **sans
  description** (le nom écrit dessous nomme le partenaire), puis `h3.c-partner-grid__nom`.
- Sans image : le seul `h3.c-partner-grid__nom.c-partner-grid__zone`, à la place du logo.
- Puis `p.c-partner-grid__description` (omis si vide), avec `lang={p.langue}` s'il diffère de la page ; puis, avec lien,
  `span.c-partner-grid__site` : `siteOfficiel` suivi de ` ↗` en `aria-hidden`.

**Styles** (27a, 27b)
- `h2` : `$font-display`, `$weight-bold`, capitales, `letter-spacing: $tracking-kicker`, `type(meta)`, filet
  `1px solid $color-ink` dessous, `padding-bottom: sp(2)`.
- Espace entre niveaux : `sp(6)`, `sp(10)` dès `md`.
- Grille : 2 colonnes, `gap: sp(3)` ; dès `md` 3 colonnes, `gap: sp(4)` ; dès `lg`, 4 colonnes pour `--officiels` et
  `--locaux` seulement. `li` en `display: flex`, cartes de même hauteur par rangée.
- Carte : colonne, `gap: sp(2)` et `padding: sp(3)` (dès `md` : `sp(3)` et `sp(5)`), bordure `1px solid $color-line`,
  `$radius-box`, `min-width: 0`, `overflow-wrap: anywhere`, sans soulignement ; `a` au survol et au focus : bordure
  `$color-ink`.
- Zone : fond `$color-surface-alt`, `$radius-media`, contenu centré, `min-height: sp(14)` (56 px) ; dès `md`, selon le
  niveau : institutions `calc(#{sp(12)} * 2)` (96), fédérations `sp(20)` (80), officiels `sp(18)` (72), locaux `sp(16)`
  (64). La photo a la hauteur de la zone moins `sp(4)`, `object-fit: contain`.
- Logo : `.c-photo { filter: grayscale(1) }` ; `filter: none` quand la carte est survolée ou a le focus visible. Sans
  transition.
- Nom : `$weight-bold`, `type(label)`, puis `type(body)` dès `md` ; en zone (sans logo) : centré, `$color-ink-2`,
  `padding: sp(2)`. Description : `type(label)`, `$color-ink-2`. « Site officiel » : `type(meta)`, `$weight-medium`,
  `margin-top: auto`.

**Démonstration** (noms « … (démo) », liens sous `https://example.org/`) : `data-cas="niveaux"` les quatre niveaux, avec
et sans logo, avec et sans lien ; `data-cas="long"` nom et description longs, plus un nom d'un seul mot de 40 caractères.

**Fiche** : format du registre (`docs/composants/README.md`), rôle, signature, règles ci-dessus, Lot « Fédération,
partenaires ».

- [ ] **Étape 1** : tests, vus en échec.
  - `les niveaux sont titrés dans l'ordre reçu, les partenaires aussi` (FR et EN).
  - `un niveau sans partenaire n'a pas de titre` ; `aucun niveau : rien`.
  - `avec lien, la carte entière est un lien qui porte « Site officiel »` ; `sans lien, ni <a> ni « Site officiel »`.
  - `sans logo, le nom tient lieu de logo, une seule fois` ; `avec logo, image décorative (alt="") et nom écrit`.
  - `description vide : aucun paragraphe` ; `description servie en français sous /en : lang="fr" sur elle seule`.
  - e2e démo : `conforme en FR et EN` (`verifierDemo`) ; `colonnes selon la largeur` (2 à 375 ; 3 à 768 ; à partir de
    1024, 4 pour officiels et locaux, 3 pour les deux autres, d'après les positions `x` distinctes) ; `le logo est gris,
    en couleur au survol` (`toHaveCSS('filter', …)`) ; `en couleur au focus clavier` (`Tab` puis `focus()`, même
    contrôle) ; `aucun nom ne sort de sa carte` (`scrollWidth <= clientWidth` pour chaque carte du cas `long`).
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/composants/PartnerGrid apps/web/src/app/[langue]/(demo)/demo/composants/c-partner-grid"`,
  `make e2e ARGS="tests/demo/c-partner-grid.spec.ts"`, `make lint` verts ; captures relues ; cocher ; commit.

### Tâche 3 : page `/partenaires`, tests navigateur et poids

**Fichiers** : créer sous `src/app/[langue]/(site)/partenaires/` : `page.tsx`, `partenaires.scss` ; créer
`poids/partenaires.json` ; tests `page.test.tsx` (même dossier), `e2e/tests/partenaires.spec.ts`.

**Interfaces** :
- Consomme : `lirePartenaires`, `PartnerGrid`, `Breadcrumb`, `Button`, `ErrorState`, `LangNotice`, `adresseDisponible`,
  `metadonnees`, `localiser`.
- Produit : la page et ses métadonnées (`titre`, `description: chapo`, `chemin: '/partenaires'`, indexée). Langue
  inconnue : `notFound()`. `generateMetadata` n'appelle pas l'API.

**Comportement**
- `<main class="p-partenaires">` dans `.l-container` : fil d'Ariane (`federation`, avec
  `href: adresseDisponible('federation', langue)` ; puis `titre`), `h1`, chapô, contenu.
- Contenu lu : mention puis `PartnerGrid`, puis l'appel.
- Mention : si `langue` diffère de la langue d'au moins une description **non vide**, rendre une seule fois
  `<LangNotice langue={langue} langueServie="fr" />` avant la grille (la grille pose elle-même
  `lang="fr"` sur chaque description ; ne pas envelopper la grille).
- Appel « Devenir partenaire » : `const contact = adresseDisponible('contact', langue)` ; rendu seulement si défini :
  `<section class="p-partenaires__devenir">`, `h2`, texte, `<Button href={`${contact}?objet=partenariat`} taille={48}>`.
  Il est rendu aussi quand aucun niveau n'existe.
- Aucun partenaire : titre, chapô et appel seuls, sans état vide (§ 13 : section vide masquée).
- `indisponible` : fil d'Ariane, `h1`, `<meta name="robots" content="noindex" />`, `ErrorState`
  (`chemin="/partenaires"`, `parametres={{}}`), sans appel.

**Styles** : comme `actualites.scss` pour le `h1` (`display-title(h1)`) ; chapô `type(body)`, `$color-ink-2`,
`max-width: $intro-max` ; marge basse du contenu `sp(8)`, `sp(16)` dès `md`. Appel : fond `$color-surface-alt`,
`$radius-card`, `padding: sp(5)`, `gap: sp(3)`, `margin-top: sp(7)`, bouton pleine largeur sous `md` ; dès `md` :
`padding: sp(10)`, grille `1fr auto`, `gap: sp(8)`, `margin-top: sp(14)`, titre et texte à gauche, bouton à droite.
Titre de l'appel : `display-title(h3)` ; texte `max-width: $intro-max`.

**Poids** : `{ "chemin": "/partenaires", "type": "standard" }`.

- [ ] **Étape 1** : tests de page (fausse API), vus en échec.
  - `titre, chapô et niveaux servis` ; `demande à l'API la langue de la page`.
  - `contact fermé : ni « Devenir partenaire » ni lien vers le contact`.
  - `contact ouvert : le bouton mène à /contact?objet=partenariat` et `à /en/contact?objet=partenariat`.
  - `aucun partenaire : aucun niveau ni état vide, l'appel reste`.
  - `« La Fédération » n'est un lien que si la page est disponible` (les deux cas).
  - `sous /en, une seule mention pour deux descriptions en français` ; `aucune mention` en FR, en EN tout traduit, et
    pour une description vide servie en `fr`.
  - `panne : c-error-state, Réessayer vers /partenaires (et /en/partenaires), noindex, pas d'appel`.
  - métadonnées : `titre, description, canonique et hreflang` ; `langue inconnue : 404`.
- [ ] **Étape 2** : implémenter ; `make test-cible T="apps/web/src/app/[langue]/(site)/partenaires"` et
  `make typecheck` verts.
- [ ] **Étape 3** : tests navigateur (données de `make e2e-fixtures`, adresse ouverte directement ; aucun nom ni total
  figé), chacun vu en échec en cassant le comportement visé.
  - `/partenaires` puis `/en/partenaires` : `200, accessible, sans débordement`, capture
    `resultats/captures/partenaires-<langue>-<largeur>.png`.
  - `les quatre niveaux dans l'ordre` (textes des `h2` de `.c-partner-grid`).
  - `descriptions et « Site officiel » visibles à toutes les largeurs` ; `contenu ≤ 1440 px`.
  - `« Devenir partenaire » suit le registre` : si `ADRESSES_DISPONIBLES` (`../outils/adresses`) contient `/contact`, le
    lien « Nous contacter » a `href="/contact?objet=partenariat"`, sinon aucun `a[href*="objet=partenariat"]`.
  - `aucun lien interne mort` : tout `a[href^="/"]` de `main` répond 200.
  - `sous /en, au plus une mention, présente si un texte porte lang="fr"`.
  - sans JavaScript (`test.use({ javaScriptEnabled: false })`) : niveaux et liens « Site officiel » présents.
- [ ] **Étape 4** : `make e2e-fixtures`, `make e2e ARGS="tests/partenaires.spec.ts"` verts aux cinq largeurs ; comparer
  les captures à 27a (1440) et 27b (375) ; `make poids` vert (un dépassement se corrige) ; cocher ; commit.

### Tâche 4 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src"`.
- [ ] `make coverage-diff BASE=feature/federation` : 100 % du code modifié.
- [ ] `make check-generated` et `make migrations-check` (aucun fichier généré ni migration dans ce lot).
- [ ] `make e2e-fixtures`, `make e2e` complet et `make poids`, avec le jeton e2e du superviseur.
- [ ] Périmètre :
  `make devteam-perimetre LOT=13-partenaires PLAN=docs/superpowers/plans/federation/13-partenaires.md BASE=origin/feature/federation` ;
  attendu : « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée, jamais le plan modifié pour la
  faire disparaître).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
