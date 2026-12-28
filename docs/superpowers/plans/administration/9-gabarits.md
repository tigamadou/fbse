# Lot 9 — Gabarits du panel : jetons, bases, menu, listes — Plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche.

**Objectif** : les bases communes des lots 20, 10 à 15 et de la 6b.

**Architecture** : **lecture** côté serveur par `relayer` (5a) ; **écriture et envoi** du navigateur vers
`/api/v1/admin/…` (Caddy mène `/api/*` à Django), sans action serveur. La fiche, les champs et l'envoi d'images sont au
lot 20-saisie.

**Stack** : Next.js, SCSS, vitest, Playwright ; aucune dépendance nouvelle.

**Spec** : `docs/superpowers/specs/2026-12-28-6a-administration-socle-contenus.md`, § 5, 7, 8 et 17 (« Organisation du
travail » ; elle fait autorité) ; 6b § 5, 8, 10. Lot 9. Maquettes :
`design/source/{AdminSidebar,Admin Parametres}.dc.html`, `design/screens/A-admin/`. Critères du § 14 : clavier,
lecteur d’écran, deux auteurs, poids public.

## Exécution

- **Mission** : `administration` · **Issue** : à compléter au lancement
- **Branche** : `feature/administration-9-gabarits` · **Base** : `feature/administration` · **Profil** : complet
- **Dépendances** (à fusionner avant) : aucune.
- Un commit par tâche (Conventional Commits en français, sans trailer), sans `--force` ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Tokens, types, textes, étanchéité
- [ ] **Tâche 2** Client de l'API du panel
- [ ] **Tâche 3** Confirmation, statut, tri à la main
- [ ] **Tâche 4** Menu
- [ ] **Tâche 5** Liste
- [ ] **Tâche 6** Vérification du lot

> Reprise : (vide)

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Menu : `ECRANS_LIVRES` vit au lot 10 (`admin/_menu/ecrans.ts`) ; le lot 18 l'étend. `AdminMenu` le reçoit et n'a aucune liste. Les e2e des lots 12 à 15 vont aux écrans par leur adresse.
- La saisie (fiche, champs, envoi, images) est au lot 20.

## Fichiers du lot (exclusifs)

- `apps/web/src/composants/admin/etancheite.test.ts`
- `apps/web/src/composants/admin/AdminMenu/**`
- `apps/web/src/composants/admin/AdminList/**`
- `apps/web/src/composants/admin/StatusTag/**`
- `apps/web/src/composants/admin/ConfirmDialog/**`
- `apps/web/src/composants/admin/SortableList/**`
- `apps/web/src/api/admin/client*.ts`
- `apps/web/src/api/admin/types*.ts`
- `apps/web/src/i18n/dictionnaires/admin.*`
- `apps/web/src/styles/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/admin/page.tsx`
- `apps/web/src/app/[langue]/(demo)/demo/composants/admin/c-admin-menu/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/admin/c-admin-list/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/admin/c-admin-status-tag/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/admin/c-admin-confirm-dialog/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/admin/c-admin-sortable-list/**`
- `apps/web/e2e/tests/demo/admin/c-admin-menu.spec.ts`
- `apps/web/e2e/tests/demo/admin/c-admin-list.spec.ts`
- `apps/web/e2e/tests/demo/admin/c-admin-status-tag.spec.ts`
- `apps/web/e2e/tests/demo/admin/c-admin-confirm-dialog.spec.ts`
- `apps/web/e2e/tests/demo/admin/c-admin-sortable-list.spec.ts`
- `docs/composants/c-admin-menu.md`
- `docs/composants/c-admin-list.md`
- `docs/composants/c-admin-status-tag.md`
- `docs/composants/c-admin-confirm-dialog.md`
- `docs/composants/c-admin-sortable-list.md`
- `docs/superpowers/plans/administration/9-gabarits.md` (ce plan : Avancement)

## Fichiers en lecture seule

`apps/web/src/composants/{Field,Button,Dialog,Pagination,FilterChips,EmptyState,Demo}/**`, `apps/web/src/api/relais*.ts`,
`apps/web/src/proxy.ts`, `apps/web/package.json`, `apps/web/e2e/outils/**`. Besoin d'y toucher → **s'arrêter et le
signaler**.

## Contraintes globales

Test d'abord, vu en échec ; fausse API HTTP, aucun mock de la base ; pas de code de production changé pour un mauvais
test ; 100 % du code modifié couvert ; ni `retry` ni attente fixe ; tout par `make`. Tokens seuls, BEM, mobile d'abord.
**Panel en français seul** (`admin.fr`). Ni nom de mineur, ni mot de passe, ni jeton journalisé ou stocké sur l'appareil.
Aucun `.scss` du panel importé par `globals.scss` ni `styles/**`.

## Points de revue

1. 404 ambigu : session fermée ou objet absent ; jeton CSRF neuf après reconnexion.
2. Menu : aucun lien vers un écran non livré ou non permis.
3. Étanchéité : réexport et `import()` compris.
4. Focus perdu (élément déplacé, bouton inactif, dialogue fermé).
5. Mot de passe du dialogue gardé après fermeture.
6. 375 px : débordement, cibles < 44 px.

Dans chaque tâche, tests vus en échec avant le code. Chaque démonstration (`/demo/composants/admin/c-admin-<nom>`, API simulée par `page.route`) : `verifierPageDemo`
(français aussi sous `/en`), `zonesTropPetites`, clavier, contrôle visuel à 375, 768, 1024, 1440 et 1920 px, fiche
`c-admin-<nom>.md`. Chemins sous `apps/web/src/`, `admin/` = `composants/admin/`.

### Tâche 1 : tokens, types, textes, étanchéité

**Fichiers :** `styles/abstracts/_tokens.scss`, `styles/tokens.test.ts`, `api/admin/types.ts`,
`i18n/dictionnaires/admin.fr.ts`, `admin/etancheite.test.ts`.

- Tokens : `$color-admin-bg: #f4f4f4`, `$color-admin-dark-hover: #1c1c1c`, `$color-admin-dark-card: #1a1a1a`,
  `$color-on-dark-3: #9a9a9a`, `$color-on-dark-link: #c8c8c8`, `$admin-tabs-width: 240px`, `$admin-content-max: 1180px`,
  `$admin-thumb: 160px`. Les lots 10 à 15 n'en ajoutent plus.

```ts
export type Moi = { nom: string; courriel: string; role: 'super-admin' | 'moderateur' | 'organisateur' | 'redacteur';
  permissions: string[]; commission: boolean };
export type Page = { total: number; page: number; par_page: number };
export type ListeAdmin<T> = Page & { lignes: T[] };
export type FicheAdmin<T> = { valeurs: T; version: string; modifie: { par: string | null; le: string } | null;
  bornes: Record<string, number>; anglais_manquant: string[] };
export type Echec = 'session' | 'interdit' | 'introuvable' | 'limite' | 'trop-gros' | 'indisponible';
export type ResultatEcriture<T = object> =
  | { etat: 'enregistre'; fiche: FicheAdmin<T> }
  | { etat: 'conflit'; actuel: FicheAdmin<T>; auteur: string | null; le: string }
  | { etat: 'refuse'; champs: Record<string, string[]> }
  | { etat: Echec };
```

- `etancheite.test.ts` (le lot 18 l'étend) : `modulesAtteints(entrees): Map<string, string[]>` par le compilateur
  `typescript` et les `@use`. Entrées : fichiers de route hors `(admin)` et `(demo)`, `global-not-found.tsx`, `proxy.ts`.
  Interdits : `composants/admin/`, `api/admin/`, `app/(admin)/`, `dictionnaires/admin*`. Les démonstrations (`(demo)`),
  y compris celles de `composants/admin`, ne sont pas des entrées : elles les importent librement.

- [ ] Tests (lignes des tokens ; « les entrées publiques sont trouvées » ; « un import interdit est vu :
  statique, réexport, `import()`, `@use` » ; « aucune page publique n'atteint le panel »), code, commit.

### Tâche 2 : client de l'API du panel

**Fichiers :** `api/admin/{client,client-navigateur}.ts` et tests.

```ts
// client.ts, serveur seulement, sur `relayer` ; introuvable → notFound() ; API muette : lève
export async function lireAdmin<T>(chemin: string): Promise<{ etat: 'ok'; donnees: T } | { etat: 'interdit' }>;
// client-navigateur.ts
export type ReponseAdmin<T> = { etat: 'ok'; statut: number; donnees: T | null }
  | { etat: 'conflit'; corps: unknown }          // 409 brut : la 6b a ses propres genres
  | { etat: 'refuse'; champs: Record<string, string[]> } | { etat: Echec };
export async function appeler<T>(methode: string, chemin: string,
  options?: { corps?: object; version?: string; signal?: AbortSignal }): Promise<ReponseAdmin<T>>;
export async function ecrireFiche<T>(methode: 'POST' | 'PATCH' | 'PUT', chemin: string, valeurs: object,
  version: string, options?: { surProgression?(part: number): void }): Promise<ResultatEcriture<T>>;
export async function envoyerFichier<T>(chemin: string, donnees: FormData, options: { methode?: 'POST' | 'PUT';
  version?: string; surProgression?(part: number): void; signal?: AbortSignal }): Promise<ReponseAdmin<T>>;
export function surAccesPerdu(f: () => void): () => void;   // signal lu par la garde de session du lot 10
export async function lireMoi(): Promise<Moi | null>;
```

- `chemin` commence par `/`, sans `..`, préfixé `/api/v1/admin` ; même origine, `no-store`, délai 30 s (aucun pour un
  fichier). Hors `GET` : `X-CSRFToken` = cookie `__Host-csrftoken` ou `csrftoken`, **relu à chaque demande** ;
  `If-Match` si `version` non vide.
- 404 → `GET /moi` : 404 aussi → `session` (et signal), sinon `introuvable`. 403 `{code: "reconfirmation"}` → `refuse`
  sur `mot_de_passe_actuel` ; autre 403 → `interdit`, refus CSRF → `session`. 413 →
  `trop-gros` ; 429 → `limite` ; 5xx, réseau, délai, corps illisible → `indisponible`. 422 : `champs` normalisé en listes.
- `envoyerFichier` : `XMLHttpRequest`, sans `Content-Type` posé ni délai.
- `ecrireFiche` avec une valeur `File` : part en multipart par `envoyerFichier` (jusqu'à 20 Mo, borne tenue par le
  champ) ; `null` → chaîne vide, objet ou liste → JSON.

- [ ] Tests (`node:http`, jsdom) : « CSRF et If-Match » ; « sans version, pas d'If-Match » ; « jeton relu » ;
  « 404 et /moi 404 : session et signal » ; « 404 et /moi 200 : introuvable » ; « un fichier part en multipart » ; `test.each` des statuts ; « 409 sans
  `actuel.version` : jamais un succès » ; progression, annulation. Code, commit.

### Tâche 3 : `ConfirmDialog`, `StatusTag`, `SortableList`

**Fichiers :** les trois dossiers, démonstrations (dont `demo/composants/admin/page.tsx`, par `listerComposants`),
fiches, e2e.

- `ConfirmDialog({ ouvert, titre, confirmer: string, danger?, enCours?, motDePasse?: { erreur?: string },
  onConfirmer(motDePasse?: string), onAnnuler, children })` sur `Dialog` : focus initial sur « Annuler », Échap annule,
  pas de second envoi. `motDePasse` : champ « Votre mot de passe » (`current-password`, facultatif pour un compte sans
  mot de passe), vidé à la fermeture.
- `StatusTag({ ton: 'neutre' | 'succes' | 'attention' | 'alerte', libelle, icone? })` : le sens se lit dans le mot.
- `SortableList<T>({ elements, cle(e), libelle(e): string, rendu?(e), onChange(ordre: T[]), desactive? })` : poignée
  (glisser par **événements de pointeur**, donc au doigt, `touch-action: none` sur elle seule, hors tabulation) et boutons
  « Monter <libellé> » / « Descendre <libellé> », seule voie clavier ; aux bouts `aria-disabled` (garde le focus). Après
  déplacement : focus conservé, annonce « <libellé> : position 3 sur 8 ». Échap pendant un glisser rétablit. Sert aussi à
  `StageOrder` (6b).

- [ ] Tests : « focus sur Annuler » ; « monter garde le focus et annonce » ; « au premier rang, rien » ;
  « glisser du 3e au 1er », « Échap rétablit » ; « le statut est en toutes lettres » ; « mot de passe rendu à `onConfirmer`, vidé ensuite ». e2e clavier et doigt ; commit.

### Tâche 4 : `AdminMenu`

**Fichiers :** `admin/AdminMenu/{AdminMenu.tsx,catalogue.ts,admin-menu.scss}`, tests, démonstration, fiche, e2e.

- `AdminMenu({ moi: Moi, ecrans: readonly string[], pastilles?: Record<string /* chemin */,
  { nombre: number; urgent?: boolean }>, pied?: ReactNode })`, client (`usePathname` → `aria-current="page"`).
- **Il ne sait pas quels écrans existent** : `ecrans` vient de `ECRANS_LIVRES` (lot 10, `admin/_menu/ecrans.ts`, complété
  par le lot 18). Une entrée paraît si son chemin y est **et** si la personne a une de ses permissions. Aucun lien mort.
- `catalogue.ts` ne porte que libellé, groupe, chemin et permissions (maquette, plus « Sélections », « Textes légaux »
  et « Rôles ») : contenus → `/admin/{actualites,pages,partenaires,medias,selections}` ; jeux → `jeux` ; parametres →
  `parametres`, `textes-legaux` ; administrateurs → `administrateurs`, `roles`, `journal` ; tournois → `tournois`,
  `circuits`, `lieux` ; accueil → `tournois` ; resultats → `tournois`, `matchs` ; releves → `classements` ; base →
  `joueurs`, `teams`, `associations`, `communautes` ; reclamations, messages, liens, taches, commission → `a-traiter` ;
  `/admin` (tableau de bord) : toutes. Un chemin livré hors catalogue fait échouer un test de typage ou de rendu.
- Dès `lg` : colonne sombre (sigle, groupes, personne et rôle, « Voir le site public », `pied`). Dessous : barre et
  bouton « Menu » ouvrant un `<dialog>` modal (Échap, focus rendu). Liens en `<a>`. La grille de la page est au lot 10.

- [ ] Tests : « chaque rôle ne voit que ses entrées » ; « écran non livré : aucun lien » ; « liste vide : aucun lien
  d'écran » ; « pastille : nombre et mot Urgent » ; « à 375 px, ouvrir, Échap, focus rendu ». e2e, capture comparée à
  `AdminSidebar.jpg` ; commit.

### Tâche 5 : `AdminList`

**Fichiers :** `admin/AdminList/{AdminList.tsx,Selection.tsx,admin-list.scss}`, tests, démonstration, fiche, e2e.

```ts
export type Colonne<T> = { cle: string; titre: string; rendu(l: T): ReactNode; principale?: boolean;
  numerique?: boolean; triable?: boolean };
export type Filtre = { nom: string; libelle: string; options: { valeur: string; libelle: string }[] };
export function AdminList<T>(p: { titre: string; surtitre?: string; creer?: string /* adresse */; colonnes: Colonne<T>[];
  lignes: T[]; filtres: Filtre[]; page: Page; chemin: string; parametres: Parametres; cleLigne(l: T): string;
  recherche?: false; vide: { titre: string; explication: string };
  selection?: { libelle(l: T): string; barre: ReactNode } }): ReactNode;
export function useSelection(): { ids: string[]; vider(): void };   // lu par `barre`, composant client de l'écran
```

- Composant serveur. Recherche et filtres en `<form method="get">` (`q`, un `select` par filtre), qui retire `page`. Tri
  par liens `tri` et `sens`, `aria-sort`. `Pagination` par 50.
- Sous `md`, une **carte** par ligne (colonne principale en titre, puis « libellé : valeur »), rôles de tableau gardés,
  aucun contenu doublé.
- Vide : `vide` ; sans résultat : « Effacer les filtres ».
- Sélection multiple (6b : horaires en série, retrait des absents) : case nommée par ligne, « Tout sélectionner » de la
  page, compteur annoncé, `barre` dès une case cochée.

- [ ] Tests : « filtrer repart à la page 1 » ; « le tri conserve la recherche » ; « chaque cellule porte son
  libellé » ; les deux vides ; « tout sélectionner puis vider ». e2e 375 et 1024 px ; commit.

### Tâche 6 : vérification du lot

- [ ] `make lint`, `make typecheck`, `make test-cible T="apps/web/src"`,
  `make coverage-diff BASE=feature/administration` (100 %).
- [ ] `make e2e-fixtures`, `make e2e` (jeton e2e), `make poids`.
- [ ] `make devteam-perimetre LOT=9-gabarits PLAN=docs/superpowers/plans/administration/9-gabarits.md
  BASE=origin/feature/administration` : « Périmètre OK ».
- [ ] Rapport : `Statut: DONE|PARTIAL|BLOCKED`, commits, commandes, **exports finals**.

## À vérifier au lancement

- 5a : `relayer(chemin, { methode })` et ses états ; cookie `csrftoken` / `__Host-csrftoken` lisible par JavaScript.
- Lot 1 : valeurs de `Permission` en minuscules dans `Moi.permissions`.
- Lot 1 : 409 `{ actuel, auteur, le }` où `actuel` est la **fiche entière avec sa `version`** ; 422 `{ champs }` ; 404 à
  session fermée ; 403 `{ code: "role" | "reconfirmation" }` ; refus CSRF reconnaissable ; 428 sans `If-Match`.
- Lot 5 : `GET /moi`.
- Lot 10 : `ECRANS_LIVRES` en chemins `/admin/…` égaux à ceux du catalogue.
