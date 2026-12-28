# Administration des compétitions, API des matchs — Plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche, tests d'abord, étapes à cases `- [ ]`.

**Objectif** : l'API du panel sert le tirage (aperçu puis validation), les matchs, les scores rejouables, les
corrections, les horaires, la disqualification, le départage et la fin d'un tournoi. Le site public suit.

**Architecture** : `apps/matchs/admin/`, vues `VueAdmin` sur `matchs.services` et `tournois.services` ; aucune règle
recopiée. Aucun modèle, migration ni page.

**Spec** : `docs/superpowers/specs/2026-12-28-6b-administration-competitions-base.md` (§ 5 « Tirage, scores », 10, 13,
16 ; elle fait autorité), règles sportives : spec 4b § 5 à 7. Mission `administration-competitions`, lot `5-api-matchs`
sur 15.

Critères du § 13 côté API : « Terrain » 1 et 2 ; « Ensemble » (droits, couverture).

## Exécution

- **Mission** : `administration-competitions` · **Issue** : à compléter au lancement
- **Branche** : `feature/administration-competitions-5-api-matchs` · **Base** : `feature/administration-competitions` ·
  **Profil** : complet
- **Dépendances** (à fusionner avant) : `4-api-accueil`, `15-services-matchs`.
- `make` dans le worktree du lot. Un commit par tâche, Conventional Commits, une ligne, sans trailer ni mention d'IA.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Matchs d'un tournoi, lus par le panel
- [ ] **Tâche 2** Score, renvoi, conflits, annulation et direct
- [ ] **Tâche 3** Capture, horaires et journées
- [ ] **Tâche 4** Tirage : aperçu, échange, validation
- [ ] **Tâche 5** Disqualification et départage
- [ ] **Tâche 6** Fin et réouverture d'un tournoi
- [ ] **Tâche 7** Tableau de 16 de bout en bout, le site public suit
- [ ] **Tâche 8** Vérification du lot

> Reprise : (vide)

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Attend le lot 4 et le lot 15.
- Chaque route a sa ligne dans `tests/droits_attendus.py` de son app : tournois (3), inscriptions et reclamations (4), matchs (5), circuits et classements (6).
- Score : `POST /admin/matchs/{id}/score { envoi, version, … }`. La `version` du corps fait foi ; un `If-Match` est ignoré. Annuler dans les 10 s : `DELETE /admin/matchs/{id}/score/{envoi}`. Aucune route `…/annulation`.
- Un `envoi` déjà reçu est reconnu avant tout contrôle (version, statut, droit sur le match excepté), même après une correction ou une annulation : la réponse est un succès, jamais un faux conflit.
- `MatchPanel` : `id`, `version`, camps toujours nommés, y compris dans le 409 `{ actuel, auteur, le }`. `MatchServi` (public) n'est pas employé par le panel.
- Terminer : `POST /admin/tournois/{id}/fin` ; rouvrir : `DELETE /admin/tournois/{id}/fin` avec un motif. L'aperçu donne les points nationaux ; l'écran dit que les points de circuit suivent au calcul du circuit. Lecture ouverte à TOURNOIS et RESULTATS.
- Clore l'accueil : route du lot 4, bouton dans l'écran du tirage (lot 13). Passer « en cours » : route `/statut` du lot 3, qui refuse `termine` et ne rouvre rien.
- `echange: [a, b]` : deux places de l'aperçu.
- La capture d'un résultat s'envoie à part, en ligne.
- Services du lot 15 : `ordre_propose(epreuve, source)` avec `inscription`, `releve` ou `sort` ; `tirer(apercu=…)` ; `Fin` rend aussi `points` par inscription.

## Fichiers du lot (exclusifs)

- `apps/api/apps/matchs/admin/**` [nouveau]
- `apps/api/apps/matchs/tests/droits_attendus.py` [nouveau] (contrat du plan 6a `18-ouverture` ; hors des globs du § 16)
- `apps/api/openapi.yaml` (généré : `make generate`)
- `apps/web/src/api/schema.d.ts` (généré : `make generate`)
- `docs/superpowers/plans/administration-competitions/5-api-matchs.md` (ce plan : Avancement)

## Fichiers en lecture seule

Tout le reste du dépôt, dont `matchs/**` hors les fichiers ci-dessus (`demo*.py` : lot 2, actif en même temps),
`tournois/**`, `administration/**` et `apps/web/**` hors `schema.d.ts`. Besoin d'y toucher, ou fonction **absente** :
**s'arrêter et le signaler dans l'issue**, sans la réécrire dans une vue.

## À vérifier au lancement

Lire le code des lots amont. Un nom différent se suit. Lot 1 (`matchs.services`, sauf mention) :

- `apercu_tirage(epreuve, ordre) -> Apercu` (`ordre`, et matchs `cle`, `tableau`, `groupe`, `tour`, `position`, camps),
  déterministe : `apercu_tirage(e, apercu.ordre) == apercu`, après `echanger` aussi. Sinon pas de validation sans état.
- `tirer(epreuve, apercu=...)` : exactement les camps de l'aperçu.
- **Absent du contrat** : `ordre_propose(epreuve, source) -> list[int]` (inscription, dernier relevé, sort).
- `saisir(match, DonneesScore, version=, envoi=, effacer_suites=, motif=)` : l'envoi est gardé **en base**, reconnu
  **avant** tout contrôle (version, statut), encore après une écriture ultérieure ou son annulation (rien n'est
  réappliqué) ; même envoi sur un autre match : refus ; un envoi refusé n'est pas retenu.
- `annuler_saisie(match, envoi)` : 10 s côté serveur, rejouable ; défait avancement, phase tirée et classement ; refus
  si un match en aval a commencé.
- Un match commencé dans la **phase suivante** augmente aussi la version de ceux de la précédente (la 4b ne le dit que
  dans une phase). Sinon la confirmation « suites » efface un match jamais montré.
- **Absent du contrat** : `joindre_capture(match, image | None, publier)`, sans ressaisie, qui refuse `publier` si un
  camp est non affichable.
- `planifier_serie` ; `preparer_fin(tournoi) -> Fin` (`manques`, `classement`, `points`, avant « termine ») ; les services
  et refus `"champ : motif"` de la 4b.
- 4a : `changer_statut` admet `termine → en-cours`. 4b : `matchs.matchs.consultables`, `lecture.phases`.
- 6a : `VueAdmin` (`lecture = True`, annulation dès 400, `EcritureSansJournal`), `journal.{inscrire,modifie}`,
  `ecriture.{enregistrer,version_de,VersionAbsente}`, `Permission.{TOURNOIS,RESULTATS}`, `tests.outils.ouvrir_panel`.
- `images.services.{enregistrer_image,ImageRefusee}` ; stockage privé de la capture (4b, lot 2).

## Décisions

**Routes** sous `/api/v1/admin/` (`TO` = `TOURNOIS`, `RE` = `RESULTATS`, qui admet aussi le modérateur) :

| Route | Méthodes | Droit | Précondition |
|---|---|---|---|
| `tournois/{id}/matchs?etat=&poste=&jeu=&q=&page=` · `matchs` · `matchs/{id}` | GET | TO ou RE | |
| `matchs/{id}/score` | POST | RE | `version` + `envoi` au corps |
| `matchs/{id}/score/{envoi}` (annulation) | DELETE | RE | `envoi` |
| `matchs/{id}/direct` · `matchs/{id}/capture` | PUT · POST (multipart), DELETE | RE | `version` |
| `matchs/{id}/horaire` | PATCH | TO | `If-Match` |
| `phases/{id}/horaires` · `phases/{id}/journees/{n}` | POST · PUT | TO | `If-Match` |
| `tournois/{id}/tirage?jeu=` · `tournois/{id}/tirage/apercu` | GET · POST (`lecture = True`) | TO | |
| `tournois/{id}/tirage` | POST, DELETE | TO | `If-Match` |
| `inscriptions/{id}/disqualification` | GET · POST | RE | `If-Match` |
| `tournois/{id}/departages` · `phases/{id}/departage` | GET · POST | RE | `If-Match` |
| `tournois/{id}/fin` | GET, POST, DELETE | TO | `If-Match` |

Chemins des plans 7 et 10. La clôture de l'accueil est au lot 4, le passage à « en-cours » au lot 3.

**Précondition des scores** : la `version` entière du match, dans le corps (contrat § 16 : la file d'envoi rejoue un
corps) ; absente : 428 ; un `If-Match` en plus est admis et ignoré. Ailleurs, `If-Match` = empreinte de ce que la personne a lu.

**Verrous** : toute route verrouille le tournoi (`select_for_update`, ordre de la 4b) **avant** `enregistrer`.

**Renvoi** : la route ne cherche pas l'envoi, le service le fait. Version inchangée après `saisir` ou `annuler_saisie` :
c'est un renvoi, 200 avec le match courant, et une entrée de journal `renvoi-recu` (sans elle, `VueAdmin` annule en
`EcritureSansJournal`).

**409** (§ 16, avec `auteur` et `le` de `journal.modifie`) :
`{genre: "concurrente", actuel: MatchPanel, auteur, le}` · `{genre: "suites", matchs: MatchPanel[]}`. La liste
« suites » est montrée, puis renvoyée avec `effacer_suites: true`, le même `envoi` et la même `version`. Les autres
conflits (horaire, tirage, fin) gardent la forme de la 6a `{actuel, auteur, le}`.

**422** `{champs: {champ: [motif]}}` : `admin/erreurs.py::refus(erreur)` découpe `"champ : motif"`.

**Camps au panel** : pas `noms.camp`, qui écrit « Joueur non affiché » (et tous les camps d'un tournoi Jeunes) : on
saisirait un score à l'aveugle. Le panel montre la réalité (§ 4).

```ts
type CampAdmin = { genre: 'joueur' | 'team'; inscription: number; nom: string; tag: string; public: boolean }
  | { genre: 'attente'; nom: ''; issue: 'vainqueur' | 'perdant' | null; match: number | null } | { genre: 'exempt'; nom: '' };
// MatchPanel = MatchServi (4b) avec a, b: CampAdmin, plus id, version, version_horaire, phase (id), jeu, detail: Manche[]
```

`nom` = pseudo ou nom de team : ni nom civil, ni date, ni coordonnée.

**Journal** : valeurs sans aucun nom (numéro, état, score, forfait, côté vainqueur, identifiants d'inscriptions,
horaire, poste, motif). Toute écriture inscrit dans sa transaction.

**Fin** : ni le classement ni les points ne sont écrits ici ; « terminé » les publie. Elle n'est **pas
irréversible** : la 4b admet la correction avec motif après la fin, et demande de « rouvrir d'abord le tournoi » quand
une correction laisse un match à jouer. La réouverture (`DELETE …/fin`, motif obligatoire) vit donc ici. Les relevés
déjà faits ne sont jamais réécrits.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM ; services et fabriques. Ne jamais
  modifier le code de production pour un mauvais test. 100 % du code modifié couvert. Ni `retry` ni `sleep` : les 10 s se
  testent en vieillissant l'envoi en base.
- `filterwarnings = error`, `mypy` strict, `ruff` (`S`). Données en `.example`. Aucune dépendance. Réponses `no-store` ;
  schéma sans le mot « mineur ».
- **Clore une tâche** : ligne dans `droits_attendus.py` pour chaque route, `make generate`,
  `make test-cible T=apps/api/apps/matchs`, `make check-generated`, `make typecheck`, verts ; cocher ; commit.

## Points de revue

1. **Score compté deux fois ou perdu** : renvoi après écriture, correction ou annulation ; deux arbitres.
2. **Mauvais match** : `id` supprimé par un nouveau tirage : 404, jamais un autre match.
3. **Suites** : rien d'effacé qui n'ait été montré ; **tirage** jamais différent de l'aperçu validé.
4. **Interblocages** : tournoi verrouillé en premier.
5. **Fuites** : camps nommés sur les seules routes admin ; aucun nom au journal ; capture jamais publiée avec un camp non
   affichable.
6. **Site public** : écritures par les services (signaux), jamais `update()` ni `bulk_*` dans une vue.

API seule : ni e2e navigateur ni contrôle visuel (lot 10, à 375, 768, 1024, 1440 et 1920 px).

---

### Tâche 1 : matchs d'un tournoi, lus par le panel

**Fichiers** (sous `apps/api/apps/matchs/`) : créer `admin/{__init__,urls,views,serializers,lecture,erreurs}.py`,
`admin/tests/{__init__,aides,test_matchs}.py`, `tests/droits_attendus.py`.

**Interfaces :**
- Consomme : `consultables`, `match_servi` et `MatchServi` (4b), `joueurs.recherche.{mots,page_bornee}`,
  `selections.lecture.instantane`.
- Produit :

```python
def camp_admin(inscription: Inscription | None, ...) -> dict[str, Any]: ...        # lecture.py
def match_panel(match: Match, contexte) -> dict[str, Any]: ...                     # toutes les routes du lot
def refus(erreur: ValueError) -> dict[str, list[str]]: ...                         # erreurs.py
# GET tournois/{id}/matchs : {total, page, par_page: 50, jeux, postes: string[], lignes: MatchPanel[]}
# GET matchs : même page, prêts et en direct des tournois en cours ; chaque ligne porte tournoi: {id, nom}
# GET matchs/{id} : MatchPanel + capture: {url, publique} | null + envoi_annulable_jusqu_a: str | null
```

`etat` : `pret` (à venir, deux camps connus), `a-venir`, `en-direct`, `termine` ; autre : tous. Ordre : en direct,
prêts, à venir, terminés ; puis horaire (vides en dernier), numéro. `q` : numéro (`M12`, `12`) ou nom d'un camp.

- [ ] Tests : `test_le_panel_nomme_un_camp_non_affichable` (mineur, masqué, tournoi Jeunes : pseudo et `public:false` ;
  aucun nom civil) ; `test_filtres_etat_poste_jeu_et_recherche` ; `test_ordre` ; `test_exempts_absents` ;
  `test_pagination` ; `test_requetes_constantes` (4 puis 32 participants) ; `test_tournoi_inconnu_404` ;
  droits (anonyme 404, rédacteur 403, modérateur 200) ; `no-store`.
- [ ] Commit `feat(matchs): liste les matchs d'un tournoi pour le panel`.

### Tâche 2 : score, renvoi, conflits, annulation, direct

**Fichiers :** créer `admin/scores.py`, `admin/tests/{test_score,test_renvoi,test_concurrence}.py` ; modifier
`admin/{urls,views,serializers}.py`.

```python
# Corps : { a, b, forfait: ''|'a'|'b'|'double', manches: {vainqueur, score_a, score_b, personnage_a, personnage_b}[],
#           version: int, envoi: UUID, effacer_suites: bool = false, motif: str = "" }  -> 200 MatchPanel
def saisir_score(match_id: int, corps: Mapping, *, par) -> tuple[Match, bool]: ...   # True : renvoi
def annuler_envoi(match_id: int, envoi: UUID, *, par) -> tuple[Match, bool]: ...
```

Ni la capture ni son drapeau dans ce corps : la saisie **conserve** la capture que le service a gardée.

- [ ] Tests :
  - `test_score_avance_vainqueur_et_perdant` ; `test_score_impossible_422` ; les trois forfaits.
  - `test_meme_envoi_deux_fois_un_seul_score` (version +1 une fois, journal `saisie` puis `renvoi-recu`) ;
    `test_renvoi_apres_correction_annulation_ou_fin_ne_reapplique_rien` ; `test_meme_envoi_autre_match_422`.
  - `test_409_concurrente` (`actuel`, `auteur`, `le`, rien écrit) ; `transaction=True` :
    `test_deux_arbitres_simultanes` (un 200, un 409), `test_meme_envoi_simultane` (deux 200, un effet).
  - `test_409_suites_liste_exacte` puis même corps avec `effacer_suites` : seuls ces matchs effacés ;
    `test_motif_obligatoire_apres_la_fin` ; `test_suite_commencee_apres_la_liste_redonne_un_409`, **phase suivante
    comprise**.
  - `test_annulation_en_dix_secondes`, puis renvoyée ; `test_annulation_tardive_422` ;
    `test_annulation_apres_une_autre_saisie_409` ; `test_direct` (posé, retiré, version périmée 409).
  - Sans `version` 428 ; sans `envoi` 422 ; CSRF ; match supprimé 404 ; tournoi non commencé 422 ; aucun pseudo au
    journal.
- [ ] Commit `feat(matchs): saisit et annule un score depuis le panel, sans doublon ni perte`.

### Tâche 3 : capture, horaires et journées

**Fichiers :** créer `admin/{capture,horaires}.py`, `admin/tests/{test_capture,test_horaires}.py` ; modifier
`admin/{urls,views,serializers}.py`.

```python
# POST matchs/{id}/capture : multipart {fichier, publier: bool, version} ; DELETE {version}
# PATCH matchs/{id}/horaire : {horaire: str | null, poste: str}          If-Match = version_horaire
# POST phases/{id}/horaires : {debut, minutes, postes: str[], apercu: bool} -> planifier_serie (aperçu : annulé)
# PUT phases/{id}/journees/{n} : {horaire} : planifier sur chaque match de la journée, postes gardés
```

`version_horaire` = `version_de({horaire, poste})`. L'aperçu d'une série s'exécute dans un point de sauvegarde annulé,
sans journal ni signal.

- [ ] Tests : `test_capture_privee_par_defaut` ; `test_publier_refuse_un_camp_non_affichable` (422, rien de public) ;
  `test_la_capture_ne_marque_pas_le_match_corrige` ; fichier non image, trop lourd : 422 ;
  `test_serie_vingt_minutes_sur_quatre_postes` (heures littérales) ; journée d'un championnat ; fuseau absent, minutes
  nulles, liste de postes vide : 422 ; `test_apercu_de_serie_n_ecrit_rien` ; `test_horaire_perime_409` ; sans `If-Match` 428.
- [ ] Commit `feat(matchs): planifie les matchs et joint la capture depuis le panel`.

### Tâche 4 : tirage

**Fichiers :** créer `admin/tirage.py`, `admin/tests/test_tirage.py` ; modifier `admin/{urls,views,serializers}.py`.

```python
# GET tournois/{id}/tirage?jeu= -> {epreuve, jeux, inscrits: [{inscription, nom, present, tete}],
#      phases: [{id, format, version_horaires}], tiree_le, commence: bool, version}
# POST tournois/{id}/tirage/apercu : {jeu, ordre?: int[], classement?: bool, au_sort?: bool, echange?: [int, int]}
#      -> {ordre: int[], matchs: [{cle, tableau, groupe, tour, position, a: CampAdmin, b: CampAdmin}], version}
# POST tournois/{id}/tirage : {jeu, ordre}, If-Match = version de l'aperçu -> {tiree_le, version}
# DELETE tournois/{id}/tirage : {jeu}, If-Match = version de l'état tiré
```

`valeurs(epreuve)` de la validation : `tirage_le`, inscriptions comptées, matchs de `apercu_tirage(epreuve, ordre)`
(identifiants seuls). Tout changement depuis l'aperçu, ou un second appui, donne un 409 ; l'écran redemande. L'aperçu
par places (`Groupe[]` du lot 7) se déduit de `matchs`.

- [ ] Tests : `test_apercu_n_ecrit_rien` (ni ligne ni journal) ; `test_echange_de_deux_places` ; à la main, `classement`, `au_sort` ;
  `test_le_tirage_est_exactement_l_apercu_valide` (camps de chaque `cle`, byes compris, à 13 en double et en poules,
  après un échange) ; `test_inscription_ajoutee_ou_retiree_409` sans tirage ; `ordre` avec doublon, étranger, incomplet :
  422 ; `test_double_validation_un_seul_tirage` (et simultanée, `transaction=True`) ; `test_retirage_avant_le_premier_match` ;
  refait ou annulé après un match commencé : 422 ; phases non configurées : 422.
- [ ] Commit `feat(matchs): montre l'aperçu du tirage et applique exactement celui qui est validé`.

### Tâche 5 : disqualification et départage

**Fichiers :** créer `admin/arbitrage.py`, `admin/tests/test_arbitrage.py` ; modifier `admin/{urls,views,serializers}.py`.

```python
# GET inscriptions/{id}/disqualification -> {nom, disqualifie, joues, total, version}
# POST même chemin : {}, If-Match = version_de({disqualifie, joues, total})
# GET tournois/{id}/departages -> [{phase, groupe, camps: CampAdmin[], version}]
# POST phases/{id}/departage : {groupe, ordre: int[]}, If-Match -> {ordre}
```

Le tirage au sort d'une égalité est fait par l'écran et envoyé comme `ordre` (plan 10) ; `departager` l'enregistre.
La disqualification est **irréversible** : l'écran la confirme avec `joues` et `total`.

- [ ] Tests : disqualification en élimination et en poule ; deux fois : 422, une seule ligne ; `joues` changé depuis la
  lecture : 409 ; inscription inconnue : 404 ; `test_egalite_signalee` ; `test_departage_enregistre` ; `ordre` incomplet :
  422 ; rejoué : 409, l'ordre ne change pas ; `SuitesCommencees` : 422 avec les numéros.
- [ ] Commit `feat(matchs): disqualifie et départage depuis le panel`.

### Tâche 6 : fin et réouverture

**Fichiers :** créer `admin/fin.py`, `admin/tests/test_fin.py` ; modifier `admin/{urls,views,serializers}.py`.

```python
# GET tournois/{id}/fin -> {statut, manques: str[], classement: [{epreuve, de, a, camp: CampAdmin}], points: [...], version}
# POST tournois/{id}/fin : {} If-Match -> changer_statut(tournoi, "termine")
# DELETE tournois/{id}/fin : {motif} (1 à 300), If-Match -> changer_statut(tournoi, "en-cours")
```

`points` : forme de `Fin.points` du lot 1. Sous verrou du tournoi, `preparer_fin` est recalculé avant de comparer : on
publie le classement qui a été lu.

- [ ] Tests : `test_apercu_du_classement_et_des_points` (avant la fin, rien de public) ; match restant, égalité, phase
  non tirée : 422 `manques`, statut inchangé ; `test_score_corrige_apres_l_apercu_409` ; terminer deux fois : 409, un
  seul passage ; `test_reouverture_motif_obligatoire` puis correction et nouvelle fin ; motif au journal, jamais dans une
  réponse publique ; résultats publics 404 après réouverture.
- [ ] Commit `feat(matchs): termine et rouvre un tournoi depuis le panel`.

### Tâche 7 : tableau de 16 de bout en bout, le site public suit

**Fichiers :** créer `admin/tests/{test_parcours,test_site_public,test_schema}.py`.

Par le client HTTP seul : les routes des tâches 1 à 6 et les routes publiques de la 4b.

- [ ] `test_tableau_de_16` : aperçu, validation, tous les scores, une correction avec suites, aperçu de fin, fin ;
  chaque match compté une fois, une place par participant.
- [ ] `test_le_bracket_public_change_apres_un_score` : cache chaud, ancien `ETag`, puis 200 avec le score et une autre
  empreinte (signaux exécutés, `django_capture_on_commit_callbacks`) ; de même après correction, annulation, direct,
  disqualification, départage et tirage annulé.
- [ ] `test_listes_et_resultats_publics` : matchs publics à jour ; résultats 404 avant la fin, 200 après ;
  « en-direct » au tournoi après `direct`.
- [ ] `test_schema` : union `CampAdmin`, deux genres de 409, `required` exacts ; aucune route publique ne référence
  `CampAdmin`.
- [ ] Commit `test(matchs): tient un tableau de 16 par l'API et vérifie que le site suit`.

### Tâche 8 : vérification du lot

**Fichiers :** aucun nouveau (corrections dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts ; `make test-cible T=apps/api` (matrice des droits de la 6a comprise).
- [ ] `make coverage-diff BASE=feature/administration-competitions` : 100 %.
- [ ] `make check-generated` ; `make migrations-check` (aucune migration attendue).
- [ ] e2e : sans objet (aucun écran).
- [ ] `make devteam-perimetre LOT=5-api-matchs PLAN=docs/superpowers/plans/administration-competitions/5-api-matchs.md
  BASE=origin/feature/administration-competitions` : « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats ; à signaler au lot 10 et
  au lot 7 : `MatchPanel`, les 409, l'annulation en `DELETE`, un 404 en renvoi : à montrer, jamais à jeter.
