# Tournois, modèles et service d'écriture — Plan d'implémentation

**Objectif** : le tournoi et ses épreuves portent les champs du § 5, écrits par un seul service qui en borne les règles ;
les statuts suivent leur ordre ; chaque tournoi a son lien court `t` ; le lieu affiché et la langue servie ont une règle
unique. Accueil, jeux, actualités, lieux et communautés rendent **la même forme de réponse** qu'avant.

**Architecture** (Django 6.1, PostgreSQL 18, pytest) : `apps/tournois` (modèle, migrations `0003` à `0005`, `services.py`, `lecture.py`, `liens.py`,
`demo.py`) ; `apps/{accueil,jeux,actualites}` lisent les règles de `tournois.lecture`. Lieux et communautés suivent sans
modification : ils passent par `rattaches()` et `JeuTournoiAnnonceSerializer`. **Aucune route, aucun fichier généré.**

**Spec** : `docs/superpowers/specs/2026-12-28-4a-tournois.md` (§ 5, 9, 13 et § 17 « Organisation du travail » ; elle
fait autorité). Plan de la mission `tournois`, lot `1-tournois-modeles` sur 15.

**Critères du § 14** (en partie) : brouillon en 404 par son lien, annulé hors des nombres.

## Exécution

- **Mission** : `tournois` · **Issue** : à compléter au lancement
- **Branche** : `feature/tournois-1-tournois-modeles` · **Base** : `feature/tournois` · **Profil** : api
- Aucune dépendance. Les commandes `make` se lancent dans le worktree du lot.
- Un commit par tâche sur la branche du lot (une ligne, Conventional Commits en français, sans numéro d'issue, trailer
  ni mention d'IA). Jamais sur `develop`, `main` ou `feature/tournois` ; jamais de `--force` ni de `--no-verify`.

## Avancement

Statut : ✅ terminé · Prochaine tâche : aucune

- [x] **Tâche 1** Champs, étapes et règles de lecture
- [x] **Tâche 2** Lieu : reprise des lignes, contrainte et affichage partout
- [x] **Tâche 3** Service d'écriture, `definir_jeux` retiré
- [x] **Tâche 4** Statuts et suppression d'un brouillon
- [x] **Tâche 5** Lien court « t »
- [x] **Tâche 6** Démonstration par le service
- [x] **Tâche 7** Vérification du lot

> Reprise : (vide)

## Fichiers du lot (exclusifs)

- `apps/api/apps/tournois/**`
- `apps/api/apps/jeux/**`
- `apps/api/apps/accueil/**`
- `apps/api/apps/actualites/**`
- `apps/api/apps/lieux/tests/test_api_fiche.py`
- `docs/superpowers/plans/tournois/1-tournois-modeles.md` (ce plan : Avancement)

## Fichiers en lecture seule

- `apps/api/apps/{lieux,communautes,chiffres,joueurs,teams,liens,textes,images,noyau,federation}/**`
  (à consommer : `joueurs/services.py` `creer_lien_court`, `motif_du_refus` ; `liens/contrat.py` ;
  `noyau/traduction.py`)
- `apps/api/config/**`, `apps/api/conftest.py`, `apps/api/openapi.yaml`, `apps/web/**`, `docs/superpowers/specs/**`,
  `compose*.yml`, `Makefile`, `make/**`, `scripts/**`

Besoin d'y toucher → **s'arrêter et le signaler**.

## Test d'un autre domaine

`apps/api/apps/lieux/tests/test_api_fiche.py` attend `"lieu": "Cotonou"` (fonction `annonce`) pour des tournois rattachés.
Il échoue dès la tâche 2 ; correction, à faire dans cette tâche : `"lieu": f"{lieu.nom}, {lieu.ville}"`. Rien d'autre n'y change.

## Arbitrages de la relecture croisée

Rendus le 2026-12-28 ; ils l'emportent sur le reste du plan.

- `apps/api/apps/lieux/tests/test_api_fiche.py` est à ce lot, pour la seule attente du texte « lieu ».
- `departement_affiche` rend la **clé** (`""` sans département).
- Revue de la PR #424 (arbitrage du lead dev) : le retour de `0004` n'est plus `noop`, il rend un texte de lieu à chaque
  tournoi, sans quoi la remontée était bloquée. La perte des colonnes ajoutées par `0003` au retour est admise.
- Les refus venus de la base sur une épreuve déjà inscrite (`IntegrityError`) sont traduits par le lot 2, qui complète `tournois/services.py`.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM ; fabriques ou services. Ne jamais
  modifier le code de production pour faire passer un test. 100 % du code modifié couvert. Ni `retry` ni attente fixe.
  Commandes par `make` (et `git`). `filterwarnings = error`, `mypy` strict, `ruff` avec `S`.
- Aucune liste centrale, pas d'admin Django, aucune dépendance. Migrations **écrites à la main**.
- Écritures par les services (sauf la migration de données). Refus : `TournoiRefuse`, `"champ : motif"`, rien d'écrit.
- `tournois/models.py` et `lecture.py` n'importent aucune app qui lit les tournois ; aucun cycle ; rien n'importe
  `inscriptions`.
- Sérialiseurs : ni champ, ni type, ni `help_text` changé ; `make check-generated` sans écart.

## Points de revue

1. **Formes inchangées** à l'accueil, au jeu, à l'article, au lieu, à la communauté.
2. **Migration** : aucune ligne perdue.
3. **Épreuves** : la clé de chaque ligne conservée survit.
4. **Dates** : clôture à l'heure du Bénin, autour de minuit et sans heure.
5. **Lien mort** : brouillon, même supprimé, → 404 (jamais 410).
6. **Lieu non publié** : nom et ville affichés sur ses tournois (§ 5), sans lien ajouté.
7. **Requêtes** constantes ; `rattaches` reste à 3, `PLAFOND = 20` non relevé.

---

### Tâche 1 : champs, étapes et règles de lecture

**Fichiers :**
- Créer : `tournois/migrations/0003_enrichi.py`
- Modifier : `tournois/{models,lecture}.py`, `tournois/tests/{test_modele,test_lecture}.py`

(Chemins sous `apps/api/apps/`.)

**Interfaces :**
- Produit (noms du § 17, consommés par les lots 2 à 6) :

```python
class Categorie(models.TextChoices): open "Open" ; feminin "Féminin" ; jeunes "Jeunes" ; veterans "Vétérans"
class Participants(models.TextChoices): joueurs "Joueurs" ; teams "Teams"
# alias de classe « Categorie » et « Participants », comme « Statut »

# Tournoi, ajouts : heure (TimeField null), en_ligne (False), departement (choices=Departement, max 10, blank),
#   homologue (False), categorie (open), ouverture_inscriptions (DateField null), cloture_inscriptions (DateTimeField null),
#   age_minimum (PositiveSmallIntegerField 13), participation (PositiveIntegerField 0),
#   presentation_{fr,en} (max 1000, blank), accueil_{fr,en}, materiel_{fr,en}, spectateurs_{fr,en}, annulation_{fr,en}
#   (max 160, blank), points_reglement (JSONField list, blank), reglement (FK "textes.Document", PROTECT, null, "+")
#   lieu_fr devient blank=True
class EtapeDuDeroule:  # tournoi (CASCADE, "etapes"), ordre, titre_{fr,en} (80), phrase_{fr,en} (160), horaire_{fr,en} (40)
# TournoiJeu, ajouts : participants (joueurs), titulaires (PositiveSmallIntegerField null), remplacants (0), places (null)

# tournois/lecture.py
PUBLICS: tuple[str, ...]                     # tous les statuts sauf brouillon
TEXTES_TRADUITS = ("nom", "lieu", "presentation", "accueil", "materiel", "spectateurs", "annulation")
def publies() -> QuerySet[Tournoi]: ...
def statut_public(tournoi) -> str:           # a-venir (dont inscriptions ouvertes) | en-cours | termine | annule ;
    ...                                      # brouillon : ValueError
def label(tournoi) -> str:                   # officiel | homologue | communautaire
def lieu_affiche(tournoi, langue: Langue) -> str:   # « En ligne » / « Online » ; « <nom>, <ville> » du lieu ;
    ...                                             # sinon lieu_<langue>, à défaut lieu_fr
def departement_affiche(tournoi) -> str:     # clé : "" en ligne ; celui du lieu ; sinon le champ
def langue_du_tournoi(tournoi, demandee: Langue) -> Langue:  # langue_servie(tournoi, TEXTES_TRADUITS, demandee)
```

`departement` reste **vide** pour un rattaché (pas de copie qui vieillirait) : le lot 4 filtre sur `departement` ou
`lieu_accueil__departement`. `lieu_affiche` lit `lieu_accueil` : l'appelant le précharge. `langue_du_tournoi` ne fait
aucune requête ; étapes et points sont tenus cohérents par le service (tâche 3, règle 8).

Contraintes ajoutées dans `0003` (dépend de `0002`, `textes.0001_initial`) :
- `tournois_departement_connu` (vide ou parmi les douze), `tournois_officiel_ou_homologue`,
  `tournois_categorie_connue`, `tournois_age_minimum` (≥ 13)
- `tournois_cloture_avant_debut` : clôture nulle, ou `cloture AT TIME ZONE 'Africa/Porto-Novo'` ≤
  `debut + COALESCE(heure, '23:59:59')` (expression `Func` à `template`). Si Django ne la sérialise pas de façon stable
  (`make migrations-check`), le signaler et garder la seule règle du service.
- `tournois_annulation_reservee` : `annulation_fr` et `_en` vides hors statut `annule`
- `tournois_points_reglement` : tableau de 10 éléments au plus (`Case` sur `jsonb_typeof`, pour ne jamais appeler
  `jsonb_array_length` sur un non-tableau)
- `tournois_etape_rang` (ordre de 1 à 6), `tournois_etape_unique` (tournoi, ordre) : six étapes au plus ;
  `tournois_etape_remplie` (`titre_fr`, `phrase_fr`)
- `tournois_participants_connus`, `tournois_epreuve_format` (teams : titulaires ≥ 1 ; joueurs : titulaires nul et
  remplaçants 0), `tournois_places_bornees` (nul ou 2 à 256)

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - `test_modele` : un refus paramétré par contrainte ci-dessus, avec son nom (7 étapes impossibles par le rang 7 ;
    places 1 et 257 ; 2 et 256 acceptés) ; clôture : acceptée à 10 h 00 pile (heure du Bénin, donnée en UTC 09 h 00),
    refusée une minute après ; sans heure, acceptée à 23 h 59 le jour du début (Bénin), refusée à 00 h 00 le lendemain.
  - `test_lecture` : `publies()` écarte le seul brouillon ; `statut_public` sur les six statuts ; les trois `label` ;
    `lieu_affiche` en ligne (fr, en), rattaché (`"Palais, Cotonou"` dans les deux langues), texte libre avec et sans
    anglais ; `departement_affiche` dans les trois cas ; `langue_du_tournoi` : « en » avec le seul nom et lieu traduits,
    « fr » si `presentation_fr` sans `_en`, « en » pour un tournoi en ligne avec `nom_en`.
- [ ] **Étape 2** : modèle, migration, lecture. `EtapeDuDeroule.__str__` testé.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/tournois`, `make migrations-check` ; cocher ; commit
  `feat(tournois): ajoute les champs, le déroulé et les règles de lecture d'un tournoi`.

---

### Tâche 2 : lieu, reprise des lignes, contrainte et affichage partout

**Fichiers :**
- Créer : `tournois/migrations/{0004_reprendre_les_lieux,0005_lieu_coherent}.py`, `tournois/tests/test_migration.py`
- Modifier : `tournois/{models,lecture,demo}.py`, `tournois/tests/{fabriques,test_modele,test_lecture,test_demo}.py`,
  `accueil/{serializers.py,tests/test_sections.py,tests/test_requetes.py}`,
  `jeux/{serializers,lecture}.py`, `jeux/tests/{test_api,test_requetes}.py`,
  `actualites/{serializers,lecture}.py`, `actualites/tests/test_api_article.py`

**Interfaces :**
- `0004` : `RunPython(reprendre, rendre)`, modèles historiques. Au retour (`rendre`) : rattaché, `lieu_fr` et `lieu_en` =
  « <nom>, <ville> » du lieu coupé à 120 caractères ; en ligne, « En ligne » / « Online » ; texte libre inchangé. À
  l'aller (`reprendre`), dans cet ordre :
  1. lignes rattachées (`lieu_accueil` non nul) : `lieu_fr` et `lieu_en` vidés (**le rattachement l'emporte**, même si
     le texte disait « En ligne ») ;
  2. non rattachées dont `lieu_fr.strip().casefold() == "en ligne"` : `en_ligne=True`, textes vidés ;
  3. s'il reste une ligne sans lieu (texte vide ou d'espaces seuls, ni en ligne ni rattachée) : `RuntimeError`
     « Tournois sans lieu : <slugs>. Saisir un lieu puis relancer la migration. »
- `0005` : `tournois_lieu_coherent`, l'un des trois exactement :
  en ligne (pas de rattachement, `lieu_fr`, `lieu_en`, `departement` vides) ; rattaché (les trois textes vides) ;
  texte libre (`lieu_fr` rempli). Le département vide reste permis pour un texte libre : les lignes reprises n'en ont
  pas.
- Affichage :
  - `JeuTournoiPasseSerializer` et `AccueilTournoiSerializer`, `actualites._tournoi` : `langue_servie(…, ["nom",
    "lieu"], …)` → `langue_du_tournoi(…)`.
  - `JeuTournoiAnnonceSerializer` et `actualites._tournoi` : `"lieu": lieu_affiche(instance, servie)`.
  - `statut` des deux sérialiseurs : `statut_public(tournoi)` (mêmes valeurs sur les annoncés), `extend_schema_field`
    inchangé.
  - `select_related("lieu_accueil")` sur `a_venir` de `rattaches` et de `jeux.lire_fiche` ;
    `select_related(…, "tournoi__lieu_accueil")` dans `actualites.lecture.etat_public`.
- Fabrique : `creer_tournoi` met `lieu_fr=""` quand `lieu_accueil` ou `en_ligne` est donné (sauf valeur explicite) et
  `officiel=False` quand `homologue=True`.
- Démonstration, encore par l'ORM (réécrite en tâche 6) : « En ligne » → `en_ligne=True` sans texte ; texte présent dans
  `LIEUX` → rattaché sans texte ; les autres gardent leur texte et reçoivent `departement` (Stade de l'Amitié :
  `littoral` ; Porto-Novo : `oueme` ; Dassa-Zoumè : `collines`). Les quatre champs sont réécrits à chaque chargement.

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - `test_migration` (`transaction=True`, modèle `communautes/tests/test_migration.py`) : reculer à
    `("tournois","0002_rattachements")`, créer par les modèles historiques : rattaché avec texte, « En ligne »,
    « `  en ligne ` », rattaché et « En ligne », texte libre, chacun avec une ligne `TournoiJeu`. Après les feuilles :
    mêmes pk de tournois et d'épreuves, textes et `en_ligne` attendus, épreuves `joueurs`, texte libre intact. Ligne à
    `lieu_fr=""` : `migrate` lève avec son slug, puis passe une fois corrigée. `finally` : vider et migrer aux feuilles.
  - `test_modele` : les trois formes acceptées ; refus : en ligne + rattaché, en ligne + texte, en ligne +
    département, rattaché + `lieu_fr`, rattaché + `lieu_en`, rien du tout.
  - `test_demo` : `en_ligne` pour MLBB seul ; aucun texte sur les rattachés ; départements des trois textes libres ;
    `test_la_relance_detache…` : l'`update` vide aussi `lieu_fr`, `lieu_en`, `departement`.
  - `jeux/test_api`, `test_sections`, `test_api_article` : rattaché → `"<nom>, <ville>"` en fr et en en, avec
    `langue == "en"` si `nom_en` est rempli ; lieu non publié : même texte ; en ligne → « En ligne » / « Online » ;
    `presentation_fr` sans anglais → nom français. Clés des éléments inchangées.
  - Requêtes : `jeux` et `accueil` remplis de tournois rattachés à des lieux différents ; article : autant avec un
    rattaché qu'avec un texte libre.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/tournois apps/api/apps/accueil apps/api/apps/jeux
  apps/api/apps/actualites apps/api/apps/lieux apps/api/apps/communautes"` (voir « Test d'un autre domaine »),
  `make migrations-check`, `make check-generated` ; cocher ; commit
  `feat(tournois): affiche partout le lieu de l'annuaire, le texte libre ou « En ligne »`.

---

### Tâche 3 : service d'écriture, `definir_jeux` retiré

**Fichiers :**
- Créer : `tournois/services.py`, `tournois/tests/test_services.py`
- Modifier : `tournois/{models,demo}.py`, `tournois/tests/{fabriques,test_modele}.py`

**Interfaces :**

```python
class TournoiRefuse(ValueError): """Message affichable, préfixé du champ."""

@dataclass(frozen=True, kw_only=True)
class DonneesEpreuve: jeu: Jeu; participants: str = "joueurs"; titulaires: int | None = None; remplacants: int = 0; places: int | None = None

@dataclass(frozen=True, kw_only=True)
class DonneesEtape: titre_fr: str; phrase_fr: str; titre_en: str = ""; phrase_en: str = ""; horaire_fr: str = ""; horaire_en: str = ""

@dataclass(frozen=True, kw_only=True)
class DonneesTournoi:
    nom_fr: str; debut: date; fin: date; epreuves: Sequence[DonneesEpreuve]
    nom_en: str = ""; slug: str = ""          # lu à la création seulement ; vide : tiré du nom
    heure: time | None = None; en_ligne: bool = False; lieu_accueil: Lieu | None = None
    lieu_fr: str = ""; lieu_en: str = ""; departement: str = ""; communaute: Communaute | None = None
    officiel: bool = True; homologue: bool = False; categorie: str = "open"
    ouverture_inscriptions: date | None = None; cloture_inscriptions: datetime | None = None
    age_minimum: int = 13; participation: int = 0
    presentation_fr / _en, accueil_fr / _en, materiel_fr / _en, spectateurs_fr / _en: str = ""
    etapes: Sequence[DonneesEtape] = (); points_reglement: Sequence[Mapping[str, str]] = ()   # {"fr", "en"}
    reglement: Document | None = None; image: Image | None = None

def enregistrer_tournoi(donnees: DonneesTournoi, tournoi: Tournoi | None = None) -> Tournoi: ...
```

Sans `statut` ni `annulation_*` : création en brouillon, une réécriture ne les touche pas.

Règles (`@transaction.atomic`, tout validé avant d'écrire) :
1. Textes coupés de leurs espaces, sans balise (`verifier_sans_balise`), bornés comme le modèle ; points ≤ 200.
2. `nom_fr` obligatoire ; `fin` ≥ `debut` ; `heure` sans secondes ni fuseau.
3. Lieu : en ligne, ni rattachement, ni texte, ni département ; rattaché, ni texte ni département ; sinon `lieu_fr` **et**
   `departement` (connu) obligatoires. Un texte donné en trop est refusé, pas effacé.
4. `officiel` et `homologue` pas tous les deux ; `categorie` connue ; `age_minimum` de 13 à 99 ; `participation` de 0 à
   2 147 483 647.
5. `cloture_inscriptions` avec fuseau, au plus tard à `debut` + `heure` (Bénin), ou à la fin du jour du début sans heure.
6. Anglais : présentation, textes pratiques, étapes, points, lieu : refusé sans français.
7. 6 étapes au plus (titre et phrase obligatoires) ; 10 points au plus, chacun `{"fr", "en"}` (textes), `fr` rempli.
8. Cohérence de langue : si `langue_du_tournoi(tournoi, "en") == "en"`, chaque texte français d'une étape et chaque point
   a son anglais (sinon refus « etapes : … » ou « points_reglement : … ») : aucune page à moitié traduite.
9. Épreuves : au moins une, jeu une seule fois ; `participants` connu ; teams : titulaires de 1 à 20, remplaçants de 0
   à 20 ; joueurs : ni l'un ni l'autre ; `places` nul ou de 2 à 256.
10. Slug : `slugify(slug or nom_fr)` coupé à 110, `"tournoi"` à défaut, puis `-2`, `-3`… ; fixé à la création.
    Collision simultanée (`tournois_tournoi_slug_key`) : « nom : adresse prise au même instant, recommencer ».
11. Existant : relu sous `select_for_update` (« tournoi : n'existe plus »).
12. **Épreuves retrouvées par leur jeu** : les absentes sont supprimées (`ProtectedError` → « epreuves : un jeu retiré a
    des inscriptions ») ; les conservées passent à un rang temporaire (`ordre + 1000`), puis reçoivent leurs valeurs par
    `bulk_update` (l'unicité `tournois_ordre_unique` n'est pas différable) ; les nouvelles sont créées. Étapes :
    supprimées et recréées. Préchargements périmés de l'instance oubliés (`liaisons`, `jeux`, `etapes`).

`definir_jeux` disparaît. Fabrique : `bulk_create` direct des `TournoiJeu` (ordre 1…n, liste vide permise), et
`creer_etape(tournoi, **champs) -> EtapeDuDeroule`. Appelants dans tout le dépôt : `tournois/{models,demo}.py`,
`tests/{fabriques,test_modele}.py`, **aucun hors du lot**. La démonstration passe provisoirement par une écriture ORM
des épreuves.

- [ ] **Étape 1** : écrire `test_services`, le voir échouer.
  - Création complète relue champ par champ, épreuves et étapes dans l'ordre reçu, statut `brouillon` ; slug ; homonyme
    → `-2` ; renommé → slug gardé ; chaque forme de lieu.
  - **Lignes gardées** : [A, B] → [B, C, A] : mêmes pk pour A et B, ordres 1, 2, 3 ; puis [C] : A et B supprimées.
    Préchargement antérieur non servi. Réécriture d'un annulé : annulation gardée.
  - Refus paramétrés (`match="^<champ> :"`, aucune ligne écrite ni modifiée), un par règle 1 à 9, dont les bornes
    (étapes 6 / 7, points 10 / 11 et 200 / 201, présentation 1000 / 1001, pratiques 160 / 161, âge 12, places 1 / 257).
  - `ProtectedError` : un récepteur `pre_delete` sur `TournoiJeu`, connecté le temps du test, la lève (aucun modèle ne
    protège encore une épreuve) ; tournoi intact.
  - Tournoi supprimé entre-temps ; slug pris au même instant (`transaction=True`, comme `joueurs/tests`).
  - `test_modele` : les trois tests de `definir_jeux` retirés ; « jeu en double » et « liste vide » repris ici.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/tournois apps/api/apps/accueil apps/api/apps/jeux
  apps/api/apps/actualites"` ; cocher ; commit `feat(tournois): écrit les tournois par un service qui garde les épreuves`.

---

### Tâche 4 : statuts et suppression d'un brouillon

**Fichiers :** modifier `tournois/{services.py,tests/test_services.py}`.

**Interfaces :**

```python
def changer_statut(tournoi: Tournoi, statut: str, *, annulation_fr: str = "", annulation_en: str = "") -> Tournoi: ...
def supprimer_brouillon(tournoi: Tournoi) -> None: ...
```

Ligne relue sous verrou. Permis (retour compris, aucun score avant la 4b) :

| Depuis | Vers |
|---|---|
| brouillon | a-venir |
| a-venir | brouillon, inscriptions-ouvertes, en-cours, annule |
| inscriptions-ouvertes | a-venir, en-cours, annule |
| en-cours | a-venir, inscriptions-ouvertes, termine, annule |
| termine | en-cours |
| annule | a-venir, inscriptions-ouvertes, en-cours |

Le même statut est accepté (sans effet, sauf la phrase d'un annulé, remplacée). Phrase d'annulation : acceptée vers
`annule` seulement (160, sans balise, anglais jamais sans français) ; effacée en le quittant. Refus « statut : … » ou
« annulation : … ».

`supprimer_brouillon` : brouillon seulement (« statut : … ») ; épreuves et étapes partent avec lui ; `ProtectedError` →
« epreuves : ce tournoi a des inscriptions ».

- [ ] **Étape 1** : écrire les tests, les voir échouer. Paramétré sur les 36 couples (permis : statut relu ; sinon refus
  et ligne intacte), dont brouillon → annule refusé ; statut inconnu ; annulation posée, remplacée, effacée, refusée hors
  `annule` ; suppression d'un brouillon (aucune épreuve ni étape restante), refus pour les cinq autres statuts,
  `ProtectedError` par le récepteur `pre_delete`, tournoi disparu entre-temps.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/tournois` ; cocher ; commit
  `feat(tournois): change les statuts dans l'ordre et supprime les seuls brouillons`.

---

### Tâche 5 : lien court « t »

**Fichiers :**
- Créer : `tournois/liens.py`, `tournois/tests/test_liens.py`
- Modifier : `tournois/services.py`

**Interfaces :**

```python
PREFIXE = "t"
def code_souhaite(code: str) -> str | None: ...   # FORME_CODE vérifiée AVANT la mise en minuscules
def trouver(cible: str) -> Contenu | Indisponible: ...   # cible = str(pk), [0-9]{1,18} ; modèles importés dans la fonction
```

`trouver` : illisible, **absent** ou brouillon → `NON_PUBLIE` (seul un brouillon se supprime : jamais 410). Sinon page
`/tournois/<slug>`, titre = nom, surtitre « Tournoi · <premier jeu> » / « Tournament · <premier jeu> » (sans jeu : sans
le point) ; `en` seulement si `langue_du_tournoi(tournoi, "en") == "en"`. Un annulé garde son lien.

`DonneesTournoi` gagne `code: str | None = None`. `enregistrer_tournoi` et `changer_statut` créent le lien **s'il manque**
(`creer_lien_court`, code souhaité s'il est libre, sinon tiré au sort) ; une ligne reprise par la migration le reçoit à
sa première écriture. Jamais un second lien.

- [ ] **Étape 1** : écrire `test_liens`, le voir échouer : `GET /api/v1/liens/t/otk3` d'un publié (titre, surtitre, fr et
  en ; anglais incomplet → français) ; brouillon et brouillon supprimé → 404, même corps qu'un code inconnu ; annulé →
  200 ; `aller` → 302 vers la page ; cibles `"x"`, `"9"*30` ; code pris ou mal formé → tiré au sort ; fabrique puis
  `changer_statut` : un lien, un seul après réécriture avec un autre code.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/tournois apps/api/apps/liens"` ; cocher ; commit
  `feat(tournois): donne un lien court à chaque tournoi`.

---

### Tâche 6 : démonstration par le service

**Fichiers :** modifier `tournois/{demo.py,tests/test_demo.py}`.

Les 13 tournois actuels, sans changer leurs valeurs ; le lot 3 enrichit. Chacun : retrouvé par slug, écrit par `enregistrer_tournoi` (avec `slug=`), puis amené à son statut par
`changer_statut`, un pas à la fois sur la chaîne brouillon, a-venir, inscriptions-ouvertes, en-cours, termine (un annulé
repasse d'abord par a-venir). `officiel` de l'exemple, `homologue=False`. MLBB : `teams`, 5 titulaires ; les autres :
`joueurs`. L'étape 3 de l'Open National reçoit `code="otk3"`.

- [ ] **Étape 1** : écrire les tests, les voir échouer : après deux chargements, 13 tournois, 14 épreuves **aux mêmes pk**,
  13 liens `t`, `otk3` → l'étape 3 ; MLBB en teams de 5 ; un statut modifié par `update` (termine sur un « a-venir »,
  annule sur un autre) est rétabli ; les tests existants (statuts, dates, photos, rattachements) restent verts sans
  assertion affaiblie.
- [ ] **Étape 2** : réécrire `charger()`.
- [ ] **Étape 3** : tout `apps/api` vert ; commit
  `feat(tournois): charge la démonstration par le service`.

---

### Tâche 7 : vérification du lot

**Fichiers :** aucun nouveau (corrections dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] Tests : `make test-cible T=apps/api`.
- [ ] `make coverage-diff BASE=feature/tournois` : 100 % du code modifié.
- [ ] `make check-generated` (`openapi.yaml` et `schema.d.ts` intacts) et `make migrations-check`.
- [ ] `make e2e-fixtures` deux fois de suite sur la base déjà remplie du lot (migration puis relance). `make e2e` : sans
  objet en profil `api`, la CI le joue. Contrôle visuel : sans objet, aucune interface.
- [ ] Périmètre : `make devteam-perimetre LOT=1-tournois-modeles
  PLAN=docs/superpowers/plans/tournois/1-tournois-modeles.md BASE=origin/feature/tournois` ; attendu : « Périmètre OK »
  (`HORS PÉRIMÈTRE` se corrige ou se signale, sans modifier le plan).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, commits, commandes, résultats, points à signaler.
