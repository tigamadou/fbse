# Lot 20 — Saisie du panel : fiche, conflit, champs, envoi, images — Plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche.

**Objectif** : la fiche à enregistrer et ses champs, l'envoi de fichiers et le choix d'image, pour les lots 10 à 15 et la
6b.

**Architecture** : composants client sous `composants/admin/`, sur les bases du lot 9 (`client-navigateur`, `types`,
`ConfirmDialog`, `StatusTag`, tokens). `Field`, `Dialog`, `ResumeErreurs` réemployés sans modification. Un refus ne
recharge ni ne démonte rien : la saisie reste.

**Stack** : Next.js, SCSS, vitest, Playwright ; aucune dépendance nouvelle.

**Spec** : `docs/superpowers/specs/2026-12-28-6a-administration-socle-contenus.md`, § 5, 7, 8 et 17 (« Organisation du
travail » ; elle fait autorité). Lot né de la scission du lot 9. Maquette :
`design/source/Admin Parametres.dc.html`. Critères du § 14 : deux auteurs sans écrasement, faux PDF ou JPG refusé à
l'écran, clavier et lecteur d'écran.

## Exécution

- **Mission** : `administration` · **Issue** : à compléter au lancement
- **Branche** : `feature/administration-20-saisie` · **Base** : `feature/administration` · **Profil** : complet
- **Dépendances** (à fusionner avant) : `9-gabarits`.
- `make` dans le worktree. Un commit par tâche (Conventional Commits en français, sans trailer), sans `--force` ni
  `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Fiche, champs, barre
- [ ] **Tâche 2** Conflit, session, mot de passe, saisie gardée
- [ ] **Tâche 3** Envoi de fichiers et choix d'image
- [ ] **Tâche 4** Vérification du lot

> Reprise : (vide)

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Mot de passe redemandé : champ `mot_de_passe_actuel` dans l'écriture, partout. Aucune route de reconfirmation.
- Version d'une fiche : empreinte de ses valeurs (`version_de`, lot 1). Chaque vue fournit `valeurs(objet)`. Écriture sans `If-Match` : 428. 409 : `actuel` est la fiche entière, avec sa `version`.
- Médiathèque : un rédacteur ne voit et n'emploie que les images `mediatheque`, ou la valeur déjà en place ; jamais une photo de joueur.
- `MediaPicker` appelle `/medias` lui-même ; ses types vivent ici.

## Fichiers du lot (exclusifs)

- `apps/web/src/composants/admin/RecordForm/**`
- `apps/web/src/composants/admin/BilingualField/**`
- `apps/web/src/composants/admin/FileUpload/**`
- `apps/web/src/composants/admin/MediaPicker/**`
- `apps/web/src/i18n/dictionnaires/admin-saisie.*`
- `apps/web/src/app/[langue]/(demo)/demo/composants/admin/c-admin-record-form/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/admin/c-admin-bilingual-field/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/admin/c-admin-file-upload/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/admin/c-admin-media-picker/**`
- `apps/web/e2e/tests/demo/admin/c-admin-record-form.spec.ts`
- `apps/web/e2e/tests/demo/admin/c-admin-bilingual-field.spec.ts`
- `apps/web/e2e/tests/demo/admin/c-admin-file-upload.spec.ts`
- `apps/web/e2e/tests/demo/admin/c-admin-media-picker.spec.ts`
- `docs/composants/c-admin-record-form.md`
- `docs/composants/c-admin-bilingual-field.md`
- `docs/composants/c-admin-file-upload.md`
- `docs/composants/c-admin-media-picker.md`
- `docs/superpowers/plans/administration/20-saisie.md` (ce plan : Avancement)

## Fichiers en lecture seule

Les fichiers du lot 9 (`api/admin/{client,types}*.ts`, ses composants, `styles/**`, `dictionnaires/admin.*`),
`composants/{Field,Form,Dialog,Photo}/**`, `api/images.ts`, `apps/web/e2e/outils/**`, `apps/web/package.json`. Besoin d'y
toucher → **s'arrêter et le signaler**.

## Contraintes globales

Test d'abord, vu en échec ; fausse API HTTP, aucun mock de la base ; pas de code de production changé pour un mauvais
test ; 100 % du code modifié couvert ; ni `retry` ni attente fixe ; tout par `make`. Tokens seuls, BEM, mobile d'abord.
Panel en français seul (`admin-saisie.fr`). Ni mot de passe ni jeton journalisé ou gardé sur l'appareil ; aucun nom de
mineur journalisé.

## Points de revue

1. Saisie perdue : 409, 404, 422, coupure, frappe pendant un envoi, enregistrement automatique.
2. Écrasement : aucune réécriture sans que les désaccords, listes comprises, aient été montrés.
3. Mot de passe dans le stockage, l'état gardé ou le conflit.
4. Appareil partagé : saisie gardée d'une autre personne.
5. Envoi rejoué : deux images pour un fichier.
6. Focus perdu ; 375 px : barre masquant le champ actif (`scroll-padding-bottom`).

Chaque démonstration (`/demo/composants/admin/c-admin-<nom>`, API simulée par `page.route`) : `verifierPageDemo`,
`zonesTropPetites`, clavier, contrôle visuel à 375, 768, 1024, 1440 et 1920 px. Chemins sous `apps/web/src/`, `admin/` =
`composants/admin/`.

### Tâche 1 : `RecordForm`, champs, barre

**Fichiers :** `admin/RecordForm/{RecordForm.tsx,contexte.ts,AdminField.tsx,FichierChamp.tsx,erreurs.ts,record-form.scss}`,
`admin/BilingualField/**`, `dictionnaires/admin-saisie.fr.ts`, tests, démonstrations, fiches, e2e.

```ts
export function RecordForm<T extends object>(p: { fiche: FicheAdmin<T>;
  enregistrer(valeurs: T, version: string): Promise<ResultatEcriture<T>>; children: ReactNode;
  cle?: string; actions?: ReactNode; apercu?: ReactNode; messages?: Record<string, string>;
  onEnregistre?(fiche: FicheAdmin<T>): void; avantEnregistrer?(valeurs: T): Promise<boolean>;
  motDePasse?: boolean; garder?: boolean /* true */ }): ReactNode;
export function useFiche(): { valeurs; base; version; modifiee: boolean; envoi: boolean;
  adopter(fiche, envoyees?: object): void };
export function useChamp<V>(nom: string, o?: { libelle: string; secret?: boolean; afficher?(v: V): string;
  element?(e): string }): { valeur: V; definir(v: V): void; erreur?: string;
  erreurs: Record<string, string> /* « effectif.2.rang » */; desactive: boolean };
export function AdminField(p /* FieldProps sans valeur, erreur, textes ; plus le type « mois » */): ReactNode;
export function FichierChamp(p: { nom: string; libelle: string; accept: string; tailleMax: number }): ReactNode;
export function BilingualField(p: { nom: string; libelle: string; borne: number; multiligne?: boolean;
  obligatoire?: boolean }): ReactNode;                           // clés `<nom>_fr`, `<nom>_en`
```

- `RecordForm` reçoit une fonction : l'écran l'appelle depuis son composant client. Valeurs dans l'état, lisibles par
  `useFiche` ; `AdminField` enveloppe `Field` (case → booléen, nombre → nombre ou `null`) ; `useChamp` sert aux champs sur
  mesure (matrice, `MediaPicker`, `SortableList`, `Editor`).
- `FichierChamp` garde un `File` en mémoire (taille et type vérifiés au choix) : champs et fichier partent ensemble par
  `ecrireFiche` (multipart, textes officiels jusqu'à 20 Mo), avec progression.
- **Version qui change** (`adopter`, ou prop `fiche` de version neuve après un enregistrement automatique ou une
  publication) : base = la neuve ; un champ non modifié prend sa valeur, un champ modifié la garde. `envoyees` (ce que
  l'enregistrement automatique a écrit) sert de base de comparaison : ce qui a été tapé depuis n'est pas un conflit. Un
  vrai désaccord passe par la tâche 2.
- Barre collée en bas : « Modifications non enregistrées », Annuler, Enregistrer ; inactifs sans modification et pendant
  l'envoi ; succès annoncé. `version` vide = création. `actions` désactivées si modifiée. Dernière modification : auteur
  et date (heure du Bénin).
- **Confirmation avant écriture** : `avantEnregistrer` (aperçu du barème, personnes prévenues) ; faux : abandon sans
  erreur.
- 422 : `ResumeErreurs` focalisé et message au champ. `erreurs.ts` : code connu (`obligatoire`, `invalide`, `trop_long`,
  `inconnu`, `pris`) → dictionnaire ou `messages` ; phrase : telle quelle ; sinon « Valeur refusée » ; `global` au résumé.
- `BilingualField` : côte à côte dès `md` ; `lang="en"` ; compteur et `maxLength` ; « Anglais manquant » suivi à la frappe.
- **Garde** : `beforeunload` si modifiée. Le panel navigue par `<a>` : les lots 10 à 15 n'emploient ni `Link` ni
  `router.push` depuis une fiche (`router.refresh` permis).

- [ ] Tests : « actif seulement après modification » ; « Annuler restaure » ; « un 422 garde la saisie » ; « erreur de
  ligne rendue » ; « frappe pendant l'envoi gardée » ; « deux clics, un envoi » ; « avantEnregistrer faux : aucun
  appel » ; « version neuve après enregistrement automatique : aucune frappe perdue, aucun conflit » ; « fichier et champs
  dans le même envoi » ; « 20 Mo passe, un octet de plus refusé » ; « anglais manquant » ; « beforeunload si modifiée ».
  e2e clavier et 375 px ; commit.

### Tâche 2 : conflit, session, mot de passe, saisie gardée

**Fichiers :** `admin/RecordForm/{fusion.ts,Conflit.tsx,Reprise.tsx,saisies.ts}`, tests, démonstration, e2e.

**Produit :** `fusionner(base, mienne, leur): { valeurs; reprises: string[]; conflits: string[] }` ;
`Conflit({ base, mienne, leur, champs, onResolu(valeurs) })`, exporté (reprise d'un article, lot 12) ; `viderSaisies()`,
appelé à la déconnexion par le lot 10.

- **Conflit** : « <auteur> a enregistré cette fiche le <date> ». Changé par l'autre seul : repris et listé ; par moi seul :
  gardé ; par les deux, différemment : « La mienne » / « La sienne », obligatoire, sans présélection ; « Tout reprendre de
  la sienne » à part. Base et version deviennent les siennes, puis **la personne enregistre de nouveau**. `actuel` égal à
  ma saisie (envoi rejoué) : succès. Clé absente d'`actuel` (écriture seule) : la mienne.
- **Listes** : éléments appariés par `id` ou `cle` (sinon par rang) ; montrés « ajouté », « retiré », « modifié » (champs
  en cause), « ordre changé », nommés par `element(e)`.
- **404 sur une écriture** (`session` ou `introuvable`) : message dans la fiche, **rien n'est démonté** (ni `notFound` ni
  redirection), « Réessayer ». Le code redemandé et la reconnexion sont à la garde de session du lot 10 (signal du
  client). Avant de réécrire, `lireMoi` : autre courriel qu'au montage → refus expliqué. Autres échecs : message, saisie
  gardée.
- **Mot de passe** (`motDePasse`) : `ConfirmDialog` avec son champ ; envoyé dans `mot_de_passe_actuel`, jamais gardé. 422
  sur ce champ : le dialogue reste avec l'erreur.
- **Saisie gardée** : `{ base, version, valeurs }` en `sessionStorage`, clé par courriel, chemin et `cle` ; **jamais** un
  champ `secret`, de type mot de passe, dont la clé contient `mot_de_passe`, ni un fichier. Au montage, « Reprendre » ou
  « Abandonner » ; version dépassée : par le conflit. Effacée au succès et à l'annulation. Stockage refusé : on continue.

- [ ] Tests : `test.each` de `fusionner` ; « rien n'est envoyé sans choix » ; « liste : ajout, retrait, ordre montrés » ;
  « envoi rejoué : succès » ; « 404 : formulaire monté, mêmes valeurs au réessai » ; « autre compte : aucun envoi » ;
  « aucun mot de passe stocké » ; « reprise après rechargement » ; « stockage qui lève ». e2e : 409 puis choix au
  clavier ; commit.

### Tâche 3 : `FileUpload` et `MediaPicker`

**Fichiers :** les deux dossiers (dont `MediaPicker/{types.ts,medias.ts}`), tests, démonstrations, fiches, e2e.

- `FileUpload({ chemin, methode?, version?, champ = 'fichier', libelle, accept, tailleMax, champs?: ReactNode,
  donnees?: Record<string, string>, onEnvoye(reponse), desactive? })` : envoi seul (logo, remplacement). Taille et type
  vérifiés avant envoi ; `<progress>` nommé ; « Annuler » ; échec (réseau, 429, 5xx, session) : fichier et champs gardés,
  « Réessayer » renvoie le fichier entier ; 413 et `champs.fichier` : message avec la limite ; `beforeunload` pendant
  l'envoi.
- `MediaPicker/types.ts` (lus aussi par les lots 11 et 12) :

```ts
export type Media = { id: number; image: ImageServie; description_fr: string; description_en: string; credit: string };
export type ImageChoisie = ImageServie & { id: number; description: string; description_en: string; credit: string };
```

- `medias.ts` : `listerMedias({ q?, page? })` (`GET /medias`), `envoyerMedia(donnees, options)` (`POST /medias`,
  multipart : `fichier`, `description_fr`, `description_en`, `credit`, `droits`, `cle`). `cle` : UUID tiré au choix du
  fichier, **rejoué** à chaque nouvel essai, neuf pour un autre fichier. Aucun `api/admin/medias*.ts`.
- `MediaPicker({ valeur: ImageChoisie | null, onChoisir(image | null), libelle, mediatheque: boolean })` : aperçu,
  « Choisir », « Changer », « Retirer » (vide le choix, ne supprime pas l'image).
  `useChoisirImage({ mediatheque }): { choisirImage(): Promise<ImageChoisie | null>; dialogue: ReactNode }` (prop de
  l'`Editor`). Dans un `Dialog` : « Médiathèque » (recherche, vignettes nommées, pages) et « Importer » (JPG, PNG, WebP,
  10 Mo ; `description_fr` et case `droits` obligatoires). Sans `mediatheque` (droit de la fiche sans droit des
  contenus) : import seul, aucun `GET`. Échap rend `null`.

- [ ] Tests : « trop lourd : aucun envoi » ; « progression » ; « réessai : même `cle`, sans rechoisir » ; « autre
  fichier : autre `cle` » ; « annuler » ; « sans droits cochés, rien » ; « sans médiathèque, aucun GET » ; « choisir au
  clavier » ; « Retirer n'appelle pas l'API » ; « fermer rend null et le focus ». e2e 375 px ; commit.

### Tâche 4 : vérification du lot

- [ ] `make lint`, `make typecheck`, `make test-cible T="apps/web/src"`,
  `make coverage-diff BASE=feature/administration` (100 %).
- [ ] `make e2e-fixtures`, `make e2e` (jeton e2e ; `make e2e` exige la pile `complet`), `make poids`.
- [ ] `make devteam-perimetre LOT=20-saisie PLAN=docs/superpowers/plans/administration/20-saisie.md
  BASE=origin/feature/administration` : « Périmètre OK ».
- [ ] Rapport : `Statut: DONE|PARTIAL|BLOCKED`, commits, commandes, **exports finals**.

## À vérifier au lancement

- Lot 9 : exports de `client-navigateur` (`ecrireFiche`, `envoyerFichier`, `lireMoi`, signal) et de `ConfirmDialog`.
- Lot 1 : 409 `{ actuel, auteur, le }` où `actuel` est la **fiche entière avec sa `version`** ; 422 `{ champs }`.
- Lot 5 : champ `mot_de_passe_actuel`.
- Lot 6 : `GET` et `POST /medias`, forme d'une ligne (`Media`) ; `POST` accepte `cle` (exigée par `importer`, lot 3).
