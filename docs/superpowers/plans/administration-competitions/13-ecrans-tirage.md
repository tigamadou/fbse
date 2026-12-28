# Lot 13 : Écrans du tirage et de la fin — Plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche, tests d'abord, cases `- [ ]`.

**Objectif** : au téléphone, clore l'accueil, tirer et publier un tableau, départager une égalité, terminer un tournoi
et le rouvrir.

**Architecture** : écrans sous `(admin)/admin/tournois/[id]/{tirage,fin}`. Lectures côté serveur, écritures par le
client du panel (6a), aperçu par `DrawPreview` (lot 14). Aucune règle sportive recopiée : l'API calcule, l'écran montre
puis confirme. Rien n'est mis en file : sans réseau, l'écran le dit.

**Stack** : Next.js 16, React 19, TypeScript, SCSS, Vitest, Playwright.

**Spec** : `docs/superpowers/specs/2026-12-28-6b-administration-competitions-base.md`, § 5 « Tirage, scores », § 10, 13
et 16 (elle fait autorité) ; règles sportives : spec 4b § 5 et 8. Mission `administration-competitions`, lot
`13-ecrans-tirage` sur 15. Sans maquette.

**Critères du § 13** : « Terrain » 1 (tirage, fin ; le site public suit) ; « Ensemble » (375 à 1920 px, clavier,
WCAG 2.1 AA). Saisie et correction : lot 10.

## Exécution

- **Mission** : `administration-competitions` · **Issue** : à compléter au lancement
- **Branche** : `feature/administration-competitions-13-ecrans-tirage` · **Base** :
  `feature/administration-competitions` · **Profil** : complet
- **Dépendances** (à fusionner avant) : `2-demonstration`, `4-api-accueil`, `5-api-matchs`, `14-composants-preparation`.
- `make` dans le worktree du lot. Un commit par tâche, Conventional Commits en français, une ligne, sans trailer ni
  mention d'IA ; jamais sur `develop`, `main` ou la mission ; ni `--force` ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Lectures et écritures du tirage et de la fin · `feature/administration-competitions-13-ecrans-tirage`
- [ ] **Tâche 2** Clore l'accueil et préparer les têtes de série
- [ ] **Tâche 3** Aperçu, validation et publication, démarrage
- [ ] **Tâche 4** Départage
- [ ] **Tâche 5** Fin et réouverture
- [ ] **Tâche 6** Vérification du lot

> Reprise : (vide)

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Clore l'accueil : route du lot 4, bouton dans l'écran du tirage (lot 13). Passer « en cours » : route `/statut` du lot 3, qui refuse `termine` et ne rouvre rien.
- Terminer : `POST /admin/tournois/{id}/fin` ; rouvrir : `DELETE /admin/tournois/{id}/fin` avec un motif. L'aperçu donne les points nationaux ; l'écran dit que les points de circuit suivent au calcul du circuit. Lecture ouverte à TOURNOIS et RESULTATS.
- Tournois réservés aux tests : `baseEssai(etat, largeur)` de `apps/web/e2e/outils/essais.ts` (lot 2), chargés par `make e2e-fixtures` seul. Aucun test ne fige un nombre public.
- `ECRANS_LIVRES`, `src/api/admin/acces-chemins.ts` et les liens du menu de la fiche : lot 12 seul. Les e2e vont aux écrans par leur adresse.
- `DrawPreview` : signature du lot 14 ; têtes de série et validation dans la page. `echange` : deux places.

## Fichiers du lot (exclusifs)

Aucun composant partagé nouveau.

- `apps/web/src/app/(admin)/admin/tournois/[id]/tirage/**` [nouveau]
- `apps/web/src/app/(admin)/admin/tournois/[id]/fin/**` [nouveau]
- `apps/web/src/api/admin/tirage*.ts` [nouveau]
- `apps/web/e2e/tests/admin/tirage.spec.ts` [nouveau]
- `apps/web/e2e/tests/admin/fin.spec.ts` [nouveau]
- `docs/superpowers/plans/administration-competitions/13-ecrans-tirage.md` (ce plan : Avancement)

## Fichiers en lecture seule

`apps/api/**`, `apps/web/src/api/schema.d.ts`, les autres fichiers de `src/api/admin/`, `src/composants/**`,
`src/styles/**`, `src/i18n/**`, `src/proxy.ts`, les autres dossiers de `(admin)` (dont `matchs/`), `e2e/outils/**`,
`package.json`. Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## Contraintes globales

- Test écrit d'abord, vu en échec. Aucun mock de la base, de l'ORM ni de `fetch` (fausse API `node:http`) ; fabriques.
  Ne jamais modifier le code de production pour un mauvais test. 100 % du code modifié couvert. Ni `retry` ni attente
  fixe. Tout par `make`.
- Panel en français seul : textes dans un `textes.ts` voisin, aucun dans le JSX des composants client.
- Tokens seuls, BEM, mobile d'abord (375 px). Cibles d'au moins 44 px. Anthracite sur blanc ; vainqueur par la graisse ;
  vert et rouge pour les statuts seuls, avec un mot.
- Aucun nom de joueur dans `console`, une adresse ou le stockage de l'appareil.
- Navigation entre écrans par `<a>` (règle 6a).

## Points de revue

1. **Publier sans le vouloir** : aucune écriture avant la confirmation ; double toucher, un seul tirage.
2. **Publié différent de l'aperçu** : la version envoyée est celle de l'aperçu affiché ; 409 : rien ne change.
3. **Retrait d'absents** : jamais sans choix explicite, noms montrés avant.
4. **Fin** : classement publié égal au classement lu ; 409 : relecture puis nouvelle confirmation.
5. **Tirage au sort** d'une égalité : un seul envoi, pas de nouveau tirage pour « choisir » le résultat.
6. **Droits** : le modérateur départage sans pouvoir terminer : la page reste utilisable quand `GET fin` est refusé.
7. 375 px : tableau de 128 sans débordement ; focus et annonce après chaque geste.

Chaque écran : e2e, axe, zones tactiles, clavier, contrôle visuel aux cinq largeurs.

Chemins ci-dessous : `admin/` = `apps/web/src/app/(admin)/admin/`, `api/` = `apps/web/src/api/admin/`.

---

### Tâche 1 : lectures et écritures

**Fichiers :** créer `api/tirage.ts` (lectures, serveur), `api/tirage-ecritures.ts`, `api/tirage-types.ts` ; tests
`api/tirage*.test.ts`.

**Interfaces** (consomme `lireAdmin`, `appeler`, types de `schema.d.ts`) :

```ts
lireTirage(tournoi: number, jeu?: string); lireAccueilDuTirage(tournoi, jeu); lireStatut(tournoi); lireFin(tournoi); lireDepartages(tournoi);
clore(tournoi, { jeu, retirer_absents }, version);              // version de l'accueil
apercu(tournoi, { jeu, ordre?, classement?, au_sort?, echange? });
valider(tournoi, { jeu, ordre }, versionApercu); annuler(tournoi, jeu, version); demarrer(tournoi, version);
departager(phase, { groupe, ordre }, version); terminer(tournoi, version); rouvrir(tournoi, motif, version);
enGroupes(matchs): Groupe[]                                     // forme attendue par DrawPreview
```

- [ ] Tests : « chaque écriture part avec sa version en `If-Match` » ; « 409 rend l'auteur et la date » ; « 422 rend les
  champs et les manques » ; « `enGroupes` garde les exemptés et l'ordre des places, en élimination et en poules » ;
  « identifiant non entier refusé sans appel » ; « interdit, introuvable, indisponible distingués ».
- [ ] Implémenter, `make typecheck`, commit `feat(admin): lit et écrit le tirage et la fin d'un tournoi`.

### Tâche 2 : clore l'accueil, têtes de série

**Fichiers :** créer `admin/tournois/[id]/tirage/{page.tsx,Tirage.tsx,Cloture.tsx,textes.ts,tirage.scss}` et tests.

- Par jeu (sélecteur s'il y en a plusieurs). Sans phase configurée : le dire, lien vers la fiche du tournoi.
- **Clore l'accueil** (si non clos) : présents sur inscrits, absents **nommés** (inscrits sans présence), « Retirer les
  3 absents » ou « Les garder », confirmation. Déjà clos : dit, sans bouton.
- **Têtes de série** : à la main, « D'après le dernier classement national » (`classement: true`) ou « Au sort »
  (`au_sort: true`). L'`ordre` envoyé est toujours la liste complète rendue par l'API, têtes en tête.
- [ ] Tests : « absents nommés avant le choix » ; « sans choix, aucun appel » ; « 409 : liste relue » ; « les têtes à la
  main gardent tous les inscrits dans l'ordre » ; « sans phase : aucun aperçu ». Commit
  `feat(admin): clôt l'accueil et prépare les têtes de série`.

### Tâche 3 : aperçu, validation et publication, démarrage

**Fichiers :** créer `…/tirage/{Apercu.tsx,Publie.tsx}` ; compléter `Tirage.tsx`, tests ;
`e2e/tests/admin/tirage.spec.ts`.

**Interfaces :** consomme `DrawPreview({ participants, tetes, groupes, onTetes, onApercu, onEchanger, onValider,
desactive })` (lot 14), tâche 1.

- **Aperçu** : deux places échangées au toucher, annoncé ; rien n'est écrit ni public.
- **« Valider et publier le tirage »** (la 4b publie dès le tirage : un seul geste) : la confirmation dit que le tableau
  devient public aussitôt, que les inscriptions sont figées, et qu'il reste refaisable tant qu'aucun match n'a commencé.
  Inscriptions changées depuis l'aperçu : 409, nouvel aperçu, rien de publié.
- Publié : lien vers le bracket public ; « Démarrer le tournoi » si son statut le permet (sans quoi aucun score) ; lien
  « Saisir les scores ». « Refaire le tirage » : « le tableau public disparaît » ; absent si `commence`.
- [ ] Tests : « aucune écriture avant confirmation » ; « double toucher : un POST » ; « version de l'aperçu envoyée » ;
  « 409 : aperçu redemandé » ; « commencé : pas de Refaire » ; « démarrer seulement si permis ».
- [ ] e2e : sur `essai-a-tirer-<largeur>`, échanger au clavier, valider, lire le bracket public, démarrer. Commit
  `feat(admin): tire, ajuste et publie un tableau`.

### Tâche 4 : départage

**Fichiers :** créer `admin/tournois/[id]/fin/{Departage.tsx,sort.ts,textes.ts,departage.scss}`, `fin/page.tsx` ; tests.

**Interfaces :** consomme `SortableList`, `ConfirmDialog` (6a) ; produit la section `#departage`, visée par le lot 10.

- Une carte par égalité : ex æquo nommés, « aucun critère ne les sépare ».
- « Tirer au sort et enregistrer » : confirmation, mélange par `crypto.getRandomValues`, envoi immédiat, ordre affiché
  ensuite ; ou « Saisir l'ordre d'un tirage fait sur place ».
- Échec réseau : le même ordre est renvoyé par « Réessayer », **jamais retiré au sort**. 409 ou refus : relecture.
- [ ] Tests : « une seule écriture » ; « réessai : même ordre » ; « aucune égalité : aucune section » ; « GET fin
  interdit : départage toujours utilisable » ; « l'ordre envoyé contient exactement les ex æquo ». Commit
  `feat(admin): départage une égalité par tirage au sort`.

### Tâche 5 : fin et réouverture

**Fichiers :** créer `…/fin/{Fin.tsx,Reouverture.tsx,fin.scss}` ; compléter `page.tsx`, tests ;
`e2e/tests/admin/fin.spec.ts`.

**Interfaces :** consomme `ImpactNotice` (lot 14), `ConfirmDialog`.

- Trois blocs : **ce qui manque** (`ImpactNotice`, chaque manque, lien vers les matchs) ; **classement final** (places
  partagées) ; **points** par participant, ou « aucun point » avec le motif servi.
- « Terminer et publier » : inactif tant qu'il manque quelque chose ; la confirmation dit que classement et points
  deviennent publics. 409 (score corrigé entre-temps) : relecture, puis nouvelle confirmation.
- Un score encore sur un téléphone apparaît comme match manquant : le manque le dit (« vérifiez les envois »).
- Terminé : lien vers les résultats publics ; « Rouvrir le tournoi », motif obligatoire (300), « les résultats ne seront
  plus publics ».
- [ ] Tests : « un match restant bloque et se nomme » ; « aucune écriture sans confirmation » ; « 409 : relu » ;
  « réouverture sans motif : aucun appel ».
- [ ] e2e : sur `essai-a-clore-<largeur>`, lire l'aperçu des points, terminer, lire le podium public sans figer de
  nombre, rouvrir avec motif, terminer de nouveau. Commit `feat(admin): termine et rouvre un tournoi`.

### Tâche 6 : vérification du lot

- [ ] `make lint` et `make typecheck` ; `make test-cible T="apps/web/src/api/admin apps/web/src/app"`.
- [ ] `make coverage-diff BASE=feature/administration-competitions` : 100 % du code modifié.
- [ ] `make check-generated` ; `make migrations-check` : sans objet.
- [ ] `make e2e-fixtures`, `make e2e` (jeton e2e du superviseur), `make poids` (aucun poids public en hausse).
- [ ] Contrôle visuel à 375, 768, 1024, 1440 et 1920 px de chaque écran et état.
- [ ] `make devteam-perimetre LOT=13-ecrans-tirage
  PLAN=docs/superpowers/plans/administration-competitions/13-ecrans-tirage.md BASE=origin/feature/administration-competitions` :
  « Périmètre OK ».
- [ ] Rapport : `Statut: DONE|PARTIAL|BLOCKED`, commits, commandes et résultats ; au lot 12 : menu de la fiche (tirage,
  fin) ; `…/fin` ouverte aussi à `resultats`, pour le départage.

---

## À vérifier au lancement

Une capacité **absente** arrête la tâche (signaler).

- Lot 5 : `GET tournois/{id}/tirage?jeu=` (inscrits, présents, têtes, `commence`, version) ; `POST …/tirage/apercu`
  (`ordre`, `matchs`, `version`) ; `POST|DELETE …/tirage` ; `GET tournois/{id}/departages` ;
  `POST phases/{id}/departage` ; `GET|POST|DELETE tournois/{id}/fin` (`manques`, `classement`, `points`).
- Lot 5 : sens de `echange: [a, b]` (places ou inscriptions), à accorder avec `DrawPreview.onEchanger`.
- Lot 4 : `GET tournois/{id}/accueil?jeu=` (`clos`, `version`, `inscrits[].presente|inscrite|pseudo`) et
  `POST …/accueil/cloture` ; `jeu` = le même slug que celui du tirage.
- Lot 3 : `GET tournois/{id}` (`statut`, `statuts_permis`, `version`) et `POST tournois/{id}/statut`.
- Lot 14 : propriétés de `DrawPreview` (`Groupe`, `Participant`, `Issue`) et d'`ImpactNotice` ; son numéro de plan.
- Lot 2 : signature de `e2e/outils/essais.ts`.
- 6a : `appeler`, `ConfirmDialog`, `SortableList`, `connecterAuPanel`.
