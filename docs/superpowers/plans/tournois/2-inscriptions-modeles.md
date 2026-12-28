# Inscriptions aux tournois, socle des données — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : une app `inscriptions` enregistre les joueurs et les teams d'une épreuve et leurs alignés ; la base
garantit les places et l'unicité ; les autres apps lisent des nombres et les seuls participants affichables.

**Architecture** : `apps/inscriptions` : `models.py`, `migrations/0001` (tables et contraintes), `migrations/0002`
(déclencheurs), `services.py` (seule porte d'écriture), `nombres.py` (compter, sans cycle), `lecture.py` (montrer).
**Aucune route, aucun fichier généré, aucune démonstration** (lot 3).

**Stack** : Django 6.1, PostgreSQL 18, pytest.

**Spec** : `docs/superpowers/specs/2026-12-28-4a-tournois.md` (§ 5, 6, 14 et § 17 « Organisation du travail » ; elle
fait autorité). Plan de la mission `tournois`, lot `2-inscriptions-modeles` sur 15.

## Exécution

- **Mission** : `tournois` · **Issue** : à compléter au lancement
- **Branche** : `feature/tournois-2-inscriptions-modeles` · **Base** : `feature/tournois` · **Profil** : api
- **Dépendances** : `1-tournois-modeles`, fusionné dans la base.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne, Conventional
  Commits en français, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon, aucun commit
  sans demande explicite. Jamais de commit sur `develop`, `main` ou `feature/tournois`, jamais de `--force`, jamais de
  `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Modèle, contraintes et fabriques
- [ ] **Tâche 2** Déclencheurs : places, nature, un joueur par épreuve
- [ ] **Tâche 3** `inscrire`
- [ ] **Tâche 4** `retirer`, `pointer`, `modifier_alignement`, `placer`
- [ ] **Tâche 5** Nombres
- [ ] **Tâche 6** Participants affichables
- [ ] **Tâche 7** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours
de tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la prochaine
étape.

## Fichiers du lot (exclusifs)

Aucun composant d'interface : la règle commune des nouveaux composants ne s'applique pas.

- `apps/api/apps/inscriptions/**` [nouveau]
- `apps/api/apps/tournois/services.py`
- `docs/superpowers/plans/tournois/2-inscriptions-modeles.md` (ce plan : Avancement)

## Fichiers en lecture seule

- `apps/api/apps/tournois/**` (lot 1 : `models.py`, `services.py`, `lecture.py`, `tests/fabriques.py`)
- `apps/api/apps/joueurs/**` (`lecture.affichables`, `lecture.teams_actuelles`, `recherche.page_bornee`,
  `services.motif_du_refus`, `tests/fabriques`, `tests/concurrence`)
- `apps/api/apps/teams/**` (`models.Passage`, `tests/fabriques`)
- `apps/api/apps/selections/**` (`mineurs.RegleMineurs`, `lecture.instantane`)
- `apps/api/config/**` (l'app est découverte par son `apps.py`), `apps/api/conftest.py`, `apps/api/openapi.yaml`,
  `apps/web/**`, `docs/superpowers/specs/**`, `compose*.yml`, `Makefile`, `make/**`, `scripts/**`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue** (jamais de modification de ces fichiers depuis ce lot).

**Avant la tâche 1** : lire le code livré par le lot 1 (`TournoiJeu.participants / titulaires / remplacants / places`,
`Tournoi.categorie / cloture_inscriptions`, la signature de `creer_tournoi`, les imports de `tournois/lecture.py`, les
verrous pris par `changer_statut` et `enregistrer_tournoi`). Un écart avec le § 17 se signale.

## Arbitrages de la relecture croisée

Rendus le 2026-12-28 ; ils l'emportent sur le reste du plan.

- Ce lot complète `enregistrer_tournoi` (`apps/tournois/services.py`) : `inscriptions_places` → « places : moins de places que d'inscrits », `inscriptions_epreuve_occupee` → « epreuves : des participants sont déjà inscrits », par `motif_du_refus`, sans importer `inscriptions`. Tests dans `inscriptions/tests/test_tournois.py`, par le service, avec retrait d'un jeu inscrit et suppression d'un brouillon inscrit (vrai `ProtectedError`). À faire en tâche 3.
- Le déclencheur sur l'épreuve refuse aussi, dès qu'une inscription existe (retirée comprise), un changement de `titulaires` et une baisse de `remplacants` (`inscriptions_epreuve_occupee`). Une hausse de `remplacants` est permise.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM ; fabriques ou services pour les
  données. Ne jamais modifier le code de production pour faire passer un test (le signaler). 100 % du code modifié
  couvert. Ni `retry` ni attente fixe (aucun `sleep`). Commandes par `make` (et `git`).
- `pytest` tourne avec `filterwarnings = error` ; `mypy` est strict ; `ruff` sélectionne les règles `S`.
- Aucune liste centrale, pas d'admin Django, aucune dépendance ajoutée, aucune donnée réelle.
- Migrations écrites à la main, contrôlées par `make migrations-check` ; tout `RunSQL` a son SQL inverse.
- Tout refus d'un service est `InscriptionRefusee`, message `"champ : motif"`, rien d'écrit.
- Les signatures du § 17 ne changent pas.

## Points de revue

1. **Surréservation** : aucun chemin (insertion, `bulk_create`, retour d'une retirée, changement d'épreuve, baisse de
   `places`, SQL direct) ne dépasse les places, y compris sous concurrence. Le verrou est `FOR NO KEY UPDATE`
   (`FOR UPDATE` s'interbloquerait avec le `FOR KEY SHARE` des clés étrangères).
2. **Mineurs** : tout ce qui sort de `lecture.py` passe par `affichables()`, joueurs **et** alignés ; catégorie Jeunes :
   rien, teams comprises ; les joueurs retenus sont écartés **avant** la pagination et le tri.
3. **Rien ne dit combien une team aligne** : aucun compte d'alignés dans `nombres` ni `PageParticipants` ; les alignés
   sont rangés par pseudo (ni titulaire / remplaçant, ni ordre de saisie) ; `alignes.all()` n'est jamais préchargé.
4. **Imports** : `nombres.py` n'importe que Django, `inscriptions.models`, `tournois.models` et `tournois.lecture`.
5. **Ordre des verrous**, partout : tournoi, team, passages, épreuve (le dernier par le déclencheur).
6. **Dates** : la clôture est comparée à `timezone.now()`, des instants avec fuseau.
7. Nombre de requêtes de `participants` constant quel que soit le nombre d'inscrits.

Aucune interface : ni e2e ni contrôle visuel.

---

### Tâche 1 : modèle, contraintes et fabriques

**Fichiers :**
- Créer : `apps/api/apps/inscriptions/{__init__,apps,models}.py`, `migrations/{__init__,0001_initial}.py`,
  `tests/{__init__,fabriques,test_modele}.py`

**Interfaces :**
- Consomme : `tournois.TournoiJeu`, `joueurs.Joueur`, `teams.Team` (références par chaîne : `models.py` n'importe que
  Django).
- Produit :

```python
class Inscription(models.Model):
    Etat: TextChoices    # INSCRITE "inscrite", RETIREE "retiree", PRESENTE "presente"
    Origine: TextChoices # EN_LIGNE "en-ligne", SUR_PLACE "sur-place", FEDERATION "federation"
    epreuve = FK("tournois.TournoiJeu", PROTECT, related_name="inscriptions")
    joueur = FK("joueurs.Joueur", PROTECT, null=True, blank=True, related_name="inscriptions")
    team = FK("teams.Team", PROTECT, null=True, blank=True, related_name="inscriptions")
    etat = CharField(max_length=10, choices=Etat, default=Etat.INSCRITE)
    origine = CharField(max_length=10, choices=Origine)
    tete_de_serie = PositiveSmallIntegerField(null=True, blank=True)
    inscrite_le = DateTimeField(default=timezone.now)

class Aligne(models.Model):
    inscription = FK(Inscription, CASCADE, related_name="alignes")
    joueur = FK("joueurs.Joueur", PROTECT, related_name="alignements")
    titulaire = BooleanField()
    ordre = PositiveSmallIntegerField()      # ordering ["ordre", "pk"], compté sur toute la composition
```

Contraintes : `inscriptions_joueur_ou_team` (exactement un des deux), `inscriptions_etat_connu`,
`inscriptions_origine_connue`, `inscriptions_tete_positive` (nulle ou ≥ 1), `inscriptions_joueur_une_fois`
(`epreuve, joueur`, joueur non nul), `inscriptions_team_une_fois` (`epreuve, team`, team non nulle),
`inscriptions_tete_unique` (`epreuve, tete_de_serie`, non nulle), `inscriptions_aligne_une_fois`
(`inscription, joueur`), `inscriptions_aligne_ordre_unique` (`inscription, ordre`).

L'unicité compte **aussi les retirées** : un participant a une seule ligne par épreuve, que `inscrire` réactive.

Fabriques (ORM direct, sans règle de service) :

```python
def creer_epreuve(participants: str = "joueurs", *, titulaires: int | None = None, remplacants: int = 0,
                  places: int | None = None, **tournoi: object) -> TournoiJeu: ...   # creer_tournoi puis les champs
def creer_inscription(epreuve: TournoiJeu | None = None, **champs: object) -> Inscription: ...
    # joueur ou team créé selon epreuve.participants ; origine « federation »
def aligner(inscription: Inscription, *joueurs: Joueur, titulaire: bool = True) -> list[Aligne]: ...
```

- [ ] **Étape 1** : `test_modele`, le voir échouer. Chaque contrainte refusée avec son nom (`IntegrityError`,
  `match=`) : ni joueur ni team, les deux, état inconnu, origine inconnue, tête 0, joueur deux fois (la première
  retirée comprise), team deux fois, même tête deux fois dans l'épreuve (acceptée dans une autre ; deux têtes vides
  acceptées), aligné deux fois, deux mêmes ordres. Le même joueur dans deux jeux d'un tournoi est accepté. Supprimer
  un joueur, une team ou une épreuve inscrits lève `ProtectedError` ; supprimer une inscription emporte ses alignés.
- [ ] **Étape 2** : modèle, migration (dépend de la feuille de `tournois` livrée par le lot 1, de
  `joueurs 0002_fiche` ou de sa feuille, de `teams 0001_initial`), fabriques.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/inscriptions`, `make migrations-check` ; cocher ; commit
  `feat(inscriptions): ajoute les inscriptions et leurs alignés`.

---

### Tâche 2 : déclencheurs

**Fichiers :**
- Créer : `migrations/0002_declencheurs.py`, `tests/{concurrence,test_declencheurs,test_concurrence}.py`

**Interfaces :**
- Produit : des `IntegrityError` (`ERRCODE = 'check_violation'`, option `CONSTRAINT` renseignée, pour que
  `motif_du_refus` les lise) sous les noms `inscriptions_places`, `inscriptions_nature`,
  `inscriptions_joueur_deja_aligne`, `inscriptions_aligne_sans_team`, `inscriptions_epreuve_occupee`.

`COMPTEES` en SQL = `('inscrite', 'presente')`. Trois fonctions `plpgsql` (volatiles), déclencheurs `BEFORE … FOR EACH
ROW`. Chacune **verrouille d'abord** la ligne de l'épreuve
(`SELECT … FROM tournois_tournoijeu WHERE id = … FOR NO KEY UPDATE`), **puis** compte dans une instruction distincte
(en `READ COMMITTED`, elle voit alors les écritures validées pendant l'attente).

1. **Inscription**, `BEFORE INSERT OR UPDATE` :
   - `joueur` pour une épreuve « joueurs », `team` pour une épreuve « teams » (`inscriptions_nature`) ;
   - **places**, seulement si la ligne **devient** comptée dans cette épreuve (insertion comptée, retrait annulé,
     changement d'épreuve) : `places` non nul et `count(autres comptées) + 1 > places` → `inscriptions_places`.
     Passer d'inscrite à présente ne recompte pas ;
   - au même moment, aucun de ses alignés n'est aligné par une autre inscription comptée de l'épreuve
     (`inscriptions_joueur_deja_aligne`).
2. **Aligné**, `BEFORE INSERT OR UPDATE` : l'inscription a une team (`inscriptions_aligne_sans_team`) ; si elle est
   comptée, le joueur n'est aligné par aucune autre inscription comptée de la même épreuve
   (`inscriptions_joueur_deja_aligne`). Retirer une inscription libère ses joueurs ; ses lignes d'alignés restent.
3. **Épreuve** (`tournois_tournoijeu`, posé par cette migration), `BEFORE UPDATE` :
   - `places` changé et non nul, inférieur au nombre de comptées → `inscriptions_places` (égal : accepté) ;
   - `participants` changé alors qu'une inscription existe, retirée comprise → `inscriptions_epreuve_occupee`.
   La ligne est déjà verrouillée par la mise à jour : pas de `SELECT … FOR`.

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - `test_declencheurs` (par l'ORM) : à `places=2`, la troisième est refusée ; sans `places`, pas de limite ;
    `bulk_create` de trois lignes refusé en entier ; une retirée ne compte pas, et la remettre « inscrite » sur une
    épreuve pleine est refusé ; `inscrite` → `presente` sur une épreuve pleine accepté ; les places d'un jeu ne
    limitent pas l'autre ; `update(epreuve=…)` vers une épreuve pleine refusé. Baisser `places` au nombre des
    comptées : accepté ; en dessous : refusé ; l'augmenter : accepté ; les retirées ne retiennent pas la baisse.
    Nature croisée refusée ; `participants` non modifiable dès une inscription (retirée comprise), modifiable sinon.
    Aligné : sur une inscription de joueur refusé ; même joueur dans deux teams de l'épreuve refusé ; accepté dans un
    autre jeu du même tournoi ; accepté après retrait de la première ; puis la réactivation de la première refusée ;
    changer `aligne.joueur` vers un joueur pris refusé.
  - `concurrence.py` : un fil A écrit dans `transaction.atomic()`, pose un `threading.Event` puis attend un second
    avant de valider ; un fil B publie son `pg_backend_pid()` puis écrit ; le fil principal boucle sur
    `SELECT cardinality(pg_blocking_pids(%s)) > 0` **jusqu'à** voir B bloqué (échec si B a fini ou après 10 s de
    `time.monotonic`), puis libère A. Aucun `sleep`. Chaque fil ferme sa connexion.
  - `test_concurrence` (`transaction=True`) : (a) dernière place prise par A non validé : B attend puis reçoit
    `inscriptions_places`, une seule ligne ; (b) même scénario, A annule (`rollback`) : B passe ; (c) A inscrit, B
    baisse `places` en dessous : B refusé ; (d) A baisse `places`, B inscrit : B refusé ; (e) A aligne un joueur, B
    l'aligne dans une autre team : `inscriptions_joueur_deja_aligne` ; (f) comme `liens/tests/test_concurrence` :
    8 fils derrière une `Barrier(8, timeout=10)`, `places=3` → 3 lignes, 5 refus, aucun interblocage.
- [ ] **Étape 2** : écrire la migration (`RunSQL` avec SQL inverse : `DROP TRIGGER` puis `DROP FUNCTION`).
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/inscriptions apps/api/apps/tournois apps/api/apps/communautes"`
  (les tests de migration reculent jusqu'avant ces tables), `make migrations-check` ; cocher ; commit
  `feat(inscriptions): garantit en base les places et un seul alignement par joueur`.

---

### Tâche 3 : `inscrire`

**Fichiers :**
- Créer : `services.py`, `tests/test_services.py`

**Interfaces :**
- Produit :

```python
class InscriptionRefusee(ValueError): """Message affichable, préfixé du champ ; rien n'est écrit."""

def inscrire(epreuve: TournoiJeu, *, joueur: Joueur | None = None, team: Team | None = None,
             titulaires: Sequence[Joueur] = (), remplacants: Sequence[Joueur] = (), origine: str,
             tete_de_serie: int | None = None) -> Inscription: ...
```

Statuts qui admettent une inscription, **par origine** :

| Origine | Statuts admis | Clôture |
|---|---|---|
| `en-ligne` | inscriptions ouvertes | refusée à partir de `cloture_inscriptions` |
| `sur-place` | à venir, inscriptions ouvertes, en cours | ignorée |
| `federation` | tous sauf annulé (saisie, correction, historique, démonstration) | ignorée |

Règles (`@transaction.atomic`) :
1. Verrouiller le tournoi (`select_for_update`), puis la team ; relire l'épreuve. Disparus : « … : n'existe plus ».
2. Origine connue ; statut et clôture selon le tableau.
3. Épreuve « joueurs » : `joueur` seul, ni team ni alignés. « teams » : `team` seule, exactement
   `epreuve.titulaires` titulaires, au plus `epreuve.remplacants` remplaçants, aucun joueur en double.
4. Chaque aligné a un passage **actuel** (`sortie=None`) dans la team, tout rôle et tout jeu ; les passages lus sont
   verrouillés (`select_for_update`).
5. Ligne existante de ce participant : comptée → refus « déjà inscrit » ; retirée → **réactivée** (état, origine, tête,
   `inscrite_le` renouvelés, alignés remplacés). Tournoi commencé (en cours ou terminé) et retirée d'une team : la
   composition doit être la même, sinon « titulaires : composition figée ».
6. Les alignés d'une réactivation sont remplacés **avant** de repasser l'état à « inscrite ».
7. `ordre` : titulaires puis remplaçants, à partir de 0.
8. Écritures sous `atomic()` imbriqué ; `IntegrityError` traduite par `motif_du_refus` avec la table :
   `inscriptions_places` → « epreuve : complet » ; `inscriptions_joueur_une_fois` → « joueur : déjà inscrit à ce
   jeu » ; `inscriptions_team_une_fois` → « team : … » ; `inscriptions_joueur_deja_aligne` → « titulaires : un joueur
   est déjà aligné par une autre team » ; `inscriptions_tete_unique` / `_positive` → « tete_de_serie : … ». Les refus
   sur l'épreuve et le participant ne nomment aucun joueur.

- [ ] **Étape 1** : écrire les tests, les voir échouer. Joueur inscrit : ligne relue (état, origine, tête). Team :
  alignés relus (joueur, titulaire, ordre) ; remplaçants facultatifs ; manager actuel accepté. Refus paramétrés,
  `match="^<champ> :"`, aucune ligne écrite : les deux participants, aucun, nature croisée, alignés sur un joueur,
  titulaires en moins ou en trop, remplaçants en trop, doublon, aligné jamais membre, aligné parti (`sortie`), origine
  inconnue, chaque case refusée du tableau (paramétré sur tous les statuts), clôture passée et clôture à l'instant en
  ligne (acceptée sur place), complet, déjà inscrit, joueur déjà aligné, tête prise, tête 0, tournoi ou team
  supprimés entre-temps. Réactivation : même `pk`, nouveaux alignés ; tournoi en cours : même composition acceptée,
  autre refusée ; réactivation refusée → l'ancienne ligne et ses alignés intacts. Avec `tenue(tournoi)` et
  `tenue(team)` (`transaction=True`) : l'inscription attend le verrou (`lock timeout`).
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/inscriptions` ; cocher ; commit
  `feat(inscriptions): inscrit un joueur ou une team à une épreuve`.

---

### Tâche 4 : `retirer`, `pointer`, `modifier_alignement`, `placer`

**Fichiers :**
- Modifier : `services.py`, `tests/test_services.py`

**Interfaces :**

```python
def retirer(inscription: Inscription) -> Inscription: ...
def pointer(inscription: Inscription) -> Inscription: ...
def modifier_alignement(inscription: Inscription, titulaires: Sequence[Joueur],
                        remplacants: Sequence[Joueur] = ()) -> Inscription: ...
def placer(inscription: Inscription, tete_de_serie: int | None) -> Inscription: ...
```

Mêmes verrous que `inscrire`, puis relecture de l'inscription (« inscription : n'existe plus »). Les préchargements
périmés de l'instance rendue sont oubliés.

- `retirer` : passe à « retirée » et **vide la tête de série** ; déjà retirée → refus. Permis à tout statut ; les
  alignés restent.
- `pointer` : inscrite → présente ; présente : sans effet ; retirée, tournoi brouillon ou annulé → refus.
- `modifier_alignement` : team, non retirée ; **refusé dès que le tournoi est en cours, terminé ou annulé** ; règles 3
  et 4 d'`inscrire` pour **tous** les alignés (un aligné parti depuis doit être remplacé). Remplacement complet, sans
  conflit avec sa propre composition (les anciennes lignes sont supprimées d'abord).
- `placer` : retirée ou tournoi annulé → refus ; `None` libère le numéro.

- [ ] **Étape 1** : tests, vus en échec. Retrait : tête libérée et reprise par une autre, place rendue (épreuve pleine
  puis de nouveau ouverte), joueurs alignés libres pour une autre team. Pointage et ses refus. Alignement : remplacé ;
  échange titulaire / remplaçant ; refus à chacun des trois statuts figés ; quitter la team (`sortie`) après le début
  laisse les alignés tels quels ; sur une inscription de joueur refusé ; refusé → ancienne composition intacte.
  `placer` : posé, déplacé, vidé, pris, 0.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/inscriptions` ; cocher ; commit
  `feat(inscriptions): retire, pointe, place et recompose une inscription`.

---

### Tâche 5 : nombres

**Fichiers :**
- Créer : `nombres.py`, `tests/{test_nombres,test_imports}.py`

**Interfaces :**
- Consomme : `tournois.lecture.ORGANISES`, `Tournoi.Categorie.JEUNES`.
- Produit (lus par les lots 4, 5, 6) :

```python
COMPTEES: tuple[str, ...]                                   # inscrite, présente
def inscrits() -> Count: ...     # Count("liaisons__inscriptions", filtré sur COMPTEES, distinct=True)
def inscrits_par_epreuve(tournoi: Tournoi) -> dict[int, int]: ...   # pk de l'épreuve ; 0 compris ; une requête
def joues_par_joueur(joueur: Joueur) -> QuerySet[Tournoi]: ...      # ORGANISES, hors Jeunes ; seul ou aligné
def joues_par_team(team: Team) -> QuerySet[Tournoi]: ...
def nombre_joues_joueur() -> Subquery: ...   # OuterRef("pk") d'un Joueur ; 0, jamais NULL
def nombre_joues_team() -> Subquery: ...
```

Une seule inscription comptée suffit ; un tournoi à plusieurs jeux compte **une** fois (sélection par sous-requête
`pk__in`, sans jointure qui duplique). La « team » d'un tournoi joué par un joueur est lue au lot 6 sur `Aligne`.
`nombres` ne compte jamais les alignés.

- [ ] **Étape 1** : tests, vus en échec. `inscrits` : retirées exclues, présentes comprises, somme des jeux, 0 sans
  inscrit, inchangé cumulé avec une annotation sur `liaisons`. `inscrits_par_epreuve` : chaque épreuve, zéro compris.
  Joués : seul, aligné (titulaire et remplaçant), par team ; absents : brouillon, à venir, inscriptions ouvertes,
  annulé, Jeunes, inscription retirée ; deux jeux du même tournoi → 1 ; les deux `nombre_…` annotés sur plusieurs
  lignes valent le `count()` de la liste, 0 compris, et trient ; une requête.
  `test_imports` : par `ast`, les modules importés par `nombres.py` sont Django, `apps.inscriptions.models`,
  `apps.tournois.models`, `apps.tournois.lecture` ; `models.py` n'importe que Django.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/inscriptions` ; cocher ; commit
  `feat(inscriptions): compte les inscrits et les tournois joués`.

---

### Tâche 6 : participants affichables

**Fichiers :**
- Créer : `lecture.py`, `tests/test_lecture.py`

**Interfaces :**
- Produit (consommé par le lot 5, **à lire dans `selections.lecture.instantane()`**) :

```python
PAR_PAGE = 48

@dataclass(frozen=True, kw_only=True)
class PageParticipants:
    inscrits: int        # comptées de l'épreuve
    non_affiches: int    # inscrits - total
    total: int           # affichables
    page: int
    par_page: int
    inscriptions: list[Inscription]

def participants(epreuve: TournoiJeu, page: str) -> PageParticipants: ...
```

- Épreuve « joueurs » : comptées dont `joueur__in=affichables()` ; `select_related("joueur__image")` ; passages actuels
  préchargés dans `joueur.actuels` (le lot 5 appelle `teams_actuelles`).
- Épreuve « teams » : toutes les comptées ; `select_related("team__logo")` ; alignés filtrés par
  `joueur__in=affichables()` dans **`inscription.alignes_affiches`** (`Prefetch` avec `to_attr`), rangés par pseudo
  sans accent ni casse puis slug.
- Tournoi Jeunes : `total = 0`, liste vide, `non_affiches = inscrits`, sans lire les participants.
- Ordre : tête de série croissante (sans tête ensuite), puis pseudo ou nom de team sans accent ni casse, puis slug.
- Page par `page_bornee(page, total, PAR_PAGE)`.

- [ ] **Étape 1** : tests, vus en échec. Joueurs : mineur, masqué et joueur d'une sélection Jeunes absents et comptés
  dans `non_affiches` ; retirée ni comptée ni montrée. Teams : la team reste, `alignes_affiches` sans le mineur, et
  vide si tous le sont ; `non_affiches == 0`. Jeunes, joueurs puis teams, joueurs marqués majeurs : liste vide, tous
  comptés. Ordre avec têtes et accents (et une tête portée par un mineur : rien ne le trahit) ; alignés par pseudo,
  remplaçant compris. Pagination sur 50 affichables et 3 retenus : 48 puis 2, `page` « abc », « 0 » et « 999 »
  bornées, épreuve vide. Requêtes : même nombre à 2 et à 20 inscrits, et aucune de plus en lisant joueur, image,
  `actuels[].team`, team, logo, `alignes_affiches[].joueur`.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/inscriptions` ; cocher ; commit
  `feat(inscriptions): lit les seuls participants affichables d'une épreuve`.

---

### Tâche 7 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

Critères du § 14 couverts (côté données) : « deux inscriptions simultanées à la dernière place : une seule passe » ;
« un participant non affichable est compté, sans champ qui le situe » ; « une team ne dit jamais combien elle
aligne » ; « un tournoi Jeunes ne montre aucun participant ». Les lots 5, 6 et 13 les prouvent sur les réponses.

- [ ] `make lint` et `make typecheck` verts.
- [ ] Tests : `make test-cible T="apps/api"` (tables et déclencheurs nouveaux, tests de migration d'autres apps).
- [ ] `make coverage-diff BASE=feature/tournois` : 100 % du code modifié.
- [ ] `make check-generated` (aucun écart) et `make migrations-check`.
- [ ] e2e et contrôle visuel : sans objet (profil `api`, aucune interface).
- [ ] Périmètre : `make devteam-perimetre LOT=2-inscriptions-modeles
  PLAN=docs/superpowers/plans/tournois/2-inscriptions-modeles.md BASE=origin/feature/tournois` ; attendu :
  « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée, jamais le plan modifié pour la faire
  disparaître).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
