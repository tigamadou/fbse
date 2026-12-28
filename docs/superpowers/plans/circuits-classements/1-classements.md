# Classements nationaux, calcul et relevé — Plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche, tests d'abord, cases `- [ ]`.

**Objectif** : une app `classements` calcule, relève chaque lundi (relevé immuable) et donne à lire ; chaque jeu dit s'il classe des joueurs ou des teams (`Jeu.en_equipe`).

**Architecture** : `apps/classements` : `calcul.py` (pur), `resultats.py` (seul à lire `matchs`), `models.py`,
`services.py` (seule porte d'écriture), `lecture.py`, `tasks.py`, `periodique.py`.

**Stack** : Django 6.1, PostgreSQL 18, Celery, pytest.

**Spec** : `docs/superpowers/specs/2026-12-28-4c-circuits-classements.md` (§ 5, 7, 12, 15 ; elle fait autorité). Plan de la mission `circuits-classements`, lot `1-classements` sur 13.

**Critères du § 12** : ses huit cas, relevés intacts, un seul relevé à deux passages (le total de démonstration : lot 3).

## Exécution

- **Mission** : `circuits-classements` · **Issue** : à compléter au lancement
- **Branche** : `feature/circuits-classements-1-classements` · **Base** : `feature/circuits-classements` · **Profil** : api
- **Dépendances** (à fusionner avant) : aucune.
- `make` dans le worktree du lot. Un commit par tâche, une ligne, sans trailer ni mention d'IA ; ni `--force` ni
  `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** `Jeu.en_equipe` et sa migration de données
- [ ] **Tâche 2** Calcul pur
- [ ] **Tâche 3** Modèles, immuabilité en base
- [ ] **Tâche 4** Résultats d'un tournoi et barème
- [ ] **Tâche 5** Relevé et anonymisation
- [ ] **Tâche 6** Lecture, tâche quotidienne et alerte
- [ ] **Tâche 7** Vérification du lot

> Reprise : (vide)

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- `LigneReleve.dernier`, `LigneReleve.anonyme`, `Releve.clos`, `lecture.montrables` et `lecture.bareme_en_vigueur` entrent au contrat. Les autres apps peuvent importer `lecture`, `blocs` et `services`.
- Ajouter `lecture.points_des_epreuves(epreuves) -> dict[int, dict[int, int]]`, en un nombre constant de requêtes ; `points_du_tournoi` s'appuie dessus.
- `relever(jour)` accepte un jour passé et ne prend que les tournois finis au plus tard ce jour ; `fait_le` garde l'instant réel, `motif` est alors obligatoire.
- Dans un jeu individuel, les teams inscrites n'entrent pas au classement ; dans un jeu en équipe, seules les teams y entrent.
- Ajouter la commande de gestion `anonymiser_classement <joueur>` (confirmation demandée, joueur masqué dans la même transaction, tracée sans pseudo) : la confidentialité promet ce retrait avant l'arrivée du panel (6b).

## Fichiers du lot (exclusifs)

Règle commune des nouveaux composants : sans objet.

- `apps/api/apps/classements/**` [nouveau]
- `apps/api/apps/jeux/models.py`
- `apps/api/apps/jeux/services.py`
- `apps/api/apps/jeux/migrations/**`
- `apps/api/apps/jeux/tests/test_modele*.py`
- `docs/superpowers/plans/circuits-classements/1-classements.md` (ce plan : Avancement)

## Fichiers en lecture seule

- `apps/api/apps/{matchs,tournois,inscriptions,joueurs,teams}/**` (résultats, épreuves, `affichables`, fabriques)
- `apps/api/apps/courriel/services.py`, `apps/api/apps/contact/models.py` (adresse de la fédération)
- `apps/api/config/**`, `apps/api/openapi.yaml`, `apps/web/**`, `docs/superpowers/specs/**`, `compose*.yml`, `Makefile`,
  `make/**`, `scripts/**`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## À vérifier au lancement

Un nom différent s'adapte dans `resultats.py` ; un écart de sens se signale.

- `matchs.lecture.classement(epreuve) -> list[ClassementFinal]` : vide avant « termine », **une ligne par participant**
- `matchs.models.ClassementFinal(epreuve, inscription, de, a)`
- `matchs.models.Match(phase, numero, tour, camp_a, camp_b, etat, forfait)`, `Phase.ordre`, `Phase.etat`
- `matchs.models.Disqualification(inscription, le)`
- `tournois.lecture.label(tournoi)` : « officiel », « homologue », « communautaire »
- `Tournoi.categorie` et `Tournoi.Categorie`, `Tournoi.fin`, `TournoiJeu.participants` (« joueurs », « teams »)
- `inscriptions.models.Inscription(epreuve, joueur, team)`
- Fabriques : `matchs.tests.fabriques.creer_epreuve_inscrite(n, **reglages)`, `creer_phase`, `creer_match`
- Déclencheurs 4b : un tournoi sans phase peut être « termine » ; services `tirer`, `saisir`, `disqualifier`
- Feuilles des migrations de `jeux`, `tournois`, `joueurs`, `teams`

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Ni mock de la base ou de l'ORM, ni `retry`, ni `sleep` ; fabriques ou
  services. Ne jamais changer le code de production pour faire passer un test. 100 % du code modifié couvert.
- `mypy` strict, `ruff` avec `S`, `filterwarnings = error` ; aucune dépendance ni donnée réelle.
- Tout `RunSQL` / `RunPython` a son inverse. « Aujourd'hui » est `timezone.localdate()`.
- Signatures du § 15 inchangées ; les ajouts (`clos`, `dernier`, `anonyme`, `montrables`, `bareme_en_vigueur`) vont au
  rapport.

## Points de revue

1. **Immuabilité** : ORM, SQL direct, ligne ajoutée après coup ; seule la forme exacte de l'anonymisation passe.
2. **Doublon** : deux exécutions simultanées, un seul relevé automatique.
3. **Mineurs et masqués** : le relevé les **garde** ; rien ne les nomme sans `montrables` ; `lignes()` est brut.
4. **Ex æquo** rangés par clé, jamais par pseudo (il situerait l'initiale d'un masqué).
5. **Dates** : bornes des 12 mois, 29 février, lundi 6 h du Bénin, jamais d'antidatage.
6. **Arrondi** en `Decimal`. **Aucun point** : rien dans les retenus ni le compte des tournois.
7. Une alerte d'échec ne recopie aucun message d'exception.

**Fin de chaque tâche** : `make test-cible` des apps touchées, `make migrations-check` s'il y a lieu, cocher, commit.

---

### Tâche 1 : `Jeu.en_equipe`

**Fichiers :** modifier `jeux/{models,services}.py` ; créer `jeux/migrations/0004_en_equipe.py`,
`jeux/tests/test_modele_en_equipe.py`.

**Interfaces** (produit) :

```python
Jeu.en_equipe = models.BooleanField("en équipe", default=False)
def en_equipe_d_apres(format: str) -> bool: ...   # jeux/services.py
DonneesJeu.en_equipe: bool | None = None
```

- `en_equipe_d_apres` : vrai si le format commence par `N v M` (aussi `vs`, `x`, `contre`, casse et espaces libres)
  avec un des deux supérieur à 1 ; sinon faux.
- `None` : déduit du format **à la création**, inchangé à la modification.
- Migration : `AddField` puis `RunPython` sur les modèles historiques, qui applique la règle à tous les jeux ; inverse
  `noop`. Règle **recopiée** dans la migration.

- [ ] **Étape 1** : tests. Paramétré : `1v1`, `""`, `Battle royale` faux ; `5v5`, `3 vs 3`, `2V2`, `1v3`
  vrais. Service : créé « 5v5 » sans valeur → vrai ; valeur explicite respectée ; modification du format sans valeur →
  inchangé. Migration (`transaction=True`, comme `test_migration.py`) : recul à `0003`, jeux « 5v5 » (ouvert), « 1v1 »
  et sans format, avance : vrai, faux, faux ; retour aux feuilles en `finally`.
- [ ] **Étape 2** : implémenter. `make test-cible T=apps/api/apps/jeux`, `make migrations-check`. Commit
  `feat(jeux): dit si un jeu se classe en individuel ou en équipe`.

### Tâche 2 : calcul pur

**Fichiers :** créer `classements/{__init__,calcul}.py`, `classements/tests/{__init__,test_calcul}.py`. Aucun import de
Django ni d'une app.

**Interfaces** (produit) :

```python
class BaremeLu(Protocol): places: list[list[int]]; coefficient_homologue: Decimal
                          minimum_participants: int; resultats_comptes: int
@dataclass(frozen=True, kw_only=True)
class Resultat: camp: int; epreuve: int; fin: date; de: int; a: int; participants: int; label: str; points: int
@dataclass(frozen=True, kw_only=True)
class Total: camp: int; points: int; meilleur: int; premieres: int; deuxiemes: int; tournois: int
             retenus: tuple[Resultat, ...]; dernier: Resultat
@dataclass(frozen=True)
class Range: total: Total; rang: int
def points(place: int, participants: int, label: str, bareme: BaremeLu) -> int: ...
def totaliser(resultats: Sequence[Resultat], bareme: BaremeLu) -> Total: ...   # un seul camp, liste non vide
def classer(totaux: Sequence[Total]) -> list[Range]: ...
```

- `points` : dernier palier `[de, pts]` tel que `de ≤ place`. Zéro si communautaire ou
  `participants < minimum_participants` ; homologué : `pts × coefficient`, arrondi au supérieur. L'appelant passe la
  place `de` d'un groupe (« la meilleure du groupe ») et écarte forfaits et disqualifiés.
- `totaliser` : retenus = les `resultats_comptes` premiers par (points décroissants, `de` croissant, `fin` et `epreuve`
  décroissants). `meilleur`, `premieres` (`de == 1`) et `deuxiemes` se comptent **sur les retenus**, pour qu'un lecteur
  les refasse depuis le détail. `tournois` = tous les résultats reçus ; `dernier` = le plus récent, retenu ou non.
- `classer` : (points, meilleur, premieres, deuxiemes) décroissants ; égalité complète : même rang, le suivant saute
  (1, 2, 2, 4) ; entre ex æquo, `camp` croissant.

- [ ] **Étape 1** : tests, barème national en constante : chaque palier et ses bords (1, 2, 3, 4, 8, 9,
  16, 17, 200) ; dernier palier à 0 (barème de circuit) ; homologué 100→50, 15→8, 5→3 ; communautaire 0 ; 7
  participants 0, 8 comptent ; **septième résultat** hors du total mais dans `tournois`, et `dernier` s'il est le plus
  récent ; départage par meilleur, puis premières, puis deuxièmes ; **égalité parfaite** : rangs 1, 2, 2, 4 ; liste
  vide → `[]`. Un test `ast` : `calcul.py` n'importe que la bibliothèque standard.
- [ ] **Étape 2** : implémenter. Commit `feat(classements): calcule les points, les totaux et les rangs`.

### Tâche 3 : modèles et immuabilité

**Fichiers :** créer `classements/{apps,models}.py`, `migrations/{__init__,0001_initial,0002_immuable}.py`,
`tests/{fabriques,test_modele}.py`.

**Interfaces** (produit) :

```python
class Bareme:      # debut: date ; places: JSON ; coefficient_homologue: Decimal(3,2) ; minimum_participants ;
                   # resultats_comptes ; auteur_motif: str(300) ; ordering ["-debut", "-pk"]
class Releve:      # fait_le: datetime ; jour: date ; motif: str(300), "" = automatique ; bareme: PROTECT ;
                   # clos: bool = False ; ordering ["-jour", "-fait_le", "-pk"]
class LigneReleve: # releve: PROTECT, related_name "lignes" ; jeu: PROTECT ; categorie (Tournoi.Categorie) ;
                   # joueur, team: PROTECT null ; rang ; points ; tournois ; retenus: JSON ; dernier: JSON null ;
                   # evolution: int null (positif = monte) ; nouveau: bool ; anonyme: bool = False ;
                   # ordering ["rang", "pk"] ; related_name "+" vers jeu, joueur, team
```

Entrée de `retenus` et `dernier`, **figée** (un tournoi renommé ne la change pas) : `epreuve`, `tournoi` (pk), `slug`,
`nom_fr`, `nom_en`, `fin` (ISO), `de`, `a`, `participants`, `label`, `coefficient` (nombre), `points`.

Contraintes : `classements_releve_du_jour` (unique `jour` si `motif=""`) ; `classements_joueur_ou_team` : exactement un
des deux, ou `anonyme` et aucun ; uniques `(releve, jeu, categorie, joueur)` et `(…, team)` ; catégorie connue ;
`rang ≥ 1`.

Déclencheurs (`plpgsql`, ligne à ligne, `check_violation` avec `CONSTRAINT = 'classements_immuable'`, SQL inverse ;
pas de `TRUNCATE`, utile aux tests) :
- `classements_bareme` : tout `UPDATE` ou `DELETE` refusé.
- `classements_releve` : `DELETE` refusé ; `UPDATE` admis seulement pour `clos` faux → vrai, tout le reste identique.
- `classements_lignereleve` : `INSERT` refusé si le relevé est clos ; `DELETE` refusé ; `UPDATE` admis seulement si
  `OLD.joueur_id` existe, `NEW.joueur_id` est nul, `anonyme` devient vrai, `retenus = []`, `dernier` nul,
  `tournois = 0`, et `to_jsonb(NEW)` moins ces colonnes égale `to_jsonb(OLD)` moins elles.

Fabriques : `creer_releve(lignes: list[dict], **champs) -> Releve` (crée, ajoute, clôt), `creer_bareme(**champs)`.

- [ ] **Étape 1** : `test_modele`. Chaque contrainte refusée par son nom ; deux relevés automatiques le
  même jour refusés, deux relevés avec motif acceptés. Par `save`, `QuerySet.update`, `delete` et SQL direct :
  modification de chaque colonne d'une ligne, suppression, ligne ajoutée à un relevé clos, réouverture, barème modifié
  ou supprimé : refusés. Anonymisation exacte acceptée ; refusée si elle change `rang` ou `points`, garde un retenu,
  vise une team, ou remet un joueur. Supprimer un jeu, joueur ou team classé : `ProtectedError`. Migration aller et
  retour.
- [ ] **Étape 2** : implémenter. Commit `feat(classements): enregistre des relevés et des barèmes immuables`.

### Tâche 4 : résultats d'un tournoi et barème

**Fichiers :** créer `classements/{resultats,services,lecture}.py`, `tests/{resultats_fabriques,test_resultats,
test_bareme}.py`.

**Interfaces :**

```python
# resultats.py
def resultats(epreuve: TournoiJeu, bareme: BaremeLu) -> dict[int, Resultat]: ...   # pk d'inscription ; camp = 0
# lecture.py
def bareme_en_vigueur(jour: date) -> Bareme: ...
def points_du_tournoi(epreuve: TournoiJeu) -> dict[int, int]: ...
# services.py
class BaremeRefuse(ValueError): ...
@dataclass(frozen=True, kw_only=True)
class DonneesBareme: places: Sequence[tuple[int, int]]; coefficient_homologue: Decimal; minimum_participants: int
                     resultats_comptes: int; auteur_motif: str; debut: date | None = None
def changer_bareme(donnees: DonneesBareme) -> Bareme: ...
```

- `resultats` part de `matchs.lecture.classement` (vide avant « termine ») ; `participants` = nombre de ses lignes.
  Écartés : disqualifiés ; **forfait dès le premier match** = le premier match où il est camp (ordre `phase.ordre`,
  `tour`, `numero`, hors `annule` et `exempte`) a `forfait` de son côté ou « double ». Un forfait plus tard garde les
  points. Résultat à zéro point : absent. Épreuve dont `participants` contredit `jeu.en_equipe` : `{}`.
- Barème initial, constante de `services` sans migration de données (les tests à `transaction=True` videraient la
  table) : places `[[1,100],[2,70],[3,50],[4,30],[9,15],[17,5]]`, 0,5, 8, 6, `debut` 2000-01-01, « Barème initial ».
- `bareme_en_vigueur(jour)` : le dernier dont `debut ≤ jour`, sinon le plus ancien, sinon l'initial **non enregistré**.
  `points_du_tournoi` emploie celui de `tournoi.fin`.
- `changer_bareme` : enregistre d'abord l'initial si la table est vide ; `debut` = aujourd'hui par défaut, jamais futur
  ni antérieur au courant. Refus `"champ : motif"` : places vides, première place ≠ 1, `de` non strictement croissants,
  points négatifs ou croissants, premier palier nul, coefficient hors ]0 ; 1], minimum < 2, comptés < 1, motif vide.

- [ ] **Étape 1** : tests (`resultats_fabriques` : tournoi terminé, n inscrits, `ClassementFinal` donné). Les trois labels ;
  **places partagées** 5–8 : quatre fois les points de la place 5 ; 7 participants : vide ; **forfait** au premier match,
  double compris : absent ; au second : gardé ; exempté puis forfait : absent ; disqualifié : absent ; non terminé,
  ou épreuve « joueurs » d'un jeu en équipe : vide ; un scénario par les services 4b à 8. Barème : chaque refus sans rien
  écrire ; après un changement, un tournoi fini avant garde les anciens points.
- [ ] **Étape 2** : implémenter. Commit `feat(classements): lit les résultats d'un tournoi et applique le barème`.

### Tâche 5 : relevé et anonymisation

**Fichiers :** modifier `services.py`, `lecture.py` ; créer `tests/{test_releve,test_concurrence}.py`.

**Interfaces** (produit) :

```python
class ReleveRefuse(ValueError): ...
def relever(jour: date | None = None, *, motif: str = "") -> Releve: ...
def anonymiser(joueur: Joueur) -> int: ...          # nombre de lignes
def dernier() -> Releve | None: ...                 # lecture : le premier clos selon l'ordering
```

- `relever`, sous `@transaction.atomic` : d'abord `pg_advisory_xact_lock(hashtext('classements.relever'))`. Sans motif,
  un relevé automatique existant ce jour est rendu tel quel. Refus : jour futur, ou antérieur au dernier relevé.
- Épreuves : `jeu.actif`, tournoi `termine`, `moins_un_an(jour) ≤ fin ≤ jour` (« plus de 12 mois » exclu ; 29 février →
  28), participants selon `jeu.en_equipe`. Un classement par `(jeu, tournoi.categorie)` ; camp = joueur ou team de
  l'inscription. Barème : `bareme_en_vigueur(jour)`, enregistré s'il
  manque.
- Évolution contre le relevé précédent, par `(jeu, categorie, camp)` : `rang d'avant − rang`. Premier relevé : nul et
  `nouveau` faux ; entrée absente du précédent : `nouveau` vrai, évolution nulle.
- Lignes puis `clos` dans la même transaction.
- `anonymiser` : toutes les lignes du joueur, tous relevés, en une mise à jour ; idempotent ; ne touche pas
  `Joueur.masque` (à l'appelant, sinon le relevé suivant le nomme).

- [ ] **Étape 1** : tests. Deux catégories séparées (un Féminin ne donne rien en Open) ; jeu en équipe →
  teams ; jeu inactif absent ; **fin à 12 mois** jour pour jour comptée, la veille non ; 29 février ; évolution montée,
  descente, stable, nouveau ; résultat corrigé puis barème changé : lignes anciennes identiques octet pour octet
  (`values()`), nouveau relevé différent ; deux appels → même `pk` ; motif → second relevé ; refus de date ; exception
  en cours de calcul (barème incohérent créé par l'ORM) → aucun relevé, l'ancien reste `dernier()` ; anonymiser : sans
  nom, rang et points gardés, deux fois sans effet, relevé suivant nomme de nouveau.
  `test_concurrence` (`transaction=True`) : deux fils derrière une `Barrier(2, timeout=10)` → un relevé, même `pk`,
  aucune erreur ; avec le verrou tenu par une autre connexion et `lock_timeout`, `relever` attend.
- [ ] **Étape 2** : implémenter. Commit `feat(classements): prend le relevé des classements et permet d'en retirer un nom`.

### Tâche 6 : lecture, tâche quotidienne et alerte

**Fichiers :** modifier `lecture.py` ; créer `classements/{tasks,periodique}.py`,
`tests/{test_lecture,test_tache}.py`.

**Interfaces** (produit, lus par les lots 4 et 6) :

```python
def lignes(jeu: Jeu, categorie: str) -> QuerySet[LigneReleve]: ...   # dernier relevé ; select_related joueur, team
def montrables(lignes: Sequence[LigneReleve]) -> set[int]: ...       # pk des lignes nommables ; une requête
def rang(camp: Joueur | Team, jeu: Jeu, categorie: str) -> int | None: ...
def bareme_modifie_le() -> date | None: ...
# periodique.py
PLANIFICATION = {"classements-releve": {"task": "apps.classements.tasks.controler", "schedule": crontab(minute=0)}}
# tasks.py
@shared_task
def controler(maintenant: str | None = None) -> bool: ...            # ISO avec fuseau ; vrai si un relevé est pris
```

- `montrables` : ni anonyme, ni catégorie Jeunes (la 5a changera cette ligne), et pour un joueur :
  `pk` dans `affichables()`. `rang` rend `None` pour un camp non montrable.
- `bareme_modifie_le` : `debut` du barème du dernier relevé s'il n'est pas le plus ancien ; sinon `None`.
- **Tâche quotidienne de contrôle** : Beat l'appelle chaque heure, elle n'agit que si `localtime(maintenant).hour == 6`
  (Africa/Porto-Novo, quel que soit le fuseau de Celery : `CELERY_TIMEZONE` n'est pas réglé). Elle relève, à la date du
  jour, s'il n'existe aucun relevé automatique depuis le dernier lundi inclus : le lundi à 6 h, sinon le rattrapage le
  lendemain à 6 h. Un relevé avec motif ne compte pas.
- Échec : `journal.error` avec le seul type d'erreur, puis `envoyer_courriel` (type `releve-echec`, `persistant=True`)
  à `Destinataire(objet="")`, à défaut `Coordonnees.courriel`, à défaut le journal seul ; l'exception remonte. Au plus
  une alerte par jour (l'heure de 6 h).

- [ ] **Étape 1** : tests. Mineur, masqué, anonyme, Jeunes (joueur majeur et team) non montrables et sans
  `rang` ; `lignes` sans relevé vide, ex æquo par `pk`, requêtes constantes ; `bareme_modifie_le` avant et après.
  Tâche : lundi 05:00 UTC relève, 04:00 et 06:00 UTC non ; deux appels → un relevé ; mardi sans relevé du lundi →
  daté du mardi ; mardi avec → rien ; dimanche après un lundi manqué → rattrapé ; relevé à motif n'empêche rien ;
  échec → un e-mail en file (boîte de test), l'ancien relevé intact, aucun message d'exception dedans ; sans adresse,
  journal seul ; `classements-releve` dans `CELERY_BEAT_SCHEDULE` et tâche enregistrée.
- [ ] **Étape 2** : implémenter. `make test-cible T="apps/api/apps/classements apps/api/apps/noyau"`. Commit
  `feat(classements): relève chaque lundi à 6 h, rattrape un oubli et alerte en cas d'échec`.

### Tâche 7 : vérification du lot

- [ ] `make lint`, `make typecheck` ; `make test-cible T=apps/api` (des tests de migration reculent sous ces tables).
- [ ] `make coverage-diff BASE=feature/circuits-classements` : 100 % ; `make check-generated`, `make migrations-check`.
- [ ] e2e et contrôle visuel (375, 768, 1024, 1440, 1920 px) : sans objet, aucune interface.
- [ ] `make devteam-perimetre LOT=1-classements PLAN=docs/superpowers/plans/circuits-classements/1-classements.md
  BASE=origin/feature/circuits-classements` : « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, commits, commandes, résultats, points à signaler.
