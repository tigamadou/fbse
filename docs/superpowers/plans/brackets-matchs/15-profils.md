# Lot 15 — Profils des joueurs et des teams — Plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche, tests d'abord, cases `- [ ]`.

**Objectif** : profil d'un joueur avec bande de chiffres et onglets Palmarès, Tournois, Matchs, Teams à leur adresse ;
palmarès, prochains matchs et derniers résultats d'une team ; titres, podiums et tri par palmarès aux annuaires (16a).

**Architecture** : composants serveur, pages `force-dynamic`, tout par liens. L’API seule décide de ce
qui est compté et montré. `Tabs`, `Pagination`, `Breadcrumb`, `EmptyState`, `ErrorState`, `MatchList`,
`PlayedTournaments` et `HistoryTable` inchangés.

**Spec** : `docs/superpowers/specs/2026-12-28-4b-brackets-matchs.md`, § 7, 9, 10, 13, 16 (« Organisation du travail » ;
elle fait autorité). Mission `brackets-matchs`, lot 15-profils, sur 16 lots.

Critères du § 13 : vainqueur lisible sans couleur ; camp non affichable nulle part ; blocs du § 9 sans trou ; 375 et
1440 px ; `make poids`, WCAG 2.1 AA, couverture 100 %.

## Exécution

- **Mission** : `brackets-matchs` · **Issue** : à compléter au lancement
- **Branche** : `feature/brackets-matchs-15-profils` · **Base** : `feature/brackets-matchs` · **Profil** : complet
- **Dépendances** (à fusionner avant) : `3-demonstration`, `6-api-profils`, `7-bracket-composants`, `9-match-composants`.
- `make` dans le worktree du lot. Un commit par tâche, d’une ligne (Conventional Commits en français, sans numéro
  d’issue ni trailer, **jamais de co-auteur IA**) ; jamais sur `develop` ni `main`, ni `--force`, ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Types, lectures, textes et jeux d'essai
- [ ] **Tâche 2** `StatStrip` et `ProfileResults`
- [ ] **Tâche 3** Page de base du profil joueur et onglets
- [ ] **Tâche 4** Onglets à leur adresse
- [ ] **Tâche 5** Page d'une team et ses pages paginées
- [ ] **Tâche 6** Annuaires : titres, podiums, tri par palmarès
- [ ] **Tâche 7** Vérification du lot

La tâche 6 ne dépend que des types d'annuaire de la tâche 1, pas des tâches 2 à 5 : lot à scinder, ou à garder pour la fin.

> Reprise : (vide)

Cocher **seulement après tests verts** (⬜ à faire · 🟡 en cours · ✅ terminé). Interruption : noter sous `> Reprise :`
l'étape, les fichiers touchés et la suite.

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Lot gardé entier : les deux moitiés partagent types, textes et tests. L'ordre des tâches reste libre après la première.
- Ce lot attend aussi le 7 (`nomTour`). L'entrée `/joueurs/<slug>/teams` du registre est au lot 6.
- `Card` et `c-roster/page.tsx` (démonstration) sont à ce lot, pour les titres et les champs ajoutés.

## Fichiers du lot (exclusifs)

- `apps/web/src/app/[langue]/(site)/joueurs/**`
- `apps/web/src/app/[langue]/(site)/teams/**`
- `apps/web/src/api/annuaires*.ts`
- `apps/web/src/api/fiche-joueur*.ts`
- `apps/web/src/api/fiche-team*.ts`
- `apps/web/src/api/tournois-joues*.ts`
- `apps/web/src/api/palmares*.ts` [nouveau]
- `apps/web/src/composants/PlayerDirectory/**`
- `apps/web/src/composants/TeamDirectory/**`
- `apps/web/src/composants/ProfileHeader/**`
- `apps/web/src/composants/TeamHeader/**`
- `apps/web/src/composants/PlayedTournaments/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-player-directory/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-team-directory/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-profile-header/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-team-header/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-played-tournaments/**`
- `apps/web/e2e/tests/demo/c-player-directory.spec.ts`
- `apps/web/e2e/tests/demo/c-team-directory.spec.ts`
- `apps/web/e2e/tests/demo/c-profile-header.spec.ts`
- `apps/web/e2e/tests/demo/c-team-header.spec.ts`
- `apps/web/e2e/tests/demo/c-played-tournaments.spec.ts`
- `docs/composants/c-player-directory.md`
- `docs/composants/c-team-directory.md`
- `docs/composants/c-profile-header.md`
- `docs/composants/c-team-header.md`
- `docs/composants/c-played-tournaments.md`
- `apps/web/src/composants/StatStrip/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-stat-strip/**` [nouveau]
- `apps/web/e2e/tests/demo/c-stat-strip.spec.ts` [nouveau]
- `docs/composants/c-stat-strip.md` [nouveau]
- `apps/web/src/composants/ProfileResults/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-profile-results/**` [nouveau]
- `apps/web/e2e/tests/demo/c-profile-results.spec.ts` [nouveau]
- `docs/composants/c-profile-results.md` [nouveau]
- `apps/web/src/i18n/dictionnaires/annuaires.*`
- `apps/web/src/i18n/dictionnaires/fiche-joueur.*`
- `apps/web/src/i18n/dictionnaires/fiche-team.*`
- `apps/web/e2e/tests/joueurs.spec.ts`
- `apps/web/e2e/tests/joueur.spec.ts`
- `apps/web/e2e/tests/teams.spec.ts`
- `apps/web/e2e/tests/team.spec.ts`
- `apps/web/poids/joueurs*.json`
- `apps/web/poids/teams*.json`
- `apps/web/poids/joueur*.json`
- `apps/web/poids/team*.json`
- `docs/superpowers/plans/brackets-matchs/15-profils.md` (ce plan : Avancement)
- `apps/web/src/composants/Card/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-card/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-roster/page.tsx`
- `apps/web/e2e/tests/demo/c-card.spec.ts`
- `docs/composants/c-card.md`

## Fichiers en lecture seule

- `apps/web/src/composants/{Card,Tabs,Table,Pagination,EmptyState,ErrorState,Breadcrumb,DirectoryFilters,HistoryTable,Roster,Palmares,StatTile,Demo}/**`
- Composants et `apps/web/src/api/{bracket*,matchs*}.ts` des lots 7 et 9 ; `apps/web/src/api/schema.d.ts`
- `apps/web/src/{fiches,config,styles}/**`, `apps/web/src/proxy.ts`, `apps/web/e2e/outils/**`, `apps/api/**`,
  `scripts/poids-plafonds.json`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## À vérifier au lancement

- `FicheJoueur`, `FicheTeam` : `bilan {titres, podiums, matchs, victoires}`, `palmares` (dix) ; `FicheTeam` :
  `prochains`, `derniers` (cinq) (lot 6).
- `LigneJoueur`, `LigneTeam` : `titres`, `podiums` ; `?tri=palmares` (lot 6).
- `tri=palmares&sens=desc` = meilleur d'abord ; ex æquo par pseudo ou nom (lot 6).
- `GET /api/v1/{joueurs,teams}/{slug}/{matchs,palmares}?page=&langue=` par 20 ; champs de `Page` (lot 6).
- `fiches/registre.ts` : `/{joueurs,teams}/<slug>/{matchs,palmares}` (lot 6).
- `fiches/registre.ts` : `^/joueurs/([^/]+)/teams$` vers `/api/v1/etats/joueurs/<slug>` (aucune route d'API nouvelle).
  **Aucun lot ne la prévoit** : à ajouter au lot 6 avec son test `proxy` ; absente, s'arrêter avant la tâche 4.
- `MatchList({ lignes: { match; tour; tournoi?; adresse? }[]; langue })` (lot 9).
- `nomTour(match, langue)` dans `api/bracket-tours.ts` (lot 7) ; `MatchServi` de `api/matchs.ts` égal au schéma.
- `lireTournoisJoues`, `PlayedTournaments`, pages `/{joueurs,teams}/<slug>/tournois` (4a, lot 14).
- Démonstration (lot 3) : `kpakpato` et `cotonou-titans` ont podiums et matchs ; un profil sans rien ; un mineur sur un
  podium ; un prochain match de team.

## Décisions

1. **Page de base** `/joueurs/<slug>` : en-tête, bande, onglets, contenu du premier onglet non vide parmi Palmarès (dix,
   « Voir tout » vers `/palmares`), Tournois (derniers, « Voir tout »), Teams ; gamertags et partage à côté. Rien des
   trois : ni onglets ni contenu. L'onglet Palmarès mène à la page de base.
2. Un onglet n'existe que s'il a un contenu (`palmares`, `tournois.nombre`, `bilan.matchs`, `passages`). Compteurs sur
   Tournois et Teams (distinctes) seulement : les autres totaux ne sont pas servis.
3. Une adresse d'onglet vide répond 200 avec `EmptyState` et `noindex`.
4. La team n'a pas d'onglets : blocs sur sa page, « Voir tout » vers ses pages paginées.
5. Le nombre de tournois quitte les en-têtes (4a) : la bande le porte.
6. **Aucun lien vers une fiche match** (« aucun lien avant le lot 16 » ; la page vient du lot 13) : `adresseMatch` rend
   `undefined`, le lot 16 la branche. Tournois : `adresseDisponible('tournois', …)`.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM ; l'API des tests de page est un vrai
  serveur HTTP local. Ne jamais modifier le code de production pour faire passer un test. 100 % du code modifié couvert.
  Ni `retry` ni attente fixe. Commandes par `make`.
- SCSS natif, BEM, tokens seuls (manquant : signaler), mobile d'abord, cibles `$tap-target`, WCAG 2.1 AA, pas de nouveau
  `'use client'`, aucun texte en dur.

## Points de revue

1. **Mineurs** : joueur non affichable en 404 sur ses cinq adresses, sans pseudo dans le corps ni les métadonnées ;
   adversaire masqué écrit « Joueur non affiché », sans lien, team non montrée comprise. Le palmarès d'un joueur ne cite aucune
   team ; aucune page ne dit qu'il a été aligné.
2. **Places** : `de < a` s'écrit « 3e–4e » ; un 1–2 partagé (double forfait) ne dit pas « Vainqueur ».
3. **Liens morts** : aucun `href` de match ; chaque onglet et « Voir tout » répond 200.
4. **Vides** : ni titre, section, conteneur ni bande de zéros ; `victoires: null` sans tuile, `0` écrit.
5. **Dates** indépendantes du fuseau du serveur ; `horaire` à l'heure du Bénin.
6. `?langue=` partout ; nom de tournoi non traduit avec `lang="fr"`.
7. **Tableaux** : aucun défilement à 768 px, fr et en, pour chaque tri.

Toute UI : e2e **et** contrôle visuel à 375, 768, 1024, 1440 et 1920 px.

---

### Tâche 1 : types, lectures, textes et jeux d'essai

**Fichiers :** créer `api/palmares{,.test}.ts` ; modifier `api/{annuaires,fiche-joueur,fiche-team}.ts`, les trois
dictionnaires, leurs tests, et les jeux d'essai (pages, composants, démonstrations du lot) des `Fiche*` et `Ligne*`.

**Interfaces :** consomme le lot 6 et `MatchServi`. Produit :

```ts
// api/palmares.ts : LignePalmares, LigneMatch, PalmaresProfil, MatchsProfil (formes du § 16)
lirePalmares(de: 'joueurs' | 'teams', slug: string, langue: Langue, page?: number):
  Promise<{ etat: 'ok'; palmares: PalmaresProfil } | { etat: 'introuvable' | 'indisponible' }>
lireMatchsProfil(de, slug, langue, page?): Promise<{ etat: 'ok'; matchs: MatchsProfil } | { etat: 'introuvable' | 'indisponible' }>
ecrirePlace(de: number, a: number, langue: Langue): string          // « 1er », « 3e–4e » ; « 1st », « 3rd–4th »
lignesDeMatchs(lignes: LigneMatch[], langue: Langue)               // les `lignes` de MatchList
adresseMatch: (slug: string, numero: number) => string | undefined // undefined jusqu'au lot 16
// CriteresJoueurs.tri et CriteresTeams.tri : + 'palmares'
```

`lignesDeMatchs` : `tour` = `nomTour(match, langue)` ; `tournoi` = `horaire` sinon `jour`, « · », nom du tournoi.

Textes fr / en (`fiche-joueur`, `fiche-team`) : onglets « Palmarès, Tournois, Matchs, Teams » / « Results, Tournaments,
Matches, Teams » ; « tournois joués, podiums, matchs joués, de victoires » / « tournaments played, podiums, matches
played, win rate » (accordés) ; « Vainqueur, Finaliste, Troisième » / « Winner, Runner-up, Third » ; « Avec » ; titres et
descriptions des pages ; « Aucun podium », « Aucun match », « Aucune team » ; « Prochains matchs », « Résultats
récents » ; « Voir tout » à nom accessible propre. `annuaires` : « Titres », « Podiums » / « Titles », « Podiums » ;
`palmares:asc` « Palmarès : du plus faible », `palmares:desc` « Palmarès : du meilleur ».

- [ ] **Étape 1** : tests.
  - `demande /api/v1/joueurs/{slug}/palmares?langue=en` ; `&page=2` ; `teams`, `matchs` ; `404 : introuvable` ;
    `500, coupure, 3 s : indisponible` ; `slug « .. », « a/b », 201 caractères : aucun appel` ;
    `le schéma généré respecte le contrat` (deux sens).
  - `ecrirePlace` : `1-1, 3-4, 1-2, 11-11, 21-24`, fr et en.
  - `lignesDeMatchs : aucune adresse` ; `jour identique sous Kiritimati et Pago_Pago`.
  - preuves de type sans `Omit` ; `tri=palmares&sens=desc` transmis ; dictionnaires : mêmes clés, accords à 0, 1, 2.
- [ ] **Étape 2** : coder.
- [ ] **Étape 3** : `make test-cible T="apps/web/src"`, `make typecheck` ; commit
  `feat(web): lit le palmarès et les matchs des profils`.

---

### Tâche 2 : `StatStrip` et `ProfileResults`

**Fichiers :** créer les deux composants avec démonstrations, e2e et fiches ; retirer le nombre de tournois de
`ProfileHeader` et `TeamHeader` (tests, démonstrations, fiches).

**Interfaces :**

```ts
StatStrip(p: { chiffres: { valeur: string; libelle: string }[] }): ReactNode          // vide : null ; dl
ProfileResults(p: { lignes: LignePalmares[]; langue: Langue; adresse: Adresse; adresseTeam?: Adresse;
  disposition?: 'grille' | 'liste' }): ReactNode                                      // vide : null ; ul, sans titre
```

`c-stat-strip` : valeurs déjà formatées ; 2 colonnes à 375 px, une rangée dès `md`. `c-profile-results` : pastille
`aria-hidden` (liseré métal seulement si `de === a ≤ 3`, jamais d'aplat), place en toutes lettres, tournoi, jeu, `<time>`
de `fin`, team ; `grille` : cartes, 3 colonnes dès `lg` (3a) ; `liste` : lignes (3b, 17a). Liens tournoi et team
distincts, `prefetch={false}`.

- [ ] **Étape 1** : tests.
  - `vide : ''` (les deux) ; `chaque libellé lié à sa valeur`.
  - `1-1 : « Vainqueur », or` ; `3-4 : « 3e–4e », sans métal` ; `1-2 : « 1er–2e », jamais « Vainqueur »` ;
    `adresse undefined : aucun lien` ; `team null : rien` ; `jour indépendant du fuseau` ; `lang="fr"`.
  - en-têtes : `aucune mention des tournois` ; démos `complet`, `partage`, `long` (120 caractères), sans débordement.
- [ ] **Étape 2** : coder.
- [ ] **Étape 3** : tests verts, e2e des quatre démonstrations ; commit
  `feat(web): ajoute la bande de chiffres et le palmarès des profils`.

---

### Tâche 3 : page de base du profil joueur

**Fichiers :** créer `joueurs/[slug]/_profil/{Profil.tsx,onglets.ts}` et tests ; modifier
`joueurs/[slug]/{page.tsx,page.test.tsx,joueur.scss}`, `e2e/tests/joueur.spec.ts`.

**Interfaces :**

```ts
type Cle = 'palmares' | 'tournois' | 'matchs' | 'teams';
ongletsDe(joueur, langue): OngletLien[]                       // décision 2, dans cet ordre
premierOnglet(joueur): 'palmares' | 'tournois' | 'teams' | null
chiffresDe(joueur, langue): { valeur: string; libelle: string }[]
Profil(p: { joueur; langue; lien; courant: Cle | null; fil; cote?: ReactNode; children })
```

`Profil` : fil, `ProfileHeader`, `StatStrip`, `Tabs`, contenu, colonne de côté. `chiffresDe` : vide si
`tournois.nombre` et `bilan.matchs` sont nuls ; sinon tournois, podiums, matchs (zéro écrit), puis le pourcentage
(`Intl`, style `percent`) si `victoires !== null`. Le `h2` qui répète l'onglet courant est `u-sr-only`.

- [ ] **Étape 1** : tests.
  - chaque combinaison vide/plein ; adresses fr et `/en/…` ; compteurs.
  - `tout à zéro : []` ; `victoires null : trois tuiles` ; `0 % écrit`.
  - page : `palmarès, onglet courant, « Voir tout » vers /joueurs/kpakpato/palmares` ; `sans palmarès : Tournois
    courant` ; `teams seules` ; `rien : ni nav, ni bande, ni section`.
  - e2e : bande égale à la fiche API ; aucune colonne vide ; noms de 80 caractères ; onglets à 375 px, au clavier, sans
    JavaScript.
- [ ] **Étape 2** : coder.
- [ ] **Étape 3** : tests verts, e2e `joueur.spec.ts`, captures contre 3a et 3b ; commit
  `feat(web): réorganise le profil d'un joueur en onglets`.

---

### Tâche 4 : onglets à leur adresse

**Fichiers :** créer `joueurs/[slug]/{palmares,matchs,teams}/{page.tsx,page.test.tsx}`,
`poids/joueur-{palmares,matchs,teams}.json` ; modifier `joueurs/[slug]/tournois/*`, `e2e/tests/joueur.spec.ts`.

**Interfaces :** consomme `Profil`, les lectures, `MatchList`, `HistoryTable`, `Pagination`.

Chaque page lit la fiche et sa liste (`cache`, partagé avec les métadonnées) : « introuvable » de l'une → `notFound()` ;
« indisponible » → panne (`ErrorState` gardant `page`, `noindex`). Le `h1` est le pseudo ; « Tournois de {nom} » devient
titre de métadonnées et `h2`. `?page=` : entier ≥ 2, sinon première. Canonique d'après la page **servie** ; image du
site. Fil « Accueil / Joueurs / pseudo / onglet ». `/teams` : `HistoryTable de="joueur"`, sans pagination.

- [ ] **Étape 1** : tests (par page).
  - `deux appels, ?langue= et page` ; `un h1, onglet courant` ; `ordre reçu`.
  - `21 : pagination, page 1 sans paramètre` ; `?page=abc, -2 ignorées`.
  - `404 : notFound` ; `panne et vide : noindex`.
  - matchs : `aucun href vers /matchs/` ; `camp masqué : « Joueur non affiché », sans lien`.
  - e2e (fr, en) : 200, accessible, sans débordement, capture, sans JavaScript ; chaque `NON_AFFICHABLES` et un
    inconnu : 404 sur les quatre adresses, corps sans pseudo ; son pseudo absent des pages de ses adversaires.
- [ ] **Étape 2** : implémenter (ouvrir chaque route par `goto` dans le premier test).
- [ ] **Étape 3** : tests verts, e2e, `make poids` ; commit `feat(web): donne son adresse à chaque onglet du profil`.

---

### Tâche 5 : page d'une team

**Fichiers :** modifier `teams/[slug]/{page.tsx,page.test.tsx,team.scss}`, `e2e/tests/team.spec.ts` ; créer
`teams/[slug]/{palmares,matchs}/{page.tsx,page.test.tsx}`, `poids/team-{palmares,matchs}.json`.

**Interfaces :** consomme `StatStrip`, `ProfileResults`, `MatchList`, `lignesDeMatchs`, les lectures.

Bande sous `TeamHeader`, règle du joueur. Sous l'effectif, deux colonnes dès `lg` (17a) : historique puis tournois ;
palmarès (`liste`), prochains matchs, résultats récents, chacun sous un `h2`. « Voir tout » : palmarès vers `/palmares` ;
un seul pour les matchs, sous le dernier bloc présent, vers `/matchs`. Une colonne vide ne laisse aucun nœud. Pages
paginées : règles de la tâche 4, `h1` « Palmarès de {nom} » ou « Matchs de {nom} », sans en-tête de team.

- [ ] **Étape 1** : tests.
  - `chaque combinaison de blocs : titres dans l'ordre, aucun conteneur vide`.
  - `aucun joueur sur une ligne de palmarès` ; `aucun href de match` ; les cas paginés de la tâche 4.
  - e2e : `cotonou-titans`, bande égale à l'API, dix podiums et cinq matchs au plus ; team sans rien : ni bande ni
    bloc ; fr et en accessibles, sans débordement ; inconnue : 404.
- [ ] **Étape 2** : coder.
- [ ] **Étape 3** : tests verts, e2e, `make poids`, captures contre 17a et 17b ; commit
  `feat(web): montre le palmarès et les matchs d'une team`.

---

### Tâche 6 : annuaires

**Fichiers :** `composants/{PlayerDirectory,TeamDirectory}/**`, démonstrations, e2e, fiches ;
`joueurs|teams/{page.tsx,criteres.ts,*.scss}` et tests ; `e2e/tests/{joueurs,teams}.spec.ts`.

Après « Tournois » : `{ cle: 'palmares', titre: titres, numerique, triable, premierSens: 'desc' }` puis
`{ cle: 'podiums', numerique }` (une seule clé de tri). `lireCriteres` accepte `tri=palmares` ; défaut inchangé. Carte
team : passer `podiums` à `Card` (propriété existante ; elle n'a pas de `titres`).

**À 768 px** : la racine reçoit `c-*-directory--tri-<colonne>`. Sous `lg`, masquer « Podiums » et l'une de « Tournois »
ou « Titres » : « Tournois » reste si `tri=tournois`, « Titres » sinon (`nth-last-child`, commenté). Même nombre de
colonnes qu'en 4a, colonne triée visible.

- [ ] **Étape 1** : tests.
  - `tri=palmares lu` ; valeur inconnue écartée ; ordre des paramètres.
  - `ordre des colonnes` (protège les sélecteurs) ; `0 écrit` ; `premier clic : tri=palmares&sens=desc` ; `un seul
    aria-sort` ; `classe de tri`.
  - pages : deux choix de tri de plus ; puces, index, pagination et canonique gardent le tri.
  - e2e : palmarès dans les deux sens (ordre lu dans l'API, différent du départ) ; sans JavaScript ; à 768 px, `tri`
    absent, `tournois`, `palmares`, fr et en : `scrollWidth <= clientWidth` sur `.c-table` et la page, colonne triée
    visible ; dès 1024 px, toutes les colonnes.
- [ ] **Étape 2** : implémenter. S'il reste un débordement : masquer « Effectif » ou « Jeux » sous `lg`, et le signaler.
- [ ] **Étape 3** : tests verts, e2e `joueurs`, `teams`, les deux démonstrations, `c-directory-filters.spec.ts` ;
  `make poids` ; commit `feat(web): classe les annuaires par palmarès`.

---

### Tâche 7 : vérification du lot

**Fichiers :** aucun nouveau.

- [ ] `make lint`, `make typecheck`, `make test-cible T="apps/web/src"` verts.
- [ ] `make coverage-diff BASE=feature/brackets-matchs` : 100 %.
- [ ] `make check-generated` ; `make migrations-check` : sans objet.
- [ ] `make e2e-fixtures`, puis avec le jeton e2e : les quatre e2e du lot, ses démonstrations,
  `c-directory-filters`, `c-roster`, `c-history-table`.
- [ ] `make poids` vert, plafonds inchangés.
- [ ] Contrôle visuel de toutes les pages aux cinq largeurs, fr et en.
- [ ] `make devteam-perimetre LOT=15-profils PLAN=docs/superpowers/plans/brackets-matchs/15-profils.md BASE=origin/feature/brackets-matchs` :
  « Périmètre OK » (un hors périmètre est corrigé ou signalé, jamais le plan modifié).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, commits, résultats, points à signaler.
