# Lot 3 — Composants de la recherche — Plan d’implémentation

> **Pour les agents d’exécution** : tâche par tâche, tests d’abord, cases `- [ ]`.

**Objectif** : livrer les types et les textes de la recherche, étendre `SearchBox` (c’est `c-search-field`), créer
`c-search-suggestion` et `c-search-results`. Ni page ni appel à l’API.

**Architecture** : résultats et suggestion sans hook ni `'use client'` (rendus serveur, puis re-rendus par le lot 4) ;
navigation par liens et formulaire GET ; `SearchBox` gagne des propriétés facultatives.

**Stack** : Next.js 16, React 19, TypeScript, SCSS, Vitest, Playwright.

**Spec** : `docs/superpowers/specs/2026-12-28-7a-recherche.md`, § 5, 6, 9, 11 (fait autorité). Maquettes : 34a, 34b, champ
de 35a et 35b (`Recherche et 404`). Mission `recherche`, lot 3 sur 5. Critères du § 9, part composants : messages de
longueur ; clavier, lecteur d’écran, sans JavaScript ; captures ; FR et EN ; WCAG 2.1 AA ; couverture.

## Exécution

- **Mission** : `recherche` · **Issue** : à compléter au lancement
- **Branche** : `feature/recherche-3-recherche-composants` · **Base** : `feature/recherche` · **Profil** : complet
- **Dépendances** (à fusionner avant) : aucune.
- Commandes dans le worktree du lot. Un commit par tâche : Conventional Commits en français, une ligne, sans trailer.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Types, adresses et textes de la recherche · `feature/recherche-3-recherche-composants`
- [ ] **Tâche 2** Mise en évidence du terme
- [ ] **Tâche 3** `SearchBox` étendu (`c-search-field`)
- [ ] **Tâche 4** `c-search-suggestion`
- [ ] **Tâche 5** `c-search-results`
- [ ] **Tâche 6** Vérification du lot

> Reprise : (vide)

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Contrat : avec `type=`, `groupes` garde tous les types qui ont un résultat, avec leur `total` ; `lignes` est vide hors du type demandé. `total` compte tous les types ; `pages` et `page` valent pour le type demandé ; une page hors bornes est ramenée dans les bornes, en 200.
- `detail` est une phrase prête à afficher, composée par le moteur (`presenter`) dans la langue demandée.
- Même normalisation dans le moteur et dans la mise en évidence : accents, casse, tirets et espaces ignorés ; `_` compte.
- `c-search-field` est `SearchBox` étendu : pas de dossier `SearchField`. Il garde `action`, `libelle` et `bouton`, avec un bouton à texte possible pour la 404.
- En-tête du site gardé à 375 px, sans la barre « retour » de la maquette 34b. À confirmer par le porteur.

## Fichiers du lot (exclusifs)

- `apps/web/src/api/recherche*.ts` [nouveau]
- `apps/web/src/i18n/dictionnaires/recherche.*` [nouveau]
- `apps/web/src/styles/**`
- `apps/web/src/composants/SearchBox/**`
- `apps/web/src/composants/SearchSuggestion/**` [nouveau]
- `apps/web/src/composants/SearchResults/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-search-box/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-search-suggestion/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-search-results/**` [nouveau]
- `apps/web/e2e/tests/demo/c-search-box.spec.ts`
- `apps/web/e2e/tests/demo/c-search-suggestion.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-search-results.spec.ts` [nouveau]
- `docs/composants/c-search-box.md`
- `docs/composants/c-search-suggestion.md` [nouveau]
- `docs/composants/c-search-results.md` [nouveau]
- `docs/superpowers/plans/recherche/3-recherche-composants.md` (ce plan : Avancement)

## Fichiers en lecture seule

Tout le reste (dont les autres composants, `config/`, les pages `(site)`, `apps/api/`, `design/`). Besoin d’y toucher → **s’arrêter et le signaler
dans l’issue**.

## À vérifier au lancement

- `SearchBox` : `caches?: Record<string, string | string[]>` (4a, lot 7 ; aujourd’hui `string` seul).
- Appels de `SearchBox` : `DirectoryFilters`, `DocumentList`, `actualites/page.tsx` et tout appel ajouté depuis.
- Routes `/circuits/[slug]` (4c) et `/tournois/[slug]` (4a).
- `raccourcis(langue)` (`composants/Introuvable/raccourcis.ts`), `erreurs.introuvable.raccourcis`.
- `adresseDisponible(cle, langue)` (`config/disponibilite`).
- Contrat `Recherche` : comptes par type quand `type=` est donné.

## Contraintes globales

- Test écrit d’abord, vu en échec ; 100 % du code modifié couvert. Fabriques, aucun mock de la base ; ni `retry` ni attente fixe ; code de production jamais changé pour un mauvais test.
- Tout passe par `make` ; `test-cible` et `coverage-diff` jamais en même temps.
- Aucun framework CSS ; valeurs tirées des tokens (un nouveau : avec sa ligne dans `tokens.test.ts`) ; BEM ; mobile
  d’abord ; `@use`. Aucun nouveau `'use client'`. 44 px, focus visible, contraste 4,5:1, anglais 30 % plus long.
- **Le terme cherché n’est écrit nulle part** : ni `console.*`, ni stockage navigateur, ni requête tierce.
- Jamais de `dangerouslySetInnerHTML` ni de `RegExp` construite avec la saisie.
- Démonstrations fictives, sur le modèle de `c-search-box` (`indexer: false`, 404 de langue, `page.test.tsx`).

## Décisions de ce lot

- `c-search-field` = `SearchBox` étendu (§ 11), pas de nouveau dossier.
- Comptes des onglets : `groupes` porte **tous** les types qui ont un résultat, même avec `type=` (`lignes: []` pour les
  autres) ; `total` = somme de tous les types ; type absent = 0. À confirmer aux lots 1 et 2.
- `detail` : chaîne prête à afficher, composée par l’API dans la langue demandée.
- Onglets : `Tabs` existant, les dix toujours présents, comptes visibles aussi à 375 px (surcharge locale).
- Annonce : `AnnonceResultats` à part, gardé monté ; aucune région `aria-live` dans les résultats (une seule annonce).
- « Vouliez-vous dire » est un lien (sans JavaScript).
- En-tête de 34b (← et champ à sa place) **non reproduit** : il faudrait modifier `SiteHeader` (lot 5).
- Champ 404 : loupe sous `md`, « Rechercher » ensuite (un formulaire garde un bouton).
- Surlignage des occurrences exactes seulement (accents, casse, tirets, espaces ignorés), rien pour une ressemblance.

---

### Tâche 1 : types, adresses et textes

**Fichiers :**
- Créer : `apps/web/src/api/recherche.ts`, `apps/web/src/i18n/dictionnaires/recherche.{fr,en}.ts`
- Test : `apps/web/src/api/recherche.test.ts`, `apps/web/src/i18n/dictionnaires/recherche.test.ts`

**Interfaces :**
- Produit : `TypeCherche`, `Trouve`, `Recherche` recopiés du § 11 sans changement ; `GroupeTrouve =
  Recherche['groupes'][number]` ; `TYPES_CHERCHES: readonly TypeCherche[]` dans l’ordre du § 11 ;
  `CHEMIN_RECHERCHE = '/recherche'` ; `adresseTrouve(type: TypeCherche, slug: string): string` =
  `/<type>/<encodeURIComponent(slug)>`, sans préfixe de langue (les neuf types portent le nom de leur route).
  La lecture de l’API est au lot 4.
- Produit : dictionnaires. `nombre` arrive formaté ; `n` sert à l’accord ; espaces insécables comme dans `lieux.*`.

Par type (`types.<type>`) : `pluriel`, `singulier`, `code`, `voirTous`. Pluriels de la spec (« News », « Venues »,
« Games », « Players », « Communities », « Tournaments » en anglais ; « Article » au singulier). Codes FR : J, T, TRN,
CIR, JEU, LIEU, COM, ASSO, ACT ; EN : P, T, TRN, CIR, GME, VEN, COM, ASSO, NEWS. `voirTous` : « Voir tous les… »,
« Voir toutes les teams / communautés / associations / actualités » ; “View all …”.

| Clé | FR | EN |
|---|---|---|
| `titre` · `tout` | Recherche · Tout | Search · All |
| `champ.{libelle,bouton,effacer}` | Rechercher dans la base · Rechercher · Effacer la recherche | Search the database · Search · Clear search |
| `onglets` · `pages` | Types de résultats · résultats | Result types · results |
| `annonce(nombre, n, q, type?)` | « 6 résultats pour « q » », « 1 résultat … dans Teams », à 0 « Aucun résultat pour « q » » | “6 results for “q””, “… in Teams”, “No result for “q”” |
| `aucun(q)` · `aucunDans(type, q)` | Aucun résultat pour « q » · Aucun résultat dans Teams pour « q » | No result for “q” · No result in Teams for “q” |
| `voulezVous.{avant,apres}` | « Vouliez-vous dire  » · `\u202f?` | “Did you mean ” · “?” |
| `conseils` (3) | Vérifiez l’orthographe du pseudo ou du nom · Essayez un terme plus général : un jeu, une ville · Un joueur sans compte peut être référencé sous un autre pseudo | Check the spelling of the nickname or name · Try a broader term: a game, a city · A player without an account may be listed under another nickname |
| `annuaires.{joueurs,tournois}` | Annuaire des joueurs · Tous les tournois | Player directory · All tournaments |
| `court` · `long` | Tapez au moins 2 caractères. · La recherche est limitée à 80 caractères. | Type at least 2 characters. · Searches are limited to 80 characters. |
| `raccourcis` | Pages utiles | Useful pages |
| `limite` · `panne.{titre,explication}` (lot 4) | Trop de recherches. Réessayez dans une minute. · Recherche indisponible · La recherche n’a pas pu aboutir. | Too many searches. Try again in a minute. · Search unavailable · The search could not be completed. |

- [ ] **Étape 1** : tests, vus en échec : `TYPES_CHERCHES` a neuf valeurs uniques dans l’ordre ; `adresseTrouve` pour
  les neuf et pour un slug contenant `?`, `#`, `/` ; mêmes clés fr et en à toute profondeur ; `Object.keys(types)` égal à
  `TYPES_CHERCHES` ; accords de `annonce` à 0, 1, 2 en fr et en.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible` (api, i18n) et `make typecheck` verts ; commit
  `feat(site): ajoute les types et les textes de la recherche`.

---

### Tâche 2 : mise en évidence du terme

**Fichiers :**
- Créer : `apps/web/src/composants/SearchResults/{decouper.ts,Surligne.tsx}`
- Test : `decouper.test.ts`, `Surligne.test.tsx`

**Interfaces :**
- Produit : `decouper(texte: string, terme: string): { texte: string; trouve: boolean }[]` ;
  `Surligne({ texte, terme }): ReactNode` : morceaux trouvés dans `<mark className="c-search-results__terme">`, les autres
  en texte.
- Comparaison : point de code par point de code, NFD sans diacritiques, minuscules, espaces (insécables comprises) et
  tirets ignorés, avec la table des positions d’origine ; recherche par `indexOf`, occurrences sans recouvrement ; terme
  de moins de 2 caractères utiles : rien.

- [ ] **Étape 1** : tests, vus en échec :
  - les morceaux recollés redonnent **toujours** `texte` à l’identique (chaque cas ci-dessous) ;
  - `zangbeto` marque « Zangbéto », précomposé et décomposé ; `ZANGBÉTO` marque `zangbeto` ;
  - `kpa` dans « Akpakpa » : deux marques ; `cotonoutitans` marque « Cotonou-Titans » en entier, tiret compris ;
  - `%`, `_`, `"`, `(`, `.*`, `\` pris à la lettre ; émoji et `İ` : aucun caractère coupé ;
  - `''`, `' - '`, un caractère, terme absent, `tekan` sur « Tekken » : un seul morceau non trouvé ;
  - `Surligne` avec `<img src=x onerror=alert(1)>` comme texte et comme terme : aucun élément `img` dans le DOM.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : tests verts ; commit `feat(site): met en évidence le terme cherché sans injection`.

---

### Tâche 3 : `SearchBox` étendu

**Fichiers :**
- Modifier : `SearchBox.tsx`, `search-box.scss`, `styles/abstracts/_tokens.scss`, la démonstration `c-search-box`
  (`page.tsx`, `textes.ts`), `docs/composants/c-search-box.md`
- Test : `SearchBox.test.tsx`, `styles/tokens.test.ts`, `…/c-search-box/page.test.tsx`, `e2e/tests/demo/c-search-box.spec.ts`

**Interfaces :**
- Produit, toutes facultatives : `variante?: 'page' | 'perdue'` (34a/34b ; 35a/35b) ; `longueurMax?: number` (défaut
  100 ; la recherche passera 80) ; `misAuPoint?: boolean` (`autoFocus`) ; `effacer?: string` (nom du bouton ×) ;
  `onSaisie?: (terme: string) => void` (chaque changement, et `''` à l’effacement ; anti-rebond et annulation au lot 4).
- **Course à éviter** : avec `onSaisie`, l’adresse suit la frappe avec retard. Tant que le champ a le focus, un nouveau
  `valeur` ne l’écrase pas ; sans le focus (lien de correction, onglet), il le remplace. Sans `onSaisie`, comportement
  actuel.
- Bouton × : `type="button"`, rendu seulement après montage (aucun bouton mort sans JavaScript) et si le champ n’est pas
  vide ; au clic, vide, rend le focus au champ, appelle `onSaisie('')`. Avec `effacer`, la croix native
  (`::-webkit-search-cancel-button`) est masquée.
- Tokens : `$search-field-height: 60px`, type `search-field` (17px, 22px, lh 1.4). `perdue` réemploie `$control-lg` et
  `$search-width-wide`. `page` : bord 2px `$color-ink`, `$radius-box`, toute la largeur.

- [ ] **Étape 1** : tests, vus en échec :
  - les tests actuels restent verts **sans être modifiés** ; sans aucune nouvelle propriété : `maxLength` 100, ni
    `autofocus`, ni second bouton, ni classe de variante ;
  - `longueurMax={80}`, `misAuPoint` (attribut présent au rendu serveur), classes des deux variantes ; `perdue` écrit le
    nom du bouton en texte, avec un seul nom accessible ;
  - × : absent au rendu serveur et champ vide ; apparaît à la frappe ; le clic vide, focalise, appelle `onSaisie('')`,
    n’envoie pas le formulaire ;
  - `onSaisie` reçoit chaque valeur ; champ focalisé à « kpak », `valeur="kpa"` : reste « kpak » ; champ non focalisé,
    `valeur="tekken"` : « tekken », × présent ;
  - tokens.
- [ ] **Étape 2** : implémenter. Les règles de base ne changent pas : `DirectoryFilters` et `DocumentList` ciblent
  `.c-search-box`. Les nouvelles vivent sous `--page` et `--perdue`.
- [ ] **Étape 3** : démonstration : deux exemples ajoutés (page, perdue). E2E ajoutés, les existants inchangés (adapter
  seulement leur sélecteur si les nouveaux exemples le rendent ambigu) : × au clavier (Tab, Entrée) rend le focus ;
  zones ≥ 44 px ; sans JavaScript, pas de ×, Entrée envoie ; aucun débordement à 375 px. `make test-cible
  T="apps/web/src/composants apps/web/src/styles apps/web/src/app/[langue]"` vert ; fiche ; commit
  `feat(site): étend le champ de recherche pour la page et la 404`.

---

### Tâche 4 : `c-search-suggestion`

**Fichiers :**
- Créer : `composants/SearchSuggestion/{SearchSuggestion.tsx,search-suggestion.scss}`, démonstration, fiche
- Test : `SearchSuggestion.test.tsx`, `page.test.tsx`, `e2e/tests/demo/c-search-suggestion.spec.ts`

**Interfaces :**
- Consomme : `CHEMIN_RECHERCHE`, `adresseAvec`, `localiser`, textes `voulezVous`.
- Produit : `SearchSuggestion({ langue: Langue; proposition: string | null; chemin?: string }): ReactNode` :
  `p.c-search-suggestion` avec `a.c-search-suggestion__lien` vers `chemin?q=proposition` (sans `type` ni `page` : la
  correction a été vérifiée sur tous les types).

- [ ] **Étape 1** : tests, vus en échec : `null` et `''` → rien ; fr « Vouliez-vous dire tekken ? » avec U+202F ; en
  sous `/en` ; `proposition="a&b #c"` encodée dans l’adresse ; aucun `button`.
- [ ] **Étape 2** : implémenter : lien gras souligné, zone de 44 px de haut, `overflow-wrap: anywhere`.
- [ ] **Étape 3** : démonstration (une proposition courte, une de 80 caractères) ; E2E : `verifierDemo`, clic sans
  JavaScript, aucun débordement ; fiche ; commit `feat(site): ajoute c-search-suggestion`.

---

### Tâche 5 : `c-search-results`

**Fichiers :**
- Créer : dans `composants/SearchResults/`, `SearchResults`, `LigneTrouvee`, `SearchShortcuts`, `AnnonceResultats`
  (`.tsx`), `annonce.ts`, `search-results.scss` ; démonstration (`page.tsx`, `donnees.ts`), fiche
- Modifier : `_tokens.scss` (`$search-results-width: 960px`)
- Test : `SearchResults.test.tsx`, `annonce.test.ts`, `styles/tokens.test.ts`, `page.test.tsx`,
  `e2e/tests/demo/c-search-results.spec.ts`

**Interfaces :**
- Consomme : tâches 1, 2, 4 ; `Tabs`, `Pagination`, `Photo`, `raccourcis`, `adresseDisponible`, `formaterNombre`.
- Produit : `SearchResults({ langue: Langue; recherche: Recherche; type: TypeCherche | null; chemin?: string })`
  (`chemin` : défaut `CHEMIN_RECHERCHE`, la démonstration passe le sien) ;
  `SearchShortcuts({ langue })` ; `annonceResultats(recherche, type, langue): string` (`''` si `q` blanc ou `trop` ;
  compte = `total`, ou celui du groupe de `type`) ; `AnnonceResultats({ message })` = `p[role=status].u-sr-only`,
  rendu même vide. La page pose le `h1`, le champ, l’annonce, `ErrorState` et la limite (lot 4).

États, dans cet ordre de priorité :

| Cas | Rendu |
|---|---|
| `q` blanc | `SearchShortcuts` : `nav` des raccourcis de la 404 ; ni onglets ni message |
| `trop` | le message `court` ou `long`, seul |
| `total: 0` | onglets, `h2` `aucun(q)`, `SearchSuggestion`, les trois conseils, liens annuaires (`adresseDisponible`) |
| `type` sans résultat, `total > 0` | onglets, `h2` `aucunDans`, lien « Tout » |
| Tout | onglets, un `section` par groupe `total > 0`, **ordre reçu**, 3 lignes au plus : `h2` « Joueurs · 2 », lien « Voir tous… » (`?q=&type=`) |
| Un type | onglets, `h2`, ses lignes, `Pagination` (20 par page, `parametres={{ q, type }}`, total du groupe) |

Ligne : `li > a` : case d’image de `$control-sm` (`Photo` décorative, `sizes="40px"` ; `image: null` : le code du type,
`aria-hidden`), ronde pour joueurs et communautés ; `span.__nom` avec `Surligne` et `lang` si `trouve.langue !== langue` ;
`span.__detail` avec `Surligne` (rien si vide) ; `span.__type`. Clé React : `type-slug`.

- [ ] **Étape 1** : tests, vus en échec (fabriques `trouve(partiel)`, `recherche(partiel)`) :
  - chaque ligne du tableau des états ; onglets : « Tout » et les neuf types dans l’ordre en fr et en, comptes (absent =
    « 0 », milliers formatés), `aria-current`, adresses avec `q` encodé et sans `page` ;
  - les neuf types : titre, code sans image, libellé de type et adresse de fiche, fr et en (`test.each`) ;
  - groupe `total: 0` absent ; 5 lignes reçues en « Tout » : 3 rendues ; ordre des groupes gardé ;
  - avec image : `loading="lazy"`, `alt=""` ; sans : aucun `img` ; `detail: ''` : aucun élément vide ;
  - pagination : absente en « Tout » ; type à 41 résultats, page 2 : « 21–40 sur 41 », liens avec `q` et `type` ;
  - `SearchResults` ne contient ni `aria-live` ni `role="status"` ; `AnnonceResultats` : le `p` existe à vide, et reste
    le même nœud quand le message change ; `annonceResultats` : Tout, type, zéro, `trop`, `q` blanc, fr et en.
- [ ] **Étape 2** : implémenter. Style : largeur `$search-results-width` au plus ; ligne en grille
  `$control-sm minmax(0, 1fr)`, `$row-min-height`, trait `$color-line`, titre de groupe souligné `$color-ink` ; à partir
  de `md`, troisième colonne `__type`. Nom : **passe à la ligne**, `overflow-wrap: anywhere` ; détail : une ligne avec
  ellipse sous `md` (34b), libre ensuite. `__terme` : fond `$color-surface-neutral`, couleur héritée, jamais de jaune.
  Onglets : défilement propre, comptes visibles à toute largeur.
- [ ] **Étape 3** : démonstration : les neuf types ; nom de 80 caractères sans espace ; détail long ; avec et sans
  image ; non traduit ; « kpa » ; les états vide, court, long, aucun résultat avec et sans proposition, onglet paginé.
  E2E : `verifierDemo` ; à 375 px aucun débordement, comptes visibles, type masqué, dernier onglet atteint au clavier ;
  à 1440 px, contre 34a ; une seule région `status` par exemple d’annonce ; sans JavaScript, liens présents. Contrôle
  visuel à 375, 768, 1024, 1440 et 1920 px, fr et en ; fiche ; commit `feat(site): ajoute c-search-results`.

---

### Tâche 6 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint`, `make typecheck` ;
  `make test-cible T="apps/web/src/api apps/web/src/i18n apps/web/src/styles apps/web/src/composants apps/web/src/app/[langue]"`.
- [ ] `make coverage-diff BASE=feature/recherche` : 100 % ; `make check-generated` et `make migrations-check` : sans objet.
- [ ] `make e2e-fixtures`, puis (jeton e2e) `make e2e ARGS="tests/demo/<fichier>"` pour les trois fichiers du lot,
  `c-directory-filters` et `c-document-list` (ils emploient le champ).
- [ ] `make poids` : plafonds inchangés (actualités et annuaires embarquent `SearchBox`).
- [ ] `make devteam-perimetre LOT=3-recherche-composants PLAN=<ce plan> BASE=origin/feature/recherche` : « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes, points à signaler (dont l’en-tête de 34b).

## Points de revue

1. `SearchBox` actuel : même HTML, tests inchangés.
2. Aucun caractère perdu quand `valeur` arrive en retard.
3. Surlignage sans injection.
4. Liens morts : fiches, raccourcis, annuaires.
5. Comptes jamais recalculés côté site : rien à deviner sur un non affichable.
6. 375 px : noms longs, dix onglets, anglais, image absente sans saut.

## Notes pour les lots suivants

- Lot 4 : ne pas reprendre `indisponible()` de `api/annuaires.ts`, qui journalise l’adresse (donc le terme). Passer
  `longueurMax={80}` et `misAuPoint` ; garder `AnnonceResultats` monté hors des résultats. À 375 px, l’onglet courant
  peut être hors du champ visible.
- Lot 5 : 404 avec `variante="perdue"` vers `/recherche` localisée ; vérifier `next/form` dans `global-not-found`.
