# Lot 3 — Gabarit des pages légales — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : livrer `c-legal-layout` (`LegalLayout`) : fil d'Ariane, sélecteur, titre, version, impression, bandeau
provisoire, sommaire, articles, encadré de contact, types `VersionLegale` et dictionnaires. Le lot n'appelle pas l'API :
il se prouve par sa démonstration.

**Architecture** : `LegalLayout` est un composant serveur qui reçoit une `VersionLegale` et rend tout le contenu de
`<main>`. Deux petits composants clients : `Sommaire` (liens d'ancre rendus par le serveur, marque de l'article en cours
ajoutée après hydratation) et `BoutonImpression`. L'impression est du CSS (`@media print`) dans le gabarit, l'en-tête et
le pied de page. `CategoryFilter`, `Breadcrumb`, `ArticleBody`, `LangNotice` et `Button` sont réutilisés sans
modification.

**Stack** : Next.js 16 (App Router), React 19, TypeScript, SCSS natif, Vitest (+ jsdom, Testing Library), Playwright, axe.

**Spec** : `docs/superpowers/specs/2026-12-24-2c-pages-legales-404.md`, § 4, 6, 10 et 13 (« Organisation du travail » ;
elle fait autorité). Textes : `docs/superpowers/specs/2026-12-24-2c-textes-legaux.md`. Maquettes : écrans 36a et 36b
(`design/source/Legal.dc.html`, `design/screens/L6-utilitaires/Legal.jpg`). Plan de la mission `pages-legales`,
lot 3-gabarit-legal, sur 4 lots.

## Exécution

- **Mission** : `pages-legales` · **Issue** : à créer
- **Branche** : `feature/pages-legales-3-gabarit-legal` · **Base** : `feature/pages-legales` · **Profil** : complet
- **Dépendances** : aucune.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- Un commit par tâche autorisé sur la branche du lot : Conventional Commits en français, une ligne, sans numéro
  d'issue, sans trailer, jamais de co-auteur IA. Jamais de `--force` ni de `--no-verify`.

## Avancement

Statut : ✅ terminé · Prochaine tâche : aucune

- [x] **Tâche 1** Types, dictionnaires, date et token · `feature/pages-legales-3-gabarit-legal`
- [x] **Tâche 2** `Sommaire` et marque de l'article en cours
- [x] **Tâche 3** `BoutonImpression`
- [x] **Tâche 4** `LegalLayout` et sa mise en page à l'écran
- [x] **Tâche 5** Démonstration et fiche
- [x] **Tâche 6** Tests navigateur à l'écran et contrôle visuel
- [x] **Tâche 7** Impression
- [x] **Tâche 8** Vérification du lot

> Reprise : (vide)

## Fichiers du lot (exclusifs)

- `apps/web/src/api/legal*.ts` [nouveau]
- `apps/web/src/i18n/dictionnaires/legal.*` [nouveau]
- `apps/web/src/composants/LegalLayout/**` [nouveau]
- `apps/web/src/composants/SiteHeader/*.scss` (impression seule)
- `apps/web/src/composants/SiteFooter/*.scss` (impression seule)
- `apps/web/src/styles/**` (un token et son test)
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-legal-layout/**` [nouveau]
- `apps/web/e2e/tests/demo/c-legal-layout.spec.ts` [nouveau]
- `docs/composants/c-legal-layout.md` [nouveau]
- `docs/superpowers/plans/pages-legales/3-gabarit-legal.md` (ce plan : Avancement)

## Fichiers en lecture seule

Tout le reste, en particulier : `apps/web/src/composants/{ArticleBody,CategoryFilter,Breadcrumb,LangNotice,Button,Demo}/**`,
les `*.tsx` et `*.ts` de `apps/web/src/composants/{SiteHeader,SiteFooter}/`, `apps/web/src/api/{contenus,schema.d}.ts`,
`apps/web/src/i18n/{formats,dictionnaire,langues,metadonnees}.ts`, `apps/web/src/i18n/dictionnaires/habillage.*`,
`apps/web/src/{fiches/**,config/**,proxy.ts}`, `apps/web/src/app/[langue]/(site)/**`, `apps/web/e2e/outils/**`,
`apps/web/e2e/playwright.config.ts`, `apps/api/**`, `scripts/**`.

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. 100 % du code modifié couvert, démonstration comprise.
- Pas de mock de la base ni de l'ORM ; fabriques pour les données. Ni `retry` ni attente fixe. Ne pas changer le code de
  production pour faire passer un mauvais test : le signaler.
- Toutes les commandes passent par `make` ; `test-cible` et `coverage-diff` ne tournent jamais en même temps.
- Aucun framework CSS ; couleurs, tailles, espacements et points de rupture tirés des tokens seuls ; BEM ; mobile d'abord
  (375 px, puis `mq()`) ; contenu limité par `.l-container`.
- Composants serveur par défaut ; aucun texte en dur dans un composant client (textes reçus en propriétés) ; prévoir
  30 % de longueur en plus pour l'anglais.
- WCAG 2.1 AA (contraste 4,5:1, focus visible, clavier, `prefers-reduced-motion`) ; contenu et liens utilisables sans
  JavaScript.
- Noms et signatures du contrat du § 13 : ne pas les changer.
- Dépôt public : la démonstration n'a aucune donnée réelle.

## Décisions de ce lot

| Sujet | Décision | Raison |
|---|---|---|
| Numéros d'article et de sommaire | `$color-ink-3` (#6a6a6a, 5,4:1), pas le gris #8a8a8a de la maquette | #8a8a8a donne 3,45:1 sur blanc, sous 4,5:1 (CLAUDE.md) ; le titre d'article de 18 px sur mobile n'est pas un « grand texte » |
| Titres | `display-title(h1)` et `display-title(article-h2)` | Rajdhani capitales (§ 4) |
| Corps | `c-article-body` avec ses tailles (17 / 18 px) ; seule sa marge `auto` est annulée dans la colonne | Même rendu que les actualités (§ 5) |
| Sommaire | Une seule `<nav>`, deux variantes (`details` sous `lg`, liste fixe à partir de `lg`), l'autre en `display: none` | Un seul sommaire dans l'arbre d'accessibilité ; ne dépend pas du forçage d'un `details` fermé en CSS |
| Ancres | `id` = clé sur la `<section>` de l'article, `scroll-margin-top: sp(4)` | L'en-tête du site n'est pas collant (vérifié dans `site-header.scss`) |
| Encadré et fil d'Ariane à l'impression | Masqués | Habillage et navigation, absents de la liste imprimée du § 6 |

---

### Tâche 1 : types, dictionnaires, date et token

**Fichiers :**
- Créer : `apps/web/src/api/legal.ts`, `apps/web/src/i18n/dictionnaires/legal.{fr,en}.ts`,
  `apps/web/src/composants/LegalLayout/date.ts`
- Modifier : `apps/web/src/styles/abstracts/_tokens.scss`
- Test : `apps/web/src/i18n/dictionnaires/legal.test.ts`, `apps/web/src/composants/LegalLayout/date.test.ts`,
  `apps/web/src/styles/tokens.test.ts`

**Interfaces :**
- Consomme : `Bloc` (`@/api/contenus`), `Langue` (`@/i18n/langues`), `Traduction` (`@/i18n/dictionnaire`).
- Produit :

```ts
// api/legal.ts : types seuls, repris du contrat sans changement
export type CleLegale = 'mentions-legales' | 'cgu' | 'confidentialite' | 'protection-des-mineurs';
export type VersionLegale = {
  document: CleLegale;
  numero: string;
  mis_a_jour_le: string; // AAAA-MM-JJ
  provisoire: boolean;
  langue: Langue; // langue servie
  introduction: string;
  articles: { cle: string; titre: string; corps: Bloc[] }[];
};

// composants/LegalLayout/date.ts : « 24 décembre 2026 », « 1er juin 2026 », « 24 December 2026 » ; lu et écrit en UTC
export function formaterJour(jour: string, langue: Langue): string;
```

Dictionnaire `legal` (`en` typé `Traduction<typeof fr>`) :

| Clé | `fr` | `en` |
|---|---|---|
| `titres['mentions-legales']` | Mentions légales | Legal notice |
| `titres.cgu` | Conditions générales d'utilisation | Terms of use |
| `titres.confidentialite` | Politique de confidentialité | Privacy policy |
| `titres['protection-des-mineurs']` | Protection des mineurs | Protection of minors |
| `filAriane` | Fil d’Ariane | Breadcrumb |
| `selecteur` | Documents légaux | Legal documents |
| `misAJour` | Dernière mise à jour : | Last updated: |
| `version(n)` | `version ${n}` | `version ${n}` |
| `imprimer` | Imprimer ou enregistrer en PDF | Print or save as PDF |
| `provisoire` | Document provisoire. Ce texte n'a pas encore été validé par un juriste. | Provisional document. This text has not yet been approved by a lawyer. |
| `traduction` | Traduction anglaise fournie à titre d'information. La version française fait foi. | English translation for information only. The French version prevails. |
| `sommaire` | Sommaire | Contents |
| `compte(n)` | `1 article` / `${n} articles` | `1 article` / `${n} articles` |
| `article` | Art. | Art. |
| `contact.avant` | `Une question sur ce document ? Utilisez le ` | `A question about this document? Use the ` |
| `contact.lien` | formulaire de contact | contact form |
| `contact.apres` | . | . |

`provisoire` en français est le texte exact de la spec (apostrophe droite comprise).

Token : `$toc-width: 280px; // colonne du sommaire des pages légales`, dans la section « Fédération » ou à sa suite.

- [ ] **Étape 1** : tests, vus en échec : `['$toc-width', '280px']` dans `tokens.test.ts` ; `legal.test.ts` (les quatre
  titres longs dans chaque langue ; texte provisoire français et mention anglaise mot pour mot ; `compte(1)` et
  `compte(5)`) ; `date.test.ts` (les trois exemples ci-dessus ; `2026-01-01` ne glisse pas d'année).
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** :
  `make test-cible T="apps/web/src/styles apps/web/src/i18n/dictionnaires/legal.test.ts apps/web/src/composants/LegalLayout"`,
  `make typecheck` ; cocher l'Avancement ; commit `feat(site): pose les types et les textes des pages légales`.

---

### Tâche 2 : `Sommaire` et marque de l'article en cours

**Fichiers :**
- Créer : `apps/web/src/composants/LegalLayout/{Sommaire.tsx,courant.ts}`
- Test : `apps/web/src/composants/LegalLayout/{Sommaire.test.tsx,courant.test.ts}`

**Interfaces :**
- Consomme : rien d'autre que ses propriétés.
- Produit :

```ts
// courant.ts : règle pure
export function articleCourant(
  positions: { cle: string; haut: number }[], // bord haut de chaque article, relatif à l'écran, dans l'ordre
  ecran: { hauteur: number; enBas: boolean },
  vise?: string, // clé de l'ancre de l'adresse
): string | undefined;

// Sommaire.tsx, 'use client' : textes reçus en propriétés, déjà traduits
export function Sommaire(p: {
  titre: string; // « Sommaire »
  resume: string; // « Sommaire · 5 articles »
  articles: { cle: string; titre: string }[];
  lang?: Langue; // langue des titres, si elle diffère de la page
}): ReactNode;
```

Règle de `articleCourant`, avec `seuil = hauteur / 3` :
1. si `vise` désigne un article dont le haut est entre 0 et `seuil` (entre 0 et `hauteur` en bas de page), c'est lui ;
2. sinon, en bas de page, le dernier ;
3. sinon, le dernier dont le haut est ≤ `seuil` ; aucun avant le premier article.

Rendu de `Sommaire` :

```html
<nav class="c-legal-layout__sommaire" aria-label="{titre}">
  <details class="c-legal-layout__repli">
    <summary class="c-legal-layout__resume">{resume}</summary>
    <ol role="list" class="c-legal-layout__liste" lang?>…</ol>
  </details>
  <div class="c-legal-layout__fixe">
    <p class="c-legal-layout__sommaire-titre">{titre}</p>
    <ol role="list" class="c-legal-layout__liste" lang?>…</ol>
  </div>
</nav>
<!-- élément : <li><a class="c-legal-layout__entree" href="#{cle}" aria-current="location"?>
       <span class="c-legal-layout__rang">{rang}</span><span>{titre}</span></a></li> -->
```

Liens `<a href="#cle">` ordinaires, jamais `next/link`. Aucun `aria-current` au rendu du serveur. Dans un `useEffect` :
calcul immédiat, puis sur `scroll` (`passive`), `resize` et `hashchange`, au plus une fois par image
(`requestAnimationFrame`) ; articles lus par `document.getElementById(cle)` ; `enBas` =
`scrollY + innerHeight >= documentElement.scrollHeight - 2` ; écouteurs et image en attente retirés au démontage. Aucune
annonce (`aria-live` inutile).

- [ ] **Étape 1** : tests, vus en échec :
  - `courant.test.ts` : `test.each` sur les trois règles, plus : liste vide → `undefined` ; ancre inconnue ignorée ;
    deux articles courts sous le seuil avec ancre sur le premier → le premier.
  - `Sommaire.test.tsx` : rendu serveur (`renderToStaticMarkup`) : une seule `nav`, deux listes aux mêmes liens `#cle`
    numérotés, pas d'`aria-current`, `lang` posé seulement s'il est donné. Sous `// @vitest-environment jsdom` :
    `getBoundingClientRect` des articles et `requestAnimationFrame` posés par le test ; un défilement déplace la marque
    (les deux listes), un changement d'ancre aussi ; après démontage, plus aucun écouteur ne calcule.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/web/src/composants/LegalLayout` ; commit
  `feat(site): ajoute le sommaire des pages légales`.

---

### Tâche 3 : `BoutonImpression`

**Fichiers :**
- Créer : `apps/web/src/composants/LegalLayout/BoutonImpression.tsx`
- Test : `apps/web/src/composants/LegalLayout/BoutonImpression.test.tsx`

**Interfaces :**
- Consomme : `Button` (`@/composants/Button/Button`).
- Produit : `BoutonImpression({ libelle }: { libelle: string }): ReactNode`, composant client.

Modèle d'hydratation : `apps/web/src/defilement/BoutonPause.tsx` (`useSyncExternalStore`, `null` côté serveur). Rend
`<Button variante="secondaire" taille={44} className="c-legal-layout__imprimer" onClick={() => window.print()}>`.

- [ ] **Étape 1** : tests (jsdom), vus en échec : rendu serveur vide ; dans le navigateur, un bouton nommé `libelle` ;
  un clic appelle `window.print` une fois (espion posé par le test).
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/web/src/composants/LegalLayout` ; commit
  `feat(site): ajoute le bouton d'impression des pages légales`.

---

### Tâche 4 : `LegalLayout` et sa mise en page à l'écran

**Fichiers :**
- Créer : `apps/web/src/composants/LegalLayout/{LegalLayout.tsx,legal-layout.scss}`
- Test : `apps/web/src/composants/LegalLayout/LegalLayout.test.tsx`

**Interfaces :**
- Consomme : tâches 1 à 3 ; `Breadcrumb`, `CategoryFilter`, `ArticleBody`, `LangNotice` ; `habillage.rubriques.legal`
  (lecture).
- Produit : la signature du contrat, sans changement :

```ts
export function LegalLayout(p: {
  langue: Langue;
  version: VersionLegale;
  documents: { cle: CleLegale; href: string }[];
  adresse: string;
  contact?: string;
}): ReactNode;
```

Structure, dans cet ordre (le `<main>` appartient à l'appelant ; `LegalLayout` n'en pose pas) :

```html
<div class="c-legal-layout">
  <p class="c-legal-layout__sigle">FBSE</p>                       <!-- impression seule -->
  <div class="c-legal-layout__entete"><div class="l-container">
    Breadcrumb : [rubriques.legal sans lien, titres[document]]
    CategoryFilter : libelle = selecteur ; un filtre par `documents`, actif si cle = version.document
    <div class="c-legal-layout__tete">
      <h1 class="c-legal-layout__titre">titres[document]</h1>
      <p class="c-legal-layout__maj">misAJour <time datetime="AAAA-MM-JJ">formaterJour</time> · version(numero)</p>
      <div class="c-legal-layout__actions"><BoutonImpression /></div>
    </div>
    <p class="c-legal-layout__provisoire">provisoire</p>           <!-- si version.provisoire -->
    <p class="c-legal-layout__traduction">traduction</p>           <!-- si version.langue === 'en' -->
    <LangNotice langue langueServie={version.langue} />            <!-- sans enfant : la mention seule -->
  </div></div>
  <div class="l-container c-legal-layout__corps">
    <Sommaire lang? />
    <div class="c-legal-layout__colonne">
      <div class="c-legal-layout__texte" lang?>
        <p class="c-legal-layout__introduction">introduction</p>
        <section class="c-legal-layout__article" id="{cle}">
          <h2 class="c-legal-layout__titre-article">
            <span class="c-legal-layout__numero">Art. {rang}</span> <span>titre</span>
          </h2>
          <ArticleBody blocs={corps} langue={p.langue} />
        </section> …
      </div>
      <p class="c-legal-layout__contact">avant <a href={contact}>lien</a>apres</p>   <!-- si contact -->
    </div>
  </div>
  <p class="c-legal-layout__adresse">{adresse}</p>                 <!-- impression seule -->
</div>
```

`lang={version.langue}` sur `__texte` et sur les listes du sommaire seulement si `version.langue !== langue`.
`ArticleBody` reçoit la langue **de la page** (localisation des liens `/contact`).

`legal-layout.scss` :
- `__sigle`, `__adresse` : `display: none` à l'écran.
- `__entete` : `border-bottom: 1px solid $color-line`, pleine largeur.
- `__titre` : `display-title(h1)` ; `__titre-article` : `display-title(article-h2)` ; `overflow-wrap: anywhere` sur les
  titres, l'introduction, les entrées du sommaire et l'adresse ; `min-width: 0` sur les enfants de grille et de flex.
- `__tete` : empilé à 375 px (bouton pleine largeur), titre et date à gauche, bouton à droite à partir de `md`.
- `__actions` : `min-height: $control-md` (place réservée, pas de saut à l'hydratation) ;
  `@media (scripting: none) { display: none; }`.
- `__provisoire` : bordure `$color-ink`, fond `$color-surface-alt`, texte `$color-ink` (ni rouge ni jaune ; la bordure
  tient à l'impression, qui n'imprime pas les fonds).
- `__numero`, `__rang` : `$color-ink-3`.
- `__corps` : une colonne ; à partir de `lg`, `grid-template-columns: $toc-width minmax(0, 1fr)`, `gap: sp(12)`,
  `sp(20)` à partir de `xl`. `__colonne` : `max-width: rem($reading-width)`.
- `__colonne .c-article-body { margin-inline: 0; }`.
- `__article` : `border-top`, `padding-top: sp(6)`, `scroll-margin-top: sp(4)`.
- `__repli` visible sous `lg`, `__fixe` à partir de `lg` (l'autre en `display: none`). `__resume` et `__entree` : 44 px de
  haut au moins. À partir de `lg`, `__sommaire` : `position: sticky; top: sp(6); align-self: start;
  max-height: calc(100vh - #{sp(12)}); overflow-y: auto`, anneau de focus non rogné (`outline-offset: -2px`).
- `__entree[aria-current]` : fond `$color-surface-alt`, `box-shadow: inset 2px 0 0 $color-ink`, `$weight-medium` (jamais
  la couleur seule).

- [ ] **Étape 1** : tests (`renderToStaticMarkup`, fabrique `version()` dans le test), vus en échec :
  - un seul `h1` (titre long), un `h2` par article, aucun `<main>`, numéros `Art. 1…n`, `id` = clés ;
  - ordre : fil d'Ariane, sélecteur, `h1`, date et version, bandeau, sommaire, introduction, articles, encadré ;
  - fil d'Ariane : « Légal » sans lien puis le titre ; sélecteur : quatre `href` reçus, un seul `aria-current` ;
  - bandeau présent si `provisoire`, absent sinon ;
  - `fr`/`fr` : ni mention de traduction, ni `c-lang-notice`, ni `lang` ; `en`/`en` : mention anglaise exacte, sans
    `c-lang-notice` ; `en`/`fr` : `c-lang-notice`, pas de mention, `lang="fr"` sur le texte et les listes du sommaire ;
  - lien `/contact` d'un article : `/en/contact` sur une page anglaise ;
  - encadré masqué sans `contact` ; adresse et sigle présents dans le HTML ;
  - « [à compléter : …] » rendu tel quel ; un seul article : « Sommaire · 1 article ».
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/composants/LegalLayout apps/web/src/styles"`, `make lint`,
  `make typecheck` ; commit `feat(site): ajoute le gabarit des pages légales`.

---

### Tâche 5 : démonstration et fiche

**Fichiers :**
- Créer : `apps/web/src/app/[langue]/(demo)/demo/composants/c-legal-layout/{page.tsx,versions.ts,demo-legal.scss}`,
  `docs/composants/c-legal-layout.md`
- Test : `…/c-legal-layout/page.test.tsx`

**Interfaces :**
- Consomme : `LegalLayout`, `SiteHeader`, `SiteFooter`, `SkipLink`, `metadonnees`.
- Produit : `/demo/composants/c-legal-layout?etat=…`, support des tests navigateur.

`LegalLayout` porte le seul `h1` et des `id` : **un état par affichage**, jamais `PageDemo` ni plusieurs exemples sur la
même page. La page reproduit l'habillage du site pour que l'impression et le sommaire collant se prouvent :
`SkipLink`, `SiteHeader`, `<div id="contenu" tabIndex={-1}><main>`, liens d'état
(`<nav class="c-demo-legal__etats l-container">`, `aria-label` traduit, masquée à l'impression), `LegalLayout`,
`SiteFooter`.

| `etat` | Version montrée |
|---|---|
| `provisoire` (défaut, et toute valeur inconnue) | Protection des mineurs, 5 articles, paragraphes, liste, lien `/contact`, un « [à compléter : …] », langue de la page |
| `validee` | La même, `provisoire: false`, `numero: '1.0'` |
| `non-traduite` | Contenu français, `langue: 'fr'`, quelle que soit la langue de la page |
| `longue` | CGU, 12 articles de plusieurs paragraphes, titres longs, un mot et une adresse de plus de 60 caractères |
| `article-unique` | Un article, sans `contact` |

`documents` : les quatre clés, `href` = adresses localisées des pages (`/mentions-legales`, …). `adresse` :
`https://fbse.bj/protection-des-mineurs` (préfixe `/en` en anglais). `contact` : `localiser(langue, '/contact')`. Textes
inventés dans `versions.ts` (`fr` et `en`), sans donnée réelle.

Fiche : écrans, code, textes, démonstration, pages (lot 4), lot, signature, comportements (sélecteur, bandeau, langues,
sommaire, sans JavaScript, impression), décisions de ce plan (gris des numéros, deux variantes du sommaire) et la
remarque que `CategoryFilter` ne fait pas défiler jusqu'à la pastille active sur petit écran.

- [ ] **Étape 1** : `page.test.tsx` (modèle : `c-document-list/page.test.tsx`), vus en échec : chaque état en `fr` et
  `en` (un seul `h1`, un seul `main`, marque attendue de l'état) ; état inconnu → provisoire ; métadonnées non indexées ;
  langue inconnue → 404.
- [ ] **Étape 2** : implémenter, puis la fiche.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/app/[langue]/(demo)/demo/composants/c-legal-layout"` ; commit
  `feat(site): ajoute la démonstration du gabarit légal`.

---

### Tâche 6 : tests navigateur à l'écran et contrôle visuel

**Fichiers :**
- Créer : `apps/web/e2e/tests/demo/c-legal-layout.spec.ts`
- Modifier (corrections) : fichiers du gabarit

**Interfaces :**
- Consomme : la démonstration ; `verifierDemo`, `verifierPageDemo`, `zonesTropPetites`, `attendreHydratation`.
- Produit : la preuve aux cinq largeurs.

- [ ] **Étape 1** : pile du lot lancée, `make e2e-fixtures`, puis écrire les tests :
  - `'conforme en FR et EN'` : `verifierDemo(page, info, 'c-legal-layout')`.
  - `'chaque état : accessible, sans débordement, en FR et EN'` : `verifierPageDemo` sur les quatre autres états
    (capture par état).
  - `'un seul sommaire annoncé, repliable sous 1024 px, fixe au-delà'` : `getByRole('navigation', { name: 'Sommaire' })`
    en compte un ; sous 1024, liens cachés avant ouverture du `summary`, puis visibles ; au-delà, `summary` caché et
    liens visibles ; dans les deux cas, autant de liens visibles que d'articles.
  - `'le sommaire s’emploie au clavier'` : Entrée sur le `summary` (sous 1024), tabulation jusqu'à une entrée, Entrée :
    l'adresse finit par `#cle` et le titre est dans l'écran (`toBeInViewport`).
  - `'une adresse avec ancre arrive sur l’article, titre visible'` : `goto` avec `#cle` d'un article du milieu de
    l'état `longue` ; haut du `h2` ≥ 0 et dans le premier tiers de l'écran.
  - `'l’article en cours est marqué pendant la lecture'` : après `attendreHydratation`, `scrollIntoView` d'un article :
    son entrée visible porte `aria-current="location"`, une seule ; en bas de page, la dernière.
  - `'à partir de 1024 px, le sommaire reste à l’écran'` : après défilement en bas de la colonne, `toBeInViewport`.
  - `'cibles de 44 px'` : `zonesTropPetites` sur les pastilles, les entrées visibles, le résumé, le bouton.
  - `describe('sans JavaScript')` avec `test.use({ javaScriptEnabled: false })` : contenu et sélecteur présents, sommaire
    ouvrable et lien d'ancre fonctionnel, aucun bouton, aucun `aria-current="location"`.
  - `'le bouton ouvre l’impression'` : `window.print` remplacé par un compteur (`page.addInitScript`), clic, compteur
    à 1.
  - `'la place du bouton est réservée'` : `min-height` calculée de `__actions` égale à 44 px, et boîte de même hauteur
    une fois le bouton affiché (aucun saut à l'hydratation).
- [ ] **Étape 2** : `make e2e ARGS="tests/demo/c-legal-layout.spec.ts"` (jeton e2e) ; corriger jusqu'au vert.
- [ ] **Étape 3** : **contrôle visuel** des captures de `apps/web/e2e/resultats/captures/` à 375, 768, 1024, 1440 et
  1920 px, `fr` et `en`, comparées à `design/screens/L6-utilitaires/Legal.jpg` (écarts admis : § 4 de la spec et
  « Décisions de ce lot ») : alignement de l'en-tête et de la colonne, styles d'`ArticleBody` dans la colonne, aucune
  ligne coupée. Corriger, relancer.
- [ ] **Étape 4** : cocher l'Avancement ; commit `test(site): prouve le gabarit légal aux cinq largeurs`.

---

### Tâche 7 : impression

**Fichiers :**
- Modifier : `apps/web/src/composants/LegalLayout/legal-layout.scss`,
  `apps/web/src/composants/SiteHeader/site-header.scss`, `apps/web/src/composants/SiteFooter/site-footer.scss`,
  `…/c-legal-layout/demo-legal.scss`, `docs/composants/c-legal-layout.md`
- Test : `apps/web/e2e/tests/demo/c-legal-layout.spec.ts`

**Interfaces :**
- Consomme : classes de la tâche 4, démonstration.
- Produit : feuille imprimée du § 6 ; en-tête et pied de page masqués à l'impression sur **toutes** les pages
  (arbitrage du § 13).

- [ ] **Étape 1** : tests avec `page.emulateMedia({ media: 'print' })`, vus en échec :
  - `'la feuille porte le sigle, le titre, la version, la date, le bandeau et l’adresse'` : chacun `toBeVisible`, en
    `fr` et `en` ; état `validee` : pas de bandeau.
  - `'ni habillage, ni sélecteur, ni sommaire, ni bouton'` : `.c-site-header`, `.c-site-footer`, `.c-skip-link`,
    `.c-breadcrumb`, `.c-category-filter`, `.c-legal-layout__sommaire`, `__actions`, `__contact`,
    `.c-demo-legal__etats` : `toBeHidden` ; introduction et tous les articles visibles.
  - `'les mentions de langue s’impriment'` (`en`, et `non-traduite`).
  - `'un titre d’article n’est pas laissé seul en bas de page'` : `break-after` calculé = `avoid` sur chaque `h2`,
    `break-before` = `avoid` sur le premier bloc de chaque corps.
  - `'une page ordinaire du site s’imprime sans en-tête ni pied de page'` : sur `/`, `.c-site-header` et
    `.c-site-footer` cachés.
  - À l'écran : `__sigle` et `__adresse` cachés.
- [ ] **Étape 2** : implémenter, **à la fin** de chaque feuille (les règles `mq(lg)` doivent être écrasées, à spécificité
  égale) :
  - `site-header.scss` : `@media print { .c-site-header, .c-skip-link { display: none; } }`.
  - `site-footer.scss` : `@media print { .c-site-footer { display: none; } }`.
  - `legal-layout.scss` : `@media print` : masquer `.c-breadcrumb`, `.c-category-filter`, `__sommaire`, `__actions`,
    `__contact` (tous préfixés par `.c-legal-layout`) ; afficher `__sigle` (`$font-display`, `$weight-bold`, taille
    `logo`) et `__adresse` ; `__corps` en `display: block` ; `__colonne` sans `max-width` ; `.l-container` sans marge
    latérale ; `__titre-article { break-after: avoid; break-inside: avoid; }` ;
    `.c-article-body > :first-child { break-before: avoid; }` ; `orphans: 3; widows: 3;` sur le texte.
  - `demo-legal.scss` : masquer `.c-demo-legal__etats`.
- [ ] **Étape 3** : `make e2e ARGS="tests/demo/c-legal-layout.spec.ts"`, puis
  `make e2e ARGS="tests/demo/c-site-header.spec.ts"` et `make e2e ARGS="tests/demo/c-site-footer.spec.ts"` (non-régression) ;
  capture en média `print` à 1024 px relue.
- [ ] **Étape 4** : cocher l'Avancement ; commit `feat(site): imprime les pages légales sans habillage`.

---

### Tâche 8 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src/composants/LegalLayout apps/web/src/styles apps/web/src/i18n apps/web/src/composants/SiteHeader apps/web/src/composants/SiteFooter apps/web/src/app/[langue]/(demo)/demo/composants/c-legal-layout"`.
- [ ] `make coverage-diff BASE=feature/pages-legales` : 100 % du code modifié.
- [ ] `make check-generated` et `make migrations-check` : sans objet (ni API ni migration), les lancer quand même.
- [ ] `make e2e-fixtures` puis `make e2e` avec le jeton e2e du superviseur.
- [ ] `make poids` : sans objet (aucune page livrée, les quatre pages et leurs budgets sont au lot 4).
- [ ] Périmètre :
  `make devteam-perimetre LOT=3-gabarit-legal PLAN=docs/superpowers/plans/pages-legales/3-gabarit-legal.md BASE=origin/feature/pages-legales` ;
  attendu : « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée, jamais le plan modifié pour la faire
  disparaître).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.

## Points de revue

1. Signatures, types et noms du contrat du § 13 inchangés ; aucun composant réutilisé modifié.
2. Un seul `h1`, un `h2` par article ; un seul sommaire dans l'arbre d'accessibilité à chaque largeur.
3. Textes du bandeau et de la mention anglaise mot pour mot ; mention seulement pour une version servie en anglais ;
   sinon `c-lang-notice` et `lang="fr"`.
4. Sans JavaScript : sommaire, ancres et sélecteur fonctionnent, aucun bouton mort.
5. Impression : contenu du § 6 prouvé en média `print`, aucun habillage, sur toutes les pages pour l'en-tête et le pied.
6. Aucun débordement à 375 px avec mots longs et adresses ; contraste des numéros ≥ 4,5:1.
7. Aucune valeur de style hors tokens ; aucun texte en dur dans un composant client.

Pour toute UI : un test e2e **et** un contrôle visuel à 375, 768, 1024, 1440 et 1920 px.
