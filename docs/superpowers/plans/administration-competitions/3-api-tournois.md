# Administration des compétitions, API des tournois — Plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche, tests d'abord.

**Objectif** : sous `/api/v1/admin/tournois`, lister, créer, dupliquer, prévisualiser, publier, modifier, annuler et
supprimer un tournoi, régler ses phases, et dire **avant** d'écrire ce qui manque, ce qui est verrouillé et qui sera prévenu.

**Architecture** : sous-paquet `apps/tournois/admin/`. Chaque vue hérite de `VueAdmin` (6a) et n'appelle que les services
(4a, 4b, 6b lot 1) : aucune règle de domaine recopiée. Aucun modèle, aucune migration, aucune page.

**Stack** : Django 6.1, DRF, drf-spectacular, PostgreSQL 18, pytest.

**Spec** : `docs/superpowers/specs/2026-12-28-6b-administration-competitions-base.md` (§ 5, 10, 13 et § 16 « Organisation
du travail » ; elle fait autorité). Mission `administration-competitions`, lot `3-api-tournois` sur 15.

**Critères du § 13** (côté API) : tournois, épreuves et phases se créent sans `make demo` ; droits relus en base ;
100 % du code modifié couvert.

## Exécution

- **Mission** : `administration-competitions` · **Issue** : à compléter au lancement
- **Branche** : `feature/administration-competitions-3-api-tournois` · **Base** : `feature/administration-competitions` ·
  **Profil** : complet
- **Dépendances** (à fusionner avant) : `1-services-tournoi`.
- `make` dans le worktree du lot.
- Un commit par tâche, Conventional Commits en français, une ligne, sans numéro d'issue, sans trailer, **jamais de
  mention de co-auteur IA**. Jamais sur `develop`, `main` ou la branche de mission ; ni `--force` ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Liste et fiche neuve · `feature/administration-competitions-3-api-tournois`
- [ ] **Tâche 2** Fiche, création, modification et conséquences
- [ ] **Tâche 3** Publication, statuts, annulation, suppression, duplication
- [ ] **Tâche 4** Phases et réglage conseillé
- [ ] **Tâche 5** Aperçu avant publication
- [ ] **Tâche 6** Droits, journal et schéma d'ensemble
- [ ] **Tâche 7** Vérification du lot

> Reprise : (vide)

Cocher **après tests verts** ; interruption : noter l'étape, les fichiers touchés et la suite.

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Chaque route a sa ligne dans `tests/droits_attendus.py` de son app : tournois (3), inscriptions et reclamations (4), matchs (5), circuits et classements (6).
- Écriture qui préviendrait des personnes (date, lieu, annulation) : sans `confirme: true`, 422 `confirmation-requise` avec le nombre d'inscrits et de responsables légaux.
- Dupliquer : `dupliquer(tournoi, *, nom_fr, debut, fin, par)` ; l'écran demande le nom et les dates, l'adresse de la copie en découle.
- Clore l'accueil : route du lot 4, bouton dans l'écran du tirage (lot 13). Passer « en cours » : route `/statut` du lot 3, qui refuse `termine` et ne rouvre rien.
- « Réglage conseillé » : `tournois/admin/conseil.py`, servi par ce lot ; les seuils sont ceux de la spec, à confirmer par la commission sportive.
- Lecture d'un tournoi : TOURNOIS, ACCUEIL ou RESULTATS.
- La copie des phases d'un tournoi dupliqué arrive avec le lot 15 : aucun test de ce lot ne l'attend. Tous les `Manque` sont bloquants.

## Fichiers du lot (exclusifs)

- `apps/api/apps/tournois/admin/**` [nouveau]
- `apps/api/apps/tournois/tests/droits_attendus.py` (règle de la 6a : une ligne par route ; le lot 1 est déjà fusionné)
- `apps/api/openapi.yaml` (généré : `make generate`)
- `apps/web/src/api/schema.d.ts` (généré : `make generate`)
- `docs/superpowers/plans/administration-competitions/3-api-tournois.md` (ce plan : Avancement)

Aucun composant : règle commune sans objet.

## Fichiers en lecture seule

- Tout le reste de `apps/api/apps/tournois/**` (`models`, `services`, `lecture`, `liens`, `serializers`, `views`, `tests/`)
- `apps/api/apps/{administration,parametres,inscriptions,matchs,classements,comptes,images,jeux,lieux,communautes,textes,liens,noyau}/**`
- `apps/api/config/**`, `apps/web/src/**` hors le fichier généré, `docker/**`, `make/**`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## À vérifier au lancement

Une fonction **absente** arrête la tâche.

- 6b-1 : `tournois.services.dupliquer(tournoi, par)` ; accepte-t-il `nom_fr`, `debut`, `fin` (voir « Décisions ») ?
- 6b-1 : `tournois.services.manques(tournoi) -> list[Manque]`, `Manque` portant `champ` et `code`.
- 6b-1 : `tournois.services.consequences(tournoi, donnees: DonneesTournoi) -> Consequences`. Exigé ici :
  `inscrits_a_prevenir: int` (personnes, toujours rempli), `deplace: bool` (date, heure ou lieu changés hors brouillon),
  `refus: dict[str, str]` (champs interdits dès la première inscription).
- 6b-1 : le refus « jeux, titulaires, participants, catégorie dès la première inscription » est **tenu par les services**
  d'écriture, sous verrou, pas seulement annoncé par `consequences`.
- 4a : `tournois.services.{enregistrer_tournoi,changer_statut,supprimer_brouillon,TournoiRefuse,DonneesTournoi,DonneesEpreuve,DonneesEtape}` ;
  `tournois.lecture.{lieu_affiche,label}` ; `inscriptions.nombres.{inscrits_par_epreuve,COMPTEES}`.
- 4a lot 5 : `tournois.serializers.FicheTournoiSerializer` et `tournois.fiche.FicheLue(tournoi, inscrits, code_court)`.
- 4b : `matchs.services.{configurer,DonneesPhase,SaisieRefusee}` ; `matchs.models.Phase` ; `TournoiJeu.tirage_le` ;
  `matchs.moteur.verifier_enchainement`.
- 4c : `classements.models.Bareme`, nom du champ du seuil de participants.
- 5a : `comptes.services.reglages_age` (âge minimum par défaut).
- 6a lot 1 : `administration.routes.VueAdmin` ; `permission` peut-elle dépendre de la méthode (propriété) ? À défaut, une
  vue par droit. `administration.ecriture.{enregistrer,creer,Conflit,version_de}` ; `administration.journal.inscrire`.
- 6a lot 8 : la forme suivie par un `DELETE` avec `If-Match` (`enregistrer` relit l'objet après `ecrire`) : la reprendre.
- 6a lots 5 et 6 : sérialiseurs `ListeAdmin`, `FicheAdmin`, 422, fabriques d'administrateurs, `tests/outils.ouvrir_panel` ;
  critère « image de la médiathèque » de `apps.images.admin`.
- 6a lot 2 : `parametres.lecture.lire().categories_ouvertes`.

## Décisions

Routes, paramètres et formes suivent « À vérifier au lancement » du plan 8, leur consommateur. Préfixe
`/api/v1/admin`, déclaré dans `tournois/admin/urls.py`.

| Route | Méthodes | Droit |
|---|---|---|
| `/tournois` | GET · POST | lecture · `TOURNOIS` |
| `/tournois/nouveau` | GET | `TOURNOIS` |
| `/tournois/{id}` | GET · PUT, DELETE | lecture · `TOURNOIS` |
| `/tournois/{id}/manques` | GET | lecture |
| `/tournois/{id}/consequences` | POST (`lecture = True`, sans journal) | `TOURNOIS` |
| `/tournois/{id}/annulation` | GET, POST | `TOURNOIS` |
| `/tournois/{id}/publication`, `/statut`, `/duplication` | POST | `TOURNOIS` |
| `/tournois/{id}/apercu` | GET | `TOURNOIS` |
| `/tournois/{id}/epreuves/{eid}/phases` | GET · PUT | lecture · `TOURNOIS` |

- **Lecture** = `TOURNOIS`, `ACCUEIL` ou `RESULTATS` : le modérateur doit atteindre l'accueil et les scores. Toute
  écriture : `TOURNOIS` (super administrateur, organisateur).
- **Fiche** : `FicheAdmin<ValeursTournoi>`. `valeurs` = champs de `DonneesTournoi` (lieu, communauté, règlement, image par
  identifiant ; épreuves avec leur `id`). Elle est l'empreinte de la version : ni phases, ni **nombre d'inscrits** (une
  inscription ne met pas l'organisateur en conflit).
- **Hors `valeurs`** : `statut`, `statuts_permis`, `inscrits`, `annulation_fr/en`, `adresse` (`/tournois/<slug>`),
  `lien: { prefixe: "t", code }`, `figes: string[]` (champs fermés dès la première inscription), et `choix`.
- **`choix`** : `jeux [{id, nom, actif}]`, `lieux`, `communautes`, `reglements`, `departements`, `categories [{code,
  ouverte}]`, `age_minimum`, `seuil_participants`. `/nouveau` rend une fiche aux valeurs par défaut.
- **Adresse publique** : le `slug` est fixé à la création (4a), jamais réécrit ; `code` du lien lu à la création seule.
- **`If-Match`** sur `PUT`, `DELETE`, publication, statut, annulation et phases (428 sans, 409 fiche entière).
- **Refus** : `TournoiRefuse` et `matchs.SaisieRefusee` (« champ : motif ») → 422 `{champs: {champ: [code]}}`, par une
  seule fonction `tournois/admin/refus.py::traduire`.
- **Qui sera prévenu** : `consequences` (corps du `PUT`) → `{ prevenus, refus: Record<champ, string[]> }`, `prevenus`
  valant 0 si date, heure et lieu ne changent pas ou en brouillon. `GET …/annulation` → `{ prevenus }` (tous les inscrits).
  L'écran le montre avant d'écrire.
- **Motif d'annulation** : obligatoire, c'est `annulation_fr` (160 caractères), **publié sur la page** ;
  `annulation_en` facultatif.
- **Statuts** : `/publication` seule sort du brouillon. `/statut { statut }` : brouillon, a-venir,
  inscriptions-ouvertes, en-cours. `termine` est refusé (lot 5), `annule` passe par `/annulation`. L'ordre permis reste
  celui de `changer_statut`.
- **Catégorie fermée** : à la création, à la duplication et au changement, une catégorie absente de
  `categories_ouvertes` donne 422 `champs.categorie = ["fermee"]` ; une catégorie déjà en place reste acceptée.
- **Duplication** : brouillon neuf sans inscription ni match ; rend `{ id }`. Le `slug` étant figé à la création, un nom
  copié donne une adresse définitive « …-2 » : **à signaler** si le lot 1 n'y pourvoit pas.
- **Tournoi publié** : un `PUT` qui fait apparaître un manque absent avant l'écriture est refusé (422) ; un manque ancien
  n'empêche pas de modifier.
- **Liste** : `?q=&statut=&jeu=&page=&tri=&sens=` ; par 50, début décroissant par défaut. Ligne : `id, nom, debut, heure,
  jeux, lieu, statut, inscrits, places`.
- Journal : objet = le tournoi ; actions `creation`, `modification`, `publication`, `statut`, `annulation`,
  `duplication`, `suppression`, `phases`.

## Contraintes globales

- Test vu en échec d'abord. Aucun mock de la base ni de l'ORM ; fabriques et services. Jamais de code de production
  changé pour un mauvais test. 100 % du code modifié couvert. Ni `retry` ni attente fixe.
- `filterwarnings = error`, `mypy` strict, `ruff` avec `S`. `make` et `git` seuls. Aucune dépendance.
- Toute écriture : journal dans sa transaction, droit lu en base, CSRF, `no-store` (hérités de `VueAdmin`).
- Le schéma ne contient jamais le mot « mineur ». Composants préfixés `Admin` (`--fail-on-warn`).
- Aucune réponse ni journal ne porte un nom, un pseudo ou un nombre par âge : des totaux seulement.

## Points de revue

1. **Qui sera prévenu** : le nombre annoncé compte les mêmes personnes que les avis de la 5b (hors responsables
   légaux, à signaler) ; publication et brouillon n'envoient rien.
2. **Champs figés** : chaque champ annoncé est réellement refusé par le service (`PUT` forgé), et l'inverse.
3. **Lien mort** : `slug` et code jamais changés ; retour au brouillon d'un tournoi publié (la page répond 404).
4. **Contournement** : aucune route ne sort du brouillon sans le contrôle des manques, ni ne termine.
5. **Concurrence** : deux organisateurs ; inscription arrivée entre les conséquences et l'écriture ; tournoi verrouillé
   d'abord.
6. **Fuites** : l'aperçu d'un brouillon n'est servi qu'au panel ; lieu et communauté non publiés suivent les règles
   publiques ; image hors médiathèque (photo de joueur) refusée.

Aucune interface : ni e2e ni contrôle visuel (375, 768, 1024, 1440 et 1920 px : lot 8).

Chemins des tâches sous `apps/api/apps/tournois/`. **Fin de chaque tâche** : `make generate`, tests verts, cocher,
un commit.

### Tâche 1 : liste et fiche neuve

**Fichiers :**
- Créer : `admin/{__init__,urls,serializers,views,lecture}.py`
- Test : `admin/tests/{__init__,fabriques,test_liste,test_nouveau}.py`

**Interfaces :**
- Consomme : `VueAdmin`, `Permission`, `ListeAdmin`, `lieu_affiche`, `inscrits_par_epreuve`, `lire()`, `reglages_age`.
- Produit : `GET /tournois` ; `GET /tournois/nouveau` (valeurs par défaut et `choix`).

- [ ] **Étape 1** : tests. `test_liste_brouillons_compris_par_date_decroissante` ; `test_filtres_recherche_et_tri` (q sur
  le nom français, sans accent ni casse) ; `test_inscrits_et_places_sommes_des_epreuves` ; `test_requetes_constantes`
  (1 puis 20 tournois rattachés à des lieux différents) ; `test_organisateur_et_moderateur_lisent` ; `test_redacteur_403` ;
  `test_sans_acces_404` ; `test_categories_fermees_marquees` (Vétérans fermé par défaut) ; `test_jeu_desactive_inactif` ;
  `test_nouveau_refuse_au_moderateur`.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : commit `feat(tournois): liste les tournois du panel et sert la fiche neuve`.

### Tâche 2 : fiche, création, modification et conséquences

**Fichiers :**
- Créer : `admin/refus.py`
- Modifier : `admin/{urls,serializers,views,lecture}.py`
- Test : `admin/tests/{test_fiche,test_ecriture,test_consequences}.py`

**Interfaces :**
- Consomme : `enregistrer_tournoi`, `manques`, `consequences`, `enregistrer`, `creer`, `inscrire`.
- Produit : `POST /tournois` (201), `GET|PUT /tournois/{id}`, `GET …/manques` → `{ manques: [{ champ, motif, vue:
  "fiche" | "phases", epreuve: int | null }] }`, `POST …/consequences` ; `lecture.fiche(tournoi)` et `valeurs(tournoi)`,
  réemployés à la tâche 3.

- [ ] **Étape 1** : tests.
  - `test_creation_en_brouillon_puis_lecture` : valeurs relues champ par champ, `adresse`, lien `t`, une entrée de
    journal ; page publique 404 ; `test_manques_egaux_a_ceux_du_service` avec leur vue et leur épreuve.
  - `test_refus_422_par_champ` (paramétré : `nom_fr` vide, `fin` avant `debut`, texte libre sans département, anglais sans
    français, `places` 1 et 257, balise, image hors médiathèque) : rien écrit, rien au journal.
  - `test_categorie_fermee_422` ; `test_categorie_deja_en_place_acceptee`.
  - `test_slug_et_code_ignores_apres_creation` : renommer garde `adresse` et `lien`.
  - `test_une_epreuve_gardee_garde_son_id` (réordonner, ajouter).
  - `test_consequences_d_un_deplacement` : chaque personne d'une team comptée une fois ; 0 pour un changement de
    présentation ou un brouillon ; rien d'écrit ni au journal. L'écriture émet `tournoi_deplace` une fois.
  - `test_figes_apres_inscription` : `epreuves` (jeux, participants, titulaires), `categorie` annoncés ; chacun, forgé
    en `PUT`, donne 422 et rien d'écrit ; libres avant la première inscription ; `places` sous le nombre pris : 422.
  - `test_publie_ne_perd_rien_d_obligatoire` ; `test_ancien_manque_n_empeche_pas`.
  - `test_version_perimee_409_avec_auteur` ; `test_sans_if_match_428` ; `test_une_inscription_ne_change_pas_la_version`.
  - `test_fiche_requetes_constantes` (1 puis 3 épreuves).
- [ ] **Étape 2** : implémenter ; refus et manques sont relus **dans** `ecrire()`, sous le verrou.
- [ ] **Étape 3** : commit `feat(tournois): crée et modifie un tournoi depuis le panel`.

### Tâche 3 : publication, statuts, annulation, suppression, duplication

**Fichiers :** modifier `admin/{urls,serializers,views}.py` ; test `admin/tests/{test_publication,test_statuts,test_duplication}.py`.

**Interfaces :**
- Consomme : `changer_statut`, `supprimer_brouillon`, `dupliquer`, fiche de la tâche 2.
- Produit : `POST …/publication` (sans corps) ; `POST …/statut { statut }` ; `GET|POST …/annulation` (`{ annulation_fr,
  annulation_en? }`) ; `DELETE /tournois/{id}` (204) ; `POST …/duplication` (201, `{ id }`).

- [ ] **Étape 1** : tests.
  - `test_publication_refusee_avec_la_liste_des_manques` : 422 `champs.publication` = les codes de `manques()`, statut
    `brouillon`, rien au journal. Complété : `a-venir`, page publique 200, `t/<code>` résout.
  - `test_publication_deux_fois_422`.
  - `test_statut_ne_publie_pas_un_brouillon` ; `test_statut_refuse_termine_et_annule` ; ordre interdit : 422
    `champs.statut` ; `statuts_permis` égal aux transitions réellement acceptées (paramétré sur les six statuts).
  - `test_annulation_sans_motif_422` ; `test_prevenus_avant_d_annuler` n'écrit rien ; annulée : phrase
    publique servie, `tournoi_annule` émis une fois ; depuis brouillon ou terminé : 422.
  - `test_retablir_efface_le_motif`.
  - `test_suppression_d_un_brouillon` : 204, journal ; publié, annulé, inscrit : 422, rien supprimé ; version périmée :
    409.
  - `test_duplication` : brouillon, champs repris, épreuves et phases configurées selon le lot 1, aucune inscription,
    aucun match, adresse et lien neufs ; source intacte ; catégorie fermée : 422.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : commit `feat(tournois): publie, annule, duplique et supprime un tournoi`.

### Tâche 4 : phases et réglage conseillé

**Fichiers :**
- Créer : `admin/conseil.py`
- Modifier : `admin/{urls,serializers,views,lecture}.py`
- Test : `admin/tests/{test_conseil,test_phases}.py`

**Interfaces :**

```python
def conseiller(participants: int) -> list[DonneesPhase]: ...     # pur ; [] sous 2 participants
```

| Participants | Conseil |
|---|---|
| 2 | élimination simple, BO3 |
| 3 à 5 | championnat, BO3, aller simple |
| 6 à 32 | élimination double, BO3, finale BO5 |
| 33 à 256 | élimination simple, BO3, finale BO5, petite finale |

`GET|PUT …/epreuves/{eid}/phases` : `FicheAdmin<{ phases: DonneesPhase[] }>` avec `tire: bool` et
`conseil: { inscrits, phases }` (`conseiller(inscrits comptés)`, à défaut les `places` ; proposé, jamais appliqué).
Version propre aux phases de l'épreuve ; `enregistrer` verrouille le tournoi et appelle `configurer`.

- [ ] **Étape 1** : tests. `test_conseil_valide_de_2_a_256` (chaque n passe `verifier_enchainement`) ; bornes 2, 3, 5, 6,
  32, 33 ; `test_configurer_puis_relire` ; `test_enchainement_interdit_422` (`champs.phases`, anciennes phases gardées) ;
  `test_bo2_hors_championnat_422` ; `test_epreuve_d_un_autre_tournoi_404` ; `test_apres_tirage_422_et_tire_vrai`
  (l'autre épreuve reste libre) ; `test_termine_ou_annule_422` ; `test_version_perimee_409` ; journal `phases`.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : commit `feat(tournois): règle les phases et conseille un format`.

### Tâche 5 : aperçu avant publication

**Fichiers :** modifier `admin/{urls,views,lecture}.py` ; test `admin/tests/test_apercu.py`.

**Interfaces :** `GET /tournois/{id}/apercu?langue=` → `FicheTournoi` (la forme **publique** de la 4a, même composant),
pour tout statut. Le tournoi est chargé ici avec les mêmes préchargements que `lire_fiche` ; un brouillon est présenté
« a-venir » **en mémoire seulement** (`statut_public` refuse le brouillon), sans écriture.

- [ ] **Étape 1** : `test_apercu_d_un_brouillon_egal_a_la_fiche_publique_apres_publication` (JSON entier, hors champ qui
  dépend du statut) ; `test_le_brouillon_reste_brouillon` ; lieu et communauté non publiés : ni adresse ni nom ;
  `test_anonyme_404` et la route publique du brouillon toujours 404 ; `Cache-Control: no-store` ; requêtes constantes.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : commit `feat(tournois): sert l'aperçu d'un tournoi au panel`.

### Tâche 6 : droits, journal et schéma d'ensemble

**Fichiers :** créer `tests/droits_attendus.py` (ou le compléter), `admin/tests/{test_droits,test_schema}.py`.

**Interfaces :** `ATTENDU: dict[tuple[str, str], frozenset[str]]`, contrat de la 6a lot 18, une entrée par méthode et
motif du lot.

- [ ] **Étape 1** : la liste des routes est lue des `urlpatterns` (une route sans ligne fait échouer) ; anonyme, joueur,
  sans code, suspendu : 404 ; les quatre rôles selon le tableau ; case `TOURNOIS` décochée : 403 à la requête suivante ;
  toute écriture réussie laisse une entrée, un échec d'`inscrire` annule tout ; CSRF exigé ; schéma : composants
  préfixés, `required` exacts, aucun « mineur » ; les tests de schéma existants restent verts.
- [ ] **Étape 2** : corriger les vues ; `make test-cible T="apps/api/apps/tournois apps/api/apps/administration"`.
- [ ] **Étape 3** : commit `test(tournois): prouve les droits et le journal des routes du panel`.

### Tâche 7 : vérification du lot

**Fichiers :** aucun nouveau (corrections dans les fichiers du lot).

- [ ] `make lint`, `make typecheck`, `make check-generated`, `make migrations-check` (aucune migration) verts.
- [ ] `make test-cible T="apps/api/apps/tournois apps/api/apps/administration apps/api/apps/matchs apps/api/apps/inscriptions"`.
- [ ] `make coverage-diff BASE=feature/administration-competitions` : 100 %. e2e et contrôle visuel : sans objet.
- [ ] `make devteam-perimetre LOT=3-api-tournois PLAN=docs/superpowers/plans/administration-competitions/3-api-tournois.md BASE=origin/feature/administration-competitions` : « Périmètre OK ».
- [ ] Rapport final (`Statut: DONE|PARTIAL|BLOCKED`, commits, commandes), à signaler : au lot 8 (`choix` dans la
  fiche, motif d'annulation public) ; `Tournoi` sans `libelle_journal`
  (le journal montre « tournoi n ») ; tout écart de « À vérifier au lancement ».
