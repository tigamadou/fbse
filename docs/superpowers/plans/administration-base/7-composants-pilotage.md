# Lot 7 — Composants du pilotage : file, preuves, fusion, recherche, aperçu public — Plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche, tests d'abord.

**Objectif** : les composants des écrans de base et de pilotage (lots 8, 9 et 14).

**Architecture** : composants à propriétés, sans règle métier, sans droit et sans liste de types de demandes. `TaskQueue`
est un composant serveur (utilisable sans JavaScript). Seuls `EvidenceViewer` (lit un fichier) et `CommandSearch`
(interroge la recherche) appellent l'API ; `MergePreview`,
`useConfirmationPublique` et `ChampVille` reçoivent leurs fonctions de l'écran.

**Stack** : Next.js, SCSS, vitest, Playwright ; aucune dépendance nouvelle.

**Spec** : `docs/superpowers/specs/2026-12-28-6b-administration-competitions-base.md`, § 6 à 9, 13, 15 et 16
(« Organisation du travail », mission 6c ; elle fait autorité). Plan de la mission `administration-base`, lot 7 sur 16.
Maquette : `design/screens/A-admin/Admin Tableau de bord.jpg`.

## Exécution

- **Mission** : `administration-base` · **Issue** : à compléter au lancement
- **Branche** : `feature/administration-base-7-composants-pilotage` · **Base** : `feature/administration-base` ·
  **Profil** : complet
- **Dépendances** (à fusionner avant) : aucune.
- `make` dans le worktree du lot. Un commit par tâche (Conventional Commits en français, une ligne, sans trailer), sans
  `--force` ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** `TaskQueue` et `TaskSummary`
- [ ] **Tâche 2** `EvidenceViewer`
- [ ] **Tâche 3** `MergePreview`
- [ ] **Tâche 4** `CommandSearch`
- [ ] **Tâche 5** `ApercuPublic` et `useConfirmationPublique`
- [ ] **Tâche 6** `ChampVille`
- [ ] **Tâche 7** Vérification du lot

> Reprise : (vide)

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Scindé : graphiques, fil d'activité, tuiles et période sont au lot 12. Reçoit `ApercuPublic`, `useConfirmationPublique` et `ChampVille`.
- Secret des signalements : hors de la commission, ni liste, ni nombre, ni filtre, ni recherche, ni journal, ni e-mail en échec n'en trahit l'existence ; 404 identique à celui d'une clé inconnue. Aucun numéro qui se suit n'est rendu : `Demande.cle` est un UUID, et les identifiants du journal ne sont pas servis.
- Preuve : octets servis par la route de l'API sous session, droit relu et consultation journalisée à chaque lecture, `no-store`, type exact, 404 si effacée. Ni adresse signée, ni adresse du stockage.
- Tolérance de `ecrans.test.ts` posée ici, retirée par le lot 11.

## Fichiers du lot (exclusifs)

- `apps/web/src/composants/admin/TaskQueue/**`
- `apps/web/src/composants/admin/EvidenceViewer/**`
- `apps/web/src/composants/admin/MergePreview/**`
- `apps/web/src/composants/admin/CommandSearch/**`
- `apps/web/src/composants/admin/ApercuPublic/**`
- `apps/web/src/composants/admin/ChampVille/**`
- `apps/web/src/i18n/dictionnaires/admin-base.*`
- `apps/web/src/app/[langue]/(demo)/demo/composants/admin/c-admin-task-queue/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/admin/c-admin-evidence-viewer/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/admin/c-admin-merge-preview/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/admin/c-admin-command-search/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/admin/c-admin-apercu-public/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/admin/c-admin-champ-ville/**`
- `apps/web/e2e/tests/demo/admin/c-admin-task-queue.spec.ts`
- `apps/web/e2e/tests/demo/admin/c-admin-evidence-viewer.spec.ts`
- `apps/web/e2e/tests/demo/admin/c-admin-merge-preview.spec.ts`
- `apps/web/e2e/tests/demo/admin/c-admin-command-search.spec.ts`
- `apps/web/e2e/tests/demo/admin/c-admin-apercu-public.spec.ts`
- `apps/web/e2e/tests/demo/admin/c-admin-champ-ville.spec.ts`
- `docs/composants/c-admin-task-queue.md`
- `docs/composants/c-admin-evidence-viewer.md`
- `docs/composants/c-admin-merge-preview.md`
- `docs/composants/c-admin-command-search.md`
- `docs/composants/c-admin-apercu-public.md`
- `docs/composants/c-admin-champ-ville.md`
- `apps/web/src/app/(admin)/ecrans.test.ts`
- `docs/superpowers/plans/administration-base/7-composants-pilotage.md` (ce plan : Avancement)

## Fichiers en lecture seule

Ceux de la 6a (`api/admin/**`, `AdminList`, `AdminMenu`, `StatusTag`, `ConfirmDialog`, `Dialog`, `RecordForm`, `etancheite.test.ts`,
`i18n/formats.ts`, `styles/**`, `e2e/outils/**`), ceux de la 6b et du lot 12, `app/(admin)/**` (sauf `ecrans.test.ts`), `apps/api/**`. Besoin d'y toucher → **s'arrêter et
le signaler dans l'issue**.

## Contraintes globales

Test d'abord, vu en échec ; fausse API HTTP, aucun mock de la base ; pas de code de production changé pour un mauvais
test ; 100 % du code modifié couvert ; ni `retry` ni attente fixe (horloge simulée) ; tout par `make`. Tokens existants seuls
(`styles/**` est au lot 12), BEM, mobile d'abord. Panel en français seul, aucun texte en dur, rien d'atteint par une page publique. Dates par
`i18n/formats.ts` (fuseau de Porto-Novo), « maintenant » reçu en propriété, jamais lu pendant le rendu. Cibles d'au
moins 44 px ; vert et rouge pour les statuts, avec un mot.

**Démonstrations** : données fictives et neutres ; aucun motif de signalement, aucune pièce d'identité (images unies).

Critères du § 13 préparés (preuve au lot 11) : « Ensemble » 2 ; « Base et demandes » 2 et 3 (fusion bloquée).

## Points de revue

1. **Signalements** : pour qui n'est pas de la commission, aucune trace : ni nombre, ni filtre vide, ni libellé. Aucun
   type, compteur ni texte écrit dans un composant ou un dictionnaire ; tout vient des propriétés ou de la réponse.
2. **Preuves** : contenu HTML ou SVG exécuté par une adresse `blob:` (même origine) ; adresse gardée après fermeture ;
   adresse du stockage dans le DOM ; fichier en cache ou sur l'appareil ; accès perdu avec la preuve encore affichée.
3. **Fusion** : sens inversé sans le voir, confirmation d'un aperçu périmé, bouton présent malgré un conflit.
4. **Recherche** : réponse ancienne affichée après une nouvelle ; résultats gardés après fermeture ou session perdue ;
   lien vers un écran non livré ou hors de `/admin/`.
5. **375 px** : pseudo long, deux colonnes illisibles, débordement, dialogue plus haut que l'écran.

Chaque démonstration (`/demo/composants/admin/c-admin-<nom>`, API simulée par `page.route`) : `verifierPageDemo`,
`zonesTropPetites`, clavier, contrôle visuel à 375, 768, 1024, 1440 et 1920 px, fiche. Chemins sous `apps/web/src/` ;
`admin/` = `composants/admin/`.

---

### Tâche 1 : `TaskQueue` et `TaskSummary`

**Fichiers :** `admin/TaskQueue/{TaskQueue.tsx,TaskSummary.tsx,anciennete.ts,task-queue.scss}`,
`i18n/dictionnaires/admin-base.fr.ts`, tests, démonstration, fiche, e2e.

**Tolérance** : `app/(admin)/ecrans.test.ts` (6a) admet, sans entrée de menu ni ligne attendue, les écrans sous
`/admin/{joueurs,teams,associations,communautes,lieux,villes,a-traiter,journal}` tant que le menu ne les a pas ; les
autres écrans restent contrôlés. Le lot 11 la retire. Test : « un écran hors de ces dossiers reste refusé ».

**Consomme** `AdminList` (6a). **Produit** :

```ts
export type Tache = { id: string; typeLibelle: string; objet: string; etat: 'nouvelle' | 'en-cours' | 'close';
  personne: string | null; recueLe: string; urgente: boolean; lien: string };
export function TaskQueue(p: { titre: string; taches: Tache[]; filtres: Filtre[] /* type, personne : reçus */;
  page: Page; chemin: string; parametres: Parametres; maintenant: string }): ReactNode;
export function TaskSummary(p: { total: number; groupes: { cle: string; libelle: string; nombre: number;
  urgent: boolean; detail?: string; lien: string }[] }): ReactNode;          // encadré du tableau de bord
export function anciennete(recueLe: string, maintenant: string): string;    // « aujourd'hui », « 1 jour », « 6 jours »
```

- L'ordre reçu est **conservé** (le serveur trie : urgences, puis ancienneté) ; aucun tri côté composant.
- Urgent : `StatusTag` « alerte » avec icône **et mot**. État en toutes lettres ; « Personne » : nom ou « À prendre ».
  `urgente` vient du serveur : aucun seuil de jours ici.
- Cartes à 375 px (celles d'`AdminList`), lien sur l'objet, nommé ; filtres en `GET`, sans JavaScript.
- `TaskSummary` : nombre, libellé, « Urgent », « Traiter » (nom accessible avec le libellé). `total` et `groupes` sont
  affichés tels quels ; aucun groupe ajouté, aucun total recalculé. Rien : « Rien à traiter ».
- **Signalements** : un filtre sans option n'est pas rendu ; aucune colonne, puce, place réservée ni phrase ne dépend
  d'un type absent. Deux réponses identiques donnent le même DOM, quel que soit le rôle.

- [ ] Tests : « ordre reçu gardé » ; « urgent écrit en toutes lettres » ; « filtres : seulement les options reçues » ;
  `test.each` d'`anciennete` ; « groupes et total tels que reçus » ; « file vide » ; « filtre sans option : ni
  `select` ni libellé » ; « `/signalement/i` absent des sources du
  composant et d'`admin-base` ». e2e : clavier, 375 px, sans
  JavaScript. Commit `feat(admin): présente la file des demandes à traiter`.

### Tâche 2 : `EvidenceViewer`

**Fichiers :** `admin/EvidenceViewer/{EvidenceViewer.tsx,lire-preuve.ts,evidence-viewer.scss}`, dictionnaire
`admin-base`, tests, démonstration, fiche, e2e.

```ts
export type Preuve = { cle: string; libelle: string; adresse: string /* route de l'API, jamais du stockage */ };
export function EvidenceViewer(p: { preuves: Preuve[] }): ReactNode;
export type Lecture = { etat: 'ok'; blob: Blob; sorte: 'image' | 'pdf' }
  | { etat: 'indisponible' | 'session' | 'interdit' | 'reseau' | 'refuse' };
export async function lirePreuve(adresse: string, signal?: AbortSignal): Promise<Lecture>;
```

- `adresse` doit commencer par `/api/v1/admin/`, sans `..`, sinon `refuse` sans requête.
- La preuve se lit par la route de l'API **sous la session du panel**, sans adresse signée : `fetch` de même origine,
  `cache: 'no-store'`, `redirect: 'error'` (spec § 8 : aucune adresse directe du stockage).
- **Seuls `image/jpeg`, `image/png` et `application/pdf`** (`Content-Type` de la réponse) sont montrés ; le `Blob` est
  reconstruit avec ce type. Autre (HTML, SVG, vide) : `refuse`, aucune adresse `blob:` créée.
- 403 → `interdit` ; 404 et 410 → `indisponible` (« effacée, expirée ou accès retiré »), puis `lireMoi()` : nul →
  `session` ; réseau et 5xx → `reseau`. « Réessayer » pour `indisponible` et `reseau`.
- **Lecture à la demande seulement** (« Voir <libellé> ») : chaque lecture peut être journalisée ; aucun préchargement,
  aucune vignette. Affichage dans `Dialog` : image (`alt` = libellé, bouton « Taille réelle » avec défilement) ; PDF dans
  un `iframe` titré (`aspect-ratio: 210 / 297`) et lien « Ouvrir dans un nouvel onglet » (`noopener`), car un téléphone
  peut ne montrer que la première page. Pas de bouton de téléchargement.
- `URL.revokeObjectURL` à la fermeture, au changement de preuve, au démontage, sur `pagehide` et sur `surAccesPerdu`
  (qui ferme aussi). Requête annulée à la fermeture : une réponse tardive n'ouvre rien.

- [ ] Tests : « aucune requête avant le clic » ; « `no-store` » ; `test.each` des statuts et des types ; « HTML et SVG :
  aucun `createObjectURL` » ; « adresse hors du panel : aucune requête » ; « révoquée à la fermeture, au démontage et à
  l'accès perdu » ; « réponse tardive ignorée » ; « aucun stockage local écrit ». e2e : image puis PDF, Échap rend le
  focus, preuve 404, 375 px. Commit `feat(admin): affiche une preuve sans la garder`.

### Tâche 3 : `MergePreview`

**Fichiers :** `admin/MergePreview/{MergePreview.tsx,merge-preview.scss}`, dictionnaire `admin-base`, tests,
démonstration, fiche, e2e.

```ts
export type Cote = { id: string; nom: string; detail?: string };
export type Issue = { etat: 'ok' } | { etat: 'echec'; message: string };
export function MergePreview(p: { garde: Cote; fondu: Cote;
  champs: { libelle: string; garde: string; fondu: string; resultat: string }[];
  reprises: { libelle: string; nombre: number }[]; conflits: string[];
  onInverser?(): void; motDePasse?: { erreur?: string };
  onFusionner(motDePasse?: string): Promise<Issue> }): ReactNode;
```

- Sert aux profils (définitif, 5a) et aux villes (`champs` vide). Aucun calcul du résultat.
- En tête, une phrase : « <fondu> sera fondu dans <garde>. Cette action est définitive. » Deux blocs marqués en mots
  « Gardé » et « Fondu ».
- À 375 px : blocs empilés ; chaque champ est un groupe « libellé », « Gardé : … », « Fondu : … », « Après fusion : … »
  (valeur vide : « — », dite « vide »). Dès `md` : un tableau. Aucun contenu doublé dans le DOM.
- `conflits` non vide : liste en `role="alert"` en tête, **aucun bouton « Fusionner » dans le DOM**.
- « Fusionner » → `ConfirmDialog` `danger` qui répète les deux noms. Pendant l'appel : « Inverser » et « Fusionner »
  inactifs, pas de second envoi. Échec : message, aperçu gardé (l'écran le relit).
- `motDePasse` (fusion de joueurs ; absent pour les villes) : passé à `ConfirmDialog`, qui rend la saisie à
  `onFusionner`. Sur échec, le dialogue reste ouvert si `motDePasse.erreur` est fourni, sinon il se ferme. Saisie jamais
  gardée dans un état du composant, vidée à la fermeture. Si `garde.id` ou `fondu.id` change,
  dialogue fermé et message effacé.

- [ ] Tests : « phrase dans le bon sens, puis inversée » ; « conflit : aucun bouton » ; « sans confirmation, aucun
  appel » ; « un seul appel » ; « échec affiché » ; « changement de côtés : dialogue fermé » ; « 0, 1, 12 reprises
  accordées » ; « mot de passe rendu à `onFusionner` » ; « refusé : dialogue ouvert, erreur au champ » ; « sans
  `motDePasse`, aucun champ ». e2e : 375 px avec pseudos de 40 caractères, clavier. Commit
  `feat(admin): montre le résultat d'une fusion avant de la faire`.

### Tâche 4 : `CommandSearch`

**Fichiers :** `admin/CommandSearch/{CommandSearch.tsx,useRecherche.ts,command-search.scss}`, dictionnaire `admin-base`,
tests, démonstration, fiche, e2e.

**Consomme** `appeler` (6a) sur `GET /api/v1/admin/recherche?q=` (lot 6). Le lot 11 le monte dans l'habillage. **Produit** :

```ts
export type Recherche = { groupes: { type: string; libelle: string;
  resultats: { id: string; libelle: string; detail: string; chemin: string | null }[] }[] };
export function CommandSearch(p: { ecrans: readonly string[] }): ReactNode;   // bouton « Rechercher » et dialogue
```

- `Ctrl+K` et `⌘K` (`preventDefault`), ignorés si un autre `<dialog>` est ouvert ; le bouton visible montre le raccourci
  et suffit au doigt. Échap ferme et rend le focus.
- Motif ARIA `combobox` + `listbox` groupée : flèches, Début, Fin, Entrée ; le focus reste dans le champ ; nombre de
  résultats annoncé.
- Requête dès 2 caractères, après 250 ms ; la précédente est annulée ; une réponse n'est montrée que pour le terme saisi.
  États : « Recherche… », « Aucun résultat » (la même phrase quelle qu'en soit la cause), « Recherche indisponible »,
  « Reconnectez-vous ».
- Lien seulement si `chemin` commence par `/admin/` et vit sous un écran de `ecrans` ; sinon texte non choisissable.
  Aucun groupe créé par le composant, groupe vide non rendu.
- Terme et résultats vidés à la fermeture et sur `surAccesPerdu` ; aucun historique, rien sur l'appareil.

- [ ] Tests : « raccourci ouvre, Échap rend le focus » ; « un seul appel après la temporisation » ; « réponse ancienne
  ignorée » ; « flèches et Entrée suivent le lien » ; « écran non livré : aucun lien » ; « vidé à la fermeture » ;
  « un caractère : aucun appel ». e2e : clavier seul, puis doigt à 375 px. Commit
  `feat(admin): cherche dans l'administration au clavier`.

### Tâche 5 : `ApercuPublic` et `useConfirmationPublique`

**Fichiers :** `admin/ApercuPublic/{ApercuPublic.tsx,useConfirmationPublique.tsx,apercu-public.scss}`, dictionnaire
`admin-base`, tests, démonstration, fiche, e2e.

```ts
export type ApercuPublic = { visible: boolean; champs: { libelle: string; valeur: string }[];
  ajoute: string[]; retire: { libelle: string; raison: string }[]; raisons: string[] };
export function ApercuPublic(p: { apercu: ApercuPublic; titre: string }): ReactNode;
export function useConfirmationPublique<T>(charger: (valeurs: T) => Promise<ApercuPublic | null>):
  { avantEnregistrer(valeurs: T): Promise<boolean>; dialogue: ReactNode };
```

- `ApercuPublic` : « Visible sur le site » ou « Non affiché » en mots, `raisons` telles que reçues (l'écran traduit les
  codes), champs en `<dl>`, « Ajouté » et « Retiré » (avec la raison) en listes titrées, omises si vides. Rien n'est
  déduit : un champ absent de `champs` n'est montré nulle part.
- `avantEnregistrer`, branché sur `RecordForm` (6a) : appelle `charger`. `ajoute` et `retire` vides → `true` sans
  dialogue ; sinon dialogue « Ce que le site montrera », « Enregistrer » → `true`, « Annuler » ou Échap → `false`.
- `null` ou exception → `false`, rien n'est envoyé, et `dialogue` annonce « Aperçu indisponible : rien n'a été
  enregistré ». Second appel pendant le premier, ou démontage : `false`.

- [ ] Tests : « sans ajout ni retrait : vrai, aucun dialogue » ; « confirmer, annuler, Échap » ; « panne : faux et
  message » ; « second appel : faux » ; « non affiché et ses raisons » ; « listes vides omises ». e2e : clavier, 375 px.
  Commit `feat(admin): montre ce que le site affichera avant d'enregistrer`.

### Tâche 6 : `ChampVille`

**Fichiers :** `admin/ChampVille/{ChampVille.tsx,champ-ville.scss}`, dictionnaire `admin-base`, tests, démonstration,
fiche, e2e.

```ts
export function ChampVille(p: { nom?: string /* « ville » */; departement: string; libelle: string;
  charger(departement: string): Promise<string[]> }): ReactNode;
```

- Champ d'un `RecordForm` (`useChamp`) : `<input list>` et `<datalist>`, saisie **libre**, erreur 422 liée au champ,
  inactif pendant l'envoi. `Field` (lecture seule) n'a pas `list` : balisage propre, mêmes classes `c-field`.
- Suggestions relues quand `departement` change ; vide : aucun appel. Réponse d'un ancien département ignorée. Panne :
  pas de suggestion, saisie possible. La valeur saisie n'est jamais effacée ni corrigée seule.

- [ ] Tests : « saisie libre gardée » ; « département changé : suggestions relues, valeur intacte » ; « réponse
  ancienne ignorée » ; « sans département, aucun appel » ; « panne : saisie possible » ; « erreur au champ ». e2e :
  clavier, 375 px. Commit `feat(admin): propose les villes déjà connues du département`.

### Tâche 7 : vérification du lot

- [ ] `make lint`, `make typecheck`, `make test-cible T="apps/web/src"` (dont `etancheite.test.ts`).
- [ ] `make coverage-diff BASE=feature/administration-base` : 100 %.
- [ ] `make check-generated`, `make migrations-check` : aucun écart.
- [ ] `make e2e-fixtures`, `make e2e` (jeton e2e), `make poids` : poids publics inchangés.
- [ ] `make devteam-perimetre LOT=7-composants-pilotage PLAN=docs/superpowers/plans/administration-base/7-composants-pilotage.md BASE=origin/feature/administration-base` : « Périmètre OK ».
- [ ] Rapport : `Statut: DONE|PARTIAL|BLOCKED`, commits, commandes, **exports finals** (lus par les lots 8, 9, 11 et 14).

## À vérifier au lancement

- 6a-9 : `AdminList` (`Filtre`, `Page`, `Parametres`, `recherche={false}`), `StatusTag`, `ConfirmDialog`.
- 6a-9 : `appeler` (`signal`), `lireMoi`, `surAccesPerdu` ; `etancheite.test.ts` couvre `dictionnaires/admin*`.
- 6c-4 : routes des preuves sous `/api/v1/admin/`, réponse 200 directe (sans redirection), `Content-Type` exact,
  `Cache-Control: no-store`, 404 ou 410 pour une preuve effacée ; aucun en-tête qui force le téléchargement.
- 6c-5 : l'aperçu de fusion (profils et villes) donne les noms, les valeurs avant et après, les libellés de ce qui est
  repris et les conflits.
- 6c-6 : `GET /api/v1/admin/recherche?q=` au format `Recherche`.
- 6a-20 : `RecordForm` (`avantEnregistrer`), `useChamp`. 6a-18 : forme de `ecrans.test.ts`.
- 6c-5 : les routes `apercu-public` rendent, à la création, chaque donnée publiée dans `ajoute` (le dialogue s'ouvre
  d'après `ajoute` et `retire` seuls).
