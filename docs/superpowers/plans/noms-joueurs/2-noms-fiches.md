# Lot 2 — Nom sur le profil, l'annuaire et les teams — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : afficher le nom des joueurs aux places du § 6 (en-tête du profil, annuaire en tableau et en cartes, effectif
et historique d'une team), passer la recherche à « Pseudo ou nom », nommer le joueur dans la description de son profil et
prouver le tout sur les vraies pages.

**Architecture** : le site affiche `nom: string | null` tel que l'API le sert ; il ne calcule, ne filtre et ne décide rien.
`null` (absent ou retenu) ne laisse aucun nœud. Le pseudo reste seul le titre et le texte du lien ; le nom est un élément
frère, précédé d'une espace dans le balisage pour ne pas se coller au pseudo. Tout reste composant serveur.

**Stack** : Next.js 16 (App Router), React 19, TypeScript, SCSS natif, Vitest (+ Testing Library), Playwright, axe.

**Spec** : `docs/superpowers/specs/2026-12-26-3b-bis-noms-joueurs.md` (§ 14 « Organisation du travail » ; elle fait
autorité). Maquettes : écrans 3a et 3b (`design/screens/L3-base/Profil Joueur.jpg`, `design/source/Profil Joueur.dc.html`).
Plan de la mission `noms-joueurs`, lot 2 sur 4.

## Exécution

- **Mission** : `noms-joueurs` · **Issue** : à compléter à la création
- **Branche** : `feature/noms-joueurs-2-noms-fiches` · **Base** : `feature/noms-joueurs` · **Profil** : complet
- **Dépendances** : `1-noms-api`, fusionné dans la base (champ `nom` de l'API, schéma généré, données de démonstration).
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne, au format
  Conventional Commits en français, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon,
  aucun commit sans demande explicite. Jamais de commit sur `develop` ni `main`, jamais de `--force`, jamais de
  `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [x] **Tâche 1** Types `nom` et jeux d'essai · `feature/noms-joueurs-2-noms-fiches`
- [x] **Tâche 2** `Card` : nom sous le pseudo
- [x] **Tâche 3** Annuaire : tableau, cartes, libellé de la recherche
- [x] **Tâche 4** Profil : en-tête et description
- [x] **Tâche 5** Team : effectif et historique
- [ ] **Tâche 6** Preuves sur les vraies pages
- [ ] **Tâche 7** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours
de tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la prochaine
étape.

## Constantes de démonstration (produites par le lot 1)

Les tests navigateur les citent. Les reprendre de `apps/api/apps/joueurs/demo.py` **de la base**, jamais de mémoire.

| Repère | Cas | Valeur |
|---|---|---|
| C1 | Kpakpato (`/joueurs/kpakpato`, team `cotonou-titans`) | `Rodrigue Ahouansou` |
| C2 | Joueur affichable sans nom | `Mawuena`, `/joueurs/mawuena` (aucune team) |
| C3 | Nom composé très long | `Ayaba`, `/joueurs/ayaba` (team `akpakpa-fight-club`) : `Marie-Bénédicte Oluwaféyisayo Houéfa Hounkpatin-Tossavi N'Tcha-Kpodjinou` |
| C4 | Deux homonymes | `Akpovi` et `Coffi_FC` : `Romaric Houessou` |
| C5 | Nom du joueur masqué `Masque_Demo` (team `oueme-kings`) | `Gildas Vodounon` |

C3 contient une apostrophe, que le HTML échappe : le comparer au texte affiché, jamais au corps brut de la page. C5 n'en a
pas et n'est porté par aucun autre joueur.

## Fichiers du lot (exclusifs)

- `apps/web/src/composants/Card/**`
- `apps/web/src/composants/PlayerDirectory/**`
- `apps/web/src/composants/ProfileHeader/**`
- `apps/web/src/composants/Roster/**`
- `apps/web/src/composants/HistoryTable/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-card/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-player-directory/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-profile-header/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-roster/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-history-table/**`
- `apps/web/e2e/tests/demo/c-card.spec.ts`
- `apps/web/e2e/tests/demo/c-player-directory.spec.ts`
- `apps/web/e2e/tests/demo/c-profile-header.spec.ts`
- `apps/web/e2e/tests/demo/c-roster.spec.ts`
- `apps/web/e2e/tests/demo/c-history-table.spec.ts`
- `docs/composants/c-card.md`
- `docs/composants/c-player-directory.md`
- `docs/composants/c-profile-header.md`
- `docs/composants/c-roster.md`
- `docs/composants/c-history-table.md`
- `apps/web/src/api/annuaires*.ts`
- `apps/web/src/api/fiche-joueur*.ts`
- `apps/web/src/api/fiche-team*.ts`
- `apps/web/src/i18n/dictionnaires/annuaires.*`
- `apps/web/src/i18n/dictionnaires/cartes.*`
- `apps/web/src/i18n/dictionnaires/fiche-joueur.*`
- `apps/web/src/i18n/dictionnaires/fiche-team.*`
- `apps/web/src/app/[langue]/(site)/joueurs/**`
- `apps/web/src/app/[langue]/(site)/teams/**`
- `apps/web/src/styles/**`
- `apps/web/e2e/tests/joueurs.spec.ts`
- `apps/web/e2e/tests/joueur.spec.ts`
- `apps/web/e2e/tests/teams.spec.ts` (rien à changer : à rejouer)
- `apps/web/e2e/tests/team.spec.ts`
- `docs/superpowers/plans/noms-joueurs/2-noms-fiches.md` (ce plan : Avancement)

## Fichiers en lecture seule

`apps/api/**` (dont `openapi.yaml`), `apps/web/src/api/schema.d.ts`, `apps/web/src/app/[langue]/(site)/selections/**`,
les autres composants (`Table`, `DirectoryFilters`, `SharePanel`, `ShareCard`, `Breadcrumb`, `Photo`),
`apps/web/src/i18n/metadonnees.ts`, `apps/web/e2e/outils/**`, `apps/web/poids/**`, `scripts/poids-plafonds.json`,
`design/**`.

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## Contraintes globales

- Test écrit d'abord, **vu en échec**, puis code. Aucun mock de la base ni de l'ORM ; jamais de `retry` ni d'attente fixe ;
  ne pas changer le code de production pour faire passer un mauvais test (le signaler). 100 % du code modifié couvert.
- Toutes les commandes passent par `make`.
- Aucun texte en dur dans un composant client ; composants serveur par défaut ; aucune dépendance nouvelle.
- Valeurs de style : seulement les tokens et mixins existants (`sp()`, `type()`, `mq()`, `$color-ink-2`…). Texte du nom en
  `$color-ink-2` (contraste ≥ 4,5:1), plus petit que le pseudo, graisse normale, `overflow-wrap: anywhere`, casse saisie.
- Sans nom : ni élément, ni espace, ni tiret, ni séparateur. Le balisage reste celui d'aujourd'hui.
- Inchangés, pseudo seul : fil d'Ariane, titre de l'onglet, lien court, QR, plein écran, initiales, texte de remplacement
  de l'image de partage, texte des liens, colonne et tri « Pseudo ».
- Données fictives seulement dans les démonstrations et les jeux d'essai.
- Plafonds de poids inchangés.

## Points de revue

1. Nom accessible des liens du profil, de l'annuaire et de la team : le pseudo seul. Le nom est lu à part.
2. Aucun nom de joueur masqué dans le corps d'une page, données de React comprises.
3. Nom de 121 caractères (60 + espace + 60), avec et sans espace dans ses parties : aucun débordement à 375, 768, 1024,
   1440 et 1920 px.
4. En-tête du profil : écran 3a (à droite du pseudo, même ligne de base) et 3b (sous le pseudo, « Nom · Département »).
5. Le profil d'un joueur garde « [TAG] Nom de la team » dans son historique : aucun nom de personne avec `de="joueur"`.

Pour toute UI : un test de bout en bout **et** un contrôle visuel à 375, 768, 1024, 1440 et 1920 px.

---

### Tâche 1 : types `nom` et jeux d'essai

**Fichiers :**
- Modifier : `apps/web/src/api/{annuaires,fiche-joueur,fiche-team}.ts`
- Test : leurs `*.test.ts` ; jeux d'essai des tests et démonstrations du lot que le type rend incomplets

**Interfaces :**
- Consomme : `apps/web/src/api/schema.d.ts` du lot 1.
- Produit : `LigneJoueur.nom: string | null`, `FicheJoueur.nom: string | null`, `JoueurCite.nom: string | null` (placé
  après `pseudo`).

- [ ] **Étape 1** : dans les trois tests « le schéma généré respecte le contrat », retirer les `Omit<…, 'nom'>` et les types
  d'appoint que le lot 1 y a posés, pour rétablir les deux sens complets (`AnnuaireJoueurs → ServisJoueurs`,
  `FicheJoueur → Servie`, `FicheTeam → Servie`). `make typecheck` doit alors être rouge sur ces trois fichiers : le
  schéma sert `nom`, le type écrit ne l'a pas.
- [ ] **Étape 2** : ajouter les trois champs ; ajouter `nom` à toutes les constantes et fabriques d'essai signalées par le
  compilateur (`nom: null` par défaut ; `donnees.ts` de l'annuaire et les constantes des démonstrations comprises).
  Aucun champ facultatif (`nom?:`) dans les types de l'API.
- [ ] **Étape 3** : `make typecheck` et
  `make test-cible T="apps/web/src/api apps/web/src/composants apps/web/src/app"` verts ; commit
  `feat(web): ajoute le nom des joueurs aux types de l'API`.

### Tâche 2 : `Card`, nom sous le pseudo

**Fichiers :**
- Modifier : `apps/web/src/composants/Card/{Card.tsx,card.scss}`, démonstration `c-card/page.tsx`, `docs/composants/c-card.md`
- Test : `Card.test.tsx`, `c-card/page.test.tsx`, `e2e/tests/demo/c-card.spec.ts`

**Interfaces :**
- Produit : `CarteJoueur.nom?: string`, rendu `<p className="c-card__nom">` juste après le titre, avant la ligne
  département · team.

- [ ] **Étape 1** : tests, vus en échec :
  - « une carte de joueur nommé porte son nom sous le pseudo, hors du lien » : le HTML contient
    `>Kpakpato</a></h3><p class="c-card__nom">Rodrigue Ahouansou</p>` et un seul `<a `.
  - « sans nom, aucune ligne » : pas de `c-card__nom` (témoin : ce test reste vert avant le code, c'est attendu).
  - démonstration : `>Rodrigue Ahouansou</p>` présent.
  - e2e : `c-card__nom` de la première carte joueur est sous le titre ; son `color` est `rgb(74, 74, 74)` ; le nom
    accessible du lien est exactement `Kpakpato` ; un clic sur le nom suit `#joueur`.
- [ ] **Étape 2** : implémenter. Style : `color: $color-ink-2; @include type(label);`. Démonstration : nom sur la carte
  « Kpakpato » (C1), un nom inventé de 121 caractères sur la carte `MOT_LONG`, aucun sur « xX_Zed ». Fiche : ligne `joueur`
  du tableau (facultatif `nom`) et une phrase : hors du lien, sous le titre.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/composants/Card apps/web/src/app/[langue]/(demo)/demo/composants/c-card"`
  puis `make e2e ARGS="tests/demo/c-card.spec.ts"` verts ; commit `feat(web): affiche le nom sur la carte d'un joueur`.

### Tâche 3 : annuaire, tableau, cartes et recherche

**Fichiers :**
- Modifier : `PlayerDirectory/{PlayerDirectory.tsx,player-directory.scss}`, `i18n/dictionnaires/annuaires.{fr,en}.ts`,
  démonstration `c-player-directory/{page.tsx,donnees.ts}`, `docs/composants/c-player-directory.md`
- Test : `PlayerDirectory.test.tsx`, `annuaires.test.ts`, `c-player-directory/page.test.tsx`,
  `app/[langue]/(site)/joueurs/page.test.tsx`, `e2e/tests/demo/c-player-directory.spec.ts`

**Interfaces :**
- Consomme : `LigneJoueur.nom`, `CarteJoueur.nom`.
- Produit : `annuaires.recherche.joueurs` = `'Pseudo ou nom'` / `'Nickname or name'`.

- [ ] **Étape 1** : tests, vus en échec :
  - carte : `Card` reçoit `nom ?? undefined` ; la liste contient `<p class="c-card__nom">Rodrigue Ahouansou</p>`.
  - tableau, avec lien : `<span class="c-player-directory__qui"><a class="c-player-directory__lien"
    href="/joueurs/kpakpato">Kpakpato</a> <span class="c-player-directory__nom">Rodrigue Ahouansou</span></span>` ;
    sans lien : même forme avec `<span>Kpakpato</span>`.
  - sans nom : ni `c-player-directory__qui`, ni `c-player-directory__nom`, ni `c-card__nom`.
  - dictionnaires : les deux libellés exacts ; la page `/joueurs` (fr, en) les rend.
  - e2e de la démonstration : nom sous le pseudo dans la même cellule (`nom.y >= lien.y + lien.height - 1`) et sous le
    titre en cartes ; `getByRole('link', { name: 'Kpakpato', exact: true })` compte 1 ; champ
    `getByRole('searchbox', { name: 'Pseudo ou nom' })`.
- [ ] **Étape 2** : implémenter. Le bloc `__qui` n'existe qu'avec un nom (`display: flex; flex-direction: column;
  min-width: 0`) ; `__nom` : `color: $color-ink-2; font-weight: $weight-regular; @include type(meta);` (la cellule est en
  `fort`, il faut annuler la graisse). Démonstration : `joueur()` prend un nom ; Kpakpato = C1, un nom inventé de 121
  caractères sur `tres-long`, `null` sur `mawuena` ; son filtre cherche chaque mot de `q`, plié, dans pseudo + nom.
  Cas de page ajouté : `q: 'rodrigue kpak'` rend `['Kpakpato']`. Fiche : nom sous le pseudo, hors du lien.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/composants/PlayerDirectory apps/web/src/i18n/dictionnaires/annuaires.test.ts apps/web/src/app/[langue]/(demo)/demo/composants/c-player-directory apps/web/src/app/[langue]/(site)/joueurs"`
  et `make e2e ARGS="tests/demo/c-player-directory.spec.ts"` verts ; commit
  `feat(web): affiche le nom dans l'annuaire et annonce la recherche par nom`.

### Tâche 4 : profil, en-tête et description

**Fichiers :**
- Modifier : `ProfileHeader/{ProfileHeader.tsx,profile-header.scss}`, `i18n/dictionnaires/fiche-joueur.{fr,en}.ts`,
  `app/[langue]/(site)/joueurs/[slug]/page.tsx`, démonstration `c-profile-header/page.tsx`,
  `docs/composants/c-profile-header.md`
- Test : `ProfileHeader.test.tsx`, `fiche-joueur.test.ts`, `joueurs/[slug]/page.test.tsx`,
  `e2e/tests/demo/c-profile-header.spec.ts`

**Interfaces :**
- Consomme : `FicheJoueur.nom`.
- Produit : `description(pseudo: string, nom: string | null)` ; `<p className="c-profile-header__nom">` frère suivant du
  `h1`, avant `.c-profile-header__details` (aucun conteneur ajouté).

- [ ] **Étape 1** : tests, vus en échec :
  - `h1` = `['Nova_Test']` ; `h1.nextElementSibling` a la classe `c-profile-header__nom` et le texte `Afi Houessou` ;
  - `nom: null` : aucun `.c-profile-header__nom` ; le test « tout absent » garde ses deux textes ;
  - avatar sans photo : initiales `NT` même avec un nom ;
  - dictionnaire : fr `Profil de Kpakpato (Rodrigue Ahouansou) à la Fédération Béninoise des Sports Électroniques.`,
    en `Profile of Kpakpato (Rodrigue Ahouansou) at the Benin Esports Federation.` ; avec `null`, les phrases
    d'aujourd'hui, sans parenthèses ;
  - page : cette description dans `description`, `openGraph.description` et `twitter.description` ; `title`, `alt` de
    l'image (`Kpakpato`) et fil d'Ariane inchangés ; `nom: null` rend les métadonnées actuelles ;
  - e2e de la démonstration, avec `ligneDeBase` = haut d'un `span` `inline-block` de taille nulle ajouté puis retiré en
    fin d'élément, après `attendreHydratation` :
    - ≥ 768 px : `|ligneDeBase(h1) − ligneDeBase(nom)| <= 1` et `nom.x >= h1.x + h1.width` ;
    - 375 px : `nom.y >= h1.y + h1.height - 1`, `|ligneDeBase(nom) − ligneDeBase(departement)| <= 1`,
      `departement.x > nom.x` ;
    - cas `sans-partage` (sans nom) : aucun `.c-profile-header__nom`, et le `::before` / `::after` du département ne
      portent aucun « · » ;
    - les tests existants (rangée des détails, jeux dessous) restent verts.
- [ ] **Étape 2** : implémenter. Mise en page, un seul balisage pour les deux écrans :
  - `__texte` : `flex-flow: row wrap; align-items: baseline; gap: sp(2) sp(1)` ; à partir de `md`, `column-gap: sp(3)`.
    Ses enfants ont `flex: 0 1 100%` et `min-width: 0` ; `__nom` et, sous `md`, `__departement` ont `flex-basis: auto`
    et `max-width: 100%` ; à partir de `md`, `__pseudo` passe aussi en `flex-basis: auto`.
  - `__details` : `display: contents` sous `md`, la rangée actuelle au-delà.
  - Séparateur de l'écran 3b, sous `md` seulement et seulement si nom **et** département :
    `.c-profile-header__nom:has(~ .c-profile-header__details .c-profile-header__departement)::after` avec
    `content: ' ·' / ''` ; `content: none` à partir de `md`. Il reste en fin de ligne du nom, jamais en tête de ligne.
  - `__nom` : `color: $color-ink-2; overflow-wrap: anywhere; @include type(body);`.
  - Description : `` `Profil de ${pseudo}${nom ? ` (${nom})` : ''} à la …` `` ; la page passe `joueur.nom`.
  - Démonstration : `complet` = nom inventé `Afi Houessou` ; `long` = nom inventé de 121 caractères ; `minimal` et
    `sans-partage` = `null`. Fiche : place du nom aux deux largeurs, absence sans trace.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/composants/ProfileHeader apps/web/src/i18n/dictionnaires/fiche-joueur.test.ts apps/web/src/app/[langue]/(site)/joueurs apps/web/src/app/[langue]/(demo)/demo/composants/c-profile-header"`
  et `make e2e ARGS="tests/demo/c-profile-header.spec.ts"` verts ; contrôle visuel des captures aux cinq largeurs face à
  3a et 3b ; commit `feat(web): présente le joueur sous son nom sur son profil`.

### Tâche 5 : team, effectif et historique

**Fichiers :**
- Modifier : `Roster/{Roster.tsx,roster.scss}`, `HistoryTable/{HistoryTable.tsx,history-table.scss}`, démonstrations
  `c-roster/page.tsx` et `c-history-table/page.tsx`, `docs/composants/{c-roster,c-history-table}.md`
- Test : `Roster.test.tsx`, `HistoryTable.test.tsx`, `teams/[slug]/page.test.tsx`,
  `e2e/tests/demo/{c-roster,c-history-table}.spec.ts`

**Interfaces :**
- Consomme : `JoueurCite.nom`. Signatures de `Roster` et `HistoryTable` inchangées.
- Produit : `.c-roster__nom` après le pseudo, avant les rôles ; `.c-history-table__nom-joueur` dans l'en-tête de ligne
  (`.c-history-table__nom` désigne déjà la cellule).

- [ ] **Étape 1** : tests, vus en échec :
  - effectif : `.c-roster__pseudo` = pseudo seul (lien compris), puis `.c-roster__nom` = `Afi Houessou`, hors du `<a>` ;
    `.c-roster__texte` contient `Alpha Afi Houessou` (espace) ; `nom: null` : aucun `.c-roster__nom` ;
  - historique `de="team"` : le `th` contient le lien `Alpha`, une espace, `.c-history-table__nom-joueur` ; même chose
    sans lien ; `nom: null` : aucun élément ; deux passages du même joueur portent chacun son nom ;
  - historique `de="joueur"` : `.c-history-table__nom` = `[EQF] Équipe fictive`, aucun `__nom-joueur` ;
  - page team : le nom apparaît dans l'effectif et l'historique ; fil d'Ariane et métadonnées sans lui ;
  - e2e : nom sous le pseudo (`nom.y >= pseudo.y + pseudo.height - 1`) à toute largeur ; nom accessible du lien = le
    pseudo ; « toute la carte mène au profil » et « deux lignes par passage » restent verts ; cas `long` : débordement 0
    et `scrollWidth - clientWidth === 0` sur la carte.
- [ ] **Étape 2** : implémenter. `{nom && (<>{' '}<span …>{nom}</span></>)}` dans les deux composants. Dans
  `HistoryTable`, la ligne porte `libelle` (ex `nom`) et `nomJoueur: string | null` (`null` pour `de="joueur"`). Styles :
  `display: block` (historique ; l'effectif est déjà en colonne), `color: $color-ink-2; font-weight: $weight-regular;
  overflow-wrap: anywhere; @include type(meta);`. Démonstrations : noms inventés, au moins une personne sans nom, un nom
  de 121 caractères dans le cas `long`. Fiches : nom sous le pseudo ; l'historique d'un joueur n'en a pas.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/composants/Roster apps/web/src/composants/HistoryTable apps/web/src/app/[langue]/(site)/teams apps/web/src/app/[langue]/(demo)/demo/composants/c-roster apps/web/src/app/[langue]/(demo)/demo/composants/c-history-table"`
  et `make e2e ARGS="tests/demo/c-roster.spec.ts"`, puis `ARGS="tests/demo/c-history-table.spec.ts"` verts ; commit
  `feat(web): affiche le nom des joueurs sur la page d'une team`.

### Tâche 6 : preuves sur les vraies pages

**Fichiers :**
- Modifier : `apps/web/e2e/tests/{joueurs,joueur,team}.spec.ts`

**Interfaces :**
- Consomme : les constantes C1 à C5 ; `GET /api/v1/joueurs`, `/joueurs/{slug}`, `/teams/{slug}` pour les autres attendus.

Ces tests portent sur du code déjà écrit. Pour les voir en échec : les écrire, puis les jouer une fois avec une constante
C1 volontairement fausse (et la rétablir). Un échec réel se corrige dans les fichiers du lot ; s'il vient de l'API ou des
données, s'arrêter et le signaler.

- [ ] **Étape 1** : `joueurs.spec.ts`
  - `test.describe` sans JavaScript, « la recherche trouve par le nom » : pour `ahouansou`, `Rodrigue Ahou` et
    `kpakpato rodrigue`, remplir `getByRole('searchbox', { name: 'Pseudo ou nom' })`, cliquer « Rechercher » : les
    pseudos affichés valent ceux de l'API pour ce `q`, contiennent `Kpakpato`, et `C1` est visible.
  - `/en/joueurs` : champ nommé `Nickname or name`.
  - homonymes : `?q=<C4>` montre les deux pseudos, dans l'ordre alphabétique, chacun avec le nom.
  - sans nom (C2) : sa ligne et sa carte (`?vue=cartes`) n'ont ni `__nom` ni `c-card__nom`, ni « · » ou « — » ajouté.
  - masqué : `?q=<C5>` et `?q=Zzzz Inconnu` donnent le même état vide et aucun `.c-player-directory` ; `lettres` et
    `total` de l'API sont identiques pour les deux. La page de la recherche répète la saisie : n'y chercher aucune trace.
  - nom très long : `?q=<pseudo C3>` en tableau et en cartes, débordement 0, cadre du tableau sans défilement ; puis
    `textContent` de `.c-player-directory__nom` et `.c-card__nom` remplacé par `'W'.repeat(60) + ' ' + 'W'.repeat(60)` et
    par `'Wawa-'.repeat(24)` : débordement 0. Captures `joueurs-nom-long-<vue>-<largeur>.png`.
- [ ] **Étape 2** : `joueur.spec.ts`
  - `/joueurs/kpakpato` (fr et en) : `h1` = `['Kpakpato']`, `.c-profile-header__nom` = C1 ; ≥ 768 px même ligne de base,
    375 px nom dessous et sur la ligne du département ; `meta[name="description"]` et `og:description` contiennent
    `Kpakpato` et C1.
  - endroits inchangés : C1 absent du titre de l'onglet, du fil d'Ariane, de `.c-share-card`, du `dialog` de partage et du
    corps de `/qr/j/kpakpato`.
  - `/joueurs/<C2>` : aucun `.c-profile-header__nom`, description sans parenthèses.
  - `/joueurs/<C3>` : nom égal à C3, débordement 0, capture.
  - ajouter `.c-profile-header__nom` au test des textes de 80 caractères et y jouer aussi les deux noms de 121.
  - `NON_AFFICHABLES` : champ `nom` (C5 pour `masque_demo`, absent pour les mineurs, qui n'en ont pas) ; la trace
    cherchée inclut le nom ; ajouter `/en/joueurs`, `/en/joueurs?page=2` aux adresses contrôlées.
  - sans JavaScript : le lien court mène au profil où C1 est visible.
- [ ] **Étape 3** : `team.spec.ts`
  - `/teams/cotonou-titans` : textes de `.c-roster__nom` = `effectif[].joueur.nom` non `null` de l'API, idem
    `.c-history-table__nom-joueur` avec `passages[]` ; C1 présent ; `getByRole('link', { name: 'Kpakpato', exact: true })`
    dans l'historique ; aussi sans JavaScript.
  - ajouter `.c-roster__nom` et `.c-history-table__nom-joueur` au test des textes longs, noms de 121 compris.
- [ ] **Étape 4** : `make e2e-fixtures`, puis `make e2e ARGS=` pour `tests/joueurs.spec.ts`, `tests/joueur.spec.ts`,
  `tests/team.spec.ts` et `tests/teams.spec.ts` ; tout vert ; cocher ; commit
  `test(web): prouve le nom des joueurs et la recherche par nom`.

### Tâche 7 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make format`, puis `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src"`.
- [ ] `make coverage-diff BASE=feature/noms-joueurs` : 100 % du code modifié.
- [ ] `make check-generated` et `make migrations-check` : aucun écart (le lot ne génère ni ne migre rien).
- [ ] `make e2e-fixtures`, puis `make e2e ARGS=` pour les fichiers du lot (cinq démonstrations, `joueurs`, `joueur`,
  `teams`, `team`), avec le jeton e2e du superviseur ; la suite complète est laissée à la CI de la PR.
- [ ] Contrôle visuel des captures à 375, 768, 1024, 1440 et 1920 px : profil (face à 3a et 3b), annuaire en tableau et en
  cartes, team.
- [ ] `make poids` vert, plafonds inchangés.
- [ ] Périmètre : `make devteam-perimetre LOT=2-noms-fiches PLAN=docs/superpowers/plans/noms-joueurs/2-noms-fiches.md BASE=origin/feature/noms-joueurs` ;
  attendu : « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
