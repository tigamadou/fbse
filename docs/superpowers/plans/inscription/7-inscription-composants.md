# Lot 7 — Composants de l'inscription — Plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche, tests d'abord (`- [ ]`).

**Objectif** : livrer `c-registration-summary`, `c-lineup-picker` et `c-registration-list`, types et textes (FR, EN),
prouvés en démonstration seulement.

**Architecture** : trois composants sans état ni JavaScript. `c-lineup-picker` ne porte que des champs ; `<form>`, action,
boutons, onglets de jeu, choix de la team, règlement et certification sont aux pages (lots 8 et 9, sur `c-form`).

**Stack** : Next.js 16, React 19, TypeScript, SCSS natif et BEM, Vitest, Playwright, axe.

**Spec** : `docs/superpowers/specs/2026-12-28-5b-inscription.md`, § 4 à 6, 9, 12, 15 (« Organisation du travail » ;
elle fait autorité). Aucune maquette de ces composants : ton des écrans 4a à 4d
(`design/screens/L5-compte-inscription/Inscription QR.jpg`). Mission `inscription`, lot `7-inscription-composants`, sur 11.

## Exécution

- **Mission** : `inscription` · **Issue** : à compléter au lancement
- **Branche** : `feature/inscription-7-inscription-composants` · **Base** : `feature/inscription` · **Profil** : complet
- **Dépendances** (à fusionner avant) : aucune.
- `make` dans le worktree du lot. Un commit par tâche, Conventional Commits en français, une ligne, sans numéro d'issue ni
  trailer, **aucune mention de co-auteur IA** ; ni `--force`, ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Types et textes · `feature/inscription-7-inscription-composants`
- [ ] **Tâche 2** `c-registration-summary`
- [ ] **Tâche 3** `c-lineup-picker` et lecture d'une composition
- [ ] **Tâche 4** `c-registration-list`
- [ ] **Tâche 5** Vérification du lot

> Reprise : (vide)

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Reçoit `relais*.ts`. `409 { code }` devient l'état `conflit` de `relayer`, avec son code (`relais*.ts`, lot 7).
- `GET /compte/tournois` rend `{ a_venir: LigneInscription[]; passes: LigneInscription[]; total_passes; page; par_page }`, avec `LigneInscription = { tournoi: { slug, nom, langue, debut, fin }; jeu; team: TeamCitee | null; etat; retirable }`.
- `MonInscription.epreuves[]` gagne `retirable: boolean`, `accord_attendu: boolean` et `alignement: { team: TeamCitee; retrait_possible: boolean } | null`. `empeche: 'accord'` n'existe pas : un mineur sans accord peut demander, sans place. Les pages ne comparent aucune date.
- `Composition` gagne `inscrite`, `modifiable` et `version`. `PUT …/composition { jeu, team, titulaires, remplacants, reglement, certifie, cle, version }` crée (201) ou recompose (200), et rend `{ etat }` ; une version dépassée répond 409 `composition-changee`, vérifiée sous le verrou : un aligné qui s'est retiré n'est jamais remis sans que le capitaine le voie.
- Textes pour chaque `CodeRefus`, `composition-changee` compris, et chaque état.

## Fichiers du lot (exclusifs)

- `apps/web/src/api/inscription*.ts` [nouveau]
- `apps/web/src/i18n/dictionnaires/inscription.*` [nouveau]
- `apps/web/src/styles/**` (réservé à ce lot ; aucun changement prévu)
- `apps/web/src/composants/RegistrationSummary/**` [nouveau]
- `apps/web/src/composants/LineupPicker/**` [nouveau]
- `apps/web/src/composants/RegistrationList/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-registration-summary/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-lineup-picker/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-registration-list/**` [nouveau]
- `apps/web/e2e/tests/demo/c-registration-summary.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-lineup-picker.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-registration-list.spec.ts` [nouveau]
- `docs/composants/c-registration-summary.md` [nouveau]
- `docs/composants/c-lineup-picker.md` [nouveau]
- `docs/composants/c-registration-list.md` [nouveau]
- `docs/superpowers/plans/inscription/7-inscription-composants.md` (ce plan : Avancement)
- `apps/web/src/api/relais*.ts`

## Fichiers en lecture seule

Tout le reste. Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## Tokens de la mission

**Aucun token à ajouter.** Seul ce lot peut toucher `src/styles/**` ; les lots 4, 8, 9 et 11 s'en tiennent à l'existant
(largeurs de compte : lot 10 de la 5a) : `$form-width` et `$profile-aside-width` (page des lots 8, 9) ;
`$auth-card-width-wide` (colonne de 4c, lot 4), pastille `$control-lg`, titre `h3` ; `$control-lg`, `$tap-target`,
`$radius-button`, `$radius-card`, `$color-field-border` (champs) ; `$color-green-text` / `-tint` (inscrit),
`$color-warn-text` / `-tint` (attente), `$color-ink-2` sur `$color-surface-alt` (clos, complet), `$color-red-text` / `-tint`
(erreur) ; `$avatar-xs`, `$avatar-sm`. Un token manque ici : l'ajouter avec sa ligne dans
`styles/tokens.test.ts` et le dire au rapport.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM ; fabriques. Ne jamais modifier le code de
  production pour un mauvais test. 100 % du code modifié couvert. Ni `retry` ni attente fixe. Commandes par `make` ;
  `test-cible` et `coverage-diff` jamais en même temps.
- Tokens seuls, BEM, mobile d'abord, `@use`. Aucun `'use client'` ni gestionnaire d'événement. FR / EN (+30 %). WCAG 2.1
  AA, zones de 44 px, couleur jamais seule, aucune animation.
- **Aucun titre de section** dans les composants (la page les pose) ; seul `h3` : le tournoi dans la liste.
- Données fictives, aucun `jeu-*.jpg`.
- Par composant : démonstration `page.tsx` (`PageDemo` / `Exemple`, `indexer: false`, 404 de langue inconnue),
  `page.test.tsx` (fr, en, métadonnées, 404), spec e2e (`verifierDemo`), fiche, `data-cas` par exemple, contrôle visuel à
  375, 768, 1024, 1440 et 1920 px, FR et EN.

## Points de revue

1. **Mineurs** : « sans place réservée », aucun rang ni nombre d'attente ; phrase des non alignables fixe, et un membre
   non alignable n'apparaît nulle part (option, champ caché, `choisis`).
2. **États** : une inscription existante prime sur « close » et « complet » ; jamais « Complet » pour une clôture passée
   avec des places libres.
3. **Sans JavaScript et au clavier** : champs natifs étiquetés, aucune double affectation possible.
4. **Saisie conservée** après un refus : le choix renvoyé prime sur `choisis`, « Non aligné » compris.
5. **Envoi forgé** : seuls les `slug` proposés sont lus ; les nombres sont vérifiés par le serveur seul.
6. **Liens morts** : aucun `<a>` sans adresse.
7. **Dates** : « 10 h 00 » et « Benin time » ; aucun calcul au fuseau du serveur ni à « maintenant ».

---

### Tâche 1 : types et textes

**Fichiers :** créer `apps/web/src/api/inscription.ts`, `apps/web/src/i18n/dictionnaires/inscription.{fr,en}.ts` ;
tests `inscription.test.ts` à côté de chacun.

**Interfaces :**
- Consomme : `JeuCite`, `TeamCitee` (`./annuaires`), `ImageServie` (`./images`).
- Produit (les lots 8 et 9 ajouteront les fonctions de lecture dans ce fichier) :

```ts
export type EtatInscription = 'inscrit' | 'attente-courriel' | 'attente-accord' | 'retire';
export const CODES_REFUS = ['ferme', 'complet', 'deja-inscrit', 'age', 'categorie', 'courriel', 'accord',
  'non-capitaine', 'composition', 'tiree'] as const;
export type CodeRefus = (typeof CODES_REFUS)[number];
export type MonInscription;      // spec § 15, champ pour champ ; export type EpreuveInscription = MonInscription['epreuves'][number]
export type Composition;          // spec § 15
export type LigneInscription = { tournoi: { slug: string; nom: string; langue: Langue; debut: string; fin: string };
  jeu: JeuCite; team: TeamCitee | null; etat: EtatInscription };
export type MesTournois = { a_venir: LigneInscription[]; passes: LigneInscription[] };
```

`LigneInscription` et `MesTournois` : forme proposée ici, la spec ne la fixe pas.

Textes, `FR / EN` (groupes `etats`, `refus`, `resume`, `composition`, `liste`, `demo` ; les lots 8 et 9 ajoutent ceux de
la page) :

- `etats` : `inscrit` Inscrit / Registered ; `attenteCourriel` « Place tenue 24 heures au plus : confirmez votre adresse
  e-mail » / « Spot held for up to 24 hours: confirm your email address » ; `attenteAccord` « Demande enregistrée, sans
  place réservée » / « Request recorded, no spot reserved » ; `retire` Désinscrit / Withdrawn ; `sansSuite` « Demande sans
  suite » / « Request not completed » ; `ouverte`, `complet`, `close` : Inscriptions ouvertes, Complet, Inscriptions
  closes / Registration open, Full, Registration closed.
- `refus` (clé = code) : `ferme` « Les inscriptions sont closes. » ; `complet` « Il n’y a plus de place. » ;
  `deja-inscrit` « Vous êtes déjà inscrit à ce jeu. » ; `age` « Ce tournoi demande un âge minimum que vous n’avez pas. » ;
  `categorie` « Ce tournoi est réservé à une catégorie dont vous ne faites pas partie. » ; `courriel` « Confirmez d’abord
  votre adresse e-mail. » ; `accord` « L’accord d’un responsable légal est nécessaire. » ; `non-capitaine` « Le capitaine
  inscrit la team. » ; `composition` « La composition n’est pas valable. Vérifiez les titulaires et les remplaçants. » ;
  `tiree` « Le tirage est fait : les inscriptions ne changent plus. » ; anglais fidèle.
- `resume` : `places(prises, total)` « N / M places » / « N / M spots » ; `memeJour` « Vous êtes aussi inscrit ce jour-là
  à : » ; `date`, `lieu`, `enLigne`, `heure` ; `heureDuBenin` `''` / « Benin time » ; `teamInscrite` « Team inscrite : ».
- `composition` : `consigne(t, r)` « Choisissez N titulaires et jusqu’à M remplaçants. » / « Choose N starters and up to M
  substitutes. », sans la fin si `r = 0`, singuliers « 1 titulaire », « 1 starter » ; `nonAligne`, `titulaire`,
  `remplacant` : Non aligné, Titulaire, Remplaçant / Not fielded, Starter, Substitute ; `nonAlignables` « Certains membres
  ne peuvent pas être alignés. » / « Some members cannot be fielded. » ; `legende` Composition / Line-up ; `aucunMembre`
  « Aucun membre ne peut être aligné. » ; `obligatoire`, `facultatif`.
- `liste` : `aVenirVide` « Aucun tournoi à venir. » ; `passesVide` « Aucun tournoi passé. » ; `team` Team.

- [ ] **Étape 1**, vu en échec : mêmes clés FR et EN à toute profondeur ; « chaque code de `CODES_REFUS` a son texte, et
  aucun autre » ; `consigne(5, 2)`, `consigne(1, 0)`, `consigne(3, 1)` exactes ; « `nonAlignables` ne contient ni chiffre
  ni “mineur”, “âge”, “accord”, “minor”, “consent” » ; objets complets des types en `satisfies`, et `// @ts-expect-error`
  sur `etat: 'attente'` (vu par `make typecheck`).
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/api apps/web/src/i18n"` et `make typecheck` verts ; commit
  `feat(site): ajoute les types et les textes de l'inscription`.

---

### Tâche 2 : `c-registration-summary`

**Fichiers :** `composants/RegistrationSummary/{RegistrationSummary.tsx,etat.ts,registration-summary.scss}`,
`RegistrationSummary.test.tsx`, `etat.test.ts`, démonstration (avec `donnees.ts`), e2e, fiche.

**Interfaces :**
- Consomme : tâche 1 ; `FicheTournoi` (`@/api/fiche-tournoi`) ; `jourEtMois`, `heureDuBenin`
  (`../TournamentHeader/dates`) ; `formaterNombre`, `localiser`.
- Produit :

```ts
export type EtatAffiche = 'inscrit' | 'attente-courriel' | 'attente-accord' | 'ouverte' | 'complet' | 'close' | 'empeche';
export function etatAffiche(epreuve: EpreuveInscription): EtatAffiche;
export function RegistrationSummary(p: {
  tournoi: Pick<FicheTournoi, 'nom' | 'langue' | 'debut' | 'fin' | 'heure' | 'lieu' | 'en_ligne'>;
  inscription: MonInscription; langue: Langue; adresseTournoi?: (slug: string) => string | undefined;
}): ReactNode;
```

Règle de `etatAffiche`, dans l'ordre :
1. `etat` vaut `inscrit`, `attente-courriel` ou `attente-accord` : lui-même ;
2. sinon (`null` ou `retire`) : `empeche === 'complet'` → `complet` ; `'ferme'` → `close` ; autre code → `empeche` ;
3. sinon `ouverte === false` : `complet` si `places` et `prises >= total`, `close` autrement ;
4. sinon `ouverte`.

Rendu : `div.c-registration-summary` : nom du tournoi (`p`, `lang` si différent) ; `dl` date (`time`, début et fin si
différentes), heure si non nulle, lieu (« En ligne » si `en_ligne`) ; `ul role="list"`, une ligne par épreuve : nom du
jeu, « N / M places » si `places`, puis l'état en toutes lettres (modificateur `--<état>` sur la ligne). `empeche` montre
`refus[code]`. `etat === 'retire'` ajoute « Désinscrit » avant l'état. Team inscrite (`teams[].inscrite`) : « Team
inscrite : nom [TAG] ». `meme_jour` non vide : `p.c-registration-summary__avertissement` (texte et noms, liés si adresse),
sans `role="alert"`, qui n'empêche rien.

- [ ] **Étape 1**, vu en échec (fabrique `epreuve(partiel)`) :
  - `test.each` de `etatAffiche` : les trois inscriptions **même avec `ouverte: false` et places pleines** ; `retire`
    puis ouverte ; `retire` et complet ; `'ferme'` avec places pleines → `close` ; fermée 96 / 128 → `close` ; fermée
    128 / 128 → `complet` ; `places: null` fermée → `close` ; `age` → `empeche` ;
  - `attente-accord` : texte exact « sans place réservée », aucun « Réservé », aucun rang ;
  - `places: null` : aucun « / » ; `heure: null` : ni heure ni « Benin time » ; EN : « 10\u00a0h\u00a000 » et « Benin
    time », jamais « 10:00 » ; un et deux `time` ;
  - `meme_jour` vide : aucun avertissement ; deux tournois : deux noms ; sans adresse : aucun `<a>` ;
  - deux épreuves aux états différents ; `lang` sur le nom seul d'un tournoi FR lu en anglais ; aucun `h2`, `button`,
    `input`.
- [ ] **Étape 2** : implémenter. Une colonne ; `dl` ; état en pastille texte ; `overflow-wrap: anywhere`.
- [ ] **Étape 3** : démonstration : un cas par `EtatAffiche`, `team-inscrite`, `deux-jeux-meme-jour`. E2E : `verifierDemo`, lien au clavier, sans JavaScript. Contrôle
  visuel, fiche ; commit `feat(site): ajoute c-registration-summary`.

---

### Tâche 3 : `c-lineup-picker` et lecture d'une composition

**Fichiers :** `composants/LineupPicker/{LineupPicker.tsx,composition.ts,textes.ts,lineup-picker.scss}`,
`LineupPicker.test.tsx`, `composition.test.ts`, démonstration, e2e, fiche.

**Interfaces :**
- Consomme : `Composition`, textes (tâche 1) ; `Field` (`type: 'liste'`, **non modifié**) ; `Photo` ; `initiales`
  (`../Card/initiales`).
- Produit :

```ts
// composition.ts : pur, employé par les actions du lot 9
export type Poste = '' | 'titulaire' | 'remplacant';
export function nomPoste(slug: string): string;                                   // `poste-<slug>`
export function nomsPostes(membres: Composition['membres']): string[];             // `conservables` de c-form
export function lireComposition(donnees: FormData, membres: Composition['membres']): Composition['choisis'];
// textes.ts : chaînes seules, à appeler côté serveur (le formulaire de la page est un composant client)
export type TextesLineupPicker;
export function textesLineupPicker(langue: Langue, composition: Pick<Composition, 'titulaires' | 'remplacants'>): TextesLineupPicker;
export function LineupPicker(p: { composition: Composition; textes: TextesLineupPicker;
  valeur?: (nom: string) => string | undefined; erreur?: string }): ReactNode;
```

Décisions :
- Un membre = **une liste native** « Non aligné (`''`) / Titulaire / Remplaçant » : aucune double affectation, clavier sans
  JavaScript, compacte à 375 px (des radios tripleraient la hauteur). `remplacants === 0` : l'option disparaît.
- Aucun compteur en direct : la consigne dit les nombres, le serveur vérifie (code `composition`).
- Libellé du champ : avatar `aria-hidden` (photo décorative ou initiales) et pseudo ; `obligatoire` faux.
- Valeur affichée : `valeur(nomPoste(slug))` si différente de `undefined` (une chaîne vide compte), sinon d'après
  `choisis`. Un `slug` de `choisis` absent de `membres` est ignoré sans trace.
- `fieldset.c-lineup-picker#champ-composition` (`tabIndex={-1}`, visé par le résumé des erreurs de `c-form`), `legend`,
  consigne et, si `erreur`, `p.__erreur`, tous deux reliés par `aria-describedby`.
- `non_alignables` : la phrase fixe, après la liste. `membres` vide : `aucunMembre` à la place de la liste.
- `ul role="list"`, ordre reçu. Une ligne en colonne sous `md`, deux colonnes égales au-delà.

`lireComposition` parcourt `membres` (jamais les clés reçues), dans leur ordre ; valeur inconnue, fichier ou champ absent
valent « non aligné ».

- [ ] **Étape 1**, vu en échec :
  - `lireComposition` : répartition dans l'ordre des membres ; « un slug forgé est ignoré » ; valeur `capitaine` et champ
    absent : non aligné ; aucun dépassement tronqué (six titulaires pour cinq : six rendus, le serveur refuse) ;
  - une liste par membre, `name="poste-<slug>"`, étiquette portant le pseudo ; `choisis` présélectionné ;
  - « la valeur renvoyée après un refus prime, même vide » ; « un choisi non alignable n'apparaît nulle part dans le
    HTML » ;
  - `remplacants: 0` : deux options ; `non_alignables` vrai : phrase exacte sans chiffre ; faux : absente ;
  - `membres: []` : aucune liste, les deux phrases ; `erreur` reliée ; aucun `button`, `form`, `input type="hidden"` ;
  - textes FR et EN sans fonction (`JSON.parse(JSON.stringify(t))` égal à `t`).
- [ ] **Étape 2** : implémenter. `.c-field` de la ligne : libellé et avatar sur une ligne, saisie à `$control-lg`.
- [ ] **Étape 3** : démonstration dans un `<form method="get">` natif avec un bouton propre à la démonstration :
  `complete`, `sans-remplacant`, `non-alignables`, `erreur`, `vide`, douze membres aux pseudos de 20 caractères. E2E :
  `verifierDemo` ; « au clavier, choisir un titulaire et un remplaçant puis envoyer : l'adresse porte les deux » avec
  **et** sans JavaScript (`selectOption` seulement pour la variante tactile) ; zones ≥ 44 px ; aucun débordement à
  375 px. Contrôle visuel, fiche ; commit `feat(site): ajoute c-lineup-picker`.

---

### Tâche 4 : `c-registration-list`

**Fichiers :** `composants/RegistrationList/{RegistrationList.tsx,registration-list.scss}`, test, démonstration, e2e,
fiche.

**Interfaces :**
- Consomme : `LigneInscription`, textes (tâche 1) ; `jourEtMois`.
- Produit :

```ts
export function RegistrationList(p: { lignes: LigneInscription[]; periode: 'a_venir' | 'passes'; langue: Langue;
  adresseTournoi: (slug: string) => string | undefined; action?: (ligne: LigneInscription) => ReactNode }): ReactNode;
```

Vide : une phrase (`aVenirVide` / `passesVide`). Sinon `ul role="list"`, ordre reçu ; par ligne : `h3` (lien si adresse,
`lang` si besoin), dates, jeu, « Team : nom [TAG] » si team, état en toutes lettres, puis `action(ligne)`. En `passes` :
`attente-accord` et `attente-courriel` se lisent « Demande sans suite » et `action` n'est **pas** appelée. En `a_venir`,
`action` est appelée pour tout état sauf `retire`. Le retrait lui-même (bouton, confirmation, clôture, « Contacter
l'organisateur ») est à la page (lots 8, 9, 11).

- [ ] **Étape 1**, vu en échec : deux phrases vides ; ordre reçu ; quatre états en `a_venir` ; deux « sans suite » en
  `passes` ; `action` appelée ou non selon les règles ; adresse `undefined` : aucun `<a>` ; deux jeux d'un même tournoi :
  deux lignes (clé `slug` + jeu, aucun avertissement React) ; `lang="fr"` sur le titre en page anglaise.
- [ ] **Étape 2** : cartes bordées, une colonne ; dès `md`, texte à gauche, action à droite.
- [ ] **Étape 3** : démonstration `a-venir` (avec une action fictive), `passes`, `vide`. E2E : `verifierDemo`, clavier,
  zones, sans JavaScript. Contrôle visuel, fiche ; commit `feat(site): ajoute c-registration-list`.

---

### Tâche 5 : vérification du lot

- [ ] `make lint`, `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src/api apps/web/src/i18n apps/web/src/composants apps/web/src/app apps/web/src/styles"`.
- [ ] `make coverage-diff BASE=feature/inscription` : 100 %. `check-generated`, `migrations-check` : sans objet.
- [ ] `make e2e-fixtures`, les trois specs `tests/demo/` du lot (jeton e2e), `make poids`.
- [ ] `make devteam-perimetre LOT=7-inscription-composants
  PLAN=docs/superpowers/plans/inscription/7-inscription-composants.md BASE=origin/feature/inscription` : « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, exports pour les lots 8, 9
  et 11, points à signaler.

**Critères du § 12** (part des composants) : membre non alignable ni nommé ni expliqué ; mineur sans accord jamais montré
inscrit ; FR et EN ; WCAG 2.1 AA ; `ci-ok` ; 100 % couvert.

## À vérifier au lancement

- 4a : `FicheTournoi` (`apps/web/src/api/fiche-tournoi.ts`) : `nom`, `langue`, `debut`, `fin`, `heure`, `lieu` (chaîne),
  `en_ligne`.
- 4a : `jourEtMois(jour, langue)` et `heureDuBenin(heure)` dans `composants/TournamentHeader/dates.ts`.
- 5a : `Field` `type: 'liste'` (`options`, `valeur`, `libelle: ReactNode`) et identifiant `champ-<nom>`.
- 5a : `ResumeErreurs` vise `#champ-<champ>` ; `Form` passe `valeur(nom)` et `erreur(nom)`.
- 5a : `$form-width`, `$auth-card-width-wide`, `$profile-aside-width` présents dans `_tokens.scss`.
- Lot 5 (`5-api-inscription`), en parallèle : forme de `a_venir` et `passes`, égale à `LigneInscription` ; pagination de
  `?page=` ; `MonInscription` et `Composition` conformes au § 15.
- `initiales` dans `composants/Card/initiales.ts`.
