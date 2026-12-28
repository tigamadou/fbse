# Lot 8 — Écrans de la base : joueurs et teams — Plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche, tests d'abord, cases `- [ ]`.

**Objectif** : sous `/admin/joueurs` et `/admin/teams`, tenir la base depuis un téléphone : créer, modifier, fusionner,
suspendre, noter une date vérifiée, en montrant avant d'écrire ce que le site montrera.

**Architecture** : pages serveur sur `AdminList` et `RecordForm` (6a) ; lectures serveur et écritures navigateur dans
`src/api/admin/base-personnes*.ts`. **Aucune règle métier dans le web** : ce qui est public, ce qui disparaîtrait,
conflits, droits et refus viennent de l'API.

**Stack** : Next.js, React, TypeScript, SCSS, Vitest, Playwright ; aucune dépendance nouvelle.

**Spec** : `docs/superpowers/specs/2026-12-28-6b-administration-competitions-base.md`, § 6, 11, 13 et 16 « Mission 6c »
(elle fait autorité) ; 3b, 5a ; 6a § 6 et 7. Mission `administration-base`, lot `8-ecrans-base`. Les associations,
communautés, lieux et villes sont au lot `14-ecrans-structures`.

**Critères du § 13** (part écrans) : aucun écran ne donne l'accord à la place du responsable ; joueurs, teams et passages
se créent sans `make demo` ; 375 à 1920 px, clavier, WCAG 2.1 AA ; poids public inchangé ; 100 % du code modifié couvert.

## Exécution

- **Mission** : `administration-base` · **Issue** : à compléter au lancement
- **Branche** : `feature/administration-base-8-ecrans-base` · **Base** : `feature/administration-base` · **Profil** :
  complet
- **Dépendances** (à fusionner avant) : `3-demonstration`, `5-api-base`, `7-composants-pilotage`, `16-api-structures`.
- `make` dans le worktree du lot. Les lots 9 et 14 travaillent en même temps : ne rien écrire dans leurs dossiers. Un
  commit par tâche : Conventional Commits en français, une ligne, sans trailer ni mention d'IA. Jamais sur `develop`,
  `main` ou la branche de mission, ni `--force`, ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Lectures et écritures · `feature/administration-base-8-ecrans-base`
- [ ] **Tâche 2** Joueurs : liste, création, fiche
- [ ] **Tâche 3** Joueurs : mineur, compte, fusion
- [ ] **Tâche 4** Teams et passages
- [ ] **Tâche 5** Bout en bout et contrôle visuel
- [ ] **Tâche 6** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher **seulement après tests verts** ; à l'interruption, noter l'étape,
les fichiers touchés et la suite sous « Reprise ».

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Attend aussi le lot 16 (teams).
- Sans le droit MINEURS, mineurs et âges inconnus sont absents des listes, totaux et recherches, et leur fiche répond 404 (`joueurs/admin/visibilite.py`).
- Une fiche n'accepte jamais `mineur`, `accord_le` ni `controle_le` : chacun a son geste, journalisé (tigamadou/fbse#355).
- Fusion de joueurs : `joueurs.fusion_panel.{apercu_fusion, fusionner}` (lot 15), empreinte de l'aperçu vérifiée sous les verrous, `mot_de_passe_actuel` redemandé ; l'aperçu rend les valeurs avant et après. Pas de fusion de teams.
- `POST …/apercu-public`, sans effet : ce que le public verra de la fiche saisie.
- `…/nouveau?demande=<cle>` préremplit depuis `GET /admin/demandes/{cle}`.
- Données des tests qui écrivent : `essais.py` (lot 3), chargés par `make e2e-fixtures` seul ; membre de la commission `essai-commission-<largeur>`. Aucun test ne fige un nombre public.
- `ECRANS_LIVRES`, `acces-chemins`, `ecrans.json`, liens et pastilles du menu : lot 11 seul. Les e2e vont aux écrans par leur adresse.

## Fichiers du lot (exclusifs)

- `apps/web/src/app/(admin)/admin/joueurs/**` [nouveau]
- `apps/web/src/app/(admin)/admin/teams/**` [nouveau]
- `apps/web/src/api/admin/base-personnes*.ts` [nouveau]
- `apps/web/e2e/tests/admin/joueurs.spec.ts` [nouveau]
- `apps/web/e2e/tests/admin/teams.spec.ts` [nouveau]
- `docs/superpowers/plans/administration-base/8-ecrans-base.md` (ce plan : Avancement)

Aucun composant sous `src/composants/` : les pièces propres à ces écrans restent dans leurs dossiers.

## Fichiers en lecture seule

Tout le reste, dont `apps/api/**`, `schema.d.ts`, `src/composants/**`, `src/i18n/**`, `src/styles/**`, `proxy.ts`, les
autres `src/api/admin/**` (dont `base-structures*.ts`), `(admin)/admin/_menu/**`, `e2e/outils/**`,
`(admin)/ecrans.test.ts`, les pages publiques. Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## À vérifier au lancement

Lire `schema.d.ts`, `src/composants/admin/**` et les plans 2, 3, 5 et 7. Un écart de nom se suit ; une **capacité
absente** arrête la tâche, sans la simuler.

Du lot 7 (signatures attendues ; composants à propriétés, sans appel propre à l'API) :

```ts
export type ApercuPublic = { visible: boolean; champs: { libelle: string; valeur: string }[];
  ajoute: string[]; retire: { libelle: string; raison: string }[]; raisons: string[] };
export function ApercuPublic(p: { apercu: ApercuPublic; titre: string }): ReactNode;
export function useConfirmationPublique<T>(charger: (valeurs: T) => Promise<ApercuPublic | null>):
  { avantEnregistrer(valeurs: T): Promise<boolean>; dialogue: ReactNode };
export function ChampVille(p: { nom?: string; departement: string; libelle: string;
  charger(departement: string): Promise<string[]> }): ReactNode;
export function MergePreview(p: { garde: Cote; fondu: Cote; champs; reprises: { libelle: string; nombre: number }[];
  conflits: string[]; onInverser?(): void; motDePasse?: { erreur?: string };
  onFusionner(motDePasse?: string): Promise<Issue> }): ReactNode;
```

- `useConfirmationPublique` : dialogue « Ce que le site montrera » à la création, ou si `ajoute` ou `retire` n'est pas
  vide ; `charger` rend `null` en panne → `false`, rien n'est envoyé. `ChampVille` : saisie libre avec suggestions.
- `motDePasse` : la fusion du lot 5 exige `mot_de_passe_actuel`.

Du lot 5, sous `/api/v1/admin` :

- `GET joueurs?q=&etat=&jeu=&page=`, `GET joueurs/options`, `GET joueurs/{id}` (avec `public: 'complet'|'reduit'|'rien'`,
  `raisons` en codes, `teams`, `compte: id | null`, `peut`), `POST joueurs` (`majeur_verifie`, `ecartes` ; 409
  `proches`), `PUT joueurs/{id}`, `POST|DELETE joueurs/{id}/photo`, `POST joueurs/{id}/date-verifiee { date,
  piece_verifiee: true }`.
- `GET joueurs/{id}/fusion?fondu=` ; `POST joueurs/{id}/fusion { fondu, mot_de_passe_actuel }` avec `If-Match`.
- `GET comptes/{id}` ; `POST|DELETE comptes/{id}/suspension` (`retablir`, lot 2) ; `POST comptes/{id}/courriels
  { genre: 'confirmation'|'mot-de-passe' }` ; `POST|DELETE comptes/{id}/suppression` ; `GET comptes/{id}/accord` ;
  `POST comptes/{id}/accord/relance`.
- `GET|POST teams`, `GET|PUT teams/{id}`, `GET teams/options?q=`, `POST teams/{id}/passages`,
  `PUT|DELETE teams/{id}/passages/{p}` ; la version d'une team couvre ses passages.
- `GET villes?departement=`.
- `POST joueurs/apercu-public`, `joueurs/{id}/apercu-public`, `teams/…` de même, sans effet → `ApercuPublic`
  (**demandé au lot 5, absent de son plan à la rédaction**).
- 6b : `POST|DELETE joueurs/{id}/qr`, `joueurs/{id}/majorite`, `composants/admin/QrReclamation`.
- 6a : `lireAdmin`, `appeler`, `ecrireFiche`, `envoyerFichier`, `AdminList`, `ConfirmDialog`, `StatusTag`,
  `SortableList`, `RecordForm` (`avantEnregistrer`, `apercu`, `useFiche`), `AdminField` (type « mois »), `FileUpload`,
  `MediaPicker`, `ChoixJoueur`, `connecterAuPanel`. 6b-2 et lot 3 : `baseEssai`, `joueurs/essais.py`.

## Contraintes globales

- Test d'abord, vu en échec. Aucun mock de la base, de l'ORM ni de `fetch` (fausse API `node:http`) ; fabriques. Ne pas
  plier le code à un mauvais test : le signaler. 100 % du code modifié. Ni `retry` ni attente fixe. Tout par `make` ;
  jamais `test-cible` et `coverage-diff` en même temps.
- Panel en français seul : textes dans un `textes.ts` voisin.
- Composants serveur par défaut ; tokens existants ; BEM `p-admin-<domaine>` ; mobile d'abord ; cibles ≥ 44 px ; statut
  toujours écrit en mot. Liens en `<a>`, jamais `Link` ni `router.push` depuis une fiche. `[id]` non entier : 404 sans
  appel.
- Ni nom, ni date, ni e-mail de mineur ou de responsable dans un journal, une adresse, un titre de page ou le stockage de
  l'appareil ; `garder={false}` sur la fiche joueur.
- `ECRANS_LIVRES`, `acces-chemins`, menu et `ecrans.json` : lot 11. Les e2e vont aux écrans par leur adresse.

## Points de revue

1. **Mineurs** : sans le droit `mineurs`, ni e-mail ni date dans le HTML ; aucun accord à la place du responsable ; un
   membre non visible d'une team reste anonyme et sans geste.
2. **Fusion** : sens (gardé, fondu) sans ambiguïté, homonymes distingués, aperçu périmé refusé, jamais en un geste.
3. **Aperçu en panne** : rien n'est envoyé.
4. **Doublons** : réponse perdue ou double appui ne créent pas deux joueurs.
5. **Passages** : mois sans décalage de fuseau (aucun `Date` local) ; « Départ » et « Effacer une erreur » distincts.
6. **Fuite au public** : aucune importation du panel par une page publique ; photo de joueur jamais en médiathèque.

Toute UI : un test e2e **et** un contrôle visuel à 375, 768, 1024, 1440 et 1920 px.

Chemins ci-dessous sous `apps/web/src/` ; `admin/` = `app/(admin)/admin/`.

---

### Tâche 1 : lectures et écritures

**Fichiers :** créer `api/admin/{base-personnes,base-personnes-ecritures,base-personnes-types}.ts` et tests.

**Interfaces :**
- Consomme : client de la 6a, types de `schema.d.ts` (sans `as`).
- Produit : serveur `listerJoueurs`, `lireJoueur`, `lireCompte`, `apercuFusion`, `listerTeams`, `lireTeam` ; navigateur
  une fonction nommée par écriture, `apercuPublic`, `villes(departement)`.

- [ ] Tests : « transmet la version en If-Match », « rend le conflit avec la fiche actuelle », « rend les champs d'un
  422 », « un identifiant non entier n'appelle pas l'API », « la recherche n'est pas écrite au journal du serveur »,
  « l'accord n'a aucune écriture hors relance ».
- [ ] Implémenter ; commit `feat(admin): lit et écrit les joueurs et les teams`.

### Tâche 2 : joueurs, liste, création, fiche

**Fichiers :** `admin/joueurs/{page,textes}`, `nouveau/page.tsx`, `[id]/{page,Fiche,Jeux,Gamertags,Photo,Qr}.tsx`, tests.

**Interfaces :** tâche 1, `RecordForm`, `SortableList`, `FileUpload`, `QrReclamation`, `useConfirmationPublique`.

- Liste : pseudo (principale), département, jeux, teams, compte lié, affichage en mot (complet, réduit, non affiché) ;
  filtres ; 50 par page. Sans droit `base` : message, aucune donnée.
- Création : « Majeur, pièce vérifiée » jamais précoché, sans lui les champs de nom sont inactifs. 409 `proches` : les
  choisir (lien) ou « Aucun de ceux-là » (`ecartes`). `id: null` : « Profil créé, non affiché pour votre rôle ».
- Fiche : pseudo, prénom et nom, département, jeux ordonnés, gamertags (six au plus), « Masquer ». Retirer un nom = les
  deux champs vides. En `apercu` : `ApercuPublic` ; les codes `raisons` deviennent des phrases dans `textes.ts`. Photo à
  part (`FileUpload`), retrait confirmé. Teams en lecture, avec liens.
- « QR de réclamation » si `peut.qr` et droit `accueil` ; « Majeur, pièce vérifiée » si `peut.majorite`, confirmé ; lien
  vers le retrait des classements de la 6b si `peut.retrait_classements`.
- [ ] Tests : « créé sans vérification : non affiché », « doublon : rien n'est créé sans choix », « masquer montre ce qui
  disparaît avant d'écrire », « six gamertags, pas sept », « le QR n'apparaît que permis », « chaque code de raison a sa
  phrase », « un 409 montre les différences », « interdit sans donnée ».
- [ ] Implémenter ; commit `feat(admin): crée et modifie un joueur`.

### Tâche 3 : mineur, compte, fusion

**Fichiers :** `admin/joueurs/[id]/{Mineur,Compte}.tsx`, `admin/joueurs/fusion/{page.tsx,Fusion.tsx}`, tests.

**Interfaces :** tâche 2, `ConfirmDialog`, `ChoixJoueur` (action serveur sur `GET joueurs?q=`), `MergePreview`.

- « Mineur et accord » : ce qui est public et pourquoi. Avec le droit `mineurs` : état de l'accord, responsable, date,
  « Relancer le responsable » confirmé, « Noter une date de naissance vérifiée » (case « pièce vérifiée », confirmation
  qui dit que l'affichage peut changer). Phrase fixe : « Seul le responsable peut donner son accord. »
- « Compte » : lié ou non. Suspendre (dialogue : déconnecte, bloque les inscriptions, laisse les résultats), rétablir,
  renvoyer la confirmation ou le mot de passe, demander la suppression au nom de la personne (14 jours) ou l'annuler. Ni
  exécution immédiate, ni champ de mot de passe d'autrui, ni connexion à sa place.
- Fusion (`/admin/joueurs/fusion?garde=<id>&fondu=<id>`) : second profil par `ChoixJoueur`, « Inverser », `MergePreview`
  avec mot de passe de la personne qui agit. `conflits` : aucun bouton. 409 : aperçu relu, rien d'écrit. Succès : fiche
  gardée.
- [ ] Tests : « sans le droit mineurs, ni e-mail ni date dans la page », « aucun bouton d'accord », « la suspension dit
  ses effets avant », « un conflit ôte le bouton de fusion », « sans mot de passe accepté, rien n'est fusionné »,
  « aperçu périmé : relu », « inverser échange gardé et fondu ».
- [ ] Implémenter ; commit `feat(admin): gère l'accord, le compte et la fusion d'un joueur`.

### Tâche 4 : teams et passages

**Fichiers :** `admin/teams/{page,textes}`, `nouveau/page.tsx`, `[id]/{page,Fiche,Passages}.tsx`, tests.

**Interfaces :** tâche 1, `ChampVille`, `MediaPicker`, `ChoixJoueur`, `useConfirmationPublique`.

- Fiche : nom, tag, ville, département, création (mois), association (liste), logo, jeux ordonnés ; `ApercuPublic`. Une
  team est publique dès sa création : le dialogue le dit.
- Passages, **hors du formulaire** et inactifs tant que la fiche est modifiée : actuels puis anciens ; ajouter (joueur,
  rôle, jeu, capitaine, mois d'entrée), « Départ » (mois de sortie), « Effacer une erreur de saisie » (confirmé). Refus
  au champ ; après chaque écriture, la fiche est relue (version neuve). `joueur: null` : « Membre non visible pour votre
  rôle », sans geste.
- [ ] Tests : « la création prévient que la team est publique », « tag pris : au champ, saisie gardée », « ajoute un
  passage au clavier », « départ envoie le mois choisi », « effacer demande confirmation », « membre non visible
  anonyme ».
- [ ] Implémenter ; commit `feat(admin): tient les teams et leurs passages`.

### Tâche 5 : bout en bout et contrôle visuel

**Fichiers :** `apps/web/e2e/tests/admin/{joueurs,teams}.spec.ts`.

Données du lot 3 par largeur `L` : « EssaiDoubleL » et « EssaiDouble_L » (fusion), « EssaiJeuneL » (mineur),
`essai-joueur-L@demo.example` (suspension). **Aucune team créée ni modifiée** : pas de brouillon de team, et les tests
publics tournent en même temps ; création et passages sont prouvés au lot 11, en série.

- [ ] Créer un joueur (URL publique 404), fusionner les deux doubles, suspendre puis rétablir le compte d'essai ;
  « EssaiJeuneL » : aucun geste d'accord.
- [ ] Teams : liste, fiche, tag déjà pris à la création (422, rien d'écrit), dialogue de départ abandonné.
- [ ] À 375 px au doigt et au clavier, `zonesTropPetites`, axe, aucun débordement aux cinq largeurs, captures regardées
  (pseudos de 40 caractères).
- [ ] `make e2e-fixtures`, `make e2e ARGS="tests/admin/<fichier>"` ; commit `test(admin): parcourt joueurs et teams`.

---

### Tâche 6 : vérification du lot

**Fichiers :** aucun nouveau (corrections dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src/api/admin apps/web/src/app/(admin) apps/web/src/composants/admin"` (étanchéité ;
  `ecrans.test.ts` toléré par le lot 7).
- [ ] `make coverage-diff BASE=feature/administration-base` : 100 % du code modifié.
- [ ] `make check-generated` ; `make migrations-check` : sans objet.
- [ ] `make e2e` avec le jeton e2e du superviseur ; `make poids` : poids public inchangé.
- [ ] `make devteam-perimetre LOT=8-ecrans-base PLAN=docs/superpowers/plans/administration-base/8-ecrans-base.md
  BASE=origin/feature/administration-base` : « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, commits, commandes et résultats ; pour le lot 11 : adresses, droit
  par chemin, parcours de création d'une team à jouer en série.
