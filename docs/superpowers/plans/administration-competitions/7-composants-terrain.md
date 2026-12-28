# Lot 7 — Composants du terrain : file d'envoi, score, pointage — Plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche, tests d'abord.

**Objectif** : scores et pointages saisis au téléphone ne sont ni perdus ni comptés deux fois (lots 9 et 10).

**Architecture** : `Outbox` écrit seule les scores et les pointages, et les garde sur l'appareil. `ScorePad` et `CheckInList`
sont **contrôlés** par leur parent : ils ne lisent ni n'envoient rien.

**Stack** : Next.js, SCSS, vitest, Playwright.

**Spec** : `docs/superpowers/specs/2026-12-28-6b-administration-competitions-base.md`, § 5, 13, 15 et 16 (« Organisation
du travail » ; elle fait autorité). Plan de la mission `administration-competitions`, lot 7 sur 15.

## Exécution

- **Mission** : `administration-competitions` · **Issue** : à compléter au lancement
- **Branche** : `feature/administration-competitions-7-composants-terrain` · **Base** : `feature/administration-competitions` ·
  **Profil** : complet
- **Dépendances** (à fusionner avant) : aucune.
- `make` dans le worktree du lot. Un commit par tâche (Conventional Commits en français, une ligne, sans trailer), sans
  `--force` ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** File d'envoi : noyau
- [ ] **Tâche 2** Reprise, deux onglets, comptes, `EtatEnvois`
- [ ] **Tâche 3** `ScorePad`
- [ ] **Tâche 4** `CheckInList`
- [ ] **Tâche 5** Vérification du lot

> Reprise : (vide)

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Scindé : `DrawPreview`, `StageOrder`, `ImpactNotice` et `TournamentNav` sont au lot 14.
- Score : `POST /admin/matchs/{id}/score { envoi, version, … }`. La `version` du corps fait foi ; un `If-Match` est ignoré. Annuler dans les 10 s : `DELETE /admin/matchs/{id}/score/{envoi}`. Aucune route `…/annulation`.
- Pointage : `PATCH /admin/inscriptions/{id} { present, envoi, le }` avec `If-Match` ; `le` est l'instant du geste, le plus récent gagne (`Inscription.pointee_le`). Aucune route `…/pointage`.
- File des envois : l'appareil garde l'identifiant de l'inscription ou du match, les scores ou la présence, la version, l'instant et une empreinte du compte ; jamais un nom ni un motif. Aucun autre compte n'envoie cette file. Déconnexion depuis le panel : confirmation puis `viderEnvois()` ; depuis le site public, rien n'est effacé.
- `LigneAccueil` a aussi `inscrite` et `peut.majorite` ; la recherche couvre les demandes sans place. `ScorePad` demande un motif sur un tournoi terminé, en ligne seulement.
- Reçoit `src/app/(admin)/ecrans.test.ts` : tolère les écrans sous `/admin/{tournois,matchs,circuits,classements}` tant que le menu ne les a pas ; le lot 12 retire la tolérance.

## Fichiers du lot (exclusifs)

- `apps/web/src/composants/admin/Outbox/**`
- `apps/web/src/composants/admin/ScorePad/**`
- `apps/web/src/composants/admin/CheckInList/**`
- `apps/web/src/api/admin/envois*.ts`
- `apps/web/src/i18n/dictionnaires/admin-competitions.*`
- `apps/web/src/styles/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/admin/c-admin-outbox/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/admin/c-admin-score-pad/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/admin/c-admin-check-in-list/**`
- `apps/web/e2e/tests/demo/admin/c-admin-outbox.spec.ts`
- `apps/web/e2e/tests/demo/admin/c-admin-score-pad.spec.ts`
- `apps/web/e2e/tests/demo/admin/c-admin-check-in-list.spec.ts`
- `docs/composants/c-admin-outbox.md`
- `docs/composants/c-admin-score-pad.md`
- `docs/composants/c-admin-check-in-list.md`
- `docs/superpowers/plans/administration-competitions/7-composants-terrain.md` (ce plan : Avancement)
- `apps/web/src/app/(admin)/ecrans.test.ts`

## Fichiers en lecture seule

Ceux de la 6a (client, types, composants, dictionnaires, `e2e/outils`), ceux du lot 14, `app/(admin)/**`, `apps/api/**`.
Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## Contraintes globales

Test d'abord, vu en échec ; fausse API HTTP, aucun mock de la base ; pas de code de production changé pour un mauvais
test ; 100 % du code modifié couvert ; ni `retry` ni attente fixe (horloge simulée) ; tout par `make`. Tokens, BEM,
mobile d'abord. Panel en français seul, aucun texte en dur, rien d'atteint par une page publique, données de
démonstration fictives. Cibles d'au moins 44 px ; vert et rouge pour les statuts, avec un mot.

Critères du § 13 préparés (preuve au lot 12) : « Terrain » 1 à 3 ; « Ensemble » 2.

## Points de revue

1. **Saisie perdue** : retrait avant confirmation, 422, session, stockage plein, déconnexion sans avertissement.
2. **Saisie doublée ou écrasée** : deux onglets, réponse tardive qui efface une saisie plus récente, conflit tu.
3. **Donnée personnelle sur l'appareil** : nom, pseudo, motif.
4. **Appareil partagé** : envoi sous un autre compte.
5. **Session** : relance qui la prolongerait ; boucle sur un refus.
6. **Mineurs** : « Pointer » atteignable sur une ligne bloquée.
7. **375 px** : bandeau ou barre masquant un bouton, pseudo long, focus perdu.

Chaque démonstration (`/demo/composants/admin/c-admin-<nom>`, API simulée par `page.route`) : `verifierPageDemo`,
`zonesTropPetites`, clavier, contrôle visuel à 375, 768, 1024, 1440 et 1920 px, fiche. Chemins sous `apps/web/src/` ;
`admin/` = `composants/admin/`.

### Tâche 1 : file d'envoi, noyau

**Fichiers :** créer `api/admin/{envois,envois-types,envois-stockage}.ts` et leurs tests.

**Produit** (sur `appeler`, 6a) :

```ts
export type EnvoiScore = { type: 'score'; envoi: string /* UUID */; match: number; numero: number; tournoi: number;
  version: number; a: number | null; b: number | null; forfait: '' | 'a' | 'b' | 'double';
  manches: { vainqueur: 'a' | 'b'; score_a?: number; score_b?: number; personnage_a?: string; personnage_b?: string }[];
  effacer_suites: boolean; motif: string };
export type EnvoiPointage = { type: 'pointage'; inscription: number; present: boolean; version: string };
export type Envoi = EnvoiScore | EnvoiPointage;
export type Cle = `score.${number}` | `pointage.${number}`;          // match ou inscription
export type Resultat = { etat: 'envoye'; reponse: unknown } | { etat: 'conflit'; refus: unknown /* corps du 409 */ }
  | { etat: 'non-envoye'; raison: 'reseau' | 'session' | 'refus' | 'autre-compte'; message?: string;
      champs?: Record<string, string[]> };
export type Entree = { cle: Cle; envoi: Envoi; enCours: boolean; tente: boolean; resultat?: Resultat };
export type Outbox = { envoyer(e: Envoi): Promise<Resultat>; entrees(): readonly Entree[];
  abonner(f: () => void): () => void; surEnvoye(f: (e: Entree, reponse: unknown) => void): () => void;
  relancer(): Promise<void>; resoudre(cle: Cle, choix: 'garder' | 'remplacer' | 'effacer-suites'): Promise<Resultat | null>;
  retirer(cle: Cle): void; nonEnvoyes(): number; persistante(): boolean; vider(): void };
export function creerOutbox(o?: { stockage?: Storage | null }): Outbox;
```

Décisions :

- **Écrire avant d'envoyer** ; ne retirer que sur succès, `resoudre('garder')`, `retirer` ou `vider`. Un refus (422,
  403, 409 de refus) ou une session expirée **gardent** l'entrée, rechargement compris.
- **Une clé par objet** (`fbse.envoi.score.<match>`, `fbse.envoi.pointage.<inscription>`) : une nouvelle saisie
  **remplace l'intention**. Une réponse ne retire que l'entrée qu'elle a envoyée ; si une plus récente attend, elle
  prend la version rendue.
- **Ce qui est écrit** : pointage, **l'identifiant de l'inscription et `present`**, plus la version (empreinte opaque,
  exigée par `If-Match`), l'heure, `tente` et `compte` (tâche 2) ; score, l'`EnvoiScore` **sans `motif`** (texte libre ;
  après rechargement, le 422 le redemande). Jamais un nom ni une réponse du serveur. Clé illisible : ignorée.
- **Score** : `POST /matchs/{id}/score`, `version` et `envoi` au corps. **Pointage** :
  `PATCH /inscriptions/{id}` `{ present, envoi, le }`, `version` passée à `appeler` (`If-Match`). Envois à la suite, du
  plus ancien ; arrêt au premier échec de réseau.
- Une saisie dont le score change prend un nouvel `envoi` (fourni par l'appelant, `crypto.randomUUID()`).

| Réponse | Résultat |
|---|---|
| `ok` | `envoye`, entrée retirée |
| 409 `concurrente`, même score et forfait, sans manches ; 409 de pointage dont `actuel.present` est le mien | `envoye` |
| Autre 409 `concurrente`, `suites`, `actuel` | `conflit`, aucun essai seul |
| 409 `{genre: 'refus'}`, `refuse`, `interdit`, `introuvable`, `trop-gros`, corps illisible | `refus` |
| `indisponible`, `limite`, exception | `reseau` |
| `session` | `session` |

- `resoudre` : `remplacer` = même `envoi` (un envoi refusé n'est pas retenu par le serveur), version d'`actuel` ;
  `effacer-suites` = même envoi et version, `effacer_suites: true`.
- Stockage refusé ou plein : en mémoire, `persistante()` faux.

- [ ] **Étape 1** : tests : « gardé avant la requête » ; « coupure puis nouveau `creerOutbox` : encore là, même corps » ;
  `test.each` du tableau ; « 422 et session : l'entrée reste » ; « saisie remplacée : un seul envoi » ; « réponse
  tardive : la saisie récente reste » ; « pointage stocké : aucun autre champ métier » ; « ni nom ni motif stocké » ;
  « stockage qui lève : envoi quand même » ; « 60 pointages hors réseau, tous envoyés au retour ».
- [ ] **Étape 2** : implémenter, tout vert ; commit `feat(admin): garde et renvoie les saisies du terrain`.

### Tâche 2 : reprise, deux onglets, comptes, `EtatEnvois`

**Fichiers :** `api/admin/envois-react.ts` (et `envois.ts`), `admin/Outbox/{EtatEnvois.tsx,etat-envois.scss}`,
`i18n/dictionnaires/admin-competitions.fr.ts`, tests, démonstration `c-admin-outbox`, fiche, e2e.

```ts
export function useOutbox(): Outbox & { liste: readonly Entree[] };   // une seule instance par onglet
export function pointagesDe(liste: readonly Entree[]): Record<number, EnvoiLigne>;   // EnvoiLigne : tâche 4
export function nonEnvoyes(): number;                                 // à lire avant la déconnexion
export function viderEnvois(): void;                                  // après confirmation (câblage : lot 12)
export function EtatEnvois(p: { libelle?(e: Entree): string /* nom tiré des données chargées */;
  onVoir?(e: Entree): void; onModifier?(e: Entree): void }): ReactNode;
```

- **Relance** : montage, `online`, retour sur l'onglet, « Envoyer maintenant », paliers de 5, 15, 30 puis 60 s **tant
  qu'une entrée est en `reseau`**. Aucune minuterie pour `session`, `refus`, conflit. `navigator.onLine` ignoré.
- **Deux onglets** : relance sous `navigator.locks` (sinon l'idempotence du serveur) ; `storage` relit.
- **Comptes** : `compte` = SHA-256 de l'e-mail de `lireMoi`. Avant toute relance : nul → `session` ; autre empreinte →
  `autre-compte`, rien n'est envoyé ni montré, retrait seul.
- **Déconnexion** : si `nonEnvoyes() > 0`, l'appelant fait confirmer la perte, puis `viderEnvois()`.
- **`EtatEnvois`**, bandeau fixé en bas (sans masquer le contenu) tant que la file n'est pas vide, non fermable :
  « 2 scores NON ENVOYÉS », « 3 pointages non envoyés », détail par entrée (« M28, 2–1 »), raison (réseau ; « Reconnectez-
  vous » ; phrase du refus ; « Conflit »), « Envoyer maintenant », « Voir », « Modifier », « Abandonner » (**toujours
  après `ConfirmDialog`**). `role="alert"` à l'apparition ; titre de l'onglet préfixé « (2) » ; « Envoyé » bref. Si
  `!persistante()` : « Gardé tant que la page reste ouverte » et `beforeunload`. Le choix d'un conflit est à l'écran
  (`resoudre`).

- [ ] Tests : « `online` relance » ; « paliers, arrêt à la file vide » ; « session : aucune minuterie » ; « deux onglets :
  un seul effet côté API » ; « autre compte : aucun POST » ; « e-mail jamais stocké » ; « abandon sans confirmation :
  rien » ; « `nonEnvoyes` puis `viderEnvois` : aucune clé » ; « titre rétabli ». e2e : `setOffline`, saisie,
  rechargement, retour, un seul POST accepté ; deux pages. Commit
  `feat(admin): renvoie les saisies au retour du réseau et montre leur état`.

### Tâche 3 : `ScorePad`

**Fichiers :** `admin/ScorePad/{ScorePad.tsx,score.ts,score-pad.scss}`, tests, démonstration, fiche, e2e.

```ts
export function ScorePad(p: { manches: number /* BO */; noms: { a: string; b: string }; a: number; b: number;
  onChange(a: number, b: number): void; raccourcis?: [number, number][]; desactive?: boolean }): ReactNode;
export function vainqueurDe(manches: number, a: number, b: number): 'a' | 'b' | 'nul' | null;   // null : pas final
```

- Aucun état propre : le parent (lot 10) porte le score, choisit les raccourcis, envoie, et ajoute forfait, détail,
  correction, annulation et conflit.
- Grands + et − (64 px, « Ajouter une manche à X », « Retirer une manche à X »), bornés : aucun score impossible
  au-delà ; BO2 admet 1–1. Raccourcis en boutons `aria-pressed` : un toucher pose le score.
- « Vainqueur : X » ou « Match nul » dès que le score est final, nom en gras, annoncé ; jamais la couleur seule. Les deux
  noms restent lisibles à 375 px.

- [ ] Tests : `test.each` de `vainqueurDe` et des bornes (BO1 à BO7) ; « un raccourci appelle `onChange` une fois » ;
  « le score affiché suit les propriétés » ; « désactivé : aucun appel » ; « noms accessibles ». e2e : clavier seul,
  375 px. Commit `feat(admin): saisit un score avec de grands boutons`.

### Tâche 4 : `CheckInList`

**Fichiers :** `admin/CheckInList/{CheckInList.tsx,Ligne.tsx,recherche.ts,check-in-list.scss}`, tests, démonstration,
fiche, e2e.

```ts
export type Membre = { joueur: number; nom: string; accordManquant: boolean };
export type LigneAccueil = { id: number; version: string; nom: string; team?: string; joueur: number | null;
  present: boolean; accordManquant: boolean; courrielAConfirmer: boolean; teamIncomplete: boolean;
  membres?: Membre[] };                                        // ni âge, ni date, ni contact, ni responsable
export type EnvoiLigne = { present: boolean; etat: 'en-cours' | 'non-envoye' | 'refuse'; message?: string };
export type Issue = { etat: 'ok' } | { etat: 'echec'; message: string };
export function CheckInList(p: { lignes: LigneAccueil[]; envois: Record<number /* inscription */, EnvoiLigne>;
  onPointer(l: LigneAccueil, present: boolean): void; onReessayer(id: number): void; onAbandonner(id: number): void;
  onConfirmerCourriel(id: number): Promise<Issue>; onVerifierMajorite(joueur: number): Promise<Issue>;
  actions?(l: LigneAccueil): ReactNode; actionsMembre?(l: LigneAccueil, m: Membre): ReactNode }): ReactNode;
```

- Recherche large collée en haut, sur `nom` et `team`, sans accents ; 256 lignes sans requête ; après un pointage, champ
  vidé et focus rendu.
- « 12 présents sur 32 » compte le **confirmé** (`present`), plus « 2 en attente ».
- « Pointer » à droite, puis « Annuler le pointage ». `envois[id]` : « Envoi… », « Non envoyé » (« Réessayer »), refus et
  son message ; retrait après confirmation. « 1 pointage non envoyé » reste en tête même filtré.
- `accordManquant` : « Accord manquant », **aucun « Pointer » dans le DOM**. Joueur seul : « Majeur, pièce vérifiée »
  (`ConfirmDialog` : « J'ai vu une pièce d'identité. Aucune copie, aucun numéro n'est gardé. »). Team : membres listés,
  « Accord manquant » et ce bouton **sur chacun**, un à la fois ; aucune vérification groupée.
- `courrielAConfirmer` : « E-mail non confirmé » et « Confirmer après pièce d'identité » au lieu de « Pointer ».
  `teamIncomplete` : mention, pointage permis.

- [ ] Tests : « recherche sans accents » ; « pointer vide la recherche et rend le focus » ; « non envoyé visible
  filtré » ; « compteur sans les attentes » ; « accord manquant : aucun Pointer » ; « team : majorité membre par
  membre » ; « sans confirmation, aucun appel » ; « 256 lignes ». e2e : vingt pointages à 375 px, clavier. Commit
  `feat(admin): pointe les participants depuis un téléphone`.

### Tâche 5 : vérification du lot

- [ ] `make lint`, `make typecheck`, `make test-cible T="apps/web/src"`.
- [ ] `make coverage-diff BASE=feature/administration-competitions` : 100 %.
- [ ] `make check-generated`, `make migrations-check` : aucun écart.
- [ ] `make e2e-fixtures`, `make e2e` (jeton e2e), `make poids`.
- [ ] `make devteam-perimetre LOT=7-composants-terrain PLAN=docs/superpowers/plans/administration-competitions/7-composants-terrain.md BASE=origin/feature/administration-competitions` : « Périmètre OK ».
- [ ] Rapport : `Statut: DONE|PARTIAL|BLOCKED`, commits, commandes, **exports finals**.

## À vérifier au lancement

- 6a-9 : `appeler` (options, états, `conflit.corps`), `lireMoi`, `surAccesPerdu`, `ConfirmDialog`.
- 6b-1 et 6b-5 : un `envoi` déjà appliqué répond 200 **avant** le contrôle de version ; un envoi refusé n'est pas retenu.
- 6b-5 : corps du score, 409 `concurrente` (`actuel.score`, `forfait`, `version`) et `suites`.
- 6b-4 : `PATCH /inscriptions/{id}` (`If-Match`, 200 si l'état est déjà atteint, 409 `actuel.present` ou `refus`).
