# Socle web de la fédération — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : livrer ce que les lots 8 à 14 consomment : les tokens des maquettes L4, les six adresses au registre des
fiches, un proxy qui laisse passer l'envoi d'un formulaire et l'adresse de secours du contact.

**Architecture** : aucun composant ni page. Des tokens dans `_tokens.scss`, des entrées dans `fiches/registre.ts`, une
condition sur la méthode dans `proxy.ts`, un champ dans `config/site.ts`.

**Stack** : Next.js 16.5.3 (version installée), React 19, SCSS natif, Vitest.

**Spec** : `docs/superpowers/specs/2026-12-24-2b-federation.md` (§ 10, § 11, § 13 ; section « Organisation du travail »
§ 16 ; elle fait autorité). Plan de la mission `federation`, lot 2 sur 15.

## Exécution

- **Mission** : `federation` · **Issue** : à créer
- **Branche** : `feature/federation-2-outils-web` · **Base** : `feature/federation` · **Profil** : web
- **Dépendances** : aucune.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne, au format
  Conventional Commits en français, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon,
  aucun commit sans demande explicite. Jamais de commit sur la branche d'intégration ni sur une branche protégée, jamais
  de `--force`, jamais de `--no-verify`.

## Avancement

Statut : 🟡 en cours · Prochaine tâche : 5 (e2e seul restant)

- [x] **Tâche 1** Tokens de la mission · `feature/federation-2-outils-web`
- [x] **Tâche 2** Registre des fiches et envoi de formulaire dans le proxy
- [x] **Tâche 3** Adresse de secours
- [x] **Tâche 4** Mois, mention de langue et balises de partage
- [ ] **Tâche 5** Vérification du lot

> Reprise : tâche 5, tout est vert sauf `make e2e ARGS="tests/demo/c-form.spec.ts"`, non joué (jeton e2e non accordé ; profil `complet` requis).

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours
de tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la prochaine
étape.

## Fichiers du lot (exclusifs)

- `apps/web/src/styles/**`
- `apps/web/src/proxy.ts`
- `apps/web/src/proxy.test.ts`
- `apps/web/src/fiches/**`
- `apps/web/src/config/site*.ts`
- `apps/web/src/i18n/formats*.ts`
- `apps/web/src/i18n/metadonnees*.ts`
- `apps/web/src/composants/LangNotice/**`
- `docs/composants/c-lang-notice.md`
- `docs/superpowers/plans/federation/2-outils-web.md` (ce plan : Avancement)

## Fichiers en lecture seule

Tout le reste, en particulier les autres dossiers de `apps/web/src/composants/`, `apps/web/src/config/{navigation,disponibilite}.ts`,
`apps/web/next.config.ts`, `apps/web/e2e/**`, `docker/Caddyfile`, `design/**`.

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue** (jamais de modification de ces fichiers depuis ce lot).

## Contraintes globales

- Test écrit d'abord et vu en échec ; aucun mock de la base ni de l'ORM ; ne jamais modifier le code de production pour
  faire passer un test (s'arrêter et le signaler) ; 100 % du code modifié couvert ; ni `retry` ni attente fixe ; toutes
  les commandes passent par `make`.
- Styles : tokens seulement ; les couleurs en `rgb()` ne sont permises que dans `abstracts/`.
- Chemins `src/…` et `e2e/…` relatifs à `apps/web/` dans les tâches.
- Aucun nouveau texte d'interface, aucune page : rien à traduire.

## Points de revue

1. **Contrat § 16** : `SITE: { reseaux; courrielSecours }` avec `'contact@fbse.bj'` ; les six adresses au registre ;
   `/federation` absente ; une requête POST n'est pas réécrite selon l'état de la page.
2. **Pas de contournement** : `GET`, `HEAD` et toute méthode autre que `POST` reçoivent toujours 404, 410 et 503. Un
   `POST` ne passe ni la porte des démonstrations ni le refus d'un identifiant mal formé (les pages aval transmettent
   le `slug` à l'API en se fiant à ce filtre : `..` ne doit jamais les atteindre).
3. **§ 13** « API arrêtée : 200 pour la présentation, 503 pour les autres » et « 404 et 410 lisibles sans JavaScript »
   (`/selections/<slug>`) : la part du registre est prouvée ici, les pages par les lots 8 à 14.
4. **§ 13** « API arrêtée : saisie conservée, aucun faux succès » : ici, le `POST` arrive à la page sans appel à l'API
   et l'adresse de secours existe ; le formulaire est au lot 14.
5. **§ 13** « plafonds inchangés » et conformité aux captures : les tokens de la tâche 1 sont complets, un lot aval ne
   peut pas en ajouter ; ils n'ajoutent aucun CSS aux pages (`make poids` vert).

Aucune interface visible n'est créée : pas de nouveau test navigateur ni de capture propre. La non-régression de l'envoi
de formulaire réel, avec et sans JavaScript, est le test existant `e2e/tests/demo/c-form.spec.ts`, joué à 375, 768,
1024, 1440 et 1920 px.

---

### Tâche 1 : tokens de la mission

**Fichiers :**
- Modifier : `src/styles/abstracts/_tokens.scss`
- Test : `src/styles/tokens.test.ts`

**Interfaces :**
- Produit : les tokens ci-dessous, relevés dans `design/source/Federation.dc.html` (écrans 22 à 24),
  `Selections.dc.html` (25, 26) et `Partenaires et Contact.dc.html` (27, 28). Valeurs en 375 / 1440 px.

Échelle typographique, cinq nouvelles clés de `$type-scale` (mobile / desktop / interligne) :

| Clé | Valeurs | Usage (lot) |
|---|---|---|
| `sigle` | 47px / 67px / 1 | sigle « FBSE » de la présentation (8) |
| `sigle-bandeau` | 44px / 84px / 1 | sigle du bandeau des équipes nationales (11) |
| `accroche` | 21px / 30px / 1.35 | phrase de mission et phrase d'implantation (8) |
| `chiffre` | 24px / 40px / 1 | chiffres de la présentation (8) ; `stat` (38/64) est trop grand |
| `doc-ext` | 8px / 9px / 1 | extension dessinée sur l'icône d'un document (10) |

Dimensions et filtre, dans un bloc `// ---- Fédération` :

| Tokens | Valeurs | Usage (lot) |
|---|---|---|
| `$aside-title-width` | `320px` | colonne de titre à gauche : présentation, méthode, questions (8, 12, 14) |
| `$timeline-date-width` | `120px` | colonne des dates de la frise (8) |
| `$timeline-dot` | `11px` | pastille de la frise (8) |
| `$map-height-max` | `640px` | carte des départements (8) |
| `$orgchart-width` | `1000px` | rangée des commissions de l'organigramme (9) |
| `$portrait-width`, map `base`, `md` | `64px`, `120px` | portrait d'un membre, en 4/5 (9) |
| `$search-width-wide` | `560px` | recherche des textes (10) |
| `$doc-icon-width`, map `base`, `md` | `30px`, `36px` | icône d'un document (10) |
| `$doc-icon-height`, map `base`, `md` | `38px`, `44px` | idem (10) |
| `$doc-col-version`, `$doc-col-date` | `90px`, `150px` | colonnes d'une ligne de document (10) |
| `$doc-col-size`, `$doc-col-action` | `80px`, `140px` | idem (10) |
| `$icon-size-sm` | `16px` | loupe, flèche de téléchargement (10) |
| `$row-min-height` | `60px` | ligne de document, de joueur, de question (10, 12, 14) |
| `$event-date-width` | `110px` | colonne de date des prochaines compétitions (11, 12) |
| `$team-photo-height`, map `base`, `md` | `180px`, `280px` | photo d'équipe d'une fiche (12) |
| `$partner-logo-height-sm` | `56px` | emplacement d'un logo sous `md` (13) |
| `$partner-logo-height`, map `institutions`, `federations`, `officiels`, `locaux` | `96px`, `80px`, `72px`, `64px` | idem à partir de `md`, clés = `Niveau` (13) |
| `$filter-logo-rest` | `grayscale(1)` | logo au repos, sans filtre au survol et au focus (13) |
| `$faq-width` | `820px` | liste des questions (14) |
| `$contact-aside-width` | `440px` | colonne des coordonnées (14) |

Aucune couleur, aucun rayon, aucune ombre ni aucun mouvement nouveau.

**Correspondances avec l'existant** (les lots 8 à 14 les lisent ici) :

| Dans les maquettes | Token à employer |
|---|---|
| titres de page (52, 56, 46, 40 / 28, 30, 26) | `display-title(h1)` |
| titres de section (22, 24 / 19), « Devenir partenaire », « Message envoyé », accroche de la méthode | clé `h3` |
| noms d'un membre, d'un joueur, d'une sélection (15 à 19) | `titre-carte-sm` |
| citation (24 / 17) · paragraphe de mission (17) | `citation` · `article` |
| textes 15 à 19 · 13,5 à 14,5 · sur-titres et libellés 11,5 à 13 | `lead` ou `body` · `label` · `meta` |
| `#FFF`, `#141414`, `#4A4A4A`, `#E4E4E4`, `#C8C8C8` (traits), `#F0F0F0`, `#F7F7F7` | `$color-surface`, `$color-ink`, `$color-ink-2`, `$color-line`, `$color-line-strong`, `$color-surface-neutral`, `$color-surface-alt` |
| fond anthracite du bandeau · texte `#C8C8C8` sur fond sombre | `$color-dark-2` · `$color-on-dark-soft` |
| texte `#8A8A8A` sous 14 px (contraste insuffisant) | `$color-ink-3` |
| erreurs `#B80D23` · bordure en erreur · coche du succès | `$color-red-text` · `$color-red` · `$color-green` |
| `.06em` · `.05em` · `.08em` | `$tracking-status` · `$tracking-button` · `$tracking-kicker` |
| 1200 px de contenu éditorial · 680 à 720 px · 620 px · 900 px | `$article-figure-width` · `$reading-width` · `$intro-max` · `$hero-content-max` |
| filtre latéral des textes 260 px · vignette mobile d'une sélection 96 px | `$admin-sidebar` · `$news-thumb` |
| pastille de rang 28 · colonne de rang 36 · avatar 40 et 44 · coche 48 | `$avatar-xs` · `$avatar-sm` · `$control-sm`, `$control-md` · `$icon-box` |
| boutons et liens de 52 px · pastilles de filtre de 36 px | `$control-lg` · `$control-sm` |
| rayons 3 · 8 · 10 · 18 à 22 px | `$radius-chip` · `$radius-box` · `$radius-card` · `$radius-pill` |
| espacements 6, 10, 14, 18, 22 px · 72 px | arrondis à la clé supérieure de `$space` · `sp(18)` |

Rangs du palmarès : la maquette remplit la pastille avec le métal, sur texte blanc (contraste insuffisant, et contraire à
« liseré métal, jamais en aplat »). Le lot 11 emploie une bordure `$color-gold`, `$color-silver` ou `$color-bronze` et un
chiffre en `$color-ink`. Le QR du contact (136 px) est la propriété `taille` de `Qr`, pas un token.

- [ ] **Étape 1** : dans `tokens.test.ts`, une ligne du `test.each` « expose %s avec la valeur %s » par dimension et par
  clé de map (`map.get($portrait-width, 'base')`, etc.) et pour `$filter-logo-rest` ; une ligne du `test.each` « ajoute
  %s à l'échelle typographique » par clé typographique.
- [ ] **Étape 2** : `make test-cible T=apps/web/src/styles` : rouge. Ajouter les tokens : vert.
- [ ] **Étape 3** : `make lint` ; cocher ; commit.

### Tâche 2 : registre des fiches et envoi de formulaire dans le proxy

**Fichiers :**
- Modifier : `src/fiches/registre.ts`, `src/proxy.ts`
- Test : `src/fiches/registre.test.ts`, `src/proxy.test.ts`

**Interfaces :**
- Consomme : `cibleFiche(chemin): Cible | null`, `lireEtat(api)` (inchangés).
- Produit : les entrées ci-dessous (consommées par les lots 8 à 14 ; les routes d'état viennent des lots 3 à 7).

| Chemin sans langue | `api` |
|---|---|
| `/federation/bureau` | `/api/v1/etats/federation/bureau` |
| `/federation/textes` | `/api/v1/etats/federation/textes` |
| `/selections` | `/api/v1/etats/selections` |
| `/selections/<slug>`, identifiant `^[A-Za-z0-9_-]{1,200}$` comme les articles | `/api/v1/etats/selections/<slug>` |
| `/partenaires` | `/api/v1/etats/partenaires` |
| `/contact` | `/api/v1/etats/contact` |

**Ce que Next 16.5.3 envoie** (vérifié dans `node_modules/next/dist`, fichiers
`server/lib/server-action-request-meta.js` et `client/components/router-reducer/reducers/server-action-reducer.js`) :

- avec JavaScript : `fetch` en **POST** à l'adresse de la page affichée, paramètres compris, avec les en-têtes
  `next-action`, `accept: text/x-component` et `next-router-state-tree` ;
- sans JavaScript : envoi natif du formulaire en **POST** `multipart/form-data` à la même adresse, sans en-tête
  `next-action` ;
- `HEAD` et `GET` ne déclenchent jamais d'action.

La méthode est donc le seul signe commun aux deux cas. **Règle** : pour un `POST`, l'état n'est pas lu (aucun appel à
l'API) et la requête suit les règles d'une page présente. Exception conservée : un identifiant refusé par le registre
(cible `{ etat: 'introuvable' }`) répond 404 quelle que soit la méthode, car c'est la forme de l'adresse qui est refusée,
pas l'état de la page. La porte des démonstrations, la redirection 308 de `/fr` (qui garde méthode et corps) et le
traitement des en-têtes `x-fbse-*` ne changent pas. Le `matcher` non plus. Commenter la règle à côté de la condition.

Un `POST` sur une fiche absente atteint donc la page, qui lit l'API : celle-ci répond 404 ou 410 sans contenu, et la
page appelle `notFound()`. Rien de retiré ne peut être affiché ; seul le statut d'un `POST` diffère.

- [ ] **Étape 1** : tests.
  - `registre.test.ts` :
    - lignes ajoutées à « %s est une fiche » : les six adresses avec leur `api` ; `/selections/tekken-8-open` ;
      `/selections/x.png`, `/selections/..` et `/selections/<201 caractères>` → `INTROUVABLE` ;
    - « %s n'est pas une fiche » : retirer `/contact` ; ajouter `/federation`, `/federation/bureau/x`,
      `/federation/textes/x`, `/partenaires/x`, `/contact/x`, `/selections/`, `/selections/a/b`.
  - `proxy.test.ts`, adapter l'existant : `/contact` devient une fiche. Les tests « réécrit », « efface x-fbse-chemin »,
    « ne ferme pas » et « aucune demande » qui l'emploient hors du bloc `fiches` (sans `API_URL`, ils lèveraient)
    passent à `/jeux`, `/en/jeux`, `/jeux/demo` ; « aucune demande » couvre `/`, `/federation`, `/en/federation`, `/jeux`.
    Les redirections `/fr/contact` restent : elles n'appellent pas l'API.
  - `proxy.test.ts`, ajouts dans `describe('fiches')` (fausse API déjà en place ; `passer` accepte la méthode) :
    - « GET sur %s lit %s » : les six adresses, la fausse API répondant 410 → statut 410, `demandes` = la route d'état ;
    - « API injoignable : %s répond 503 » : ajouter `/federation/bureau`, `/federation/textes`, `/selections`,
      `/selections/x`, `/partenaires`, `/contact`, `/en/contact` ; et « %s répond 200 en panne » : `/federation`,
      `/en/federation` ;
    - « un POST n'est pas réécrit selon l'état (%i) » : API à 404, 410, 500 sur `/contact`, `/en/contact`,
      `/selections/x`, `/actualites` → statut 200, réécriture normale (`/fr/contact`) ou `x-middleware-next`,
      `demandes` vide ;
    - « un POST passe quand l'API est injoignable » (`API_URL=http://127.0.0.1:1`) → 200 ;
    - « un POST garde ses paramètres » : `/contact?objet=presse` → `/fr/contact?objet=presse` ;
    - « un POST sur /demo/fiche/panne n'est pas remplacé par la page indisponible » ;
    - « un identifiant refusé reste 404 en POST » : `/selections/x.png`, `/en/selections/%C3%A9` → 404, réécrit vers
      `_fiche-introuvable` ;
    - « %s reste réécrit selon l'état » : `HEAD`, `PUT`, `DELETE` sur `/contact` avec API à 410 → 410 ;
    - « un POST n'ouvre pas les démonstrations en production » : `/demo/fiche/retire` → 404, `demandes` vide ;
    - « un POST reçoit la langue et perd x-fbse-chemin » : `/en/contact` avec `x-fbse-chemin` envoyé → langue `en`,
      en-tête absent.
- [ ] **Étape 2** : `make test-cible T="apps/web/src/fiches apps/web/src/proxy.test.ts"` : rouge. Implémenter : vert.
- [ ] **Étape 3** : `make lint`, `make typecheck` ; cocher ; commit.

### Tâche 3 : adresse de secours

**Fichiers :**
- Modifier : `src/config/site.ts`
- Test : `src/config/site.test.ts`

**Interfaces :**
- Produit : `export const SITE: { reseaux: …; courrielSecours: string }`, `courrielSecours: 'contact@fbse.bj'`
  (affichée par le lot 14 quand la base est injoignable ; écrite dans le code, jamais lue dans l'API).

- [ ] **Étape 1** : test « l'adresse de secours est écrite dans le code, sans appel à l'API » :
  `expect(SITE.courrielSecours).toBe('contact@fbse.bj')`. Rouge (`make test-cible T=apps/web/src/config`).
- [ ] **Étape 2** : ajouter le champ et l'ajuster au commentaire de `SITE` : vert.
- [ ] **Étape 3** : `make typecheck` ; cocher ; commit.

---

### Tâche 4 : mois, mention de langue et balises de partage

**Fichiers :**
- Modifier : `src/i18n/formats.ts`, `src/i18n/metadonnees.ts`, `src/composants/LangNotice/LangNotice.tsx`,
  `docs/composants/c-lang-notice.md`
- Test : `src/i18n/formats.test.ts`, `src/i18n/metadonnees.test.ts`, `src/composants/LangNotice/LangNotice.test.tsx`

**Interfaces :**
- Produit :

```ts
export function formaterMois(mois: string, langue: Langue): string;   // 'AAAA-MM' : « févr. 2027 » / « Feb 2027 » (lots 8, 11, 12)
type Partage = { …; publieLe?: string };   // absent : og:type « website » et aucune balise article:published_time (lot 12)
type Proprietes = { langue: Langue; langueServie: Langue; children?: ReactNode };   // LangNotice (lots 8 à 14)
```

`formaterMois` : mois court et année, bâti en UTC pour ne jamais glisser d'un mois. `LangNotice` sans enfant : la seule
mention, sans `div` vide ; langues égales et sans enfant : rien.

- [ ] **Étape 1** : tests, vus en échec : `écrit le mois et l'année` (`2024-05` → « mai 2024 » / « May 2024 », `2027-02` →
  « févr. 2027 ») ; `sans date de parution : type website, aucune date` ; `avec une date : inchangé` (l'article garde ses
  balises) ; `sans contenu : la mention seule` ; `sans contenu et dans la bonne langue : rien`.
- [ ] **Étape 2** : implémenter ; `make typecheck` ; `make test-cible T="apps/web/src/i18n apps/web/src/composants/LangNotice"` vert.
- [ ] **Étape 3** : cocher ; commit.

---

### Tâche 5 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] Tests ciblés du lot :
  `make test-cible T="apps/web/src/styles apps/web/src/fiches apps/web/src/config apps/web/src/proxy.test.ts"`.
- [ ] `make test-cible T=apps/web/src` une fois : aucun autre test ne dépendait de `/contact` hors registre.
- [ ] `make coverage-diff BASE=feature/federation` : 100 % du code modifié.
- [ ] `make check-generated` et `make migrations-check` : sans objet (ni API, ni modèle), attendus verts.
- [ ] `make poids` vert, plafonds inchangés.
- [ ] `make e2e ARGS="tests/demo/c-form.spec.ts"`, avec le jeton e2e du superviseur : envoi avec et sans JavaScript.
- [ ] Périmètre : `make devteam-perimetre LOT=2-outils-web PLAN=docs/superpowers/plans/federation/2-outils-web.md BASE=origin/feature/federation` ;
  attendu : « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée, jamais le plan modifié pour la faire
  disparaître).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
