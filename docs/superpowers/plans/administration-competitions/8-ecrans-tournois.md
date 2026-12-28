# Lot 8 — Écrans des tournois — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : sous `/admin/tournois`, créer, dupliquer, préparer, prévisualiser, publier et annuler un tournoi depuis un
téléphone, en voyant les conséquences avant d'écrire.

**Architecture** : pages serveur sur `AdminList` et `RecordForm` (6a) ; lectures serveur et écritures navigateur dans
`src/api/admin/tournois*.ts`. Aucune règle métier dans le web : manques, conséquences, champs figés, statuts permis,
conseil de phases et refus viennent de l'API. La fiche a trois vues sur la même adresse : `?vue=fiche` (défaut),
`?vue=phases`, `?vue=apercu` (les sous-dossiers de `[id]/` sont aux lots 9 et 10). Un seul formulaire par vue.

**Stack** : Next.js, React, TypeScript, SCSS, Vitest, Playwright ; aucune dépendance nouvelle.

**Spec** : `docs/superpowers/specs/2026-12-28-6b-administration-competitions-base.md` (§ 5 « Tournois », 13, 16
« Organisation du travail » ; elle fait autorité) ; 4a § 5 (champs), 4b § 5 (phases). Plan de la mission
`administration-competitions`, lot `8-ecrans-tournois` sur 15.

**Critères du § 13** (part tournois) : contenus créés et modifiés sans `make demo` ; écrans de 375 à 1920 px, au
clavier, WCAG 2.1 AA ; poids public inchangé ; 100 % du code modifié couvert.

## Exécution

- **Mission** : `administration-competitions` · **Issue** : à compléter au lancement
- **Branche** : `feature/administration-competitions-8-ecrans-tournois` · **Base** : `feature/administration-competitions`
  · **Profil** : complet
- **Dépendances** (à fusionner avant) : `2-demonstration`, `3-api-tournois`, `14-composants-preparation`.
- `make` dans le worktree du lot. Les lots 9, 10 et 11 travaillent en même temps : ne rien lire ni écrire dans leurs
  dossiers. Un commit par tâche (automatisé, sinon sur demande) : une ligne, Conventional Commits en français, sans
  trailer ni **mention de co-auteur IA**. Jamais sur `develop`, `main` ou la branche de mission, ni `--force`, ni
  `--no-verify`.

## À vérifier au lancement

Lire `schema.d.ts`, `src/composants/admin/**` et les plans 1, 3 et 7. Un écart de nom se suit ; une **capacité absente**
arrête la tâche (signaler), sans la simuler. Les routes ci-dessous sont sous `/api/v1/admin`, écritures avec `If-Match`
et journal ; la spec ne les nomme pas : c'est ce que ce lot attend du lot 3.

- `GET /tournois?q=&statut=&jeu=&page=&tri=&sens=` → `ListeAdmin<{ id, nom, debut, heure, jeux, lieu, statut, inscrits, places }>`.
- `GET /tournois/nouveau`, `GET /tournois/{id}` → `FicheAdmin<ValeursTournoi>` (champs de `DonneesTournoi`) avec `statut`,
  `statuts_permis`, `inscrits`, `figes: string[]` et les choix (jeux, lieux, communautés, départements, règlements).
- `POST /tournois` ; `PUT|DELETE /tournois/{id}` (suppression d'un brouillon seul).
- `POST /tournois/{id}/consequences` (sans effet) → `{ prevenus: number; refus: Record<champ, string[]> }`.
- `GET /tournois/{id}/manques` → `{ manques: { champ, motif, vue: 'fiche' | 'phases', epreuve: number | null }[] }`.
- `POST /tournois/{id}/publication` (422 s'il reste un manque) ; `POST /tournois/{id}/statut` `{ statut }`.
- `GET /tournois/{id}/annulation` → `{ prevenus }` ; `POST` `{ annulation_fr, annulation_en }`.
- `POST /tournois/{id}/duplication` → `{ id }`.
- `GET /tournois/{id}/apercu` → la forme publique `FicheTournoi` (4a), brouillon compris.
- `GET|PUT /tournois/{id}/epreuves/{epreuve}/phases` → `FicheAdmin<{ phases: DonneesPhase[] }>` avec `tire: boolean` et
  `conseil: { inscrits: number; phases: DonneesPhase[] }`.
- Lectures permises à `tournois`, `accueil` **ou** `resultats` ; écritures à `tournois` seul.
- Lot 7 : `ImpactNotice` (propriétés) et le **menu de la fiche** annoncé par la table de contrôle du § 16, absent de la
  liste de ses composants ; il doit recevoir ses entrées en propriété.
- 6a : `lireAdmin`, `appeler`, `ecrireFiche`, `AdminList`, `ConfirmDialog`, `StatusTag`, `SortableList`, `RecordForm`
  (`avantEnregistrer`, `useChamp`, `useFiche`, `apercu`), `BilingualField`, `MediaPicker`, `Moi.permissions`,
  `connecterAuPanel`, comptes `essai-<largeur>`. `POST /medias` accepte le droit `tournois`.
- 4a : composants publics `TournamentHeader`, `TournamentSteps`, `TournamentRules`, `TournamentInfo`.
- Lot 2 : un brouillon avec au moins un manque et un tournoi à venir avec des inscrits.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Lectures et écritures des tournois · `feature/administration-competitions-8-ecrans-tournois`
- [ ] **Tâche 2** Liste
- [ ] **Tâche 3** Fiche et création
- [ ] **Tâche 4** Conséquences et champs figés
- [ ] **Tâche 5** Publier, annuler, dupliquer, supprimer
- [ ] **Tâche 6** Phases
- [ ] **Tâche 7** Aperçu
- [ ] **Tâche 8** Bout en bout et contrôle visuel
- [ ] **Tâche 9** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher **seulement après tests verts** ; à l'interruption, noter l'étape,
les fichiers touchés et la suite sous « Reprise ».

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Attend le lot 14 (`TournamentNav`, `ImpactNotice`), pas le lot 7.
- Écriture qui préviendrait des personnes (date, lieu, annulation) : sans `confirme: true`, 422 `confirmation-requise` avec le nombre d'inscrits et de responsables légaux.
- Dupliquer : `dupliquer(tournoi, *, nom_fr, debut, fin, par)` ; l'écran demande le nom et les dates, l'adresse de la copie en découle.
- Tournois réservés aux tests : `baseEssai(etat, largeur)` de `apps/web/e2e/outils/essais.ts` (lot 2), chargés par `make e2e-fixtures` seul. Aucun test ne fige un nombre public.
- `ECRANS_LIVRES`, `src/api/admin/acces-chemins.ts` et les liens du menu de la fiche : lot 12 seul. Les e2e vont aux écrans par leur adresse.
- Publication et annulation de bout en bout : lot 12, en série. « Terminé » est à l'écran de fin (lot 13).

## Fichiers du lot (exclusifs)

- `apps/web/src/app/(admin)/admin/tournois/*` [nouveau]
- `apps/web/src/app/(admin)/admin/tournois/nouveau/*` [nouveau]
- `apps/web/src/app/(admin)/admin/tournois/[id]/*` [nouveau] (fichiers directs seuls)
- `apps/web/src/api/admin/tournois*.ts` [nouveau]
- `apps/web/e2e/tests/admin/tournois.spec.ts` [nouveau]
- `docs/superpowers/plans/administration-competitions/8-ecrans-tournois.md` (ce plan : Avancement)

Règle commune des nouveaux composants : ce lot n'en crée **aucun** sous `src/composants/` ; les pièces propres à ces
écrans restent des fichiers directs de `tournois/`, `nouveau/` ou `[id]/`, sans sous-dossier. Si l'une doit être partagée,
s'arrêter et le signaler.

## Fichiers en lecture seule

Tout le reste, dont `apps/api/**`, `schema.d.ts`, `src/composants/**`, `src/i18n/**`, `src/styles/**`, `proxy.ts`,
`src/api/admin/{client,types,acces,envois}*.ts`, `(admin)/admin/_menu/**`, `e2e/outils/**`, les pages publiques.

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## Contraintes globales

- Test d'abord, vu en échec. Aucun mock de la base, de l'ORM ni de `fetch` (fausse API `node:http`) ; fabriques. Ne pas
  plier le code à un mauvais test : le signaler. 100 % du code modifié. Ni `retry` ni attente fixe. Tout par `make` ;
  jamais `test-cible` et `coverage-diff` en même temps.
- Panel en français seul : textes dans un `textes.ts` voisin, aucun dans le JSX ; contenus FR et EN côte à côte.
- Composants serveur par défaut ; tokens existants ; BEM `p-admin-tournoi` ; mobile d'abord (375 px puis `mq(md)`) ;
  cibles d'au moins 44 px ; WCAG 2.1 AA ; vert et rouge aux statuts seuls, toujours avec le mot.
- Aucune règle recopiée : bornes depuis `bornes`, refus des 422, figés et statuts permis servis.
- **Pas de lien vers un écran absent** : accueil, tirage, matchs et fin sont ajoutés par le lot 12, comme `ECRANS_LIVRES`.
  Les e2e vont aux écrans par leur adresse. Liens en `<a>`, jamais `Link` ni `router.push` depuis une fiche.
- Aucun participant nommé sur ces écrans : des nombres seuls.

## Points de revue

1. **Jamais d'écriture sans ses conséquences** : lecture des conséquences en panne, rien n'est envoyé. Le nombre de
   prévenus est affiché tel quel, sans détail (responsables de mineurs compris).
2. **Annulation** : publique et avec envoi d'e-mails ; impossible sans motif ni sans le nombre affiché ; pas de double envoi.
3. **Dates et heures** : heure du Bénin, aucun passage par `Date` en fuseau local ; aucun décalage d'un jour.
4. **Lieu** : changer de mode vide les champs des autres modes (le service refuse un texte en trop).
5. **Débordement sur les lots 9 et 10** : aucun `layout`, `loading`, `error`, `not-found` ni sous-dossier dans `[id]/`,
   ni `layout`/`loading` dans `tournois/`.
6. **Réseau qui coupe** : saisie gardée ; duplication ou création sans réponse : dire de vérifier la liste avant de refaire.
7. **Segment `[id]`** : un entier seul, sinon 404 sans appel.
8. **Aperçu** : aucun lien actif vers une page publique d'un brouillon (404), aucun « S'inscrire » actif.

Toute UI : un test e2e **et** un contrôle visuel à 375, 768, 1024, 1440 et 1920 px.

Chemins ci-dessous sous `apps/web/src/` ; `tournois/` = `app/(admin)/admin/tournois/`.

---

### Tâche 1 : lectures et écritures

**Fichiers :** créer `api/admin/{tournois,tournois-ecritures,tournois-types}.ts` ; tests `tournois.test.ts`,
`tournois-ecritures.test.ts`.

**Interfaces :**
- Consomme : `lireAdmin`, `appeler`, `ecrireFiche`, types de `schema.d.ts` (sans `as`).
- Produit : serveur `listerTournois(criteres)`, `lireTournoi(id | 'nouveau')`, `lireApercu(id)`,
  `lirePhases(id, epreuve)` ; navigateur `enregistrerTournoi(id | null, valeurs, version)`, `consequences(id, valeurs)`,
  `manques(id)`, `publier`, `changerStatut`, `lireAnnulation`, `annuler`, `dupliquer`, `supprimer`,
  `enregistrerPhases`. Écritures de fiche → `ResultatEcriture`, les autres → `ReponseAdmin`.
- `versEnvoi(valeurs)` et `versSaisie(servi)` (purs) : label (`officiel` | `homologue` | `communautaire`) ↔ les deux
  booléens ; mode de lieu (`en-ligne` | `annuaire` | `texte`) ; clôture date + heure ↔ date-heure `+01:00` ; image → son id.

- [ ] Tests : « transmet la version en If-Match », « rend le conflit avec la fiche actuelle », « rend les champs d'un
  422 », « un identifiant non entier n'appelle pas l'API », « en ligne n'envoie ni lieu, ni texte, ni département »,
  « un lieu de l'annuaire vide texte et département », « la clôture de 00 h 30 reste le même jour aller et retour »,
  `test.each` des trois labels.
- [ ] Implémenter ; commit `feat(admin): lit et écrit les tournois du panel`.

### Tâche 2 : liste

**Fichiers :** `tournois/{page.tsx,textes.ts,tournois.scss}` et `page.test.tsx`.

**Interfaces :** consomme `listerTournois`, `AdminList`, `StatusTag`, `Moi`.

- Colonnes : nom (principale), date et heure, jeux, lieu, inscrits (« 96 / 128 », sans « / » si plusieurs épreuves ou sans
  places), statut en toutes lettres. Recherche, filtres statut et jeu, tri par date et nom, 50 par page, états vides.
- « + Créer » seulement avec le droit `tournois`. `interdit` : message « Votre rôle ne permet pas cet écran », sans donnée.
- [ ] Tests : « le statut est un mot », « les filtres passent à l'API et survivent à la page suivante », « sans le droit
  tournois, pas de Créer », « interdit sans donnée », « liste vide et filtre sans résultat ».
- [ ] Implémenter ; commit `feat(admin): liste les tournois`.

### Tâche 3 : fiche et création

**Fichiers :** `tournois/FormulaireTournoi.tsx`, `tournois/{Epreuves,Deroule,Reglement,Lieu,ChampHeure}.tsx`,
`tournois/nouveau/page.tsx`, `tournois/[id]/{page.tsx,Fiche.tsx}` et leurs tests.

**Interfaces :** consomme tâche 1, `RecordForm`, `BilingualField`, `MediaPicker`, `SortableList`, menu de la fiche (lot 7).
Produit `FormulaireTournoi({ fiche, id: number | null, droits, avantEnregistrer? })`.

- Une colonne au téléphone, sommaire d'ancres en tête, sections dans cet ordre : Identité (noms, code court à la création
  seulement, communauté, label, catégorie, image) ; Date et lieu (début, fin, heure, mode de lieu) ; Jeux (épreuves
  ordonnées : jeu, joueurs ou teams, titulaires et remplaçants si teams, places) ; Inscriptions (ouverture, clôture, âge,
  participation) ; Présentation ; Déroulé (six étapes au plus, ordonnées) ; Règlement (document, dix points ordonnés au
  plus) ; Informations pratiques. Aucune section repliée : un lien de manque doit atteindre son champ.
- Chaque champ garde l'identifiant `champ-<nom>` de `Field` (`epreuves.0.places`) ; les champs sur mesure aussi.
- `heure` par `ChampHeure` (`useChamp`, `type="time"`) : `Field` n'a pas ce type. Nombres en `inputmode="numeric"`.
- En tête : statut, « Heure du Bénin », auteur et date de la dernière modification. Sans droit `tournois` : lecture seule,
  sans barre. `MediaPicker` : `mediatheque` = droit `contenus`.
- Création : `POST`, puis chargement de la fiche créée.
- [ ] Tests : « crée un brouillon et ouvre sa fiche », « un refus s'affiche au champ et au résumé, saisie gardée »,
  « titulaires demandés pour les teams seules », « six étapes, pas sept ; dix points, pas onze », « ordonner les épreuves
  au clavier, le focus suit », « un 409 montre les différences », « chaque champ porte `champ-<nom>` », « lecture seule ».
- [ ] Implémenter ; commit `feat(admin): crée et modifie un tournoi`.

### Tâche 4 : conséquences avant d'enregistrer, champs figés

**Fichiers :** `tournois/[id]/{Consequences.tsx,Fiche.tsx}`, `tournois/{Epreuves,FormulaireTournoi}.tsx`, tests.

**Interfaces :** consomme `consequences`, `ImpactNotice`, `ConfirmDialog`, `avantEnregistrer`, `figes`.

- Sur un tournoi existant non brouillon, `avantEnregistrer` demande les conséquences. `refus` non vide : rien n'est
  envoyé, messages aux champs. `prevenus > 0` : dialogue « N personnes seront prévenues » avec l'ancienne et la nouvelle
  valeur de date, heure et lieu ; « Annuler » garde la saisie. `prevenus == 0` : enregistrement direct.
- Lecture en panne : rien n'est envoyé, « Conséquences impossibles à calculer. Réessayez. »
- `figes` (jeux, titulaires, catégorie) : champs désactivés, retrait d'épreuve absent, raison écrite à côté (« Figé :
  des inscriptions existent »). Leur valeur part inchangée.
- [ ] Tests : « le dialogue précède toute écriture », « abandonner n'envoie rien et garde la saisie », « panne : aucune
  écriture », « un brouillon n'interroge pas », « figé : désactivé, expliqué, envoyé inchangé », « refus placé au champ ».
- [ ] Implémenter ; commit `feat(admin): montre les conséquences avant d'enregistrer un tournoi`.

### Tâche 5 : publier, annuler, dupliquer, supprimer

**Fichiers :** `tournois/[id]/{Actions.tsx,Manques.tsx,Annulation.tsx,textes.ts}` et tests.

**Interfaces :** consomme tâche 1, `statuts_permis`, `useFiche` (actions inactives tant que la fiche est modifiée).

- Brouillon : « Avant de publier », liste des manques lue à l'ouverture et après chaque enregistrement ; chaque ligne est
  un lien vers son champ (`#champ-<champ>`, ou `?vue=phases&epreuve=<id>#champ-<champ>`) qui y porte le focus. « Publier »
  est inactif (`aria-disabled`, raison liée) tant qu'il en reste ; confirmation ; un 422 recharge la liste.
- « Annuler le tournoi » (si `annule` permis), à l'écart de « Enregistrer » : le dialogue lit d'abord `prevenus`, affiche
  « N personnes seront prévenues », demande le motif FR (obligatoire) et EN (facultatif) ; bouton « Annuler le
  tournoi », fermeture « Ne pas annuler ». Sans nombre, pas de confirmation possible.
- Autres statuts permis (hors `annule`, et `termine` qui est au lot 10) : confirmation ; retour au brouillon : « la page
  publique disparaît ».
- « Dupliquer » : confirmation qui dit que le nouveau tournoi est un brouillon, puis sa fiche. « Supprimer » : brouillon
  seul, confirmation, retour à la liste.
- [ ] Tests : « chaque manque mène à son champ », « publier inactif tant qu'il reste un manque », « le nombre précède la
  confirmation d'annulation », « sans motif, rien », « nombre illisible : rien », « deux touches, un envoi », « un annulé
  n'offre pas l'annulation », « supprimer absent hors brouillon », « dupliquer ouvre la copie », « version périmée dite ».
- [ ] Implémenter ; commit `feat(admin): publie, annule et duplique un tournoi`.

### Tâche 6 : phases

**Fichiers :** `tournois/[id]/{Phases.tsx,page.tsx}` et tests.

**Interfaces :** consomme `lirePhases`, `enregistrerPhases`, `SortableList`, `RecordForm`.

- `?vue=phases&epreuve=<id>` : un jeu à la fois (première épreuve par défaut), sélecteur par liens. Phases numérotées
  dans leur ordre, trois au plus : format, manches (et finale), petite finale, poules, qualifiés, aller-retour ; seuls les
  réglages du format choisi.
- « Conseillé pour N inscrits », écrit en toutes lettres, avec « Appliquer » qui remplit sans enregistrer (confirmation si
  des phases existent). Enchaînement interdit : message de l'API, aucune copie de la règle.
- `tire`, terminé, annulé ou sans droit : lecture seule, avec la raison. Sans épreuve enregistrée : le dire.
- [ ] Tests : « affiche et renvoie les phases dans l'ordre », « monter une phase au clavier », « appliquer n'écrit rien »,
  « refus d'enchaînement au résumé », « tirage fait : lecture seule », « une épreuve d'un autre tournoi : introuvable ».
- [ ] Implémenter ; commit `feat(admin): règle les phases d'un tournoi`.

### Tâche 7 : aperçu

**Fichiers :** `tournois/[id]/{Apercu.tsx,page.tsx}` et test.

**Interfaces :** consomme `lireApercu`, les quatre composants publics de la 4a, sans les modifier.

- `?vue=apercu` : bandeau « Aperçu, non public », langue FR ou EN par liens (`&langue=en`), blocs dans l'ordre de la page
  publique, sans partage, agenda, ni participants. La saisie non enregistrée n'y est pas : le dire.
- [ ] Tests : « un brouillon s'affiche », « la version anglaise est demandée à l'API », « ni partage, ni agenda, ni lien
  vers la page du brouillon ».
- [ ] Implémenter ; commit `feat(admin): prévisualise un tournoi`.

### Tâche 8 : bout en bout et contrôle visuel

**Fichiers :** `apps/web/e2e/tests/admin/tournois.spec.ts`.

Données propres à la largeur (nom unique par projet et passage, compte `essai-<largeur>`). **Aucun tournoi n'est publié**
(les tests publics tournent en même temps) ; publication et annulation réelles : lot 12, en série.

- [ ] Créer un brouillon complet, recharger, modifier, voir son aperçu FR et EN, régler une phase, le dupliquer,
  supprimer les deux ; `/tournois/<adresse>` répond 404 entre-temps.
- [ ] Brouillon de démonstration : un lien de manque porte le focus sur son champ (sans écrire).
- [ ] Tournoi de démonstration avec inscrits : changer la date ouvre le dialogue des prévenus, abandonné ; le dialogue
  d'annulation montre le nombre, abandonné. Relu : rien n'a changé.
- [ ] Réseau coupé (`context.setOffline`) à l'enregistrement : saisie gardée, envoi au retour.
- [ ] À 375 px : parcours au doigt et au clavier, `zonesTropPetites`, la barre ne masque pas le champ actif ; axe
  (`verifierAccessibilite`), aucun débordement aux cinq largeurs ; captures regardées (nom long, six étapes).
- [ ] `make e2e-fixtures`, `make e2e ARGS="tests/admin/tournois.spec.ts"` ; commit `test(admin): parcourt les tournois`.

---

### Tâche 9 : vérification du lot

**Fichiers :** aucun nouveau (corrections dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src/api/admin apps/web/src/app/(admin)/admin/tournois apps/web/src/composants/admin"`
  (étanchéité comprise).
- [ ] `make coverage-diff BASE=feature/administration-competitions` : 100 % du code modifié.
- [ ] `make check-generated` ; `make migrations-check` : sans objet.
- [ ] `make e2e` avec le jeton e2e du superviseur ; `make poids` : poids public inchangé.
- [ ] Périmètre : `make devteam-perimetre LOT=8-ecrans-tournois PLAN=docs/superpowers/plans/administration-competitions/8-ecrans-tournois.md BASE=origin/feature/administration-competitions` ;
  attendu : « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, commits, commandes et résultats ; pour le lot 12 : adresses, entrées
  du menu de la fiche, droits par chemin.
