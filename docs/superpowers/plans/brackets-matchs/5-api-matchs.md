# Brackets et matchs, API des matchs et des résultats — Plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche, tests d'abord, étapes à cases `- [ ]`.

**Objectif** : l'API sert les matchs d'un tournoi, la fiche d'un match et ses confrontations, les résultats d'un
tournoi, le fil des résultats et leurs états ; les quatre adresses entrent au registre des fiches.

**Architecture** : lectures dans `apps/matchs/{matchs,fiche,confrontations,resultats}.py`, formes, vues et routes dans
`serializers.py`, `views.py`, `urls.py`. Tout camp passe par `matchs.noms.camp`. Chaque réponse se compose dans
`selections.lecture.instantane()`, en un nombre constant de requêtes, **sans cache** (celui du § 10 ne vise que le
bracket). Aucun modèle, migration, écriture ni page.


**Spec** : `docs/superpowers/specs/2026-12-28-4b-brackets-matchs.md` (§ 5 à 8, 10, 13, 16 ; elle fait autorité).
Mission `brackets-matchs`, lot `5-api-matchs` sur 16. Critères du § 13 couverts côté API : camp non affichable sans
pseudo ni identifiant (matchs, recherche, confrontations, podiums, fil) ; double forfait en finale ; résultats absents
avant la fin.

## Exécution

- **Mission** : `brackets-matchs` · **Issue** : à compléter au lancement
- **Branche** : `feature/brackets-matchs-5-api-matchs` · **Base** : `feature/brackets-matchs` · **Profil** : complet
- **Dépendances** (à fusionner avant) : `4-api-bracket`.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- Un commit par tâche sur la branche du lot, Conventional Commits en français, une ligne, sans numéro d'issue ni
  trailer, **jamais de mention de co-auteur IA**. Jamais de commit sur `develop`, `main` ou la branche de mission,
  jamais de `--force` ni de `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Liste des matchs d'un tournoi · `feature/brackets-matchs-5-api-matchs`
- [ ] **Tâche 2** Recherche par pseudo ou team
- [ ] **Tâche 3** Fiche d'un match
- [ ] **Tâche 4** Historique des confrontations
- [ ] **Tâche 5** Résultats d'un tournoi
- [ ] **Tâche 6** Fil des résultats
- [ ] **Tâche 7** États et registre des fiches
- [ ] **Tâche 8** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher **seulement après tests verts** ; sur interruption, noter ici
l'étape en cours, les fichiers touchés et la suite.

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- `MatchsTournoi.groupes[]` porte aussi `phase: number`. Les matchs en direct forment un premier groupe, sans journée ni jour.
- `MatchServi` porte aussi `format: FormatPhase` ; `nomTour` et `phraseMatch` le reçoivent toujours (« Finale gagnants » en double élimination, « Finale » en simple). `Confrontations.derniers[]` porte aussi `format`, `journee`, `groupe`. `gagnes` et `score` suivent l'ordre des camps a et b du match affiché.
- `periode` : `30-jours`, `3-mois`, `saison` ; absente : tout. `departement` accepte `en-ligne`. `base` compte les lignes sans filtre.
- `lecture.participants(epreuve)` et `lecture.jour(match)` (horaire, sinon début du tournoi) servent aussi au lot 6.
- Les matchs `annule` et `exempte` sont absents des listes et donnent 404.

## Fichiers du lot (exclusifs)

- `apps/api/apps/matchs/matchs.py` [nouveau]
- `apps/api/apps/matchs/fiche.py` [nouveau]
- `apps/api/apps/matchs/confrontations.py` [nouveau]
- `apps/api/apps/matchs/resultats.py` [nouveau]
- `apps/api/apps/matchs/serializers.py`
- `apps/api/apps/matchs/views.py`
- `apps/api/apps/matchs/urls.py`
- `apps/api/apps/matchs/tests/test_api_matchs.py` [nouveau]
- `apps/api/apps/matchs/tests/test_api_fiche_match.py` [nouveau]
- `apps/api/apps/matchs/tests/test_confrontations.py` [nouveau]
- `apps/api/apps/matchs/tests/test_api_resultats.py` [nouveau]
- `apps/api/apps/matchs/tests/test_api_fil.py` [nouveau]
- `apps/api/apps/matchs/tests/test_schema_matchs.py` [nouveau]
- `apps/api/openapi.yaml` (généré : `make generate`)
- `apps/web/src/api/schema.d.ts` (généré : `make generate`)
- `apps/web/src/fiches/**`
- `apps/web/src/proxy.test.ts`
- `docs/superpowers/plans/brackets-matchs/5-api-matchs.md` (ce plan : Avancement)

Aucun nouveau composant : la règle commune (§ 16) n'ajoute rien.

## Fichiers en lecture seule

- `apps/api/apps/matchs/{models,services,lecture,noms,cache,bracket,apps,signals}.py`, `matchs/moteur/**`, les tests et
  fabriques des lots 1, 2, 4, `matchs/demo*.py` (lot 3, actif en même temps)
- `apps/api/apps/{tournois,inscriptions,joueurs,teams,jeux,federation,images,noyau,selections}/**`, `apps/api/config/**`
- `apps/web/**` hors les fichiers ci-dessus, `docs/superpowers/specs/**`, `make/**`, `scripts/**`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## À vérifier au lancement

Lire le code des lots 2, 4 et de la 4a avant la tâche 1. Un écart qui empêche une règle : s'arrêter et le signaler ;
jamais de seconde règle de visibilité.

- `matchs.noms.camp(inscription | None, tournoi) -> CampServi` : forme de `CampServi`
- `noms.camp` : aucune requête par appel avec les préchargements qu'il demande
- `matchs.serializers` : sérialiseurs `MatchServi` (dont `exempt`, `attente`, `suites`) et `Manche`, leurs préchargements
- calcul de `tours` (par phase et par tableau) du lot 4, à réemployer
- `matchs.lecture.joues()`, `.phases(epreuve)`, `.classement(epreuve)`
- `matchs.models.{Phase,Match,Manche,ClassementFinal}`
- état d'un second match de grande finale inutile : `annule` ou `exempte`, camps vides
- `journee` des matchs de poules
- préconditions de `services.{configurer,tirer,saisir}` (statut du tournoi)
- `FicheTournoi.onglets.{matchs,resultats}` : la règle des onglets
- `tournois.lecture.{publies,statut_public,langue_du_tournoi}`, `Tournoi.{categorie,corrige_le}`
- `tournois.annuaire.fenetre(periode, *, passe, aujourdhui)` et ses filtres `departement`, `label`, importables seuls
- `tournois.annuaire.LigneLue`, `tournois.serializers.LigneTournoiSerializer` (contexte `aujourdhui`, `phases`)
- `inscriptions.nombres.COMPTEES`, `inscriptions.tests.fabriques.{creer_epreuve,creer_inscription,aligner}`

## Décisions

**Routes** (`never_cache`, `AllowAny`, sans authentification, lecture seule) : `tournois/<slug>/matchs`,
`…/matchs/<int:numero>`, `…/resultats`, `resultats`, et les mêmes sous `etats/`. Tournoi absent ou brouillon : 404
`{"detail": "introuvable"}`. `langue` inconnue : 400 ; tout autre paramètre hostile ou inconnu est ignoré. `jeu` absent
ou inconnu : la première épreuve. Dates `AAAA-MM-JJ`, heure du Bénin.

**Match consultable** (liste, fiche, voisins, derniers), une seule fonction `consultables(tournoi)` : exclus
`etat="exempte"` (bye) et un match `conditionnel` annulé ou sans camp A.

**Liste** : ordre plat, pagination par 50, puis regroupement de la page. Les `en-direct` d'abord (par `numero`), puis
`phase.ordre`, `journee`, jour, horaire (vides en dernier), `numero`. Groupes : un premier
`{journee: null, jour: null}` réunit les directs, s'il y en a ; ensuite un par (phase, journée) si `journee` est
renseignée (`jour` : premier horaire de la journée ou `null`), sinon par (phase, jour ou `null`). `base` : matchs
consultables de l'épreuve ; `total` : après recherche.

**Recherche** : mots de `joueurs.recherche.mots`, comparés par `cle_de_tri`, **en Python, aux seuls textes servis** d'un
camp `joueur` ou `team` (`nom`, `tag`, `team.nom`, `team.tag`) ; tous les mots dans un même camp. Jamais en SQL sur les
modèles : un camp `masque`, `attente` ou `exempt` n'a aucun texte, donc ne se trouve pas. Ni nom civil ni alignés.

**Fiche** : `MatchServi` + `tournoi`, `jeu`, `format`, `phase` (son ordre), `detail`, `capture`, `corrige_le` (du match),
`precedent`, `suivant` (voisin consultable **de la même épreuve**), `confrontations`. `capture` seulement si
`capture_publique`, capture présente, `etat == "termine"` et les deux camps servis `joueur` ou `team`. Le motif d'une
correction n'est lu nulle part.

**Confrontations** : `null` si un camp servi n'est pas `joueur` ou `team`, ou si `total == 0`. Source `lecture.joues()`
(terminés, sans forfait, exemptés ni annulés), même jeu, mêmes joueurs ou teams quel que soit leur côté, tournois de
`publies()` **hors Jeunes et hors annulés**, où les **deux** camps sont montrés : une ancienne épreuve où une des teams ne l'est pas
ne compte ni dans `total` ni dans `derniers`. Le match de la fiche compte s'il est joué (maquette 6a). `gagnes` et `score`
orientés comme la fiche ; un nul compte dans `total` seul. `jour` : date de l'horaire, sinon `tournoi.debut`. Tri `jour`
puis `numero` décroissants ; `derniers` : cinq ; `depuis` : année du plus ancien.

**Résultats** : 404 tant que `statut_public != "termine"` (annulé compris). `places` : `lecture.classement(epreuve)`, par
50, triées `de`, `a`, puis à égalité les camps affichés par `cle_de_tri(nom)`, les masqués après ; la place d'un masqué
reste. `derniers` : matchs consultables joués de la **dernière phase** : double, la grande finale (ses deux matchs s'il y
en a eu deux) ; simple, dernier tour et petite finale ; championnat, dernière journée. `corrige_le` : celui du tournoi.
`base == total` = nombre de places.

**Fil** : une ligne par `TournoiJeu` d'un tournoi publié `termine` ayant un classement, Jeunes compris (camps masqués) ;
par 20, paginé en SQL ; ordre `-tournoi.fin`, nom sans accent ni casse, `slug`, ordre de l'épreuve. `tournoi` :
`LigneTournoi` ; `participants` : inscriptions `COMPTEES` de l'épreuve ; `podium` : toutes les places `de <= 3`, même
tri que les résultats (double forfait en finale : deux entrées `{de: 1, a: 2}`). Filtres cumulés : `jeu` (actif),
`departement` (clé ou `en-ligne`), `label` (règle de l'annuaire), `periode` (`30-jours`, `3-mois`, `saison`, avec
`passe=True` ; absent ou inconnu : tout). `base` : lignes sans filtre. `filtres` : jeux actifs, douze départements.

**Schéma** : composants `MatchsTournoi`, `GroupeMatchs`, `FicheMatch`, `Confrontations`, `Confrontation`,
`ResultatsTournoi`, `PlaceFinale`, `FilResultats`, `LigneResultat`, `FiltresResultats` ; formes du § 16 exactes ;
énumérations en ligne (`oneOf`), aucun composant d'énumération nouveau.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM ; données par les services et fabriques.
  Ne jamais modifier le code de production pour faire passer un test. 100 % du code modifié couvert. Ni `retry` ni
  attente fixe. Commandes par `make` (et `git`).
- `pytest` : `filterwarnings = error` ; `mypy` strict ; `ruff` avec les règles `S`. Le schéma ne contient jamais le mot
  « mineur ». Aucune dépendance nouvelle.
- **Clore une tâche** : `make generate` si l’API change (commiter les deux fichiers générés), `make test-cible`
  des chemins touchés, `make check-generated`, `make typecheck`, tout vert ; cocher ; un commit.
- Dates et horaires des tests en littéraux ; « aujourd'hui » lu dans la vue et passé aux lectures.

## Points de revue

1. **Mineurs et teams non montrées** : rien d'un camp masqué (pseudo, nom, `slug`, team, département, tête de série) dans aucune réponse ; la
   recherche ne le trouve pas ; son rang dans une place partagée ne le situe pas.
2. **Capture** : l'image montre les deux pseudos ; une adresse déjà servie reste lisible après un masquage.
3. **Confrontations** : forfait, Jeunes, annulé, autre jeu, côtés inversés.
4. **Résultats avant la fin** : 404 de la route et de l'état, aucune place ailleurs.
5. **Places partagées** : deux places 1–2 ; quatre entrées au podium d'une simple sans petite finale.
6. **Plusieurs jeux** : une ligne par jeu, inscrits de l'épreuve seule, numéros uniques dans le tournoi.
7. Requêtes constantes, instantané, page hostile, numéro démesuré.

Aucune interface : ni test de bout en bout ni contrôle visuel dans ce lot (lots 13 et 14, à 375, 768, 1024, 1440, 1920 px).

---

### Tâche 1 : liste des matchs d'un tournoi

**Fichiers :** créer `matchs/matchs.py` ; modifier `matchs/{serializers,views,urls}.py` et les fichiers générés ; test
`matchs/tests/{test_api_matchs,test_schema_matchs}.py`.

**Interfaces :**
- Consomme : `noms.camp`, le sérialiseur `MatchServi`, `publies`, `page_bornee`, `JeuCiteSerializer`, `instantane`,
  `noyau.traduction.{lire_langue,PARAMETRE_LANGUE}`.
- Produit :

```python
# matchs/matchs.py
PAR_PAGE = 50
def consultables(tournoi: Tournoi) -> QuerySet[Match]: ...             # camps, images, teams, manches préchargés
def epreuve_demandee(tournoi: Tournoi, jeu: str) -> TournoiJeu: ...
@dataclass(frozen=True, kw_only=True)
class GroupeLu: journee: int | None; jour: date | None; matchs: list[Match]
def lire_matchs(slug: str, *, jeu: str, q: str, page: str) -> MatchsLus | None: ...
#   MatchsLus : base, total, page, par_page, tournoi, jeu, jeux, groupes
```

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - `test_reponse_entiere` : JSON complet d'une simple à 4 (un match joué, un à venir avec horaire).
  - `test_direct_d_abord` : directs seuls dans le premier groupe ; sans direct, aucun groupe de tête.
  - `test_championnat_par_journee` : aller-retour, `journee` croissante, `jour`, `null` sans horaire.
  - `test_byes_et_second_match_inutile_absents` (5 participants) ; un second match nécessaire est présent.
  - `test_deux_jeux` : `jeu` absent, inconnu, second ; aucun numéro commun ; `jeux` rend les deux.
  - `test_pagination` : 51 matchs → 50 puis 1 ; page hostile ; `base`, `total`, `par_page == 50`.
  - `test_camp_masque` : mineur, masqué, team non montrée : `{"genre": "masque"}` seul ; Jeunes : tous masqués, scores présents.
  - Brouillon, inconnu : 404 ; sans tirage : `groupes == []` ; annulé servi ; `?langue=de` 400 ; `no-store`, `post` 405.
  - Requêtes constantes (4 puis 32 participants avec images et teams) ; instantané (`transaction=True`, `lire_pendant`
    de `jeux.tests.test_lecture_coherente`) ; schéma (`required` et annulables).
- [ ] **Étapes 2 et 3** : implémenter, clore la tâche, commit `feat(matchs): sert la liste des matchs d'un tournoi`.

---

### Tâche 2 : recherche par pseudo ou team

**Fichiers :** modifier `matchs/matchs.py` ; test `matchs/tests/test_api_matchs.py`.

**Interfaces :** consomme `joueurs.recherche.mots`, `joueurs.lecture.cle_de_tri`, `noms.camp` ; produit la règle
« Recherche ».

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - `test_pseudo_et_team` : partie, accents, casse, deux mots ; nom et tag de team ; mots répartis sur deux camps → rien ;
    nom civil → rien.
  - `test_camp_masque_introuvable` paramétré (mineur, masqué, Jeunes, team d'un masqué, team non montrée) : sur son pseudo, son nom, son tag, sa
    team, réponse **identique** à celle d'un mot absent.
  - `test_adversaire_trouve` : le match sort, l'autre camp reste `masque`.
  - `test_masquage_immediat` ; `attente` et `exempt` jamais trouvés ; valeurs hostiles (`\x00`, 300 caractères, `%`) :
    200 ; recherche paginée, requêtes constantes avec `q`.
- [ ] **Étapes 2 et 3** : implémenter, clore la tâche, commit `feat(matchs): cherche un match par pseudo ou team`.

---

### Tâche 3 : fiche d'un match

**Fichiers :** créer `matchs/fiche.py` ; modifier `matchs/{serializers,views,urls}.py` et les fichiers générés ; test
`matchs/tests/{test_api_fiche_match,test_schema_matchs}.py`.

**Interfaces :**
- Consomme : `consultables`, `MatchServi`, `Manche`, `ImageSerializer`, `image_servie`.
- Produit : `lire_fiche_match(slug: str, numero: int) -> FicheMatchLue | None` ; `confrontations` vaut `null` jusqu'à la
  tâche 4.

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - JSON entier d'une grande finale BO5 (manches, personnages) et d'un match à venir (`attente`, `detail == []`, `score`,
    `vainqueur`, `capture` nuls).
  - 404 : bye, second match inutile, numéro inconnu, 0, `999999999999`, brouillon.
  - `test_precedent_suivant` : sautent les byes, `null` aux bouts, jamais l'autre jeu.
  - `test_capture` : publiée → image ; non demandée ou match non terminé → `null`.
  - `test_capture_jamais_avec_un_camp_masque` paramétré (mineur en A, masqué en B, Jeunes, team non montrée, masquage après la saisie) :
    `capture is None`, le `dossier` de l'image absent du corps.
  - Forfait ; double forfait (`vainqueur is None`) ; `corrige_le` présent, motif absent du corps.
  - Requêtes constantes (0 puis 7 manches) ; `no-store`, 405 ; schéma.
- [ ] **Étapes 2 et 3** : implémenter, clore la tâche, commit `feat(matchs): sert la fiche d'un match`.

---

### Tâche 4 : historique des confrontations

**Fichiers :** créer `matchs/confrontations.py` ; modifier `matchs/{fiche,serializers}.py` ; test
`matchs/tests/test_confrontations.py`.

**Interfaces :**
- Consomme : `lecture.joues`, les camps servis de la fiche, `publies`, `langue_du_tournoi`, le calcul de `tours`.
- Produit : `def confrontations(match: Match, a: CampServi, b: CampServi) -> ConfrontationsLues | None`.

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - `test_historique` : six matchs sur trois tournois, côtés inversés, match courant compris : `total == 6`,
    `gagnes == [4, 2]`, cinq `derniers` ordonnés, scores orientés, `depuis`.
  - `test_exclus` paramétré (forfait, double forfait, disqualification, autre jeu, Jeunes, annulé, non terminé).
  - `test_nul_en_bo2` ; `test_teams` (les inscriptions de joueurs n'y comptent pas).
  - `test_epreuve_ou_une_team_n_est_pas_montree` : absente de `total` et de `derniers`, alors que les deux teams sont montrées
    dans l'épreuve de la fiche.
  - `test_null` paramétré : masqué, `attente`, `exempt`, aucun match ; masqué : aucun ancien tournoi ni score dans le
    corps.
  - Requêtes constantes (1 puis 8 tournois) ; nom en `en` incomplet → `fr`.
- [ ] **Étapes 2 et 3** : implémenter, clore la tâche, commit `feat(matchs): ajoute l'historique des confrontations`.

---

### Tâche 5 : résultats d'un tournoi

**Fichiers :** créer `matchs/resultats.py` ; modifier `matchs/{serializers,views,urls}.py` et les fichiers générés ; test
`matchs/tests/{test_api_resultats,test_schema_matchs}.py`.

**Interfaces :**
- Consomme : `lecture.classement`, `consultables`, `epreuve_demandee`, `noms.camp`.
- Produit :

```python
# matchs/resultats.py ; PAR_PAGE_PLACES = 50
def places_triees(classement: Iterable[ClassementFinal], tournoi: Tournoi) -> list[PlaceLue]: ...   # reprise par le fil
def lire_resultats(slug: str, *, jeu: str, page: str) -> ResultatsLus | None: ...   # None : absent ou pas terminé
```

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - 404 : brouillon, à venir, inscriptions ouvertes, en cours (dernier match joué compris), annulé ; 200 à « terminé ».
  - Double à 8 : 1, 2, 3, 4, 5–6, 7–8 ; `derniers` : un ou deux matchs de grande finale.
  - Simple avec et sans petite finale ; championnat ; poules puis élimination.
  - `test_double_forfait_en_finale` : deux places `{de: 1, a: 2}`, `derniers` sans vainqueur.
  - `test_place_d_un_masque_reste` ; `test_position_d_un_masque` : deux mondes (nom masqué premier puis dernier d'une
    place partagée), réponses identiques, joueur puis team non montrée ; Jeunes : toutes masquées.
  - Deux jeux ; 51 places → deux pages ; `corrige_le` ; terminé sans phase : listes vides.
  - Requêtes constantes (4 puis 32 participants) ; schéma.
- [ ] **Étapes 2 et 3** : implémenter, clore la tâche, commit `feat(matchs): sert les résultats d'un tournoi`.

---

### Tâche 6 : fil des résultats

**Fichiers :** modifier `matchs/{resultats,serializers,views,urls}.py` et les fichiers générés ; test
`matchs/tests/{test_api_fil,test_schema_matchs}.py`.

**Interfaces :**
- Consomme : `places_triees`, `fenetre`, filtres de l'annuaire, `LigneTournoiSerializer`, `page_bornee`.
- Produit : `def fil(*, jeu: str, departement: str, label: str, periode: str, page: str, aujourdhui: date) -> FilLu`
  (`PAR_PAGE_FIL = 20`) ; route `resultats` (`lire_resultats_recents`).

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - JSON entier d'une ligne ; `test_une_ligne_par_jeu` : deux jeux → deux lignes, chacune ses `participants` et podium.
  - Absents : brouillon, en cours, annulé, terminé sans classement. Jeunes présent, podium masqué.
  - Podium : quatre entrées (simple sans petite finale) ; deux `1–2` (double forfait).
  - Ordre et égalités de date ; 21 lignes → 20 puis 1.
  - Chaque filtre seul puis cumulés ; bornes de période ; valeurs inconnues et hostiles ignorées ; `base` inchangée.
  - Aucun pseudo ni `slug` masqué dans le corps ; requêtes constantes (1 puis 20 lignes) ; instantané ; schéma.
- [ ] **Étapes 2 et 3** : implémenter, clore la tâche, commit `feat(matchs): sert le fil des résultats`.

---

### Tâche 7 : états et registre des fiches

**Fichiers :** modifier `matchs/{views,urls}.py`, `apps/web/src/fiches/registre.ts` ; test les `test_api_*` du lot,
`apps/web/src/fiches/registre.test.ts`, `apps/web/src/proxy.test.ts`.

**Interfaces :**
- Produit, en vues `@csrf_exempt @require_safe` sans corps (204 ou 404) : `etats/tournois/<slug>/matchs` (un match
  consultable, ou la règle `onglets.matchs` du lot 4) ; `…/matchs/<int:numero>` (consultable) ; `…/resultats` (terminé
  avec un classement) ; `etats/resultats` (204 après une lecture de la base : une panne donne 503).
- Registre : `^/resultats$`, `^/tournois/([^/]+)/matchs$`, `^/tournois/([^/]+)/resultats$` ; pour la fiche, **un seul
  groupe** `^/tournois/([^/]+/matchs/[^/]+)$`, `identifiant: /^[A-Za-z0-9_-]{1,200}\/matchs\/[1-9][0-9]{0,5}$/` (le
  type `Fiche` ne change pas).

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - États : chaque cas 204 et 404, brouillon 404 partout, `no-store`, `post` 405.
  - `registre.test` : les quatre motifs ; `matchs/0`, `matchs/x`, `..`, 7 chiffres → introuvable ; `/resultats/x`,
    `/tournois/a/matchs/1/x`, barre finale : pas des fiches.
  - `proxy.test` : `/resultats` et `/en/tournois/a/matchs/28` demandent leur état ; 404 → réécrit ; panne → 503. Un cas
    qui emploie l'une de ces adresses comme page sans fiche change de chemin, assertion inchangée.
- [ ] **Étapes 2 et 3** : implémenter, clore la tâche, commit `feat(web): inscrit les matchs et les résultats au registre des fiches`.

---

### Tâche 8 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/api apps/web/src"`.
- [ ] `make coverage-diff BASE=feature/brackets-matchs` : 100 % du code modifié.
- [ ] `make check-generated` et `make migrations-check` (aucune migration nouvelle).
- [ ] e2e : aucun fichier touché ; la suite complète est laissée à la CI de la PR.
- [ ] Périmètre : `make devteam-perimetre LOT=5-api-matchs PLAN=docs/superpowers/plans/brackets-matchs/5-api-matchs.md BASE=origin/feature/brackets-matchs` ;
  attendu « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée, jamais le plan modifié pour la cacher).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
