# Inscription aux tournois, API du compte — Plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche, tests d'abord.

**Objectif** : l'API dit à un visiteur ce qu'il peut faire sur un tournoi, laisse un compte s'inscrire, se retirer et
composer sa team, et lui rend ses tournois.

**Architecture** : vues minces dans `apps/inscriptions/{views,serializers,routes}.py`, au-dessus des services du lot
`1-inscriptions`. Les vues lisent le corps, limitent, traduisent les refus en statuts. Aucune règle d'inscription
réécrite, aucune écriture hors des services, aucune migration ni page.

**Stack** : Django 6.1, DRF, drf-spectacular, PostgreSQL 18, Redis, pytest.

**Spec** : `docs/superpowers/specs/2026-12-28-5b-inscription.md` (§ 5, 6, 9, 12, 15 ; elle fait autorité). Plan de la
mission `inscription`, lot `5-api-inscription` sur 11.

## Exécution

- **Mission** : `inscription` · **Issue** : à compléter au lancement
- **Branche** : `feature/inscription-5-api-inscription` · **Base** : `feature/inscription` · **Profil** : complet
- **Dépendances** (à fusionner avant) : `1-inscriptions`.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche sur la branche du lot : une ligne, Conventional Commits en français, sans
  numéro d'issue ni trailer, **jamais de mention de co-auteur IA**. Sinon, aucun commit sans demande. Jamais sur
  `develop`, `main` ou `feature/inscription`, ni `--force`, ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Lire ce qu'on peut faire sur un tournoi · `feature/inscription-5-api-inscription`
- [ ] **Tâche 2** S'inscrire et se retirer, seul
- [ ] **Tâche 3** Lire la composition d'une team
- [ ] **Tâche 4** Inscrire, recomposer et retirer une team
- [ ] **Tâche 5** Mes tournois
- [ ] **Tâche 6** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher **seulement après tests verts** ; en cas d'interruption, noter sous
`> Reprise :` l'étape, les fichiers touchés et la suite.

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- `MonInscription.epreuves[]` gagne `retirable: boolean`, `accord_attendu: boolean` et `alignement: { team: TeamCitee; retrait_possible: boolean } | null`. `empeche: 'accord'` n'existe pas : un mineur sans accord peut demander, sans place. Les pages ne comparent aucune date.
- `Composition` gagne `inscrite`, `modifiable` et `version`. `PUT …/composition { jeu, team, titulaires, remplacants, reglement, certifie, cle, version }` crée (201) ou recompose (200), et rend `{ etat }` ; une version dépassée répond 409 `composition-changee`, vérifiée sous le verrou : un aligné qui s'est retiré n'est jamais remis sans que le capitaine le voie.
- `DELETE …/inscription { jeu, team? }` rend 200 `{ etat }` : avec `team`, la team ; sans, le joueur connecté, ou son alignement.
- `GET /compte/tournois` rend `{ a_venir: LigneInscription[]; passes: LigneInscription[]; total_passes; page; par_page }`, avec `LigneInscription = { tournoi: { slug, nom, langue, debut, fin }; jeu; team: TeamCitee | null; etat; retirable }`.
- Un compte sans joueur reçoit 404 à l'écriture. Une case obligatoire non cochée répond 422.

## Fichiers du lot (exclusifs)

Aucun composant nouveau.

- `apps/api/apps/inscriptions/serializers.py` (existe depuis la 4a : participants)
- `apps/api/apps/inscriptions/views.py`
- `apps/api/apps/inscriptions/routes.py` (créé vide et relié par le lot 1)
- `apps/api/apps/inscriptions/tests/test_api*.py`
- `apps/api/openapi.yaml` (généré : `make generate`)
- `apps/web/src/api/schema.d.ts` (généré : `make generate`)
- `docs/superpowers/plans/inscription/5-api-inscription.md` (ce plan : Avancement)

## Fichiers en lecture seule

- `apps/api/apps/inscriptions/{urls,models,services,nombres,lecture,pages,formulaires}.py`, `templates/**`, les autres
  tests et fabriques d'`inscriptions` (au lot 4, **actif en même temps** : `urls.py`, pages, formulaires)
- `apps/api/apps/{comptes,accords,noyau,joueurs,teams,tournois,selections,images,jeux,liens}/**`
- `apps/api/config/**`, `apps/web/**` hors `schema.d.ts`, `docker/**`, `make/**`, `compose*.yml`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## À vérifier au lancement

Les noms du code amont et ses « Arbitrages reçus » l'emportent. Une fonction **absente** arrête la tâche qui en dépend
(signaler, ne pas recoder la règle dans la vue).

Au contrat du § 15, à coder par le lot 1 :

- `services.demander(joueur, epreuve, *, certifie=False, source="compte") -> Inscription`
- `services.se_retirer(inscription, par)` ; `inscrire_team(team, epreuve, par, titulaires, remplacants)`
- `services.changer_composition(inscription, par, titulaires, remplacants)` ; `alignables(team, epreuve) -> (list[Joueur], bool)`
- `services.perimer()` ; les lectures de places l'appellent-elles déjà ? (sinon les vues l'appellent)
- `services.InscriptionRefusee.code` ; états `attente-courriel`, `attente-accord` ; `Inscription.cle_envoi`

**Absent du contrat, à demander au lot 1** (formes proposées, toutes en requêtes constantes) :

- `demander(..., cle: UUID | None = None)` : enregistre `cle_envoi` sous le verrou du tournoi ; la même clé pour le même
  joueur et la même épreuve rend l'inscription existante ; la clé d'un autre ne lève jamais `IntegrityError`.
- `empechements(joueur | None, epreuves) -> dict[int, str | None]` (clé : pk de l'épreuve) ; sans joueur, seuls `ferme`
  et `complet`. Un mineur qui peut déposer une demande n'est pas « empêché » (`accord`).
- `teams_gerees(joueur, epreuves) -> dict[int, list[Team]]` : capitaine du jeu ou manager actuel.
- `quitter_composition(inscription, joueur)` : un aligné se retire seul sans retirer la team.
- `modifiables(inscriptions) -> set[int]` : celles qu'on peut encore recomposer ou quitter (clôture, tirage).

Amont :

- 5a : `comptes.views.{VueCompte, lire_corps, refus, limiter}` (422 `{champs}`, 429, `csrf_protect`, `never_cache`) ;
  `noyau.limites.prendre(famille, cles, duree)`, `Utilisateur.joueur` (null possible) ;
  `selections.mineurs.{RegleMineurs.charger, cas, Cas}`, `joueurs.lecture.public(joueur, regle)`.
- 4a : `tournois.lecture.{publies, langue_du_tournoi}`, `Tournoi.{debut, fin, categorie}`,
  `TournoiJeu.{participants, titulaires, remplacants, places}`, `inscriptions.nombres.inscrits_par_epreuve`.
- Tests : fabriques d'`inscriptions`, `comptes`, `teams` ; aide de concurrence d'`inscriptions/tests`.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM ; fabriques ; cache réel. Ne pas changer
  le code de production pour un mauvais test (le signaler). 100 % du code modifié couvert. Ni `retry` ni attente fixe.
  Commandes par `make` (et `git`).
- `filterwarnings = error`, `mypy` strict, `ruff` avec `S`. Aucune dépendance, aucune migration.
- **Aucune réponse en cache**, succès, refus, 403, 404 et 405 compris : `never_cache` sur chaque route.
- Le schéma ne contient jamais le mot « mineur » (nom, aide, docstring).
- Tout commit qui change l'API lance `make generate` et commite les deux fichiers générés.
- Énumérations (`etat`, `code`, `certification`) décrites en ligne (modèle : `RoleField` de `joueurs/serializers.py`) :
  `--fail-on-warn` refuse les noms en collision.

## Décisions

**Socle** : toutes les vues héritent de `VueCompte`. `GET …/inscription` reste `AllowAny` ; toute autre méthode exige
`IsAuthenticated` (anonyme : 403). CSRF sur `POST`, `PUT`, `DELETE`. Rien ne désigne « moi » dans l'adresse ou le
corps : tout part de `request.user`. Champs en trop ignorés.

**Statuts** : tournoi absent ou brouillon, jeu hors du tournoi, team inconnue : 404. Corps mal formé : 422 `{champs}`.
Refus d'un service : 409 `{code}`, sans message. Limite : 429, `prendre("inscription", {"compte:<pk>": 30}, 3600)` sur les
écritures, **par compte et non par adresse IP** (une salle en partage une seule). Compte sans joueur : écritures et
composition en 404 ; la lecture le traite comme sans inscription ni team.

**État servi** : `inscrite` et `presente` → `inscrit` ; `retiree` → `retire` ; `attente-*` tels quels. Plusieurs lignes
du joueur dans une épreuve : la non retirée l'emporte.

**Lecture cohérente** : `perimer()` **avant** `selections.lecture.instantane()` (il écrit), lecture à l'intérieur.

**Compléments au § 15** (demandés par les lots 7 et 9, à tenir à l'identique) :

| Point | Forme |
|---|---|
| `MonInscription.epreuves[]` | gagne `alignement: {team: {slug, nom, tag}, retrait_possible} \| null` : la team qui aligne le joueur |
| `Composition` | gagne `inscrite` et `modifiable` (booléens, par `modifiables`) |
| `DELETE …/inscription` | `{jeu, team?}` → 200 `{etat: "retire"}`. Sans `team` : soi-même ; avec : la team entière |
| `PUT …/composition` | `{jeu, team, titulaires, remplacants, reglement, certifie, cle}` ; `reglement: true` exigé à la création seule ; `certifie` et `cle` facultatifs, sans effet (le `PUT` est idempotent) ; 201 ou 200 `{etat}` |

## Points de revue

1. **Fuite par la composition** : un membre non alignable n'apparaît nulle part (`membres`, `choisis`, corps d'erreur) ;
   inconnu, non-membre et non alignable donnent un refus identique à l'octet ; aucun compte de non alignables.
2. **Mineurs** : `attente-accord` n'entre dans aucun `places.prises`, aucune réponse ne donne un rang d'attente.
3. **Ordre des contrôles** : « qui gère la team » est vérifié avant toute lecture de ses membres.
4. **Double envoi** : deux requêtes simultanées, une ligne, deux réponses égales ; jamais de 500.
5. **Concurrence** : la dernière place ne part qu'une fois ; aucune vue ne compte pour décider avant le service.
6. **Cache et CSRF** : `no-store` partout ; aucune écriture sans jeton.
7. **Requêtes** : constantes quel que soit le nombre d'épreuves, de teams, de membres et d'inscriptions.
8. `perimer()` dans un `GET` : sa durée croît avec les places échues (tâche arrêtée) ; hors de l'instantané.

Aucune interface : e2e et contrôle visuel (375 à 1920 px) aux lots 8, 9, 11.

---

### Tâche 1 : lire ce qu'on peut faire sur un tournoi

**Fichiers :** `inscriptions/{serializers,views,routes}.py`, fichiers générés
- Test : `tests/test_api_inscription_lecture.py`, `tests/test_api_schema.py`

**Interfaces :**
- Produit : `GET /api/v1/tournois/{slug}/inscription?jeu=&langue=` → 200 `MonInscription` (§ 15 et compléments) ; une
  aide `tournoi_et_epreuve(slug, jeu)` (404) réemployée par les tâches 2 à 4.

Règles : sans `jeu`, toutes les épreuves dans leur ordre ; avec, la seule demandée. `ouverte` =
`empechements(None, …)` nul. `places` null si l'épreuve n'en fixe pas, sinon `inscrits_par_epreuve`. `empeche` =
`empechements(joueur, …)`. `teams` : `teams_gerees`, `inscrite` = une ligne non retirée. `alignement` : ligne de team
non retirée où le joueur est aligné. `certification` = `"feminin"` pour cette catégorie. `meme_jour` : autres tournois
publiés, non annulés, dont `[debut, fin]` recoupe celui-ci et où le joueur a une ligne non retirée (seul ou aligné),
chacun une fois, nom dans `langue_du_tournoi`.
**Anonyme : 200**, `etat: null`, `alignement: null`, `teams: []`, `meme_jour: []`, `empeche` limité à `ferme` /
`complet`.

- [ ] **Étape 1** : tests en échec.
  - `test_anonyme_200_sans_donnee_de_compte` (clés exactes ; aucune session créée)
  - `test_connecte_a_la_forme_du_contrat`, `test_chacun_ne_voit_que_le_sien`
  - `test_brouillon_inconnu_et_jeu_hors_tournoi_404`, `test_jeu_filtre_les_epreuves`
  - `test_ferme_avant_ouverture_cloture_passee_annule` (paramétré : `ouverte` faux, `empeche: "ferme"`)
  - `test_complet_places_egales_et_empeche_complet`
  - `test_demande_en_attente_d_accord_hors_des_places` : `places.prises` identique avant et après la demande d'un autre
  - `test_attente_courriel_comptee_puis_rendue_a_la_lecture` (`reservee_jusqu_a` passée : `prises` baisse sans tâche)
  - `test_etat_servi` (paramétré sur les cinq états du modèle) ; `test_aligne_etat_et_alignement`
  - `test_teams_du_capitaine_et_du_manager_seulement` (simple membre : `[]`)
  - `test_meme_jour` (chevauchement, veille exclue, annulé, retiré, deux jeux = une entrée, `langue=en`)
  - `test_certification_feminin`, `test_compte_sans_joueur`
  - `test_toute_route_d_inscription_est_no_store` : parcourt `routes.urlpatterns` (200, 403, 404, 405)
  - `test_requetes_constantes` : 1 épreuve et 1 team contre 3 et 4, même nombre
  - `test_schema` : chemins et `operationId` présents, champs obligatoires, jamais « mineur »
- [ ] **Étape 2** : code, `make generate`, vert.
- [ ] **Étape 3** : commit `feat(api): dit ce qu'un compte peut faire sur un tournoi`.

### Tâche 2 : s'inscrire et se retirer, seul

**Fichiers :** `inscriptions/{serializers,views,routes}.py`, fichiers générés
- Test : `tests/test_api_inscription.py`, `tests/test_api_concurrence.py`

**Interfaces :**
- Consomme : `tournoi_et_epreuve`, `demander`, `se_retirer`, `quitter_composition`.
- Produit : `POST /api/v1/tournois/{slug}/inscription {jeu, certifie, reglement, cle}` → 201 `{etat}` | 409 `{code}` ;
  `DELETE` (même adresse) `{jeu}` → 200 `{etat: "retire"}` | 404 (rien à retirer) | 409.

Règles : `reglement` doit valoir `true` (422 `reglement`) ; `cle` est un UUID obligatoire (422 `cle`), posé par la page ;
`certifie` booléen transmis au service ; `source="compte"`. Épreuve de teams : 422 `jeu` au `POST`. `DELETE` sans `team`
retire l'inscription du joueur, ou le sort de la composition où il est aligné. La clôture est jugée par le service.

- [ ] **Étape 1** : tests en échec.
  - `test_majeur_inscrit_201` ; `test_mineur_avec_accord_inscrit` ; `test_mineur_sans_accord_attente_accord_sans_place`
  - `test_refus_409_par_code` (paramétré : ferme, complet, deja-inscrit, age, categorie, courriel, tiree ; corps = `{code}` seul, rien d'écrit)
  - `test_cloture_a_l_instant_refusee_une_seconde_avant_acceptee`
  - `test_reglement_cle_et_corps_invalides_422` (paramétré), `test_jeu_de_teams_422`
  - `test_meme_cle_deux_fois_une_ligne_meme_reponse`, `test_la_cle_d_un_autre_ne_donne_rien_de_lui`
  - `test_retrait_puis_nouvelle_cle_reinscrit`
  - `test_se_retirer_rend_la_place`, `test_retrait_apres_cloture_409`, `test_rien_a_retirer_404`
  - `test_un_aligne_sort_seul_de_la_composition` (la team reste inscrite)
  - `test_anonyme_403_rien_ecrit`, `test_sans_jeton_csrf_403` (`Client(enforce_csrf_checks=True)`, POST et DELETE)
  - `test_trentieme_passe_la_suivante_429` ; un autre compte, même IP, passe
  - `test_vingt_demandes_pour_une_place` (`transaction=True`, `Barrier(20, timeout=10)`, 20 comptes) : un 201, dix-neuf 409 `complet`, une ligne
  - `test_double_envoi_simultane` : deux 201 égaux, une ligne
- [ ] **Étape 2** : code, `make generate`, vert.
- [ ] **Étape 3** : commit `feat(api): inscrit et désinscrit un joueur depuis son compte`.

### Tâche 3 : lire la composition

**Fichiers :** `inscriptions/{serializers,views,routes}.py`, fichiers générés
- Test : `tests/test_api_composition_lecture.py`

**Interfaces :**
- Produit : `GET /api/v1/tournois/{slug}/composition?jeu=&team=` → 200 `Composition` (§ 15 et compléments) | 403 | 404 |
  409 `{code: "non-capitaine"}` ; une aide `composition(team, epreuve)` qui rend aussi la table `slug → Joueur`
  alignable, réemployée par la tâche 4.

Règles : 404 si jeu inconnu, épreuve individuelle ou team inconnue ; puis `team in teams_gerees`, sinon 409, **avant**
`alignables`. `membres` : les alignables, triés par `cle_de_tri(pseudo)` puis slug, lus par `public(joueur, regle)` (une
règle chargée une fois ; `image` null pour un réduit). Un joueur au cas `RETENU` rendu par `alignables` est écarté (sans
lever) et met `non_alignables` à vrai. `choisis` : la composition enregistrée non retirée, **filtrée sur les slugs de
`membres`** ; sinon deux listes vides.

- [ ] **Étape 1** : tests en échec.
  - `test_capitaine_et_manager_lisent`, `test_membre_et_tiers_409_sans_membre`, `test_anonyme_403`, `test_404`
  - `test_non_alignable_absent_et_non_explique` (paramétré : mineur sans accord, âge inconnu sans compte, masqué) : ni
    pseudo ni slug dans le corps entier ; `non_alignables: true` ; corps identique avec un ou trois non alignables
  - `test_tous_alignables_faux`, `test_inscrite_et_modifiable` (avant inscription, après, après clôture, tirée)
  - `test_choisi_devenu_non_alignable_disparait_de_choisis`, `test_parti_de_la_team_absent`
  - `test_majeur_sans_compte_propose`, `test_reduit_sans_image`, `test_requetes_constantes` (3 puis 12 membres)
- [ ] **Étape 2** : code, `make generate`, vert.
- [ ] **Étape 3** : commit `feat(api): propose les seuls membres alignables d'une team`.

### Tâche 4 : inscrire, recomposer et retirer une team

**Fichiers :** `inscriptions/{serializers,views,routes}.py`, fichiers générés
- Test : `tests/test_api_composition.py`

**Interfaces :**
- Consomme : `composition`, `inscrire_team`, `changer_composition`, `se_retirer`.
- Produit : `PUT …/composition` et `DELETE …/inscription {jeu, team}` (« Compléments »).

Règles : gestionnaire vérifié d'abord. Chaque slug se résout **dans la table des alignables seulement** (jamais
`Joueur.objects.get`) ; sinon 409 `composition`. Listes de chaînes, sans doublon, 32 entrées au plus (422). Team non
inscrite (ou retirée) : `reglement` exigé, `inscrire_team` ; sinon `changer_composition`. Un `deja-inscrit` levé à la
création pour cette team (double envoi) se rejoue en changement. `DELETE` avec `team` : 409 `non-capitaine` si le compte
ne la gère pas, 404 si elle n'est pas inscrite.

- [ ] **Étape 1** : tests en échec.
  - `test_capitaine_inscrit_201_puis_change_200`, `test_manager_inscrit`, `test_reglement_exige_a_la_creation_seulement`
  - `test_non_capitaine_ni_inscrit_ni_modifie_ni_retire` (PUT et DELETE, rien d'écrit)
  - `test_slug_inconnu_non_membre_non_alignable_meme_reponse` (statut et corps égaux)
  - `test_nombre_de_titulaires_ou_doublon_refuse`, `test_apres_cloture_ferme_apres_tirage_tiree`
  - `test_complet_409`, `test_retrait_de_la_team_rend_la_place`
  - `test_put_identique_deux_fois_une_inscription`, `test_double_put_simultane` (`transaction=True`)
  - `test_sans_jeton_csrf_403`, `test_limite_429`
- [ ] **Étape 2** : code, `make generate`, vert.
- [ ] **Étape 3** : commit `feat(api): laisse un capitaine inscrire et composer sa team`.

### Tâche 5 : mes tournois

**Fichiers :** `inscriptions/{serializers,views,routes}.py`, fichiers générés
- Test : `tests/test_api_mes_tournois.py`

**Interfaces :**
- Produit : `GET /api/v1/compte/tournois?page=&langue=` → 200, anonyme 403. Lignes à la forme du lot 7 :

```ts
type LigneInscription = { tournoi: { slug: string; nom: string; langue: Langue; debut: string; fin: string };
  jeu: JeuCite; team: TeamCitee | null; etat: EtatInscription };
type MesTournois = { a_venir: LigneInscription[]; passes: LigneInscription[]; total_passes: number; page: number; par_page: number };
```

Règles : lignes non retirées où le compte est joueur **ou** aligné, une par inscription, brouillons exclus, catégorie
Jeunes comprise (c'est son propre compte). `passes` : tournois terminés ou annulés, `debut` décroissant, 20 par page
(`page_bornee`) ; `a_venir` : le reste, `debut` croissant, entier. Ordre départagé par nom puis pk. `perimer()` d'abord.
`nom` et `langue` par `langue_du_tournoi`. Compte sans joueur : deux listes vides.

- [ ] **Étape 1** : tests en échec.
  - `test_anonyme_403`, `test_chacun_ne_voit_que_ses_tournois`, `test_forme_exacte`
  - `test_seul_et_aligne_listes`, `test_retiree_brouillon_et_reservation_echue_absents`
  - `test_partage_a_venir_passes_et_ordres` (annulé dans `passes`), `test_attente_accord_visible_de_son_auteur`
  - `test_pagination_bornee` (`page` « abc », « 0 », « 999 »), `test_langue_en`, `test_compte_sans_joueur`
  - `test_no_store`, `test_requetes_constantes` (1 puis 10 inscriptions, teams comprises)
- [ ] **Étape 2** : code, `make generate`, vert.
- [ ] **Étape 3** : commit `feat(api): rend à un compte la liste de ses tournois`.

### Tâche 6 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

Critères du § 12 couverts côté API : vingt demandes pour une place ; mineur sans accord jamais compté ; clôture et double
envoi ; non-capitaine et membre non alignable ; couverture. Âge et place de 24 heures : lot 1.

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/api/apps/inscriptions apps/api/apps/comptes apps/api/apps/tournois apps/web/src/api"`.
- [ ] `make coverage-diff BASE=feature/inscription` : 100 % du code modifié.
- [ ] `make check-generated` et `make migrations-check` (aucune migration).
- [ ] e2e : sans objet (aucune page) ; la CI de la PR reste le juge (`ci-ok`).
- [ ] Périmètre : `make devteam-perimetre LOT=5-api-inscription PLAN=docs/superpowers/plans/inscription/5-api-inscription.md BASE=origin/feature/inscription` ;
  attendu : « Périmètre OK » ; sinon corriger ou signaler, jamais modifier le plan pour cela.
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
