# Lot 14 — Fil des résultats — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : `/resultats` et `/en/resultats` affichent les tournois terminés, par jour, avec leur podium ; filtres
jeu, département, label et période par simple adresse et sans JavaScript ; pagination par 20. La page reste **non
ouverte** au registre (le lot 16 l'ouvrira).

**Architecture** : page serveur `(site)/resultats/page.tsx` sur le modèle de `(site)/teams/page.tsx` : une lecture
partagée avec les métadonnées, un module de critères d'adresse, un formulaire de filtres propre à la page, `ResultFeed`
(lot 10) pour le groupement par jour et le podium.

**Stack** : Next.js 16 (composants serveur), SCSS et BEM, Vitest avec fausse API `node:http`, Playwright, axe.

**Spec** : `docs/superpowers/specs/2026-12-28-4b-brackets-matchs.md` (§ 7, 8, 10, 16 « Organisation du travail » ; elle
fait autorité). Maquettes : écrans 11a et 11b (`design/source/Résultats et Classements.dc.html`,
`design/screens/L2-competitions/Résultats et Classements.jpg`). Plan de la mission `brackets-matchs`, lot
`14-page-resultats`, sur 16 lots.

## Exécution

- **Mission** : `brackets-matchs` · **Issue** : à compléter au lancement
- **Branche** : `feature/brackets-matchs-14-page-resultats` · **Base** : `feature/brackets-matchs` · **Profil** : complet
- **Dépendances** (à fusionner avant) : `3-demonstration`, `5-api-matchs`, `10-resultats-composants`.
- Toutes les commandes `make` se lancent dans le worktree du lot. Le lot `13-pages-matchs` peut travailler en même
  temps : `FinalStandings` et `Podium` ne se retouchent pas ici.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot : Conventional Commits en français,
  une ligne, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon, aucun commit sans demande
  explicite. Jamais de commit sur `develop`, `main` ou `feature/brackets-matchs`, ni `--force`, ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** La lecture du fil et la preuve des types · `feature/brackets-matchs-14-page-resultats`
- [ ] **Tâche 2** Les critères d'adresse
- [ ] **Tâche 3** Les filtres
- [ ] **Tâche 4** La page `/resultats`
- [ ] **Tâche 5** Bout en bout
- [ ] **Tâche 6** Poids et contrôle visuel
- [ ] **Tâche 7** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption : cocher
ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la prochaine étape.

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Toutes les périodes par défaut. `bords` est passé à `ResultFeed` ; aucun lien sur les noms.
- La démonstration, le test et la fiche de `ResultFeed` sont à ce lot pour un défaut vu en page.

## Fichiers du lot (exclusifs)

- `apps/web/src/app/[langue]/(site)/resultats/**` [nouveau]
- `apps/web/src/api/resultats*.ts` (créé par le lot 10 ; la lecture s'ajoute ici)
- `apps/web/src/i18n/dictionnaires/resultats.*` (créé par le lot 10 ; textes manquants seulement)
- `apps/web/src/composants/ResultFeed/**` (lot 10 ; retouche seulement pour un défaut vu sur la page, test d'abord)
- `apps/web/e2e/tests/resultats.spec.ts` [nouveau]
- `apps/web/poids/resultats.json` [nouveau]
- `docs/superpowers/plans/brackets-matchs/14-page-resultats.md` (ce plan : Avancement)

Règle commune (4a § 17) : un **nouveau** composant du lot vient avec sa démonstration, son test `e2e/tests/demo/` et sa
fiche `docs/composants/`. Ce lot n'en prévoit aucun : le formulaire de filtres est un morceau de la page.
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-result-feed/**`
- `apps/web/e2e/tests/demo/c-result-feed.spec.ts`
- `docs/composants/c-result-feed.md`

## Fichiers en lecture seule

Tout le reste, en particulier `apps/api/**`, `apps/web/src/api/{annuaires,tournois}.ts` et `schema.d.ts`,
`apps/web/src/{fiches,config,styles}/**` (un token manquant se signale), `apps/web/src/proxy.ts`,
`apps/web/src/composants/{DirectoryFilters,FilterChips,Pagination,Podium,Breadcrumb,EmptyState,ErrorState}/**`,
`apps/web/src/i18n/dictionnaires/{annuaires,listes,tournois}.*`, la démonstration `c-result-feed` avec son test et sa
fiche, `apps/web/e2e/outils/**`, `scripts/**`, `make/**`.

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## À vérifier au lancement

- `GET /api/v1/resultats?jeu=&departement=&label=&periode=&page=&langue=` dans `schema.d.ts` (lot 5).
- `FilResultats = Page & { lignes: { tournoi: LigneTournoi; jeu: JeuCite; participants: number; podium: PlaceFinale[] }[]; filtres: { jeux: JeuCite[]; departements: DepartementCite[] } }` (lot 10).
- `Page = { base, total, page, par_page }` ; `par_page` = 20 ; `base` = lignes publiées **sans filtre**.
- `departement` accepte `en-ligne` ; `label` accepte `officiel`, `communautaire` (homologués compris).
- `periode` accepte `30-jours`, `3-mois`, `saison` (fenêtres passées de la 4a) ; sans `periode`, tout.
- `filtres.jeux` et `filtres.departements` portent les mêmes choix quels que soient les filtres posés.
- Lignes triées par `tournoi.fin` décroissant, ordre stable d'une page à l'autre.
- `ResultFeed({ lignes, langue, adresse: Adresse, adresseCamp: (camp: Camp) => string | undefined })` (lot 10) :
  groupe par `tournoi.fin`, titre de jour en `h2`, places partagées, camp masqué sans lien, vainqueur en graisse.
- `/resultats` dans `src/fiches/registre.ts` et `GET /api/v1/etats/resultats` (lot 5) : 503 avant rendu en panne.
- `tournois.{fr,en}` : `labels`, `periodes`, `enLigne` et les libellés de `filtres` (4a lot 7).
- `FormulaireFiltres`, `metadonnees`, `adresseDisponible`, `PAGES.resultats` inchangés.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base, de l'ORM ni de `fetch` (fausse API `node:http`) ;
  fabriques pour les données. 100 % du code modifié couvert. Ni `retry` ni attente fixe. Ne jamais modifier le code de
  production pour faire passer un mauvais test : le signaler.
- Toutes les commandes passent par `make` ; `test-cible` et `coverage-diff` ne tournent jamais en même temps.
- Un test unitaire **pose lui-même** l'état du registre qu'il suppose (`tournois`, `joueurs`, `teams`) et le rend après.
- Composants serveur, aucun `'use client'` nouveau ; contenu et liens utilisables sans JavaScript. Tokens existants
  seuls. BEM : `p-resultats`. Mobile d'abord. WCAG 2.1 AA. FR et EN, aucun texte en dur.
- Aucun nom, lieu ni nombre de démonstration dans le code de production. Signatures du § 16 inchangées. Plafonds de
  poids inchangés.
- **Page non ouverte** : `PAGES.resultats.disponible` reste `false`. Tout lien vers une autre page passe par
  `adresseDisponible` ; la page ne se lie à elle-même qu'avec `localiser`.
- Attendre l'hydratation (`attendreHydratation`) avant de choisir dans une liste reprise par React.

## Points de revue

1. **Mineurs** : un camp `masque` n'a ni nom, ni slug, ni département, ni lien ; un tournoi Jeunes montre trois
   « Joueur non affiché » et reste lisible. Une team non montrée s'écrit de même.
2. **Aucun lien mort** : tournoi lié seulement si `tournois` est ouvert, camp selon `joueurs` / `teams` ; aucun lien
   vers `/classements` ni `/circuits`, aucun vers `/resultats` depuis ailleurs (lot 16).
3. **Jours** : `fin` est une date sans heure, jamais décalée par un fuseau ; un jour coupé par la pagination reprend son
   titre page suivante ; aucune ligne en double ni perdue.
4. Une ligne par **jeu** d'un tournoi (clés React distinctes) ; « 20 » et le total comptent des lignes.
5. États : aucun publié, rien qui corresponde et panne ne se confondent pas.
6. Une valeur d'adresse inconnue ne laisse ni puce, ni `noindex`, ni erreur, et n'est reflétée nulle part.
7. **Robots** : page filtrée ou en panne `noindex` ; fil nu et pages suivantes indexables.
8. Places partagées (« 3e–4e »), place 1–2 sans vainqueur et vainqueur lisibles sans la couleur.

Pour toute UI : un test de bout en bout **et** un contrôle visuel à 375, 768, 1024, 1440 et 1920 px, FR et EN.

---

### Tâche 1 : la lecture du fil et la preuve des types

**Fichiers :** modifier `apps/web/src/api/resultats.ts` ; test `apps/web/src/api/resultats.test.ts`.

**Interfaces :**
- Consomme : `api()` (`./client`), type `FilResultats` (lot 10).
- Produit :

```ts
export type CriteresResultats = { jeu?: string; departement?: string; label?: 'officiel' | 'communautaire';
  periode?: '30-jours' | '3-mois' | 'saison'; page?: number };
export async function lireFilResultats(criteres: CriteresResultats, langue: Langue):
  Promise<{ etat: 'ok'; fil: FilResultats } | { etat: 'indisponible' }>;
```

- [ ] **Étape 1** : tests (modèle `annuaires.test.ts`, `console.error` espionné) :
  - sans critère, seul `langue` envoyé ; tous les critères : valeurs exactes, `page` en texte, aucun `undefined` ;
  - 200 → `ok` ; 500, 404, 200 vide, 200 en HTML, API injoignable, aucune réponse (plus de 2900 ms,
    `{ timeout: 10_000 }`) → `indisponible`, ligne `Résultats indisponibles : /api/v1/resultats :` sans les paramètres ;
  - preuve des types par `make typecheck`, dans les deux sens et sans `as` : `FilResultats` contre la réponse 200 de
    `paths['/api/v1/resultats']`, et `Omit<CriteresResultats, 'page'> & { page?: string; langue?: Langue }` contre ses
    paramètres `query`.
- [ ] **Étape 2** : écrire la lecture (délai 3000 ms, modèle `lireAnnuaireTeams`).
- [ ] **Étape 3** : `make test-cible T="apps/web/src/api"` et `make typecheck` verts. Types non assignables : ni `as` ni
  changement de contrat, signaler le champ et le lot producteur (5 ou 10). Commit `feat(web): lit le fil des résultats`.

---

### Tâche 2 : les critères d'adresse

**Fichiers :** créer `(site)/resultats/criteres.ts` ; test `criteres.test.ts`.

**Interfaces :**
- Consomme : `premiere`, `Parametres` (`composants/FilterChips/adresse`) ; tâche 1.
- Produit :

```ts
export function lireCriteres(parametres: Parametres): CriteresResultats;                           // forme seule
export function criteresAppliques(criteres: CriteresResultats, fil: FilResultats): CriteresResultats;
export function parametresDe(criteres: CriteresResultats): Record<string, string>;                 // jeu, departement, label, periode, page
export function estFiltre(criteres: CriteresResultats): boolean;                                   // tout sauf page
```

Forme (première valeur d'un paramètre répété ; vide = absent, « Appliquer » sans JavaScript envoie les listes vides) :
`jeu`, `departement` conformes à `^[A-Za-z0-9_-]{1,200}$` ; `label`, `periode` parmi les valeurs du type ; `page`
`^\d+$`, entier sûr ≥ 2. `criteresAppliques` : `jeu` dans `filtres.jeux` ; `departement` dans `filtres.departements`
ou `en-ligne` ; `page` = `fil.page`, omise à 1.

- [ ] **Étape 1** : tests en `test.each` : chaque règle, valeurs refusées (`jeu=..`, `jeu=`, `label=homologue`,
  `periode=12-mois`, `page=1`, `page=1e3`, `page=99999999999999999999`), aucune ne lève ; appliqués connus, inconnus,
  page ramenée ; ordre de `parametresDe` ; `estFiltre` faux pour `page` seule.
- [ ] **Étape 2** : implémenter. **Étape 3** : test ciblé vert ; commit
  `feat(web): lit les filtres du fil des résultats dans l'adresse`.

---

### Tâche 3 : les filtres

**Fichiers :** créer `(site)/resultats/Filtres.tsx`, `filtres.scss` ; modifier `dictionnaires/resultats.{fr,en}.ts`
(clés manquantes) ; test `Filtres.test.tsx`.

**Interfaces :**
- Consomme : `FormulaireFiltres({ action, valeurs, aide, idAide, children })` (`composants/DirectoryFilters/`, importé
  sans modification) ; tâche 2 ; textes `tournois.*` et `annuaires.filtres`.
- Produit : `export function Filtres(p: { langue: Langue; criteres: CriteresResultats; jeux: JeuCite[]; departements: DepartementCite[] }): ReactNode;`

`DirectoryFilters` impose une recherche que ni la maquette, ni la spec, ni l'API n'ont ici : la page écrit son propre
formulaire GET, quatre listes visibles à toutes les largeurs, sans volet (deux colonnes sous `md`, à côté du titre dès
`lg`). Ordre : jeu, période, département, label. Chaque liste a son `label` masqué à l'œil et son option vide « Tous les
jeux », « Toutes les périodes », « Tous les départements », « Tous les labels ». Labels : `officiel`, `communautaire`.
« En ligne » (`en-ligne`) en tête des départements s'il n'est pas servi. « Appliquer » est là sans JavaScript, puis
caché sans déplacement (`visibility` sur `[data-monte]`, règle dans `filtres.scss` : la feuille de `DirectoryFilters`
n'est pas chargée ici). Cibles de 44 px au moins.

- [ ] **Étape 1** : tests : formulaire GET vers `/resultats` et `/en/resultats` ; les quatre `name`, options exactes et
  valeur choisie ; aucun champ `page` ; « En ligne » une seule fois ; `aria-describedby` ; bouton `submit`.
- [ ] **Étape 2** : écrire. **Étape 3** : test ciblé et `apps/web/src/i18n` verts ; commit
  `feat(web): ajoute les filtres du fil des résultats`.

---

### Tâche 4 : la page `/resultats`

**Fichiers :** créer `(site)/resultats/page.tsx`, `resultats.scss` ; modifier `dictionnaires/resultats.{fr,en}.ts` ;
test `page.test.tsx`.

**Interfaces :**
- Consomme : tâches 1 à 3 ; `ResultFeed`, `FilterChips`, `Pagination`, `Breadcrumb`, `EmptyState`, `ErrorState`,
  `metadonnees`, `formaterNombre`, `adresseDisponible`, `localiser`.
- Produit : la route `/resultats`.

**Avant d'écrire** : lire `ResultFeed`, sa fiche et `resultats.*` ; reprendre les clés existantes.

| Texte (ajouter s'il manque) | FR | EN |
|---|---|---|
| titre · description | `Résultats` · `Les tournois terminés et leurs podiums.` | `Results` · `Finished tournaments and their podiums.` |
| sous-titre sans filtre | `Toutes compétitions` | `All competitions` |
| nom du total | `résultat(s)` | `result(s)` |
| aucun publié | `Aucun résultat pour l'instant` · `Les podiums paraissent à la fin de chaque tournoi.` | `No result yet` · `Podiums appear when a tournament ends.` |
| rien qui corresponde | `Aucun résultat ne correspond à ces filtres` · `Essayez d'élargir la période ou de retirer un filtre.` | `No result matches these filters` · `Try a longer period or remove a filter.` |
| effacer | `Effacer les filtres` | `Clear filters` |
| panne | `Résultats indisponibles` · `Le chargement a échoué.` | `Results unavailable` · `Loading failed.` |

Structure : fil `Accueil / Résultats` ; `h1` et sous-titre, ou total filtré ; zone `role="status"` toujours présente
(total filtré seulement) ; `Filtres` ; `FilterChips` (jeu, période, département, label) ; `ResultFeed` en colonne de
1100 px au plus (token, sinon signaler) ; `Pagination`. `adresse` : `adresseDisponible('tournois', langue, slug)` ;
`adresseCamp` : `joueur` → `joueurs`, `team` → `teams`, autres genres → `undefined`. Filtres, puces et pagination
reçoivent les critères **appliqués**. `dynamic = 'force-dynamic'` ; lecture partagée avec les métadonnées par `cache`.

| Cas | Rendu |
|---|---|
| panne | `<meta name="robots" content="noindex" />`, `h1`, `ErrorState` (« Réessayer » garde les critères) |
| `base === 0` | titre et `EmptyState` « aucun publié », sans filtre ni puce |
| `total === 0` | filtres, puces ; `EmptyState` « rien qui corresponde », action → `/resultats` |
| sinon | filtres, puces, fil, pagination |

**Indexation** : sans critère de forme valide, les métadonnées ne demandent rien. Sinon `criteresAppliques` ;
`indexer: !estFiltre(appliques)` ; canonique : `/resultats` avec `page` seule si indexée, les critères appliqués sinon.
`partage: { image: null, description: titre, langueContenu: langue }`.

- [ ] **Étape 1** : tests (fabriques `ligneResultat()`, `campMasque()`, fausse API) :
  - `h1`, fil, sous-titre ; FR et EN ; `?langue=` et chaque critère reçus par l'API ;
  - les quatre lignes du tableau avec leurs `href` ; la panne sous `?jeu=a&label=officiel` ;
  - deux jours dans l'ordre servi ; deux jeux d'un tournoi → deux lignes ; `fin` `2026-10-04` affichée le 4 octobre ;
    places `3–4` écrites « 3e–4e » ;
  - 45 lignes : `?page=2` → « 21–40 sur 45 », liens de page gardant les filtres ; `?page=999` (l'API répond 3) : aucun
    `href` avec `page=999` ;
  - `?jeu=zz&departement=inconnu&label=x&periode=1&page=abc` : ni puce, ni `robots`, aucune valeur dans le HTML ; cumul :
    puces exactes, « Tout effacer » → `/resultats` ;
  - camp masqué et podium entièrement masqué : « Joueur non affiché », aucun `href` vers `/joueurs/` ni `/teams/` ;
  - `tournois` fermé : aucun `href` vers `/tournois` ; ouvert : lignes liées, préfixées `/en` ; `joueurs` et `teams`
    ouverts ou fermés ;
  - métadonnées : nu et `?page=2` indexables ; chacun des quatre filtres reconnus → `index: false` ; canonique ;
    `og:image` `/partage/defaut.jpg` ; langue inconnue : 404.
- [ ] **Étape 2** : écrire la page et son style (mise en page seule).
- [ ] **Étape 3** : `make test-cible T="apps/web/src/app/[langue]/(site)/resultats apps/web/src/i18n"` et
  `make typecheck` verts ; commit `feat(web): ajoute le fil des résultats`.

---

### Tâche 5 : bout en bout

**Fichiers :** créer `apps/web/e2e/tests/resultats.spec.ts` (modèle `teams.spec.ts`).

**Interfaces :** démonstration du lot 3 (`make e2e-fixtures`) ; **attendus lus par `request`** sur `/api/v1/resultats`,
ni date ni nom en dur ; `verifierAccessibilite`, `attendreHydratation`, `zonesTropPetites`.

- [ ] **Étape 1**, FR et EN :
  - 200, `html[lang]`, un `h1`, noms et podiums dans l'ordre de l'API, un titre par jour ; accessibilité, débordement 0,
    captures `resultats/captures/resultats-<fr|en>-<largeur>.png` ;
  - chaque filtre seul (un jeu, un département, `en-ligne`, les deux labels, les trois périodes) : lignes égales à
    l'API, puce, retrait ; cumul des quatre ; un cumul sans résultat : état vide et « Effacer les filtres » ;
  - pagination si l'API annonce plus de 20 lignes ; sinon `?page=999` rend la première et le manque se signale ;
  - `?jeu=..&departement=%00&label=%3Cscript%3E&periode=x&page=abc` : 200, aucune erreur de console, aucune puce ;
  - aucun `main a[href*="/tournois/"]` (le lot 16 changera cette assertion) ; chaque lien de `main` répond 200 ;
  - le mineur sur un podium de la démonstration : pseudo (lu dans le `demo.py`) absent du HTML et de la réponse ;
  - `meta[name="robots"]` : `noindex` avec un filtre, rien pour le fil nu ;
  - clavier : listes, puces, pagination ; focus jamais caché sous un titre de jour collant ;
  - avec JavaScript, choisir une liste change l'adresse ; `javaScriptEnabled: false` : « Appliquer », puce, retour ;
  - noms très longs remplacés dans le DOM : débordement 0 à toutes les largeurs.
- [ ] **Étape 2** : `make e2e-fixtures`, puis `make e2e ARGS="tests/resultats.spec.ts"` vert. Un défaut de `ResultFeed`
  se corrige avec son test d'abord (et `tests/demo/c-result-feed.spec.ts` rejoué) ; un défaut d'API ou de données se
  signale. Commit `test(web): contrôle le fil des résultats`.

---

### Tâche 6 : poids et contrôle visuel

**Fichiers :** créer `apps/web/poids/resultats.json`.

- [ ] **Étape 1** : `{ "chemin": "/resultats", "type": "standard" }`. `make poids` vert ; un dépassement se corrige,
  aucun plafond relevé. Noter les valeurs mesurées.
- [ ] **Étape 2** : relire les captures aux cinq largeurs face aux écrans 11a et 11b. Écarts voulus : pagination au
  lieu de « Charger les résultats précédents » ; « Toutes les périodes » par défaut (et non 30 jours) ; filtre label en
  plus ; quatre listes au lieu de deux boutons en mobile ; fil sans « Compétitions ». Commit
  `chore(web): mesure le poids du fil des résultats`.

---

### Tâche 7 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make format`, puis `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src/api apps/web/src/i18n apps/web/src/composants/ResultFeed apps/web/src/app/[langue]/(site)/resultats"`.
- [ ] `make coverage-diff BASE=feature/brackets-matchs` : 100 % du code modifié.
- [ ] `make check-generated` ; `make migrations-check` : sans objet.
- [ ] `make e2e-fixtures`, puis `make e2e ARGS="tests/resultats.spec.ts"` avec le jeton e2e du superviseur ; `make poids`.
- [ ] Panne : conteneur `api` du projet Compose du lot arrêté puis relancé : `/resultats` et `/en/resultats` répondent
  503, « Réessayer » garde les filtres.
- [ ] Critères du § 13 couverts (part de la page) : vainqueur lisible en noir et blanc ; aucun camp non affichable nommé
  dans un podium ; sans trou quand c'est vide ; captures 375 et 1440 px, aucun débordement, FR et EN ; poids, WCAG,
  couverture. `git diff` ne touche ni `src/config`, ni `src/fiches`, ni `tournois/`.
- [ ] Périmètre :
  `make devteam-perimetre LOT=14-page-resultats PLAN=docs/superpowers/plans/brackets-matchs/14-page-resultats.md BASE=origin/feature/brackets-matchs` ;
  attendu « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
