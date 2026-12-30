# Lot 10 — Composants des résultats — Plan d’implémentation

> **Pour les agents d’exécution** : tâche par tâche, tests d’abord.

**Objectif** : livrer `c-result-feed` et `c-final-standings`, apprendre à `c-podium` et `c-palmares` les places
partagées (et à `c-podium` les camps masqués et les places absentes), fournir les types et les textes des résultats.
Aucune page ni appel à l’API.

**Architecture** : composants serveur. L’écriture d’une place et d’un camp vit dans `src/api/resultats-places.ts`. Les
usages actuels de `c-podium` (démonstration, planche) et de `c-palmares` (sélections) rendent le même HTML.

**Stack** : Next.js 16, React 19, TypeScript, SCSS, Vitest, Playwright, axe.

**Spec** : `docs/superpowers/specs/2026-12-28-4b-brackets-matchs.md`, § 5, 7, 8 et 16 (« Organisation du travail » ;
elle fait autorité). Maquettes : écrans 11a et 11b (`design/source/Résultats et Classements.dc.html`,
`design/screens/L2-competitions/Résultats et Classements.jpg`), **corrigés par le § 7 et le § 8**. Écrans 12a et 12b hors périmètre. Plan de la mission `brackets-matchs`, lot 10-resultats-composants, sur 16 lots.

**Critères du § 13 couverts (part composants)** : vainqueur lisible en noir et blanc ; camp non affichable sans pseudo
ni identifiant sur un podium ; sans JavaScript ; captures 11a et 11b, fr et en ; WCAG 2.1 AA ; couverture 100 %.

## Exécution

- **Mission** : `brackets-matchs` · **Issue** : à compléter au lancement
- **Branche** : `feature/brackets-matchs-10-resultats-composants` · **Base** : `feature/brackets-matchs` · **Profil** : complet
- **Dépendances** (à fusionner avant) : `7-bracket-composants`.
- `make` dans le worktree du lot.
- Un commit par tâche sur la branche du lot : Conventional Commits en français, une ligne, sans numéro d’issue, sans
  trailer, jamais de co-auteur IA. Jamais de `--force` ni de `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Types, textes et places · `feature/brackets-matchs-10-resultats-composants`
- [ ] **Tâche 2** `c-podium` : places partagées, absentes, camps masqués
- [ ] **Tâche 3** `c-palmares` : places partagées
- [ ] **Tâche 4** `c-final-standings`
- [ ] **Tâche 5** `c-result-feed`
- [ ] **Tâche 6** Vérification du lot

> Reprise : (vide)

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Ce lot attend le 7. `placesPodium`, `libellePlace`, `nomCamp`, `ResultFeed.bords` et les propriétés facultatives de `Palmares` entrent au contrat.
- Dans le fil, une ligne est un seul lien : aucun lien sur les noms.

## Fichiers du lot (exclusifs)

- `apps/web/src/api/resultats*.ts` [nouveau]
- `apps/web/src/i18n/dictionnaires/resultats.*` [nouveau]
- `apps/web/src/composants/Podium/**`
- `apps/web/src/composants/Palmares/**`
- `apps/web/src/composants/FinalStandings/**` [nouveau]
- `apps/web/src/composants/ResultFeed/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-podium/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-palmares/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-final-standings/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-result-feed/**` [nouveau]
- `apps/web/e2e/tests/demo/c-podium.spec.ts`
- `apps/web/e2e/tests/demo/c-palmares.spec.ts`
- `apps/web/e2e/tests/demo/c-final-standings.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-result-feed.spec.ts` [nouveau]
- `docs/composants/c-podium.md`
- `docs/composants/c-palmares.md`
- `docs/composants/c-final-standings.md` [nouveau]
- `docs/composants/c-result-feed.md` [nouveau]
- `docs/superpowers/plans/brackets-matchs/10-resultats-composants.md` (ce plan : Avancement)

## Fichiers en lecture seule

Tout le reste, dont `src/api/{tournois,annuaires,selections,images}.ts`, les autres dictionnaires, `src/styles/**`
(lot 7), `src/composants/{Card,Label,Demo}/**`, `src/app/[langue]/(site)/**`, la planche et son e2e, `apps/api/**`,
`design/**`. Besoin d’y toucher ou token manquant → **s’arrêter et le signaler dans l’issue**.

## À vérifier au lancement

- `src/api/tournois.ts` (4a) : `Page`, `LabelTournoi`, `LigneTournoi`.
- `LigneTournoi` : `slug, nom, langue, fin, label, jeux, format, en_ligne, lieu` ; `format.participants` : `joueurs | teams`.
- `i18n/dictionnaires/tournois.{fr,en}.ts` : `labels.{officiel,homologue,communautaire}`, `enLigne`.
- `FilResultats.lignes` : du plus récent au plus ancien selon `tournoi.fin` (lot 5).
- `podium` : une `PlaceFinale` par camp, places de tête, ordonnées par `de`.

## Contraintes globales

- Test d’abord, vu en échec ; 100 % du code modifié couvert. Pas de mock de la base ni de l’ORM ; fabriques ; ni
  `retry` ni attente fixe ; ne pas changer le code de production pour un mauvais test : le signaler.
- Tout par `make` ; `test-cible` et `coverage-diff` jamais en même temps.
- Tokens seuls ; BEM ; mobile d’abord ; `@use`. Aucun `'use client'`. Utilisable sans JavaScript.
- Anglais 30 % plus long ; focus visible ; 4,5:1 ; jaune et métaux jamais en texte.
- Signatures du § 16 inchangées ; seuls ajouts, facultatifs, ceux de « Décisions ».
- Démonstrations fictives, aucun `jeu-*.jpg`, sur le modèle existant (`PageDemo` /
  `Exemple`, `indexer: false`, 404 de langue, `page.test.tsx`).
- **Fabriques de `LigneTournoi`** : le lot 4, parallèle, ajoute `phases` au type. Bâtir l’objet dans une variable **non
  annotée**, avec `phases` typé `('poules' | 'championnat' | 'simple' | 'double')[]`, puis l’affecter : il compile avant
  et après sa fusion.

## Décisions de ce lot

- **Place partagée** : « 3e–4e », « 3rd–4th » (tiret demi-cadratin U+2013) ; lue « 3e à 4e place, partagée ».
- **Pas de vainqueur (double forfait en finale)** : Deux camps « 1er–2e », aucun en gras ; `FinalStandings` écrit la raison.
- **Vainqueur** : `(1,1)` seul, par la graisse et la place écrite.
- **Camp masqué** : « Joueur non affiché » (aussi pour une team, celle d'un tournoi Jeunes ou celle que l'épreuve ne montre pas) : ni lien, ni initiales, ni image, ni détail ; `adresseCamp` **pas appelée**.
- **Camp `exempt` ou `attente` dans un classement** : Entrée ignorée.
- **Podium du fil** : Une ligne par couple (`de`, `a`) avec `de ≤ 3`, noms joints ; au-delà de 4 noms, « + n ».
- **Rang écrit en 375 px** : Gardé (la maquette 11b n’a que les pastilles).
- **Jour du fil** : `tournoi.fin` ; lignes consécutives groupées, ordre reçu jamais retrié.
- **Décompte par jour** : Tournois distincts. Une page peut couper un jour : `ResultFeed` reçoit `bords?: { avant: boolean; apres: boolean }`, qui retire le décompte du premier ou du dernier jour.
- **Ligne du fil** : Lien du tournoi étiré sur la ligne ; liens des camps (si `adresseCamp` en rend) au-dessus.
- **`c-palmares`** : Accepte `a?` et `href?` ; `jeu` et `categorie` facultatifs sans `avecSelection`.

---

### Tâche 1 : types, textes et places

**Fichiers :**
- Créer : `apps/web/src/api/resultats.ts`, `apps/web/src/api/resultats-places.ts`,
  `apps/web/src/i18n/dictionnaires/resultats.{fr,en}.ts`
- Test : `apps/web/src/api/resultats.test.ts`, `apps/web/src/api/resultats-places.test.ts`,
  `apps/web/src/i18n/dictionnaires/resultats.test.ts`

**Interfaces :**
- Consomme : `JeuCite`, `DepartementCite`, `TeamCitee` (`./annuaires`), `ImageServie`, `Page`, `LigneTournoi`, `Langue`.
- Produit : `resultats.ts`, **types seuls** (le lot 14 ajoutera la lecture) : `Camp`, `EtatMatch`, `Tableau`,
  `MatchServi` (écrits en toutes lettres, § 16), `PlaceFinale`, `ResultatsTournoi`, `FilResultats`.
- Produit : `resultats-places.ts` :
  `libellePlace(de: number, a: number, langue: Langue): { court: string; long: string }` ;
  `nomCamp(camp: Camp, langue: Langue): string | null` (`null` pour `exempt` et `attente`).
- Produit : dictionnaires (`nombre` déjà formaté, `n` pour l’accord) :

  `masque` « Joueur non affiché » / « Player not shown » ; `partagee(de, a)` « 3e à 4e place, partagée » /
  « 3rd to 4th place, shared » ; `place(rang)` « 1re place » / « 1st place » ; `sansVainqueur` « Pas de vainqueur : les
  finalistes partagent la première place. » / « No winner: the finalists share first place. » ; `classement`
  « Classement final » / « Final standings » ; `fil` « Résultats des tournois » / « Tournament results » ;
  `tournois`, `joueurs`, `teams`, `participants` (`(nombre, n)`, accordés) ; `autres(n)` « + n ».

- [ ] **Étape 1** : tests, vus en échec :
  - types : une `ResultatsTournoi` et une `FilResultats` complètes passent `satisfies` ; `// @ts-expect-error` sur un
    camp `{ genre: 'masque', nom: 'x' }` écrit en littéral (vu avec `make typecheck`) ;
  - `libellePlace` : `(1,1)` → « 1er » / « 1re place » ; `(3,4)` → `3e\u20134e`, « 3e à 4e place, partagée » ;
    `(1,2)` → « 1er–2e » ; en : 1st, 2nd, 3rd, 4th, 11th, 12th, 13th, 21st, 22nd, « 3rd–4th » ;
  - `nomCamp` : joueur, team, masqué (fr et en), `exempt` et `attente` → `null` ; un masqué forcé avec un `nom` en plus
    (`as Camp`) ne le rend jamais ;
  - dictionnaires : mêmes clés fr et en à toute profondeur ; accords à 0, 1, 2.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/api apps/web/src/i18n"` et `make typecheck` verts ; commit
  `feat(site): ajoute les types et les textes des résultats`.

---

### Tâche 2 : `c-podium`, places partagées, absentes et camps masqués

**Fichiers :**
- Modifier : `Podium.tsx`, `podium.scss`, `c-podium/page.tsx`, `docs/composants/c-podium.md`
- Test : `Podium.test.tsx`, `c-podium/page.test.tsx`, `resultats-places.test.ts`, `e2e/tests/demo/c-podium.spec.ts`

**Interfaces :**
- Consomme : `libellePlace`, `nomCamp`, textes `masque`.
- Produit : `type Place = { rang: 1 | 2 | 3; a?: number } & ({ masque: true } | { masque?: false; nom: string;
  detail?: string; href?: string; image?: … })`. `Podium(p: { langue; places })` inchangé. Les appels actuels compilent.
- Produit : dans `resultats-places.ts`,
  `placesPodium(places: PlaceFinale[], langue: Langue, adresseCamp: (camp: Camp) => string | undefined): Place[]`,
  pour le lot 13 : garde `de ≤ 3` ; `rang = de`, `a` si `a > de` ; masqué → `{ rang, a, masque: true }` ; sinon `nom`,
  `href`, `detail` (département d’un joueur ou d’une team), `image` (`adresse`, `srcSet` des `declinaisons`,
  `sizes="64px"`) ; `exempt` et `attente` écartés.

Rendu : pour un rang dont `a > rang`, le numéro devient `<span aria-hidden="true">{court}</span>` +
`span.u-sr-only` `{long}`, **sans** « ex æquo » ; sinon HTML actuel, octet pour octet. Masqué : avatar vide
(`aria-hidden`, aucun texte), `span.c-podium__nom.c-podium__nom--masque` sans lien, couleur `$color-ink-2`. Le métal
reste celui de `rang`.

- [ ] **Étape 1** : tests, vus en échec :
  - les tests actuels restent verts **sans être modifiés** ;
  - 1, 2, deux fois `{ rang: 3, a: 4 }` : « 3e–4e » une fois, pas d’« ex æquo » ; en : « 3rd–4th » ;
  - deux `{ rang: 1, a: 2 }` puis 3 : rangs rendus `[1, 3]`, « 1er–2e », aucun « 2e » seul ;
  - rangs `[2, 3]` seuls : rendus sans erreur, pas de rang 1 inventé ;
  - masqué : « Joueur non affiché », ni `<a`, ni `<img`, ni initiales, ni détail ;
  - `placesPodium` : `de: 5` écarté ; `adresseCamp` espionnée **jamais appelée** pour un masqué ; aucun slug ni pseudo
    du masqué (forcé par `as`) dans le résultat ; team, joueur sans image, sans département.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : démonstration : exemples ajoutés **à la fin** (l’e2e vise le troisième) : « 3e–4e », « sans
  vainqueur », « camp masqué sur le podium », « rang absent ». `page.test.tsx` : nombre de podiums mis à jour. E2E : à
  375 px, aucune colonne ne déborde avec « 1st–2nd » et « Joueur non affiché ». Fiche ; `make test-cible` des dossiers
  touchés vert ; commit `feat(site): gère les places partagées et les camps masqués sur le podium`.

---

### Tâche 3 : `c-palmares`, places partagées

**Fichiers :**
- Modifier : `Palmares.tsx`, `palmares.scss`, `c-palmares/{page.tsx,textes.ts}`, `docs/composants/c-palmares.md`
- Test : `Palmares.test.tsx`, `c-palmares/page.test.tsx`, `e2e/tests/demo/c-palmares.spec.ts`

**Interfaces :**
- Consomme : `libellePlace`, `Resultat`.
- Produit : union sur `avecSelection` : avec, `resultats: (Resultat & { a?: number; href?: string })[]` ; sans,
  `(Pick<Resultat, 'rang' | 'competition' | 'langue' | 'mois' | 'joueur'> &
  Partial<Pick<Resultat, 'jeu' | 'categorie'>> & { a?: number; href?: string })[]`. Type exporté `ResultatAffiche`.
  `selections/page.tsx` et `selections/[slug]/page.tsx` ne changent pas (`make typecheck` le prouve).

Rendu : `a > rang` → pastille « 3e–4e » (`c-palmares__rang--partage`, forme pilule, liseré du métal de `rang`), sr-only
`long` ; la liste qui en contient porte `c-palmares--partage`, première colonne élargie (`sp(16)`) pour l’alignement.
`href` → la compétition est un lien (44 px de haut). Sans ces champs, HTML actuel inchangé.

- [ ] **Étape 1** : tests, vus en échec : les tests actuels verts sans modification ; `{ rang: 3, a: 4 }` et
  `{ rang: 5, a: 6 }` (sans liseré), fr et en ; `{ rang: 1, a: 2 }` ne dit pas « 1re place » seule ; `a === rang` rend
  comme sans `a` ; aucun `--partage` sans place partagée ; `href` présent ou absent ; ligne sans `jeu` ni `categorie`.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : démonstration : un exemple « Places partagées » avec liens. E2E : pastilles « 9e–12e » entières à
  375 px, textes alignés ; les deux tests actuels passent (le premier vise `.c-palmares--selection` : n’y mettre aucune
  place partagée). Fiche ; commit `feat(site): affiche les places partagées au palmarès`.

---

### Tâche 4 : `c-final-standings`

**Fichiers :**
- Créer : `FinalStandings/{FinalStandings.tsx,final-standings.scss}`, `c-final-standings/page.tsx` (et ses données),
  `docs/composants/c-final-standings.md`
- Test : `FinalStandings.test.tsx`, `c-final-standings/page.test.tsx`, `e2e/tests/demo/c-final-standings.spec.ts`

**Interfaces :**
- Produit : `export function FinalStandings(p: { places: PlaceFinale[]; langue: Langue; adresseCamp: (camp: Camp) => string | undefined }): ReactNode;`

Balisage : `null` sans entrée affichable ; sinon, si une entrée a `de === 1 && a > 1`,
`p.c-final-standings__sans-vainqueur` ; puis `ol.c-final-standings` (`role="list"`, `aria-label` `classement`), une
`li.c-final-standings__ligne` par entrée, ordre reçu : place (`court` aria-hidden + `long` sr-only, pastille métal
`aria-hidden` pour `de ≤ 3`), nom (lien si `adresseCamp`), détail (team d’un joueur si non nulle, département).
Vainqueur : modificateur `--vainqueur`, `$weight-bold`, aucune couleur. Jamais `nom_civil`. Aucun titre (la page pose
le sien). Page 2 (aucun `de` égal à 1) : ni mention ni gras.

- [ ] **Étape 1** : tests, vus en échec : liste vide et liste de seuls `exempt` → `''` ; simple sans petite finale
  (1, 2, 3–4 ×2, 5–8 ×4) ; `--vainqueur` sur la seule place `(1,1)` ; deux `(1,2)` → mention, aucun `--vainqueur` ;
  masqué : texte fixe, pas de lien, ni détail, `adresseCamp` non appelée ; team sans doublon de nom ; page commençant à
  51e ; anglais.
- [ ] **Étape 2** : implémenter. Style : grille `sp(18) minmax(0, 1fr)`, détail sous le nom ; à partir de `md`, trois
  colonnes ; traits `$color-line` ; `overflow-wrap: anywhere` ; chiffres `tabular-nums` ; liens de 44 px.
- [ ] **Étape 3** : démonstration (avec vainqueur, sans vainqueur, masqué sur le podium, teams, nom long, vide). E2E :
  `verifierDemo`, zones tactiles (`outils/zone-tactile.ts`), liens présents sans JavaScript ; contrôle visuel aux cinq
  largeurs ; fiche ; commit `feat(site): ajoute c-final-standings`.

---

### Tâche 5 : `c-result-feed`

**Fichiers :**
- Créer : `ResultFeed/{ResultFeed.tsx,result-feed.scss}`, `c-result-feed/page.tsx` (et ses données),
  `docs/composants/c-result-feed.md`
- Test : `ResultFeed.test.tsx`, `c-result-feed/page.test.tsx`, `e2e/tests/demo/c-result-feed.spec.ts`

**Interfaces :**
- Consomme : `FilResultats`, `Adresse`, `libellePlace`, `nomCamp`, textes `tournois.*`, `formaterNombre`.
- Produit : `export function ResultFeed(p: { lignes: FilResultats['lignes']; langue: Langue; adresse: Adresse; adresseCamp: (camp: Camp) => string | undefined; bords?: { avant: boolean; apres: boolean } }): ReactNode;`

Balisage : `null` sans ligne ; `div.c-result-feed` ; par jour
`section.__jour > header.__entete > h2 > time[dateTime=fin]` (« Samedi 4 octobre 2026 », formaté **en UTC**, majuscule
initiale) et `p.__total`, puis `ul[role=list]`. Par ligne (clé `tournoi.slug` + `jeu.slug`), `li > article.__ligne` :
`span.__code` aria-hidden ; `h3` (lien si `adresse(slug)`, `lang` si non traduit) ; `p.__meta` : lieu ou « En ligne »,
inscrits, label ; le nom du jeu y est en sr-only, visible si `tournoi.jeux.length > 1` ; `ol.__podium`, une `li` par
couple (`de`, `a`) : pastille `aria-hidden`, place (`court` visible aria-hidden, `long` sr-only), noms joints par
« , », `--vainqueur` pour `(1,1)`. Podium vide : pas de `ol`.

Mot après `participants` : `format.participants` ; sans `format`, `teams` si un camp du podium est une team, `joueurs`
s’il est un joueur, sinon « participants ».

- [ ] **Étape 1** : tests, vus en échec :
  - vide → `''` ; deux jours, ordre reçu, deux jeux d’un même tournoi comptés « 1 tournoi » ;
  - `bords.avant` retire le total du premier jour seul, `bords.apres` du dernier ; un seul jour avec les deux ;
  - `fin` `2026-12-31` et `2027-01-01` sans glissement avec `TZ=Pacific/Auckland` et `America/Los_Angeles` ;
  - « 3e–4e » sur une seule ligne avec deux noms ; six noms en `3–8` → quatre et « + 2 » ; `de: 5` absent ;
  - sans vainqueur : aucun `--vainqueur` ; masqué : texte fixe, aucun lien, `adresseCamp` non appelée ;
  - `adresse` ou `adresseCamp` rendant `undefined` : aucun `<a` ; jamais de `<a` dans un `<a` ;
  - les trois labels, en ligne, chaque repli du mot des participants ; en anglais, `lang="fr"` sur nom et lieu.
- [ ] **Étape 2** : implémenter. Style : en-tête de jour `position: sticky; top: 0` (l’en-tête du site ne colle pas :
  le vérifier), sous `md` fond `$color-surface-alt` et trait `$color-line`, à partir de `md` fond blanc et trait
  `$color-ink`, total masqué sous `md`. Ligne : sous `lg`, code et nom, podium dessous en retrait, meta masquée (11b) ;
  à partir de `lg`, grille `$control-md minmax(0, 1fr) minmax(0, 1fr) sp(5)` (11a), flèche « → » en CSS si lien.
  Pastilles `sp(2)` aux couleurs métal, liseré seul. Ligne cliquable (`a::after`), liens de camps au-dessus
  (`position: relative`), hauteur 24 px au moins ; contenu limité par `.l-container`.
- [ ] **Étape 3** : démonstration : trois jours, les cas de l’étape 1, deux exemples (avec et sans liens de camps), dates
  en 2099. E2E : `verifierDemo` ; aucun débordement ; à 375 px meta invisible et place écrite visible ; à 1440 px podiums
  alignés ; lien de ligne atteint au clavier avec focus visible sur la ligne ; sans JavaScript les liens sont là.
  Contrôle visuel aux cinq largeurs, fr et en, contre 11a et 11b ; fiche ; commit `feat(site): ajoute c-result-feed`.

---

### Tâche 6 : vérification du lot

**Fichiers :** aucun nouveau (corrections dans les fichiers du lot).

- [ ] `make lint`, `make typecheck`, `make check-generated`, `make migrations-check`.
- [ ] `make test-cible T="apps/web/src/api apps/web/src/i18n apps/web/src/composants apps/web/src/app/[langue]"`.
- [ ] `make coverage-diff BASE=feature/brackets-matchs` : 100 %.
- [ ] `make e2e-fixtures`, puis avec le jeton e2e du superviseur `make e2e ARGS="tests/<fichier>"` : les quatre du lot,
  `demo/planche`, `selections`, `selection`.
- [ ] Captures relues à 375, 768, 1024, 1440, 1920 px, fr et en.
- [ ] `make poids` : `/selections` embarque `c-palmares`, plafonds inchangés.
- [ ] `make devteam-perimetre LOT=10-resultats-composants PLAN=docs/superpowers/plans/brackets-matchs/10-resultats-composants.md BASE=origin/feature/brackets-matchs` : « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.

## Points de revue

1. Fuite d’un camp masqué (mineur) : ni pseudo, slug, image, initiales, département, team ni lien ; `adresseCamp` non
   appelée ; `placesPodium` compris.
2. Aucun gagnant inventé pour `(1,2)` : podium, palmarès, classement, fil.
3. Usages actuels de `Podium` et `Palmares` identiques, tests existants non modifiés.
4. Dates sans glissement ; liens morts ou imbriqués ; décompte d’un jour coupé par la pagination.
