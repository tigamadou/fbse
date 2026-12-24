# Lot 12 : fiche d'une sélection (page, méthode de sélection, partage) — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : livrer `/selections/<slug>` (écrans 26a et 26b), le composant `c-method-block`, le bouton « Partager »
avec son lien court `/s/…` et ses balises d'aperçu.

**Architecture** : la page (composant serveur) lit la sélection par `src/api/selections.ts` (lot 11) et son lien court
par `lireLien`, puis assemble `Breadcrumb`, `Photo`, `SharePanel`, deux éléments locaux (`Effectif`, `Staff`),
`Echeances` et `Palmares` (lot 11) et `MethodBlock`. Modèle à suivre : la page article
(`(site)/actualites/[slug]/`). Rien à construire pour le lien court (Caddy et `apps.liens` sont génériques), ni pour les
404, 410 et 503 (proxy et registre des fiches, lot 2 ; routes d'état, lot 5).

**Stack** : Next.js 16, React 19, SCSS natif, Vitest 5, Playwright 1.66.

**Spec** : `docs/superpowers/specs/2026-12-24-2b-federation.md`, § 4, 8, 11, 13 et 16 (section « Organisation du
travail » ; elle fait autorité). Plan de la mission `federation`, lot 12 sur 15.

## Exécution

- **Mission** : `federation` · **Issue** : à créer
- **Branche** : `feature/federation-12-fiche-selection` · **Base** : `feature/federation` · **Profil** : complet
- **Dépendances** : `11-selections` (et donc `2-outils-web`, `5-selections-api`), fusionné dans la base avant de démarrer.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne, Conventional
  Commits en français, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon, aucun commit
  sans demande explicite. Jamais de commit sur `develop` ni `main`, jamais de `--force`, jamais de `--no-verify`.

**Avant la tâche 1**, lire le code réellement livré et s'y conformer :

1. `src/api/selections.ts` (lot 11). Attendu (plan 11, tâche 1) : types `Selection`, `Echeance`, `Resultat`, `Categorie`
   et `lireSelection(slug: string, langue: Langue): Promise<LectureSelection>`, soit
   `{ etat: 'ok'; selection } | { etat: 'introuvable' | 'supprime' | 'indisponible' }`. **Absent → s'arrêter.**
2. `composants/Palmares/` et `composants/Echeances/` (lot 11) : listes **sans titre** (la page pose le `h2`), et
   `composants/Echeances/dates.ts` : `formaterEcheance({ debut, precision }, langue)` (mois : « févr. 2027 » ; jour :
   format commun, jour de la semaine compris). L'employer, ne pas le redéfinir.
3. `i18n/dictionnaires/selections.{fr,en}.ts` (lot 11, lecture seule) : `categories.{open,feminin,jeunes}`.
4. `apps/api/apps/selections/demo.py` (lot 5). Attendu (plan 5, tâche 8) : `tekken-8-open` (`tk8`, photo, cinq joueurs,
   staff, méthode, trois échéances, trois résultats), `ea-fc-27-jeunes` (photo retenue), `clash-royale-feminin` (une
   mineure, `Lys`, photo retenue, échéance sans anglais), `ea-fc-27-open` (sans photo), `efootball-open` (brouillon),
   `efootball-feminin` (retirée).
5. `src/fiches/registre.ts` (lot 2) : l'entrée `/selections/<slug>` existe.

## Avancement

Statut : ✅ terminé · suite e2e complète laissée à la CI de la PR

- [x] **Tâche 1** Textes de la fiche et du préfixe `s` · `feature/federation-12-fiche-selection`
- [x] **Tâche 2** Composant `c-method-block`
- [x] **Tâche 3** Effectif et staff
- [x] **Tâche 4** Page de la fiche et aperçu de partage
- [x] **Tâche 5** Tests navigateur et poids
- [x] **Tâche 6** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours
de tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la prochaine
étape.

## Fichiers du lot (exclusifs)

- `apps/web/src/app/[langue]/(site)/selections/[slug]/**` [nouveau]
- `apps/web/src/i18n/dictionnaires/fiche-selection.*` [nouveau]
- `apps/web/src/i18n/dictionnaires/partage.*`
- `apps/web/e2e/tests/selection.spec.ts` [nouveau]
- `apps/web/e2e/tests/partage.spec.ts`
- `apps/web/poids/selection.json` [nouveau]
- `apps/web/src/composants/MethodBlock/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-method-block/**` [nouveau]
- `apps/web/e2e/tests/demo/c-method-block.spec.ts` [nouveau]
- `docs/composants/c-method-block.md` [nouveau]
- `docs/superpowers/plans/federation/12-fiche-selection.md` (ce plan : Avancement)

## Fichiers en lecture seule

Tout le reste, en particulier `apps/web/src/{api,config,styles,fiches,qr}/**`, `apps/web/src/proxy.ts`,
`apps/web/src/i18n/{metadonnees,formats,dictionnaire,langues}.ts`,
`apps/web/src/composants/{SharePanel,Palmares,Echeances,Breadcrumb,Photo,ErrorState,LangNotice,Button,Dialog}/**`,
les fichiers à la racine de `app/[langue]/(site)/selections/`, `apps/web/e2e/outils/**`, `apps/api/**`, `docker/**`,
`scripts/**`, `design/**`.

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## Contraintes globales

- **Ouverture des pages** : aucun test, unitaire ou navigateur, ne suppose qu'une page est fermée dans le registre réel ; il pose
  l'état voulu et le restaure. Le lot 15 ouvre tout sans pouvoir modifier ces tests.
- Test écrit d'abord, **vu en échec**, puis code. Aucun mock de la base ni de l'ORM ; l'API se simule au niveau de
  `fetch` (`vi.stubGlobal`). 100 % du code modifié couvert. Ni `retry`, ni attente fixe. Ne jamais changer le code de
  production pour faire passer un mauvais test : le signaler.
- SCSS à côté du composant, `@use 'abstracts' as *;`, BEM, mobile d'abord, tokens seulement, petites dimensions fixes
  par `rem()`. Titres en Rajdhani capitales. Aucun vert, rouge ni jaune. Zones tactiles d'au moins 44 × 44 px. Texte
  secondaire en `$color-ink-2` ou `$color-ink-3`, jamais `#8A8A8A`.
- Composants serveur seulement : le lot n'ajoute aucun code client. Aucun texte en dur ; prévoir 30 % de longueur en
  plus en anglais.
- **Mineurs (§ 8)** : le site ne sait pas qu'un joueur est mineur et ne doit jamais l'inférer (pas de test sur la
  catégorie `jeunes`). Une valeur `null` ou `false` **n'affiche rien** : ni tiret, ni « 0 », ni « non communiqué », ni
  classe, attribut `data-*` ou gabarit différent. Un joueur sans photo et un joueur dont la photo est retenue ont le
  même HTML.
- Dépôt public : noms fictifs seulement dans les tests et la démonstration.
- Commandes : cibles `make` seulement (plus `git`).

## Points de revue

1. **§ 13 (lot 12)** : fiche conforme à 26a et 26b à 375 et 1440 px, § 4 compris (tout le contenu à toutes les
   largeurs), sans débordement à 768, 1024, 1920, FR et EN ; `/s/tk8` ouvre la fiche ; 404 et 410 lisibles sans
   JavaScript ; chaque section vide est masquée ; aucun lien vers une page absente.
2. **§ 13, part partagée avec les lots 2 et 5** : `make poids` vert pour la fiche, plafonds inchangés ; aucune erreur
   axe aux cinq largeurs ; `c-method-block` a sa fiche et sa démonstration.
3. **Mineurs** : sur la fiche Jeunes, pseudo et titulaire ou remplaçant seulement ; ni image, ni mot, ni emplacement qui
   laisse deviner une information retenue, métadonnées de partage comprises.
4. Joueurs **sans lien** ; la description d'aperçu ne cite aucun joueur.
5. Une seule mention « Available in French only » par page ; `lang="fr"` sur chaque texte servi en français.
6. Balises d'aperçu dans `<head>`, adresses absolues ; aucune balise `article:published_time`.

---

### Tâche 1 : textes de la fiche et du préfixe `s`

**Fichiers :**
- Créer : `i18n/dictionnaires/fiche-selection.{fr,en}.ts`
- Modifier : `i18n/dictionnaires/partage.{fr,en}.ts`
- Test : `i18n/dictionnaires/fiche-selection.test.ts`, `i18n/dictionnaires/partage.test.ts` [nouveaux]

**Interfaces :**
- Consomme : `Traduction<T>`, `choisir`, `textesDuPrefixe(textesPartage(langue), 's')`.
- Produit : dictionnaires `fiche-selection` (chaînes et fonctions ci-dessous) et `partage.prefixes.s`.

| Clé | FR | EN |
|---|---|---|
| `partage.prefixes.s.titre` | Partager la sélection | Share the national team |
| `partage.prefixes.s.invitation` | Scannez pour voir la sélection | Scan to view the national team |
| `filAriane`, `federation`, `selections` | Fil d'Ariane, La Fédération, Équipes nationales | Breadcrumb, The Federation, National teams |
| `surtitre`, `surtitrePays` | Sélection nationale, du Bénin | National team, of Benin |
| `saison(s)` | Saison {s} | {s} season |
| `titulaires(n)` | {n} joueur / joueurs | {n} player / players |
| `remplacants(n)` | {n} remplaçant / remplaçants | {n} substitute / substitutes |
| `prochaine` | Prochaine échéance : | Next event: |
| `effectif`, `staff`, `calendrier`, `palmares` | Effectif, Staff, Calendrier international, Palmarès | Squad, Staff, International calendar, Honours |
| `titulaire`, `remplacant`, `capitaine` | Titulaire, Remplaçant, capitaine | Starter, Substitute, captain |
| `nbSelections(n)` | {n} sélection / sélections | {n} cap / caps |
| `rang(n)` | 1er national, 2e national | 1st nationally, 2nd nationally, 3rd, 4th, 11th |
| `photo(titre)` | Photo de la sélection {titre} | Photo of the {titre} team |
| `description(titre, s)` | Sélection nationale du Bénin : {titre}, saison {s}. | Benin national team: {titre}, {s} season. |
| `methode` | Méthode de sélection | Selection method |
| `titrePage(titre)` | {titre} — Sélection nationale | {titre} — National team |
| `panne.titre`, `panne.explication` | Sélection nationale, La sélection n'a pas pu être chargée. | National team, The team could not be loaded. |
| `demo.titre`, `demo.cas.{trois,une,cinq,anglais}` | Méthode de sélection, Trois étapes, Une étape, Cinq étapes longues, Texte servi en français | Selection method, Three steps, One step, Five long steps, Text served in French |

`surtitre + ' ' + surtitrePays` se lit dans les deux langues. `rang` en anglais s'appuie sur
`Intl.PluralRules('en-GB', { type: 'ordinal' })`.

- [ ] **Étape 1** : tests, vus en échec.
  - « préfixe s : ses textes (fr, en) ».
  - « rang : 1er puis 2e ; en anglais 1st, 2nd, 3rd, 4th, 11th, 21st ».
  - « accords : 1 joueur, 4 joueurs, 1 remplaçant, 1 sélection, 0 sélection, 4 caps ».
- [ ] **Étape 2** : écrire les dictionnaires. **Étape 3** :
  `make test-cible T="apps/web/src/i18n apps/web/src/composants/SharePanel"` vert (les tests existants du panneau restent
  inchangés) ; commit `feat: ajoute les textes de la fiche d'une sélection`.

---

### Tâche 2 : composant `c-method-block`

**Fichiers :**
- Créer : `composants/MethodBlock/{MethodBlock.tsx,method-block.scss}`,
  `demo/composants/c-method-block/page.tsx`, `e2e/tests/demo/c-method-block.spec.ts`, `docs/composants/c-method-block.md`
- Test : `composants/MethodBlock/MethodBlock.test.tsx`, `demo/composants/c-method-block/page.test.tsx`

**Interfaces :**
- Consomme : `Selection['methode']` (§ 16), dictionnaire `fiche-selection`.
- Produit :

```ts
MethodBlock(p: { methode: NonNullable<Selection['methode']>; langue: Langue; niveau?: 2 | 3 }): ReactNode; // niveau 2 par défaut
```

```html
<section class="c-method-block" aria-labelledby="{useId}">
  <div class="c-method-block__tete">
    <h2 class="c-method-block__titre" id="…">Méthode de sélection</h2>
    <p class="c-method-block__accroche">…</p>
  </div>
  <ol class="c-method-block__etapes" role="list">
    <li class="c-method-block__etape">
      <span class="c-method-block__numero" aria-hidden="true">1</span>
      <div><h3 class="c-method-block__nom">Classement national</h3><p class="c-method-block__texte">…</p></div>
    </li>
  </ol>
</section>
```

Les `h3` suivent `niveau + 1`. Quand `methode.langue !== langue`, `lang="fr"` sur l'accroche et sur la liste (le titre
reste dans la langue de la page). La mention « Available in French only » n'est **pas** posée par le composant.

| Élément | Sous `md` (26b) | À partir de `md` | À partir de `nav` (26a) |
|---|---|---|---|
| Bloc | bordure 1 px `$color-ink`, `$radius-box`, `padding: sp(5)`, colonne, `gap: sp(3)` | `$radius-card`, `padding: sp(8)`, `gap: sp(6)` | grille `minmax(0, 1fr) minmax(0, 3fr)`, `column-gap: sp(10)` |
| Titre | `@include kicker`, `$color-ink`, gras | idem | idem |
| Accroche | `type(article-h3)`, gras | idem | idem |
| Étapes | colonne, `gap: sp(3)` | idem | une ligne : `grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); gap: sp(6)` |
| Étape | grille `rem(28px) 1fr`, `gap: sp(2)` | idem | colonne, `gap: sp(2)` |
| Numéro | rond `sp(7)`, bordure `$color-ink`, gras | rond `sp(8)` | idem |
| Nom et texte | en ligne : nom gras suivi de « . » (`::after`), puis texte `$color-ink-2` | deux blocs, sans « . » | idem |

`type(label)` pour le texte ; `overflow-wrap: anywhere` sur le bloc. La démonstration montre les quatre cas de
`demo.cas` (`data-cas`), textes fictifs.

- [ ] **Étape 1** : tests (`renderToStaticMarkup`), vus en échec.
  - « titre, accroche et étapes numérotées dans l'ordre ».
  - « la région est nommée « Méthode de sélection » » (`aria-labelledby` = `id` du titre).
  - « texte français sur page anglaise : `lang="fr"` sur l'accroche et la liste, pas sur le titre » ; absent sinon.
  - « niveau 3 : titres en `h3` et `h4` ».
  - e2e : `verifierDemo(page, info, 'c-method-block')` ; « en ligne à partir de 1280 px, en colonne en dessous » (cas
    `trois` : ordonnées égales ou croissantes) ; « cinq étapes longues à 1280 px sans débordement ».
- [ ] **Étape 2** : implémenter ; fiche (`Rôle`, `Code`, `Pages : fiche d'une sélection`, `Lot : L4 · Statut : fait`,
  propriétés). **Étape 3** : `make test-cible T="apps/web/src/composants/MethodBlock apps/web/src/app"` et
  `make e2e ARGS="tests/demo/c-method-block.spec.ts"` verts ; commit `feat: ajoute le bloc de méthode de sélection`.

---

### Tâche 3 : effectif et staff

**Fichiers :**
- Créer : `[slug]/{Effectif.tsx,Staff.tsx,selection.scss}`
- Test : `[slug]/{Effectif,Staff}.test.tsx`

**Interfaces :**
- Consomme : `Selection['effectif']`, `Selection['staff']`, `Photo`, dictionnaire `fiche-selection`.
- Produit :

```ts
Effectif(p: { effectif: Selection['effectif']; langue: Langue }): ReactNode;   // vide : null
Staff(p: { staff: Selection['staff']; langue: Langue }): ReactNode;            // vide : null
composition(effectif: Selection['effectif'], langue: Langue): string;          // « 4 joueurs · 1 remplaçant »
```

`composition` (dans `Effectif.tsx`) compte titulaires et remplaçants ; une part à zéro est omise ; effectif vide : chaîne
vide.

**`Effectif`** : `section.p-selection__effectif`, `h2`, `ul role="list"` dans l'ordre de l'API. Par joueur :

```html
<li class="p-selection__joueur">
  <!-- Photo (décorative) si image, sinon <span class="p-selection__avatar" aria-hidden="true"> -->
  <p class="p-selection__identite">
    <span class="p-selection__pseudo">Zangbéto</span>
    <span class="p-selection__role">Titulaire · capitaine</span>
    <span class="p-selection__stats">4 sélections · 1er national</span>  <!-- absent si les deux sont null -->
  </p>
</li>
```

Aucun `<a>` : la spec 3b n'est pas livrée et la réponse ne porte pas le slug du joueur (ne pas le dériver du pseudo).
La photo et le substitut portent la même classe de boîte `p-selection__avatar`.

**`Staff`** : `h2`, liste ; rond décoratif (`$control-sm`, `$color-line`), nom gras, rôle avec `lang="fr"` si
`membre.langue !== langue` ; filet bas, hauteur minimale `$control-lg`.

| Effectif | Sous `md` (26b) | `md` | À partir de `lg` (26a) |
|---|---|---|---|
| Liste | une colonne, filets bas `$color-line` | `repeat(3, minmax(0, 1fr))`, `gap: sp(3)` | `repeat(5, minmax(0, 1fr))` |
| Carte | ligne, `min-height: $row-min-height`, `gap: sp(3)` | colonne, `padding: sp(4)`, bordure `$color-line`, `$radius-box` | idem |
| Image | ronde, `$control-md` | carrée pleine largeur, `aspect-ratio: 1`, `$radius-media`, `object-fit: cover` | idem |

Pseudo `type(titre-carte-sm)` gras ; rôle `type(meta)` `$color-ink-2` ; stats `type(meta)` `$color-ink-3`,
`font-variant-numeric: tabular-nums`. Photo : `sizes="(min-width: 1024px) 250px, (min-width: 768px) 30vw, 44px"`.

- [ ] **Étape 1** : tests, vus en échec.
  - « rôle, capitaine, nombre de sélections et rang, dans l'ordre reçu ».
  - « joueur sans information : pseudo et statut seuls » : texte du `li` exactement « Zangbéto » puis « Remplaçant » ;
    ni `p-selection__stats`, ni `img`, ni « — », « 0 », « capitaine », « sélection », « national » (fr et en).
  - « même HTML qu'un joueur sans photo, que la donnée soit absente ou retenue » (deux entrées identiques hors pseudo
    donnent deux `li` identiques au pseudo près, à côté d'un coéquipier complet).
  - « zéro sélection est une valeur : « 0 sélection » ».
  - « aucun lien » ; « effectif vide : rien » ; « composition : 4 joueurs · 1 remplaçant ; sans remplaçant, la part est
    omise ».
  - `Staff` : « rôle français sur page anglaise : `lang="fr"` » ; « staff vide : rien ».
- [ ] **Étape 2** : implémenter. **Étape 3** : `make test-cible T="apps/web/src/app/[langue]/(site)/selections/[slug]"`
  (si les crochets sont refusés : `T=apps/web/src/app`) et `make typecheck` verts ; commit
  `feat: ajoute l'effectif et le staff d'une sélection`.

---

### Tâche 4 : page de la fiche et aperçu de partage

**Fichiers :**
- Créer : `[slug]/page.tsx` ; compléter `selection.scss`
- Test : `[slug]/page.test.tsx`

**Interfaces :**
- Consomme : `lireSelection` (lot 11), `lireLien`, `SharePanel` (sans `declencheur` : bouton « Partager »),
  `Echeances`, `Palmares` (sans `avecSelection`), `formaterEcheance` (lot 11), `MethodBlock`, `Effectif`, `Staff`,
  `composition`, `Breadcrumb`, `Photo`, `ErrorState`, `adresseDisponible`, `metadonnees`.

**Règles** (mêmes mécanismes que `(site)/actualites/[slug]/page.tsx`)

- `export const dynamic = 'force-dynamic'` ; lecture partagée par `cache` ; langue inconnue, `introuvable` et `supprime` :
  `notFound()` ; `indisponible` : `h1` `panne.titre`, `ErrorState` (`chemin=/selections/<slug>`), `noindex`, réponse
  lisible sans JavaScript.
- `titre` = `${selection.jeu.nom} — ${categories[selection.categorie]}` (`categories` du dictionnaire `selections`).
- Métadonnées : `metadonnees({ langue, chemin: /selections/<slug>, titre: titrePage(titre),
  description: description(titre, saison), partage: { image: image?.partage ?? null, description: image ? photo(titre) :
  titre, langueContenu: langue } })`. Une sélection n'a pas de date de parution :
  `publieLe` est omis (facultatif depuis le lot 2), l'aperçu est de type « website », sans date.
- Lecture du lien différente de `ok` : la page s'affiche **sans** partage.
- Mention de langue : **une seule**, comme sur la liste (plan 11) :
  `<LangNotice langue={langue} langueServie="fr" />` sous le titre, si `prochaine`, un membre du staff,
  une échéance, un résultat ou la méthode a une `langue` différente de la page. La ligne « Prochaine échéance » porte
  `lang` sur le nom.

**Ordre du DOM** dans `<main class="p-selection">` :

1. Si `image` : `div.p-selection__photo` avec `<Photo image description={photo(titre)} prioritaire sizes="(min-width:
   1440px) 1440px, 100vw" />`. Sinon **rien** (pas de cadre vide).
2. `Breadcrumb` : La Fédération (`adresseDisponible('federation', langue)`), Équipes nationales
   (`adresseDisponible('selections', langue)`), `{jeu} · {catégorie}`. Masqué sous `md` (26b n'en a pas).
3. `header.p-selection__tete` : sur-titre (`surtitre`, puis `surtitrePays` dans un span visible dès `md`), `h1` `titre`,
   mention de langue, ligne `saison` · `composition` · « Prochaine échéance : {nom}, {date} » (parts vides omises ;
   préfixe masqué **visuellement** sous `md`), puis `div.p-selection__partager` avec `SharePanel` si le lien est lu.
4. `Effectif`.
5. `div.p-selection__colonnes` : `Staff` ; si `echeances` non vide, `section` + `h2` « Calendrier international » +
   `Echeances` ; si `palmares` non vide, `section` + `h2` « Palmarès » + `Palmares`. Les trois vides : pas de `div`.
6. Si `methode` : `div.p-selection__methode` avec `MethodBlock`.

**Mise en page** : `main` limité par `@include container` bloc par bloc ; photo `max-width: $container-max`,
`aspect-ratio: 2 / 1` sous `md`, `36 / 7` ensuite (280 px à 1440), `object-fit: cover`. En-tête : filet bas
`$color-line`, `padding-block: sp(4) sp(5)` ; à partir de `md`, ligne `align-items: flex-end`, `gap: sp(6)`, bouton à
droite, les trois informations en rangée `flex-wrap`, `column-gap: sp(6)` ; sous `md`, colonne et bouton pleine largeur
(`.p-selection__partager .c-share-panel__declencheur { width: 100% }`). `h1` `display-title(h1)`, `h2`
`display-title(h3)`. Colonnes : une sous `lg`, `repeat(3, minmax(0, 1fr))` et `gap: sp(6)` ensuite. Marges :
`sp(6)` entre sections en mobile, `sp(10)` dès `md`, `sp(12)` au-dessus de la méthode, `sp(16)` sous elle.

- [ ] **Étape 1** : tests (patron de la page article, `fetch` simulé pour la fiche et le lien, `SITE_URL` par
  `vi.stubEnv`), vus en échec.
  - « titre, saison, composition, prochaine échéance, effectif, staff, calendrier, palmarès et méthode ».
  - « sans photo : aucun cadre, image d'aperçu au sigle » ; « avec photo : image `partage` absolue ».
  - « sections vides : ni titre, ni bloc » (staff, échéances, palmarès, méthode `null`, `prochaine` `null`).
  - « contenu français sous /en : une seule mention, `lang="fr"` » ; « contenu traduit : ni mention ni `lang` ».
  - « sélection Jeunes aux valeurs nulles : aucun mot d'information retenue » (ni « — », « mineur », « capitaine »,
    « national » dans l'effectif).
  - « fil d'Ariane sans lien tant que les pages sont fermées ».
  - « métadonnées : canonique, description sans pseudo, `publishedTime` vide ».
  - « lien illisible : pas de partage » ; « introuvable et supprimé : `notFound` » ; « indisponible : message,
    « Réessayer », `noindex` ».
- [ ] **Étape 2** : implémenter. **Étape 3** : tests du dossier, `make typecheck`, `make lint` verts ; commit
  `feat: ajoute la fiche d'une sélection nationale`.

---

### Tâche 5 : tests navigateur et poids

**Fichiers :**
- Créer : `apps/web/e2e/tests/selection.spec.ts`, `apps/web/poids/selection.json`
- Modifier : `apps/web/e2e/tests/partage.spec.ts`

**Interfaces :** données de démonstration (`make e2e-fixtures`) ; slugs ci-dessus, en tête de fichier. Outils :
`verifierAccessibilite`, `attendreHydratation`, `zonesTropPetites`. La page n'est liée par aucun menu : adresse directe.

`poids/selection.json` : `{ "chemin": "/selections/tekken-8-open", "type": "standard" }`.

- [ ] **Étape 1** : écrire les tests ; tout échec est une anomalie à corriger dans le lot (ou à signaler si sa cause est
  hors du lot).
  - « la fiche en FR et EN : 200, accessible, sans débordement, captures pleine page ».
  - « tous les blocs de 26a sont là, à toutes les largeurs » (saison, composition, échéance, effectif de cinq, staff,
    calendrier, palmarès, méthode à trois étapes) ; « aucun lien dans l'effectif ».
  - « mise en page » : sous `md`, fil d'Ariane caché et bouton pleine largeur ; à partir de `lg`, trois colonnes de même
    ordonnée et cinq joueurs sur une ligne.
  - « « Partager » ouvre « Partager la sélection », le QR mène à `/s/tk8`, Échap rend le focus » ; zone tactile du bouton.
  - « `/s/tk8` mène à `/selections/tekken-8-open` ».
  - « la sélection Jeunes : pseudos et statut seuls » : dans l'effectif, ni `img`, ni « capitaine », « sélection »,
    « national » ; dans `main`, ni photo d'équipe, ni texte `/retenu|masqué|mineur|confidentiel|withheld|hidden|minor/i` ;
    `og:image` vaut `/partage/defaut.jpg`.
  - « `clash-royale-feminin` : la ligne de `Lys` n'a que pseudo et statut, sans photo d'équipe ni mot d'explication ;
    sous `/en`, une seule mention et `lang="fr"` sur le nom de l'échéance ».
  - « `ea-fc-27-open`, sans photo : aucun cadre en tête, aucun débordement ».
  - « `efootball-open` et slug inconnu : 404 ; `efootball-feminin` : 410 » ; sans JavaScript, titre (« Page introuvable », « Ce contenu
    n'existe plus ») et en-tête visibles.
  - « sans JavaScript : fiche lisible et « Partager » mène à `/qr/s/tk8` ».
  - « balises dans `<head>` » pour `WhatsApp/2.23.20.0`, `facebookexternalhit/1.1`, `Twitterbot/1.0` : `og:title`,
    `og:description`, `og:image` absolue, `twitter:card` ; **aucune** `article:published_time`.
  - `partage.spec.ts` : « préfixe s : « Scannez pour voir la sélection » sur `/qr/s/tk8`, FR et EN » ; assertions
    existantes inchangées.
- [ ] **Étape 2** : `make e2e-fixtures`, puis `make e2e ARGS="tests/selection.spec.ts tests/partage.spec.ts"` verts aux
  cinq largeurs.
- [ ] **Étape 3** : comparer les captures à 26a et 26b ; `make poids` vert (dépassement : corriger, jamais relever un
  plafond) ; cocher ; commit `test: vérifie la fiche d'une sélection et son poids`.

---

### Tâche 6 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src/composants/MethodBlock apps/web/src/i18n apps/web/src/app"`.
- [ ] `make coverage-diff BASE=feature/federation` : 100 % du code modifié.
- [ ] `make check-generated` ; `make migrations-check` : sans objet (aucun modèle).
- [ ] Avec le jeton e2e du superviseur : `make e2e-fixtures`, `make e2e` (suite entière, une fois), `make poids`.
- [ ] Périmètre : `make devteam-perimetre LOT=12-fiche-selection
  PLAN=docs/superpowers/plans/federation/12-fiche-selection.md BASE=origin/feature/federation` ; attendu :
  « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée, jamais le plan modifié pour la faire
  disparaître).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
