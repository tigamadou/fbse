# Lot 11 — Pages des circuits — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : `/circuits` (annuaire, filtres jeu et saison) et `/circuits/<slug>` (étapes, classement cumulé ou tableau
de ligue, barème, export CSV, partage `/c/<code>`), en français et en anglais, sans JavaScript. Les deux pages restent
**non ouvertes** au registre (lot 13).

**Architecture** : deux pages serveur sur le modèle de `(site)/teams/page.tsx` et `(site)/selections/[slug]/page.tsx` ;
lectures ajoutées à `src/api/circuits.ts` ; composants des lots 7 et 8 ; export relayé par un gestionnaire de route.

**Stack** : Next.js 16 (composants serveur), SCSS et BEM, Vitest avec fausse API `node:http`, Playwright, axe.

**Spec** : `docs/superpowers/specs/2026-12-28-4c-circuits-classements.md` (§ 6, 7, 12, 15 « Organisation du travail » ;
elle fait autorité). Maquettes : écrans 9a, 9b, 10a, 10b (`design/source/Circuits.dc.html`,
`design/screens/L2-competitions/Circuits.jpg`). Plan de la mission `circuits-classements`, lot `11-pages-circuits`, sur 13.

## Exécution

- **Mission** : `circuits-classements` · **Issue** : à compléter au lancement
- **Branche** : `feature/circuits-classements-11-pages-circuits` · **Base** : `feature/circuits-classements` · **Profil** : complet
- **Dépendances** (à fusionner avant) : `3-demonstration`, `5-api-circuits`, `7-classement-composants`, `8-circuit-composants`.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- Un commit par tâche en exécution automatisée : Conventional Commits en français, une ligne, sans numéro d'issue, sans
  trailer, jamais de co-auteur IA. Jamais de commit sur `develop`, `main` ou la branche de mission, ni `--force`, ni
  `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Lectures et preuve des types · `feature/circuits-classements-11-pages-circuits`
- [ ] **Tâche 2** Route d'export
- [ ] **Tâche 3** Annuaire `/circuits`
- [ ] **Tâche 4** Page d'un circuit : en-tête, étapes, partage
- [ ] **Tâche 5** Page d'un circuit : classement, ligue, barème
- [ ] **Tâche 6** Bout en bout
- [ ] **Tâche 7** Poids et contrôle visuel
- [ ] **Tâche 8** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher **seulement après tests verts**. Interruption : noter sous
« Reprise » l'étape, les fichiers touchés et la suite.

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- L'export du site est servi sans extension : `/classements/export` et `/circuits/<slug>/export` (le proxy ne réécrit pas une adresse à extension). La route de l'API garde `export.csv` et accepte `langue`.
- `points` et `retenues` ont un élément par entrée de `etapes`, annulées comprises. Camp masqué : rang et total gardés, `points` tous `null`, `retenues` toutes `false`, `evolution` `null`. `debut` : `AAAA-MM-JJ` ; `mois` : `AAAA-MM`.
- `#classement` existe sur la page, pour le lien court. `GroupTable` est rendue par la page en ligue.
- 404 seulement, aucun 410.

## Fichiers du lot (exclusifs)

- `apps/web/src/app/[langue]/(site)/circuits/**` [nouveau]
- `apps/web/src/api/circuits*.ts` (créé par le lot 8 ; les lectures s'ajoutent)
- `apps/web/src/i18n/dictionnaires/circuits.*` (créé par le lot 8 ; textes manquants)
- `apps/web/src/i18n/dictionnaires/partage.*`
- `apps/web/src/composants/Share*/**`
- `apps/web/src/composants/CircuitList/**`
- `apps/web/src/composants/Progress/**`
- `apps/web/src/composants/StageTrack/**`
- `apps/web/src/composants/CircuitStandings/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-circuit-list/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-progress/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-stage-track/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-circuit-standings/**`
- `apps/web/e2e/tests/demo/c-circuit-list.spec.ts`
- `apps/web/e2e/tests/demo/c-progress.spec.ts`
- `apps/web/e2e/tests/demo/c-stage-track.spec.ts`
- `apps/web/e2e/tests/demo/c-circuit-standings.spec.ts`
- `docs/composants/c-circuit-list.md`
- `docs/composants/c-progress.md`
- `docs/composants/c-stage-track.md`
- `docs/composants/c-circuit-standings.md`
- `apps/web/e2e/tests/circuits.spec.ts` [nouveau]
- `apps/web/e2e/tests/circuit.spec.ts` [nouveau]
- `apps/web/poids/circuits.json` [nouveau]
- `apps/web/poids/circuit.json` [nouveau]
- `docs/superpowers/plans/circuits-classements/11-pages-circuits.md` (ce plan : Avancement)

Règle commune : un nouveau composant vient avec sa démonstration, son test e2e et sa fiche ; ce lot n'en prévoit aucun.
Les composants des lots 8 et `Share*` ne se retouchent que pour un défaut vu sur la page, test d'abord.

## Fichiers en lecture seule

Tout le reste, en particulier `apps/api/**`, `apps/web/src/api/schema.d.ts`, `apps/web/src/{fiches,config,styles}/**`,
`apps/web/src/proxy.ts`, les composants `Scale`, `Trend`, `GroupTable`, `Podium`, `RankingTable`, `DirectoryFilters`,
`FilterChips`, `Pagination`, `Breadcrumb`, `EmptyState`, `ErrorState`, `LangNotice`,
`src/i18n/dictionnaires/{bracket,classements}.*`, `apps/web/e2e/outils/**`, `scripts/**`.

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## À vérifier au lancement

- `GET /api/v1/circuits?jeu=&saison=&page=&langue=` et `Circuits = Page & { lignes: LigneCircuit[]; filtres: { jeux: JeuCite[]; saisons: string[] } }` (lots 5, 8).
- `GET /api/v1/circuits/{slug}?page=&langue=` : `FicheCircuit` du § 15, `cumul` paginé par `Page`, 404 et 410.
- `GET /api/v1/circuits/{slug}/export.csv?langue=` : BOM, `;`, `Content-Disposition` ; couvre tout le cumul, ou le tableau d'une ligue.
- `etapes[].tournoi` vaut `null` pour une étape sans tournoi **ou au tournoi non publié** (lot 5).
- `progression.unite = 'journee'` et `ligue !== null` pour une ligue en un tournoi (lots 2, 5).
- `/circuits`, `/circuits/<slug>` dans `src/fiches/registre.ts` et routes `etats/circuits…` : 503, 404, 410 avant rendu (lot 5).
- `PAGES.circuits.disponible === false` ; `PAGES.tournois.disponible === true` (4a).
- `CircuitList({ lignes, langue, adresse })`, `StageTrack({ etapes, langue, adresse })`,
  `CircuitStandings({ fiche, langue, adresseCamp, evolution })` (lot 8) ; savoir si `CircuitStandings` rend déjà la ligue.
- `Trend({ evolution, langue })`, `Scale({ bareme, langue, note })` (lot 7) ; `GroupTable({ groupe, format, langue, adresseCamp })` (4b).
- Page du fournisseur de liens `c` : `/circuits/<slug>`, idéalement `#classement` (lot 2) ; code de démonstration `tk26` et slug du circuit Tekken 2026 (lot 3).
- `lireLien`, `SharePanel`, `ShareCard`, `textesDuPrefixe`, `FormulaireFiltres`, `metadonnees`, `adresseDisponible` inchangés.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base, de l'ORM ni de `fetch` (fausse API `node:http`) ;
  fabriques pour les données. 100 % du code modifié couvert. Ni `retry` ni attente fixe. Ne jamais modifier le code de
  production pour faire passer un test : le signaler. Toutes les commandes par `make`.
- Un test unitaire pose lui-même l'état du registre qu'il suppose (`circuits`, `tournois`, `joueurs`, `teams`) et le rend.
- Composants serveur, aucun `'use client'` nouveau. Tokens existants seuls ; BEM `p-circuits`, `p-circuit` ; mobile
  d'abord ; WCAG 2.1 AA ; FR et EN, aucun texte en dur ; plafonds de poids et signatures du § 15 inchangés.
- Aucun nom, nombre ni code de démonstration dans le code de production.

## Points de revue

1. **Mineurs** : camp `masque` sans nom, département, lien, évolution ni détail, dans le cumul, la ligue et le CSV ;
   aucun nom de classé dans le titre, la description ou l'image de partage.
2. **Liens morts** : aucun vers `/classements` (lot 13) ; aucun vers `/circuits` depuis ailleurs ; étape sans tournoi
   sans lien ; camp lié seulement si `joueurs` / `teams` sont ouverts.
3. **CSV** : octets relayés tels quels. `response.text()` retirerait le BOM et casserait les accents dans Excel.
4. **Adresse d'export sans extension** : avec `.csv`, le proxy ne réécrit pas sous `/fr` et la route sous `[langue]`
   ne serait jamais atteinte en français. `next/link` interdit sur ce lien (préchargement).
5. Étape annulée : montrée « Annulée », hors progression et cumul ; aucun calcul refait par la page.
6. Panne, circuit sans résultat et filtre sans réponse ne se confondent pas ; un lien court illisible n'emporte pas la page.
7. Six colonnes d'étapes à 375 px : le défilement reste dans le tableau, jamais sur la page.
8. Poids : `GroupTable`, `SharePanel` et le QR sur la même page ; QR rendu côté serveur.

Pour toute UI : un test de bout en bout **et** un contrôle visuel à 375, 768, 1024, 1440 et 1920 px, FR et EN.

---

### Tâche 1 : lectures et preuve des types

**Fichiers :** modifier `src/api/circuits.ts` (chemins depuis `apps/web/`) ; test `src/api/circuits.test.ts`.

**Interfaces :**
- Consomme : `api()`, types `Circuits` et `FicheCircuit` du lot 8, `schema.d.ts`.
- Produit (reprendre les noms du lot 8 s'il les a posés) :

```ts
export type CriteresCircuits = { jeu?: string; saison?: string; page?: number };
export function lireCircuits(c: CriteresCircuits, langue: Langue): Promise<{ etat: 'ok'; circuits: Circuits } | { etat: 'indisponible' }>;
export function lireFicheCircuit(slug: string, page: number | undefined, langue: Langue):
  Promise<{ etat: 'ok'; circuit: FicheCircuit } | { etat: 'introuvable' | 'supprime' | 'indisponible' }>;
export function lireExportCircuit(slug: string, langue: Langue):
  Promise<{ etat: 'ok'; corps: ArrayBuffer; disposition: string | null } | { etat: 'introuvable' | 'supprime' | 'indisponible' }>;
```

Modèle `lireSelection` : slug vérifié (`^[A-Za-z0-9_-]{1,200}$`) avant l'appel, délai 3000 ms, cause journalisée sans
requête. L'export se lit avec `parseAs: 'arrayBuffer'`.

- [ ] **Étape 1** : tests : paramètres exacts, aucun `undefined` ; 200, 404, 410, 500, corps vide, HTML, injoignable ;
  `un slug « .. » n'appelle pas l'API` ; `l'export garde les trois octets du BOM` ; preuve des types contre
  `schema.d.ts` dans les deux sens, sans `as`.
- [ ] **Étape 2** : implémenter. **Étape 3** : `make test-cible T=apps/web/src/api` et `make typecheck` verts ;
  commit `feat(web): lit les circuits et leur export`. Type non assignable : signaler le champ, sans `as`.

---

### Tâche 2 : route d'export

**Fichiers :** créer `src/app/[langue]/(site)/circuits/[slug]/export/route.ts` ; test `route.test.ts`.

**Interfaces :**
- Consomme : `lireExportCircuit`.
- Produit : `GET /circuits/<slug>/export` et `/en/circuits/<slug>/export`.

`text/csv; charset=utf-8`, `Content-Disposition` de l'API (sinon `attachment; filename="fbse-circuit-<slug>.csv"`),
`Cache-Control: no-store`, `nosniff`. Refus en texte : 404, 410, 503 (modèle `app/qr/fichier.ts`). La neutralisation
des cellules `= + - @` appartient à l'API : la route ne relit ni ne réécrit le contenu.

- [ ] **Étape 1** : tests : corps identique octet pour octet ; en-têtes ; langue `fr` et `en` transmise ; langue
  inconnue 404 ; trois refus sans corps de l'API.
- [ ] **Étape 2** : implémenter. **Étape 3** : test ciblé vert ; commit
  `feat(web): relaie l'export CSV d'un circuit`.

---

### Tâche 3 : annuaire `/circuits`

**Fichiers :** créer dans `(site)/circuits/` : `page.tsx`, `criteres.ts`, `Filtres.tsx`, `circuits.scss` et leurs
tests ; modifier `circuits.{fr,en}.ts`.

**Interfaces :**
- Consomme : `lireCircuits`, `CircuitList`, `FormulaireFiltres`, `FilterChips`, `Pagination`.
- Produit : `lireCriteres(parametres)`, `criteresAppliques(criteres, circuits)`, `parametresDe(criteres)` ; la route.

Règles : formulaire GET à deux listes, « Tous les jeux » et « Toutes les saisons » par défaut (la maquette montre un
circuit de 2025 sous « Saison 2026 ») ; « Appliquer » sans JavaScript. Seuls les critères présents dans `filtres`
donnent une puce, un `noindex` et une canonique ; `page` bornée à `fil.page`. Fil `Accueil / Circuits et ligues`,
`h1` « Circuits et ligues » / « Circuits and leagues », total. `adresse` = `localiser(langue, `/circuits/${slug}`)`.

| Cas | Rendu |
|---|---|
| panne | `noindex`, `h1`, `ErrorState` qui garde les critères |
| `base === 0` | `EmptyState` « Aucun circuit pour l'instant » / « No circuit yet », sans filtre |
| `total === 0` | filtres, puces, `EmptyState` « rien ne correspond », action vers `/circuits` |
| sinon | filtres, puces, `CircuitList`, `Pagination` |

- [ ] **Étape 1** : tests : FR et EN, critères reçus par l'API, `?jeu=zz&saison=1999&page=999` sans puce ni valeur
  reflétée, les quatre cas, liens préfixés `/en`, métadonnées (nu indexé, filtré non).
- [ ] **Étape 2** : écrire. **Étape 3** : test ciblé et `apps/web/src/i18n` verts ; commit
  `feat(web): ajoute l'annuaire des circuits`.

---

### Tâche 4 : page d'un circuit, en-tête, étapes et partage

**Fichiers :** créer `(site)/circuits/[slug]/{page.tsx,circuit.scss,page.test.tsx}` ; modifier
`circuits.{fr,en}.ts`, `partage.{fr,en}.ts`, `partage.test.ts`.

**Interfaces :**
- Consomme : `lireFicheCircuit`, `lireLien`, `SharePanel`, `ShareCard`, `StageTrack`, `Breadcrumb`, `LangNotice`.
- Produit : la route ; `partage.prefixes.c`.

`partage.prefixes.c` : « Partager le classement » / « Share the standings » ; « Scannez pour voir le classement » /
« Scan to view the standings ». `Share*` sait déjà tout faire pour un préfixe nouveau (`textesDuPrefixe`, `/qr/c/…`,
plein écran, téléchargements) : **aucun changement de composant**. Le bouton garde « Partager » (maquette : « Partager
le classement », qui est ici le titre du panneau).

En-tête : statut (« Étape 3 en direct » si une étape est `en-direct`, sinon le libellé de `statut`), « Officiel FBSE »
si `officiel` ; `h1` = `nom` ; jeu, catégorie, saison, nombre d'étapes (ou de journées), « `total` au classement » (le
contrat ne dit pas joueurs ou teams) ; règlement « PDF · `ko` Ko » si servi ; `LangNotice` et `lang` si
`langue` diffère. Fil `Accueil / Compétitions (sans lien) / Circuits / <nom>`, « Circuits » par `localiser` (même lot).

`StageTrack` : `adresse` = `localiser(langue, `/tournois/${slug}`)` ; section absente sans étape. Lien court : lu si
`lien !== null` ; illisible ou absent : ni « Partager » ni `ShareCard` (« Classement à afficher en salle »).

`dynamic = 'force-dynamic'`, lecture partagée par `cache` ; `introuvable`, `supprime` → `notFound()` ; `indisponible` →
200, `noindex`, `h1`, `ErrorState` (le 503 vient du proxy). Métadonnées : `<nom> — Circuits`, description sans aucun
nom de personne, canonique `/circuits/<slug>` (avec `page` ≥ 2), image par défaut.

- [ ] **Étape 1** : tests : `préfixe c : ses textes (fr, en)` ; en-tête officiel ou non, avec et sans règlement ;
  `étape 3 en direct` ; `une étape sans tournoi montre ville et mois, sans lien` ; `lien null ou en panne : page
  complète sans partage` ; panne ; 404 ; métadonnées ; `aucun href vers /classements`.
- [ ] **Étape 2** : écrire. **Étape 3** : test ciblé et `apps/web/src/i18n` verts ; commit
  `feat(web): ajoute la page d'un circuit et son partage`.

---

### Tâche 5 : page d'un circuit, classement, ligue et barème

**Fichiers :** modifier `(site)/circuits/[slug]/{page.tsx,circuit.scss,page.test.tsx}`, `circuits.{fr,en}.ts`.

**Interfaces :**
- Consomme : `CircuitStandings`, `Trend`, `Scale`, `GroupTable`, `Pagination`, `adresseDisponible`, tâche 2.
- Produit : la section `id="classement"`.

| Cas | Rendu |
|---|---|
| `ligue !== null` | `GroupTable` (`format="championnat"`, son propre `h2`), « après N journées », export ; ni cumul, ni évolution, ni barème du circuit (les points sont ceux du championnat), ni pagination |
| `cumul` vide, sans ligue | `h2` « Classement cumulé », « Le classement paraît après la première étape. », ni export |
| sinon | `h2`, « Après l'étape `apres` », export, `CircuitStandings`, `Pagination`, `Scale` |

`CircuitStandings` reçoit `evolution={(e) => <Trend evolution={e} langue={langue} />}` et `adresseCamp` : `joueur` →
`joueurs`, `team` → `teams` par `adresseDisponible`, sinon `undefined`. Note de `Scale` : « Les N meilleures étapes sur
M comptent » ou « Toutes les étapes comptent » (M = `progression.total`, donc sans les annulées) ; « L'étape n compte
× c » (« vaut double » si 2) pour chaque `coefficient > 1` ; « Égalité départagée par les victoires d'étape, puis la
meilleure place. » La pagination remplace « Voir les 148 joueurs classés ». « Exporter » est un `<a download>` vers
`localiser(langue, `/circuits/${slug}/export`)`, nommé « Exporter le classement (CSV) » pour un lecteur d'écran.
Deux colonnes (classement ; barème et QR) à partir de `lg`.

- [ ] **Étape 1** : tests : les trois cas ; `camp masqué : « Joueur non affiché », aucun lien ni département` (cumul et
  ligue) ; note pour N meilleures, toutes, finale double, aucun coefficient ; `?page=2` demandé à l'API, évolution
  nulle acceptée ; export préfixé `/en`.
- [ ] **Étape 2** : écrire. Si `CircuitStandings` rend déjà la ligue, ne pas la doubler. **Étape 3** : test ciblé vert ;
  commit `feat(web): montre le classement d'un circuit`.

---

### Tâche 6 : bout en bout

**Fichiers :** créer `e2e/tests/circuits.spec.ts`, `circuit.spec.ts` (modèle `selection.spec.ts`). Attendus **lus par
`request`** sur l'API ; `verifierAccessibilite`, `attendreHydratation`, `zonesTropPetites`.

- [ ] **Étape 1**, annuaire, FR et EN : 200, un `h1`, lignes dans l'ordre de l'API, progression en texte ; chaque filtre
  et leur cumul ; sans JavaScript ; débordement 0 aux cinq largeurs ; captures ; aucune erreur sur paramètres hostiles.
- [ ] **Étape 2**, circuit : le circuit Tekken 2026 (étapes finies, en cours, à venir ; finale double) ; une ligue en un
  tournoi si la démonstration en a une (sinon signaler au lot 3) ; une étape sans tournoi ;
  `/c/tk26` mène à la page ; `/qr/c/tk26` montre l'invitation et son QR se décode (`zxing`) ; export téléchargé :
  BOM, `;`, aucun pseudo de mineur ; `le mineur n'est nommé ni dans la page, ni dans la réponse, ni dans le CSV` ;
  slug inconnu 404 ; chaque lien de `main` répond 200 ; aucun vers `/classements` ; flèches lisibles sans couleur ;
  clavier ; à 375 px le tableau défile au clavier, la page non ; noms très longs : débordement 0.
- [ ] **Étape 3** : `make e2e-fixtures`, puis `make e2e ARGS="tests/circuits.spec.ts"` et
  `make e2e ARGS="tests/circuit.spec.ts"` verts ; commit `test(web): contrôle les pages des circuits`.

---

### Tâche 7 : poids et contrôle visuel

**Fichiers :** créer `poids/circuits.json` (`{ "chemin": "/circuits", "type": "standard" }`) et `poids/circuit.json`
(même type, `chemin` du circuit Tekken 2026 de la démonstration).

- [ ] **Étape 1** : `make poids` vert ; un dépassement se corrige, aucun plafond relevé ; noter les valeurs.
- [ ] **Étape 2** : relire les captures aux cinq largeurs face aux écrans 9 et 10, FR et EN. Écarts voulus à noter :
  « Toutes les saisons » par défaut, pas de « 1v1 » ni de mois de la saison, pagination, « au classement ».
- [ ] **Étape 3** : commit `chore(web): mesure le poids des pages des circuits`.

---

### Tâche 8 : vérification du lot

**Fichiers :** aucun nouveau.

- [ ] `make format`, `make lint`, `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src/api apps/web/src/i18n apps/web/src/proxy.test.ts apps/web/src/composants apps/web/src/app/[langue]/(site)/circuits"`.
- [ ] `make coverage-diff BASE=feature/circuits-classements` : 100 % du code modifié.
- [ ] `make check-generated` ; `make migrations-check` : sans objet.
- [ ] `make e2e-fixtures`, puis les deux fichiers e2e avec le jeton du superviseur ; `make poids`.
- [ ] Panne : conteneur `api` du lot arrêté puis relancé : les deux pages répondent 503 (FR et EN), « Réessayer » marche.
- [ ] Critères du § 12 (part des pages) : N meilleures étapes, finale double, étape sans tournoi, ligue ; non affichable
  absent de la page et du CSV ; flèches et tableaux accessibles ; captures 375 et 1440 px ; poids, WCAG, couverture.
- [ ] Périmètre : `make devteam-perimetre LOT=11-pages-circuits PLAN=docs/superpowers/plans/circuits-classements/11-pages-circuits.md BASE=origin/feature/circuits-classements` ;
  attendu « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
