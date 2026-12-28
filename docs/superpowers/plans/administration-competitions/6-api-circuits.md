# Administration des compétitions, API des circuits et relevés — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : sous `/api/v1/admin`, créer, modifier, ordonner et publier les circuits avec le cumul avant et après ;
préparer puis publier un relevé national, relancer un relevé manqué, retirer un nom des anciens classements.

**Architecture** : `apps/circuits/admin/` et `apps/classements/admin/`, au-dessus des services de la 4c et de la base
des routes de la 6a. Un aperçu **exécute le vrai service dans une transaction annulée** : aucun calcul recopié, rien
d'écrit. Aucune migration, aucun modèle.

**Stack** : Django 6.1, DRF, drf-spectacular, PostgreSQL 18, pytest.

**Spec** : `docs/superpowers/specs/2026-12-28-6b-administration-competitions-base.md` (§ 5 « Circuits et classements »,
§ 10, § 16 « Organisation du travail » ; elle fait autorité), avec la 4c (§ 5, 6, 7) et la 6a (§ 5, 6, 7). Plan de la
mission `administration-competitions`, lot `6-api-circuits` sur 15.

**Critères du § 13**, côté API : circuits créés et modifiés sans `make demo` ; aucun relevé publié n'est modifié ;
100 % du code modifié couvert.

## Exécution

- **Mission** : `administration-competitions` · **Issue** : à compléter au lancement
- **Branche** : `feature/administration-competitions-6-api-circuits` · **Base** : `feature/administration-competitions` ·
  **Profil** : complet
- **Dépendances** (à fusionner avant) : `5-api-matchs`.
- `make` dans le worktree du lot. Un commit par tâche, Conventional Commits en français, une ligne, sans trailer,
  **jamais de mention de co-auteur IA**. Jamais sur `develop`, `main` ou la branche de la mission ; ni `--force` ni
  `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Circuits : liste, fiche, choix, création
- [ ] **Tâche 2** Aperçu du cumul, avant et après
- [ ] **Tâche 3** Modification, étapes d'un circuit commencé, publication
- [ ] **Tâche 4** Relevés : état, historique, préparation
- [ ] **Tâche 5** Relevés : publication et relance
- [ ] **Tâche 6** Retrait d'un nom des anciens classements
- [ ] **Tâche 7** Vérification du lot

> Reprise : (vide)

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Chaque route a sa ligne dans `tests/droits_attendus.py` de son app : tournois (3), inscriptions et reclamations (4), matchs (5), circuits et classements (6).
- Étape déjà jouée : ni retirée ni remplacée. Circuit publié : un motif est demandé si le cumul change. Un circuit brouillon jamais publié se supprime ; un circuit publié, jamais.
- `retirer_des_classements` et `calculer_releve` viennent du lot 15. Une route `DELETE` existe donc pour un circuit brouillon jamais publié, et pour lui seul.
- `en_retard` dit qu'un relevé attendu n'a pas été calculé : la 4c n'enregistre aucun échec.
- Retirer un nom des classements : super administrateur, `mot_de_passe_actuel`.

## Fichiers du lot (exclusifs)

- `apps/api/apps/circuits/admin/**` [nouveau]
- `apps/api/apps/classements/admin/**` [nouveau]
- `apps/api/apps/circuits/tests/droits_attendus.py` [nouveau] (contrat de la matrice des droits, 6a lot 18)
- `apps/api/apps/classements/tests/droits_attendus.py` [nouveau]
- `apps/api/openapi.yaml` (généré : `make generate`)
- `apps/web/src/api/schema.d.ts` (généré : `make generate`)
- `docs/superpowers/plans/administration-competitions/6-api-circuits.md` (ce plan : Avancement)

Aucun composant : la règle commune des nouveaux composants n'ajoute aucun fichier.

## Fichiers en lecture seule

Le reste du dépôt, dont les modèles, services, `lecture`, `cumul`, `tasks`, fabriques et tests des apps `circuits` et
`classements`, et `administration`, `matchs`, `tournois`, `jeux`, `textes`, `joueurs`, `config`. Besoin d'y toucher →
**s'arrêter et le signaler dans l'issue**.

## À vérifier au lancement

Non codés à l'écriture (4a à 4c, 6a, lots 1 à 5) : lire le code et les « Arbitrages reçus » avant la tâche 1. Un nom
différent s'adapte ; une fonction absente arrête la tâche, jamais de règle recodée dans une vue.

- `administration.routes.VueAdmin` : `permission`, `reconfirmation`, `lecture = True` (`POST` sans effet) ; montage de
  `apps.<domaine>.admin.urls`
- `administration.droits.Permission.{TOURNOIS, RELEVES}`
- `administration.ecriture.{enregistrer, creer, version_de, Conflit, VersionAbsente}` ; signature de `Conflit`
- `administration.journal.inscrire` ; sérialiseurs communs `ListeAdmin`, `FicheAdmin`, 422 `{champs}`
- `administration.tests.outils.{ouvrir_panel, routes_admin}` et les fabriques d'administrateurs par rôle
- Matrice des droits : comment elle crée l'objet d'une route à paramètre
- `circuits.services.{DonneesCircuit, DonneesEtape, creer_circuit, modifier_circuit, enregistrer_etapes, publier,
  CircuitRefuse}` ; `publier(circuit, *, code=None)` ; `liens.services.{CodeDejaPris, CodeInvalide}`
- `circuits.cumul.{cumul, progression, LigneCumul}` ; `circuits.lecture.{statut_etape, ligue_de}`
- `matchs.noms.{camp, inscriptions_montrables}`
- `classements.services.{relever, ReleveRefuse}` ; `relever(jour=None, *, motif="")` ; `classements.lecture.{dernier,
  montrables}` ; `classements.tasks.controler(maintenant)` ; `Releve`, `LigneReleve`
- **`classements.services.retirer_des_classements(joueur) -> int`** (lot `1-services-tournoi`) : masque le joueur **et**
  anonymise ses lignes dans une transaction ; le corps de la commande 4c `anonymiser_classement`, qui l'appelle. Au
  contrat d'aucun lot à l'écriture : absent, la tâche 6 s'arrête et se signale.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM ; fabriques et services. Ne jamais
  modifier le code de production pour faire passer un test. 100 % du code modifié couvert. Ni `retry` ni `sleep`.
- `filterwarnings = error`, `mypy` strict, `ruff` avec `S`. Aucune dépendance ni donnée réelle.
- Chaque route hérite de `VueAdmin`, déclare `permission`, et ajoute sa ligne à `droits_attendus.py` **dans la même
  tâche**. Toute écriture : CSRF, journal dans la transaction, `If-Match` (hors création et relance). Droit lu en base.
- Composants OpenAPI préfixés `Admin` ; le schéma ne contient jamais le mot « mineur ». Tout commit qui change l'API
  lance `make generate`.

## Décisions

**Droits** : circuits `TOURNOIS` (super administrateur, organisateur) ; relevés et retrait `RELEVES` (super
administrateur). Le barème national reste à l'écran Paramètres (6a).

**Routes** (sous `/api/v1/admin/`) :

| Route | Méthodes | Effet |
|---|---|---|
| `circuits` | GET `?q=&etat=&page=`, POST | liste ; création en brouillon |
| `circuits/options` | GET `?jeu=&categorie=&circuit=` | jeux, épreuves disponibles, règlements |
| `circuits/<int:pk>` | GET, PUT | fiche et étapes en une écriture |
| `circuits/<int:pk>/apercu` | POST (`lecture`) | cumul avant et après, sans écrire |
| `circuits/<int:pk>/publication` | POST `{code?}` | publie |
| `classements/releves` | GET `?page=` | historique et état |
| `classements/releves/apercu` | POST (`lecture`) | prépare le prochain |
| `classements/releves/publication` | POST `{motif}` | publie ce qui a été préparé |
| `classements/releves/relance` | POST | relevé automatique manqué |
| `classements/retraits` | GET `?q=` | joueurs nommés dans un relevé |
| `classements/retraits/<int:joueur>` | GET, POST | avant et après ; retrait |

**Aucun `DELETE`, aucune dépublication** : un circuit et un relevé ne se suppriment pas (4c).

**Circuit** : `valeurs` = champs de `DonneesCircuit` (`jeu`, `reglement` par identifiant) et `etapes:
[{epreuve, ville_fr, ville_en, mois: "AAAA-MM" | null, coefficient}]` dans l'ordre. L'ordre fait partie de la version.
`CircuitRefuse` « champ : motif » → 422 `{champs: {champ: [motif]}}` ; code refusé → champ `code`.

**Circuit commencé** (règles du panel, **[à confirmer]**) :
- Étape **jouée** (`statut_etape` `en-cours`, `en-direct` ou `termine`) : son épreuve ne se retire ni ne se remplace →
  422 `etapes: ["etape_jouee"]`. Elle se déplace ; son coefficient se change.
- Circuit **publié** et écriture qui change le cumul (barème, meilleures étapes, coefficient, ordre) : `motif`
  obligatoire (1 à 300), sinon 422 `motif: ["obligatoire"]`, rien d'écrit. Brouillon : aucun motif.
- Circuit publié : liste d'étapes vide → 422 `etapes`.

**Aperçu du cumul** (`admin/simulation.py`) : dans `transaction.atomic()`, lire `cumul`, appliquer `modifier_circuit`
puis `enregistrer_etapes`, relire, `transaction.set_rollback(True)`. Le cache du cumul est indexé sur l'état lu : une
valeur rangée pendant un aperçu ne vaut que pour ce même état.

**Mouvement** (circuit et relevé) : `{camp: str, rang_avant, rang_apres, points_avant, points_apres}`, `null` = absent.
Seules les lignes changées, plus `inchanges: int`. `camp` : pseudo ou nom de team ; non montrable (règle de `matchs.noms`
ou de `montrables`) : « Joueur non affiché ». Comparaison par identifiant de joueur ou de team, jamais par nom.

**Relevé préparé puis publié** :
- Préparer : `relever(motif="aperçu")` dans une transaction annulée ; rend `{version, jour, precedent, mouvements,
  inchanges, lignes}` ; les mouvements comparent au dernier relevé, par jeu et catégorie (nommés dans la réponse).
- `version` = `version_de` de `{precedent, jour, lignes triées [jeu, categorie, joueur, team, rang, points]}`.
- Publier : `If-Match` = cette version. Dans une transaction : `relever(motif=motif)` (qui prend son verrou), recalcul de
  la version sur le relevé produit, `precedent` relu **après** ; différente → annulation et 409. Un envoi rejoué ou un
  second administrateur reçoit donc 409 : un seul relevé. Aucun verrou recopié.
- Aucune date saisie : « plus tôt » veut dire aujourd'hui (les dates passées restent à la commande serveur).
- Un relevé publié n'a aucune route d'écriture ; la base le refuse de toute façon.

**État** : `{dernier: {jour, fait_le, motif} | null, prochain: datetime, en_retard: bool}`. `prochain` : prochain lundi
6 h du Bénin. `en_retard` : aucun relevé automatique (`motif == ""`) depuis le dernier lundi 6 h passé, tant que la tâche
ne l'a pas rattrapé. **Relance** : seulement si `en_retard` (sinon 422 `releve: ["a_jour"]`), `relever()` sans motif,
dans la requête ; échec → 422 `releve: ["echec"]`, type d'erreur seul au journal technique.

**Retrait** : définitif, mot de passe redemandé (`reconfirmation`, champ `mot_de_passe_actuel`). La fiche montre `avant`
(lignes nommées : jeu, catégorie, jour, rang, points) et `apres` (mêmes rangs et points, sans nom), plus
`profil_masque: true` (le joueur est aussi masqué sur le site). `valeurs(joueur)` = `{lignes: [pk], masque}` : **jamais
de pseudo** dans la version ni au journal. Aucun champ de motif libre.

## Points de revue

1. **Immuabilité** : aucun chemin ne modifie un relevé ou un barème ; l'aperçu ne laisse ni ligne, ni barème, ni lien.
2. **Publié ≠ vu** : résultat corrigé ou barème changé entre préparation et publication → 409.
3. **Concurrence** : deux publications, deux relances, deux écritures d'étapes.
4. **Passé réécrit sans le dire** : motif exigé, étape jouée protégée.
5. **Mineurs et masqués** : non nommés dans les aperçus ; aucun pseudo au journal ni dans `caplog`.
6. **Retrait** : droit, mot de passe, irréversibilité ; le relevé suivant ne renomme pas la personne.
7. Requêtes constantes quand circuits, étapes ou lignes augmentent.

Aucune interface : ni e2e ni contrôle visuel.

**Fin de chaque tâche** : test vu en échec, code, `make generate`,
`make test-cible T="apps/api/apps/circuits apps/api/apps/classements apps/api/apps/administration"`,
`make check-generated`, cocher, commit.

---

### Tâche 1 : circuits, lecture et création

**Fichiers :** créer `circuits/admin/{__init__,urls,views,serializers}.py`,
`circuits/admin/tests/{__init__,test_api_circuits}.py`, `circuits/tests/droits_attendus.py` (sous `apps/api/apps/`) ;
fichiers générés.

**Interfaces** (produit) : routes `circuits`, `circuits/options`, `circuits/<pk>` (GET) ;
`valeurs_circuit(circuit) -> dict` ; fiche = `FicheAdmin` + `{publie, slug, lien, progression,
etapes_lues: [{tournoi: str | null, statut}]}`. `options.epreuves` : `{id, tournoi, debut}`, jeu et catégorie demandés,
tournoi ni brouillon ni annulé, prise par aucun autre circuit (celles de `circuit=` restent).

- [ ] Tests : `test_creation_en_brouillon` (absent de `/api/v1/circuits`, une entrée de journal) ;
  `test_refus_du_service_en_422` (saison, barème, étape d'un autre jeu : rien écrit) ; `test_liste_montre_les_brouillons`,
  `?etat=brouillon|publie`, `?q=`, 50 par page ; `test_options_excluent_brouillon_annule_et_prises` ;
  `test_fiche_entiere` ; `test_droits` (quatre rôles, anonyme 404) ; `test_requetes_constantes`.
- [ ] Commit `feat(circuits): crée et lit les circuits depuis l'API du panel`.

### Tâche 2 : aperçu du cumul

**Fichiers :** créer `circuits/admin/simulation.py`, `tests/test_api_apercu.py` ; modifier `views`, `urls`,
`serializers`, `droits_attendus.py`.

**Interfaces** (produit) :

```python
@dataclass(frozen=True, kw_only=True)
class Simulation: mouvements: list[Mouvement]; inchanges: int; apres_cumul: int | None; ligue: bool
def simuler(circuit: Circuit, valeurs: Mapping[str, object]) -> Simulation: ...   # n'écrit rien
```

`POST circuits/<pk>/apercu`, corps = `valeurs` proposées → 200 `Simulation` ; refus du service → le même 422 que
l'écriture. Ligue en un tournoi : `ligue: true`, aucun mouvement.

- [ ] Tests : `test_apercu_dit_qui_monte_et_descend` (finale passée à 2, totaux refaits à la main) ;
  `test_apercu_n_ecrit_rien` (circuit, étapes avec leurs `pk`, journal identiques) ; `test_cumul_public_inchange_apres`
  (cache chaud avant et après) ; `test_non_affichable_non_nomme` (mineur, masqué, Jeunes : pseudo absent du corps) ;
  `test_refus_identique_a_l_ecriture` ; `test_ligue` ; droits.
- [ ] Commit `feat(circuits): montre le cumul avant et après une modification`.

### Tâche 3 : modification et publication

**Fichiers :** modifier `circuits/admin/{urls,views,serializers}.py`, `droits_attendus.py` ; créer `admin/garde.py`,
`tests/{test_api_etapes,test_api_publication}.py`.

**Interfaces** (produit) : `PUT circuits/<pk>` `{…valeurs, motif?}`, `If-Match`, par `enregistrer` ;
`verifier_etapes(circuit, etapes) -> None` (étape jouée, liste vide d'un publié) ; `POST …/publication` `{code?}`.
Changement du cumul détecté par la comparaison de `cumul` avant et après **dans** la transaction d'écriture ; une
seconde entrée de journal `cumul-modifie` porte `{motif, mouvements: n}`, sans nom.

- [ ] Tests : `test_ordonner_les_etapes` (ordre servi par la route publique ; version périmée 409 ; sans `If-Match` 428) ;
  `test_etape_jouee_ni_retiree_ni_remplacee` (les trois statuts ; annulée et à venir retirables) ;
  `test_motif_exige_si_le_cumul_change` (rien écrit sans lui) ; `test_motif_inutile_en_brouillon` et pour une ville ;
  `test_deux_ecritures_simultanees` (`transaction=True`) : une 409 ; `test_publication` (lien `c`, visible au public ;
  code pris 422, reste brouillon ; republication sans second lien) ; `test_publication_version_perimee` ;
  `test_journal_sans_pseudo` ; droits.
- [ ] Commit `feat(circuits): modifie et publie les circuits depuis le panel`.

### Tâche 4 : relevés, état et préparation

**Fichiers :** créer `classements/admin/{__init__,urls,views,serializers,releves}.py`,
`admin/tests/{__init__,test_api_etat,test_api_apercu}.py`, `classements/tests/droits_attendus.py` ; fichiers générés.

**Interfaces** (produit) :

```python
def etat(maintenant: datetime) -> Etat: ...
def preparer() -> Preparation: ...      # n'écrit rien
def version_du_releve(releve: Releve, precedent: Releve | None) -> str: ...
```

Liste : `{id, jour, fait_le, motif, bareme_debut, lignes: int}`, avec `etat`.

- [ ] Tests : `test_prochain_lundi_6h` (dimanche, lundi 5 h 59 et 6 h, heure du Bénin) ; `test_en_retard` paramétré, et
  accord avec la tâche : `en_retard` faux → `controler` à 6 h ne prend rien ; vrai → il relève ;
  `test_releve_a_motif_ne_compte_pas` ; `test_apercu_avant_apres` (rangs refaits à la main, nouveau et sortant) ;
  `test_apercu_n_ecrit_ni_releve_ni_bareme` ; `test_non_affichable_non_nomme` ; `test_version_stable` (deux aperçus) et
  différente après une correction ; droits (organisateur 403).
- [ ] Commit `feat(classements): prépare le prochain relevé sans le publier`.

### Tâche 5 : relevés, publication et relance

**Fichiers :** modifier `classements/admin/{urls,views,serializers,releves}.py`, `droits_attendus.py` ; créer
`tests/test_api_publication.py`.

**Interfaces** (produit) : `POST releves/publication` `{motif}` + `If-Match` → 201 ligne du relevé ; `POST
releves/relance` → 201. Journal par `creer` : `{jour, motif, lignes}`.

- [ ] Tests : `test_publie_ce_qui_a_ete_prepare` (servi par `/api/v1/classements`) ; `test_releves_anciens_identiques`
  (`values()`) ; `test_motif_obligatoire` (vide, 301) ; `test_sans_if_match_428` ; `test_resultat_corrige_entre_temps_409`
  et barème changé, sans relevé créé ; `test_envoi_rejoue_409_un_seul_releve` ; `test_deux_publications_simultanees`
  (`transaction=True`, `Barrier(2, timeout=10)`) : un 201, un 409 ; `test_relance` (en retard : relevé automatique ;
  à jour : 422 ; deux fois : un seul) ; `test_echec_laisse_le_precedent` (barème incohérent créé par l'ORM : 422, ni
  relevé ni message d'exception dans la réponse ou `caplog`) ; `test_aucune_route_ne_modifie_un_releve` ; droits.
- [ ] Commit `feat(classements): publie un relevé préparé et relance un relevé manqué`.

### Tâche 6 : retrait d'un nom

**Fichiers :** créer `classements/admin/retraits.py`, `tests/test_api_retraits.py` ; modifier `urls`, `views`,
`serializers`, `droits_attendus.py`.

**Interfaces** : consomme `retirer_des_classements(joueur)` ; `GET retraits?q=` (2 caractères au moins, pseudo seul,
20 au plus) → `{id, pseudo, lignes: int}` des seuls joueurs ayant une ligne nommée ; `GET retraits/<joueur>` →
`FicheAdmin` + `{avant, apres, profil_masque}` ; `POST` avec `If-Match` et `mot_de_passe_actuel`, par `enregistrer`.

- [ ] Tests : `test_avant_et_apres` (rangs et points identiques, noms retirés) ; `test_retrait` (tous les relevés ;
  joueur masqué ; `/api/v1/classements` et CSV sans pseudo ; relevé suivant non nommé) ;
  `test_mot_de_passe_exige_et_faux` (rien écrit) ; `test_version_perimee_409` (relevé publié entre-temps) ;
  `test_deux_fois` (409, puis plus dans la recherche) ; `test_autres_joueurs_intacts` ; `test_journal_sans_pseudo`
  (majeur et mineur, libellé compris) ; `test_inconnu_404` ; droits.
- [ ] Commit `feat(classements): retire un nom des anciens classements depuis le panel`.

### Tâche 7 : vérification du lot

**Fichiers :** aucun nouveau (corrections dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/api/apps"` (matrice des droits comprise).
- [ ] `make coverage-diff BASE=feature/administration-competitions` : 100 % du code modifié.
- [ ] `make check-generated` et `make migrations-check` (aucune migration).
- [ ] e2e et contrôle visuel (375, 768, 1024, 1440, 1920 px) : sans objet, aucune interface.
- [ ] `make devteam-perimetre LOT=6-api-circuits PLAN=docs/superpowers/plans/administration-competitions/6-api-circuits.md BASE=origin/feature/administration-competitions` :
  « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler (lot
  `11-ecrans-circuits` : écran du retrait, champ `motif` d'un circuit publié, 409 de publication à refaire préparer).
