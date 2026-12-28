# Moteur de recherche — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord, cases `- [ ]`.

**Objectif** : une fonction cherche dans neuf types de fiches publiques, sans accent et malgré une faute, les classe,
les compte et propose une orthographe, sans jamais rien tirer d'une fiche cachée.

**Architecture** : app `recherche` (extension, fonctions SQL, contrat `Source`, moteur) ; chaque app cherchée déclare sa
`SOURCE` dans `recherche.py`, découverte comme les routes et filtrée par la fonction de sa liste publique. Aucune copie,
aucun cache, aucune route.

**Stack** : Django 6.1, PostgreSQL 18, pytest.

**Spec** : `docs/superpowers/specs/2026-12-28-7a-recherche.md` (§ 5, 7, 8 ; § 11 « Organisation du travail » fait
autorité). Mission `recherche`, lot `1-moteur` sur 5.

**Critères du § 9** côté moteur : termes, ordre, fiches cachées, caractères spéciaux, longueurs, temps du § 7.

## Exécution

- **Mission** : `recherche` · **Issue** : à compléter au lancement
- **Branche** : `feature/recherche-1-moteur` · **Base** : `feature/recherche` · **Profil** : api
- **Dépendances** (à fusionner avant) : aucune.
- `make` dans le worktree du lot. Un commit d'une ligne par tâche, sans trailer ni mention d'IA.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Extension, normalisation et contrat des sources
- [ ] **Tâche 2** Moteur et source des joueurs
- [ ] **Tâche 3** Teams, associations, communautés, lieux, jeux
- [ ] **Tâche 4** Tournois, circuits, actualités
- [ ] **Tâche 5** Proposition d'orthographe
- [ ] **Tâche 6** Démonstration
- [ ] **Tâche 7** Index et volume du § 7
- [ ] **Tâche 8** Vérification du lot

> Reprise : (vide)

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Contrat : avec `type=`, `groupes` garde tous les types qui ont un résultat, avec leur `total` ; `lignes` est vide hors du type demandé. `total` compte tous les types ; `pages` et `page` valent pour le type demandé ; une page hors bornes est ramenée dans les bornes, en 200.
- `detail` est une phrase prête à afficher, composée par le moteur (`presenter`) dans la langue demandée.
- Même normalisation dans le moteur et dans la mise en évidence : accents, casse, tirets et espaces ignorés ; `_` compte.
- « tekan » trouve « Tekken 8 » par ressemblance (spec § 5). L'état « aucun résultat, vouliez-vous dire » se teste avec une faute plus éloignée, que le lot 1 choisit, fige dans un test et cite dans son rapport.
- Le terme cherché n'est écrit dans aucun journal ni message d'erreur : proxy, API, worker, Next.js et PostgreSQL.
- `chercher` reçoit `page` en texte, rend `trop`, et ne fait aucune requête quand le terme est trop court ou trop long. `Source` gagne `presenter` et `tri`.
- Test « avec et sans la fiche cachée » : résultats, totaux, ordre et correction identiques.

## Fichiers du lot (exclusifs)

`serializers.py`, `views.py`, `urls.py` et `tests/test_api*.py` de `recherche` sont au lot 2.

- `apps/api/apps/recherche/__init__.py` [nouveau]
- `apps/api/apps/recherche/apps.py` [nouveau]
- `apps/api/apps/recherche/sources.py` [nouveau]
- `apps/api/apps/recherche/moteur.py` [nouveau]
- `apps/api/apps/recherche/migrations/**` [nouveau]
- `apps/api/apps/recherche/tests/__init__.py` [nouveau]
- `apps/api/apps/recherche/tests/test_socle.py` [nouveau]
- `apps/api/apps/recherche/tests/test_moteur*.py` [nouveau]
- `apps/api/apps/recherche/tests/test_volume.py` [nouveau]
- `apps/api/apps/*/recherche.py`
- `apps/api/apps/*/migrations/*_recherche.py` [nouveau]
- `apps/api/apps/*/tests/test_recherche.py`
- `apps/api/apps/joueurs/demo*.py`
- `apps/api/apps/joueurs/tests/test_demo*.py`
- `docs/superpowers/plans/recherche/1-moteur.md` (ce plan : Avancement)

## Fichiers en lecture seule

- `apps/api/apps/{joueurs,teams,tournois,circuits,jeux,lieux,communautes,associations,actualites}/**` hors globs ci-dessus
- Le reste de `apps/api/**`, `apps/api/openapi.yaml`, `apps/web/**`, `compose*.yml`, `make/**`, `docker/**`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## À vérifier au lancement

Un nom différent s'adapte ; une règle de visibilité absente arrête la tâche. Lire les « Arbitrages reçus ».

- `joueurs.lecture.{affichables,public}`, `JoueurPublic.{slug,pseudo,nom,departement,image,reduit}` (5a)
- `selections.mineurs.RegleMineurs.{charger,reduits}` ; compte suspendu ou non confirmé et profil fondu : retenus
- `selections.lecture.instantane`
- `tournois.lecture.{publies,PUBLICS,lieu_affiche,langue_du_tournoi}` ; `Tournoi.categorie` (4a)
- `inscriptions.models.Inscription.{joueur,epreuve}`, `inscriptions.nombres.COMPTEES` (4a, 5b)
- `circuits.lecture.{publies,epreuve_visible,langue_du_circuit}`, `Circuit.{jeu,saison,etapes}`, `Etape.{ville_fr,ville_en,epreuve}` (4c)
- `teams`, `lieux`, `communautes` : la 6c (villes, fusion) garde-t-elle `ville` en texte sur la ligne ? Une team peut-elle
  être masquée ? Toute nouvelle règle de la liste publique est reprise par `publiables`
- `actualites` après la 6a : `Article.objects.visibles()` ne montre toujours que la version publiée
- Dernières migrations de `joueurs`, `teams`, `tournois`, `actualites`
- Fabriques : `comptes.tests.fabriques`, `accords` (mineur avec accord), `circuits.tests.fabriques`
- `joueurs/demo*.py` et les comptes de `test_demo.py` après les 5a à 6c

## Contraintes globales

- Test écrit d'abord ; ni mock de la base ou de l'ORM, ni `retry`, ni attente ; fabriques ; 100 % du code modifié
  couvert. Ne jamais changer le code de production pour un mauvais test.
- `filterwarnings = error`, `mypy` strict, `ruff` avec `S` : tout terme passe en paramètre SQL, jamais concaténé.
- **Le terme n'est jamais journalisé** : aucun `logger` dans `recherche/`, aucun message d'exception qui le reprend,
  aucune erreur SQL provoquée par la saisie (PostgreSQL journalise l'instruction en échec, terme compris).
- Migrations écrites à la main.

## Décisions communes

**Extension** (`pg_trgm`, à signaler dans l'issue) : « de confiance », `CREATE` sur la base suffit. En local, en CI et
dans les lots, `fbse` est super-utilisateur : rien à régler. En production (mission 8), le rôle de l'application doit
posséder la base, ou un administrateur y crée l'extension avant ; sinon `migrate` échoue et l'API ne démarre pas.

**Normalisation** : deux fonctions SQL `IMMUTABLE STRICT PARALLEL SAFE`, noms qualifiés `public.` (restauration d'une
sauvegarde) :
- `recherche_mots(text)` : `unaccent`, minuscules ; suites d'espaces, `-`, tirets typographiques, `_`, points,
  apostrophes et guillemets (`" « » “ ”`) réduites à une espace ; bords coupés.
- `recherche_cle(text)` : `recherche_mots` sans espace.
Le terme est normalisé **par les mêmes fonctions** (une requête), jamais par une copie en Python. Clé vide (« -- »,
« __ ») : aucun résultat, aucune lecture (un « contient vide » rendrait tout). `%` n'est pas un séparateur ; `contains` l'échappe.

**Contrat** (`recherche/sources.py` ; `presenter` et `tri` s'ajoutent au § 11) :

```python
TypeCherche = Literal["joueurs","teams","tournois","circuits","jeux","lieux","communautes","associations","actualites"]
@dataclass(frozen=True, kw_only=True)
class Champ: chemin: str | Expression; principal: bool = True; restriction: Callable[[], Q] | None = None
@dataclass(frozen=True, kw_only=True)
class Trouve: type: TypeCherche; slug: str; nom: str; langue: Langue; detail: str; image: Image | None
@dataclass(frozen=True, kw_only=True)
class Source:
    type: TypeCherche
    publiables: Callable[[], QuerySet]          # la fonction de la liste publique
    champs: Sequence[Champ]
    activite: Callable[[], Expression]          # plus grand = plus actif
    tri: str | Expression                       # nom, pour l'alphabet
    presenter: Callable[[Sequence[int], Langue], dict[int, Trouve]]   # requêtes en nombre fixe
def sources() -> list[Source]: ...              # modules_des_apps("recherche"), dans l'ordre de TypeCherche
```

**Moteur** (`recherche/moteur.py`) :

```python
@dataclass(frozen=True, kw_only=True)
class Groupe: type: TypeCherche; total: int; lignes: list[Trouve]
@dataclass(frozen=True, kw_only=True)
class Resultats: q: str; trop: Literal["court","long"] | None; total: int; groupes: list[Groupe]; page: int; pages: int
def chercher(terme: str, *, type: str | None, page: str, langue: Langue) -> Resultats: ...
def proposer(terme: str) -> str | None: ...
```

- `q` : terme sans `\x00`, bords coupés ; hors de 2 à 80 caractères, `trop` et **aucune requête**.
- Les deux fonctions ouvrent `instantane()` : l'appelant ne les enveloppe pas. `chercher` n'appelle pas `proposer`.
- `page` est un texte, ramené par `joueurs.recherche.page_bornee` (le § 11 écrit `int`). Type inconnu : « Tout ».
- `groupes` contient **tous** les types non vides avec leur total (compteurs des onglets). « Tout » : 3 lignes chacun,
  `page = pages = 1`. Onglet : seul son groupe a des lignes (20 par page) ; `pages` est le sien ; `total` reste la somme.
- Rang d'une fiche = le meilleur de ses champs : égalité de clé, début, début d'un mot, contenu donnent 0 à 3 pour un
  champ principal, 4 à 7 pour un secondaire ; ressemblance seule : 8 principal, 9 secondaire. Puis similarité
  décroissante (rangs 8 et 9 seulement), activité décroissante, `recherche_mots(tri)`, `pk`.
- Ressemblance : `word_similarity(terme, recherche_mots(champ)) ≥ SEUIL` (0,45), à partir d'une clé de 4 caractères ;
  seuil posé par `SET LOCAL pg_trgm.word_similarity_threshold`, opérateur `%>` (`__trigram_word_similar`, indexable).
- Ordre des groupes : (rang, similarité) de leur première ligne, puis l'ordre de `TypeCherche`.
- **Une restriction vaut pour le filtre et pour le rang** : un champ interdit à une fiche ne la trouve ni ne la remonte.
- Champ d'une relation multiple : filtre par `pk__in`, rang par sous-requête ; jamais de jointure qui doublerait un total.
- Par source : une requête (lignes et `Window(Count("*"))` ; onglet : `count` puis la page), puis son `presenter` ;
  aucune requête par ligne.

## Points de revue

1. **Personne cachée** : ni ligne, ni total, ni ordre, ni page, ni proposition différents, qu'elle existe ou non.
2. **Mineur avec accord** : ni son nom ni son activité ne pèsent sur le rang (son profil tait ses tournois).
3. **Brouillons et dépubliés** atteints par une relation (tournoi d'une étape, anglais non servi, jeu inactif).
4. **Terme** : journaux, erreurs SQL, `%`, `_`, `\`, `'`, `\x00`, clé vide.
5. **Requêtes** constantes, `proposer` compris ; **index** sur l'expression réellement interrogée.
6. **Cycle d'import** : `joueurs.lecture` importe déjà `joueurs.recherche`.

Aucune interface (contrôle visuel à 375, 768, 1024, 1440, 1920 px : lots 3 à 5). Chemins sous `apps/api/apps/`.
**Fin de chaque tâche** : test vu en échec, code, tests ciblés verts, cocher, commit.

---

### Tâche 1 : extension, normalisation, contrat

**Fichiers :** créer `recherche/{__init__,apps,sources}.py`, `recherche/migrations/{__init__,0001_socle}.py`,
`recherche/tests/{__init__,test_socle}.py`.

**Interfaces :** consomme `noyau/0001_unaccent` (dépendance de migration) ; produit les deux fonctions SQL, `Champ`,
`Trouve`, `Source`, `sources()`.

- [ ] **Étape 1** : `test_socle` :
  - `test_normalisation`, paramétré : « Zangbéto » → `zangbeto` ; « Coffi_FC » → mots `coffi fc`, clé `coffifc` ;
    « Jean-Pierre  d’Almeida » ; `« Tekken 8 »` ; « 50% » garde `%` ; « -- » → vide.
  - `test_fonctions_immuables` (`pg_proc.provolatile = 'i'`) et `test_extension_presente`.
  - `test_sources_ignore_un_module_sans_source`.
- [ ] **Étape 2** : `0001` : `TrigramExtension()`, `RunSQL` des fonctions avec son inverse (`DROP FUNCTION`).
  `make migrations-check`. Commit `feat(recherche): ajoute la normalisation et le contrat des sources`.

### Tâche 2 : moteur et joueurs

**Fichiers :** créer `recherche/moteur.py`, `recherche/tests/test_moteur.py` ; modifier `joueurs/recherche.py`,
`joueurs/tests/test_recherche.py`.

**Interfaces :** produit `chercher`. `joueurs.recherche` garde `mots` et `page_bornee` et gagne `SOURCE` ; les imports de
`joueurs.lecture` et de `RegleMineurs` y sont **dans les fonctions** (cycle).

`publiables` = `affichables()` ; champs `pseudo`, et « prénom nom » avec la restriction
`~Q(pk__in=RegleMineurs.reduits().values("pk"))` ; activité = inscriptions comptées à des tournois publics, **0 pour un
réduit** ; `presenter` passe par `public(joueur, regle)` : nom = pseudo ; `detail` = département et tags des teams
actuelles, comme la ligne d'annuaire (réduit : sans département) ; image = celle de `public`.

- [ ] **Étape 1** : tests :
  - `test_pseudo` : « zangbeto », « kpa », « kpakpat0 » (faute) : la fiche attendue dans les trois premières.
  - `test_ordre` : une fiche par rang (exact, début, début de mot, contenu, ressemblance) ; à égalité, plus actif puis alphabet.
  - `test_nom_de_famille` et « prénom nom » ; `test_deux_lettres` : pseudo « Ab » trouvé par « ab » ; aucune ressemblance
    sous 4 caractères.
  - `test_longueurs` (1, 2, 80, 81, espaces seuls) ; `test_caracteres_speciaux` paramétré (`%%`, `__`, `\\\\`, `''`,
    `""`, `a%`, `\x00`, `') OR 1=1 --`) : aucune erreur, `%%` ne rend pas tout, « coffi fc » et « coffi_fc » trouvent.
  - `test_caches_sans_effet`, paramétré (masqué, mineur sans accord, âge inconnu, suspendu, non confirmé) : un pseudo
    voisin d'un public ; résultat **égal champ à champ** avant sa création et après.
  - `test_reduit` : trouvé par pseudo ; introuvable par son nom ; contenu par pseudo et exact par nom : rang du pseudo ;
    ni département ni image ; ses inscriptions ne changent pas l'ordre.
  - `test_cache_des_la_requete_suivante` : suspendre entre deux appels.
  - `test_pages` : 45 fiches : 20, 20, 5 ; page « 99 » et « abc » bornées ; « Tout » : 3 et total 45.
- [ ] **Étape 2** : implémenter. Commit `feat(recherche): cherche les joueurs affichables`.

### Tâche 3 : teams, associations, communautés, lieux, jeux

**Fichiers :** créer `{teams,associations,communautes,lieux,jeux}/recherche.py` et leurs `tests/test_recherche.py`.

| Type | `publiables` | Principaux | Secondaires | Activité | `detail` |
|---|---|---|---|---|---|
| teams | `Team.objects.all()` (celle de l'annuaire) | nom, tag | ville | membres actuels | `[TAG]` · jeux · ville |
| associations | `publiees()` | nom, sigle | ville | nombre de teams | sigle · ville |
| communautes | `publiees()` | nom, sigle | ville | membres | jeux · ville · membres |
| lieux | `publies()` | nom | ville | `nombre_organises()` | ville · postes |
| jeux | `Jeu.objects.filter(actif=True)` | nom, nom complet, code | éditeur | `nombre_organises()` | éditeur · genre |

Images : logo, image, image, première photo, logo. `detail` et `langue` : langue demandée, sauf repli en français.

- [ ] **Étape 1** : par app : chaque champ trouve (tag seul de 2 lettres, « cotonou » par la ville, « TK8 ») ; non publié
  ou inactif absent des lignes et du total, dès l'appel suivant ; `detail` FR et EN. Dans `test_moteur` : un nom passe
  devant une ville ; `test_un_total_par_fiche` (team à plusieurs jeux) ; aucun nom de joueur dans un `detail`.
- [ ] **Étape 2** : implémenter. Commit `feat(recherche): cherche les structures, les lieux et les jeux`.

### Tâche 4 : tournois, circuits, actualités

**Fichiers :** créer `{tournois,circuits,actualites}/recherche.py` et leurs `tests/test_recherche.py` ; créer
`recherche/tests/test_moteur_requetes.py`.

| Type | `publiables` | Principaux | Secondaires | Activité |
|---|---|---|---|---|
| tournois | `tournois.lecture.publies()` | `nom_fr`, `nom_en` | jeux (nom, code), `lieu_fr`, `lieu_en`, nom et ville du lieu d'accueil | `debut` |
| circuits | `circuits.lecture.publies()` | `nom_fr`, `nom_en` | jeu (nom, code), villes des étapes, lieux des seules épreuves à tournoi public | saison |
| actualites | `Article.objects.visibles()` | `titre_fr`, `titre_en` | `chapo_fr`, `chapo_en` | `publie_le` |

- Les champs `_en` des actualités portent la restriction `actualites.lecture.traduit_en()` : un anglais non servi est
  invisible au visiteur. L'autre langue servie est cherchée aussi.
- `nom` et `detail` : langue de `langue_du_tournoi`, `langue_du_circuit`, `langue_article`. `detail` : date
  (`date_format` sous `translation.override`) et `lieu_affiche` ; jeu et saison ; catégorie (libellés FR et EN ici) et
  date. Images : tournoi, aucune, photo d'article.

- [ ] **Étape 1** : tests : terme anglais trouvé depuis la page française et l'inverse ; article à moitié traduit
  introuvable par son titre anglais ; brouillon, retiré, publication future, circuit non publié absents ; tournoi en
  brouillon d'une étape : ni son nom ni son lieu ne trouvent le circuit ; tournoi annulé présent.
  `test_moteur_requetes` : les neuf types présents, **même nombre de requêtes** avec 1 puis 25 fiches par type (et
  dans un onglet) ; un nombre exact figé pour « Tout » ; `test_neuf_sources` (types et ordre).
- [ ] **Étape 2** : implémenter. Commit `feat(recherche): cherche les tournois, les circuits et les actualités`.

### Tâche 5 : proposition d'orthographe

**Fichiers :** modifier `recherche/moteur.py` ; créer `recherche/tests/test_moteur_proposition.py`.

`proposer` : clé de 4 caractères au moins. Par source, au plus 5 noms tirés des champs **principaux** de `publiables()`,
restrictions comprises, au seuil `SEUIL_PROPOSITION` (0,2) ; candidats = leurs mots et leur forme entière, sans accent
ni majuscule ; le meilleur `similarity(candidat, terme)` (puis alphabet) différent du terme ; rendu seulement si la
recherche de ce candidat a un total non nul, sinon `None`.

- [ ] **Étape 1** : tests : terme sans résultat mais proche (« tkekn ») → `tekken` ; « qzxwv » → `None` ; terme court →
  `None` ; `test_jamais_d_une_fiche_cachee` paramétré (joueur retenu, nom d'un réduit, lieu dépublié, tournoi brouillon,
  article retiré : la seule fiche proche est cachée → `None`) ; la proposition donne des résultats ; requêtes
  constantes. Avec « tekan » : soit `chercher` trouve « Tekken 8 », soit `proposer` rend `tekken` ; figer le cas obtenu
  avec `SEUIL` (attendu : trouvé) et l'écrire dans le rapport pour le lot 4.
- [ ] **Étape 2** : implémenter. Commit `feat(recherche): propose une orthographe d'après les fiches publiques`.

### Tâche 6 : démonstration

**Fichiers :** modifier `joueurs/demo.py`, `joueurs/tests/test_demo.py`.

Ajouter le seul « Kpakpatou », **masqué** (nom inventé, sans photo ni team), voisin du public « Kpakpato ». Les
homonymes existent déjà (`Akpovi` et `Coffi_FC`) : aucun compte affiché ne change.

- [ ] **Étape 1** : `test_demo` : comptes augmentés d'un (joueurs, liens, noms) ;
  `test_recherche_sur_la_demonstration` (dans `joueurs/tests/test_recherche.py`, après `donnees_demo`) : « kpa »,
  « cotonou », « zangbeto », « tekan », un tag, un nom de famille, un terme anglais (« fighters night ») : premier
  résultat attendu ; « kpakpatou » ne rend que « Kpakpato ».
- [ ] **Étape 2** : implémenter ; `make test-cible T=apps/api` : tout échec hors lot est signalé.
  Commit `feat(joueurs): ajoute à la démonstration un voisin non affichable`.

### Tâche 7 : index et volume

**Fichiers :** créer une migration `NNNN_recherche.py` dans `joueurs`, `teams`, `tournois`, `actualites` (dépend de
`recherche.0001_socle`), `recherche/tests/test_volume.py`.

`RunSQL` réversible, index `GIN … gin_trgm_ops` sur `recherche_cle(x)` et `recherche_mots(x)` pour `pseudo`,
« prénom ‖ ' ' ‖ nom », `nom_fr`, `nom_en`, nom et tag de team, titres. Rien pour les autres types (peu de lignes).

- [ ] **Étape 1** : `test_index_employes` : sous `SET LOCAL enable_seqscan = off`, le plan (`explain()`) de la sélection
  des joueurs et des tournois nomme les index (déterministe).
  `test_volume` : `bulk_create` de 20 000 joueurs (dont mineurs et suspendus) et 2 000 tournois, `ANALYZE`, un seul test ;
  termes : commun à tous les joueurs (pire cas), rare, avec faute, sans résultat avec proposition, onglet page 50.
  Médiane de 5 appels, **plafond 1 s** (garde-fou insensible à la machine) ; le message d'échec donne les mesures.
- [ ] **Étape 2** : implémenter. Mesurer contre les 300 ms du § 7 : plafond mis à 0 une fois, lire les médianes, le
  rétablir, les écrire dans le rapport. Au-delà de 300 ms : réduire le travail par ligne (`translate` au lieu de
  l'expression régulière), sinon le signaler ; ne pas relever le plafond.
  `make migrations-check`. Commit `perf(recherche): indexe les noms cherchés`.

### Tâche 8 : vérification du lot

**Fichiers :** aucun nouveau.

- [ ] `make lint`, `make typecheck`, `make test-cible T=apps/api`, `make coverage-diff BASE=feature/recherche` (100 %).
- [ ] `make check-generated` et `make migrations-check`. e2e : sans objet.
- [ ] `make devteam-perimetre LOT=1-moteur PLAN=docs/superpowers/plans/recherche/1-moteur.md BASE=origin/feature/recherche` :
  « Périmètre OK ».
- [ ] Rapport : `Statut`, commits, médianes, seuils retenus, sort de « tekan » ; pour la mission 8 : droit de créer
  `pg_trgm`, et aucun journal des instructions SQL (`log_min_duration_statement`), le terme y figurerait.
