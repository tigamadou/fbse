# Joueurs et teams sur les jeux et les sélections — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : la liste des jeux montre le nombre de joueurs, la page d'un jeu montre les chiffres « joueurs » et
« teams » et le bloc « Teams actives », et l'effectif d'une sélection est prêt à mener aux profils.

**Architecture** : un composant serveur nouveau (`c-team-list`), deux composants et deux pages existants enrichis, à
partir des champs que le lot 2 ajoute à l'API. Aucune nouvelle lecture. Les liens suivent le registre `src/config/` :
`joueurs` et `teams` étant fermés, aucun n'apparaît dans ce lot.

**Stack** : Next.js (composants serveur), SCSS et BEM, Vitest avec fausse API `node:http`, Playwright.

**Spec** : `docs/superpowers/specs/2026-12-25-3b-joueurs-teams.md` (§ 5, § 11, § 15 et § 18 « Organisation du travail » ;
elle fait autorité). Plan de la mission `joueurs-teams`, lot `6-jeux-selections`, 6e de 7 lots.

## Exécution

- **Mission** : `joueurs-teams` · **Issue** : à créer
- **Branche** : `feature/joueurs-teams-6-jeux-selections` · **Base** : `feature/joueurs-teams` · **Profil** : complet
- **Dépendances** : `2-base-api` fusionné dans la base avant de démarrer.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne, Conventional
  Commits en français, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon, aucun commit sans
  demande explicite. Jamais de commit sur `develop`, `main` ou `feature/joueurs-teams`, jamais de `--force`, jamais de
  `--no-verify`.

## Avancement

Statut : ✅ terminé · Prochaine tâche : aucune

- [x] **Tâche 1** Composant `c-team-list` · `feature/joueurs-teams-6-jeux-selections`
- [x] **Tâche 2** Page d'un jeu : chiffres et bloc « Teams actives »
- [x] **Tâche 3** Nombre de joueurs sur la carte d'un jeu
- [x] **Tâche 4** Liens de l'effectif d'une sélection
- [x] **Tâche 5** Parcours de bout en bout et contrôle visuel
- [x] **Tâche 6** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours de
tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la prochaine étape.

## Fichiers du lot (exclusifs)

- `apps/web/src/app/[langue]/(site)/jeux/**`
- `apps/web/src/app/[langue]/(site)/selections/**`
- `apps/web/src/api/jeux*.ts`
- `apps/web/src/api/fiche-jeu*.ts`
- `apps/web/src/api/selections*.ts`
- `apps/web/src/i18n/dictionnaires/jeux.*`
- `apps/web/src/i18n/dictionnaires/fiche-jeu.*`
- `apps/web/src/i18n/dictionnaires/fiche-selection.*`
- `apps/web/e2e/tests/jeux.spec.ts`
- `apps/web/e2e/tests/jeu.spec.ts`
- `apps/web/e2e/tests/selection.spec.ts`
- `apps/web/e2e/tests/selections.spec.ts`
- `apps/web/src/composants/GameCard/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-game-card/**`
- `apps/web/e2e/tests/demo/c-game-card.spec.ts`
- `docs/composants/c-game-card.md`
- `apps/web/src/composants/TeamList/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-team-list/**` [nouveau]
- `apps/web/e2e/tests/demo/c-team-list.spec.ts` [nouveau]
- `docs/composants/c-team-list.md` [nouveau]
- `docs/superpowers/plans/joueurs-teams/6-jeux-selections.md` (ce plan : Avancement)

## Fichiers en lecture seule

- `apps/api/**` (lots 1 et 2 ; les `demo.py` se lisent pour les données de démonstration), `apps/web/src/api/schema.d.ts`
- `apps/web/src/config/**`, `src/fiches/**`, `src/proxy.ts` (lot 7)
- `apps/web/src/styles/**` (lot 4 ; un token manquant se signale)
- `apps/web/src/composants/**` et `docs/composants/**` hors les chemins ci-dessus (`StatTile`, `GameHeader`,
  `CommunityList`, `Photo`, `Demo` s'emploient tels quels)
- `apps/web/e2e/outils/**`, `apps/web/poids/**`, les autres fichiers de `e2e/tests/`
- `scripts/**`, `make/**`, `compose*.yml`, `docker/**`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue** (jamais de modification de ces fichiers depuis ce lot).

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base, de l'ORM ni de `fetch` (fausse API par
  `node:http`). Ne jamais modifier le code de production pour faire passer un test (le signaler). 100 % du code modifié
  couvert. Ni `retry` ni attente fixe.
- Commandes : cibles `make` seulement.
- Un test unitaire qui ouvre une page dans le registre la referme après lui.
- Composants serveur ; contenu et liens utilisables sans JavaScript. Aucune valeur en dur : tokens existants.
- Textes en français et en anglais dans les dictionnaires ; prévoir 30 % de longueur en plus.
- Aucun jeu ni team écrit dans le code de production (les démonstrations ont des noms fictifs). Aucun fichier `jeu-*.jpg`.
- Noms et signatures du § 18 inchangés. Aucun `as` pour faire correspondre un type : un écart avec `schema.d.ts` se
  signale (correction au lot 2).
- **Aucun nombre de membres par jeu** n'est calculé ni montré (§ 11) : `membres` est le total de la team.
- Plafonds de `scripts/poids-plafonds.json` inchangés.

## Points de revue

1. Aucune combinaison de blocs, de chiffres ou de vignettes ne laisse de trou ni de titre orphelin.
2. Registres fermés : aucun « Voir tout » ni lien vers `/teams` ou `/joueurs`. Ouverts (tests unitaires) : liens
   localisés exacts.
3. Jeu désactivé : pas de « Voir tout » vers l'annuaire ; le bloc et les liens des vignettes restent.
4. Effectif d'une sélection : un lien seulement quand l'API donne un slug **et** que la page est ouverte ; le site ne
   déduit rien et ne reconstruit aucun slug à partir d'un pseudo.
5. Un chiffre à zéro n'apparaît nulle part (bande, carte).
6. Aucun test existant n'est affaibli : une liste ou un compte change, l'assertion reste exacte.

Pour toute UI : un test de bout en bout **et** un contrôle visuel à 375, 768, 1024, 1440 et 1920 px, FR et EN.

---

### Tâche 1 : composant `c-team-list`

**Fichiers :**
- Créer : `apps/web/src/composants/TeamList/TeamList.tsx`, `TeamList/team-list.scss`,
  `apps/web/src/app/[langue]/(demo)/demo/composants/c-team-list/page.tsx` (et son SCSS au besoin),
  `docs/composants/c-team-list.md`
- Modifier : `apps/web/src/i18n/dictionnaires/fiche-jeu.{fr,en}.ts`
- Test : `apps/web/src/composants/TeamList/TeamList.test.tsx`, `apps/web/src/i18n/dictionnaires/fiche-jeu.test.ts`,
  `apps/web/e2e/tests/demo/c-team-list.spec.ts`

**Interfaces :**
- Consomme : `FicheJeu['teams']` (lot 2), soit
  `{ slug: string; nom: string; tag: string; logo: ImageServie | null; ville: string; membres: number }[]` ;
  `Photo({ image, sizes })` ; `t.membres(nombre, n)` de `fiche-jeu` (déjà là) ; `formaterNombre`.
- Produit, signature du § 18 :

```ts
type Adresse = (slug: string) => string | undefined;
export function TeamList(p: { teams: FicheJeu['teams']; langue: Langue; adresse: Adresse }): ReactNode;
```

  Textes : `teams` (« Teams actives » / « Active teams ») et `demo.teams` (`titre`, `cas.liens`, `cas.sansLiens`,
  `cas.long`), noms fictifs de démonstration dans `demo.donnees`.

Avant de commencer : `make typecheck` vert sur la base. `FicheJeu` doit porter `teams` et
`chiffres.{joueurs,teams}`, `JeuResume` `joueurs`, `Selection['effectif'][number]` `joueur`. Sinon s'arrêter et le
signaler.

- [ ] **Étape 1** : écrire `TeamList.test.tsx` (`renderToStaticMarkup`), et dans `fiche-jeu.test.ts`
  `[fr.teams, en.teams]` égale `['Teams actives', 'Active teams']`.
  - liste vide : `''` ;
  - `<ul role="list" class="c-team-list">`, un `li` par team, dans l'ordre reçu, sans `<h` ;
  - avec adresse, sans logo, la ligne exacte :
    `<a class="c-team-list__ligne" href="/teams/cotonou-titans"><span class="c-team-list__sigle">CTN</span> <span class="c-team-list__texte"><span class="c-team-list__nom">Cotonou Titans</span> <span class="c-team-list__detail">Cotonou\u00a0· 8 membres</span></span></a>` ;
  - `adresse` rend `undefined` : aucun `<a`, `<div class="c-team-list__ligne">` ;
  - `adresse` est appelée avec le slug de chaque team ;
  - avec logo : le sigle contient un `img` à `alt=""` et `loading="lazy"`, et le détail devient
    `CTN\u00a0· Cotonou\u00a0· 8 membres` (le tag n'est jamais perdu) ;
  - accords (`test.each`) : `fr` 1 → « 1 membre », 8 → « 8 membres » ; `en` 1 → « 1 member », 8 → « 8 members » ;
    1200 formaté par `formaterNombre`.

  Voir échouer : `make test-cible T="apps/web/src/composants/TeamList apps/web/src/i18n/dictionnaires/fiche-jeu.test.ts"`.
- [ ] **Étape 2** : écrire le composant sur le modèle de `CommunityList` (`Link` avec `prefetch={false}`, clé = slug).
  SCSS : grille d'une colonne (`gap: sp(2)`), deux colonnes à partir de `md`, et
  `> li:last-child:nth-child(odd) { grid-column: 1 / -1; }` à partir de `md`. Vignette : `border: 1px solid $color-line`,
  `$radius-box`, `padding: sp(3)`, hauteur 100 %. Sigle : `min-width: $avatar-sm`, `height: $avatar-sm`,
  `padding-inline: sp(1)`, `$radius-button`, fond `$color-dark`, texte `$color-on-dark`, `type(meta)`, `$weight-bold` ;
  le logo entier (`object-fit: contain`) dans un carré `$avatar-sm`. Nom en `$weight-bold`, `overflow-wrap: anywhere`,
  jamais tronqué ni en capitales forcées. Détail en `$color-ink-2`, `type(meta)`. Survol et `a.` redits comme dans
  `community-list.scss`.
- [ ] **Étape 3** : démonstration (modèle `c-community-list/page.tsx`), trois cas : `data-cas="liens"` (quatre teams),
  `data-cas="sans-liens"` (trois, `adresse={() => undefined}`), `data-cas="long"` (nom et ville très longs, tag de cinq
  lettres `WWWWW`, une team à logo en `data:` comme `c-game-card`, un membre). Les liens mènent à la démonstration
  elle-même (`localiser(langue, CHEMIN)`). Fiche `c-team-list.md` au format de `c-community-list.md`.
- [ ] **Étape 4** : `c-team-list.spec.ts` : `verifierDemo(page, info, 'c-team-list')` ; les liens offrent 44 px
  (`zonesTropPetites`) ; sous 768 px une colonne, ensuite deux ; dans `sans-liens`, à partir de 768 px, la troisième
  vignette a la largeur de la liste à 1 px près ; débordement 0 en FR et EN.
- [ ] **Étape 5** : test ciblé vert, puis
  `make e2e ARGS="tests/demo/c-team-list.spec.ts"` ; cocher ; commit `feat(web): ajoute la liste des teams d'un jeu`.

---

### Tâche 2 : page d'un jeu, chiffres et « Teams actives »

**Fichiers :**
- Modifier : `apps/web/src/app/[langue]/(site)/jeux/[slug]/page.tsx`, `jeux/[slug]/jeu.scss`,
  `apps/web/src/i18n/dictionnaires/fiche-jeu.{fr,en}.ts`
- Test : `jeux/[slug]/page.test.tsx`, `apps/web/src/i18n/dictionnaires/fiche-jeu.test.ts`,
  `apps/web/src/api/fiche-jeu.test.ts` (jeu d'essai, si le lot 2 ne l'a pas complété)

**Interfaces :**
- Consomme : `TeamList` (tâche 1), `adresseDisponible('teams', langue, slug?)`, `FicheJeu.actif`, `FicheJeu.teams`,
  `FicheJeu.chiffres.{tournois,joueurs,teams,communautes}`.
- Produit : bloc `section.p-jeu__bloc.p-jeu__teams` ; `chiffres.joueurs(n)` (« joueur(s) » / « player(s) ») et
  `chiffres.teams(n)` (« team(s) » dans les deux langues).

**Ordre.** Bande des chiffres : tournois, joueurs, teams, communautés (maquette 14). Grille `p-jeu__blocs` :
À propos, Tournois à venir, **Teams actives**, Communautés. Tournois passés : inchangés, sous la grille.

**Sans trou.** La grille garde sa règle (`:last-child:nth-child(odd)` sur toute la largeur), qui vaut pour un à quatre
blocs :

| Blocs présents | Rangées à partir de `lg` |
|---|---|
| 4 | [1, 2] [3, 4] |
| 3 | [1, 2] [3 sur toute la largeur] |
| 2 | [1, 2] |
| 1 | [1 sur toute la largeur] |
| 0 | pas de grille |

La bande passe à quatre tuiles : sous `md`, deux colonnes et la dernière tuile impaire sur toute la largeur ; à partir de
`md`, une seule rangée de colonnes égales.

```scss
&__chiffres {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));

  > :last-child:nth-child(odd) {
    grid-column: 1 / -1;
  }
  // filets sous « md » : à gauche des tuiles paires, au-dessus à partir de la troisième

  @include mq(md) {
    grid-template-columns: none;
    grid-auto-flow: column;
    grid-auto-columns: minmax(0, 1fr);

    > :last-child:nth-child(odd) {
      grid-column: auto;
    }
    // filets : à gauche de chaque tuile sauf la première, aucun au-dessus
  }
}
```

**« Voir tout ».** Annuaire filtré, absent pour un jeu désactivé ou tant que « teams » est fermé :

```ts
const annuaire = jeu.actif ? adresseDisponible('teams', langue) : undefined;
const tout = annuaire && `${annuaire}?jeu=${jeu.slug}`;
```

Les vignettes reçoivent `adresse={(slug) => adresseDisponible('teams', langue, slug)}`, jeu désactivé compris.

- [ ] **Étape 1** : adapter et compléter `page.test.tsx` :
  - `FICHE` : `chiffres: { tournois: 5, joueurs: 12, teams: 4, communautes: 2 }` et
    `teams: [{ slug: 'cotonou-titans', nom: 'Cotonou Titans', tag: 'CTN', logo: null, ville: 'Cotonou', membres: 8 }]` ;
  - `BLOCS` : « Chiffres » vide avec les quatre à 0 ; ajouter
    `{ titre: 'Teams actives', classe: 'p-jeu__teams', vide: { teams: [] } }` entre « Tournois à venir » et
    « Communautés » : les 64 combinaisons donnent la liste exacte et ordonnée des `h2` ; la grille existe dès que
    À propos, À venir, Teams ou Communautés est présent ; « lien court illisible » attend 6 titres ;
  - chiffres, les 15 sous-ensembles non vides des quatre : libellés attendus exacts et dans l'ordre
    `tournois, joueurs, teams, communautés`, une tuile `--clair` chacun ; accords à 1 et 2, `fr`
    (`'joueur'`, `'joueurs'`, `'team'`, `'teams'`) et `en` (`'player'`, `'players'`, `'team'`, `'teams'`) ;
  - registre fermé, **posé par le test** (`vi.spyOn(PAGES.x, 'disponible', 'get').mockReturnValue(false)` pour « teams » et
    « joueurs » : le lot 7 les ouvre, ce test doit rester vrai) : aucun `p-jeu__tout`, aucun `href="/(en/)?(teams|joueurs)` ;
  - « teams » ouvert seul (`vi.spyOn(PAGES.teams, 'disponible', 'get')`) : `liensVoirTout` égale
    `[['/teams?jeu=tekken-8', 'Voir tout, Teams actives']]`, et en anglais
    `[['/en/teams?jeu=tekken-8', 'See all, Active teams']]` ; vignette vers `/teams/cotonou-titans` (`/en/…`) ;
  - « teams » ouvert et `actif: false` : aucun « Voir tout » de teams, le bloc et le lien de la vignette restent ;
  - tout ouvert : « Voir tout » dans l'ordre à venir, teams, communautés, passés.

  Dans `fiche-jeu.test.ts`, ajouter les accords des deux nouveaux chiffres à 0, 1 et 2. Voir échouer :
  `make test-cible T="apps/web/src/app/[langue]/(site)/jeux apps/web/src/i18n/dictionnaires/fiche-jeu.test.ts"`.
- [ ] **Étape 2** : implémenter. `Chiffres` parcourt `['tournois', 'joueurs', 'teams', 'communautes']`. Le bloc est écrit
  `{jeu.teams.length > 0 && (<Bloc …><TeamList …/></Bloc>)}` entre « à venir » et « communautés » ; la condition de la
  grille inclut `teams`. `generateMetadata` ne change pas.
- [ ] **Étape 3** : même commande et `make typecheck` verts ; cocher ; commit
  `feat(web): montre les joueurs et les teams d'un jeu`.

---

### Tâche 3 : nombre de joueurs sur la carte d'un jeu

**Fichiers :**
- Modifier : `apps/web/src/composants/GameCard/GameCard.tsx`, `GameCard/game-card.scss`,
  `apps/web/src/i18n/dictionnaires/jeux.{fr,en}.ts`,
  `apps/web/src/app/[langue]/(demo)/demo/composants/c-game-card/page.tsx`, `docs/composants/c-game-card.md`
- Test : `GameCard/GameCard.test.tsx`, `apps/web/src/i18n/dictionnaires/jeux.test.ts`,
  `apps/web/src/app/[langue]/(site)/jeux/page.test.tsx`, `apps/web/src/api/jeux.test.ts` (jeu d'essai, si besoin),
  `apps/web/e2e/tests/demo/c-game-card.spec.ts`

**Interfaces :**
- Consomme : `JeuResume.joueurs: number` (lot 2). La signature de `GameCard` ne change pas.
- Produit : `jeux.joueur`, `jeux.joueurs` ; classes `c-game-card__chiffres`, `c-game-card__joueurs`.

Libellé : « joueurs », jamais « joueurs actifs » (§ 4). Visible à toutes les largeurs, mobile compris. Chaque compte est
masqué à zéro ; à zéro tous les deux, le conteneur disparaît.

- [ ] **Étape 1** : dans `GameCard.test.tsx` (`jeu()` : `joueurs: 612`) :
  - les deux comptes, exactement :
    `<div class="c-game-card__chiffres"><p class="c-game-card__tournois"><b>38</b> tournois</p><p class="c-game-card__joueurs"><b>612</b> joueurs</p></div>` ;
  - accords (`test.each`) : `fr` 0 → absent, 1 → « 1 joueur », 2 → « 2 joueurs » ; `en` 0 → absent, 1 → « 1 player »,
    2 → « 2 players », 1234 → « 1,234 players » ;
  - `tournois: 0` seul : pas de `__tournois`, `__joueurs` présent ; l'inverse ; les deux à 0 : pas de
    `c-game-card__chiffres`.

  Dans `jeux.test.ts` : `[fr.joueur, fr.joueurs, en.joueur, en.joueurs]` égale
  `['joueur', 'joueurs', 'player', 'players']`. Dans `jeux/page.test.tsx` : avec `jeu(1, { joueurs: 3 })`, la carte
  contient `<b>3</b> joueurs`. Voir échouer.
- [ ] **Étape 2** : implémenter avec `Intl.PluralRules`, comme les tournois. SCSS : `__chiffres` prend le
  `margin-top: auto` de `__tournois` ; sous `md`, un compte par ligne ; à partir de `md`, `grid-auto-flow: column`,
  `grid-auto-columns: minmax(0, 1fr)`, `gap: sp(3)`, et le filet et `padding-top: sp(3)` passent au conteneur ;
  `__joueurs` suit les styles de `__tournois` (meta, `b` en grand à partir de `md`).
- [ ] **Étape 3** : démonstration : `joueurs` de la maquette 13 dans « grille » (612, 287, 1104, 1392, 846, 571), 0 dans
  « vide », 1 dans « un-tournoi », 1234567 dans « long ». Dans `c-game-card.spec.ts`, « des champs vides » ajoute
  `.c-game-card__chiffres, .c-game-card__joueurs` à la liste attendue à 0. Fiche du composant mise à jour.
- [ ] **Étape 4** :
  `make test-cible T="apps/web/src/composants/GameCard apps/web/src/app/[langue]/(site)/jeux apps/web/src/i18n/dictionnaires/jeux.test.ts"`
  et `make e2e ARGS="tests/demo/c-game-card.spec.ts"` verts ; cocher ; commit
  `feat(web): compte les joueurs sur la carte d'un jeu`.

---

### Tâche 4 : liens de l'effectif d'une sélection

**Fichiers :**
- Modifier : `apps/web/src/app/[langue]/(site)/selections/[slug]/Effectif.tsx`, `[slug]/page.tsx`,
  `[slug]/selection.scss`
- Test : `[slug]/Effectif.test.tsx`, `[slug]/page.test.tsx`, `selections/page.test.tsx` et
  `apps/web/src/api/selections.test.ts` (jeux d'essai seulement, si besoin)

**Interfaces :**
- Consomme : `Selection['effectif'][number].joueur: string | null` (lot 2) ;
  `adresseDisponible('joueurs', langue, slug)`.
- Produit : `Effectif({ effectif, langue, adresse }: { …; adresse: (slug: string) => string | undefined })` ; classe
  `p-selection__profil`.

Cette tâche ne dépend pas des trois précédentes.

- [ ] **Étape 1** : dans `Effectif.test.tsx` (`joueur()` : `joueur: null` par défaut ; `rendre` prend une `adresse`, par
  défaut `(slug) => `/joueurs/${slug}``) :
  - slug et adresse :
    `<span class="p-selection__pseudo"><a class="p-selection__profil" href="/joueurs/zangbeto">Zangbéto</a></span>`, un
    seul `<a` par joueur, rôle et statistiques hors du lien ;
  - `joueur: null` : `<span class="p-selection__pseudo">Zangbéto</span>`, aucun `<a`, et `adresse` n'est pas appelée ;
  - slug mais `adresse` rend `undefined` : aucun `<a` ;
  - « aucun lien, et deux pseudos identiques » devient : deux pseudos identiques sans slug restent deux joueurs, sans
    lien.

  Dans `[slug]/page.test.tsx` (slugs `zangbeto` et `sena` dans `SELECTION`, registre de `joueurs` rendu après chaque
  test) : fermé (posé par le test, le lot 7 ouvre la page) → aucun `p-selection__profil` ; ouvert → `href="/joueurs/zangbeto"` et `/joueurs/sena` ; en anglais
  `/en/joueurs/…` ; ouvert avec `joueur: null` partout → aucun lien. Voir échouer.
- [ ] **Étape 2** : implémenter (`Link`, `prefetch={false}`). La page passe
  `adresse={(slug) => adresseDisponible('joueurs', langue, slug)}`. Commentaire d'`Effectif` mis à jour : le lien vient du
  slug de l'API, qui le retient pour tout l'effectif (§ 5). SCSS : `.p-selection__profil` en `inline-flex`,
  `align-items: center`, `min-height: $tap-target`, souligné.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/app/[langue]/(site)/selections"` et `make typecheck` verts ; cocher ;
  commit `feat(web): lie l'effectif d'une sélection aux profils`.

---

### Tâche 5 : parcours de bout en bout et contrôle visuel

**Fichiers :**
- Modifier : `apps/web/e2e/tests/jeu.spec.ts`, `jeux.spec.ts`, `selection.spec.ts` (`selections.spec.ts` : rien à
  changer, le rejouer)

**Interfaces :**
- Consomme : les tâches 1 à 4 et les données de démonstration des lots 1 et 2. Les attendus se lisent par l'API.
- Produit : les captures existantes `resultats/captures/{jeux,jeu-*,selection}-*.png`, avec les nouveaux blocs.

- [ ] **Étape 1**, `jeu.spec.ts` :
  - `Fiche` : `chiffres` à quatre clés, `teams: { nom: string; membres: number }[]` ; `TITRES` reçoit « Teams actives » /
    « Active teams » entre les tournois à venir et les communautés ;
  - `tekken-8` : quatre tuiles, valeurs égales à `chiffres` de l'API dans l'ordre (toutes non nulles) ; dans
    `.p-jeu__teams`, de 1 à 4 vignettes, noms de l'API dans son ordre ; aucun
    `main a[href*="/teams"], main a[href*="/joueurs"]` ;
  - « aucun trou » : ajouter `p-jeu__teams` à `BLOCS` (15 sous-ensembles) ;
  - bande : remplacer « un seul chiffre » par les 15 sous-ensembles des quatre tuiles (retrait dans le DOM après
    hydratation, puis `rangeesIncompletes(page, '.p-jeu__chiffres')` vide) ; deux colonnes sous 768 px, une rangée
    ensuite ;
  - « chaque autre jeu actif » : `presents` somme les quatre chiffres et inclut `teams.length` ;
  - sans JavaScript : les quatre valeurs et les noms des teams se lisent.
- [ ] **Étape 2**, `jeux.spec.ts` : pour chaque carte, `.c-game-card__joueurs` présent si et seulement si
  `jeu.joueurs > 0`, et contient le nombre.
- [ ] **Étape 3**, `selection.spec.ts`, « l'effectif est prêt à mener aux profils, page des joueurs fermée » :
  `/api/v1/selections/tekken-8-open?langue=fr` donne un `joueur` non nul pour chaque ligne ; `ea-fc-27-jeunes` et
  `clash-royale-feminin` donnent `null` partout ; `.p-selection__effectif a` compte 0 sur les trois pages.
- [ ] **Étape 4** : `make e2e-fixtures`, puis
  `make e2e ARGS="tests/jeux.spec.ts tests/jeu.spec.ts tests/selection.spec.ts tests/selections.spec.ts"` vert. Vérifier
  une fois que la mesure de la bande sait échouer (retirer la règle `nth-child(odd)`, puis la remettre). Une donnée de
  démonstration qui manque se signale, elle ne se contourne pas.
- [ ] **Étape 5**, contrôle visuel à 375, 768, 1024, 1440 et 1920 px, FR et EN : relire les captures de `/jeux`,
  `/jeux/tekken-8`, d'une sélection et des démonstrations `c-team-list` et `c-game-card`, face à
  `design/screens/L3-base/Jeux.jpg`. Écarts voulus : « joueurs » et non « joueurs actifs », nombre total de membres
  (« membres », pas « joueurs »), ni Top 10 ni circuits, tout le contenu en mobile. Corriger les défauts dans les
  fichiers du lot, avec leur test d'abord. Cocher ; commit
  `test(web): contrôle les joueurs et les teams des pages des jeux`.

---

### Tâche 6 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make format`, puis `make lint` et `make typecheck` verts.
- [ ] Tests ciblés :
  `make test-cible T="apps/web/src/composants/TeamList apps/web/src/composants/GameCard apps/web/src/app/[langue]/(site)/jeux apps/web/src/app/[langue]/(site)/selections apps/web/src/api apps/web/src/i18n"`.
- [ ] `make coverage-diff BASE=feature/joueurs-teams` : 100 % du code modifié.
- [ ] `make check-generated` ; `make migrations-check` : sans objet (aucune migration dans ce lot).
- [ ] e2e du lot, avec le jeton e2e du superviseur : `make e2e-fixtures`, puis
  `make e2e ARGS="tests/jeux.spec.ts tests/jeu.spec.ts tests/selection.spec.ts tests/selections.spec.ts tests/demo/c-team-list.spec.ts tests/demo/c-game-card.spec.ts"`.
  L'e2e complet est laissé à la CI de la PR (§ 18).
- [ ] `make poids` vert, plafonds inchangés.
- [ ] Périmètre :
  `make devteam-perimetre LOT=6-jeux-selections PLAN=docs/superpowers/plans/joueurs-teams/6-jeux-selections.md BASE=origin/feature/joueurs-teams` ;
  attendu « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée, jamais le plan modifié).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler (dont :
  liens des profils et des annuaires, non vus sur de vraies pages avant le lot 7).
