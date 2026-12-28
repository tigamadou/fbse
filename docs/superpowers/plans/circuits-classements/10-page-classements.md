# Lot 10 — Page des classements — Plan d'implémentation

**Objectif** : `/classements` et `/en/classements` affichent le dernier relevé national, filtrent et paginent par
l'adresse sans JavaScript, et relaient l'export CSV. La page reste **non ouverte** (le lot 13 l'ouvre).

**Architecture** : page serveur sur le modèle de `(site)/teams/page.tsx`, composants du lot 7, gestionnaire de route
`classements/export`. Le 503 avant rendu vient du registre des fiches (lot 4).

**Stack** : Next.js 16, SCSS et BEM, Vitest avec fausse API `node:http`, Playwright, axe.

**Spec** : `docs/superpowers/specs/2026-12-28-4c-circuits-classements.md` (§ 4, 5, 7, 9, 12, 15 ; fait autorité).
Maquettes 12a et 12b : `design/source/Résultats et Classements.dc.html`. Mission `circuits-classements`, lot 10 sur 13.

## Exécution

- **Mission** : `circuits-classements` · **Issue** : à compléter au lancement
- **Branche** : `feature/circuits-classements-10-page-classements` · **Base** : `feature/circuits-classements` ·
  **Profil** : complet
- **Dépendances** (à fusionner avant) : `3-demonstration`, `4-api-classements`, `7-classement-composants`.
- `make` dans le worktree du lot. Un commit par tâche (Conventional Commits en français, une ligne, sans trailer ni
  mention de co-auteur IA) en exécution automatisée seulement ; jamais sur `develop`, `main` ou la branche de mission,
  jamais de `--force` ni de `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Les lectures et les critères d'adresse · `feature/circuits-classements-10-page-classements`
- [ ] **Tâche 2** La route d'export
- [ ] **Tâche 3** La page `/classements`
- [ ] **Tâche 4** Bout en bout
- [ ] **Tâche 5** Poids et contrôle visuel
- [ ] **Tâche 6** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher après tests verts ; en cas d'interruption, noter l'étape, les
fichiers touchés et la suite dans « Reprise ».

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- L'export du site est servi sans extension : `/classements/export` et `/circuits/<slug>/export` (le proxy ne réécrit pas une adresse à extension). La route de l'API garde `export.csv` et accepte `langue`.
- Le tableau commence au 1er : le podium résume, le tableau détaille. `placesClassement` alimente `Podium`.
- `reglement: { adresse, titre }` ; `jeu: null` montre l'état vide.

## Fichiers du lot (exclusifs)

- `apps/web/src/app/[langue]/(site)/classements/**` [nouveau]
- `apps/web/e2e/tests/classements.spec.ts` [nouveau]
- `apps/web/poids/classements.json` [nouveau]
- `apps/web/src/api/classements*.ts` (lot 7 ; lectures ajoutées ici)
- `apps/web/src/i18n/dictionnaires/classements.*` (lot 7 ; textes manquants)
- `apps/web/src/composants/Podium/**`
- `apps/web/src/composants/RankingTable/**`
- `apps/web/src/composants/Trend/**`
- `apps/web/src/composants/Scale/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-podium/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-ranking-table/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-trend/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-scale/**`
- `apps/web/e2e/tests/demo/c-podium.spec.ts`
- `apps/web/e2e/tests/demo/c-ranking-table.spec.ts`
- `apps/web/e2e/tests/demo/c-trend.spec.ts`
- `apps/web/e2e/tests/demo/c-scale.spec.ts`
- `docs/composants/c-podium.md`
- `docs/composants/c-ranking-table.md`
- `docs/composants/c-trend.md`
- `docs/composants/c-scale.md`
- `docs/superpowers/plans/circuits-classements/10-page-classements.md` (ce plan : Avancement)

Les composants du lot 7 ne se retouchent que pour un défaut vu sur la vraie page, test d'abord. Aucun nouveau composant
prévu : onglets, filtre et méthode sont des morceaux de la page.

## Fichiers en lecture seule

Tout le reste, en particulier `apps/api/**`, `apps/web/src/api/schema.d.ts`, `apps/web/src/{fiches,config,styles}/**`,
`apps/web/src/proxy.ts`, les autres composants et dictionnaires, `apps/web/e2e/outils/**`, `scripts/**`, `make/**`.
Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## À vérifier au lancement

- `GET /api/v1/classements` et `/api/v1/classements/export.csv` (mêmes paramètres sans `page`) dans `schema.d.ts`.
- `Classement`, `LigneClassement`, `Retenu`, `Bareme` dans `src/api/classements*.ts` ; noms des dossiers du lot 7.
- `jeu` ou `categorie` inconnus : ignorés (défaut servi), ni 400 ni 404.
- Catégorie absente : `categories[0]`. Jeu absent : le premier **classé**, pas forcément `jeux[0]`.
- `base` = classés du jeu et de la catégorie sans filtre ; `total` = après filtre ; `par_page` = 50.
- `lignes` contient aussi les rangs du podium (sinon leur détail est inaccessible) ; `podium` vide sous filtre ou après
  la page 1 ; `page` hors limite ramenée.
- `departements` : ceux des classés **affichables** seulement, identiques quel que soit le filtre.
- Sans relevé : 200 avec `releve: null` ; forme de `jeu` et `jeux` alors.
- `releve` et `bareme_modifie_le` : `AAAA-MM-JJ`.
- `RankingTable({ lignes, enEquipe, langue, adresseCamp, adresseTournoi, compact? })`, `Scale({ bareme, langue, note? })`.
- `Podium` : comment `Place` reçoit les points et un camp masqué (ni initiales, ni image, ni détail).
- Registre des fiches : `/classements` (motif exact, sans `/classements/export`) et `GET /api/v1/etats/classements`.
- `tournois.{fr,en}` : `categories` ; `FormulaireFiltres`, `Tabs`, `FilterChips`, `Pagination`, `metadonnees` inchangés.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base, de l'ORM ni de `fetch` (fausse API `node:http`) ;
  fabriques. 100 % du code modifié couvert. Ni `retry` ni attente fixe. Ne jamais modifier le code de production pour un
  mauvais test : le signaler. `test-cible` et `coverage-diff` jamais en même temps.
- Un test unitaire **pose lui-même** l'état du registre qu'il suppose (`joueurs`, `teams`, `tournois`, `textes`).
- Composants serveur, aucun `'use client'` nouveau ; tout marche sans JavaScript. Tokens existants seuls. BEM :
  `p-classements`. Mobile d'abord. WCAG 2.1 AA. FR et EN, aucun texte en dur.
- La page ne calcule **rien** (rang, points, évolution, masquage) ; aucun nombre de barème ni de démonstration en dur.
- **Page non ouverte** : `PAGES.classements.disponible` reste `false`. Lien vers une autre page : `adresseDisponible` ;
  vers elle-même et son export : `localiser`.

## Points de revue

1. **Mineurs** : un camp `masque` n'a ni nom, slug, département, team, évolution, détail, initiales ni lien, au podium
   comme au tableau ; un classement Jeunes entièrement masqué reste lisible.
2. **Export** : octets inchangés (BOM compris, donc jamais `.text()`), filtres de la page, sans `page` ; une erreur de
   l'API ne donne jamais un fichier.
3. L'adresse `/classements/export` n'a **pas d'extension** : le proxy ne réécrit pas sous `/fr` un chemin à extension,
   `export.csv` y répondrait 404.
4. Aucune valeur inconnue de l'adresse n'est reflétée (puce, lien, canonique, champ caché).
5. Podium seulement sans filtre et en page 1 ; sous un département, le rang reste national et la page le dit.
6. Dates `AAAA-MM-JJ` jamais décalées d'un jour.
7. Aucun relevé, jeu sans classé, filtre vide et panne ne se confondent pas.
8. Aucun lien mort ; aucun vers `/circuits`.

UI : e2e **et** contrôle visuel à 375, 768, 1024, 1440 et 1920 px, FR et EN.

---

### Tâche 1 : les lectures et les critères d'adresse

**Fichiers :** modifier `src/api/classements.ts` ; créer `(site)/classements/criteres.ts` ; tests
`classements.test.ts`, `criteres.test.ts`.

**Interfaces :** consomme `api()`, les types du lot 7, `premiere`, `Parametres`. Produit :

```ts
export type CriteresClassements = { jeu?: string; categorie?: CategorieTournoi; departement?: string; page?: number };
export async function lireClassement(criteres: CriteresClassements, langue: Langue):
  Promise<{ etat: 'ok'; classement: Classement } | { etat: 'indisponible' }>;
export async function lireExport(criteres: Omit<CriteresClassements, 'page'>, langue: Langue):
  Promise<{ etat: 'ok'; corps: ArrayBuffer; type: string; disposition: string } | { etat: 'indisponible' }>;
// criteres.ts
export function lireCriteres(parametres: Parametres): CriteresClassements;                        // forme seule
export function criteresAppliques(c: CriteresClassements, classement: Classement): CriteresClassements;
export function parametresDe(c: CriteresClassements): Record<string, string>;                     // jeu, categorie, departement, page
```

Forme (première valeur d'un paramètre répété ; vide = absent, « Appliquer » sans JavaScript envoie la liste vide) :
`jeu`, `departement` : `^[A-Za-z0-9_-]{1,200}$` ; `categorie` : `open`, `feminin`, `jeunes`, `veterans` ; `page` :
`^\d+$`, entier sûr ≥ 2. Appliqués : `jeu` égal à `classement.jeu.slug`, `categorie` à `classement.categorie`,
`departement` dans `departements` ; `page` = `classement.page`, omise à 1.

- [ ] **Étape 1** : tests (modèle `annuaires.test.ts`), les voir échouer :
  - lecture : sans critère, seul `langue` envoyé ; tous les critères aux valeurs exactes, aucun `undefined` ; 500, 404,
    200 vide ou en HTML, injoignable, muette au-delà de 2900 ms → `indisponible`, journal
    `Classements indisponibles : /api/v1/classements :` sans paramètres ;
  - export : octets identiques (`EF BB BF` en tête, accents), `type` et `disposition` de l'API ; non 200 ou injoignable →
    `indisponible` ;
  - types par `make typecheck`, dans les deux sens et sans `as` : `Classement` contre la réponse 200 du schéma, critères
    (`page` en texte, plus `langue`) contre ses paramètres `query` ;
  - critères en `test.each` : valeurs refusées (`jeu=..`, `categorie=junior`, `departement=`, `page=1`, `page=1e3`,
    `page=99999999999999999999`) sans exception ; appliqués connus et inconnus ; ordre de `parametresDe`.
- [ ] **Étape 2** : implémenter. `lireClassement` : délai 3000 ms. `lireExport` : `parseAs: 'arrayBuffer'`, 10 000 ms
  (liste complète) ; route absente du schéma : `fetch` direct comme `fiches/etat.ts`.
- [ ] **Étape 3** : tests ciblés et `make typecheck` verts. Types non assignables : ni `as` ni changement de contrat,
  signaler le champ et le lot producteur. Commit `feat(web): lit le classement national et ses filtres`.

---

### Tâche 2 : la route d'export

**Fichiers :** créer `(site)/classements/export/route.ts` ; test `export/route.test.ts`.

**Interfaces :** consomme tâche 1, `estLangue` ; modèle `app/qr/[prefixe]/[code]/route.ts`. Produit
`GET(requete: Request, { params }: { params: Promise<{ langue: string }> }): Promise<Response>`, servi à
`/classements/export` et `/en/classements/export` avec `?jeu=&categorie=&departement=`.

- [ ] **Étape 1** : tests, les voir échouer :
  - 200 : corps tel quel, `Content-Type` et `Content-Disposition` de l'API, `Cache-Control: no-store`,
    `X-Robots-Tag: noindex` ;
  - FR et EN envoient `langue` ; `page`, autres paramètres et valeurs hostiles non transmis, jamais recopiés dans un
    en-tête ;
  - indisponible : 503, `text/plain`, message traduit (`classements.*`), **sans** `Content-Disposition` ; langue
    inconnue : 404.
- [ ] **Étape 2** : implémenter. **Étape 3** : vert ; commit `feat(web): relaie l'export CSV des classements`.

---

### Tâche 3 : la page `/classements`

**Fichiers :** créer `(site)/classements/page.tsx`, `classements.scss`, `page.test.tsx` ; compléter
`dictionnaires/classements.{fr,en}.ts`.

**Interfaces :** consomme tâches 1 et 2 ; `Podium`, `RankingTable`, `Scale` ; `Tabs`, `FormulaireFiltres`, `FilterChips`,
`Pagination`, `Breadcrumb`, `EmptyState`, `ErrorState`, `metadonnees`, `formaterDate`, `adresseDisponible`. Produit la
route `/classements`. Lire d'abord les composants du lot 7 fusionnés et leurs fiches.

**Textes** à avoir (FR / EN) : « Classements nationaux » / « National rankings » ; description ; « Mis à jour le » ;
« Jeu », « Catégorie », « Département », « Tous les départements » ; « Exporter CSV » ; « Le rang affiché reste le rang
national. » / « Ranks shown are national ranks. » ; « joueurs classés », « teams classées » (et singuliers) ; « Barème
modifié le » ; « Méthode de calcul » / « How points work » ; les trois états vides et la panne.

**Structure** : fil `Accueil / Classements nationaux` (pas de page « Compétitions ») ; `h1` et date du relevé ; `Tabs` des
jeux ; liens de catégorie (`nav`, `aria-current`, s'il y en a au moins deux) ; filtre et export ; `h2`
« {jeu} — {catégorie} » ; puce ; podium ; tableau ; pagination ; section `id="methode"`, avec sous `md` un lien
`#methode` sous le tableau.

- **Onglets** : `?jeu=<slug>` plus `departement` appliqué, sans `categorie` ni `page`. **Catégories** : gardent `jeu` et
  `departement`, sans `page` ; libellés `tournois.categories`.
- **Filtre** : formulaire GET `FormulaireFiltres`, une liste `departement` (option vide), champs cachés `jeu` et
  `categorie` appliqués, jamais `page` ; « Appliquer » présent sans JavaScript, caché par la feuille de la page sous
  `[data-monte]`. Absent si `departements` est vide.
- **Export** : lien ordinaire vers `localiser(langue, adresseAvec('/classements/export', …))` avec le jeu et la catégorie
  **servis** et le département appliqué. Absent si `total === 0`.
- **Podium** : rendu si `podium` n'est pas vide, sans autre condition. Camp masqué : « Joueur non affiché » et ses points.
- **Adresses** : `adresseCamp` : `joueur` → page `joueurs`, `team` → `teams`, masqué → `undefined` ; `adresseTournoi` →
  `tournois` ; toutes par `adresseDisponible`.
- **Méthode** : `Scale` avec une `note` tirée des valeurs servies : officiel ×1, homologué ×`coefficient_homologue`
  arrondi à l'entier supérieur, non homologué aucun point ; `resultats_comptes` meilleurs résultats des 12 derniers mois ;
  aucun point sous `minimum_participants`, après forfait au premier match ou disqualification ; places partagées ;
  départage des égalités ; relevé chaque lundi ; « Barème modifié le » si `bareme_modifie_le`. Si `reglement` : son
  titre, lié à `adresseDisponible('textes', langue)` (un texte n'a pas d'adresse par `slug`).
- **Pagination** : `total`, `par_page`, `nomTotal` selon `jeu.en_equipe`, paramètres appliqués.

**États**, dans cet ordre :

| Cas | Rendu |
|---|---|
| panne | `<meta name="robots" content="noindex" />`, `h1`, `ErrorState` (« Réessayer » garde les critères) |
| `releve === null` | `h1`, `EmptyState` « aucun classement publié » ; ni onglets, ni filtre, ni méthode |
| `base === 0` | onglets, catégories, `EmptyState` « personne n'est encore classé », méthode |
| `total === 0` | filtre, puce, `EmptyState` « personne dans ce département », action vers le même jeu sans filtre |
| sinon | tout |

**Métadonnées** : `dynamic = 'force-dynamic'`, lecture partagée par `cache`. `noindex` seulement avec un département
appliqué. Canonique : les critères appliqués qui étaient dans l'adresse ; `categorie` omise si elle égale
`categories[0]` ; `jeu` omis s'il égale le jeu servi par défaut (seconde lecture sans `jeu`, seulement quand `jeu` est
demandé ; en échec, il reste). Sans critère valide, aucune lecture. En panne, les critères de forme valide sont gardés.

- [ ] **Étape 1** : écrire `page.test.tsx` (fabriques), le voir échouer :
  - `h1`, fil, date « lun. 5 oct. 2026 » (FR, EN) ; onglets et catégories aux `href` exacts ; une seule catégorie : pas
    de `nav` ;
  - podium servi puis vide ; rang 3 masqué : « Joueur non affiché » / « Player not shown », ni `href`, ni initiale, ni
    `<img>` ;
  - `en_equipe` : « teams classées » ; profils liés seulement registre ouvert ;
  - département : champs cachés, puce et retrait, rang national, `href` d'export à trois paramètres ; inconnu : ni puce,
    ni reflet, ni `noindex` ;
  - `?page=999`, l'API répondant `page: 2` : aucun `page=999` ;
  - méthode avec barème, coefficient et seuils **différents** de ceux de la spec ; règlement et barème modifié, présents
    et absents ;
  - les cinq états et leurs `href` ;
  - métadonnées : nu ; jeu par défaut → `/classements` ; autre jeu gardé ; catégorie par défaut omise ; page 2
    indexable ; département `noindex` ; panne ; langue inconnue : 404.
- [ ] **Étape 2** : écrire la page et son style (mise en page seule).
- [ ] **Étape 3** : `make test-cible T="apps/web/src/app/[langue]/(site)/classements apps/web/src/i18n"` et
  `make typecheck` verts ; commit `feat(web): ajoute la page des classements nationaux`.

---

### Tâche 4 : bout en bout

**Fichiers :** créer `apps/web/e2e/tests/classements.spec.ts`.

**Interfaces :** démonstration du lot 3 ; **attendus lus par `request`** sur l'API, sans nom ni nombre en dur ;
`verifierAccessibilite`, `attendreHydratation`, `zonesTropPetites`. Modèle : `teams.spec.ts`.

- [ ] **Étape 1**, FR et EN :
  - 200, `h1`, date, rangs, noms et points de l'API ; accessibilité, débordement 0, captures
    `resultats/captures/classements-<fr|en>-<largeur>.png` ;
  - chaque jeu par son onglet (dont un classement de teams) ; Féminin ; page 2 (Tekken 8, Street Fighter 6) sans podium ;
  - département : lignes de l'API, aucun « Joueur non affiché », pas de podium ; puce retirée ;
  - mineur au rang 3 : « Joueur non affiché » ; ligne sans lien ni département, à l'écran et dans le CSV ;
  - une ligne ouverte au clavier montre ses résultats retenus ;
  - export FR et EN, filtré et non : 200, `text/csv`, `attachment`, octets `EF BB BF`, « ; », autant de lignes que
    `total` ; le clic télécharge ;
  - `javaScriptEnabled: false` : onglet, catégorie, « Appliquer », pagination, détail ; avec JavaScript, choisir un
    département change l'adresse ;
  - `?jeu=..&categorie=x&departement=%27&page=abc` : 200, aucune puce ni erreur de console ;
  - `noindex` avec un département seulement ; canonique du jeu par défaut ;
  - cibles à 44 px ; pseudo très long injecté dans le DOM : débordement 0.
- [ ] **Étape 2** : `make e2e-fixtures`, puis `make e2e ARGS="tests/classements.spec.ts"` vert. Un défaut de composant se
  corrige avec son test d'abord ; un défaut d'API ou de données se signale. Commit
  `test(web): contrôle la page des classements`.

---

### Tâche 5 : poids et contrôle visuel

**Fichiers :** créer `apps/web/poids/classements.json`.

- [ ] **Étape 1** : `{ "chemin": "/classements", "type": "standard" }` ; avec des photos, ajouter `"images": <Ko mesurés
  à 375 px>` (`srcset`, `sizes`, `lazy` sous la ligne de flottaison). `make poids` vert. Un dépassement se corrige
  (cinquante détails repliés : alléger le balisage) ; aucun plafond relevé. Noter les valeurs.
- [ ] **Étape 2** : captures aux cinq largeurs, FR et EN, face à 12a et 12b. Écarts voulus : sans choix de période,
  export et département à toutes les largeurs, pagination au lieu de « Voir la suite », « Jeunes » sans « −18 », détail
  dépliable, barème affiché. Commit `chore(web): mesure le poids de la page des classements`.

---

### Tâche 6 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make format`, `make lint`, `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src/api apps/web/src/i18n apps/web/src/composants/Podium apps/web/src/composants/RankingTable apps/web/src/composants/Trend apps/web/src/composants/Scale apps/web/src/app/[langue]/(site)/classements"`.
- [ ] `make coverage-diff BASE=feature/circuits-classements` : 100 % du code modifié.
- [ ] `make check-generated` ; `make migrations-check` : sans objet.
- [ ] `make e2e-fixtures`, puis `make e2e ARGS="tests/classements.spec.ts"` (et les `tests/demo/` retouchés), avec le
  jeton e2e du superviseur ; `make poids` vert.
- [ ] Panne : conteneur `api` du lot arrêté puis relancé : page FR et EN en 503,
  « Réessayer » garde les filtres ; export en 503 sans fichier.
- [ ] Critères du § 12 côté page : non affichable, flèches comprises sans couleur, tableau au lecteur d'écran et à 375 px,
  captures, FR et EN, poids, WCAG. Formules CSV neutralisées : lot 4.
- [ ] Périmètre :
  `make devteam-perimetre LOT=10-page-classements PLAN=docs/superpowers/plans/circuits-classements/10-page-classements.md BASE=origin/feature/circuits-classements` ;
  attendu « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler (pour le
  lot 13 : ouvrir la page ; `habillage.spec.ts` ne doit pas suivre `/classements/export` par `page.goto`).
