# Services des matchs, classements et circuits pour le panel — Plan d'implémentation

**Objectif** : les services qui manquent aux lots 5 et 6 : envoi unique d'un score, annulation, tirage à partir d'un
aperçu, horaires en série, préparation de la fin, retrait d'un nom, relevé calculé sans écriture, circuits.

**Architecture** : services et lectures seuls ; aucune route, fichier généré ni démonstration. On étend les 4b et 4c sans
les réécrire. **Stack** : Django 6.1, PostgreSQL 18, pytest.

**Spec** : `docs/superpowers/specs/2026-12-28-6b-administration-competitions-base.md` (§ 5, 10 ; § 16 fait autorité).
Mission `administration-competitions`, lot `15-services-matchs`.

**Critères du § 13** : réseau coupé, deux arbitres, double envoi : aucun score perdu ni doublé.

## Exécution

- **Mission** : `administration-competitions` · **Issue** : à compléter au lancement
- **Branche** : `feature/administration-competitions-15-services-matchs` · **Base** :
  `feature/administration-competitions` · **Profil** : api
- **Dépendances** (à fusionner avant) : `1-services-tournoi`.
- `make` dans le worktree du lot. Un commit d'une ligne par tâche (Conventional Commits en français, sans trailer). Ni
  `--force` ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Envoi unique et annulation d'un score
- [ ] **Tâche 2** Versions entre phases et capture
- [ ] **Tâche 3** Ordre proposé et aperçu du tirage
- [ ] **Tâche 4** Horaires en série, fin, phases d'une copie
- [ ] **Tâche 5** Retrait d'un nom et relevé sans écriture
- [ ] **Tâche 6** Circuits : brouillon supprimé, étapes jouées
- [ ] **Tâche 7** Vérification du lot

> Reprise : (vide)

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Un `envoi` déjà reçu est reconnu avant tout contrôle (version, statut, droit sur le match excepté), même après une correction ou une annulation : la réponse est un succès, jamais un faux conflit.
- `MatchPanel` : `id`, `version`, camps toujours nommés, y compris dans le 409 `{ actuel, auteur, le }`. `MatchServi` (public) n'est pas employé par le panel.
- Étape déjà jouée : ni retirée ni remplacée. Circuit publié : un motif est demandé si le cumul change. Un circuit brouillon jamais publié se supprime ; un circuit publié, jamais.
- Accord retiré après le tirage : le joueur reste au tableau, n'est plus pointable, et l'arbitre le disqualifie.
- Les services n'écrivent pas au journal ; les vues des lots 3 à 6 le font.
- `preparer_fin` ne rend que les points nationaux : `matchs` n'importe jamais `circuits`.

## Fichiers du lot (exclusifs)

Nouveaux composants : sans objet. Chemins énumérés : le lot 2 (`demo*.py`) est actif en même temps.

- `apps/api/apps/matchs/models.py`
- `apps/api/apps/matchs/services.py`
- `apps/api/apps/matchs/calcul.py`
- `apps/api/apps/matchs/lecture.py`
- `apps/api/apps/matchs/apps.py`
- `apps/api/apps/matchs/envois.py` [nouveau]
- `apps/api/apps/matchs/capture.py` [nouveau]
- `apps/api/apps/matchs/apercu.py` [nouveau]
- `apps/api/apps/matchs/horaires.py` [nouveau]
- `apps/api/apps/matchs/fin.py` [nouveau]
- `apps/api/apps/matchs/receveurs.py` [nouveau]
- `apps/api/apps/matchs/migrations/**`
- `apps/api/apps/matchs/tests/fabriques.py`
- `apps/api/apps/matchs/tests/test_envois*.py`
- `apps/api/apps/matchs/tests/test_capture*.py`
- `apps/api/apps/matchs/tests/test_apercu*.py`
- `apps/api/apps/matchs/tests/test_horaires*.py`
- `apps/api/apps/matchs/tests/test_fin*.py`
- `apps/api/apps/matchs/tests/test_duplication*.py`
- `apps/api/apps/matchs/tests/test_saisie*.py`
- `apps/api/apps/matchs/tests/test_tirage*.py`
- `apps/api/apps/matchs/tests/test_correction*.py`
- `apps/api/apps/classements/services.py`
- `apps/api/apps/classements/resultats.py`
- `apps/api/apps/classements/lecture.py`
- `apps/api/apps/classements/management/**`
- `apps/api/apps/classements/tests/test_retrait*.py`
- `apps/api/apps/classements/tests/test_releve*.py`
- `apps/api/apps/classements/tests/test_resultats*.py`
- `apps/api/apps/circuits/services.py`
- `apps/api/apps/circuits/tests/test_services*.py`
- `apps/api/apps/circuits/tests/test_suppression*.py`
- `docs/superpowers/plans/administration-competitions/15-services-matchs.md` (ce plan : Avancement)

## Fichiers en lecture seule

Tout le reste, dont `apps/api/apps/matchs/moteur/**`, les `demo*.py`, les dossiers `admin/`,
`apps/api/apps/{tournois,inscriptions,joueurs}/**` (lot 1, lots 3 et 4) et `apps/web/**`. Besoin d'y toucher →
**s'arrêter et le signaler**.

## À vérifier au lancement

Un nom différent s'adapte ; un écart de sens se signale.

- `matchs.services.{configurer,tirer,saisir,planifier,retirer_capture,SaisieRefusee,SaisieConcurrente,DonneesScore}`
- `matchs.calcul.recalculer` : **que fait-il d'une phase suivante tirée quand la précédente n'est plus finie ?**
- `matchs.models.{Match,Phase,ClassementFinal}` ; `matchs.noms.camp` et la règle de la capture (5a)
- `joueurs.garde.motifs` (lot 1) ; `joueurs.visibilite.a_change` ; `tournois.signaux.tournoi_duplique` (lot 1)
- `classements.services.{relever,anonymiser,ReleveRefuse}` ; calcul sans écriture extrait de `relever` par la 6a (lot 2)
- `classements.resultats.resultats` ; `classements.lecture.{lignes,bareme_en_vigueur,dernier}`
- Commande `anonymiser_classement` (chemin) ; `circuits.services.{modifier_circuit,enregistrer_etapes,CircuitRefuse}`
- `circuits.cumul.cumul`, `circuits.lecture.statut_etape`
- Démonstrations 4c : aucune ne remplace une étape jouée ni ne change sans motif le cumul d'un circuit publié

## Déjà livré : ne rien refaire

4b : versions, conflits, `SuitesCommencees`, correction, forfait, disqualification, direct, `planifier`, `departager`, gel
après tirage. 4c : `relever`, `anonymiser`, étapes, `publier`, `cumul`. Restent au lot 3 le réglage conseillé, au lot 4
l'annulation d'un QR.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base, de l'ORM ni de l'horloge (`maintenant` en
  paramètre) ; fabriques ou services. Ne jamais changer le code de production pour un mauvais test. 100 % du code modifié
  couvert. Ni `retry` ni `sleep`. Commandes par `make`.
- `filterwarnings = error`, `mypy` strict, `ruff` avec `S`. Migrations à la main ; aucune dépendance.
- Refus : l'exception du domaine, `"champ : motif"`, rien d'écrit. Verrous : tournoi d'abord, puis épreuve, matchs.
- `matchs` n'importe jamais `circuits` (test de la 4c).

## Points de revue

1. **Score** rejoué après annulation, correction d'un autre ou fin du tournoi : jamais réappliqué.
2. **Annulation** : ne détruit ni la saisie d'un autre ni un résultat en aval.
3. **Tirage** jamais différent de l'aperçu ; inscrit remplacé à nombre égal.
4. **Relevés immuables** ; le retrait n'ôte que le nom.
5. **Circuits** : aucun total public réécrit sans motif.

Aucune interface : ni e2e ni contrôle visuel (375, 768, 1024, 1440, 1920 px : lots 10 et 11).

**Fin de chaque tâche** : test vu en échec, code, tests des apps touchées verts (`make migrations-check` après une
migration), cocher, commit. Chemins sous `apps/api/apps/`.

---

### Tâche 1 : envoi unique et annulation

**Fichiers :** créer `matchs/envois.py`, une migration, `matchs/tests/test_envois.py` ; modifier
`matchs/{models,services}.py`.

```python
# Envoi : cle UUID unique ; match FK CASCADE ; empreinte ; version_apres null ; avant JSON ; efface bool ; le ; annule_le
def saisir(match, score, *, version, effacer_suites=False, motif="", envoi: UUID | None = None,
           maintenant: datetime | None = None) -> Match: ...
def annuler_saisie(match: Match, envoi: UUID, *, maintenant: datetime | None = None) -> Match: ...
def annulable_jusqu_a(match: Match, *, maintenant: datetime | None = None) -> datetime | None: ...
class AnnulationRefusee(SaisieRefusee): ...
DELAI_ANNULATION = timedelta(seconds=10)
```

- `envoi` facultatif pour les appelants existants ; la route du lot 5 l'exige.
- **Rejeu** : l'envoi est gardé **en base** et reconnu sous le verrou, **avant tout contrôle** (version, statut). Même
  clé, match et empreinte (`a`, `b`, forfait, manches) : le match tel qu'il est, rien d'écrit, même corrigé, annulé depuis
  ou tournoi terminé. Autre match ou contenu : « envoi : déjà employé ».
- Un envoi refusé n'est pas retenu : il repart avec `effacer_suites` ou une autre version.
- `annuler_saisie` : jusqu'à `le + 10 s` (serveur), aucun descendant commencé, tournoi non terminé, aucune suite effacée
  par la saisie, sinon `AnnulationRefusee` ; `match.version != version_apres` : `SaisieConcurrente`. Restaure depuis
  `avant` ; **la version augmente** ; `recalculer` retire les camps avancés, vide le classement, défait la phase suivante
  non commencée. Rejouée : sans effet. Clé inconnue (envoi encore en route) : ligne annulée, l'arrivée tardive est
  ignorée.

- [ ] Tests d'abord : double envoi successif et concurrent (`transaction=True`) : une version ; rejeu après correction,
  annulation, fin ; deux arbitres, deux clés : le second reçoit le score du premier ; 10 s et 10,001 s ; dernier score de
  poule annulé puis ressaisi : **mêmes numéros** ; finale annulée : classement vide ; suivant commencé ou effacé : refus ;
  arrivée après annulation.
- [ ] Commit `feat(matchs): compte un envoi une seule fois et l'annule pendant dix secondes`.

### Tâche 2 : versions entre phases et capture

**Fichiers :** créer `matchs/capture.py`, `matchs/tests/test_capture.py` ; modifier `matchs/{services,calcul}.py`,
`tests/test_correction.py`.

```python
def joindre_capture(match: Match, image: Image | None, publier: bool) -> Match: ...   # réexportée par services
```

- Quand un match **commence** (premier résultat ou direct), la version de tous les matchs des **phases précédentes** de
  l'épreuve augmente aussi : une confirmation « suites » préparée avant est refusée et relue.
- `joindre_capture` : sans ressaisie du score ; `None` retire (`retirer_capture`). `publier` refusé si un joueur d'un camp
  est retenu ou réduit (règle 5a, réemployée) ou sans image. Ne change ni `version` ni `corrige_le`.
- `saisir` sans capture **garde** celle du match.

- [ ] Tests d'abord : suite commencée en phase 2 après la liste montrée : la confirmation reçoit `SaisieConcurrente` ;
  capture privée par défaut ; publication refusée (mineur sans et avec accord, masqué) ; retrait ; capture gardée après
  une correction qui ne change pas le match ; version intacte.
- [ ] Commit `feat(matchs): joint la capture et protège les phases jouées`.

### Tâche 3 : ordre proposé et aperçu

**Fichiers :** créer `matchs/apercu.py`, `matchs/tests/test_apercu.py` ; modifier `matchs/services.py`.

```python
@dataclass(frozen=True, kw_only=True)
class Apercu: ordre: tuple[int, ...]; matchs: list[MatchPrevu]; empreinte: str     # ordre : pk d'inscriptions
def ordre_propose(epreuve: TournoiJeu, source: str) -> list[int]: ...              # inscription | releve | sort
def apercu_tirage(epreuve: TournoiJeu, ordre: Sequence[int] | None = None) -> Apercu: ...
def echanger(apercu: Apercu, a: int, b: int) -> Apercu: ...
def tirer(epreuve: TournoiJeu, *, graine: int | None = None, apercu: Apercu | None = None) -> None: ...
class TiragePerime(SaisieRefusee): ...
```

- `ordre_propose` : têtes de série croissantes d'abord ; `inscription` : le reste par ordre d'inscription ; `releve` :
  classés du dernier relevé (`classements.lecture.lignes`, brut, usage interne), puis inscription ; `sort` : mélange
  `secrets`.
- `apercu_tirage` n'écrit rien et ne tire rien au sort : **reproductible par son seul `ordre`**
  (`apercu_tirage(e, a.ordre) == a`, après `echanger` aussi). `None` : `ordre_propose(e, "inscription")`.
- Refus : ceux de `tirer`, un `ordre` qui n'est pas exactement les `COMPTEES`, un participant refusé par la garde
  (« accord : manquant », pk d'inscription).
- `empreinte` : sha256 des pk `COMPTEES` triés et des réglages de phases. `tirer(apercu=…)` la revérifie, et la garde,
  sous verrous (`TiragePerime`), puis pose exactement ses camps. Ne touche pas `tete_de_serie`.

- [ ] Tests d'abord : les trois sources ; aperçu reproduit ; échange ; tirage égal à l'aperçu (13 en double, poules, 128),
  byes compris ; retrait, ajout, remplacement à nombre égal, réglage changé : périmé, rien d'écrit ; accord retiré ;
  après un match commencé : refus.
- [ ] Commit `feat(matchs): propose un tirage à ajuster avant de le valider`.

### Tâche 4 : horaires, fin, phases d'une copie

**Fichiers :** créer `matchs/{horaires,fin,receveurs}.py`, `matchs/tests/{test_horaires,test_fin,test_duplication}.py` ;
modifier `matchs/{apps,services}.py`, `classements/{resultats,lecture}.py`, `classements/tests/test_resultats.py`.

```python
def planifier_serie(phase: Phase, debut: datetime, minutes: int, postes: Sequence[str]) -> list[Match]: ...
@dataclass(frozen=True, kw_only=True)
class Fin: manques: tuple[str, ...]; classement: list[ClassementFinal]; points: dict[int, int]  # pk d'inscription
def preparer_fin(tournoi: Tournoi) -> Fin: ...                                   # n'écrit rien
# classements : resultats(epreuve, bareme, *, lignes=None) ; lecture.apercu_points(epreuve) -> dict[int, int]
```

Les deux fonctions de `matchs` sont réexportées par `services`.

- `planifier_serie` : matchs à venir non exemptés, par numéro (poules : tour, puis poule) ; `len(postes)` par créneau,
  nouveau créneau à chaque changement de tableau ou de tour. Refus : minutes de 1 à 720, 1 à 32 postes distincts, date
  avec fuseau.
- `preparer_fin` : `manques` = ce que la base refuse (matchs restants, phases à tirer ou départager) ; classement lu sur
  les lignes, avant « termine » ; **points nationaux seulement** (ceux des circuits suivent au calcul du circuit, l'écran
  le dira), au barème du jour de `fin`. La fin reste `changer_statut`.
- `receveurs` : sur `tournoi_duplique`, `configurer` copie les phases de chaque jeu.

- [ ] Tests d'abord : toutes les 20 minutes sur 4 postes à 16 en double : aucun participant deux fois par créneau, aucun
  match avant ses sources ; fin incomplète, complète (points refaits à la main, égaux après la fin), sous le seuil du
  barème ; copie avec phases, sans matchs.
- [ ] Commit `feat(matchs): planifie en série et prépare la fin d'un tournoi`.

### Tâche 5 : retrait d'un nom, relevé sans écriture

**Fichiers :** modifier `classements/services.py`, la commande `anonymiser_classement`,
`classements/tests/{test_retrait,test_releve}.py`.

```python
def retirer_des_classements(joueur: Joueur) -> int: ...        # nombre de lignes
@dataclass(frozen=True, kw_only=True)
class ReleveCalcule: jour: date; precedent: int | None; lignes: tuple[LigneCalculee, ...]; empreinte: str
def calculer_releve(jour: date | None = None) -> ReleveCalcule: ...      # ni écriture, ni verrou, ni barème créé
def relever(jour=None, *, motif="", empreinte: str | None = None) -> Releve: ...
```

- `retirer_des_classements` : dans une transaction, `masque=True`, `a_change`, puis `anonymiser` ; idempotent. La commande
  l'appelle et garde sa confirmation et sa trace sans pseudo.
- `calculer_releve` réemploie le calcul extrait par la 6a (`LigneCalculee` est son type). Empreinte : sha256 de
  `precedent`, `jour` et des lignes triées (jeu, catégorie, joueur, team, rang, points).
- `relever(empreinte=…)` : calcul différent sous son verrou → `ReleveRefuse` « releve : périmé », rien d'écrit.

- [ ] Tests d'abord : retrait sur tous les relevés, rangs et points gardés, relevé suivant sans le nom, deux fois ;
  commande ; calcul égal aux lignes du relevé publié ensuite ; empreinte stable, changée par une correction ou un barème ;
  aucune ligne écrite.
- [ ] Commit `feat(classements): retire un nom et calcule un relevé avant de le publier`.

### Tâche 6 : circuits

**Fichiers :** modifier `circuits/services.py`, `circuits/tests/test_services.py` ; créer
`circuits/tests/test_suppression.py`.

```python
def supprimer_brouillon(circuit: Circuit) -> None: ...
def modifier_circuit(circuit, donnees, *, motif: str = "") -> Circuit: ...
def enregistrer_etapes(circuit, etapes, *, motif: str = "") -> list[Etape]: ...
```

- `supprimer_brouillon` : circuit jamais publié (`publie` faux, aucune dépublication n'existe), étapes comprises ; sinon
  « circuit : publié ».
- Étape **jouée** (`statut_etape` : en cours, en direct, terminée) : son épreuve n'est ni retirée ni remplacée
  (« etapes : étape jouée ») ; elle se déplace, son coefficient se change.
- Circuit **publié** dont le `cumul` change (comparé avant et après dans la transaction) : `motif` de 1 à 300 obligatoire
  (« motif : obligatoire »), rien d'écrit sans lui. Brouillon : aucun motif.

- [ ] Tests d'abord : suppression d'un brouillon (épreuves libérées) et refus d'un publié ; les trois statuts joués ;
  annulée et à venir retirables ; motif exigé par barème, meilleures étapes, coefficient ; inutile pour une ville.
- [ ] Commit `feat(circuits): protège les étapes jouées et supprime un brouillon`.

### Tâche 7 : vérification du lot

**Fichiers :** aucun nouveau.

- [ ] `make lint` et `make typecheck` verts ; `make test-cible T=apps/api`.
- [ ] `make coverage-diff BASE=feature/administration-competitions` : 100 % du code modifié.
- [ ] `make check-generated` (aucun écart) et `make migrations-check`.
- [ ] e2e et contrôle visuel : sans objet (profil api).
- [ ] Périmètre : `make devteam-perimetre LOT=15-services-matchs
  PLAN=docs/superpowers/plans/administration-competitions/15-services-matchs.md
  BASE=origin/feature/administration-competitions` : « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, commits, commandes et résultats, points à signaler.
