# Page Contact — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : livrer `/contact` (formulaire, coordonnées, QR de la page, questions fréquentes), avec et sans
JavaScript, sans jamais perdre la saisie ni annoncer un faux succès.

**Architecture** : page serveur qui lit `GET /api/v1/contact` ; composant client `c-contact-form` qui reçoit une action
serveur en propriété ; l'action relaie vers `POST /api/v1/contact/messages`, où Django valide seul ; `c-accordion` en
`<details>` sans script ; QR téléchargeable par la route `/contact/qr.svg`.

**Stack** : Next.js 16, React 19, SCSS natif, openapi-fetch, Vitest, Playwright.

**Spec** : `docs/superpowers/specs/2026-12-24-2b-federation.md` (§ 4, 10, 11, 13, 16 ; elle fait autorité). Plan de la
mission `federation`, lot `14-contact` sur 15.

## Exécution

- **Mission** : `federation` · **Issue** : à créer
- **Branche** : `feature/federation-14-contact` · **Base** : `feature/federation` · **Profil** : complet
- **Dépendances** : `2-outils-web` et `7-contact-api` (donc `1-courriel-api`) fusionnés dans la base avant de démarrer.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne, au format
  Conventional Commits en français, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon,
  aucun commit sans demande explicite. Jamais de commit sur `develop` ni sur une branche protégée, jamais de `--force`
  ni de `--no-verify`.

### Préalables à contrôler avant la tâche 1 (manquant : s'arrêter et le signaler dans l'issue)

1. `SITE.courrielSecours` dans `apps/web/src/config/site.ts` (lot 2).
2. `/contact` déclaré dans `apps/web/src/fiches/registre.ts`, et `proxy.ts` ne réécrit jamais un POST (lot 2).
3. Tokens `$contact-aside-width: 440px`, `$aside-title-width: 320px`, `$faq-width: 820px` (lot 2).
4. Les routes `contact`, `contact/messages` et `etats/contact` dans `apps/web/src/api/schema.d.ts`, corps du POST typé
   (lot 7).
5. Service `e2e` de `compose.apps.yml` : `networks: [default, infra]` et `AGENT_LOT: ${AGENT_LOT:-}` (nécessaire pour
   lire Mailpit depuis les tests navigateur ; fichier du lot 1, jamais modifié ici).

## Avancement

Statut : ✅ terminé · Prochaine tâche : aucune (suite e2e complète jouée par la CI de la PR)

- [x] **Tâche 1** `c-accordion` · `feature/federation-14-contact`
- [x] **Tâche 2** Lecture et envoi vers l'API
- [x] **Tâche 3** Relais du formulaire et dictionnaires
- [x] **Tâche 4** `c-contact-form` et sa démonstration (panne comprise)
- [x] **Tâche 5** Page `/contact`, QR téléchargeable, poids
- [x] **Tâche 6** Tests navigateur de la page (e-mails, limite, sans JavaScript)
- [x] **Tâche 7** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours
de tâche : noter ici l'étape en cours, les fichiers touchés et la prochaine étape.

## Fichiers du lot (exclusifs)

- `apps/web/src/app/[langue]/(site)/contact/**` [nouveau]
- `apps/web/src/app/contact/**` [nouveau]
- `apps/web/src/api/contact*.ts` [nouveau]
- `apps/web/src/i18n/dictionnaires/contact.*` [nouveau]
- `apps/web/src/composants/ContactForm/**` [nouveau]
- `apps/web/src/composants/Accordion/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-contact-form/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-accordion/**` [nouveau]
- `apps/web/e2e/tests/contact.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-contact-form.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-accordion.spec.ts` [nouveau]
- `apps/web/poids/contact.json` [nouveau]
- `docs/composants/c-contact-form.md` [nouveau]
- `docs/composants/c-accordion.md` [nouveau]
- `apps/web/next.config.ts` (seulement `allowedDevOrigins`, pour les tests sans Caddy)
- `docs/superpowers/plans/federation/14-contact.md` (ce plan : Avancement)

## Fichiers en lecture seule

Tout le reste, dont : `src/composants/{Form,Field,Button,Breadcrumb,LangNotice,Qr,Demo}/**`, `src/composants/SharePanel/adresses.ts`,
`src/qr/**`, `src/api/{client,schema.d}*`, `src/config/**`, `src/fiches/**`, `src/proxy*`, `src/styles/**`,
`e2e/outils/**`, `compose*.yml`, `apps/api/**`, `design/**`.

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## Contraintes globales

- **Ouverture des pages** : aucun test, unitaire ou navigateur, ne suppose qu'une page est fermée dans le registre réel ; il pose
  l'état voulu et le restaure. Le lot 15 ouvre tout sans pouvoir modifier ces tests.
- Test écrit d'abord, vu en échec. Aucun mock de la base ni de l'ORM. 100 % du code modifié couvert. Ni `retry` ni
  attente fixe (`expect` et `expect.poll` seuls). Ne pas modifier le code de production pour faire passer un mauvais
  test : le signaler.
- `make` seulement. Valeurs de style issues de `_tokens.scss` ; BEM ; mobile d'abord ; cibles tactiles de 44 px ;
  composants serveur sauf `c-contact-form` ; aucun texte en dur dans le composant client (ni dictionnaire importé).
- **Mailpit** : recherche par `tag:lot-<AGENT_LOT ou principal>`, **jamais de suppression**. Adresses d'essai uniques
  `…@example.org`. Rien de réel dans les données.
- La saisie du visiteur n'entre dans aucun journal.
- `e2e` et `test-cible` en ciblé pendant le lot ; suites complètes à la tâche 7.

## Points de revue

1. §13 « Contact » : envoi valide → deux e-mails dans Mailpit, avec et sans JavaScript ; e-mail de signalement sans nom,
   adresse ni contenu, accusé sans le mot ; erreur par champ et saisie conservée ; limite et champ piège ; panne sans
   faux succès. La purge et la reprise relèvent des lots 1 et 7.
2. §13 « Ensemble » : `make poids` vert (standard, plafonds inchangés) ; aucune erreur axe aux cinq largeurs ; une fiche
   et une démonstration par composant. Le 503 à l'ouverture relève du proxy (lot 2).
3. Une panne entre l'ouverture et l'envoi ne remplace **jamais** le formulaire : la page le rend même si la lecture de
   l'API échoue (cas d'un POST sans JavaScript, où Next rend la page après l'action).
4. `X-Forwarded-For` recopié tel quel, jamais reconstruit ni complété.
5. Aucun lien vers `/confidentialite` ni `/federation` tant que le registre ne les déclare pas disponibles.
6. Conforme aux écrans 28a et 28b (`design/source/Partenaires et Contact.dc.html`), titres en Rajdhani capitales, tout
   le contenu à toutes les largeurs. Écarts voulus : objet « Affiliation », référence `FBSE-AAMM-XXXXXX`.

Pour toute interface : un test de bout en bout et un contrôle visuel à 375, 768, 1024, 1440 et 1920 px.

---

### Tâche 1 : `c-accordion`

**Fichiers :**
- Créer : `src/composants/Accordion/{Accordion.tsx,accordion.scss}`, démonstration `c-accordion/page.tsx`,
  `docs/composants/c-accordion.md`
- Test : `src/composants/Accordion/Accordion.test.tsx`, `e2e/tests/demo/c-accordion.spec.ts`

**Interfaces :**
- Produit : `Accordion(p: { nom: string; elements: { question: string; reponse: string; lang?: Langue }[] }): ReactNode`
  (composant serveur, `null` sans élément).

Un `<details class="c-accordion__element" name={nom}>` par élément (un seul ouvert à la fois), le premier `open`,
question en `<summary>` (min 60 px, signe `+` / `−` en pseudo-élément décoratif), réponse en `<p>`, filet entre les
éléments, `lang` sur l'élément non traduit. Si le type React refuse `name` sur `<details>`, le signaler (à vérifier
par `make typecheck`).

- [ ] **Étape 1** tests Vitest : `ne rend rien sans élément` ; `ouvre la première question seulement` ;
  `partage le même name entre les éléments` ; `pose lang sur l'élément non traduit`.
- [ ] **Étape 2** e2e : `ouvrir une question ferme la précédente` ; `fonctionne au clavier et sans JavaScript`
  (`javaScriptEnabled: false`, focus sur le résumé, Entrée, réponse visible) ; `démonstration conforme en FR et EN`
  (`verifierDemo`, avec un texte long).
- [ ] **Étape 3** implémenter, `make test-cible T=apps/web/src/composants/Accordion`, `make up` puis
  `make e2e ARGS="tests/demo/c-accordion.spec.ts"` ; commit.

---

### Tâche 2 : lecture et envoi vers l'API

**Fichiers :** Créer `src/api/contact.ts` · Test `src/api/contact.test.ts` (faux serveur HTTP, comme
`actualites.test.ts`).

**Interfaces :**
- Consomme : `api()` ; `Contact` et `Envoi` du § 16, recopiés à l'identique (`make typecheck` les confronte au schéma).
- Produit :

```ts
export type LectureContact = { etat: 'ok'; contact: Contact } | { etat: 'indisponible' };
export type ResultatEnvoi =
  | { etat: 'envoye'; reference: string }
  | { etat: 'refuse'; champs: Record<string, string[]> }
  | { etat: 'limite' }
  | { etat: 'indisponible' };
export function lireContact(langue: Langue): Promise<LectureContact>;          // délai 3 s
export function envoyerMessage(envoi: Envoi, visiteur: string | null, client = api()): Promise<ResultatEnvoi>; // délai 10 s
```

201 → `envoye` ; 400 → `refuse` ; 429 → `limite` ; tout autre statut, erreur réseau, délai dépassé ou corps illisible →
`indisponible`. `visiteur` non nul → en-tête `X-Forwarded-For` égal à la chaîne reçue ; nul → aucun en-tête.
`client` sert à la démonstration de panne (tâche 4). Journal : chemin et statut ou cause, jamais le corps.

- [ ] **Étape 1** tests : `lit les coordonnées dans la langue demandée` ; `rend indisponible sur 500 puis API
  injoignable` ; `envoie le corps du contrat et rend la référence` ; `recopie X-Forwarded-For tel que reçu`
  (`'198.51.100.1, 203.0.113.7'` reçu à l'identique) ; `sans adresse de visiteur, n'envoie pas l'en-tête` ;
  `rend les codes par champ sur 400` ; `rend limite sur 429` ; `rend indisponible sur 500, 503 et connexion refusée,
  jamais envoye` ; `ne journalise ni nom, ni adresse, ni message`.
- [ ] **Étape 2** implémenter ; `make test-cible T=apps/web/src/api/contact.test.ts` ; commit.

---

### Tâche 3 : relais du formulaire et dictionnaires

**Fichiers :**
- Créer : `src/composants/ContactForm/etat.ts`, `src/app/[langue]/(site)/contact/{relayer.ts,actions.ts}`,
  `src/i18n/dictionnaires/contact.{fr,en}.ts`
- Test : `src/app/[langue]/(site)/contact/{relayer,actions}.test.ts`

**Interfaces :**
- Consomme : `envoyerMessage` ; `lireValeurs`, `refuser`, `EtatFormulaire` de `Form/etat.ts`.
- Produit :

```ts
// ContactForm/etat.ts
export const OBJETS = ['general','presse','partenariat','affiliation','tournoi','signalement'] as const;
export type Objet = (typeof OBJETS)[number];
export type EtatContact = EtatFormulaire & { blocage: 'panne' | 'limite' | null; reference: string; courriel: string };
export const ETAT_CONTACT: EtatContact;
// relayer.ts (sans 'use server', réutilisé par la démonstration)
export function relayer(precedent: EtatContact, donnees: FormData, visiteur: string | null,
  client?: Parameters<typeof envoyerMessage>[2]): Promise<EtatContact>;
// actions.ts ('use server')
export function envoyerContact(precedent: EtatContact, donnees: FormData): Promise<EtatContact>;
// lit (await headers()).get('x-forwarded-for') et appelle relayer
```

Noms des champs = clés de l'API : `objet`, `media`, `page_concernee`, `nom`, `courriel`, `message`, `accord`,
`site_web`, plus `langue` caché (inconnue : `fr`). `accord` vaut `true` si `on`. Tous les champs sont envoyés : le
serveur ignore ceux hors objet. Aucune validation côté Next.

- Conservés après un non-succès : les sept premiers (`\r\n` → `\n`, via `lireValeurs`).
- Refus : une erreur par champ connu (premier code), **dans l'ordre du formulaire**. Code inconnu → message
  `invalide`. Aucun champ connu dans la réponse → traité en panne.
- `limite` / `indisponible` : `statut: 'refuse'`, `erreurs: []`, `blocage` posé, `envoi + 1`.
- Succès : `statut: 'accepte'`, `reference`, `courriel` saisi.

Dictionnaire (FR ; l'anglais traduit à clés identiques) : titre `Contact`, fil `La Fédération`, libellés `Objet`,
`Question générale`, `Presse`, `Partenariat`, `Affiliation d'une association`, `Organisation d'un tournoi`,
`Signalement`, `Média`, `Page ou profil concerné`, `Nom`, `E-mail`, `Message`, `Envoyer le message` ; portées
`(objet Presse)`, `(objet Signalement)` ; mention : « Signalement transmis à la commission de discipline, traité de façon
confidentielle. Si un mineur est en danger, appelez aussi le 138. » ; accord : « J'accepte que mes données soient
utilisées pour traiter ma demande, conformément à la politique de confidentialité. » (lien découpé à part) ; succès :
`Message envoyé`, « Nous répondons sous 5 jours ouvrés à {courriel}. », `Référence de votre demande :`,
`Nouveau message` ; panne : titre `Message non envoyé`, « Votre message n'a pas pu être envoyé. Votre saisie est
conservée : réessayez dans un instant, ou écrivez à » (+ adresse) ; limite : « Trop de messages envoyés. Votre saisie
est conservée : réessayez dans une heure. » ; coordonnées `Siège`, `E-mail`, `Téléphone`, `WhatsApp`, `Horaires`,
`Appeler`, `Voir sur la carte` ; QR `Contacter la fédération`, `Télécharger le QR · SVG`, nom accessible
`QR code vers {adresse}` ; `Questions fréquentes`.

Erreurs : table `erreurs[champ][code]` avec repli `erreurs.defaut[code]` (`Ce champ est obligatoire`, `Saisie trop
courte`, `Saisie trop longue`, `Saisie invalide`). Spécifiques : `nom.obligatoire` « Indiquez votre nom » ;
`courriel.invalide` « Adresse e-mail invalide » ; `media.obligatoire` « Indiquez le nom du média » ;
`message.trop_court` « 20 caractères minimum » ; `message.trop_long` « 2 000 caractères maximum » ;
`accord.obligatoire` « Votre accord est nécessaire ».

- [ ] **Étape 1** tests `relayer` (faux serveur) : `traduit chaque code dans la langue de l'envoi` (FR puis EN) ;
  `ordonne les erreurs comme le formulaire` ; `conserve la saisie après un refus, une panne et une limite` ;
  `n'annonce jamais de succès sans 201` (500, connexion refusée) ; `traite en panne un 400 sans champ connu` ;
  `un objet inconnu donne une erreur sur objet` ; `rend la référence et l'adresse au succès` ; `relaie site_web`.
- [ ] **Étape 2** test `actions` (`vi.mock('next/headers')`, faux serveur) : `transmet à l'API le X-Forwarded-For de la
  requête` ; `sans en-tête, n'en invente pas`.
- [ ] **Étape 3** vérifier dans Next installé que l'en-tête reçu de Caddy n'est pas modifié
  (`docker compose run --rm web grep -rn "x-forwarded-for" node_modules/next/dist/server/base-server.js`, avec les
  options de projet du `Makefile` ; attendu : valeur posée seulement si absente, `??=`). Sinon : signaler.
- [ ] **Étape 4** implémenter ; `make test-cible T="apps/web/src/app/[langue]/(site)/contact"` ; `make typecheck` ; commit.

---

### Tâche 4 : `c-contact-form` et sa démonstration

**Fichiers :**
- Créer : `src/composants/ContactForm/{ContactForm.tsx,contact-form.scss,textes.ts}`, démonstration
  `c-contact-form/{page.tsx,actions.ts}`, `docs/composants/c-contact-form.md`
- Test : `src/composants/ContactForm/ContactForm.test.tsx`, `e2e/tests/demo/c-contact-form.spec.ts`

**Interfaces :**

```ts
export function ContactForm(p: {
  action: (precedent: EtatContact, donnees: FormData) => Promise<EtatContact>;
  langue: Langue; objetInitial: Objet; courrielSecours: string;
  confidentialite?: string;          // adresse de la page, si disponible
  textes: TextesContactForm;         // chaînes seules ; textesContactForm(langue) dans textes.ts, côté serveur
}): ReactNode;
```

`c-form` ne permet pas d'afficher la référence (`succes` est figé hors de l'état) ni un message sans champ. Le composant
reprend donc son montage sans le modifier : `useActionState`, `<form noValidate class="c-form">`, `ResumeErreurs`
(clé `envoi`, `focaliser`), `div.c-form__champs` **à clé `envoi`** (React réinitialise le formulaire après l'action),
`Button` 48 avec `enCours`, `Succes` (`focaliser`). Importer `Form/form.scss`. Champs rendus par `Field` seul
(identifiants par défaut, visés par le résumé).

- Ordre : objet (`liste`, obligatoire), media (120), page_concernee (300, facultatif), nom (120, `autoComplete="name"`),
  courriel (`email`, 254, `autoComplete="email"`), message (`zone-de-texte`, 2000, aide « 20 caractères minimum »),
  accord (`case`). Nom et e-mail sur deux colonnes à partir de `md`.
- Champs conditionnels, sans décalage à l'hydratation : le conteneur porte `data-objet`, mis à jour par `onChange`
  délégué (et relu sur la liste au montage, si l'objet a changé avant l'hydratation). Les champs hors objet, les
  portées « (objet …) » et la mention de signalement sont pilotés **en CSS sous `@media (scripting: enabled)`** : sans
  JavaScript (ou navigateur sans cette requête), tout reste affiché avec sa portée. « 138 » est un lien `tel:138`. Si le
  test sans JavaScript montre que Chromium n'applique pas la requête, remplacer par un drapeau d'hydratation
  (`useSyncExternalStore`) et le dire dans la PR.
- Champ piège `site_web` : `<input>` avec libellé, `tabIndex={-1}`, `autoComplete="off"`, dans un bloc
  `aria-hidden="true"` sorti de l'écran (pas `display: none`).
- Blocage (panne, limite) : bloc au style `c-form__resume`, avant les champs, `role="group"` nommé par son titre,
  `tabIndex={-1}`, focus donné comme le fait `ResumeErreurs` (`autoFocus` et `ref`), clé `envoi`. La panne porte un
  lien `mailto:` vers `courrielSecours`.
- Succès : référence en `$font-mono` et `<strong>`, adresse saisie, lien ordinaire « Nouveau message » vers
  `localiser(langue, '/contact')`.

**Démonstration** : un seul formulaire par page (identifiants uniques), choisi par `?cas=succes|panne|limite`
(défaut `succes`). Chaque action de `actions.ts` répond 404 en production (`estProduction()` → `notFound()`).
`succes` : référence fictive `FBSE-2612-DEMO00`, rien d'envoyé. `limite` : `relayer` avec un client dont le `fetch`
rend 429. **`panne` : `relayer` avec `createClient<paths>({ baseUrl: 'http://127.0.0.1:1' })`** : le vrai code de
relais subit une vraie connexion refusée, **sans arrêter l'API** (même parti que `/demo/fiche/panne`).

- [ ] **Étape 1** Vitest : `affiche les six objets et préremplit objetInitial` ; `reflète l'objet choisi dans
  data-objet` ; `affiche la référence et l'adresse au succès` ; `garde la saisie et propose l'adresse de secours en
  panne` ; `la limite ne montre ni succès ni adresse de secours` ; `sans adresse de confidentialité, aucun lien` ;
  `le champ piège est hors du parcours clavier`.
- [ ] **Étape 2** e2e démonstration, chaque cas avec puis sans JavaScript (`attendreHydratation` avant de saisir) :
  `panne : saisie conservée champ par champ, focus sur le message, lien de secours, aucun « Message envoyé »` ;
  `panne puis second envoi : le message se réaffiche, la saisie reste` ; `limite : message clair et saisie conservée` ;
  `succès : référence affichée et focus` ; `conforme en FR et EN` (`verifierDemo`) ; axe et débordement nul sur l'état
  de panne, avec capture.
- [ ] **Étape 3** implémenter, tests verts (`make e2e ARGS="tests/demo/c-contact-form.spec.ts"`), fiche ; commit.

---

### Tâche 5 : page `/contact`, QR, poids

**Fichiers :**
- Créer : `src/app/[langue]/(site)/contact/{page.tsx,contact.scss}`, `src/app/contact/qr.svg/route.ts`,
  `apps/web/poids/contact.json` = `{ "chemin": "/contact", "type": "standard" }`
- Test : `src/app/[langue]/(site)/contact/page.test.tsx`, `src/app/contact/qr.svg/route.test.ts`

**Interfaces :** consomme `lireContact`, `ContactForm`, `envoyerContact`, `Accordion`, `Qr`, `qrSvg`, `adresseSite`,
`sansSchema`, `adresseDisponible`, `SITE`, `Breadcrumb`, `LangNotice`, `metadonnees` (`chemin: '/contact'`).

- `?objet=` : valeur de `OBJETS`, sinon `general` (absente, inconnue ou répétée comprises). Canonique sans paramètre.
- Le formulaire est **toujours rendu, à la même place dans l'arbre**, que la lecture réussisse ou non ; sur
  `indisponible`, coordonnées et questions sont absentes, le QR reste. Pas de `c-error-state` ici : le 503 vient du
  proxy.
- Disposition : h1 ; sous `lg`, boutons `Appeler` (`tel:`, espaces retirés) et `WhatsApp`
  (`https://wa.me/<chiffres>`), chacun masqué si vide ; grille `1fr $contact-aside-width`, écart 64 px à `lg` ; colonne :
  coordonnées (siège, `mailto:`, `tel:`, WhatsApp, horaires ; un champ vide masque sa ligne ; « Voir sur la carte » si
  latitude **et** longitude : `https://www.openstreetmap.org/?mlat=<lat>&mlon=<lon>#map=17/<lat>/<lon>` ; réseaux de
  `SITE.reseaux` ayant une adresse), puis QR ; en dessous, questions (`$aside-title-width` + liste ≤ `$faq-width`),
  section masquée sans question. `coordonnees: null` masque le cadre et les boutons.
- QR : `<Qr adresse={`${adresseSite()}/contact`} taille={136}>` (version française dans les deux langues), adresse en
  clair sans schéma, lien `download` vers `/contact/qr.svg`.
- Route : `qrSvg` de la même adresse ; `Content-Type: image/svg+xml; charset=utf-8`,
  `Content-Disposition: attachment; filename="fbse-contact.svg"`, `Cache-Control: no-store`,
  `X-Content-Type-Options: nosniff`.
- Sous `/en`, si un contenu a `langue: 'fr'` : une seule mention (`LangNotice`), et `lang="fr"` sur chaque texte
  concerné.

- [ ] **Étape 1** tests de page (faux serveur) : `préremplit l'objet depuis ?objet=partenariat` ; `ignore un objet
  inconnu` ; `masque chaque ligne et bouton vide, WhatsApp compris` ; `masque le cadre sans coordonnées et la section
  sans question` ; **`API injoignable : le formulaire reste rendu`** ; `une seule mention en anglais pour deux contenus
  non traduits` ; `aucun lien vers une page indisponible` ; `canonique sans ?objet`.
- [ ] **Étape 2** test de route : `rend le SVG de la page, en pièce jointe nommée fbse-contact.svg`.
- [ ] **Étape 3** implémenter ; tests verts ; `make e2e-fixtures` puis contrôle visuel des captures aux cinq largeurs
  (tâche 6) contre 28a et 28b ; `make poids` ; commit.

---

### Tâche 6 : tests navigateur de la page

**Fichiers :** Créer `e2e/tests/contact.spec.ts`.

**Limites d'envoi.** Cinq par heure et par IP : or tout le conteneur `e2e` a la même adresse, que Caddy impose. Les
tests qui envoient visent donc le site **sans Caddy** (`test.use({ baseURL: 'http://web:3000' })`) avec une adresse
tirée au hasard dans `10.0.0.0/8` par test (`page.setExtraHTTPHeaders({ 'x-forwarded-for': ip })`), et une adresse
e-mail unique, y compris pour les saisies invalides (limite par e-mail). Rien à vider entre deux passages. Vérifier tôt
que le serveur de développement accepte l'hôte `web` (hydratation réussie) ; s'il faut l'ajouter à `allowedDevOrigins`
(`next.config.ts`), l'y ajouter.

**Mailpit.** `GET http://mailpit:8025/api/v1/search?query=tag:lot-${process.env.AGENT_LOT || 'principal'} "<référence>"`,
détail par `GET /api/v1/message/<ID>`, attente par `expect.poll`. Fonctions locales au fichier.

- [ ] **Étape 1** écrire, avec et sans JavaScript :
  - `un envoi valide affiche la référence (/^FBSE-\d{4}-[A-Z0-9]{6}$/) et l'adresse, et part en deux e-mails` : l'un à
    l'auteur, l'autre ailleurs avec `ReplyTo` = auteur et le message ;
  - `un signalement : l'e-mail à la fédération ne contient ni nom, ni adresse, ni message ; l'accusé n'emploie pas
    « signalement »` (sujet, texte et HTML, casse ignorée) ;
  - `objet Presse sans média, message court, sans accord : une erreur par champ, résumé ciblé, saisie conservée` ;
  - `trop long et objet inconnu` (retirer `maxlength`, ajouter une option par `evaluate`) : erreur sur le champ ;
  - `les champs conditionnels` : avec JavaScript, seuls ceux de l'objet sont visibles ; sans, les deux le sont avec leur
    portée dans le nom accessible.
- [ ] **Étape 2** `limite` (largeur 375 seulement, `test.slow()`) : cinq envois d'une même IP aboutissent, le sixième
  montre le message de limite avec la saisie, puis un envoi d'une autre IP aboutit (prouve aussi que l'adresse est
  transmise à l'API).
- [ ] **Étape 3** `champ piège` : rempli, succès affiché ; après un second envoi normal dont les e-mails sont arrivés,
  la recherche `to:<adresse piégée>` ne rend rien.
- [ ] **Étape 4** `chaîne réelle par Caddy` (375 seulement, adresse de base par défaut, un seul envoi ; cinq passages
  par heure au plus) : succès et deux e-mails.
- [ ] **Étape 5** page (sans envoi) : `?objet=partenariat préremplit` ; `le QR se lit (zxing, comme partage.spec.ts) et
  mène à /contact` ; `le SVG se télécharge sous fbse-contact.svg` ; `aucun bouton WhatsApp avec les données de
  démonstration` ; `questions ouvrables sans JavaScript` ; `zones tactiles ≥ 44 px` (`zonesTropPetites`) ; FR et EN :
  200, axe, débordement nul, capture pleine page `resultats/captures/contact-<langue>-<largeur>.png`.
- [ ] **Étape 6** `make e2e-fixtures`, `make e2e ARGS="tests/contact.spec.ts"` deux fois de suite, vert les deux fois ;
  commit.

---

### Tâche 7 : vérification du lot

**Fichiers :** aucun nouveau (corrections dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src/api/contact.test.ts apps/web/src/composants/ContactForm apps/web/src/composants/Accordion apps/web/src/app/[langue]/(site)/contact apps/web/src/app/contact"`.
- [ ] `make coverage-diff BASE=feature/federation` : 100 % du code modifié.
- [ ] `make check-generated` ; `make migrations-check` sans objet.
- [ ] `make e2e-fixtures` puis `make e2e` (suite entière, avec le jeton e2e du superviseur) ; `make poids`.
- [ ] Périmètre : `make devteam-perimetre LOT=14-contact PLAN=docs/superpowers/plans/federation/14-contact.md BASE=origin/feature/federation` ;
  attendu : « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler
  (dont : numéro 138 à vérifier par le porteur ; aucun test navigateur n'arrête l'API, la panne est prouvée par la
  démonstration et par le test « API injoignable : le formulaire reste rendu »).
