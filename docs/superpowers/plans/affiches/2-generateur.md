# Affiches, générateur PDF — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : `rendre(affiche, format, aujourdhui)` produit le PDF des cinq modèles, en français et en anglais, sans
réseau, reproductible à l'octet près, avec une comparaison d'images.

**Architecture** : `apps/web/src/affiche/` sépare la **composition** (pure : des éléments placés, testables sur leurs
rectangles) du **dessin** (pdfkit). Le QR est le SVG du seul générateur (`qr/generer.ts`), redessiné en tracés. Aucune
route, aucune page.

**Stack** : pdfkit, fontkit, Vitest ; en test : PDFium, pdf.js, `sharp`, `zxing-wasm`.

**Spec** : `docs/superpowers/specs/2026-12-28-7b-affiches.md` (§ 5, 7, 8 ; § 9 « Organisation du travail » fait
autorité). Plan de la mission `affiches`, lot `2-generateur`, 2e de 4.

## Exécution

- **Mission** : `affiches` · **Issue** : à compléter au lancement
- **Branche** : `feature/affiches-2-generateur` · **Base** : `feature/affiches` · **Profil** : complet
- **Dépendances** (à fusionner avant) : aucune.
- Commandes `make` dans le worktree du lot.
- Un commit par tâche (Conventional Commits en français, une ligne, sans trailer ni mention d'IA). Jamais sur `develop`,
  `main` ou `feature/affiches`, ni `--force`, ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Dépendances, polices et lecteurs de test · `feature/affiches-2-generateur`
- [ ] **Tâche 2** Type, textes FR/EN, repli de police et ajustement du titre
- [ ] **Tâche 3** QR vectoriel, document et affiche d'un tournoi
- [ ] **Tâche 4** Communauté, lieu et team
- [ ] **Tâche 5** Cas limites, images de référence et notice
- [ ] **Tâche 6** Vérification du lot

> Reprise : (vide)

Cocher **seulement après tests verts** ; interruption : noter l’étape, les fichiers et la suite dans `> Reprise :`.

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Contrat : le « Contrat produit » du plan 1 fait foi (valeurs brutes, dates ISO, clés, ordre des lignes). Le lot 2 met en mots selon `affiche.langue` ; le lot 3 prouve la correspondance.
- Ni « Étape 3 » ni horaire d'entraînement sur l'affiche : aucune donnée ne les porte.
- `docker/outils.Dockerfile` n'est pas modifié. `next.config.ts` ne s'ajoute, avec `serverExternalPackages`, que si l'essai sous `next dev` échoue : le demander dans l'issue.
- QR d'au moins un quart de la page, marges de 10 mm, encre seule : la spec prime sur les maquettes.
- Ce lot livre `rasteriser` et le test de garde `src/affiche/serveur.test.ts`. Deux lecteurs PDF et images de référence : ici.
- « Comparé à sa capture » : dix images de référence, comparées au pixel, relues une fois face à la maquette.

## Fichiers du lot (exclusifs)

- `apps/web/src/affiche/**` [nouveau]
- `apps/web/src/i18n/dictionnaires/affiche.*` [nouveau]
- `apps/web/package.json` (action à risque : dépendances)
- `apps/web/package-lock.json`
- `docs/affiches.md` [nouveau]
- `docs/superpowers/plans/affiches/2-generateur.md` (ce plan : Avancement)

## Fichiers en lecture seule

- `apps/web/src/qr/**`, `apps/web/src/composants/**`, `apps/web/src/i18n/{dictionnaire,formats,langues}.ts`
- `apps/web/src/config/**`, `apps/web/src/styles/**`, `apps/web/public/fonts/**`
- `apps/web/next.config.ts`, `apps/web/vitest.config.ts`, `apps/web/tsconfig.json`, `docker/web.Dockerfile`, `make/**`,
  `scripts/**`, `compose*.yml`, `design/**`, `apps/api/**`

Besoin d’y toucher → **arrêt, signalé dans l’issue**.

## Décisions

**Bibliothèque : pdfkit `^0.21.0`** (dépôt officiel `foliojs/pdfkit`, lu le 2026-12-28 : MIT, 0.21.0 du 19 nov.,
Node ≥ 20, dépôt actif). Elle dessine des tracés SVG, incorpore des polices en sous-ensemble, écrit titre et langue, et
ne tire que fontkit (déjà présent) et quatre petits modules. Écartées : `pdf-lib` (polices incorporées par un module
tiers), `@react-pdf/renderer` (une couche React de plus). Rien dans le navigateur (serveur
seul, garde en tâche 3). Types : `@types/pdfkit` (branche 0.17 sur DefinitelyTyped, en retard sur 0.21 : une option
absente des types se signale). `next.config.ts` n'est pas dans le lot : pdfkit ne lit ses fichiers de polices standard
qu'à leur emploi, évité ici (à prouver sous `next dev`, tâche 6).

**Polices : des TTF, pas les WOFF2 du site.**
- fontkit ne sait pas faire le sous-ensemble d'un WOFF2 à table `glyf` transformée (`foliojs/fontkit` n° 201, ouvert) :
  les glyphes du PDF seraient vides ou faux. Ne pas convertir : prendre les TTF officiels.
- **Geist n'a ni `ɖ` ni `ɔ`** (ni `Ɖ`, `Ɔ`, `ɛ`) : aucun glyphe de ce nom dans les sources `vercel/geist-font`. Repli :
  **Noto Sans**, graisse égale.
- Dans `src/affiche/polices/`, licences SIL OFL 1.1 à côté :
  - `vercel/geist-font`, étiquette `v1.10.0` : `fonts/Geist/ttf/Geist-{Regular,Medium,Bold}.ttf`,
    `fonts/GeistMono/ttf/GeistMono-Bold.ttf` (lien en clair) ;
  - `notofonts/notofonts.github.io`, commit `08a5a5754f1c3f50860e46818dcc46c8f0878099`,
    `fonts/NotoSans/unhinted/ttf/NotoSans-{Regular,Medium,Bold}.ttf` (≈ 430 Ko chacun) ; licence :
    `notofonts/latin-greek-cyrillic`, `OFL.txt`.
- Le sigle « FBSE » est le tracé `SIGLE` (`qr/sigle.ts`, Rajdhani 700) : aucun fichier Rajdhani.

**Lecteurs de test** (devDependencies, aucun Dockerfile changé) :
- `@hyzyla/pdfium` `^3.0.1` (MIT, PDFium en WebAssembly, Node ≥ 22) : rastérise. Le même wasm sur arm64 et amd64 :
  image identique d'une machine à l'autre, **tolérance zéro**.
- `pdfjs-dist` `6.5.438` (Apache-2.0, Node ≥ 22.13) : texte, métadonnées, second lecteur.

**Couleurs** : `ENCRE` et `FOND` (`qr/couleurs.ts`) seuls. Aucun gris (le `#4A4A4A` des maquettes devient l'encre).

**Géométrie** (points ; 1 px de maquette = 1 pt ; constantes dans `gabarits.ts`, hors SCSS) :
- A4 595,28 × 841,89 ; A5 419,53 × 595,28 ; marge **≥ 28,35 (10 mm)** partout (les maquettes descendent à 22 en bas).
- QR, zone de silence comprise : côté **356 (A4)** et **252 (A5)**, soit ≥ un quart de la page. Les 340, 240 et 320 des
  maquettes n'y arrivent pas : la spec prime.
- QR, appel, lien et date ne rétrécissent jamais ; ce qui est au-dessus se resserre (écarts, paliers).

## Contrat

Entrée : « Contrat produit » du plan `1-api-affiche`, à l’identique dans `types.ts` (le lot 3 prouve la correspondance).

```ts
type Affiche = {
  modele: 'tournoi' | 'communaute' | 'lieu' | 'team';
  formats: ('a4' | 'a5')[];
  langue: 'fr' | 'en';               // langue réellement servie : elle vaut aussi pour les textes fixes
  titre: string;                     // le nom, entier, jamais coupé ici
  tag: string;                       // tag de la team ; '' pour les autres modèles
  lignes: { cle: CleLigne; valeur: string }[];   // ordonnées ; une information absente n'a pas de ligne
  appel: CleAppel;
  lien: { prefixe: string; code: string; plateforme: 'wa' | 'dc' | 'tg' | 'fb' | 'tt' | 'ig' | null };
  controle_le: string | null;        // AAAA-MM-JJ, groupe seulement
  maj: string;                       // AAAA-MM-JJ, jour du Bénin de la lecture
};
type CleLigne = 'label' | 'jeu' | 'date' | 'date_fin' | 'heure' | 'lieu' | 'participation' | 'age' | 'categorie'
  | 'places' | 'ville' | 'accueil';
type CleAppel = 'inscrire' | 'suivre' | 'decouvrir-communaute' | 'rejoindre-groupe' | 'voir-tournois'
  | 'decouvrir-team';
```

| Modèle | `formats` | Lignes, dans l'ordre | `appel` |
|---|---|---|---|
| tournoi | `a4`, `a5` | `label`, `jeu` (une par épreuve), `date`, `date_fin`, `heure`, `lieu`, puis si inscriptions ouvertes `participation`, `categorie`, `age`, `places` | `inscrire` ou `suivre` |
| communaute | `a5` | `jeu` (une par jeu), `ville` | `decouvrir-communaute` ou `rejoindre-groupe` |
| lieu | `a5` | `accueil` | `voir-tournois` |
| team | `a4` | `jeu` (une par jeu), `ville` | `decouvrir-team` |

Les valeurs sont brutes (dates ISO, clés, nombres en texte) ; ce lot les met en mots selon `affiche.langue`. Seules
`jeu`, `lieu` et `ville` sont déjà lisibles.

Sorties, consommées par le lot 3 :

```ts
// src/affiche/rendre.ts : format absent de affiche.formats ou sans gabarit : erreur
export function rendre(affiche: Affiche, format: 'a4' | 'a5', aujourdhui: string /* AAAA-MM-JJ, jour du Bénin */):
  Promise<Uint8Array>;
// src/affiche/rasteriser-test.ts : PNG de la première page, depuis Vitest dans le conteneur web (tests seulement,
// comme qr/decoder-test.ts)
export function rasteriser(pdf: Uint8Array, ppp: number): Promise<Buffer>;
```

`rendre` bâtit l'adresse du QR et le lien en clair avec `adresseComplete` et `sansSchema`
(`composants/SharePanel/adresses.ts`, origine `SITE_URL`) ; `lien.plateforme` devient `service: { cle }`.

## À vérifier au lancement

- Lot 1 : `Affiche` ci-dessus inchangé ; `label` ∈ `officiel | homologue | communautaire` ; `categorie` ∈
  `open | feminin | jeunes | veterans` ; `accueil` ∈ `homologue | oui` ; `participation` entier en texte (`0` = gratuit).
- Lot 1 : `date`, `date_fin` en `AAAA-MM-JJ`, `heure` en `HH:MM` ; `jeu` (« Tekken 8 · 1v1 »), `lieu`, `ville` lisibles.
- Versions à l'installation ; exports réels de `@hyzyla/pdfium` et `pdfjs-dist` (build `legacy` sous Node, langue dans
  `getMetadata()`) : **non vérifiés**, à lire dans leur documentation.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM. Ne jamais modifier le code de production
  pour faire passer un mauvais test. 100 % du code modifié couvert. Ni `retry` ni attente fixe. `make` pour tout ; seule
  exception, l'installation des paquets par `docker run` (tâche 1).
- `rendre` ne lit que les polices du dépôt (`process.cwd()` + `src/affiche/polices`) : aucun réseau, aucune horloge,
  aucun hasard.
- Aucun texte FR/EN hors de `dictionnaires/affiche.*`. Aucune donnée personnelle ; données d'essai fictives.
- Poids des pages inchangé.

## Points de revue

1. **Police** : un accent combinant (`ɔ́`, `ɛ̀`) reste dans la police de sa lettre ; U+202F et U+00A0 (nombres, heures)
   s'affichent ; aucun glyphe `.notdef`.
2. **QR** : module à module celui de `qrSvg` ; jamais rétréci ; rien ne le recouvre.
3. **Dates** : aucun glissement de jour ni d'heure (Bénin, UTC+1) ; même `aujourdhui`, mêmes octets.
4. **Débordement** : titre de 120 caractères, mot sans espace, huit jeux, lieu long, anglais plus long de 30 %.
5. **Fausses promesses** : « officiels » seulement pour `accueil=homologue` ; ni places ni gratuité sans la ligne ;
   « ouvert à tous » seulement pour `open` ; pas de date de contrôle sans `controle_le`.
6. **Images de référence** : une référence régénérée se justifie dans la PR ; elle n'est jamais créée en CI.
7. **Production** (spec 8) : les TTF sont lus sur le disque, à inclure dans une sortie `standalone`.

---

### Tâche 1 : dépendances, polices et lecteurs de test

**Fichiers :** (sous `apps/web/`) créer `src/affiche/polices/**`,
`src/affiche/{polices.ts,polices.test.ts,rasteriser-test.ts,lire-pdf-test.ts,lecteurs.test.ts}` ; modifier
`package.json`, `package-lock.json`.

**Interfaces :**
- Produit : `POLICES: Record<'regular'|'medium'|'bold'|'mono', { principale: string; repli: string }>` (chemins ; `mono`
  replie sur Noto Bold) ; `rasteriser` ; `lirePdf(pdf) -> { texte, titre, langue, pages, polices }`.

- [ ] **Étape 1** : installer, depuis le worktree :
  `docker run --rm -v "$PWD/apps/web:/app" -w /app node:24-trixie-slim npm install --package-lock-only --ignore-scripts --no-audit --no-fund pdfkit@^0.21.0 fontkit@^3.1.1`
  puis la même avec `-D @types/pdfkit pdfjs-dist@6.5.438 @hyzyla/pdfium@^3.0.1` ; `make build`, `make up`. `fontkit`
  passe de `devDependencies` à `dependencies`.
- [ ] **Étape 2** : télécharger polices et licences, chacune par
  `gh api -H "Accept: application/vnd.github.raw" "repos/<dépôt>/contents/<chemin>?ref=<ref>" > <fichier>`.
- [ ] **Étape 3** : tests, vus en échec : « chaque police et sa licence existent » ; « Geist n'a pas ɖ ɔ, le repli les a,
  avec Ɖ Ɔ ɛ Ɛ, U+0300, U+0301 » ; « un PDF d'essai en TTF avec `ɖɔ` se relit par les deux lecteurs » ; « son image
  n'est pas blanche à l'emplacement du texte ». Implémenter.
- [ ] **Étape 4** : verts ; commit `build(web): ajoute la bibliothèque PDF, les polices des affiches et deux lecteurs`.

### Tâche 2 : type, textes, repli et ajustement

**Fichiers :** créer `src/affiche/{types.ts,texte.ts,texte.test.ts,mots.ts,mots.test.ts}`,
`src/i18n/dictionnaires/affiche.{fr,en,test}.ts`.

**Interfaces :**
- Consomme : `POLICES`, `choisir`, `formaterDate`, `formaterHeure`, `formaterNombre`.
- Produit : `type Morceau = { texte: string; police: string }` ; `decouper(texte, graisse) -> Morceau[]` ;
  `largeur(morceaux, taille)` ; `ajuster(texte, { paliers, largeur, lignesMax, graisse }) -> { taille, lignes: Morceau[][] }` ;
  `mettreEnMots(affiche) -> Textes` (chaque zone, `''` si l'information manque).

Règles :
- `decouper` par **graphème** (`Intl.Segmenter`) : police principale si elle couvre tous ses points de code, sinon repli ;
  couvert par aucune (émoji) : retiré.
- `ajuster` : plus grand palier qui tient en `lignesMax` ; sinon le dernier, coupé avec « … ». Coupe aux espaces ; un mot
  trop long se coupe entre graphèmes.
- Dictionnaire : nom de la fédération ; mention du tournoi par `label` ; en-têtes « Jeu / Date / Lieu » ; six appels
  (`rejoindre-groupe` avec le nom de la plateforme) ; « Gratuit », « N FCFA », « dès N ans », « N places », catégories ;
  « Rejoignez-nous », « Communauté référencée par la FBSE », « lien vérifié le » ; « Ce lieu accueille des tournois
  [officiels FBSE] » ; « Nous recrutons », « Joueurs <jeux> · <ville> », « Team référencée FBSE » ; « Affiche du <date> ».

- [ ] **Étape 1** : tests, vus en échec : « ɔ́ reste entier dans le repli » ; « émoji retiré » ; « titre court : grand
  palier » ; « 120 caractères : ≤ 3 lignes, “…” seulement si le dernier palier ne suffit pas » ; « mot de 120 lettres
  coupé » ; « dates et heure sans glissement, plage de deux jours » ; « participation 0 et 5000 » ; « `accueil=oui` : pas
  “officiels” » ; « mêmes clés fr et en ».
- [ ] **Étape 2** : implémenter. **Étape 3** : verts ; commit `feat(web): met en mots et ajuste les textes des affiches`.

### Tâche 3 : QR, document et tournoi

**Fichiers :** créer `src/affiche/{qr.ts,gabarits.ts,composer.ts,dessiner.ts,rendre.ts,serveur.test.ts}` et leurs tests.

**Interfaces :**
- Consomme : `qrSvg`, `SIGLE`, `ENCRE`, `FOND`, `adresseComplete`, `sansSchema`, `mettreEnMots`, `ajuster`.
- Produit : `traces(svg) -> { cote, elements }` (rectangles et chemins du SVG, avec `translate`/`scale`) ;
  `composer(affiche, format, aujourdhui) -> Element[]` (`texte | cadre | trait | sigle | qr`, chacun avec son rectangle) ;
  `rendre`.

Règles :
- `traces` lit le SVG rendu par `qrSvg` ; **tout élément ou attribut de dessin inconnu lève une erreur** (un changement du
  générateur ne passe pas en silence). Dessin par `doc.path`, aucune image.
- Document : `size` A4/A5, marges 0 (placement absolu), `pdfVersion: '1.7'`, `lang: affiche.langue`,
  `displayTitle: true`, `info: { Title: '<titre> · FBSE', CreationDate: <aujourdhui>T12:00:00Z }`, `font` = le TTF Geist
  (évite Helvetica, non incorporée). `text` avec `lineBreak: false` ; une seule page.
- Tournoi A4 (37a) : sigle et fédération, titre (paliers 40, 34, 28), bandeau Jeu · Date · Lieu entre deux filets (une
  colonne absente disparaît, les autres s'élargissent ; les jeux s'empilent, au-delà de quatre lignes « et N autres »),
  QR, appel, conditions, lien en Geist Mono, date. A5 (37e) : sigle, titre (30, 26, 22), une ligne « date · heure ·
  lieu », QR, appel, lien, date.

- [ ] **Étape 1** : tests, vus en échec (`SITE_URL=https://fbse.bj`, QR lu à 150 ppp puis `threshold(128)`) : « QR lu :
  adresse complète, correction H, A4 et A5 » ; « chaque module échantillonné égale `encode()` hors pastille » ; « élément
  SVG inconnu : erreur » ; « QR ≥ 1/4 de la page » ; « tout rectangle dans les marges, aucun recouvrement » ; « titre,
  langue et texte par les deux lecteurs, une page » ; « seules polices : Geist, GeistMono, NotoSans incorporées » ; « deux
  rendus, horloge changée : octets identiques ; autre `aujourdhui` : différents » ; « `i` puis `t` : appel et lien
  changent » ; « sans `lieu` : pas de colonne » ; « aucun composant client n'importe `affiche/` ni `pdfkit` » (modèle
  `qr/serveur.test.ts`).
- [ ] **Étape 2** : implémenter. **Étape 3** : verts ; commit `feat(web): produit l'affiche PDF d'un tournoi`.

### Tâche 4 : communauté, lieu et team

**Fichiers :** modifier `src/affiche/{composer.ts,gabarits.ts}` et tests.

- Communauté A5 (37b) : sigle, « Rejoignez-nous », nom (30, 26, 22), « jeux · ville », QR, appel (deux lignes au plus),
  lien, mention avec `controle_le`. Aucun horaire d'entraînement : aucune donnée.
- Lieu A5 (37c) : sigle, nom, cadre `accueil` (absent sans la ligne, sans trou), QR, appel, lien.
- Team A4 (37d) : cadre du `tag` à gauche, « Team référencée FBSE » et sigle à droite, « Nous recrutons » (64, 52),
  « nom [TAG] » (22, 19, 16), « Joueurs … · ville », QR, appel, lien.
- Date de production en bas des cinq.

- [ ] **Étape 1** : tests par modèle, vus en échec : QR et lien (`/k/<code>`, `/k/<code>/wa`, `/l/<code>`, `/e/<code>`),
  marges, QR ≥ 1/4, textes attendus fr et en ; « homologué : “officiels” » ; « `oui` : sans » ; « sans ligne : ni cadre ni
  trou » ; « sans contrôle : aucune date » ; « team sans jeu : ville seule » ; « format sans gabarit : erreur ».
- [ ] **Étape 2** : implémenter. **Étape 3** : verts ; commit
  `feat(web): produit les affiches de communauté, de lieu et de team`.

### Tâche 5 : cas limites, images de référence et notice

**Fichiers :** créer `src/affiche/{limites.test.ts,images.test.ts,exemples-test.ts}`, `src/affiche/references/*.png`,
`docs/affiches.md`.

**Interfaces :** `exemples-test.ts` : les données des maquettes 37a à 37e, fr et en.

- [ ] **Étape 1** : `limites` (chaque modèle et format, fr et en) : titre de 120 caractères avec `ɖ` et `ɔ`, sans lieu,
  « En ligne », huit jeux, noms et ville longs, mot sans espace. Assertions : une page, rectangles dans les marges et
  disjoints, côté du QR inchangé, QR lu, `ɖ ɔ` extraits, **moins de 300 Ko, moins de 2 s** (premier rendu compris) ;
  les deux lecteurs ouvrent chaque fichier sans erreur.
- [ ] **Étape 2** : `images` : dix PNG à 72 ppp (cinq couples × fr, en), comparés **pixel à pixel** (`sharp(...).raw()`).
  Référence absente : écrite puis test en échec (« relire, puis relancer ») ; sous `CI`, échec sans écrire. Écart :
  image obtenue dans `apps/web/couverture/affiches/`.
- [ ] **Étape 3** : contrôle visuel : ouvrir les dix PNG à côté de `design/screens/L7-impression/Affiches.jpg`, aux
  largeurs 375, 768, 1024, 1440 et 1920 px (aucune page dans ce lot) ; corriger les gabarits, régénérer, relire. Écarts
  voulus à lister dans la PR : QR plus grands, encre pleine, marge basse, ni sous-titre « Étape 3 » ni horaire
  d'entraînement, date de production, Noto Sans pour `ɖ` et `ɔ`.
- [ ] **Étape 4** : `docs/affiches.md` : modèles, polices (source, version, licence, repli), `rendre`, régénérer une
  référence. Commit `test(web): compare les affiches à leurs images de référence`.

### Tâche 6 : vérification du lot

**Fichiers :** aucun nouveau.

Critères du § 7 couverts : modèles et formats comparés en image (références relues face aux captures) ; nom de 120
caractères ; titre, langue, texte sélectionnable, deux lecteurs ; poids des pages ; couverture. QR dans le PDF servi,
404, cache : lots 1 et 3. Essai sur papier : porteur.

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src/affiche apps/web/src/i18n apps/web/src/qr"`.
- [ ] `make coverage-diff BASE=feature/affiches` : 100 % du code modifié (jamais en même temps que `test-cible`).
- [ ] `make check-generated`, `make migrations-check` : RAS.
- [ ] **Sous `next dev`** (le lot 3 en dépend) : route d'essai temporaire non commitée
  `apps/web/src/app/essai-affiche/route.ts` appelant `rendre`, lue par `docker compose -p fbse-ag-2-generateur … exec web
  node -e "fetch(…)"`, puis **supprimée**. Échec d'empaquetage : s'arrêter et signaler (il faudrait
  `serverExternalPackages: ['pdfkit']` dans `next.config.ts`, à ajouter alors aux fichiers du lot sur la base).
- [ ] `make poids` sans hausse ; e2e : sans objet (aucune page ni route).
- [ ] `make devteam-perimetre LOT=2-generateur PLAN=docs/superpowers/plans/affiches/2-generateur.md
  BASE=origin/feature/affiches` : « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
