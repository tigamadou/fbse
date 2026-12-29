# Lot 13 — Page d'un tournoi — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord.

**Objectif** : `/tournois/<adresse>` et `/tournois/<adresse>/participants` (et sous `/en`) affichent un tournoi, son
partage, son agenda et ses participants, avec des données structurées d'événement sans aucun participant.

**Architecture** : deux pages serveur sous `(site)/tournois/[slug]/`, qui partagent un cadre (`Cadre.tsx`) et une liste
d'onglets (`onglets.ts`) : la 4b et la 5b ajoutent un dossier de route et une entrée, sans refaire les pages. Blocs du
lot 9 ; données de l'API (lot 5), dont le proxy tire les 404 et 503. Page **non ouverte** au registre de navigation
(lot 15). Modèle : `(site)/lieux/[slug]/`.

**Stack** : Next.js (composants serveur), SCSS et BEM, Vitest, Playwright.

**Spec** : `docs/superpowers/specs/2026-12-28-4a-tournois.md` (§ 4, 6, 9, 14 ; le § 17 « Organisation du travail » fait
autorité). Maquettes : écrans 2a à 2e (`design/screens/L2-competitions/Tournoi.jpg`, `design/source/Tournoi.dc.html`),
corrigées par le § 4. Plan de la mission `tournois`, lot `13-page-tournoi`, sur 15 lots.

## Exécution

- **Mission** : `tournois` · **Issue** : à compléter au lancement
- **Branche** : `feature/tournois-13-page-tournoi` · **Base** : `feature/tournois` · **Profil** : complet
- **Dépendances** : lots 3, 5 et 9 fusionnés dans la base (donc aussi 1, 2 et 4).
- `make` dans le worktree du lot. Un commit par tâche (automatisé, sinon sur demande) : une ligne, Conventional Commits
  en français, sans numéro d'issue, sans trailer, **jamais de co-auteur IA**. Jamais de commit sur `develop`, `main` ou
  `feature/tournois`, ni `--force`, ni `--no-verify`.

## Avancement

Statut : ✅ terminé · Prochaine tâche : aucune

- [x] **Tâche 1** Les deux lectures de l'API et la preuve des types · `feature/tournois-13-page-tournoi`
- [x] **Tâche 2** Événement structuré et paramètres des participants
- [x] **Tâche 3** Le cadre et la page de présentation
- [x] **Tâche 4** L'onglet des participants
- [x] **Tâche 5** Parcours de bout en bout
- [x] **Tâche 6** Poids et contrôle visuel
- [x] **Tâche 7** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher **seulement après tests verts** ; interruption : noter l'étape, les
fichiers touchés et la suite dans `> Reprise :`.

## Fichiers du lot (exclusifs)

Pages, lectures et textes :

- `apps/web/src/app/[langue]/(site)/tournois/[slug]/**` [nouveau]
- `apps/web/src/api/fiche-tournoi*.ts` (types du lot 9, lectures ajoutées ici)
- `apps/web/src/i18n/dictionnaires/fiche-tournoi.*`
- `apps/web/src/i18n/dictionnaires/partage.*`

Composants du lot 9 (seulement pour un défaut vu sur les vraies pages) :

- `apps/web/src/composants/TournamentHeader/**`
- `apps/web/src/composants/TournamentSteps/**`
- `apps/web/src/composants/TournamentRules/**`
- `apps/web/src/composants/TournamentInfo/**`
- `apps/web/src/composants/ParticipantList/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-tournament-header/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-tournament-steps/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-tournament-rules/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-tournament-info/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-participant-list/**`
- `apps/web/e2e/tests/demo/c-tournament-header.spec.ts`
- `apps/web/e2e/tests/demo/c-tournament-steps.spec.ts`
- `apps/web/e2e/tests/demo/c-tournament-rules.spec.ts`
- `apps/web/e2e/tests/demo/c-tournament-info.spec.ts`
- `apps/web/e2e/tests/demo/c-participant-list.spec.ts`
- `docs/composants/c-tournament-header.md`
- `docs/composants/c-tournament-steps.md`
- `docs/composants/c-tournament-rules.md`
- `docs/composants/c-tournament-info.md`
- `docs/composants/c-participant-list.md`

Bout en bout, poids, plan :

- `apps/web/e2e/tests/tournoi.spec.ts` [nouveau]
- `apps/web/poids/tournoi.json` [nouveau]
- `apps/web/poids/participants.json` [nouveau]
- `docs/superpowers/plans/tournois/13-page-tournoi.md` (ce plan : Avancement)

## Fichiers en lecture seule

- `apps/api/**` (les `demo.py` de `tournois` et `inscriptions` se lisent pour les cas de démonstration),
  `apps/web/src/api/schema.d.ts`, les autres fichiers de `apps/web/src/api/`
- `apps/web/src/app/[langue]/(site)/tournois/*` (lot 11)
- `apps/web/src/composants/{SharePanel,ShareCard,Tabs,Breadcrumb,Pagination,ErrorState,LangNotice}/**`
- `apps/web/src/config/**`, `apps/web/src/fiches/**`, `apps/web/src/proxy.ts`, `apps/web/src/styles/**`
- `apps/web/src/i18n/dictionnaires/` hors `fiche-tournoi.*` et `partage.*`
- `apps/web/e2e/outils/**`, les autres fichiers de `e2e/tests/`
- `scripts/**`, `make/**`, `compose*.yml`, `docker/**`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## Arbitrages de la relecture croisée

Rendus le 2026-12-28 ; ils l'emportent sur le reste du plan.

- `organisateur.nom === ''` (communauté non publiée) : ni ligne ni carte « Organisateur », ni `organizer` dans l'événement structuré. `lieu_accueil: null` : `Place` bâti sur le texte `lieu`.
- `lien.code === ''` : ni « Partager » ni bloc de partage.
- Les titres, onglets et textes de panne du lot 9 s'emploient tels quels ; seuls les manquants s'ajoutent.
- « Voir le bracket » et « S'inscrire » ajouteront leur emplacement avec la 4b et la 5b.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base, de l'ORM ni de `fetch` (fausse API `node:http`).
  Ne jamais modifier le code de production pour faire passer un test. 100 % du code modifié. Ni `retry` ni attente fixe.
- Un test unitaire pose lui-même l'état du registre qu'il suppose (`PAGES.<clé>.disponible`) et le rend.
- Composants serveur, utilisables sans JavaScript ; tokens seulement, BEM `p-tournoi` ; WCAG 2.1 AA ; FR et EN.
- Aucune valeur de démonstration dans le code de production. **L'API retient les données** : les pages ne filtrent ni ne
  déduisent rien sur les participants.
- **Liens** : les deux pages du lot se citent par `localiser` ; toute autre passe par `adresseDisponible`.
- Signatures du § 17 et plafonds de `scripts/poids-plafonds.json` inchangés.

## Points de revue

1. **Mineurs** : aucun participant dans le JSON-LD ni les métadonnées, aucun sur un tournoi Jeunes ; ni tête de série,
   ni nombre d'alignés, ni titulaire / remplaçant.
2. Un nom contenant `</script>` ne ferme pas la balise du JSON-LD.
3. Date et heure identiques depuis tout fuseau ; `+01:00` ; « heure du Bénin » en anglais.
4. Aucun « S'inscrire » ni « Inscriptions ouvertes » ; aucun lien mort (fiches non publiées, annuaire fermé).
5. Agenda absent si terminé ou annulé ; sans inscrit, onglet absent et 404, `POST` compris.
6. Types prouvés contre `schema.d.ts`, **sans `as`**.
7. Ni bloc vide ni titre orphelin ; un `loading.tsx` du lot 11 au-dessus casserait la lecture sans JavaScript.
8. Poids des 48 participants : photos différées, petite déclinaison.

Pour toute UI : un test de bout en bout **et** un contrôle visuel à 375, 768, 1024, 1440 et 1920 px, FR et EN.

Critères du § 14 couverts (côté page) : inscription absente, non affichés et Jeunes, agenda, brouillon et annulé,
captures aux largeurs, poids et accessibilité.

---

### Tâche 1 : les deux lectures et la preuve des types

**Fichiers :**
- Modifier : `apps/web/src/api/fiche-tournoi.ts` (lot 9 : types)
- Test : `apps/web/src/api/fiche-tournoi.test.ts` (créé ou complété)

**Interfaces :**
- Consomme : `api()` de `./client` ; `GET /api/v1/tournois/{slug}` et `…/participants` de `schema.d.ts` (lot 5) ;
  `FicheTournoi`, `ParticipantsTournoi` (lot 9).
- Produit :

```ts
export async function lireFicheTournoi(slug: string, langue: Langue):
  Promise<{ etat: 'ok'; tournoi: FicheTournoi } | { etat: 'introuvable' | 'indisponible' }>;
export async function lireParticipants(slug: string, criteres: { jeu?: string; page?: number }, langue: Langue):
  Promise<{ etat: 'ok'; participants: ParticipantsTournoi } | { etat: 'introuvable' | 'indisponible' }>;
```

Modèle : `lireFicheLieu` (`api/lieux.ts`) : slug `^[A-Za-z0-9_-]{1,200}$` vérifié avant l'appel, délai 3000 ms, journal
`Tournois indisponibles : <chemin sans requête> :`, `page` envoyée en texte. Si le schéma diffère des types du lot 9,
s'arrêter et le signaler avant d'adapter.

- [ ] **Étape 1** : écrire les tests :
  - `demande la fiche dans la langue voulue` ; `envoie jeu, page et langue ; aucun critère absent` ;
  - 200 → `ok` sans journal ; 404 → `introuvable` sans journal ; `'..'`, `'é'`, `'a/b'`, `''`, 201 caractères →
    `introuvable` **sans demande** ;
  - 500, 200 vide, 200 en HTML, API injoignable, réponse de plus de 3 s → `indisponible`, une ligne journalisée ;
  - `les types correspondent au schéma` : affectation de types dans les deux sens pour les deux réponses 200, sans
    `as` ; la preuve se lit à `make typecheck`.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/web/src/api/fiche-tournoi.test.ts` et `make typecheck` verts ; cocher ;
  commit `feat(web): lit la page et les participants d'un tournoi`.

---

### Tâche 2 : événement structuré et paramètres des participants

**Fichiers :**
- Créer : `tournois/[slug]/evenement.ts`, `tournois/[slug]/participants/criteres.ts`
- Test : `evenement.test.ts`, `participants/criteres.test.ts`

**Interfaces :**
- Consomme : `FicheTournoi` ; `premiere`, `Parametres` (`FilterChips/adresse`).
- Produit :

```ts
export function evenementStructure(tournoi: FicheTournoi,
  adresses: { page: string; site: string; image?: string; organisateur?: string }): Record<string, unknown>;
/** JSON sûr dans une balise « script » : « < », « > », « & », U+2028 et U+2029 écrits en « \uXXXX ». */
export function jsonDansPage(valeur: unknown): string;
export function lireCriteres(parametres: Parametres): { jeu?: string; page?: number };
```

Événement : liste **fermée** de clés, construite champ à champ (jamais d'étalement de la fiche).

| Clé | Valeur |
|---|---|
| `@context`, `@type` | `https://schema.org`, `Event` |
| `name`, `url`, `inLanguage` | `nom`, adresse canonique absolue, `tournoi.langue` |
| `startDate` | `AAAA-MM-JJTHH:MM:00+01:00` avec heure, sinon `debut` |
| `endDate` | `fin` |
| `eventStatus` | `EventCancelled` si `annule`, sinon `EventScheduled` (terminé compris) |
| `eventAttendanceMode` | `OnlineEventAttendanceMode` si `en_ligne`, sinon `OfflineEventAttendanceMode` |
| `location` | en ligne : `VirtualLocation` `{ url: page }` ; sinon `Place` `{ name, address }` : avec lieu d'accueil, `name` son nom, `PostalAddress` `streetAddress`, `addressLocality` (ville), `addressCountry: 'BJ'` ; texte libre : `name: lieu`, `addressRegion` (département, s'il y en a un), `addressCountry` |
| `organizer` | `Organization` : la communauté (`url` si `organisateur` fourni), sinon `FBSE` et `url: site` |
| `description`, `image` | présentation ; `[image]` ; absentes si vides |

Jamais `performer`, `competitor`, `attendee`, `offers` ni nombre d'inscrits.

`lireCriteres` : `jeu` gardé si `^[A-Za-z0-9_-]{1,200}$` ; `page` si `^\d+$`, entier sûr ≥ 2 ; premier en cas de
répétition ; ne lève jamais.

- [ ] **Étape 1** : tests :
  - `sans heure, des dates seules` ; `avec heure, le début porte +01:00` ;
  - `annulé : EventCancelled` ; `en ligne : VirtualLocation, aucune adresse postale` ; `en ligne et annulé` ; lieu
    d'accueil ; texte libre avec et sans département ; communauté avec et sans adresse ; FBSE ;
  - `les clés sont exactement celles de la liste` (`Object.keys`), avec une fiche à 112 inscrits : ni `112` ni clé de
    participant ;
  - `jsonDansPage neutralise « </script><!-- » et U+2028` : aucun `<`, `>`, `&` en sortie, et `JSON.parse` rend la
    valeur d'origine ;
  - `lireCriteres` en `test.each` : valides, `jeu=..`, `page=0|1|1e3`, vide, répétés.
- [ ] **Étape 2** : implémenter. **Étape 3** : `make test-cible T="apps/web/src/app/[langue]/(site)/tournois/[slug]"`
  vert ; cocher ; commit `feat(web): décrit un tournoi comme un événement structuré`.

---

### Tâche 3 : le cadre et la page de présentation

**Fichiers :**
- Créer : `tournois/[slug]/onglets.ts`, `Cadre.tsx`, `page.tsx`, `tournoi.scss`
- Modifier : `dictionnaires/fiche-tournoi.{fr,en}.ts`
- Test : `onglets.test.ts`, `page.test.tsx`

**Interfaces :**
- Consomme : tâches 1 et 2 ; `lireLien` ; `TournamentHeader`, `TournamentSteps`, `TournamentRules`, `TournamentInfo` ;
  `SharePanel`, `ShareCard`, `textesDuPrefixe`, `Tabs`, `Breadcrumb`, `LangNotice`, `ErrorState`, `metadonnees`,
  `adresseDisponible`, `adresseSite`.
- Produit :

```ts
// onglets.ts : la seule liste ; la 4b y ajoute « bracket », « matchs », « resultats », avec leur dossier de route
export type CleOnglet = 'presentation' | 'participants';
export function ongletsDe(tournoi: FicheTournoi, langue: Langue): OngletLien[];
// Cadre.tsx : fil, en-tête et ses actions, mention de langue, onglets, puis le contenu de l'onglet
export function Cadre(p: { tournoi: FicheTournoi; langue: Langue; lien: LienCourt | null; courant: CleOnglet;
  children: ReactNode }): ReactNode;
```

**Avant d'écrire** : lire les cinq composants du lot 9, leurs fiches et `fiche-tournoi.*`. Ce qu'ils écrivent déjà (barre
d'inscrits, « heure du Bénin », phrase d'annulation, âge, participation, « Itinéraire ») n'est **pas doublé**. Si la
phrase `annulation` n'est écrite par aucun, la page la pose sous l'en-tête (`p-tournoi__annulation`, avec `lang`). Le
préfixe `t` de `partage.*` existe (lot 9) : « Scannez pour voir le tournoi » ; sinon l'ajouter, test dans
`partage.test.ts`.

**Cadre.**
- Fil `Accueil / Compétitions / Tournois / <nom>` : « Compétitions » sans lien ; « Tournois » lié par
  `adresseDisponible('tournois', langue)`.
- `TournamentHeader` : `partage = lien && <SharePanel lien={lien} langue={langue} />` ; `agenda` =
  `/api/v1/tournois/${slug}/agenda.ics?langue=${langue}`, **absent** si `statut` est `termine` ou `annule` ;
  `adresseLieu` = `adresseDisponible('lieux', …)` et `adresseOrganisateur` = `adresseDisponible('communautes', …)`,
  absentes si l'objet est `null` **ou son `slug` vide** (fiche non publiée).
- `LangNotice` si `tournoi.langue !== langue` ; les textes saisis portent alors `lang`.
- Onglets : « présentation » toujours ; « participants » si `inscrits > 0`, adresse
  `localiser(langue, `/tournois/${slug}/participants`)`, compteur `formaterNombre(inscrits)`. Un seul onglet : aucune
  barre.

**Présentation.** Colonne principale, chaque bloc absent s'il est vide, sous un `h2` écrit par la page : « Présentation » ;
« Déroulé » (`deroule.length`) ; « Règlement » (`points.length` ou `document`) ; « Informations pratiques » (toujours).
Colonne de côté : partage (`h2` = `textesDuPrefixe(…, 't').titre`, `ShareCard`, absent sans lien lu) puis
« Organisateur » : nom de la communauté (lié) ou « FBSE », lien « Contacter l'organisateur » / « Contact the organiser »
vers `adresseDisponible('contact', langue)`, sans objet prérempli (absent si fermé). Aucune carte, aucun e-mail,
aucun bouton d'inscription. Deux colonnes à partir de `lg` (ou `md`, comme `lieu.scss`) ; base à 375 px.

Textes (FR / EN), en réutilisant les clés du lot 9 : Compétitions · Tournois / Competitions · Tournaments ; titres
Présentation · Déroulé · Règlement · Informations pratiques · Organisateur / Overview · Schedule · Rules · Practical
information · Organiser ; barre « Rubriques du tournoi » (Présentation, Participants) / « Tournament sections »
(Overview, Participants) ; panne « Tournoi indisponible », « La page de ce tournoi n’a pas pu être chargée. » /
« Tournament unavailable », « This tournament page could not be loaded. ».

**Page.** `export const dynamic = 'force-dynamic'` ; lecture partagée par `cache` ; `introuvable` → `notFound()` ;
`indisponible` → bloc `Panne` (200, `meta robots noindex`, `h1`, « Réessayer »), sans JSON-LD. Une
`<script type="application/ld+json">` porte `jsonDansPage(evenementStructure(…))` (adresses absolues par `adresseSite()`
et `new URL`), sur cette page seulement.

Métadonnées : titre `${nom} — Tournois` / `— Tournaments` ; description `presentation`, sinon « Le tournoi ${nom} de la
Fédération Béninoise des Sports Électroniques. » / « The ${nom} tournament of the Benin Esports Federation. » ;
canonique `/tournois/<slug>` ; `partage: { image: image?.partage ?? null, description: nom, langueContenu:
tournoi.langue }`. Indexée, annulé et terminé compris (un brouillon est un 404).

- [ ] **Étape 1** : écrire les tests (fausse API : fiche et lien) :
  - `onglets` : sans inscrit, un seul ; avec, deux, compteur formaté, FR et EN ;
  - `test.each` des blocs vides : liste exacte et ordonnée des `h2` hors `<dialog>`, aucune classe d'un bloc absent ;
  - `test.each` des quatre statuts : agenda présent (`a-venir`, `en-cours`, avec `langue`) ou absent ;
  - `annulé : « Annulé », la phrase, page indexable` ; `jamais « S'inscrire » ni « Inscriptions ouvertes »` ;
  - lieu et communauté : liens ; `slug` vide ou registre fermé : texte sans lien ; « Tournois » du fil sans lien tant que
    le registre est fermé ;
  - lien court en panne : page complète, sans « Partager » ni bloc de partage ;
  - `un seul script ld+json, relu par JSON.parse` ; nom `</script><b>` : une seule balise `</script>` pour ce bloc ;
  - texte servi en `fr` à `/en` : mention et `lang="fr"` ;
  - 404 → `notFound()` ; panne → `noindex`, un `h1` ; métadonnées exactes (dont `og:image` avec et sans image) ; langue
    inconnue : 404.
- [ ] **Étape 2** : implémenter. **Étape 3** : `make test-cible T="apps/web/src/app/[langue]/(site)/tournois/[slug]
  apps/web/src/i18n"` et `make typecheck` verts ; cocher ; commit `feat(web): ajoute la page d'un tournoi`.

---

### Tâche 4 : l'onglet des participants

**Fichiers :**
- Créer : `tournois/[slug]/participants/page.tsx`, `participants/participants.scss`
- Modifier : `dictionnaires/fiche-tournoi.{fr,en}.ts`
- Test : `participants/page.test.tsx`

**Interfaces :**
- Consomme : tâches 1 à 3 ; `ParticipantList({ participants, langue, adresseJoueur, adresseTeam })` ; `Pagination`,
  `adresseAvec`.
- Produit : la route ; `adresseJoueur = (s) => adresseDisponible('joueurs', langue, s)`, de même `adresseTeam`.

Règles :
- Fiche lue d'abord ; `inscrits === 0` → `notFound()` (le proxy a déjà répondu 404, sauf retrait tardif ou `POST`).
  Puis `lireParticipants` ; `introuvable` → `notFound()` ; `indisponible` → cadre conservé, `ErrorState` à la place de la
  liste (chemin et paramètres de la page), `noindex`.
- `h2` « Participants » écrit par la page. Plusieurs jeux : `<nav aria-label="Jeu">` (`p-tournoi__jeux`), un lien par jeu
  dans l'ordre de la fiche, avec ses inscrits, `aria-current` sur `participants.jeu` ; le premier jeu s'écrit sans
  paramètre ; aucun `page` repris. Un seul jeu : rien.
- Phrase « 112 inscrits, dont 3 non affichés » : celle de `ParticipantList` si le lot 9 l'écrit ; sinon la page, en bas
  de liste (`base`, `non_affiches`), sans rien dire de plus. Jeu sans inscrit (`base === 0`) : « Aucun inscrit dans ce
  jeu pour le moment. » / « No one has registered for this game yet. ».
- `Pagination` : `chemin`, `{ jeu }` appliqué, `page` et `par_page` de la réponse, `total` (affichables), « participants »
  / « participants » ou « teams » selon `format.participants` (accord à 1).
- Métadonnées : titre `Participants — ${nom} — Tournois` ; description « Les participants du tournoi ${nom}. » /
  « Participants of the ${nom} tournament. » (aucun pseudo) ; canonique avec `jeu` (sauf premier) et `page` appliqués ;
  indexée ; `partage` comme la présentation. Aucun JSON-LD.

- [ ] **Étape 1** : écrire les tests :
  - demandes : fiche, participants avec `jeu`, `page`, `langue`, lien ;
  - `sans inscrit : 404 sans demander les participants` ;
  - joueurs puis teams : liste rendue, liens vers profils et teams, registre fermé : texte sans lien ;
  - `test.each` des jeux : un seul (aucun filtre), deux (liens exacts, `aria-current`, jeu inconnu → celui servi) ;
  - `dont n non affichés` (0 : pas de « non affichés ») ; tous non affichés : phrase, ni liste ni pagination ; jeu vide ;
  - pagination : 112 affichables, `?page=2` garde `jeu` ; `page=999`, l'API répondant 3 ;
  - panne des participants : en-tête et onglets présents, `noindex` ; `aucun script ld+json` ; métadonnées exactes.
- [ ] **Étape 2** : implémenter. **Étape 3** : mêmes cibles que la tâche 3 vertes ; cocher ; commit
  `feat(web): ajoute les participants d'un tournoi`.

---

### Tâche 5 : parcours de bout en bout

**Fichiers :**
- Test : `apps/web/e2e/tests/tournoi.spec.ts`
- Modifier au besoin : fichiers du lot (défaut vu, test unitaire d'abord)

**Interfaces :**
- Consomme : `make e2e-fixtures` ; `verifierAccessibilite`, `attendreHydratation`, `zonesTropPetites`. Modèle :
  `e2e/tests/lieu.spec.ts`.
- Produit : le parcours des deux pages.

Les attendus sont lus dans l'API. Les cas (112 sur 128, teams, plusieurs jeux, en ligne, annulé, terminé, sans inscrit,
sans image ni heure, Jeunes ou mineurs, complet) se trouvent par leurs propriétés (`/api/v1/tournois`, filtres
compris), et le test **exige** que chacun existe ; un cas manquant est à signaler au lot 3. L'adresse du brouillon se
lit dans `demo.py`. Les routes n'étant pas préchauffées avant le lot 15, un `beforeAll` demande une fois chacune des
deux.

- [ ] **Étape 1** : écrire les tests :
  - `FR et EN : un h1, fil, blocs attendus, aucun nœud vide, accessible, sans débordement, cibles assez grandes,
    capture` (présentation et participants) ;
  - `date et heure identiques depuis un autre fuseau` (`test.use({ timezoneId: 'America/Los_Angeles' })`) ;
  - `l'agenda répond 200 en text/calendar` avec `DTSTART` ; terminé et annulé : aucun lien, et l'API répond 404 ;
  - `annulé` : page en 200, « Annulé », `eventStatus` `EventCancelled` ;
  - `événement structuré` : relu par `JSON.parse` ; en ligne : `VirtualLocation` ; **aucun pseudo ni nom** d'aucune page
    de participants n'y figure ;
  - `« Partager » ouvre le panneau du lien t`, invitation et QR ; `/t/<code>` répond 302 vers la page
    (`maxRedirects: 0`) ; `/qr/t/<code>` montre « Scannez pour voir le tournoi » ;
  - participants : clic sur l'onglet, total et phrase égaux à ceux de l'API, au plus 48, page 2, filtre par jeu, teams
    sans aucun nombre d'alignés, tournoi Jeunes : aucun participant ;
  - `brouillon : 404` pour la page, l'onglet, l'agenda, sans son nom dans le corps ; `sans inscrit` : aucun onglet, et
    `/participants` répond 404 ; adresse inconnue : 404 ;
  - `aucun lien mort ni vers /tournois ni vers /calendrier` ; tout lien interne de `main` répond moins de 400 ;
  - `test.use({ javaScriptEnabled: false })` : contenu, onglets, filtre, pages, agenda ; « Partager » mène à
    `/qr/t/<code>`.
- [ ] **Étape 2** : `make e2e-fixtures`, puis `make e2e ARGS="tests/tournoi.spec.ts"` avec le jeton e2e ; corriger.
- [ ] **Étape 3** : tout vert ; cocher ; commit `test(web): parcourt la page d'un tournoi`.

---

### Tâche 6 : poids et contrôle visuel

**Fichiers :**
- Créer : `apps/web/poids/tournoi.json`, `apps/web/poids/participants.json`

Une ligne par fichier, `type: "standard"`, sur le tournoi à 112 inscrits de la démonstration (le vérifier dans
`demo.py`) : `/tournois/<adresse>` et `/tournois/<adresse>/participants` (48 participants affichés).

- [ ] **Étape 1** : vérifier d'abord, dans le HTML : photos et logos en `loading="lazy"` avec `width`, `height`, `sizes`
  et la petite déclinaison ; `make poids`, puis déclarer `"images": <Ko>` mesuré (arrondi à la dizaine au-dessus) pour
  chaque page qui en montre. Une valeur disproportionnée (photo grand format) se corrige dans `ParticipantList`, avec son
  test ; un dépassement des plafonds qui ne se corrige pas dans le lot arrête le lot. Aucun plafond relevé.
- [ ] **Étape 2** : relire les captures à 375, 768, 1024, 1440 et 1920 px, FR et EN, contre 2a et 2b (écarts voulus du
  § 4 : ni carte, ni e-mail, ni bouton d'inscription ; « Partager » secondaire à bord sombre). Vérifier le panneau
  ouvert et le QR plein écran, des noms très longs, le clavier sur onglets et filtre. Défaut corrigé avec un test
  d'abord ; un token manquant se signale (lot 8).
- [ ] **Étape 3** : cocher ; commit `test(web): mesure le poids des pages d'un tournoi`.

---

### Tâche 7 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src/app/[langue]/(site)/tournois/[slug] apps/web/src/api apps/web/src/i18n
  apps/web/src/composants/TournamentHeader apps/web/src/composants/TournamentSteps apps/web/src/composants/TournamentRules
  apps/web/src/composants/TournamentInfo apps/web/src/composants/ParticipantList"`.
- [ ] `make coverage-diff BASE=feature/tournois` : 100 % du code modifié.
- [ ] `make check-generated` (aucun fichier généré modifié) ; `make migrations-check` : sans objet.
- [ ] e2e : `make e2e-fixtures`, puis `make e2e ARGS="tests/tournoi.spec.ts"` et, si un composant du lot 9 a changé, ses
  `tests/demo/c-*.spec.ts`, avec le jeton e2e du superviseur.
- [ ] API arrêtée (conteneur `api` du projet `fbse-ag-13-page-tournoi`, puis relancé) : les deux adresses, FR et EN,
  répondent 503 avec la page indisponible.
- [ ] `make poids` vert.
- [ ] Périmètre : `make devteam-perimetre LOT=13-page-tournoi PLAN=docs/superpowers/plans/tournois/13-page-tournoi.md BASE=origin/feature/tournois` ;
  attendu : « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée, jamais le plan modifié pour la faire disparaître).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
