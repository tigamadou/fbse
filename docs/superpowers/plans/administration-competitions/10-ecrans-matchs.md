# Lot 10 : Écrans des matchs (saisie, horaires, correction) — Plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche, tests d'abord, cases `- [ ]`.

**Objectif** : au téléphone, saisir un score en moins de dix secondes sans jamais le perdre, planifier les matchs et
corriger en sachant ce qui sera effacé.

**Architecture** : écrans sous `(admin)/admin/tournois/[id]/matchs` et `/admin/matchs`. Lectures côté serveur,
écritures par le client du panel (6a) ; les scores passent par `ScorePad` et `Outbox` (lot 7). La fiche d'un match
s'ouvre **dans la page déjà chargée**, sans navigation : elle marche quand le réseau est coupé. Aucune règle sportive
recopiée.

**Stack** : Next.js 16, React 19, TypeScript, SCSS, Vitest, Playwright.

**Spec** : `docs/superpowers/specs/2026-12-28-6b-administration-competitions-base.md`, § 5 « Tirage, scores », § 10, 13
et 16 (elle fait autorité) ; règles sportives : spec 4b § 5 et 8. Mission `administration-competitions`, lot
`10-ecrans-matchs` sur 15. Sans maquette.

**Critères du § 13** : « Terrain » 1 (scores d'un tableau de 16, correction ; le site public suit) et 2 (réseau coupé,
deux arbitres, double envoi) ; « Ensemble » (375 à 1920 px, clavier, WCAG 2.1 AA). Tirage et fin : lot 13.

## Exécution

- **Mission** : `administration-competitions` · **Issue** : à compléter au lancement
- **Branche** : `feature/administration-competitions-10-ecrans-matchs` · **Base** : `feature/administration-competitions`
  · **Profil** : complet
- **Dépendances** (à fusionner avant) : `2-demonstration`, `5-api-matchs`, `7-composants-terrain`.
- `make` dans le worktree du lot. Un commit par tâche, Conventional Commits en français, une ligne, sans trailer ni
  mention d'IA ; jamais sur `develop`, `main` ou la mission ; ni `--force` ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Lectures et écritures des matchs · `feature/administration-competitions-10-ecrans-matchs`
- [ ] **Tâche 2** Liste des matchs prêts et saisie du score
- [ ] **Tâche 3** « Non envoyé », conflit entre arbitres, annulation
- [ ] **Tâche 4** Correction, disqualification, capture
- [ ] **Tâche 5** Horaires et postes
- [ ] **Tâche 6** Vérification du lot

> Reprise : (vide)

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Score : `POST /admin/matchs/{id}/score { envoi, version, … }`. La `version` du corps fait foi ; un `If-Match` est ignoré. Annuler dans les 10 s : `DELETE /admin/matchs/{id}/score/{envoi}`. Aucune route `…/annulation`.
- `MatchPanel` : `id`, `version`, camps toujours nommés, y compris dans le 409 `{ actuel, auteur, le }`. `MatchServi` (public) n'est pas employé par le panel.
- File des envois : l'appareil garde l'identifiant de l'inscription ou du match, les scores ou la présence, la version, l'instant et une empreinte du compte ; jamais un nom ni un motif. Aucun autre compte n'envoie cette file. Déconnexion depuis le panel : confirmation puis `viderEnvois()` ; depuis le site public, rien n'est effacé.
- Tournois réservés aux tests : `baseEssai(etat, largeur)` de `apps/web/e2e/outils/essais.ts` (lot 2), chargés par `make e2e-fixtures` seul. Aucun test ne fige un nombre public.
- `ECRANS_LIVRES`, `src/api/admin/acces-chemins.ts` et les liens du menu de la fiche : lot 12 seul. Les e2e vont aux écrans par leur adresse.
- Tourne avec le lot 13. `BanniereEnvois` habille `EtatEnvois` (lot 7) ; le lot 12 la monte.

## Fichiers du lot (exclusifs)

Aucun composant partagé nouveau : les composants propres à un écran vivent dans son dossier (préfixe `_` hors route).

- `apps/web/src/app/(admin)/admin/tournois/[id]/matchs/**` [nouveau]
- `apps/web/src/app/(admin)/admin/matchs/**` [nouveau]
- `apps/web/src/api/admin/matchs*.ts` [nouveau]
- `apps/web/e2e/tests/admin/scores.spec.ts` [nouveau]
- `docs/superpowers/plans/administration-competitions/10-ecrans-matchs.md` (ce plan : Avancement)

## Fichiers en lecture seule

`apps/api/**`, `apps/web/src/api/schema.d.ts`, `src/api/admin/{client,types,envois,acces}*.ts`, `src/composants/**`,
`src/styles/**`, `src/i18n/**`, `src/proxy.ts`, les autres dossiers de `(admin)`, `e2e/outils/**`, `package.json`.
Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## Contraintes globales

- Test écrit d'abord, vu en échec. Aucun mock de la base, de l'ORM ni de `fetch` (fausse API `node:http`) ; fabriques.
  Ne jamais modifier le code de production pour un mauvais test. 100 % du code modifié couvert. Ni `retry` ni attente
  fixe (les 10 secondes : horloge simulée). Tout par `make`.
- Panel en français seul : textes dans un `textes.ts` voisin, aucun dans le JSX des composants client.
- Tokens seuls, BEM, mobile d'abord (375 px). Cibles d'au moins 44 px, à portée du pouce. Anthracite sur blanc.
- Vainqueur par la graisse et le mot « Vainqueur », jamais la couleur ; vert et rouge pour les statuts seuls.
- Aucun nom de joueur dans `console`, une adresse ou le stockage de l'appareil.
- Navigation entre écrans par `<a>` (règle 6a).
- Heures saisies et affichées à l'heure du Bénin, envoyées avec leur fuseau.

## Points de revue

1. **Score perdu** : rechargement, session expirée, 422, 404, fermeture de la fiche, navigation vers un autre écran.
2. **Mauvais match** : numéro, deux noms et poste dans la fiche ; la liste qui se rafraîchit ne change jamais le match
   ouvert ni ne déplace une ligne pendant qu'on la touche.
3. **Écrasement** : le `ScorePad` reçoit la version vue à l'ouverture, jamais rafraîchie en silence.
4. **Pagination** : plus de 50 matchs prêts, aucun ne manque à la liste ni au filtre par poste.
5. **Droits** : le modérateur saisit mais ne planifie pas ; aucun lien qu'il ne peut ouvrir.
6. **Liens morts** : lien vers l'écran du lot 13 (parallèle) : vérifié au lot 12.
7. 375 px : le bandeau d'envoi ne masque pas « Enregistrer » ; focus et annonce après chaque geste.

Chaque écran : e2e, axe, zones tactiles, clavier, contrôle visuel aux cinq largeurs.

Chemins ci-dessous : `admin/` = `apps/web/src/app/(admin)/admin/`, `api/` = `apps/web/src/api/admin/`.

---

### Tâche 1 : lectures et écritures des matchs

**Fichiers :** créer `api/matchs.ts` (lectures, serveur), `api/matchs-ecritures.ts`, `api/matchs-types.ts` ; tests
`api/matchs*.test.ts`.

**Interfaces** (consomme `lireAdmin`, `appeler`, types de `schema.d.ts`) :

```ts
lireMatchs(tournoi: number, f?: { etat?: string; poste?: string; q?: string; page?: number });
lireTousLesMatchs(page?); lireMatch(id); lireDepartages(tournoi); lirePhases(tournoi, jeu?); lireDisqualification(inscription);
mettreEnDirect(id, actif, version); envoyerCapture(id, fichier, publier, version); retirerCapture(id, version);
planifier(id, horaire, poste, versionHoraire); planifierSerie(phase, donnees, version);
daterJournee(phase, n, horaire, version); disqualifier(inscription, version);
versSaisie(m: MatchPanel): MatchSaisie                       // forme attendue par ScorePad
```

Le score n'a pas de fonction ici : `Outbox` (lot 7) l'envoie.

- [ ] Tests : « `version` au corps pour le direct et la capture, `If-Match` ailleurs » ; « `versSaisie` garde numéro,
  camps nommés, manches, version » ; « identifiant non entier refusé sans appel » ; « introuvable, interdit,
  indisponible distingués » ; « la recherche n'est pas journalisée ».
- [ ] Implémenter, `make typecheck`, commit `feat(admin): lit et écrit les matchs du panel`.

### Tâche 2 : liste des matchs prêts et saisie du score

**Fichiers :** créer `admin/tournois/[id]/matchs/{page.tsx,ListeMatchs.tsx,FicheMatch.tsx,textes.ts,matchs.scss}` et
`admin/matchs/page.tsx` ; tests à côté ; `e2e/tests/admin/scores.spec.ts`.

**Interfaces :** consomme `ScorePad({ match, outbox, onDirect, onDisqualifier, onEnvoye })` et `useOutbox` (lot 7).

- `/admin/matchs` (entrée « Résultats » du menu) : matchs prêts et en direct des tournois en cours, groupés par
  tournoi ; chaque ligne mène à `…/tournois/<id>/matchs#m<numero>`.
- Liste du tournoi : « En direct », « Prêts » (toutes les pages chargées), puis « Terminés » (repliés, page par page) ;
  filtre par poste (mémorisé sur l'appareil) et recherche par numéro ou nom. Une ligne = un bouton pleine largeur :
  « M12 », poste, heure, les deux camps.
- **Trois gestes** : toucher la ligne, toucher un score final, enregistrer (`ScorePad`). La fiche est un panneau plein
  écran de la même page (`#m<numero>`, le retour du téléphone le ferme), **ouvert sans requête**.
- La liste se rafraîchit au retour sur l'onglet, après un envoi et par « Actualiser » ; jamais la fiche ouverte.
- Égalité non départagée : encart « Une égalité bloque la suite » avec un **lien** vers `…/tournois/<id>/fin#departage`.
- [ ] Tests : « ouvrir une fiche n'émet aucune requête » ; « un rafraîchissement ne change pas le match ouvert » ; « 51
  prêts : tous listés » ; « filtre par poste gardé » ; « égalité : un lien, aucune écriture » ; « retour : fiche fermée,
  focus sur la ligne ».
- [ ] e2e : sur le tournoi réservé `essai-en-cours-<largeur>`, saisir tous les scores du tableau de 16 en **trois
  touchers comptés** chacun (durée non assertée) et lire le vainqueur sur `/tournois/<slug>/bracket`. Commit
  `feat(admin): saisit un score en trois gestes`.

### Tâche 3 : « Non envoyé », conflit entre arbitres, annulation

`ScorePad` et `EtatEnvois` portent le conflit, les matchs effacés et le « Annuler » de 10 s ; ce lot les rend
impossibles à manquer dans ses écrans.

**Fichiers :** créer `admin/matchs/_envois/{BanniereEnvois.tsx,textes.ts,envois.scss}` ; compléter la liste ; tests,
`scores.spec.ts`.

**Interfaces :** consomme `EtatEnvois({ onVoir })`, `useOutbox().liste` ; produit `BanniereEnvois()`, autonome :
`EtatEnvois` dont « Voir » ouvre `…/tournois/<id>/matchs#m<numero>` (le lot 12 la monte dans l'habillage).

- La bannière est sur la liste, la fiche et `/admin/matchs`. La ligne d'un match en file porte « Non envoyé » ou « En
  conflit », icône et mot, avec le score saisi ; le titre de l'onglet commence par le nombre d'envois en attente.
- Une ligne en file n'est jamais présentée comme terminée, même après un rafraîchissement.
- « Voir » un conflit ouvre la fiche, où le choix se fait sans présélection.
- [ ] Tests : « la ligne porte Non envoyé et le score » ; « un rafraîchissement ne l'efface pas » ; « titre compté, puis
  rétabli » ; « Voir ouvre le bon match, d'un autre tournoi compris ».
- [ ] e2e : `context.setOffline(true)`, saisir, bannière visible à 375 px, rétablir, score arrivé une fois ; deux pages
  sur le même match, la seconde choisit ; annulation. Commit
  `feat(admin): montre les scores non envoyés et les conflits`.

### Tâche 4 : correction, disqualification, capture

**Fichiers :** créer `…/matchs/{Disqualification.tsx,Capture.tsx}` ; compléter `FicheMatch.tsx`, tests,
`scores.spec.ts`.

**Interfaces :** consomme `ScorePad` (« Corriger », forfait, détail des manches, suites), `ConfirmDialog` (6a).

- Match terminé : « Corriger » du `ScorePad` ; la liste des matchs effacés précède toute écriture ; correction
  destructive jamais mise en attente sur l'appareil.
- Tournoi terminé : « Résultat corrigé le … sera affiché sur le site », motif obligatoire ; si l'API demande de rouvrir,
  son refus est montré avec un lien vers `…/fin`.
- Résultat d'office : non modifiable, dit pourquoi.
- Disqualification (`onDisqualifier`) : lire `joues` et `total`, confirmation des effets sur tout le tournoi,
  irréversible, réseau requis, jamais mise en file.
- Capture : après le score accepté, envoi à part, en ligne ; « Publier » non coché ; refus 422 affiché ; « Retirer ».
- [ ] Tests : « la confirmation dit joués et total » ; « 409 : relecture, aucune seconde écriture » ; « capture refusée :
  le score reste » ; « hors réseau : capture inactive, motif dit » ; « avertissement après la fin ». e2e : corriger une
  demie dont la finale est jouée, voir les matchs effacés avant de confirmer. Commit
  `feat(admin): corrige, disqualifie et joint la capture d'un résultat`.

### Tâche 5 : horaires et postes

**Fichiers :** créer `…/matchs/horaires/{page.tsx,Serie.tsx,Journees.tsx,textes.ts,horaires.scss}` ; horaire d'un seul
match dans `FicheMatch.tsx` ; tests.

- Montré avec la permission `tournois` seulement.
- Par match : heure et poste. En série : phase, début, minutes, postes : « un match toutes les 20 minutes sur 4
  postes ». **Aperçu donné par l'API** (`apercu: true`), avec le nombre d'horaires déjà posés qui seront remplacés, puis
  « Appliquer ». Aucun calcul d'horaire côté écran. Championnat : une date par journée.
- Aucune file : sans réseau ou sur 409, la saisie reste dans le formulaire et le refus est dit.
- [ ] Tests : « l'heure du Bénin part avec son fuseau » ; « rien n'est écrit avant Appliquer » ; « le nombre remplacé est
  dit » ; « panne ou 409 : champs intacts » ; « sans le droit, aucun lien ». e2e à 375 et 1440 px. Commit
  `feat(admin): planifie les matchs un par un ou en série`.

### Tâche 6 : vérification du lot

- [ ] `make lint` et `make typecheck` ; `make test-cible T="apps/web/src/api/admin apps/web/src/app"`.
- [ ] `make coverage-diff BASE=feature/administration-competitions` : 100 % du code modifié.
- [ ] `make check-generated` ; `make migrations-check` : sans objet.
- [ ] `make e2e-fixtures`, `make e2e` (jeton e2e du superviseur), `make poids` (aucun poids public en hausse).
- [ ] Contrôle visuel à 375, 768, 1024, 1440 et 1920 px de chaque écran et état.
- [ ] `make devteam-perimetre LOT=10-ecrans-matchs
  PLAN=docs/superpowers/plans/administration-competitions/10-ecrans-matchs.md BASE=origin/feature/administration-competitions` :
  « Périmètre OK ».
- [ ] Rapport : `Statut: DONE|PARTIAL|BLOCKED`, commits, commandes et résultats ; au lot 12 : `/admin/matchs`, montage de
  `BanniereEnvois`, droits des sous-écrans.

---

## À vérifier au lancement

Une capacité **absente** arrête la tâche (signaler).

- Lot 5 : `GET tournois/{id}/matchs` (`etat`, `poste`, `q`, `page` de 50, `postes`), `matchs`, `matchs/{id}` ;
  `PUT matchs/{id}/direct` ; `POST|DELETE matchs/{id}/capture` ; `PATCH matchs/{id}/horaire` (`version_horaire`) ;
  `POST phases/{id}/horaires` ; `PUT phases/{id}/journees/{n}` ; `GET|POST inscriptions/{id}/disqualification` ;
  `GET tournois/{id}/departages`.
- Lot 5 : les phases et leur `version_horaires` sont lues par `GET tournois/{id}/tirage?jeu=`.
- Lot 5 : `MatchPanel` donne le nombre de manches (BO), le tour et le résultat d'office.
- Lot 7 : `ScorePad`, `MatchSaisie`, `useOutbox`, `EtatEnvois` ; envoi sans `If-Match` ; `ScorePad` exige le motif d'un
  tournoi terminé (sinon propriété à ajouter au lot 7).
- Lot 2 : signature de `e2e/outils/essais.ts`.
- 6a : `appeler`, `ConfirmDialog`, `lireMoi`, `GardeSession`, `connecterAuPanel`.
