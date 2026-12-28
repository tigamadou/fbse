# Lot 14 — Tournois des joueurs et des teams — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : livrer `c-played-tournaments` (`PlayedTournaments`), le bloc « Tournois » de `/joueurs/<slug>` et
`/teams/<slug>`, les pages paginées `/joueurs/<slug>/tournois` et `/teams/<slug>/tournois`, le nombre de tournois joués
dans les en-têtes et les tableaux, et le tri par tournois joués des deux annuaires.

**Architecture** : composants serveur sans état, pages `force-dynamic`, tout par liens (sans JavaScript). L'API décide
seule de ce qui est compté et montré (mineurs, tournois Jeunes, brouillons, annulés) : le site ne filtre rien.
`Card`, `Status`, `Table`, `DirectoryFilters`, `Pagination`, `EmptyState`, `ErrorState`, `Breadcrumb` et
`formaterEcheance` sont réemployés sans modification.

**Stack** : Next.js 16 (App Router), React 19, TypeScript, SCSS natif, Vitest (+ jsdom, Testing Library), Playwright, axe.

**Spec** : `docs/superpowers/specs/2026-12-28-4a-tournois.md`, § 6, 10, 11, 14 et 17 (« Organisation du travail » ; elle
fait autorité). Règles d'annuaire et de profil : spec 3b. Plan de la mission `tournois`, lot 14-joueurs-teams, sur 15 lots.

Critères du § 14 couverts, pour les pages de ce lot : « Les changements du § 10 sont visibles, sans lien mort » (lignes
Profil/team et Annuaires) ; participant non affichable absent ; Jeunes absent (tel que servi par l'API) ; 375 et
1440 px, aucun débordement à 768, 1024, 1920 en français et en anglais ; `make poids`, WCAG 2.1 AA, couverture 100 %.

## Exécution

- **Mission** : `tournois` · **Issue** : à compléter au lancement
- **Branche** : `feature/tournois-14-joueurs-teams` · **Base** : `feature/tournois` · **Profil** : complet
- **Dépendances** : `3-demonstration` (tournois et inscriptions de démonstration ; il a touché avant ce lot les quatre
  e2e et `poids/{joueurs,teams}.json`) et `6-api-joues` (routes `/api/v1/{joueurs,teams}/{slug}/tournois`, leurs états et
  entrées de `src/fiches/registre.ts`, champs `tournois`, `?langue=` des fiches, `tri=tournois`, schéma généré).
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne, au format
  Conventional Commits en français, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon,
  aucun commit sans demande explicite. Jamais de commit sur `develop` ni `main`, jamais de `--force`, jamais de
  `--no-verify`.

## Avancement

Statut : 🟡 en cours · Prochaine tâche : 3

- [x] **Tâche 1** Types, lectures, textes et jeux d'essai existants
- [x] **Tâche 2** `PlayedTournaments`
- [ ] **Tâche 3** Nombre de tournois joués dans les en-têtes
- [ ] **Tâche 4** Annuaires : colonne et tri
- [ ] **Tâche 5** Bloc « Tournois » des deux fiches
- [ ] **Tâche 6** Pages paginées et poids
- [ ] **Tâche 7** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours de
tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la prochaine étape.

## Fichiers du lot (exclusifs)

- `apps/web/src/app/[langue]/(site)/joueurs/**`
- `apps/web/src/app/[langue]/(site)/teams/**`
- `apps/web/src/api/annuaires*.ts`
- `apps/web/src/api/fiche-joueur*.ts`
- `apps/web/src/api/fiche-team*.ts`
- `apps/web/src/api/tournois-joues*.ts` [nouveau]
- `apps/web/src/i18n/dictionnaires/annuaires.*`
- `apps/web/src/i18n/dictionnaires/fiche-joueur.*`
- `apps/web/src/i18n/dictionnaires/fiche-team.*`
- `apps/web/src/composants/PlayerDirectory/**`
- `apps/web/src/composants/TeamDirectory/**`
- `apps/web/src/composants/ProfileHeader/**`
- `apps/web/src/composants/TeamHeader/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-player-directory/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-team-directory/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-profile-header/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-team-header/**`
- `apps/web/e2e/tests/demo/c-player-directory.spec.ts`
- `apps/web/e2e/tests/demo/c-team-directory.spec.ts`
- `apps/web/e2e/tests/demo/c-profile-header.spec.ts`
- `apps/web/e2e/tests/demo/c-team-header.spec.ts`
- `docs/composants/c-player-directory.md`
- `docs/composants/c-team-directory.md`
- `docs/composants/c-profile-header.md`
- `docs/composants/c-team-header.md`
- `apps/web/src/composants/PlayedTournaments/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-played-tournaments/**` [nouveau]
- `apps/web/e2e/tests/demo/c-played-tournaments.spec.ts` [nouveau]
- `docs/composants/c-played-tournaments.md` [nouveau]
- `apps/web/e2e/tests/joueurs.spec.ts`
- `apps/web/e2e/tests/joueur.spec.ts`
- `apps/web/e2e/tests/teams.spec.ts`
- `apps/web/e2e/tests/team.spec.ts`
- `apps/web/poids/joueurs.json`
- `apps/web/poids/joueur.json`
- `apps/web/poids/teams.json`
- `apps/web/poids/team.json`
- `apps/web/poids/joueur-tournois.json` [nouveau]
- `apps/web/poids/team-tournois.json` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-roster/page.tsx`
- `docs/superpowers/plans/tournois/14-joueurs-teams.md` (ce plan : Avancement)

## Fichiers en lecture seule

- `apps/web/src/composants/{Card,Status,Table,DirectoryFilters,FilterChips,Pagination,EmptyState,ErrorState,Breadcrumb,Echeances,Roster,HistoryTable,Demo}/**`
- `apps/web/src/api/{client,liens,images,schema.d}.ts`, `apps/web/src/{config,fiches,styles}/**`, `apps/web/src/proxy.ts`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-directory-filters/**`
- `apps/web/e2e/outils/**`, `apps/api/apps/{joueurs,teams,inscriptions,tournois}/**`, `scripts/poids-plafonds.json`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue** (jamais de modification de ces fichiers depuis ce lot).

`c-roster/page.tsx` construit un `FicheTeam` complet : la tâche 1 y ajoute `tournois`, rien d'autre. Ne pas contourner par un champ
facultatif.

## Arbitrages de la relecture croisée

Rendus le 2026-12-28 ; ils l'emportent sur le reste du plan.

- `c-roster/page.tsx` (démonstration) est à ce lot, pour le seul champ `tournois`.
- Le lot 6 laisse les trois tests de types avec un `Omit<…, 'tournois'>` : la tâche 1 rétablit l'égalité dans les deux sens.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM ; les tests de page servent l'API par un
  vrai serveur HTTP local. Ne jamais modifier le code de production pour faire passer un test. 100 % du code modifié
  couvert. Ni `retry` ni attente fixe. Toutes les commandes passent par `make`.
- SCSS natif, `@use 'abstracts' as *`, BEM, aucune valeur en dur (token manquant : signaler). Base 375 px puis `mq(md)`.
  Zones tactiles d'au moins `$tap-target`. WCAG 2.1 AA. Aucun nouveau `'use client'`.
- FR / EN : aucun texte en dur ; 30 % de longueur en plus en anglais.
- Liens vers un tournoi : uniquement `adresseDisponible('tournois', langue, slug)` (fermé jusqu'au lot 15 : texte seul).
  Liens vers les pages paginées de ce lot : `localiser(langue, …)`. Ni menu ni registre modifiés.

## Points de revue

1. **Mineurs** : un joueur non affichable répond 404 aussi sur `/joueurs/<slug>/tournois` (fr, en), sans trace de son
   pseudo dans le corps ni les métadonnées ; rien ne recalcule ni n'affiche un nombre côté site.
2. **Liens morts** : aucun `href` vers `/tournois…` tant que le registre est fermé ; « Voir tout » répond 200.
3. **Dates** : le jour écrit ne dépend pas du fuseau du serveur.
4. **Sans tournoi** : ni titre, ni section, ni conteneur vide, ni « 0 tournoi » dans l'en-tête.
5. **Adresses** : `tri` et `sens` gardés par les puces, filtres, index, vue et pagination ; une valeur inconnue de `tri`
   ou de `page` est ignorée, jamais une erreur.
6. **Tableaux** : la colonne ajoutée ne fait pas défiler le tableau à 768 px, en français et en anglais.
7. `?langue=` transmis partout : un nom de tournoi resté en français sur une page anglaise porte `lang="fr"`.

Pour toute UI : un test e2e **et** un contrôle visuel à 375, 768, 1024, 1440 et 1920 px.

---

### Tâche 1 : types, lectures, textes et jeux d'essai existants

**Fichiers :**
- Créer : `apps/web/src/api/tournois-joues.ts`, `tournois-joues.test.ts`
- Modifier : `api/{annuaires,fiche-joueur,fiche-team}.ts` et leurs tests ; les trois dictionnaires (fr, en) et leurs tests ;
  `joueurs/[slug]/page.tsx` et `teams/[slug]/page.tsx` (seulement `lire(slug, langue)`) ; les jeux d'essai des pages
  (`joueurs|teams` : `page.test.tsx`, `[slug]/page.test.tsx`), des composants (`PlayerDirectory`, `TeamDirectory`,
  `ProfileHeader`, `TeamHeader` `.test.tsx`) et des démonstrations (`c-player-directory/donnees.ts`,
  `c-team-directory/donnees.ts`, `c-profile-header/page.tsx`, `c-team-header/page.tsx`).

**Interfaces :**
- Consomme : contrat du lot 6 (§ 17).
- Produit :

```ts
// api/tournois-joues.ts
export type TournoiJoue = { slug: string; nom: string; langue: Langue; debut: string; fin: string;
  statut: 'en-cours' | 'termine'; jeux: JeuCite[]; team: TeamCitee | null };
export type TournoisJoues = { base: number; total: number; page: number; par_page: number; tournois: TournoiJoue[] };
export async function lireTournoisJoues(de: 'joueurs' | 'teams', slug: string, langue: Langue, page?: number):
  Promise<{ etat: 'ok'; joues: TournoisJoues } | { etat: 'introuvable' | 'indisponible' }>;

// FicheJoueur, FicheTeam : + tournois: { nombre: number; derniers: TournoiJoue[] }
// LigneJoueur, LigneTeam : + tournois: number
// CriteresJoueurs : + tri?: 'tournois' ; CriteresTeams : tri?: 'anciennete' | 'tournois'
export async function lireFicheJoueur(slug: string, langue: Langue);   // résultat inchangé
export async function lireFicheTeam(slug: string, langue: Langue);
```

Textes :

| Clé | fr | en |
|---|---|---|
| `fiche-joueur.blocs.tournois`, `fiche-team.blocs.tournois` | « Tournois » | « Tournaments » |
| `fiche-*.tournoisJoues(ecrit, n)` | « 1 tournoi joué », « 3 tournois joués » | « 1 tournament played », « 3 tournaments played » |
| `fiche-*.voirTout` | « Voir tout » | « View all » |
| `fiche-*.tournois.titre(nom)` | « Tournois de {nom} » | « {nom}’s tournaments » |
| `fiche-*.tournois.description(nom)` | « Les tournois joués par {nom}. » | « Tournaments played by {nom}. » |
| `fiche-*.tournois.fil` · `nomTotal(n)` · `aucun` | « Tournois » · « tournoi(s) » · « Aucun tournoi joué » | « Tournaments » · « tournament(s) » · « No tournament played » |
| `fiche-*.tournois.panne` `{indisponible, explication}` | « Tournois indisponibles » + phrase | « Tournaments unavailable » |
| `annuaires.colonnes.tournois` | « Tournois » | « Tournaments » |
| `annuaires.alignePar` | « Avec » | « With » |
| `annuaires.tri.{joueurs,teams}['tournois:asc']` | « Le moins de tournois » | « Fewest tournaments » |
| `annuaires.tri.{joueurs,teams}['tournois:desc']` | « Le plus de tournois » | « Most tournaments » |
| `fiche-*.demo.*` | noms des cas ajoutés | idem |

L'ordre des clés de tri garde le défaut en premier et `tournois:asc` avant `tournois:desc` (sans `sens`, l'API et
`DirectoryFilters` lisent « croissant »).

- [ ] **Étape 1** : tests.
  - `tournois-joues` : `demande /api/v1/joueurs/{slug}/tournois?langue=en` ; `page 2 : &page=2` ; `teams` ;
    `404 : introuvable` ; `500, coupure, plus de 3 s : indisponible` ; `slug « .. », « a/b », 201 caractères : aucun appel` ;
    `le schéma généré respecte le contrat` pour les deux routes (`lue` / `ecrite` dans les deux sens).
  - `fiche-joueur`, `fiche-team` : `demande /api/v1/…/{slug}?langue=en` ; preuve de type existante avec `tournois`.
  - `annuaires` : preuve de type avec `tournois` ; la requête porte `tri=tournois`, `sens=desc`.
  - pages de fiche : la demande attendue devient `/api/v1/joueurs/kpakpato?langue=en` (puis le lien court), idem team.
  - dictionnaires : accords à 1 et 2, mêmes clés fr/en.
- [ ] **Étape 2** : implémenter ; `FICHE` et lignes d'essai reçoivent `tournois: { nombre: 0, derniers: [] }` ou `tournois: 0`.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/api apps/web/src/i18n apps/web/src/composants apps/web/src/app"`,
  `make typecheck` ; cocher ; commit `feat(web): lit les tournois joués des joueurs et des teams`.
  Un type généré différent du contrat : **ne pas forcer**, signaler.

---

### Tâche 2 : `PlayedTournaments`

**Fichiers :**
- Créer : `composants/PlayedTournaments/{PlayedTournaments.tsx,PlayedTournaments.test.tsx,played-tournaments.scss}`,
  démonstration `c-played-tournaments/{page.tsx,page.test.tsx}`, `e2e/tests/demo/c-played-tournaments.spec.ts`,
  `docs/composants/c-played-tournaments.md`

**Interfaces :**
- Consomme : `TournoiJoue`, `Status`, `formaterEcheance`, `annuaires.alignePar`.
- Produit : `PlayedTournaments(p: { tournois: TournoiJoue[]; langue: Langue; adresse: Adresse; adresseTeam?: Adresse }): ReactNode`

`ul.c-played-tournaments`, sans titre ; une ligne par tournoi : nom (`lang` si `tournoi.langue` diffère), date ou période
(`<time>`), statut, jeux joints par « · », et « Avec [TAG] Nom » si `team`. Deux liens possibles et distincts (tournoi,
team), jamais imbriqués ni étendus à la ligne ; `next/link` avec `prefetch={false}`. Mobile empilé ; dès `md`, nom et
détails à gauche, date et statut à droite.

- [ ] **Étape 1** : tests.
  - `liste vide : ''` ; `ordre reçu gardé, aucun h1 à h6`.
  - `un jour : un <time> ; plusieurs : deux` ; `le jour écrit ne dépend pas du fuseau` (Kiritimati, Pago_Pago).
  - `statut en toutes lettres` (en cours, terminé ; fr, en) ; `plusieurs jeux joints`.
  - `adresse rendant undefined : aucun lien` ; `adresse : un lien sur le nom`.
  - `team : « Avec [CTN] … », lien seulement si adresseTeam rend une adresse` ; `team null : aucune ligne`.
  - `nom resté en français : lang="fr" sur la page en`.
  - Démo : cas `data-cas` = `complet`, `sans-liens`, `long` (nom de 120 caractères sans espace) ; non indexée.
  - e2e démo : `verifierDemo` ; liens d'au moins 44 px ; aucun débordement.
- [ ] **Étape 2** : implémenter composant, démonstration et fiche.
- [ ] **Étape 3** : `make test-cible` sur les deux dossiers, `make e2e ARGS="tests/demo/c-played-tournaments.spec.ts"`,
  captures aux cinq largeurs ; cocher ; commit `feat(web): ajoute la liste des tournois joués`.

---

### Tâche 3 : nombre de tournois joués dans les en-têtes

**Fichiers :** `composants/{ProfileHeader,TeamHeader}/**`, démonstrations `c-profile-header/` et `c-team-header/`, leurs
e2e de démonstration et fiches `docs/composants/`.

**Interfaces :** consomme `tournois.nombre`, `tournoisJoues`, `formaterNombre` ; signatures inchangées.

`ProfileHeader` : un `p.c-profile-header__tournois` dans les détails, avant « Dans la base depuis ». `TeamHeader` : un `li`
dans `__infos`, avant la date de création. `nombre === 0` : rien.

- [ ] **Étape 1** : tests : `0 : aucune mention` (HTML identique à celui d'avant) ; `1 et 1 234 : accord et format` (fr, en) ;
  `les informations, dans l'ordre` (team) mis à jour ; démos : le cas complet porte le nombre, le minimal non.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : tests verts, `make e2e` des deux démonstrations ; cocher ; commit
  `feat(web): affiche le nombre de tournois joués dans les en-têtes`.

---

### Tâche 4 : annuaires, colonne et tri

**Fichiers :**
- Modifier : `PlayerDirectory/{PlayerDirectory.tsx,*.test.tsx,*.scss}`, `TeamDirectory/{…}`, démonstrations
  `c-player-directory/` et `c-team-directory/`, leurs e2e et fiches ; `joueurs|teams/{page.tsx,criteres.ts}` et tests ;
  `e2e/tests/{joueurs,teams}.spec.ts`

**Interfaces :**
- Consomme : `LigneJoueur.tournois`, `LigneTeam.tournois`, `tri.*`.
- Produit : colonne `{ cle: 'tournois', numerique: true, triable: true, premierSens: 'desc' }`, dernière des deux tableaux.

`lireCriteres` : `tri=tournois` (teams : aussi `anciennete`), toute autre valeur écartée. `parametresDe`, joueurs : `q, jeu,
departement, team, lettre, tri, sens, vue, page`. Tri courant du tableau joueurs : `{ colonne: tri ?? 'pseudo', sens }`.
Métadonnées : `tri` suit `sens` (gardé dans la canonique d'un annuaire non filtré). La démonstration trie aussi par
tournois. La vue cartes (et le mobile) ne montre pas le nombre : `Card` n'est pas à ce lot.

Si le tableau déborde à 768 px : resserrer dans le SCSS du composant ; en dernier recours, masquer la colonne sous `lg`
(le tri reste offert par `DirectoryFilters`) et le signaler.

- [ ] **Étape 1** : tests.
  - `criteres` : `tri=tournois lu` ; `tri inconnu ou « pseudo » écarté` ; ordre de `parametresDe`.
  - composants : `colonne « Tournois », nombre formaté, 0 écrit « 0 »` ; `premier clic : tri=tournois&sens=desc` ;
    `un seul aria-sort, sur la colonne triée`.
  - pages : `?tri=tournois&sens=desc transmis à l'API` ; `quatre choix de tri (joueurs), six (teams)` ;
    `les puces, l'index et les pages gardent le tri` ; `canonique avec tri ; filtré : noindex`.
  - démos : `triée par tournois, dans les deux sens`.
  - e2e : `tri par tournois, dans les deux sens, à toute largeur` (ordre lu dans l'API, ordre de départ différent) ;
    `sans JavaScript : le lien de tri change la liste` ; `le tableau tient dans la largeur` avec `?tri=tournois`, fr et en.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : tests verts ; `make e2e-fixtures` ; `make e2e` pour `joueurs.spec.ts`, `teams.spec.ts`, les deux
  démonstrations et `tests/demo/c-directory-filters.spec.ts` (sa démonstration lit `tri.joueurs`) ; cocher ; commit
  `feat(web): trie les annuaires par tournois joués`.

---

### Tâche 5 : bloc « Tournois » des deux fiches

**Fichiers :** `joueurs/[slug]/{page.tsx,page.test.tsx,joueur.scss}`, `teams/[slug]/{page.tsx,page.test.tsx,team.scss}`,
`e2e/tests/{joueur,team}.spec.ts`, `poids/{joueur,team}.json` (inchangés sauf besoin)

**Interfaces :** consomme `PlayedTournaments`, `tournois.derniers`.

Bloc rendu seulement si `derniers.length > 0` : `section` avec `h2` « Tournois », la liste (`adresse` = `tournois`,
`adresseTeam` = `teams` sur un joueur, absent sur une team), puis « Voir tout » vers
`localiser(langue, '/{joueurs|teams}/<slug>/tournois')`, toujours présent avec le bloc, nom accessible explicite.
Joueur : un conteneur `.p-joueur__principal` (passages puis `.p-joueur__tournois`), absent si les deux le sont ; il prend la
place des passages dans la grille. Team : `.p-team__tournois` après l'historique ; la condition de `.p-team__blocs` en
tient compte.

- [ ] **Étape 1** : tests.
  - `sans tournoi : ni h2, ni section, ni « Voir tout »`.
  - combinaisons de blocs du joueur étendues à `tournois` (aucun conteneur vide) ; titres attendus dans l'ordre.
  - `avec des tournois mais sans passage ni gamertag : le bloc seul`.
  - `registre fermé : aucun href vers /tournois/` ; `ouvert : lien vers la fiche` (fr, en).
  - `« Voir tout » vers /joueurs/kpakpato/tournois et /en/…` (idem team).
  - e2e : joueur et team les plus actifs lus par `?tri=tournois&sens=desc` : bloc, au plus dix lignes, `nombre` de
    l'en-tête égal à la fiche API, aucun lien `/tournois/<slug>`, « Voir tout » répond 200 ; premier de `?tri=tournois`
    à zéro tournoi : aucun bloc ; mettre à jour `attendus`, les titres et le test « un bloc absent ne laisse aucune
    colonne vide » (retirer `.p-joueur__principal`) ; cibles tactiles incluant « Voir tout ».
- [ ] **Étape 2** : implémenter. « Voir tout » répond 200 à la fin de la tâche 6 : garder cette assertion en tâche 6.
- [ ] **Étape 3** : tests verts, `make e2e ARGS="tests/joueur.spec.ts"` puis `tests/team.spec.ts`, captures ; cocher ;
  commit `feat(web): ajoute le bloc Tournois aux profils`.

---

### Tâche 6 : pages paginées et poids

**Fichiers :**
- Créer : `joueurs/[slug]/tournois/{page.tsx,page.test.tsx,tournois.scss}`, idem sous `teams/[slug]/tournois/`,
  `poids/{joueur-tournois,team-tournois}.json`
- Modifier : `e2e/tests/{joueur,team}.spec.ts`

**Interfaces :** consomme `lireTournoisJoues`, `lireFicheJoueur`/`lireFicheTeam` (pour le nom), `PlayedTournaments`,
`Pagination`, `Breadcrumb`, `ErrorState`, `EmptyState`.

`?page=` : entier ≥ 2, sinon première page. Lectures partagées par `cache` entre métadonnées et page. « introuvable » de
l'une ou l'autre : `notFound()` ; « indisponible » : panne (`h1`, `ErrorState` qui garde `page`, `noindex`, 200). Fil
« Accueil / Joueurs|Teams / nom / Tournois » ; `h1` « Tournois de {nom} » ; liste ; pagination (`chemin` de la page).
Zéro tournoi : `EmptyState`, `noindex`. Métadonnées : canonique `/…/tournois` ou `?page=N` d'après la page **servie**,
indexable dès qu'il y a un tournoi ; image du site, jamais photo ni logo.
`poids` : `{ "chemin": "/joueurs/kpakpato/tournois", "type": "standard" }` et `/teams/cotonou-titans/tournois` (vérifier
que la démonstration leur donne des tournois ; sinon choisir un profil qui en a).

- [ ] **Étape 1** : tests (pour chaque page).
  - `deux appels : la fiche ?langue= et les tournois ?langue=&page=`.
  - `un h1 au nom, le fil, la liste dans l'ordre`.
  - `total 21, par_page 20 : liens de pages, la page 1 sans paramètre` ; `?page=abc, 1, -2 : aucune page demandée`.
  - `404 d'une des deux routes : notFound` ; `panne : noindex, « Réessayer » garde la page`.
  - `zéro tournoi : état vide et noindex` ; métadonnées `?page=999` : canonique de la page servie.
  - `registre tournois fermé : aucun lien vers /tournois/`.
  - e2e (fr, en) : 200, accessible, aucun débordement, capture ; `?page=999` montre la dernière page ;
    `sans JavaScript : tout se lit` ; joueur inconnu et chacun des `NON_AFFICHABLES` : 404, corps sans pseudo ; « Voir
    tout » de la fiche y mène.
- [ ] **Étape 2** : implémenter (ouvrir la page par `goto` dans le premier test : route compilée à la première demande).
- [ ] **Étape 3** : tests verts, e2e des deux fichiers, `make poids` ; cocher ; commit
  `feat(web): pagine les tournois d'un joueur et d'une team`.

---

### Tâche 7 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] Tests ciblés : `make test-cible T="apps/web/src/api apps/web/src/i18n apps/web/src/composants apps/web/src/app"`.
- [ ] `make coverage-diff BASE=feature/tournois` : 100 % du code modifié.
- [ ] `make check-generated` (aucun fichier généré touché) ; `make migrations-check` : sans objet.
- [ ] e2e du lot, avec le jeton e2e du superviseur : `make e2e-fixtures`, puis `tests/{joueurs,joueur,teams,team}.spec.ts`,
  les cinq `tests/demo/c-*.spec.ts` du lot, `c-directory-filters.spec.ts`, `c-roster.spec.ts`, `c-history-table.spec.ts`.
- [ ] `make poids` vert, plafonds inchangés.
- [ ] Contrôle visuel des six pages à 375, 768, 1024, 1440 et 1920 px, en français et en anglais.
- [ ] Périmètre : `make devteam-perimetre LOT=14-joueurs-teams PLAN=docs/superpowers/plans/tournois/14-joueurs-teams.md BASE=origin/feature/tournois` ;
  attendu : « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée, jamais le plan modifié pour la faire
  disparaître).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
