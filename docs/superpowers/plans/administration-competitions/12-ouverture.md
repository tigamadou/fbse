# Lot 12 — Ouverture des compétitions — Plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche, tests d'abord.

**Objectif** : écrans de la 6b au menu ; un tournoi mené au téléphone de la création à la fin, avec une coupure, sans
score perdu ni compté deux fois ; droits essayés route par rôle ; critères « Terrain » du § 13 prouvés ; guide de
l'organisateur.

**Architecture** : preuves d'API (pytest) et parcours Playwright ; production limitée au menu, aux droits par chemin, à la
déconnexion et aux défauts trouvés.

**Stack** : pytest, Vitest, Playwright, axe, `make poids`.

**Spec** : `docs/superpowers/specs/2026-12-28-6b-administration-competitions-base.md` (§ 16 « Organisation du travail »,
« Mission 6b » ; elle fait autorité). Plan de la mission `administration-competitions`, lot `12-ouverture`, dernier de 15 lots.
La même spec porte la 6c (`administration-base`), que ce lot ne livre pas.

## Exécution

- **Mission** : `administration-competitions` · **Issue** : à compléter au lancement
- **Branche** : `feature/administration-competitions-12-ouverture` · **Base** : `feature/administration-competitions` · **Profil** : complet
- **Dépendances** (à fusionner avant) : tous les autres lots.
- `make` se lance dans le worktree du lot.
- Un commit par tâche sur la branche du lot : Conventional Commits en
  français, une ligne, sans numéro d'issue, sans trailer, **sans mention de co-auteur IA**. Ni `--force` ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Menu, droits par chemin, aucun lien mort · `feature/administration-competitions-12-ouverture`
- [ ] **Tâche 2** Droits par route et par rôle, mineurs, profil créé sur place
- [ ] **Tâche 3** Aucun score perdu ni compté deux fois, par l'API
- [ ] **Tâche 4** Tournoi entier au téléphone avec coupure, et le site public suit
- [ ] **Tâche 5** Coupures et concurrence dans le navigateur
- [ ] **Tâche 6** Guide de l'organisateur
- [ ] **Tâche 7** Critères, contrôle visuel, poids, README et spec
- [ ] **Tâche 8** Vérification du lot

> Reprise : (vide)

Cocher une tâche **après tests verts** ; en cas d'interruption, noter sous `> Reprise :` l'étape et les fichiers.

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Attend les quatorze autres lots.
- Score : `POST /admin/matchs/{id}/score { envoi, version, … }`. La `version` du corps fait foi ; un `If-Match` est ignoré. Annuler dans les 10 s : `DELETE /admin/matchs/{id}/score/{envoi}`. Aucune route `…/annulation`.
- File des envois : l'appareil garde l'identifiant de l'inscription ou du match, les scores ou la présence, la version, l'instant et une empreinte du compte ; jamais un nom ni un motif. Aucun autre compte n'envoie cette file. Déconnexion depuis le panel : confirmation puis `viderEnvois()` ; depuis le site public, rien n'est effacé.
- Terminer : `POST /admin/tournois/{id}/fin` ; rouvrir : `DELETE /admin/tournois/{id}/fin` avec un motif. L'aperçu donne les points nationaux ; l'écran dit que les points de circuit suivent au calcul du circuit. Lecture ouverte à TOURNOIS et RESULTATS.
- « Majeur, pièce vérifiée » rend un profil public et change des nombres figés ailleurs : prouvé en tests unitaires et d'API, et de bout en bout au lot 12, en série.
- Monte `BanniereEnvois` dans la mise en page du panel et y branche la confirmation de déconnexion. Rien à changer sous `(site)/compte/`.
- tigamadou/fbse#355 et tigamadou/fbse#302 restent ouvertes : 6c.
- À faire par le porteur : essai réel, à une main et en plein soleil.

## Fichiers du lot (exclusifs)

Globs de la spec, règle commune des composants, puis ajouts (tests d'API, cases de la spec ; aucun autre lot actif) :

- `apps/web/src/app/(admin)/**`
- `apps/web/src/composants/admin/**`
- `apps/web/src/api/admin/**`
- `apps/web/e2e/tests/**`
- `docs/administration.md`
- `docs/superpowers/specs/README.md`
- `apps/web/src/app/[langue]/(demo)/demo/composants/admin/**`
- `docs/composants/c-admin-*.md`
- `apps/api/apps/administration/tests/test_matrice_droits.py`
- `apps/api/apps/tournois/tests/droits_attendus.py`
- `apps/api/apps/inscriptions/tests/droits_attendus.py`
- `apps/api/apps/matchs/tests/droits_attendus.py`
- `apps/api/apps/circuits/tests/droits_attendus.py`
- `apps/api/apps/classements/tests/droits_attendus.py`
- `apps/api/apps/reclamations/tests/droits_attendus.py`
- `apps/api/apps/tournois/tests/test_droits_competitions.py` [nouveau]
- `apps/api/apps/inscriptions/tests/test_terrain_mineurs.py` [nouveau]
- `apps/api/apps/matchs/tests/test_terrain_scores.py` [nouveau]
- `apps/web/src/i18n/dictionnaires/admin-competitions.*` (textes fautifs)
- `apps/web/e2e/outils/prechauffage.ts`
- `docs/superpowers/specs/2026-12-28-6b-administration-competitions-base.md` (cases « Terrain » du § 13 seules)
- `docs/superpowers/plans/administration-competitions/12-ouverture.md` (ce plan : Avancement)

## Fichiers en lecture seule

Tout le reste, dont la production de `apps/api/**`, `apps/web/src/{styles,config,fiches}/**`, `apps/web/src/proxy*.ts`,
`apps/web/src/app/[langue]/**` (hors démonstrations ci-dessus), `schema.d.ts`, le reste de `apps/web/e2e/outils/`,
`apps/web/poids/**`, `scripts/**`, `make/**`. Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.
Aucune action à risque prévue.

## Contraintes globales

- Test d'abord, vu en échec (une preuve verte d'emblée : casser son sujet, puis rétablir) ; ni mock de la base ni de
  l'ORM ; fabriques ; 100 % du code modifié couvert ; ni `retry` ni attente fixe (`expect.poll` borné) ; jamais de code
  de production changé pour faire passer un test.
- Panel en français seul, rien de lui dans une page publique ; aucun plafond de poids relevé ; rien de la 6c.
- E2e qui écrivent : données créées par le test, préfixe par largeur, identités inventées ; aucun nombre public figé,
  réglage ou droit partagé modifié, ni relevé lancé. Aucun numéro de version légale.

## Points de revue

1. **Rejeu** : un même `envoi` rend la même réponse, même à version périmée ; après « Annuler » ou une correction par un
   autre, il ne réapplique rien.
2. **Réponse perdue** (le serveur a écrit, le téléphone n'a rien reçu) : le vrai risque de double compte.
3. **Refus au renvoi** (403, 422, suites, tournoi terminé, session expirée) : gardé et dit, jamais jeté.
4. **Mauvais match** : chaque score renvoyé est sur son match.
5. **Déconnexion** et téléphone partagé avec des scores non envoyés.
6. **Mineur ou âge inconnu** : aucune route ne l'engage ; rien sur lui hors « accord manquant », journal et site compris.
7. **Dates** : « aujourd'hui » est celui de Porto-Novo ; aucun test ne dépend de l'heure.
8. **Liens morts** selon le rôle ; **voisinage** : le tournoi terminé paraît dans `/resultats`, la suite e2e passe deux fois.

Pour toute UI : test de bout en bout **et** contrôle visuel à 375, 768, 1024, 1440 et 1920 px.

---

### Tâche 1 : menu, droits par chemin, aucun lien mort

**Fichiers :**
- Modifier : `apps/web/src/app/(admin)/admin/_menu/ecrans.ts`, `apps/web/src/api/admin/acces-chemins.ts`,
  `apps/web/e2e/tests/admin/ecrans.json`, `apps/web/e2e/tests/admin/ecrans.spec.ts`, `apps/web/e2e/outils/prechauffage.ts`,
  `apps/web/src/app/(admin)/admin/layout.tsx`
- Test : `apps/web/src/app/(admin)/ecrans.test.ts`, `apps/web/src/api/admin/acces-chemins.test.ts`, tests à côté des sources

**Interfaces :**
- Consomme : `ECRANS_LIVRES`, `permissionsRequises(chemin): readonly string[]` (« l'une d'elles »), catalogue
  d'`AdminMenu`, les écrans des lots 8 à 11, `BanniereEnvois` (lot 10, `admin/matchs/_envois/`).
- Produit : `ECRANS_LIVRES` avec `/admin/tournois`, `/admin/matchs`, `/admin/circuits`, `/admin/classements` (chacun
  si sa page existe) ; `permissionsRequises` à segment variable ; menu de la fiche : accueil, tirage, matchs, fin.

| Chemin | L'une des permissions |
|---|---|
| `/admin/tournois`, `/admin/tournois/*` (fiche) | tournois, resultats, accueil |
| `/admin/tournois/nouveau`, `…/*/tirage` | tournois |
| `…/*/accueil` | accueil |
| `…/*/matchs`, `/admin/matchs` | resultats |
| `…/*/fin` | celle que la route de fin du lot 5 déclare |
| `/admin/circuits` | tournois |
| `/admin/classements` | releves |

- [ ] **Étapes 1 et 2** : tests vus en échec : `test.each` de ce tableau (« /admin/matchsX n'exige rien de matchs ») ;
  « chaque `page.tsx` de `(admin)` a sa ligne dans `ecrans.json`, aucune ligne morte » ; « chaque entrée du catalogue dont
  l'écran existe est allumée, aucune autre ».
  Puis implémenter ; une ligne par écran de la 6b dans `ecrans.json` (`roles`, `exemple` pour `[id]`).
- [ ] **Étape 3** : dans `ecrans.spec.ts`, ajouter `test_liens` : pour chaque rôle et chaque écran admis, tout
  `a[href^="/admin"]` mène à 200 (ni 404 ni 403) ; rédacteur : 403 sur chaque écran de la 6b, aucune entrée
  « Compétitions ».
- [ ] **Étape 4** : monter `BanniereEnvois` dans `admin/layout.tsx` : un score « Non envoyé » reste visible et repart
  depuis tout écran du panel, sans bannière en double (test : « la bannière suit hors des matchs »).
- [ ] **Étape 5** : vert ; commit `feat(admin): ouvre les compétitions au menu`.

---

### Tâche 2 : droits par route et par rôle, mineurs, profil créé sur place

**Fichiers :**
- Créer : `test_droits_competitions.py`, `test_terrain_mineurs.py`
- Modifier : `test_matrice_droits.py`, les `droits_attendus.py` listés

**Interfaces :** consomme `ATTENDU: dict[tuple[str, str], frozenset[str]]`, `get_resolver()`, `joueurs.garde.peut_jouer`,
les routes `admin/` des lots 3 à 6. Produit : des inventaires que la 6c complétera.

- [ ] **Étape 1** : `test_matrice_droits.py` couvre chaque route de la 6b (objets fabriqués) : anonyme, sans rôle, sans
  code, suspendu, retiré → 404 ; rôle non admis → 403, rien d'écrit ; case décochée → effet immédiat ; `no-store`.
- [ ] **Étape 2** : `test_droits_competitions.py`, recopié à la main du § 6 de la 6a, sans appeler `autorise` :
  - tournois, phases, tirage, horaires, circuits : super administrateur et organisateur ; scores, corrections, forfaits,
    accueil, ajout, majorité vérifiée, e-mail confirmé, QR : les mêmes et le modérateur ; relevés : super administrateur ;
    rédacteur : rien ;
  - `test_accueil_ne_dit_que_accord_manquant` : aucune réponse d'accueil ne porte date de naissance, ni e-mail ou nom
    d'un responsable ;
  - `test_ecriture_sans_version` : chaque écriture sur un objet existant, sans `If-Match` → 428, hors liste close justifiée.
- [ ] **Étape 3** : `test_terrain_mineurs.py` :
  - chaque écriture de `tournois`, `inscriptions`, `matchs` est classée `ENGAGE_UN_JOUEUR` ou `SANS_JOUEUR` ; non
    classée, elle échoue ;
  - chaque route `ENGAGE_UN_JOUEUR` (inscrire, pointer, ajouter, liste collée, aligner, tirer), avec un mineur sans accord
    puis un âge inconnu : refus, rien de créé ; accord retiré après l'inscription : pointage et tirage bloqués ;
  - aucune route du panel de la 6b ne crée ni ne modifie un accord ;
  - `test_profil_sur_place_invisible` : après `creer_sur_place`, son pseudo n'est dans aucune réponse des `GET` publics
    (annuaire, profil → 404, tournoi, bracket, résultats, sitemap, états) ni au journal ; vérifié, l'annuaire le montre.
- [ ] **Étape 4** : un défaut de route ou de service est signalé avec son test, jamais contourné ; vert
  (`make test-cible T="apps/api/apps"`) ; commit `test(admin): essaie les droits et les mineurs sur le terrain`.

---

### Tâche 3 : aucun score perdu ni compté deux fois, par l'API

**Fichiers :** créer `apps/api/apps/matchs/tests/test_terrain_scores.py`.

**Interfaces :** consomme `POST /admin/matchs/{id}/score { a, b, forfait, manches, version, envoi, effacer_suites,
motif }`, 409 `{ genre: 'concurrente'; actuel }` ou `{ genre: 'suites'; matchs }`, `annuler_saisie(match, envoi)`,
`preparer_fin`, les routes publiques `bracket`, `matchs`, `resultats`.

Aide commune `etat(tournoi)` : scores, manches, vainqueurs, camps, places, points, entrées de journal.

- [ ] Tests, chacun comparant `etat` avant et après :
  - `test_double_envoi` : même réponse, `etat` et `ETag` du bracket inchangés, une seule entrée de journal ;
  - `test_rejeu_apres_le_match_suivant` (ni 409 ni effet), `…_apres_annulation`, `…_apres_correction` ;
  - `test_annuler_apres_dix_secondes` : refusé (horloge injectée) ;
  - `test_deux_arbitres` : même version → un écrit, l'autre 409 `concurrente` ; après choix, un seul score ;
  - `test_envois_simultanes` : deux fils (`django_db(transaction=True)`), même `envoi` puis deux différents : une écriture ;
  - `test_refus_ne_change_rien` : suites non confirmées, match annulé, tournoi terminé sans motif ;
  - `test_tableau_de_16` : 15 matchs, envois doublés, ordre mêlé : places 1 à 16, 15 scores, 15 entrées ; classement et
    points après la fin égaux à un calcul écrit dans le test.
- [ ] Vert ; commit `test(matchs): prouve qu'aucun score n'est perdu ni compté deux fois`.

---

### Tâche 4 : tournoi entier au téléphone, et le site public suit

**Fichiers :** créer `apps/web/e2e/tests/admin/terrain.spec.ts` et `apps/web/e2e/tests/admin/terrain-outils.ts`.

**Interfaces :** consomme `connecterAuPanel`, `zoneTactile`, `accessibilite.ts`, les écrans des lots 8 à 10.

Projet `375` seul (condition commentée), organisateur réservé à la largeur, noms uniques par exécution. Deux épreuves
individuelles, élimination simple en BO1 : 16 et 4 participants.

- [ ] Créer le tournoi (date du jour), les deux épreuves et leurs phases ; lire la liste « ce qui manque » avant qu'elle
  soit vide ; prévisualiser ; publier. La page publique paraît (`expect.poll`, 60 s).
- [ ] Coller 20 pseudos nouveaux : tous « âge à vérifier », aucun inscrit, aucun public. Vérifier les 20 un par un. Ajouter
  une 21e personne sans vérifier : « accord manquant », **aucun bouton** pour pointer, rien d'autre sur elle.
- [ ] Pointer les 20, **un geste chacun** ; compteur « 20 / 20 » ; recherche par pseudo.
- [ ] Clore l'accueil ; têtes de série ; aperçu ; échanger deux places par deux touchers ; valider ; démarrer.
- [ ] Saisir 8 matchs : **trois gestes** chacun (ouvrir, « + », « Enregistrer ») ; le résumé nomme le vainqueur avant.
  Un score se lit sur `/tournois/<slug>/bracket` et `…/bracket/affichage`, ouverts dans un autre contexte, sans
  rechargement, en moins de 35 s (`expect.poll`, borne 35 s).
- [ ] **Coupure** : `context.setOffline(true)` ; saisir un match prêt : « Non envoyé » ; fermer la page, `setOffline(false)`,
  rouvrir : le score part seul, une fois. Puis **réponse perdue** : `page.route` fait `route.fetch()` puis
  `route.abort()` : « Non envoyé », renvoi, un seul score.
- [ ] Saisir le reste (18 matchs en tout) ; corriger un score dont le match suivant est joué : la liste des matchs effacés
  est montrée, puis ils sont rejoués.
- [ ] « Terminer » : contrôle, aperçu du classement et des points, publication. Sur le site : statut terminé, podium,
  `/resultats`, fiche d'un match ; vainqueur en gras, même couleur que le perdant.
- [ ] Contrôle final par l'API : chaque match porte le score attendu par le test, aucun autre. Puis dupliquer, publier la
  copie et l'annuler avec un motif.
- [ ] À chaque écran du parcours : axe, aucun débordement horizontal, chaque action à 44 px (`zoneTactile`), capture
  `resultats/captures/terrain-<étape>.png`.
- [ ] `make e2e ARGS="tests/admin/terrain.spec.ts --project=375"` vert, **deux fois de suite** ; commit
  `test(web): mène un tournoi entier au téléphone`.

---

### Tâche 5 : coupures et concurrence dans le navigateur

**Fichiers :** créer `apps/web/e2e/tests/admin/terrain-reseau.spec.ts` (outils de la tâche 4) ; corrections dans les
fichiers du lot.

**Interfaces :** consomme `Outbox` (`envoyer(envoi)` ; `envoye`, `non-envoye`, `conflit`) et la bannière du lot 10.
Sans refaire les e2e du lot 10 : ici, ce qui traverse comptes, pages et site.

- [ ] « deux arbitres » : A hors réseau saisit 1–0, B saisit 0–1 ; au retour A choisit, dans les deux sens ; le site porte
  le choix, jamais d'écrasement silencieux.
- [ ] « session expirée » : cookie du panel effacé hors réseau : le score reste, le code est redemandé, il part une fois.
- [ ] « refus au renvoi » : match effacé ou tournoi terminé entre-temps : score gardé avec sa raison.
- [ ] « annuler » après envoi : le score disparaît aussi du site.
- [ ] « déconnexion » : brancher `viderEnvois()` (et `nonEnvoyes()`, perte confirmée) ; un autre compte du même appareil
  n'envoie rien. La déconnexion est sur le site public, hors globs et sans import possible du panel : **arbitrage requis**
  avant la tâche.
- [ ] « pointage coupé » : « non envoyé » visible, jamais « présent » avant la réponse.
- [ ] Vert ; commit `test(web): coupe le réseau et double les arbitres pendant la saisie`.

---

### Tâche 6 : guide de l'organisateur

**Fichiers :** modifier `docs/administration.md` (créé par la 6a).

Sans terme technique ; libellés **exactement** ceux des écrans ; ni adresse réelle, identifiant ou capture. Ajouter « Tenir un tournoi » :

1. Avant le jour : créer ou dupliquer, formats, ce qui manque, publier, changer date ou lieu (qui est prévenu), annuler.
2. Accueil : pointer, alertes, ajouter sur place, coller une liste, « accord manquant » (les deux seules issues), pièce
   regardée **sans copie ni numéro**, QR de réclamation.
3. Tirage : clore, absents, têtes de série, échanger, valider, démarrer, refaire.
4. Matchs : saisir, annuler (10 secondes), en direct, forfait, horaires et postes, égalité, corriger.
5. **Sans réseau** : « Non envoyé », ne pas se déconnecter, choisir en cas de conflit, quoi noter sur papier.
6. Terminer ; circuits et relevés (qui peut en lancer un).
7. Qui peut quoi ; ce qui n'est pas encore là (6c), sans détail.

- [ ] Refaire à la lettre les points 1 à 4 et 6 avec un compte organisateur ; corriger à
  tout écart ; mettre à jour le tableau des droits du guide.
- [ ] Cocher ; commit `docs(administration): explique comment tenir un tournoi`.

---

### Tâche 7 : critères, contrôle visuel, poids, README et spec

**Fichiers :** README des specs, spec 6b (cases seules), corrections dans les fichiers du lot.

- [ ] Critères « Terrain » du § 13, un par un, chacun avec le nom du test dans le rapport ; une case n'est cochée que si
  sa preuve est verte :

| Critère « Terrain » | Preuve |
|---|---|
| Une main à 375 px : pointer 20, tirer, saisir un tableau de 16, corriger, terminer ; le site suit | tâche 4 |
| Réseau coupé, deux arbitres, double envoi : rien de perdu ni doublé | tâches 3, 4, 5 |
| Ni pointer, aligner, inscrire un mineur sans accord, ni accepter à sa place | tâche 2, routes de la 6b |
| Profil créé sur place public nulle part avant vérification | tâches 2 et 4 |

- [ ] Ne cocher ni « Base et demandes », ni « Ensemble » (6c) ; le rapport dit ce qui en est prouvé pour la 6b.
- [ ] Contrôle visuel à 375, 768, 1024, 1440 et 1920 px : captures d'`ecrans.spec.ts` et des tâches 4 et 5 (vide,
  erreur, conflit, « Non envoyé », QR plein écran). Clavier : accueil, tirage, saisie, ordre des étapes, dialogues. Une
  main et plein soleil sur un vrai téléphone : **à faire par le porteur**.
- [ ] « 128 joueurs en quinze minutes » : une fois à la main, liste collée de majeurs, pointage, clôture, tirage ; durée
  et gestes dans le rapport. Aucune assertion de temps.
- [ ] Poids : `etancheite.test.ts` vert.
- [ ] README : la ligne 6b reste une seule spec ; noter « compétitions livrées, base et demandes (6c) à venir ». Garder les
  points sur la mise en ligne obligatoire, les signalements et tigamadou/fbse#355 ; n'ajouter qu'un point réellement ouvert.
  Ne clore ni tigamadou/fbse#355 ni tigamadou/fbse#302.
- [ ] Cocher ; commit `docs(specs): coche les critères de terrain livrés par la 6b`.

---

### Tâche 8 : vérification du lot

- [ ] `make lint`, `make typecheck`, `make test-cible T="apps/api/apps apps/web/src"`.
- [ ] `make coverage-diff BASE=feature/administration-competitions` (pas en même temps que `test-cible`).
- [ ] `make check-generated`, `make migrations-check` (rien d'attendu).
- [ ] `make e2e-fixtures`, `make e2e` en entier (jeton e2e du superviseur), `make poids`.
- [ ] `make devteam-perimetre LOT=12-ouverture PLAN=docs/superpowers/plans/administration-competitions/12-ouverture.md
  BASE=origin/feature/administration-competitions` : « Périmètre OK ».
- [ ] Rapport : `Statut: DONE|PARTIAL|BLOCKED`, commits, commandes et résultats, critères sans preuve, défauts hors lot.

---

## À vérifier au lancement

- 6a : `ECRANS_LIVRES`, `permissionsRequises`, `AdminMenu`, journal, `VueAdmin`, `viderSaisies`, `connecterAuPanel`,
  organisateur de démonstration par largeur.
- 6a, lot 18 : `ecrans.{json,test.ts,spec.ts}`, `test_matrice_droits.py` et ses objets pour les routes à paramètre.
- 6b-1 : `manques`, `creer_sur_place`, `verifier_majorite`, `saisir(envoi=)`, `preparer_fin`, `peut_jouer`, horloge.
- 6b-3 à 6 : routes, permissions et `droits_attendus.py`.
- 6b-5 et 7 : annulation d'un score, `DELETE …/score/{envoi}`.
- 6b-7 : `Outbox`, `viderEnvois`, `ScorePad`, `CheckInList`, `DrawPreview`.
- 6b-8 à 11 : adresses, libellés, menu de la fiche, `BanniereEnvois`, conditions d'heure pour pointer et tirer.
- 4a et 4b : adresses publiques, rafraîchissement du bracket et de l'affichage.
