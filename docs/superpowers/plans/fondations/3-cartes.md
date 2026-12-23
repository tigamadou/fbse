# Cartes, statuts et résultats — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : livrer `c-status`, `c-label`, `c-card`, `c-match-row` et `c-podium`, avec leur démonstration, leur test
navigateur et leur fiche.

**Architecture** : composants serveur purs, sans appel à l'API ni JavaScript navigateur. Ils reçoivent leurs données et
`langue` en propriétés, et lisent leurs libellés dans le dictionnaire `cartes`.

**Stack** : Next.js 16, React 19, TypeScript, SCSS natif (BEM), Vitest (`renderToStaticMarkup`), Playwright et axe.

**Spec** : `docs/superpowers/specs/2026-12-23-1-fondations.md` (section « Organisation du travail » ; elle fait autorité).
Plan de la mission `fondations`, lot 3-cartes sur 11.

## Exécution

- **Mission** : `fondations` · **Issue** : à créer
- **Branche** : `feature/fondations-3-cartes` · **Base** : `feature/fondations` · **Profil** : web
- **Dépendances** : `1-socle` (lots qui doivent être fusionnés dans la base avant de démarrer).
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne, au format
  Conventional Commits en français, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon,
  aucun commit sans demande explicite. Jamais de commit sur `develop` ni `main`, jamais de `--force`, jamais de
  `--no-verify`.

## Avancement

Statut : ✅ terminé · Prochaine tâche : aucune

- [x] **Tâche 1** Dictionnaire et `c-status` · `feature/fondations-3-cartes`
- [x] **Tâche 2** `c-label`
- [x] **Tâche 3** `c-card` compacte (joueur, team, tournoi)
- [x] **Tâche 4** `c-card` avec photo (tournoi)
- [x] **Tâche 5** `c-match-row`
- [x] **Tâche 6** `c-podium`
- [x] **Tâche 7** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours
de tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la prochaine
étape.

## Fichiers du lot (exclusifs)

- `apps/web/src/composants/Status/**` [nouveau]
- `apps/web/src/composants/Label/**` [nouveau]
- `apps/web/src/composants/Card/**` [nouveau]
- `apps/web/src/composants/MatchRow/**` [nouveau]
- `apps/web/src/composants/Podium/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-status/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-label/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-card/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-match-row/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-podium/**` [nouveau]
- `apps/web/e2e/tests/demo/c-status.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-label.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-card.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-match-row.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-podium.spec.ts` [nouveau]
- `docs/composants/c-status.md` [nouveau]
- `docs/composants/c-label.md` [nouveau]
- `docs/composants/c-card.md` [nouveau]
- `docs/composants/c-match-row.md` [nouveau]
- `docs/composants/c-podium.md` [nouveau]
- `apps/web/src/i18n/dictionnaires/cartes.*` [nouveau]
- `docs/superpowers/plans/fondations/3-cartes.md` (ce plan : Avancement)

## Fichiers en lecture seule

Tout le reste, notamment :

- `apps/web/src/styles/**` (tokens, mixins) ;
- `apps/web/src/i18n/{langues,dictionnaire,formats}.ts` ;
- `apps/web/src/composants/Demo/**`, `apps/web/e2e/outils/**`, la démonstration `c-button` (modèle à suivre) ;
- `design/**`.

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue** (jamais de modification de ces fichiers depuis ce lot).

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock ; 100 % du code modifié couvert ; ni `retry` ni attente fixe ;
  ne jamais changer le code de production pour faire passer un mauvais test. Toutes les commandes passent par `make`.
- Avant la tâche 1, lire dans le code fusionné du socle : `_tokens.scss` (nom du fond « À venir »), `PageDemo`,
  `Exemple`, `verifierDemo`, la page de démonstration `c-button` (forme de `params`, titre). S'il manque un token,
  s'arrêter.
- Composants serveur : aucun `'use client'`. Aucun texte en dur : libellés dans `cartes.{fr,en}.ts` (`export default`),
  lus par `choisir(langue, { fr, en })`. Les valeurs du dictionnaire sont des chaînes (singulier et pluriel en deux clés).
- Dossier `XY/`, fichiers `XY.tsx`, `XY.test.tsx`, `x-y.scss` importé par le composant ; `@use 'abstracts' as *;`.
- **Rajdhani partout** : noms et titres de carte, rangs et scores, statut sur photo en `$font-display`, `$weight-bold`. Capitales pour les titres de tournoi ; **les noms de joueurs et de teams gardent leur casse** (`xX_Zed` n'est pas `XX_ZED`). Le reste en Geist, graisses 400, 500 ou 700 seulement (jamais `$weight-semibold` en Geist).
- Aucune couleur en dur ; `font-size`, `margin`, `padding`, `gap`, `border-radius`, `box-shadow` sans px ni rem écrits
  (`sp()`, `type()`, tokens). Texte gris : `$color-ink-3` au minimum, jamais `$color-ink-4`.
- Mobile d'abord. Flex et grilles : `min-width: 0` et `overflow-wrap: anywhere` sur tout texte venu des données.
- Les `href` reçus sont déjà localisés par l'appelant. Liens : `<a>`.
- **Aucune image réelle de jeu ni photo dans le dépôt** (dépôt public) : la démonstration dessine son illustration en
  SVG (voir tâche 4).

## Points de revue

1. Le statut se lit en toutes lettres dans les deux versions ; la couleur et la pastille ne portent rien seules.
2. Chaque carte contient exactement un `<a>` et reste entièrement cliquable, sans JavaScript.
3. Vainqueur : graisse, et « Vainqueur : … » caché pour les lecteurs d'écran ; jamais la couleur seule.
4. Podium : ordre du DOM 1, 2, 3 ; ordre visuel 2, 1, 3 ; ex æquo lisible.
5. § 11 « Composants » : page de démonstration, fiche, tous les états, texte long, contenu absent, version anglaise,
   aucune erreur axe aux cinq largeurs, aucune animation avec mouvement réduit.
6. § 5 : zone tactile ≥ 44 px, anneau de focus visible, aucun débordement avec +30 % de texte.

Pour toute UI : un test e2e **et** un contrôle visuel à 375, 768, 1024, 1440 et 1920 px.

---

### Tâche 1 : dictionnaire et `c-status`

**Fichiers :**
- Créer : `apps/web/src/i18n/dictionnaires/cartes.{fr,en}.ts`, `apps/web/src/composants/Status/{Status.tsx,status.scss}`,
  démonstration `c-status/page.tsx`, `docs/composants/c-status.md`
- Test : `Status/Status.test.tsx`, `apps/web/e2e/tests/demo/c-status.spec.ts`

**Interfaces :**
- Consomme : `Langue`, `choisir`, `Traduction`, `PageDemo`, `Exemple`, `verifierDemo`.
- Produit :

```ts
export const STATUTS = ['a-venir', 'inscriptions-ouvertes', 'en-cours', 'en-direct', 'termine', 'annule'] as const;
export type Statut = (typeof STATUTS)[number];
export function Status(p: { statut: Statut; langue: Langue; surPhoto?: boolean }): ReactNode;
```

Balisage : `<span class="c-status c-status--<statut>[ c-status--sur-photo]"><span class="c-status__point" aria-hidden="true"></span>Libellé</span>`.

| Statut | Français / anglais | Teintée : fond, texte, pastille | Sur photo (fond `$color-surface`) : texte, pastille |
|---|---|---|---|
| `a-venir` | À venir / Upcoming | token « À venir » (#F0F0F0), `ink-2`, `ink-4` | `ink-2`, `ink-4` |
| `inscriptions-ouvertes` | Inscriptions ouvertes / Registration open | `green-tint`, `green-text`, `green` | `green-text`, `green` |
| `en-cours` | En cours / In progress | `green-tint`, `green-text`, `green` | `green-text`, `green` |
| `en-direct` | En direct / Live | `red-tint`, `red-text`, `red` | `red-text`, `red` |
| `termine` | Terminé / Finished | `ink-2`, `on-dark`, `on-dark` | `ink-2`, `ink-2` |
| `annule` | Annulé / Cancelled | `surface-alt`, `ink-3`, `ink-4`, texte barré | `ink-3`, `ink-4`, texte barré |

Mesures : `inline-flex`, `gap: sp(2)`, `min-height: sp(6)`, `padding: 0 sp(2)`, `$radius-chip`, pastille ronde de
`sp(2)`, `type(meta)`. Teintée : Geist 500. Sur photo : `$font-display` 700, capitales, `letter-spacing: 0.06em`.

- [ ] **Étape 1** : tests, à voir échouer.
  - `écrit chaque statut en toutes lettres en français et en anglais` : pour les 6 × 2, le texte du tableau est présent.
  - `la pastille est cachée aux lecteurs d'écran` : `aria-hidden="true"`.
  - `la version sur photo ajoute son modificateur et garde le libellé`.
  - e2e : `verifierDemo(page, info, 'c-status')` ; `les six statuts sont lisibles, teintés et sur photo` (chaque libellé
    visible deux fois, FR puis `/en`).
- [ ] **Étape 2** : implémenter. Démonstration : les six teintés, les six sur photo (dans `Exemple sombre`), texte long
  (statuts dans un conteneur étroit). Un « contenu absent » n'existe pas : le statut est obligatoire, le noter dans la fiche.
- [ ] **Étape 3** : tout vert ; cocher ; commit `feat(web): ajoute le composant c-status`.

### Tâche 2 : `c-label`

**Fichiers :** `Label/{Label.tsx,label.scss,Label.test.tsx}`, démonstration `c-label/`, `c-label.spec.ts`, `c-label.md`,
deux clés dans `cartes.{fr,en}.ts`.

**Interfaces :** Produit `Label(p: { type: 'officiel' | 'communautaire'; langue: Langue; dense?: boolean }): ReactNode`.

Libellés : « Officiel FBSE » / « FBSE official », « Communautaire » / « Community ». Encadrée : `min-height: sp(8)`,
`padding: 0 sp(3)`, bordure 1 px `$color-line`, `$radius-chip`, `type(label)` 500 ; `communautaire` en `ink-2`.
Dense (`c-label--dense`) : sans cadre, `type(meta)` 500 en `ink-2`, pastille `$color-green` `aria-hidden` pour
`officiel` seulement.

- [ ] **Étape 1** : tests : `écrit le label dans les deux langues` ; `la version dense officielle porte une pastille
  décorative` ; `le label communautaire n'a jamais de pastille verte`. e2e : `verifierDemo(page, info, 'c-label')`.
- [ ] **Étape 2** : implémenter ; démonstration avec les quatre variantes, FR et EN.
- [ ] **Étape 3** : tout vert ; cocher ; commit `feat(web): ajoute le composant c-label`.

### Tâche 3 : `c-card` compacte

**Fichiers :** `Card/{Card.tsx,card.scss,Card.test.tsx,initiales.ts,initiales.test.ts}`, démonstration `c-card/page.tsx`,
`c-card.spec.ts`, `c-card.md`.

**Interfaces :** consomme `Status`, `Label`, `formaterDate`, `formaterNombre`. Produit :

```ts
type Image = { src: string; srcSet?: string; sizes?: string };
type Commun = { langue: Langue; href: string; niveau?: 2 | 3 | 4 };   // niveau du titre, 3 par défaut
export type CarteJoueur = Commun & { type: 'joueur'; pseudo: string; departement?: string; team?: string;
  jeux?: string[]; image?: Image };
export type CarteTeam = Commun & { type: 'team'; nom: string; tag: string; jeu?: string; ville?: string;
  joueurs?: number; podiums?: number; image?: Image };
export type CarteTournoi = Commun & { type: 'tournoi'; titre: string; code: string; statut: Statut;
  label?: 'officiel' | 'communautaire'; date?: Date; lieu?: string; inscrits?: number; places?: number;
  image?: Image; avecPhoto?: boolean };
export function Card(p: CarteJoueur | CarteTeam | CarteTournoi): ReactNode;
export function initiales(nom: string): string; // Card/initiales.ts
```

Structure : `<article class="c-card c-card--<type>">`, titre `<hN class="c-card__titre"><a class="c-card__lien">` en
premier dans le DOM, puis les métadonnées. Vignette et image décoratives (`alt=""`, repli `aria-hidden="true"`), placées
à gauche ou en haut par CSS. `<img loading="lazy" decoding="async" width height>`, avec
`// eslint-disable-next-line @next/next/no-img-element -- adresses S3 et srcset fournis par l'appelant`.

- Carte : `position: relative`, fond `surface`, bordure 1 px `$color-line`, `$radius-card`, `$shadow-card`, `padding: sp(4)`.
- Un seul lien : `.c-card__lien::after { content: ''; position: absolute; inset: 0; }`. Anneau :
  `.c-card__lien:focus-visible::after { @include focus-ring; }`, sans double anneau sur le texte.
- Survol : `border-color: $color-ink-4` (`Teams.dc.html`), la carte ne bouge pas.
- Titre de tournoi : `@include display-title(h3)`. Nom de joueur ou de team : `$font-display`, `$weight-bold`, `type(h3)`, sans capitales forcées.
- Joueur : avatar rond `$avatar-md` (52 px), repli initiales sur `surface-alt` ; lignes « Littoral · [CTN] Cotonou Titans » (`ink-2`)
  et jeux (`ink-3`), jointes par « · ». Une ligne sans donnée n'est pas rendue.
- Team : vignette carrée `$avatar-md` (rayon `$radius-button`), repli = `tag` en `on-dark` sur `$color-ink` ; titre suivi de
  « [CTN] » (`ink-3`) ; « EA FC 27 · Cotonou » ; « 8 joueurs · 5 podiums » (`1 joueur`, `1 podium` au singulier).
- Tournoi : en-tête = vignette `sp(10)` (repli = `code` en `$font-mono` sur `surface-alt`, bordée), `Label dense`, `Status`
  poussé à droite, avec retour à la ligne ; titre ; « date · lieu » ; « 96 / 128 inscrits » / « 96 / 128 registered ».
  Sans `places` : « 96 inscrits ». Sans `inscrits` : rien. **Aucune barre de progression** (§ 3).
- `initiales` : deux premiers mots → leurs initiales ; un seul mot → ses deux premiers caractères ; majuscules ;
  découpage sur espaces, `_` et `-` ; par points de code (`Array.from`) ; chaîne vide → `''`.

- [ ] **Étape 1** : tests.
  - `initiales` : `'Cotonou Titans'`→`CT`, `'Kpakpato'`→`KP`, `'Dossou_FC'`→`DF`, `'ɔlá'`→`ƆL`, `''`→`''`.
  - `chaque type de carte contient un seul lien, qui porte le nom` : une occurrence de `<a ` vers `href`.
  - `sans image, affiche initiales, tag ou code` et aucun `<img`.
  - `avec image, l'image est décorative et différée` : `alt=""`, `loading="lazy"`, `srcSet` transmis.
  - `n'écrit ni séparateur orphelin ni ligne vide quand les données manquent`.
  - `accorde joueur et podium au singulier` ; `écrit le nombre d'inscrits, sans barre` (`formaterNombre`, pas de
    `<progress`) ; `date le tournoi avec formaterDate dans la langue`.
  - e2e : `verifierDemo(page, info, 'c-card')` ; `un clic loin du titre suit le lien de la carte` (clic dans un coin,
    `toHaveURL(/#joueur$/)`), répété sous `javaScriptEnabled: false` ; `au clavier, le focus entoure la carte`
    (`outline-style` du `::after` différent de `none`) ; `le survol fonce la bordure sans déplacer la carte` ;
    `un nom très long ne déborde pas` (`scrollWidth <= clientWidth` sur la carte) ; `le titre de tournoi est en Rajdhani capitales, le nom d'un joueur garde sa casse` (`text-transform`).
- [ ] **Étape 2** : implémenter. Démonstration : les trois types, avec et sans image, champs absents, noms longs
  (+30 % et un mot de 40 caractères sans espace), grille d'une colonne puis `mq(md)` deux ou trois ; version anglaise.
  `href` de démonstration : ancres (`#joueur`, `#team`, `#tournoi`), jamais une page absente.
- [ ] **Étape 3** : tout vert ; cocher ; commit `feat(web): ajoute la carte compacte joueur, team et tournoi`.

### Tâche 4 : `c-card` avec photo

**Fichiers :** `Card/*`, `c-card/page.tsx`, `c-card/illustration.ts`, `c-card.spec.ts`, `c-card.md`.

**Interfaces :** `CarteTournoi.avecPhoto: true` produit `c-card c-card--photo`. Référence : classes `.tc`, `.pic`,
`.tc-st` d'`Accueil.dc.html` et sa capture, qui ne montrent que **photo, statut et titre** : `label`, `date`, `lieu`,
`inscrits` sont ignorés dans cette variante (l'écrire dans la fiche).

- Média : `aspect-ratio: 16 / 9`, `overflow: hidden`, fond `$color-dark-2`, image `object-fit: cover`. Voile :
  `linear-gradient` en `color-mix(in srgb, $color-ink <n>%, transparent)`, 85 % en bas, 10 % à 55 %, 35 % en haut.
- `Status surPhoto` à `sp(3)` du haut et de la gauche. Titre sous la photo, `padding: sp(5)`.
- Sans image : fond `$color-surface-grey` avec `code` centré en `$font-display` `ink-2`, sans voile.
- Survol : l'image passe à `scale(1.06)` (`transition: transform $dur-slow $ease-out`), bordure inchangée ;
  `@include reduced-motion` : ni transition ni agrandissement.
- `illustration.ts` : `export const ILLUSTRATION: string`, `data:image/svg+xml,…` de formes abstraites, sans couleur
  écrite (remplissage par défaut avec `fill-opacity`). Aucun fichier image.

- [ ] **Étape 1** : tests : `la variante photo montre le statut blanc et un seul lien` ; `sans image, affiche le code du
  jeu sur fond neutre` ; `n'affiche ni date ni inscrits`. e2e : `le survol agrandit la photo` (`transform` différent de
  `none`, via `toHaveCSS`, sans attente) ; `mouvement réduit : la photo ne bouge pas`
  (`page.emulateMedia({ reducedMotion: 'reduce' })`) ; `le titre passe sous la photo, le statut dessus` (boîtes).
- [ ] **Étape 2** : implémenter ; ajouter à la démonstration : chaque statut sur photo, sans image, titre long, anglais.
- [ ] **Étape 3** : tout vert ; cocher ; commit `feat(web): ajoute la carte tournoi avec photo`.

### Tâche 5 : `c-match-row`

**Fichiers :** `MatchRow/{MatchRow.tsx,match-row.scss,MatchRow.test.tsx}`, démonstration, `c-match-row.spec.ts`, fiche,
clés `direct`, `vainqueur`, `contre` du dictionnaire.

**Interfaces :** consomme `formaterHeure`. Produit :

```ts
export function MatchRow(p: { langue: Langue; camps: [string, string]; score?: [number, number]; heure?: Date;
  direct?: boolean; vainqueur?: 0 | 1 }): ReactNode;
```

`vainqueur` est donné par l'appelant, jamais déduit du score (forfaits). Ordre du DOM : heure (`<time dateTime>`) ou
« Direct » ; camp 1 ; score ; camp 2 ; puis `<span class="u-sr-only">Vainqueur : <nom></span>` (« Winner: <nom> »).
Sans `score` : « – » `aria-hidden` et « contre » / « versus » caché.

Grille `sp(18) minmax(0,1fr) sp(14) minmax(0,1fr)`, `gap: sp(2)`, `min-height: sp(14)`, filet bas `$color-line-soft` sauf
la dernière ; `font-variant-numeric: tabular-nums`. Camp 1 aligné à droite. Score en `$font-display` 700. Heure
`type(meta)` `ink-3` ; « Direct » en capitales, 700, `$color-red-text`. Vainqueur `is-winner` : 700 ; perdant `is-loser` :
400 `ink-3` ; sans vainqueur : 500.

- [ ] **Étape 1** : tests : `le vainqueur est en gras et annoncé en texte` (pour 0 puis 1, et en anglais) ; `sans
  vainqueur, aucune annonce ni classe perdant` ; `le direct s'écrit en toutes lettres et remplace l'heure` ; `l'heure
  passe par formaterHeure` ; `sans score, dit « contre »`. e2e : `verifierDemo(page, info, 'c-match-row')` ; `le
  vainqueur est plus gras que le perdant` (`font-weight` 700 contre 400) ; `des noms longs ne débordent pas à la largeur
  courante` (`scrollWidth <= clientWidth`).
- [ ] **Étape 2** : implémenter ; démonstration : terminé, en direct, à venir, sans heure, noms longs, anglais.
- [ ] **Étape 3** : tout vert ; cocher ; commit `feat(web): ajoute le composant c-match-row`.

### Tâche 6 : `c-podium`

**Fichiers :** `Podium/{Podium.tsx,podium.scss,Podium.test.tsx}`, démonstration, `c-podium.spec.ts`, fiche, clés
`podium`, `rangs.{1,2,3}` (1er, 2e, 3e / 1st, 2nd, 3rd), `exAequo` (« ex æquo » / « tied »).

**Interfaces :** consomme `initiales` (tâche 3). Produit :

```ts
export type Place = { rang: 1 | 2 | 3; nom: string; detail?: string; href?: string; image?: { src: string } };
export function Podium(p: { langue: Langue; places: Place[] }): ReactNode;
```

Une entrée par concurrent ; l'ex æquo = même `rang` répété. Les rangs absents ne sont pas rendus (deux 1ers puis un 3e).
`places` vide → `null` (l'appelant affiche son état vide).

`<ol class="c-podium" aria-label="Podium">`, un `<li class="c-podium__rang c-podium__rang--<n>">` par rang présent,
**trié 1, 2, 3 quel que soit l'ordre reçu**. Dans le `li` : d'abord le rang (chiffre `aria-hidden` + « 1er » en
`u-sr-only`), « ex æquo » visible s'il y a plusieurs concurrents, puis `<ul>` des concurrents (avatar décoratif ou
initiales, nom en `$font-display` 700 sans capitales forcées, lien si `href`, `detail` en `ink-2`). CSS replace les concurrents
au-dessus du socle.

Visuel : flex, `align-items: flex-end`, `justify-content: center`, `gap: sp(3)`, `order` : rang 2 → 1, rang 1 → 2,
rang 3 → 3. Colonnes `flex: 1 1 0` (rang 1 : 1.15), `max-width` pour qu'une colonne seule ne s'étale pas. Socles : fond
`surface-alt`, liseré haut 3 px `$color-gold` / `$color-silver` / `$color-bronze`, hauteurs minimales `sp(18)`, `sp(14)`,
`sp(10)`. Avatars ronds bordés du même métal, `$avatar-lg` (64 px) au rang 1, `$avatar-md` (52 px) ensuite. Chiffre : `$font-display` 700,
`type(h3)`, tabulaire. Lien : zone d'au moins `rem(44px)` de haut.

- [ ] **Étape 1** : tests : `rend les rangs dans l'ordre 1, 2, 3 quel que soit l'ordre reçu` ; `regroupe les ex æquo et le
  dit en toutes lettres` ; `accepte un, deux ou trois rangs` (dont 1, 1, 3 : deux `li`) ; `annonce le rang ordinal dans la
  langue` ; `ne rend rien sans concurrent` ; `lie le nom seulement si href`. e2e : `verifierDemo(page, info, 'c-podium')` ;
  `à l'écran le 2e est à gauche du 1er, le 3e à droite` (comparer les `boundingBox().x`, à chaque largeur) ; `le DOM se lit
  1, 2, 3` ; `un podium à un seul rang est centré`.
- [ ] **Étape 2** : implémenter ; démonstration : trois rangs, deux, un, ex æquo au 1er et au 3e, noms longs, sans image,
  anglais.
- [ ] **Étape 3** : tout vert ; cocher ; commit `feat(web): ajoute le composant c-podium`.

---

### Tâche 7 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` (sans avertissement) et `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src/composants/Status apps/web/src/composants/Label apps/web/src/composants/Card apps/web/src/composants/MatchRow apps/web/src/composants/Podium"`.
- [ ] `make coverage-diff BASE=feature/fondations` : 100 % du code modifié (pas en même temps que `test-cible`).
- [ ] `make check-generated` et `make migrations-check` : sans objet.
- [ ] Avec le jeton e2e du superviseur, pile du lot lancée : `make e2e ARGS="tests/demo/c-status.spec.ts"`, puis de même
  pour `c-label`, `c-card`, `c-match-row`, `c-podium`.
- [ ] Contrôle visuel : lire les captures de `apps/web/e2e/resultats/captures/` aux cinq largeurs, FR et EN ; les comparer
  aux sections 05 et 06 de `design/screens/L0-fondations/Design System.jpg` et aux cartes d'`Accueil.jpg`. Écarts
  attendus : Rajdhani (§ 3), rayon 10 px, pas de barre d'inscrits, gris plus foncés.
- [ ] Périmètre : `make devteam-perimetre LOT=3-cartes PLAN=docs/superpowers/plans/fondations/3-cartes.md BASE=origin/feature/fondations` ;
  attendu : « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
