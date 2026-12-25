# Ouverture des jeux — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : `/jeux` et `/jeux/<adresse>` (et sous `/en`) affichent les jeux lus dans l'API, répondent 404 ou 503 quand
il le faut, et « Jeux » est ouvert dans l'en-tête, le pied de page et les panneaux de l'accueil.

**Architecture** : deux pages serveur sous `(site)/jeux/`, qui assemblent les composants des lots 2 et 3 et lisent l'API
par `lireJeux` et `lireFicheJeu`. Le proxy lit l'état avant le rendu (registre des fiches). L'ouverture tient au registre
de navigation ; le reste du site suit de lui-même.

**Stack** : Next.js (composants serveur), SCSS et BEM, Vitest avec fausse API `node:http`, Playwright.

**Spec** : `docs/superpowers/specs/2026-12-25-3a-jeux.md` (§ 14 « Organisation du travail » ; elle fait autorité). Plan de
la mission `jeux`, lot `4-ouverture-jeux`, 4e de 4 lots.

## Exécution

- **Mission** : `jeux` · **Issue** : à créer
- **Branche** : `feature/jeux-4-ouverture-jeux` · **Base** : `feature/jeux` · **Profil** : complet
- **Dépendances** : `1-jeux-api`, `2-carte-jeu` et `3-blocs-jeu` fusionnés dans la base avant de démarrer.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne, Conventional
  Commits en français, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon, aucun commit sans
  demande explicite. Jamais de commit sur `develop`, `main` ou `feature/jeux`, jamais de `--force`, jamais de
  `--no-verify`.

## Avancement

Statut : 🟡 en cours · Prochaine tâche : 3

- [x] **Tâche 1** Lectures `lireJeux` et `lireFicheJeu` · `feature/jeux-4-ouverture-jeux`
- [x] **Tâche 2** La page `/jeux`
- [ ] **Tâche 3** La page `/jeux/<adresse>`
- [ ] **Tâche 4** Registre des fiches
- [ ] **Tâche 5** Ouverture de « Jeux » et tests unitaires existants
- [ ] **Tâche 6** Parcours de bout en bout des deux pages
- [ ] **Tâche 7** Parcours de bout en bout de l'ouverture
- [ ] **Tâche 8** Poids, contrôle visuel, README des specs
- [ ] **Tâche 9** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours de
tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la prochaine étape.

## Fichiers du lot (exclusifs)

- `apps/web/src/app/[langue]/(site)/jeux/**` [nouveau]
- `apps/web/src/app/[langue]/(site)/page.test.tsx`
- `apps/web/src/api/jeux*.ts` (types du lot 2, lecture ajoutée ici)
- `apps/web/src/api/fiche-jeu*.ts` (types du lot 3, lecture ajoutée ici)
- `apps/web/src/i18n/dictionnaires/jeux.*`
- `apps/web/src/i18n/dictionnaires/fiche-jeu.*`
- `apps/web/src/fiches/**`
- `apps/web/src/config/**`
- `apps/web/src/proxy.test.ts`
- `apps/web/src/composants/GameCard/**` (défaut vu sur les vraies pages seulement)
- `apps/web/src/composants/GameHeader/**` (idem)
- `apps/web/src/composants/TournamentList/**` (idem)
- `apps/web/src/composants/CommunityList/**` (idem)
- `apps/web/src/composants/StatTile/**` (idem)
- `apps/web/src/composants/GamesCoverflow/**` (idem : le panneau devient déjà un lien quand son adresse existe)
- `apps/web/src/styles/**` (un token manquant seulement, avec son test)
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-game-card/**` (idem : suit une correction du composant)
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-game-header/**` (idem)
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-tournament-list/**` (idem)
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-community-list/**` (idem)
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-stat-tile/**` (idem)
- `apps/web/e2e/tests/demo/c-game-card.spec.ts` (idem)
- `apps/web/e2e/tests/demo/c-game-header.spec.ts` (idem)
- `apps/web/e2e/tests/demo/c-tournament-list.spec.ts` (idem)
- `apps/web/e2e/tests/demo/c-community-list.spec.ts` (idem)
- `apps/web/e2e/tests/demo/c-stat-tile.spec.ts` (idem)
- `docs/composants/c-game-card.md` (idem)
- `docs/composants/c-game-header.md` (idem)
- `docs/composants/c-tournament-list.md` (idem)
- `docs/composants/c-community-list.md` (idem)
- `docs/composants/c-stat-tile.md` (idem)
- `apps/web/src/composants/SiteHeader/**`
- `apps/web/src/composants/SiteFooter/**`
- `apps/web/src/composants/Introuvable/**`
- `apps/web/e2e/outils/adresses.json`
- `apps/web/e2e/tests/jeux.spec.ts` [nouveau]
- `apps/web/e2e/tests/jeu.spec.ts` [nouveau]
- `apps/web/e2e/tests/accueil.spec.ts`
- `apps/web/e2e/tests/navigation.spec.ts`
- `apps/web/e2e/tests/habillage.spec.ts`
- `apps/web/e2e/tests/fiches.spec.ts`
- `apps/web/e2e/tests/liens.spec.ts`
- `apps/web/e2e/tests/partage.spec.ts`
- `apps/web/e2e/tests/erreurs.spec.ts`
- `apps/web/poids/jeux.json` [nouveau]
- `apps/web/poids/jeu.json` [nouveau]
- `docs/superpowers/specs/README.md`
- `docs/superpowers/plans/jeux/4-ouverture-jeux.md` (ce plan : Avancement)

## Fichiers en lecture seule

- `apps/api/**` (lot 1 ; `apps/api/apps/jeux/demo.py` se lit pour les adresses de démonstration), `apps/web/src/api/schema.d.ts`
- `apps/web/src/i18n/dictionnaires/partage.*`, `src/composants/SharePanel/**`
- `apps/web/src/app/[langue]/(site)/page.tsx`, les autres pages de `(site)`, les autres démonstrations de `(demo)`, `src/proxy.ts`
- `apps/web/src/composants/**` et `docs/composants/**` hors les chemins ci-dessus
- `apps/web/e2e/outils/*.ts`, les autres fichiers de `e2e/tests/`
- `scripts/**`, `make/**`, `compose*.yml`, `docker/**`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue** (jamais de modification de ces fichiers depuis ce lot).

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base, de l'ORM ni de `fetch` (fausse API par
  `node:http`, modèle de `src/api/selections.test.ts`). Ne jamais modifier le code de production pour faire passer un test
  (le signaler). 100 % du code modifié couvert. Ni `retry` ni attente fixe.
- Commandes : cibles `make` ; `docker` seulement pour l'arrêt et le redémarrage de l'API du lot (tâche 9).
- Les tests unitaires qui changent le registre de navigation le rendent après chacun.
- Composants serveur ; contenu et liens utilisables sans JavaScript. Aucune valeur en dur : tokens existants ; un token
  manquant s'ajoute à `_tokens.scss`, avec son test.
- Aucun jeu, nombre de jeux ni adresse de jeu écrit dans le code de production. Aucun fichier `jeu-*.jpg`.
- Noms et signatures du § 14 inchangés.
- Plafonds de `scripts/poids-plafonds.json` inchangés.

## Points de revue

1. `JeuResume` et `FicheJeu` correspondent à `schema.d.ts` dans les deux sens, **sans `as`**.
2. Aucune combinaison de blocs ne laisse de trou ni de titre orphelin (§ 7).
3. Registre fermé : aucun « Voir tout », aucun lien de tournoi ni de communauté, aucun mort.
4. 404 jeu inconnu ou jamais activé ; 503 API arrêtée ; panne après l'état en `c-error-state` non indexée.
5. Jeu désactivé : absent de la liste et de l'accueil ; page et lien court valables, sans « Titre officiel FBSE ».
6. Aperçu de partage : `image` du jeu, jamais la bannière ni le logo ; sinon `/partage/defaut.jpg`.
7. L'accueil ne change que par ses liens.
8. Aucun test existant n'est affaibli : une liste ou un compte change, l'assertion reste exacte.

Pour toute UI : un test de bout en bout **et** un contrôle visuel à 375, 768, 1024, 1440 et 1920 px, FR et EN.

---

### Tâche 1 : lectures `lireJeux` et `lireFicheJeu`

**Fichiers :**
- Modifier : `apps/web/src/api/jeux.ts` (lot 2, types seuls), `apps/web/src/api/fiche-jeu.ts` (lot 3, types seuls)
- Test : `apps/web/src/api/jeux.test.ts`, `apps/web/src/api/fiche-jeu.test.ts`

**Interfaces :**
- Consomme : `api()` (`./client`) ; `GET /api/v1/jeux` et `GET /api/v1/jeux/{slug}` dans `schema.d.ts` (lot 1) ;
  `JeuResume`, `ListeJeux`, `FicheJeu` (lots 2 et 3).
- Produit : `lireJeux(langue)`, `lireFicheJeu(slug, langue)` (signatures du § 14).

- [ ] **Étape 1** : écrire les deux tests sur le modèle de `selections.test.ts` (fausse API, `console.error` espionné) :
  - chemin demandé exactement `/api/v1/jeux?langue=en` et `/api/v1/jeux/tekken-8?langue=en` ;
  - 200 → `{ etat: 'ok', jeux }` (le tableau, pas l'enveloppe) et `{ etat: 'ok', jeu }`, rien de journalisé ;
  - fiche 404 → `{ etat: 'introuvable' }`, rien de journalisé ;
  - `'..'`, `'é'`, `'a/b'`, 201 caractères → `introuvable` **sans aucune demande** ;
  - 500, 200 vide, 200 en HTML, API injoignable (`http://127.0.0.1:1`), aucune réponse (plus de 2900 ms,
    `{ timeout: 10_000 }`) → `indisponible`, ligne `Jeux indisponibles : <chemin> :` ; liste 404 → `indisponible` ;
  - « le schéma généré respecte les contrats », dans les deux sens (vérifié par `make typecheck`) :

```ts
type Servie = paths['/api/v1/jeux/{slug}']['get']['responses'][200]['content']['application/json'];
const lue = (servie: Servie): FicheJeu => servie;
const ecrite = (fiche: FicheJeu): Servie => fiche;
```

  Même paire pour `ListeJeux` et `/api/v1/jeux`. Voir échouer : `make test-cible T="apps/web/src/api"`.
- [ ] **Étape 2** : ajouter la lecture. Dans `jeux.ts` :

```ts
export type LectureJeux = { etat: 'ok'; jeux: JeuResume[] } | { etat: 'indisponible' };

export async function lireJeux(langue: Langue): Promise<LectureJeux> {
  const chemin = '/api/v1/jeux';
  const client = api();
  try {
    const { data, response } = await client.GET(chemin, {
      params: { query: { langue } },
      signal: AbortSignal.timeout(3000),
    });
    return response.status === 200 && data ? { etat: 'ok', jeux: data.jeux } : indisponible(chemin, response.status);
  } catch (erreur) {
    return indisponible(chemin, erreur);
  }
}
```

  `indisponible(chemin, cause)` écrit la cause par `console.error` comme dans `selections.ts`. `lireFicheJeu` suit
  `lireSelection` : motif `^[A-Za-z0-9_-]{1,200}$` vérifié avant l'appel, 404 → `introuvable`.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/api"` et `make typecheck` verts. Si les types ne sont pas
  assignables, **ni `as` ni changement du contrat** : s'arrêter et le signaler (correction au lot 1 ou au producteur du
  type). Cocher ; commit `feat(web): lit la liste des jeux et la page d'un jeu`.

---

### Tâche 2 : la page `/jeux`

**Fichiers :**
- Créer : `apps/web/src/app/[langue]/(site)/jeux/page.tsx`, `jeux/jeux.scss`
- Modifier : `apps/web/src/i18n/dictionnaires/jeux.{fr,en}.ts`
- Test : `apps/web/src/app/[langue]/(site)/jeux/page.test.tsx`

**Interfaces :**
- Consomme : `lireJeux` ; `GameCard({ jeu, langue, href, niveau, prioritaire })` ; `Breadcrumb`, `EmptyState`,
  `ErrorState`, `LangNotice`, `metadonnees`, `adresseDisponible`, `localiser`.
- Produit : la route `/jeux`, classes `p-jeux`, `p-jeux__grille`.

Textes nécessaires dans `jeux.*` (employer les clés du lot 2 si elles existent, ajouter les autres) : titre « Les jeux
officiels » / « Official games » ; introduction « Titres reconnus par la fédération pour les compétitions
officielles, les classements nationaux et la sélection. » ; fil (libellé, Accueil, Jeux) ; vide (titre, explication) ;
panne (titre, explication).

- [ ] **Étape 1** : écrire `page.test.tsx` (fausse API) :
  - un seul `h1`, fil `Accueil / Jeux` (Accueil lié, `/en` sous l'anglais), introduction ;
  - zéro jeu : `c-empty-state`, aucune liste ; un puis sept jeux : autant de `li`, dans l'ordre reçu ;
  - registre ouvert : chaque carte a `href="/jeux/<slug>"` (`/en/...`) ; registre fermé : aucun `href` de jeu ;
  - les deux premières cartes seules sont `prioritaire` (vérifier sur des logos : ni `loading="lazy"`) ;
  - un jeu `langue: 'fr'` sous `/en` : une seule `c-lang-notice` ; aucune sinon ;
  - panne : `meta robots noindex`, `c-error-state`, « Réessayer » vers `/jeux` ou `/en/jeux`, `h1` présent ;
  - métadonnées FR et EN : titre, description, canonique `/jeux`, `hreflang`, et aucune demande à l'API ;
  - langue inconnue : 404.
- [ ] **Étape 2** : écrire la page (`export const dynamic = 'force-dynamic'`) : `main.p-jeux` > fil, `l-container` avec
  `h1` et introduction, puis

```tsx
<ul role="list" className="p-jeux__grille">
  {jeux.map((jeu, i) => (
    <li key={jeu.slug}>
      <GameCard jeu={jeu} langue={langue} href={adresseDisponible('jeux', langue, jeu.slug)} niveau={2} prioritaire={i < 2} />
    </li>
  ))}
</ul>
```

  SCSS : deux colonnes (`repeat(2, minmax(0, 1fr))`) dès 375 px, trois à partir de `lg` ; titre en
  `@include display-title(h1)` ; cartes d'une rangée à la même hauteur.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/app/[langue]/(site)/jeux"` vert ; cocher ; commit
  `feat(web): ajoute la liste des jeux`.

---

### Tâche 3 : la page `/jeux/<adresse>`

**Fichiers :**
- Créer : `apps/web/src/app/[langue]/(site)/jeux/[slug]/page.tsx`, `jeux/[slug]/jeu.scss`
- Modifier : `apps/web/src/i18n/dictionnaires/fiche-jeu.{fr,en}.ts`
- Test : `apps/web/src/app/[langue]/(site)/jeux/[slug]/page.test.tsx`

**Interfaces :**
- Consomme : `lireFicheJeu`, `lireLien(prefixe, code, langue)` ; `GameHeader({ jeu, langue, lien })` (porte le `h1`, la
  bannière, la mention officielle ou sa phrase de remplacement, le règlement, le partage) ;
  `TournamentList`, `CommunityList`, `StatTile({ ton: 'clair' })`.
- Produit : la route `/jeux/<adresse>`, classes `p-jeu__chiffres`, `p-jeu__blocs`, `p-jeu__bloc`,
  `p-jeu__a-propos`, `p-jeu__a-venir`, `p-jeu__communautes`, `p-jeu__passes`.

Pas de fil d'Ariane (la maquette 14 n'en a pas). Textes nécessaires dans `fiche-jeu.*` : titres « À propos », « Tournois à
venir », « Communautés », « Tournois passés » ; « Voir tout » ; libellés des deux chiffres (singulier et pluriel) ; titre
et description de page ; panne.

**Mise en page sans trou.** Les chiffres forment une bande au-dessus ; les tournois passés ont leur propre rangée en
dessous. Entre les deux, « À propos », « Tournois à venir » et « Communautés » sont les enfants directs d'une grille, dans
cet ordre : à partir de `lg`, deux colonnes, et le dernier bloc resté seul prend la largeur.

| À propos | À venir | Communautés | Rangées à partir de `lg` |
|---|---|---|---|
| oui | oui | oui | [À propos, À venir] [Communautés] |
| oui | oui | non | [À propos, À venir] |
| oui | non | oui | [À propos, Communautés] |
| non | oui | oui | [À venir, Communautés] |
| un seul | | | [le bloc] |
| aucun | | | pas de grille |

```scss
.p-jeu__chiffres {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: minmax(0, 1fr); // un seul chiffre prend la bande entière
}

.p-jeu__blocs {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: sp(10);

  @include mq(lg) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: sp(12);

    > :last-child:nth-child(odd) {
      grid-column: 1 / -1;
    }
  }
}
```

- [ ] **Étape 1** : écrire `page.test.tsx` (fausse API servant la fiche et le lien, comme `selections/[slug]`) :
  - demandes : fiche puis `/api/v1/liens/g/tk8`, dans la langue de la page ; `code: ''` : aucune demande de lien, pas de
    partage ; lien en panne : page complète sans partage ;
  - **toutes les combinaisons** (`test.each` sur les 2⁵ : chiffres, présentation, à venir, communautés, passés) : la
    liste exacte et ordonnée des `h2` égale celle des blocs présents ; aucune classe d'un bloc absent ; aucune
    `p-jeu__blocs` vide ;
  - chiffres `(0, 0)` : pas de bande ; `(3, 0)` et `(0, 2)` : une seule tuile ; libellés au singulier pour 1 ;
  - registre fermé : aucun « Voir tout », aucun lien de tournoi ni de communauté ; `tournois` ouvert : « Voir tout » sur
    les deux blocs de tournois et `href="/tournois/<slug>"` ; `communautes` ouvert : de même ; adresses `/en` en anglais ;
    chaque « Voir tout » a un nom accessible distinct (texte `u-sr-only` avec le titre du bloc) ;
  - `actif: false` : phrase « Ce jeu ne fait plus partie des titres officiels. » et pas de « Titre officiel FBSE » ;
  - `/en` avec genre et présentation en français, ou un seul tournoi en français : une seule `c-lang-notice`, et la
    présentation porte `lang="fr"` ;
  - 404 de l'API → `notFound()` ; panne → 200, `noindex`, `c-error-state`, « Réessayer » vers l'adresse de la fiche ;
  - métadonnées : titre ; description = présentation, sinon le texte général ; canonique ; `og:image` = `image.partage`
    en absolu, `alt` non vide ; sans `image` (même avec bannière et logo) : `/partage/defaut.jpg`, `alt` = nom ;
    `locale` suit la langue servie ; jeu désactivé : indexable comme les autres ; panne : titre seul.
- [ ] **Étape 2** : écrire la page sur le modèle de `selections/[slug]/page.tsx` (`cache(lireFicheJeu)`, `demander`,
  `Panne`, `generateMetadata` avec `metadonnees({ ..., partage })`). Corps :

```tsx
<main className="p-jeu">
  <GameHeader jeu={jeu} langue={langue} lien={lien.etat === 'ok' ? lien.lien : null} />
  {/* chiffres, grille des trois blocs, tournois passés */}
</main>
```

  Chaque bloc est un `section.p-jeu__bloc` écrit en `{condition && (...)}` : un bloc absent ne laisse aucun nœud. Adresses :
  `jeu.a_venir.map(({ slug }) => adresseDisponible('tournois', langue, slug))`, de même pour `passes` et `communautes`.
  `GameHeader` rend la seule `c-lang-notice` de la page (arbitrage du § 14) : la page n'en ajoute aucune, mais pose `lang` sur
  la présentation. Le lien « Voir tout » atteint 44 px.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/app/[langue]/(site)/jeux"` et `make typecheck` verts ; cocher ; commit
  `feat(web): ajoute la page d'un jeu`.

---

### Tâche 4 : registre des fiches

**Fichiers :**
- Modifier : `apps/web/src/fiches/registre.ts`
- Test : `apps/web/src/fiches/registre.test.ts`, `apps/web/src/proxy.test.ts`

**Interfaces :**
- Consomme : `GET /api/v1/etats/jeux` (204), `GET /api/v1/etats/jeux/{slug}` (204 ou 404).
- Produit : statuts 404 et 503 avant rendu pour `/jeux` et `/jeux/<adresse>`.

- [ ] **Étape 1** : dans `registre.test.ts`, ajouter `/jeux`, `/jeux/tekken-8` → leur route d'état, `/jeux/..`,
  `/jeux/x.png`, 201 caractères → `introuvable`, `/jeux/`, `/jeux/a/b`, `/jeux-x` → `null`. Dans `proxy.test.ts`, les
  cas qui employaient `/jeux` comme page sans fiche deviennent :
  - réécriture `['/jeux?a=1', '/fr/jeux?a=1']` → `['/joueurs?a=1', '/fr/joueurs?a=1']` ;
  - « laisse passer » `'/en/jeux'` → `'/en/joueurs'` ;
  - « ne ferme pas » `'/jeux/demo'` → `'/joueurs/demo'` ;
  - `x-fbse-chemin` `['/jeux', '/en/jeux', ...]` et « aucune demande » `'/jeux'` → `/joueurs`, `/en/joueurs`.

  Puis ajouter : `/jeux`, `/en/jeux`, `/jeux/x` à « API injoignable : 503 » ; `['/jeux', '/api/v1/etats/jeux']` et
  `['/jeux/x', '/api/v1/etats/jeux/x']` à « GET lit » ; `/jeux/x` 404 → `_fiche-introuvable`. Voir échouer.
- [ ] **Étape 2** : ajouter à `FICHES` :

```ts
{ motif: /^\/jeux$/, cible: () => ({ api: '/api/v1/etats/jeux' }) },
{
  motif: /^\/jeux\/([^/]+)$/,
  identifiant: /^[A-Za-z0-9_-]{1,200}$/,
  cible: (slug) => ({ api: `/api/v1/etats/jeux/${slug}` }),
},
```

- [ ] **Étape 3** : `make test-cible T="apps/web/src/fiches apps/web/src/proxy.test.ts"` vert ; cocher ; commit
  `feat(web): lit l'état des pages de jeux avant le rendu`.

---

### Tâche 5 : ouverture de « Jeux » et tests unitaires existants

**Fichiers :**
- Modifier : `apps/web/src/config/navigation.ts`, `apps/web/e2e/outils/adresses.json`
- Test : `apps/web/src/config/navigation.test.ts`, `apps/web/src/composants/SiteHeader/SiteHeader.test.tsx`,
  `apps/web/src/composants/SiteFooter/SiteFooter.test.tsx`, `apps/web/src/app/[langue]/(site)/page.test.tsx`

**Interfaces :**
- Consomme : les deux pages (tâches 2 et 3).
- Produit : `PAGES.jeux.disponible === true`.

Tests existants que l'ouverture casse, avec ceux de `proxy.test.ts` déjà traités :

| Test | Changement attendu |
|---|---|
| `navigation.test.ts`, liste des pages disponibles | `'jeux'` en tête, avant `'federation'` |
| `navigation.test.ts`, `adresses.json` | ajouter `"/jeux"` |
| `SiteHeader.test.tsx`, registre réel | `['/jeux', '/federation', '/actualites']` |
| `SiteFooter.test.tsx`, registre réel | trois `<nav>` ; vérifier la colonne « Base » : `['/jeux']` ; titre du test ajusté |

Vérifiés comme non touchés : `disponibilite.test.ts`, `SiteHeader/navigation.test.ts` et `NavLinks.test.tsx` (posent leur
état), `Introuvable` et `raccourcis` (« jeux » n'est pas un raccourci), fil d'Ariane, `global-not-found.test.tsx`,
démonstrations `c-site-header` et `c-site-footer`.

- [ ] **Étape 1** : modifier ces tests ; ajouter à `page.test.tsx`, sans toucher au registre, « les panneaux des jeux
  mènent à leur page » : `href="/jeux/tekken"` et `/en/jeux/tekken` avec les données `complet()`. Voir échouer.
- [ ] **Étape 2** : `jeux: { ...page('jeux', 'base'), disponible: true }` ; ajouter `"/jeux"` à `adresses.json`.
- [ ] **Étape 3** : `make test-cible T=apps/web` vert (tout autre échec : le corriger dans les fichiers du lot, sinon le
  signaler). Cocher ; commit `feat(web): ouvre les pages des jeux`.

---

### Tâche 6 : parcours de bout en bout des deux pages

**Fichiers :**
- Créer : `apps/web/e2e/tests/jeux.spec.ts`, `jeu.spec.ts`
- Modifier : `apps/web/e2e/tests/partage.spec.ts`, `liens.spec.ts` (seulement si le lien court s'y teste mieux)

**Interfaces :**
- Consomme : données de démonstration du lot 1 (`apps/api/apps/jeux/demo.py` : adresses, jeu désactivé),
  `verifierAccessibilite`, `attendreHydratation`, `zonesTropPetites`, lecteur de QR de `partage.spec.ts`.
- Produit : captures `resultats/captures/jeux-<fr|en>-<largeur>.png`, `jeu-<adresse>-<fr|en>-<largeur>.png`.

Les attendus (noms, compteurs) se lisent par `request` sur `/api/v1/jeux` ; le conteneur e2e ne voit pas `src/`.

- [ ] **Étape 1**, `jeux.spec.ts`, FR et EN : 200, `html[lang]`, un `h1`, fil ; une carte par jeu de l'API dans son ordre ;
  un seul lien par carte, qui mène à sa page ; MLBB sous son nom complet ; deux colonnes sous 1024 px, trois ensuite ;
  une septième carte clonée dans le DOM ne déborde pas ; débordement 0 ; accessibilité ; capture ; sans JavaScript, le
  lien d'une carte fonctionne ; métadonnées (canonique, `hreflang`).
- [ ] **Étape 2**, `jeu.spec.ts` :
  - `/jeux/tekken-8`, FR et EN : bannière absente sur fond neutre, « PEGI 12 », règlement (le `href` répond 200 en PDF),
    chiffres, quatre blocs dans l'ordre, trois à venir, deux communautés, quatre passés ; accessibilité,
    débordement 0, capture ; zones de 44 px des boutons et des « Voir tout » présents ;
  - **aucun trou** : pour les 8 sous-ensembles des trois blocs de la grille, recharger, retirer les autres
    `.p-jeu__blocs > section` du DOM, puis vérifier que chaque rangée (même `y`) remplit la largeur de la grille à 1 px
    près ; de même avec une seule tuile dans `.p-jeu__chiffres` ;
  - chaque autre jeu actif : un `h2` par bloc présent, aucun bloc vide ;
  - jeu désactivé : absent de `/jeux` et de la section « Les jeux officiels » ; page 200 avec la phrase de
    remplacement ; son `/g/<code>` (code lu dans l'API) redirige vers elle ;
  - `request.get('/g/tk8', { maxRedirects: 0 })` : redirection vers `/jeux/tekken-8` ; `/qr/g/tk8.png` et `.svg` 200 ;
    `/jeux/inconnu`, `/en/jeux/inconnu`, `/g/zzzz` : 404 ;
  - `og:image` finit par `/partage/defaut.jpg` (la démonstration n'a aucun visuel) ;
  - sans JavaScript : contenu lisible, chiffres à leur valeur, lien direct de partage utilisable.
- [ ] **Étape 3**, `partage.spec.ts`, « la page d'un jeu » : ouvrir « Partager » ; nom accessible « Partager le jeu » ;
  « Scannez pour voir le jeu » là où le lot 3 le place (panneau ou plein écran `/qr/g/tk8`) ; le QR lu finit par
  `/g/tk8`.
- [ ] **Étape 4** : `make e2e-fixtures`, puis `make e2e ARGS="tests/jeux.spec.ts tests/jeu.spec.ts tests/partage.spec.ts"`
  vert. Ces tests contrôlent des pages déjà écrites : vérifier que la mesure des rangées sait échouer en retirant une
  fois la règle `nth-child(odd)`, puis la remettre. Un défaut de composant se corrige avec son test d'abord ; un défaut
  d'API ou de données se signale. Cocher ; commit `test(web): contrôle les pages des jeux`.

---

### Tâche 7 : parcours de bout en bout de l'ouverture

**Fichiers :**
- Modifier : `apps/web/e2e/tests/{accueil,navigation,habillage,fiches,erreurs}.spec.ts`

**Interfaces :**
- Consomme : la tâche 5 et les pages.
- Produit : preuve que tout lien « Jeux » du site mène en 200.

Aucun test navigateur existant n'est censé échouer : `tests/demo/c-site-header.spec.ts` clique déjà « Jeux » et n'attend
que l'adresse ; les colonnes « Fédération » et « Légal » ne changent pas ; « Jeux » n'est pas un raccourci de la 404
(`erreurs.spec.ts` ne change que si un cas est ajouté).

- [ ] **Étape 1** :
  - `navigation.spec.ts` : l'en-tête mène à `/jeux` et `/en/jeux` (`aria-current="page"`, puis `"true"` sur une fiche),
    par le menu sous 1280 px ; la colonne « Base » (`Directory`) du pied ne porte que `/jeux` ;
  - **largeur de l'en-tête**, FR et EN, sur `/jeux`, à 1024, 1279 et 1280 px : débordement 0 ; à 1024 et 1279, barre de
    56 px et menu ; à 1280, barre de 72 px, les trois rubriques sur une ligne. Le seuil `nav` est 1280 px : à 1024 px
    les liens sont dans le menu ;
  - `habillage.spec.ts` : dans `modele`, `.replace(/\/jeux\/[^/]+$/, '/jeux/:slug')` ; ajouter `'/jeux'` et
    `'/jeux/:slug'` aux pages que le parcours doit avoir ouvertes ; ajouter `/jeux` aux pages du fil d'Ariane et
    `/jeux` à la mesure des 44 px de l'en-tête et du pied ;
  - `fiches.spec.ts` : `/jeux/inconnu` répond 404 en `HEAD` et en `GET`, habillé ;
  - `accueil.spec.ts` : en perspective, seul le panneau actif porte un lien, vers `/jeux/<slug>`, et le clic y mène ;
    sans JavaScript, un lien par panneau, FR et EN ; les tests de sections et d'images restent tels quels.
- [ ] **Étape 2** : `make e2e ARGS="tests/accueil.spec.ts tests/navigation.spec.ts tests/habillage.spec.ts tests/fiches.spec.ts tests/erreurs.spec.ts tests/demo/c-site-header.spec.ts tests/demo/c-games-coverflow.spec.ts"`
  vert. Cocher ; commit `test(web): contrôle l'ouverture des jeux`.

---

### Tâche 8 : poids, contrôle visuel, README

**Fichiers :**
- Créer : `apps/web/poids/jeux.json`, `apps/web/poids/jeu.json`
- Modifier : `docs/superpowers/specs/README.md`

**Interfaces :**
- Consomme : les captures de la tâche 6 ; `design/screens/L3-base/Jeux.jpg` et `design/source/Jeux.dc.html`.

- [ ] **Étape 1** : `{ "chemin": "/jeux", "type": "standard" }` et `{ "chemin": "/jeux/tekken-8", "type": "standard" }` ;
  `make poids` vert. Un dépassement se corrige, aucun plafond relevé.
- [ ] **Étape 2** : relire les captures à 375, 768, 1024, 1440 et 1920 px, FR et EN, face aux maquettes 13 et 14, blocs
  livrés seulement. Écarts voulus : « Les jeux officiels », Rajdhani en capitales, tout le contenu en mobile, « En
  cours » et « À venir ». Corriger les défauts dans les fichiers du lot.
- [ ] **Étape 3** : dans « Points à trancher » du README des specs, une ligne : les specs 3b à 4c ajoutent leur bloc dans
  la grille de `/jeux/<adresse>` et leur chiffre dans sa bande. Cocher ; commit `chore(web): mesure le poids des pages des jeux`.

---

### Tâche 9 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make format`, puis `make lint` et `make typecheck` verts.
- [ ] `make test-cible T=apps/web`.
- [ ] `make coverage-diff BASE=feature/jeux` : 100 % du code modifié.
- [ ] `make check-generated` ; `make migrations-check` : sans objet (aucune migration dans ce lot).
- [ ] `make e2e-fixtures`, puis `make e2e`, avec le jeton e2e du superviseur.
- [ ] `make poids` vert.
- [ ] API arrêtée (conteneur `api` du projet `fbse-ag-4-ouverture-jeux`, puis relancé) : `/jeux` et `/jeux/tekken-8`
  répondent 503, FR et EN.
- [ ] Périmètre :
  `make devteam-perimetre LOT=4-ouverture-jeux PLAN=docs/superpowers/plans/jeux/4-ouverture-jeux.md BASE=origin/feature/jeux` ;
  attendu « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
