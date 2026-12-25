# Ouverture des pages légales — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : `/mentions-legales`, `/cgu`, `/confidentialite` et `/protection-des-mineurs` (et sous `/en`) affichent la
dernière version publiée par l'API, répondent 404 ou 503 quand il le faut, et sont liées depuis le pied de page, le
sélecteur et le formulaire de contact.

**Architecture** : quatre dossiers de route **statiques** sous `(site)/(legal)/`, chacun réduit à l'appel d'une fabrique
commune `(legal)/page-legale.tsx`. Aucun segment dynamique : une route `[document]` avalerait toute adresse inconnue à un
segment et changerait la 404 du site. Le groupe `(legal)` n'a pas de `layout.tsx` : l'habillage de `(site)` s'applique.
`lireLegal` suit les autres lectures d'API ; le registre des fiches fait lire l'état au proxy (404, 503) sans toucher au
proxy.

**Stack** : Next.js 16, React 19, Vitest, Playwright, axe.

**Spec** : `docs/superpowers/specs/2026-12-24-2c-pages-legales-404.md` (§ 6, 8, 9, 10 et § 13 « Organisation du travail » ;
elle fait autorité). Textes : `docs/superpowers/specs/2026-12-24-2c-textes-legaux.md`. Plan de la mission `pages-legales`,
lot `4-ouverture-legale` sur 4.

## Exécution

- **Mission** : `pages-legales` · **Issue** : à créer
- **Branche** : `feature/pages-legales-4-ouverture-legale` · **Base** : `feature/pages-legales` · **Profil** : complet
- **Dépendances** : `1-legal-api`, `2-page-404` et `3-gabarit-legal` fusionnés dans la base avant de démarrer.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne, Conventional
  Commits en français, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon, aucun commit sans
  demande explicite. Jamais de commit sur `develop`, `main` ou `feature/pages-legales`, jamais de `--force`, jamais de
  `--no-verify`.

## Arbitrage rendu : lien du formulaire de contact

L'ouverture de `confidentialite` fait apparaître un lien dans le libellé de la case d'accord (`ContactForm.tsx`). Dans le
même onglet, le visiteur risquerait de perdre sa saisie ; et ce lien d'une ligne devrait faire échouer « les zones
tactiles atteignent 44 px » de `e2e/tests/contact.spec.ts`.

**Décision (§ 13 de la spec)** : `apps/web/src/composants/ContactForm/**` appartient à ce lot, pour ce seul lien : nouvel
onglet (`target="_blank"`) et zone tactile de 44 px (tâche 5). Le test des zones tactiles n'est pas affaibli.

## Avancement

Statut : ✅ terminé

- [x] **Tâche 1** Lecture `lireLegal` · `feature/pages-legales-4-ouverture-legale`
- [x] **Tâche 2** Les quatre pages
- [x] **Tâche 3** Registre des fiches
- [x] **Tâche 4** Ouverture des pages et tests existants
- [x] **Tâche 5** Parcours de bout en bout des vraies pages et du lien du contact
- [x] **Tâche 6** Poids, contrôle visuel, impression, README des specs
- [x] **Tâche 7** Vérification du lot (e2e par fichiers concernés ; l’e2e complet est celui de la CI)

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours de
tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la prochaine étape.

## Fichiers du lot (exclusifs)

- `apps/web/src/app/[langue]/(site)/(legal)/**` [nouveau]
- `apps/web/src/api/legal*.ts` (types du lot 3, lecture ajoutée ici)
- `apps/web/src/fiches/**`
- `apps/web/src/config/navigation*.ts`
- `apps/web/src/composants/SiteHeader/**`
- `apps/web/src/composants/SiteFooter/**`
- `apps/web/src/composants/LegalLayout/**` (seulement pour un défaut vu sur les vraies pages)
- `apps/web/src/composants/ContactForm/**` (le lien de la politique seulement)
- `docs/composants/c-contact-form.md` (le lien de la politique seulement)
- `apps/web/src/i18n/dictionnaires/legal.*`
- `apps/web/e2e/outils/adresses.json`
- `apps/web/e2e/tests/legal.spec.ts` [nouveau]
- `apps/web/e2e/tests/navigation.spec.ts`
- `apps/web/e2e/tests/habillage.spec.ts`
- `apps/web/e2e/tests/contact.spec.ts`
- `apps/web/poids/mentions-legales.json` [nouveau]
- `apps/web/poids/cgu.json` [nouveau]
- `apps/web/poids/confidentialite.json` [nouveau]
- `apps/web/poids/protection-des-mineurs.json` [nouveau]
- `docs/superpowers/specs/README.md`
- `docs/superpowers/plans/pages-legales/4-ouverture-legale.md` (ce plan : Avancement)

## Fichiers en lecture seule

- `apps/web/src/proxy*.ts`, `src/app/global-not-found*`, `src/app/[langue]/(site)/{not-found.tsx,error.tsx,erreurs*}` (lot 2)
- `apps/web/src/styles/**` (lot 3), `src/composants/**` hors les quatre dossiers ci-dessus
- `apps/web/src/api/schema.d.ts`, `apps/api/**` (lot 1)
- `apps/web/src/app/[langue]/(site)/contact/**`, `src/app/[langue]/(demo)/**`
- `apps/web/e2e/outils/*.ts`, `e2e/tests/demo/**`, les autres fichiers de `e2e/tests/`
- `scripts/**`, `make/**`, `compose*.yml`, `docker/**`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue** (jamais de modification de ces fichiers depuis ce lot).

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base, de l'ORM ni de `fetch` (fausse API par
  `node:http`, modèle de `src/api/textes.test.ts`). Ne jamais modifier le code de production pour faire passer un test
  (le signaler). 100 % du code modifié couvert. Ni `retry` ni attente fixe.
- Commandes : cibles `make` ; `docker` seulement pour l'arrêt et le redémarrage de l'API du lot (tâche 7).
- Les tests unitaires qui posent l'état du registre le rendent après chacun.
- Composants serveur ; contenu et liens utilisables sans JavaScript. Aucune valeur en dur : tokens du lot 3 ; un token
  manquant se signale.
- **Aucun texte légal recopié** dans le site ni dans les tests : ils viennent de l'API.
- Noms et signatures du § 13 inchangés (`CleLegale`, `VersionLegale`, `LegalLayout`, `lireLegal`).
- Plafonds de `scripts/poids-plafonds.json` inchangés.

## Points de revue

1. Aucune route dynamique ; `/inconnu` répond toujours la 404 du site.
2. `VersionLegale` est assignable depuis `schema.d.ts` **sans `as`** (§ 13, « le 4 prouve qu'elle correspond au schéma »).
3. § 6 « Absence et panne » : 404 sans version, 503 API arrêtée, panne après l'état en `c-error-state` non indexée.
4. § 10 « Le français affiché est celui du fichier des textes, mot pour mot » : le lot 1 prouve fichier = API ; ce lot
   prouve API = page (tâche 5).
5. § 10 « Chaque page s'atteint depuis le pied de page et le sélecteur ; la politique s'ouvre depuis le formulaire ».
6. Aucun test existant n'est affaibli : un compte ou une liste change, l'assertion reste exacte.

Pour toute UI : un test de bout en bout **et** un contrôle visuel à 375, 768, 1024, 1440 et 1920 px, FR et EN.

---

### Tâche 1 : lecture `lireLegal`

**Fichiers :**
- Modifier : `apps/web/src/api/legal.ts` (créé par le lot 3, types seuls)
- Test : `apps/web/src/api/legal.test.ts`

**Interfaces :**
- Consomme : `api()` (`./client`) ; `GET /api/v1/legal/{document}?langue=` dans `schema.d.ts` (lot 1) ; `CleLegale`,
  `VersionLegale` (lot 3).
- Produit : `LectureLegale`, `lireLegal(document, langue)`.

- [ ] **Étape 1** : écrire `legal.test.ts` sur le modèle de `textes.test.ts` (fausse API, `console.error` espionné) :
  - chemin demandé exactement `/api/v1/legal/cgu?langue=en` ;
  - 200 → `{ etat: 'ok', version }`, rien de journalisé ;
  - 404 → `{ etat: 'introuvable' }`, rien de journalisé ;
  - `test.each` : 500, 200 vide, 200 en HTML → `indisponible`, ligne
    `Document légal indisponible : /api/v1/legal/cgu :` ;
  - API injoignable (`http://127.0.0.1:1`) → `indisponible` ;
  - aucune réponse → `indisponible` après plus de 2900 ms (`{ timeout: 10_000 }`) ;
  - « le schéma généré respecte les contrats » :

```ts
const du = (reponse: paths['/api/v1/legal/{document}']['get']['responses'][200]['content']['application/json']) => {
  const version: VersionLegale = reponse;
  return version;
};
```

  Voir échouer : `make test-cible T="apps/web/src/api"`.
- [ ] **Étape 2** : ajouter à `legal.ts` (importer `api` de `./client`) :

```ts
export type LectureLegale = { etat: 'ok'; version: VersionLegale } | { etat: 'introuvable' | 'indisponible' };

/** Écrit la cause avant de rendre « indisponible ». */
function indisponible(chemin: string, cause: unknown): { etat: 'indisponible' } {
  const debut = `Document légal indisponible : ${chemin} :`;
  if (typeof cause === 'number') console.error(`${debut} statut ${cause}`);
  else console.error(debut, cause);
  return { etat: 'indisponible' };
}

/** La dernière version publiée d'un document, pour le code exécuté sur le serveur. */
export async function lireLegal(document: CleLegale, langue: Langue): Promise<LectureLegale> {
  const chemin = `/api/v1/legal/${document}`;
  const client = api();
  try {
    const { data, response } = await client.GET('/api/v1/legal/{document}', {
      params: { path: { document }, query: { langue } },
      signal: AbortSignal.timeout(3000),
    });
    if (response.status === 404) return { etat: 'introuvable' };
    return response.status === 200 && data ? { etat: 'ok', version: data } : indisponible(chemin, response.status);
  } catch (erreur) {
    return indisponible(chemin, erreur);
  }
}
```

- [ ] **Étape 3** : `make test-cible T="apps/web/src/api"` et `make typecheck` verts. Si le type de `schema.d.ts` n'est
  pas assignable à `VersionLegale` (document, langue ou blocs trop larges), **ne pas convertir avec `as` ni changer le
  contrat** : s'arrêter et le signaler (correction au lot 1). Cocher ; commit `feat(web): lit les documents légaux`.

---

### Tâche 2 : les quatre pages

**Fichiers :**
- Créer : `apps/web/src/app/[langue]/(site)/(legal)/page-legale.tsx`, `legal.scss`, et
  `{mentions-legales,cgu,confidentialite,protection-des-mineurs}/page.tsx`
- Modifier : `apps/web/src/i18n/dictionnaires/legal.{fr,en}.ts`
- Test : `apps/web/src/app/[langue]/(site)/(legal)/page-legale.test.tsx`

**Interfaces :**
- Consomme : `lireLegal` ; `LegalLayout` (lot 3, props du § 13) ; `metadonnees`, `localiser`, `adresseSite`,
  `adresseDisponible`, `Breadcrumb`, `ErrorState`.
- Produit : `pageLegale(document: CleLegale)` → `{ Page, generateMetadata }` ; dictionnaire `legal.*.page`
  (`fil`, `descriptions`, `panne`).

Avant d'écrire : lire `composants/LegalLayout/LegalLayout.tsx` et sa démonstration pour la forme attendue de `<main>`
(classe, conteneur), et `legal.fr.ts` pour ne pas dupliquer une clé déjà posée par le lot 3.

- [ ] **Étape 1** : écrire `page-legale.test.tsx` (fausse API ; `SITE_URL=https://fbse.bj` ; `vi.mock('next/navigation')`
  avec l'original si `LegalLayout` en a besoin). Importer les **quatre** `page.tsx`, pour les couvrir :
  - pour chacun : l'API reçoit son document et la langue ; le HTML contient un titre d'article de la fausse version, un
    `<main`, et l'adresse imprimée `https://fbse.bj/cgu` (`/en/cgu` en anglais) ;
  - le sélecteur mène aux quatre adresses dans l'ordre du pied de page, préfixées `/en` en anglais ;
  - contact ouvert au registre : lien `[/en]/contact` ; fermé : aucun ;
  - API 404 → rejet `{ digest: 'NEXT_HTTP_ERROR_FALLBACK;404' }` ; langue `de` → idem (page et métadonnées) ;
  - API 500 → `c-error-state`, `<meta name="robots" content="noindex"`, un `h1` égal à `titres[document]`, lien
    « Réessayer » vers l'adresse de la page ;
  - métadonnées FR et EN : `title` = `titres[document]`, `description`, `canonical`, `languages` `fr`, `en`,
    `x-default`, pas de `robots`.

  Voir échouer : `make test-cible T="apps/web/src/app"`.
- [ ] **Étape 2** : écrire la fabrique.

```tsx
const textesDe = (langue: Langue) => choisir(langue, { fr: legalFr, en: legalEn });
/** L'ordre de la colonne « Légal » du pied de page. */
const DOCUMENTS = PIED.find((colonne) => colonne.rubrique === 'legal')!.pages as CleLegale[];

export function pageLegale(document: CleLegale) {
  const { chemin } = PAGES[document];

  async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
    const { langue } = await params;
    if (!estLangue(langue)) notFound();
    const { titres, page } = textesDe(langue);
    return metadonnees({ langue, chemin, titre: titres[document], description: page.descriptions[document] });
  }

  async function Page({ params }: Proprietes) {
    const { langue } = await params;
    if (!estLangue(langue)) notFound();
    const lecture = await lireLegal(document, langue);
    if (lecture.etat === 'introuvable') notFound();
    // 'ok' : <main> autour de <LegalLayout langue version documents adresse contact />
    //   documents = DOCUMENTS.map((cle) => ({ cle, href: localiser(langue, PAGES[cle].chemin) }))
    //   adresse = adresseSite() + localiser(langue, chemin)
    //   contact = adresseDisponible('contact', langue)
    // 'indisponible' : <main> avec .l-container, <meta name="robots" content="noindex" />,
    //   Breadcrumb [rubrique « Légal » de habillage.rubriques.legal, titres[document]], <h1>, ErrorState
    //   (chemin, parametres={{}}, page.panne)
  }

  return { Page, generateMetadata };
}
```

  Les commentaires ci-dessus décrivent le JSX à écrire, sans rien y ajouter. Chaque `page.tsx` :

```tsx
import { pageLegale } from '../page-legale';

const { Page, generateMetadata } = pageLegale('cgu');

export { generateMetadata };
export default Page;
```

  `legal.scss` ne style que le titre de la branche en panne (`@include display-title`, tokens). Clés ajoutées :

| Clé sous `page` | FR | EN |
|---|---|---|
| `fil` | Fil d’Ariane | Breadcrumb |
| `descriptions['mentions-legales']` | Éditeur, hébergeur et propriété intellectuelle du site de la FBSE. | Publisher, host and intellectual property of the FBSE website. |
| `descriptions.cgu` | Les règles d’utilisation du site de la FBSE. | The rules for using the FBSE website. |
| `descriptions.confidentialite` | Les données personnelles que le site de la FBSE utilise et comment exercer vos droits. | The personal data the FBSE website uses and how to exercise your rights. |
| `descriptions['protection-des-mineurs']` | Ce que le site de la FBSE montre des joueurs mineurs et comment signaler un problème. | What the FBSE website shows about underage players and how to report a problem. |
| `panne.titre` | Document indisponible | Document unavailable |
| `panne.explication` | Le service ne répond pas. Réessayez dans un instant. | The service is not responding. Please try again shortly. |

- [ ] **Étape 3** : `make test-cible T="apps/web/src/app apps/web/src/i18n"` et `make typecheck` verts ; cocher ; commit
  `feat(web): ajoute les quatre pages légales`.

---

### Tâche 3 : registre des fiches

**Fichiers :**
- Modifier : `apps/web/src/fiches/registre.ts`
- Test : `apps/web/src/fiches/registre.test.ts`

**Interfaces :**
- Consomme : `GET /api/v1/etats/legal/{document}` (204 ou 404) ; `CleLegale` (import de type seul : le registre est
  chargé par le proxy, il n'importe pas le client d'API).
- Produit : `cibleFiche('/cgu')` → `{ api: '/api/v1/etats/legal/cgu' }`, et de même pour les trois autres. Le proxy,
  inchangé, en tire 404 et 503.

- [ ] **Étape 1** : ajouter au tableau « est une fiche » les quatre chemins, et à « n'est pas une fiche » `/cgu/x`,
  `/cgu-x`, `/x/cgu`, `/legal/cgu`, `/mentions-legales/`. Voir échouer : `make test-cible T="apps/web/src/fiches"`.
- [ ] **Étape 2** : avant les entrées de démonstration :

```ts
const LEGAUX: CleLegale[] = ['mentions-legales', 'cgu', 'confidentialite', 'protection-des-mineurs'];
// dans FICHES
...LEGAUX.map((document): Fiche => ({
  motif: new RegExp(`^/${document}$`),
  cible: () => ({ api: `/api/v1/etats/legal/${document}` }),
})),
```

- [ ] **Étape 3** : `make test-cible T="apps/web/src/fiches apps/web/src/proxy.test.ts"` vert ; cocher ; commit
  `feat(web): lit l'état des documents légaux avant le rendu`.

---

### Tâche 4 : ouverture des pages

**Fichiers :**
- Modifier : `apps/web/src/config/navigation.ts`, `apps/web/e2e/outils/adresses.json`
- Test : `src/config/navigation.test.ts`, `src/composants/SiteFooter/SiteFooter.test.tsx`,
  `e2e/tests/{navigation,habillage}.spec.ts`

**Interfaces :**
- Consomme : les pages de la tâche 2 ; les données de `make e2e-fixtures` (quatre documents en `0.1`).
- Produit : `PAGES['mentions-legales' | 'cgu' | 'confidentialite' | 'protection-des-mineurs'].disponible === true`.

Tests existants touchés par l'ouverture (recensement par `grep` au 24 décembre 2026 ; à refaire après fusion des
lots 1 à 3) :

| Fichier · test | Effet | Nouvelle forme |
|---|---|---|
| `navigation.test.ts` · « les actualités et la fédération sont livrées » | échoue | renommer « les actualités, la fédération et les pages légales sont livrées » ; ajouter à la suite de `'actualites'` : `'mentions-legales', 'cgu', 'confidentialite', 'protection-des-mineurs'` |
| `navigation.test.ts` · « la liste des tests navigateur reprend les pages disponibles » | échoue | compléter `adresses.json`, test inchangé |
| `navigation.test.ts` · « toute page disponible a un fichier page.tsx sous (site) » | échoue : `aUnePage` ignore les groupes de routes | voir ci-dessous |
| `SiteFooter.test.tsx` · « registre réel : la seule colonne Fédération… » | échoue : deux `<nav` | renommer « registre réel : les colonnes Fédération et Légal… » : deux `<nav` ; liens de la première inchangés ; la seconde a le titre `>Légal</h2>` et exactement les quatre adresses dans l'ordre ; le reste des assertions conservé |
| `e2e/toute adresse disponible répond 200` (`navigation.spec.ts`) | couvre les quatre de plus | inchangé |

Restent verts, sans retouche : `contact/page.test.tsx` (pose lui-même l'état de `confidentialite`),
`SiteHeader.test.tsx` (aucune page légale dans l'en-tête), `demo/composants/c-site-footer/page.test.tsx` et son e2e,
`fiches.spec.ts`, `erreurs.spec.ts`.

```ts
/** Un dossier « (x) » groupe des routes sans paraître dans l'adresse. */
const aUnePage = (racine: string, chemin: string) =>
  [racine, ...readdirSync(racine).filter((nom) => nom.startsWith('(')).map((nom) => path.join(racine, nom))].some(
    (dossier) => existsSync(path.join(dossier, chemin, 'page.tsx')),
  );
```

Ajouter à « la recherche d’une page distingue présence et absence » un cas `(groupe)/groupee/page.tsx` → vrai pour
`/groupee`.

Tests navigateur :
- `habillage.spec.ts`, parcours des liens : ajouter `const LEGALES = ['/mentions-legales', '/cgu', '/confidentialite',
  '/protection-des-mineurs'];` et l'inclure dans l'attendu de `ouverts` (`[...FEDERATION, ...LEGALES]`). Mettre à jour
  la durée citée dans le commentaire du `test.slow()` si elle a changé.
- `navigation.spec.ts` : « le pied de page mène aux quatre pages légales » (FR « Légal », EN « Legal ») : les `href`
  exacts de la colonne ; puis clic sur chacun, URL et `h1` visible (retour entre deux). « le sélecteur mène d'un
  document à l'autre » : depuis `[/en]/mentions-legales`, cliquer dans `main` les trois autres ; à chaque fois
  `aria-current` sur le lien de la page courante (rôle et classe à lire dans `LegalLayout`).

- [ ] **Étape 1** : `make up`, `make e2e-fixtures`. Écrire les tests ; les voir échouer
  (`make test-cible T="apps/web/src/config apps/web/src/composants/SiteFooter"`).
- [ ] **Étape 2** : passer les quatre clés à `disponible: true`
  (`{ ...page('cgu', 'legal'), disponible: true }`), compléter `adresses.json`.
- [ ] **Étape 3** : `make test-cible T="apps/web"` puis
  `make e2e ARGS="tests/habillage.spec.ts tests/navigation.spec.ts"` verts ; cocher ; commit
  `feat(web): ouvre les pages légales`.

---

### Tâche 5 : parcours des vraies pages et lien du contact

**Fichiers :**
- Créer : `apps/web/e2e/tests/legal.spec.ts`
- Modifier : `apps/web/e2e/tests/contact.spec.ts`,
  `apps/web/src/composants/ContactForm/{ContactForm.tsx,ContactForm.test.tsx,contact-form.scss}`,
  `docs/composants/c-contact-form.md`
- Test : les mêmes

**Interfaces :**
- Consomme : `verifierAccessibilite`, `attendreHydratation`, `zonesTropPetites` ; `GET /api/v1/legal/{document}` ; les
  classes de `LegalLayout` (lire le composant : sommaire, sélecteur, bandeau, bouton d'impression).
- Produit : captures `resultats/captures/legal-<document>-<fr|en>-<largeur>.png`, `legal-<document>-print-375.png` et
  `legal-<document>.pdf`.

`legal.spec.ts`, types locaux (le conteneur e2e ne voit pas `src/`), pour les quatre documents :

1. **Texte mot pour mot**, FR et EN : lire la version par `request`, puis vérifier que `textContent` de `main` contient,
   **dans l'ordre** à partir de l'introduction, l'introduction puis, pour chaque article, son titre et chaque paragraphe
   ou élément de liste (segments joints) :

```ts
const attendus = [v.introduction, ...v.articles.flatMap((a) => [
  a.titre,
  ...a.corps.flatMap((b) => (b.type === 'liste' ? b.elements : [b.texte!]).map((s) => s.map((x) => x.texte).join(''))),
])];
const texte = (await page.locator('main').textContent())!;
let position = 0;
for (const attendu of attendus) {
  const trouve = texte.indexOf(attendu, position);
  expect(trouve, attendu).toBeGreaterThanOrEqual(0);
  position = trouve + attendu.length;
}
```

   Version `0.1` et date affichées ; bandeau provisoire visible.
2. **Anglais** : `v.langue === 'en'` et la mention « English translation for information only. The French version
   prevails. » ; aucune `.c-lang-notice`. (Le repli sur le français est prouvé par le lot 3.)
3. **Ancre** : `/confidentialite#vos-droits` et `/en/…#vos-droits`, avec et sans JavaScript : le titre de l'article est
   dans la fenêtre et `elementFromPoint` à son centre rend ce titre (rien ne le recouvre).
4. **Sommaire** au clavier, avec et sans JavaScript : sous le point de rupture, ouvrir le `summary` à la touche Entrée ;
   Tab jusqu'à un lien, Entrée ; l'URL finit par `#<cle>` et le titre est dans la fenêtre.
5. **Liens internes** : tous les `main a[href^="/"]` répondent 200 sans redirection ; en anglais, tous commencent par
   `/en` (dont `/en/contact?objet=signalement`, `/en/federation/textes`, `/en/protection-des-mineurs`).
6. **Métadonnées**, FR et EN : `link[rel="canonical"]` finit par l'adresse demandée ; `hreflang` `fr`, `en`,
   `x-default` ; `title` non vide ; aucun `meta[name="robots"][content*="noindex"]`.
7. **Conformité**, chaque page et langue, aux cinq projets : statut 200, `html[lang]`, un seul `h1`,
   `verifierAccessibilite`, débordement 0, capture `fullPage` (`style: 'nextjs-portal { display: none }'`). Zones de
   44 px pour le sélecteur, le sommaire, le bouton d'impression et le lien de l'encadré (pas les liens pris dans une
   phrase du corps).
8. **Impression**, sur chaque vraie page, projet `375` et `1440` : `page.emulateMedia({ media: 'print' })` ; visibles :
   sigle, `h1`, version, date, bandeau, adresse complète de la page ; masqués : `.c-site-header`, `.c-site-footer`,
   fil d'Ariane, sélecteur, sommaire, bouton, encadré de contact. Sur le projet `375`, `page.pdf({ path, format: 'A4' })`.
9. **Sans JavaScript** : contenu lisible, bouton d'impression absent.

`contact.spec.ts`, « la politique s'ouvre depuis le formulaire sans perdre la saisie », FR et EN, avec et sans
JavaScript : `saisir(page, visiteur())`, cliquer `label[for="champ-accord"] a`.
`context.waitForEvent('page')` : le nouvel onglet est à `[/en]/confidentialite` avec un `h1` ;
  l'onglet d'origine n'a pas bougé, `saisieConservee`, case toujours cochée.

- [ ] **Étape 1** : écrire les tests. Ajouter à `ContactForm.test.tsx` · le test du lien :
  `target` vaut `_blank` ; les voir échouer. Les tests de `legal.spec.ts` peuvent être verts d'emblée (ils contrôlent
  les lots 1 et 3) : vérifier que la comparaison de texte sait échouer en ajoutant une fois une chaîne absente à
  `attendus`, puis la retirer.
- [ ] **Étape 2** : `<a href={confidentialite} target="_blank" rel="noopener">`, et dans
  `contact-form.scss` :

```scss
// Zone tactile de 44 px sans écarter les lignes, comme le numéro du signalement
.c-contact-form .c-field__ligne a {
  display: inline-block;
  margin-block: calc((1lh - #{$tap-target}) / 2);
  line-height: $tap-target;
}
```

  Regarder la coupure de la phrase à 375 px en FR et EN ; la case doit toujours se cocher en cliquant le libellé.
- [ ] **Étape 3** : `make e2e ARGS="tests/legal.spec.ts tests/contact.spec.ts"` vert. Le contact limite les envois par
  heure et par IP : ne rien vider en cas de 429, le signaler. Un défaut du gabarit se corrige dans
  `composants/LegalLayout/**`, avec son test d'abord ; un défaut de style global (`src/styles/**`), de texte ou d'API se
  signale. Cocher ; commit `test(web): contrôle les pages légales et le lien du contact`.

---

### Tâche 6 : poids, contrôle visuel, impression, README

**Fichiers :**
- Créer : `apps/web/poids/{mentions-legales,cgu,confidentialite,protection-des-mineurs}.json`
- Modifier : `docs/superpowers/specs/README.md`

**Interfaces :**
- Consomme : captures et PDF de la tâche 5 ; `design/screens/L6-utilitaires/Legal.jpg`.
- Produit : quatre pages mesurées, de type `standard`.

- [ ] **Étape 1** : créer les quatre fichiers, par exemple `{ "chemin": "/cgu", "type": "standard" }`. `make poids` vert
  (JavaScript ≤ 200 Ko, total ≤ 405 Ko). Un dépassement se corrige, le plafond ne change pas.
- [ ] **Étape 2** : comparer les captures à la maquette à 375 et 1440 px, écarts du § 4 compris (titres en Rajdhani
  capitales, textes provisoires, un seul bouton, version et date partout, sélecteur à toutes les largeurs) ; à 768,
  1024 et 1920 px, en FR et EN : débordements, textes coupés, « [à compléter : …] » lisibles, sommaire collant.
- [ ] **Étape 3** : lire les quatre PDF : contenu du § 6, aucun habillage, aucun titre d'article seul en bas de page,
  adresse lisible. Vérifier à la main que l'article en cours est marqué au défilement.
- [ ] **Étape 4** : `README.md` des specs : retirer le point « Adresse inconnue finissant par une extension », corrigé par
  le lot 2 (vérifier que ses tests de `/inconnu.png` sont verts dans `e2e/tests/erreurs.spec.ts`). La ligne 2c reste « Validée ». Cocher ; commit `feat(web): mesure le poids des pages légales` (et
  `docs: …` pour le README s'il change).

---

### Tâche 7 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="."`.
- [ ] `make coverage-diff BASE=feature/pages-legales` : 100 % du code modifié (pas en même temps que `test-cible`).
- [ ] `make check-generated` et `make migrations-check`.
- [ ] `make e2e-fixtures` puis `make e2e` complet, avec le jeton e2e du superviseur.
- [ ] `make poids` vert ; `scripts/poids-plafonds.json` identique à la base.
- [ ] API arrêtée (pile du lot seulement, noms à vérifier par `docker ps`) : `docker stop` du conteneur `api` du lot,
  puis depuis le conteneur `web`, `docker exec … node -e` demandant à `http://proxy` les quatre adresses et leurs
  versions `/en` (`redirect: 'manual'`) : **503** partout. `docker start` ensuite. Le 404 sans version est prouvé par
  les tests des tâches 1 à 3 (les données de démonstration publient les quatre).
- [ ] Périmètre : `make devteam-perimetre LOT=4-ouverture-legale PLAN=docs/superpowers/plans/pages-legales/4-ouverture-legale.md BASE=origin/feature/pages-legales` ;
  attendu : « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée, jamais le plan modifié pour la faire
  disparaître).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, critères du § 10 non
  tenus, point du README des specs retiré ou non, points à signaler.
