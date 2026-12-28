# Administration, API des fiches (partenaires, jeux, sélections) — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : sous `/api/v1/admin`, lire, créer, modifier, publier et retirer les partenaires, les jeux et les
sélections (effectif, staff, méthode, échéances, résultats), avec droits, conflit de version et journal.

**Architecture** : un sous-paquet `apps/<domaine>/admin/{urls,views,serializers}.py` par domaine, `tests/` dedans.
Chaque vue hérite de `VueAdmin` (lot 1) et n'appelle que les services des domaines : aucune règle recopiée. Aucune
migration, aucun modèle, aucun service nouveau. `admin` n'est pas l'admin Django (absent du projet).

**Stack** : Django 6.1, DRF, drf-spectacular, PostgreSQL 18, pytest.

**Spec** : `docs/superpowers/specs/2026-12-28-6a-administration-socle-contenus.md` (§ 6, 7, 8, 10, 11 et § 17 ; elle
fait autorité). Plan de la mission `administration`, lot `8-api-fiches` sur 18.

## Exécution

- **Mission** : `administration` · **Issue** : à compléter au lancement
- **Branche** : `feature/administration-8-api-fiches` · **Base** : `feature/administration` · **Profil** : complet
- **Dépendances** (à fusionner avant) : `7-api-pages`.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- Un commit par tâche, Conventional Commits en français, une ligne, sans numéro d'issue, sans trailer, **jamais de
  mention de co-auteur IA**. Jamais de commit sur `develop`, `main` ou `feature/administration`, ni `--force`, ni
  `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Partenaires · `feature/administration-8-api-fiches`
- [ ] **Tâche 2** Jeux
- [ ] **Tâche 3** Sélections : fiche, effectif, staff, publication
- [ ] **Tâche 4** Échéances et résultats
- [ ] **Tâche 5** Droits, journal et étanchéité d'ensemble
- [ ] **Tâche 6** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption : noter
ici l'étape en cours, les fichiers touchés et la prochaine étape.

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Lot 19 : `enregistrer_partenaire(…, brouillon=True)` à la création, puis `publier_partenaire` et `retirer_partenaire` ; un partenaire créé n'est donc pas visible avant sa publication. `supprimer_{partenaire,selection,jeu,echeance,resultat}`.
- Une échéance ou un résultat saisi par erreur se supprime, avec confirmation et journal.
- Médiathèque : un rédacteur ne voit et n'emploie que les images `mediatheque`, ou la valeur déjà en place ; jamais une photo de joueur.
- Version d'une fiche : empreinte de ses valeurs (`version_de`, lot 1). Chaque vue fournit `valeurs(objet)`. Écriture sans `If-Match` : 428. 409 : `actuel` est la fiche entière, avec sa `version`.
- Avant la 6c, une sélection ne prend que des joueurs existants.

## Fichiers du lot (exclusifs)

- `apps/api/apps/selections/admin/**` [nouveau]
- `apps/api/apps/partenaires/admin/**` [nouveau]
- `apps/api/apps/jeux/admin/**` [nouveau]
- `apps/api/openapi.yaml` (généré : `make generate`)
- `apps/web/src/api/schema.d.ts` (généré : `make generate`)
- `docs/superpowers/plans/administration/8-api-fiches.md` (ce plan : Avancement)

Aucun composant : la règle commune des nouveaux composants n'ajoute aucun fichier.

## Fichiers en lecture seule

- `apps/api/apps/{selections,partenaires,jeux}/{models,services,lecture,liens,serializers,views,urls}.py` et leurs
  `tests/`, `selections/mineurs.py`
- `apps/api/apps/{administration,actualites,images,federation,textes,legal,joueurs,tournois,teams,communautes,liens,noyau}/**`
- `apps/api/config/**`, `apps/web/src/**` hors le fichier généré, `docker/**`, `make/**`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## À vérifier au lancement

- Lot 1 : `administration.routes.VueAdmin` (attribut `permission`) et **le montage de `apps.<domaine>.admin.urls` sous
  `/api/v1/admin/` sans liste centrale** (découverte à la façon de `config.decouverte.modules_des_apps`).
- Lot 1 : `administration.droits.Permission.{CONTENUS,JEUX}`.
- Lot 1 : `administration.journal.inscrire(auteur, action, objet, avant, apres)`.
- Lot 1 : `administration.ecriture.enregistrer(vue, objet, version, ecrire)`, `Conflit` ; comment il calcule la version
  et `avant`/`apres`. Exigé ici : la version change quand seuls l'effectif ou le staff changent, et la vue peut fixer
  `avant`/`apres` (voir « Journal »).
- Lots 5 et 6 : forme commune de `ListeAdmin` (50, `?q=&etat=&page=`), de `FicheAdmin`, du 422 `{champs}`, du résumé
  d'une image (`apps.images.admin`) et des fabriques d'un administrateur connecté au panel. Les réemployer.
- Lot 6 : `POST /medias` accepte `JEUX` (prévu à son plan) ; le critère « image de la médiathèque » qu'il applique
  (médiathèque fermée), à réemployer ici.
- Lot 3 : `images.services.usages` compte logo de partenaire, image, logo et bannière de jeu, photo de sélection.
- Lot 3 : `partenaires.services.{publier,retirer}_partenaire` et leur état (le modèle n'en a aucun aujourd'hui).
- Lot 3 : suppression d'un partenaire ou d'une sélection jamais publiés, d'un jeu jamais ouvert, d'une échéance, d'un
  résultat (noms inconnus).
- Lot 5a : `selections.mineurs.RegleMineurs.{charger,est_retenu_en_selection,photo}` ; signatures de
  `selections.services` inchangées (`enregistrer_selection`, `enregistrer_effectif`, `enregistrer_staff`,
  `enregistrer_echeance`, `enregistrer_resultat`, `publier`, `retirer`).

Un nom différent s'adapte. Un service du lot 3 absent : la route qui en dépend n'est pas écrite, **et se signale** ;
jamais d'écriture directe du modèle depuis la vue.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM ; fabriques et services. Jamais de code
  de production changé pour un mauvais test. 100 % du code modifié couvert. Ni `retry` ni attente fixe.
- `filterwarnings = error`, `mypy` strict, `ruff` avec `S`.
- Toute route : permission déclarée, `no-store`, CSRF (hérités de `VueAdmin`) ; 404 sans accès, 403 rôle insuffisant.
- Toute écriture : `If-Match` (version lue) hors création, journal dans la même transaction ; 409
  `{ actuel, auteur, le }`.
- **Le schéma entier ne contient jamais le mot « mineur »** (`selections/tests/test_schema.py`) : ni champ, ni
  description, ni docstring de vue ou de sérialiseur. Composants préfixés `Admin` (`--fail-on-warn`).
- Commandes par `make` (et `git`). Aucune dépendance nouvelle. Tout commit qui change l'API lance `make generate`.

## Décisions communes

- **Refus des services** : `SelectionRefusee`, `PartenaireRefuse`, `JeuRefuse` (« champ : message ») → 422
  `{champs: {champ: message}}` ; `CodeDejaPris`, `CodeInvalide` → champ `code`.
- **Fiche** : `FicheAdmin` du § 17 ; `valeurs` porte les identifiants écrits et, pour l'affichage, le résumé des images.
  `bornes` est lu des `max_length` des modèles et des constantes des services, jamais recopié. `anglais_manquant` : les
  champs `*_en` vides dont le français est rempli.
- **Images** : un champ image (logo, photo, bannière) n'accepte qu'une image de la médiathèque ou la valeur déjà en
  place ; toute autre → 422 « image inconnue ». Sans cela, un identifiant deviné publierait la photo d'un joueur.
- **Ordre** (partenaires, jeux) : la convention du lot 7. `PUT …/ordre { ids }`, la liste **entière** ; la liste rend
  `version_ordre` et toutes ses lignes (une seule page, sans filtre), passée en `If-Match`. Lignes verrouillées,
  réécrites par le service du domaine, une transaction, une entrée de journal « ordonner ». Version périmée : 409 ;
  liste incomplète, en double ou étrangère : 422 ; rien écrit.

## Points de revue

1. **Personnes retenues** : aucun pseudo, nom, identifiant de joueur ni rang dans le journal ou les logs ; les routes
   publiques n'en disent pas plus après une écriture du panel.
2. **Passage en Jeunes** : `_marquer` est irréversible depuis une sélection. Un joueur retiré de l'effectif dans le même
   enregistrement ne doit pas être marqué ; une photo détachée par le service ne doit pas revenir.
3. **Adresses et liens courts** : un QR imprimé mène toujours quelque part ; adresse d'un jeu ouvert et d'une sélection
   publiée figées.
4. **Jeu désactivé** alors que des tournois l'emploient : aucune page publique cassée.
5. **Droits** : le rédacteur choisit un jeu pour une sélection sans avoir `JEUX`.
6. **Concurrence** : l'effectif seul modifié par A doit mettre B en conflit.
7. **Fuite par les images** : la photo d'un joueur ne doit pouvoir devenir ni logo, ni bannière, ni photo d'équipe.

---

### Tâche 1 : partenaires

**Fichiers :**
- Créer : `partenaires/admin/{__init__,urls,views,serializers}.py`
- Test : `partenaires/admin/tests/{__init__,test_api}.py`

**Interfaces :**
- Consomme : `VueAdmin`, `enregistrer`, `inscrire`, `DonneesPartenaire`, `enregistrer_partenaire`, services du lot 3.
- Produit (permission `CONTENUS`) : `GET|POST /partenaires` ; `GET|PUT|DELETE /partenaires/{id}` ;
  `POST /partenaires/{id}/publication`, `…/retrait` ; `PUT /partenaires/ordre`.
  `valeurs` : `nom, niveau, description_fr, description_en, lien, ordre, image` (identifiant ou `null`).

- [ ] **Étape 1** : tests.
  - `test_creation_puis_lecture` : 201, visible sur `GET /api/v1/partenaires`, une entrée de journal.
  - `test_logo_pose_remplace_retire` : la réponse publique suit ; l'ancienne image **reste en médiathèque** ; image
    inconnue ou hors médiathèque (photo de joueur) → 422 `champs.image` ; `image: null` accepté. Même refus
    testé aux tâches 2 (image, logo, bannière) et 3 (photo).
  - `test_refus` (nom pris, `javascript:`, niveau inconnu, balise) : 422 sur le champ, rien écrit, rien au journal.
  - `test_version_perimee` : 409 avec la valeur actuelle. `test_ordre_complet_ou_rien`.
  - `test_retrait` : absent du site, présent au panel ; `DELETE` refusé s'il a été publié.
- [ ] **Étape 2** : implémenter. `?etat=` : publié, retiré ; `?q=` sur le nom.
- [ ] **Étape 3** : `make generate` ; tests verts ; commit `feat(partenaires): administre les partenaires par l'API`.

---

### Tâche 2 : jeux

**Fichiers :**
- Créer : `jeux/admin/{__init__,urls,views,serializers}.py`
- Test : `jeux/admin/tests/{__init__,test_api}.py`

**Interfaces :**
- Consomme : `DonneesJeu`, `enregistrer_jeu`, `activer`, `desactiver`, suppression du lot 3.
- Produit (permission `JEUX`) : `GET|POST /jeux` ; `GET /jeux/options` → `{ reglements: [{ id, titre }] }` (famille
  règlement sportif) ; `GET|PUT|DELETE /jeux/{id}` ; `POST /jeux/{id}/activation { code? }`, `…/desactivation` ;
  `PUT /jeux/ordre`.
  `valeurs` : les champs de `DonneesJeu` (images et règlement par identifiant) ; en plus, lecture seule :
  `etat` (`jamais_actif` | `actif` | `desactive`), `slug_fige: bool`, `lien: { prefixe: "g", code }`,
  `emplois: { tournois, tournois_a_venir, teams, communautes, joueurs, selections }` (comptes seuls).

- [ ] **Étape 1** : tests.
  - `test_creation_jamais_actif` : pas de lien, absent de `/api/v1/jeux`, `slug_fige` faux.
  - `test_slug_fige_apres_ouverture` : `PUT` avec un autre slug → 422 `champs.slug` ; avant ouverture, accepté.
  - `test_code_de_lien` : activation avec code pris ou mal formé → 422 `champs.code`, jeu inactif ; réactivation :
    même lien, aucun second.
  - `test_desactiver_un_jeu_employe` : tournoi publié, sélection publiée et lien `g` sur ce jeu ; `emplois` compte ;
    désactivation acceptée ; fiche publique du tournoi, `/api/v1/jeux/{slug}`, sélection et résolution de `g/<code>`
    répondent toujours ; absent de la liste des jeux.
  - `test_suppression` : jamais ouvert et inutilisé → 204 ; employé (`ProtectedError`) → 422 `champs.jeu` ; ouvert →
    422.
  - `test_reglement_hors_famille` → 422 ; `test_activation_journalisee` ; `test_version_perimee`.
- [ ] **Étape 2** : implémenter. `?etat=` comme `etat` ; `?q=` sur nom et code. Fiche à requêtes constantes.
- [ ] **Étape 3** : `make generate` ; commit `feat(jeux): administre les jeux officiels par l'API`.

---

### Tâche 3 : sélections

**Fichiers :**
- Créer : `selections/admin/{__init__,urls,views,serializers}.py`
- Test : `selections/admin/tests/{__init__,test_fiche,test_effectif}.py`

**Interfaces :**
- Consomme : `DonneesSelection`, `DonneesLigne`, `DonneesStaff`, services, `RegleMineurs`, suppression du lot 3.
- Produit (permission `CONTENUS`) :
  - `GET|POST /selections` ; `GET|PUT|DELETE /selections/{id}` ; `POST /selections/{id}/publication { code? }`,
    `…/retrait` ;
  - `GET /selections/options` → `{ jeux: [{ id, nom, actif }] }` ;
  - `GET /selections/joueurs?q=&categorie=` → 20 au plus :
    `{ id, pseudo, identite_retenue: bool }` (`est_retenu_en_selection`) ; **rien d'autre** (ni nom, ni photo, ni date,
    ni département). `q` (2 caractères au moins) sur le pseudo seul.
  - `valeurs` : `jeu, categorie, saison, image, accroche_fr, accroche_en, etapes_fr, etapes_en`,
    `effectif: [{ joueur, statut, capitaine, nombre_selections, rang }]`, `staff: [{ nom, role_fr, role_en }]` ;
    lecture seule : `etat`, `slug`, `adresse_figee`, `lien: { prefixe: "s", code }`, `photo_montree: bool`
    (`RegleMineurs.photo`), et par ligne `pseudo`, `identite_retenue`.

**Un seul `PUT`, une transaction** (`ecrire` passé à `enregistrer`), ordre des appels :
1. création, ou sélection qui **quitte** Jeunes : `enregistrer_selection`, puis `enregistrer_effectif` ;
2. sinon : `enregistrer_effectif` puis `enregistrer_selection` (les sortants ne sont pas marqués). Si le premier a
   détaché la photo et que la photo demandée est l'ancienne, passer `image=None` ;
3. `enregistrer_staff`.

- [ ] **Étape 1** : tests.
  - `test_cree_en_brouillon` : absente du site ; adresse `<jeu>-<categorie>` ; `etapes` et `accroche` en 422.
  - `test_publication` : page publique, lien `s` ; code pris → 422 et reste brouillon.
  - `test_adresse_figee_apres_publication` : jeu ou catégorie changés → 422 sur le champ, rien d'écrit (effectif
    compris).
  - `test_retrait_puis_republication` : `s/<code>` « supprimé » puis de nouveau la page, même adresse.
  - `test_suppression_brouillon` ; publiée ou retirée → 422.
  - `test_passage_en_jeunes_en_retirant_un_joueur` : le retiré n'est pas marqué.
  - `test_photo_detachee_ne_revient_pas` ; `test_refus_dans_l_effectif_annule_tout` (deux capitaines).
  - `test_effectif_seul_change_la_version` : B reçoit 409.
  - `test_recherche_joueur` : réponse aux trois clés exactes ; retenu selon la catégorie ; `q` sur un nom : rien.
  - `test_ajout_d_une_personne_retenue` : accepté ; `GET /api/v1/selections/{slug}` sans nom, photo, lien ni photo
    d'équipe ; `photo_montree` faux.
  - `test_jeunes_avec_nom` : 422 `champs.joueur` (message du service).
- [ ] **Étape 2** : implémenter. `?etat=` : brouillon, publiee, retiree ; `?q=` sur jeu et saison. Lecture sous
  `selections.lecture.instantane()`, règle chargée une fois, requêtes constantes.
- [ ] **Étape 3** : `make generate` ; commit `feat(selections): administre les sélections et leur effectif par l'API`.

**Journal** (tâches 3 et 4) : `effectif`, `staff` et le `joueur` d'un résultat y figurent **toujours** comme
« modifié », quel que soit l'âge (une distinction trahirait la retenue) et sans compte de lignes. Actions : `creation`,
`modification`, `publication`, `retrait`, `suppression`.

---

### Tâche 4 : échéances et résultats

**Fichiers :**
- Modifier : `selections/admin/{urls,views,serializers}.py`
- Test : `selections/admin/tests/{test_echeances,test_resultats}.py`

**Interfaces** (produit, permission `CONTENUS`) :
- `GET|POST /selections/echeances`, `GET|PUT|DELETE /selections/echeances/{id}` : `nom_*, lieu_*, debut, precision,
  type, selections: [id]` ;
- `GET|POST /selections/{id}/resultats`, `GET|PUT|DELETE /selections/{id}/resultats/{rid}` :
  `rang, competition_fr, competition_en, mois, joueur (id | null)`.

- [ ] **Étape 1** : tests. Échéance au mois ramenée au 1er ; sans sélection → 422 ; visible publiquement pour les
  seules sélections publiées. Résultat d'une personne retenue : conservé, `GET` public sans son pseudo ; résultat d'une
  autre sélection par l'adresse → 404 ; rang 0 → 422 ; suppression ; version périmée ; journal sans pseudo ni
  identifiant de joueur.
- [ ] **Étape 2** : implémenter. Échéances paginées, à venir d'abord.
- [ ] **Étape 3** : `make generate` ; commit `feat(selections): administre les échéances et les résultats par l'API`.

---

### Tâche 5 : droits, journal et étanchéité d'ensemble

**Fichiers :** créer `{partenaires,jeux,selections}/admin/tests/test_droits.py` ; corriger les vues si besoin.

- [ ] **Étape 1** : pour chaque route et méthode du lot : anonyme, sans rôle, code non validé, suspendu → 404 ; chacun
  des quatre rôles → 2xx ou 403 selon le tableau du § 6 ; case `CONTENUS` décochée : 403 à la requête suivante. La liste
  des routes est lue des `urlpatterns` : une route sans cas fait échouer le test. Toute route qui écrit laisse une
  entrée de journal ; un échec d'`inscrire` annule l'écriture. Après tout le parcours d'écriture avec une personne
  retenue, ni le journal ni `caplog` ne portent son pseudo.
- [ ] **Étape 2** : corriger ; `make test-cible T="apps/api/apps/selections apps/api/apps/partenaires apps/api/apps/jeux apps/api/apps/administration"`.
- [ ] **Étape 3** : commit `test(administration): prouve les droits et le journal des fiches`.

---

### Tâche 6 : vérification du lot

**Fichiers :** aucun nouveau (corrections dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/api/apps/selections apps/api/apps/partenaires apps/api/apps/jeux"`.
- [ ] `make coverage-diff BASE=feature/administration` : 100 % du code modifié.
- [ ] `make check-generated` ; `make migrations-check` (aucune migration attendue).
- [ ] e2e : sans objet (aucune page) ; contrôle visuel : sans objet.
- [ ] Périmètre : `make devteam-perimetre LOT=8-api-fiches PLAN=docs/superpowers/plans/administration/8-api-fiches.md BASE=origin/feature/administration` ;
  attendu « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.

## Critères d'acceptation couverts (§ 14)

Droits de chaque route par rôle (pour ces trois domaines) ; « chaque contenu des specs 2a à 3a se crée et se modifie
sans `make demo` » (partenaires, jeux, sélections, côté API) ; deux auteurs, rien d'écrasé ; aucune donnée de mineur au
journal. Écrans : lot 14.
