# Lot 12 — Pages des communautés — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : `/communautes` et `/communautes/<adresse>` (et sous `/en`) affichent les données de l'API, avec les liens
de jonction, le partage par plateforme et le signalement, sans qu'aucune adresse de groupe n'atteigne le navigateur.

**Architecture** : deux pages serveur sous `(site)/communautes/`, qui assemblent les composants du lot 9
(`CommunityDirectory`, `CommunityHeader`, `JoinLinks`), `SharePanel` (lot 7) et `TournamentList`, et lisent l'API par
`lireAnnuaireCommunautes` et `lireFicheCommunaute`. Le proxy rend les 404 et 503 (registre des fiches, lot 6). Les pages
restent **non ouvertes** au registre de navigation (lot 14). Modèle : `(site)/teams/` et `(site)/teams/[slug]/`.

**Stack** : Next.js (composants serveur), SCSS et BEM, Vitest avec fausse API `node:http`, Playwright.

**Spec** : `docs/superpowers/specs/2026-12-27-3c-lieux-communautes-associations.md` (§ 6, 8, 9, 14 ; le § 17
« Organisation du travail » fait autorité). Maquettes : écrans 20 et 21 (`design/screens/L3-base/Communautés.jpg`,
`design/source/Communautés.dc.html`), corrigées par le § 4. Plan de la mission `lieux-communautes`, lot
`12-pages-communautes`, sur 14 lots.

## Exécution

- **Mission** : `lieux-communautes` · **Issue** : à créer
- **Branche** : `feature/lieux-communautes-12-pages-communautes` · **Base** : `feature/lieux-communautes` · **Profil** : complet
- **Dépendances** : lots 6, 7 et 9 fusionnés dans la base avant de démarrer (donc aussi 1 à 5).
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne, Conventional
  Commits en français, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon, aucun commit sans
  demande explicite. Jamais de commit sur `develop`, `main` ou `feature/lieux-communautes`, jamais de `--force`, jamais de
  `--no-verify`.

## Avancement

Statut : ✅ terminé · Prochaine tâche : aucune

- [x] **Tâche 1** Les deux lectures de l'API et la preuve des types · `feature/lieux-communautes-12-pages-communautes`
- [x] **Tâche 2** Paramètres d'adresse de l'annuaire
- [x] **Tâche 3** La page `/communautes`
- [x] **Tâche 4** La page `/communautes/<adresse>`
- [x] **Tâche 5** Parcours de bout en bout de l'annuaire
- [x] **Tâche 6** Parcours de bout en bout de la fiche, des liens et de la protection
- [x] **Tâche 7** Poids et contrôle visuel
- [x] **Tâche 8** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours de
tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la prochaine étape.

## Fichiers du lot (exclusifs)

Pages, lecteurs et textes :

- `apps/web/src/app/[langue]/(site)/communautes/**` [nouveau]
- `apps/web/src/api/communautes*.ts` (types du lot 9, lectures ajoutées ici)
- `apps/web/src/i18n/dictionnaires/communautes.*`

Composants du lot 9 (retouchés seulement pour un défaut vu sur les vraies pages, test d'abord) :

- `apps/web/src/composants/CommunityDirectory/**`
- `apps/web/src/composants/CommunityHeader/**`
- `apps/web/src/composants/JoinLinks/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-community-directory/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-community-header/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-join-links/**`
- `apps/web/e2e/tests/demo/c-community-directory.spec.ts`
- `apps/web/e2e/tests/demo/c-community-header.spec.ts`
- `apps/web/e2e/tests/demo/c-join-links.spec.ts`
- `docs/composants/c-community-directory.md`
- `docs/composants/c-community-header.md`
- `docs/composants/c-join-links.md`

Bout en bout, poids, plan :

- `apps/web/e2e/tests/communautes.spec.ts` [nouveau]
- `apps/web/e2e/tests/communaute.spec.ts` [nouveau]
- `apps/web/poids/communautes.json` [nouveau]
- `apps/web/poids/communaute.json` [nouveau]
- `docs/superpowers/plans/lieux-communautes/12-pages-communautes.md` (ce plan : Avancement)

## Fichiers en lecture seule

- `apps/api/**` (les `demo.py` de `communautes` et `tournois` se lisent pour les cas de démonstration),
  `apps/web/src/api/schema.d.ts`, les autres fichiers de `apps/web/src/api/`
- `apps/web/src/composants/{SharePanel,TournamentList,DirectoryFilters,FilterChips,Pagination,EmptyState,ErrorState,Breadcrumb}/**`
- `apps/web/src/config/**`, `apps/web/src/fiches/**`, `apps/web/src/proxy.ts`, `apps/web/src/styles/**`
- `apps/web/src/i18n/dictionnaires/` hors `communautes.*` (dont `annuaires.*`, `partage.*`, `contact.*`)
- `apps/web/e2e/outils/**`, les autres fichiers de `e2e/tests/`
- `scripts/**`, `make/**`, `compose*.yml`, `docker/**`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue** (jamais de modification de ces fichiers depuis ce lot).

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base, de l'ORM ni de `fetch` (fausse API par `node:http`,
  modèle de `(site)/teams/page.test.tsx`). Ne jamais modifier le code de production pour faire passer un test (le
  signaler). 100 % du code modifié couvert. Ni `retry` ni attente fixe.
- Commandes : cibles `make` ; `docker` seulement pour l'arrêt et le redémarrage de l'API du lot (tâche 8).
- Un test unitaire **pose lui-même** l'état du registre qu'il suppose (`PAGES.<clé>.disponible`) et le rend après.
- Composants serveur ; contenu et liens utilisables sans JavaScript. Aucune valeur en dur : tokens existants. Aucun texte
  en dur dans un composant client. BEM : `p-communautes`, `p-communaute`.
- Aucun nom, adresse, code ni nombre de démonstration dans le code de production.
- Une page = un appel à l'annuaire ou à la fiche (plus le lien court `k` de la fiche), partagé avec les métadonnées.
- **Liens** : les deux pages du lot se citent par `localiser` (elles ne sont pas au registre) ; les pages des autres
  (lieux, tournois, jeux) passent par `adresseDisponible`, donc sans lien tant qu'elles sont fermées.
- Signatures du § 17 inchangées. Plafonds de `scripts/poids-plafonds.json` inchangés.
- Dans un test navigateur, `attendreHydratation` avant de cliquer un contrôle repris par React.

## Points de revue

1. `AnnuaireCommunautes` et `FicheCommunaute` correspondent à `schema.d.ts` dans les deux sens, **sans `as`**.
2. L'adresse d'un groupe n'est ni dans le HTML, ni dans la charge RSC, ni dans les réponses de l'API publique : seul
   `Location` de `/k/<code>/<plateforme>` la connaît. Aucun test ne suit cette redirection.
3. Aucun nom de responsable ni membre.
4. Communauté non publiée ou inconnue : 404 avant rendu ; API arrêtée : 503.
5. Puces, titre, canonique et pagination ne reflètent que ce que l'API a appliqué.
6. Aucune combinaison de blocs ne laisse de trou ni de titre orphelin.
7. À l'ouverture de l'annuaire, aucun QR n'est demandé.
8. Aucun lien mort : rien vers `/lieux`, ni vers une page de tournoi.

Pour toute UI : un test de bout en bout **et** un contrôle visuel à 375, 768, 1024, 1440 et 1920 px, FR et EN.

---

### Tâche 1 : les deux lectures et la preuve des types

**Fichiers :**
- Modifier : `apps/web/src/api/communautes.ts` (lot 9 : types)
- Test : `apps/web/src/api/communautes.test.ts` (créé ou complété)

**Interfaces :**
- Consomme : `api()` de `./client` ; `GET /api/v1/communautes`, `GET /api/v1/communautes/{slug}?langue=` de
  `schema.d.ts` (lot 6) ; `AnnuaireCommunautes`, `FicheCommunaute`, `LigneCommunaute`, `TypeCommunaute` (lot 9).
- Produit (mêmes états qu'en 3b, § 17) :

```ts
export type CriteresCommunautes = { q?: string; jeu?: string; ville?: string; departement?: string;
  type?: TypeCommunaute; tri?: 'nom'; page?: number };
export async function lireAnnuaireCommunautes(criteres: CriteresCommunautes):
  Promise<{ etat: 'ok'; annuaire: AnnuaireCommunautes } | { etat: 'indisponible' }>;
export async function lireFicheCommunaute(slug: string, langue: Langue):
  Promise<{ etat: 'ok'; communaute: FicheCommunaute } | { etat: 'introuvable' | 'indisponible' }>;
```

Modèles : `lireAnnuaireTeams` (`api/annuaires.ts`) et `lireFicheTeam` (`api/fiche-team.ts`). Forme du slug vérifiée avant
l'appel : `^[A-Za-z0-9_-]{1,200}$`. Délai 3000 ms. Journal : `Communautés indisponibles : <chemin sans requête> :`
(jamais la recherche saisie). Si le schéma diffère des types du lot 9 ou demande `langue` sur l'annuaire, s'arrêter et le
signaler avant d'adapter.

- [ ] **Étape 1** : écrire les tests (fausse API, `console.error` espionné) :
  - `sans critère, demande l'annuaire nu` ; `envoie chaque critère, page en texte, aucun critère absent` (comparer
    `Object.fromEntries(searchParams)`) ; `demande la fiche dans la langue voulue` (`/api/v1/communautes/x?langue=en`) ;
  - 200 → `ok`, rien de journalisé ; fiche 404 → `introuvable`, rien de journalisé ;
  - `'..'`, `'é'`, `'a/b'`, `''`, 201 caractères → `introuvable` **sans aucune demande** ;
  - 500, 200 vide, 200 en HTML, API injoignable (`http://127.0.0.1:1`), réponse de plus de 3 s (`{ timeout: 10_000 }`) →
    `indisponible`, une ligne journalisée sans la valeur de `q` ;
  - `les types correspondent au schéma` : affectation de types dans les deux sens entre chaque type du lot 9 et la réponse
    200 de `paths['/api/v1/communautes…']`, sans `as` ; la preuve se lit à `make typecheck`.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/web/src/api/communautes.test.ts` et `make typecheck` verts ; cocher ; commit
  `feat(web): lit l'annuaire et la fiche des communautés`.

---

### Tâche 2 : paramètres d'adresse de l'annuaire

**Fichiers :**
- Créer : `(site)/communautes/criteres.ts`
- Test : `(site)/communautes/criteres.test.ts`

**Interfaces :**
- Consomme : `CriteresCommunautes`, `AnnuaireCommunautes` ; `premiere`, `Parametres` (`FilterChips/adresse`).
- Produit (modèle `(site)/teams/criteres.ts`, sans vue ni sens) :

```ts
export function lireCriteres(parametres: Parametres): CriteresCommunautes;
export function criteresAppliques(criteres: CriteresCommunautes, annuaire: AnnuaireCommunautes): CriteresCommunautes;
export function parametresDe(criteres: CriteresCommunautes): Record<string, string>; // ordre q, jeu, ville, departement, type, tri, page
```

| Paramètre | Gardé si |
|---|---|
| `q` | après retrait de `\0` et des espaces de bord, 100 caractères entiers au plus |
| `jeu`, `departement` | `^[A-Za-z0-9_-]{1,200}$` |
| `ville` | 1 à 60 caractères entiers, telle quelle |
| `type` | `joueurs`, `feminine` ou `scolaire` |
| `tri` | `nom` (`membres`, défaut : absent) |
| `page` | `^\d+$`, entier sûr ≥ 2 |

`criteresAppliques` : `jeu`, `ville`, `departement` gardés seulement s'ils figurent dans `filtres` ; `page` devient
`annuaire.page`, omise à 1. `sens` est toujours ignoré.

- [ ] **Étape 1** : tests en `test.each` : chaque ligne du tableau, valeurs valides et refusées (`jeu=..`, `type=x`,
  `tri=membres`, `page=0|1|1e3`, `q` de 101 caractères avec émojis, paramètre répété, chaîne vide) ; aucune ne lève ;
  `criteresAppliques` avec valeurs connues, inconnues, `page` 999 ramenée à 2 puis à 1 ; `parametresDe` : ordre et
  aucune clé vide. Voir échouer.
- [ ] **Étape 2** : implémenter. **Étape 3** : `make test-cible T="apps/web/src/app/[langue]/(site)/communautes"` vert ;
  cocher ; commit `feat(web): lit les filtres de l'annuaire des communautés`.

---

### Tâche 3 : la page `/communautes`

**Fichiers :**
- Créer : `(site)/communautes/page.tsx`, `communautes/communautes.scss`
- Modifier : `apps/web/src/i18n/dictionnaires/communautes.{fr,en}.ts`
- Test : `(site)/communautes/page.test.tsx`

**Interfaces :**
- Consomme : tâches 1 et 2 ; `CommunityDirectory({ langue, communautes, adresse })` ; `DirectoryFilters`, `FilterChips`,
  `Pagination`, `Breadcrumb`, `EmptyState`, `ErrorState`, `metadonnees`, `formaterNombre`, `adresseDisponible`.
- Produit : la route `/communautes` ; `adresse = (slug) => localiser(langue, `/communautes/${slug}`)`.

**Avant d'écrire** : lire les composants du lot 9, leurs fiches et `communautes.*`. Employer leurs clés, ajouter les
manquantes. Les textes communs (`filtres.jeu|ville|departement` et leurs « tous », `tri`, `accueil`, `filAriane`,
`citation`, `modifier`, `effacer`, `resultats`) se lisent dans `annuaires.*`, sans le modifier.

| Texte | FR | EN |
|---|---|---|
| titre, `meta.titre` | Communautés | Communities |
| totaux | 1 communauté · n communautés ; 1 membre déclaré · n membres déclarés ; 1 département · n départements | 1 community · n communities ; 1 declared member · n declared members ; 1 department · n departments |
| introduction | Trouvez un groupe près de chez vous pour jouer, progresser et suivre les tournois. | Find a group near you to play, improve and follow tournaments. |
| action | Référencer ma communauté | List my community |
| recherche | Nom ou sigle | Name or acronym |
| type, tous | Type · Tous les types | Type · All types |
| types | Joueurs · Féminine · Scolaire et universitaire | Players · Women · School and university |
| tris | Membres · Nom, A à Z | Members · Name, A to Z |
| aucun résultat | Aucune communauté trouvée pour « q » · Aucune communauté trouvée | No community found for “q” · No community found |
| base vide | Aucune communauté pour le moment. · L’annuaire des communautés est encore vide. | No community yet. · The community directory is still empty. |
| panne | Annuaire indisponible · L’annuaire des communautés n’a pas pu être chargé. | Directory unavailable · The community directory could not be loaded. |
| `meta.description` | L’annuaire des communautés d’esport du Bénin, tenu par la Fédération Béninoise des Sports Électroniques. | The directory of Benin’s esports communities, kept by the Benin Esports Federation. |

Structure, dans cet ordre : fil `Accueil / Communautés` ; `p-communautes__tete` (`h1`, total) ; introduction et lien
« Référencer ma communauté » (`p-communautes__referencer`, `adresseDisponible('contact', langue)` +
`?objet=referencement`) ; zone `role="status"` ; `DirectoryFilters` ; `FilterChips` ; `p-communautes__resultats` ;
`Pagination` (`nomTotal` accordé).

- En-tête sans filtre : `base` communautés · `membres` · `departements`, les trois parties jointes par « · » ; une partie
  nulle disparaît avec son séparateur. Filtré ou cherché : « n résultats », comme en 3b.
- Filtres dans l'ordre `jeu`, `ville`, `departement`, `type` (`type` : les trois valeurs, fixes). Puces : `q`, puis les
  quatre.
- Tris passés à `DirectoryFilters` : `membres:asc` puis `nom:asc`. Le sens n'existe pas pour l'API ; un même sens `asc`
  permet à `?tri=nom` seul de désigner « Nom » (`lireTri` retombe sinon sur le premier choix).
- `base === 0` : titre et état vide seuls, quels que soient les paramètres. `total === 0` : filtres, puces, état vide avec
  « Tout effacer » vers `/communautes` ; ni liste ni pagination.
- Métadonnées comme `/teams` : `indexer: false` si `q`, `jeu`, `ville`, `departement` ou `type` est appliqué ; canonique
  avec `tri` et `page` ; aucune demande pour l'annuaire nu. En panne : `meta robots noindex`.
- SCSS : les rangées de `teams.scss` (tête, barre, résultats, pagination) ; base à 375 px.

- [ ] **Étape 1** : écrire `page.test.tsx` (fausse API, `vi.mock('next/navigation')` pour `useRouter`, comme pour
  `/teams`) :
  - `l'en-tête porte trois totaux exacts`, FR et EN, accords à 1 et à 3 240 (séparateur de milliers) ;
    `une partie nulle disparaît` (membres 0, départements 0) ; `filtré, l'en-tête dit le nombre de résultats` ;
  - `une valeur inconnue ne laisse ni puce ni noindex` (`?jeu=inconnu&type=x`) ; puces et `href` de retrait ;
  - `?tri=nom` : « Nom, A à Z » porte `aria-current` ;
  - base vide, aucun résultat avec et sans `q`, panne (`noindex`, « Réessayer » avec ses filtres, `h1` présent) ;
  - `?page=999`, l'API répondant `page: 2` ;
  - `les cartes mènent aux fiches, registre fermé` (`/communautes/<slug>`, `/en/communautes/<slug>`) ;
  - `« Référencer ma communauté » mène au contact` FR et EN ; absent si `PAGES.contact` est fermé ;
  - métadonnées exactes (titre, description, canonique, `hreflang`, `robots` par cas) ; langue inconnue : 404.
- [ ] **Étape 2** : écrire la page (`export const dynamic = 'force-dynamic'`, lecture partagée par `cache`).
- [ ] **Étape 3** : `make test-cible T="apps/web/src/app/[langue]/(site)/communautes apps/web/src/i18n"` vert ; cocher ;
  commit `feat(web): ajoute l'annuaire des communautés`.

---

### Tâche 4 : la page `/communautes/<adresse>`

**Fichiers :**
- Créer : `(site)/communautes/[slug]/page.tsx`, `communautes/[slug]/communaute.scss`
- Modifier : `apps/web/src/i18n/dictionnaires/communautes.{fr,en}.ts`
- Test : `(site)/communautes/[slug]/page.test.tsx`

**Interfaces :**
- Consomme : `lireFicheCommunaute` ; `lireLien(lien.prefixe, lien.code, langue)` ;
  `CommunityHeader({ communaute, langue, adresseLieu, rejoindre })`, `JoinLinks({ communaute, langue, partage, signaler })`,
  `CommunityDirectory` (similaires : `niveau={3}`) ; `SharePanel({ lien, langue, services })` ; `TournamentList` ; `Breadcrumb`, `ErrorState`.
- Produit : la route, classes `p-communaute__rejoindre`, `p-communaute__tournois`, `p-communaute__passes`,
  `p-communaute__similaires`.

Assemblage :

```tsx
const partage = lecture.etat === 'ok'
  ? <SharePanel lien={lecture.lien} langue={langue} services={liens.map(({ service, nom }) => ({ service, nom }))} />
  : null;
const signaler = liens.length > 0
  ? localiser(langue, adresseAvec('/contact', { objet: 'signalement', page: `/communautes/${slug}` }))
  : undefined;
```

- `signaler` est aussi absent si `adresseDisponible('contact', langue)` l'est. La valeur de `page` n'a **pas** de préfixe
  de langue (§ 6).
- `rejoindre` : le titre `h2` « Rejoindre la communauté » / « Join the community » et `JoinLinks`, passés à
  `CommunityHeader` (ordre mobile de l'écran 21b). Sans lien publié ni partage lu : `rejoindre={null}`, aucun titre.
  Si le composant du lot 9 écrit déjà ce titre, ne pas le doubler (le lire). La phrase sur les groupes, la mention
  « Liens vérifiés » et les quatre chiffres sont ceux des composants : ne pas les réécrire.
- `adresseLieu = (lieu) => adresseDisponible('lieux', langue, lieu)`.
- Blocs sous l'en-tête, chacun absent s'il est vide, dans l'ordre : « Tournois en cours et à venir » / « Current and
  upcoming tournaments » (`tournois.a_venir`, type `a-venir`), « Tournois passés » / « Past tournaments »
  (`tournois.passes`, type `passes`), « Communautés similaires » / « Similar communities » (`similaires`). Adresses de
  tournoi : `adresseDisponible('tournois', langue, slug)`. Aucun bloc : aucun nœud conteneur.
- Fil `Accueil / Communautés / <nom>`, l'étape « Communautés » vers `localiser(langue, '/communautes')`.
- Métadonnées : titre `${nom} — Communautés` / `— Communities` ; description : `presentation`, sinon « La communauté
  ${nom} à la Fédération Béninoise des Sports Électroniques. » / « The ${nom} community at the Benin Esports
  Federation. » ; canonique `/communautes/<slug>` ; `partage: { image: null, description: nom, langueContenu }`
  (`fiche.langue` si la présentation est servie, sinon `langue`). Jamais `communaute.image`.
- `introuvable` → `notFound()` ; `indisponible` → bloc `Panne` de `teams/[slug]` (200, `noindex`, `h1`, « Réessayer »).

- [ ] **Étape 1** : écrire `page.test.tsx` (fausse API : fiche et lien) :
  - demandes : la fiche dans la langue, puis `/api/v1/liens/k/tkc?langue=…` ;
  - `test.each` des 2³ combinaisons (à venir, passés, similaires) : liste exacte et ordonnée des `h2` hors `<dialog>`,
    aucune classe d'un bloc absent ;
  - `le panneau reçoit les services publiés, dans l'ordre` (les noms des plateformes et `/qr/k/tkc` dans le HTML) ;
    sans lien publié : « Partager » reste, ni bouton « Rejoindre », ni « Signaler un lien » ;
  - lien court en panne : page complète, sans « Partager » ; sans lien publié ni partage : aucun titre « Rejoindre » ;
  - « Signaler un lien » FR et EN : chemin `/contact` / `/en/contact`, `objet=signalement`,
    `page=/communautes/<slug>` ; absent si `PAGES.contact` est fermé ;
  - `PAGES.lieux` fermé : le lieu habituel est écrit sans lien ; ouvert : `/lieux/<slug>` ;
  - aucun `href` de tournoi ; aucun `href` vers un domaine des six services (hors canaux de partage) ;
  - 404 → `notFound()` ; panne → `noindex`, un `h1` ; métadonnées exactes, avec une image : jamais dans `og:image`.
- [ ] **Étape 2** : écrire la page et son SCSS (`communaute.scss` sur le modèle de `team.scss`).
- [ ] **Étape 3** : `make test-cible T="apps/web/src/app/[langue]/(site)/communautes apps/web/src/i18n"` et
  `make typecheck` verts ; cocher ; commit `feat(web): ajoute la fiche d'une communauté`.

---

### Tâche 5 : parcours de bout en bout de l'annuaire

**Fichiers :**
- Test : `apps/web/e2e/tests/communautes.spec.ts`
- Modifier au besoin : fichiers du lot (défaut vu)

**Interfaces :**
- Consomme : `make e2e-fixtures` ; `verifierAccessibilite`, `attendreHydratation`, `zonesTropPetites`.
- Produit : le parcours de l'annuaire. Modèle : `e2e/tests/teams.spec.ts`.

Les attendus sont lus dans l'API (`/api/v1/communautes`, toutes pages) : ni compte ni nom écrit à la main, sauf
`tekken-cotonou`. Les cas voulus (nationale, sans lien, trois jeux, nom très long) se trouvent par leurs propriétés, et
le test **exige** que chacun existe (`expect(cas).toBeDefined()`), sans quoi la démonstration du lot 6 est à signaler.

- [ ] **Étape 1** : écrire les tests :
  - `FR et EN : en-tête aux trois totaux, cartes, accessible, sans débordement, capture` ; `departements` égale le nombre
    de départements distincts des lignes, `membres` leur somme ;
  - chaque filtre (`jeu`, `ville`, `departement`, `type`) seul, puis sa puce ; filtres cumulés ; `ville` et
    `departement` écartent les nationales ; recherche par nom et par sigle (`tkc`) ; tris `Membres` et `Nom` ; page 2 et
    `page=999` ;
  - `?q=zzzz` : message et « Tout effacer », FR et EN ; valeurs hostiles : 200, aucune erreur de console ;
    `noindex` seulement si cherché ou filtré ;
  - carte sans lien : « Voir la fiche », ni « Rejoindre » ni icône QR ; carte avec lien : « Rejoindre · <plateforme> »
    à toutes les largeurs, `href` `/k/<code>/<service>`, `rel` contient `nofollow` ;
  - `aucun QR n'est demandé à l'ouverture` (requêtes relevées : aucune vers `/qr/k/`) ; au clic sur l'icône, la modale
    charge `/qr/k/tkc/wa.svg`, montre son adresse et « Voir la fiche » ; Échap rend le focus à l'icône ;
  - `aucune adresse de groupe` : lire le `Location` de chaque lien `/k/…` de la page (`maxRedirects: 0`), puis vérifier
    qu'aucune de ces adresses (avec et sans `https://`) n'est dans le HTML, la charge RSC (`headers: { RSC: '1' }`) ni le
    JSON de l'annuaire ;
  - `« Référencer ma communauté » ouvre le contact avec l'objet choisi` ;
  - `test.use({ javaScriptEnabled: false })` : recherche et filtres par envoi, tri et pages par liens ; l'icône QR mène à
    `/qr/k/tkc/wa`.
- [ ] **Étape 2** : `make agent-up` déjà fait, puis `make e2e-fixtures` et
  `make e2e ARGS="tests/communautes.spec.ts"` (avec le jeton e2e) ; corriger les défauts, test unitaire d'abord.
- [ ] **Étape 3** : tout vert ; cocher ; commit `test(web): parcourt l'annuaire des communautés`.

---

### Tâche 6 : parcours de bout en bout de la fiche, des liens et de la protection

**Fichiers :**
- Test : `apps/web/e2e/tests/communaute.spec.ts`
- Modifier au besoin : fichiers du lot (défaut vu)

**Interfaces :**
- Consomme : tâche 5 ; `/k/…` (lot 1), panneau à plateformes (lot 7), champ de page du contact (lot 5), état 404 (lot 6).
- Produit : le parcours de la fiche. Modèle : `e2e/tests/team.spec.ts`.

**Avant d'écrire** : lire `SharePanel` (lot 7) pour les noms accessibles du choix de plateforme, et `demo.py` de
`communautes` pour l'adresse de la communauté non publiée.

- [ ] **Étape 1** : écrire les tests :
  - `/communautes/tekken-cotonou`, FR et EN : un `h1`, fil, chiffres égaux à ceux de l'API, un bouton par lien dans
    l'ordre, date du contrôle le plus ancien, blocs attendus, aucun nœud vide, accessible, sans débordement, cibles
    assez grandes, capture ;
  - `/k/tkc/wa répond 302 vers un groupe, sans être suivie` : `request.get('/k/tkc/wa', { maxRedirects: 0 })`,
    `location` de forme `^https://(chat\.whatsapp\.com/|whatsapp\.com/channel/)`, `cache-control: no-store` ; idem en
    `HEAD` ; le QR `/qr/k/tkc/wa.svg` et `.png` répondent 200 ;
  - `aucune adresse de groupe sur la fiche` : même méthode qu'à la tâche 5, sur HTML, RSC et JSON de la fiche, FR et EN,
    panneau ouvert compris (`page.content()`) ;
  - `le panneau Partager suit la plateforme choisie` : adresse, QR et téléchargements passent de `/k/tkc` à `/k/tkc/wa`
    puis reviennent ;
  - `« Signaler un lien » préremplit la page concernée`, FR et EN : champ égal à `/communautes/tekken-cotonou`, modifiable ;
  - cas limites trouvés par l'API : nationale (« Nationale » / « National »), sans lien (« Partager » seul, ni
    « Rejoindre » ni « Signaler »), trois jeux tous nommés, nom très long sans débordement ; puis noms de 80 caractères
    avec et sans espace injectés comme dans `team.spec.ts` ;
  - `inconnue et non publiée : 404`, FR et EN, sans son nom dans le corps ; `/k/inconnu/wa` et plateforme absente : 404 ;
  - `aucun lien vers une page fermée` : aucun `a[href^="/lieux"]` ni `a[href*="/tournois/"]` dans `main` ;
  - `sans JavaScript` : contenu entier, boutons « Rejoindre », « Partager » mène à `/qr/k/tkc`.
- [ ] **Étape 2** : `make e2e ARGS="tests/communaute.spec.ts"` ; corriger les défauts.
- [ ] **Étape 3** : tout vert ; cocher ; commit `test(web): parcourt la fiche d'une communauté`.

La base vide et la panne ne se provoquent pas depuis les tests navigateur : elles sont prouvées aux tâches 3 et 4, la
panne aussi à la main (tâche 8).

---

### Tâche 7 : poids et contrôle visuel

**Fichiers :**
- Créer : `apps/web/poids/communautes.json`, `apps/web/poids/communaute.json`

```json
{ "chemin": "/communautes", "type": "standard" }
{ "chemin": "/communautes/tekken-cotonou", "type": "standard" }
```

Un fichier par ligne. Si la démonstration montre des images sur ces pages, déclarer `"images": <Ko>` mesuré.

- [ ] **Étape 1** : créer les deux fichiers, `make poids` : vert. Un dépassement se corrige dans les fichiers du lot ;
  sinon s'arrêter et le signaler. Aucun plafond relevé.
- [ ] **Étape 2** : relire les captures des tâches 5 et 6 à 375, 768, 1024, 1440 et 1920 px, FR et EN, contre les écrans
  20a, 20b, 21a, 21b et 21c (écarts voulus du § 4 : ni responsable, ni membres référencés). Ajouter le panneau ouvert et
  la modale QR. Défaut corrigé avec un test d'abord ; un token manquant se signale (lot 8).
- [ ] **Étape 3** : cocher ; commit `test(web): mesure le poids des pages des communautés`.

---

### Tâche 8 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src/app/[langue]/(site)/communautes apps/web/src/api apps/web/src/composants/CommunityDirectory apps/web/src/composants/CommunityHeader apps/web/src/composants/JoinLinks apps/web/src/i18n"`.
- [ ] `make coverage-diff BASE=feature/lieux-communautes` : 100 % du code modifié.
- [ ] `make check-generated` (aucun fichier généré modifié) ; `make migrations-check` : sans objet.
- [ ] e2e : `make e2e-fixtures`, puis `make e2e ARGS="tests/communautes.spec.ts tests/communaute.spec.ts"` et, si un
  composant du lot 9 a changé, ses `tests/demo/c-*.spec.ts`, avec le jeton e2e du superviseur.
- [ ] API arrêtée (conteneur `api` du projet `fbse-ag-12-pages-communautes`, puis relancé) : `/communautes`,
  `/en/communautes` et `/communautes/tekken-cotonou` répondent 503 avec la page indisponible.
- [ ] `make poids` vert.
- [ ] Périmètre : `make devteam-perimetre LOT=12-pages-communautes PLAN=docs/superpowers/plans/lieux-communautes/12-pages-communautes.md BASE=origin/feature/lieux-communautes` ;
  attendu : « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée, jamais le plan modifié pour la faire disparaître).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
