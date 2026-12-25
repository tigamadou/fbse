# Lot 3 — Blocs de la page jeu — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : livrer `c-game-header` (`GameHeader`), `c-tournament-list` (`TournamentList`), `c-community-list`
(`CommunityList`), la variante claire de `c-stat-tile`, les types de la page jeu, les dictionnaires `fiche-jeu` et les
textes de partage du préfixe `g`. Le lot n'appelle pas l'API : il se prouve par ses démonstrations.

**Architecture** : quatre composants serveur sans état qui reçoivent des données déjà lues. `GameHeader` porte le `h1`,
la mention de langue unique de la page, le bouton du règlement et `SharePanel`. Les deux listes ne portent ni titre de
bloc ni « Voir tout » et ne rendent rien si elles sont vides. `StatTile` gagne `ton`, `'sombre'` par défaut, sans
changement de son rendu actuel. `SharePanel`, `Button`, `Photo`, `Status`, `LangNotice`, `formaterTaille` et
`formaterEcheance` sont réutilisés sans modification.

**Stack** : Next.js 16 (App Router), React 19, TypeScript, SCSS natif, Vitest (+ jsdom, Testing Library), Playwright, axe.

**Spec** : `docs/superpowers/specs/2026-12-25-3a-jeux.md`, § 4, 5, 7, 11 et 14 (« Organisation du travail » ; elle fait
autorité). Maquettes : écrans 14a et 14b (`design/source/Jeux.dc.html`, `design/screens/L3-base/Jeux.jpg`). Plan de la
mission `jeux`, lot 3-blocs-jeu, sur 4 lots.

## Exécution

- **Mission** : `jeux` · **Issue** : à créer
- **Branche** : `feature/jeux-3-blocs-jeu` · **Base** : `feature/jeux` · **Profil** : complet
- **Dépendances** : aucune.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- Un commit par tâche autorisé sur la branche du lot : Conventional Commits en français, une ligne, sans numéro
  d'issue, sans trailer, jamais de co-auteur IA. Jamais de `--force` ni de `--no-verify`.

## Avancement

Statut : ✅ fait · Prochaine tâche : aucune

- [x] **Tâche 1** Types, dictionnaires et textes de partage · `feature/jeux-3-blocs-jeu`
- [x] **Tâche 2** Tokens et variante claire de `c-stat-tile`
- [x] **Tâche 3** `c-tournament-list`
- [x] **Tâche 4** `c-community-list`
- [x] **Tâche 5** `c-game-header`
- [x] **Tâche 6** Vérification du lot

> Reprise : rien à reprendre. `make e2e` complet laissé à la CI (jeton e2e tenu par le lot 2) ; les e2e des quatre composants du lot sont verts.

## Fichiers du lot (exclusifs)

- `apps/web/src/api/fiche-jeu*.ts` [nouveau]
- `apps/web/src/i18n/dictionnaires/fiche-jeu.*` [nouveau]
- `apps/web/src/i18n/dictionnaires/partage.*`
- `apps/web/src/composants/SharePanel/textes.test.ts`
- `apps/web/src/styles/**`
- `apps/web/src/composants/GameHeader/**` [nouveau]
- `apps/web/src/composants/TournamentList/**` [nouveau]
- `apps/web/src/composants/CommunityList/**` [nouveau]
- `apps/web/src/composants/StatTile/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-game-header/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-tournament-list/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-community-list/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-stat-tile/**`
- `apps/web/e2e/tests/demo/c-game-header.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-tournament-list.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-community-list.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-stat-tile.spec.ts`
- `docs/composants/c-game-header.md` [nouveau]
- `docs/composants/c-tournament-list.md` [nouveau]
- `docs/composants/c-community-list.md` [nouveau]
- `docs/composants/c-stat-tile.md`
- `docs/superpowers/plans/jeux/3-blocs-jeu.md` (ce plan : Avancement)

## Fichiers en lecture seule

Tout le reste, en particulier :
`apps/web/src/composants/{SharePanel/*.tsx,DocumentList,Status,Echeances,Photo,LangNotice,Button,Demo}/**`,
`apps/web/src/api/{images,liens,schema.d}.ts`, `apps/web/src/i18n/{formats,dictionnaire,langues,metadonnees}.ts`,
`apps/web/src/i18n/dictionnaires/{jeux,cartes,accueil-cartes}.*`,
`apps/web/src/app/[langue]/(demo)/demo/composants/c-photo/images.ts`, `apps/web/src/{fiches,config}/**`,
`apps/web/src/app/[langue]/(site)/**`, `apps/web/e2e/outils/**`, `apps/api/**`, `scripts/**`.

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. 100 % du code modifié couvert, démonstrations comprises.
- Pas de mock de la base ni de l'ORM ; fabriques pour les données. Ni `retry` ni attente fixe. Ne pas changer le code de
  production pour faire passer un mauvais test : le signaler.
- Toutes les commandes passent par `make` ; `test-cible` et `coverage-diff` ne tournent jamais en même temps.
- Aucun framework CSS ; couleurs, tailles, espacements et points de rupture tirés des tokens seuls ; BEM ; mobile d'abord
  (375 px, puis `mq()`).
- Composants serveur ; contenu et liens utilisables sans JavaScript ; aucun texte en dur ; 30 % de longueur en plus
  pour l'anglais.
- WCAG 2.1 AA (contraste 4,5:1, focus visible, clavier, `prefers-reduced-motion`, zones tactiles de 44 px).
- Noms et signatures du contrat du § 14 : ne pas les changer.
- Dépôt public : démonstrations fictives, aucun visuel d'éditeur, aucun fichier `jeu-*.jpg`, aucun nom de joueur.
- Chaque démonstration suit le modèle existant : `page.tsx` avec `PageDemo` / `Exemple`, métadonnées `indexer: false`,
  404 pour une langue inconnue, `page.test.tsx` (FR, EN, métadonnées, 404). Aucune liste centrale à modifier.

## Décisions de ce lot

| Sujet | Décision | Raison |
|---|---|---|
| Recouvrement de la bannière | Seul le logo chevauche la bannière ; mentions et titre passent dessous (la maquette 14a les fait mordre dessus) | Aucun texte sur une image inconnue : contraste non garanti |
| Bannière absente | Même hauteur, fond `$color-surface-alt`, sans les hachures de la maquette | Spec § 7 « fond neutre » ; les hachures figurent l'emplacement |
| Logo absent | Tuile neutre avec le code du jeu, `aria-hidden` | Même règle que la carte (§ 6) |
| PEGI | Une seule mention, avec « Titre officiel FBSE », à toutes les largeurs (14b l'écrit dans la ligne d'infos) | § 4 « tout le contenu à toutes les largeurs », sans doublon |
| Libellé du règlement | « Règlement fédéral · PDF » à toutes les largeurs (14b : « Règlement ») ; les boutons passent à la ligne | Spec § 7 |
| Langue du fichier | Visible dans le bouton sous `/en` seulement (« · in French ») | Spec § 7 ; règle de `c-document-list` |
| Mention de contenu non traduit | **Une seule**, rendue par `GameHeader`, d'après le genre, la présentation et les tournois | Arbitrage du § 14 ; le lot 4 ne l'ajoute pas |
| Dates | `formaterEcheance` au jour près (« sam. 10 oct. 2026 »), pas « 10 oct. » ni « 04.10.2026 » de la maquette | Formats des Fondations ; midi UTC, aucun décalage |
| Tournoi de plusieurs jours | Deux `<time>` séparés par « – » | Aucun format de période n'existe |
| Statut sur mobile | Montré (14b l'omet) | § 4 |
| Tuile claire | Ni fond, ni bordure, ni équerres ; les traits de la bande sont à la page | La maquette trace une bande continue, découpée selon le nombre de chiffres |

---

### Tâche 1 : types, dictionnaires et textes de partage

**Fichiers :**
- Créer : `apps/web/src/api/fiche-jeu.ts`, `apps/web/src/i18n/dictionnaires/fiche-jeu.{fr,en}.ts`
- Modifier : `apps/web/src/i18n/dictionnaires/partage.{fr,en}.ts`
- Test : `apps/web/src/i18n/dictionnaires/fiche-jeu.test.ts`, `apps/web/src/composants/SharePanel/textes.test.ts`

**Interfaces :**
- Consomme : `ImageServie` (`./images`), `Langue`, `Traduction`.
- Produit :

```ts
// api/fiche-jeu.ts : types seuls ; le lot 4 ajoutera lireFicheJeu
import type { Langue } from '@/i18n/langues';
import type { ImageServie } from './images';

export type TournoiPasse = { slug: string; nom: string; langue: Langue; debut: string; fin: string }; // AAAA-MM-JJ
export type TournoiAnnonce = TournoiPasse & { lieu: string; statut: 'en-cours' | 'a-venir' };

export type FicheJeu = {
  slug: string;
  nom: string;
  code: string;
  actif: boolean;
  editeur: string;
  genre: string;
  presentation: string;
  /** Langue servie du genre et de la présentation, ensemble. */
  langue: Langue;
  format: string;
  plateformes: string[];
  pegi: 3 | 7 | 12 | 16 | 18 | null;
  logo: ImageServie | null;
  banniere: ImageServie | null;
  /** Aperçu de partage. */
  image: ImageServie | null;
  reglement: { format: 'PDF' | 'XLSX'; taille: number; langue_fichier: Langue; adresse: string } | null;
  /** Code vide : aucun lien. */
  lien: { prefixe: string; code: string };
  chiffres: { tournois: number; communautes: number };
  a_venir: TournoiAnnonce[];
  passes: TournoiPasse[];
  communautes: { slug: string; nom: string; membres: number }[];
};
```

```ts
// i18n/dictionnaires/fiche-jeu.fr.ts
const pluriel = (n: number, un: string, plusieurs: string) => (n > 1 ? plusieurs : un);

const ficheJeu = {
  titreOfficiel: 'Titre officiel FBSE',
  horsTitres: 'Ce jeu ne fait plus partie des titres officiels.',
  pegi: (age: number) => `PEGI ${age}`,
  reglement: (format: string) => `Règlement fédéral · ${format}`,
  langueFichier: { fr: 'en français', en: 'en anglais' },
  chiffres: {
    titre: 'Chiffres',
    tournois: (n: number) => pluriel(n, 'tournoi organisé', 'tournois organisés'),
    communautes: (n: number) => pluriel(n, 'communauté', 'communautés'),
  },
  aPropos: 'À propos',
  aVenir: 'Tournois à venir',
  communautes: 'Communautés',
  passes: 'Tournois passés',
  voirTout: 'Voir tout',
  membres: (nombre: string, n: number) => `${nombre} ${pluriel(n, 'membre', 'membres')}`,
  titrePage: (nom: string) => `${nom} — Jeux`,
  description: (nom: string) => `${nom} au Bénin : la page du jeu à la Fédération Béninoise des Sports Électroniques.`,
  image: (nom: string) => `Visuel du jeu ${nom}`,
  panne: {
    titre: 'Jeu',
    indisponible: 'Page du jeu indisponible',
    explication: 'La page du jeu n’a pas pu être chargée.',
  },
  demo: {
    tuileClaire: 'Sur fond clair',
    enTete: {
      titre: 'En-tête d’un jeu',
      cas: {
        complet: 'Complet',
        sansImages: 'Sans bannière ni logo',
        vide: 'Champs facultatifs vides',
        retire: 'Jeu désactivé',
        long: 'Nom long',
        nonTraduit: 'Contenu non traduit',
      },
    },
    tournois: {
      titre: 'Liste de tournois',
      cas: { aVenir: 'À venir, avec liens', passes: 'Passés, sans lien', long: 'Noms longs, sans lieu' },
    },
    communautes: { titre: 'Liste de communautés', cas: { liens: 'Avec liens', sansLiens: 'Sans lien, nom long' } },
    donnees: {
      nom: 'Jeu de démonstration',
      nomLong: 'Championnat interplanétaire des combattants — édition anniversaire collector',
      editeur: 'Studio fictif',
      genre: 'Combat',
      tournoi: 'Open de démonstration',
      tournoiLong: 'Championnat national interclubs de sports électroniques d’Abomey-Calavi — Grande finale',
      lieu: 'Salle fictive, Cotonou',
      communaute: 'Communauté de démonstration',
      communauteLongue: 'Association des joueuses et joueurs de jeux de combat de la commune d’Abomey-Calavi',
    },
  },
};

export default ficheJeu;
```

`fiche-jeu.en.ts` (`Traduction<typeof fr>`), mêmes clés : `'Official FBSE title'`,
`'This game is no longer an official title.'`, `PEGI ${age}`, `Federation rules · ${format}`,
`{ fr: 'in French', en: 'in English' }`, chiffres `'Key figures'`, `'tournament held' / 'tournaments held'`,
`'community' / 'communities'`, `'About'`, `'Upcoming tournaments'`, `'Communities'`, `'Past tournaments'`,
`'See all'`, `member / members`, `` `${nom} — Games` ``,
`` `${nom} in Benin: the game page of the Benin Esports Federation.` ``, `` `${nom} key art` ``, panne
`'Game'`, `'Game page unavailable'`, `'The game page could not be loaded.'`, et la démonstration traduite.

```ts
// partage.fr.ts, dans prefixes
g: { titre: 'Partager le jeu', invitation: 'Scannez pour voir le jeu' },
// partage.en.ts
g: { titre: 'Share the game', invitation: 'Scan to view the game' },
```

- [ ] **Étape 1** : tests, vus en échec :
  - `textes.test.ts` : `test.each` `préfixe g : ses textes (%s)`, FR et EN, valeurs ci-dessus.
  - `fiche-jeu.test.ts` : mêmes clés en FR et EN à toute profondeur (fonction `cles` comme dans
    `i18n/dictionnaire.test.ts`) ; accords à 1 et 2 de `chiffres.tournois`, `chiffres.communautes`, `membres` ; texte
    exact de `horsTitres`, `titreOfficiel`, `reglement('PDF')`, `titrePage`, `description`, `image`, `pegi(12)` dans
    les deux langues.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/i18n apps/web/src/composants/SharePanel"` et `make typecheck` verts ;
  commit `feat(site): ajoute les types et les textes de la page jeu`.

---

### Tâche 2 : tokens et variante claire de `c-stat-tile`

**Fichiers :**
- Modifier : `apps/web/src/styles/abstracts/_tokens.scss`, `apps/web/src/composants/StatTile/{StatTile.tsx,stat-tile.scss}`,
  `…/c-stat-tile/{page.tsx,demo-stat-tile.scss}`, `docs/composants/c-stat-tile.md`
- Test : `apps/web/src/styles/tokens.test.ts`, `apps/web/src/composants/StatTile/StatTile.test.tsx`,
  `…/c-stat-tile/page.test.tsx`, `apps/web/e2e/tests/demo/c-stat-tile.spec.ts`

**Interfaces :**
- Consomme : `fiche-jeu` (tâche 1) pour les libellés de la démonstration.
- Produit : `StatTile(p: { valeur: number; libelle: string; langue: Langue; ton?: 'sombre' | 'clair' })` ; tokens

```scss
// dans $type-scale : valeur d'un chiffre sur fond clair
'stat-clair': (
  mobile: 22px,
  desktop: 30px,
  lh: 1.2,
),
// Page jeu
$game-banner-height: (
  'base': 72px,
  'md': 120px,
);
$game-logo-size: (
  'base': 80px,
  'md': 128px,
);
```

- [ ] **Étape 1** : tests, vus en échec :
  - `tokens.test.ts` : les quatre valeurs de `$game-banner-height` et `$game-logo-size` ; la ligne
    `['stat-clair', '22px', '30px', '1.2']`.
  - `StatTile.test.tsx` : le test existant (balisage exact, sans `ton`) **reste tel quel** ; `ton="sombre"` rend le même
    balisage ; `ton="clair"` rend `class="c-stat-tile c-stat-tile--clair"`, valeur finale comprise.
  - `page.test.tsx` : un exemple clair de deux tuiles (`data-cas="clair"`, sans `sombre`) ; 11 tuiles au lieu de 9.
  - e2e : la tuile claire a un fond transparent, aucune bordure, `::before` sans contenu et un texte `#141414` ; la tuile
    sombre garde bordure et équerres ; sa valeur finale est affichée en mouvement réduit.
- [ ] **Étape 2** : implémenter. Classe jointe seulement pour `'clair'`. En fin de feuille :

```scss
&--clair {
  padding: sp(4) sp(5);
  border: 0;
  border-radius: 0;
  background: none;
  color: $color-ink;

  @include mq(lg) {
    padding: sp(5) sp(6);
  }

  &::before,
  &::after {
    content: none;
  }

  .c-stat-tile__valeur {
    @include type(stat-clair);
  }

  .c-stat-tile__libelle {
    font-weight: $weight-regular;
    color: $color-ink-2;
  }
}
```

  Libellés de l'exemple : `t.chiffres.tournois(38)` et `t.chiffres.communautes(9)` ; titre : `t.demo.tuileClaire`.
  `Compteur.tsx` ne change pas. La fiche décrit `ton` et les pages qui emploient chaque variante.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/styles apps/web/src/composants/StatTile apps/web/src/app/[langue]/(demo)/demo/composants/c-stat-tile"`,
  `make e2e ARGS="tests/demo/c-stat-tile.spec.ts"` ; commit `feat(site): ajoute la variante claire de c-stat-tile`.

---

### Tâche 3 : `c-tournament-list`

**Fichiers :**
- Créer : `apps/web/src/composants/TournamentList/{TournamentList.tsx,tournament-list.scss}`,
  `…/c-tournament-list/page.tsx`, `docs/composants/c-tournament-list.md`
- Test : `…/TournamentList/TournamentList.test.tsx`, `…/c-tournament-list/page.test.tsx`,
  `apps/web/e2e/tests/demo/c-tournament-list.spec.ts`

**Interfaces :**
- Consomme : `TournoiAnnonce`, `TournoiPasse` ; `Status` ; `formaterEcheance` (`../Echeances/dates`) ; `$event-date-width`.
- Produit :

```ts
export function TournamentList(p: { langue: Langue; adresses: (string | undefined)[] } &
  ({ type: 'a-venir'; tournois: TournoiAnnonce[] } | { type: 'passes'; tournois: TournoiPasse[] })): ReactNode;
```

`adresses[i]` va avec `tournois[i]` et est déjà localisée. Balisage :

```tsx
<ul role="list" className={`c-tournament-list c-tournament-list--${type}`}>
  <li className="c-tournament-list__element">
    {/* <Link prefetch={false} className="c-tournament-list__ligne" href> avec adresse ; sinon <div> de même classe */}
    <span className="c-tournament-list__nom" lang={lang}>{nom}</span>
    <span className="c-tournament-list__date">
      <time dateTime={debut}>…</time>
      {fin !== debut && <> – <time dateTime={fin}>…</time></>}
    </span>
    {/* « a-venir » seulement */}
    {lieu && <span className="c-tournament-list__lieu" lang={lang}>{lieu}</span>}
    <span className="c-tournament-list__statut"><Status statut={statut} langue={langue} /></span>
  </li>
</ul>
```

Des espaces (`{' '}`) séparent les morceaux : le nom accessible du lien reste lisible. Aucun titre (`h2`, `h3`).

- [ ] **Étape 1** : tests, vus en échec :
  - liste vide → `''`, pour les deux types ;
  - ordre reçu conservé ; « sam. 10 oct. 2026 » / « Sat 10 Oct 2026 » (mêmes sorties que `formaterDate`) ;
    `dateTime="2026-10-10"` ; `fin === debut` : un seul `<time>` ; sinon deux, séparés par « – » ;
  - `process.env.TZ = 'Pacific/Kiritimati'` puis `'Pacific/Pago_Pago'` (`vi.stubEnv`) : le jour écrit ne change pas ;
  - `lieu` vide : aucun élément `__lieu` ; `passes` : ni lieu ni statut ;
  - statuts « En cours » / « À venir » et leurs équivalents anglais ;
  - `lang` sur nom et lieu seulement si la langue servie diffère ;
  - adresse présente : un seul lien par ligne, qui la porte telle quelle ; `undefined` : aucun `<a>`.
- [ ] **Étape 2** : implémenter. Style (`min-width: 0`, `overflow-wrap: anywhere` sur la liste) :
  - `--a-venir` : ligne en `flex-wrap`, `__nom` et `__statut` en `flex-basis: 100%`, date et lieu sur une même rangée ;
    séparateur `.c-tournament-list__date:has(+ .c-tournament-list__lieu)::after { content: '·'; }`. À partir de `md`,
    grille `$event-date-width minmax(0, 1fr) auto`, zones `'date nom statut' 'date lieu statut'`, sans point ; un tournoi
    sans lieu ne laisse pas de rangée vide. Trait `$color-line` sous chaque ligne, `min-height: sp(14)`.
  - `--passes` : grille d'une colonne, deux à partir de `md`, quatre à partir de `lg`, `gap: sp(3)` ; carte bordée
    (`$radius-box`, `padding: sp(4)`), date au-dessus du nom (`order: -1`), nom en `$weight-bold`.
  - Survol : fond `$color-surface-alt`, seulement sur les liens.
  - Démonstration : trois cas (`data-cas` `a-venir`, `passes`, `long`), adresses `'#'` pour le premier, données fictives,
    un tournoi de trois jours.
- [ ] **Étape 3** : e2e (`verifierDemo` ; aucun débordement à 375 px avec le nom long ; liens ≥ 44 px par
  `zonesTropPetites` ; à partir de 768 px la date est à gauche du nom, au-dessous elle est sous lui ; sans JavaScript les
  liens sont là), captures relues à 375, 768, 1024, 1440 et 1920 px, fiche ; commit
  `feat(site): ajoute c-tournament-list`.

---

### Tâche 4 : `c-community-list`

**Fichiers :**
- Créer : `apps/web/src/composants/CommunityList/{CommunityList.tsx,community-list.scss}`,
  `…/c-community-list/page.tsx`, `docs/composants/c-community-list.md`
- Test : `…/CommunityList/CommunityList.test.tsx`, `…/c-community-list/page.test.tsx`,
  `apps/web/e2e/tests/demo/c-community-list.spec.ts`

**Interfaces :**
- Consomme : `FicheJeu['communautes']`, `fiche-jeu.membres`, `formaterNombre`.
- Produit :
  `CommunityList(p: { communautes: FicheJeu['communautes']; langue: Langue; adresses: (string | undefined)[] }): ReactNode`.

```tsx
<ul role="list" className="c-community-list">
  <li>
    {/* <Link prefetch={false} className="c-community-list__ligne" href> ou <div> */}
    <span className="c-community-list__nom">{nom}</span>{' '}
    <span className="c-community-list__membres">{t.membres(formaterNombre(membres, langue), membres)}</span>
  </li>
</ul>
```

- [ ] **Étape 1** : tests, vus en échec : liste vide → `''` ; ordre reçu ; « 1 membre », « 312 membres », « 1 200
  membres » (séparateur de `formaterNombre`) et `members` ; adresses présentes, absentes et mêlées.
- [ ] **Étape 2** : implémenter. Ligne `flex`, `justify-content: space-between`, `gap: sp(3)`, `min-height: $control-lg`,
  trait `$color-line` ; nom `min-width: 0; overflow-wrap: anywhere` ; membres `$color-ink-2`, `type(meta)`, sans retour à
  la ligne. Démonstration : `data-cas` `liens` et `sans-liens`.
- [ ] **Étape 3** : e2e (`verifierDemo`, débordement à 375 px, liens ≥ 44 px), contrôle visuel aux cinq largeurs, fiche ;
  commit `feat(site): ajoute c-community-list`.

---

### Tâche 5 : `c-game-header`

**Fichiers :**
- Créer : `apps/web/src/composants/GameHeader/{GameHeader.tsx,game-header.scss}`, `…/c-game-header/page.tsx`
  (et `demo-game-header.scss` si besoin), `docs/composants/c-game-header.md`
- Test : `…/GameHeader/GameHeader.test.tsx`, `…/c-game-header/page.test.tsx`,
  `apps/web/e2e/tests/demo/c-game-header.spec.ts`

**Interfaces :**
- Consomme : `FicheJeu`, `LienCourt` (`@/api/liens`), `Photo`, `Button`, `SharePanel`, `LangNotice`, `formaterTaille`
  (`../DocumentList/taille`), `fiche-jeu`, tokens de la tâche 2, préfixe `g` de la tâche 1.
- Produit : `GameHeader(p: { jeu: FicheJeu; langue: Langue; lien: LienCourt | null }): ReactNode`. Élément pleine
  largeur qui contient son propre `.l-container` : la page le pose directement dans `<main>`.

```tsx
<header className="c-game-header">
  <div className="c-game-header__banniere">
    <div className="c-game-header__image">{banniere && <Photo image={banniere} prioritaire sizes="(min-width: 1440px) 1440px, 100vw" />}</div>
  </div>
  <div className="l-container c-game-header__contenu">
    <div className="c-game-header__logo" aria-hidden={logo ? undefined : true}>
      {logo ? <Photo image={logo} sizes="(min-width: 768px) 128px, 80px" /> : <span className="c-game-header__code">{code}</span>}
    </div>
    <div className="c-game-header__texte">
      <p className="c-game-header__mentions">
        <span className={actif ? 'c-game-header__officiel' : 'c-game-header__retire'}>{actif ? t.titreOfficiel : t.horsTitres}</span>{' '}
        {pegi !== null && <span className="c-game-header__pegi">{t.pegi(pegi)}</span>}
      </p>
      <h1 className="c-game-header__titre">{nom}</h1>
      {/* infos : éditeur, genre (lang si servi autrement), format, plateformes.join(' · ') ; vides retirés ;
          aucun <ul> si la liste est vide */}
      <ul role="list" className="c-game-header__infos">…</ul>
      {nonTraduit && <LangNotice langue={langue} langueServie="fr" />}
    </div>
    {(reglement || lien) && (
      <div className="c-game-header__actions">
        {reglement && (
          <Button variante="tertiaire" href={reglement.adresse} download hrefLang={reglement.langue_fichier}>
            {t.reglement(reglement.format)}
            {langue === 'en' && ` · ${t.langueFichier[reglement.langue_fichier]}`}
            <span className="u-sr-only">{`, ${formaterTaille(reglement.taille, langue)}`}</span>
          </Button>
        )}
        {lien && <SharePanel lien={lien} langue={langue} />}
      </div>
    )}
  </div>
</header>
```

```ts
const nonTraduit =
  (Boolean(jeu.genre || jeu.presentation) && jeu.langue !== langue) ||
  [...jeu.a_venir, ...jeu.passes].some((tournoi) => tournoi.langue !== langue);
```

Si `Button` rend le texte en plusieurs nœuds espacés par son `gap`, envelopper le libellé dans un seul `<span>`.

- [ ] **Étape 1** : tests, vus en échec (fabrique `fiche(partiel)` dans le fichier de test) :
  - un seul `h1`, le nom ;
  - avec bannière et logo : deux images, `alt=""`, bannière `loading="eager"` ; sans bannière : bandeau présent, aucune
    image ; sans logo : code dans une tuile `aria-hidden="true"` ;
  - actif : « Titre officiel FBSE » ; désactivé : la phrase de remplacement, jamais la mention ; FR et EN ;
  - `pegi` 12 → « PEGI 12 » ; `null` → rien ;
  - éditeur, genre, format vides et plateformes `[]` : éléments absents ; tous vides : aucun `__infos` ; aucun « · » en
    tête ou en fin ;
  - règlement : `href`, `download`, `hrefLang`, « Règlement fédéral · PDF » puis « · XLSX », taille dans `u-sr-only`
    (« , 1,2 Mo ») ; FR : aucune langue écrite ; EN : « in French » ; `null` : aucun lien de téléchargement ;
  - lien : le déclencheur « Partager » et le titre « Partager le jeu » ; `null` : aucun ; ni règlement ni lien : aucun
    `__actions` ;
  - mention de langue : une seule, pour genre non traduit, présentation seule, tournoi à venir, tournoi passé ; aucune si
    tout est servi dans la langue ou si genre et présentation vides ; `lang="fr"` sur le genre.
- [ ] **Étape 2** : implémenter. Style :
  - `__banniere` : fond `$color-surface-alt`, hauteur `map.get($game-banner-height, …)` ; `__image` :
    `max-width: $container-max`, centrée, hauteur 100 % ; `.c-photo` : hauteur 100 %, `object-fit: cover`.
  - `__logo` : côté `$game-logo-size`, `margin-top` négative (`sp(8)`, puis `sp(12)` à partir de `md`),
    `position: relative`, fond `$color-surface`, bordure `$color-line`, `$radius-card`, `overflow: hidden` ; `.c-photo` :
    `height: 100%; object-fit: contain`. `__code` centré, `type(jeu-code)`, `$color-ink-2`.
  - `__contenu` : colonne sous `md` ; grille `auto minmax(0, 1fr)` à partir de `md`, actions sur leur rangée ; à partir
    de `lg`, `auto minmax(0, 1fr) auto`, actions alignées en bas. `padding-bottom: sp(5)`, puis `sp(8)`.
  - `__titre` : `display-title(h1)`, `overflow-wrap: anywhere` ; `__texte` : `min-width: 0`.
  - `__mentions` : `flex-wrap`, `gap: sp(2)` ; chaque mention bordée (`$radius-chip`, `type(meta)`, `min-height: sp(6)`),
    PEGI bordé `$color-ink` en gras.
  - `__infos` : `flex-wrap`, `$color-ink-2` ; sous `md`, `li:not(:last-child)::after { content: '·'; }` ; à partir de
    `md`, sans point, `column-gap: sp(6)`.
  - `__actions` : `flex-wrap`, `gap: sp(2)`, chaque enfant `flex: 1 1 auto` ; à partir de `md`, `flex: none`.
  - Démonstration : six cas (`data-cas` `complet`, `sans-images`, `vide`, `retire`, `long`, `non-traduit`) ; images par
    `imageDemo` ; règlement fictif à l'adresse `/demo/photo-1-480.svg` ; lien fictif (préfixe `g`, code `demo`, adresse
    bâtie comme dans la démonstration de `c-share-panel`, à relire avant d'écrire) ; `non-traduit` : `langue: 'fr'` sur le
    contenu quelle que soit la page.
- [ ] **Étape 3** : e2e : `verifierDemo` ; à 375 px, nom long sans débordement, boutons d'au moins 44 px et dans l'écran
  (en `/en` aussi) ; logo à cheval sur la bannière, titre entièrement dessous, aux cinq largeurs ; clic sur le règlement →
  évènement `download` ; « Partager » ouvre le dialogue « Partager le jeu » ; sans JavaScript, règlement et partage sont
  des liens. Contrôle visuel aux cinq largeurs contre 14a et 14b, fiche ; commit `feat(site): ajoute c-game-header`.

---

### Tâche 6 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src/api/fiche-jeu.ts apps/web/src/i18n apps/web/src/styles apps/web/src/composants/SharePanel apps/web/src/composants/StatTile apps/web/src/composants/TournamentList apps/web/src/composants/CommunityList apps/web/src/composants/GameHeader apps/web/src/app/[langue]/(demo)/demo/composants"`
  (retirer le chemin du fichier de types si la cible le refuse faute de test).
- [ ] `make coverage-diff BASE=feature/jeux` : 100 % du code modifié.
- [ ] `make check-generated` et `make migrations-check` : sans objet (ni API ni migration), les lancer quand même.
- [ ] `make e2e-fixtures` puis `make e2e` avec le jeton e2e du superviseur (dont l'accueil et la présentation, inchangés).
- [ ] `make poids` : aucune page livrée ; le lancer quand même, l'accueil et la présentation emploient `c-stat-tile`.
- [ ] Périmètre :
  `make devteam-perimetre LOT=3-blocs-jeu PLAN=docs/superpowers/plans/jeux/3-blocs-jeu.md BASE=origin/feature/jeux` ;
  attendu : « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée, jamais le plan modifié pour la faire
  disparaître).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.

## Points de revue

1. Signatures, types et noms du contrat du § 14 inchangés ; aucun composant réutilisé modifié.
2. `c-stat-tile` sans `ton` : balisage et rendu identiques sur l'accueil et la présentation.
3. Aucun champ vide ne laisse de libellé, de séparateur, de liste ou de conteneur orphelin ; liste vide : rien.
4. Jeu désactivé : la phrase remplace la mention ; règlement et partage restent.
5. Dates identiques quel que soit le fuseau de la machine ; période de plusieurs jours lisible.
6. Une seule `c-lang-notice` ; `lang` sur chaque contenu resté en français.
7. Sans JavaScript : règlement, partage et liens fonctionnent, valeurs finales affichées.
8. Aucun débordement à 375 px avec noms longs, FR et EN ; aucune valeur de style hors tokens.

Pour toute UI : un test e2e **et** un contrôle visuel à 375, 768, 1024, 1440 et 1920 px.
