# Lot 13 — Pages des associations — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : livrer `c-association-directory` (`AssociationDirectory`), `c-association-header`
(`AssociationHeader`), `c-club-teams` (`ClubTeams`), l'annuaire `/associations`, la fiche `/associations/<adresse>`, et
la propriété `adresseClub` de `c-team-header`.

**Architecture** : composants serveur sans état, pages `force-dynamic` qui font un seul appel à l'API (la fiche n'a aucun
lien court). L'annuaire reprend celui des teams (`teams/page.tsx`, `teams/criteres.ts`) sans bascule de vue ni tri ; la
fiche reprend la page d'une team (`teams/[slug]/page.tsx`, `TeamHeader`). Aucune maquette n'existe pour ces deux pages.
`DirectoryFilters`, `FilterChips`, `Pagination`, `EmptyState`, `ErrorState`, `Breadcrumb`, `Button`, `Card`, `Photo` et
`vignette` sont réemployés sans modification.

**Stack** : Next.js 16 (App Router), React 19, TypeScript, SCSS natif, Vitest (+ jsdom, Testing Library), Playwright, axe.

**Spec** : `docs/superpowers/specs/2026-12-27-3c-lieux-communautes-associations.md`, § 7, 9, 10, 11, 13, 14 et 17
(« Organisation du travail » ; elle fait autorité). Règles d'annuaire : spec 3b. Plan de la mission
`lieux-communautes`, lot 13-pages-associations, sur 14 lots.

## Exécution

- **Mission** : `lieux-communautes` · **Issue** : à créer
- **Branche** : `feature/lieux-communautes-13-pages-associations` · **Base** : `feature/lieux-communautes` · **Profil** : complet
- **Dépendances** : `6-base-api` (routes `/api/v1/associations…` et `/api/v1/etats/associations…`, types générés,
  entrées de `src/fiches/registre.ts`, clé `associations` du registre des pages, `FicheTeam.club` avec `slug`,
  démonstration).
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne, au format
  Conventional Commits en français, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon,
  aucun commit sans demande explicite. Jamais de commit sur `develop` ni `main`, jamais de `--force`, jamais de
  `--no-verify`.

## Avancement

Statut : 🟡 en cours · Prochaine tâche : 5

- [x] **Tâche 1** Types, lecture de l'API et textes
- [x] **Tâche 2** `AssociationDirectory`
- [x] **Tâche 3** `AssociationHeader`
- [x] **Tâche 4** `ClubTeams`
- [ ] **Tâche 5** `TeamHeader` : `adresseClub`
- [ ] **Tâche 6** Annuaire `/associations`
- [ ] **Tâche 7** Fiche `/associations/<adresse>`
- [ ] **Tâche 8** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours de
tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la prochaine étape.

## Fichiers du lot (exclusifs)

- `apps/web/src/app/[langue]/(site)/associations/**` [nouveau]
- `apps/web/src/api/associations*.ts` [nouveau]
- `apps/web/src/i18n/dictionnaires/associations.*` [nouveau]
- `apps/web/src/i18n/dictionnaires/fiche-team.*`
- `apps/web/src/composants/TeamHeader/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-team-header/**`
- `apps/web/e2e/tests/demo/c-team-header.spec.ts`
- `docs/composants/c-team-header.md`
- `apps/web/src/composants/AssociationDirectory/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-association-directory/**` [nouveau]
- `apps/web/e2e/tests/demo/c-association-directory.spec.ts` [nouveau]
- `docs/composants/c-association-directory.md` [nouveau]
- `apps/web/src/composants/AssociationHeader/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-association-header/**` [nouveau]
- `apps/web/e2e/tests/demo/c-association-header.spec.ts` [nouveau]
- `docs/composants/c-association-header.md` [nouveau]
- `apps/web/src/composants/ClubTeams/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-club-teams/**` [nouveau]
- `apps/web/e2e/tests/demo/c-club-teams.spec.ts` [nouveau]
- `docs/composants/c-club-teams.md` [nouveau]
- `apps/web/e2e/tests/associations.spec.ts` [nouveau]
- `apps/web/e2e/tests/association.spec.ts` [nouveau]
- `apps/web/poids/associations.json` [nouveau]
- `apps/web/poids/association.json` [nouveau]
- `docs/superpowers/plans/lieux-communautes/13-pages-associations.md` (ce plan : Avancement)

## Fichiers en lecture seule

- `apps/web/src/api/{client,annuaires,fiche-team,images,schema.d}.ts`
- `apps/web/src/app/[langue]/(site)/teams/**` : modèle des deux pages ; le branchement de `adresseClub` est au lot 14
- `apps/web/src/composants/{Card,Photo,DirectoryFilters,FilterChips,Pagination,EmptyState,ErrorState,Breadcrumb,Button,Demo,PlayerDirectory,TeamDirectory}/**`
- `apps/web/src/i18n/dictionnaires/annuaires.*`
- `apps/web/src/{config,fiches,styles}/**`, `apps/web/src/proxy.ts`, `apps/web/e2e/outils/**`
- `apps/api/apps/{associations,teams}/**` : données de démonstration, à lire pour les tests
- `scripts/poids-plafonds.json`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue** (jamais de modification de ces fichiers depuis ce lot).

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM ; les tests de page servent l'API par un
  vrai serveur HTTP local (comme `teams/page.test.tsx`). Ne jamais modifier le code de production pour faire passer un
  test. 100 % du code modifié couvert. Ni `retry` ni attente fixe. Toutes les commandes passent par `make`.
- SCSS natif, `@use 'abstracts' as *`, BEM ; aucune valeur en dur (un token manquant se signale : `src/styles` n'est pas
  à ce lot). Base à 375 px puis `mq(md)`. Zones tactiles d'au moins `$tap-target`. WCAG 2.1 AA.
- Composants serveur : aucun `'use client'` dans ce lot. Tout est lisible et utilisable sans JavaScript.
- FR / EN : aucun texte en dur ; prévoir 30 % de longueur en plus en anglais.
- Le registre n'ouvre pas la page (lot 14) : les pages du lot construisent **leurs propres** adresses avec `localiser`.
  Les pages des teams, déjà ouvertes, passent par `adresseDisponible('teams', …)`. Aucun lien vers `/lieux` ni
  `/communautes`, aucune modification du menu ni du registre.
- Dépôt public : données fictives seulement, contacts en `.example`.

## Points de revue

1. **Contact sans nom de personne** : téléphone, e-mail et site sont ceux de l'association ; aucun libellé
   « responsable », aucun joueur ; les coordonnées ne sortent ni dans l'annuaire, ni dans les métadonnées.
2. **Site web en lien externe sûr** : rendu en lien seulement s'il commence par `http://` ou `https://`, avec
   `target="_blank"` et `rel="noopener noreferrer"` ; sinon rien.
3. **Aucun lien court ni QR** : ni `SharePanel`, ni appel à `/api/v1/liens`, ni adresse `/qr/`.
4. **`TeamHeader` inchangé sans `adresseClub`** : même HTML qu'avant.
5. Bloc sans donnée : ni titre orphelin, ni conteneur vide, ni séparateur orphelin.
6. Une valeur inconnue ou hostile dans l'adresse ne filtre rien et ne s'affiche pas.

Pour toute UI : un test e2e **et** un contrôle visuel à 375, 768, 1024, 1440 et 1920 px.

---

### Tâche 1 : types, lecture de l'API et textes

**Fichiers :**
- Créer : `apps/web/src/api/associations.ts`, `apps/web/src/i18n/dictionnaires/associations.{fr,en}.ts`
- Test : `apps/web/src/api/associations.test.ts`, `apps/web/src/i18n/dictionnaires/associations.test.ts`

**Interfaces :**
- Consomme : `api()` ; `JeuCite`, `TeamCitee`, `DepartementCite` de `@/api/annuaires` ; `ImageServie`.
- Produit :

```ts
export type LigneAssociation = { slug: string; nom: string; sigle: string; logo: ImageServie | null; ville: string;
  departement: DepartementCite; teams: number };
export type AnnuaireAssociations = { base: number; total: number; page: number; par_page: number; departements: number;
  associations: LigneAssociation[]; filtres: { departements: DepartementCite[]; villes: string[]; jeux: JeuCite[] } };
export type FicheAssociation = Omit<LigneAssociation, 'teams'> & { presentation: string; langue: Langue;
  telephone: string; courriel: string; site: string;
  teams: (TeamCitee & { logo: ImageServie | null; ville: string; membres: number; jeux: JeuCite[] })[] };
export type CriteresAssociations = { q?: string; departement?: string; ville?: string; jeu?: string; page?: number };

export async function lireAnnuaireAssociations(criteres: CriteresAssociations):
  Promise<{ etat: 'ok'; annuaire: AnnuaireAssociations } | { etat: 'indisponible' }>;
export async function lireFicheAssociation(slug: string, langue: Langue):
  Promise<{ etat: 'ok'; association: FicheAssociation } | { etat: 'introuvable' | 'indisponible' }>;
```

Textes (`associations.fr`, `en` typé `Traduction<typeof fr>`) :

| Clé | fr |
|---|---|
| `titre` · `affilier` | « Associations » · « Affilier mon association » |
| `description` | « Les associations d'esport affiliées à la Fédération Béninoise des Sports Électroniques. » |
| `total(nombre, n, departements, d)` | « 6 associations · 5 départements » (accords ; « · départements » omis si `d` = 0) |
| `teams(nombre, n)` · `nomTotal(n)` | « 1 team », « 2 teams » · « association(s) » |
| `recherche` · `legende` | « Nom ou sigle » · « Annuaire des associations » |
| `aucun` · `aucunPour(q)` | « Aucune association trouvée » · « … pour « q » » |
| `vide` / `panne` `{titre, explication}` | « Aucune association pour le moment » / « Annuaire indisponible » |
| `fiche.titrePage(nom)` · `fiche.description(nom)` | « {nom} — Associations » · « La page de l'association {nom} : contact et teams. » |
| `fiche.panne {titre, indisponible, explication}` | « Association » · « Page de l'association indisponible » · explication |
| `fiche.teams` · `fiche.contact` | « Teams du club » · « Contact de l'association » |
| `fiche.telephone` · `courriel` · `site` · `nouvelOnglet` | « Téléphone » · « E-mail » · « Site web » · « (nouvel onglet) » |
| `demo.{annuaire,enTete,teams}` | titres et noms de cas des trois démonstrations (tâches 2 à 4) |

Le filtre « Département », « Ville », « Jeu », les « Tous… », « Tout effacer », « résultats », « Modifiez la recherche »,
« Accueil » et « Fil d'Ariane » viennent de `annuaires.*` : ne pas les redire.

- [ ] **Étape 1** : tests, sur le modèle de `annuaires.test.ts` et `fiche-team.test.ts`.
  - `annuaire : l'adresse demandée porte les critères, la page en texte` : `{q:'a',ville:'Cotonou',page:2}` donne
    `/api/v1/associations?q=a&ville=Cotonou&page=2` ; sans critère, `/api/v1/associations`.
  - `annuaire : 500, 404 et coupure rendent « indisponible »`, la cause écrite sans la recherche saisie.
  - `fiche : demande /api/v1/associations/{slug}?langue=en`.
  - `fiche : 404 rend « introuvable », 500 et coupure « indisponible »`.
  - `fiche : un slug « .. », « a/b » ou de 201 caractères rend « introuvable » sans aucun appel` (`^[A-Za-z0-9_-]{1,200}$`).
  - Dictionnaire : `mêmes clés en fr et en en, à toute profondeur` ; accords de `total` (1/1, 6/5, 2/0) et de `teams`
    (1, 2) dans les deux langues.
- [ ] **Étape 2** : implémenter (délai `AbortSignal.timeout(3000)`, `console.error` comme `fiche-team.ts`). Si les types
  générés ne s'accordent pas à ces types, **ne pas forcer** : signaler l'écart avec le contrat du lot 6.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/api/associations.test.ts apps/web/src/i18n/dictionnaires/associations.test.ts"`,
  `make typecheck` ; cocher ; commit `feat(web): lit les associations et leurs textes`.

---

### Tâche 2 : `AssociationDirectory`

**Fichiers :**
- Créer : `composants/AssociationDirectory/{AssociationDirectory.tsx,AssociationDirectory.test.tsx,association-directory.scss}`,
  démonstration `c-association-directory/{page.tsx,page.test.tsx}`, `e2e/tests/demo/c-association-directory.spec.ts`,
  `docs/composants/c-association-directory.md`

**Interfaces :**
- Consomme : `LigneAssociation`, `Adresse`, `vignette` non requis (`Photo`), textes de la tâche 1.
- Produit : `AssociationDirectory(p: { langue: Langue; associations: LigneAssociation[]; adresse: Adresse }): ReactNode`

Rendu : `ul.c-association-directory` ; une carte `article` par association : logo (`Photo`, décoratif) ou sigle en repli
(`aria-hidden`), `h2` au nom avec un seul lien étendu à la carte, « ville · département », nombre de teams. Une colonne à
375 px, 2 dès `md`, 3 dès `lg`, 4 dès `xl` ; cartes d'une rangée de même hauteur. Le `h2` suppose le `h1` à la page.

- [ ] **Étape 1** : tests.
  - `sans association, rien` : `''`.
  - `une carte par association, dans l'ordre reçu`.
  - `un seul lien par carte, vers adresse(slug)` ; `adresse` rendant `undefined` : aucun `<a>`.
  - `logo décoratif (alt vide), sinon le sigle en repli, lui aussi décoratif` : le nom accessible du lien est le nom seul.
  - `ville · département ; 1 team, 2 teams, 1 234 formaté ; zéro team : aucune ligne` (fr, en).
  - `aucune coordonnée` : la sortie ne contient ni `tel:` ni `mailto:`.
  - Démo : trois cas `data-cas` = `complet`, `sans-lien`, `long` (nom de 120 caractères sans espace, sigle de 8, ville de
    60) ; métadonnées non indexées ; langue inconnue 404.
  - e2e démo : `verifierDemo(page, info, 'c-association-directory')` ; colonnes selon la largeur ; liens d'au moins 44 px
    (`zonesTropPetites`) ; aucun débordement.
- [ ] **Étape 2** : implémenter composant, démo et fiche.
- [ ] **Étape 3** : `make test-cible` sur les deux dossiers, `make e2e-fixtures`, puis
  `make e2e ARGS="tests/demo/c-association-directory.spec.ts"` ; relire les captures aux cinq largeurs ; cocher ;
  commit `feat(web): ajoute l'annuaire des associations (composant)`.

---

### Tâche 3 : `AssociationHeader`

**Fichiers :**
- Créer : `composants/AssociationHeader/{AssociationHeader.tsx,AssociationHeader.test.tsx,association-header.scss}`,
  démonstration `c-association-header/`, `e2e/tests/demo/c-association-header.spec.ts`,
  `docs/composants/c-association-header.md`

**Interfaces :**
- Consomme : `FicheAssociation`, `Photo`, textes `fiche.*`.
- Produit : `AssociationHeader(p: { association: FicheAssociation; langue: Langue }): ReactNode`

Mise en page reprise de `team-header.scss` (le recopier, sans l'importer ; mêmes tokens `$team-logo-size`) : `header`
pleine largeur avec son `.l-container` ; logo ou sigle décoratif ; `h1` (casse gardée), sigle à côté dès `md` ; « ville,
département » ; présentation ; liste de contact (`dl` nommée par « Contact de l'association »). Pas de zone d'actions.

Règles de contact : `tel:` avec les espaces retirés ; `mailto:` ; site affiché sans protocole ni barre finale, lien
externe selon le point de revue 2, suivi de la mention `u-sr-only` « (nouvel onglet) ». Présentation :
`lang={association.langue}` seulement si elle diffère de la langue de la page.

- [ ] **Étape 1** : tests.
  - `un seul h1 : le nom, le sigle hors du titre`.
  - `logo, ou sigle en repli, décoratifs`.
  - `ville, département`.
  - `téléphone, e-mail, site` : `href` = `tel:+22901000000`, `mailto:contact@club.example`, et pour le site
    `https://club.example/` + `target` + `rel="noopener noreferrer"`.
  - `test.each` `javascript:alert(1)`, `data:text/html,x`, `//club.example`, `ftp://x`, `''` : aucun lien ni libellé « Site web ».
  - `chaque contact absent ne laisse ni libellé ni ligne ; les trois absents : aucune liste`.
  - `présentation vide : aucun paragraphe ; anglais absent sur la page en : lang="fr"`.
  - `ni partage ni QR` : pas de `c-share`, pas de `/qr/`.
  - Démo : cas `complet`, `logo`, `minimal` (ni présentation ni contact), `long`. e2e démo : `verifierDemo` ; à 375 px,
    logo à gauche du nom et le reste dessous ; liens de contact d'au moins 44 px ; aucun débordement.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : tests verts, `make e2e ARGS="tests/demo/c-association-header.spec.ts"`, captures ; cocher ; commit
  `feat(web): ajoute l'en-tête d'une association`.

---

### Tâche 4 : `ClubTeams`

**Fichiers :**
- Créer : `composants/ClubTeams/{ClubTeams.tsx,ClubTeams.test.tsx,club-teams.scss}`, démonstration `c-club-teams/`,
  `e2e/tests/demo/c-club-teams.spec.ts`, `docs/composants/c-club-teams.md`

**Interfaces :**
- Consomme : `Card type="team"` (`niveau={3}`, `jeu` = noms joints par « · », `ville`, `membres`,
  `image={vignette(logo, '52px')}`).
- Produit : `ClubTeams(p: { teams: FicheAssociation['teams']; langue: Langue; adresse: Adresse }): ReactNode`

`ul.c-club-teams`, sans titre (il est à la page) ; une colonne, 2 dès `md`, 3 dès `lg`.

- [ ] **Étape 1** : tests.
  - `sans team, rien`.
  - `une carte par team, en h3, dans l'ordre reçu, avec tag, jeux, ville et « 8 membres »`.
  - `lien vers adresse(slug) ; undefined : aucun lien`.
  - `une team sans jeu : ni ligne vide ni séparateur orphelin`.
  - `aucun joueur` : le composant ne rend que ces champs.
  - Démo : cas `plusieurs`, `une`, `long`, `sans-lien`. e2e démo : `verifierDemo`, hauteurs égales par rangée dès 768 px,
    aucun débordement.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : tests verts, e2e de la démo, captures ; cocher ; commit `feat(web): ajoute les teams d'un club`.

---

### Tâche 5 : `TeamHeader` gagne `adresseClub`

**Fichiers :**
- Modifier : `composants/TeamHeader/{TeamHeader.tsx,team-header.scss,TeamHeader.test.tsx}`, démonstration
  `c-team-header/{page.tsx,page.test.tsx}`

**Interfaces :**
- Consomme : `FicheTeam.club: { slug; nom; sigle } | null` (livré par le lot 6).
- Produit : `TeamHeader(p: { team: FicheTeam; langue: Langue; lien: LienCourt | null; adresseClub?: Adresse })`

Seul le **nom** du club devient le lien, le libellé « Club affilié : » reste du texte : couper `t.club('\0')` autour d'un
repère, comme `t.creee` l'est déjà. `fiche-team.*` n'a donc rien à changer. Lien `.c-team-header__club`, souligné,
hauteur d'au moins `$tap-target` sans déplacer les autres informations. `next/link` non requis.

- [ ] **Étape 1** : tests.
  - `sans adresseClub : le HTML est celui d'avant` (le test « les informations, dans l'ordre » reste tel quel, aucun `<a>`
    dans `__infos`).
  - `avec adresseClub : le nom seul est un lien` : `href="/associations/club-fictif"`, texte « Club fictif », le `li` lit
    toujours « Club affilié : Club fictif » ; appelée avec `club.slug` (fr, en).
  - `adresseClub rend undefined : aucun lien`.
  - `sans club : adresseClub n'est pas appelée`.
  - Démo : le cas `complet` porte le lien (`href="#"`), `long` n'en a pas ; toujours quatre en-têtes et trois zones
    d'actions.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/composants/TeamHeader apps/web/src/app/[langue]/(demo)/demo/composants/c-team-header"`,
  `make e2e ARGS="tests/demo/c-team-header.spec.ts"` (y ajouter : dans le cas `complet`, le nom du club est un lien d'au
  moins 44 px de haut ; aucun lien de club dans `long`) ; cocher ; commit
  `feat(web): permet de lier le club d'une team à sa fiche`.
- [ ] **Étape 4** : mettre à jour `docs/composants/c-team-header.md` (« club affilié (sans lien) », signature) ; cocher ;
  commit `docs(composants): décrit le lien du club de c-team-header`. La page `/teams/[slug]` ne passe pas
  `adresseClub` : branchement au lot 14.

---

### Tâche 6 : annuaire `/associations`

**Fichiers :**
- Créer : `app/[langue]/(site)/associations/{page.tsx,criteres.ts,associations.scss,page.test.tsx,criteres.test.ts}`,
  `e2e/tests/associations.spec.ts`, `poids/associations.json`

**Interfaces :**
- Consomme : tâches 1 et 2 ; `DirectoryFilters` (sans `tris`), `FilterChips`, `Pagination`, `EmptyState`, `ErrorState`.
- Produit :

```ts
export function lireCriteres(parametres: Parametres): CriteresAssociations;
export function criteresAppliques(c: CriteresAssociations, a: AnnuaireAssociations): CriteresAssociations;
export function parametresDe(c: CriteresAssociations): Record<string, string>;   // ordre : q, departement, ville, jeu, page
```

Page calquée sur `teams/page.tsx` (`main.p-associations`, une lecture partagée par `cache` entre métadonnées et page) :
fil « Accueil / Associations » ; `h1` ; total (sans filtre : `total(base, departements)` ; filtré : « N résultats ») ;
zone `role="status"` toujours présente ; « Affilier mon association » (`Button` secondaire, taille 48, vers
`${localiser(langue, '/contact')}?objet=affiliation`), **visible dans tous les états**, vide et panne compris ; filtres
département, ville, jeu ; puces ; résultats ; pages. Adresse d'une fiche : `localiser(langue, `/associations/${slug}`)`.
Métadonnées : `indexer: false` si `q`, `departement`, `ville` ou `jeu` est appliqué ; canonique sans valeur ignorée.
`poids/associations.json` : `{ "chemin": "/associations", "type": "standard" }`.

- [ ] **Étape 1** : tests.
  - `criteres` : reprendre les cas de `teams/criteres.test.ts` (q coupé à 100 caractères et sans caractère nul ; ville de
    61 caractères écartée ; `departement`/`jeu` mal formés ; `page` `abc`, `1`, `-2` ; valeurs hors `filtres` écartées).
  - `page` :
    - `un h1, le fil, un seul appel à l'API` : `demandes` = `['/api/v1/associations']`.
    - `total « 6 associations · 5 départements »`, et « 2 résultats » filtré (fr, en).
    - `affilier mène au contact` dans les états rempli, vide, sans résultat et panne.
    - `chaque carte mène à sa fiche, même registre fermé` (`/en/associations/x` en anglais).
    - `base vide : titre et état vide, ni filtres ni pages` ; `sans résultat : message et « Tout effacer »` ;
      `panne (500) : ErrorState, meta noindex, « Réessayer » garde les filtres`.
    - `puces des filtres appliqués seulement`.
    - `métadonnées` : filtré = noindex ; `?page=2` et `?jeu=inconnu` indexables.
  - e2e (attendus lus dans `GET /api/v1/associations`, comme `teams.spec.ts`) :
    - `/associations et /en : 200, totaux de l'API, accessible, sans débordement, capture`.
    - `recherche par nom et par sigle` ; `chaque filtre seul puis sa puce` ; `filtres cumulés, « Tout effacer »`.
    - `pagination et page hors bornes` : une seule page avec la démonstration ; vérifier `?page=999` = première page et
      l'absence de lien de page suivante ; le découpage par 12 est prouvé en test de page (`total: 13`).
    - `?q=zzzz` (fr, en) : message, accessible, lien qui efface.
    - `valeurs hostiles : 200, aucune erreur console, aucun filtre`.
    - `l'association non publiée n'est ni listée ni comptée`.
    - `affilier : /contact?objet=affiliation, objet préchoisi`.
    - `aucun lien du menu ni du pied vers /associations`.
    - `sans JavaScript` : recherche, filtre par « Appliquer », puce, carte jusqu'à la fiche.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : tests verts, `make e2e-fixtures`, `make e2e ARGS="tests/associations.spec.ts"`, captures aux cinq
  largeurs (fr et en) ; cocher ; commit `feat(web): livre l'annuaire des associations`.

---

### Tâche 7 : fiche `/associations/<adresse>`

**Fichiers :**
- Créer : `app/[langue]/(site)/associations/[slug]/{page.tsx,page.test.tsx,association.scss}`,
  `e2e/tests/association.spec.ts`, `poids/association.json`

**Interfaces :**
- Consomme : tâches 1, 3 et 4.
- Produit : la page `main.p-association`.

Calquée sur `teams/[slug]/page.tsx` sans `lireLien` : `lire = cache(lireFicheAssociation)` ; « introuvable » →
`notFound()` ; « indisponible » → bloc de panne (`h1`, `ErrorState`, `noindex`, réponse 200). Sinon fil « Accueil /
Associations / nom » (« Associations » → `localiser(langue, '/associations')`), `AssociationHeader`, et, seulement si
`teams.length > 0`, une `section` avec `h2` « Teams du club » et `ClubTeams`
(`adresse={(s) => adresseDisponible('teams', langue, s)}`). Métadonnées : titre, description sans coordonnées,
`partage: { image: null, description: nom, langueContenu: langue }`.
`poids/association.json` : `{ "chemin": "/associations/cotonou-esports-club", "type": "standard" }`.

- [ ] **Étape 1** : tests.
  - page : `un seul appel, /api/v1/associations/{slug}?langue=en, jamais /liens/` ; `fil et un seul h1` ;
    `avec teams : un h2 et les cartes liées à /teams/…` ; `sans team : ni section, ni h2` ;
    `teams fermées au registre : aucun lien` ; `404 : notFound dans la page et les métadonnées` ;
    `panne (fr, en) : titre de panne, noindex` ; `les métadonnées ne contiennent ni téléphone ni e-mail ni site`.
  - e2e (démonstration : `cotonou-esports-club` a deux teams ; `natitingou-mobile-league` n’en a aucune, ni contact, ni site,
    ni anglais ; le slug non publié est ajouté par le lot 6 : le lire dans `apps/api/apps/associations/demo.py`) :
    - `fiche complète, fr et en : en-tête, contact, « Teams du club », accessible, sans débordement, capture`.
    - `sans team : aucun bloc ni titre, aucun conteneur vide`.
    - `adresse inconnue et association non publiée : 404`.
    - `une carte mène à la page de la team` ; cette page cite le club sans lien (branchement au lot 14).
    - `aucun partage, aucun /qr/`.
    - `noms de 120 caractères, avec et sans espace, e-mail et site très longs : aucun débordement` (remplacement de
      `textContent`, comme `team.spec.ts`).
    - `sans JavaScript : tout se lit, contacts et teams sont des liens`.
    - `/associations/natitingou-mobile-league` et `/en/…` : aucune liste de contact, présentation en `lang="fr"` sur la page anglaise.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : tests verts, `make e2e ARGS="tests/association.spec.ts"`, captures aux cinq largeurs ; cocher ;
  commit `feat(web): livre la fiche d'une association`.

---

### Tâche 8 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] Tests ciblés : `make test-cible T="apps/web/src/api apps/web/src/i18n apps/web/src/composants apps/web/src/app"`.
- [ ] `make coverage-diff BASE=feature/lieux-communautes` : 100 % du code modifié.
- [ ] `make check-generated` (aucun fichier généré touché) ; `make migrations-check` : sans objet.
- [ ] e2e du lot, avec le jeton e2e du superviseur : `make e2e-fixtures`, puis `make e2e` pour
  `tests/associations.spec.ts`, `tests/association.spec.ts`, les trois `tests/demo/c-*.spec.ts` du lot,
  `tests/demo/c-team-header.spec.ts`, `tests/team.spec.ts` et `tests/teams.spec.ts`.
- [ ] `make poids` vert, plafonds inchangés.
- [ ] Contrôle visuel des deux pages à 375, 768, 1024, 1440 et 1920 px, en français et en anglais.
- [ ] Périmètre : `make devteam-perimetre LOT=13-pages-associations PLAN=docs/superpowers/plans/lieux-communautes/13-pages-associations.md BASE=origin/feature/lieux-communautes` ;
  attendu : « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée, jamais le plan modifié pour la faire
  disparaître).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
