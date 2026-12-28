# Lot 12 — Mon compte — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : `/compte` et `/en/compte` et leurs sections (profil, sécurité, données) permettent à la personne connectée
de voir l'état de son compte, tenir son profil, gérer ses accès, exporter et supprimer ses données, avec et sans
JavaScript.

**Architecture** : quatre pages serveur sous `(site)/compte/`, une adresse par section (aucun onglet en JavaScript). Une
garde commune `exigerCompte` renvoie vers la connexion avec retour. Lectures dans `src/api/compte.ts`, écritures par des
actions de Next relayées (`relayer` du lot 10). Formulaires : composants clients minces autour de `c-form`, textes
reçus en propriétés. Tout succès **redirige** (`?fait=<clé>`), le message est rendu par le serveur.

**Stack** : Next.js 16 (composants serveur, actions), SCSS et BEM, Vitest avec fausse API `node:http`, Playwright, axe.

**Spec** : `docs/superpowers/specs/2026-12-28-5a-comptes.md` (§ 4, 5, 6, 7, 10, 13, 16 « Organisation du travail » ; elle
fait autorité). Aucune maquette : reprendre les cartes et formulaires existants. Plan de la mission `comptes`, lot
`12-mon-compte`, sur 16 lots.

## Exécution

- **Mission** : `comptes` · **Issue** : à compléter au lancement
- **Branche** : `feature/comptes-12-mon-compte` · **Base** : `feature/comptes` · **Profil** : complet
- **Dépendances** (à fusionner avant) : `8-api-compte`, `11-pages-connexion`.
- Toutes les commandes `make` se lancent dans le worktree du lot. Le lot `13-pages-reclamation` travaille dans
  `(site)/compte/reclamations/` : ne rien y lire ni écrire.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot : Conventional Commits en français,
  une ligne, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Jamais de commit sur `develop`,
  `main` ou `feature/comptes`, jamais de `--force` ni de `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Lectures de l'API et textes · `feature/comptes-12-mon-compte`
- [ ] **Tâche 2** Garde, navigation des sections et accueil `/compte`
- [ ] **Tâche 3** Section Profil
- [ ] **Tâche 4** Section Sécurité
- [ ] **Tâche 5** Section Données : export et suppression
- [ ] **Tâche 6** Bout en bout, poids et contrôle visuel
- [ ] **Tâche 7** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher **seulement après tests verts** ; interruption : noter ici l'étape,
les fichiers touchés et la suite.

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Attend le lot 11 : session du contrôle de poids. Le paramètre de retour s'appelle `suite`. `garderSuite(chemin)` et `reprendreSuite()` (lot 10) : cookie HttpOnly court, chemin interne validé. `/r/<code>` passe par ce cookie, jamais par l'adresse.
- Bouton de renvoi de l'accord ; lien vers `/compte/reclamations` (lot 13), par `adresseDisponible`.
- L'export prêt s'annonce sans jeton : le téléchargement passe par une action. Reconfirmation (mot de passe, ou connexion de moins de 10 minutes sans mot de passe) pour l'e-mail, le mot de passe, un service délié, l'export et la suppression.
- `?erreur=taille` est traduit (photo de plus de 5 Mo).
- Un test de bout en bout qui modifie un compte crée le sien ; il ne touche pas aux comptes de démonstration.

## Fichiers du lot (exclusifs)

`compte/reclamations/` est au lot 13 : les chemins de `compte/` sont énumérés.

- `apps/web/src/app/[langue]/(site)/compte/*` [nouveau] (fichiers directs : accueil, garde, style, erreurs)
- `apps/web/src/app/[langue]/(site)/compte/_composants/**` [nouveau]
- `apps/web/src/app/[langue]/(site)/compte/profil/**` [nouveau]
- `apps/web/src/app/[langue]/(site)/compte/securite/**` [nouveau]
- `apps/web/src/app/[langue]/(site)/compte/donnees/**` [nouveau]
- `apps/web/src/api/compte*.ts`
- `apps/web/src/i18n/dictionnaires/compte.*` (créé par le lot 10 : garder ses clés, ajouter les siennes)
- `apps/web/e2e/tests/compte.spec.ts` [nouveau]
- `apps/web/poids/compte.json` [nouveau] (voir tâche 6 : sous condition)
- `docs/superpowers/plans/comptes/12-mon-compte.md` (ce plan : Avancement)

Aucun nouveau composant partagé.

## Fichiers en lecture seule

Tout le reste, en particulier :

- `apps/api/**` (`apps/comptes/{urls,views,serializers}.py` disent codes et champs), `apps/web/src/api/schema.d.ts`
- `apps/web/src/api/{session,relais}*.ts`, `apps/web/src/composants/**`, `apps/web/src/styles/**` (lot 10)
- `apps/web/src/{config,fiches}/**`, `apps/web/src/proxy.ts`, `apps/web/next.config.ts` (lot 13)
- `apps/web/src/i18n/dictionnaires/{connexion,entete,reclamation}.*`, `(compte)/`, `(site)/compte/reclamations/**`
- `apps/web/e2e/outils/**`, les autres `e2e/tests/`, `scripts/**`, `docker/**`, `compose*.yml`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## À vérifier au lancement

Non codés à la rédaction. Lire le code et les plans des lots 6, 8 et 10 ; un écart de forme s'absorbe dans
`src/api/compte.ts`, un manque d'API arrête la tâche concernée et se signale.

- `relayer<T>(chemin, {methode, corps, fichier})` et la forme de `Reponse<T>` (statut, `champs`, 429, panne).
- `lireSession()` et `Session` ; son comportement quand l'API est en panne.
- Une lecture avec les cookies utilisable au rendu (`relayer` pose des cookies : réservé aux actions).
- `c-password-field`, `c-pseudo-field`, `c-file-field`, `c-provider-buttons` : noms, propriétés, comportement sans JavaScript.
- `dictionnaires/compte.*` et `TextesCompte` tels que livrés par le lot 10.
- `MonCompte` (§ 16) dans `schema.d.ts` ; `PATCH /compte/profil` : noms des champs, pseudo compris ; `PUT /compte/photo` : nom du champ.
- `GET /compte/securite` (forme non fixée). Supposé :
  `{ mot_de_passe: boolean; courriel_en_attente: string | null; services: { service, disponible, lie }[]; sessions: { id, appareil, derniere_activite, courante }[] }`.
- Export (forme non fixée). Supposé : `MonCompte.export: { etat: 'en-preparation' | 'pret'; jeton: string | null; expire_le: string | null } | null`.
- `POST /compte/suppression` : corps (`mot_de_passe`), réponse pour un compte sans mot de passe (« nouvelle connexion »).
- Renvoi de la demande au responsable : **aucune route au § 16** ; supposé `POST /compte/accord/renvoi`.
- `/compte/services/{service}/aller` en session ouverte lie le service ; adresse de retour après liaison.
- `serverActions.bodySizeLimit` d'au moins `6mb` dans `next.config.ts` (par défaut 1 Mo : une photo de 5 Mo serait refusée).
- Comptes de démonstration : `docs/comptes-de-demonstration.md` (adresses, mot de passe commun, états).
- Jeton CSRF hors action (e2e) : cookie et en-tête posés par le lot 7.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base, de l'ORM ni de `fetch` (fausse API `node:http`) ;
  fabriques pour les données. 100 % du code modifié couvert. Ni `retry` ni attente fixe. Ne jamais modifier le code de
  production pour faire passer un mauvais test : le signaler.
- Commandes par `make` ; `test-cible` et `coverage-diff` jamais en même temps.
- Composants serveur ; `'use client'` seulement pour un formulaire. Aucun texte en dur dans un composant client. Tokens
  existants seuls (un manque se signale au lot 10). BEM : `p-compte`. Mobile d'abord. WCAG 2.1 AA. FR et EN.
- Données d'un compte : lues avec `cache: 'no-store'`, jamais de `use cache`, jamais dans un journal, une adresse, un
  titre de page ni des métadonnées.
- `PAGES.compte.disponible` reste `false` (lot 16). Les pages du compte se lient entre elles avec `localiser`.
- Aucun `loading.tsx` : la redirection doit partir avec son statut.

## Points de revue

1. Aucune page de `compte/` ni action sans garde ; la garde est dans **chaque page**, pas dans une mise en page (non
   rejouée à la navigation). Un 401 en cours d'action renvoie à la connexion avec retour.
2. Une panne de l'API n'est pas une déconnexion : `ErrorState`, sans redirection.
3. Cache : `Cache-Control` contient `no-store`, `noindex`, rien de propre à un compte sur une page publique.
4. Mineur : ni champ de nom, ni photo, ni lien vers un profil public tant que `profil.public` est faux ; « attendu »,
   « refusé » et « retiré » se lisent en toutes lettres ; aucune donnée du responsable légal affichée.
5. Un mot de passe ne revient ni dans le HTML ni dans l'état d'une action ; le jeton d'export n'entre ni dans un journal
   ni dans un `Referer`.
6. Suppression : impossible en un seul clic ; annulable ; le bouton d'annulation reste visible pendant les 14 jours.
7. « Déconnecter les autres appareils » ne ferme jamais la session courante.
8. `?fait=` n'accepte qu'une liste close ; aucun texte d'adresse n'est rendu.

Pour toute UI : test de bout en bout **et** contrôle visuel (tâche 6).

---

### Tâche 1 : lectures de l'API et textes

**Fichiers :**
- Créer : `apps/web/src/api/compte.ts`
- Modifier : `apps/web/src/i18n/dictionnaires/compte.{fr,en}.ts`
- Test : `apps/web/src/api/compte.test.ts`, `apps/web/src/i18n/dictionnaires/compte.test.ts`

**Interfaces :**
- Consomme : `api()` ; `GET /compte/profil`, `GET /compte/securite` (lot 8) ; cookies et `X-Forwarded-For` de
  `next/headers`, ou la lecture du lot 10 si elle existe.
- Produit :

```ts
export type MonCompte; // contrat du § 16, tiré de schema.d.ts, sans « as »
export type Securite;
export type Lecture<T> = { etat: 'ok'; donnees: T } | { etat: 'anonyme' } | { etat: 'indisponible' };
export function lireMonCompte(): Promise<Lecture<MonCompte>>;
export function lireSecurite(): Promise<Lecture<Securite>>;
```

- [ ] **Étape 1** : tests « transmet le cookie du visiteur et demande sans cache », « 401 et 403 valent anonyme »,
  « 500, délai dépassé ou API éteinte valent indisponible, et le journal ne porte ni cookie ni corps » ; textes :
  mêmes clés FR et EN, clés du lot 10 conservées. Les voir échouer.
- [ ] **Étape 2** : implémenter sur le modèle de `src/api/contact.ts` (délai 3 s).
- [ ] **Étape 3** : vert ; commit `feat(web): lectures du compte connecté`.

### Tâche 2 : garde, navigation et accueil

**Fichiers :**
- Créer : `compte/{page.tsx,garde.ts,actions.ts,compte.scss}`, `compte/_composants/{Sections,Message,Etat,BoutonAction}.tsx`
- Test : `compte/{page.test.tsx,garde.test.ts,actions.test.ts}`

**Interfaces :**
- Consomme : tâche 1 ; `metadonnees(…, indexer: false)` ; `relayer` ; `ErrorState`, `Button`.
- Produit :

```ts
// garde.ts : redirige vers localiser(langue,'/connexion') + '?retour=' + encodeURIComponent(localiser(langue, chemin))
export function exigerCompte(langue: Langue, chemin: CheminCompte): Promise<{ etat: 'ok'; compte: MonCompte } | { etat: 'indisponible' }>;
export function terminer(reponse: Reponse<unknown>, langue: Langue, chemin: CheminCompte, fait: CleFait): EtatFormulaire | never;
export function annulerSuppression(donnees: FormData): Promise<void>;
export function renvoyerAccord(donnees: FormData): Promise<void>;
export function deconnecter(donnees: FormData): Promise<void>; // POST /compte/deconnexion, puis accueil du site
```

`retour` est un chemin relatif du site ; le lot 11 le valide (aucune redirection hors site).

- [ ] **Étape 1** : tests, à voir échouer :
  - « un visiteur non connecté est renvoyé vers la connexion avec retour », FR et `/en` ;
  - « une panne montre l'erreur et ne redirige pas » ;
  - « la page est noindex et son titre ne porte pas le pseudo » ;
  - état du compte : adresse affichée ; accord `attendu` (rien n'est public, bouton de renvoi ; absent quand
    `renvois` vaut 2), `donne` (ce qui est public : pseudo, jeux, team, résultats ; retrait par le lien reçu par le
    responsable), `refuse`, `retire` (profil non affiché) ; majeur : aucun bloc d'accord ; `profil: null` ;
  - `suppression_le` : date à l'heure du Bénin et formulaire « Annuler la suppression » ;
  - liens : Profil, Sécurité, Données (`aria-current`), réclamations vers `/compte/reclamations`, profil public
    seulement si `profil.public` (`adresseDisponible('joueurs', …)`).
- [ ] **Étape 2** : implémenter. `terminer` : 401 → connexion avec retour ; 422 → erreurs traduites (repli « valeur
  invalide ») ; 429 → « limite » ; panne → état de panne ; succès → `redirect(chemin?fait=…)`. Aucun bloc « prochains
  tournois » (5b) ; les réclamations sont un lien seul (la liste est au lot 13).
- [ ] **Étape 3** : vert ; commit `feat(web): accueil de mon compte et garde de connexion`.

### Tâche 3 : section Profil

**Fichiers :**
- Créer : `compte/profil/{page.tsx,actions.ts,FormulaireProfil.tsx,FormulairePseudo.tsx,FormulairePhoto.tsx,profil.scss}`
- Test : `compte/profil/{page.test.tsx,actions.test.ts}`

**Interfaces :**
- Consomme : `exigerCompte`, `terminer` ; `Form`, `Field`, `c-pseudo-field`, `c-file-field` ; `lireJeux` (`src/api/jeux`) ;
  `CONTOURS` (12 départements) ; `PATCH /compte/profil`, `PUT` et `DELETE /compte/photo`.
- Produit : `enregistrerProfil`, `changerPseudo`, `envoyerPhoto(precedent, donnees): Promise<EtatFormulaire>` ;
  `retirerPhoto(donnees)`.

Décisions : majeur : prénom, nom (aide « Affiché sur votre profil public »), photo ; mineur : ces champs **absents** du
HTML et du corps envoyé. Département : liste. Jeux : une case `Field` par jeu (`jeu-<slug>`) ; liste des jeux en panne :
le bloc est remplacé par un message et l'envoi n'envoie pas `jeux`. Gamertags : 6 paires fixes (plateforme ≤ 30,
identifiant ≤ 40), les paires vides sont omises. Date de naissance : texte « une correction passe par la fédération ».
Pseudo : formulaire à part ; si `pseudo_modifiable_le` est futur, la date à la place du champ. Aucun champ de team.

- [ ] **Étape 1** : tests « un mineur n'a ni nom ni photo, et un envoi forgé avec `nom` ne le relaie pas » (le champ est
  relayé seulement si le compte relu est majeur), « la saisie est rendue après un 422 », « pseudo indisponible : message
  unique », « pseudo verrouillé », « gamertags vides omis », « aucun jeu coché envoie une liste vide », « photo refusée
  par l'API (fichier déguisé) : message sur le champ », « photo entre 5 et 6 Mo : message de taille ». Échec vu.
- [ ] **Étape 2** : implémenter ; `conservables` sans le fichier ; `accept="image/jpeg,image/png,image/webp"`.
- [ ] **Étape 3** : vert ; commit `feat(web): modification du profil dans mon compte`.

### Tâche 4 : section Sécurité

**Fichiers :**
- Créer : `compte/securite/{page.tsx,actions.ts,FormulaireCourriel.tsx,FormulaireMotDePasse.tsx,securite.scss}`
- Test : `compte/securite/{page.test.tsx,actions.test.ts}`

**Interfaces :**
- Consomme : `lireSecurite` ; `POST /compte/courriel`, `POST /compte/changement-mot-de-passe`,
  `DELETE /compte/sessions/{id}`, `DELETE /compte/services/{service}` ; `c-password-field`.
- Produit : `changerCourriel`, `changerMotDePasse` ; `fermerSession`, `fermerAutresSessions`, `delierService` (FormData).

Décisions : e-mail : adresse en attente affichée (« confirmez depuis la nouvelle adresse ; l'ancienne est prévenue ») ;
changement de mot de passe : mot actuel et nouveau (10 caractères au moins, jauge en aide seulement), texte « les autres
appareils sont déconnectés » ; services : lien simple vers `/api/v1/compte/services/{service}/aller` si `disponible` et
non lié (bloc absent sans clés), bouton « Délier » sinon, refus de l'API montré (dernier moyen de connexion).
`fermerAutresSessions` **relit** la liste puis ferme chaque session non courante ; un échec partiel est annoncé.

- [ ] **Étape 1** : tests « la session courante n'a pas de bouton », « fermer les autres ne demande jamais la
  courante », « échec partiel annoncé », « un identifiant inconnu (404) ne casse pas la page », « sans clés, aucun
  bouton de service », « délier refusé : message », « aucun mot de passe dans l'état rendu ». Échec vu.
- [ ] **Étape 2** : implémenter. Un compte sans mot de passe voit à la place du formulaire le lien
  `/mot-de-passe-oublie`.
- [ ] **Étape 3** : vert ; commit `feat(web): sécurité et appareils dans mon compte`.

### Tâche 5 : section Données

**Fichiers :**
- Créer : `compte/donnees/{page.tsx,actions.ts,donnees.scss}`, `compte/donnees/suppression/{page.tsx,FormulaireSuppression.tsx}`
- Test : `compte/donnees/{page.test.tsx,actions.test.ts}`, `compte/donnees/suppression/page.test.tsx`

**Interfaces :**
- Consomme : `POST /compte/export`, `GET /compte/export/{jeton}`, `POST` et `DELETE /compte/suppression` ;
  `annulerSuppression`.
- Produit : `demanderExport(donnees)`, `demanderSuppression(precedent, donnees): Promise<EtatFormulaire>`.

Décisions : export : « Préparer mon fichier » ; en préparation : « prêt en une minute » et lien « Actualiser » (même
adresse, aucun minuteur) ; prêt : lien `download` `rel="noreferrer"` vers `/api/v1/compte/export/{jeton}`, avec
l'échéance (24 heures). Suppression en **deux temps** : (1) un lien vers `/compte/donnees/suppression` ; (2) cette page
dit : 14 jours pour changer d'avis, puis compte et profil effacés, résultats conservés sous « Joueur non affiché »,
profil sans résultat supprimé ; case de confirmation obligatoire et mot de passe (ou, sans mot de passe, lien de
reconnexion auprès du service, puis case). Déjà demandée : la date et « Annuler », aucun formulaire.

- [ ] **Étape 1** : tests « les trois états de l'export », « la première page ne supprime rien (aucun formulaire de
  suppression) », « sans la case, rien n'est envoyé », « mauvais mot de passe : erreur sur le champ, sans le renvoyer »,
  « reconnexion demandée : lien du service », « suppression demandée : date et annulation ». Échec vu.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : vert ; commit `feat(web): export et suppression des données du compte`.

### Tâche 6 : bout en bout, poids, contrôle visuel

**Fichiers :** Créer `apps/web/e2e/tests/compte.spec.ts`, `apps/web/poids/compte.json`.

**Interfaces :** consomme les comptes de démonstration (lot 6, **lecture seule**) et Mailpit (`tag:lot-<lot>`).

Les pages de connexion (lot 11) ne sont pas en amont : la session s'ouvre par `page.request` sur
`POST /api/v1/compte/connexion`. Tout parcours qui **écrit** crée son propre compte majeur fictif en `.example` (API,
lien de confirmation lu dans Mailpit), un par test et par largeur : les cinq projets partagent la base.

- [ ] **Étape 1** : écrire les tests, avec et sans JavaScript :
  - « non connecté : 307 vers la connexion avec retour » (`maxRedirects: 0`), les quatre adresses, FR et EN ;
  - « `Cache-Control` contient `no-store` et la page est `noindex` » ;
  - « après déconnexion, `/compte` redirige de nouveau » ;
  - mineur : sans accord (attendu), avec, après retrait (démonstration) : message et aucun champ de nom ;
  - « le profil modifié se relit » ; « photo de plus de 1 Mo acceptée » ;
  - « deux contextes : déconnecter les autres ferme le second, pas le premier » ;
  - « export demandé, puis téléchargé : JSON du seul compte » (attente par `expect.poll` sur la page rechargée) ;
  - « suppression en deux temps : e-mail reçu, date affichée, puis annulation » ;
  - axe, aucun débordement horizontal, sur les quatre pages et la confirmation.
- [ ] **Étape 2** : `make e2e-fixtures`, puis `make e2e ARGS="tests/compte.spec.ts"` avec le jeton e2e.
- [ ] **Étape 3** : poids. `/compte` redirige un visiteur et le verdict refuse une redirection ; la mesure ne sait pas se
  connecter. Si `scripts/poids-mesure.mjs` accepte une session à la base de la branche, créer
  `{ "chemin": "/compte", "type": "standard", … }` et `make poids` vert ; sinon **ne pas créer le fichier**, le signaler
  dans l'issue et donner le JavaScript transféré par `/compte` relevé à la main (plafond 200 Ko).
- [ ] **Étape 4** : contrôle visuel des cinq adresses à 375, 768, 1024, 1440 et 1920 px, FR et EN (anglais 30 % plus
  long, adresse e-mail longue) ; vert ; commit `test(web): parcours de mon compte`.

### Tâche 7 : vérification du lot

**Fichiers :** aucun nouveau.

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src/app/[langue]/(site)/compte apps/web/src/api/compte.test.ts apps/web/src/i18n/dictionnaires/compte.test.ts"`.
- [ ] `make coverage-diff BASE=feature/comptes` : 100 % du code modifié.
- [ ] `make check-generated` ; `make migrations-check` : sans objet.
- [ ] `make e2e` du lot avec le jeton e2e.
- [ ] Critères du § 13 : suppression avec et sans JavaScript (e-mails lus dans Mailpit) ; rien d'un autre compte ni dans
  un cache partagé ; fichier déguisé refusé ; FR et EN, WCAG 2.1 AA ; `make poids` vert.
- [ ] Périmètre : `make devteam-perimetre LOT=12-mon-compte PLAN=docs/superpowers/plans/comptes/12-mon-compte.md BASE=origin/feature/comptes` ; attendu : « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
