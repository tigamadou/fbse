# Lieux et communautés, associations (modèle et lecture) — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : une association gagne publication, département, présentation et contact ; les lignes en base sont
conservées ; un service l'écrit ; une lecture sert l'annuaire et la fiche en un nombre constant de requêtes ; une
association non publiée n'est plus citée comme club d'une team.

**Architecture** : tout est dans `apps/associations` (`models.py`, migration, `services.py`, `lecture.py`, `demo.py`)
et `apps/teams` (filtre « club » et fiche). Aucune route, aucun serializer d'association : le lot `6-base-api` les pose
sur les objets rendus par `lecture.py`.

**Stack** : Django 6.1, PostgreSQL 18 (extension `unaccent` déjà posée par `noyau`), pytest.

**Spec** : `docs/superpowers/specs/2026-12-27-3c-lieux-communautes-associations.md` (§ 7, 9, 11, 13 et § 17
« Organisation du travail » ; elle fait autorité). Plan de la mission `lieux-communautes`, lot
`4-associations-modeles` sur 14.

## Exécution

- **Mission** : `lieux-communautes` · **Issue** : à créer
- **Branche** : `feature/lieux-communautes-4-associations-modeles` · **Base** : `feature/lieux-communautes` ·
  **Profil** : api
- **Dépendances** : aucune.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne, Conventional
  Commits en français, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon, aucun commit
  sans demande explicite. Jamais de commit sur `develop`, `main` ou `feature/lieux-communautes`, jamais de `--force`,
  jamais de `--no-verify`.

## Avancement

Statut : 🟡 en cours · Prochaine tâche : 5

- [x] **Tâche 1** Modèle enrichi et migration d'une base remplie · `feature/lieux-communautes-4-associations-modeles`
- [x] **Tâche 2** Service d'écriture
- [x] **Tâche 3** Démonstration complétée
- [x] **Tâche 4** Lecture : annuaire et fiche
- [ ] **Tâche 5** Club d'une team selon la publication
- [ ] **Tâche 6** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours
de tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la prochaine
étape.

## Fichiers du lot (exclusifs)

- `apps/api/apps/associations/**`
- `apps/api/apps/teams/**`
- `docs/superpowers/plans/lieux-communautes/4-associations-modeles.md` (ce plan : Avancement)

## Fichiers en lecture seule

- `apps/api/apps/{accueil,actualites,chiffres,communautes,contact,federation,images,jeux,joueurs,noyau,selections,tournois}/**`
- `apps/api/config/**`, `apps/api/conftest.py`, `apps/api/pyproject.toml`
- `apps/api/openapi.yaml`, `apps/web/**` : **ce lot ne régénère rien** (seuls 1, 5 et 6 le font)
- `docs/superpowers/specs/**`, `compose*.yml`, `make/**`, `scripts/**`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue** (jamais de modification de ces fichiers depuis ce
lot).

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM ; fabriques pour les données. Ne
  jamais modifier le code de production pour faire passer un test (le signaler). 100 % du code modifié couvert. Ni
  `retry` ni attente fixe. Commandes par `make` (et `git`).
- `pytest` tourne avec `filterwarnings = error` ; `mypy` est strict ; `ruff` sélectionne les règles `S`.
- Aucune route, aucune dépendance ajoutée. La forme des réponses existantes et le schéma OpenAPI ne changent pas : ne
  modifier aucune docstring ni `help_text` d'un serializer ou d'une vue (elles entrent dans le schéma).
- Aucun nom de personne dans une association (§ 7) : le contact est celui de l'association.
- Aucune cible `make` ne crée une migration : l'écrire à la main (style de `joueurs/migrations/0004_noms.py`) ;
  `make migrations-check` prouve qu'elle correspond au modèle.
- Données de démonstration fictives (dépôt public) : e-mails et sites en `.example`.

## Points de revue

1. **Base remplie** : la migration garde chaque ligne (nom, sigle, adresse, ville, logo) et s'arrête, sans rien
   écrire, sur une ville hors des six de la démonstration.
2. **Publication** : une association non publiée est absente de l'annuaire, des totaux, des villes, du nombre de
   départements, de la fiche, du club d'une team et du filtre « affiliée ».
3. **Requêtes** constantes pour l'annuaire et la fiche ; `distinct()` des départements précédé de `order_by()` (le tri
   par défaut du modèle fausserait le compte) ; le filtre « jeu » ne multiplie pas le nombre de teams.
4. Adresse figée à la création ; un refus n'écrit rien.
5. Aucune valeur d'adresse ne provoque d'erreur dans `lire_annuaire`.
6. Pas d'interface dans ce lot : ni e2e nouveau ni contrôle visuel.

---

### Tâche 1 : modèle enrichi et migration d'une base remplie

**Fichiers :**
- Modifier : `apps/api/apps/associations/models.py`, `associations/tests/fabriques.py`,
  `associations/tests/test_modele.py`, `associations/demo.py` (le seul département ajouté à chaque ligne : sans lui la
  démonstration viole la contrainte ; le reste vient à la tâche 3)
- Créer : `apps/api/apps/associations/migrations/0002_fiche.py`, `associations/tests/test_migration.py`
- Adapter : `apps/api/apps/teams/tests/{test_api_annuaire,test_api_fiche,test_modele,test_services}.py`

**Interfaces :**
- Consomme : `federation.models.Departement` (dépendance de migration : `("associations", "0001_initial")` seule, les
  choix sont écrits en dur dans la migration).
- Produit, sur `Association` (champs existants inchangés, le logo reste `image`) :

```python
publiee = models.BooleanField("publiée", default=True)
departement = models.CharField("département", max_length=10, choices=Departement)   # sans défaut
presentation_fr = models.CharField("présentation", max_length=600, blank=True)
presentation_en = models.CharField("présentation (anglais)", max_length=600, blank=True)
telephone = models.CharField("téléphone", max_length=30, blank=True)
courriel = models.EmailField("e-mail", blank=True)
site = models.URLField("site web", max_length=200, blank=True)
# contraintes ajoutées : associations_departement_connu (departement__in=Departement.values),
#                        associations_site_web (site="" ou site__regex=r"^https?://")
```

Migration `0002_fiche` (une seule, donc atomique), dans cet ordre : `AddField` des sept champs, `departement` avec
`blank=True, default=""` ; `RunPython(deduire_les_departements, migrations.RunPython.noop)` sur le modèle historique ;
`AlterField` de `departement` vers sa forme finale ; les deux `AddConstraint`.

```python
DEPARTEMENTS = {"Abomey-Calavi": "atlantique", "Cotonou": "littoral", "Parakou": "borgou",
                "Ouidah": "atlantique", "Porto-Novo": "oueme", "Natitingou": "atacora"}
```

Ville comparée après `" ".join(ville.split())`, sans autre changement de la ligne. Ville absente de la table :
`RuntimeError` qui cite **toutes** les associations en cause, sous la forme
`Département introuvable pour : <slug> (ville « <ville> »). Corriger la ville, puis relancer la migration.`

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - `test_migration.py` (`django_db(transaction=True)`, `MigrationExecutor`, modèle de
    `joueurs/tests/test_migration.py`, retour aux feuilles dans un `finally`) :
    - `test_les_associations_en_base_gardent_leur_ligne_et_recoivent_leur_departement` : en `0001`, les six villes et
      une ligne ` Cotonou ` ; après `0002`, `values_list("slug", "nom", "sigle", "ville", "departement", "publiee")`
      exact, `publiee` vrai, les quatre textes et `site` vides.
    - `test_une_autre_ville_arrete_la_migration` : lignes `Cotonou` et `Lokossa` ; `pytest.raises(RuntimeError,
      match="lokossa-club.*Lokossa")` ; l'état `0001` est intact (`departement` n'est pas une colonne :
      `connection.introspection.get_table_description`). Vider la table avant le `finally`.
  - `test_modele.py` : `test_une_association_est_publiee_par_defaut` ;
    `test_la_base_refuse_un_departement_inconnu` (`""` et `"paris"`, `match="associations_departement_connu"`) ;
    `test_la_base_refuse_un_site_qui_n_est_pas_web` (`"ftp://x.example"`, `match="associations_site_web"`).
- [ ] **Étape 2** : implémenter. `creer_association` gagne `"departement": "littoral"`. Les quatre fichiers de test des
  teams qui appellent `Association.objects.create(...)` emploient
  `creer_association(slug="cec", sigle="CEC", nom="Cotonou Esports Club")`, sans autre changement d'assertion.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/associations apps/api/apps/teams apps/api/apps/accueil"` et
  `make migrations-check` verts ; cocher ; commit
  `feat(associations): ajoute publication, département, présentation et contact`.

---

### Tâche 2 : service d'écriture

**Fichiers :**
- Créer : `apps/api/apps/associations/services.py`, `associations/tests/test_services.py`

**Interfaces :**
- Consomme : `actualites.blocs.{verifier_sans_balise, ArticleRefuse}`, `contact.services.TELEPHONE`,
  `joueurs.services.motif_du_refus`, `django.core.validators.{URLValidator, validate_email}`.
- Produit (signature fixée par le contrat du § 17) :

```python
class AssociationRefusee(ValueError):
    """Message « champ : raison » ; rien n'est écrit."""

@dataclass(frozen=True, kw_only=True)
class DonneesAssociation:
    nom: str
    sigle: str
    ville: str
    departement: str
    slug: str = ""          # adresse souhaitée, lue à la création seulement ; vide : tirée du nom
    publiee: bool = True
    presentation_fr: str = ""
    presentation_en: str = ""
    telephone: str = ""
    courriel: str = ""
    site: str = ""
    image: Image | None = None

@transaction.atomic
def enregistrer_association(donnees: DonneesAssociation, association: Association | None = None) -> Association: ...
```

Règles :
- Chaque texte : bords retirés, longueur du modèle, `verifier_sans_balise` (qui refuse aussi les caractères de
  contrôle). `nom`, `sigle`, `ville` obligatoires. `ville` : contrôlée **puis** espaces doubles réduits.
- `telephone` : `TELEPHONE.fullmatch` (contrôle des coordonnées de la fédération). `courriel` : `validate_email`.
  `site` : mêmes contrôles que `partenaires.services._verifier_lien` (`http` ou `https` en minuscules).
- Adresse : `slugify(donnees.slug or nom)[:110].rstrip("-") or "association"`, numérotée `-2`, `-3` si prise ; jamais
  changée ensuite. Course sur l'adresse : `associations_association_slug_key` →
  `nom : adresse prise au même instant, recommencer`.
- Mise à jour : ligne relue avec `select_for_update` (`refresh_from_db(from_queryset=…)`, comme
  `teams.services.enregistrer_team`) ; disparue : `association : n'existe plus`. Aucun lien court.

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - `test_enregistrement_complet` : chaque champ relu en base, bords retirés, `ville="  Abomey   Calavi "` →
    `"Abomey Calavi"`, `slug` tiré du nom.
  - `test_refuse` (paramétré `(champs, champ)`, `match=f"^{champ} : "`, table vide après) : `nom` vide, 121, balise ;
    `sigle` vide, 9 ; `ville` vide, 61, `"Coto\nnou"` ; `departement` `""`, `"paris"` ; `presentation_fr` et `_en` à 601
    et avec balise ; `telephone` `"abc"`, 31 ; `courriel` `"a@"` ; `site` `"ftp://x.example"`, `"HTTP://x.example"`,
    `"javascript:alert(1)"`, `"https://"`.
  - `test_les_champs_facultatifs_restent_vides` ; `test_l_adresse_souhaitee_sert_a_la_creation` (`slug="a-b"`) ;
    `test_les_adresses_sont_numerotees` (deux fois le même nom ; nom `★★` → `association`) ;
    `test_renommer_garde_l_adresse` (avec un autre `slug` demandé) ; `test_depublier_puis_republier`.
  - `test_une_association_supprimee_n_est_pas_recreee` ;
    `test_l_adresse_prise_au_meme_instant_est_un_refus` (`django_db(transaction=True)`,
    `joueurs.tests.concurrence.avant_insertion("associations_association", …)`).
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/associations` ; cocher ; commit
  `feat(associations): écrit les associations par un service`.

---

### Tâche 3 : démonstration complétée

**Fichiers :**
- Modifier : `apps/api/apps/associations/demo.py`, `associations/tests/test_demo.py`,
  `apps/api/apps/teams/demo.py`, `teams/tests/test_demo.py`

**Interfaces :**
- Consomme : `enregistrer_association`, `DonneesAssociation`.
- Produit : `ASSOCIATIONS: tuple[DonneesAssociation, ...]` et `charger()`, relançable : ligne retrouvée par `slug`,
  logo existant conservé (`replace(donnees, image=existante.image)`).

Les six slugs, sigles, noms et villes ne changent pas (`slug` passé explicitement : `slugify` du nom AGU en donnerait
un autre). Départements : ceux de la table de la migration. Présentations fictives, français et anglais, contacts
`contact@<sigle en minuscules>.example`, téléphone `+229 01 00 00 00 0N`, `site` `https://cec.example` pour CEC seul.
**NML reste nue** : ni anglais, ni contact, ni site. Toutes publiées (l'association non publiée vient au lot 6).

`teams/demo.py` : `Equipe("AKP", "Akpakpa Fight Club", …)` reçoit `"cotonou-esports-club"`. CEC a ainsi deux teams
(CTN, AKP), les cinq autres aucune.

- [ ] **Étape 1** : adapter les tests, les voir échouer.
  - `test_la_demonstration_cree_six_associations_sans_logo` : sigles, et
    `values_list("slug", "departement")` exact ; toutes publiées.
  - `test_les_fiches_de_demonstration_sont_completees` : CEC a ses deux présentations, téléphone, courriel et site ;
    NML n'a que le français ; chaque `courriel` non vide finit par `.example`.
  - `test_la_demonstration_se_relance_sans_doublon` : `pk` et valeurs identiques.
  - `test_la_demonstration_complete_une_base_d_avant` : une ligne CEC nue (`creer_association`) garde son `pk` et son
    logo (`selections.tests.fabriques.creer_image`) et reçoit sa présentation.
  - `teams/tests/test_demo.py` : `test_une_seule_team_affiliee` devient `test_un_seul_club_avec_deux_teams` :
    `[("AKP", "cotonou-esports-club"), ("CTN", "cotonou-esports-club")]` trié par tag, six associations.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/associations apps/api/apps/teams apps/api/apps/accueil apps/api/apps/chiffres"` ;
  cocher ; commit `feat(associations): complète les associations de démonstration`.

---

### Tâche 4 : lecture, annuaire et fiche

**Fichiers :**
- Créer : `apps/api/apps/associations/lecture.py`, `associations/tests/test_lecture.py`

**Interfaces :**
- Consomme : `joueurs.recherche.{mots, page_bornee}`, `joueurs.lecture.cle_de_tri`,
  `teams.lecture.{jeux_prefetches, membres_actuels}`, `teams.models.Team`, `jeux.models.Jeu`.
- Produit, pour le lot 6 (à lire dans `selections.lecture.instantane()`) :

```python
PAR_PAGE = 12

@dataclass(frozen=True, kw_only=True)
class LigneLue:
    association: Association     # image préchargée
    teams: int

@dataclass(frozen=True, kw_only=True)
class Annuaire:
    base: int                    # associations publiées
    total: int                   # après recherche et filtres
    page: int
    par_page: int
    departements: int            # couverts, sans filtre
    associations: list[LigneLue]
    filtre_departements: list[str]
    filtre_villes: list[str]
    filtre_jeux: list[Jeu]

@dataclass(frozen=True, kw_only=True)
class TeamLue:
    team: Team                   # logo et jeux (avec leur jeu) préchargés
    membres: int

@dataclass(frozen=True, kw_only=True)
class FicheLue:
    association: Association     # image préchargée
    teams: list[TeamLue]

def publiees() -> QuerySet[Association]: ...
def lire_annuaire(*, q: str, departement: str, ville: str, jeu: str, page: str) -> Annuaire: ...
def lire_fiche(slug: str) -> FicheLue | None: ...     # None si absente ou non publiée
```

Règles (celles des annuaires de la 3b, voir `teams.lecture.annuaire`) :
- Recherche : chaque mot sur `nom` ou `sigle`, `__unaccent__icontains`.
- `filtre_departements` : les douze (`Departement.values`), comme l'annuaire des teams. `filtre_villes` : les villes
  des associations publiées, une fois chacune, triées par `(cle_de_tri, ville)`. `filtre_jeux` : les jeux actifs
  (`ordre`, `nom`, `pk`). Une valeur inconnue est ignorée.
- Filtre `jeu` : associations dont une team a ce jeu, par sous-requête
  `pk__in=Team.objects.filter(jeux__jeu=…, association__isnull=False).values("association_id")`.
- Tri : `Lower(Unaccent("nom"))`, puis `slug`. `teams` : `Count("teams")`.
- Fiche : teams de l'association triées de même, annotées `membres_actuels()` (personnes, non affichées comprises ;
  aucun joueur n'est chargé).

- [ ] **Étape 1** : écrire les tests, les voir échouer (teams par `teams.tests.fabriques.creer_team`, membres par
  `teams.tests.donnees.passer` et `creer_retenu`).
  - `test_publiees_ecarte_les_non_publiees`.
  - `test_une_base_vide` : `base == total == departements == 0`, `page == 1`, listes vides sauf les douze départements.
  - `test_une_association_non_publiee_est_partout_absente` : seule de sa ville et de son département, avec une team ;
    absente de `base`, `total`, `departements`, `filtre_villes`, des lignes ; `lire_fiche` rend `None` ; idem pour une
    adresse inconnue.
  - `test_la_recherche_par_nom_ou_sigle_sans_accent` : `"etoi"` et `"édz"` trouvent « Étoiles » (`EDZ`) ; `%`, `_`,
    `"\\"`, `"z" * 300` ne trouvent rien ; `"\x00"` trouve tout.
  - `test_les_filtres_seuls_puis_cumules` (dont le jeu : une association à deux teams du même jeu sort une fois, avec
    `teams == 2`) ; `test_les_valeurs_inconnues_sont_ignorees` ; `test_un_jeu_desactive_quitte_les_filtres`.
  - `test_les_departements_couverts_et_les_villes_une_fois` : deux associations du littoral → `departements == 1`.
  - `test_le_tri_par_nom_sans_accent_ni_casse` ; `test_les_pages` (13 lignes, `page="50"` → 2, `page="x"` → 1).
  - `test_la_fiche_cite_ses_teams_et_leurs_membres` : ordre par nom, membres actuels distincts (retenu compris, parti
    exclu), jeux dans l'ordre saisi ; `test_une_fiche_sans_team`.
  - `test_le_nombre_de_requetes_ne_depend_pas_du_volume` : `CaptureQueriesContext`, en parcourant `image`, `team.logo`
    et `jeux.all()[i].jeu` ; même nombre avec 1 puis 12 associations (annuaire), 1 puis 5 teams (fiche).
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/associations` ; cocher ; commit
  `feat(associations): lit l'annuaire et la fiche des associations`.

---

### Tâche 5 : club d'une team selon la publication

**Fichiers :**
- Modifier : `apps/api/apps/teams/{lecture,serializers}.py`
- Test : `apps/api/apps/teams/tests/{test_api_annuaire,test_api_fiche}.py`

**Interfaces :**
- Consomme : `Association.publiee`.
- Produit : `teams.lecture.FicheLue.club: Association | None` (`None` si sans association **ou** non publiée), lu par
  `FicheTeamSerializer.to_representation` à la place de `team.association` ;
  `CLUBS: dict[str, Q]` :
  `affilie` = `Q(association__publiee=True)`, `non-affilie` = `Q(association=None) | Q(association__publiee=False)`.
  `ClubCite` reste `{nom, sigle}` : le `slug` vient au lot 6.

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - `test_une_association_non_publiee_compte_comme_non_affiliee` : teams `a` (club publié), `b` (club non publié),
    `c` (sans club) ; `club=affilie` → `["a"]`, `total == 1` ; `club=non-affilie` → `["b", "c"]` ; sans filtre, trois.
  - `test_une_association_non_publiee_n_est_pas_citee` : fiche `club is None`, réponse sans « Cotonou Esports Club » ;
    republiée, `{"nom": …, "sigle": "CEC"}` à la requête suivante.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/teams` ; `make check-generated` sans différence ; cocher ; commit
  `feat(teams): ne cite que les clubs publiés`.

---

### Tâche 6 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/api/apps/associations apps/api/apps/teams apps/api/apps/accueil apps/api/apps/chiffres"`.
- [ ] `make coverage-diff BASE=feature/lieux-communautes` : 100 % du code modifié.
- [ ] `make check-generated` (aucune différence) et `make migrations-check`.
- [ ] `make demo` deux fois de suite sur la base du lot : sans erreur (migration d'une base remplie comprise si la base
  portait déjà les six associations).
- [ ] e2e : sans objet en local (profil api, aucun fichier de test navigateur touché). `teams.spec.ts` lit le filtre
  « affilié » de la démonstration, qui compte désormais deux teams : le vérifier dans la CI de la PR.
- [ ] Périmètre : `make devteam-perimetre LOT=4-associations-modeles PLAN=docs/superpowers/plans/lieux-communautes/4-associations-modeles.md BASE=origin/feature/lieux-communautes` ;
  attendu : « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée, jamais le plan modifié pour la
  faire disparaître).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
