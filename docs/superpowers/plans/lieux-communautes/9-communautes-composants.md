# Lot 9 — Composants des communautés — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : livrer `c-community-directory` (`CommunityDirectory`, carte, icône QR et sa modale), `c-join-links`
(`JoinLinks`), `c-community-header` (`CommunityHeader`), les types et les textes des pages communautés. Aucune page
réelle, aucun appel à l'API : tout se prouve dans les démonstrations.

**Architecture** : composants serveur sans état qui reçoivent des données déjà lues. Une seule partie client, `QrGroupe`
(ouverture de la modale), qui ne reçoit que des chaînes. `Dialog`, `SharePanel`, `Button`, `Photo`, `formaterNombre`,
`adresseComplete`, `sansSchema` et `localiser` sont réemployés sans modification.

**Stack** : Next.js 16 (App Router), React 19, TypeScript, SCSS natif, Vitest (+ jsdom, Testing Library), Playwright, axe.

**Spec** : `docs/superpowers/specs/2026-12-27-3c-lieux-communautes-associations.md`, § 4, 6, 8, 9, 14 et 17
(« Organisation du travail » ; elle fait autorité). Maquettes : écrans 20a, 20b, 21a, 21b
(`design/source/Communautés.dc.html`, `design/screens/L3-base/Communautés.jpg`), **corrigées par les § 4 et 6** : ni
responsable, ni membres nommés, plateforme nommée à toutes les largeurs. 21c (choix dans le panneau) est au lot 7.
Plan de la mission `lieux-communautes`, lot 9-communautes-composants, sur 14 lots.

## Exécution

- **Mission** : `lieux-communautes` · **Issue** : à créer
- **Branche** : `feature/lieux-communautes-9-communautes-composants` · **Base** : `feature/lieux-communautes` ·
  **Profil** : complet
- **Dépendances** : aucune.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- Un commit par tâche autorisé sur la branche du lot : Conventional Commits en français, une ligne, sans numéro
  d'issue, sans trailer, jamais de co-auteur IA. Jamais de `--force` ni de `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 2

- [x] **Tâche 1** Types et textes des communautés · `feature/lieux-communautes-9-communautes-composants`
- [ ] **Tâche 2** Icône QR et sa modale (`QrGroupe`)
- [ ] **Tâche 3** `c-community-directory`
- [ ] **Tâche 4** `c-join-links`
- [ ] **Tâche 5** `c-community-header`
- [ ] **Tâche 6** Vérification du lot

> Reprise : (vide)

## Fichiers du lot (exclusifs)

- `apps/web/src/api/communautes*.ts` [nouveau]
- `apps/web/src/i18n/dictionnaires/communautes.*` [nouveau]
- `apps/web/src/composants/CommunityDirectory/**` [nouveau]
- `apps/web/src/composants/CommunityHeader/**` [nouveau]
- `apps/web/src/composants/JoinLinks/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-community-directory/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-community-header/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-join-links/**` [nouveau]
- `apps/web/e2e/tests/demo/c-community-directory.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-community-header.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-join-links.spec.ts` [nouveau]
- `docs/composants/c-community-directory.md` [nouveau]
- `docs/composants/c-community-header.md` [nouveau]
- `docs/composants/c-join-links.md` [nouveau]
- `docs/superpowers/plans/lieux-communautes/9-communautes-composants.md` (ce plan : Avancement)

## Fichiers en lecture seule

Tout le reste, en particulier : `apps/web/src/styles/**` (au lot 8 : un token manquant **se signale**),
`apps/web/src/composants/{Dialog,SharePanel,ShareCard,Qr,Button,Photo,Demo,DirectoryFilters,CommunityCard,CommunityList}/**`,
`apps/web/src/api/{annuaires,fiche-jeu,images,schema.d}.ts`, `apps/web/src/i18n/{formats,dictionnaire,langues}.ts`,
`apps/web/src/{config,fiches}/**`, `apps/web/src/proxy.ts`, `apps/web/e2e/outils/**`, `apps/api/**`.

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. 100 % du code modifié couvert, démonstrations comprises.
- Pas de mock de la base ni de l'ORM ; fabriques pour les données. Ni `retry` ni attente fixe. Ne pas changer le code de
  production pour faire passer un mauvais test : le signaler.
- Toutes les commandes passent par `make` ; `test-cible` et `coverage-diff` ne tournent jamais en même temps.
- Aucun framework CSS ; couleurs, tailles, espacements et points de rupture tirés des tokens seuls ; BEM ; mobile d'abord
  (375 px, puis `mq()`) ; aucun `@import` ; SCSS à côté du composant.
- Composants serveur par défaut ; contenu et liens utilisables sans JavaScript ; aucun texte en dur dans un composant ;
  30 % de longueur en plus pour l'anglais.
- WCAG 2.1 AA (contraste 4,5:1, focus visible, clavier, `prefers-reduced-motion`, zones tactiles de 44 px).
- Noms et signatures du contrat du § 17 : ne pas les changer.
- **Aucun nom de responsable ni membre** ; aucune adresse de groupe dans les données, les composants ou les
  démonstrations : seul le lien court `/k/<code>/<service>` est écrit (non localisé, comme tout lien court).
- Dépôt public : démonstrations fictives, aucun fichier `jeu-*.jpg`.
- Démonstrations sur le modèle de `c-team-header` : `page.tsx` avec `PageDemo` / `Exemple`, métadonnées `indexer: false`,
  404 pour une langue inconnue, `page.test.tsx` (FR, EN, métadonnées, 404) ; chaque exemple porte un `data-cas`.
- E2E : seuls les fichiers du lot en local (jeton e2e du superviseur) ; la suite complète est laissée à la CI.

## Décisions de ce lot

| Sujet | Décision | Raison |
|---|---|---|
| Bouton des cartes et de la fiche | « Rejoindre · {nom de la plateforme reçu} » partout ; pas de « Groupe WhatsApp » ni « Serveur Discord » | § 4 ; les formes admises couvrent aussi chaînes et pages |
| Ouverture | `target="_blank"`, `rel="nofollow noopener noreferrer"` | Comme les canaux de partage |
| Nom accessible | Le bouton d'une carte ajoute « , {nom} » en `u-sr-only` | Douze boutons identiques sinon |
| Sous-titre d'une carte | jeux (ou « Multi-jeux » dès trois) · « féminine » ou « scolaire » · ville ou « Nationale » ; « joueurs » non écrit | Écran 20a |
| Membres sur la carte | « 312 membres », masqué à zéro ; la mention « annoncés par la communauté » est sur la fiche | § 6, écran 20 |
| Sous 768 px | Pastilles de plateformes masquées, membres gardés ; une seule copie dans le DOM | Écran 20b |
| Titre de carte | `niveau` (2 par défaut) ; 3 dans les similaires, sous le `h2` de la page | Contrat § 17 |
| Encadré « Rejoindre » | `JoinLinks` n'a pas de titre ; la page le compose avec son `h2` dans `rejoindre` (texte `blocs.rejoindre`) | Contrat § 17 |
| Sans lien publié | `JoinLinks` ne rend que `partage` ; ni date, ni phrase, ni « Signaler un lien » ; sans `partage`, rien | § 6 |
| `signaler` | Adresse finale, déjà localisée, écrite telle quelle | Comme `EmptyState.action.href` |
| Ordre du document | identité, puis `rejoindre`, puis présentation et chiffres ; à partir de `lg`, placement en colonne par la grille seule | § 6 : « Rejoindre » après le nom ; focus identique à toutes les largeurs |
| Listes vides, pannes | Le composant ne rend rien ; les textes sont au dictionnaire pour le lot 12 | Comme `TeamDirectory` |

---

### Tâche 1 : types et textes

**Fichiers :**
- Créer : `apps/web/src/api/communautes.ts`, `apps/web/src/i18n/dictionnaires/communautes.{fr,en}.ts`
- Test : `apps/web/src/i18n/dictionnaires/communautes.test.ts`

**Interfaces :**
- Consomme : `JeuCite`, `DepartementCite` (`./annuaires`), `TournoiAnnonce`, `TournoiPasse` (`./fiche-jeu`),
  `ImageServie` (`./images`), `Langue`.
- Produit : types seuls (les lectures sont au lot 12), recopiés du § 17, tous exportés, écrits à la main :

```ts
export type Page = { base: number; total: number; page: number; par_page: number };
export type Rattaches = { nombre: number; a_venir: TournoiAnnonce[]; passes: TournoiPasse[] };
export type LienCree = { prefixe: string; code: string };
export type TypeCommunaute = 'joueurs' | 'feminine' | 'scolaire';
export type LigneCommunaute = { slug: string; nom: string; sigle: string; jeux: JeuCite[]; ville: string | null;
  departement: DepartementCite | null; type: TypeCommunaute; membres: number;
  plateformes: { service: string; nom: string }[]; lien: LienCree };
export type AnnuaireCommunautes = Page & { membres: number; departements: number; communautes: LigneCommunaute[];
  filtres: { jeux: JeuCite[]; villes: string[]; departements: DepartementCite[] } };
export type FicheCommunaute = Omit<LigneCommunaute, 'plateformes'> & { image: ImageServie | null; presentation: string;
  langue: Langue; creation: number | null; lieu: { slug: string; nom: string } | null;
  liens: { service: string; nom: string; precision: string; controle: string }[];
  tournois: Rattaches; similaires: LigneCommunaute[] };
```

`communautes.fr.ts` (espaces insécables écrites `\u00a0` ; pluriel `n > 1` en français, `n !== 1` en anglais ; `v` est
un nombre déjà formaté) :

| Clé | FR | EN |
|---|---|---|
| `titre` · `filAriane` · `accueil` | `Communautés` · `Fil d’Ariane` · `Accueil` | `Communities` · `Breadcrumb` · `Home` |
| `introduction` | `Trouvez un groupe près de chez vous pour jouer, progresser et suivre les tournois.` | `Find a group near you to play, improve and follow tournaments.` |
| `referencer` | `Référencer ma communauté` | `List my community` |
| `description` | `Les communautés d’esport au Bénin, et comment les rejoindre.` | `Esports communities in Benin, and how to join them.` |
| `totaux.communautes(v, n)` | `communauté` / `communautés` | `community` / `communities` |
| `totaux.membres(v, n)` | `membre déclaré` / `membres déclarés` | `declared member` / `declared members` |
| `totaux.departements(v, n)` | `département` / `départements` | `department` / `departments` |
| `recherche` | `Nom ou sigle` | `Name or acronym` |
| `filtres.{jeu,tousJeux}` | `Jeu` · `Tous les jeux` | `Game` · `All games` |
| `filtres.{ville,toutesVilles}` | `Ville` · `Toutes les villes` | `City` · `All cities` |
| `filtres.{departement,tousDepartements}` | `Département` · `Tous les départements` | `Department` · `All departments` |
| `filtres.{type,tousTypes}` | `Type` · `Tous les types` | `Type` · `All types` |
| `types.{joueurs,feminine,scolaire}` | `Joueurs` · `Féminine` · `Scolaire et universitaire` | `Players` · `Women’s` · `School and university` |
| `communauteDe.{joueurs,feminine,scolaire}` | `Communauté de joueurs` · `Communauté féminine` · `Communauté scolaire et universitaire` | `Players’ community` · `Women’s community` · `School and university community` |
| `qualificatif.{joueurs,feminine,scolaire}` | `''` · `féminine` · `scolaire` | `''` · `women’s` · `school` |
| `tri['membres:desc' / 'nom:asc']` | `Membres` · `Nom` | `Members` · `Name` |
| `resultats(v, n)` | `résultat` / `résultats` | `result` / `results` |
| `nomTotal(n)` | `communauté` / `communautés` | `community` / `communities` |
| `aucun` · `aucunPour(q)` | `Aucune communauté trouvée` · `Aucune communauté trouvée pour «\u00a0q\u00a0»` | `No community found` · `No community found for “q”` |
| `vide.{titre,explication}` | `Aucune communauté pour le moment` · `L’annuaire des communautés est encore vide.` | `No community yet` · `The community directory is still empty.` |
| `panne.{titre,explication}` | `Annuaire indisponible` · `L’annuaire des communautés n’a pas pu être chargé.` | `Directory unavailable` · `The community directory could not be loaded.` |
| `panneFiche.{titre,explication}` | `Page indisponible` · `La page de cette communauté n’a pas pu être chargée.` | `Page unavailable` · `This community page could not be loaded.` |
| `titrePage(nom)` · `descriptionFiche(nom)` | `nom — Communautés` · `La communauté nom\u00a0: jeux, liens pour la rejoindre et tournois.` | `nom — Communities` · `The nom community: games, links to join and tournaments.` |
| `multiJeux` · `nationale` | `Multi-jeux` · `Nationale` | `Multi-game` · `Nationwide` |
| `membres(v, n)` | `membre` / `membres` | `member` / `members` |
| `voirFiche` · `rejoindre(plateforme)` | `Voir la fiche` · `Rejoindre · plateforme` | `View profile` · `Join · plateforme` |
| `qr.ouvrir(nom)` | `Afficher le QR de nom` | `Show the QR code for nom` |
| `qr.{fermer,consigne(plateforme),image(adresse)}` | `Fermer` · `Scannez pour rejoindre le groupe plateforme` · `QR code vers adresse` | `Close` · `Scan to join the plateforme group` · `QR code to adresse` |
| `blocs.{rejoindre,aVenir,passes,similaires}` | `Rejoindre la communauté` · `Tournois en cours et à venir` · `Tournois passés` · `Communautés similaires` | `Join the community` · `Current and upcoming tournaments` · `Past tournaments` · `Similar communities` |
| `liensVerifies(date)` | `Liens vérifiés par la FBSE · dernier contrôle le date` | `Links checked by FBSE · last check on date` |
| `avertissement` | `Ces groupes sont gérés par la communauté, pas par la FBSE. Votre numéro ou votre profil peut y être visible.` | `These groups are run by the community, not by FBSE. Your number or profile may be visible there.` |
| `signaler` · `lieuHabituel` | `Signaler un lien` · `Lieu habituel` | `Report a link` · `Usual venue` |
| `chiffres.{membres,tournois,plateformes,creation}` | `Membres déclarés` · `Tournois organisés` · `Plateformes actives` · `Année de création` | `Declared members` · `Tournaments organised` · `Active platforms` · `Year founded` |
| `annonces` | `annoncés par la communauté` | `as stated by the community` |

Les fonctions rendent la phrase entière, nombre et nom liés par `\u00a0`. La clé `demo` (titres des démonstrations et
des cas) se complète aux tâches suivantes, en FR et EN.

- [ ] **Étape 1** : test, vu en échec : mêmes clés FR et EN à toute profondeur (fonction `cles` de
  `annuaires.test.ts`) ; `totaux.*`, `membres` et `resultats` à 1 et 2 (« 3\u202f240\u00a0membres déclarés » avec
  `v` reçu formaté) ; `rejoindre('WhatsApp')` = « Rejoindre · WhatsApp » / « Join · WhatsApp » ; `aucunPour('x')`.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/i18n"` et `make typecheck` verts ; commit
  `feat(site): ajoute les types et les textes des communautés`.

---

### Tâche 2 : icône QR et sa modale

**Fichiers :**
- Créer : `apps/web/src/composants/CommunityDirectory/{QrGroupe.tsx,qr-groupe.scss}`
- Test : `…/CommunityDirectory/QrGroupe.test.tsx` (`// @vitest-environment jsdom`, `installerSubstitutDialog`)

**Interfaces :**
- Consomme : `Dialog`.
- Produit (chaînes seulement, rien de rédigé dans le composant) :

```ts
// « use client »
export function QrGroupe(p: {
  pleinEcran: string;   // /qr/k/<code>/<service>, localisé
  image: string;        // /qr/k/<code>/<service>.svg
  adresse: string;      // affichée, sans schéma : fbse.bj/k/<code>/<service>
  titre: string;        // nom de la communauté
  fiche?: string;
  libelles: { ouvrir: string; fermer: string; image: string; consigne: string; fiche: string };
}): ReactNode;
```

Rendu : `<a className="c-community-directory__qr" href={pleinEcran} aria-label={ouvrir}>` (dessin SVG de la maquette,
`aria-hidden`), puis `<Dialog>` avec, dans cet ordre : l'image **seulement quand la modale est ouverte**
(`<img width="240" height="240" alt={libelles.image}>`), l'adresse (`__adresse`, `$font-mono`), la consigne, et le lien
« Voir la fiche » si `fiche`. Ouverture reprise de `PanneauPartage` : clic principal sans modificateur →
`preventDefault` et ouvre ; sinon le lien garde son effet ; `aria-haspopup="dialog"` seulement après hydratation.

- [ ] **Étape 1** : tests, vus en échec :
  - rendu serveur : un lien `href={pleinEcran}` avec son `aria-label` ; aucun `<img`, aucun `.svg` dans le balisage, pas
    d'`aria-haspopup` ;
  - clic : événement annulé, dialogue ouvert, `img[src="/qr/k/tkc/wa.svg"]` présent avec `alt`, adresse, consigne, lien
    fiche ;
  - clic avec `ctrlKey`, `metaKey`, `shiftKey`, `altKey` ou `button: 1` : non annulé, rien ne s'ouvre ;
  - « Fermer » : dialogue fermé, image retirée ;
  - sans `fiche` : pas de lien « Voir la fiche ».
- [ ] **Étape 2** : implémenter. Lien : `$tap-target` de côté, bordure `$color-line`, `$radius-button`, `flex: none`.
  Contenu de la modale centré en colonne, `gap: sp(4)`, adresse en `overflow-wrap: anywhere`, image `max-width: 100%;
  height: auto`.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/composants/CommunityDirectory"` vert ; commit
  `feat(site): ajoute la modale du QR d’un groupe`.

---

### Tâche 3 : `c-community-directory`

**Fichiers :**
- Créer : `…/CommunityDirectory/{CommunityDirectory.tsx,community-directory.scss}`,
  `…/c-community-directory/page.tsx` (données dans `donnees.ts`), `docs/composants/c-community-directory.md`
- Test : `…/CommunityDirectory/CommunityDirectory.test.tsx`, `…/c-community-directory/page.test.tsx`,
  `apps/web/e2e/tests/demo/c-community-directory.spec.ts`

**Interfaces :**
- Consomme : `LigneCommunaute`, textes (tâche 1), `QrGroupe` (tâche 2), `Adresse` (`@/api/annuaires`), `Button`,
  `formaterNombre`, `localiser`, `adresseComplete`, `sansSchema` (`../SharePanel/adresses`).
- Produit (contrat) :
  `export function CommunityDirectory(p: { langue: Langue; communautes: LigneCommunaute[]; adresse: Adresse; niveau?: 2 | 3 }): ReactNode;`
  Sert aussi aux « Communautés similaires ».

Balisage : `<ul role="list" className="c-community-directory">`, un `<li><article className="c-community-directory__carte">`
par communauté :
1. `__identite` : sigle `aria-hidden` dans un rond, `<h2 className="c-community-directory__titre">` (`<h3>` si `niveau={3}` ; lien si
   `adresse(slug)`), `__infos` = les morceaux du sous-titre joints par ` · ` ;
2. `__ligne` : `<ul className="c-community-directory__plateformes" aria-label={…}>` des noms (textes `cartes.plateformes`,
   lu seulement), puis `<p __membres>` si `membres > 0` ;
3. `__actions`, avec `service = plateformes[0].service` : `<Button href={`/${lien.prefixe}/${lien.code}/${service}`}
   target="_blank" rel="nofollow noopener noreferrer">` « Rejoindre · {nom} » + `<span className="u-sr-only">, {nom de la
   communauté}</span>`, puis `QrGroupe` (`chemin = /qr/{prefixe}/{code}/{service}` ; `pleinEcran = localiser(langue,
   chemin)`, `image = chemin + '.svg'`, `adresse = sansSchema(`${adresseComplete(lien)}/${service}`)`).
   Sans plateforme : `Button variante="secondaire"` « Voir la fiche » si `adresse(slug)`, sinon pas de `__actions`.

- [ ] **Étape 1** : tests, vus en échec (fabrique `communaute(partiel)`, `vi.stubEnv('SITE_URL', 'https://fbse.bj')`) :
  - `communautes={[]}` → `''` ; ordre reçu gardé ; titres en `h2` par défaut, en `h3` avec `niveau={3}`, même classe ;
  - href exact `/k/tkc/wa`, `rel` et `target` exacts, libellé « Rejoindre · WhatsApp » ; le premier des trois liens reçus
    mène seul ; sous `/en`, « Join · WhatsApp », href du groupe **sans** `/en`, plein écran `/en/qr/k/tkc/wa`, image
    `/qr/k/tkc/wa.svg` ;
  - un jeu : son nom ; deux : joints par ` · ` ; trois : « Multi-jeux » / « Multi-game », aucun nom de jeu ;
  - `ville: null` : « Nationale » / « Nationwide » ; `type: 'feminine'` : « … · féminine · Cotonou » ; `joueurs` : rien
    d'ajouté, pas de « · » orphelin ;
  - `membres` : 1 → « 1\u00a0membre », 1200 → « 1\u202f200\u00a0membres », 0 → aucun `__membres` ;
  - `plateformes: []` : ni « Rejoindre », ni `.c-community-directory__qr`, ni `href="/k/` ; « Voir la fiche » présent ;
    avec `adresse` rendant `undefined` : ni bouton ni lien ;
  - `adresse` `undefined` avec plateformes : titre sans lien, « Rejoindre » et QR présents, modale sans lien fiche.
- [ ] **Étape 2** : implémenter. Style : grille d'une colonne, 2 dès `md`, 3 dès `lg` (`minmax(0, 1fr)`, `gap: sp(3)`,
  `sp(4)` dès `md`) ; carte bordée `$color-line`, `$radius-box`, `padding: sp(4)`, colonne avec `__actions` en
  `margin-top: auto` (rangées alignées) ; rond `$avatar-md`, `$color-surface-alt` ; `__plateformes` masquées sous `md`,
  pastilles bordées `type(meta)` ; membres `margin-left: auto` dès `md` ; bouton `flex: 1; min-width: 0` ; lien du titre
  `min-height: $tap-target` ; noms longs `overflow-wrap: anywhere`.
- [ ] **Étape 3** : démonstration : cinq cartes (`data-cas` sur le bloc) : complète à trois plateformes ; nationale à
  trois jeux ; féminine ; sans lien publié ; nom de 80 caractères sans membre ; `adresse` rend `'#'`, sauf pour la
  dernière. E2E :
  - `verifierDemo` ; au chargement, **aucune requête** dont le chemin commence par `/qr/` (écouteur `page.on('request')`) ;
  - `page.route('**/qr/k/**')` rend un SVG minimal (la route réelle vient du lot 7) : ouvrir la modale demande
    exactement `/qr/k/tkc/wa.svg` ; axe sur la modale ouverte ; Échap ferme et rend le focus à l'icône ;
  - sans JavaScript : l'icône a `href="/qr/k/tkc/wa"`, « Rejoindre » a `href="/k/tkc/wa"` (aucun clic sur une redirection
    externe) ;
  - à 375 px, plateformes invisibles et « Rejoindre · WhatsApp » visible ; boutons, icône et liens ≥ 44 px
    (`zonesTropPetites`) ; aucun débordement FR et EN.
  Captures aux cinq largeurs relues contre 20a et 20b ; fiche ; commit `feat(site): ajoute c-community-directory`.

---

### Tâche 4 : `c-join-links`

**Fichiers :**
- Créer : `apps/web/src/composants/JoinLinks/{JoinLinks.tsx,join-links.scss}`, `…/c-join-links/page.tsx`,
  `docs/composants/c-join-links.md`
- Test : `…/JoinLinks/JoinLinks.test.tsx`, `…/c-join-links/page.test.tsx`, `apps/web/e2e/tests/demo/c-join-links.spec.ts`

**Interfaces :**
- Consomme : `FicheCommunaute`, textes, `Button`.
- Produit (contrat) :
  `export function JoinLinks(p: { communaute: FicheCommunaute; langue: Langue; partage: ReactNode; signaler?: string }): ReactNode;`

Balisage : `<div className="c-join-links">` : `<ul role="list">` d'un `<a className="c-join-links__lien">` par lien, dans
l'ordre (le premier avec `--principal`), à l'adresse `/${prefixe}/${code}/${service}`, mêmes `target` et `rel` qu'à la
tâche 3 ; dedans : pastille `aria-hidden` (`service.toUpperCase()`), « Rejoindre · {nom} », puis `precision` si non vide
(`lang={communaute.langue}` quand elle diffère de la page). Puis `__controle` (point `aria-hidden` et
`liensVerifies`, la date dans `<time dateTime="AAAA-MM-JJ">`), `__actions` (`partage`, puis « Signaler un lien » en
`Button variante="tertiaire"` si `signaler`), puis `__avertissement`. Date : la **plus ancienne** des `controle`, écrite
`Intl.DateTimeFormat` (`fr-FR` / `en-GB`, `day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC'`).

- [ ] **Étape 1** : tests, vus en échec :
  - trois liens dans l'ordre reçu, hrefs `/k/tkc/{wa,dc,fb}`, un seul `--principal`, `rel` sur chacun ;
  - précision vide : aucun élément ; précision française sur page anglaise : `lang="fr"` ;
  - `controle` `2026-11-03`, `2026-10-12`, `2026-12-01` : une seule date, « 12 oct. 2026 » / « 12 Oct 2026 » ;
  - `signaler` écrit tel quel ; absent : aucun lien de signalement ; `partage={null}` sans `signaler` : pas de
    `__actions` vide ;
  - `liens: []` : `partage` seul, ni liste, date, phrase ni signalement, même avec `signaler` ; `partage={null}` → `''`.
- [ ] **Étape 2** : implémenter. Lien : `min-height: sp(14)`, flex, `gap: sp(3)`, `$radius-button`, bordure `$color-ink`
  (`$color-line` dès `lg`) ; principal fond `$color-ink`, texte `$color-surface`, pastille inversée, couleurs redites au
  survol ; précision `type(meta)` sans capitales, `$color-ink-2` (`$color-on-dark-2` dans le principal) ; pastille
  `$avatar-xs` ; point `sp(2)`, `$color-green` (le texte porte le sens) ; `__actions` en deux colonnes dès `md`, chaque
  bouton pleine largeur.
- [ ] **Étape 3** : démonstration, cas `complet` (trois liens, `partage` = vrai `SharePanel` sur un lien `k` fictif,
  `signaler="#"`), `long` (six services, précisions de 80 caractères), `sans-lien`. E2E : `verifierDemo` ; liens ≥ 44 px ;
  parcours au clavier : les liens dans l'ordre, puis Partager, puis Signaler ; sans JavaScript, hrefs des liens et de
  « Partager » intacts. Fiche ; commit `feat(site): ajoute c-join-links`.

---

### Tâche 5 : `c-community-header`

**Fichiers :**
- Créer : `apps/web/src/composants/CommunityHeader/{CommunityHeader.tsx,community-header.scss}`,
  `…/c-community-header/page.tsx`, `docs/composants/c-community-header.md`
- Test : `…/CommunityHeader/CommunityHeader.test.tsx`, `…/c-community-header/page.test.tsx`,
  `apps/web/e2e/tests/demo/c-community-header.spec.ts`

**Interfaces :**
- Consomme : `FicheCommunaute`, textes, `Adresse`, `Photo`, `formaterNombre`, `JoinLinks` (démonstration seulement).
- Produit (contrat) :
  `export function CommunityHeader(p: { communaute: FicheCommunaute; langue: Langue; adresseLieu: Adresse; rejoindre: ReactNode }): ReactNode;`

Balisage, dans cet ordre : `<header className="c-community-header"><div className="l-container c-community-header__contenu">`
- `__identite` : `__logo` `aria-hidden` (`<Photo image={image} prioritaire sizes="(min-width: 768px) 136px, 72px">`, sinon
  le sigle), `<h1>`, `__infos` (tous les noms de jeux joints par ` · ` ; « ville, département » ou « Nationale » ;
  `communauteDe[type]`), `__lieu` « Lieu habituel » + nom, lié si `adresseLieu(lieu.slug)` ;
- `__rejoindre` : `rejoindre`, absent si `null` ;
- `__suite` : présentation (`lang` si elle diffère ; rien si vide), puis `<dl className="c-community-header__chiffres">`,
  chaque paire dans un `<div>` : membres (avec la mention `annonces` en `__mention`), tournois (`tournois.nombre`),
  plateformes (`liens.length`), année (sans séparateur de milliers). Zéro ou `null` : la paire disparaît ; aucune : pas de
  `<dl>`.

- [ ] **Étape 1** : tests, vus en échec (fabrique `fiche(partiel)`) :
  - un seul `h1` ; ordre dans le balisage : `h1` < contenu de `rejoindre` < présentation < `<dl` ;
  - trois jeux tous nommés, jamais « Multi-jeux » ; sans ville : « Nationale » ; les trois types, FR et EN ;
  - image présente ou sigle ;
  - lieu `null` : rien ; `adresseLieu` rendant `undefined` : nom sans lien ; sinon href tel quel ;
  - quatre chiffres complets ; « annoncés par la communauté » présent avec les membres seulement ; `membres: 0`,
    `nombre: 0`, `liens: []`, `creation: null`, un par un puis tous (aucun `<dl`) ; `creation: 2023` écrit « 2023 » ;
  - `rejoindre={null}` : pas de `__rejoindre` ; présentation vide : pas de `<p>` vide ;
  - aucun texte « Responsable » dans le rendu.
- [ ] **Étape 2** : implémenter. Sous `lg` : une colonne, `gap: sp(4)`. Dès `lg`, **seulement si** l'encadré existe et
  n'est pas vide (`:has(> .c-community-header__rejoindre:not(:empty))`) : colonnes `minmax(0, 1fr) $join-intro-width`,
  zones `'identite rejoindre' 'suite rejoindre'`, rangées `auto 1fr`, encadré bordé `$color-ink`, `$radius-card`,
  `padding: sp(6)`, `align-self: start`. `__rejoindre:empty` masqué. Aucun `order` ni placement qui change l'ordre de
  focus. Logo rond, `map.get($team-logo-size, …)` ; titre `display-title(h1)` avec `text-transform: none` ; chiffres en
  lignes libellé / valeur sous `md`, quatre colonnes au plus ensuite (`auto-fit`, pas de colonne vide).
- [ ] **Étape 3** : démonstration : `complet` (`rejoindre` = `<h2>{blocs.rejoindre}</h2>` et `JoinLinks`), `image`
  (`imageDemo` de `../c-photo/images`), `minimal` (nationale, sans lien, présentation, lieu ni chiffres,
  `rejoindre={null}`), `long` (noms de 80 caractères, présentation de 600, trois jeux). Plusieurs `h1` : admis dans une
  démonstration, comme `c-team-header`. E2E : `verifierDemo` ; à 375 et 768, le haut du premier « Rejoindre » est sous le
  `h1` et au-dessus de la présentation ; à 1024 et plus, l'encadré est à droite de l'identité ; à toutes les largeurs, au
  clavier : lieu habituel, puis les liens de jonction, puis Partager ; aucun débordement FR et EN ; le lien du lieu ≥
  44 px. Captures relues contre 21a et 21b ; fiche ; commit `feat(site): ajoute c-community-header`.

---

### Tâche 6 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src/i18n apps/web/src/composants/CommunityDirectory apps/web/src/composants/JoinLinks apps/web/src/composants/CommunityHeader apps/web/src/app/[langue]/(demo)/demo/composants"`
- [ ] `make coverage-diff BASE=feature/lieux-communautes` : 100 % du code modifié.
- [ ] `make check-generated` et `make migrations-check` : sans objet, les lancer quand même.
- [ ] `make e2e-fixtures` puis, avec le jeton e2e du superviseur, `make e2e ARGS="tests/demo/<fichier>"` pour les trois
  fichiers du lot. Suite complète : CI de la PR.
- [ ] Contrôle visuel : captures de `apps/web/e2e/resultats/captures/` relues à 375, 768, 1024, 1440 et 1920 px, FR et EN.
- [ ] `make poids` : aucune page livrée ; le lancer quand même.
- [ ] Périmètre :
  `make devteam-perimetre LOT=9-communautes-composants PLAN=docs/superpowers/plans/lieux-communautes/9-communautes-composants.md BASE=origin/feature/lieux-communautes` ;
  attendu : « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée, jamais le plan modifié pour la faire
  disparaître).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.

## Points de revue

1. Types et signatures du § 17 inchangés.
2. Aucun responsable, membre nommé ni adresse de groupe ; tout « Rejoindre » passe par `/k/…` avec `nofollow`.
3. Aucune image QR demandée avant l'ouverture d'une modale ; sans JavaScript, l'icône mène au plein écran.
4. « Rejoindre » suit le nom dans le document ; focus dans le même ordre à toutes les largeurs.
5. Chaque donnée absente disparaît sans séparateur, titre ni conteneur orphelin ; aucun chiffre nul.
6. Aucun texte hors de `communautes.{fr,en}` (et `cartes.plateformes`) ; rien de rédigé dans `QrGroupe`.
7. Aucun débordement avec des noms longs ; aucune valeur de style hors tokens ; `src/styles` intact.

Pour toute UI : un test e2e **et** un contrôle visuel à 375, 768, 1024, 1440 et 1920 px.
