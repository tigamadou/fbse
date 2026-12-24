# Page d'accueil — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : `/` et `/en` affichent l'accueil complet des écrans 1a et 1b à partir d'un seul appel à
`GET /api/v1/accueil` ; la page provisoire et `c-etat-api` disparaissent.

**Architecture** : `page.tsx` (composant serveur) assemble les composants des lots 8 à 10 ; `lireAccueil` rend `null` si
l'API ne répond pas, la page montre alors la présentation et « Pourquoi nous rejoindre » en 200. Chaque adresse vient de
`adresseDisponible`.

**Stack** : Next.js 16, React 19, SCSS natif, openapi-fetch, Vitest, Playwright.

**Spec** : `docs/superpowers/specs/2026-12-23-2a-accueil-actualites.md` (§ 4, 6, 9, 10, 12 et § 14 « Organisation du
travail » ; elle fait autorité). Plan de la mission `accueil-actualites`, lot `14-accueil` sur 14.

## Exécution

- **Mission** : `accueil-actualites` · **Issue** : à créer
- **Branche** : `feature/accueil-actualites-14-accueil` · **Base** : `feature/accueil-actualites` · **Profil** : complet
- **Dépendances** : `7-accueil-api`, `9-carrousel`, `10-jeux`, `13-article` (donc tous les autres), fusionnés dans la base
  avant de démarrer. Le lot 13 d'abord : sans la fiche, les articles de l'accueil mèneraient à une page absente.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne, Conventional
  Commits en français, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon, aucun commit
  sans demande explicite. Jamais de commit sur `develop`, `main` ou `feature/accueil-actualites`, jamais de `--force`,
  jamais de `--no-verify`.

## Avancement

Statut : ✅ terminé · Prochaine tâche : aucune

- [x] **Tâche 1** Lecture de l'API et textes · `feature/accueil-actualites-14-accueil`
- [x] **Tâche 2** Squelette de la page, API injoignable, retrait du provisoire
- [x] **Tâche 3** Sections, liens selon le registre, styles
- [x] **Tâche 4** Tests navigateur, poids et budget d'images
- [x] **Tâche 5** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours
de tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la prochaine
étape.

## Fichiers du lot (exclusifs)

- `apps/web/src/app/[langue]/(site)/page*` (`page.tsx`, `page.scss`, `page.test.tsx` ; découpage en `page-*.tsx` permis)
- `apps/web/src/api/accueil*.ts` [nouveau]
- `apps/web/src/api/client*.ts`
- `apps/web/src/composants/EtatApi/**` (supprimé)
- `docs/composants/c-etat-api.md` (supprimé)
- `apps/web/src/i18n/dictionnaires/accueil.*` [nouveau]
- `apps/web/e2e/tests/accueil.spec.ts`
- `apps/web/e2e/tests/langues.spec.ts`
- `apps/web/poids/accueil.json`
- `docs/superpowers/plans/accueil-actualites/14-accueil.md` (ce plan : Avancement)

`pages.test.tsx` (même dossier que la page) teste la mise en page : le glob le couvre, ne pas y toucher.

## Fichiers en lecture seule

- `apps/web/src/composants/**` hors `EtatApi` (lots 2, 8, 9, 10 et Fondations), `src/config/**` (lots 2 et 12),
  `src/api/{images,contenus,liens}.ts`, `src/api/schema.d.ts`, `src/styles/**`, `src/defilement/**`
- `apps/web/e2e/outils/**`, les autres fichiers de `e2e/tests/`, dont `habillage.spec.ts` et `erreurs.spec.ts`
- `scripts/**`, `make/**`, `compose*.yml`, `devteam.agent.conf`, `apps/api/**`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue** (jamais de modification de ces fichiers depuis ce
lot).

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base, de l'ORM ni de `fetch` : les tests serveur
  emploient un vrai serveur HTTP local (modèle : `src/api/client.test.ts`). Ne jamais modifier le code de production
  pour faire passer un test (le signaler). 100 % du code modifié couvert. Ni `retry` ni attente fixe. `make` seulement.
- Aucun framework CSS ; SCSS natif, `@use`, BEM, mobile d'abord ; couleurs, tailles et espacements viennent de
  `_tokens.scss`, aucune valeur en dur. Composants serveur par défaut : ce lot n'ajoute aucun `'use client'`.
- Aucun lien vers une page absente. Contenu utilisable sans JavaScript. FR et EN, WCAG 2.1 AA.

## Avant la tâche 1 : lire le code réel des lots amont

| À relever | Où | Règle |
|---|---|---|
| `adresseDisponible(cle, langue, slug?)`, `Photo`, types `Accueil` et `ArticleResume` | `src/config/disponibilite.ts`, `src/api/{contenus,images}.ts` | contrat du § 14 |
| `HeroCarousel` rend toujours le `h1` | `composants/HeroCarousel/` | la page n'en ajoute aucun |
| `HeroCarousel` quand `adresses.articles[i]` est absent | idem | « Lire l'article » masqué, jamais `href=""` |
| `GamesCoverflow`, `JoinBenefits`, `LogoRow`, `StatTile` rendent-ils titre, `<section>`, fond, rangée défilante ? | leurs dossiers | chaque titre `h2` apparaît **une fois** ; la page ne double ni titre ni défilement |
| `Card` : `href` facultatif, forme de `image`, titre d'un texte non traduit | `composants/Card/Card.tsx` | tâche 3 |
| Noms des routes et composants OpenAPI | `src/api/schema.d.ts` | tâche 1 |
| Tokens `$rail-card-tournament` (296px), `$rail-card-community` (260px), `$intro-max` (640px) | `_tokens.scss` | absents : s'arrêter et le signaler |

Un écart avec le contrat du § 14 : **s'arrêter et le signaler**.

## Points de revue

1. § 12 « conforme aux captures à 375 et 1920 px ; aucun débordement à 768, 1024 et 1440, FR et EN ; 1440 px au plus »
   (tâches 3 et 4, contrôle visuel des captures contre `design/screens/L1-accueil-actualites/Accueil.jpg`, § 4 compris).
2. § 12 « aucun article du carrousel n'est répété » : la page rend les deux listes de l'API telles quelles (tâches 3, 4).
3. § 12 « chaque section vide : comportement du § 6 » (tâche 3).
4. § 12 « aucun lien vers une page absente ; un lien apparaît quand le registre la déclare » (tâche 3).
5. § 12 « API arrêtée : lisible, 200 » (tâche 2) ; « page provisoire et `c-etat-api` retirés » (tâche 2).
6. § 12 « `make poids` mesure les vraies pages et échoue si le budget d'images est dépassé » ; accueil vert (tâche 4).
7. § 12 « aucune erreur d'accessibilité automatique aux cinq largeurs » (tâche 4).
8. Le clavier, le doigt, la pause et le mouvement réduit du carrousel et des jeux sont prouvés par les lots 9 et 10.

Pour toute UI : un test e2e **et** un contrôle visuel à 375, 768, 1024, 1440 et 1920 px.

---

### Tâche 1 : lecture de l'API et textes

**Fichiers :**
- Créer : `apps/web/src/api/accueil.ts`, `apps/web/src/i18n/dictionnaires/accueil.{fr,en}.ts`
- Test : `apps/web/src/api/accueil.test.ts`

**Interfaces :**
- Consomme : `api()` de `./client`, `Accueil` de `./contenus`, `paths` de `./schema`.
- Produit : `lireAccueil(langue: Langue, delai = 3000): Promise<Accueil | null>` : `GET /api/v1/accueil` avec
  `query: { langue }` et `AbortSignal.timeout(delai)` ; `null` pour toute réponse autre que 200, délai, panne réseau ou
  corps illisible. `api()` reste hors du `try` (une `API_URL` absente est une erreur). Dictionnaire typé par
  `Traduction<typeof accueilFr>`.

| Clé | `fr` | `en` |
|---|---|---|
| `panne` | Les actualités et les compétitions ne s’affichent pas pour le moment. Réessayez dans un instant. | News and competitions are not available right now. Please try again shortly. |
| `actualites` (`surtitre`, `titre`, `tout`) | Le fil de la fédération · Actualités · Toutes les actualités | From the federation · News · All news |
| `chiffres` (`surtitre`, `titre`) | La fédération en chiffres · Les chiffres clés | The federation in figures · Key figures |
| `chiffres.libelles` (`joueurs`, `teams`, `tournois`, `matchs`, `lieux`) | joueurs référencés · teams · tournois organisés · matchs disputés · lieux partenaires | registered players · teams · tournaments held · matches played · partner venues |
| `tournois` (`surtitre`, `titre`, `tout`) | Calendrier officiel · Compétitions à venir · Tous les tournois | Official calendar · Upcoming competitions · All tournaments |
| `jeux` (`surtitre`, `titre`) | Jeux officiels FBSE · Les jeux officiels | Official FBSE games · The official games |
| `communautes` (`surtitre`, `titre`, `intro`, `tout`) | Près de chez vous · Trouver une communauté · Rejoignez un groupe local pour vous entraîner, suivre les tournois et trouver une team. · Annuaire des communautés | Near you · Find a community · Join a local group to practise, follow tournaments and find a team. · Community directory |
| `associations` (`surtitre`, `titre`, `intro`, `action`) | Réseau fédéral · Associations affiliées · Clubs, associations étudiantes et structures locales qui font vivre l'esport au Bénin avec la fédération. · Affilier mon association | Federation network · Affiliated associations · Clubs, student associations and local organisations that keep esports alive in Benin alongside the federation. · Affiliate my association |
| `partenaires` (`surtitre`, `titre`, `action`) | Ils nous soutiennent · Nos partenaires · Devenir partenaire | They support us · Our partners · Become a partner |

- [ ] **Étape 1** : écrire `accueil.test.ts`, le voir échouer.
  - `rend l'accueil donné par l'API et transmet la langue` : serveur local ; chemin reçu
    `/api/v1/accueil?langue=en` ; corps égal.
  - `rend null` paramétré : 500 en JSON, 400, 502 en HTML, 200 au corps non JSON.
  - `rend null si l'API est injoignable` (`http://127.0.0.1:1`) et `si elle ne répond pas à temps` (`delai = 50`).
  - `le schéma généré correspond au type Accueil` :
    `expectTypeOf<paths['/api/v1/accueil']['get']['responses'][200]['content']['application/json']>().toExtend<Accueil>()`.
    La preuve est faite par `make typecheck`, pas par Vitest (`toExtend` : à vérifier dans les types de Vitest 5
    installé). Un échec de type est un écart des lots 2 ou 7 : le signaler, ni transtypage ni type assoupli.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/web/src/api/accueil.test.ts`, `make typecheck` ; cocher ; commit.

### Tâche 2 : squelette, API injoignable, retrait du provisoire

**Fichiers :**
- Modifier : `page.tsx`, `page.scss`, `src/api/client.ts`
- Supprimer : `src/composants/EtatApi/` (quatre fichiers), `docs/composants/c-etat-api.md`
- Test : `page.test.tsx` (réécrit), `src/api/client.test.ts` (réécrit)

**Interfaces :**
- Consomme : `lireAccueil`, `HeroCarousel`, `JoinBenefits`, `adresseDisponible`, `metadonnees`.
- Produit : `<main className="p-accueil">`. `dynamic = 'force-dynamic'` et `generateMetadata` (titre `FBSE`, description
  de `commun`, canonique `/`) sont conservés. `client.ts` ne garde que `api()` : `lireSante` et `Sante` sont supprimés
  (seuls consommateurs : la page et `EtatApi` ; le revérifier par `git grep`).

Règles :
- `h1` unique, **toujours rendu par `HeroCarousel`** (caché visuellement avec des articles, visible sans) : la page n'en
  ajoute aucun. Texte : nom de la fédération, dans le dictionnaire `carrousel`.
- `HeroCarousel` : `articles = accueil?.carrousel ?? []` ;
  `adresses.articles` = les adresses `adresseDisponible('actualites', langue, a.slug)` de chaque article, ou `[]` quand
  la page n'est pas disponible (le contrat impose `string[]`) ; `adresses.toutes = adresseDisponible('actualites', …)` ;
  `presentation = { voirCompetitions: …'tournois', explorerBase: …'joueurs' }`.
- `JoinBenefits` : `rejoindre = …'inscription'`, `enSavoirPlus = …'federation'`. Toujours affiché.
- `accueil === null` : `<p className="p-accueil__panne">{panne}</p>` juste après le carrousel ; aucune autre section.

- [ ] **Étape 1** : écrire les tests, les voir échouer (rendu : `Layout` de `../layout` + `await Accueil({ params })`,
  `renderToStaticMarkup` ; `API_URL` et `SITE_URL` par `vi.stubEnv`).
  - `API injoignable : présentation, message et avantages, sans autre section` (FR et EN) : un seul `<h1>`, sans
    `u-sr-only`, au nom de la fédération ; message ; « Pourquoi nous rejoindre » dans un `h2` ; aucun des sept autres titres.
  - `la page reste lisible quand l'API répond 500` (même attendu).
  - `avec des articles, le h1 est unique et caché visuellement`.
  - `métadonnées en fr et en` et `une langue inconnue répond 404` : repris de l'ancien fichier (`params` passés à la
    page).
  - `client.test.ts` : `api() appelle l'adresse de API_URL` (serveur local) ; `api() refuse une API_URL absente`.
- [ ] **Étape 2** : implémenter ; supprimer les fichiers ; `git grep -n -E "EtatApi|c-etat-api|lireSante" -- apps docs/composants`
  ne rend rien.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/api apps/web/src/app/[langue]/(site)"` ; cocher ; commit.

### Tâche 3 : sections, liens selon le registre, styles

**Fichiers :**
- Modifier : `page.tsx` (ou `page-sections.tsx`), `page.scss`
- Test : `page.test.tsx`

**Interfaces :**
- Consomme : `NewsCard`, `StatTile`, `Card`, `CommunityCard`, `LogoRow`, `GamesCoverflow`, `Button`.
- Produit : la page complète. Ordre, classes de section et contenu :

| Ordre | Section (`p-accueil__…`) | Fond | Contenu | Masquée si |
|---|---|---|---|---|
| 1 | carrousel | anthracite (lot 9) | tâche 2 | jamais |
| 2 | `actualites` | blanc | `NewsCard variante="accueil" niveau={3}` ; `href` = adresse de l'article ; bouton-lien « tout » → `actualites` | liste vide |
| 3 | `chiffres` | `l-section--dark`, dégradé radial blanc 14 % à 85 % 0 % (`color-mix`) | `StatTile`, ordre joueurs, teams, tournois, matchs, lieux ; 2 colonnes, 5ᵉ sur deux ; 5 colonnes dès `lg` | aucune valeur > 0 (une clé nulle ou inconnue est omise) |
| 4 | `tournois` | `l-section--grey` | `Card type="tournoi" avecPhoto niveau={3}` ; rangée en mobile, grille 2 (`md`) puis 3 (`lg`) ; lien « tout » → `tournois` | liste vide |
| 5 | `jeux` | `$color-dark-2` | `GamesCoverflow`, `adresses[i] = adresseDisponible('jeux', langue, slug)` | liste vide |
| 6 | `rejoindre` | blanc ; `padding-block` `sp(22)` dès `lg` | `JoinBenefits` | jamais |
| 7 | `communautes` | `l-section--grey` | `CommunityCard`, `href` → `communautes` + slug ; rangée en mobile, 2 colonnes (`md`), 4 (`lg`) ; lien → `communautes` | liste vide |
| 8 | `associations` | blanc | `LogoRow` : `{ nom, repli: sigle, image }`, sans `href` (page de la spec 3c) ; bouton principal → `contact` | liste vide |
| 9 | `partenaires` | `l-section--alt` | `LogoRow` : `{ nom, repli: nom, image, href: lien \|\| undefined }` ; bouton secondaire → `contact` | liste vide |

Règles :
- Les fonds sont fixes par section : une section masquée ne recalcule pas l'alternance.
- En-têtes : `l-section-head` (`__kicker`, `__title`) ; sur fond sombre, sur-titre en `$color-on-dark-2`. Un seul lien
  ou bouton dans le DOM par section ; `grid-template-areas` le place sous le contenu en mobile (pleine largeur pour les
  boutons, 44 px au moins) et à droite du titre dès `md` (tournois : à droite à toutes les largeurs). La flèche `→` est
  `aria-hidden`. Boutons : `Button taille={48}`.
- Adresse indisponible : carte sans lien (`href` absent), bouton ou lien « tout » **non rendu**.
- Listes en `<ul role="list">`. Les rangées défilantes (tournois, communautés) sont enveloppées d'un
  `<div role="region" aria-labelledby={idDuTitre} tabIndex={0}>` avec `overflow-x: auto`, `scroll-snap-type: x mandatory`,
  marges négatives jusqu'aux bords, colonnes `$rail-card-tournament` ou `$rail-card-community`. Sans cela, une rangée sans lien est
  inaccessible au clavier. La page elle-même ne défile jamais horizontalement (`min-width: 0` sur les enfants de grille).
- Actualités : 1 colonne, 2 dès `md`, 3 dès `lg`.
  `sizes="(min-width: 1440px) 440px, (min-width: 1024px) 31vw, (min-width: 768px) 46vw, calc(100vw - 40px)"`.
  (Dans `sizes`, attribut HTML, les largeurs s'écrivent telles quelles.)
- Carte tournoi : `titre = nom`, `code`, `statut`, `image` = `{ src: première déclinaison ?? adresse, srcSet:
  "adresse largeur w, …", sizes }`, ou absente si `null`. `langue` reste celle de la page ; quand `t.langue` diffère,
  le titre porte `lang="fr"`, par `langueTitre={t.langue}` (lot 8).

- [ ] **Étape 1** : écrire les tests avec un serveur local qui rend un `Accueil` complet (deux éléments par section),
  les voir échouer.
  - `toutes les sections, dans l'ordre de la maquette` : positions croissantes des neuf classes ; chaque `h2` présent
    exactement une fois.
  - `chaque section vide est masquée` : `test.each` sur `actualites`, `tournois`, `jeux`, `communautes`,
    `associations`, `partenaires` vidés un à un (ni classe, ni titre, ni bouton) ; `chiffres` vide et
    `chiffres` tous à 0 ; un chiffre à 0 parmi d'autres : son libellé absent ; « Pourquoi nous rejoindre » toujours là.
  - `les chiffres suivent l'ordre fixe` : reçus dans le désordre.
  - `registre fermé : aucun lien interne sous main` : tous les `disponible` à `false` → aucun `href` commençant par `/`
    dans `<main>` ; le lien externe d'un partenaire reste.
  - `un lien apparaît quand le registre déclare sa page` : `test.each` sur `actualites` (cartes, « tout », carrousel),
    `tournois`, `jeux`, `communautes`, `joueurs`, `inscription`, `federation`, `contact` (deux boutons) :
    `PAGES[cle].disponible = true` puis restauré en `afterEach` (registre réel modifié en mémoire ; vérifier que
    `adresseDisponible` le lit à l'appel). En `/en`, les adresses commencent par `/en/`.
  - `un tournoi non traduit est marqué lang="fr" sous /en` ; `il ne l'est pas en français`.
  - `aucun article du carrousel n'est ajouté à la section Actualités` : les titres de `carrousel` sont absents de
    `p-accueil__actualites`.
- [ ] **Étape 2** : implémenter la page et les styles.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/app/[langue]/(site)"`, `make lint`, `make typecheck` ; cocher ;
  commit.

### Tâche 4 : tests navigateur, poids et budget d'images

**Fichiers :**
- Modifier : `e2e/tests/accueil.spec.ts` (réécrit), `e2e/tests/langues.spec.ts`, `poids/accueil.json`

**Interfaces :**
- Consomme : données de `make e2e-fixtures`, `verifierAccessibilite`, `ADRESSES_DISPONIBLES`.
- Produit : `poids/accueil.json` = `{ "chemin": "/", "type": "accueil", "images": 120 }`.

Les titres attendus sont lus par `request.get('/api/v1/accueil?langue=…')`, jamais écrits en dur. La liste et la fiche
d'article sont déjà fusionnées (lots 12 et 13).

- [ ] **Étape 1** : écrire les tests et les voir échouer si l'interface a un défaut (un test vert d'emblée doit avoir
  été vu échouer en retirant la ligne qu'il protège).
  - `accueil.spec.ts`, pour `/` et `/en` : `les sections s'affichent dans l'ordre` (un `h1`, sept `h2` des sections
    dans l'ordre vertical, plus celui des avantages) ; `ni débordement ni contenu au-delà de 1440 px` (débordement 0,
    largeur de chaque `.l-container` ≤ 1440, capture `accueil[-en]-<projet>.png` en pleine page) ; `WCAG 2.1 AA`
    (`verifierAccessibilite`).
  - `les articles en vedette sont dans le carrousel, pas dans les actualités` : `carrousel.length === 5` ; chaque titre
    dans `.c-hero-carousel` ; section actualités : six titres égaux, dans l'ordre, à `actualites` ; aucun titre du
    carrousel parmi eux.
  - `les articles mènent à leur fiche` : lien « Toutes les actualités » dans la section ; chaque lien sous `main` qui
    commence par `/actualites` ou `/en/actualites` répond 200, et il y en a (carrousel et cartes).
  - `les rangées défilent en mobile` (projet 375 seulement, `test.skip` motivé ailleurs) : `scrollWidth > clientWidth`
    pour les deux régions ; après focus et flèche droite, `scrollLeft > 0` (`expect.poll`).
  - `sans JavaScript` : `h1`, six titres d'actualités, cinq tuiles de chiffres avec leurs valeurs finales,
    « Pourquoi nous rejoindre », premier titre du carrousel visibles.
  - `charge la police Geist depuis le site` : conservé tel quel de l'ancien fichier.
  - `à l'ouverture en 375 px, les images tiennent en 120 Ko` (projet 375) : relever les réponses dont
    `request().resourceType() === 'image'`, hors SVG ; après `networkidle`, somme de `sizes().responseBodySize`
    ≤ 120000 ; et toutes les `img` de la page sont `loading="lazy"` sauf une seule, dans `.c-hero-carousel`.
  - `langues.spec.ts`, ajout : `le titre principal et les sections sont traduits` : `/en` montre le `h1`
    « Benin Esports Federation » et le `h2` « News » ; `/` leurs versions françaises.
- [ ] **Étape 2** : poser `poids/accueil.json` ; `make e2e-fixtures`, `make e2e ARGS="tests/accueil.spec.ts tests/langues.spec.ts"`,
  puis `make e2e` entier (dont `habillage.spec.ts`, qui parcourt tous les liens de `/` et `/en`) ; `make poids`.
- [ ] **Étape 3** : regarder les captures aux cinq largeurs, FR et EN, contre la maquette ; noter tout écart.
  Cocher ; commit.

Arrêts attendus, à signaler sans contourner :
- **Budget d'images** : Chromium charge aussi les images `loading="lazy"` situées peu sous l'écran (marge de plusieurs
  centaines à milliers de pixels) : elles comptent dans les 120 Ko. En cas de dépassement, dans cet ordre : resserrer les
  `sizes` écrits par cette page ; puis une issue de correctif pour baisser la qualité WebP du lot 1 (65 au moins). Au-delà,
  `Statut: PARTIAL` et décision du porteur : ne pas relever le budget, ne pas masquer d'images.
- **Poids JavaScript** : dépassement de 230 Ko ou du total de 435 Ko → nommer les fichiers ; plafonds inchangés.

---

### Tâche 5 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make format`, puis `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src/api apps/web/src/app/[langue]/(site)"`, puis `make test-cible T=apps/web`.
- [ ] `make coverage-diff BASE=feature/accueil-actualites` : 100 % du code modifié (jamais en même temps que
  `test-cible`).
- [ ] `make check-generated` ; `make migrations-check` : sans objet.
- [ ] `make e2e-fixtures` puis `make e2e`, avec le jeton e2e du superviseur ; `make poids`.
- [ ] Périmètre : `make devteam-perimetre LOT=14-accueil PLAN=docs/superpowers/plans/accueil-actualites/14-accueil.md BASE=origin/feature/accueil-actualites` ;
  attendu : « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée, jamais le plan modifié pour la
  faire disparaître).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler, dont
  le commentaire périmé de `devteam.agent.conf` (« l'accueil y affiche « API indisponible » »).
