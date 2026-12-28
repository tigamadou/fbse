# Page de recherche : Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : livrer `/recherche` et `/en/recherche` (écrans 34a, 34b) : utilisable sans JavaScript, résultats pendant la frappe,
aucun terme journalisé ni rattaché à un compte.

**Architecture** : la page serveur lit l'adresse, interroge l'API et rend tous les états. Un composant client, propre à la page, reçoit
cet état initial et le remplace pendant la frappe en appelant l'API depuis le navigateur. Les deux rendent la même vue. L'affichage
des résultats vient des composants du lot 3.

**Stack** : Next.js (App Router), React, SCSS, Vitest, Playwright.

**Spec** : `docs/superpowers/specs/2026-12-28-7a-recherche.md` (§ 6, § 7, § 9 ; § 11 « Organisation du travail » fait autorité). Mission
`recherche`, lot 4 sur 5.

## Exécution

- **Mission** : `recherche` · **Issue** : à compléter au lancement
- **Branche** : `feature/recherche-4-page-recherche` · **Base** : `feature/recherche` · **Profil** : complet
- **Dépendances** (à fusionner avant) : `2-api-recherche`, `3-recherche-composants`.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- Un commit par tâche, une ligne, Conventional Commits en français, sans trailer ni mention de co-auteur. Jamais de `--force` ni de
  `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Adresse, états et lectures de la recherche · `feature/recherche-4-page-recherche`
- [ ] **Tâche 2** Page rendue par le serveur, sans JavaScript
- [ ] **Tâche 3** Recherche pendant la frappe
- [ ] **Tâche 4** Mise en page et accessibilité
- [ ] **Tâche 5** Bout en bout et poids
- [ ] **Tâche 6** Vérification du lot

> Reprise : (vide)

## À vérifier au lancement

Rien de ceci n'est codé à la rédaction, et le plan du lot 3 n'existait pas. Comparer au code de la base ; un écart de nom se suit, un
écart de comportement se signale dans l'issue.

- Lot 2 : `GET /api/v1/recherche?q=&type=&page=&langue=` et le schéma `Recherche` dans `schema.d.ts`.
- Lot 2 : avec `type=`, `groupes` garde **tous** les types non vides avec leur `total` (`lignes` seulement pour le type demandé) ;
  `total` compte tous les types ; `pages` est celui du type demandé. Sans cela les compteurs des onglets sont impossibles : s'arrêter.
- Lot 2 : une `page` hors bornes répond 200 avec `page` ramenée dans les bornes.
- Lot 2 : la limite lit `adresse_visiteur` (dernière valeur de `X-Forwarded-For`) ; la réponse porte `Cache-Control: no-store`.
- Lot 2 : le terme est masqué dans les journaux de Caddy, de l'API et de Next.js (y compris `next dev`).
- Lot 3 : `Recherche`, `Trouve`, `TypeCherche` dans `src/api/recherche.ts`.
- Lot 3 : `SearchBox` étendu (`c-search-field`) : formulaire GET vers `/recherche`, champ `q`, `maxLength` 80,
  champs cachés, `autoFocus`, rappels de saisie, d'envoi et d'effacement.
- Lot 3 : `SearchResults` (`c-search-results`) : groupes, « Voir tous les … », liste d'un type ; liens `<a>` ordinaires.
- Lot 3 : `SearchSuggestion` (`c-search-suggestion`) : « Vouliez-vous dire … ? » en lien, trois conseils, liens vers les annuaires.
- Lot 3 : textes dans `src/i18n/dictionnaires/recherche.*`.
- Lot 3 : aucun de ces composants n'importe de code réservé au serveur (ils sont rendus dans un composant client).

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Contrat : avec `type=`, `groupes` garde tous les types qui ont un résultat, avec leur `total` ; `lignes` est vide hors du type demandé. `total` compte tous les types ; `pages` et `page` valent pour le type demandé ; une page hors bornes est ramenée dans les bornes, en 200.
- La limite se compte sur `noyau.visiteur.adresse_visiteur` ; le rendu serveur de la page recopie `X-Forwarded-For`. Chaque test navigateur qui cherche emploie sa propre adresse.
- Le terme cherché n'est écrit dans aucun journal ni message d'erreur : proxy, API, worker, Next.js et PostgreSQL.
- « tekan » trouve « Tekken 8 » par ressemblance (spec § 5). L'état « aucun résultat, vouliez-vous dire » se teste avec une faute plus éloignée, que le lot 1 choisit, fige dans un test et cite dans son rapport.
- Le champ est `SearchBox` (lot 3) : lire `SearchBox` partout où ce plan disait `SearchField`.
- Ne pas reprendre `indisponible()` de `src/api/annuaires.ts`, qui journalise l'adresse, donc le terme. `AnnonceResultats` reste monté hors des résultats. Pas de second appel à l'ouverture ; un 429 garde les résultats, sans relance.
- Le lien d'une proposition n'a pas de `type`. Champ focalisé quand la page est vide.

## Fichiers du lot (exclusifs)

Page et preuves :

- `apps/web/src/app/[langue]/(site)/recherche/**` [nouveau]
- `apps/web/e2e/tests/recherche.spec.ts` [nouveau]
- `apps/web/poids/recherche.json` [nouveau]

Fichiers du lot 3 (retouche seulement pour un défaut vu sur la vraie page, test d'abord ; lectures et textes de page ajoutés) :

- `apps/web/src/api/recherche*.ts`
- `apps/web/src/i18n/dictionnaires/recherche.*`
- `apps/web/src/composants/SearchBox/**`
- `apps/web/src/composants/SearchResults/**`
- `apps/web/src/composants/SearchSuggestion/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-search-box/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-search-field/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-search-results/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-search-suggestion/**`
- `apps/web/e2e/tests/demo/c-search-box.spec.ts`
- `apps/web/e2e/tests/demo/c-search-field.spec.ts`
- `apps/web/e2e/tests/demo/c-search-results.spec.ts`
- `apps/web/e2e/tests/demo/c-search-suggestion.spec.ts`
- `docs/composants/c-search-box.md`
- `docs/composants/c-search-field.md`
- `docs/composants/c-search-results.md`
- `docs/composants/c-search-suggestion.md`
- `docs/superpowers/plans/recherche/4-page-recherche.md` (ce plan : Avancement)

## Fichiers en lecture seule

`apps/web/src/styles/**`, `apps/web/src/api/schema.d.ts`, `apps/api/**`, `apps/web/next.config.ts`, `apps/web/src/proxy.ts`,
`apps/web/src/config/**`, `src/composants/{Tabs,Pagination,ErrorState,Introuvable,FilterChips,Breadcrumb}/**`, `scripts/**`,
`docker/**`, `apps/web/e2e/outils/**`, `design/**`.

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## Contraintes globales

- Test écrit d'abord, vu en échec. Aucun mock de la base ni de l'ORM. 100 % du code modifié couvert. Ni `retry` ni attente fixe
  (horloge simulée en Vitest ; en e2e, attendre une requête, une réponse ou un texte). Ne jamais changer le code de production pour
  faire passer un mauvais test. Toutes les commandes passent par `make`.
- Le terme ne va que dans l'adresse de la page et dans la requête à l'API : ni `console.*`, ni titre, ni métadonnée, ni adresse
  canonique, ni cookie, ni `localStorage`.
- Aucun texte en dur dans le composant client ; FR et EN. Aucun token hors `_tokens.scss`.
- La page n'affiche que ce que l'API rend : aucun total recalculé, aucun résultat filtré ou ajouté côté site.
- Pas de lien vers la page dans ce lot (le lot 5 l'ouvre) ; liens vers d'autres pages par `adresseDisponible`.

## Points de revue

1. **Réponses dans le désordre** : une réponse ancienne, ou son échec, n'écrase jamais la plus récente, y compris après effacement.
2. **Historique** : la frappe fait `replaceState`, jamais `pushState` ; « Précédent » quitte la recherche en une fois.
3. **Saisie avant hydratation** et retour sur la page : le champ et les résultats concordent.
4. **Limite partagée** : sans `X-Forwarded-For` recopié, tous les visiteurs sans JavaScript comptent sur l'adresse du serveur Next.
5. **Rattachement à un compte** : la requête du navigateur part sans cookie (`credentials: 'omit'`).
6. **Fuite du terme** : journaux serveur sur panne, `Referer` des liens de résultats.
7. **Mineurs et non affichables** : aucune donnée d'une réponse périmée gardée en mémoire et réaffichée.
8. **3G** : lenteur visible (`aria-busy`), délai borné, poids standard.

---

### Tâche 1 : adresse, états et lectures de la recherche

**Fichiers :**
- Créer : `…/(site)/recherche/criteres.ts`, `etat.ts`, `src/api/recherche-lecture.ts` (serveur), `src/api/recherche-navigateur.ts`
- Test : `criteres.test.ts`, `etat.test.ts`, `src/api/recherche-lecture.test.ts`, `recherche-navigateur.test.ts`

**Interfaces :**
- Consomme : `Recherche`, `TypeCherche` (lot 3), `api()`, `Parametres`, `premiere`, `adresseAvec`.
- Produit :

```ts
type Criteres = { q: string; type?: TypeCherche; page?: number };
function lireCriteres(p: Parametres): Criteres;          // première valeur ; type inconnu ignoré ; page : entier > 1, seulement avec type
function parametresDe(c: Criteres): Parametres;          // sans valeur vide ; page 1 omise
function sansAppel(q: string): Etat | null;              // après trim, en points de code : 0 → vide ; 1 → trop court ; > 80 → trop long
type Lecture = { etat: 'ok'; recherche: Recherche } | { etat: 'limite' } | { etat: 'indisponible' };
type Etat = { sorte: 'vide' } | { sorte: 'trop'; trop: 'court' | 'long' } | { sorte: 'resultats'; recherche: Recherche }
  | { sorte: 'limite' } | { sorte: 'panne' };
function etatDe(l: Lecture): Etat;                        // recherche.trop non nul → « trop »
function lireRecherche(c: Criteres, langue: Langue, visiteur: string | null): Promise<Lecture>;            // serveur, 3 s
function chercher(c: Criteres, langue: Langue, signal: AbortSignal): Promise<Lecture>;                     // navigateur
```

- [ ] **Étape 1** : tests.
  - `lit la première valeur et ignore un type ou une page invalides` ; `ne demande rien pour un terme vide, d'un caractère ou de 81`.
  - `encode %, _, guillemets, & et #` : la valeur relue dans l'adresse demandée est identique à la saisie.
  - `recopie X-Forwarded-For tel quel, et ne l'envoie pas quand il est absent` (comme `envoyerMessage`).
  - `429 donne limite ; autre statut, réseau et délai donnent indisponible`.
  - `le journal d'une panne ne contient pas le terme` : ni le message ni la trace de l'erreur, seulement chemin sans requête, statut ou
    nom et code.
  - `le navigateur envoie sans cookie, sans cache, avec referrerPolicy « origin »` ; `la recherche n'écrit rien dans la console`.
  - `le type écrit à la main correspond au schéma généré` (`expectTypeOf`, égalité).
- [ ] **Étape 2** : implémenter. Le module navigateur n'importe pas `client.ts` (variable `API_URL`) : `fetch` relatif.
- [ ] **Étape 3** : vert ; commit `feat(web): lit la recherche depuis l'adresse, le serveur et le navigateur`.

### Tâche 2 : page rendue par le serveur, sans JavaScript

**Fichiers :**
- Créer : `…/recherche/page.tsx`, `VueRecherche.tsx` (sans directive ni code serveur), `recherche.scss` (vide de mise en forme)
- Modifier : `src/i18n/dictionnaires/recherche.*` (textes de page)
- Test : `page.test.tsx`, `VueRecherche.test.tsx`

**Interfaces :**
- Consomme : tâche 1, `SearchBox`, `SearchResults`, `SearchSuggestion`, `Tabs`, `Pagination` (`parPage` 20), `ErrorState`,
  `raccourcis(langue)` de `Introuvable`, `adresseDisponible`, `metadonnees`, `headers()`.
- Produit : `VueRecherche({ langue, criteres, etat }): ReactNode` (tout ce qui suit le champ) et les métadonnées.

Comportement par état :

| État | Rendu |
|---|---|
| vide | Raccourcis vers les annuaires ouverts ; ni onglets, ni historique, ni « recherches populaires » ; champ `autoFocus` |
| trop | Message « au moins 2 caractères » ou « 80 caractères au plus », saisie gardée |
| resultats, `total` > 0 | Onglets « Tout » puis un par groupe non vide (le type courant reste même à 0), compteurs de l'API ; « Tout » : groupes dans l'ordre reçu, trois lignes, « Voir tous les … » ; type : liste et pagination |
| resultats, type sans résultat, `total` > 0 | Onglets, « Aucun résultat dans cet onglet », lien vers « Tout » |
| resultats, `total` = 0 | `SearchSuggestion` (proposition seulement si non nulle), conseils, annuaires |
| limite | « Trop de recherches. Patientez une minute, puis réessayez. » ; aucun résultat |
| panne | `ErrorState`, `parametres={parametresDe(criteres)}` |

- [ ] **Étape 1** : tests.
  - Un test par ligne du tableau, en français, plus l'anglais sur vide, résultats et limite.
  - `la page n'est jamais indexée` : `robots` `{index:false, follow:false}` avec et sans terme ; canonique `/recherche` sans requête ;
    titre sans le terme ; `referrer: 'origin'`.
  - `la page n'est jamais mise en cache partagé` : `dynamic === 'force-dynamic'`.
  - `sans terme, l'API n'est pas appelée` ; `un champ caché garde le type, jamais la page`.
  - `le terme affiché est échappé` (`<img onerror>` rendu comme texte).
  - `pagination et onglets gardent q et type`, adresses localisées.
- [ ] **Étape 2** : implémenter. La langue envoyée à l'API est celle de la page. Une zone `role="status"` toujours présente. Aucun
  statut HTTP particulier sur limite ou panne (200, déjà `noindex`).
- [ ] **Étape 3** : vert ; commit `feat(web): rend la page de recherche sans JavaScript`.

### Tâche 3 : recherche pendant la frappe

**Fichiers :**
- Créer : `…/recherche/RechercheVivante.tsx` (`'use client'`), `useRechercheVivante.ts`
- Modifier : `page.tsx` (monte `RechercheVivante`, `key` = adresse demandée) ; `SearchBox` seulement si un rappel manque
- Test : `useRechercheVivante.test.ts`, `RechercheVivante.test.tsx`

**Interfaces :**
- Consomme : `chercher`, `sansAppel`, `etatDe`, `VueRecherche`.
- Produit : `useRechercheVivante(langue, initial: { criteres: Criteres; etat: Etat })` →
  `{ criteres, etat, enCours, saisir(q), envoyer(), effacer() }`. `criteres` est celui de l'état **affiché**.

Règles :
1. `saisir` : attente de 300 ms relancée à chaque frappe ; à l'échéance, `replaceState(null, '', localiser(langue, adresse))` (type
   gardé, page retirée), puis requête.
2. Toute nouvelle demande interrompt la précédente (`AbortController`) et prend un numéro ; seule la réponse du dernier numéro
   s'applique. Une saisie vide ou d'un caractère interrompt aussi, sans requête.
3. Délai de 10 s par `setTimeout` qui interrompt (pas `AbortSignal.any`, absent des vieux navigateurs) → panne.
4. Pendant l'attente : résultats précédents gardés, `aria-busy`, classe `is-en-cours`. Limite et panne les retirent ; le champ garde
   la saisie ; aucune relance automatique, la frappe ou l'envoi suivant relance.
5. `envoyer` : `preventDefault` (pas de navigation `next/form`), lance sans attendre ; inutile si ce terme est déjà affiché sans échec.
6. Au montage : si le champ ou le `q` de l'adresse diffère de l'état initial (saisie avant hydratation, retour en arrière), lancer.
7. Au démontage : minuterie et requête abandonnées.
8. Annonce : la zone `role="status"` change une seule fois par réponse appliquée (« 12 résultats pour kpa »), jamais à la frappe.

- [ ] **Étape 1** : tests, horloge simulée et `fetch` simulé à réponses retenues.
  - `n'envoie qu'une requête après 300 ms de silence` ; `interrompt la précédente`.
  - `ignore une réponse ancienne arrivée après la récente` ; `ignore l'échec d'une requête interrompue` ;
    `rien ne réapparaît après effacement`.
  - `met l'adresse à jour sans pushState` (espion : `pushState` jamais appelé, `history.length` inchangé).
  - `l'envoi n'attend pas et ne navigue pas` ; `lance la saisie faite avant l'hydratation`.
  - `429 : message de limite, saisie gardée, aucune relance` ; `panne et délai dépassé : c-error-state, saisie gardée, « Réessayer »
    porte q et type` ; `la frappe suivante relance`.
  - `annonce une fois par réponse`.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : vert ; commit `feat(web): cherche pendant la frappe sans remplir l'historique`.

### Tâche 4 : mise en page et accessibilité

**Fichiers :** modifier `recherche.scss`, `VueRecherche.tsx` ; composants du lot 3 seulement pour un défaut. Test : `VueRecherche.test.tsx`.

- [ ] **Étape 1** : tests : un seul `h1` (visuellement masqué : la maquette n'en montre pas) ; titres de groupe en `h2` ; champ dans un
  `role="search"` avec libellé ; onglet courant `aria-current="page"`.
- [ ] **Étape 2** : écrans 34a et 34b (`design/source/Recherche et 404.dc.html`) : bandeau champ et onglets, filet bas pleine largeur ;
  résultats en colonne de 960 px au plus, via tokens ; 375 px : marges de 20 px, onglets défilants, contexte tronqué sur une ligne.
  L'en-tête du site reste (pas de barre « retour » propre à la page sur mobile). `is-en-cours` sans animation si
  `prefers-reduced-motion`. Cibles de 44 px.
- [ ] **Étape 3** : contrôle visuel à 375, 768, 1024, 1440 et 1920 px, en français et en anglais, états vide, résultats, aucun résultat,
  limite, panne ; clavier seul ; vert ; commit `style(web): met en page la recherche`.

### Tâche 5 : bout en bout et poids

**Fichiers :** créer `apps/web/e2e/tests/recherche.spec.ts`, `apps/web/poids/recherche.json`.

**Limite de 60 par minute** : cinq largeurs sur une même adresse la dépasseraient. Le fichier ouvre le site par `http://site-direct:3000`
(comme `contact.spec.ts`) avec un `X-Forwarded-For` de documentation, distinct par test et par largeur (`extraHTTPHeaders`), et
redirige `**/api/v1/recherche*` (`page.route`) vers `http://api:8000` avec le même en-tête. Aucune limite n'est relevée. Un seul test
passe par `http://proxy` sans interception, pour prouver le vrai chemin du navigateur.

- [ ] **Étape 1** : tests (attendus lus dans l'API, avec les données de `make e2e-fixtures` ; comme ailleurs, seuls les cas voulus
  sont nommés).
  - `/recherche et /en/recherche : vide, champ prêt à écrire, accessible, sans débordement` (`verifierAccessibilite`,
    `zonesTropPetites`).
  - `kpa, cotonou, zangbeto sans accent : résultats dans l'ordre de l'API` ; `une faute éloignée (celle du lot 1) propose un terme, dont le lien donne des résultats`.
  - `le non affichable au pseudo voisin n'apparaît ni dans les lignes, ni dans les compteurs, ni dans la proposition`.
  - `%, _, guillemets, 80 caractères, un caractère : message clair, sans erreur`.
  - `onglet d'un type : pagination par 20` (si le volume de démonstration ne suffit pas, réponse simulée).
  - `frappe rapide` : la réponse à « kp » est retenue jusqu'à celle de « kpa » ; seul « kpa » reste affiché.
  - `la frappe met l'adresse à jour sans allonger l'historique` ; « Précédent » revient à la page d'avant.
  - `panne (route interrompue) et 429 simulé : message, saisie gardée`.
  - `la page est noindex et répond no-store`.
  - Sans JavaScript (`javaScriptEnabled: false`) : saisie, envoi, onglet, pagination, proposition ; champ prêt à écrire.
  - Clavier : saisir, Tab jusqu'au premier résultat, Entrée.
- [ ] **Étape 2** : `apps/web/poids/recherche.json` : `{ "chemin": "/recherche?q=cotonou", "type": "standard" }` (avec résultats, donc le
  cas lourd). `make poids` vert, plafonds inchangés ; un dépassement se corrige (alléger le composant client, jamais le plafond).
- [ ] **Étape 3** : `make e2e-fixtures` puis `make e2e ARGS="tests/recherche.spec.ts"` ; commit `test(e2e): prouve la page de recherche`.

### Tâche 6 : vérification du lot

- [ ] `make lint`, `make typecheck`.
- [ ] `make test-cible T="apps/web/src/app/[langue]/(site)/recherche apps/web/src/api apps/web/src/composants/SearchBox"`, plus les
  dossiers des composants du lot 3 retouchés.
- [ ] `make coverage-diff BASE=feature/recherche` : 100 %.
- [ ] `make check-generated` ; `make migrations-check` : sans objet.
- [ ] e2e du lot et `make poids`, avec le jeton e2e du superviseur.
- [ ] Après une recherche d'un terme repère, journaux des services du lot (`docker compose logs`) : le terme est absent ; sinon le
  signaler au lot 2.
- [ ] Périmètre : `make devteam-perimetre LOT=4-page-recherche PLAN=docs/superpowers/plans/recherche/4-page-recherche.md
  BASE=origin/feature/recherche` ; attendu : « Périmètre OK ».
- [ ] Critères § 9 couverts : saisies attendues (1), non affichable côté page (2), caractères spéciaux et longueurs (3), frappe rapide,
  clavier, lecteur d'écran, sans JavaScript (4), aucun terme journalisé côté site (5, en partie), captures, langues, poids, WCAG (6).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
