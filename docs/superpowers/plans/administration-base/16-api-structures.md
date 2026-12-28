# Administration, API des structures et des lieux — Plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche, tests d'abord, cases `- [ ]`.

**Objectif** : sous `/api/v1/admin`, tenir les teams, associations, communautés, lieux et villes.

**Architecture** : `apps/<domaine>/admin/` par domaine, vues minces (`VueAdmin`, services des domaines), aucune écriture
directe d'un modèle. Ni modèle, ni migration, ni page.

**Stack** : Django, DRF, pytest.

**Spec** : `docs/superpowers/specs/2026-12-28-6b-administration-competitions-base.md` (§ 6, 7, 10, 13 ; § 16 fait
autorité). Mission `administration-base`, lot `16-api-structures` sur 16.

## Exécution

- **Mission** : `administration-base` · **Issue** : à compléter au lancement
- **Branche** : `feature/administration-base-16-api-structures` · **Base** : `feature/administration-base` · **Profil** : complet
- **Dépendances** (à fusionner avant) : `2-services-base`, `5-api-base`.
- `make` dans le worktree du lot. Un commit par tâche, Conventional Commits en français, une ligne, sans trailer ni
  mention d'IA ; jamais sur `develop`, `main` ni la branche de mission, ni `--force`, ni `--no-verify`.

Critères du § 13 côté API : rejouer ne republie rien (tigamadou/fbse#355), fusion de villes (tigamadou/fbse#302),
contenus 3b et 3c de ces domaines créés sans `make demo`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Teams et passages
- [ ] **Tâche 2** Associations
- [ ] **Tâche 3** Communautés et contrôle des liens
- [ ] **Tâche 4** Lieux et accord du responsable
- [ ] **Tâche 5** Villes
- [ ] **Tâche 6** Vérification du lot

> Reprise :

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Chaque route a sa ligne dans `tests/droits_attendus.py` de son app : demandes et reclamations (4), personnes (5), structures (16), administration (6).
- Sans le droit MINEURS, mineurs et âges inconnus sont absents des listes, totaux et recherches, et leur fiche répond 404 (`joueurs/admin/visibilite.py`).
- Une fiche n'accepte jamais `mineur`, `accord_le` ni `controle_le` : chacun a son geste, journalisé (tigamadou/fbse#355).
- Villes : écran `/admin/villes`, droit BASE seul, même si un lieu est touché (tigamadou/fbse#302).
- `POST …/apercu-public`, sans effet : ce que le public verra de la fiche saisie.
- Un lien de communauté se désigne par (communauté, `service`).
- L'entrée au journal d'un lien né d'un signalement est réservée à la commission.

## Fichiers du lot (exclusifs)

- `apps/api/apps/teams/admin/**` [nouveau]
- `apps/api/apps/associations/admin/**` [nouveau]
- `apps/api/apps/communautes/admin/**` [nouveau]
- `apps/api/apps/lieux/admin/**` [nouveau]
- `apps/api/apps/villes/admin/**` [nouveau]
- `apps/api/apps/teams/tests/droits_attendus.py` (ajout à la spec : matrice des droits)
- `apps/api/apps/associations/tests/droits_attendus.py`
- `apps/api/apps/communautes/tests/droits_attendus.py`
- `apps/api/apps/lieux/tests/droits_attendus.py`
- `apps/api/apps/villes/tests/droits_attendus.py`
- `apps/api/openapi.yaml` (généré : `make generate`)
- `apps/web/src/api/schema.d.ts` (généré : `make generate`)
- `docs/superpowers/plans/administration-base/16-api-structures.md` (ce plan : Avancement)

## Fichiers en lecture seule

Le reste du dépôt, dont `apps/api/apps/joueurs/admin/{visibilite,refus,apercu_public}.py`, repris tels quels. Besoin d'y
toucher → **s'arrêter et le signaler**.

## À vérifier au lancement

Un nom différent se suit ; une fonction **absente** arrête la tâche.

- 6a : `VueAdmin` (`permission` en séquence = l'une d'elles, `lecture`), `ecriture.{enregistrer, creer, version_de,
  Conflit}`, `journal.inscrire`, `ListeAdmin`, `FicheAdmin`, `images.admin.images_de_bibliotheque`
- 5 : `visibilite.visibles`, `apercu_public.apercevoir`, `refus`
- 2 : `lieux.services.{donner_accord(lieu, facon, par), accord_sera_retire}`
- 2 : `communautes.controle.{ouvrir_lien(lien, par), controler_lien(lien, par), a_recontroler(jour)}`
- 2 : `villes.lecture.{connues, recensement(departement)}`, `villes.services.{apercu_fusion(de, vers, departement=),
  fusionner(de, vers, departement=, par=, empreinte=)}` (`touches`, `reprises`, `empreinte`), `apps.villes` a un
  `apps.py`
- 2 : `associations.services.{teams_touchees, affilier, desaffilier}`
- 2 : les services ignorent `accord_le` et `controle_le` sur une fiche existante

## Décisions

**Droits** (`Permission`) : teams, associations, communautés `BASE` ; lieux `TOURNOIS` ; ouvrir et contrôler un lien
`LIENS` ; villes connues `BASE` ou `TOURNOIS` ; **fusion de villes `BASE` seul**, lieux compris : elle ne change que le
nom de la ville.

**Personnes** : un membre hors de `visibles(utilisateur)` est rendu sans identifiant ni pseudo (`joueur: null`), et ne
se choisit ni ne s'écrit (404).

**Écritures** : `If-Match` hors création (428, 409), CSRF, journal, champ en trop 422 ; `accord_le` et `controle_le` ne
sont **jamais** acceptés par une fiche. Listes sans donnée de contact.

**Aperçu public** (teams, associations, communautés, lieux) : `POST <d>/apercu-public` et `<d>/{id}/apercu-public`,
mêmes champs que l'écriture, `lecture` → `ApercuPublic` de la fiche **saisie**, par `apercevoir` (transaction annulée,
lecture publique). Même droit que l'écriture ; rien au journal.

**Commun aux quatre** : `GET <d>?q=&departement=&page=&tri=&sens=` → `ListeAdmin` ; `GET <d>/nouveau`, `GET <d>/{id}` →
`FicheAdmin` ; `POST <d>` ; `PUT <d>/{id}`. Aucune suppression. Images : `images_de_bibliotheque()` ou la valeur en
place, sinon 422.

## Contraintes globales

- Test d'abord, vu en échec. Aucun mock de la base, de l'ORM ni de l'horloge ; fabriques ; Redis et S3 réels. Jamais de
  code de production plié à un test. 100 % du code modifié couvert. Ni `retry` ni `sleep`. `make` seulement.
- `filterwarnings = error`, `mypy` strict, `ruff` avec `S`. Données inventées, `.example`.
- Tout commit qui change l'API lance `make generate`, commite les fichiers générés et complète `droits_attendus.py`.
  Composants du schéma préfixés `Admin` ; le mot « mineur » n'y apparaît pas.

## Points de revue

1. **#355** : aucun chemin ne republie un contact ou un lien sans acte explicite.
2. **Aperçu public** sans aucun effet, lien court compris ; il annonce le contact ou le lien retiré.
3. **Concurrence** : contact changé pendant l'accord, adresse changée entre ouverture et contrôle.
4. **Membres protégés** d'une team invisibles sans `MINEURS`, aperçu compris.
5. **Liens à contrôler** : ni auteur ni origine (la commission reste indiscernable).
6. Slug et lien court stables ; aucune photo de joueur parmi les images acceptées.

Aucune interface : e2e et contrôle visuel (375, 768, 1024, 1440, 1920 px) aux écrans et au lot 11. Chemins sous
`apps/api/apps/` ; tests dans `<app>/admin/tests/`.

---

### Tâche 1 : teams et passages

**Fichiers :** créer `teams/admin/**`, `droits_attendus`.
- Test : `teams/admin/tests/{test_fiche,test_passages,test_apercu_public}.py`

**Produit** : les routes communes (`etat=actuelle|sans-membre`), `GET teams/options?q=` (jeux, associations) ;
`POST teams/{id}/passages`, `PUT|DELETE teams/{id}/passages/{p}` `{ joueur, role, jeu, entree, sortie, capitaine }`.
`version` : champs, jeux et passages ; un passage s'écrit par `enregistrer(vue, team, …)` (ordre des verrous).

- [ ] Tests : `test_creation_avec_lien_court` ; `test_tag_pris_422` ; `test_jeu_employe_non_retirable` ;
  `test_capitaine_unique_et_chevauchement_422` ; `test_passage_d_une_autre_team_404` ;
  `test_membre_protege_anonyme_sans_mineurs` (et ses écritures : 404) ; `test_passage_change_la_version` ;
  `test_apercu_n_ecrit_rien` ; `test_logo_hors_mediatheque_422` ; `test_droits`.
- [ ] Code, vert ; commit `feat(api): tient les teams et leurs passages`.

### Tâche 2 : associations

**Fichiers :** créer `associations/admin/**`, `droits_attendus`.
- Test : `associations/admin/tests/{test_fiche,test_affiliation,test_apercu_public}.py`

**Produit** : routes communes ; la fiche rend `teams: {id, nom}[]` (teams touchées, à montrer avant) ; `POST|DELETE
associations/{id}/affiliation`. Création **non affiliée** ; le `PUT` ne change pas `publiee`.

- [ ] Tests : `test_affilier_puis_retirer` (page et club des teams) ; `test_put_refuse_publiee` ;
  `test_teams_touchees_nommees` ; `test_apercu_d_une_non_affiliee_non_visible` ; `test_site_sans_http_422` ;
  `test_version_perimee_409` ; `test_droits`.
- [ ] Code, vert ; commit `feat(api): affilie les associations`.

### Tâche 3 : communautés et liens

**Fichiers :** créer `communautes/admin/**`, `droits_attendus`.
- Test : `communautes/admin/tests/{test_fiche,test_liens,test_apercu_public}.py`

**Produit** :
- Routes communes, `communautes/options` (jeux, lieux). Un lien se désigne par son **`service`** (ses lignes sont
  recréées à chaque enregistrement) et porte `adresse`, `precision_*`, `controle_le`, `a_refaire: boolean` (plus de six
  mois : signalé, jamais retiré).
- `GET communautes/liens?etat=a-controler|a-refaire` (`LIENS`) : `{ communaute, nom, service, adresse, controle_le,
  version }`, sans dire qui a demandé le contrôle.
- `POST communautes/{id}/liens/{service}/ouverture` → `{ adresse }` ; `…/controle` avec `If-Match` (version de la
  communauté), refusé sans ouverture préalable par la même personne.

L'entrée d'un lien signalé par la commission est **réservée** au journal (lot 1, `signaler_lien`) ; aucune entrée ni
réponse d'ici ne la recopie.

- [ ] Tests : `test_controle_sans_ouverture_422` ; `test_adresse_changee_retire_le_lien_du_site` ;
  `test_rejouer_le_put_ne_republie_rien` (#355) ; `test_controle_avec_version_d_avant_le_changement_409` ;
  `test_put_refuse_controle_le` ; `test_apercu_annonce_le_lien_retire` ; `test_a_refaire_la_veille_et_le_jour` ;
  `test_liste_sans_origine` ; `test_journal_sans_signalement` ; `test_droit_liens_sans_base` ;
  `test_droits`.
- [ ] Code, vert ; commit `feat(api): tient les communautés et contrôle leurs liens`.

### Tâche 4 : lieux

**Fichiers :** créer `lieux/admin/**`, `droits_attendus`.
- Test : `lieux/admin/tests/{test_fiche,test_accord,test_apercu_public}.py`

**Produit** (`TOURNOIS`) : routes communes (liste sans contact, `accord: boolean`) ; fiche : champs de `DonneesLieu`,
`accord_le` et façon lus seulement, photos ordonnées ; `POST lieux/{id}/accord { facon: 'courriel' | 'ecrit' |
'telephone' }` avec `If-Match`. Publication par le champ `publie`.

- [ ] Tests : `test_contact_invisible_sans_accord` ; `test_accord_publie_le_contact` ;
  `test_modifier_le_contact_retire_l_accord` ; `test_apercu_annonce_le_contact_retire` ;
  `test_rejouer_le_put_ne_republie_rien` (#355) ; `test_accord_avec_l_ancienne_version_409` ;
  `test_accord_sans_contact_422` ; `test_put_refuse_accord_le` ; `test_photos_hors_mediatheque_422` ;
  `test_liste_sans_contact` ; `test_422_sans_recopier_le_telephone` ; `test_droits` (modérateur 403).
- [ ] Code, vert ; commit `feat(api): enregistre l'accord d'un responsable de lieu`.

### Tâche 5 : villes

**Fichiers :** créer `villes/admin/**`, `villes/tests/droits_attendus.py`.
- Test : `villes/admin/tests/{test_suggestions,test_fusion}.py`

**Produit** (écran `/admin/villes`) :
- `GET villes?departement=` → `{ ville; departement; lieux; teams; communautes; associations }[]` (nombres).
- `POST villes/fusion/apercu { departement?, de, vers }` (`lecture`) → `{ version; touches: {type, id, nom,
  departement, avant, apres}[]; reprises: {libelle, nombre}[] }` : valeurs avant et après, libellé de ce qui est repris.
- `POST villes/fusion` (mêmes champs), `If-Match` = `version` (empreinte du service) → 200 ; empreinte périmée : 409,
  rien d'écrit. Une entrée « fusion de villes » avec les deux graphies.

- [ ] Tests : `test_villes_du_departement_une_fois_chacune` ; `test_apercu_dit_avant_et_apres_sans_ecrire` ;
  `test_fusion_met_a_jour_les_quatre_types` (#302) ; `test_fiche_ajoutee_depuis_l_apercu_409` ; `test_rejouee_409` ;
  `test_base_suffit_meme_avec_un_lieu` ; `test_accord_et_controle_de_lien_inchanges` ; `test_de_egal_vers_422`.
- [ ] Code, vert ; commit `feat(api): réunit deux graphies d'une ville`.

---

### Tâche 6 : vérification du lot

**Fichiers :** aucun nouveau.

- [ ] `make lint`, `make typecheck`.
- [ ] `make test-cible T="apps/api/apps"`.
- [ ] `make coverage-diff BASE=feature/administration-base` : 100 % du code modifié.
- [ ] `make check-generated`, `make migrations-check` (aucune migration). e2e et contrôle visuel : sans objet.
- [ ] `make devteam-perimetre LOT=16-api-structures PLAN=docs/superpowers/plans/administration-base/16-api-structures.md BASE=origin/feature/administration-base` :
  « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, commits, commandes, routes livrées pour les lots 6, 8 et 14.
