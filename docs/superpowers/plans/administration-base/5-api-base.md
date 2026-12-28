# Administration, API des personnes — Plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche, tests d'abord, cases `- [ ]`.

**Objectif** : sous `/api/v1/admin`, tenir les joueurs, leurs comptes et leurs accords.

**Architecture** : `apps/<domaine>/admin/` par domaine, vues minces (`VueAdmin`, services des domaines), aucune écriture
directe d'un modèle. Ni modèle, ni migration, ni page.

**Stack** : Django, DRF, pytest.

**Spec** : `docs/superpowers/specs/2026-12-28-6b-administration-competitions-base.md` (§ 6, 7, 10, 13 ; § 16 fait
autorité). Mission `administration-base`, lot `5-api-base` sur 16.

## Exécution

- **Mission** : `administration-base` · **Issue** : à compléter au lancement
- **Branche** : `feature/administration-base-5-api-base` · **Base** : `feature/administration-base` · **Profil** : complet
- **Dépendances** (à fusionner avant) : `4-api-demandes`, `15-services-personnes`.
- `make` dans le worktree du lot. Un commit par tâche, Conventional Commits en français, une ligne, sans trailer ni
  mention d'IA ; jamais sur `develop`, `main` ni la branche de mission, ni `--force`, ni `--no-verify`.

Critères du § 13 côté API : contenus 3b à 5b de ces domaines créés sans `make demo` ; nul n'accepte à la place du
responsable. Teams, associations, communautés, lieux, villes : lot `16-api-structures`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Joueurs : droits de vue, liste, fiche, recherche
- [ ] **Tâche 2** Joueurs : créer, modifier, aperçu public, photo, date vérifiée
- [ ] **Tâche 3** Fusion de deux profils : aperçu puis confirmation
- [ ] **Tâche 4** Comptes et accords
- [ ] **Tâche 5** Vérification du lot

> Reprise :

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Scindé : teams, associations, communautés, lieux et villes sont au lot 16. Attend 4 et 15.
- Chaque route a sa ligne dans `tests/droits_attendus.py` de son app : demandes et reclamations (4), personnes (5), structures (16), administration (6).
- Sans le droit MINEURS, mineurs et âges inconnus sont absents des listes, totaux et recherches, et leur fiche répond 404 (`joueurs/admin/visibilite.py`).
- Une fiche n'accepte jamais `mineur`, `accord_le` ni `controle_le` : chacun a son geste, journalisé (tigamadou/fbse#355).
- Fusion de joueurs : `joueurs.fusion_panel.{apercu_fusion, fusionner}` (lot 15), empreinte de l'aperçu vérifiée sous les verrous, `mot_de_passe_actuel` redemandé ; l'aperçu rend les valeurs avant et après. Pas de fusion de teams.
- Joueur suspendu : profil et recherche masqués ; sa ligne reste dans les tableaux et classements, nom masqué. Motif `suspendu`, distinct de « accord manquant ».
- `POST …/apercu-public`, sans effet : ce que le public verra de la fiche saisie.
- Rend `bloque: 'suspendu'` dans l'accueil de la 6b.
- « Retirer un nom » vide ici prénom et nom du profil ; les anciens classements restent sur la route de la 6b.

## Fichiers du lot (exclusifs)

- `apps/api/apps/joueurs/admin/**` [nouveau]
- `apps/api/apps/comptes/admin/**` [nouveau]
- `apps/api/apps/accords/admin/**` [nouveau]
- `apps/api/apps/joueurs/tests/droits_attendus.py` (ajout à la spec : matrice des droits)
- `apps/api/apps/comptes/tests/droits_attendus.py`
- `apps/api/apps/accords/tests/droits_attendus.py`
- `apps/api/openapi.yaml` (généré : `make generate`)
- `apps/web/src/api/schema.d.ts` (généré : `make generate`)
- `docs/superpowers/plans/administration-base/5-api-base.md` (ce plan : Avancement)
- `apps/api/apps/inscriptions/admin/**`

## Fichiers en lecture seule

Le reste du dépôt. Besoin d'y toucher → **s'arrêter et le signaler**.

## À vérifier au lancement

Un nom différent se suit ; une fonction **absente** arrête la tâche.

- 6a : `VueAdmin` (`permission`, `lecture`, `sans_journal`), `droits.autorise`, `tests/outils.ouvrir_panel`
- 6a : `ecriture.{enregistrer, creer, version_de, Conflit}`, `journal.inscrire`
- 6a : montage des `<domaine>/admin/urls.py` ; `ListeAdmin`, `FicheAdmin`, 422 ; `mot_de_passe_actuel`
- 6a : `images.admin.envoi.borner` ; `images.services.enregistrer_image`
- 5a : `selections.mineurs.RegleMineurs.cas`, `joueurs.visibilite.a_change`, `reclamations.models.Fusion`
- 5a : `comptes.services.{suspendre, demander_mot_de_passe}`, `comptes.suppression.{demander, annuler, echeance}`
- 6b : `joueurs.garde.{est_mineur, peut_jouer}`, `joueurs.sur_place.proches`
- 6b : routes `joueurs/{id}/majorite`, `joueurs/{id}/qr` et `retraits/{joueur}` : **ne pas les redéclarer**
- 15 : `joueurs.services.noter_date_verifiee(joueur, date, par)`, `Joueur.naissance_verifiee` ;
  `joueurs.fusion_panel.{apercu_fusion, fusionner(garde, fondu, par, empreinte=)}` (`champs`, `reprises`, `conflits`,
  `empreinte`) ; `comptes.services.{retablir, relancer_confirmation}` ; `accords.services.relancer_par_federation`

## Décisions

**Droits** (`Permission`) : joueurs et comptes `BASE` ; date vérifiée, e-mail d'un compte, accord `MINEURS`.

**Sans le droit `MINEURS`**, une personne mineure **ou d'âge inconnu** n'existe pas pour l'appelant : ni liste, ni
total, ni recherche, ni proches (409), ni choix ; fiche, compte et écritures : **404**, identique à un identifiant
inconnu. Une seule fonction, `joueurs/admin/visibilite.py` : `visibles(utilisateur) -> QuerySet[Joueur]` (profils fondus
exclus pour tous), testée à parité avec `garde.est_mineur`. Les lots 6 et 16 la reprennent.

**Ce qui sort** : aucun champ « mineur ». E-mail d'un compte, date de naissance,
responsable, accord : `MINEURS` seul, champ **absent** sinon. Jamais de mot de passe, session, jeton, ni connexion à la
place de quelqu'un. Les listes ne portent aucune donnée de contact.

**Écritures** : `If-Match` hors création (428, 409 `{actuel, auteur, le}`), CSRF, journal dans la transaction, champ en
trop 422. `refus.py` traduit les refus de tous les domaines de la base (`JoueurRefuse`, `TeamRefusee`,
`PassageRefuse`, `LieuRefuse`, `CommunauteRefusee`, `AssociationRefusee`, `SaisieRefusee`, `AccordRefuse`, « champ :
motif ») en 422, sans recopier la valeur.

**Jamais écrits par une fiche** : `mineur`, `accord_le`, `controle_le`, état d'un accord (422 comme champ en trop).

**Verrous** (ordre 5a : joueur, puis utilisateur) : un acte sur un compte passe par `enregistrer(vue, joueur, …)` ; la
version d'un compte couvre son état et sa demande de suppression.

**Aperçu public**, `admin/apercu_public.py`, repris par le lot 16 :

```python
def apercevoir(ecrire: Callable[[], M], lire_public: Callable[[M], Vue | None], avant: Vue | None) -> ApercuPublic: ...
# ApercuPublic = { visible; champs: {libelle, valeur}[]; ajoute: string[]; retire: {libelle, raison}[]; raisons: string[] }
```

Le vrai service est appelé dans une transaction **toujours annulée**, puis relu par la lecture et le sérialiseur
publics : aucune règle recopiée, rien d'écrit, ni journal, ni `on_commit`, ni fichier.

## Contraintes globales

- Test d'abord, vu en échec. Aucun mock de la base, de l'ORM ni de l'horloge ; fabriques ; Redis et S3 réels. Jamais de
  code de production plié à un test. 100 % du code modifié couvert. Ni `retry` ni `sleep`. `make` seulement.
- `filterwarnings = error`, `mypy` strict, `ruff` avec `S`. Données inventées, `.example`.
- Tout commit qui change l'API lance `make generate`, commite les fichiers générés et complète `droits_attendus.py`.
  Composants du schéma préfixés `Admin` ; le mot « mineur » n'y apparaît pas.

## Points de revue

1. **Mineurs** : liste, total, recherche, 409 de doublon, fusion, comptes ; journal, 422 et logs.
2. **Contournement** : aucune fiche ne rend majeur ni ne donne un accord.
3. **Aperçu public** sans aucun effet (base, S3, e-mail, cache faux).
4. **Fusion** irréversible : aperçu périmé refusé ; profil retenu devenant majeur montré avant.
5. **Comptes** : ni soi-même ni un compte à rôle ; suspension = profil retiré du site, résultats gardés.
6. Photo de joueur jamais en médiathèque ; slug et lien court stables.

Aucune interface : e2e et contrôle visuel (375, 768, 1024, 1440, 1920 px) aux lots 8 et 11. Chemins sous
`apps/api/apps/`.

---

### Tâche 1 : joueurs, lecture

**Fichiers :** créer `joueurs/admin/{__init__,urls,views,serializers,lecture,visibilite,refus}.py`,
`joueurs/tests/droits_attendus.py`
- Test : `joueurs/admin/tests/{__init__,outils,test_visibilite,test_lecture,test_schema}.py`

**Produit** :
- `GET joueurs?q=&etat=&jeu=&page=` → `ListeAdmin<{ id; pseudo; nom: string | null; departement; jeux; teams;
  compte: boolean; public: 'complet' | 'reduit' | 'rien' }>`, 50 par page. `q` : pseudo, nom, identifiant de jeu, sans
  accent ni casse. `etat` : `masque`, `sans-compte`, `a-verifier`.
- `GET joueurs/options` (jeux, départements).
- `GET joueurs/{id}` → `FicheAdmin` + `{ public; raisons: string[]; teams; compte: id | null; fusions: ids;
  peut: { qr; majorite; retrait_classements: boolean } }`. `raisons` : `masque`, `non-confirme`, `suspendu`,
  `sans-accord`, `accord`, `a-verifier`. `retrait_classements` : droit `RELEVES` et lignes nommées.

- [ ] Tests : `test_visibles_a_parite_avec_est_mineur` (avec et sans accord, âge inconnu, majeur, compte daté, fondu) ;
  `test_sans_mineurs_ni_liste_ni_total_ni_recherche` ; `test_sans_mineurs_fiche_404_identique_a_inconnu` ;
  `test_raisons_par_cas` ; `test_cles_exactes_sans_date_ni_courriel` ; `test_requetes_constantes` ; `test_droits` ;
  `test_schema_sans_le_mot_mineur`.
- [ ] Code, vert ; commit `feat(api): liste les joueurs du panel selon les droits`.

### Tâche 2 : joueurs, écritures

**Fichiers :** modifier `joueurs/admin/{urls,views,serializers}.py` ; créer `admin/{apercu_public,photo}.py`.
- Test : `admin/tests/{test_creation,test_modification,test_apercu_public,test_photo,test_date}.py`

**Produit** :
- `POST joueurs { pseudo, jeux, departement?, gamertags?, prenom?, nom?, majeur_verifie, ecartes: number[] }` → 201 ;
  `proches` non écartés : 409 `{ genre: 'proches'; proches }`. Sans `majeur_verifie` : profil retenu, nom refusé ;
  avec : journal `{"piece_verifiee": true}`. Sans `MINEURS`, un profil non vérifié créé rend 201 `{ id: null }`.
- `PUT joueurs/{id}` `{ pseudo, prenom, nom, departement, gamertags, jeux, masque }` par `enregistrer_joueur`, puis
  `a_change`. **Retirer un nom** = `prenom` et `nom` vides ; **masquer** = `masque: true`. `slug`, `depuis` inchangés.
- `POST joueurs/apercu-public` et `joueurs/{id}/apercu-public` (mêmes champs, `lecture`) → `ApercuPublic`.
- `POST|DELETE joueurs/{id}/photo` (multipart, borné, `nettoyer_original=True`, `publier=False` puis `a_change`).
  Majeur seulement, sinon 422.
- `POST joueurs/{id}/date-verifiee { date, piece_verifiee: true }` (`MINEURS`) → fiche. La date n'est ni au journal
  (`{"date_verifiee": true}`), ni dans un log.

- [ ] Tests : `test_cree_non_verifie_absent_du_site` ; `test_nom_sans_verification_422` ;
  `test_doublon_409_puis_ecarte` ; `test_409_ne_montre_pas_un_mineur_sans_droit` ;
  `test_put_refuse_mineur_et_champ_en_trop` ; `test_nom_retire_disparait_du_site` ; `test_masquer_puis_demasquer` ;
  `test_version_perimee_409_sans_ecriture` ; `test_apercu_n_ecrit_rien` ; `test_apercu_annonce_le_resultat_du_put` ;
  `test_photo_hors_mediatheque_sans_gps` ; `test_photo_d_un_mineur_422` ; `test_date_sous_18_ans_retient_le_profil` ;
  `test_date_sans_compte_gardee_dans_naissance_verifiee` ; `test_date_absente_du_journal_et_des_logs`.
- [ ] Code, vert ; commit `feat(api): crée et modifie les joueurs depuis le panel`.

### Tâche 3 : fusion de deux profils

**Fichiers :** créer `joueurs/admin/fusion.py` ; modifier `urls`, `serializers`.
- Test : `admin/tests/{test_fusion,test_fusion_concurrence}.py`

**Produit** :
- `GET joueurs/{id}/fusion?fondu=` → `{ version; garde; fondu` (résumés de la liste)`;
  champs: {libelle, garde, fondu, resultat}[]; reprises: {libelle, nombre}[]; conflits: string[] }` : valeurs avant et
  après, libellé de ce qui est repris. Aucune écriture.
- `POST joueurs/{id}/fusion { fondu, mot_de_passe_actuel }`, `If-Match` = `version` (l'empreinte du service) → fiche du
  gardé.
- Refus 422 `fondu` : conflit, même profil, déjà fondu, deux comptes ; 404 si l'un n'est pas `visibles`. Empreinte
  périmée (vérifiée par le service sous ses verrous) : 409 avec le nouvel aperçu. **Une** entrée « fusion »,
  identifiants seuls. Jamais `enregistrer` ici : il verrouillerait un joueur avant les tournois.

- [ ] Tests : `test_apercu_n_ecrit_rien` ; `test_apercu_dit_avant_et_apres` ; `test_confirmation_exige_version_et_mot_de_passe` ;
  `test_apercu_perime_409_rien_fusionne` ; `test_conflit_422_base_inchangee` ; `test_resultats_gardes` ;
  `test_sans_mineurs_404` ; `test_deux_confirmations_une_fusion` (`transaction=True`) ; `test_journal_sans_pseudo`.
- [ ] Code, vert ; commit `feat(api): fusionne deux profils après aperçu`.

### Tâche 4 : comptes et accords

**Fichiers :** créer `comptes/admin/**`, `accords/admin/**`, leurs `droits_attendus`.
- Test : `comptes/admin/tests/{test_suspension,test_courriels,test_suppression}.py`,
  `accords/admin/tests/test_accord.py`

**Produit** :
- `GET comptes/{id}` → `FicheAdmin<{ joueur; etat: 'non-confirme' | 'actif' | 'suspendu'; suppression_le: string |
  null }>` ; avec `MINEURS` : `courriel`, `date_naissance`.
- `POST|DELETE comptes/{id}/suspension` (`suspendre` / `retablir`).
- `POST comptes/{id}/courriels { genre: 'confirmation' | 'mot-de-passe' }` → 204, sans adresse au corps ; limite 429.
- `POST|DELETE comptes/{id}/suppression` : demander au nom de la personne (14 jours) ou annuler. Aucune exécution
  immédiate.
- `GET comptes/{id}/accord` (`MINEURS`, dans `accords/admin`) → `{ etat; courriel; prenom; nom; lien; le; renvois;
  relance_le } | null` ; `POST comptes/{id}/accord/relance` → 204. **Aucune route ne donne, ne refuse ni ne retire un
  accord.**

Compte à rôle du panel ou le sien : 422 `compte`. Journal sans adresse.

- [ ] Tests : `test_suspendre_ferme_les_sessions_sans_toucher_aux_resultats` ; `test_suspendu_ne_peut_etre_inscrit` ;
  `test_retablir` ; `test_compte_d_un_mineur_404_sans_droit` ; `test_propre_compte_et_compte_a_role_422` ;
  `test_courriels_un_envoi_et_limite` ; `test_suppression_demandee_puis_annulee` ;
  `test_aucune_route_ne_change_l_etat_d_un_accord` ; `test_journal_sans_adresse` ; `test_version_perimee`.
- [ ] Code, vert ; commit `feat(api): suspend un compte et relance un responsable`.

---

### Tâche 5 : vérification du lot

**Fichiers :** aucun nouveau.

- [ ] `make lint`, `make typecheck`.
- [ ] `make test-cible T="apps/api/apps"`.
- [ ] `make coverage-diff BASE=feature/administration-base` : 100 % du code modifié.
- [ ] `make check-generated`, `make migrations-check` (aucune migration). e2e et contrôle visuel : sans objet.
- [ ] `make devteam-perimetre LOT=5-api-base PLAN=docs/superpowers/plans/administration-base/5-api-base.md BASE=origin/feature/administration-base` :
  « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, commits, commandes, routes livrées pour les lots 6, 8 et 16.
