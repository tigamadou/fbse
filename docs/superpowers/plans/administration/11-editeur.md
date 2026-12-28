# Lot 11 — Éditeur d’articles et enregistrement automatique — Plan d’implémentation

> **Pour les agents d’exécution** : tâche par tâche, tests d’abord.

**Objectif** : livrer `Editor`, éditeur visuel limité aux blocs de la 2a (collage nettoyé, clavier, lecteur d’écran), et
l’enregistrement automatique du brouillon.

**Architecture** : Tiptap 3 sans interface ni StarterKit : le schéma interdit ce que la 2a n’a pas. Conversion
blocs ↔ document pure. Citation, tableau et image sont des nœuds à nous. Aucun appel à l’API.

**Stack** : Next.js 16, React 19, TypeScript, `@tiptap/*` ^3.35.3, Vitest, Playwright, axe.

**Spec** : `docs/superpowers/specs/2026-12-28-6a-administration-socle-contenus.md`, § 3, 8, 14, 17 (« Organisation du
travail » ; elle fait autorité) ; blocs : `apps/api/apps/actualites/{README.md,blocs.py}`. Mission `administration`, lot
11-editeur, sur 18 lots.

**Critères du § 14 couverts, ici** : chaque bloc s’écrit ; collage Word, `script`, `javascript:` nettoyés à
l’écran (API : lots 3 et 6) ; coupure et fermeture, au plus 30 s perdues ; éditeur au clavier et au lecteur d’écran
(WCAG 2.1 AA).

## Exécution

- **Mission** : `administration` · **Issue** : à compléter au lancement
- **Branche** : `feature/administration-11-editeur` · **Base** : `feature/administration` · **Profil** : complet
- **Dépendances** (à fusionner avant) : `20-saisie`.
- `make` se lance dans le worktree du lot.
- Un commit par tâche : Conventional Commits en français, une ligne, sans numéro d’issue, sans trailer, jamais de
  co-auteur IA. Jamais de `--force` ni de `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Dépendances Tiptap · `feature/administration-11-editeur`
- [ ] **Tâche 2** Schéma et conversion sans perte
- [ ] **Tâche 3** Collage nettoyé
- [ ] **Tâche 4** `Editor` : texte, listes, liens, barre d’outils
- [ ] **Tâche 5** Citation, tableau, image
- [ ] **Tâche 6** Enregistrement automatique
- [ ] **Tâche 7** Démonstration, e2e, fiche
- [ ] **Tâche 8** Vérification du lot

> Reprise : (vide)

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- `ImageChoisie` est celui du lot 20. `AdminShell` n'existe pas : la mise en page est au lot 10.
- Seul endroit de l'enregistrement automatique : le lot 12 l'emploie sans en écrire un second. L'envoi au serveur ne concerne que les brouillons ; un article publié garde sa copie sur l'appareil, puis un brouillon en attente à l'enregistrement.

## Fichiers du lot (exclusifs)

- `apps/web/src/composants/admin/Editor/**` [nouveau]
- `apps/web/package.json`
- `apps/web/package-lock.json`
- `apps/web/src/app/[langue]/(demo)/demo/composants/admin/c-editor/**` [nouveau]
- `apps/web/e2e/tests/demo/c-editor.spec.ts` [nouveau]
- `docs/composants/c-editor.md` [nouveau]
- `docs/superpowers/plans/administration/11-editeur.md` (ce plan : Avancement)

## Fichiers en lecture seule

Tout le reste, dont `apps/web/src/composants/admin/**` hors `Editor/` et `apps/web/src/styles/**` (lot 9),
`apps/web/src/composants/{ArticleBody,Photo,Demo}/**`, `apps/web/src/api/**`, `apps/web/e2e/outils/**`, `apps/api/**`.

Besoin d’y toucher → **s’arrêter et le signaler dans l’issue**.

## À vérifier au lancement

- Lot 9 : dossier et forme des démonstrations sous `/demo/composants/admin/` (ici : `c-editor/`).
- Lot 9 : le test « aucune page publique n’importe `composants/admin` » admet les démonstrations.
- Lot 9 : `MediaPicker`, forme de ce qu’il rend (il faut `id` et l’`Image` servie) ; boutons et champs réutilisables.
- Lot 9 : `RecordForm` suit-il une `fiche.version` qui change après un envoi automatique (besoin du lot 12) ?

## Contraintes globales

- Test écrit d’abord, vu en échec, puis code ; 100 % du code modifié couvert, démonstration comprise. Pas de mock de la
  base ni de l’ORM. Ni `retry` ni attente fixe (horloges simulées). Ne jamais changer le code pour un
  mauvais test.
- Tout par `make` (seule exception : écrire le verrou npm, tâche 1) ; `test-cible` et `coverage-diff` jamais en même temps.
- Aucun framework CSS ni bibliothèque d’interface. Tokens seuls, BEM (`c-editor`), mobile d’abord, `@use`.
  `injectCSS: false` : les règles ProseMirror (`white-space: pre-wrap`, curseur d’intervalle, nœud sélectionné) sont
  dans `editor.scss`.
- Textes dans `Editor/textes.ts` (panel en français seul).

## Décisions de ce lot

**Bibliothèque : Tiptap 3** (§ 3). Vérifié le 2026-12-28 dans `ueberdosis/tiptap` et `ueberdosis/tiptap-docs` (dépôts
officiels) : licence MIT, actif, 3.35.3 du 2026-12-18 ; `@tiptap/react` accepte React `^19` ; le guide Next.js impose
`'use client'` et `immediatelyRender: false` ; le guide d’accessibilité laisse l’interface à notre charge
(`role="textbox"`, `role="toolbar"`, Alt+F10, flèches, aucune trappe).

| Paquet (`dependencies`) | Sert à |
|---|---|
| `@tiptap/{core,pm,react}` | socle |
| `@tiptap/extension-{document,paragraph,text,heading,bold,italic,link}` | texte et intertitres |
| `@tiptap/extension-list` | `BulletList`, `OrderedList`, `ListItem` |
| `@tiptap/extensions` | `UndoRedo`, `Gapcursor`, `TrailingNode` |

`extension-table` écarté (cellules en blocs, fusions) : un nœud atomique à
champs natifs est exact et accessible au clavier.

| Sujet | Décision |
|---|---|
| Image d’un bloc | L’API stocke une clé (lot 6 : corps stockés + `images: (Image & {id})[]`) ; l’éditeur travaille sur `BlocEditeur`, assignable à `Bloc`, avec deux fonctions d’aller et de retour |
| « Sans perte » | `versBlocs(versDocument(x))` égale `normaliser(x)` : segments voisins de mêmes styles et lien réunis, `false` et segments vides retirés |
| Contenu incomplet | Paragraphe, intertitre, élément ou liste vides : omis. Tableau ou citation commencés mais invalides : gardés et signalés, jamais jetés |
| Listes | Sans imbrication (`listItem` = un paragraphe) ; Tab n’indente pas, il quitte l’éditeur |
| Aperçu fidèle | Classes et SCSS de `c-article-body` |
| Textes légaux | Même composant, `permis={['paragraphe', 'liste']}` (nom attendu par le lot 13) |

## Points de revue

1. **Perte silencieuse** : ouvrir sans toucher n’appelle jamais `onChange` ; un bloc inconnu lève au lieu d’être écarté.
2. **Collage** : `javascript:`, `data:`, `file:`, `on*`, `<script>`, images distantes, `data-fbse-bloc` forgé ; analyse
   dans un document inerte (`DOMParser`), rien ne se charge.
3. **Écrasement** : une copie de base périmée n’est ni appliquée ni envoyée sans choix ; un seul envoi à la fois.
4. **Clavier** : Tab sort de l’éditeur et de chaque bloc ; rien à la souris seule ; focus gardé après suppression ou
   déplacement d’un bloc.
5. **Bornes** comptées comme l’API : points de code (`[...texte].length`).

Contrôle visuel à 375, 768, 1024, 1440 et 1920 px : barre repliée sans débordement, tableau défilant dans son cadre,
cibles de 44 px, focus visible.

---

### Tâche 1 : dépendances Tiptap

**Fichiers :** modifier `apps/web/package.json`, `apps/web/package-lock.json`.

**Interfaces :** produit les paquets ci-dessus.

Aucune cible `make` n’ajoute de dépendance : le verrou s’écrit par `docker`, sans
npm ni `node_modules` sur la machine.

- [ ] **Étape 1** :
  ```bash
  docker run --rm -v "$PWD/apps/web:/app" -w /app node:24-trixie-slim npm install --package-lock-only \
    --ignore-scripts --no-audit --no-fund @tiptap/core@^3.35.3 @tiptap/pm@^3.35.3 @tiptap/react@^3.35.3 \
    @tiptap/extension-document@^3.35.3 @tiptap/extension-paragraph@^3.35.3 @tiptap/extension-text@^3.35.3 \
    @tiptap/extension-heading@^3.35.3 @tiptap/extension-bold@^3.35.3 @tiptap/extension-italic@^3.35.3 \
    @tiptap/extension-link@^3.35.3 @tiptap/extension-list@^3.35.3 @tiptap/extensions@^3.35.3
  ```
- [ ] **Étape 2** : le diff du verrou n’ajoute que ces paquets et leurs dépendances, chacun avec une `license` MIT, ISC,
  BSD ou Apache-2.0 (sinon s’arrêter) ; aucune version existante changée.
- [ ] **Étape 3** : `make build`, `make up`, `make typecheck`, `make lint` verts ; commit
  `build(web): ajoute les bibliothèques de l’éditeur`.

### Tâche 2 : schéma et conversion sans perte

**Fichiers :** créer dans `Editor/` `types.ts`, `extensions.ts`, `conversion.ts`, `validation.ts`, `fixtures.ts` ; tests
`conversion.test.ts`, `validation.test.ts`.

**Interfaces :**
- Consomme : `Bloc`, `Segment` (`@/api/contenus`), `Image` (`@/api/images`), `adresseDeLien` (`ArticleBody/lien.ts`).
- Produit :
```ts
export type ImageChoisie = Image & { id: number; description?: string; credit?: string };
export type BlocEditeur = Exclude<Bloc, { type: 'image' }>
  | (Omit<Extract<Bloc, { type: 'image' }>, 'image'> & { image: ImageChoisie });
export function depuisEnregistrement(blocs: unknown[], images: ImageChoisie[]): BlocEditeur[]; // image : clé → objet
export function versEnregistrement(blocs: BlocEditeur[]): unknown[];                           // l’inverse
export function extensions(permis?: Bloc['type'][]): Extensions;
export function versDocument(blocs: BlocEditeur[]): JSONContent;
export function versBlocs(document: JSONContent): BlocEditeur[];
export function normaliser(blocs: BlocEditeur[]): BlocEditeur[];
export function lienAutorise(adresse: string): boolean;
export function problemes(blocs: BlocEditeur[]): { bloc: number; message: string }[];  // bloc à partir de 1
```

Schéma : `heading` 2 et 3 avec `marks: ''` ; `link` avec `autolink: false`, `openOnClick: false`, `inclusive: false`,
`isAllowedUri: lienAutorise` ; `citation` (`inline*`, attribut `auteur`) ; `tableau` et `image` atomiques.
`lienAutorise` : `adresseDeLien` non nul, sans espace, 2 000 caractères au plus, et pour une page interne l’ASCII admis
par le README de l’API. `problemes` reprend les bornes de `blocs.py` (blocs, caractères, segments, éléments, colonnes,
lignes, vides, balise HTML) ; l’API reste juge. Une image absente de `images` lève (jamais retirée sans le dire).

- [ ] **Étape 1** : tests vus en échec, chaque document validé par `getSchema(extensions())` :
  - `rend chaque type de bloc à l’identique` (six types, lien en partie gras, espaces doubles, insécables, emoji,
    « score < 3 », auteur, légende et crédit vides) ;
  - `réunit les segments voisins sans changer le texte` ; `garde deux liens voisins différents` ;
  - `omet les paragraphes et éléments vides` ; `garde un tableau vide et le signale` ; `refuse un bloc inconnu` ;
  - `n’admet que les blocs permis` ; `aller et retour de la clé d’image` ;
  - `liens` acceptés et refusés comme `apps/api/apps/actualites/tests` (`javascript:`, `//hôte`, `/en//x`,
    `/actualités`, `mailto:` sans `@`) ; `problemes` à la limite et au-delà, emoji compté pour un.
- [ ] Implémenter ; vert ; Avancement ; commit
  `feat(web): convertit les blocs d’article pour l’éditeur sans perte`.

### Tâche 3 : collage nettoyé

**Fichiers :** créer `Editor/collage.ts`, `collage.test.ts` (jsdom), `collage.fixtures.ts` (Word, Google Docs, web,
fabriqués).

**Interfaces :**
```ts
export function nettoyerHtml(html: string): { html: string; retires: number };
export function nettoyerTexte(texte: string): string;       // caractères de contrôle retirés, lignes gardées
```
Liste blanche reconstruite, **aucun attribut d’entrée recopié** sauf un `href` validé : `p`, `h2`, `h3`, `ul`, `ol`,
`li`, `blockquote`, `strong`, `em`, `a`. `h1` → `h2`, `h4` à `h6` → `h3` ; gras et italique lus aussi dans `style`
(Google Docs, dont `<b style="font-weight:normal">` n’est pas du gras) ; listes Word (`mso-list`, puces dans
`[if !supportLists]`) reconstruites ; listes imbriquées aplaties ; `br` coupe le paragraphe ; commentaires, `o:p`,
`style`, `script`, `iframe`, images retirés (l’image vient de la médiathèque) ; tableau → bloc tableau (première ligne en
titres, fusions complétées par des cellules vides), au-delà de 8 × 100 en paragraphes, rien n’est tronqué. Un bloc copié
depuis l’éditeur (`data-fbse-bloc`) n’est repris que si sa forme est valide.

- [ ] **Étape 1** : tests vus en échec : `nettoie un collage Word` ; `garde gras, italique et lien d’un document Google` ;
  `retire script, on*, javascript:, data: et les images en les comptant` ; `aplatit les listes imbriquées` ; `convertit un
  tableau fusionné` ; `rend en paragraphes un tableau trop large` ; `refuse un bloc forgé` ; `ne perd aucun mot` (texte
  visible avant et après, chaque échantillon).
- [ ] Implémenter ; vert ; Avancement ; commit `feat(web): nettoie le collage dans l’éditeur`.

### Tâche 4 : `Editor`, texte, listes, liens, barre d’outils

**Fichiers :** créer `Editor/{Editor,BarreOutils,ChampLien}.tsx`, `textes.ts`, `editor.scss`, `jsdom.ts` (mesures
absentes de jsdom) ; tests `Editor.test.tsx`, `BarreOutils.test.tsx`, `perimetre.test.ts`.

**Interfaces :**
```ts
export function Editor(p: {
  initial: BlocEditeur[];                      // lu au montage seulement : changer « key » pour recharger
  onChange: (blocs: BlocEditeur[]) => void;    // après une action de l’utilisateur seulement
  choisirImage?: () => Promise<ImageChoisie | null>;  // absent : pas de bouton image
  libelle: string;                             // « Corps (français) »
  permis?: Bloc['type'][];
  erreurs?: { bloc: number; message: string }[];  // refus de l’API, ajoutés à « problemes »
}): ReactNode;
```
`useEditor({ immediatelyRender: false, injectCSS: false, enableContentCheck: true })` ; `editorProps` branche les deux
nettoyages et refuse le dépôt de fichiers. Zone : `role="textbox"`, `aria-multiline`, `aria-label`, aide liée
(« Alt+F10 : barre d’outils »). Barre `role="toolbar"` : un seul arrêt de tabulation, flèches, Origine, Fin ; Alt+F10 y
va, Échap revient au texte ; `aria-pressed`. Boutons : paragraphe, intertitres 2 et 3, gras, italique, lien (aussi
Mod+K), puces, numéros, monter, descendre et supprimer le bloc, annuler, rétablir. Lien : champ en ligne sous la barre,
erreur liée, Échap ferme et rend le focus. `role="status"` : « Bloc déplacé », « Bloc supprimé », « N éléments retirés
au collage ». Problèmes listés sous la zone, chacun un bouton qui porte le curseur au bloc.

- [ ] **Étape 1** : tests vus en échec : `n’appelle pas onChange au montage` ; `met en intertitre et en liste` ; `pose et
  retire un lien, refuse javascript:` ; `un seul arrêt de tabulation, flèches` ; `Alt+F10 puis Échap` ; `déplace et
  supprime un bloc et l’annonce` ; `limite aux blocs permis` (boutons absents, titre collé rendu en paragraphe) ;
  `affiche problèmes et erreurs reçues` ; `perimetre` : aucun fichier de `src/` hors `composants/admin/Editor/`
  n’importe `@tiptap/`.
- [ ] Implémenter ; vert ; Avancement ; commit
  `feat(web): ajoute l’éditeur visuel et sa barre d’outils au clavier`.

### Tâche 5 : citation, tableau, image

**Fichiers :** créer `Editor/{BlocCitation,BlocTableau,BlocImage}.tsx` et tests ; modifier `extensions.ts`, `Editor.tsx`,
`BarreOutils.tsx`, `textes.ts`, `editor.scss`.

**Interfaces :** vues React, champs natifs libellés, trois boutons de plus.
- Citation : texte riche, champ « Auteur » ; Entrée en fin sort en paragraphe.
- Tableau : « Titre de colonne 2 », « Ligne 3, colonne 2 », alignement par colonne ; ajouter et retirer ligne ou colonne
  (bornés à 1, 8, 100) ; départ 2 × 2 ; `role="group"` « Tableau 1 ».
- Image : `choisirImage()`, aperçu (`Photo`), description, légende, crédit (préremplis par le choix), « Changer » ;
  `null` : rien n’est inséré.

Clavier : bloc atomique sélectionné aux flèches, Entrée → premier champ, Échap → bloc ; Tab parcourt les champs puis
sort ; Retour arrière dans un champ ne supprime jamais le bloc.

- [ ] **Étape 1** : tests vus en échec : `saisit l’auteur` ; `ajoute et retire lignes et colonnes sans perdre les autres
  cellules` ; `borne à 8 colonnes` ; `Entrée et Échap entre bloc et champs` ; `insère l’image choisie` ; `n’insère rien
  si annulé` ; `onChange rend le bloc complet`.
- [ ] Implémenter ; vert ; Avancement ; commit
  `feat(web): ajoute citations, tableaux et images à l’éditeur`.

### Tâche 6 : enregistrement automatique

**Fichiers :** créer `Editor/{copie-locale.ts,useEnregistrementAutomatique.ts,EtatEnregistrement.tsx}` et tests.

**Interfaces** (formes attendues par la tâche 5 du lot 12, qui n’en écrit pas un second) :
```ts
export type Copie<T> = { base: string | null; le: string; valeurs: T };   // base : version de départ
export function garder<T>(cle: string, copie: Copie<T>): boolean;          // false : stockage refusé ou plein
export function retrouver<T>(cle: string, maintenant: Date): Copie<T> | null; // plus de 7 j ou illisible : effacée
export function oublier(cle: string): void;
export type ResultatAuto = { etat: 'ok'; version: string } | { etat: 'conflit' | 'refus' | 'indisponible' };
export function useEnregistrementAutomatique<T>(p: {
  cle: string; valeurs: T; modifie: boolean; version: string | null;
  enregistrerServeur?: (valeurs: T, version: string) => Promise<ResultatAuto>;  // absent : appareil seul
}): {
  statut: 'propre' | 'appareil' | 'serveur' | 'hors-ligne' | 'conflit' | 'refus' | 'echec';
  version: string | null;                                     // à employer pour enregistrer à la main
  copie: (Copie<T> & { perimee: boolean }) | null;            // trouvée au montage et différente
  reprendre: () => T | null; abandonner: () => void;
  enregistre: (version: string) => void;                      // après un enregistrement ou un conflit réglé
};
```
Appareil (préfixe `fbse.brouillon.`) : au plus 1 s après une frappe (frappe continue comprise), et aussitôt sur
`offline`, `pagehide`, `visibilitychange`. Serveur : toutes les 30 s si modifié depuis le dernier envoi, après
l’écriture locale ; au retour du réseau ; un seul envoi à la fois. Une copie de base différente est `perimee` : ni
appliquée ni envoyée sans choix, envois suspendus. `conflit` arrête les envois ; `refus` attend la modification
suivante ; une saisie faite pendant l’envoi reste dans la copie. **Le lot 12 ne passe `enregistrerServeur` que pour un
brouillon.** `EtatEnregistrement` (`role="status"`) n’annonce que les changements d’état.

- [ ] **Étape 1** : tests (`vi.useFakeTimers`) vus en échec : `écrit en 1 s puis envoie à 30 s` ; `écrit à la coupure et à
  la fermeture` ; `renvoie au retour du réseau` ; `propose la copie au rechargement` ; `n’envoie pas une base périmée` ;
  `s’arrête au conflit` ; `jamais deux envois de front` ; `garde la saisie faite pendant l’envoi` ; `avertit si le
  stockage lève` ; `sans serveur, appareil seul` ; `efface une copie de 8 jours`.
- [ ] Implémenter ; vert ; Avancement ; commit
  `feat(web): enregistre automatiquement le brouillon en cours`.

### Tâche 7 : démonstration, e2e, fiche

**Fichiers :** créer `…/demo/composants/admin/c-editor/{page.tsx,Demonstration.tsx,textes.ts,page.test.tsx}`,
`apps/web/e2e/tests/demo/c-editor.spec.ts`, `docs/composants/c-editor.md`.

**Interfaces :** `PageDemo` / `Exemple`, `indexer: false`, 404 pour une langue inconnue. Exemples : article complet avec
aperçu `ArticleBody`, texte légal réduit, enregistrement automatique avec faux envoi en mémoire ; image de
`c-photo/images` avec un `id` fictif.

- [ ] **Étape 1** : e2e vus en échec : `écrit chaque bloc au clavier seul, l’aperçu le montre` ; `colle du HTML Word avec
  script` (événement `paste`, `DataTransfer`) ; `Tab sort de l’éditeur et des blocs` ; `reprend le brouillon après
  rechargement, réseau coupé avant` (`context.setOffline`, `page.clock`) ; `verifierAccessibilite` ; aucun débordement ;
  une capture par largeur.
- [ ] **Étape 2** : démonstration et fiche (propriétés, clavier, usage par les lots 12 et 13).
- [ ] **Étape 3** : `make e2e ARGS="tests/demo/c-editor.spec.ts"` avec le jeton e2e ; relire les captures ; Avancement ;
  commit `feat(web): démontre et documente l’éditeur`.

---

### Tâche 8 : vérification du lot

**Fichiers :** aucun nouveau.

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src/composants/admin/Editor apps/web/src/app/[langue]/(demo)/demo/composants/admin/c-editor"`.
- [ ] `make coverage-diff BASE=feature/administration` : 100 % du code modifié.
- [ ] `make check-generated`, `make migrations-check` : sans objet. `make poids` vert (aucun poids public ajouté).
- [ ] e2e du lot, avec le jeton e2e du superviseur.
- [ ] `make devteam-perimetre LOT=11-editeur PLAN=docs/superpowers/plans/administration/11-editeur.md
  BASE=origin/feature/administration` ; attendu « Périmètre OK ».
- [ ] Rapport final, en signalant qu’après fusion `make build` est nécessaire dans chaque pile.
