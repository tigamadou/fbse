# Lot 9 — Composants de la page d'un tournoi — Plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche, tests d'abord (`- [ ]`).

**Objectif** : livrer `c-tournament-header`, `-steps`, `-rules`, `-info`, `c-participant-list`, leurs types et textes (fr,
en) et les textes de partage `t`. Aucune page réelle, aucun appel à l'API : tout se prouve en démonstration.

**Architecture** : cinq composants serveur sans état ni JavaScript. Onglets, titres de bloc, fil d'Ariane, QR, partage,
filtre par jeu et pagination sont à la page (lot 13).

**Stack** : Next.js 16, React 19, TypeScript, SCSS natif, Vitest (+ Testing Library), Playwright, axe.

**Spec** : `docs/superpowers/specs/2026-12-28-4a-tournois.md`, § 4, 5, 6, 9, 14, 17 (« Organisation du travail » ; elle
fait autorité). Écrans 2a et 2b (`design/source/Tournoi.dc.html`, `design/screens/L2-competitions/Tournoi.jpg`),
**corrigés par § 4 et 9** : ni « S'inscrire », ni « Inscriptions ouvertes », ni « QR en grand », ni circuit, phases,
carte, e-mail ou affiche. Mission `tournois`, lot 9-tournoi-composants, sur 15.

## Exécution

- **Mission** : `tournois` · **Issue** : à compléter au lancement
- **Branche** : `feature/tournois-9-tournoi-composants` · **Base** : `feature/tournois` · **Profil** : complet
- **Dépendances** : aucune.
- Commandes `make` dans le worktree du lot. Un commit par tâche : Conventional Commits en français, une ligne, sans numéro
  d'issue ni trailer, jamais de co-auteur IA, de `--force` ni de `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Types et textes · `feature/tournois-9-tournoi-composants`
- [ ] **Tâche 2** `c-tournament-header`
- [ ] **Tâche 3** `c-tournament-steps`
- [ ] **Tâche 4** `c-tournament-rules`
- [ ] **Tâche 5** `c-tournament-info`
- [ ] **Tâche 6** `c-participant-list`
- [ ] **Tâche 7** Textes de partage `t`
- [ ] **Tâche 8** Vérification du lot

> Reprise : (vide)

## Fichiers du lot (exclusifs)

- `apps/web/src/api/fiche-tournoi*.ts` [nouveau]
- `apps/web/src/i18n/dictionnaires/fiche-tournoi.*` [nouveau]
- `apps/web/src/i18n/dictionnaires/partage.*`
- `apps/web/src/composants/TournamentHeader/**` [nouveau]
- `apps/web/src/composants/TournamentSteps/**` [nouveau]
- `apps/web/src/composants/TournamentRules/**` [nouveau]
- `apps/web/src/composants/TournamentInfo/**` [nouveau]
- `apps/web/src/composants/ParticipantList/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-tournament-header/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-tournament-steps/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-tournament-rules/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-tournament-info/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-participant-list/**` [nouveau]
- `apps/web/e2e/tests/demo/c-tournament-header.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-tournament-steps.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-tournament-rules.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-tournament-info.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-participant-list.spec.ts` [nouveau]
- `docs/composants/c-tournament-header.md` [nouveau]
- `docs/composants/c-tournament-steps.md` [nouveau]
- `docs/composants/c-tournament-rules.md` [nouveau]
- `docs/composants/c-tournament-info.md` [nouveau]
- `docs/composants/c-participant-list.md` [nouveau]
- `apps/web/src/composants/SharePanel/textes.test.ts`
- `docs/superpowers/plans/tournois/9-tournoi-composants.md` (ce plan : Avancement)

## Fichiers en lecture seule

Tout le reste, dont `apps/web/src/styles/**` (lot 8), `apps/web/src/api/**` hors `fiche-tournoi*`,
`apps/web/src/i18n/*.ts`, les autres dictionnaires et composants, `apps/web/e2e/outils/**`, `apps/api/**`, `design/**`.
Besoin d'y toucher, ou token manquant → **s'arrêter et le signaler dans l'issue**.

## Arbitrages de la relecture croisée

Rendus le 2026-12-28 ; ils l'emportent sur le reste du plan.

- `apps/web/src/composants/SharePanel/textes.test.ts` est à ce lot, pour la seule ligne `test.each`.
- `organisateur.nom === ''` (communauté non publiée) : la ligne « Organisateur » est absente, sans « FBSE ». `lieu_accueil: null` : ni lien ni « Itinéraire ».
- Textes alignés sur l'annuaire : « Homologué FBSE » / « FBSE-approved », « Teams of N ».

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. 100 % du code modifié couvert, démonstrations comprises. Pas de mock de la
  base ni de l'ORM ; fabriques. Ni `retry` ni attente fixe. Jamais de code de production changé pour un mauvais test.
- Tout passe par `make` ; `test-cible` et `coverage-diff` jamais en même temps.
- Tokens seuls, BEM, mobile d'abord (375 px puis `mq()`), `@use`. Aucun `'use client'` ; liens utilisables sans JavaScript.
- FR / EN (+30 %). WCAG 2.1 AA, zones de 44 px, couleur jamais seule, aucune animation. Images différées sous la ligne de
  flottaison.
- Contrats du § 17 inchangés. **Aucun titre de bloc** dans les composants ; seuls titres : le `h1` de l'en-tête, le `h3`
  de chaque étape.
- **Jamais** « Inscriptions ouvertes » / « Registration open » ni bouton ou lien d'inscription.
- Données de démonstration fictives, aucun `jeu-*.jpg`.
- Par composant : démonstration `page.tsx` (`PageDemo` / `Exemple`, `indexer: false`, 404 de langue inconnue),
  `page.test.tsx` (fr, en, métadonnées, 404), spec e2e (`verifierDemo` = accessibilité, langue, débordement, capture),
  fiche, contrôle visuel à 375, 768, 1024, 1440 et 1920 px. Données dans `c-tournament-header/donnees.ts` ; `data-cas` par
  exemple.
- E2E en local : les fichiers du lot seuls (`make e2e ARGS="tests/demo/<fichier>"`, jeton e2e du superviseur).

## Décisions de ce lot

| Sujet | Décision |
|---|---|
| Heure (§ 5) | « 10 h 00 » insécable **dans les deux langues**, suivie de « Benin time » en anglais. Jamais `formaterHeure(…, 'en')` (« 10:00 »). `heure` (`HH:MM`) découpée en texte, sans `Date` ; `cloture` (ISO) par `formaterDate` et `formaterHeure(d, 'fr')` |
| Ouverture | « Ouverture le 20 octobre » dans l'en-tête, si `ouverture` non nul et statut `a-venir` |
| Clôture | Ligne des informations pratiques, si `cloture` non nul et statut `a-venir` |
| Label « homologué » | `Label` l'ignore : `span.c-label.c-label--homologue` dans l'en-tête, `../Label/label.scss` importé |
| Lieu | Texte = `tournoi.lieu` ; lien si `lieu_accueil` et `adresseLieu` |
| Organisateur | `null` : « FBSE », sans lien ; `nom` vide : ligne absente ; ni personne ni e-mail |
| Format (§ 7) | `joueurs` : « 1v1 » ; `teams` : « Teams de N », ou « Teams » si `titulaires` est `null` |
| Participants (§ 6) | `ul` sans numéro, ordre reçu ; ni tête de série, ni titulaires distingués, ni nombre d'alignés ; phrase des non affichés identique à toutes les pages |
| Dimensions | Bandeau `sp(14)` puis `sp(22)` dès `md` ; pastille `$avatar-xs` ; avatars `$avatar-sm` puis `$avatar-md` ; libellés `$venue-spec-label-width`. Aucun token à ajouter |

---

### Tâche 1 : types et textes

**Fichiers :** créer `apps/web/src/api/fiche-tournoi.ts`, `apps/web/src/i18n/dictionnaires/fiche-tournoi.{fr,en}.ts` ;
tests `fiche-tournoi.test.ts` à côté de chacun.

**Interfaces :**
- Consomme : `JeuCite`, `TeamCitee`, `DepartementCite` (`./annuaires`), `ImageServie`, `Langue`.
- Produit, **types seuls** (le lot 13 ajoutera `lireFicheTournoi` et `lireParticipants`), d'après le § 17 : `Page`,
  `StatutTournoi`, `LabelTournoi`, `CategorieTournoi`, `FormatEpreuve`, `FicheTournoi`, `ParticipantsTournoi`, et
  `Epreuve = FicheTournoi['jeux'][number]`. `LigneTournoi` s'écrit au lot 7 en parallèle : **ne pas l'importer** ; écrire
  en toutes lettres `slug, nom, langue, debut, fin, statut, label, categorie, en_ligne, lieu, departement, inscrits,
  ouverture`, puis les champs propres (ni `format` ni `places` au premier niveau).
- Produit : les textes. Nombres reçus formatés ; `n` pour l'accord (`n > 1` fr, `n !== 1` en) ; `\u00a0` avant le mot.

| Clé | FR | EN |
|---|---|---|
| `filAriane` · `accueil` · `annuaire` | Fil d’Ariane · Accueil · Tournois | Breadcrumb · Home · Tournaments |
| `onglets.{nom,presentation,participants}` | Sections du tournoi · Présentation · Participants | Tournament sections · Overview · Participants |
| `blocs.{presentation,deroule,reglement,informations,partager}` | Présentation · Déroulé · Règlement · Informations pratiques · Partager le tournoi | Overview · Schedule · Rules · Practical information · Share the tournament |
| `entete.{jeu,jeux,date,lieu,organisateur,inscrits}` | Jeu · Jeux · Date · Lieu · Organisateur · Inscrits | Game · Games · Date · Venue · Organiser · Registered |
| `homologue` | Homologué FBSE | FBSE-approved |
| `categories.{feminin,jeunes,veterans}` | Féminin · Jeunes · Vétérans | Women · Youth · Veterans |
| `solo` · `teams(n\|null)` · `heureDuBenin` | 1v1 · Teams de N / Teams · `''` | 1v1 · Teams of N / Teams · Benin time |
| `ouverture(date)` · `inscrits(nombre, n)` | Ouverture le … · inscrit(s) | Opens on … · registered |
| `agenda` · `contacter` | Ajouter à mon agenda · Contacter l’organisateur | Add to my calendar · Contact the organiser |
| `reglement.complet` · `reglement.langueFichier.{fr,en}` | Règlement complet · en français, en anglais | Full rules · in French, in English |
| `infos.{accueil,materiel,spectateurs,age,participation,cloture}` | Accueil et pointage · Matériel · Spectateurs · Âge minimum · Participation · Clôture des inscriptions | Check-in · Equipment · Spectators · Minimum age · Entry fee · Registration closes |
| `infos.ans(n)` · `.gratuite` · `.francs(nombre)` | N ans · Gratuite · N F CFA | N years · Free · CFA F N |
| `itineraire` · `nouvelOnglet` | Itinéraire · (nouvel onglet) | Directions · (opens in a new tab) |
| `participants.{filtre,team,teams,alignes}` | Jeu · Team · Teams · Joueurs alignés | Game · Team · Teams · Line-up |
| `participants.masques(base, b, k, n)` | « 112 inscrits, dont 3 non affichés » | « 112 registered, 3 not shown » |
| `participants.teamsMasquees(…)` | « 12 teams inscrites, dont 1 non affichée » | « 12 teams registered, 1 not shown » |
| `panne.{titre,indisponible,explication}` | Tournoi · Page du tournoi indisponible · La page de ce tournoi n’a pas pu être chargée. | Tournament · Tournament page unavailable · This tournament page could not be loaded. |

`masques` (appelé si `n > 0`) : `n === 1` → « dont 1 non affiché » ; `n >= b` → « 3 inscrits, tous non affichés » /
« 3 registered, none of them shown », ou « 1 inscrit, non affiché » / « 1 registered, not shown ». Clé `demo` complétée
aux tâches suivantes.

- [ ] **Étape 1**, vu en échec : fiche complète et fiche aux champs vides (`null`, `''`) en `satisfies` ;
  `// @ts-expect-error` sur `statut: 'inscriptions-ouvertes'` et sur `places` au premier niveau (échec vu par
  `make typecheck`) ; mêmes clés fr et en à toute profondeur ; `teams(5)`, `teams(null)` ; `inscrits` à 0, 1, 2 ; formes
  exactes de `masques` et `teamsMasquees` ; aucune valeur avec « Inscriptions ouvertes », « Registration open »,
  « S’inscrire ».
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/api apps/web/src/i18n"` et `make typecheck` verts ; commit
  `feat(site): ajoute les types et les textes d'un tournoi`.

---

### Tâche 2 : `c-tournament-header`

**Fichiers :** `TournamentHeader/{TournamentHeader.tsx,dates.ts,tournament-header.scss}` et leurs tests, démonstration,
`donnees.ts`, e2e, fiche.

**Interfaces :**

```ts
export function heureDuBenin(heure: string): string;              // « 09:05 » → « 9\u00a0h\u00a005 »
export function jourEtMois(jour: string, langue: Langue): string; // « 20 octobre » / « 20 October », lu en UTC
export function TournamentHeader(p: { tournoi: FicheTournoi; langue: Langue; partage: ReactNode; agenda?: string;
  adresseLieu?: string; adresseOrganisateur?: string }): ReactNode;
```

`header.c-tournament-header` : `div.__bandeau` pleine largeur (`Photo` décorative `prioritaire`, sinon aplat
`aria-hidden`), puis `.l-container` :
- `Status`, label, catégorie si autre que `open` ;
- `h1` ; `p.__annulation` si `annule` et phrase non vide ;
- `dl` : jeu(x) ; date (`time` de début, « – » et `time` de fin s'ils diffèrent ; heure après la date de **début**) ;
  lieu ; organisateur ; inscrits ;
- ouverture ; actions : `{partage}`, puis `Button variante="secondaire" href={agenda}` si `agenda` et statut ni `termine`
  ni `annule`.

Un jeu : « Tekken 8 · 1v1 » ; « 112 / 128 » avec jauge, ou « 112 inscrits » si `places === null`. Plusieurs jeux : sous
« Jeux », une ligne par jeu avec « 96 / 128 » ou « 12 inscrits » ; sous « Inscrits », le total seul, sans « sur ». Jauge
`aria-hidden`, plafonnée à 100 %. `lang` sur nom, annulation, lieu, organisateur si `tournoi.langue !== langue`.

- [ ] **Étape 1**, vu en échec (fabrique `tournoi(partiel)`) :
  - `heureDuBenin` (`10:00`, `09:05`, `00:30`), `jourEtMois` (dont 1er janvier) ;
  - `en` avec heure : « 10\u00a0h\u00a000 » et « Benin time », jamais « 10:00 » ; `fr` : pas de « Bénin » après l'heure ;
    `heure: null` : ni heure ni « Benin time » ;
  - un `time` sur un jour, deux sur trois semaines, `datetime` exacts ; un seul `h1` ;
  - `annule` avec et sans phrase ; phrase ignorée hors `annule` ;
  - agenda présent à `a-venir` et `en-cours`, absent à `termine`, `annule` ou non fourni ;
  - un jeu avec et sans places ; trois jeux dont un sans places : jauges et total sans « / » ;
  - `organisateur: null` + adresse : « FBSE » sans lien ; `nom: ''` : ni ligne ni « FBSE » ; communauté et lieu avec et sans adresse ; `en_ligne` ;
  - les trois labels ; catégorie `open` absente ; ouverture à `a-venir` seulement ; aucun `button` avec `partage={null}` ;
    `lang="fr"` en page `en`.
- [ ] **Étape 2** : implémenter. Titre `display-title(h1)` sans capitales, `overflow-wrap: anywhere` ; sous `md` (2b),
  une ligne libellé / valeur par fait, actions en deux colonnes égales ; dès `md` (2a), `dl` en trois colonnes ; dès
  `lg`, actions à droite.
- [ ] **Étape 3** : démonstration : `complet`, `multi` (trois jeux, plusieurs jours, homologué, Jeunes, nom de 80
  caractères), `annule`, `sobre` (sans image ni heure, en ligne), `lieu-sans-fiche`. E2E : `verifierDemo`, zones ≥ 44 px,
  clavier, sans JavaScript. Contrôle visuel, fiche ; commit `feat(site): ajoute c-tournament-header`.

---

### Tâche 3 : `c-tournament-steps`

**Fichiers :** `TournamentSteps/{TournamentSteps.tsx,tournament-steps.scss}`, test, démonstration, e2e, fiche.

**Interfaces :** `TournamentSteps(p: { etapes: FicheTournoi['deroule']; lang?: Langue }): ReactNode`

`ol role="list" lang={lang}` ; par étape : numéro `aria-hidden`, `h3`, phrase et horaire (omis si vides). Aucune étape :
`null`.

- [ ] **Étape 1**, vu en échec : vide → `''` ; six étapes dans l'ordre ; champs vides omis ; `lang` posé ou absent ;
  horaire reçu tel quel.
- [ ] **Étape 2** : sous `md`, colonne avec trait vertical ; dès `md`, trois colonnes et trait horizontal ; aucun trait
  après la dernière.
- [ ] **Étape 3** : démonstration (trois étapes ; six aux textes longs). E2E : une colonne à 375 px, trois dès 768 px.
  Contrôle visuel, fiche ; commit `feat(site): ajoute c-tournament-steps`.

---

### Tâche 4 : `c-tournament-rules`

**Fichiers :** `TournamentRules/{TournamentRules.tsx,tournament-rules.scss}`, test, démonstration, e2e, fiche.

**Interfaces :** consomme `formaterTaille` (`../DocumentList/taille`), `Button`. Produit
`aUnReglement(reglement: FicheTournoi['reglement']): boolean` (la page masque son titre) et
`TournamentRules(p: { reglement; langue: Langue; lang?: Langue }): ReactNode`.

`ol role="list" lang={lang}` des points (« 01 » par compteur CSS `decimal-leading-zero`) ; puis, si document,
`Button variante="tertiaire" href download hrefLang` : « Règlement complet · PDF 240 Ko », plus la langue du fichier si
elle diffère de `langue`. Ni l'un ni l'autre : `null`.

- [ ] **Étape 1**, vu en échec : rien → `''` et faux ; points seuls ; document seul ; les deux ; dix points de 200
  caractères ; « Ko » / « KB » ; fichier français en page `en` : « in French » ; `lang` sur les points seuls.
- [ ] **Étape 2** : points séparés par `$color-line` ; lien pleine largeur sous `md`.
- [ ] **Étape 3** : démonstration (trois cas) ; E2E : `download` et `href` lus sans suivre. Contrôle visuel, fiche ; commit
  `feat(site): ajoute c-tournament-rules`.

---

### Tâche 5 : `c-tournament-info`

**Fichiers :** `TournamentInfo/{TournamentInfo.tsx,tournament-info.scss}`, test, démonstration, e2e, fiche.

**Interfaces :** consomme `adresseItineraire` (`../VenueHeader/itineraire`), `formaterDate`, `formaterHeure`,
`formaterNombre`. Produit `TournamentInfo(p: { tournoi: FicheTournoi; langue: Langue }): ReactNode`, jamais `null`.

`dl` des lignes remplies : accueil, matériel, spectateurs (`lang` si besoin), âge (toujours), participation (`0` :
« Gratuite »), clôture (« ven. 9 oct. 2026 · 23 h 59 », « Benin time » en anglais). Si `lieu_accueil` : nom, « adresse,
ville » et « Itinéraire » (`target="_blank" rel="noopener noreferrer"`, mention `u-sr-only`). Sinon aucun « Itinéraire ».

- [ ] **Étape 1**, vu en échec : ordre des lignes ; textes vides : âge et participation seuls ; `2000` en fr et en ;
  `cloture: '2026-10-09T22:59:00Z'` → 9 octobre, « 23\u00a0h\u00a059 » ; clôture absente hors `a-venir` ; `href` égal à
  `adresseItineraire(…)` avec et sans coordonnées ; `lieu_accueil: null` : aucun lien ; aucune coordonnée visible ; `lang`
  sur les textes saisis seuls.
- [ ] **Étape 2** : dessin de `c-venue-specs` : libellé au-dessus sous `md`, deux colonnes et lignes alternées au-delà.
- [ ] **Étape 3** : démonstration (complète ; en ligne sans textes ; textes de 160 caractères, payant). E2E : aucune
  requête vers `google.com` au chargement. Contrôle visuel, fiche ; commit `feat(site): ajoute c-tournament-info`.

---

### Tâche 6 : `c-participant-list`

**Fichiers :** `ParticipantList/{ParticipantList.tsx,participant-list.scss}`, test, démonstration, e2e, fiche.

**Interfaces :** consomme `ParticipantsTournoi`, `Adresse`, `Photo`, `initiales` (`../Card/initiales`). Produit
`ParticipantList(p: { participants: ParticipantsTournoi; langue: Langue; adresseJoueur: Adresse; adresseTeam: Adresse })`.

`base === 0` : `null`. Sinon `ul role="list"` (absente si vide) selon `format.participants` :
- joueur : photo (`sizes="(min-width: 768px) 52px, 36px"`) ou initiales, pseudo (lien si adresse), nom, département,
  teams (nom, tag, lien si adresse) ;
- team : logo ou tag, nom, tag, puis `ul aria-label={alignes}` des pseudos (et noms) liés ; aucun aligné affichable : rien ;

puis la phrase `masques` / `teamsMasquees` si `non_affiches > 0`. Ni pagination ni filtre.

- [ ] **Étape 1**, vu en échec (fabriques `joueurs(n)`, `teams(n)`) :
  - ordre reçu ; 48 `li`, images `lazy` ; aucun `<ol>` ni rang ; champs absents omis ; adresses `undefined` : aucun `<a>` ;
  - `base: 0` → `''` ; `non_affiches: 0` : aucune phrase ;
  - `base: 112, non_affiches: 3` : phrase exacte après la liste, identique en pages 1 et 3 ;
  - `total: 0, non_affiches: 4, base: 4` : aucune liste, « 4 inscrits, tous non affichés » ;
  - jamais « mineur », « âge », « accord », « Jeunes », « minor », « consent » ;
  - team à un aligné sur cinq : aucun nombre dans la carte (« 1 », « 5 », « +4 »), ni « titulaire » ni « remplaçant » ;
    sans aligné affichable : aucune liste.
- [ ] **Étape 2** : grille d'une colonne, deux à `md`, trois à `lg`, quatre à `xl` ; cartes bordées ; noms en
  `overflow-wrap: anywhere` ; liens de 44 px.
- [ ] **Étape 3** : démonstration `joueurs`, `teams`, `masques`, `personne`. E2E : colonnes, zones, sans JavaScript.
  Contrôle visuel, fiche ; commit `feat(site): ajoute c-participant-list`.

---

### Tâche 7 : textes de partage `t`

**Préalable** : `apps/web/src/composants/SharePanel/textes.test.ts` range `t` parmi les préfixes **inconnus**
(`test.each(['t', 'constructor'])`) et casse : il est à ce lot, pour cette seule ligne.

**Fichiers :** `partage.{fr,en}.ts`, test `partage.test.ts` ; et la seule ligne `test.each` de
`textes.test.ts` (`'t'` devient `'z'`).

**Interfaces :** `prefixes.t` = fr « Partager le tournoi » / « Scannez pour voir le tournoi » ; en « Share the
tournament » / « Scan to view the tournament » (clés `titre`, `invitation`). Lecteurs inchangés : `textesDuPrefixe` sert le
titre du panneau (`SharePanel`) et l'invitation du plein écran (`(nu)/qr/plein-ecran.tsx`) ; `c-share-card` n'en lit aucun.

- [ ] **Étape 1** : test de `textesDuPrefixe(textesPartage(langue), 't')` en fr et en, vu en échec.
- [ ] **Étape 2** : ajouter les deux entrées.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/i18n apps/web/src/composants/SharePanel apps/web/src/app"` vert ;
  commit `feat(site): ajoute les textes de partage d'un tournoi`.

---

### Tâche 8 : vérification du lot

**Fichiers :** aucun nouveau.

- [ ] `make lint`, `make typecheck` verts.
- [ ] `make test-cible T=` sur `apps/web/src/api`, `apps/web/src/i18n`, `apps/web/src/app` et les dossiers des cinq
  composants.
- [ ] `make coverage-diff BASE=feature/tournois` : 100 %.
- [ ] `make check-generated`, `make migrations-check` : sans objet.
- [ ] `make e2e-fixtures`, puis les cinq specs `tests/demo/` du lot (jeton e2e).
- [ ] `make poids` vert.
- [ ] Périmètre : `make devteam-perimetre LOT=9-tournoi-composants
  PLAN=docs/superpowers/plans/tournois/9-tournoi-composants.md BASE=origin/feature/tournois` ; « Périmètre OK » attendu.
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.

**Critères du § 14 couverts** (partie composants) : aucun bouton d'inscription ni « Inscriptions ouvertes » ; non
affichables comptés sans position ; team sans nombre d'alignés ; captures 375 et 1440 px, aucun débordement aux autres
largeurs, fr et en ; WCAG 2.1 AA ; 100 % couvert.

## Points de revue

1. **Mineurs** : rien ne dit, par l'ordre, un numéro, un compte d'alignés ou une phrase, où est un non affiché ni pourquoi.
2. **Dates** : « 10 h 00 » et « Benin time » ; aucun calcul au fuseau du serveur ; un `AAAA-MM-JJ` ne glisse pas.
3. **Places** : « N / M » par jeu seulement ; `places: null` sans jauge.
4. **Liens morts** : aucun lien sans adresse ni `href="#"` ; agenda absent à terminé et annulé.
5. **Maquette** : rien de retiré par les § 4 et 9 ne réapparaît.
6. **Langue** : `lang` sur les textes servis, jamais sur les libellés ; la mention « non traduit » est à la page.
7. **Doublon de types** avec `api/tournois.ts` (lot 7) : mêmes noms et valeurs que le § 17.
