# Lot 11 — Corps d'article — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : livrer `c-article-body`, qui affiche les blocs d'un article (paragraphe, intertitre, citation, liste,
tableau, image), avec sa démonstration, son test navigateur et sa fiche.

**Architecture** : composant serveur sans appel à l'API ni `'use client'`. Trois unités : `lien.ts` (seul endroit qui
décide si un lien est permis et où il mène), `TexteRiche` (segments), `ArticleBody` (blocs). Aucun HTML venu des
données : ni `dangerouslySetInnerHTML`, ni balise construite à partir d'une chaîne.

**Stack** : Next.js 16 (App Router), React 19, TypeScript, SCSS natif, Vitest (`renderToStaticMarkup`), Playwright, axe.

**Spec** : `docs/superpowers/specs/2026-12-23-2a-accueil-actualites.md` (§ 4, 5, 8, 12, 14 « Organisation du travail » ;
elle fait autorité). Plan de la mission `accueil-actualites`, lot 11-corps, sur 14 lots.

## Exécution

- **Mission** : `accueil-actualites` · **Issue** : à créer
- **Branche** : `feature/accueil-actualites-11-corps` · **Base** : `feature/accueil-actualites` · **Profil** : web
- **Dépendances** : `2-socle-web` fusionné dans la base.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- Un commit par tâche autorisé sur la branche du lot : Conventional Commits en français, une ligne, sans numéro
  d'issue, sans trailer, jamais de co-auteur IA. Jamais de `--force` ni de `--no-verify`.

**Avant la tâche 1**, lire ce que le lot 2 a livré et s'y conformer :

- `apps/web/src/api/contenus.ts` : types `Bloc` et `Segment` (formes du § 14) ; `apps/web/src/api/images.ts` :
  `ImageServie`. Si `Bloc` est exporté ailleurs, adapter l'import, sans redéclarer le type.
- `apps/web/src/composants/Photo/` : `Photo({ image, description?, sizes, prioritaire? })` et le HTML qu'il produit.
- `apps/web/public/demo/` : noms et dimensions des images de démonstration.
- `apps/web/src/styles/abstracts/_tokens.scss` : présence des tokens ci-dessous. Un seul manque → **s'arrêter et le
  signaler** ; ne pas écrire la valeur en dur.

| Token attendu | Valeur (maquette 30a / 30b) |
|---|---|
| `$reading-width` | `680px` |
| `$color-ink-prose` | `#2a2a2a` |
| `$type-scale` `'article'` | mobile 17px, desktop 18px, lh 1.7 |
| `$type-scale` `'article-h2'` | mobile 21px, desktop 26px, lh 1.3 |
| `$type-scale` `'article-h3'` | mobile 18px, desktop 20px, lh 1.3 |
| `$type-scale` `'citation'` | mobile 19px, desktop 24px, lh 1.45 |
| `$type-scale` `'tableau'` | mobile 15px, desktop 15px, lh 1.4 |

## Avancement

Statut : ✅ fait · Prochaine tâche : aucune

- [x] **Tâche 1** Adresse d'un lien · `feature/accueil-actualites-11-corps`
- [x] **Tâche 2** Texte enrichi
- [x] **Tâche 3** Paragraphe, intertitre, citation, liste
- [x] **Tâche 4** Tableau, image et style
- [x] **Tâche 5** Démonstration, test navigateur, fiche
- [x] **Tâche 6** Vérification du lot

> Reprise : (vide)

## Fichiers du lot (exclusifs)

- `apps/web/src/composants/ArticleBody/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-article-body/**` [nouveau]
- `apps/web/e2e/tests/demo/c-article-body.spec.ts` [nouveau]
- `docs/composants/c-article-body.md` [nouveau]
- `apps/web/src/i18n/dictionnaires/corps.*` [nouveau]
- `docs/superpowers/plans/accueil-actualites/11-corps.md` (ce plan : Avancement)

## Fichiers en lecture seule

Tout le reste, en particulier `apps/web/src/{api,styles}/**`, `apps/web/src/composants/{Photo,Table,LangNotice,Demo}/**`,
`apps/web/src/i18n/{langues,dictionnaire,metadonnees}.ts`, `apps/web/public/**`, `apps/web/e2e/outils/**`,
`apps/web/package.json`. Maquette : `design/source/Actualites.dc.html`, écrans 30a (desktop) et 30b (mobile).

Besoin d'y toucher (token manquant compris) → **s'arrêter et le signaler dans l'issue**.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. 100 % du code modifié couvert, page de démonstration comprise. Ni
  `retry`, ni attente fixe, ni mock de la base ou de l'ORM. Ne jamais changer le code de production pour faire passer un
  mauvais test : le signaler.
- SCSS à côté du composant, `@use 'abstracts' as *;`, BEM, mobile d'abord. Couleurs, polices, tailles, espacements,
  rayons : tokens seulement ; petites dimensions fixes par `rem()`.
- Titres en Rajdhani capitales, intertitres compris (§ 4) ; texte courant et tableau en Geist.
- Texte : `$color-ink-3` au plus clair. Aucun vert, rouge ni jaune.
- Aucun texte en dur dans le composant : dictionnaire `corps`.

## Points de revue

1. **Sécurité des liens** (§ 5) : aucun `href` hors page interne, `http(s)://` ou `mailto:`, quelle que soit la donnée ;
   `//hôte`, `/\hôte`, `javascript:`, `data:` et les caractères de contrôle donnent du texte simple.
2. **Aucun HTML venu des données** : du `<script>` dans un texte s'affiche échappé ; un type de bloc inconnu n'affiche rien.
3. **Critère § 12** « chaque type de bloc s'affiche conformément à l'écran 30a » (part affichage ; le refus à
   l'enregistrement revient au lot 6) ; « aucune erreur d'accessibilité automatique aux cinq largeurs » (démonstration).
4. **Accessibilité** : intertitres `h2` / `h3` réels (le `h1` est à la page), citation et auteur en `figure`, `th`
   `scope="col"`, cadre de tableau focalisable et nommé, `alt` des images.
5. Sans JavaScript : tout le contenu et tous les liens sont là.
6. Les liens dans une phrase ne sont pas agrandis à 44 px (exception « en ligne » de WCAG 2.5.8).
7. **Contrôle visuel à 375, 768, 1024, 1440 et 1920 px**, FR et EN, captures comparées à 30a et 30b.

---

### Tâche 1 : adresse d'un lien

**Fichiers :**
- Créer : `apps/web/src/composants/ArticleBody/lien.ts`
- Test : `apps/web/src/composants/ArticleBody/lien.test.ts`

**Interfaces :**
- Consomme : `decomposer`, `localiser`, `Langue` (`@/i18n/langues`).
- Produit : `adresseDeLien(lien: string, langue: Langue): { href: string; externe: boolean } | null`

**Règles**, dans cet ordre :

1. `null` si le lien contient un caractère de `\u0000-\u001f` ou `\u007f` (le navigateur les retire : `/\t/hôte`
   deviendrait `//hôte`), ou si `lien !== lien.trim()`.
2. `^https?://` suivi d'au moins un caractère, ou `^mailto:` suivi d'au moins un caractère (schéma sans tenir compte de
   la casse) : `{ href: lien, externe: true }`.
3. Commence par `/`, sans `/` ni `\` en deuxième position, et sans `\` avant `?` ou `#` : page interne,
   `externe: false`.
   - Fichier (chemin, hors `?` et `#`, finissant par `.<extension>`) ou lien court (`^/[a-z]/[^/]+$`, casse ignorée) :
     `href` inchangé, ces adresses n'ont pas de version par langue (voir `src/proxy.ts`).
   - Sinon : `href = localiser(langue, decomposer(lien).chemin)`.
4. Tout le reste : `null`.

- [ ] **Étape 1** : tests `test.each`, les voir échouer.
  - « localise un lien interne » : `('/contact','fr')` → `/contact` ; `('/contact','en')` → `/en/contact` ;
    `('/actualites?categorie=competition#haut','en')` → `/en/actualites?categorie=competition#haut` ; `('/','en')` →
    `/en` ; `('/en/contact','fr')` → `/contact` ; `('/fr/contact','en')` → `/en/contact`.
  - « laisse tels quels les fichiers et les liens courts » : `/qr/a/sel-tk.png`, `/a/sel-tk`, en `en`.
  - « accepte une adresse externe » : `https://example.com/x?a=1`, `http://example.com`, `HTTPS://EXAMPLE.COM`,
    `mailto:contact@example.com` → même `href`, `externe: true`.
  - « refuse » (→ `null`) : `javascript:alert(1)`, `JavaScript:alert(1)`, ` javascript:alert(1)`,
    `data:text/html,x`, `vbscript:x`, `file:///etc/hosts`, `ftp://example.com`, `tel:+22900000000`, `//example.com`,
    `/\example.com`, `/\t/example.com` (tabulation réelle), `http:example.com`, `https://`, `mailto:`, `contact`,
    `#ancre`, `''`.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/web/src/composants/ArticleBody` vert ; cocher ; commit
  `feat: ajoute le contrôle des liens d'un article`.

---

### Tâche 2 : texte enrichi

**Fichiers :**
- Créer : `apps/web/src/composants/ArticleBody/TexteRiche.tsx`
- Test : `apps/web/src/composants/ArticleBody/TexteRiche.test.tsx`

**Interfaces :**
- Consomme : `adresseDeLien` (tâche 1), `Segment` (lot 2).
- Produit : `TexteRiche({ segments, langue }: { segments: Segment[]; langue: Langue }): ReactNode`

**Règles** : `italique` → `<em>`, `gras` → `<strong>` autour de `<em>`, lien à l'extérieur. Les segments **voisins de
même `lien`** forment un seul `<a className="c-article-body__lien">` (un lien partiellement en gras ne fait pas deux
arrêts au clavier). `http(s)` : `rel="noopener noreferrer"`, même onglet, comme le pied de page ; `mailto:` et interne :
sans `rel`. Lien refusé : le texte reste, avec son gras et son italique, sans `<a>`.

- [ ] **Étape 1** : tests, les voir échouer.
  - « gras, italique et les deux » : `<strong>a</strong>`, `<em>b</em>`, `<strong><em>c</em></strong>`, dans l'ordre,
    sans espace ajouté.
  - « lien interne localisé » (`en`) : `<a class="c-article-body__lien" href="/en/contact">ici</a>`, sans `rel`.
  - « lien externe » : `rel="noopener noreferrer"`, sans `target` ; « mailto » : sans `rel`.
  - « segments voisins de même lien » : `[{texte:'lire ',lien:'/x'},{texte:'le règlement',gras:true,lien:'/x'}]` → un
    seul `<a`, contenant `lire <strong>le règlement</strong>`. Deux liens différents → deux `<a`. Même lien séparé par
    un segment sans lien → deux `<a`.
  - « lien interdit » : `javascript:alert(1)` en gras → `<strong>clic</strong>`, ni `<a` ni `javascript`.
  - « balises échappées » : texte `<script>x</script>` → `&lt;script&gt;`.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : tests verts ; cocher ; commit `feat: affiche le texte enrichi d'un article`.

---

### Tâche 3 : paragraphe, intertitre, citation, liste

**Fichiers :**
- Créer : `apps/web/src/composants/ArticleBody/ArticleBody.tsx`
- Test : `apps/web/src/composants/ArticleBody/ArticleBody.test.tsx`

**Interfaces :**
- Consomme : `TexteRiche` (tâche 2), `Bloc` (lot 2).
- Produit : `ArticleBody(p: { blocs: Bloc[]; langue: Langue }): ReactNode` (contrat § 14, à l'identique)

**Balisage** (racine `<div className="c-article-body">`, un enfant par bloc) :

| Bloc | HTML |
|---|---|
| `paragraphe` | `<p class="c-article-body__paragraphe">` |
| `intertitre` | `<h2 class="c-article-body__intertitre">` ou `<h3 class="c-article-body__intertitre c-article-body__intertitre--3">`, niveau tel que reçu |
| `citation` | `<figure class="c-article-body__citation"><blockquote><p>…</p></blockquote><figcaption>— {auteur}</figcaption></figure>` ; `auteur` vide : pas de `figcaption` |
| `liste` | `<ul>` ou `<ol>` (`numerotee`), classe `c-article-body__liste`, sans `role="list"` (les puces restent) ; un `<li>` par élément |
| type inconnu | rien |

Les guillemets « » d'une citation ne sont pas ajoutés par le site : ils font partie du texte saisi.

- [ ] **Étape 1** : tests, les voir échouer.
  - « un paragraphe avec son texte enrichi ».
  - « intertitres de niveaux 2 et 3, jamais de h1 ».
  - « citation avec auteur » : `figcaption>— Directeur technique national<`, hors du `blockquote` ; « sans auteur » :
    aucun `figcaption`.
  - « liste à puces et liste numérotée » : `<ul`, `<ol`, deux `<li>`, texte enrichi dans un élément.
  - « les blocs gardent leur ordre ».
  - « aucun bloc » : `<div class="c-article-body"></div>`.
  - « un type inconnu n'affiche rien » : `[{ type: 'html', texte: '<b>x</b>' } as unknown as Bloc]` → racine vide.
- [ ] **Étape 2** : implémenter (`switch` sur `type`, clés par index : la liste est figée).
- [ ] **Étape 3** : tests verts ; cocher ; commit `feat: affiche les blocs de texte d'un article`.

---

### Tâche 4 : tableau, image et style

**Fichiers :**
- Créer : `apps/web/src/composants/ArticleBody/article-body.scss`, `apps/web/src/i18n/dictionnaires/corps.fr.ts`,
  `apps/web/src/i18n/dictionnaires/corps.en.ts`
- Modifier : `apps/web/src/composants/ArticleBody/ArticleBody.tsx` (importe le SCSS)
- Test : `apps/web/src/composants/ArticleBody/ArticleBody.test.tsx`

**Interfaces :**
- Consomme : `Photo` et `ImageServie` (lot 2), `choisir`.
- Produit : dictionnaire `corps` : `{ tableau: (numero: number) => string }` : « Tableau 1 » / « Table 1 ».

**`c-table` n'est pas réutilisé** : il exige `id`, `chemin`, `parametres` et une légende, gère le tri et impose 720 px
au moins, plus que la colonne de 680 px. Le tableau d'article en reprend seulement le principe du cadre qui défile.

```html
<div class="c-article-body__cadre" role="region" aria-label="Tableau 1" tabindex="0">
  <table class="c-article-body__tableau">
    <thead><tr><th scope="col" class="c-article-body__cellule">…</th></tr></thead>
    <tbody><tr><td class="c-article-body__cellule c-article-body__cellule--droite">…</td></tr></tbody>
  </table>
</div>
<figure class="c-article-body__image">
  <Photo image={bloc.image} description={bloc.description || undefined} sizes="(min-width: 768px) 680px, calc(100vw - 40px)" />
  <figcaption>{legende} © {credit}</figcaption>
</figure>
```

Le numéro compte les tableaux de l'article (1, 2…). `alignement: 'droite'` pose `--droite` sur l'en-tête et les
cellules de la colonne. `figcaption` : légende et crédit présents → `Légende © Crédit` ; un seul → `Légende` ou
`© Crédit` ; aucun → pas de `figcaption`. L'image n'est jamais prioritaire.

**Style** (valeurs de 30a, mobile 30b ; entre parenthèses à partir de `md`) :

| Élément | Règles |
|---|---|
| `.c-article-body` | colonne flex, `gap: sp(4)` (`sp(5)`), `max-width: rem($reading-width)`, `margin-inline: auto`, `min-width: 0`, `overflow-wrap: anywhere`, `$color-ink-prose`, `type(article)`. Pas de marge latérale : la page la pose |
| `__intertitre` | `display-title(article-h2)`, `$color-ink`, `margin-top: sp(2)` (`sp(4)`) ; `--3` : `type(article-h3)`, `margin-top: sp(2)` |
| `__lien` | `$color-ink`, souligné |
| `__citation` | `margin-block: 0` (`sp(3)`), `padding: sp(1) 0 sp(1) sp(4)` (`sp(6)`), `border-left: 2px solid $color-ink` ; `blockquote` : `type(citation)`, `$weight-medium`, `$color-ink` ; `figcaption` : `margin-top: sp(2)`, `type(label)`, `$color-ink-2` |
| `__liste` | `margin: 0`, `padding-left: sp(6)`, colonne flex, `gap: sp(2)` |
| `__cadre` | `max-width: 100%`, `overflow-x: auto`, `margin-block: sp(2)` ; `:focus-visible { outline-offset: -2px }` |
| `__tableau` | `width: 100%`, `type(tableau)`, `overflow-wrap: normal` (sinon les colonnes s'écrasent au lieu de défiler) |
| `__cellule` | `padding: sp(2) sp(3)`, `text-align: left` ; `--droite` : `right` |
| `th.c-article-body__cellule` | `type(meta)`, `$weight-medium`, `text-transform: uppercase`, `letter-spacing: $tracking-button`, `$color-ink-2`, `border-bottom: 1px solid $color-ink` |
| lignes paires de `tbody` | `background: $color-surface-alt` |
| `__image` | `margin-block: sp(2)`, colonne flex, `gap: sp(2)` ; `img` : `width: 100%`, `height: auto`, `border-radius: $radius-button` ; `figcaption` : `type(label)`, `$color-ink-2` |

`figure` et les titres ont déjà leurs marges à zéro (`base/_reset.scss`) ; `blockquote` aussi.

- [ ] **Étape 1** : tests, les voir échouer.
  - « tableau : en-têtes, lignes et alignement par colonne » : `<th scope="col"`, `--droite` sur l'en-tête et chaque
    cellule de la colonne de droite seulement, cellules dans l'ordre.
  - « cadres nommés et focalisables, numérotés » : deux tableaux → `aria-label="Tableau 1"` et `"Tableau 2"`,
    `tabindex="0"` ; en `en` → `Table 1`.
  - « le texte d'une cellule n'est pas interprété » : `<b>x</b>` échappé.
  - « image : description, chargement différé, tailles » : `alt="…"`, `loading="lazy"`, `sizes="(min-width: 768px)
    680px, calc(100vw - 40px)"` ; description vide → `alt=""`. Image de fabrique locale au test (`const image = (…) :
    ImageServie`).
  - « légende et crédit » : `test.each` sur les quatre combinaisons.
- [ ] **Étape 2** : implémenter ; `make lint` vert (stylelint, classes BEM).
- [ ] **Étape 3** : `make test-cible T=apps/web/src/composants/ArticleBody` et `make typecheck` verts ; cocher ; commit
  `feat: affiche les tableaux et les images d'un article`.

---

### Tâche 5 : démonstration, test navigateur, fiche

**Fichiers :**
- Créer : `apps/web/src/app/[langue]/(demo)/demo/composants/c-article-body/{page.tsx,textes.ts}`,
  `docs/composants/c-article-body.md`
- Test : même dossier `page.test.tsx`, `apps/web/e2e/tests/demo/c-article-body.spec.ts`

**Interfaces :** consomme `ArticleBody`, `PageDemo`, `Exemple`, `metadonnees({ …, indexer: false })`, les images de
`public/demo/`. Suivre le modèle de `demo/composants/c-table/page.tsx` et `textes.ts` (`fr`, `en: Traduction<typeof fr>`).

**Contenu** (fictif, en français et en anglais) :

- `Exemple` « Article complet » (`data-testid="complet"`) : les blocs de l'écran 30a, dans son ordre (paragraphe,
  `h2`, paragraphe, citation avec auteur, `h3`, liste à trois puces, tableau Rang / Joueur / Département / Points à
  droite, cinq lignes de la maquette, image légendée et créditée, paragraphe), avec dans les paragraphes un segment
  gras, un italique, un lien `/contact`, un lien `https://example.com` et un `mailto:contact@example.com`.
- `Exemple` « Cas limites » (`data-testid="limites"`) : un mot de 120 caractères sans espace, une liste numérotée, une
  citation sans auteur, un tableau de **8 colonnes** aux en-têtes d'un mot long, une image sans description ni légende,
  un segment « lien refusé » avec `javascript:alert(1)`.

Fiche : rôle, code, pages (article), lot, signature ; blocs et HTML produit ; règles de liens ; contenu non traduit :
c'est **la page** qui l'entoure de `LangNotice` (`lang="fr"`), `langue` restant celle de la page, pour que les liens
internes gardent `/en` ; colonne de 680 px sans marge latérale ; raison de ne pas employer `c-table`.

- [ ] **Étape 1** : `page.test.tsx`, le voir échouer : en `fr` et `en`, titre `h1`, les deux `data-testid`, aucun
  `javascript:`, `href="/contact"` / `href="/en/contact"` ; métadonnées non indexées ; langue inconnue → 404 (mêmes
  assertions que `c-table/page.test.tsx`, `SITE_URL` posée par `vi.stubEnv`).
- [ ] **Étape 2** : écrire la page et les textes ; test vert.
- [ ] **Étape 3** : `c-article-body.spec.ts`.
  - « conforme en FR et EN » : `verifierDemo(page, info, 'c-article-body')` (200, axe, aucun débordement, capture).
  - « intertitres en Rajdhani capitales » : dans `complet`, le `h2` de l'article a `text-transform: uppercase` et une
    `font-family` contenant `Rajdhani`.
  - « la colonne ne dépasse pas 680 px » : `boundingBox().width` de chaque `.c-article-body` ≤ 680.
  - « le tableau large défile dans son cadre au clavier » : `test.skip` hors 375 ; cadre de `limites` :
    `scrollWidth > clientWidth`, `focus()`, `ArrowRight`, `expect.poll(scrollLeft) > 0` ; débordement de la page = 0.
  - « le lien refusé n'est pas un lien » : `getByRole('link', { name })` a zéro résultat, le texte est visible.
  - « sans JavaScript » (`javaScriptEnabled: false`) : le tableau, la citation et les trois `href` sont présents.
- [ ] **Étape 4** : `make up` puis `make e2e ARGS="tests/demo/c-article-body.spec.ts"` vert aux cinq largeurs ; comparer
  les captures (`apps/web/e2e/resultats/captures/c-article-body-*`) à 30a et 30b ; corriger les écarts.
- [ ] **Étape 5** : fiche ; cocher ; commit `feat: ajoute la démonstration du corps d'article`.

---

### Tâche 6 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src/composants/ArticleBody apps/web/src/app/[langue]/(demo)/demo/composants/c-article-body"`.
- [ ] `make coverage-diff BASE=feature/accueil-actualites` : 100 % du code modifié.
- [ ] `make check-generated` et `make migrations-check` : sans objet (ni API ni modèle).
- [ ] `make e2e ARGS="tests/demo/c-article-body.spec.ts"` aux cinq largeurs, avec le jeton e2e du superviseur.
- [ ] Périmètre : `make devteam-perimetre LOT=11-corps PLAN=docs/superpowers/plans/accueil-actualites/11-corps.md
  BASE=origin/feature/accueil-actualites` ; attendu : « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou
  signalée, jamais le plan modifié pour la faire disparaître).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
