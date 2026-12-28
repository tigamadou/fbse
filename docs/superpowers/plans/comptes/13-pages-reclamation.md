# Lot 13 — Pages de réclamation d'un profil — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord.

**Objectif** : un joueur réclame un profil (formulaire avec capture, suivi, ou QR sur place), l'organisateur montre le
QR en plein écran, et un profil sans compte porte le bandeau « Profil non réclamé ».

**Architecture** : pages serveur et actions de Next relayées à l'API (lot 9) par `relais.ts` (lot 10), utilisables sans
JavaScript. Formulaire sous `(site)/joueurs/[slug]/reclamer/`, suivi sous `(site)/compte/reclamations/`, QR sous
`(nu)/r/[code]/`, bandeau dans `ProfileHeader` (la page du joueur ne change pas).

**Stack** : Next.js 16 (composants serveur, actions), SCSS et BEM, Vitest, Playwright.

**Spec** : `docs/superpowers/specs/2026-12-28-5a-comptes.md` (§ 4, 6, 7, 8, 10, 13 ; le § 16 « Organisation du travail »
fait autorité). Maquettes : écrans 33a, 33b, 33c (`design/screens/L5-compte-inscription/Compte.jpg`,
`design/source/Compte.dc.html`). Plan de la mission `comptes`, lot `13-pages-reclamation`, sur 16 lots.

## Exécution

- **Mission** : `comptes` · **Issue** : à compléter au lancement
- **Branche** : `feature/comptes-13-pages-reclamation` · **Base** : `feature/comptes` · **Profil** : complet
- **Dépendances** (à fusionner avant) : `9-api-reclamations`, `11-pages-connexion`, `14-profil-reduit`.
- `make` dans le worktree du lot. Un commit par tâche (automatisé, sinon sur demande) : une ligne, Conventional Commits
  en français, sans numéro d'issue, sans trailer, **jamais de co-auteur IA**. Jamais de commit sur `develop`, `main` ou
  `feature/comptes`, ni `--force`, ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Lectures, écritures et textes de la réclamation · `feature/comptes-13-pages-reclamation`
- [ ] **Tâche 2** Formulaire de réclamation et envoi de la capture
- [ ] **Tâche 3** Suivi des demandes
- [ ] **Tâche 4** QR : confirmation et écran plein écran 33c
- [ ] **Tâche 5** Bandeau « Profil non réclamé »
- [ ] **Tâche 6** Parcours de bout en bout, poids et contrôle visuel
- [ ] **Tâche 7** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher **seulement après tests verts** ; interruption : noter l'étape, les
fichiers touchés et la suite dans `> Reprise :`.

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Le code d'un QR ne passe jamais dans une adresse de l'API (journaux) : `POST /reclamations/qr/apercu { code }`, sans effet, et `POST /reclamations/qr { code }`, qui rattache. Ils remplacent `GET` et `POST /reclamations/qr/{code}`.
- Le paramètre de retour s'appelle `suite`. `garderSuite(chemin)` et `reprendreSuite()` (lot 10) : cookie HttpOnly court, chemin interne validé. `/r/<code>` passe par ce cookie, jamais par l'adresse.
- `next.config.ts` est au lot 10. Attend le lot 14, qui donne `reclamable` à `ProfileHeader` ; ce lot dessine le bandeau.
- Le rendu d'une page ne pose pas de cookie : sur `/r/<code>`, « Se connecter » et « Créer un compte » sont des formulaires. `Referrer-Policy: no-referrer` et `noindex` sur `/r/`.
- Un test de bout en bout qui modifie un compte crée le sien ; il ne touche pas aux comptes de démonstration.

## Fichiers du lot (exclusifs)

- `apps/web/src/app/[langue]/(site)/compte/reclamations/**` [nouveau]
- `apps/web/src/app/[langue]/(site)/joueurs/[slug]/reclamer/**` [nouveau]
- `apps/web/src/app/[langue]/(nu)/r/**` [nouveau]
- `apps/web/src/composants/ProfileHeader/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-profile-header/**`
- `apps/web/e2e/tests/demo/c-profile-header.spec.ts`
- `docs/composants/c-profile-header.md`
- `apps/web/src/composants/ClaimStatus/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-claim-status/**` [nouveau]
- `apps/web/e2e/tests/demo/c-claim-status.spec.ts` [nouveau]
- `docs/composants/c-claim-status.md` [nouveau]
- `apps/web/src/api/reclamations*.ts` [nouveau]
- `apps/web/src/i18n/dictionnaires/reclamation.*` [nouveau]
- `apps/web/src/i18n/dictionnaires/fiche-joueur.*`
- `apps/web/e2e/tests/reclamation.spec.ts` [nouveau]
- `apps/web/poids/reclamation.json` [nouveau]
- `docs/superpowers/plans/comptes/13-pages-reclamation.md` (ce plan : Avancement)

## Fichiers en lecture seule

- `apps/api/**`, fichiers générés, `apps/web/src/api/` hors `reclamations*`
- `apps/web/src/composants/` hors `ProfileHeader/` et `ClaimStatus/` (dont `Form`, `Input`, `Field`, `Qr` : lot 10)
- `apps/web/src/proxy.ts`, `apps/web/src/proxy.test.ts`, `apps/web/src/config/**`, `apps/web/src/styles/**`
- `apps/web/src/app/[langue]/(site)/joueurs/**` hors `[slug]/reclamer/` (lot 14), `(site)/compte/**` hors
  `reclamations/` (lot 12)
- `apps/web/e2e/outils/**`, `docker/**`, `scripts/**`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## Arbitrages à obtenir au lancement

1. **Au-delà de 6 Mo sans JavaScript** : Next rejette le corps avant l'action, qui ne peut donc rien expliquer. De plus
   `serverActions.bodySizeLimit` vaut pour **toutes** les actions. Proposé : ajouter `apps/web/src/proxy.ts` et
   `proxy.test.ts` à ce lot. Sur un `POST`, d'après `content-length` : `/joueurs/<slug>/reclamer` au-delà de 6 Mo →
   303 vers `?erreur=taille` ; toute autre adresse hors `/compte` (photo, lot 12) au-delà de 1 Mo → 413. Sans cet
   arbitrage, l'étape correspondante de la tâche 2 est signalée « PARTIAL », jamais contournée.
2. **QR en bout en bout** : la création est réservée à la 6b. Le lot 6 doit semer des codes de démonstration fixes, à
   usage unique, sur des profils non réclamés distincts : un par largeur (5) et par mode (avec, sans JavaScript), plus
   un expiré.

## À vérifier au lancement

- `src/api/relais.ts` : `relayer<T>(chemin, {methode, corps?, fichier?})`, forme de `Reponse<T>`, `lireSession()`,
  forme de `Session` (lot 10).
- Lecture avec les cookies depuis un composant serveur : le contrat ne décrit `relayer` que dans une action. Attendu du
  lot 10 (`lire<T>`) ; à défaut, `src/api/reclamations.ts` transmet lui-même `Cookie` et `x-forwarded-for`, sans écrire
  de cookie.
- `c-file-field`, `Field` de type `fichier`, `Form` avec fichier : propriétés et refus côté navigateur (lot 10).
- `GET /api/v1/joueurs/{slug}/reclamation` → `{ pseudo, jeux, tournoi: { nom, jour } | null }` (lot 9).
- `POST` du même chemin : champs `identifiant`, `capture`, `temoin`, `message`, `certification` ; réponse avec
  `reference` ; refus d'état (demande ouverte, trois par mois, e-mail non confirmé) : statut et code (lot 9).
- `GET /api/v1/compte/reclamations`, `…/{reference}` ; type `Reclamation` ; `motif` : code ou texte traduit (lot 9).
- `GET`, `POST /api/v1/reclamations/qr/{code}` : le contrat ne donne pas les réponses. Attendu : `GET`
  `{ pseudo, jeux, tournoi, expire_le }`, lisible sans compte, 404 unique pour utilisé, expiré, annulé ; `POST`
  `{ slug, pseudo }`, 409 si les deux profils partagent un tournoi et un jeu (lot 9).
- `FicheJoueur.reclamable: boolean` dans la réponse de l'API, faux pour tout profil réduit ou avec compte (lot 8).
- `GET /r/<code>` atteint Next et non Django : la règle `@lien` du Caddyfile ne doit pas prendre les codes longs de
  `r` (lot 3).
- Retour après connexion : mécanisme des lots 10 et 11 (absent du contrat), voir tâche 4.
- `adresseDisponible('connexion' | 'inscription', …)` : le registre donne `/inscription`, la spec `/creer-un-compte`.
- Jeton CSRF et appels de compte depuis Playwright (lot 7) ; comptes et profils de démonstration (lot 6).

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base, de l'ORM ni de `fetch` (fausse API `node:http`).
  Ne jamais modifier le code de production pour faire passer un test. 100 % du code modifié. Ni `retry` ni attente fixe.
- Composants serveur ; tout parcours marche sans JavaScript. Tokens seulement (aucun token nouveau attendu :
  `$avatar-*`, couleurs de statut), BEM, WCAG 2.1 AA, FR et EN, rien en dur dans un composant client.
- **L'API décide** : les pages ne déduisent ni minorité, ni propriété, ni droit de réclamer.
- Toutes les pages du lot : `noindex`, `force-dynamic`, aucune donnée de compte dans un cache partagé.
- Liens vers une page hors du lot : `adresseDisponible` ; entre pages du lot : `localiser`.

## Points de revue

1. **Code secret** : jamais dans un journal (`console.error` sans le code), un titre, une métadonnée, une adresse de
   retour ni un `Referer` ; aucun `GET` ne le consomme.
2. **Mineurs** : aucun bandeau sur un profil réduit ; un profil masqué ou retenu répond 404, formulaire compris ; le
   pseudo du QR n'apparaît qu'avec un code valable ; « Créé par » n'est jamais repris.
3. QR déjà utilisé, expiré, annulé ou inconnu : même message, sans nom ; double envoi compris.
4. Capture : refus clair avec et sans JavaScript ; la saisie de texte est conservée, jamais le fichier.
5. Demande d'un autre compte : 404, même page qu'une référence inconnue.
6. `?erreur=`, `?rattache=` : valeurs d'une liste fermée, jamais recopiées à l'écran.
7. La fusion est définitive : la confirmation du QR le dit avant le bouton.

Pour toute UI : un test de bout en bout **et** un contrôle visuel à 375, 768, 1024, 1440 et 1920 px, FR et EN.

Critères du § 13 couverts (côté page) : liens de réclamation à usage unique et expirants ; un compte ne lit rien d'un
autre ; réclamation avec et sans QR, avec et sans JavaScript ; captures à 375 et 1440 px ; poids, WCAG, FR et EN.

---

### Tâche 1 : lectures, écritures et textes

**Fichiers :** `src/api/reclamations.ts` et `.test.ts` ; `dictionnaires/reclamation.{fr,en}.ts` et test de parité.

**Interfaces :** consomme `relayer`, types de `schema.d.ts`. Produit, sans `as` :

```ts
type Lecture<T> = { etat: 'ok'; valeur: T } | { etat: 'deconnecte' | 'introuvable' | 'indisponible' };
export async function lireFormulaire(slug: string): Promise<Lecture<ProfilReclame>>;
export async function lireReclamations(langue: Langue): Promise<Lecture<Reclamation[]>>;
export async function lireReclamation(reference: string, langue: Langue): Promise<Lecture<Reclamation>>;
export async function lireQr(code: string): Promise<Lecture<ProfilQr>>;
export async function demander(slug: string, donnees: FormData);   // 'envoyee' | 'refusee' (champs) | 'etat' (code) | 'limite' | 'deconnecte' | 'panne'
export async function rattacher(code: string);                     // 'rattache' | 'invalide' | 'conflit' | 'limite' | 'deconnecte' | 'panne'
```

- [ ] Tests : slug, référence ou code de forme refusée (`..`, `/`) → `introuvable` sans appel ; cookies et adresse du
  visiteur transmis ; 401/403, 404, 422, 429, 500 et délai → état attendu ; panne sur `lireQr` et `rattacher` : la
  sortie de `console.error` **ne contient pas le code**.
- [ ] Textes : titres, introduction, champs, certification (avec la sanction possible), erreurs par champ et par code,
  quatre états, « sous quelques jours » (jamais « 48 h »), messages du QR, bandeau (`fiche-joueur`).
- [ ] Implémenter, tout vert, commit.

---

### Tâche 2 : formulaire `/joueurs/<slug>/reclamer`

**Fichiers :** `(site)/joueurs/[slug]/reclamer/{page.tsx,actions.ts,envoi.ts,Formulaire.tsx,reclamer.scss}` et tests ;
`next.config.ts` et `reclamations-config.test.ts` sous `src/api/` ; `proxy.ts` si l'arbitrage 1 l'accorde.

**Interfaces :** consomme la tâche 1, `lireSession`, `Form`, `Field`, `c-file-field`, `Breadcrumb`. Produit l'adresse
`/joueurs/<slug>/reclamer` et `CAPTURE_MAX = 5 * 1024 * 1024`.

- Déconnecté : explication et liens « Connexion » et « Créer un compte » (`adresseDisponible`), sans appel à l'API de
  réclamation ; aucune redirection forcée.
- 404 de l'API (profil déjà réclamé, retenu, inconnu) : `notFound()`.
- Carte du profil : pseudo, jeux, « Lors de » et date si `tournoi`, sinon rien ; ni « Créé par » ni historique chiffré.
  Fil : Joueurs, pseudo, « Réclamer ce profil ». Deux colonnes dès `lg`, carte compacte à 375 px.
- Champs : identifiant (obligatoire), capture (`accept="image/jpeg,image/png"`, facultative, « JPG ou PNG · 5 Mo max »),
  témoin, message, certification (non pré-cochée, contrairement à la maquette).
- `next.config.ts` : `experimental.serverActions.bodySizeLimit: '6mb'`, avec un commentaire ; les autres clés restent.
- L'action valide le slug, refuse une capture de plus de 5 Mo ou d'un autre type **avant** de relayer (l'API vérifie le
  contenu réel), ignore le fichier vide envoyé par un navigateur, puis `redirect` vers
  `/compte/reclamations/<reference>?envoyee=1`. Sinon `refuser(...)` avec `identifiant`, `temoin`, `message`,
  `certification` conservés et « Choisissez de nouveau la capture ».

- [ ] `page.test.tsx` : les états ci-dessus ; « Créé par » absent ; `noindex` ; FR et EN.
- [ ] `envoi.test.ts` : 5 Mo exactement accepté, 5 Mo + 1 octet refusé sans appel ; GIF refusé ; fichier vide non
  transmis ; multipart reçu par la fausse API ; chaque refus rend la saisie sans le fichier.
- [ ] Test de configuration : `bodySizeLimit === '6mb'` ; `proxyClientMaxBodySize` non abaissé sous cette valeur.
- [ ] Si arbitrage 1, `proxy.test.ts` : 6 Mo + 1 sur `reclamer` → 303 `?erreur=taille` (FR et `/en`) ; 1 Mo + 1 sur
  `/contact` → 413 ; sous les seuils : inchangé. La page traduit `erreur=taille` en erreur du champ capture.
- [ ] Implémenter, tout vert, commit.

---

### Tâche 3 : suivi des demandes

**Fichiers :** `composants/ClaimStatus/{ClaimStatus.tsx,claim-status.scss}` et test, sa démonstration, son test e2e et sa
fiche ; `(site)/compte/reclamations/{page.tsx,[reference]/page.tsx,reclamations.scss}` et tests.

**Interfaces :** consomme la tâche 1, `lireSession`. Produit `ClaimStatus({ reclamation, langue })`, les adresses
`/compte/reclamations` et `/compte/reclamations/<référence>`, que le lot 12 peut lier.

- `ClaimStatus` : liste ordonnée des trois étapes (envoyée, en examen, rattaché ou refusée) avec `aria-current="step"`,
  dates à l'heure du Bénin, encadré par état. Chaque étape se lit en texte ; la couleur ne porte rien seule
  (`Timeline` ne convient pas : frise de mois).
- Acceptée : « Voir mon profil ». Refusée : motif traduit, sans identifiant enregistré, et « Nouvelle demande » vers
  `reclamer` du même profil. Profil fondu : l'ancienne adresse redirige, le lien reste bon.
- Liste : une ligne par demande (pseudo, état, date) ; vide : phrase et lien vers l'annuaire. `?rattache=1` : « Le
  profil est rattaché à votre compte. », sans pseudo.
- Déconnecté : invitation à se connecter. Référence inconnue ou d'un autre compte : `notFound()`.

- [ ] Tests : les quatre états (étape courante, textes, liens) ; refus sans motif connu → texte générique ; liste vide ;
  404 ; `noindex` ; `?envoyee=1` annonce « Demande reçue » en `role="status"`, sans promesse de délai.
- [ ] Démonstration des quatre états, motif long ; axe et zones tactiles.
- [ ] Implémenter, tout vert, commit.

---

### Tâche 4 : QR, confirmation et écran 33c

**Fichiers :** `(nu)/r/[code]/{page.tsx,actions.ts,r.scss}`, `(nu)/r/[code]/ecran/{page.tsx,ecran.scss}` et tests. Le
segment s'appelle `[code]` partout sous `r/` (Next refuse deux noms au même niveau).

**Interfaces :** consomme la tâche 1, `lireSession`, `Qr`, `adresseSite()`. Produit `/r/<code>` (joueur qui scanne) et
`/r/<code>/ecran` (33c, que la 6b ouvrira après `creer_qr`).

- `generateMetadata` des deux pages : titre générique sans pseudo, `robots` `noindex, nofollow`,
  `referrer: 'origin'` (le chemin ne sort jamais ; `no-referrer` enverrait `Origin: null` et casserait l'action).
- `/r/<code>` : pseudo en très grand, jeux, tournoi. Connecté : « Rattacher à mon compte » (formulaire `POST`), et, si
  `session.pseudo`, la phrase « Votre profil <pseudo> sera fondu dans celui-ci. C'est définitif. ». Déconnecté : liens
  de connexion et de création, avec « Une fois connecté, scannez de nouveau le code ou rouvrez le lien » (la
  confirmation d'e-mail fait perdre le retour). Si les lots 10 et 11 offrent un retour par cookie, l'employer ;
  **jamais** `?suite=/r/<code>`.
- Succès : `redirect` vers `/compte/reclamations?rattache=1` (sinon la page relirait un code consommé). Invalide : le
  message unique et un lien « Mes réclamations », statut 200, aucun nom. Conflit : « Ces deux profils figurent dans un
  même tournoi ; la modération est prévenue. ».
- `ecran` : sur le modèle de `qr/plein-ecran.tsx` (styles `p-qr` repris par `@use`, sans modifier le fichier) :
  « Réclamation de profil », pseudo, jeux et tournoi, QR de `adresseSite() + '/r/' + code` (320 px), « Scannez pour
  récupérer votre profil », adresse en clair sur plusieurs lignes, « Lien personnel · valable 48 h », sigle, fermeture
  vers l'accueil. Le QR encode l'adresse française quelle que soit la langue.

- [ ] Tests : déconnecté (aucun formulaire) ; connecté avec et sans profil ; les quatre invalidités donnent un HTML
  identique ; indisponible : message et « Réessayer » ; métadonnées sans pseudo ni code hors `alternates` (absent) ; un
  rendu n'émet que des `GET` ; `actions` : succès redirige, second envoi → invalide.
- [ ] Implémenter, tout vert, commit.

---

### Tâche 5 : bandeau « Profil non réclamé »

**Fichiers :** `composants/ProfileHeader/*`, démonstration `c-profile-header`, son test e2e, sa fiche, `fiche-joueur.*`.

**Interfaces :** `joueur: FicheJoueur & { reclamable?: boolean }` : la valeur arrive avec la fiche, sans toucher
`api/fiche-joueur.ts` (lot 14) ni la page, et sans casser les objets écrits à la main. Signature sinon inchangée.

- Si `reclamable === true` : « Profil non réclamé » et lien « C'est vous ? Réclamez ce profil » vers `reclamer`
  (`localiser`), sous les détails, zone tactile de 44 px. Sinon aucun nœud.

- [ ] Tests : `true` ; `false` et absent : rien ; EN ; profil minimal réduit sans `reclamable` : rien ; preuve de type
  que `reclamable` existe dans le composant `FicheJoueur` de `schema.d.ts`.
- [ ] Cas de démonstration « Non réclamé » (et textes longs) ; fiche mise à jour.
- [ ] Implémenter, tout vert, commit.

---

### Tâche 6 : bout en bout, poids, contrôle visuel

**Fichiers :** `e2e/tests/reclamation.spec.ts`, `poids/reclamation.json`.

- Chaque test crée son compte par l'API (création, jeton lu dans Mailpit avec `tag:lot-<lot>`, connexion), sans
  dépendre des pages des lots 11 et 12 ; adresse IP fictive et `site-direct` comme `contact.spec.ts` : la limite de
  trois par mois et la demande unique interdisent un compte partagé.
- Avec et sans JavaScript : bandeau → formulaire → envoi avec une capture PNG d'environ 3 Mo (au-delà de 1 Mo, fabriquée
  dans le test) → suivi « envoyée » → liste.
- Capture de 5,5 Mo : message clair, texte conservé ; 7 Mo (arbitrage 1) : message clair, avec et sans JavaScript.
- QR (arbitrage 2) : écran 33c (QR décodé avec `zxing-wasm` = `/r/<code>`), déconnecté, confirmation, réouverture →
  message unique ; code expiré → même message.
- Un second compte sur la référence du premier : 404. Profils de démonstration mineurs avec accord : aucun bandeau ;
  sans accord ou masqué : `reclamer` répond 404. Aucun `Referer` portant le code parmi les requêtes de la page.
- `poids/reclamation.json` : `{ "chemin": "/joueurs/<profil non réclamé>/reclamer", "type": "standard" }`, sans 401.

- [ ] `make e2e-fixtures`, puis `make e2e ARGS="tests/reclamation.spec.ts"` ; démonstrations et `tests/joueur.spec.ts`
  (non modifié) verts.
- [ ] `make poids` vert ; captures à 375, 768, 1024, 1440 et 1920 px, FR et EN, comparées à 33a, 33b, 33c (écarts voulus
  du § 4 et du § 8) ; accessibilité et clavier.
- [ ] Commit.

---

### Tâche 7 : vérification du lot

**Fichiers :** aucun nouveau (corrections dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src/api apps/web/src/composants/ProfileHeader apps/web/src/composants/ClaimStatus
  apps/web/src/app apps/web/src/i18n apps/web/src/proxy.test.ts"`.
- [ ] `make coverage-diff BASE=feature/comptes` : 100 % du code modifié.
- [ ] `make check-generated` ; `make migrations-check` : sans objet.
- [ ] e2e du lot, avec le jeton e2e du superviseur.
- [ ] Périmètre : `make devteam-perimetre LOT=13-pages-reclamation
  PLAN=docs/superpowers/plans/comptes/13-pages-reclamation.md BASE=origin/feature/comptes` ; attendu « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
