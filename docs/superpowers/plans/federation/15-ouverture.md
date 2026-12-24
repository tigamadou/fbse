# Ouverture des sept pages de la fédération — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : les sept pages de la fédération sont liées depuis le site (en-tête, pied de page, présentation, accueil),
les deux boutons de l'accueil vers le contact préremplissent leur objet, et l'ensemble du § 13 de la spec est vérifié.

**Architecture** : six clés du registre `config/navigation.ts` passent à `disponible: true` (la septième page, la fiche
d'une sélection, suit la clé `selections` par `adresseDisponible('selections', langue, slug)`). Aucune page ni aucun
composant ne change, hors les deux adresses de `page-sections.tsx` : le reste du lot est fait de tests et de contrôles.

**Stack** : Next.js 16, React 19, Vitest, Playwright, axe.

**Spec** : `docs/superpowers/specs/2026-12-24-2b-federation.md` (§ 4, 9, 10, 13 et § 16 « Organisation du travail » ; elle
fait autorité). Plan de la mission `federation`, lot `15-ouverture` sur 15.

## Exécution

- **Mission** : `federation` · **Issue** : à créer
- **Branche** : `feature/federation-15-ouverture` · **Base** : `feature/federation` · **Profil** : complet
- **Dépendances** : `8-presentation`, `9-bureau`, `10-textes`, `12-fiche-selection`, `13-partenaires`, `14-contact` (donc
  tous les autres), fusionnés dans la base avant de démarrer.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne, Conventional
  Commits en français, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon, aucun commit sans
  demande explicite. Jamais de commit sur `develop`, `main` ou `feature/federation`, jamais de `--force`, jamais de
  `--no-verify`.

## Avancement

Statut : ✅ terminé · e2e complet joué par la CI de la PR

- [x] **Tâche 1** Objet des deux liens de l'accueil vers le contact · `feature/federation-15-ouverture`
- [x] **Tâche 2** Ouverture des pages : registre, tests existants, parcours des liens
- [x] **Tâche 3** Contrôle d'ensemble des sept pages au navigateur
- [x] **Tâche 4** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours de
tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la prochaine étape.

## Fichiers du lot (exclusifs)

- `apps/web/src/config/navigation*.ts` (`navigation.ts`, `navigation.test.ts`)
- `apps/web/src/app/[langue]/(site)/page*` (`page-sections.tsx`, `page.test.tsx`)
- `apps/web/e2e/outils/adresses.json`
- `apps/web/e2e/tests/accueil.spec.ts`
- `apps/web/e2e/tests/habillage.spec.ts`
- `apps/web/e2e/tests/navigation.spec.ts`
- `apps/web/e2e/tests/langues.spec.ts`
- `apps/web/src/composants/SiteHeader/**` (seul `SiteHeader.test.tsx` doit changer)
- `apps/web/src/composants/SiteFooter/**` (seul `SiteFooter.test.tsx` doit changer)
- `docs/superpowers/specs/README.md`
- `docs/superpowers/plans/federation/15-ouverture.md` (ce plan : Avancement)
- `apps/web/src/composants/Breadcrumb/breadcrumb.scss` (arbitrage lead dev, PR #230)
- `apps/web/e2e/tests/demo/c-breadcrumb.spec.ts` (idem)

## Fichiers en lecture seule

- Les pages, composants, lectures d'API, dictionnaires, `poids/*.json` et tests des lots 8 à 14
- `apps/web/src/config/{disponibilite*,site*}.ts`, `src/proxy.ts`, `src/fiches/**`, `src/styles/**`
- `apps/web/e2e/outils/*.ts`, `e2e/tests/demo/**`, les autres fichiers de `e2e/tests/`
- `apps/api/**`, `scripts/**`, `make/**`, `compose*.yml`, `docker/**`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue** (jamais de modification de ces fichiers depuis ce lot). Cela
vaut pour tout écart trouvé par le contrôle d'ensemble sur une page d'un autre lot : noter la page, la largeur, la langue
et le critère du § 13 ; une issue corrective le traite.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base, de l'ORM ni de `fetch`. Ne jamais modifier le code de
  production pour faire passer un test (le signaler). 100 % du code modifié couvert. Ni `retry` ni attente fixe.
- Commandes : cibles `make` ; `docker` seulement pour l'arrêt et le redémarrage de l'API du lot (tâche 4).
- Les tests unitaires qui posent l'état du registre le rendent après chacun (modèle de `page.test.tsx`).
- Aucun texte, token ni style nouveau : les libellés des sept pages existent dans `i18n/dictionnaires/habillage.*`.
- Plafonds de `scripts/poids-plafonds.json` inchangés.

## Points de revue

1. § 13 « Les sept pages s'atteignent depuis la présentation ; en-tête, pied de page et boutons de l'accueil y mènent sans
   retouche de l'accueil, hors l'objet ajouté à ses deux liens vers le contact » : tâches 1 et 2.
2. § 13 « Chaque section vide est masquée ; aucun lien vers une page absente » : parcours des liens (tâche 2), sections
   vides prouvées par les tests des lots 8 à 14.
3. § 13 « Conformes aux captures à 375 et 1440 px, aucun débordement à 768, 1024 et 1920 px, FR et EN », « aucune erreur
   d'accessibilité aux cinq largeurs » : tâche 3.
4. § 13 « `make poids` vert, plafonds inchangés », « API arrêtée : 200 pour la présentation, 503 pour les autres »,
   « `ci-ok`, 100 % couvert » : tâche 4. Les critères Contact, Textes, Sélections et mineurs sont portés par les tests des
   lots 4, 5, 7, 10 à 12 et 14 : la suite complète de la tâche 4 les rejoue.
5. Le pied de page ne liste toujours ni Sélections ni Partenaires (§ 4) : `PIED` ne change pas.
6. Aucun test existant n'est affaibli : un compte ou une liste change, l'assertion reste exacte.

---

### Tâche 1 : objet des deux liens de l'accueil vers le contact

**Fichiers :**
- Modifier : `apps/web/src/app/[langue]/(site)/page-sections.tsx` (`Associations`, `Partenaires`)
- Test : `apps/web/src/app/[langue]/(site)/page.test.tsx`

**Interfaces :**
- Consomme : `adresseDisponible('contact', langue)`.
- Produit : « Affilier mon association » → `${contact}?objet=affiliation` ; bouton des partenaires →
  `${contact}?objet=partenariat`. Contact fermé : aucun bouton (inchangé).

- [ ] **Étape 1** : dans `liens selon le registre`, la ligne `['contact', complet, ['/contact', '/contact']]` devient
  `['contact', complet, ['/contact?objet=affiliation', '/contact?objet=partenariat']]` (le test préfixe déjà `/en`).
  `make test-cible T="apps/web/src/app"` : la ligne `contact` échoue.
- [ ] **Étape 2** : ajouter le paramètre aux deux `href`.
- [ ] **Étape 3** : relancer, tout vert ; commit `feat(web): préremplit l'objet des liens de l'accueil vers le contact`.

---

### Tâche 2 : ouverture des pages

**Fichiers :**
- Modifier : `apps/web/src/config/navigation.ts`, `apps/web/e2e/outils/adresses.json`
- Test : `navigation.test.ts`, `SiteHeader.test.tsx`, `SiteFooter.test.tsx`, `page.test.tsx`,
  `e2e/tests/{habillage,accueil,navigation,langues}.spec.ts`

**Interfaces :**
- Consomme : les six pages et la fiche des lots 8 à 14 ; données de `make e2e-fixtures` (`/selections/tekken-8-open`,
  quatorze partenaires, quatorze documents).
- Produit : `PAGES.{federation,bureau,textes,selections,partenaires,contact}.disponible === true` ; `adresses.json` :
  `["/actualites", "/federation", "/federation/bureau", "/federation/textes", "/selections", "/partenaires", "/contact"]`.

Tests existants qui **échouent** à l'ouverture, et leur nouvelle forme :

| Fichier · test | Pourquoi | Attendu |
|---|---|---|
| `navigation.test.ts` · « seules les actualités sont livrées » | sept clés disponibles | renommer « les actualités et la fédération sont livrées » : `['federation','bureau','textes','selections','partenaires','contact','actualites']` |
| `navigation.test.ts` · « la liste des tests navigateur reprend les pages disponibles » | `adresses.json` en retard | compléter le fichier, test inchangé |
| `SiteFooter.test.tsx` · « registre réel : aucune colonne… » | la colonne Fédération apparaît (`<nav>`, `<ul>`) | renommer « registre réel : la seule colonne Fédération… » : un seul `<nav`, titre `>Fédération</h2>`, liens de la colonne exactement `/federation`, `/federation/bureau`, `/federation/textes`, `/contact` ; marque, tutelle, année, langue conservées ; aucune liste `c-site-footer__reseaux` |
| `page.test.tsx` · « les rangées de logos sont nommées… » | les deux sections ont leur bouton | liens d'`associations` : `['/contact?objet=affiliation']` ; de `partenaires` : `['https://example.org/comite', '/contact?objet=partenariat']` |

Restent verts mais sont à préciser : `SiteHeader.test.tsx` · « le registre réel montre Actualités… » devient « montre La
Fédération et Actualités, sans recherche ni compte » : la barre (`c-site-header__nav` à `c-site-header__actions`) a
exactement `['/federation', '/actualites']`.

`habillage.spec.ts`, parcours des liens (échoue ou passe à vide sans ces changements) :
- `modele()` : ajouter `.replace(/\/selections\/[^/]+$/, '/selections/:slug')`.
- `liens()` : `fichier` vaut `a.hasAttribute('download') || a.pathname.startsWith('/media/')` ; un texte officiel répond en
  pièce jointe, `page.goto` échouerait avec « Download is starting ». Son statut seul est contrôlé.
- Après la boucle, pour chaque langue (préfixe `''` ou `/en`) : `[...ouverts]` contient les sept modèles
  `/federation`, `/federation/bureau`, `/federation/textes`, `/selections`, `/selections/:slug`, `/partenaires`,
  `/contact` ; et `[...fichiers]` contient au moins une adresse `/media/…` (les textes à télécharger sont bien contrôlés).
- Si le parcours dépasse le délai de Playwright : mesurer sa durée, puis `test.slow()` avec un commentaire qui la donne.
  Aucune nouvelle tentative.
- Un téléchargement du lot 14 (QR du contact) sans `download` ni `/media/` ferait échouer `page.goto` : le signaler.

Nouveaux tests navigateur :
- `navigation.spec.ts` :
  - « l'en-tête mène à la présentation » (`/`, « La Fédération » ; `/en`, libellé lu dans `habillage.en.ts`), sur le
    modèle du test des actualités : clic, URL, `aria-current="page"`.
  - « sur une page de la fédération, la rubrique est allumée » : `/federation/bureau` et `/contact` : le lien de
    l'en-tête a `aria-current="true"`.
  - « le pied de page mène à la présentation, au bureau, aux textes et au contact » : les quatre `href` de la colonne
    « Fédération » de `contentinfo`, FR et EN.
  - « les sept pages s'atteignent depuis la présentation » (FR et EN) : depuis `/federation`, cliquer le lien de `main`
    vers `bureau`, `textes`, `selections`, `partenaires`, `contact` (retour entre deux), URL et `h1` visible à chaque
    fois ; depuis `/selections`, suivre la carte vers une fiche (`/selections/` suivi d'un slug).
  - « Devenir partenaire préremplit le contact » : depuis `/partenaires`, le lien mène à `/contact?objet=partenariat` et
    le champ objet vaut `partenariat`.
- `accueil.spec.ts`, pour chaque entrée de `PAGES` :
  - « les boutons vers le contact préremplissent l'objet » : dans `.p-accueil__associations` puis
    `.p-accueil__partenaires`, le lien a `href` `[/en]/contact?objet=affiliation|partenariat` ; après clic, le champ objet
    a cette valeur.
  - « la section Pourquoi nous rejoindre mène à la présentation » : un lien `[/en]/federation` dans
    `.p-accueil__rejoindre`.
  - « les quatorze partenaires sont tous là » : ajouter `partenaires: unknown[]` au type `Donnees` ; l'API en donne 14 et
    `.p-accueil__partenaires .c-logo-row > li` en compte autant.
  - Le champ objet : lire son balisage dans `src/app/[langue]/(site)/contact/` et `composants/ContactForm/` (à vérifier ;
    `[name="objet"]` avec `toHaveValue` pour une liste déroulante).
- `langues.spec.ts` : « les pages de la fédération ont canonique et hreflang » : pour les sept adresses (fiche :
  `/selections/tekken-8-open`), en FR et en EN, mêmes assertions que le test de `/`.

- [ ] **Étape 1** : `make up`, `make e2e-fixtures`. Écrire les tests unitaires et navigateur ci-dessus. Les voir échouer :
  `make test-cible T="apps/web/src/config apps/web/src/composants/SiteHeader apps/web/src/composants/SiteFooter apps/web/src/app"`
  puis `make e2e ARGS="tests/habillage.spec.ts tests/navigation.spec.ts tests/accueil.spec.ts --project=375"`
  (`adresses.json` complété à l'étape 2).
- [ ] **Étape 2** : passer les six clés à `disponible: true` (forme de `actualites` :
  `{ ...page('federation', 'federation'), disponible: true }`), compléter `adresses.json`.
- [ ] **Étape 3** : mêmes commandes, puis les quatre fichiers e2e aux cinq largeurs, tout vert ; cocher l'Avancement ;
  commit `feat(web): ouvre les pages de la fédération`.

---

### Tâche 3 : contrôle d'ensemble au navigateur

**Fichiers :**
- Test : `apps/web/e2e/tests/navigation.spec.ts`

**Interfaces :**
- Consomme : `verifierAccessibilite(page)` (`../outils/accessibilite`) ; les cinq projets de `playwright.config.ts`.
- Produit : captures `resultats/captures/federation-<nom>-<fr|en>-<largeur>.png`, sept pages, deux langues, cinq largeurs
  (70 fichiers). `<nom>` : `presentation`, `bureau`, `textes`, `selections`, `selection`, `partenaires`, `contact`.

- [ ] **Étape 1** : un test par page et par langue, « <adresse> : servie, accessible, sans débordement » : statut 200,
  `html[lang]`, un seul `h1`, `verifierAccessibilite`, `scrollWidth - clientWidth === 0`, capture `fullPage`. Avant la
  capture, faire défiler chaque image différée à l'écran et attendre qu'elle soit décodée (`naturalWidth > 0`).
  Ces tests peuvent être verts d'emblée : ils contrôlent le travail des lots 8 à 14. Vérifier qu'ils savent échouer en
  lançant une fois l'un d'eux sur une adresse absente.
- [ ] **Étape 2** : `make e2e ARGS="tests/navigation.spec.ts"`. Un échec sur une page d'un autre lot se signale, ne se
  corrige pas ici.
- [ ] **Étape 3** : contrôle visuel. Comparer les captures à `design/screens/L4-federation/` à 375 et 1440 px, écarts du
  § 4 compris (titres en capitales, contenu complet sur mobile, carte réservée aux grands écrans) ; à 768, 1024 et
  1920 px, chercher débordements, textes coupés et libellés anglais à l'étroit. Regarder aussi l'en-tête à 1280 px (menu
  ouvert en dessous), la colonne Fédération du pied, et les quatorze partenaires de l'accueil aux cinq largeurs.
  Consigner les écarts dans l'issue.
- [ ] **Étape 4** : cocher l'Avancement ; commit `test(web): contrôle les sept pages de la fédération aux cinq largeurs`.

---

### Tâche 4 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] Suite complète, une fois : `make test-cible T="."` (un test des lots 8 à 14 qui supposait une page fermée échouerait
  ici : le signaler, ne pas le modifier).
- [ ] `make coverage-diff BASE=feature/federation` : 100 % du code modifié (pas en même temps que `test-cible`).
- [ ] `make check-generated` et `make migrations-check`.
- [ ] `make e2e-fixtures` puis `make e2e` complet, avec le jeton e2e du superviseur. L'envoi est limité à cinq par heure
  et par IP (§ 10) : si `contact.spec.ts` répond 429 à une seconde exécution, le signaler avec la sortie ; ne rien vider
  ni contourner sans arbitrage.
- [ ] `make poids` vert : les sept fichiers `apps/web/poids/{federation,bureau,textes,selections,selection,partenaires,contact}.json`
  existent, type `standard`, et `scripts/poids-plafonds.json` est identique à la base. Accueil et actualités restent sous
  leurs plafonds.
- [ ] API arrêtée (pile du lot seulement ; noms à vérifier par `docker ps`) : `docker stop fbse-ag-15-ouverture-api-1`,
  puis, depuis `fbse-ag-15-ouverture-web-1`, `docker exec … node -e` qui demande à `http://proxy` les sept adresses
  (fiche `tekken-8-open`, `redirect: 'manual'`) : `/federation` 200, les six autres 503. Puis
  `docker start fbse-ag-15-ouverture-api-1`.
- [ ] § 13 « chaque nouveau composant a sa fiche et sa démonstration » : pour `c-timeline`, `c-departements`,
  `c-org-chart`, `c-member-card`, `c-document-list`, `c-selection-card`, `c-palmares`, `c-echeances`, `c-method-block`,
  `c-partner-grid`, `c-contact-form`, `c-accordion` : `docs/composants/<c>.md`, dossier de démonstration et
  `e2e/tests/demo/<c>.spec.ts` présents ; un manque se signale.
- [ ] `docs/superpowers/specs/README.md` : la ligne 2b reste « Validée ». N'ajouter sous « Points à trancher dans les specs
  à venir » que les limites réellement constatées par ce contrôle d'ensemble ; aucune : fichier inchangé.
- [ ] Périmètre : `make devteam-perimetre LOT=15-ouverture PLAN=docs/superpowers/plans/federation/15-ouverture.md BASE=origin/feature/federation` ;
  attendu : « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée, jamais le plan modifié pour la faire
  disparaître).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, critères du § 13 non tenus,
  points à signaler (rappel du § 14 : informations à confirmer par le porteur avant la mise en ligne, numéro 138 compris).
