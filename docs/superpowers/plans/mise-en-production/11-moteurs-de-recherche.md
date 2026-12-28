# Moteurs de recherche et aperçus de partage — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : le site sert `/robots.txt` et un plan du site en français et en anglais qui ne cite que des pages
publiques et indexables ; les pages publiques ont un aperçu de partage vérifié. La pile d'essai et le mode maintenance ne
sont jamais indexés. Rien n'est envoyé à un moteur de recherche ni à un service de partage.

**Architecture** : une app Django sans modèle, `plan_du_site`, rend les chemins sans langue, section par section, **en
appelant la fonction de publication de chaque liste**. Next écrit le XML (`/sitemap.xml` index, `/sitemap/<fichier>`) et
`robots.txt` par des gestionnaires de route `force-dynamic` (les images sont construites avec une adresse factice).
**Aucun cache** du plan du site : un retrait d'accord ou une dépublication vaut à la demande suivante. La charge est
bornée par des fichiers de 5 000 fiches et un nombre de requêtes constant.

**Stack** : Django 6.1, DRF, pytest, Next.js 16, Vitest, Playwright.

**Spec** : `docs/superpowers/specs/2026-12-28-8-mise-en-production.md` (§ 10 ; § 16 « Organisation du travail » fait
autorité, ce lot y est **ajouté après coup**) ; `2026-12-28-5a-comptes.md`, § 6 « Ce qui devient public ». Plan de la
mission `mise-en-production`, lot `11-moteurs-de-recherche`, 11e de 11.

## Exécution

- **Mission** : `mise-en-production` · **Issue** : à compléter au lancement
- **Branche** : `feature/mise-en-production-11-moteurs-de-recherche` · **Base** : `feature/mise-en-production` ·
  **Profil** : complet
- **Dépendances** (à fusionner avant) : `2-durcissement`, `6-ecran-maintenance`.
- Commandes `make` dans le worktree du lot. Un commit par tâche, une ligne, Conventional Commits en français, sans
  trailer ni mention d'IA. Ni `--force` ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** API : chemins publics par section · `feature/mise-en-production-11-moteurs-de-recherche`
- [ ] **Tâche 2** `robots.txt` et portes d'indexation
- [ ] **Tâche 3** Plan du site servi par Next
- [ ] **Tâche 4** Aperçus de partage des pages publiques
- [ ] **Tâche 5** Parcours de bout en bout
- [ ] **Tâche 6** Vérification du lot

> Reprise : (vide)

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Lot ajouté : aucune mission ne livrait `robots.txt` ni le plan du site. Un seul lot, aperçus de partage compris.
- `FBSE_ENV` est transmis au service `web` par le lot 1. Aucun cache du plan du site : un retrait d'accord s'y voit à la lecture suivante.
- Les fiches suivent la publication décidée par les missions 6b et 6c (team, joueur suspendu) : à confronter au code au lancement.

## Fichiers du lot (exclusifs)

Aucun nouveau composant, aucun token.

- `apps/api/apps/plan_du_site/**` [nouveau]
- `apps/api/openapi.yaml` (généré : `make generate`)
- `apps/web/src/api/schema.d.ts` (généré : `make generate`)
- `apps/web/src/api/plan-du-site*.ts` [nouveau]
- `apps/web/src/app/robots*/**` [nouveau]
- `apps/web/src/app/sitemap*/**` [nouveau]
- `apps/web/src/proxy*.ts`
- `apps/web/src/app/[langue]/(site)/page.tsx`
- `apps/web/src/app/[langue]/(site)/page.test.tsx`
- `apps/web/src/app/[langue]/(site)/actualites/page.tsx`
- `apps/web/src/app/[langue]/(site)/actualites/page.test.tsx`
- `apps/web/src/app/[langue]/(site)/federation/page.tsx`
- `apps/web/src/app/[langue]/(site)/federation/page.test.tsx`
- `apps/web/src/app/[langue]/(site)/federation/bureau/page.tsx`
- `apps/web/src/app/[langue]/(site)/federation/bureau/page.test.tsx`
- `apps/web/src/app/[langue]/(site)/federation/textes/page.tsx`
- `apps/web/src/app/[langue]/(site)/federation/textes/page.test.tsx`
- `apps/web/src/app/[langue]/(site)/selections/page.tsx`
- `apps/web/src/app/[langue]/(site)/selections/page.test.tsx`
- `apps/web/src/app/[langue]/(site)/jeux/page.tsx`
- `apps/web/src/app/[langue]/(site)/jeux/page.test.tsx`
- `apps/web/src/app/[langue]/(site)/joueurs/page.tsx`
- `apps/web/src/app/[langue]/(site)/joueurs/page.test.tsx`
- `apps/web/src/app/[langue]/(site)/teams/page.tsx`
- `apps/web/src/app/[langue]/(site)/teams/page.test.tsx`
- `apps/web/src/app/[langue]/(site)/communautes/page.tsx`
- `apps/web/src/app/[langue]/(site)/communautes/page.test.tsx`
- `apps/web/src/app/[langue]/(site)/associations/page.tsx`
- `apps/web/src/app/[langue]/(site)/associations/page.test.tsx`
- `apps/web/src/app/[langue]/(site)/partenaires/page.tsx`
- `apps/web/src/app/[langue]/(site)/partenaires/page.test.tsx`
- `apps/web/src/app/[langue]/(site)/contact/page.tsx`
- `apps/web/src/app/[langue]/(site)/contact/page.test.tsx`
- `apps/web/src/app/[langue]/(site)/(legal)/page-legale.tsx`
- `apps/web/src/app/[langue]/(site)/(legal)/page-legale.test.tsx`
- `apps/web/src/app/[langue]/(site)/tournois/page.tsx`
- `apps/web/src/app/[langue]/(site)/tournois/page.test.tsx`
- `apps/web/src/app/[langue]/(site)/calendrier/page.tsx`
- `apps/web/src/app/[langue]/(site)/calendrier/page.test.tsx`
- `apps/web/src/app/[langue]/(site)/resultats/page.tsx`
- `apps/web/src/app/[langue]/(site)/resultats/page.test.tsx`
- `apps/web/src/app/[langue]/(site)/classements/page.tsx`
- `apps/web/src/app/[langue]/(site)/classements/page.test.tsx`
- `apps/web/src/app/[langue]/(site)/circuits/page.tsx`
- `apps/web/src/app/[langue]/(site)/circuits/page.test.tsx`
- `apps/web/e2e/tests/moteurs.spec.ts` [nouveau]
- `apps/web/e2e/tests/fuite-mineurs.spec.ts` (seule l'assertion 404 sur `sitemap.xml` et `robots.txt`)
- `docs/superpowers/plans/mise-en-production/11-moteurs-de-recherche.md` (ce plan : Avancement)

`apps/web/e2e/tests/**` est aussi au lot `10-repetition` : **le 10 doit attendre ce lot**.

## Fichiers en lecture seule

Tout le reste, dont les apps de domaine (`apps/api/apps/*/lecture.py`), `apps/web/src/i18n/**`,
`apps/web/src/config/**`, `apps/web/src/fiches/**`, `apps/web/public/**`, `docker/**`, `compose*.yml`, `Makefile`,
`make/**`. Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## Exceptions à demander au porteur

**Aucune** (ni compose, Dockerfile, `.env*`, workflow, volume, restauration ou `Makefile`).

## À vérifier au lancement

Nom différent : adapter. Capacité absente : arrêter et signaler.

- `actualites.models.Article.objects.visibles()`, `selections.lecture.publiees()`, `jeux.lecture.pages()`.
- `joueurs.lecture.{affichables, public}` et `RegleMineurs.charger()` (5a, lot 2) : `public(joueur, regle).nom` vide vaut
  non indexable (même règle que `FicheJoueur.indexable`, 5a lot 8). Un joueur masqué ou suspendu (6b) sort
  d'`affichables()` ; sinon signaler au propriétaire, ne pas ajouter de filtre ici.
- Teams : aucune fonction de publication aujourd'hui, `Team.objects.all()` comme l'annuaire. Si 6b en a créé une
  (masquage, archivage), l'employer.
- `lieux.lecture.publies()`, `communautes.lecture.publiees()`, `associations.lecture.publiees()`.
- `tournois.lecture.publies()` (4a, lot 1), `circuits.lecture.publies()` (4c, lot 2).
- `legal.lecture.derniere_publiee(document)`.
- La liste des `page.tsx` réels sous `apps/web/src/app` et leur règle `indexer` (table de la tâche 3).
- 6a : la maintenance du proxy passe avant la règle des extensions ; cookie d'essai `fbse_essai=maintenance`.
- Lot 2 : forme de `proxy.ts` (en-têtes posés sur toutes les sorties). Lot 1 : `FBSE_ENV` lu à l'exécution par `web`.
- Documentation de la version de Next installée : gestionnaires de route dont le dossier porte une extension ; liste
  `htmlLimitedBots` (WhatsApp, `facebookexternalhit`, `Twitterbot`).

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base, de l'ORM ni de `fetch` (fausse API `node:http`) ;
  fabriques. Code de production jamais changé pour un test. 100 % du code modifié. Ni `retry` ni attente fixe. `make`
  seulement. `mypy` strict, `ruff`.
- **La règle de publication n'est jamais recopiée** : aucun `filter(etat=…)`, `publie=True`, âge ou accord dans
  `plan_du_site`.
- Aucun appel hors de la machine, aucun « ping » de moteur, aucun robot d'un service réel.

## Points de revue

1. **Mineur** : profil réduit, sans nom publié, retenu ou retiré : absent, dès la demande suivante. Un `cache`,
   `revalidate` ou `s-maxage` sur le chemin est un défaut bloquant.
2. **Recopie d'une règle** : elle divergerait sans bruit au prochain changement.
3. **Faux plan vide** : API en panne → 503, jamais un XML partiel en 200 (les moteurs oublieraient les pages).
4. **Fuite de `robots.txt`** : aucune adresse sensible, aucun `Disallow` sur une page en `noindex`.
5. **Essai et maintenance** ; `FBSE_ENV` absent vaut « fermé ».
6. **Adresse de construction** (`construction.invalid`) figée dans un XML ou une balise.
7. **Aperçu** d'un profil non indexable : toujours aucune balise `og:` (lot 14 de la 5a).

---

### Tâche 1 : API, chemins publics par section

**Fichiers :** créer `plan_du_site/{__init__,apps,sections,serializers,views,urls}.py` ; générer le schéma.
Test : `plan_du_site/tests/{__init__,test_sections,test_api,test_mineurs}.py`.

**Interfaces — Produit :**

```python
TAILLE = 5_000                      # 10 000 adresses par fichier avec les deux langues (limite : 50 000, 50 Mo)
SECTIONS: dict[str, Section]        # Section(objets: () -> QuerySet trié par pk, chemins: (lot) -> list[str])
def fichiers() -> list[tuple[str, int]]          # (section, page), une requête de compte par section
def chemins(section: str, page: int) -> list[str] | None   # None : section ou page inconnue
```

- `GET /api/v1/plan-du-site` → `{ fichiers: [{ section, page }] }` ;
  `GET /api/v1/plan-du-site/{section}?page=1` → `{ chemins: string[] }` ; 404 si inconnu (page non entière, < 1, au-delà).
  Public, sans authentification, `Cache-Control: no-store`, lecture seule dans un instantané.
- Sections : `actualites`, `selections`, `jeux`, `joueurs`, `teams`, `lieux`, `communautes`, `associations`, `tournois`,
  `circuits`, `legal`. Chemins sans préfixe de langue (`/joueurs/<slug>`), **page principale de la fiche seulement** :
  onglets et pages suivantes se découvrent par leurs liens. Pas de date de modification (aucune source fiable).
- `joueurs` : un lot d'`affichables()` (avec les relations que lit `public`), la règle chargée **une fois**, puis
  `public(j, regle).nom` non vide. Le filtrage suit le découpage : un fichier peut compter moins de 5 000 adresses.

- [ ] **Étape 1** : tests à voir échouer.
  - Par section : le publié sort ; brouillon, retiré, dépublié, **programmé plus tard** (actualité), non publié
    (lieu, communauté, association), tournoi en brouillon, circuit non publié n'y sont pas ; annulé et jeu désactivé
    déjà ouvert y sont ; document légal sans version publiée absent.
  - `test_mineurs` : sans accord, réduit (mineur avec accord), après retrait, à la veille et au jour des 18 ans, majeur
    sans nom, masqué : adresse **et slug** absents de tout le corps ; majeur nommé : présent.
    `retrait_d_accord_vaut_a_la_demande_suivante` (deux appels, aucun vidage de cache entre eux).
  - `requetes_constantes` (1 puis 20 fiches, chaque section) ; `decoupage` (`TAILLE` abaissée par paramètre du test) ;
    `page_hors_bornes_404` ; `no_store` ; `anonyme_200_sans_cookie` ; schéma exact (la seule clé `chemins`).
- [ ] **Étape 2** : implémenter ; `make generate`, `make check-generated`, `make migrations-check` sans migration.
- [ ] **Étape 3** : commit `feat(api): liste les chemins publics du plan du site`.

---

### Tâche 2 : `robots.txt` et portes d'indexation

**Fichiers :** créer `apps/web/src/proxy-indexation.ts` et son test, `app/robots.txt/route.ts` et son test ; modifier
`proxy.ts`, `proxy.test.ts`.

**Produit :** `indexationPermise(): boolean` — vrai si `FBSE_ENV` vaut `production` ou `local` ; faux pour `essai`,
absente ou autre.

Permis, corps exact (rien d'autre, **aucun `Disallow`**) :

```
User-agent: *
Allow: /

Sitemap: <SITE_URL>/sitemap.xml
```

Sinon : `User-agent: *` puis `Disallow: /`, sans ligne `Sitemap`. `text/plain`, `force-dynamic`, `no-store`.

Ne nommer aucun chemin est voulu : le panel, les comptes et les liens secrets sont protégés par leur `noindex`, leur 404
ou leur session, pas par une liste lisible de tous.

`proxy.ts` : `/robots.txt` et `/sitemap.xml` entrent dans `FICHIERS_RACINE` ; ils **ne** sont **pas** « toujours
ouverts » (maintenance : 503 et `Retry-After`, comme toute page). Hors indexation permise, **toute** réponse du proxy
porte `X-Robots-Tag: noindex, nofollow` (réécriture, 308, 404, 503, `next`).

- [ ] **Étape 1** : à voir échouer. `corps_exact_en_production` ; `tout_ferme_en_essai_et_sans_variable` ;
  `adresse_lue_a_l_execution` ; proxy : `/robots.txt` retiré du `test.each` des 404 et `laisse passer /robots.txt,
  /sitemap.xml, /sitemap/pages-1.xml` ; `en maintenance : les trois répondent 503` ; `x_robots_tag_sur_chaque_sortie`
  (table, essai) ; `aucun en production`. Le test « aucun fichier servi à la racine » reste inchangé et vert.
- [ ] **Étape 2** : implémenter ; `make test-cible T="apps/web/src/proxy.test.ts apps/web/src/app/robots.txt"`.
- [ ] **Étape 3** : commit `feat(web): sert robots.txt et ferme la pile d'essai aux moteurs`.

---

### Tâche 3 : plan du site

**Fichiers :** créer `src/api/plan-du-site.ts` et son test ; `app/sitemap.xml/route.ts`,
`app/sitemap/[fichier]/route.ts`, `app/sitemap/{xml,pages}.ts`, leurs tests et `app/sitemap/couverture.test.ts`.

**Produit :**

```ts
lireFichiers(): Promise<{ section: string; page: number }[] | 'panne'>;
lireChemins(section: string, page: number): Promise<string[] | 'introuvable' | 'panne'>;
indexXml(adresses: string[]): string;
ensembleXml(chemins: string[]): string;   // par chemin : deux <url> (fr, en), chacune avec hreflang fr, en, x-default
```

- `/sitemap.xml` : index de `/sitemap/pages-1.xml` puis de `/sitemap/<section>-<page>.xml`.
  `/sitemap/<fichier>` : `^([a-z]+)-([1-9][0-9]{0,3})\.xml$`, sinon 404 sans appel à l'API.
- Adresses : `adresseSite() + localiser(langue, chemin)`, identiques à `canonical` et `hreflang` des pages ; échappement
  XML. `application/xml`, `force-dynamic`, lectures `cache: 'no-store'`, réponse `no-store`.
- Panne (statut, délai, corps illisible) : 503, `Retry-After: 300`, sans XML. Hors indexation permise : 404 partout.

`pages.ts`, seule liste écrite à la main : `/`, `/actualites`, `/federation`, `/federation/bureau`,
`/federation/textes`, `/selections`, `/jeux`, `/joueurs`, `/teams`, `/lieux`, `/communautes`, `/associations`,
`/partenaires`, `/contact`, `/tournois`, `/calendrier`, `/resultats`, `/classements`, `/circuits`. Une page non livrée en
est retirée.

`couverture.test.ts` parcourt tous les `page.tsx` de `src/app` (groupes `(x)` et `[langue]` retirés, `(admin)` et `demo`
écartés d'un bloc) : chaque motif est **soit** dans `pages.ts`, **soit** lié à une section, **soit** dans une table
d'exclusions avec sa raison. Un motif inconnu, ou listé sans `page.tsx`, échoue.

| Exclu | Raison |
|---|---|
| `/recherche`, listes filtrées, `/joueurs/[slug]/reclamer`, `/i/…`, fiche d'un match, `/bracket/affichage` | `noindex` |
| `/compte/…`, `/connexion/…`, mot de passe, inscription | compte |
| `/r/[code]`, `/accord/…`, `/confirmer/…`, aperçu d'article, accès pilote | liens secrets |
| `/qr/…`, liens courts, `/affiche/…` | liens courts et fichiers |
| `/maintenance`, `/lien-supprime`, `/indisponible` | pages d'état |
| onglets d'un joueur et d'un tournoi | découverts par la fiche |

- [ ] **Étape 1** : à voir échouer. `deux_langues_et_trois_hreflang` (dont `/` → `/en`) ; `egal_a_metadonnees` ;
  `echappement` ; `index_dans_l_ordre` ; `fichier_mal_forme_404_sans_appel` (`..`, `joueurs-0.xml`, `%2F`) ;
  `panne_503_sans_xml` (les deux routes) ; `essai_404` ; `deux_lectures_deux_appels` (aucun cache) ; `couverture`.
- [ ] **Étape 2** : implémenter. Une page réelle mal classée : la classer d'après son `indexer`, et le dire au rapport.
- [ ] **Étape 3** : commit `feat(web): publie le plan du site en français et en anglais`.

---

### Tâche 4 : aperçus de partage

**Fichiers :** les `page.tsx` énumérés et leurs tests.

L'accueil et la plupart des listes n'ont aucune balise `og:` : ajouter à `metadonnees(…)`
`partage: { image: null, description: titre, langueContenu: langue }` là où il manque (image au sigle
`/partage/defaut.jpg`). Une page qui l'a déjà n'est pas touchée. **Aucun défaut posé dans `metadonnees` ni dans une mise
en page** : un profil non indexable doit rester sans balise. Pages en panne et filtrées : la balise ne nomme que la
liste, jamais la saisie (`description: titre`).

- [ ] **Étape 1** : tests, par page : `openGraph et twitter : image absolue au sigle, url égale à la canonique, locale`
  (fr et en) ; `une recherche saisie n'apparaît dans aucune balise`. Remplacer `openGraph).toBeUndefined()` de
  l'accueil.
- [ ] **Étape 2** : implémenter. `make test-cible T="apps/web/src/app/[langue]/(site) apps/web/src/i18n"`.
- [ ] **Étape 3** : commit `feat(web): donne un aperçu de partage à l'accueil et aux listes`.

---

### Tâche 5 : parcours de bout en bout

**Fichiers :** créer `e2e/tests/moteurs.spec.ts` ; modifier `e2e/tests/fuite-mineurs.spec.ts`.

- [ ] **Étape 1** : tests (données de démonstration, adresses en constantes).
  - `robots.txt` : 200, corps exact ; son `Sitemap` répond.
  - Plan entier (index puis chaque fichier) : chaque adresse répond 200, **sans** `noindex` (balise ni en-tête), avec
    une canonique égale à elle-même. Témoins : `kpakpato`, une fiche de chaque section, `/en`.
  - Absents : témoins mineurs (réduit, sans accord, retiré), `/admin`, `/compte`, `/recherche`, `/demo`, brouillons.
  - Accord retiré pendant le test (parcours de `fuite-mineurs`) ou, à défaut de jeu dédié, témoin « après retrait ».
  - `fbse_essai=maintenance` : `robots.txt` et `sitemap.xml` en 503.
  - Aperçus, avec les agents `WhatsApp/2`, `facebookexternalhit/1.1`, `Twitterbot/1.0` (simples en-têtes, aucun service
    appelé), une page de chaque type, fr et en, plus `/t/<code>` suivi : `og:title`, `og:url`, `og:image` **dans
    `<head>`** ; image absolue sur l'adresse du site, 200 en `GET` et `HEAD`, `image/jpeg`, 1200 × 630 lus dans le
    fichier, moins de 300 Ko (limite prudente ; celle de WhatsApp est **à vérifier**).
  - Profil non indexable : aucune balise `og:`.
  - Dans `fuite-mineurs.spec.ts`, remplacer les deux assertions 404 par « 200 et aucun témoin dans `robots.txt` ni dans
    aucun fichier du plan ».
- [ ] **Étape 2** : `make e2e-fixtures`, `make e2e ARGS="tests/moteurs.spec.ts tests/fuite-mineurs.spec.ts
  tests/erreurs.spec.ts"`. Une page sans aperçu ou en `noindex` à tort, hors des globs, se **signale** au rapport.
- [ ] **Étape 3** : commit `test(web): prouve le plan du site, robots.txt et les aperçus de partage`.

---

### Tâche 6 : vérification du lot

**Fichiers :** aucun nouveau.

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/api/apps/plan_du_site apps/web/src"`.
- [ ] `make coverage-diff BASE=feature/mise-en-production` : 100 % du code modifié.
- [ ] `make generate`, `make check-generated`, `make migrations-check` (aucune migration).
- [ ] `make e2e-fixtures`, `make e2e` entier (jeton e2e du superviseur) ; `make poids`, plafonds inchangés.
- [ ] Contrôle visuel à 375, 768, 1024, 1440 et 1920 px : sans objet, aucun rendu ne change ; regarder l'image d'aperçu.
- [ ] `git grep -nE "filter\(|exclude\(" apps/api/apps/plan_du_site` : aucun filtre de publication.
- [ ] `make devteam-perimetre LOT=11-moteurs-de-recherche
  PLAN=docs/superpowers/plans/mise-en-production/11-moteurs-de-recherche.md BASE=origin/feature/mise-en-production` :
  « Périmètre OK ».
- [ ] Critères couverts : § 10, « `robots.txt`, plan du site, aperçus de partage » (vérification locale ; WhatsApp,
  Facebook et X réels : porteur) ; 5a § 6 et § 13 (profil sans nom hors du plan du site).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, commits, commandes, résultats ; à signaler :
  - **lot 10** : l'aperçu réel et le plan du site ne se vérifient qu'**après** la levée de la maintenance (503 avant) :
    l'étape 19 de `ouverture.md` est à déplacer ; sur la pile d'essai, les robots reçoivent 401 ; y contrôler
    `robots.txt` fermé ; déclarer le plan du site aux moteurs reste un geste du porteur ;
  - une section dont toutes les fiches d'un fichier sont non indexables rend un ensemble vide (toléré).
