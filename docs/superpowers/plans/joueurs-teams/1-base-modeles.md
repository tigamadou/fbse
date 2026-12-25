# Joueurs et teams, socle des données — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : le joueur est enrichi (masqué, département, jeux ordonnés, gamertags, « depuis ») ; l'app `teams` porte
les teams et les passages ; des services sont la seule porte d'écriture ; `affichables()` et la règle des mineurs
retiennent aussi un joueur masqué ; les liens courts `j` et `e` existent ; la démonstration suit le § 14.

**Architecture** : `apps/joueurs` (modèle, `services.py`, `lecture.py`, `liens.py`, `demo.py`) et `apps/teams` (mêmes
fichiers sauf `lecture.py`), découvertes par leur `apps.py`. La condition « retenu » reste écrite une seule fois, dans
`apps/selections/mineurs.py`. La base tient les invariants des passages (unicité du capitaine, exclusion des
chevauchements). **Aucune route, aucun fichier généré.**

**Stack** : Django 6.1, PostgreSQL 18 (`btree_gist`), pytest.

**Spec** : `docs/superpowers/specs/2026-12-25-3b-joueurs-teams.md` (§ 5, 6, 10, 14, 15 et § 18 « Organisation du
travail » ; elle fait autorité). Plan de la mission `joueurs-teams`, lot `1-base-modeles` sur 7.

## Exécution

- **Mission** : `joueurs-teams` · **Issue** : à créer
- **Branche** : `feature/joueurs-teams-1-base-modeles` · **Base** : `feature/joueurs-teams` · **Profil** : api
- **Dépendances** : aucune.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne, Conventional
  Commits en français, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon, aucun commit
  sans demande explicite. Jamais de commit sur `develop`, `main` ou `feature/joueurs-teams`, jamais de `--force`,
  jamais de `--no-verify`.

## Avancement

Statut : 🟡 en cours · Prochaine tâche : 7

- [x] **Tâche 1** Joueur enrichi et son service · `feature/joueurs-teams-1-base-modeles`
- [x] **Tâche 2** Joueur masqué dans la règle et `affichables()`
- [x] **Tâche 3** Lien court « j » et joueurs déjà en base
- [x] **Tâche 4** App `teams` : modèles et contraintes de la base
- [x] **Tâche 5** Services des teams et des passages, lien court « e »
- [x] **Tâche 6** Démonstration
- [ ] **Tâche 7** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours
de tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la prochaine
étape.

## Fichiers du lot (exclusifs)

- `apps/api/apps/joueurs/**`
- `apps/api/apps/teams/**` [nouveau]
- `apps/api/apps/selections/**`
- `docs/superpowers/plans/joueurs-teams/1-base-modeles.md` (ce plan : Avancement)

## Fichiers en lecture seule

- `apps/api/apps/liens/**` (`services.py` : `creer_lien`, `tirer_code`, `FORME_CODE`, `CodeDejaPris` ; `contrat.py`)
- `apps/api/apps/jeux/**` (`Jeu`, `demo.charger`, `tests/fabriques.creer_jeu`)
- `apps/api/apps/federation/models.py` (`Departement`)
- `apps/api/apps/associations/**` (`Association`, `demo.charger`)
- `apps/api/apps/actualites/blocs.py` (`verifier_sans_balise`, `ArticleRefuse`), `apps/api/apps/images/**`
- `apps/api/apps/{accueil,chiffres,noyau,legal,textes}/**`, `apps/api/config/**`, `apps/api/conftest.py`,
  `apps/api/pyproject.toml`, `apps/api/openapi.yaml`
- `apps/web/**`, `docs/superpowers/specs/**`, `compose*.yml`, `Makefile`, `make/**`, `scripts/**`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue** (jamais de modification de ces fichiers depuis ce
lot).

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM ; données créées par les services ou les
  fabriques. Ne jamais modifier le code de production pour faire passer un test (le signaler). 100 % du code modifié
  couvert. Ni `retry` ni attente fixe. Commandes par `make` (et `git`).
- `pytest` tourne avec `filterwarnings = error` ; `mypy` est strict ; `ruff` sélectionne les règles `S`.
- Aucune liste centrale : apps, liens et démonstration sont découverts. Pas d'admin Django. Aucune dépendance ajoutée
  (`django.contrib.postgres` est déjà installé).
- Écritures par les services seulement (la migration de données est la seule exception).
- Aucun nom civil, aucune date de naissance, aucun chiffre de résultat, aucune donnée réelle (dépôt public).
- Les migrations sont **écrites à la main** (aucune cible `make` pour `makemigrations`), puis contrôlées par
  `make migrations-check`.
- Un test existant adapté doit prouver au moins autant qu'avant.
- Tout refus d'un service est l'exception de ce service, message préfixé du champ (`"champ : motif"`), rien d'écrit.

## Points de revue

1. **Étanchéité** (§ 5) : la condition « retenu » n'est écrite que dans `mineurs.py` ; un joueur masqué est traité comme
   un mineur partout ; aucun import circulaire.
2. **Liens** (§ 10, arbitrages) : masqué, mineur, inconnu et absent donnent exactement la même réponse 404, jamais 410 ;
   un seul lien par fiche, créé avec elle ou par la migration.
3. **Invariants** (§ 6) : capitaine et chevauchement tenus par la base, même sans le service ; adresses figées.
4. **Refus** : objet périmé ou supprimé jamais recréé ; écritures simultanées converties en refus du service.
5. **Démonstration** (§ 14) : noms au mot près, Cotonou Titans « 8 membres, dont 1 non affiché », relançable.
6. Pas d'interface, pas de route, pas de fichier généré.

---

### Tâche 1 : joueur enrichi et son service

**Fichiers :**
- Créer : `apps/api/apps/joueurs/migrations/0002_fiche.py`
- Modifier : `apps/api/apps/joueurs/{models,services,demo}.py`, `apps/api/apps/selections/tests/test_lecture_coherente.py`
- Test : `apps/api/apps/joueurs/tests/{test_modele,test_services,test_verrous,test_objets_supprimes}.py`, créer
  `apps/api/apps/joueurs/tests/concurrence.py`

**Interfaces :**
- Consomme : `jeux.Jeu`, `federation.models.Departement`.
- Produit (consommé par le lot 2) :

```python
# models.py, ajoutés à Joueur
masque      = BooleanField("masqué", default=False)                     # interne, jamais publié
departement = CharField("département", max_length=10, choices=Departement, blank=True)
gamertags   = JSONField("gamertags", default=list, blank=True)          # [{"plateforme": str, "identifiant": str}]
depuis      = DateField("dans la base depuis", default=timezone.localdate)
# contraintes : joueurs_departement_connu (""  ou Departement.values), joueurs_gamertags_liste (jsonb_typeof = 'array')

class JeuDuJoueur(models.Model):            # la liste ordonnée des jeux
    joueur = FK(Joueur, CASCADE, related_name="jeux")
    jeu    = FK("jeux.Jeu", PROTECT, related_name="listes_joueurs")
    ordre  = PositiveSmallIntegerField()
    # Meta : ordering ["ordre", "pk"] ; unicité (joueur, jeu) « joueurs_jeu_une_fois »

# services.py
GAMERTAGS_MAX, PLATEFORME_MAX, IDENTIFIANT_MAX = 6, 30, 40

@dataclass(frozen=True, kw_only=True)
class DonneesJoueur:
    pseudo: str
    mineur: bool                 # sans défaut : l'appelant décide
    masque: bool                 # sans défaut : une réécriture ne démasque personne par oubli
    image: Image | None = None
    departement: str = ""
    jeux: Sequence[Jeu] = ()
    gamertags: Sequence[object] = ()
    depuis: date | None = None   # None : aujourd'hui à la création, inchangée ensuite

def enregistrer_joueur(donnees: DonneesJoueur, joueur: Joueur | None = None) -> Joueur: ...
def contrainte(erreur: IntegrityError) -> str: ...   # nom de la contrainte violée (diagnostic psycopg)
```

`joueur.jeux.all()` rend les `JeuDuJoueur` dans l'ordre saisi (`.jeu` sur chacun) ; il n'y a **pas** de
`ManyToManyField`, dont l'ordre serait celui du catalogue.

Règles : un joueur existant est relu sous `select_for_update()` par `refresh_from_db(from_queryset=…)`, `DoesNotExist`
devenant `JoueurRefuse("joueur : n'existe plus")` sans toucher l'objet ; la liste des jeux est remplacée dans la même
transaction. La collision d'adresse entre deux créations (`joueurs_joueur_slug_key`, `save` sous `atomic()` imbriqué)
devient `JoueurRefuse("pseudo : adresse prise au même instant, recommencer")`.

`tests/concurrence.py` (importé aussi par `teams`) :

```python
@contextmanager
def tenue(objet: models.Model) -> Iterator[None]: ...   # comme apps/jeux/tests/test_verrous.py : FOR KEY SHARE, lock_timeout 500ms
@contextmanager
def avant_insertion(table: str, ecriture: Callable[[], None]) -> Iterator[None]: ...
    # valide `ecriture` depuis un autre fil juste avant le premier INSERT INTO "<table>"
    # (même procédé que selections/tests/test_lecture_coherente.py) et vérifie qu'il a eu lieu
```

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - `test_modele` : champs concrets exactement `{"id","pseudo","slug","image","mineur","masque","departement",
    "gamertags","depuis"}` ; défauts `masque False`, `departement ""`, `gamertags []`, `depuis == localdate()` ;
    `departement="paris"` et `gamertags={}` refusés par la base (noms des contraintes) ; même jeu deux fois refusé
    (`joueurs_jeu_une_fois`) ; `Jeu.delete()` d'un jeu listé lève `ProtectedError`.
  - `test_services` : enregistrement complet relu (`[l.jeu for l in joueur.jeux.all()]` dans l'ordre donné, inverse de
    celui du catalogue ; gamertags coupés de leurs espaces, dans l'ordre) ; réécriture qui inverse les jeux ; liste vide ;
    jeu désactivé accepté ; `depuis=None` garde la date d'un joueur daté d'un mois passé ; le changement de pseudo garde
    le slug (test existant).
  - Refus paramétrés, aucune ligne écrite : `departement="paris"` ; même jeu deux fois (« jeux ») ; 7 gamertags ;
    gamertag non dict, clé en trop, clé manquante, valeur non `str`, plateforme ou identifiant vide, 31 et 41
    caractères, `<b>`, `\n` (« gamertags ») ; `depuis` demain (« depuis »).
  - `test_services` (`transaction=True`) : avec `avant_insertion("joueurs_joueur", …)` créant un « Sika » concurrent →
    `JoueurRefuse(match="adresse prise")`, un seul joueur.
  - `test_objets_supprimes` et `test_verrous` : ajouter `masque=False` ; mêmes assertions. `test_lecture_coherente` :
    `DonneesJoueur(pseudo="Cachette", mineur=True, masque=False)`.
- [ ] **Étape 2** : modèle, migration (`("joueurs","0001_initial")`, `("jeux","0001_initial")`), service ;
  `demo.py` passe `masque=False`.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/joueurs apps/api/apps/selections"`, `make migrations-check` ;
  cocher ; commit `feat(joueurs): enrichit le joueur et son service`.

---

### Tâche 2 : joueur masqué dans la règle et `affichables()`

**Fichiers :**
- Créer : `apps/api/apps/joueurs/lecture.py`, `apps/api/apps/joueurs/tests/test_lecture.py`
- Modifier : `apps/api/apps/selections/mineurs.py`, `apps/api/apps/selections/README.md`
- Test : `apps/api/apps/selections/tests/{test_mineurs,test_etancheite}.py`

**Interfaces :**
- Produit :

```python
# selections/mineurs.py : seul endroit qui décide
class RegleMineurs:
    @staticmethod
    def retenus() -> QuerySet[Joueur]: ...   # mineur=True | masque=True | inscrit dans une sélection Jeunes ; paresseux
    # charger() matérialise retenus() en une requête ; le reste est inchangé

# joueurs/lecture.py
def affichables() -> QuerySet[Joueur]:
    """Joueurs publiables ; employé par toute lecture publique."""
    return Joueur.objects.exclude(pk__in=RegleMineurs.retenus().values("pk"))
```

La sous-requête fait juger la règle dans la même instruction SQL que la lecture. Imports : `joueurs.lecture` →
`selections.mineurs` → `joueurs.models` ; `mineurs` n'importe jamais `joueurs.lecture` ni `joueurs.services`.

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - `test_mineurs` : ajouter `creer_joueur(masque=True)` (id « masque ») à `test_est_retenu` ; ligne d'un masqué égale à
    `LignePublique(pseudo, statut, False, None, None, None)` ; photo d'équipe retenue avec un masqué parmi des adultes ;
    résultat d'un masqué sans nom ; « une seule requête » inchangé.
  - `test_etancheite` : troisième retenu `creer_joueur(pseudo="Retiree", slug="adresse-secrete-3", masque=True,
    image=…)` dans une équipe `open` (code `cc3`) ; 3 pseudos, 6 images ; adresses `selections/equipe-cc3`,
    `etats/selections/equipe-cc3`, `liens/s/cc3` ajoutées.
  - `joueurs/tests/test_lecture` : `affichables()` ne rend que l'adulte non masqué, face à : marqué mineur, âge inconnu
    (créé sans préciser `mineur`), masqué, adulte inscrit en Jeunes publiée, brouillon et retirée ; un joueur en deux
    sélections Jeunes ne crée pas de doublon ; un joueur démasqué revient avec le même `slug`, puis disparaît à la
    lecture suivante s'il est remasqué ; `list(affichables())` fait **une** requête.
- [ ] **Étape 2** : implémenter ; docstring de `RegleMineurs` et section « Règle des mineurs » du README : un joueur
  masqué est traité comme un mineur, `affichables()` s'en sert.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/joueurs apps/api/apps/selections"` ; cocher ; commit
  `feat(joueurs): retient aussi un joueur masqué et liste les joueurs affichables`.

---

### Tâche 3 : lien court « j » et joueurs déjà en base

**Fichiers :**
- Créer : `apps/api/apps/joueurs/liens.py`, `apps/api/apps/joueurs/migrations/0003_liens_courts.py`,
  `apps/api/apps/joueurs/tests/{test_liens,test_migration}.py`
- Modifier : `apps/api/apps/joueurs/services.py`

**Interfaces :**
- Consomme : `affichables()`, `creer_lien`, `tirer_code`, `FORME_CODE`, `CodeDejaPris`.
- Produit :

```python
# joueurs/liens.py (seul `contrat` et `liens.services` importés au niveau du module)
PREFIXE = "j"
def code_souhaite(valeur: str) -> str | None: ...   # forme vérifiée AVANT la mise en minuscules (FORME_CODE)
def trouver(cible: str) -> Contenu | Indisponible: ...

# joueurs/services.py
def creer_lien_court(prefixe: str, cible: str, souhaite: str | None) -> None: ...   # `souhaite`, sinon au hasard
```

`enregistrer_joueur` appelle `creer_lien_court(PREFIXE, str(joueur.pk), code_souhaite(joueur.slug))` à la **création**
seulement, dans sa transaction (y compris pour un joueur retenu).

`trouver` : cible non `[0-9]{1,18}`, joueur absent ou hors `affichables()` → `Indisponible.NON_PUBLIE` (jamais
`SUPPRIME`) ; sinon `Contenu(page=f"/joueurs/{slug}", fr=Texte(titre=pseudo, surtitre="Profil joueur · Littoral"),
en=Texte(titre=pseudo, surtitre="Player profile · Littoral"))` : le nom du département du joueur ; sans département,
« Profil joueur » / « Player profile », sans « · ».

Migration `0003_liens_courts` : dépendances `("joueurs","0002_fiche")`, `("liens","0002_permanence")` ; modèles
historiques seulement ; `RunPython(creer, noop)`. Pour chaque joueur par `pk` sans lien `j` : code souhaité depuis le
slug s'il est libre, sinon `tirer_code()` jusqu'à un code libre (même forme que `jeux/0003_ouvrir_les_jeux_actifs`).

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - `test_liens`, par les routes existantes : `enregistrer_joueur` d'un « Kpakpato » majeur →
    `GET /api/v1/liens/j/kpakpato/aller` 302 vers `/joueurs/kpakpato` ; titre et sur-titre fr et en, avec puis sans département ; aucune image dans
    la réponse.
  - Une seule réponse 404 (statut et corps égaux, routes `…/aller` et `liens/j/<code>?langue=en`) pour : code inconnu,
    mineur, âge inconnu, masqué, inscrit en Jeunes, joueur supprimé ; `trouver` rend `NON_PUBLIE` pour `"x"`, `"²"`,
    `"-1"`, `"9" * 30`, `"999999999"`.
  - Redevenu affichable : même code, 302.
  - Code : slug `coffi_fc` (tiret bas), slug d'un caractère (`z`), slug de 17 caractères → code de 4 caractères pris
    dans `liens.services.ALPHABET` ; `j/sika` déjà pris par une autre cible (`creer_lien`) → tiré au sort ;
    `code_souhaite("KO")` et `code_souhaite("\u212aO") is None` ; une réécriture du joueur ne crée pas de second lien.
  - `test_migration` (`transaction=True`, modèle `jeux/tests/test_migration.py`) : de `0001_initial` à
    `0003_liens_courts`, joueurs `kpakpato`, `coffi_fc`, `sika` (code `sika` pris par la cible `"0"`), `agbo` (déjà un
    lien `j/ancien`) ; après : un lien `j` par joueur, `kpakpato` garde son slug pour code, `agbo` garde `ancien`, les
    deux autres ont un code de 4 caractères ; `masque False` sur tous ; remettre la base aux feuilles en `finally`.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/joueurs apps/api/apps/selections apps/api/apps/liens"`,
  `make migrations-check` ; cocher ; commit `feat(joueurs): donne un lien court à chaque joueur`.

---

### Tâche 4 : app `teams`, modèles et contraintes de la base

**Fichiers :**
- Créer : `apps/api/apps/teams/{__init__,apps,models}.py`, `teams/migrations/{__init__,0001_initial}.py`,
  `teams/tests/{__init__,fabriques,test_modele}.py`

**Interfaces :**
- Produit (`TeamsConfig`, `name = "apps.teams"`, `verbose_name = "Teams"`) :

```python
FORME_TAG = r"^[A-Z0-9]{2,5}$"

class Team(models.Model):
    nom = CharField(max_length=60);  tag = CharField(max_length=5);  slug = SlugField(max_length=80, unique=True)
    ville = CharField(max_length=60);  departement = CharField(max_length=10, choices=Departement)
    creation = DateField(null=True, blank=True)                                  # premier du mois
    association = FK("associations.Association", PROTECT, null=True, blank=True, related_name="teams")
    logo = FK("images.Image", PROTECT, null=True, blank=True, related_name="+")
    # ordering ["nom", "slug"] ; __str__ : nom
    # contraintes : teams_nom_rempli, teams_slug_rempli, teams_ville_remplie, teams_departement_connu,
    #   teams_tag_forme (tag__regex=FORME_TAG), teams_tag_unique (unicité de tag), teams_creation_au_mois

class JeuDeLaTeam(models.Model):
    team = FK(Team, CASCADE, related_name="jeux"); jeu = FK("jeux.Jeu", PROTECT, related_name="listes_teams")
    ordre = PositiveSmallIntegerField()     # ordering ["ordre", "pk"] ; unicité « teams_jeu_une_fois »

class Passage(models.Model):
    class Role(models.TextChoices): JOUEUR = "joueur"; MANAGER = "manager"; ENTRAINEUR = "entraineur"
    team = FK(Team, PROTECT, related_name="passages")
    joueur = FK("joueurs.Joueur", PROTECT, related_name="passages")
    role = CharField(max_length=10, choices=Role)
    jeu = FK("jeux.Jeu", PROTECT, null=True, blank=True, related_name="+")
    capitaine = BooleanField(default=False)
    entree = DateField();  sortie = DateField(null=True, blank=True)             # None : actuel
```

Libellés : Manager, Entraîneur, Joueur. Contraintes de `Passage` : `teams_role_connu` ; `teams_joueur_avec_jeu` (rôle
« joueur » ⇒ `jeu` non nul) ; `teams_capitaine_joueur` ; `teams_entree_au_mois` et `teams_sortie_au_mois`
(`__day=1`, sortie nulle admise) ; `teams_sortie_apres_entree` ; `teams_un_capitaine`
(`UniqueConstraint(["team","jeu"], condition=Q(capitaine=True, sortie__isnull=True))`). « Pas de date future » reste au
service.

`0001_initial` : dépendances `joueurs 0002_fiche`, `jeux 0001_initial`, `associations 0001_initial`,
`images 0001_initial`. Après les modèles : `BtreeGistExtension()`, puis `RunSQL` avec son inverse
(`DROP CONSTRAINT`) :

```sql
ALTER TABLE teams_passage ADD CONSTRAINT teams_passages_sans_chevauchement EXCLUDE USING gist (
  joueur_id WITH =, team_id WITH =, role WITH =, (COALESCE(jeu_id, 0)) WITH =,
  (tsrange(entree::timestamp, sortie::timestamp, CASE WHEN sortie = entree THEN '[]' ELSE '()' END)) WITH &&
);
```

Sens : deux passages se chevauchent si chacun commence avant la fin de l'autre (strictement ; sans sortie, pas de fin).
Le mois de sortie peut donc être celui du retour, et un passage d'un seul mois placé **à l'intérieur** d'un autre est
quand même refusé (d'où le point `[entree, entree]` au lieu d'un intervalle vide).

Fabriques (aucun lien court) :

```python
def creer_team(jeux: Sequence[Jeu] = (), **champs: object) -> Team: ...
    # n : nom « Team n », slug « team-n », tag « Tn » ; ville « Cotonou » ; departement « littoral »
def creer_passage(team: Team | None = None, joueur: Joueur | None = None, **champs: object) -> Passage: ...
    # role « manager », entree 2025-01-01
```

- [ ] **Étape 1** : écrire `test_modele`, le voir échouer. Chaque refus sous `transaction.atomic()`,
  `IntegrityError` avec le **nom de la contrainte** :
  - tags `"A"`, `"ctn"`, `"ÉTÉ"`, `"AB-C"` (forme), `"ABCDEF"` (longueur, `DataError`), tag en double ; département
    vide ; nom et ville vides ; `creation` un 2 du mois ; même jeu deux fois.
  - Passage : rôle inconnu ; joueur sans jeu ; capitaine manager ; `entree` ou `sortie` un 2 du mois ; sortie avant
    entrée (`teams_sortie_apres_entree`).
  - Capitaine : deux actuels même team et jeu refusés ; acceptés si l'un est sorti, si le jeu diffère, si la team
    diffère.
  - Chevauchement (même joueur, team, rôle, jeu), paramétré sur des couples `(entree, sortie)` en mois : refusés
    `(1,∞)+(3,∞)`, `(1,6)+(5,∞)`, `(1,∞)+(3,3)`, `(3,3)+(3,3)`, et deux managers sans jeu `(1,∞)+(2,4)` ; acceptés
    `(1,3)+(3,∞)`, `(3,3)+(3,∞)`, `(1,3)+(3,3)`, `(1,2)+(4,∞)` ; acceptés aussi en se chevauchant : autre jeu, autre
    rôle, autre team, autre joueur.
  - Suppression : `team.delete()` et `joueur.delete()` avec un passage lèvent `ProtectedError` ; une team sans passage se
    supprime ; `association.delete()` et `jeu.delete()` employés lèvent `ProtectedError`.
  - `[l.jeu for l in team.jeux.all()]` suit `ordre`.
- [ ] **Étape 2** : app, modèles, migration, fabriques.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/teams apps/api/apps/joueurs"` (la migration de retour des joueurs
  traverse `teams`), `make migrations-check` ; cocher ; commit
  `feat(teams): ajoute les teams et les passages et leurs contraintes`.

---

### Tâche 5 : services des teams et des passages, lien court « e »

**Fichiers :**
- Créer : `apps/api/apps/teams/{services,liens}.py`,
  `teams/tests/{test_services,test_passages,test_liens,test_verrous}.py`

**Interfaces :**
- Consomme : `contrainte`, `creer_lien_court` (`joueurs.services`), `code_souhaite` (`joueurs.liens`),
  `tests/concurrence.py`, `JeuDuJoueur`.
- Produit (consommé par le lot 2 et la spec 6b) :

```python
class TeamRefusee(Exception): ...
class PassageRefuse(Exception): ...

@dataclass(frozen=True, kw_only=True)
class DonneesTeam:
    nom: str; tag: str; ville: str; departement: str
    jeux: Sequence[Jeu] = (); creation: date | None = None
    association: Association | None = None; logo: Image | None = None

@dataclass(frozen=True, kw_only=True)
class DonneesPassage:
    team: Team; joueur: Joueur; role: str; entree: date
    sortie: date | None = None; jeu: Jeu | None = None; capitaine: bool = False

def enregistrer_team(donnees: DonneesTeam, team: Team | None = None) -> Team: ...
def enregistrer_passage(donnees: DonneesPassage, passage: Passage | None = None) -> Passage: ...
def supprimer_passage(passage: Passage) -> None: ...

# liens.py
PREFIXE = "e"
def trouver(cible: str) -> Contenu | Indisponible: ...   # absente ou illisible : NON_PUBLIE ;
    # sinon page /teams/<slug>, titre = nom, surtitre « Team » en fr et en
```

Règles de `enregistrer_team` (`@transaction.atomic`) :
1. `nom` (60), `ville` (60) obligatoires, coupés de leurs espaces, sans balise ni caractère de contrôle.
2. `tag` : `[A-Za-z0-9]{2,5}` vérifié **avant** la mise en capitales, puis mis en capitales.
3. `departement` obligatoire et connu ; jeux sans doublon ; `creation` ramenée au premier du mois, jamais après le mois
   courant.
4. Team existante : relue sous verrou (`refresh_from_db(from_queryset=…select_for_update())`, sinon « team : n'existe
   plus ») ; le slug ne change pas. Refus « jeux : un passage actuel emploie un jeu retiré de la liste » ; les passages
   terminés n'empêchent rien.
5. Nouvelle team : slug `slugify(nom) or "team"`, puis `-2`, `-3`… ; lien
   `creer_lien_court(PREFIXE, str(team.pk), code_souhaite(team.tag))`, dans la transaction.
6. Unicités, `save` sous `atomic()` imbriqué : `teams_tag_unique` → « tag : déjà pris par une autre team » ;
   `teams_team_slug_key` → « nom : adresse prise au même instant, recommencer ».

Règles de `enregistrer_passage` (`@transaction.atomic`) :
1. `role` connu ; « jeu : obligatoire pour un joueur » ; « capitaine : réservé à un joueur ».
2. `entree` et `sortie` ramenées au premier du mois ; aucune après le mois courant (champ nommé) ; « sortie : avant
   l'entrée ».
3. Verrous, toujours dans cet ordre : team, joueur, puis passage existant ; chacun disparu → « team », « joueur » ou
   « passage : n'existe plus » (y compris après `.delete()` sur l'objet).
4. Passage actuel avec un jeu absent de la liste **en base** de la team → « jeu : la team ne joue pas à ce jeu ».
5. Écriture sous `atomic()` imbriqué : `teams_un_capitaine` → « capitaine : cette team a déjà un capitaine actuel pour ce
   jeu » ; `teams_passages_sans_chevauchement` → « entree : chevauche un autre passage de ce joueur au même rôle et au
   même jeu ».
6. Le jeu du passage (actuel ou terminé) est ajouté en fin de liste du joueur s'il y manque.

`supprimer_passage` : suppression par la clé ; rien de supprimé → `PassageRefuse("passage : n'existe plus")`. La liste
des jeux du joueur ne change pas.

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - `test_services` : enregistrement complet relu (tag `"ctn"` → `"CTN"`, jeux ordonnés, création au 1er) ; refus
    paramétrés des règles 1 à 3, rien d'écrit (tags `"A"`, `"ABCDEF"`, `"É1"`, `"\u212aO"`) ; tag en double, quelle que
    soit la casse ; deux « Les Aigles » → `les-aigles`, `les-aigles-2` ; renommer garde slug et lien ; jeu retiré refusé
    avec passage actuel (joueur et manager à jeu), permis avec passage terminé, qui garde son jeu ; team supprimée
    ailleurs ou par `.delete()` → « n'existe plus », non recréée ; objet périmé dont le slug a été changé en mémoire :
    slug de la base conservé ; `transaction=True` avec `avant_insertion("teams_team", …)` : slug concurrent →
    « adresse prise ».
  - `test_passages` : chaque règle 1, 2, 4 et 5 ; mois courant accepté, mois suivant refusé (entrée, sortie, création) ;
    départ et retour le même mois ; départ posé sur un passage existant (mise à jour, pas de doublon) ; capitaine
    repris après la sortie du précédent ; deux teams pour un joueur ; deux rôles ; manager sans jeu ; jeu ajouté en fin
    de liste du joueur, une seule fois ; passage terminé avec un jeu hors de la liste de la team accepté ; objets
    périmés (passage, team, joueur supprimés) ; `supprimer_passage` une puis deux fois.
  - `test_liens` : `GET /api/v1/liens/e/ctn/aller` 302 vers `/teams/…` ; tag pris par un autre lien → code tiré ; tag
    changé : ancien code toujours 302, pas de second lien ; team supprimée et cible illisible → 404, jamais 410.
  - `test_verrous` (`transaction=True`, `tenue`) : `enregistrer_team` existante attend la team ; `enregistrer_passage`
    attend la team, le joueur, puis le passage (un cas par ligne tenue) ; `OperationalError(match="lock timeout")`,
    rien d'écrit.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/teams apps/api/apps/joueurs apps/api/apps/liens"` ; cocher ;
  commit `feat(teams): ajoute les services des teams et des passages et leur lien court`.

---

### Tâche 6 : démonstration

**Fichiers :**
- Créer : `apps/api/apps/teams/demo.py`, `teams/tests/test_demo.py`
- Modifier : `apps/api/apps/joueurs/demo.py`, `joueurs/tests/test_demo.py`

**Interfaces :**
- Consomme : services des tâches 1 et 5 ; `jeux.demo.charger`, `associations.demo.charger`.
- Produit : `joueurs.demo.charger()` (appelle `jeux.demo.charger()`), `teams.demo.charger()` (appelle les démonstrations
  des jeux, des associations et des joueurs). `selections.demo` ne change pas. Avec `donnees_demo`, l'ordre
  alphabétique donne `jeux`, `joueurs`, …, `selections`, `teams`.

**Joueurs** : les 25 existants, puis 16, soit **41**. Ajouts de la maquette : `Agossou, Azonhiho, Bossou, Codjo,
Dah_Fist, Gandaho, Gbèto, Kéké, LuluCR, RoiDuDahomey, Tchokpon` ; manager : `Nonvidé` ; cas limites fictifs :
`Sans_Age` (`mineur=True`, âge inconnu), `Masque_Demo` (majeur, masqué), `Double_Jeu`, `Retour_Demo`.
`MINEURS = {"Dossou_FC","Mini_Striker","Kiki229","Lys","Sans_Age"}` ; photos inchangées ; aucun nouveau fichier.
Chacun est retrouvé par `slugify(pseudo)`.

Départements : Zou : Agossou, RoiDuDahomey · Atlantique : Ayaba, Codjo, LuluCR, Tchokpon · Donga : Azonhiho ·
Collines : Bossou, Dah_Fist, Gandaho · Littoral : Dossou_FC, Hadoken229, Kéké, Kpakpato, Maxi10 · Couffo : Fifamè ·
Borgou : Gbèto, Double_Jeu · Mono : Mawuena · Ouémé : Sèna, Zangbéto, Retour_Demo · les autres : aucun.

Jeux, **liste complète** (les passages n'y ajoutent rien), dans cet ordre :

| jeux | joueurs |
|---|---|
| tekken-8 | Agossou, Azonhiho, Dah_Fist, Gbèto, Mawuena, Zangbéto, Yémalin, Retour_Demo |
| tekken-8, street-fighter-6 | Ayaba, Kpakpato |
| street-fighter-6, tekken-8 | Hadoken229, Sèna |
| street-fighter-6, clash-royale | Fifamè |
| street-fighter-6 | Sika |
| ea-fc-27 | Codjo, Dossou_FC, Maxi10, Akpovi, Coffi_FC, Sans_Age |
| ea-fc-27, tekken-8 | Kéké |
| tekken-8, ea-fc-27 | Tchokpon |
| efootball | Bossou, Gandaho, Koffi_eF |
| clash-royale | LuluCR, RoiDuDahomey, Agbo, Reine_CR, Ablawa, Lys |
| mlbb | Lokossa, Tundé, Nado, Gbèmi, Ras_B, Masque_Demo |
| mlbb, tekken-8 | Double_Jeu |
| aucun | Mini_Striker, Kiki229, Nonvidé |

Kpakpato seul : `depuis=date(2025, 3, 1)`, gamertags `("PlayStation","Kpakpato_229")`, `("Steam","kpakpato")`,
`("Tekken ID","4fQ2-Xk9m")`.

**Teams** (13, retrouvées par tag ; sans logo) ; `creation` : janvier de l'année ; `association` : CTN seulement,
`cotonou-esports-club` (à la place d'« AS Dragons de l'Ouémé »).

| tag | nom | jeux | ville · département | année |
|---|---|---|---|---|
| CTN | Cotonou Titans | ea-fc-27, tekken-8, street-fighter-6 | Cotonou · littoral | 2025 |
| ATL | Atlantique Lions | mlbb | Abomey-Calavi · atlantique | 2024 |
| PNV | Porto-Novo Vaillants | street-fighter-6, tekken-8 | Porto-Novo · oueme | 2025 |
| BRG | Borgou Eagles | mlbb | Parakou · borgou | 2024 |
| AKP | Akpakpa Fight Club | tekken-8 | Cotonou · littoral | 2024 |
| OUE | Ouémé Kings | mlbb | Porto-Novo · oueme | 2025 |
| OUI | Ouidah Legacy | ea-fc-27 | Ouidah · atlantique | 2025 |
| PKU | Parakou Hawks | tekken-8, clash-royale | Parakou · borgou | 2026 |
| GRL | Girls Level Up | street-fighter-6, clash-royale | Cotonou · littoral | 2025 |
| DSZ | Dassa Zone | efootball | Dassa-Zoumè · collines | 2026 |
| ABM | Abomey Royals | ea-fc-27 | Abomey · zou | 2026 |
| NAT | Natitingou Peaks | clash-royale | Natitingou · atacora | 2026 |
| VIDE | Démo Sans Effectif | (aucun) | Lokossa · mono | (aucune) |

**Passages** (rôle « joueur » sauf mention ; dates `MM.AAAA` ; retrouvés par team, joueur, rôle, jeu, entrée) :
- CTN : Kpakpato tekken-8 **capitaine** 01.2026 ; Sika SF6 02.2026 ; Yémalin tekken-8 09.2025 ; Agbo clash-royale
  04.2025 → 12.2025 ; Akpovi ea-fc-27 06.2025 ; Hadoken229 SF6 03.2025 ; Tchokpon ea-fc-27 01.2025 → 08.2025 ;
  Dossou_FC ea-fc-27 01.2025 ; Maxi10 ea-fc-27 01.2025 ; Nonvidé **manager** 01.2025.
- AKP : Kpakpato tekken-8 capitaine 03.2025 → 12.2025 ; Ayaba tekken-8 01.2025.
- ATL : Lokossa, Tundé mlbb 01.2024. PNV : Sèna SF6 03.2025 ; Retour_Demo tekken-8 01.2025 → 06.2025, puis 06.2025.
- BRG : Nado, Gbèmi, Double_Jeu mlbb 01.2024 ; Double_Jeu **entraineur** mlbb 01.2024.
- OUE : Ras_B, Masque_Demo mlbb 01.2025. OUI : Codjo ea-fc-27 01.2025 ; Tchokpon ea-fc-27 09.2025.
- PKU : Gbèto tekken-8 01.2026 ; Double_Jeu tekken-8 capitaine 01.2026.
- GRL : Fifamè SF6 ; Reine_CR, Ablawa, Lys clash-royale ; tous 01.2025.
- DSZ : Koffi_eF efootball 01.2026. ABM : Coffi_FC, Sans_Age ea-fc-27 01.2026. NAT : Agbo clash-royale 01.2026.

- [ ] **Étape 1** : adapter et écrire les tests, les voir échouer.
  - `joueurs/tests/test_demo` : `charger()` deux fois, état identique (champs, `masque`, jeux ordonnés, liens `j`) ;
    41 joueurs ; mineurs = les cinq ; masqué = `Masque_Demo` seul ; photo de `Dossou_FC` seul ; aucun joueur créé par
    la relance ; fiche de Kpakpato (département, jeux, gamertags, `depuis`) ; `/api/v1/liens/j/kpakpato/aller` 302.
  - `teams/tests/test_demo` : `charger()` deux fois, mêmes teams, passages et liens ; 13 teams, tags exacts ; CTN :
    membres actuels = les huit de la maquette, dont `Dossou_FC` seul hors `affichables()` ; ses 10 passages (dates et
    rôles exacts) ; capitaine actuel Kpakpato ; affiliée `cotonou-esports-club`, seule affiliée ;
    `Association.objects.count() == 6`.
  - Cas limites : `VIDE` sans passage ni jeu ; `Double_Jeu` actuel dans BRG et PKU et deux rôles à BRG ;
    `Retour_Demo` deux passages à PNV, un terminé ; `affichables().count() == 35` et les six absents sont exactement
    `Dossou_FC, Mini_Striker, Kiki229, Lys, Sans_Age, Masque_Demo` (après `selections.demo.charger()`).
  - Après `teams.demo.charger()`, les listes de jeux des joueurs sont celles d'après `joueurs.demo.charger()`.
  - `call_command("donnees_demo")` deux fois : `/api/v1/liens/e/ctn/aller` 302 vers `/teams/cotonou-titans` ;
    listes de jeux inchangées.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/api` (les tests de l'accueil, des actualités, des jeux, des textes, des
  chiffres et des sélections chargent ces démonstrations ; **aucun ne doit changer** : l'accueil et les chiffres de
  démonstration ne bougent qu'au lot 2) ; `make demo` deux fois sur la pile du lot ; cocher ; commit
  `feat(teams): charge la démonstration des joueurs, des teams et des passages`.

---

### Tâche 7 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] Tests du lot et de leurs consommateurs : `make test-cible T=apps/api`.
- [ ] `make coverage-diff BASE=feature/joueurs-teams` : 100 % du code modifié (après les tests, pas en même temps).
- [ ] `make check-generated` (aucun fichier généré ne change) et `make migrations-check`.
- [ ] e2e : sans objet en local pour le profil `api` ; la CI de la PR les joue avec la nouvelle démonstration.
- [ ] Périmètre :
  `make devteam-perimetre LOT=1-base-modeles PLAN=docs/superpowers/plans/joueurs-teams/1-base-modeles.md BASE=origin/feature/joueurs-teams` ;
  attendu : « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée, jamais le plan modifié pour la faire
  disparaître).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
