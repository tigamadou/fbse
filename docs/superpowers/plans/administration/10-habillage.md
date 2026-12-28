# Lot 10 : Habillage du panel, entrée et accès — Plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche.

**Objectif** : le panel existe sous `/admin` : entrée par code, invitation, lien de secours, habillage avec menu selon les
droits, session expirée sans saisie perdue, écrans Administrateurs et Rôles.

**Architecture** : groupe `(admin)` à mise en page racine propre. Le proxy sort `/admin` des langues et fixe le statut
avant tout rendu ; **l'API seule autorise**. Gabarits et menu du lot 9, routes du lot 5.

**Stack** : Next.js 16, React 19, TypeScript, SCSS, Vitest, Playwright.

**Spec** : `docs/superpowers/specs/2026-12-28-6a-administration-socle-contenus.md`, § 5 à 7, 14 et 17 (« Organisation du
travail » ; elle fait autorité). Mission `administration`, lot 10-habillage, sur 18. Maquettes :
`design/source/{AdminSidebar,Admin Parametres}.dc.html`, `design/screens/A-admin/`.

## Exécution

- **Mission** : `administration` · **Issue** : à compléter au lancement
- **Branche** : `feature/administration-10-habillage` · **Base** : `feature/administration` · **Profil** : complet
- **Dépendances** (à fusionner avant) : `4-demonstration`, `5-api-acces`, `20-saisie`.
- `make` dans le worktree du lot. Un commit par tâche, Conventional Commits en français, une ligne, sans trailer ni
  **mention d'IA** ; jamais sur `develop` / `main`, ni `--force`, ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Lecture de l'accès et droits par chemin · `feature/administration-10-habillage`
- [ ] **Tâche 2** `/admin` dans le proxy
- [ ] **Tâche 3** Groupe `(admin)` : racine, habillage, menu, pages d'état
- [ ] **Tâche 4** Page d'entrée et code
- [ ] **Tâche 5** Invitation et lien de secours
- [ ] **Tâche 6** Session expirée pendant la saisie
- [ ] **Tâche 7** Administrateurs
- [ ] **Tâche 8** Rôles et permissions
- [ ] **Tâche 9** Vérification du lot

> Reprise : (vide)

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Attend aussi le lot 20 (`RecordForm`, `viderSaisies`). `ECRANS_LIVRES` contient les mêmes chemins que le catalogue du lot 9, `/admin/roles` compris. Le test « rien sous `app/[langue]` n'importe `api/admin` » exclut `(demo)`.
- Menu : `ECRANS_LIVRES` vit au lot 10 (`admin/_menu/ecrans.ts`) ; le lot 18 l'étend. `AdminMenu` le reçoit et n'a aucune liste. Les e2e des lots 12 à 15 vont aux écrans par leur adresse.
- Connexion au panel : `e2e/outils/admin*.ts` (lot 10), session enregistrée par largeur et par rôle, sans fausse adresse IP ; compte `essai-…` du lot 4. Aucun test n'active la maintenance, ne ferme un réglage commun, ni ne fige un nombre public.
- Mot de passe redemandé : champ `mot_de_passe_actuel` dans l'écriture, partout. Aucune route de reconfirmation.
- `POST /entree/lien` prend `nom` à l'acceptation. Suspendre et rétablir : `PATCH { suspendu }`.
- Une personne non connectée reçoit la 404 sur `/admin` et passe par `/connexion`. À la déconnexion, `viderSaisies()` efface les saisies de l'appareil.
- Le relais transmet le cookie du panel et `If-Match`.

## Fichiers du lot (exclusifs)

Aucun glob ne couvre les dossiers des lots 12 à 15
(`admin/{actualites,medias,pages,textes-legaux,selections,partenaires,jeux,parametres}`).

- `apps/web/src/app/(admin)/*.*` [nouveau]
- `apps/web/src/app/(admin)/(entree)/**` [nouveau]
- `apps/web/src/app/(admin)/admin/*.*` [nouveau] 
- `apps/web/src/app/(admin)/admin/_menu/**` [nouveau]
- `apps/web/src/app/(admin)/admin/_session/**` [nouveau]
- `apps/web/src/app/(admin)/admin/interdit/**` [nouveau]
- `apps/web/src/app/(admin)/admin/administrateurs/**` [nouveau]
- `apps/web/src/app/(admin)/admin/roles/**` [nouveau]
- `apps/web/src/proxy.ts`
- `apps/web/src/proxy-admin.test.ts` [nouveau] (ajout à la spec)
- `apps/web/src/api/admin/acces*.ts` [nouveau]
- `apps/web/e2e/tests/admin/acces.spec.ts` [nouveau]
- `apps/web/e2e/tests/admin/roles.spec.ts` [nouveau]
- `apps/web/e2e/outils/admin*.ts` [nouveau] (ajout à la spec, repris par les lots 12 à 15)
- `docs/superpowers/plans/administration/10-habillage.md` (ce plan : Avancement)

## Fichiers en lecture seule

Tout le reste, dont `apps/web/src/{composants,i18n,styles}/**`, `apps/web/src/api/{schema.d.ts,session*.ts,relais*.ts}`,
`apps/web/src/api/admin/{client,types}*.ts`, `apps/web/src/app/{[langue],contact,qr}/**`,
`apps/web/src/proxy.test.ts`, `apps/web/next.config.ts`, `apps/api/**`, `docker/**`. Besoin d'y toucher →
**s'arrêter et le signaler dans l'issue**.

## Contraintes globales

Test d'abord, vu en échec ; aucun mock de la base ni de l'ORM (ici : fausse API HTTP) ; ne jamais modifier le code de
production pour un mauvais test ; couverture 100 % du code modifié ; ni `retry` ni attente fixe ; tout par `make`. Tokens
seuls, BEM, mobile d'abord. Panel **en français seul**, JavaScript requis : textes dans un `textes.ts` à côté de leur
route, passés en propriétés aux composants client (`admin.*` est au lot 9). Ni composant partagé, dépendance ou fichier
`poids/` nouveaux. Ni code, jeton, mot de passe ni e-mail dans un journal ; aucune donnée réelle.

## Points de revue

1. **Fuite d'existence** : sans rôle ni connexion, `/admin/**` répond 404 comme une adresse inconnue, sans texte du panel
   (un `notFound()` de mise en page ne suffit pas : le proxy tranche).
2. **Contournements** : `/en/admin`, `/fr/admin`, `/admin/x.png`, `/%61dmin`, `/Admin`, `/_proxy/admin` ; `suite` limitée
   à `/admin`.
3. **Saisie perdue** : expiration, refus ou nouveau code ne démontent jamais le formulaire (ni `redirect`, ni
   `revalidatePath`, ni `router.refresh`, ni `notFound` à ce moment).
4. La surveillance de session ne prolonge pas la session.
5. **Liens secrets** : un chargement (antivirus de messagerie) ne consomme rien ; jeton absent du `Referer` et du journal.
6. **Commission et rôles** : jamais à soi-même ; l'API reste la garde, l'écran affiche son refus.
7. Rien sous `[langue]` n'importe `(admin)` ni `api/admin` ; poids public inchangé.
8. Panne de l'API : 503, jamais 404 ni écran ouvert. La limite d'envoi de la 5a dans `proxy.ts` vaut pour `/admin`.

Chaque écran : e2e, axe, zones tactiles, clavier, contrôle visuel à 375, 768, 1024, 1440 et 1920 px.

Critères du § 14 couverts côté écran : « Accès » (sans code, code refusé, lien à usage unique, dernier super
administrateur, commission, case décochée) ; « Ensemble » (375 à 1920 px, clavier, poids public).

---

### Tâche 1 : lecture de l'accès et droits par chemin

**Fichiers :** créer sous `apps/web/src/api/admin/` : `acces.ts`, `acces-serveur.ts`, `acces-chemins.ts` et leurs tests
(`acces*.test.ts`).

**Interfaces :** consomme `API_URL`, les routes `/api/v1/admin/{moi,entree}` (lot 5), le type `Moi`.

```ts
// acces.ts : sans « next/headers », utilisable par le proxy
export type Acces =
  | { etat: 'ouvert'; moi: Moi }
  | { etat: 'code-requis' } | { etat: 'ferme' } | { etat: 'indisponible' };
export async function lireAcces(entetes: Headers): Promise<Acces>;
// acces-serveur.ts : pour les mises en page, mémorisé par requête (cache de React)
export const lireAccesPage: () => Promise<Acces>;
// acces-chemins.ts
export function permissionsRequises(chemin: string): readonly string[];   // [] = tout administrateur
export function suiteAdmin(valeur: string | null): string;                // défaut « /admin »
```

- Sans cookie `sessionid` ni `__Host-sessionid` : `ferme`, sans appel. Sinon `GET /moi` (cookie, `X-Forwarded-For`,
  `User-Agent`, `cache: 'no-store'`, `redirect: 'manual'`, 10 s) : 200 → `ouvert` ; 404 → `GET /entree` : `code-requis` si
  200, `ferme` si 404. Tout autre statut, délai ou corps mal formé : `indisponible`.
- Table par préfixe, avec une valeur de `Permission` : `administrateurs`, `roles` → administrateurs ; `actualites`,
  `medias`, `pages`, `selections`, `partenaires` → contenus ; `jeux` → jeux ; `parametres`, `textes-legaux` → paramètres.
  Un préfixe se compare par segment entier.
- `suiteAdmin` : `cheminInterne` (`api/session-suite`) **et** `^/admin(/|$|\?)`, hors `/admin/entree`.
- [ ] Tests, vus en échec : « sans cookie, aucun appel » ; `test.each` des statuts ; « /admin/rolesX n'exige pas le droit
  de roles » ; « suite : //hote, /en/admin, /administration → /admin » ; « aucun cookie au journal ».
- [ ] Implémenter ; vert ; commit `feat(admin): lit l'accès au panel`.

---

### Tâche 2 : `/admin` dans le proxy

**Fichiers :** modifier `apps/web/src/proxy.ts` ; créer `src/proxy-admin.test.ts` et `src/api/admin/acces-proxy.ts` (+ test).

**Produit :** `export async function proxyAdmin(request: NextRequest, headers: Headers): Promise<NextResponse>` ;
`proxy.ts` ne gagne qu'une branche (le lot 16 passera après).

Branche prise sur `^/admin(/|\.|$)`, **après** la redirection `/fr` et la limite de taille de la 5a, **avant** la règle des
fichiers, des fiches et la réécriture `/fr`. `/admin` n'a pas de préfixe : aucune réécriture de langue.

| Situation | Réponse |
|---|---|
| `POST` | passe tel quel (l'API refuse) |
| `/admin/invitation`, `/admin/secours` | passe sans lire l'accès, `Referrer-Policy: no-referrer` |
| `ferme` | réécriture `/fr/_fiche-introuvable`, 404 (la même que le site) |
| `indisponible` | réécriture `/fr/indisponible`, 503, `ENTETE_CHEMIN` |
| `code-requis`, hors `/admin/entree` | 307 vers `/admin/entree?suite=<chemin et requête>` |
| `code-requis`, `/admin/entree` | passe |
| `ouvert`, `/admin/entree` | 307 vers `suiteAdmin(suite)` |
| `ouvert`, permission manquante | réécriture `/admin/interdit`, 403 |
| `ouvert` | passe |

Toutes ces réponses : `X-Robots-Tag: noindex, nofollow`, `Cache-Control: private, no-store`, `X-Frame-Options: DENY`.
`ENTETE_LANGUE` vaut `fr`, la valeur du client est écrasée.

- [ ] Tests, vus en échec : un par ligne du tableau ; `/en/admin` non traité (404 de Next) ; `/fr/admin` 308 ;
  `/admin.png` sans écran ; en-têtes sur chaque statut ; « /administration suit la voie ordinaire ».
- [ ] Implémenter ; tests du proxy existants verts ; commit `feat(admin): garde les adresses du panel dans le proxy`.

---

### Tâche 3 : groupe `(admin)`, habillage, menu, pages d'état

**Fichiers :** créer sous `apps/web/src/app/(admin)/` : `layout.tsx`, `admin/{layout,page,not-found,error}.tsx`,
`admin/admin.scss`, `admin/textes.ts`, `admin/_menu/ecrans.ts`, `admin/interdit/page.tsx` ; tests à côté.

- `(admin)/layout.tsx` : **seconde mise en page racine** (`<html lang="fr">`, `<body>`, `import '../globals.scss'`),
  `dynamic = 'force-dynamic'`, `metadata.robots = { index: false, follow: false }`. Aucune `app/layout.tsx` n'est créée ;
  `[langue]/layout.tsx` et `global-not-found.tsx` ne changent pas. Rechargement complet entre site et panel : voulu.
- `admin/layout.tsx` : `lireAccesPage()` ; autre chose qu'`ouvert` → `notFound()` (seconde garde). Évitement, `AdminMenu`
  (lot 9 : droits, écrans livrés, nom, rôle, « Voir le site public »), `<div id="contenu" tabIndex={-1}>`. Chaque page
  pose son `<main>`.
- `_menu/ecrans.ts` : `ECRANS_LIVRES: readonly string[] = ['/admin/administrateurs', '/admin/roles']`. Les lots 12 à 15
  ne le modifient pas ; le lot 18 l'allume (comme `PAGES` sur le site public).
- `/admin` : rôle, liens vers les écrans livrés et permis.
- `interdit` : « Votre rôle ne permet pas cet écran », lien vers `/admin`, sans donnée. `not-found` (objet absent, pour les
  lots 12 à 15) et `error` (« Réessayer ») gardent le menu.
- [ ] Tests, vus en échec : « sans accès, notFound » ; « le menu reçoit permissions et écrans livrés » ; « robots
  noindex » ; « rien sous `app/[langue]` n'importe `(admin)` ni `api/admin` ».
- [ ] Implémenter ; commit `feat(admin): pose l'habillage du panel`.

---

### Tâche 4 : page d'entrée et code

**Fichiers :** créer `(admin)/(entree)/admin/entree/{page.tsx,CodeEntree.tsx,textes.ts,entree.scss}` (+ tests),
`e2e/outils/admin.ts`, `e2e/tests/admin/acces.spec.ts`. La page est hors de `admin/layout.tsx` : **aucun menu**.

**Interfaces :** `GET /entree` → `{ etat: 'code-requis' | 'ouverte' }` (pose le cookie CSRF), `POST /entree/code` (202 ;
429 si trop tôt), `POST /entree/verification { code }` (204 ; 422 `code: ["invalide"]`), par le client du lot 9.

- `CodeEntree({ textes, suite, surOuvert? })`, réemployé par la tâche 6. Bouton « Recevoir un code » (aucun envoi au
  chargement), puis champ `inputMode="numeric"`, `autoComplete="one-time-code"`, `maxLength={6}`, espaces retirés ;
  « Valider » ; « Renvoyer ».
- Un seul refus pour faux, périmé, employé ou essais épuisés : « Code refusé. Vérifiez-le ou demandez-en un nouveau. » ;
  429 et panne ont leur message. Erreur annoncée et reliée au champ, saisie focalisée.
- Succès : `surOuvert()` ou `location.assign(suiteAdmin(suite))` (chargement complet).
- `e2e/outils/admin.ts` : `connecterAuPanel(page, request, compte)` : `/connexion`, demande du code, lecture dans Mailpit
  (`tag:lot-…`, destinataire, message postérieur à la demande), validation. Un nouveau code annule le précédent : **aucun
  compte n'est partagé entre tests parallèles** (compte créé par invitation, ou session par ouvrier en `storageState`
  sous `resultats/`). Les envois sont limités : réemployer la session.
- [ ] Tests, vus en échec : « rien n'est envoyé au montage » ; un par message. E2e : anonyme et compte sans rôle → 404 et
  en-têtes ; `/en/admin` 404 ; code requis → entrée ; code faux ; sixième essai ; bon code → `suite` ; code réemployé
  refusé.
- [ ] Implémenter ; commit `feat(admin): ouvre le panel par un code envoyé par e-mail`.

---

### Tâche 5 : invitation et lien de secours

**Fichiers :** créer `(admin)/(entree)/admin/{invitation,secours}/page.tsx` et
`(entree)/admin/_lien/{LienAcces.tsx,textes.ts}` (+ test) ; compléter `acces.spec.ts`.

**Interfaces :** le jeton est dans le **fragment** (`/admin/invitation#<jeton>`, lot 1), jamais dans une adresse demandée.
`POST /entree/lien/lecture { jeton }` → `{ genre: 'invitation' | 'premier' | 'secours'; courriel; role;
mot_de_passe_requis }` ; `POST /entree/lien { jeton, nom?, mot_de_passe? }` → 204. Anonymes avec CSRF : sans cookie
`csrftoken`, l'obtenir par `GET /api/v1/compte/session`.

- `LienAcces({ textes })` : lit le fragment et la description au montage, sans consommer. Invitation (et premier) : nom
  obligatoire, mot de passe deux fois seulement si `mot_de_passe_requis` ; elle **ne connecte pas** : succès → lien
  `/connexion?suite=/admin`. Secours : un bouton « Ouvrir le panel », qui connecte → `/admin`.
- Lien absent, périmé, consommé ou inconnu : un seul message « Ce lien n'est plus valable ».
- [ ] Tests, vus en échec : « le montage ne consomme rien » ; les formes selon le genre ; refus 422 près du champ, lien
  gardé ; « un seul message ». E2e : inviter depuis un super administrateur, lire le lien dans Mailpit, accepter, se
  connecter, entrer, rouvrir le lien → refusé. Secours : test unitaire seul (lien né d'une commande `make`, lot 1).
- [ ] Implémenter ; commit `feat(admin): accepte les invitations et le lien de secours`.

---

### Tâche 6 : session expirée pendant la saisie

**Fichiers :** créer `admin/_session/{GardeSession.tsx,textes.ts,garde-session.scss}` (+ test) ; modifier
`admin/layout.tsx` ; compléter `acces.spec.ts`.

**Interfaces :** `GET /entree` ; le signal d'accès perdu du client du lot 9.

- `GardeSession` (client, à côté des enfants, jamais autour d'eux de façon conditionnelle) vérifie l'état au retour sur
  l'onglet (`visibilitychange`) et au signal d'une écriture refusée. **Aucune vérification périodique** : elle
  prolongerait la session (le lot 1 avance `vue_le` à chaque requête).
- `code-requis` : `Dialog` « Session expirée » avec `CodeEntree` ; succès → fermeture, saisie intacte, la personne
  enregistre. Fermable, avec un bandeau pour rouvrir.
- 404 (déconnecté, retiré ou suspendu) : lien « Se reconnecter » vers `/connexion` en `target="_blank"`, revérification
  au retour ; rien n'est rechargé d'office.
- Le jeton CSRF est relu dans le cookie à chaque envoi (il change à la connexion).
- [ ] Tests, vus en échec : « un champ voisin garde sa valeur à l'ouverture et à la fermeture » ; « code validé : dialogue
  fermé, aucun rechargement » ; « panne : rien ne s'ouvre » ; « aucun minuteur ».
- [ ] Implémenter ; commit `feat(admin): garde la saisie quand la session expire`.

---

### Tâche 7 : administrateurs

**Fichiers :** créer `admin/administrateurs/{page.tsx,[id]/page.tsx,Administrateurs.tsx,textes.ts,administrateurs.scss}`
(+ tests) ; `e2e/tests/admin/roles.spec.ts`.

**Interfaces :** `AdminList`, `RecordForm`, `ConfirmDialog`, `StatusTag` (lot 9) ; `GET /administrateurs?q=&etat=&page=`
(et `invitations`), `POST`, `GET|PATCH|DELETE /administrateurs/{id}`, `DELETE /invitations/{id}`,
`POST /invitations/{id}/renvoi` (lot 5).

- Liste : nom, e-mail, rôle, état (« Actif », « Suspendu »), dernière connexion ; recherche, filtre d'état, 50 par page.
  Invitations en attente à part (renvoyer, annuler). « + Inviter » : e-mail et rôle.
- Fiche : rôle, retirer ; dernière modification et auteur. La suspension est affichée seulement (aucune route).
- « Commission de discipline » : montrée **seulement** si `moi.role === 'super-admin'`, désactivée sur sa propre fiche
  avec l'explication. Rôle super administrateur offert au seul super administrateur.
- Sur soi-même : pas de retrait. Refus du dernier super administrateur : message de l'API.
- Toute écriture envoie `mot_de_passe_actuel` (champ du dialogue ; compte sans mot de passe : connexion de moins de
  10 minutes, dit en aide) ; il n'est gardé dans aucun état après l'envoi. `If-Match` et 409 par `RecordForm`.
- [ ] Tests, vus en échec : « un rédacteur ne voit pas la commission » ; « soi-même : contrôles désactivés » ; « 422
  dernier super administrateur affiché » ; « mot de passe vidé après envoi ». E2e sur des comptes **créés par le test** :
  inviter, changer de rôle, retirer (404 à la requête suivante) ; saisir une invitation, effacer le cookie `panel`,
  revenir sur l'onglet, redonner un code : saisie intacte, envoi réussi.
- [ ] Implémenter ; commit `feat(admin): gère les administrateurs`.

---

### Tâche 8 : rôles et permissions

**Fichiers :** créer `admin/roles/{page.tsx,Matrice.tsx,textes.ts,roles.scss}` (+ tests) ; compléter `roles.spec.ts`.

- `GET /roles` → `FicheAdmin<{ roles: { role; permissions; modifiable }[] }>` ; `PUT { roles, mot_de_passe_actuel }`.
  Tableau à en-têtes de lignes (permissions du § 6, libellés ici) et de colonnes ; cartes par rôle sous 768 px, sans
  doubler les champs. Colonne non `modifiable` cochée et désactivée, renvoyée telle quelle. Commission absente. Lecture
  seule si `moi.role` n'est pas `super-admin`.
- Enregistrer actif après modification seulement, Annuler restaure, avertissement avant de quitter, 409 (`RecordForm`).
- [ ] Tests, vus en échec : « nom accessible de chaque case : permission et rôle » ; « colonne super administrateur
  désactivée » ; « renvoyée inchangée » ; « non super administrateur : lecture seule ». E2e (écriture à 1440 seule, la
  matrice est partagée) : décocher puis rétablir ; un administrateur du rôle, créé par le test, reçoit 403 à la requête
  suivante ; lecture et accessibilité à toutes les largeurs.
- [ ] Implémenter ; commit `feat(admin): règle les permissions des rôles`.

---

### Tâche 9 : vérification du lot

- [ ] `make lint`, `make typecheck` ; `make test-cible T="apps/web/src/proxy-admin.test.ts apps/web/src/proxy.test.ts
  apps/web/src/api/admin apps/web/src/app"` ; `make coverage-diff BASE=feature/administration` (100 %).
- [ ] `make check-generated` ; `make migrations-check` : sans objet.
- [ ] `make e2e-fixtures`, `make e2e` (jeton e2e du superviseur), `make poids` : aucun poids public en hausse.
- [ ] `make devteam-perimetre LOT=10-habillage PLAN=docs/superpowers/plans/administration/10-habillage.md
  BASE=origin/feature/administration` : « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, commits, commandes et résultats ; pour les lots 12 à 18 :
  `ECRANS_LIVRES`, `permissionsRequises`, `connecterAuPanel`, branche du proxy.

---

## À vérifier au lancement

Un écart de nom se suit ; une capacité **absente** arrête la tâche (signaler).

- Lot 5 : `GET /api/v1/admin/moi` → `Moi`, et `/entree*`, `/administrateurs`, `/invitations`, `/roles` comme dans son
  plan ; 404 sans connexion, sans rôle, sans code (hors `/entree*`) ou suspendu.
- Lot 5 : `POST /entree/lien` accepte `nom` (exigé par `invitations.accepter` du lot 1 ; absent de son plan).
- Lot 1 : liens à fragment ; valeurs de `Permission` en minuscules dans `Moi.permissions` ; cookie `panel` distinct.
- Lot 9 : propriétés d'`AdminMenu` (permissions, écrans livrés, identité) ; il gère le repli sous 768 px.
- Lot 9 : `api/admin/client` (lecture serveur, écriture navigateur), `ResultatEcriture`, signal d'un accès perdu (404 sur
  une écriture) **sans démonter le formulaire** ; `ConfirmDialog` accepte un champ ; `RecordForm` accepte la matrice.
- 5a : `cheminInterne` (`api/session-suite`), forme de la limite d'envoi dans `proxy.ts`.
- Lot 4 : comptes de démonstration par rôle et leur connexion.

## Arbitrages reçus

(aucun)
