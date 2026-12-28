# Lot 8 — Page d'inscription d'un joueur — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord.

**Objectif** : `/tournois/<adresse>/inscription` (et sous `/en`)
permet à la personne connectée de s'inscrire à un jeu d'un tournoi, de voir l'état de sa demande et de se désinscrire,
avec et sans JavaScript.

**Architecture** : page serveur dynamique sous `(site)/tournois/[slug]/inscription/`. Lectures : fiche publique (4a),
session (5a), `MonInscription` par `relayer` ; écritures par actions de Next sur `c-form`. Choix du jeu par `?jeu=`. Succès
et refus d'état **redirigent** (`?fait=`, `?refus=`) : la page relit l'API et ne recalcule aucune règle d'inscription.

**Stack** : Next.js 16 (composants serveur, actions), SCSS et BEM, Vitest avec fausse API `node:http`, Playwright, axe.

**Spec** : `docs/superpowers/specs/2026-12-28-5b-inscription.md` (§ 4, 5, 6, 9, 12 ; le § 15 « Organisation du travail »
fait autorité). Aucune maquette de cette page : écran 4d pour les confirmations (corrigé par le § 4), écran 2a et les
formulaires de la 5a pour la forme. Plan de la mission `inscription`, lot `8-page-inscription`, sur 11 lots.

## Exécution

- **Mission** : `inscription` · **Issue** : à compléter au lancement
- **Branche** : `feature/inscription-8-page-inscription` · **Base** : `feature/inscription` · **Profil** : complet
- **Dépendances** (à fusionner avant) : `3-demonstration`, `5-api-inscription`, `7-inscription-composants`.
- `make` dans le worktree du lot. Un commit par tâche (automatisé, sinon sur demande) : une ligne, Conventional Commits en
  français, sans trailer, **jamais de co-auteur IA**, ni `--force`, ni `--no-verify`, ni commit hors de la branche du lot.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Appels à l'API, types et textes · `feature/inscription-8-page-inscription`
- [ ] **Tâche 2** La page : garde, résumé, choix du jeu, refus
- [ ] **Tâche 3** Envoyer une inscription
- [ ] **Tâche 4** États d'une demande et désinscription
- [ ] **Tâche 5** Parcours de bout en bout
- [ ] **Tâche 6** Poids d'une page connectée et contrôle visuel
- [ ] **Tâche 7** Vérification du lot

> Reprise : (vide)

Cocher **seulement après tests verts** ; interruption : noter l'étape, les fichiers touchés et la suite.

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- `MonInscription.epreuves[]` gagne `retirable: boolean`, `accord_attendu: boolean` et `alignement: { team: TeamCitee; retrait_possible: boolean } | null`. `empeche: 'accord'` n'existe pas : un mineur sans accord peut demander, sans place. Les pages ne comparent aucune date.
- `DELETE …/inscription { jeu, team? }` rend 200 `{ etat }` : avec `team`, la team ; sans, le joueur connecté, ou son alignement.
- `409 { code }` devient l'état `conflit` de `relayer`, avec son code (`relais*.ts`, lot 7).
- Le retour après création de compte et confirmation est rétabli au lot 11. La session du contrôle de poids vient du lot 11 de la 5a.
- Le retrait reste possible quand le tournoi est complet. Le registre (`src/fiches`) est complété au lot 11.
- Les tests qui écrivent emploient le tournoi et la team réservés du lot 3, et n'affirment aucun nombre d'inscrits d'un autre tournoi.

## Fichiers du lot (exclusifs)

- `apps/web/src/app/[langue]/(site)/tournois/[slug]/inscription/**` [nouveau]
- `apps/web/src/api/inscription*.ts` (types du lot 7)
- `apps/web/src/i18n/dictionnaires/inscription.*` (lot 7 : garder ses clés, ajouter les siennes)
- `apps/web/e2e/tests/inscription.spec.ts` [nouveau]
- `apps/web/poids/inscription.json` [nouveau] (sous condition, tâche 6)
- `docs/superpowers/plans/inscription/8-page-inscription.md` (ce plan : Avancement)

Pas de composant partagé : blocs propres dans `inscription/_composants/`.

## Fichiers en lecture seule

Tout le reste, en particulier `apps/api/**`, `apps/web/src/api/{session,relais,fiche-tournoi}*.ts` et `schema.d.ts`,
`src/{composants,styles,config,fiches}/**`, `src/proxy.ts`, `(compte)/**`, `(site)/compte/**`, la page du tournoi
(`(site)/tournois/[slug]/*`, `participants/` : le bouton est au lot 11), `e2e/outils/**`, les autres `e2e/tests/`,
`scripts/**`. Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## À vérifier au lancement

Un écart de nom se suit ; une capacité **absente** arrête la tâche.

- `MonInscription`, `EtatInscription`, `CodeRefus` dans `src/api/inscription*.ts` (lot 7) et `schema.d.ts` (lot 5).
- `GET /api/v1/tournois/{slug}/inscription` : 200 pour un connecté, 404 brouillon ou adresse inconnue.
- `POST` et `DELETE` même adresse : corps `{ jeu, certifie, reglement, cle }` (`DELETE` : supposé `{ jeu }`), 201 `{ etat }`,
  409 `{ code }` ; format de `cle` (supposé UUID) ; même `cle` rejouée : 201, même état.
- Case non cochée (`reglement`, `certifie` en Féminin) : supposé 422 `{ champs }` (et non 400).
- `empeche` d'un mineur sans accord : supposé `null` (la demande est permise) ; `accord` : accord refusé ou retiré.
- `components/RegistrationSummary` (`c-registration-summary`, lot 7) : nom et propriétés.
- `dictionnaires/inscription.{fr,en}` : clés livrées (libellés d'état et de refus).
- `relayer<T>`, `Reponse<T>`, `lireSession()`, `Session`, `Form` (textes `titreLimite`, `limite`), `etatDepuisReponse` (5a).
- `lireFicheTournoi(slug, langue)` ; `FicheTournoi.{cloture, jeux[].participants, reglement, statut}` ;
  `TournamentRules` (4a).
- `?suite=` suivi après connexion (`destinationSure`, 5a).
- Compte aux CGU anciennes : ce que fait la garde de `/compte` après la 5a (supposé : `/accepter-les-cgu?suite=`).
- Démonstration (lot 3) : tournois ouvert, complet, une place, clos, teams ; majeur libre et mineur sans accord ; mot de
  passe commun (`docs/comptes-de-demonstration.md`) ; `e2e/outils/mailpit.ts` (5a).
- `scripts/poids*` (5a, lot 11) : clé d'un fichier de poids qui ouvre une session.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base, de l'ORM ni de `fetch` (fausse API `node:http`,
  `next/headers` seul simulé). Ne jamais modifier le code de production pour faire passer un test. 100 % du code modifié.
  Ni `retry` ni attente fixe. Tout par `make`.
- Composants serveur ; `'use client'` pour les seuls formulaires, textes reçus en propriétés. Tokens seulement (aucun
  nouveau : `$form-width`, `$reading-width`, espacements existants), BEM `p-inscription`, mobile d'abord, WCAG 2.1 AA,
  FR et EN (30 % plus long).
- Page **jamais en cache ni indexée** : `dynamic = 'force-dynamic'`, `cache: 'no-store'`, `indexer: false`, aucun
  `use cache`, aucun `loading.tsx`, aucun JSON-LD ; ni pseudo ni état dans le titre, les métadonnées ou les journaux.
- Liens : tournoi par `localiser` ; `contact` et `compte` par `adresseDisponible` ; `connexion` par
  `PAGES.connexion.chemin`.

## Points de revue

1. **Mineurs** : « sans place réservée » en toutes lettres ; ni rang d'attente, ni « place gardée », ni donnée du responsable.
2. **Fermé ou complet entre l'affichage et l'envoi** : message exact, aucun formulaire périmé, jamais un faux succès.
3. **Double envoi** : même `cle`, une inscription.
4. **Boucle** : un 401/403 ne mène à la connexion que si la session dit « non connecté ».
5. **Panne** : ce n'est pas une déconnexion ; rien n'est annoncé comme acquis.
6. **Clôture** : instants avec fuseau, affichage à l'heure du Bénin ; l'API tranche.
7. `suite` composée à partir du slug validé ; `?fait=` et `?refus=` en listes closes, jamais crus sans l'API.

Critères du § 12 couverts côté page : mineur jamais compté ; deux envois, une inscription ; frontière de clôture ; FR
et EN, WCAG 2.1 AA, `make poids` ; écart du § 4 (« sans place réservée »).

Toute interface : test de bout en bout **et** contrôle visuel (tâches 5 et 6).

---

### Tâche 1 : appels à l'API, types et textes

**Fichiers :**
- Créer : `apps/web/src/api/inscription-compte.ts` (serveur seulement)
- Modifier : `apps/web/src/i18n/dictionnaires/inscription.{fr,en}.ts`
- Test : `apps/web/src/api/inscription-compte.test.ts`, `apps/web/src/i18n/dictionnaires/inscription.test.ts`

**Interfaces :**
- Consomme : `relayer`, `Reponse` ; `MonInscription`, `EtatInscription`, `CodeRefus`.
- Produit :

```ts
export type LectureInscription =
  | { etat: 'ok'; inscription: MonInscription }
  | { etat: 'introuvable' | 'interdit' | 'indisponible' };
export function lireMonInscription(slug: string): Promise<LectureInscription>;
export function inscrire(slug: string, corps: { jeu: string; certifie: boolean; reglement: boolean; cle: string }):
  Promise<Reponse<{ etat: EtatInscription }>>;
export function retirer(slug: string, jeu: string): Promise<Reponse<{ etat: EtatInscription }>>;
```

`relayer` ne rend pas le corps d'un 409 (il le classe `indisponible`) : le motif d'un refus se **relit** par
`lireMonInscription` (tâche 3). Le slug est encodé dans le chemin.

- [ ] **Étape 1** : tests, vus en échec : « lit avec les cookies, sans en poser » ; « 404, 403, panne » ; « poste les quatre
  champs avec le jeton CSRF » ; « retire avec le jeu » ; « le journal ne porte ni cookie, ni clé, ni corps » ; « les types
  correspondent au schéma » (affectation dans les deux sens, **sans `as`**, prouvée par `make typecheck`) ; textes : mêmes
  clés FR et EN, un libellé pour **chaque** `CodeRefus` et chaque `EtatInscription` (`Record` exhaustif).
- [ ] **Étape 2** : implémenter. Textes à fixer (FR, EN équivalent) :
  - `attente-accord` : « Demande enregistrée, sans place réservée » ; « Votre responsable légal doit donner son accord.
    Vous serez inscrit s'il reste une place à ce moment. Sans accord, la demande tombe à la clôture. » ;
  - `attente-courriel` : « Place tenue 24 heures » ; « Confirmez votre adresse e-mail, sinon la place est rendue. » ;
  - `inscrit` : « Vous êtes inscrit » ; engagement « Venez, ou désinscrivez-vous. » ;
  - refus `complet` « Complet », `ferme` « Inscriptions closes » ; `age`, `categorie`, `courriel`, `accord`,
    `deja-inscrit` : une phrase chacun.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/api apps/web/src/i18n"` vert ; cocher ; commit
  `feat(web): lit et envoie une inscription à un tournoi`.

---

### Tâche 2 : la page, sa garde, le choix du jeu et les refus

**Fichiers :**
- Créer : `inscription/{page.tsx,garde.ts,criteres.ts,inscription.scss}`,
  `inscription/_composants/{ChoixJeu,Refus,BlocTeam}.tsx`
- Test : `inscription/{page,garde,criteres}.test.ts(x)`

**Interfaces :**
- Consomme : tâche 1 ; `lireFicheTournoi`, `lireSession`, `RegistrationSummary`, `ErrorState`, `metadonnees`,
  `localiser`, `adresseDisponible`, `PAGES`.
- Produit (le lot 9 réemploie la page et remplace `BlocTeam`) :

```ts
export function cheminInscription(slug: string): string;                  // sans préfixe de langue
export function adresseConnexion(slug: string, langue: Langue): string;   // /connexion?suite=… encodé, préfixé
export function lireCriteres(p: Parametres): { jeu?: string; fait?: 'inscrit' | 'retire'; refus?: CodeRefus };
export function epreuveChoisie(i: MonInscription, jeu?: string): MonInscription['epreuves'][number] | undefined;
```

Ordre : fiche (`introuvable` → `notFound()` avant toute demande de connexion) ; session (non connecté →
`redirect(adresseConnexion)` ; `lireSession` lève → `ErrorState`) ; `MonInscription` (`introuvable` → `notFound()` ;
`interdit` avec session connectée, ou `indisponible` → `ErrorState`). CGU à accepter : voir « À vérifier ».

`epreuveChoisie` : `?jeu=` connu ; sinon la première avec une demande en cours ; sinon la première ouverte sans
`empeche` ; sinon la première.

Rendu : `h1` « Inscription » ; `RegistrationSummary` (tournoi, date, lieu, places) ; lien « Retour au tournoi » ;
avertissement `meme_jour` (liens, ne bloque pas) ; `ChoixJeu` si plusieurs épreuves : `<nav>`, un lien `?jeu=` par jeu
avec son état en texte, `aria-current`. Puis, pour l'épreuve choisie, **un seul** bloc :

| Cas (dans cet ordre) | Bloc |
|---|---|
| Épreuve par teams (`participants === 'teams'`) | `BlocTeam` : « Le capitaine inscrit la team. » (lot 9) |
| `etat` non nul et différent de `retire` | état de la demande (tâche 4) |
| `empeche` non nul, ou `!ouverte` | `Refus` : libellé du code (`ferme` à défaut) ; tournoi annulé : « Annulé » |
| sinon | formulaire (tâche 3) |

`Refus` porte le lien vers le tournoi ; `ferme` ajoute « Contacter l'organisateur » ; `accord` et `courriel` un lien vers
`/compte`. `places: null` : aucun compteur.

- [ ] **Étape 1** : tests, vus en échec : « non connecté : redirige avec `suite`, FR et `/en` » ; « adresse inconnue : 404
  sans lire la session » ; « 403 avec session connectée : erreur, aucune redirection » ; « panne : erreur, aucune
  redirection » ; métadonnées (`robots` `noindex`, titre sans pseudo) ; `test.each` de la table et des codes de refus ;
  un jeu : aucune navigation ; plusieurs : liens exacts, `aria-current`, `?jeu=..` inconnu ignoré ; critères forgés
  (`fait=x`, `refus=x`, répétés) ignorés.
- [ ] **Étape 2** : implémenter. **Étape 3** : `make test-cible` du dossier vert ; cocher ; commit `feat(web): ajoute la page d'inscription à un tournoi`.

---

### Tâche 3 : envoyer une inscription

**Fichiers :**
- Créer : `inscription/{actions.ts,FormulaireInscription.tsx}`
- Modifier : `page.tsx`
- Test : `actions.test.ts`, `FormulaireInscription.test.tsx`, `page.test.tsx`

**Interfaces :**
- Consomme : tâches 1 et 2 ; `Form`, `Field` (`case`), `etatDepuisReponse`, `TournamentRules`.
- Produit : `envoyerInscription(slug, langue, jeu, precedent, donnees): Promise<EtatFormulaire>` (liée par `bind`).

Formulaire : champ caché `cle` posé **au rendu par le serveur** (`crypto.randomUUID()`) ; règlement lisible sans quitter
la page (`<details>` avec `TournamentRules`, absent s'il est vide) ; case « J'accepte le règlement du tournoi » ; en
`certification: 'feminin'`, case « Je certifie remplir la condition de cette catégorie » ; bouton « Confirmer mon
inscription ». Aucune case cochée d'avance ; `conservables: ['reglement', 'certifie']`.

Issue de l'envoi :

| Réponse | Effet |
|---|---|
| `ok` | `redirect(?jeu=&fait=inscrit)` |
| `refuse` | erreurs sur `reglement` / `certifie` |
| `limite` | blocage « Patientez avant un nouvel envoi » |
| `interdit` | session relue : non connecté → connexion avec retour ; sinon panne |
| `introuvable` | `notFound()` |
| `indisponible` (dont **409**) | relecture : demande présente → `?fait=inscrit` ; `empeche` ou `!ouverte` → `?refus=<code>` ; sinon panne, même `cle` renvoyable |

`?refus=` n'est qu'une annonce (`role="alert"`, « Votre inscription n'a pas été enregistrée ») affichée au-dessus du
`Refus` **tiré de la relecture** ; si l'épreuve relue est de nouveau libre, l'annonce est ignorée.

- [ ] **Étape 1** : tests, vus en échec :
  - « la clé rendue est postée ; deux envois du même formulaire portent la même clé » ;
  - « sans règlement : erreur sur la case, rien d'annoncé » ; certification seulement en Féminin ;
  - « complet entre l'affichage et l'envoi » : la fausse API répond 409 puis `empeche: 'complet'` → redirection
    `refus=complet`, page sans formulaire ; même test pour `ferme` ;
  - « 409 mais demande déjà là : succès » ; « API éteinte : panne, aucune redirection » ; `limite` ; `interdit` des deux
    sortes ; sans JavaScript, le formulaire et la clé sont dans le HTML.
- [ ] **Étape 2** : implémenter. **Étape 3** : vert ; cocher ; commit `feat(web): inscrit un joueur à un tournoi`.

---

### Tâche 4 : états d'une demande et désinscription

**Fichiers :**
- Créer : `inscription/_composants/{EtatDemande,Retrait}.tsx`
- Modifier : `page.tsx`, `actions.ts`
- Test : `page.test.tsx`, `actions.test.ts`

**Interfaces :**
- Consomme : tâches 1 à 3 ; `FicheTournoi.cloture`.
- Produit : `seDesinscrire(slug, langue, jeu, donnees: FormData): Promise<void>`.

`EtatDemande` (`role="status"` après `?fait=inscrit`) : titre et texte de l'état, pseudo, jeu, date ; pour
`attente-accord`, lien « Renvoyer la demande depuis Mon compte ». L'état vient **de l'API**, jamais de `?fait=` : un
mineur arrivé avec `fait=inscrit` lit « sans place réservée ».

`Retrait` : avant la clôture (`cloture` nulle ou future), un `<details>` « Se désinscrire » (« Annuler ma demande » en
attente d'accord), une phrase de conséquence, puis le bouton de confirmation (formulaire à action, sans JavaScript
aussi). Clôture passée : « Contacter l'organisateur ». Action : `ok` → `?jeu=&fait=retire` ; autre réponse → relecture :
plus de demande → `fait=retire` ; toujours là → `?refus=ferme` si la clôture est passée, sinon `ErrorState`. Ici
l'annonce dit « La désinscription n'a pas été enregistrée ». Après retrait : message, puis le formulaire ou le refus.

- [ ] **Étape 1** : tests, vus en échec : `test.each` des trois états ; « attente d'accord : ni “place gardée” ni nombre de
  la demande » ; « `fait=inscrit` sur une attente d'accord ne dit pas inscrit » ; clôture une seconde avant et après
  (instants avec `+01:00`, fuseau du test à l'ouest) ; « retrait en deux temps » ; « clos entre l'affichage et le
  retrait » ; « double retrait : un seul message de succès » ; « `fait=retire` avec une demande présente : ignoré ».
- [ ] **Étape 2** : implémenter. **Étape 3** : vert, `make typecheck` ; cocher ; commit
  `feat(web): montre une inscription et permet de se désinscrire`.

---

### Tâche 5 : parcours de bout en bout

**Fichiers :** `apps/web/e2e/tests/inscription.spec.ts` ; corrections dans les fichiers du lot (test unitaire d'abord).

Chaque test qui écrit crée son compte (API, confirmation lue dans Mailpit, adresses `.example`, IP fictive), un par test
et par largeur, et **se désinscrit à la fin** : les nombres de démonstration sont rendus. Il écrit sur le seul tournoi
ouvert à 40 inscrits ; les cas « complet », « clos », « teams » se lisent sans écrire, et se trouvent par leurs
propriétés dans l'API.

- [ ] **Étape 1** : écrire les tests, avec et sans JavaScript :
  - « non connecté : 307 vers `/connexion?suite=…`, connexion, retour sur la même page », FR et `/en` ; le lien « Créer un
    compte » de la connexion garde `suite` ;
  - « `Cache-Control` contient `no-store`, page `noindex` » ; « après déconnexion, redirige de nouveau » ;
  - « majeur : inscription, confirmation, compteur +1, retrait, compteur rendu » (compteurs lus par écarts `>=`/état
    propre : les cinq projets partagent la base, jamais de total exact) ;
  - « double clic sur Confirmer : une confirmation, une inscription » ;
  - « mineur sans accord : sans place réservée, absent des participants, annulation de la demande » ;
  - « complet », « clos » (lien organisateur), « teams » : aucun formulaire ; adresse inconnue et brouillon : 404 ;
  - axe, aucun débordement, cibles tactiles, clavier seul jusqu'à la confirmation.
- [ ] **Étape 2** : `make e2e-fixtures`, puis `make e2e ARGS="tests/inscription.spec.ts"` avec le jeton e2e ; corriger.
- [ ] **Étape 3** : vert ; cocher ; commit `test(web): parcourt l'inscription à un tournoi`.

---

### Tâche 6 : poids d'une page connectée et contrôle visuel

**Fichiers :** `apps/web/poids/inscription.json`

- [ ] **Étape 1** : un visiteur est redirigé et le verdict refuse une redirection : la mesure doit ouvrir la session d'un
  compte de démonstration (majeur, confirmé, **non inscrit**, pour peser le formulaire) sur le tournoi ouvert. Écrire
  `{ "chemin": "/tournois/<adresse>/inscription", "type": "standard" }` avec la clé de session livrée par la 5a ; budget
  `images` si le résumé en montre une. `make poids` vert, aucun plafond relevé. Si la mesure n'ouvre pas de session :
  **ne pas créer le fichier**, le signaler avec le JavaScript transféré relevé à la main (plafond 200 Ko).
- [ ] **Étape 2** : captures à 375, 768, 1024, 1440 et 1920 px, FR et EN, des cinq états (formulaire, inscrit, attente
  d'accord, complet, plusieurs jeux avec nom long) ; comparer à 4d et 2a ; focus visible, `prefers-reduced-motion`.
  Défaut : test d'abord ; un défaut de `c-registration-summary` ou un token manquant se signale.
- [ ] **Étape 3** : cocher ; commit `test(web): mesure le poids de la page d'inscription`.

---

### Tâche 7 : vérification du lot

**Fichiers :** aucun nouveau.

- [ ] `make lint`, `make typecheck` ; `make test-cible T="apps/web/src/app/[langue]/(site)/tournois/[slug] apps/web/src/api apps/web/src/i18n"`.
- [ ] `make coverage-diff BASE=feature/inscription` : 100 % du code modifié.
- [ ] `make check-generated` ; `make migrations-check` : sans objet.
- [ ] e2e : `make e2e-fixtures`, `make e2e ARGS="tests/inscription.spec.ts"` (jeton du superviseur) ; `make poids` vert.
- [ ] Périmètre : `make devteam-perimetre LOT=8-page-inscription PLAN=docs/superpowers/plans/inscription/8-page-inscription.md BASE=origin/feature/inscription` ;
  attendu : « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, commits, commandes, points à signaler.
