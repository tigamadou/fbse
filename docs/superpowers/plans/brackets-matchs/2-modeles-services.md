# Matchs, modèles et services — Plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche, tests d'abord, cases `- [ ]`.

**Objectif** : l'app `matchs` tire, saisit, fait avancer, corrige et classe sans perte silencieuse ; la base garantit
le numéro des matchs et la fin d'un tournoi ; les inscriptions tirées sont figées.

**Architecture** : `apps/matchs` : `models.py`, `migrations/`, `services.py` (seule porte d'écriture), `calcul.py`
(lignes ↔ `moteur`, recalcul d'une épreuve), `lecture.py`, `liens.py` (préfixe `b`). Aucune route, aucun fichier
généré, aucune démonstration (lot 3). **Stack** : Django 6.1, PostgreSQL 18, pytest.

**Spec** : `docs/superpowers/specs/2026-12-28-4b-brackets-matchs.md` (§ 5, 6, 13 et § 16 ; elle fait autorité). Plan de
la mission `brackets-matchs`, lot `2-modeles-services` sur 16.

**Critères du § 13** : score impossible, tournoi terminé trop tôt, correction après le match suivant refusés avec un
message clair ; deux saisies simultanées sans perte silencieuse ; enchaînements permis, persistés de bout en bout.

## Exécution

- **Mission** : `brackets-matchs` · **Issue** : #467
- **Branche** : `feature/brackets-matchs-2-modeles-services` · **Base** : `feature/brackets-matchs` · **Profil** : api
- **Dépendances** (à fusionner avant) : `1-moteur`.
- `make` dans le worktree du lot. Un commit par tâche (une ligne, Conventional Commits en français, sans numéro
  d'issue, trailer ni mention d'IA). Jamais sur `develop`, `main` ou la mission ; ni `--force` ni `--no-verify`.

## Avancement

Statut : ✅ terminé · Prochaine tâche : aucune

- [x] **Tâche 1** Modèles, contraintes et fabriques
- [x] **Tâche 2** Lien court « b »
- [x] **Tâche 3** Configurer, tirer, figer les inscriptions
- [x] **Tâche 4** Saisir, planifier, mettre en direct
- [x] **Tâche 5** Enchaînement, départage, classement, lecture
- [x] **Tâche 6** Correction et suites
- [x] **Tâche 7** Disqualification
- [x] **Tâche 8** Garde-fous en base
- [x] **Tâche 9** Vérification du lot

> Reprise : (vide)

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- `Disqualification`, `Correction`, `Match.d_office`, `Match.tournoi` et `Phase.etat` (`a-tirer`, `en-cours`, `a-departager`, `finie`) entrent au contrat.
- `lecture.tables(phase) -> dict[int, list[Ligne]]` et `lecture.resolution(phase) -> Resolution` passent les lignes de la base au moteur ; les lots 4 à 6 ne les refont pas.
- Second match de grande finale inutile : état `annule`, camps vides ; aucun écran ne le montre.
- La capture est stockée en privé ; publier en fait une copie publique au nom imprévisible. `services.retirer_capture(match)` supprime cette copie ; le lot 4 l'appelle dès qu'un camp cesse d'être affichable.
- Capture (lead dev, #467) : `images.services.enregistrer_image(contenu, *, publier=True)` et
  `publier_declinaisons(image)` et `envoyer_declinaisons(image, dossier)` ; à `publier=False`, rien n'est écrit en public.
- Registre `CopieASupprimer` (migration `matchs 0004`) : le `dossier` d'une publication y est noté avant la première
  écriture ; l'envoi ne réserve que cette note, la demande est rejugée sous verrous ensuite ; chaque copie à retirer avec le retrait ; `supprimer_les_copies` le rejoue toutes les 5 minutes.
- `Tournoi.termine_le` (migration `tournois 0007`) : première fin, gardée à la réouverture ; toute correction ensuite
  exige un motif et pose `corrige_le`.

## Fichiers du lot (exclusifs)

Aucun composant d'interface.

- `apps/api/apps/matchs/**`
- `apps/api/apps/tournois/**`
- `apps/api/apps/inscriptions/**`
- `docs/superpowers/plans/brackets-matchs/2-modeles-services.md` (ce plan : Avancement)
- `apps/api/apps/images/services.py`
- `apps/api/apps/images/tests/test_enregistrement.py`
- `docs/superpowers/specs/2026-12-28-4b-brackets-matchs.md` (§ 16 : une ligne d'arbitrage)

## Fichiers en lecture seule

- `apps/api/apps/matchs/moteur/**` (lot 1 : couvert par le glob ci-dessus, **non modifié** ici ; un défaut se signale)
- `apps/api/apps/{liens,images,joueurs,teams,actualites}/**` (`images` : sauf les deux fichiers ci-dessus) (`liens.services.creer_lien`,
  `joueurs.services.motif_du_refus`, `actualites.blocs.verifier_sans_balise`)
- `apps/api/config/**`, `apps/api/conftest.py`, `apps/api/openapi.yaml`, `apps/web/**`, `docs/superpowers/specs/**` (sauf la spec 4b),
  `compose*.yml`, `Makefile`, `make/**`, `scripts/**`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## À vérifier au lancement

Lire le code du lot 1 et de la 4a. Un écart se signale ; un nom différent s'adapte dans `calcul.py`.

- `moteur` : `Reglage`, `Origine`, `MatchPrevu`, `Issue(a, b, forfait)`, `Rang`, `generer`, `resoudre`, `dependants`,
  `verifier_score`, `table`, `classer`, `verifier_enchainement`
- `Resolution` (champs non fixés) : camps de chaque clé, clés exemptées, clés sans objet, phase finie
- `Ligne` (non fixé) : participant, rang, **marque d'une égalité que seul le sort peut lever**
- `PhaseJouee` (non fixé) : réglage, matchs, issues, tirages, exclus
- `verifier_enchainement` : contrôle possible **sans nombre de participants**
- 4a : `Inscription`, `COMPTEES`, `inscrire`, `retirer`, `pointer`, `placer`, `modifier_alignement`
- 4a : `TournoiJeu`, `changer_statut`, `enregistrer_tournoi` (relit-elle **toute** la ligne sous verrou ?)
- 4a : `tournois/liens.py` et l'endroit où le lien `t` est créé
- 4a : `inscriptions/tests/concurrence.py` ; dernières migrations de `tournois` et `inscriptions`

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM ; fabriques ou services. Ne jamais
  modifier le code de production pour faire passer un test. 100 % du code modifié couvert. Ni `retry` ni `sleep`.
- `filterwarnings = error`, `mypy` strict, `ruff` avec `S` (`random.Random(graine)` porte `# noqa: S311`).
- Migrations écrites à la main ; tout `RunSQL` a son inverse. Aucune dépendance, pas d'admin Django.
- Refus des services : `SaisieRefusee`, `"champ : motif"`, rien d'écrit. Signatures du § 16 inchangées.

## Décisions communes

- **Ordre des verrous**, dans tout service : tournoi (`select_for_update`, d'abord), épreuve (`no_key=True`), puis
  phases et matchs. Le verrou du tournoi sérialise tout : numéros, `en_direct`, inscriptions (la 4a le prend aussi) et
  `changer_statut`. Tout objet reçu en argument est **relu après** le verrou.
- **Écriture ligne à ligne** (`save`, `delete`) sur `Match`, `Manche`, `Tournoi`, `TournoiJeu`, jamais `update` ni
  `bulk_*` : le lot 4 vide son cache par les signaux.
- **Imports** : `tournois` et `inscriptions` n'importent jamais `matchs` (ils lisent `tirage_le`) ; `models.py`
  n'importe que Django (références par chaîne) ; `lecture.py` que Django et des modèles.
- **Commencé** : match `en-direct`, ou `termine` avec `d_office=False`. Exemption et résultat d'office se recalculent
  sans accord.

## Points de revue

1. **Perte silencieuse** : version contrôlée après le verrou ; tout changement de camps ou de résultat l'augmente, en
   aval compris.
2. **Vainqueur au mauvais match** après correction, double forfait ou disqualification.
3. **Tournoi terminé avec un match à jouer** : service, ORM, SQL direct, concurrence.
4. **Numéros** uniques par tournoi et stables au retirage d'une phase (liens des fiches).
5. `en_direct`, `corrige_le`, `tirage_le` jamais écrasés par une instance périmée.
6. **Interblocages** : rien ne prend l'épreuve ou un match avant le tournoi.
7. **Motif de correction** gardé, jamais dans `lecture.py`.

Aucune interface : ni e2e ni contrôle visuel.

**Fin de chaque tâche** : implémenter, puis `make test-cible` des apps touchées (et `make migrations-check` après une migration), tout vert, cocher, commit.

### Tâche 1 : modèles, contraintes et fabriques

**Fichiers** (sous `apps/api/apps/`) : créer `matchs/{apps,models}.py`, `matchs/migrations/{__init__,0001_initial}.py`,
`matchs/tests/{__init__,fabriques,test_modele}.py`, la migration suivante de `tournois` ; modifier
`tournois/{models,services}.py`, `tournois/tests/test_services.py`.

**Interfaces** (produit) :
- `Tournoi.en_direct` (False), `Tournoi.corrige_le` (DateTimeField null) ; `TournoiJeu.tirage_le` (null).
- `Phase` : champs du § 16 et `etat` (`a-tirer`, `en-cours`, `a-departager`, `finie` ; spec § 6). `epreuve` CASCADE ;
  unique `(epreuve, ordre)`, ordre 1 à 3 ; format connu.
- `Match` : champs du § 16 (`phase` CASCADE, camps PROTECT ; `origine_{a,b}_genre` et `_valeur`, celle d'un
  `participant` étant le `pk` de l'inscription ; `poste` 40 ; scores nuls sans score saisi), plus `tournoi` (FK, copie
  pour l'unicité) et `d_office`. Uniques `(tournoi, numero)` = `matchs_numero_unique` et `(phase, cle)`.
- `Manche` (unique `(match, ordre)`, personnages 40), `ClassementFinal` (unique `(epreuve, inscription)`, `de ≤ a`),
  `TirageAuSort` (unique `(phase, inscription)`).
- Ajouts au contrat : `Disqualification(inscription OneToOne, le)` ; `Correction(match, le, motif 300, avant JSON,
  effaces JSON)`.
- Fabriques : `creer_epreuve_inscrite(n, **reglages) -> (TournoiJeu, list[Inscription])`, `creer_phase`, `creer_match`.

- [ ] **Étape 1** : `test_modele` : un refus nommé par contrainte ; même numéro accepté dans deux tournois, refusé dans
  deux épreuves du même ; inscription d'un match protégée ; une épreuve sans inscription emporte ses phases.
  `test_services` : une instance de tournoi périmée passée à `enregistrer_tournoi` puis `changer_statut` n'efface ni
  `en_direct` ni `corrige_le` ; la réécriture des épreuves garde `tirage_le`.
- [ ] **Étape 2** : relire la ligne sous verrou avant `save`, ou `update_fields`.
- [ ] Commit `feat(matchs): ajoute les phases, les matchs, les manches et le classement final`.

### Tâche 2 : lien court « b »

**Fichiers :** créer `matchs/liens.py`, `matchs/migrations/0002_liens_bracket.py`,
`matchs/tests/{test_liens,test_migration}.py` ; modifier `tournois/services.py` et les tests de `tournois` qui comptent
les liens.

**Interfaces :**
- `PREFIXE = "b"`, `trouver(cible=str(pk du tournoi))`, sur le modèle de `tournois/liens.py`. `NON_PUBLIE` : absent,
  brouillon, aucune épreuve tirée. Page `/tournois/<slug>/bracket`, surtitre « Bracket · <premier jeu> », règle de
  langue de `t`.
- `tournois/services.py` : partout où `t` est assuré, assurer `b` avec **le code de `t`** par
  `creer_lien("b", cible, code)` (idempotent), sans importer `matchs`. Code pris par une autre cible : l'erreur remonte,
  jamais de code tiré au sort.
- `0002` : `RunPython`, pour chaque `Lien` `t`, `get_or_create(prefixe="b", code, defaults={"cible"})` ; inverse `noop`
  (un lien ne se supprime pas). Dépend de `liens 0002` et de la feuille de `tournois`.

- [ ] **Étape 1** : création → `t/x` et `b/x`, un seul de chaque après réécritures ; tournoi avec `t` sans `b` → même
  code à l'écriture suivante ; migration (recul à `matchs 0001`, liens `t` créés, avance : mêmes codes, sans doublon) ;
  `GET /api/v1/liens/b/<code>` : 404 en brouillon et avant tirage, 200 après (`tirage_le` posé par fabrique), fr et en.
- [ ] Commit `feat(matchs): donne à chaque tournoi un lien court « b » au même code que « t »`.

### Tâche 3 : configurer, tirer, figer les inscriptions

**Fichiers :** créer `matchs/{services,calcul}.py`, `matchs/tests/{test_tirage,test_imports}.py` ; modifier
`inscriptions/services.py`, `inscriptions/tests/test_services.py`.

**Interfaces :**

```python
class SaisieRefusee(ValueError): ...
class SaisieConcurrente(SaisieRefusee): match: Match
class SuitesCommencees(SaisieRefusee): matchs: list[Match]
@dataclass(frozen=True, kw_only=True)
class DonneesPhase: format: str; manches: int; manches_finale: int | None = None; petite_finale: bool = False
                    poules: int = 1; qualifies: int = 0; aller_retour: bool = False
def configurer(epreuve: TournoiJeu, phases: Sequence[DonneesPhase]) -> list[Phase]: ...
def tirer(epreuve: TournoiJeu, *, graine: int | None = None) -> None: ...
def annuler_tirage(epreuve: TournoiJeu) -> None: ...
# calcul.py : recalculer(epreuve) -> None, appelé sous verrous par tous les services
```

- `configurer` remplace toutes les phases ; refus si tiré, tournoi terminé ou annulé, ou enchaînement interdit (règle
  du moteur, non recopiée : `ValueError` → `"phases : …"`).
- `tirer` : tournoi à venir, inscriptions ouvertes ou en cours ; phases configurées ; participants = inscriptions
  `COMPTEES` ; têtes de série croissantes, les autres mélangés avec `graine` (absente : `secrets`) ;
  `verifier_enchainement` avec ce nombre ; `generer` la première phase. Refaisable tant qu'aucun match n'est commencé,
  sinon « tirage : des matchs ont commencé ».
- Numéros : toutes les places (byes et match conditionnel compris), à la suite du plus grand du tournoi, dans l'ordre
  des clés. Puis `recalculer` : camps connus, byes en `exempte`, `tiree_le`, `tirage_le`, `etat`.
- `annuler_tirage` : aucun match commencé ; supprime matchs, tirages au sort, disqualifications ; phases `a-tirer`,
  `tirage_le` vide.
- **Inscriptions** : `inscrire` (réactivation comprise), `retirer`, `placer`, `modifier_alignement` refusent si
  `tirage_le` est posé (relu après le verrou) : « epreuve : le tirage est fait ». `pointer` reste permis.

- [ ] **Étape 1** : 13 joueurs en simple avec petite finale et en double (numéros contigus, byes aux têtes 1, 2, 3) ;
  même graine → même tableau ; second jeu numéroté à la suite ; second tirage sans trou ; chaque refus sans rien
  écrire ; les quatre services d'inscription refusés après tirage, permis après `annuler_tirage` et sur l'autre épreuve ;
  `pointer` permis. `transaction=True` : un tirage attend une inscription non validée et la compte. `test_imports`
  (`ast`) : règle « Imports ».
- [ ] Commit `feat(matchs): configure et tire les phases, et fige les inscriptions tirées`.

### Tâche 4 : saisir, planifier, mettre en direct

**Fichiers :** modifier `matchs/{services,calcul}.py` ; créer `matchs/tests/{test_saisie,test_concurrence}.py`.

```python
@dataclass(frozen=True, kw_only=True)
class DonneesManche: vainqueur: str; score_a: int | None = None; score_b: int | None = None
                     personnage_a: str = ""; personnage_b: str = ""
@dataclass(frozen=True, kw_only=True)
class DonneesScore: a: int | None = None; b: int | None = None; forfait: str = ""
                    manches: Sequence[DonneesManche] = (); capture: Image | None = None; capture_publique: bool = False
def planifier(match: Match, *, horaire: datetime | None, poste: str = "") -> Match: ...
def mettre_en_direct(match: Match, en_direct: bool = True) -> Match: ...
def saisir(match: Match, score: DonneesScore, *, version: int, effacer_suites: bool = False, motif: str = "") -> Match: ...
```

- `saisir` : tournoi en cours (terminé : tâche 6) ; deux camps connus, match ni exempté ni annulé ;
  `version == match.version`, sinon `SaisieConcurrente(match relu)`. Score : `verifier_score` ; forfait (`a`, `b`,
  `double`) sans score ni manche ; détail facultatif dont les vainqueurs comptés donnent `a` et `b`, non contredit par
  les scores de manche ; personnages ≤ 40 sans balise ; `capture_publique` sans capture refusée. Écrit `termine` (le
  direct finit seul), vainqueur, manches, version + 1 ; `recalculer` avance vainqueur **et** perdant dans la même
  transaction (version + 1 sur tout match dont les camps changent).
- Quand un match **commence** (premier résultat ou direct), la version de ses ascendants (ceux dont `dependants` le
  contient) augmente : une correction préparée avant ce départ est refusée et relue.
- `mettre_en_direct` : tournoi en cours, camps connus, match non terminé ; `False` revient à `a-venir` ; sa propre
  version ne change pas. `planifier` : ni exempté ni tournoi annulé, horaire avec fuseau, version inchangée.
- `Tournoi.en_direct` = « un match du tournoi est en direct », recalculé à la fin de **chaque** service.

- [ ] **Étape 1** : BO3 2–0 et 2–1 acceptés ; 1–1, 3–0, 2–2, négatif refusés ; 1–1 accepté en BO2 ; les trois forfaits,
  détail avec forfait ou total faux refusés ; avancement gagnants et perdants ; double forfait en élimination
  (adversaire exempté ; en finale, places 1–2) ; grande finale avec et sans second match ; `en_direct` posé, retiré,
  gardé tant qu'il reste un direct ; refus de statut et de camps.
  `transaction=True` : A saisit sans valider, B à la même version attend puis reçoit `SaisieConcurrente` avec le score
  de A ; A annule → B passe ; deux matchs voisins saisis ensemble remplissent les deux camps du suivant.
- [ ] Commit `feat(matchs): saisit les scores, fait avancer les camps et refuse les saisies concurrentes`.

### Tâche 5 : enchaînement, départage, classement, lecture

**Fichiers :** modifier `matchs/{services,calcul}.py` ; créer `matchs/lecture.py`,
`matchs/tests/{test_enchainement,test_lecture}.py`.

```python
def departager(phase: Phase, groupe: int, ordre: Sequence[Inscription]) -> None: ...
def joues() -> QuerySet[Match]: ...       # termine, forfait vide, tournoi ni brouillon ni annulé
def phases(epreuve: TournoiJeu) -> list[Phase]: ...
def classement(epreuve: TournoiJeu) -> list[ClassementFinal]: ...    # [] tant que le tournoi n'est pas « termine »
```

- Phase finie : plus de match à jouer **et** aucune égalité sans tirage qui change qualification ou place ; sinon
  `a-departager`.
- **Tirage automatique** dans la transaction du dernier score : qualifiés par `table` (rang, puis poule, disqualifiés
  écartés) = têtes de série, `origines` = poule de chacun ; numéros à la suite. Moins de deux qualifiés : phase tirée
  sans match, finie.
- `departager` : `ordre` = exactement les ex æquo de la poule ; enregistre `TirageAuSort`, puis `recalculer`. S'il
  change une phase commencée : `SuitesCommencees`.
- Toutes les phases finies : `ClassementFinal` réécrit depuis `classer` ; sinon vidé.

- [ ] **Étape 1** : les cinq enchaînements joués en entier, une place pour chacun ; poules puis élimination : la phase 2
  paraît au dernier score, sans revoir d'une même poule au premier tour ; égalité bloquante, `departager`, mauvais
  `ordre` refusé ; `joues` exclut exemption, forfait, annulé ; `classement` vide avant « termine », rempli après.
- [ ] Commit `feat(matchs): tire la phase suivante, départage et calcule le classement final`.

### Tâche 6 : correction et suites

**Fichiers :** modifier `matchs/{services,calcul}.py` ; créer `matchs/tests/test_correction.py`.

**Interfaces :** `def suites(match: Match) -> list[Match]: ...` : matchs commencés parmi les descendants, puis ceux des
phases suivantes, par numéro (le plus que `effacer_suites` puisse effacer).

- Correction = `saisir` sur un match `termine`. Simuler : si un match commencé changeait de camps (même phase,
  transitivement, ou qualifiés et ordre d'une phase suivante), sans `effacer_suites` → `SuitesCommencees(eux)`. Avec :
  ils repartent `a-venir` (résultat, manches, capture vidés ; numéro, horaire, poste gardés ; version + 1). Vainqueur
  et qualifiés inchangés : aucune suite.
- Phase suivante refaite **par clé**, numéros gardés ; matchs en trop supprimés, manquants numérotés à la suite.
- Les tirages au sort de la poule corrigée sont effacés (`a-departager` si l'égalité demeure).
- Trace : `Correction` (motif, ancien résultat, numéros effacés), `Match.corrige_le`.
- Tournoi terminé : `motif` obligatoire (≤ 300), `Tournoi.corrige_le` posé, classement recalculé. Une correction qui
  laisserait un match à jouer ou une égalité : « statut : rouvrir d'abord le tournoi ».

- [ ] **Étape 1** : suivant non commencé → recalculé sans drapeau ; commencé → refus avec la liste exacte, rien écrit,
  puis seuls les concernés effacés (branche voisine intacte), gagnants et perdants ; détail seul : rien en aval ;
  qualifié changé avec phase 2 commencée, numéros gardés ; départ en aval après la liste montrée → la confirmation
  reçoit `SaisieConcurrente` ; après la fin : motif exigé, date posée, classement changé, refus de laisser à jouer.
- [ ] Commit `feat(matchs): corrige un résultat, efface les suites sur demande et garde la trace`.

### Tâche 7 : disqualification

**Fichiers :** modifier `matchs/{services,calcul}.py` ; créer `matchs/tests/test_disqualification.py`.

**Interfaces :** `def disqualifier(inscription: Inscription) -> None: ...`

- Épreuve tirée, inscription comptée non déjà disqualifiée, tournoi à venir, inscriptions ouvertes ou en cours.
  L'inscription ne change pas ; `Disqualification` créée.
- Poules et championnat en cours : moins de la moitié de ses matchs de poule joués (hors forfait) → tous `annule`
  (scores gardés, ignorés ; lui dans `exclus`) ; sinon les joués restent, les autres sont forfaits.
- Élimination, et tout match atteint ensuite : forfait **d'office** dès que ce camp est connu ; deux disqualifiés :
  double forfait. Appliqué par `recalculer`, donc aussi aux phases tirées plus tard.
- `saisir` sur un résultat d'office : « match : résultat d'office ».

- [ ] **Étape 1** : élimination double (perd aussi chez les perdants à son arrivée) ; avant le premier match ; poule de
  4 : 1 joué sur 3 → tout annulé, 2 sur 3 → conservés ; qualification sans lui ; correction en amont qui l'amène ou
  l'écarte sans `effacer_suites` ; refus.
- [ ] Commit `feat(matchs): disqualifie un participant et applique les forfaits d'office`.

### Tâche 8 : garde-fous en base

**Fichiers :** créer `matchs/migrations/0003_garde_fous.py`, `matchs/tests/test_declencheurs.py` ; modifier
`tournois/services.py`, `matchs/services.py`, `tournois/tests/test_services.py`.

**Interfaces** (`check_violation` avec option `CONSTRAINT`, `plpgsql`, `RunSQL` réversible) :
- `matchs_match`, avant insertion ou mise à jour : `tournoi` égal à celui de la phase (`matchs_tournoi_incoherent`) ;
  `a-venir` ou `en-direct` interdits si le tournoi est terminé (`matchs_tournoi_termine`), statut lu `FOR SHARE`.
- `tournois_tournoi`, à l'insertion ou au passage de `statut` à `termine` : refus s'il reste un match `a-venir` ou
  `en-direct`, ou une phase non `finie` (`tournois_matchs_restants`). Un tournoi **sans phase** finit.
- `changer_statut` traduit par `motif_du_refus` : « statut : des matchs restent à jouer ».

- [ ] **Étape 1** : « termine » refusé avec match à jouer, en direct, phase non tirée, égalité à départager (service,
  `update`, SQL direct) ; accepté tout joué, ou sans phase ; `termine → en-cours` permis ; les deux refus sur le match.
  `transaction=True` : terminer pendant qu'un match redevient `a-venir` non validé, et l'inverse : le second est
  refusé. Migration aller et retour.
- [ ] **Étape 3** : `make test-cible T=apps/api` (les migrations d'autres apps reculent sous ces déclencheurs),
  `make migrations-check` ; commit `feat(matchs): interdit en base de terminer un tournoi avec un match à jouer`.

### Tâche 9 : vérification du lot

**Fichiers :** aucun nouveau (corrections dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts ; `make test-cible T=apps/api`.
- [ ] `make coverage-diff BASE=feature/brackets-matchs` : 100 % du code modifié.
- [ ] `make check-generated` (`openapi.yaml` et `schema.d.ts` intacts) et `make migrations-check`.
- [ ] `make e2e-fixtures` deux fois sur la base remplie du lot. `make e2e` et contrôle visuel (375, 768, 1024, 1440,
  1920 px) : sans objet, aucune interface.
- [ ] Périmètre : `make devteam-perimetre LOT=2-modeles-services
  PLAN=docs/superpowers/plans/brackets-matchs/2-modeles-services.md BASE=origin/feature/brackets-matchs` : « Périmètre
  OK » ; `git diff --stat` ne montre rien sous `apps/api/apps/matchs/moteur/`.
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, commits, commandes, résultats, points à signaler.
