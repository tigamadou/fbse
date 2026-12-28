# Lot 11 — Pages de connexion et de création de compte — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : connexion, création de compte, confirmation, mot de passe oublié et compléments après Google ou Discord,
en français et en anglais, avec et sans JavaScript.

**Architecture** : un groupe `(compte)` sans en-tête ni pied de site (carte centrée) ; pages serveur dynamiques ;
formulaires à action de Next relayée à l'API par `relayer` (lot 10) ; l'API seule valide et décide. Les pages ne sont
liées depuis aucune page du site : `PAGES.connexion.disponible` reste `false` (le lot 16 ouvre).

**Stack** : Next.js 16 (composants serveur, actions), SCSS et BEM, Vitest avec fausse API `node:http`, Playwright,
axe, Mailpit.

**Spec** : `docs/superpowers/specs/2026-12-28-5a-comptes.md` (§ 4, 5, 6, 13, 16 « Organisation du travail » ; elle fait
autorité). Maquettes : écrans 31a, 31b, 32a, 32b (`design/screens/L5-compte-inscription/Compte.jpg`,
`design/source/Compte.dc.html`). Plan de la mission `comptes`, lot `11-pages-connexion`, sur 16 lots.

## Exécution

- **Mission** : `comptes` · **Issue** : à compléter au lancement
- **Branche** : `feature/comptes-11-pages-connexion` · **Base** : `feature/comptes` · **Profil** : complet
- **Dépendances** (à fusionner avant) : `5-page-accord`, `6-demonstration`, `7-api-connexion`, `10-formulaires`.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot : Conventional Commits en français,
  une ligne, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon, aucun commit sans demande
  explicite. Jamais de commit sur `develop`, `main` ou `feature/comptes`, jamais de `--force` ni de `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Appels à l'API, adresse de retour, âge et textes · `feature/comptes-11-pages-connexion`
- [ ] **Tâche 2** Habillage `(compte)` et page de connexion
- [ ] **Tâche 3** Création de compte et « Vérifiez votre boîte mail »
- [ ] **Tâche 4** Confirmation et mot de passe oublié
- [ ] **Tâche 5** Compléments après Google ou Discord
- [ ] **Tâche 6** Poids et contrôle visuel
- [ ] **Tâche 7** Vérification du lot

> Reprise : (vide)

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Le paramètre de retour s'appelle `suite`. `garderSuite(chemin)` et `reprendreSuite()` (lot 10) : cookie HttpOnly court, chemin interne validé. `/r/<code>` passe par ce cookie, jamais par l'adresse.
- Reçoit `scripts/poids*` après le lot 5 : le contrôle du poids ouvre une session de démonstration, dont les lots 12 et 13 se servent.
- « Pseudo réclamable » mène à la fiche du joueur. Le compte non confirmé est renvoyé vers la vérification.
- Un test de bout en bout qui modifie un compte crée le sien ; il ne touche pas aux comptes de démonstration.

## Fichiers du lot (exclusifs)

- `apps/web/src/app/[langue]/(compte)/**` [nouveau]
- `apps/web/src/api/connexion*.ts` [nouveau]
- `apps/web/src/i18n/dictionnaires/connexion.*` (créé par le lot 10, complété ici)
- `apps/web/e2e/tests/connexion.spec.ts` [nouveau]
- `apps/web/e2e/tests/creation-compte.spec.ts` [nouveau]
- `apps/web/e2e/tests/mot-de-passe.spec.ts` [nouveau]
- `apps/web/poids/connexion.json` [nouveau]
- `apps/web/poids/creation-compte.json` [nouveau]
- `apps/web/poids/mot-de-passe.json` [nouveau]
- `docs/superpowers/plans/comptes/11-pages-connexion.md` (ce plan : Avancement)

Règle commune, seulement si un composant nouveau s'impose (aucun n'est prévu : les formulaires propres à une page
restent dans `(compte)`) : ses dossiers de composant, de démonstration, son test `e2e/tests/demo/` et sa fiche,
à ajouter alors à cette liste **avant** le lancement.
- `scripts/poids*`

## Fichiers en lecture seule

Tout le reste, en particulier :

- `apps/web/src/composants/**` (dont `AuthCard`, `PasswordField`, `DateField`, `PseudoField`, `ProviderButtons`,
  `Form`, `Field`, `LangSwitch` : un défaut se signale), `apps/web/src/styles/**`
- `apps/web/src/api/{session,relais}*.ts`, `apps/web/src/api/schema.d.ts`, `apps/api/**`
- `apps/web/src/{config,fiches}/**`, `apps/web/src/proxy.ts`, `apps/web/next.config.ts` (lot 13)
- `apps/web/e2e/outils/**`, `docs/comptes-de-demonstration.md`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## À vérifier au lancement

Rien de ceci n'est codé à la rédaction. Un écart de nom se suit ; une capacité **absente** arrête la tâche.

- Lot 10 : `relayer<T>(chemin, {methode, corps})` et la forme de `Reponse<T>` (statut, données, 422) ; il transmet
  cookies, CSRF (y compris au premier envoi d'un visiteur sans jeton) et `X-Forwarded-For`, et repose les cookies.
- Lot 10 : `lireSession()` → `{connecte: false} | {connecte: true; pseudo; langue; cgu_a_accepter}`.
- Lot 10 : propriétés de `AuthCard`, `PasswordField` (jauge), `DateField` (un seul champ `AAAA-MM-JJ` ? utilisable sans
  JavaScript ? change signalé ?), `PseudoField` (appel en direct, 500 ms, lien « réclamable »), `ProviderButtons`
  (liens simples, ou rien).
- Lot 10 : `Form` sait-il porter une erreur générale (sinon elle se rattache au champ `courriel`) ?
- Lot 7 : noms des champs de `POST /compte` : `courriel, mot_de_passe, pseudo, prenom, nom, departement,
  date_naissance, courriel_responsable, cgu, confidentialite, langue, site_web` ; prénom et nom **ignorés** d'un mineur.
- Lot 7 : 202 à la création ; 422 `{champs}` avec ses codes, dont celui du refus « moins de 13 ans » et le cookie d'une
  heure ; 429.
- Lot 7 : `POST /compte/confirmation {jeton}` : forme du succès (un mineur y est-il signalé ?), code du lien périmé.
- Lot 7 : `/compte/confirmation/renvoi` (qui identifie la demande ?) et **la route de correction de l'adresse**, absente
  des contrats. Attendu : la création pose un cookie `HttpOnly` opaque, identique que l'adresse existe ou non ; `renvoi`
  (corps vide) et `POST /compte/confirmation/adresse {courriel}` s'en servent.
- Lot 7 : `POST /compte/mot-de-passe` : un mot de passe refusé (422) **ne consomme pas** le jeton.
- Lot 7 : `GET /compte/services` ; `/aller?langue=&suite=` ; au retour, redirection localisée vers `suite`, vers
  `/creer-un-compte/complement`, ou vers `/connexion?erreur=<code>` (`courriel_non_verifie`, `compte_existant`,
  `annule`, `panne`) ; corps de `POST /compte/services/complement` et code « aucun complément en attente ».
- Lot 1 : jetons sans point (`proxy.ts` prendrait un `.xxx` final pour un fichier) ; liens des e-mails
  `/confirmer/<jeton>` et `/mot-de-passe/<jeton>`, préfixés `/en` selon la langue du compte.
- Lot 1 : adresse et usage du faux service Google et Discord dans la pile du lot, atteignable du conteneur e2e.
- Lot 6 : adresses et mot de passe des comptes de démonstration.

## Contraintes globales

Test écrit d'abord, vu en échec ; aucun mock de la base ni de l'ORM (les tests unitaires emploient une fausse API
`node:http`) ; 100 % du code modifié couvert ; ni `retry` ni attente fixe ; ne jamais modifier le code de production
pour faire passer un test ; tout passe par `make`. Aucun texte en dur dans un composant client (textes passés en
propriétés), aucune valeur de style hors tokens, mobile d'abord, WCAG 2.1 AA.

## Points de revue

1. **Aucune divulgation de compte** : création, renvoi, correction d'adresse et mot de passe oublié montrent la même
   page, quel que soit le cas ; aucune branche du site ne dépend de l'existence du compte.
2. **Liens secrets** : aucun `GET` ne consomme ni ne vérifie un jeton (messageries qui préchargent) ; jamais de jeton
   dans `canonical`, `hreflang`, Open Graph (**ne pas** employer `metadonnees()` sur ces deux pages), ni dans un
   `console.*`.
3. **Referrer** : `referrer: 'strict-origin'` sur tout le groupe. Pas `no-referrer` : il envoie `Origin: null` et Next
   refuserait l'action sans JavaScript.
4. **Redirection ouverte** : `suite` n'est suivie qu'après `destinationSure`, côté serveur, à la lecture **et** dans
   l'action.
5. **Secrets saisis** : un mot de passe ne revient jamais dans l'état ni le HTML ; aucune saisie dans les journaux ;
   l'adresse e-mail n'entre dans aucune URL.
6. **Mineurs** : le champ du responsable n'est jamais inaccessible (sans JavaScript, ou dès que l'API le refuse) ; le
   client n'est qu'une aide, le serveur décide ; après un refus d'âge, la date n'est pas reproposée.
7. **Cache** : chaque réponse du groupe porte `no-store` ; `noindex` partout.
8. **Liens morts** : rien ne pointe vers `/joueurs/<slug>/reclamer` (lot 13) ; « réclamable » mène à la fiche.

---

### Tâche 1 : appels à l'API, adresse de retour, âge et textes

**Fichiers :** créer `src/api/connexion.ts`, `connexion-suite.ts`, `connexion-age.ts` et leurs `.test.ts` ; compléter
`src/i18n/dictionnaires/connexion.{fr,en}.ts` (chemins relatifs à `apps/web/`).

**Interfaces :**
- Consomme : `relayer`, `api()`.
- Produit :
  - `creerCompte`, `confirmer`, `renvoyerConfirmation`, `corrigerAdresse`, `seConnecter`, `demanderMotDePasse`,
    `changerMotDePasse`, `completer`, `etatPseudo`, `lireServices` : résultats
    `{etat: 'ok' | 'refuse' (champs) | 'limite' | 'indisponible'}` ; `ok` seulement sur le statut attendu.
  - `destinationSure(suite: string | undefined, langue: Langue): string`, défaut `localiser(langue, '/compte')`.
  - `mineurSelon(naissance: string, aujourdhui: string): boolean | null` et `aujourdhuiAuBenin(maintenant: Date)`.

- [ ] **Étape 1** : tests, vus en échec :
  - « rend refuse, limite et indisponible selon le statut » ; « n'écrit ni saisie ni jeton au journal » (espion sur
    `console.error`, seuls le chemin constant et le statut) ; « services illisibles : aucun bouton ».
  - `destinationSure` garde `/compte/reclamations/x?a=1` et `/en/compte` ; rend le défaut pour `//hote`, `/\hote`,
    `https://hote`, `javascript:…`, chemin avec tabulation ou retour à la ligne, `/api/…`, `/connexion`, vide.
  - `mineurSelon` : veille des 18 ans `true`, jour même `false` ; né le 29/02/2008 : `true` le 28/02/2026, `false` le
    01/03/2026 ; date vide ou impossible `null` ; 23 h 30 UTC donne le lendemain au Bénin.
- [ ] **Étape 2** : implémenter ; textes FR et EN de toutes les pages et de chaque code d'erreur, avec un message par
  défaut (« Pseudo indisponible » unique ; « E-mail ou mot de passe incorrect » unique).
- [ ] **Étape 3** : `make test-cible T=apps/web/src/api` ; cocher ; commit `feat(web): prépare les appels de connexion`.

### Tâche 2 : habillage `(compte)` et connexion

**Fichiers :** créer `(compte)/layout.tsx` (et `.scss`), `connexion/{page.tsx,actions.ts,FormulaireConnexion.tsx}`,
leurs tests, `e2e/tests/connexion.spec.ts`.

**Interfaces :** consomme la tâche 1, `lireSession`, `AuthCard`, `Form`, `ProviderButtons`, `LangSwitch`. Produit la mise
en page du groupe (un `<main>`, liens FR/EN, Confidentialité, « Aide » vers `/contact` ; `metadata` : `robots`
`noindex`, `referrer: 'strict-origin'`) et le paramètre d'adresse `suite`, repris par les lots 12, 13 et 16.

Décisions : déjà connecté → `redirect(destinationSure(suite))`. Succès → `redirect` identique. 422 et échec →
message unique ; 429 → « Trop d'essais, réessayez plus tard ». L'adresse saisie est conservée, jamais le mot de passe.
Liens « Mot de passe oublié ? » et « Créer un compte » (qui garde `suite`). Boutons de service seulement si
`/compte/services` les annonce, précédés de « ou » ; `href` : `/api/v1/compte/services/<s>/aller?langue=…&suite=…`
(`suite` déjà filtrée). `?erreur=` : message de la liste connue, sinon ignoré ; rien d'autre de l'adresse n'est affiché.

- [ ] **Étape 1** : tests unitaires : « refuse avec le message unique sans rendre le mot de passe » ; « suite externe :
  redirige vers /compte » ; « sans clés, ni bouton ni séparateur » ; « code d'erreur inconnu : rien » ; métadonnées
  `noindex` et `referrer`.
- [ ] **Étape 2** : e2e, avec et sans JavaScript (site par `site-direct`, IP fictive par test, comme `contact.spec.ts`) :
  compte confirmé de démonstration → URL `/compte` et `GET /api/v1/compte/session` connecté (la page `/compte` est au
  lot 12 : ne rien asserter de son contenu) ; adresse inconnue et mauvais mot de passe : même texte ;
  `?suite=//example.org` reste sur le site ; en-têtes `cache-control` contenant `no-store` ; `/en/connexion` en
  anglais ; axe, aucun débordement. Par `proxy` : faux service → complément ou connexion, et adresse déjà prise →
  `erreur=compte_existant` sans session.
- [ ] **Étape 3** : implémenter, vert, cocher ; commit `feat(web): ajoute la page de connexion`.

### Tâche 3 : création et vérification de la boîte mail

**Fichiers :** `creer-un-compte/{page.tsx,actions.ts,FormulaireCreation.tsx,ChampsIdentite.tsx}`,
`creer-un-compte/verification/{page.tsx,actions.ts}`, tests, `e2e/tests/creation-compte.spec.ts`.

**Interfaces :** consomme tâches 1 et 2, `PseudoField`, `PasswordField`, `DateField`, `CONTOURS`
(`composants/Departements/contours`, dont les clés valent les codes de l'API). Produit `ChampsIdentite` (pseudo, prénom,
nom, département, date, responsable, CGU, confidentialité), repris par la tâche 5.

Décisions :
- Ordre de 32a ; prénom et nom portent « Affiché sur votre profil public ».
- **Sans JavaScript** : tous les champs sont affichés ; prénom et nom « (18 ans et plus) », e-mail du responsable
  « (moins de 18 ans) ». **Hydraté** : `mineurSelon` vrai → responsable affiché, prénom et nom retirés (donc non
  envoyés) ; faux → l'inverse ; `null` → tout. Une erreur de l'API sur un champ le montre toujours (seuil d'accord
  relevé dans `ReglagesAge` : le 18 du client n'est qu'une aide).
- Champ piège `site_web` hors écran, `tabindex="-1"` ; `langue` cachée ; CGU et confidentialité : liens `/cgu`,
  `/confidentialite`.
- Refus « moins de 13 ans » (ou cookie actif) : message poli à la place du formulaire, aucune valeur gardée.
- Pseudo refusé : `etatPseudo` après le 422 ; `reclamable` ajoute « C'est vous ? Réclamez ce profil » vers
  `/joueurs/<joueur>` localisé.
- 202 : l'action pose `fbse_verification` (l'adresse ; `HttpOnly`, `SameSite=Lax`, `Secure` en production, 24 h), puis
  redirige vers `/creer-un-compte/verification`. Cette page (32b) affiche l'adresse, « valable 24 heures », un
  formulaire « Renvoyer l'e-mail » et « Modifier l'adresse » (`<details>` avec son formulaire) ; réponses identiques
  dans tous les cas ; 429 : « Patientez avant un nouvel envoi ». Sans cookie : texte sans adresse et lien de création.

- [ ] **Étape 1** : tests unitaires : « le rendu serveur montre tous les champs » ; « mineur : responsable affiché,
  prénom et nom absents » ; « une erreur sur le responsable l'affiche même pour 19 ans » ; « moins de 13 ans : ni
  formulaire ni date » ; « succès : cookie HttpOnly et URL sans adresse » ; « le mot de passe n'est pas dans l'état ».
- [ ] **Étape 2** : e2e, avec et sans JavaScript : majeur → vérification → e-mail lu dans Mailpit
  (`tag:lot-<lot>` et `to:`, `expect.poll`, rien n'est supprimé) ; mineur sans e-mail de responsable refusé puis accepté,
  et **aucun e-mail au responsable** avant confirmation ; 12 ans : refus, puis second essai en adulte refusé ; adresse
  d'un compte de démonstration : même page, e-mail « vous avez déjà un compte » ; correction d'adresse : e-mail à la
  nouvelle ; `/en` : e-mail en anglais, lien `/en/confirmer/` ; axe, aucun débordement avec toutes les erreurs.
- [ ] **Étape 3** : implémenter, vert, cocher ; commit `feat(web): ajoute la création de compte`.

### Tâche 4 : confirmation et mot de passe

**Fichiers :** `confirmer/[jeton]/{page.tsx,actions.ts}`, `mot-de-passe-oublie/{page.tsx,actions.ts}`,
`mot-de-passe/[jeton]/{page.tsx,actions.ts}`, tests, `e2e/tests/mot-de-passe.spec.ts`, compléter
`creation-compte.spec.ts`.

**Interfaces :** consomme tâches 1 à 3 ; le jeton part en champ caché d'un `Form`, jamais dans un journal.

Décisions :
- `/confirmer/<jeton>` : une phrase et un bouton « Confirmer mon adresse » ; aucun appel à l'API au `GET`. Succès sur
  place : majeur, profil public et lien vers la connexion ou `/compte` si connecté ; mineur, « en attente de l'accord ;
  votre responsable vient de recevoir un e-mail » (texte neutre couvrant les deux si l'API ne le dit pas). Périmé ou
  utilisé : un seul message, lien vers la connexion.
- `/mot-de-passe-oublie` : même confirmation pour toute adresse ; 429 à part.
- `/mot-de-passe/<jeton>` : nouveau mot de passe (`PasswordField`, `autoComplete="new-password"`) ; 422 : erreur sur
  le champ et le lien reste utilisable ; succès : lien vers la connexion ; périmé : lien vers une nouvelle demande.

- [ ] **Étape 1** : tests unitaires : « le GET n'appelle pas l'API » (fausse API : zéro requête) ; « pas de jeton dans
  les métadonnées ni les journaux » ; mêmes textes pour adresse connue ou non.
- [ ] **Étape 2** : e2e avec et sans JavaScript, jeton lu dans Mailpit (seul le chemin du lien est suivi, l'hôte
  diffère dans le conteneur) : ouvrir deux fois le lien puis confirmer marche ; second envoi : « lien expiré ou déjà
  utilisé » ; changement de mot de passe : refus d'un mot courant puis succès avec le **même** lien, ancien mot de passe
  refusé ; meta `referrer`, `no-store` ; aucune requête de la page ne porte le jeton dans son `Referer` (écoute
  `page.on('request')`, hors navigation et envoi de la page même).
- [ ] **Étape 3** : implémenter, vert, cocher ; commit `feat(web): confirme l'adresse et réinitialise le mot de passe`.

### Tâche 5 : compléments après Google ou Discord

**Fichiers :** `creer-un-compte/complement/{page.tsx,actions.ts}`, tests, compléter `connexion.spec.ts`.

**Interfaces :** consomme `ChampsIdentite` (sans e-mail ni mot de passe), `completer`.

Décisions : mêmes règles d'âge, refus et « réclamable » que la création. Succès majeur → `destinationSure(suite)` ;
mineur : l'adresse est déjà vérifiée par le service, l'écran dit que l'accord est demandé. Aucun complément en attente
(accès direct, expiré) : message et lien vers `/connexion`. Cette adresse ne figure pas dans la liste du § 16 : elle
est celle que le lot 7 doit viser.

- [ ] **Étape 1** : tests unitaires (absence d'attente, mineur, pseudo pris) puis e2e avec et sans JavaScript par
  `proxy` avec le faux service : première venue → compléments → connecté ; retour suivant sans compléments.
- [ ] **Étape 2** : implémenter, vert, cocher ; commit `feat(web): complète un compte venu de Google ou Discord`.

### Tâche 6 : poids et contrôle visuel

**Fichiers :** `poids/{connexion,creation-compte,mot-de-passe}.json` :
`{ "chemin": "/connexion", "type": "standard" }`, `/creer-un-compte`, `/mot-de-passe-oublie`.

- [ ] `make poids` vert, sans relever de plafond ; un dépassement se corrige.
- [ ] Contrôle visuel à 375, 768, 1024, 1440 et 1920 px, FR et EN, chaque page et ses états (erreurs, succès, mineur,
  refus d'âge), captures dans `e2e/resultats/captures/` ; comparaison à 31a, 31b, 32a, 32b à 375 et 1440 (§ 4 compris) ;
  clavier, focus visible, cibles tactiles (`e2e/outils/zone-tactile`).
- [ ] Commit `test(web): budgets de poids des pages de compte`.

### Tâche 7 : vérification du lot

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src/api apps/web/src/app/[langue]/(compte) apps/web/src/i18n"`.
- [ ] `make coverage-diff BASE=feature/comptes` : 100 % du code modifié.
- [ ] `make check-generated` ; `make migrations-check` : sans objet.
- [ ] `make e2e-fixtures`, `make e2e ARGS="tests/<fichier>"` pour les trois fichiers, puis `make e2e` avec le jeton.
- [ ] `make devteam-perimetre LOT=11-pages-connexion PLAN=docs/superpowers/plans/comptes/11-pages-connexion.md
  BASE=origin/feature/comptes` : « Périmètre OK ».
- [ ] Critères du § 13 couverts : « Parcours » (création et confirmation, e-mails lus, avec et sans JavaScript) ;
  « Sécurité » côté page (même texte, liens à usage unique, service externe et compte existant ; la **durée** égale et
  l'expiration se prouvent à l'API) ; « Ensemble » (captures, langues, poids, WCAG).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
