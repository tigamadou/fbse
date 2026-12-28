# Lot 10 — Formulaires de compte, relais et coin du compte — Plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche, tests d'abord.

**Objectif** : les briques communes aux lots 11 à 13 : relais vers l'API avec les cookies, lecture de session,
`c-auth-card`, `c-password-field`, `c-date-field`, `c-file-field`, `c-pseudo-field`, `c-provider-buttons`,
`c-account-corner`, leurs textes FR / EN et les tokens de toute la mission. L'en-tête n'affiche rien de neuf avant le
lot 16.

**Architecture** : `Field`, `Button`, `ResumeErreurs`, `Blocage`, `useEnvoi` et `Form` sont réemployés ; les nouveaux
champs **enveloppent** `Field` sans le modifier. Le relais généralise `api/contact.ts` + `contact/relayer.ts` aux cookies
et au CSRF. Les pages publiques ne lisent aucun cookie côté serveur : seul `AccountCorner`, dans le navigateur, demande la
session.

**Spec** : `docs/superpowers/specs/2026-12-28-5a-comptes.md`, § 4 à 7, 10 et 16 (« Organisation du travail » ; elle fait
autorité). Mission `comptes`, lot 10-formulaires, sur 16. Maquettes : écrans 31 à 33
(`design/screens/L5-compte-inscription/Compte.jpg`). Critères du § 13 préparés : parcours « avec et sans JavaScript »,
« aucune donnée de compte dans un cache partagé », captures, FR / EN, `make poids`, WCAG 2.1 AA, couverture 100 %.

## Exécution

- **Mission** : `comptes` · **Issue** : à compléter au lancement
- **Branche** : `feature/comptes-10-formulaires` · **Base** : `feature/comptes` · **Profil** : complet
- **Dépendances** (à fusionner avant) : aucune.
- `make` dans le worktree du lot. Un commit par tâche, Conventional Commits en français, une ligne, sans numéro d'issue ni
  trailer, **aucune mention d'IA** ; jamais sur `develop` / `main`, ni `--force`, ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Tokens de la mission
- [ ] **Tâche 2** Relais vers l'API et lecture de session
- [ ] **Tâche 3** `Form` : limite, champ piège, réponse de l'API vers l'état
- [ ] **Tâche 4** `c-auth-card` et `c-provider-buttons`
- [ ] **Tâche 5** `c-password-field`, `c-date-field`, `c-file-field`
- [ ] **Tâche 6** `c-pseudo-field`
- [ ] **Tâche 7** `c-account-corner`, branché éteint dans l'en-tête
- [ ] **Tâche 8** Limite d’envoi et `Referrer-Policy`
- [ ] **Tâche 9** Vérification du lot

> Reprise : (vide)

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Les cookies s'appellent `sessionid` et `csrftoken` en local, avec le préfixe `__Host-` ailleurs : `relayer` accepte les deux.
- Reçoit `next.config.ts`, `proxy.ts` et `proxy-corps.test.ts` : 6 Mo pour la réclamation et `/compte`, 1 Mo ailleurs.
- Un `GET` par `relayer` sert aux pages privées et ne pose aucun cookie. Une seule lecture de session par page. Le paramètre de retour s'appelle `suite`. `garderSuite(chemin)` et `reprendreSuite()` (lot 10) : cookie HttpOnly court, chemin interne validé. `/r/<code>` passe par ce cookie, jamais par l'adresse.
- Les liens de l'en-tête sont lus dans `PAGES`, qui change au lot 16.

## Fichiers du lot (exclusifs)

- `apps/web/src/composants/Form*/**`
- `apps/web/src/composants/SiteHeader*/**`
- `apps/web/src/composants/AuthCard/**`
- `apps/web/src/composants/ProviderButtons/**`
- `apps/web/src/composants/PasswordField/**`
- `apps/web/src/composants/DateField/**`
- `apps/web/src/composants/FileField/**`
- `apps/web/src/composants/PseudoField/**`
- `apps/web/src/composants/AccountCorner/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-form/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-site-header/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-auth-card/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-provider-buttons/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-password-field/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-date-field/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-file-field/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-pseudo-field/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-account-corner/**`
- `apps/web/e2e/tests/demo/c-form.spec.ts`
- `apps/web/e2e/tests/demo/c-site-header.spec.ts`
- `apps/web/e2e/tests/demo/c-auth-card.spec.ts`
- `apps/web/e2e/tests/demo/c-provider-buttons.spec.ts`
- `apps/web/e2e/tests/demo/c-password-field.spec.ts`
- `apps/web/e2e/tests/demo/c-date-field.spec.ts`
- `apps/web/e2e/tests/demo/c-file-field.spec.ts`
- `apps/web/e2e/tests/demo/c-pseudo-field.spec.ts`
- `apps/web/e2e/tests/demo/c-account-corner.spec.ts`
- `docs/composants/c-form.md`
- `docs/composants/c-site-header.md`
- `docs/composants/c-auth-card.md`
- `docs/composants/c-provider-buttons.md`
- `docs/composants/c-password-field.md`
- `docs/composants/c-date-field.md`
- `docs/composants/c-file-field.md`
- `docs/composants/c-pseudo-field.md`
- `docs/composants/c-account-corner.md`
- `apps/web/next.config.ts`
- `apps/web/src/proxy.ts`
- `apps/web/src/proxy-corps.test.ts`
- `apps/web/src/api/session*.ts`
- `apps/web/src/api/relais*.ts`
- `apps/web/src/i18n/dictionnaires/compte.*`
- `apps/web/src/i18n/dictionnaires/connexion.*`
- `apps/web/src/i18n/dictionnaires/entete.*`
- `apps/web/src/styles/**`
- `docs/superpowers/plans/comptes/10-formulaires.md` (ce plan : Avancement)

## Fichiers en lecture seule

`apps/web/src/composants/{Field,Button,Demo,ContactForm}/**`, `apps/web/src/app/[langue]/(site)/contact/**`,
`apps/web/src/api/{client,contact}.ts`, `apps/web/src/config/navigation.ts`, `apps/web/src/proxy.test.ts` (lots 7 à 9),
`scripts/**`, `docker/Caddyfile`. Besoin d'y toucher → **s'arrêter et le signaler**.

## Contraintes globales

Test d'abord, vu en échec ; aucun mock de la base ni de l'ORM (ici : fausse API HTTP, `next/headers` seul simulé) ; pas de
code de production modifié pour faire passer un test ; 100 % du code modifié couvert ; ni `retry` ni attente fixe ; tout
par `make`. Tokens seuls, BEM, mobile d'abord. Composants serveur par défaut ; aucun texte en dur dans un composant client
(propriétés tirées côté serveur par `textes<Composant>(langue)`, modèle `ContactForm/textes.ts`) ; utilisable sans
JavaScript. **Aucun mot de passe, fichier, jeton, e-mail ni cookie** dans un journal, un état renvoyé ou le HTML.

## Points de revue

1. `Set-Cookie` **multiples** (deux à la connexion) : `headers.getSetCookie()`, jamais `get('set-cookie')` ; suppression et
   attributs (`HttpOnly`, `Secure`, `SameSite`, `Path`) conservés.
2. CSRF : sans JavaScript, un visiteur neuf n'a pas de `csrftoken`, le relais l'obtient lui-même. La protection contre un
   site tiers repose alors sur le contrôle d'origine des actions de Next et `SameSite=Lax` : ne rien ajouter à
   `serverActions.allowedOrigins` ; ne pas transmettre `Origin` ni `Referer` à l'API.
3. `X-Forwarded-For` recopié sur **toute** demande, sinon les limites par IP frappent tout le site à la fois.
4. Liens secrets : chemin journalisé tronqué à deux segments ; `chemin` avec `..` refusé ; l'appelant encode les jetons.
5. Aucun import de `next/headers` atteignable depuis `SiteHeader` ; poids des pages publiques inchangé.
6. Blocs masqués de `DateField` désactivés (non envoyés) ; sans JavaScript, rien n'est masqué ni désactivé. L'âge calculé
   dans le navigateur n'est qu'une aide, à la date du Bénin donnée par le serveur.

Chaque démonstration : e2e, axe, zones tactiles (`e2e/outils/`), FR et EN, contrôle visuel à 375, 768, 1024, 1440 et
1920 px.

---

### Tâche 1 : tokens de la mission

Les lots suivants n’en ajouteront plus (page du lot 5 comprise).

**Fichiers :** `styles/abstracts/_tokens.scss` ; test `styles/tokens.test.ts` (chemins sous `apps/web/src/`, ici et après).

**Produit :** `$auth-card-width: 420px` (31a) ; `$auth-card-width-wide: 480px` (32a) ; `$form-width: 640px` ;
`$claim-aside-width: 400px` ; `$claim-banner-height: 72px` ; `$claim-avatar-size: 72px` ; `$dropzone-height: 120px` ;
`$account-corner-width: 220px` ; dans `$type-scale`, `'pseudo-qr'` 44 / 44 px, `lh: 1` (33c). Le reste existe
(`$radius-card`, `$color-surface-alt`, `$control-lg` : boutons à 48 et non 52, `$qr-size-fullscreen`, `$avatar-xs`,
`$reading-width`).

- [ ] Lignes dans les tables de `tokens.test.ts`, vues en échec ; tokens ; commit `feat(web): ajoute les tokens des comptes`.

---

### Tâche 2 : relais vers l'API et lecture de session

**Fichiers :** créer `api/{relais,relais-cookies,session,session-suite}.ts` et leurs tests.

**Interfaces :** consomme `API_URL`, `headers()` / `cookies()`. `chemin` commence par `/`, préfixé par `/api/v1` ; `fetch`
direct (routes absentes du schéma).

```ts
export type Reponse<T> =
  | { etat: 'ok'; statut: number; donnees: T | null }           // 2xx ; 204 → null
  | { etat: 'refuse'; champs: Record<string, string[]> }        // 422
  | { etat: 'limite' } | { etat: 'interdit' }                   // 429 ; 401 et 403
  | { etat: 'introuvable' } | { etat: 'trop-gros' }             // 404 ; 413
  | { etat: 'indisponible' };                                   // tout le reste, délai, API muette
export async function relayer<T>(chemin: string,
  options: { methode: string; corps?: unknown; fichier?: FormData }): Promise<Reponse<T>>;
export function lireSetCookie(entete: string): { nom: string; valeur: string; options: OptionsCookie };
export type Session = { connecte: false }
  | { connecte: true; pseudo: string | null; langue: Langue; cgu_a_accepter: boolean };
export async function lireSession(): Promise<Session>;
export async function lireServices(): Promise<{ google: boolean; discord: boolean }>;
```

- Vers l'API : `Cookie` recomposé depuis `cookies().getAll()` (voit les cookies posés plus tôt dans l'action),
  `X-Forwarded-For` et `User-Agent` recopiés, `cache: 'no-store'`, `redirect: 'manual'` ; délai 10 s, 30 s avec `fichier`.
- `corps` → JSON ; `fichier` → `FormData` sans `Content-Type` posé à la main ; les deux ensemble : erreur.
- Hors `GET` : `X-CSRFToken` = cookie `csrftoken` ; absent, d'abord `GET /compte/session` et ses cookies appliqués ;
  toujours absent → `indisponible`, rien n'est posté.
- `GET` **n'écrit jamais de cookie** : `relayer` sert ainsi aux composants serveur des pages privées (lot 12). Les autres
  méthodes reposent chaque `Set-Cookie` par `cookies().set`, quel que soit le statut (cookie d'âge d'un 422).
- `lireSession` : sans cookie `sessionid`, `{ connecte: false }` sans appel ; API en panne : **lève** (ne pas renvoyer un
  connecté vers la connexion). `lireServices` en panne : deux `false`.
- Journal : `METHODE /segment1/segment2 : statut N`, ou nom et code de l'erreur (modèle `indisponible` de `contact.ts`).

Retour après connexion (`api/session-suite.ts`, employé par les lots 11 et 13) :

```ts
export const PARAMETRE_SUITE = 'suite';
export function cheminInterne(valeur: string | null | undefined): string | null;
export async function garderSuite(chemin: string): Promise<void>;   // action ou route seulement
export async function reprendreSuite(): Promise<string | null>;     // lit et efface ; action ou route seulement
```

- Cookie `fbse_suite` : `HttpOnly`, `SameSite=Lax`, `Path=/`, `Secure` hors local, une heure. Jamais transmis à l'API
  par le relais (il peut porter un code secret).
- `cheminInterne`, à l'écriture **et** à la lecture : commence par une seule `/`, sans `\` ni caractère de contrôle ; résolu
  contre une origine factice, il y reste et le résultat normalisé ne commence pas par `//` ; refuse `/api/`, `/_next/`,
  `/media/` et `/connexion` (avec ou sans `/en`).
- Une adresse ordinaire passe par `?suite=` ; une page à code secret (`/r/<code>`) par le cookie, **jamais** par l'adresse.
  Un rendu de page ne pose pas de cookie : ses liens vers la connexion sont des formulaires à action (sans JavaScript aussi).
- Tests : `//hote`, `/\hote`, `/.//hote`, `https://hote`, `javascript:`, tabulation, `/api/x`, `/en/connexion` → `null` ;
  `/r/abc` gardé puis repris une seule fois ; cookie falsifié ignoré ; « le relais ne transmet pas `fbse_suite` ».

- [ ] Tests, vus en échec : « recopie cookies, X-Forwarded-For et User-Agent, sans Origin ni Referer » ; « rend chaque
  Set-Cookie avec ses attributs » (deux, dont un `Expires` à virgule) ; « un cookie vidé est supprimé » ; « une valeur
  avec `:` revient intacte » ; « sans csrftoken, le demande puis poste avec l'en-tête » ; « sans jeton, ne poste pas » ;
  « un GET ne touche à aucun cookie » ; « un fichier part en multipart, nom et octets » ; `test.each` des statuts ; « le
  journal ne contient ni jeton, ni saisie, ni cookie » ; `lireSession` : sans cookie, connecté, 500 (rejet).
- [ ] Implémenter ; vert ; commit `feat(web): relaie les actions de compte vers l'API`.

---

### Tâche 3 : `Form`, limite, champ piège, réponse vers l'état

**Fichiers :** modifier `composants/Form/{etat.ts,Form.tsx,form.scss}`, démonstration, fiche et e2e `c-form` ; créer
`composants/Form/Piege.tsx`, `api/relais-formulaire.ts` ; tests à côté.

- `EtatFormulaire` gagne `blocage?: 'panne' | 'limite' | null` (compatible avec `EtatContact`).
- `Form.textes` gagne `titreLimite?`, `limite?` ; `'limite'` montre `Blocage`, saisie gardée ; `'panne'` se traite comme
  `etat.panne`, y compris rendu par le serveur.
- `Piege({ libelle })` : champ `site_web` hors écran et hors clavier, `aria-hidden` (repris du contact, non modifié).
- `etatDepuisReponse(precedent, reponse, { champs, messages, valeurs, champFichier? }): EtatFormulaire` : `ok` →
  `accepter` ; `refuse` → une erreur par champ connu, ordre de `champs`, premier code traduit (`messages` =
  `{ champs, defaut }`, comme `contact.erreurs`) ; aucun champ connu → `panne` ; `limite` → `limite` ; `trop-gros` →
  `trop_long` sur `champFichier` ; `interdit`, `introuvable`, `indisponible` → `panne`. `valeurs` = liste blanche de
  l'appelant, jamais de mot de passe.

- [ ] Tests, vus en échec : « une limite s'annonce et reçoit le focus », « sans JavaScript, le blocage est dans le HTML »,
  un cas par `etat`, « aucun mot de passe rendu » ; e2e « limite » avec et sans JavaScript.
- [ ] Implémenter ; les tests de `ContactForm` restent verts ; commit.

---

### Tâche 4 : `c-auth-card` et `c-provider-buttons`

**Fichiers :** créer `composants/{AuthCard,ProviderButtons}/**`, `i18n/dictionnaires/connexion.{fr,en}.ts` et son test,
démonstrations, fiches, e2e.

- `AuthCard({ langue, titre, large?, pied?, children })` (serveur) : sigle « FBSE » vers l'accueil, `<h1>`, contenu ; sans
  bordure à 375 px (31b), carte centrée sur `$color-surface-alt` dès `md` ; `pied` sous la carte. Pas de `<main>`.
- `ProviderButtons({ services, textes })` (serveur) : séparateur « ou » puis un **lien** par service actif vers
  `/api/v1/compte/services/{google|discord}/aller`, pastille `aria-hidden`. Aucun service : `null`, séparateur compris.

- [ ] Tests (« un seul h1 », « aucun service : rien », « un service : un lien »), vus en échec ; implémenter ; e2e (clavier,
  sans JavaScript) ; commit.

---

### Tâche 5 : `c-password-field`, `c-date-field`, `c-file-field`

**Fichiers :** créer les trois dossiers de composant (client), démonstrations, fiches, e2e ; compléter `connexion.{fr,en}`
et créer `compte.{fr,en}` (fichier). Tous reçoivent `nom`, `libelle`, `textes`, `erreur?` et passent par `Field`
(identifiant `champ-<nom>`, visé par le résumé des erreurs).

- `PasswordField({ …, autoComplete: 'current-password' | 'new-password', jauge?, aide? })` : bouton « Afficher / Masquer »
  (`aria-pressed`) après hydratation seulement. Jauge : quatre barres `aria-hidden` et un mot, selon longueur et variété ;
  simple aide, annoncée (`aria-live="polite"`) quand le mot change. Aucune propriété `valeur`.
- `DateField({ …, valeur?, aujourdHui: string, seuil?: number /* 18 */, mineur?, majeur?: ReactNode })` : `Field` `date`,
  `autoComplete="bday"`. Hydraté et date complète : âge < `seuil` → `mineur` visible, `majeur` masqué ; sinon l'inverse
  (`<fieldset>` `hidden` + `disabled`). Date vide ou sans JavaScript : les deux (le lot 11 dit à qui ils s'adressent).
  Né un 29 février : anniversaire le 1er mars les années communes. Calcul sur `AAAA-MM-JJ`, sans heure locale.
- `FileField({ …, accept: string, tailleMax: number, aide? })` : fichier trop lourd au choix → champ vidé et message
  `role="alert"` relié par `aria-describedby`, **avant tout envoi** (§ 4). Sans JavaScript : l'aide dit la limite, le
  serveur refuse. Cadre en tirets (`$dropzone-height`) autour du champ natif, sans glisser-déposer écrit à la main.

- [ ] Tests, vus en échec : « repasse en password » ; « sans hydratation, aucun bouton » ; 18 ans la veille et le jour même ;
  `2008-02-29` au `2026-02-28` et au `2026-03-01` ; « bloc masqué désactivé » ; « rendu serveur : les deux blocs » ;
  « `tailleMax` accepté, `tailleMax + 1` refusé et champ vidé ».
- [ ] Implémenter ; e2e avec et sans JavaScript ; commit.

---

### Tâche 6 : `c-pseudo-field`

**Fichiers :** créer `composants/PseudoField/{PseudoField.tsx,verifier.ts,textes.ts,pseudo-field.scss}`, tests,
démonstration, fiche, e2e ; compléter `connexion.{fr,en}`.

`PseudoField({ nom, libelle, textes, langue, valeur?, erreur? })`. Sans JavaScript : champ texte (`autoComplete="username"`,
`maxLength={20}`, aide « 3 à 20 caractères… »). Dès 3 caractères, `GET /api/v1/compte/pseudo?valeur=` (encodé) : **au plus
une demande par 500 ms**, la dernière saisie toujours vérifiée, la précédente abandonnée (`AbortController`). Zone
`role="status"` toujours présente : « Disponible » (coche et texte), « Pseudo indisponible », ou ce dernier avec le lien
« C'est vous ? Réclamez ce profil » vers `localiser(langue, '/joueurs/<joueur>/reclamer')`. 429, panne ou réponse
inattendue : rien, et rien de bloqué. L'`erreur` du serveur efface l'état tant que la saisie ne change pas.

- [ ] Tests à faux minuteurs, vus en échec : « cinq frappes en 400 ms : une demande » ; « sous 3 caractères : aucune » ;
  « réponse dans le désordre ignorée » ; les trois états ; « 429 : silence » ; lien préfixé `/en`.
- [ ] Implémenter ; e2e avec `page.route` ; commit.

---

### Tâche 7 : `c-account-corner`, branché éteint dans l'en-tête

**Fichiers :** créer `composants/AccountCorner/{AccountCorner.tsx,deconnexion.ts,textes.ts,account-corner.scss}`,
`api/session-navigateur.ts`, `i18n/dictionnaires/entete.{fr,en}.ts`, démonstration, fiche, e2e ; modifier
`composants/SiteHeader/{SiteHeader.tsx,site-header.scss}`, sa fiche, `SiteHeader.test.tsx`, e2e `c-site-header`.

- `AccountCorner({ langue, textes: TextesCompte, pages = PAGES })`, `TextesCompte = { monCompte, connexion, inscription, deconnexion }`,
  `textesCompte(langue)`. Les trois adresses viennent de `pages.{compte,connexion,inscription}.chemin`, jamais écrites en dur
  (`PAGES.inscription` devient `/creer-un-compte` au lot 16) ; `SiteHeader` transmet ses `pages`.
- `lireSessionNavigateur(): Promise<Session | null>` (`import type` de `Session`) ; `null` hors 200 bien formé. Les deux
  instances (barre, menu) partagent la demande en cours, oubliée dès qu'elle aboutit ; relue quand `usePathname()` change.
- `deconnecter(langue)` (`'use server'`) : `relayer('/compte/deconnexion', POST)` puis redirection vers l'accueil.

États : serveur, sans JavaScript, attente, échec → un lien « Mon compte » (qui mène à la connexion s’il le
faut, lot 12) ; visiteur → « Connexion » et « Créer un compte », styles actuels ;
connecté → lien au pseudo (« Mon compte » si `null`) et formulaire « Se déconnecter ». Largeur réservée dès `nav` ; pseudo
long coupé, nom complet accessible.

En-tête : `AccountCorner` remplace les deux liens statiques **seulement si** `parChemin(pages, '/compte')` (barre et menu).
Le registre réel dit `compte` indisponible : HTML identique à aujourd'hui ; le lot 16 n'a qu'à l'allumer.

- [ ] Tests, vus en échec : « le rendu serveur ne montre que Mon compte » ; les trois états ; « deux instances, une
  demande » ; « registre réel : ni Mon compte, ni connexion, ni inscription » ; « les adresses suivent la configuration » ; « registre complet : Mon compte préfixé
  `/en` » (remplace l'assertion sur `/en/connexion` et `/en/inscription`) ; « déconnexion en échec : reste sur la page ».
- [ ] Implémenter ; e2e (`page.route` : deux états ; sans JavaScript ; menu à 375 px ; aucun saut à 1440 px) ; `make poids`
  vert. Si le JavaScript des pages publiques grossit alors que le coin est éteint, retirer le branchement et le signaler
  pour le lot 16 ; commit.

---

### Tâche 8 : limite d'envoi et `Referrer-Policy`

**Fichiers :** modifier `apps/web/next.config.ts`, `proxy.ts`, `i18n/dictionnaires/entete.{fr,en}.ts` ; créer
`proxy-corps.test.ts` (`proxy.test.ts` reste intact et vert).

- `next.config.ts` : `experimental.serverActions.bodySizeLimit: '6mb'`, commenté ; les autres clés restent ;
  `proxyClientMaxBodySize` non abaissé. Le proxy resserre cette limite globale.
- Proxy, après la redirection `/fr`, sur un `POST`, d'après `content-length`, chemin sans préfixe de langue :
  - `/joueurs/<slug>/reclamer`, `/compte` et `/compte/…` : au-delà de 6 × 1024 × 1024, **303** vers la même adresse (langue
    gardée) avec `?erreur=taille` seul ; les lots 12 et 13 en font une erreur du champ fichier ;
  - partout ailleurs : au-delà de 1024 × 1024, **413** avec une page HTML sans style ni script (`lang`, titre, phrase,
    lien de retour vers le chemin demandé), textes FR / EN du dictionnaire `entete`.
- Sans `content-length` : la demande passe, bornée par les 6 Mo de Next. Avec JavaScript, `FileField` arrête le fichier
  avant l'envoi ; un 413 forgé tombe dans l'état de panne de `useEnvoi`.
- `Referrer-Policy: strict-origin` sur la réponse de `/confirmer/*` et `/mot-de-passe/*`, avec ou sans `/en`, quelle que soit
  la méthode (pas sur `/mot-de-passe-oublie`).

- [ ] Tests, vus en échec : `bodySizeLimit === '6mb'` ; chaque seuil exact passe et seuil + 1 est refusé, FR et `/en` ;
  « `/compte-x` et `/joueurs/a/reclamer/x` sont limités à 1 Mo » ; « un GET n'est pas limité » ; 303 sans ancienne requête ;
  413 en anglais sous `/en` ; en-tête présent sur les quatre formes, absent de `/mot-de-passe-oublie` et `/contact`.
- [ ] Implémenter ; `proxy.test.ts` vert ; commit `feat(web): borne les envois et protège les liens secrets`.

---

### Tâche 9 : vérification du lot

- [ ] `make lint`, `make typecheck` ; `make test-cible T="apps/web/src"` ; `make coverage-diff BASE=feature/comptes` (100 %).
- [ ] `make check-generated` ; `make migrations-check` : sans objet.
- [ ] `make e2e-fixtures`, `make e2e` (jeton e2e du superviseur), `make poids` ; démonstrations comparées aux écrans 31, 32.
- [ ] `make devteam-perimetre LOT=10-formulaires PLAN=docs/superpowers/plans/comptes/10-formulaires.md
  BASE=origin/feature/comptes` : « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, commits, commandes et résultats, exports finals pour les lots 11 à 13.

## À vérifier au lancement

- Lot 7 : `GET /api/v1/compte/session` répond 200 toujours, forme de `Session`.
- Lot 7 : ce même GET **pose le cookie `csrftoken`** (`ensure_csrf_cookie`).
- Lot 7 : écritures anonymes réellement protégées par CSRF (DRF ne le fait que pour un connecté).
- Lot 1 : noms des cookies `sessionid` et `csrftoken`.
- Lot 7 : refus en **422** `{ champs: Record<string, string[]> }` (le contact répond 400) ; 429 au-delà des limites.
- Lot 7 : `GET /api/v1/compte/pseudo?valeur=` → `{ etat, joueur }`, `joueur` = slug.
- Lot 7 : `GET /api/v1/compte/services`, `/services/{service}/aller` ; `POST /api/v1/compte/deconnexion`.

## Arbitrages reçus

(aucun)
