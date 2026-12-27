# Ouverture des lieux, des communautés et des associations — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : « Lieux », « Communautés » et « Associations » sont ouverts ensemble sur tout le site, les liens du § 10
existent, aucun lien ne mène ailleurs qu'en 200 (ou 302 pour un lien de groupe), et le § 14 est parcouru critère par critère.

**Architecture** : l'ouverture tient au registre (`src/config/navigation.ts`) : en-tête, pied, raccourcis 404 et les liens
déjà écrits avec `adresseDisponible` le suivent. Restent à écrire : logos et « Toutes les associations » de l'accueil,
« Voir tout » filtré des communautés d'un jeu, club d'une team, lieu habituel. Aucun changement d'API.

**Stack** : Next.js (composants serveur), Vitest avec fausse API `node:http`, Playwright.

**Spec** : `docs/superpowers/specs/2026-12-27-3c-lieux-communautes-associations.md` (§ 17 ; elle fait autorité). Plan de la
mission `lieux-communautes`, lot `14-ouverture`, 14e de 14 lots.

## Exécution

- **Mission** : `lieux-communautes` · **Issue** : à créer
- **Branche** : `feature/lieux-communautes-14-ouverture` · **Base** : `feature/lieux-communautes` · **Profil** : complet
- **Dépendances** : lots 1 à 13 fusionnés dans la base avant de démarrer.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne, Conventional
  Commits en français, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon, aucun commit sans
  demande explicite. Jamais de commit sur `develop`, `main` ou `feature/lieux-communautes`, jamais de `--force`, jamais de
  `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [x] **Tâche 1** Accueil : logos des associations et « Toutes les associations » · `feature/lieux-communautes-14-ouverture`
- [x] **Tâche 2** Page d'un jeu : « Voir tout » des communautés
- [x] **Tâche 3** Club d'une team et lieu habituel (test du lieu passé d'emblée : le lot 12 liait déjà)
- [ ] **Tâche 4** Ouverture des trois clés et tests unitaires
- [ ] **Tâche 5** Tests navigateur existants
- [ ] **Tâche 6** Parcours d'ensemble
- [ ] **Tâche 7** En-tête en anglais, poids, contrôle visuel, § 14, README des specs
- [ ] **Tâche 8** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours de
tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la prochaine étape.

## Fichiers du lot (exclusifs)

Registre, proxy, habillage, accueil, pages :

- `apps/web/src/config/**`
- `apps/web/src/fiches/**`
- `apps/web/src/proxy.test.ts`
- `apps/web/src/composants/SiteHeader/**`
- `apps/web/src/composants/SiteFooter/**`
- `apps/web/src/composants/Introuvable/**`
- `apps/web/src/composants/LogoRow/**`
- `apps/web/src/composants/CommunityCard/**`
- `apps/web/src/composants/CommunityList/**`
- `apps/web/src/i18n/dictionnaires/habillage.*`
- `apps/web/src/i18n/dictionnaires/erreurs.*`
- `apps/web/src/i18n/dictionnaires/accueil.*`
- `apps/web/src/i18n/dictionnaires/fiche-jeu.*`
- `apps/web/src/app/[langue]/(site)/page.tsx`
- `apps/web/src/app/[langue]/(site)/page.test.tsx`
- `apps/web/src/app/[langue]/(site)/page-sections.tsx`
- `apps/web/src/app/[langue]/(site)/jeux/**`
- `apps/web/src/app/[langue]/(site)/teams/**`
- `apps/web/src/app/[langue]/(site)/lieux/**`
- `apps/web/src/app/[langue]/(site)/communautes/**`
- `apps/web/src/app/[langue]/(site)/associations/**`
- `apps/web/src/styles/**`

Composants des lots 8, 9 et 13 (défaut vu sur les vraies pages seulement) :

- `apps/web/src/composants/VenueDirectory/**`
- `apps/web/src/composants/VenueHeader/**`
- `apps/web/src/composants/VenueGallery/**`
- `apps/web/src/composants/VenueSpecs/**`
- `apps/web/src/composants/VenueContact/**`
- `apps/web/src/composants/CommunityDirectory/**`
- `apps/web/src/composants/CommunityHeader/**`
- `apps/web/src/composants/JoinLinks/**`
- `apps/web/src/composants/AssociationDirectory/**`
- `apps/web/src/composants/AssociationHeader/**`
- `apps/web/src/composants/ClubTeams/**`
- `apps/web/src/composants/TeamHeader/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-venue-*/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-community-directory/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-community-header/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-join-links/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-association-*/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-club-teams/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-team-header/**`
- `apps/web/e2e/tests/demo/c-venue-*.spec.ts`
- `apps/web/e2e/tests/demo/c-community-directory.spec.ts`
- `apps/web/e2e/tests/demo/c-community-header.spec.ts`
- `apps/web/e2e/tests/demo/c-join-links.spec.ts`
- `apps/web/e2e/tests/demo/c-association-*.spec.ts`
- `apps/web/e2e/tests/demo/c-club-teams.spec.ts`
- `apps/web/e2e/tests/demo/c-team-header.spec.ts`
- `docs/composants/c-venue-*.md`
- `docs/composants/c-community-directory.md`
- `docs/composants/c-community-header.md`
- `docs/composants/c-join-links.md`
- `docs/composants/c-association-*.md`
- `docs/composants/c-club-teams.md`
- `docs/composants/c-team-header.md`

Accueil, seulement si le lien « Toutes les associations » l'exige :

- `apps/web/src/app/[langue]/(site)/page.scss`

Bout en bout et documents :

- `apps/web/e2e/outils/adresses.json`
- `apps/web/e2e/tests/*.spec.ts`
- `docs/superpowers/specs/README.md`
- `docs/superpowers/plans/lieux-communautes/14-ouverture.md` (ce plan : Avancement)

Ajoutés par l'issue (commentaires du lead dev), chacun pour le seul point indiqué :

- `apps/web/src/i18n/dictionnaires/accueil-cartes.*` (libellé « lieux référencés » seulement)
- `docs/composants/c-community-card.md`
- `docs/composants/c-community-list.md`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-community-card/**` (cas à zéro membre seulement)
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-community-list/**` (idem)
- `apps/web/e2e/tests/demo/c-community-card.spec.ts` (idem)
- `apps/web/e2e/tests/demo/c-community-list.spec.ts` (idem)

## Fichiers en lecture seule

- `apps/api/**` (les `demo.py` se lisent pour les adresses de démonstration), `apps/web/src/api/**`
- `apps/web/src/proxy.ts`, `apps/web/e2e/outils/*.ts`, `apps/web/poids/**`, `scripts/**`, `make/**`, `compose*.yml`, `docker/**`
- `apps/web/src/app/[langue]/(site)/federation/**`, les autres pages
- `apps/web/src/composants/SharePanel/**` et `ShareCard/**` ; `design/**`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue** (jamais de modification de ces fichiers depuis ce lot).

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base, de l'ORM ni de `fetch` (fausse API par `node:http`).
  Ne jamais modifier le code de production pour faire passer un test (le signaler). 100 % du code modifié couvert. Ni
  `retry` ni attente fixe. Commandes : cibles `make` seulement (`git grep` pour chercher).
- Un test unitaire **pose lui-même** l'état du registre qu'il suppose, ouvert ou fermé, et le rend après chaque test.
- Composants serveur, liens utilisables sans JavaScript, tokens existants, aucun texte en dur, FR et EN.
- Aucun nom ni adresse de démonstration dans le code de production.
- **Aucun test ne suit une redirection externe** : il lit `Location` (arbitrage du § 17).
- Plafonds de `scripts/poids-plafonds.json` inchangés. Signatures du § 17 inchangées.
- Dans un test navigateur, attendre `attendreHydratation` avant de cliquer un contrôle repris par React.
- Les lignes citées ci-dessous datent d'avant les lots 1 à 13 : **relire chaque fichier** avant de l'écrire.

## Points de revue

1. Les trois clés s'ouvrent dans le même commit, avec `adresses.json` ; aucun état où une seule est ouverte.
2. Registre fermé : aucun lien interne vers les trois sujets. Ouvert : aucun lien mort, `/k/…` compris.
3. Jeu désactivé : pas de « Voir tout » des communautés, les lignes gardent leur lien.
4. Élément non publié : absent de l'accueil, du jeu, de la team, du lieu habituel ; sa fiche répond 404.
5. L'adresse d'un groupe n'apparaît dans aucune page (charge RSC comprise).
6. Aucun test existant n'est affaibli : une liste ou un compte change, l'assertion reste exacte.
7. Accueil, jeu et team inchangés par ailleurs ; en-tête sur une ligne à 1280 px en anglais.

Pour toute UI : un test de bout en bout **et** un contrôle visuel à 375, 768, 1024, 1440 et 1920 px, FR et EN.

---

### Tâche 1 : accueil, logos des associations et « Toutes les associations »

**Fichiers :**
- Modifier : `(site)/page-sections.tsx`, `apps/web/src/i18n/dictionnaires/accueil.{fr,en}.ts`
- Test : `(site)/page.test.tsx`

**Interfaces :**
- Consomme : `Accueil['associations']` (`{ slug, nom, sigle, image }`, publiées seulement depuis le lot 6) ;
  `adresseDisponible('associations', langue, slug?)` ; `LogoRow` (porte déjà `href`) ; `Lien` de `page-sections.tsx`.
- Produit : `textesAccueil(langue).associations.tout` : « Toutes les associations » / « All associations ».

Placement : le lien « tout » vient **dans le contenu, sous la rangée de logos** (classe `p-accueil__tout`) ; l'emplacement
`action` garde le seul bouton « Affilier mon association » (`accueil.spec.ts` le vise par `.p-accueil__action a`), et
`page.scss` ne change que si le rendu l'exige. Registre fermé : ni lien ni nœud vide. Retirer le commentaire « la page d'une association vient
avec la spec 3c ».

Cartes et « Annuaire des communautés » : `Communautes` les écrit déjà avec `adresseDisponible` ; rien à changer, les
tests du registre les prouvent. Vérifier que le chiffre « lieux » dit « lieux » et non « lieux partenaires » (lot 6).

- [ ] **Étape 1** : dans `page.test.tsx`, ajouter au tableau « reçoit ses liens » la ligne
  `['associations', complet, ['/associations/s1', '/associations/s2', '/associations']]` (FR et EN) ; test « les rangées
  de logos sont nommées » : poser le registre et attendre, dans l'ordre,
  `['/associations/s1', '/associations/s2', '/associations', '/contact?objet=affiliation']` ouvert, et
  `['/contact?objet=affiliation']` avec `associations` fermée ; texte du lien exact en FR et EN. Voir échouer :
  `make test-cible T="apps/web/src/app/[langue]/(site)/page.test.tsx"`.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/app/[langue]/(site)/page.test.tsx apps/web/src/i18n"` vert ; cocher ;
  commit `feat(web): lie les associations depuis l'accueil`.

---

### Tâche 2 : page d'un jeu, « Voir tout » des communautés

**Fichiers :**
- Modifier : `(site)/jeux/[slug]/page.tsx`
- Test : `(site)/jeux/[slug]/page.test.tsx`

**Interfaces :**
- Consomme : `jeu.actif`, `jeu.slug` ; paramètre `jeu` de `/communautes` (§ 17).
- Produit : `tout` du bloc communautés = `/communautes?jeu=<slug>` (localisé) si le jeu est actif et la page ouverte,
  sinon absent. Même règle que les teams (`annuaire`). Les lignes de `CommunityList` gardent leur lien.

- [ ] **Étape 1** : tests. Dans « pages ouvertes », `${prefixe}/communautes` devient `${prefixe}/communautes?jeu=tekken-8` ;
  « tournois %s, communautés %s » et « tout ouvert » de même ; nouveau test « communautés ouvertes, jeu désactivé : pas de
  « Voir tout », bloc et liens des lignes présents ». Les tests des teams (« “Voir tout” filtré », « jeu désactivé ») posent
  désormais `ouvrir(false, false)` avant `ouvrirProfils`, et « registre fermé » pose lui-même les quatre pages fermées.
  Voir échouer.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/app/[langue]/(site)/jeux"` vert ; cocher ; commit
  `feat(web): filtre le « Voir tout » des communautés d'un jeu`.

---

### Tâche 3 : club d'une team et lieu habituel

**Fichiers :**
- Modifier : `(site)/teams/[slug]/page.tsx`, `(site)/communautes/[slug]/page.tsx` (seulement s'il ne lie pas déjà)
- Test : leurs `page.test.tsx`

**Interfaces :**
- Consomme : `TeamHeader` `adresseClub?: Adresse` (lot 13) ; `FicheTeam.club: { slug, nom, sigle } | null` (lot 6) ;
  `CommunityHeader` `adresseLieu: Adresse` (lot 9) ; `FicheCommunaute.lieu: { slug, nom } | null` (nul si non publié).
- Produit : `adresseClub={(s) => adresseDisponible('associations', langue, s)}` et
  `adresseLieu={(s) => adresseDisponible('lieux', langue, s)}`.

- [ ] **Étape 1** : tests des deux pages, FR et EN : registre ouvert → un `href` exact vers
  `/associations/<slug>` (team) et `/lieux/<slug>` (communauté) ; fermé → nom écrit, aucun `href` ; `club` ou `lieu` nul →
  aucune mention. `teams/[slug]/page.test.tsx` ajoute `associations` à `DISPONIBLES` et la rend après chaque test. Voir
  échouer (le test du lieu peut passer d'emblée si le lot 12 a écrit l'adresse ainsi : le noter).
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/app/[langue]/(site)/teams apps/web/src/app/[langue]/(site)/communautes"`
  vert ; cocher ; commit `feat(web): mène au club d'une team et au lieu habituel`.

---

### Tâche 4 : ouverture des trois clés et tests unitaires

**Fichiers :**
- Modifier : `apps/web/src/config/navigation.ts` (`disponible: true` sur `lieux`, `communautes`, `associations`),
  `apps/web/e2e/outils/adresses.json` (`/lieux`, `/communautes`, `/associations`)
- Test : voir la liste

`NAVIGATION` (déjà « communautes ») et `PIED` (« associations » en dernier de la colonne « base », lot 6) ne changent pas.
`raccourcis.ts` ne change pas : « Communautés » devient le 2e raccourci et « Équipes nationales » sort par la seule
ouverture. Vérifier les libellés `habillage.*` et `erreurs.*` en FR et EN.

**Tests qui supposent ces pages fermées** (état au 2026-12-27) :

| Fichier | Attente à changer |
|---|---|
| `src/config/navigation.test.ts`, « pages disponibles » | la liste gagne les trois clés, à leur place dans `PAGES` ; titre du test |
| `src/composants/SiteHeader/SiteHeader.test.tsx`, « le registre réel montre… » | `/jeux, /joueurs, /teams, /communautes, /federation, /actualites` |
| `src/composants/SiteFooter/SiteFooter.test.tsx`, « registre réel » | colonne Base : `/joueurs, /teams, /lieux, /communautes, /jeux, /associations` |
| `(site)/page.test.tsx`, `(site)/jeux/[slug]/page.test.tsx`, `(site)/teams/[slug]/page.test.tsx` | traités aux tâches 1 à 3 ; relancer |
| `Introuvable/Introuvable.test.tsx`, `raccourcis.test.ts` | posent leur état : ne cassent pas ; **ajouter** le cas du registre réel |

Puis chercher le reste, tests des lots 11 à 13 compris (« aucun lien vers les pages des autres ») :
`git grep -nE "PAGES\.(lieux|communautes|associations)|disponible|(lieux|communautes|associations)" -- 'apps/web/src/**/*.test.ts*'`.
`NavLinks.test.tsx` emploie déjà un registre complet.

- [ ] **Étape 1** : modifier les tests du tableau ; ajouter :
  - `navigation.test.ts` : les trois clés sont disponibles ;
  - `raccourcis.test.ts` : sur une copie du registre réel (sans la modifier), `joueurs, communautes, federation, actualites` ;
  - `SiteHeader.test.tsx` : en EN, `/en/communautes` présent, ni `/en/lieux` ni `/en/associations` dans l'en-tête ;
  - `proxy.test.ts` : ajouter `/lieux`, `/lieux/x`, `/en/lieux`, `/communautes`, `/communautes/x`, `/associations`,
    `/associations/x` aux tables « API injoignable … 503 » et « GET sur %s lit %s » (`/api/v1/etats/…`), et un 404 par
    sujet. Aucune attente ne doit supposer que `/lieux` n'est pas une fiche (le lot 6 l'a fermé ; sinon corriger ici).
  Voir échouer : `make test-cible T="apps/web/src/config apps/web/src/composants"`.
- [ ] **Étape 2** : ouvrir le registre et compléter `adresses.json`.
- [ ] **Étape 3** : `make test-cible T="apps/web/src"` et `make typecheck` verts ; cocher ; commit
  `feat(web): ouvre les lieux, les communautés et les associations`.

---

### Tâche 5 : tests navigateur existants

**Fichiers (test seul) :** `apps/web/e2e/tests/{habillage,navigation,erreurs,jeu,accueil,fiches}.spec.ts`, et ceux des
lots 11 à 13 qui attendent l'absence d'un lien (`git grep -nE "lieux|communautes|associations" -- apps/web/e2e/tests`).

Préalable : `make agent-up LOT=14-ouverture PROFIL=complet BASE=feature/lieux-communautes`, `make e2e-fixtures`, jeton e2e.

| Fichier | Changement |
|---|---|
| `habillage.spec.ts`, parcours des liens | `modele()` regroupe `/lieux/:slug`, `/communautes/:slug`, `/associations/:slug` et `/qr/{prefixe}/{code}` (avec ou sans service) ; `ouverts` attend les six pages ; **`/k/<code>/<service>` (et sous `/en`) : statut 302, `Location` en `https` vers un hôte des six plateformes du § 6, jamais ouvert ni suivi** ; durée à re-mesurer, `setTimeout` ajusté avec la mesure en commentaire |
| `habillage.spec.ts`, boucles 44 px et fil d'Ariane | ajouter les six pages (FR, EN) ; fil : seulement les pages qui en portent un (les lire) |
| `navigation.spec.ts`, pied « Base » | six adresses dans l'ordre du pied ; cliquer le lien `/jeux` par son `href`, plus `liens.last()` ; titre |
| `navigation.spec.ts`, en-tête autour de 1280 | 6 rubriques ; `/en/jeux` compris |
| `navigation.spec.ts`, rubriques | cas « Communautés » / « Communities » avec la fiche `tekken-cotonou` : `aria-current` `page` puis `true` |
| `erreurs.spec.ts` | 2e raccourci `${prefixe}/communautes` ; aucun vers `/selections` |
| `jeu.spec.ts` | seuls les tournois restent fermés ; « Voir tout » des communautés = `${prefixe}/communautes?jeu=<slug>` ; chaque ligne est un lien en 200 ; un jeu désactivé de la démonstration n'a pas ce « Voir tout » |
| `accueil.spec.ts` | 4 cartes avec un lien en 200 ; « Annuaire des communautés » ; 6 logos liés ; « Toutes les associations » ; tuile « lieux » égale à l'API |
| `fiches.spec.ts` | adresse inconnue puis élément non publié de démonstration des trois sujets : 404, FR et EN |

- [ ] **Étape 1** : modifier les tests ; adresses et éléments non publiés lus dans les `demo.py` ou par l'API.
- [ ] **Étape 2** : `make e2e ARGS="tests/habillage.spec.ts tests/navigation.spec.ts tests/erreurs.spec.ts tests/jeu.spec.ts tests/accueil.spec.ts tests/fiches.spec.ts"`
  vert, plus chaque fichier des lots 11 à 13 retouché. Un défaut de production : corrigé dans les fichiers du lot, test
  d'abord ; hors lot : signalé.
- [ ] **Étape 3** : cocher ; commit `test(web): adapte les parcours à l'ouverture des lieux, communautés et associations`.

---

### Tâche 6 : parcours d'ensemble

**Fichiers :**
- Créer : `apps/web/e2e/tests/parcours-3c.spec.ts` (les traversées entre pages ; le détail de chaque page reste dans son
  fichier)

Chaque test en `/` et `/en`, sans JavaScript (`javaScriptEnabled: false`) sauf mention ; adresses lues par l'API.

- [ ] « accueil → communauté → groupe » : carte de l'accueil, fiche, bouton du premier lien : son `href` est `/k/<code>/<service>` ;
  `request.get(href, { maxRedirects: 0 })` → 302, `Location` en `https`, `cache-control` sans mise en cache ; le `href` n'est
  jamais l'adresse du groupe, absente aussi du HTML de la fiche (`page.content()`).
- [ ] « affiche » : `/qr/k/tkc/wa` répond 200 et montre l'adresse courte ; `.svg` et `.png` répondent 200.
- [ ] « jeu → annuaire filtré → fiche → lieu habituel » : puce du jeu présente ; fiche, puis lieu, chacun en 200.
- [ ] « pied → lieu → itinéraire et tournoi » : `/lieux`, fiche `cyber-akpakpa` ; « Itinéraire » vers `www.google.com/maps`
  (lu, non suivi) ; « Déclarer un tournoi » → `/contact?objet=tournoi`, objet présélectionné.
- [ ] « team → club → team » : d'une team affiliée à la fiche du club, puis retour par « Teams du club ».
- [ ] « accueil → associations » : un logo, puis « Toutes les associations » ; la fiche d'une association sans team n'a pas
  de bloc « Teams du club ».
- [ ] « signaler un lien » : la page du contact porte `objet=signalement` et le champ prérempli avec `/communautes/<adresse>`.
- [ ] « non publié » : l'élément non publié de chaque sorte est absent de son annuaire (recherche par son nom : aucun
  résultat) et sa fiche répond 404.
- [ ] « confidentialité » : version 0.4 affichée en FR et en EN.
- [ ] `verifierAccessibilite` et débordement nul sur les six pages (avec JavaScript), aux cinq largeurs du projet Playwright.
- [ ] `make e2e ARGS="tests/parcours-3c.spec.ts"` vert ; cocher ; commit `test(web): parcourt les lieux, communautés et associations`.

---

### Tâche 7 : en-tête en anglais, poids, contrôle visuel, § 14, README

**Fichiers :**
- Modifier : `apps/web/e2e/tests/navigation.spec.ts`, `docs/superpowers/specs/README.md` ; `SiteHeader/site-header.scss` ou
  `src/styles/**` seulement si un défaut est mesuré

- [ ] En-tête : dans le test « sur une ligne autour de son seuil », pour `/jeux` **et** `/en/communautes`, à 1280 px : 6
  rubriques sur une ligne, hauteur 72, et bord droit de `.c-site-header__nav` ≤ bord gauche de `.c-site-header__actions`.
  Un échec se corrige par les espacements existants, jamais en masquant une entrée ni en déplaçant le seuil sans le signaler.
- [ ] `make poids` vert. Pages touchées : `/`, `/jeux/tekken-8`, `/teams/cotonou-titans` ; relevé aussi des six pages des
  lots 11 à 13 (type standard) et du budget `images` de l'accueil. Noter les chiffres dans le rapport. Un dépassement se
  corrige dans le code du lot ; plafonds et `poids/**` inchangés.
- [ ] Contrôle visuel à 375, 768, 1024, 1440 et 1920 px, FR et EN : accueil (sections communautés et associations), jeu,
  team, en-tête, menu, pied à six entrées « Base », 404, les six pages. Comparer à `design/screens/L3-base/{Lieux,Communautés}.jpg`
  et `design/screens/L1-accueil-actualites/Accueil.jpg` à 375 et 1440, § 4 de la spec compris.
- [ ] Parcourir le tableau ci-dessous : pour chaque critère, nommer le test qui le prouve ; un critère sans preuve est
  complété (dans les fichiers du lot) ou signalé.

| Critère du § 14 | Prouvé par | Contrôle du lot 14 |
|---|---|---|
| Lien sans date absent partout, court en 404 ; daté, visible aussitôt | 1, 3, 6, 12 (tests unitaires et d'API) | relecture des tests |
| Adresses refusées à l'écriture, 404 si en base | 1, 3 | relecture |
| `/k/tkc/wa` et son QR ; le même QR suit un changement | 1, 7, 6 | parcours « affiche », « groupe » |
| Aucun responsable de communauté ni membre nommé ; contact d'un lieu seulement sur sa fiche, avec accord | 2, 3, 6, 11 | points de revue |
| Non publié absent partout ; fiche, état, lien en 404 | 2, 3, 4, 6 | « non publié », `fiches.spec` |
| Recherche, filtres, tri, pagination, sans JavaScript | 6, 11, 12, 13 | e2e des annuaires (CI) |
| Totaux des communautés ; aucun résultat, base vide, panne | 6, 12 (11, 13) | relecture |
| Blocs vides, seuls, cumulés | 11, 12, 13 | relecture |
| « Itinéraire » avec et sans coordonnées ; photos sans JavaScript et au clavier | 8, 11 | « itinéraire » |
| Panneau Partager par choix ; les autres inchangés | 7, 12 | `partage.spec` (CI) |
| Brouillons et annulés nulle part ; `page` prérempli, externe ignoré | 3, 6 ; 5, 12 | « signaler un lien » |
| Captures à 375 et 1440 ; aucun débordement à 768, 1024, 1920, FR et EN | 8, 9, 11, 12, 13 | contrôle visuel, parcours |
| Changements du § 10, pages inchangées par ailleurs, aucun lien mort, confidentialité 0.4 | 5, 6, 10, 13, **14** | tâches 1 à 6 |
| `make poids` vert pour les six pages, plafonds inchangés | 11, 12, 13 | `make poids` |
| Aucune erreur WCAG aux cinq largeurs ; fiche et démonstration par composant | 8, 9, 13, 11, 12 | parcours, `docs/composants/` |
| `ci-ok` vert ; 100 % du code modifié | tous | tâche 8, PR |

- [ ] `docs/superpowers/specs/README.md` : sous « Points à trancher », ajouter : « 4a : lier les tournois des fiches d'un
  lieu et d'une communauté, et leur ajouter « Voir tout » ; décider du texte « lieu » d'un tournoi. »
- [ ] Cocher ; commit `docs(specs): note la suite des lieux et communautés pour la 4a` (un correctif d'en-tête a son
  propre commit `fix(web): …`).

---

### Tâche 8 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src"`.
- [ ] `make coverage-diff BASE=feature/lieux-communautes` : 100 % du code modifié (pas en même temps que `test-cible`).
- [ ] `make check-generated` et `make migrations-check` (sans changement attendu).
- [ ] `make e2e-fixtures`, puis les fichiers e2e touchés avec le jeton du superviseur ; la suite complète est laissée à la
  CI de la PR.
- [ ] `make poids`.
- [ ] Périmètre : `make devteam-perimetre LOT=14-ouverture PLAN=docs/superpowers/plans/lieux-communautes/14-ouverture.md BASE=origin/feature/lieux-communautes` ;
  attendu : « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, poids mesurés, critères du
  § 14 sans preuve, points à signaler.
