# Lot 9 — Écran d'accueil d'un tournoi — Plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche, tests d'abord, cases `- [ ]`.

**Objectif** : sous `/admin/tournois/<id>/accueil`, au téléphone et d'une main : trouver une personne et la pointer en un
geste (60 en file), ajouter sur place, relire une liste collée, retirer une erreur, montrer un QR de réclamation en plein
écran ; un pointage saisi réseau coupé survit à un rechargement, sans qu'aucun nom reste sur l'appareil.

**Architecture** : page serveur qui lit l'accueil entier (256 inscrits au plus), puis écran client qui le passe à
`CheckInList` (lot 7, contrôlé : recherche, compteur, alertes) ; les pointages passent par `Outbox` (lot 7), les autres
écritures par `appeler`.
**L'API seule décide** qui peut être inscrit ou pointé : l'écran ne déduit jamais un âge. Clore l'accueil est au lot 13
(écran du tirage).

**Stack** : Next.js 16, React 19, TypeScript, SCSS, Vitest, Playwright ; aucune dépendance nouvelle.

**Spec** : `docs/superpowers/specs/2026-12-28-6b-administration-competitions-base.md`, § 1, 5, 13 et 16 (« Organisation
du travail » ; elle fait autorité). Maquette du QR : écran 33c (`design/source/Compte.dc.html`) ; l'accueil n'est pas
dessiné. Mission `administration-competitions`, lot `9-ecran-accueil`, sur 15.

## Exécution

- **Mission** : `administration-competitions` · **Issue** : à compléter au lancement
- **Branche** : `feature/administration-competitions-9-ecran-accueil` · **Base** :
  `feature/administration-competitions` · **Profil** : complet
- **Dépendances** (à fusionner avant) : `2-demonstration`, `4-api-accueil`, `7-composants-terrain`.
- `make` dans le worktree du lot. Un commit par tâche, Conventional Commits en français, une ligne, sans trailer ni
  **mention d'IA** ; jamais sur `develop` / `main`, ni `--force`, ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Types, lecture et lignes · `feature/administration-competitions-9-ecran-accueil`
- [ ] **Tâche 2** Écran et pointage
- [ ] **Tâche 3** QR de réclamation en plein écran
- [ ] **Tâche 4** Actions d'une ligne : bloquée, team, retrait
- [ ] **Tâche 5** Ajout sur place
- [ ] **Tâche 6** Liste collée
- [ ] **Tâche 7** Parcours de bout en bout et contrôle visuel
- [ ] **Tâche 8** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher **seulement après tests verts** ; interruption : noter ici l'étape,
les fichiers touchés et la suite.

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Pointage : `PATCH /admin/inscriptions/{id} { present, envoi, le }` avec `If-Match` ; `le` est l'instant du geste, le plus récent gagne (`Inscription.pointee_le`). Aucune route `…/pointage`.
- Retirer une inscription faite par erreur : `DELETE /admin/inscriptions/{id}` avec `If-Match`, avant le tirage seulement (refus `tiree`), journalisé.
- File des envois : l'appareil garde l'identifiant de l'inscription ou du match, les scores ou la présence, la version, l'instant et une empreinte du compte ; jamais un nom ni un motif. Aucun autre compte n'envoie cette file. Déconnexion depuis le panel : confirmation puis `viderEnvois()` ; depuis le site public, rien n'est effacé.
- « Majeur, pièce vérifiée » rend un profil public et change des nombres figés ailleurs : prouvé en tests unitaires et d'API, et de bout en bout au lot 12, en série.
- Tournois réservés aux tests : `baseEssai(etat, largeur)` de `apps/web/e2e/outils/essais.ts` (lot 2), chargés par `make e2e-fixtures` seul. Aucun test ne fige un nombre public.
- `ECRANS_LIVRES`, `src/api/admin/acces-chemins.ts` et les liens du menu de la fiche : lot 12 seul. Les e2e vont aux écrans par leur adresse.
- La clôture est dans l'écran du tirage (lot 13), pas au lot 10.

## Fichiers du lot (exclusifs)

- `apps/web/src/app/(admin)/admin/tournois/[id]/accueil/**` [nouveau]
- `apps/web/src/api/admin/accueil*.ts` [nouveau]
- `apps/web/e2e/tests/admin/accueil.spec.ts` [nouveau]
- `apps/web/src/composants/admin/QrReclamation/**` [nouveau] (règle commune ; la fiche d'un joueur de la 6c le reprendra)
- `apps/web/src/app/[langue]/(demo)/demo/composants/admin/c-admin-qr-reclamation/**` [nouveau]
- `apps/web/e2e/tests/demo/admin/c-admin-qr-reclamation.spec.ts` [nouveau]
- `docs/composants/c-admin-qr-reclamation.md` [nouveau]
- `docs/superpowers/plans/administration-competitions/9-ecran-accueil.md` (ce plan : Avancement)

## Fichiers en lecture seule

Tout le reste, dont `apps/api/**`, `apps/web/src/api/{schema.d.ts,relais*.ts}`,
`apps/web/src/api/admin/{client,types,envois}*.ts`, les autres `composants/**`, `apps/web/src/{qr,config,styles,i18n}/**`,
`apps/web/src/proxy.ts`, `apps/web/src/app/(admin)/admin/_menu/**`, `apps/web/e2e/outils/**`. Besoin d'y toucher →
**s'arrêter et le signaler dans l'issue**.

## Contraintes globales

Test d'abord, vu en échec ; fausse API HTTP, aucun mock de la base ni de l'ORM ; ne jamais modifier le code de
production pour un mauvais test ; couverture 100 % du code modifié ; ni `retry` ni attente fixe ; tout par `make`.
Fabriques locales pour les objets des tests, aucune donnée réelle. Tokens seuls, BEM, mobile d'abord. Panel **en
français seul** : textes dans `accueil/textes.ts`, passés en propriétés. Cibles d'au moins 44 px. Présent ou absent se
lit dans le mot, jamais dans la couleur seule. Navigation par `<a>` ; aucun lien vers un écran absent ; `ECRANS_LIVRES`
n'est pas touché (lot 12). Ni pseudo, ni nom, ni code QR dans un journal du navigateur ou du serveur.

## Points de revue

1. **Mineur ou âge inconnu** : aucun bouton, renvoi ni liste collée ne le pointe ni ne l'inscrit ; sa ligne ne dit que
   le pseudo et « Accord manquant » (ni nom, ni « mineur », ni date, ni responsable).
2. **Mauvaise personne** : homonymes distingués ; ordre alphabétique stable, aucun retri sous le doigt.
3. **Pointage perdu ou faux** : un envoi en attente n'est ni montré ni compté présent, y compris après rechargement ;
   refus tardif et conflit visibles ; deux organisateurs.
4. **Doublons** : réponse perdue puis « Réessayer », double appui, liste collée deux fois.
5. **Appareil partagé** : aucun nom ni pseudo gardé sur le téléphone ; ceux du bandeau viennent des lignes chargées.
6. **QR** : code jamais dans une adresse, l'historique ni le stockage ; rien de la file visible ; effacé à la fermeture.
7. **Âge vérifié** : acte explicite, un par un, jamais précoché ; aucun champ de pièce ni d'image.

Critères du § 13 couverts côté écran : « Terrain » 1 (pointer), 2 (réseau coupé, double envoi, pour le pointage), 3
(mineur), 4 (aucun lien public vers un profil créé sur place) ; « Ensemble » (375 à 1920 px, clavier, WCAG, poids public
inchangé).

Chemins ci-dessous sous `apps/web/src/` ; `accueil/` = `app/(admin)/admin/tournois/[id]/accueil/`.

---

### Tâche 1 : types, lecture et lignes

**Fichiers :** créer `api/admin/{accueil,accueil-serveur,accueil-lignes}.ts`, leurs tests (`accueil*.test.ts`) ;
`accueil/textes.ts`.

**Interfaces :** consomme `appeler`, `lireAdmin` (6a), `LigneAccueil` (lot 7), les types de `schema.d.ts` (lot 4, forme
supposée en fin de plan ; alias, aucune recopie).

```ts
export type Inscrit;   // AdminInscrit (lot 4) : id, version, joueur, pseudo, nom, team, presente, inscrite, bloque,
                       //   courriel_a_confirmer, incomplete, peut: { majorite, qr }, membres
export type Accueil;   // AdminAccueil : tournoi, epreuve, version, clos, epreuves: { jeu, nom, participants }[], inscrits
export function versLigne(i: Inscrit): LigneAccueil;
export const lireAccueil: (id: string, jeu?: string) => Promise<…>;   // et une fonction par écriture
```

- `versLigne` : `nom` = pseudo, suivi du prénom et du nom entre parenthèses quand l'API les rend (la recherche du lot 7
  porte sur `nom` et `team`) ; bloqué : **pseudo seul**. `membres` : `{ joueur, nom: pseudo, accordManquant }`. L'ordre
  de l'API est gardé. `inscrite: false` (demande sans place) n'entre pas dans `CheckInList`, donc pas dans le compteur.
- `Accueil.version` ne sert qu'à la clôture (lot 13) ; l'accueil arrive entier, sans pagination.

- [ ] **Étape 1** : « bloqué : pseudo seul » ; « nom rendu cherchable » ; « sans place : hors des lignes » ; « ordre
  gardé » ; « chemin sans pseudo ni code » ; les voir échouer.
- [ ] **Étape 2** : implémenter, vert ; commit `feat(admin): lit les inscrits de l'accueil`.

---

### Tâche 2 : écran et pointage

**Fichiers :** créer `accueil/{page.tsx,Accueil.tsx,Conflit.tsx,accueil.scss}` et tests.

**Interfaces :** consomme la tâche 1, `CheckInList`, `useOutbox`, `pointagesDe`, `EtatEnvois` (lot 7). Produit l'état
unique des inscrits (`remplacer(inscrit)`, `rafraichir()`).

- `page.tsx` : `?jeu=` ; `interdit` → message du panel ; titre « Accueil », nom du tournoi, « Accueil clos » si `clos` ;
  sélecteur d'épreuve en liens `<a>` s'il y en a plusieurs.
- `CheckInList` reçoit `envois={pointagesDe(liste)}`. `onPointer(l, present)`, sans retour : `envoyer({ type: 'pointage',
  inscription: l.id, present, version: l.version })`. `onReessayer` → `relancer()` ; `onAbandonner(id)` →
  `retirer('pointage.<id>')`. Jamais de ligne montrée présente avant la réponse du serveur.
- `surEnvoye` : la réponse remplace la ligne ; une réponse qui n'est pas une ligne → `rafraichir()`. Refus (422, accord
  retiré) : `rafraichir()`, l'alerte paraît.
- Conflit (autre état que le mien) : dialogue « Présent » ou « Absent », sans présélection → `resoudre(cle, 'remplacer' |
  'garder')`.
- `EtatEnvois` monté sur l'écran : `libelle(e)` = pseudo pris dans les lignes chargées, `onVoir` ouvre le conflit ou mène
  à la ligne. Au lot 12 : ne pas le doubler avec un bandeau global.
- `onConfirmerCourriel(id)` : `POST …/confirmation { piece_verifiee: true }` avec `If-Match` ; ligne remplacée, pointage
  en second geste. Jamais en file.
- « Demandes sans place » : section sous la liste (pseudo, « Accord manquant »), actions de la tâche 4.
- `rafraichir` au retour sur l'onglet et par « Actualiser », sans vider la recherche ; aucun sondage.

- [ ] **Étape 1** : « un appui, un envoi avec la version » ; « 60 pointages enchaînés : chacun sur sa ligne » ; « réseau
  coupé : absent, Non envoyé » ; « rechargement : l'attente revient sur sa ligne » ; « stockage sans nom ni pseudo » ;
  « refus d'accord : plus de Pointer » ; « conflit : rien sans choix » ; « sans place : hors du compteur » ; « confirmation
  avec `If-Match` ».
- [ ] **Étape 2** : implémenter, vert ; commit `feat(admin): pointe les présents depuis le téléphone`.

---

### Tâche 3 : QR de réclamation en plein écran

**Fichiers :** créer `composants/admin/QrReclamation/{QrReclamation.tsx,dessiner.tsx,qr-reclamation.scss}` et tests, sa
démonstration, son e2e et sa fiche.

```ts
export function QrReclamation(p: { ouvert: boolean; joueur: { id: number; pseudo: string };
  creer(id): Promise<…{ code, expire_le }>; annuler(id): Promise<…>; onFermer(): void;
  dessiner?: (code: string) => Promise<ReactNode>; textes }): ReactNode;
// dessiner.tsx, 'use server' : rend <Qr adresse={`${adresseSite()}/r/${code}`} taille={640} nom=…/>
```

- `Qr` est un composant **serveur** (`sharp`) : d'où l'action, qui ne lit ni n'écrit rien, refuse un code hors
  `^[A-Za-z0-9_-]{22,64}$` et ne journalise rien. Le composant importe `composants/Qr/qr.scss`.
- `<dialog>` modal **opaque**, `100dvh`, fond blanc, texte anthracite ; la page derrière passe à `visibility: hidden`.
  Reprise de 33c : « Réclamation de profil », pseudo en très grand (coupé sans déborder), QR en
  `min(100vw - marges, 60dvh)`, « Scannez pour récupérer votre profil », « Lien personnel · valable 48 h ». Ni compteur,
  ni liste, ni bandeau, ni adresse en clair.
- Écran tenu allumé par `navigator.wakeLock` s'il existe ; aide « Montez la luminosité ».
- « Fermer » (rend le focus) et « Annuler ce QR » (confirmation). Code dans le seul état du composant, oublié à la
  fermeture ; rouvrir crée un QR neuf qui annule le précédent, et l'écran le dit.
- La page `/r/<code>/ecran` de la 5a n'est pas employée : elle ferme vers le site, n'annule pas et laisse le code dans
  l'historique du téléphone (à signaler).

- [ ] **Étape 1** : « une création par ouverture » ; « code absent de l'adresse et du stockage » ; « fermer oublie le
  code » ; « annuler demande confirmation » ; « échec : aucun QR, Réessayer » ; « sans wakeLock, aucune erreur ». e2e de
  la démonstration : QR décodé avec `zxing-wasm` à 375 px = `/r/<code>`, `verifierAccessibilite`, `zonesTropPetites`,
  Échap.
- [ ] **Étape 2** : implémenter, vert ; commit `feat(admin): montre un QR de réclamation en plein écran`.

---

### Tâche 4 : actions d'une ligne (bloquée, team, retrait)

**Fichiers :** créer `accueil/{Actions.tsx,Actions.test.tsx}` ; modifier `Accueil.tsx`.

**Interfaces :** `onVerifierMajorite(joueur)`, `actions(l)`, `actionsMembre(l, m)` de `CheckInList` ; `ConfirmDialog` ;
`QrReclamation`.

- `onVerifierMajorite(joueur)` : `POST /joueurs/{id}/majorite { piece_verifiee: true }` (confirmation faite par le
  composant), puis `rafraichir()`. Refus du serveur → `echec` « Vérification impossible pour ce profil ». Le pointage
  reste un second geste. Membres de team : le composant les liste et les traite un à un.
- `actions`, `actionsMembre` : « QR de réclamation » si `peut.qr` ; sur un bloqué, la phrase « Sinon : un compte avec
  l'accord du responsable ». **Aucune** action qui donne l'accord.
- Team incomplète : « La team se recompose par son capitaine, depuis son téléphone. » Aucune édition de composition.
- « Retirer l'inscription » (erreur de saisie, avant le tirage) : `ConfirmDialog` nommant le pseudo ou la team, puis
  `DELETE /inscriptions/{id}` avec `If-Match` ; la ligne disparaît et son pointage en attente est retiré de la file.
  Tirage fait (`tiree`) ou 409 : message, ligne relue. Jamais en file ; sans réseau, rien n'est retiré.
- « Demandes sans place » : QR si `peut.qr` et, si `peut.majorite`, « Majeur, pièce vérifiée » avec confirmation.

- [ ] **Étape 1** : « la ligne bloquée ne montre que pseudo et alerte » ; « après vérification, Pointer paraît » ; « refus
  affiché » ; « retrait : aucun appel sans confirmation, `If-Match` envoyé, attente retirée » ; « tirage fait : ligne
  gardée » ; « team incomplète : phrase du capitaine » ; « aucun champ fichier, date ni numéro » ; « QR absent si
  `peut.qr` faux ».
- [ ] **Étape 2** : implémenter, vert ; commit `feat(admin): traite les alertes et retire une erreur`.

---

### Tâche 5 : ajout sur place

**Fichiers :** créer `accueil/{Ajout.tsx,Ajout.test.tsx}` ; modifier `Accueil.tsx`.

- Bouton « Ajouter sur place », absent si l'épreuve est par teams. Dans un `Dialog`, d'abord un joueur connu (recherche
  serveur, 2 caractères au moins) : « Inscrire », ou « Déjà inscrit ». Sinon « Nouveau profil » : pseudo (40 au plus),
  plateforme et identifiant facultatifs, case « Majeur, pièce vérifiée » **décochée** ; « Prénom » et « Nom » n'existent
  que case cochée et se vident quand on la décoche. Envoi : `nouveau { pseudo, identifiant: { plateforme, identifiant } |
  null, nom?: { prenom, nom }, majeur_verifie, ecartes }`.
- Doublons : `T/proches` avant de créer, et 409 `{ genre: 'proches' }` : « C'est cette personne » ou « Créer quand même »,
  qui joint les profils vus à `ecartes`.
- Un `envoi` (UUID) par saisie, rejoué à chaque « Réessayer », neuf après succès. Jamais mis en file ni stocké : sans
  réseau, « Rien n'est enregistré », saisie gardée en mémoire.
- `inscrit` : ligne ajoutée, **non pointée**. `a-verifier` : « Profil créé, non inscrit. Accord manquant : ne peut pas
  jouer », avec « Majeur, pièce vérifiée » (puis inscription) et le QR ; aucun lien vers un profil public.
- 422 (`complet`, `age`, `tiree`, `ferme`, pseudo pris) : message au champ, saisie gardée. `categorie` : case « Catégorie
  certifiée sur place », renvoi avec `certifie`.

- [ ] **Étape 1** : « case décochée : ni prénom, ni nom » ; « formes exactes de `nom` et `identifiant` » ; « mineur : non
  inscrit, deux issues » ; « 409 proches puis `ecartes` » ; « coupure puis réessai : même `envoi`, saisie intacte » ;
  « double appui, un envoi » ; « rien dans le stockage » ; « épreuve par teams : aucun ajout ».
- [ ] **Étape 2** : implémenter, vert ; commit `feat(admin): ajoute un joueur sur place`.

---

### Tâche 6 : liste collée

**Fichiers :** créer `accueil/{ListeCollee.tsx,ListeCollee.test.tsx}` ; modifier `Accueil.tsx`.

- Mêmes conditions d'affichage que l'ajout. « Un pseudo par ligne » (256 au plus) → « Analyser » (sans effet). Aperçu
  **ligne par ligne**, dans l'ordre collé, avec totaux : connu, nouveau, ambigu (choisir un candidat, « nouveau » ou
  « ignorer »), âge à vérifier.
- « Inscrire les N connus » : les connus et les ambigus résolus vers un profil non bloqué, rien d'autre. **Aucun bouton
  groupé** pour les nouveaux ni les âges : chacun a son « Majeur, pièce vérifiée » avec confirmation.
- Une requête par ligne, à la suite, par la route de l'ajout, chacune avec son `envoi` ; résultat écrit sur la ligne
  (inscrit, déjà inscrit, complet, refusé, non envoyé). Une coupure arrête la suite ; « Reprendre » continue. Fermer avec
  des lignes non traitées demande confirmation.

- [ ] **Étape 1** : « l'analyse n'inscrit rien » ; « le groupé n'envoie que les connus » ; « un âge ne part qu'après sa
  propre confirmation » ; « coupure au 3e de 5 : reprise sans doublon » ; « ambigu non résolu : rien ».
- [ ] **Étape 2** : implémenter, vert ; commit `feat(admin): inscrit une liste collée après relecture`.

---

### Tâche 7 : bout en bout et contrôle visuel

**Fichiers :** créer `e2e/tests/admin/accueil.spec.ts`.

- `connecterAuPanel`, compte organisateur de la largeur ; tournoi **réservé** `choisirEssai(lignes, 'a-pointer',
  info.project.name)` de `e2e/outils/essais.ts` (lot 2 : 20 inscrits, aucun présent), `lignes` lues par la liste du panel.
  Aucun nombre public figé.
- Chercher, pointer, annuler le pointage ; `context.setOffline(true)` : « Non envoyé », rétablir, présent une fois, après
  rechargement compris ; inconnu **non vérifié** (aucun Pointer, absent de `/joueurs`) ; liste collée analysée, connus
  seuls ; retirer une inscription ; QR ouvert et décodé, liste invisible ; clavier ; `verifierAccessibilite` ;
  `zonesTropPetites` ; aucun défilement horizontal à 375 px.
- **Aucune vérification de majorité ici** : elle rend un profil public et change des nombres figés ailleurs ; le lot 12 la
  prouve, en série. Team incomplète et lignes bloquées : en unitaire.
- Contrôle visuel à 375, 768, 1024, 1440 et 1920 px : liste, ajout, liste collée, retrait, QR (ligne bloquée : sur la démonstration du lot 7).

- [ ] **Étape 1** : écrire les parcours. **Étape 2** : corriger les écarts dans les fichiers du lot ; vert ; commit
  `test(admin): parcourt l'accueil au téléphone`.

---

### Tâche 8 : vérification du lot

- [ ] `make lint`, `make typecheck` ;
  `make test-cible T="apps/web/src/api/admin apps/web/src/composants/admin/QrReclamation apps/web/src/app"` ;
  `make coverage-diff BASE=feature/administration-competitions` (100 %).
- [ ] `make check-generated` ; `make migrations-check` : sans objet.
- [ ] `make e2e-fixtures`, `make e2e` (jeton e2e du superviseur), `make poids` : aucun poids public en hausse ; test
  d'étanchéité du panel vert.
- [ ] `make devteam-perimetre LOT=9-ecran-accueil
  PLAN=docs/superpowers/plans/administration-competitions/9-ecran-accueil.md
  BASE=origin/feature/administration-competitions` : « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, commits, commandes et résultats.

## À vérifier au lancement

Un écart de nom se suit ; une capacité **absente** arrête la tâche. Chemins sous `/api/v1/admin` ; droit `accueil`.

- Lot 4 : routes et types de son plan (`T` = `tournois/{id}/accueil`) ; `nom` nul pour un bloqué ; 422 `{champs: {jeu:
  [code]}}` ; `T/inscriptions` rejouable par `envoi`.
- Lot 4, **demandé** : `DELETE /inscriptions/{id}` (`If-Match` ; refus `tiree`), avec sa ligne de droits et son journal.
- Lots 4 et 7 : route du pointage, `PATCH /inscriptions/{id}`.
  `Outbox` l'écrit seule : l'écran n'en dépend pas, le parcours de la tâche 7 oui.
- Lot 7 : `CheckInList`, `LigneAccueil`, `EnvoiLigne`, `useOutbox`, `pointagesDe`, `EtatEnvois` comme dans son plan ; un
  conflit de pointage est lisible dans `liste` (`resultat.etat`).
- Lot 2 : `essais.ts` (`choisirEssai`) et les essais `a-pointer` par largeur ; lot 3 : liste des tournois du panel.
- 6a : `appeler`, `lireAdmin`, `ConfirmDialog`, `connecterAuPanel` ; `Qr`, `adresseSite()` ; une action serveur passe sous
  `/admin` (le proxy laisse passer les `POST`).
