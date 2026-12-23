# Lot 13 : article (page, partage collant et barre mobile, aperçu de partage) — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : livrer `/actualites/<slug>` (écrans 30a et 30b), son partage et ses balises d'aperçu.

**Architecture** : la page (composant serveur) lit l'article par `src/api/actualites.ts` (lot 12) et son lien court par
`lireLien`, puis assemble `Breadcrumb`, `LangNotice`, `Photo`, `ArticleBody`, `NewsCard` et deux éléments locaux
(`Partage`, `TournoiLie`). Un **seul** élément de partage, et donc un seul panneau, change de forme en CSS à `nav`
(1280 px). `SharePanel` gagne une variante de déclencheur ; `metadonnees` gagne les balises de partage.

**Stack** : Next.js 16, React 19, SCSS natif, Vitest 5, Playwright 1.66, `sharp` (déjà en dépendance).

**Spec** : `docs/superpowers/specs/2026-12-23-2a-accueil-actualites.md`, § 4, 5, 8, 10, 12 et 14 (section
« Organisation du travail » ; elle fait autorité). Plan de la mission `accueil-actualites`, lot 13 sur 14.

## Exécution

- **Mission** : `accueil-actualites` · **Issue** : à créer
- **Branche** : `feature/accueil-actualites-13-article` · **Base** : `feature/accueil-actualites` · **Profil** : complet
- **Dépendances** : `11-corps`, `12-liste` (et donc `2`, `3`, `4`, `6`, `8`), fusionnés dans la base avant de démarrer.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne, Conventional
  Commits en français, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon, aucun commit
  sans demande explicite. Jamais de commit sur `develop` ni `main`, jamais de `--force`, jamais de `--no-verify`.

**Avant la tâche 1**, lire le code réellement livré et s'y conformer :

1. `src/api/actualites*.ts` (lot 12). Attendu (voir tâche 4) : une lecture d'un article. Si le nom ou la forme diffère,
   employer ce qui est livré. **Si aucune fonction ne lit un article, s'arrêter et le signaler.**
2. `src/api/{images,contenus}.ts`, `composants/Photo/`, `config/disponibilite.ts`, `styles/abstracts/_tokens.scss` (lot 2).
3. `composants/ArticleBody/` (lot 11), `composants/NewsCard/` (lot 8), `src/fiches/` et `src/proxy.ts` (lot 3).
4. `apps/api/apps/actualites/demo.py` (lot 6) : slugs et codes de l'article complet de 30a, du non traduit, de celui sans
   photo, du brouillon, du futur, du retiré ; `image.partage` tel que l'API le renvoie (relatif ou absolu).
5. Tokens attendus, en plus de l'existant. Un seul manque → **s'arrêter et le signaler** :

| Token | Valeur (30a / 30b) |
|---|---|
| `$reading-width` | `680px` (déjà demandé par le lot 11) |
| `$article-header-width` | `880px` |
| `$article-figure-width` | `1200px` |
| `$type-scale` `'chapo'` | mobile 18px, desktop 21px, lh 1.5 |

## Avancement

Statut : 🟡 en cours (vérification du lot) · Prochaine tâche : 6

- [x] **Tâche 1** Variante compacte de `SharePanel` et textes du préfixe `a` · `feature/accueil-actualites-13-article`
- [x] **Tâche 2** Balises de partage et image par défaut
- [x] **Tâche 3** Barre de partage et tournoi lié
- [x] **Tâche 4** Page article
- [x] **Tâche 5** Tests navigateur et poids
- [ ] **Tâche 6** Vérification du lot

> Reprise : tâche 6 faite, sauf `make e2e` entier : 5 échecs, tous `tests/habillage.spec.ts` (« aucun lien affiché ne mène
> ailleurs qu'en 200 », une fois par largeur), fichier hors du lot. Le test exige 3 liens par page ; `/qr/a/sel-tk`, liée
> par le déclencheur de partage de l'article, n'en a qu'un. Arbitrage demandé sur l'issue #83.

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours
de tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la prochaine
étape.

## Fichiers du lot (exclusifs)

- `apps/web/src/app/[langue]/(site)/actualites/[slug]/**` [nouveau]
- `apps/web/src/app/[langue]/(site)/actualites/lien-article*.ts` (repris du lot 12 : le brancher sur la fiche, tâche 4)
- `apps/web/src/app/[langue]/(site)/actualites/page.test.tsx` (repris du lot 12, arbitrage de la PR #126 : ses points seuls)
- `apps/web/e2e/tests/actualites.spec.ts` (repris du lot 12, même arbitrage)
- `apps/web/next.config.ts` (repris du lot 3 : `htmlLimitedBots` **seulement si** le test des balises l'exige, tâche 5)
- `apps/web/src/composants/SharePanel/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-share-panel/**` (cas de la variante compacte)
- `apps/web/e2e/tests/demo/c-share-panel.spec.ts`
- `docs/composants/c-share-panel.md`
- `apps/web/src/i18n/metadonnees*.ts`
- `apps/web/src/i18n/dictionnaires/article.*` [nouveau]
- `apps/web/src/i18n/dictionnaires/partage.*`
- `apps/web/public/partage/**` [nouveau]
- `apps/web/e2e/tests/article.spec.ts` [nouveau]
- `apps/web/e2e/tests/partage.spec.ts`
- `apps/web/poids/article.json` [nouveau]
- `docs/superpowers/plans/accueil-actualites/13-article.md` (ce plan : Avancement)

## Fichiers en lecture seule

Tout le reste, en particulier `apps/web/src/{api,config,styles,fiches,qr}/**`, `apps/web/src/proxy.ts`,
`apps/web/src/composants/{ArticleBody,NewsCard,Photo,LangNotice,Breadcrumb,Dialog,Button}/**`,
les fichiers à la racine de `app/[langue]/(site)/actualites/` (sauf `lien-article*`), `apps/web/e2e/outils/**`, `apps/api/**`, `scripts/**`,
`design/**`.

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## Contraintes globales

- Test écrit d'abord, **vu en échec**, puis code. Aucun mock de la base ni de l'ORM ; l'API se simule au niveau de
  `fetch` (`vi.stubGlobal`). 100 % du code modifié couvert. Ni `retry`, ni attente fixe. Ne jamais changer le code de
  production pour faire passer un mauvais test : le signaler.
- SCSS à côté du composant, `@use 'abstracts' as *;`, BEM, mobile d'abord, tokens seulement, petites dimensions fixes
  par `rem()`. Titres en Rajdhani capitales. Aucun vert, rouge ni jaune. Zones tactiles d'au moins 44 × 44 px.
- Aucun texte en dur dans un composant client : libellés en propriétés. Prévoir 30 % de longueur en plus en anglais.
- Commandes : cibles `make` seulement (plus `git`).

## Points de revue

1. **§ 12** : chaque bloc de 30a affiché sur la vraie page ; 404 et 410 avec contenu visible sans JavaScript ;
   `/a/<code>` ouvre l'article ; article non traduit en français sous `/en` avec la mention ; balises avec titre, chapô et
   JPEG accessible ; `make poids` vert pour l'article (type standard) ; aucune erreur axe aux cinq largeurs.
2. L'usage existant de `SharePanel` (sans `declencheur`) rend le même HTML qu'avant ; `partage.spec.ts` existant passe
   sans modification de ses assertions.
3. Un seul `<dialog>` et un seul QR dans la page article, à toutes les largeurs (donc aucun panneau masqué et page figée
   après une rotation de tablette).
4. La barre mobile et la colonne collante ne recouvrent ni le contenu, ni le pied de page, ni l'élément focalisé.
5. Balises : adresses absolues tirées de `adresseSite()`, jamais en dur ; présentes dans `<head>` pour WhatsApp,
   Facebook et X ; `og:locale` suit la langue **servie**.
6. Aucun lien vers une page absente (tournoi, liste, cartes) : tout passe par `adresseDisponible`.
7. Contrôle visuel contre 30a et 30b à 375, 768, 1024, 1440 et 1920 px, FR et EN.

---

### Tâche 1 : variante compacte de `SharePanel` et textes du préfixe `a`

**Fichiers :**
- Modifier : `composants/SharePanel/{SharePanel,PanneauPartage}.tsx`, `share-panel.scss`,
  `i18n/dictionnaires/partage.{fr,en}.ts`, `demo/composants/c-share-panel/page.tsx`, `docs/composants/c-share-panel.md`
- Test : `{PanneauPartage,SharePanel,textes}.test.ts(x)`, `e2e/tests/partage.spec.ts`

**Interfaces :**
- Produit : `SharePanel(p: { lien: LienCourt; langue: Langue; declencheur?: 'bouton' | 'compact' }): ReactNode`,
  `'bouton'` par défaut.

| Clé de `partage` | FR | EN |
|---|---|---|
| `prefixes.a.titre` | Partager l'article | Share the article |
| `prefixes.a.invitation` | Scannez pour lire l'article | Scan to read the article |
| `autresOptions` | Autres options de partage et QR code | More sharing options and QR code |

Variante `compact` : à la place du `Button`, un `<a class="c-share-panel__declencheur c-share-panel__declencheur--compact">`
avec le même `href` (plein écran), le même `onClick`, le même `aria-haspopup` après hydratation et
`aria-label={libelles.autresOptions}`. Il contient deux dessins `aria-hidden` : `__options` (« ⋯ ») visible sous `nav`,
`__qr-icone` (le SVG QR de 30a, 18 px) visible à partir de `nav`. 44 × 44 px (`$control-md`). Sous `nav` : bordure
`$color-line`, `$radius-button`. À partir de `nav` : bordure `$color-ink`, `$radius-pill`. La démonstration gagne un cas
`data-cas="compact"`.

- [ ] **Étape 1** : tests, vus en échec.
  - `textes` : « préfixe a : ses textes (fr, en) ».
  - `PanneauPartage` : « déclencheur compact : un lien nommé qui ouvre le dialogue sans suivre le lien » ; « compact avec
    Ctrl : le lien garde son effet ».
  - `SharePanel` : « compact sans JavaScript : lien nommé vers `/qr/a/sel-tk`, sans `aria-haspopup` » ; « sans
    `declencheur`, le bouton « Partager » est inchangé » ; « préfixe a : titre du panneau « Partager l'article » ».
  - e2e : « déclencheur compact : « ⋯ » sous 1280 px, QR à partir de 1280 px, 44 px, ouvre le panneau » (l'autre dessin
    est `toBeHidden()`).
- [ ] **Étape 2** : implémenter ; fiche : la variante et le préfixe `a`.
- [ ] **Étape 3** : `make test-cible T=apps/web/src/composants/SharePanel` et
  `make e2e ARGS="tests/partage.spec.ts tests/demo/c-share-panel.spec.ts"` verts ; cocher ; commit
  `feat: ajoute un déclencheur compact au panneau de partage`.

---

### Tâche 2 : balises de partage et image par défaut

**Fichiers :**
- Modifier : `i18n/metadonnees.ts`
- Créer : `apps/web/public/partage/defaut.jpg`
- Test : `i18n/metadonnees.test.ts`, `i18n/metadonnees-image.test.ts`

**Interfaces :**
- Produit (ajout facultatif : les appels existants ne changent pas) :

```ts
export const IMAGE_PARTAGE_DEFAUT = '/partage/defaut.jpg';
metadonnees(o: { …existant; partage?: { image: string | null; description: string; langueContenu: Langue; publieLe: string } }): Metadata
```

Avec `partage` : `openGraph` = `{ type: 'article', siteName: 'FBSE', url: <canonique>, title, description, locale:
'fr_FR' | 'en_GB' (selon langueContenu), publishedTime, images: [{ url, width: 1200, height: 630, type: 'image/jpeg',
alt }] }` ; `twitter` = `{ card: 'summary_large_image', title, description, images: [url] }`.
`url = new URL(image ?? IMAGE_PARTAGE_DEFAUT, adresseSite()).href` : juste que l'API donne une adresse relative
(`/media/…`, ce que renvoie `StockagePublic`) ou absolue. Sans `partage` : ni `openGraph` ni `twitter`.

**Image par défaut** (JPEG 1200 × 630, fond `#141414`, sigle blanc centré de 600 px de large, tracé `SIGLE` de
`@/qr/sigle`). Fichier binaire : le produire avec un test **jetable**
`apps/web/src/i18n/metadonnees-generer.test.ts` qui compose le SVG et l'écrit par
`sharp(Buffer.from(svg)).jpeg({ quality: 85 }).toFile(…)` sous `public/partage/` (le dossier `apps/web` est monté dans le
conteneur) ; le lancer par `make test-cible T=apps/web/src/i18n/metadonnees-generer.test.ts`, puis le supprimer par
`git clean -f apps/web/src/i18n/metadonnees-generer.test.ts`. Il n'est pas commité.

- [ ] **Étape 1** : tests, vus en échec.
  - « avec partage : image relative rendue absolue » (`SITE_URL=https://fbse.bj/`, `/media/x.jpg` →
    `https://fbse.bj/media/x.jpg`, dans `openGraph` et `twitter`) ; « image absolue conservée ».
  - « sans photo : l'image au sigle » (`https://fbse.bj/partage/defaut.jpg`).
  - « page en anglais, contenu en français : canonique `/en/…`, `og:locale` `fr_FR` ».
  - « sans partage : ni openGraph ni twitter ».
  - `metadonnees-image` : « le fichier est un JPEG de 1200 × 630 » (`sharp().metadata()`) et « il n'est pas uni »
    (`sharp().stats()`, `channels[0].stdev > 0`).
- [ ] **Étape 2** : générer l'image, implémenter. **Étape 3** : `make test-cible T=apps/web/src/i18n` vert ; `git status`
  sans le test jetable ; commit `feat: ajoute les balises et l'image d'aperçu de partage`.

---

### Tâche 3 : barre de partage et tournoi lié

**Fichiers :**
- Créer : `[slug]/{Partage.tsx,TournoiLie.tsx,article.scss}`, `i18n/dictionnaires/article.{fr,en}.ts`
- Test : `[slug]/{Partage,TournoiLie}.test.tsx`

**Interfaces :**
- Consomme : `LienCourt`, `SharePanel` compact, `canaux`, `adresseComplete`, `formaterDate`.
- Produit :

```ts
Partage(p: { lien: LienCourt; langue: Langue }): ReactNode;   // composant serveur
TournoiLie(p: { tournoi: NonNullable<Article['tournoi']>; langue: Langue; href?: string }): ReactNode;
```

| Clé de `article` | FR | EN |
|---|---|---|
| `filAriane`, `accueil`, `actualites` | Fil d'Ariane, Accueil, Actualités | Breadcrumb, Home, News |
| `lecture(n)`, `court(n)` | {n} min de lecture, {n} min | {n} min read, {n} min |
| `partager`, `partageArticle` | Partager, Partager l'article | Share, Share the article |
| `whatsapp` | Partager sur WhatsApp | Share on WhatsApp |
| `tournoiLie`, `voir` | Tournoi lié, Voir | Related tournament, View |
| `lies` | Articles liés | Related articles |

**`Partage`** : un seul arbre, deux formes.

```html
<aside class="p-article__partage" aria-label="Partager l'article">
  <div class="p-article__partage-contenu">
    <p class="p-article__partage-titre" aria-hidden="true">Partager</p>
    <ul class="p-article__canaux" role="list">
      <li class="p-article__canal-item p-article__canal-item--whatsapp">
        <a class="p-article__canal" href="…"><span class="p-article__canal-sigle" aria-hidden="true">WA</span>
          <span class="p-article__canal-nom">Partager sur WhatsApp</span></a></li>
      <!-- facebook, x, telegram, email : sigle + nom du réseau -->
    </ul>
    <SharePanel declencheur="compact" />
  </div>
</aside>
```

Liens : `canaux(adresseComplete(lien), lien.titre)` ; `target="_blank" rel="noopener noreferrer"` sauf e-mail.

| Largeur | Règles |
|---|---|
| sous `nav` | `.p-article__partage` : `position: sticky; bottom: 0; z-index: 1`, fond blanc, filet haut `$color-line`, `padding: sp(3) sp(5)`. Contenu en rangée, `gap: sp(2)`. Titre et canaux autres que WhatsApp masqués (`display: none`). WhatsApp : `flex: 1`, hauteur `$control-md`, fond `$color-ink`, texte blanc, `$radius-button`, sigle masqué, nom visible |
| à partir de `nav` | aside non collant, sans fond ; `__partage-contenu` : `position: sticky; top: sp(6)`, colonne centrée, `gap: sp(2)` ; titre visible (`type(meta)`, capitales, `$color-ink-3`) ; cinq ronds de `$control-md`, bordure `$color-line` ; nom caché **visuellement** (`visually-hidden`), sigle visible |

`html:has(.p-article__partage)` sous `nav` : `scroll-padding-bottom: calc(#{$control-md} + #{sp(8)})`, pour qu'un
élément focalisé ou visé ne passe pas sous la barre.

**`TournoiLie`** : bloc `p-article__tournoi` (bordure `$color-ink`, `$radius-card`, `padding: sp(4)`, grille
`sp(14) 1fr auto`) : carré avec le code du jeu (`$font-mono`), sur-titre « Tournoi lié », nom, puis
`formaterDate(new Date(debut)) · lieu`. Nom et lieu portent `lang={tournoi.langue}` s'il diffère de la page. **Avec
`href`** : un `<a>` avec « Voir → » (flèche `aria-hidden`). **Sans** : un `<div>`, sans « Voir ».

- [ ] **Étape 1** : tests (`renderToStaticMarkup`, `SITE_URL` par `vi.stubEnv`), vus en échec.
  - « cinq canaux dans l'ordre vers le lien court, et un seul dialogue » (cinq `href` égaux à `canaux(…)`, un `<dialog`,
    un `class="c-qr"`).
  - « WhatsApp est nommé « Partager sur WhatsApp » » (fr et en).
  - « tournoi sans adresse : ni lien ni « Voir » » ; « avec adresse : un lien et « Voir » ».
  - « nom servi en français sur une page anglaise : `lang="fr"` » ; absent si les langues concordent.
- [ ] **Étape 2** : implémenter. **Étape 3** : tests du dossier verts ; `make typecheck` ; commit
  `feat: ajoute le partage et le tournoi lié de l'article`.

---

### Tâche 4 : page article

**Fichiers :**
- Créer : `[slug]/page.tsx` ; compléter `article.scss`
- Test : `[slug]/page.test.tsx`

**Interfaces :**
- Consomme (lot 12, forme attendue) :

```ts
// src/api/actualites.ts
export type Article = …;   // forme « Article » du § 14
export function lireArticle(slug: string, langue: Langue):
  Promise<{ etat: 'ok'; article: Article } | { etat: 'introuvable' | 'supprime' | 'indisponible' }>;
```

  et `lireLien(article.lien.prefixe, article.lien.code, langue)`, `ArticleBody({ blocs, langue })`,
  `NewsCard({ article, langue, href, variante: 'liee', niveau: 3, sizes })`, `Photo`, `adresseDisponible`, `metadonnees`.

**Règles**

- `export const dynamic = 'force-dynamic'`. `generateMetadata` et la page partagent une lecture (`cache` de React, sauf
  si `lireArticle` l'emploie déjà). Langue inconnue : `notFound()`.
- Le proxy (lot 3) rend les 404, 410 et 503 avant la page. S'il reste un état autre que `ok` (course) : `introuvable`
  et `supprime` → `notFound()` ; `indisponible` → `h1` puis `ErrorState` avec « Réessayer » vers la même adresse, sans
  indexation (comme la liste) : lever une erreur donnerait une page vide sans JavaScript.
- `lien-article.ts` : `adresseArticle` rend `adresseDisponible('actualites', langue, slug)` ; les cartes de la liste et la
  grande image retrouvent ainsi leur lien. Adapter `lien-article.test.ts`.
- Le nom de la catégorie vient de `dictionnaires/categories.{fr,en}.ts` (lot 2).
- Métadonnées : `chemin: /actualites/<slug>`, `titre`, `description: chapo`, `partage: { image: image?.partage ?? null,
  description: description_photo || titre, langueContenu: article.langue, publieLe: publie_le }`.
- Lecture du lien différente de `ok` : la page s'affiche **sans** partage.

**Ordre du DOM** dans `<main class="p-article">`, enfants directs :

1. `Breadcrumb` : Accueil (`localiser(langue, '/')`), Actualités (`adresseDisponible('actualites', langue)`), catégorie
   (dernière étape, sans lien). Masqué sous `md` (30b n'en a pas).
2. Puce de catégorie (bordure `$color-line`, `$radius-chip`).
3. `p-article__titre-bloc` : `LangNotice langue langueServie={article.langue}` autour du `h1` (`display-title(h1)`).
4. Chapô (`type(chapo)`, `$color-ink-2`).
5. Signature : rond décoratif `aria-hidden` (`$avatar-sm`, `$color-surface-neutral`), **signature** · date · « 4 min de
   lecture » ; sous `md` : date · « 4 min » seulement. Date par `formaterDate`, dans un `<time dateTime={publie_le}>`.
6. Si `image` : `figure` avec `<Photo image description={description_photo || undefined} prioritaire
   sizes="(min-width: 1280px) 1200px, 100vw" />` ; `figcaption` « légende © crédit », « légende » ou « © crédit », aucun
   si les deux sont vides. Ratio 16/10, pleine largeur sous `md` ; 21/9, `$radius-button`, à partir de `md` ;
   `object-fit: cover`.
7. `p-article__corps` : `ArticleBody blocs={article.corps} langue={langue}` (langue **de la page**, pour que les liens
   internes gardent `/en` : contrat du plan 11), puis `TournoiLie` si `tournoi`, avec
   `href={adresseDisponible('tournois', langue, tournoi.slug)}`.
8. `Partage`.
9. Si `lies` non vide : section « Articles liés » (`h2`, `display-title(h3)`), grille d'une colonne, trois dès `md` ;
   `NewsCard` avec `href={adresseDisponible('actualites', langue, a.slug)}`.

Quand `article.langue !== langue`, le chapô, la signature, `figure` et le bloc qui entoure `ArticleBody` portent
`lang={article.langue}` (le nom seul dans la ligne de signature ; date et durée restent dans la langue de la page).

**Mise en page**

- Sous `nav` : `main` en colonne **flex** (pas grille : la barre collante y serait bornée à sa seule cellule). Sous
  `md`, l'ordre visuel de 30b s'obtient par `order` : catégorie, titre, signature, photo, chapô, corps, partage, liés.
  À partir de `md`, l'ordre du DOM. Marges latérales `$gutter-mobile` puis `$gutter-desktop`.
- En-tête (2 à 5) centré, `max-width: $article-header-width` ; photo `$article-figure-width` ; corps `$reading-width` ;
  liés : conteneur du site (`$container-max`).
- À partir de `nav` : `main` en grille `1fr minmax(0, rem($reading-width)) 1fr`, `column-gap: sp(10)` ; une ligne par
  bloc, sur toute la largeur, sauf la ligne du corps : `Partage` en colonne 1 (`justify-self: end`), corps en colonne 2,
  **même `grid-row`**, sinon la colonne ne colle pas pendant la lecture.

- [ ] **Étape 1** : tests (patron de `(site)/page.test.tsx`, `fetch` simulé pour l'article et le lien), vus en échec.
  - « titre, chapô, signature, durée, photo prioritaire, corps et articles liés ».
  - « sans photo : aucune `figure` de tête, image de partage au sigle ».
  - « non traduit sous /en : mention « Available in French only », `lang="fr"` sur titre, chapô et corps ; la date reste
    en anglais ».
  - « traduit : ni mention ni `lang` ».
  - « sans tournoi, sans liés : aucun des deux blocs » ; « page tournoi indisponible : pas de lien ».
  - « lien court illisible : la page s'affiche sans partage ».
  - « métadonnées : canonique, chapô, image `partage` absolue » ; « introuvable et supprimé : `notFound` » ;
    « indisponible : message, « Réessayer » et `noindex` » ; « les cartes de la liste mènent à la fiche »
  (`lien-article.test.ts`).
- [ ] **Étape 2** : implémenter. **Étape 3** : `make test-cible T="apps/web/src/app/[langue]/(site)/actualites/[slug]"`
  (si les crochets sont refusés : `T=apps/web/src/app`), `make typecheck`, `make lint` verts ; commit
  `feat: ajoute la page d'un article`.

---

### Tâche 5 : tests navigateur et poids

**Fichiers :**
- Créer : `apps/web/e2e/tests/article.spec.ts`, `apps/web/poids/article.json`

**Interfaces :** consomme les données de démonstration (`make e2e-fixtures`) ; constantes de slugs et de codes en tête du
fichier, lues dans `demo.py`. Outils : `verifierAccessibilite`, `attendreHydratation`, `zonesTropPetites`.

`poids/article.json` : `{ "chemin": "/actualites/<slug de l'article de 30a>", "type": "standard" }` (forme à confirmer
dans ce que le lot 4 a livré ; pas de clé `images`, la spec ne fixe de budget d'images que pour l'accueil).

- [ ] **Étape 1** : écrire les tests ; tout échec est une anomalie à corriger dans le lot.
  - « l'article complet : FR et EN, 200, accessible, sans débordement, captures pleine page ».
  - « tous les blocs de 30a sont là » (`h2`, `h3`, `blockquote`, liste, tableau, image légendée, tournoi « Tournoi lié »
    sans lien).
  - « le tableau défile dans son cadre, pas la page » (375 px).
  - « un seul dialogue ; « ⋯ » sous 1280 px et bouton QR au-dessus ouvrent « Partager l'article » » (dont 1279 et
    1280 px par `setViewportSize`).
  - « à partir de 1280 px, les cinq canaux restent en haut après défilement du corps » (`toBeInViewport`, à gauche du
    corps) ; sauté sous 1280.
  - « sous 1280 px, la barre est en bas de l'écran pendant la lecture » (bas de sa boîte = hauteur de fenêtre).
  - « la barre ne cache rien » : après `scrollIntoView({ block: 'end' })` du tournoi lié, son bas est au-dessus de la
    barre ; en bas de page, la barre ne croise ni les articles liés ni le pied ; chaque lien du corps atteint par
    tabulation n'est pas recouvert (`elementFromPoint` en son centre).
  - « zones tactiles des canaux et du déclencheur » (`zonesTropPetites` vide).
  - « non traduit sous /en : mention et `lang="fr"` ; `html` reste `en` ».
  - « `/a/<code>` mène à `/actualites/<slug>` ».
  - « slug inconnu, brouillon, futur : 404 ; retiré : 410 ; sans JavaScript, le titre de la page de remplacement et
    l'en-tête sont visibles ».
  - « balises dans `<head>` pour WhatsApp, Facebook et X » : `request.get` avec `User-Agent` `WhatsApp/2.23.20.0`,
    `facebookexternalhit/1.1`, `Twitterbot/1.0` ; dans la partie du HTML **avant `</head>`** : `og:title`,
    `og:description`, `og:image` absolue (`^https?://`), `og:image:width` 1200, `twitter:card`. Next.js 16 peut envoyer
    les métadonnées après `<head>` : la prise en charge de ces agents est **à vérifier par ce test**. S'il échoue sur ce
    point, le réglage (`htmlLimitedBots`) est dans `next.config.ts` : l'y ajouter, et rien d'autre.
  - « l'image de partage est un JPEG 1200 × 630 accessible », avec et sans photo : demander le **chemin** de `og:image`
    à `baseURL` (`localhost` de `SITE_URL` ne désigne pas le site dans le conteneur e2e) : 200, `image/jpeg`,
    `naturalWidth` 1200, `naturalHeight` 630.
- [ ] **Étape 2** : `make e2e-fixtures`, puis `make e2e ARGS="tests/article.spec.ts"` vert aux cinq largeurs.
- [ ] **Étape 3** : comparer les captures à 30a et 30b ; `make poids` vert (dépassement : corriger, jamais relever un
  plafond) ; cocher ; commit `test: vérifie la page article et son poids`.

---

### Tâche 6 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src/composants/SharePanel apps/web/src/i18n apps/web/src/app"`.
- [ ] `make coverage-diff BASE=feature/accueil-actualites` : 100 % du code modifié.
- [ ] `make check-generated` ; `make migrations-check` : sans objet (aucun modèle).
- [ ] Avec le jeton e2e du superviseur : `make e2e-fixtures`, `make e2e` (suite entière), `make poids`.
- [ ] Périmètre : `make devteam-perimetre LOT=13-article PLAN=docs/superpowers/plans/accueil-actualites/13-article.md
  BASE=origin/feature/accueil-actualites` ; attendu : « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou
  signalée, jamais le plan modifié pour la faire disparaître).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
