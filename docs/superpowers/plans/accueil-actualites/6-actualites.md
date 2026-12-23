# Actualités : API, liens courts et démonstration — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : l'app Django `actualites` : modèle, blocs validés, enregistrement, publication et retrait, liste avec
recherche sans accents, article, routes d'état, lien court `a`, fichiers générés et données de démonstration.

**Architecture** : écriture par des services seulement (aucune route d'écriture). Le corps est une liste JSON de blocs par
langue, validée avant tout enregistrement. La lecture ne voit que les articles visibles. Le lien court passe par l'app
`liens`, qui découvre `actualites/liens.py`.

**Stack** : Django 6.1, DRF, drf-spectacular 0.30, PostgreSQL 18 (`unaccent`), pytest.

**Spec** : `docs/superpowers/specs/2026-12-23-2a-accueil-actualites.md` (§ 5, 7, 8, 10, 11 et § 14 « Organisation du
travail » ; elle fait autorité). Plan de la mission `accueil-actualites`, lot `6-actualites` sur 14.

## Exécution

- **Mission** : `accueil-actualites` · **Issue** : à créer
- **Branche** : `feature/accueil-actualites-6-actualites` · **Base** : `feature/accueil-actualites` · **Profil** : api
- **Dépendances** : `5-domaines` (et donc `1-socle-api`), fusionnés dans la base avant de démarrer.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne, Conventional
  Commits en français, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon, aucun commit sans
  demande explicite. Jamais de commit sur `develop`, `main` ou `feature/accueil-actualites`, jamais de `--force`, jamais
  de `--no-verify`.

## Avancement

Statut : ✅ terminé · Prochaine tâche : aucune

- [x] **Tâche 1** App, modèle `Article`, articles visibles · `feature/accueil-actualites-6-actualites`
- [x] **Tâche 2** Validation des blocs et documentation du format
- [x] **Tâche 3** Enregistrer un article (slug compris)
- [x] **Tâche 4** Publier, retirer, lien court `a`
- [x] **Tâche 5** Lecture : langue, temps de lecture, liste, recherche, articles liés, état
- [x] **Tâche 6** Sérialiseurs, routes, schéma OpenAPI et fichiers générés
- [x] **Tâche 7** Données de démonstration
- [x] **Tâche 8** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours
de tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la prochaine
étape.

## Fichiers du lot (exclusifs)

- `apps/api/apps/actualites/**` [nouveau]
- `apps/api/openapi.yaml` (généré : `make generate`)
- `apps/web/src/api/schema.d.ts` (généré : `make generate`)
- `docs/superpowers/plans/accueil-actualites/6-actualites.md` (ce plan : Avancement)

## Fichiers en lecture seule

`apps/api/apps/{noyau,images,liens,jeux,tournois,communautes,associations,partenaires,chiffres}/**`,
`apps/api/config/**`, `apps/api/pyproject.toml`, `apps/api/uv.lock`, `docker/**`, `design/**`, `make/**`.

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue** (jamais de modification de ces fichiers depuis ce lot).

## Contraintes globales

Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM ; fabriques pour les données ; ne jamais
modifier le code de production pour faire passer un mauvais test ; 100 % du code modifié couvert ; ni `retry` ni attente
fixe ; commandes par `make` seulement. `filterwarnings = error` : aucune date naïve. mypy strict. Dépôt public : noms
fictifs seulement.

**Avant la tâche 1**, lire le code fusionné des lots 1 et 5 : `apps/noyau/traduction.py`, `apps/images/{models,services,
serializers,demo}.py`, `apps/tournois/{models,demo}.py`, `apps/jeux/demo.py`, leurs migrations (noms des dépendances,
labels d'app attendus : `images`, `tournois`) et, dans `config/settings.py`, `django.contrib.postgres` (nécessaire à
`__unaccent`) avec la migration qui crée l'extension. Un contrat du § 14 ou l'extension manque : s'arrêter et le signaler.

## Points de revue

1. Aucun brouillon, article futur ou retiré dans la liste, la grande image, la recherche, les articles liés, le détail et
   le lien court (§ 12 ; l'accueil relève du lot 7, qui lit `Article.objects.visibles()`).
2. Contenu interdit refusé **avant** toute écriture, avec langue et numéro du bloc ; aucun HTML accepté.
3. « selection » trouve « sélection » ; filtre, recherche et pagination se combinent ; aucune valeur de paramètre ne
   donne une erreur 400 ou 500 (hors `langue`, contrat de `lire_langue`).
4. 404 et 410 ne disent rien du contenu ; un article jamais visible puis retiré répond 404.
5. `openapi.yaml` : union `Bloc` avec discriminant `type`, `image`, `tournoi` et `vedette` annulables ; comparer
   `schema.d.ts` aux types du § 14.
6. `make demo` deux fois de suite : mêmes comptes, mêmes codes courts.
7. Critères du § 12 couverts : sixième vedette (ordre et jeu de données ; le carrousel lui-même est au lot 7), recherche
   sans accents, blocs refusés, contenus non visibles, `/a/<code>`, repli en français.
8. Aucune interface dans ce lot : ni e2e ni contrôle visuel (375 à 1920 px sans objet).

---

### Tâche 1 : app, modèle et articles visibles

**Fichiers :** créer `apps/api/apps/actualites/{__init__,apps,models}.py`, `migrations/{__init__,0001_initial}.py`,
`tests/{__init__,fabriques,test_modele}.py`.

**Interfaces — produit** : `ActualitesConfig(name="apps.actualites")`, `Article`, `Article.objects.visibles()`.

| Champ | Définition |
|---|---|
| `categorie` | `CharField(max_length=12)`, `TextChoices` `Categorie` : `competition` « Compétition », `institution` « Institution », `selection` « Sélection nationale », `communaute` « Communauté » |
| `titre_fr`, `titre_en` | 120 ; `_en` `blank` |
| `chapo_fr`, `chapo_en` | 300 ; `_en` `blank` |
| `corps_fr`, `corps_en` | `JSONField(default=list)` ; `_en` `blank` |
| `image` | FK `images.Image`, `null`, `blank`, `PROTECT`, `related_name="+"` |
| `description_photo_fr/_en`, `legende_fr/_en` | 300, `blank` |
| `credit` | 120, `blank` |
| `signature` | 120, défaut `"Service communication FBSE"` |
| `etat` | 9, `brouillon` (défaut), `publie`, `retire` |
| `publie_le` | `DateTimeField`, `null`, `blank` |
| `vedette` | `BooleanField(default=False)` |
| `tournoi` | FK `tournois.Tournoi`, `null`, `blank`, `SET_NULL`, `related_name="+"` |
| `slug` | `SlugField(max_length=140, unique=True)` |

`visibles()` : `etat="publie"`, `publie_le__lte=timezone.now()`, ordre `("-publie_le", "-pk")`. `__str__` rend le titre
français. `make` ne crée pas de migration : écrire `0001_initial.py` à la main (modèle : `apps/liens/migrations`),
validée par `make migrations-check`.

`fabriques.py` : `creer_article(**champs) -> Article` (fonction typée comme au lot 5, sans factory_boy ; par défaut
publié hier, corps d'un paragraphe, slug unique par `itertools.count`) et `creer_image()` (`enregistrer_image` sur un
JPEG minimal). Tournois et jeux : importer `creer_tournoi` et `creer_jeu` des `tests/fabriques.py` du lot 5.

- [ ] **Étape 1** : tests, voir l'échec :
  `test_visibles_ecarte_brouillon_futur_et_retire` (les quatre états créés, seul le publié passé sort) ;
  `test_visibles_classe_du_plus_recent_au_plus_ancien` ; `test_date_atteinte_a_l_instant` (`publie_le=timezone.now()`
  est visible).
- [ ] **Étape 2** : modèle et migration.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/actualites`, `make migrations-check` ; cocher ; commit.

### Tâche 2 : validation des blocs

**Fichiers :** créer `apps/api/apps/actualites/blocs.py`, `README.md`, `tests/test_blocs.py`.

**Interfaces — produit** :

```python
class ArticleRefuse(Exception): ...
class BlocRefuse(ArticleRefuse):  # attributs langue: Langue, numero: int | None (à partir de 1)
def valider_blocs(blocs: object, langue: Langue) -> list[dict[str, object]]: ...  # copie normalisée
def textes(blocs: list[dict[str, object]]) -> Iterator[str]: ...  # textes visibles, hors blocs image
def verifier_sans_balise(texte: str) -> None: ...  # ArticleRefuse ; sert aussi aux champs simples
def est_lien_autorise(adresse: str) -> bool: ...
```

Message : `Corps (fr), bloc 3 : <motif>` ; liste trop longue ou non-liste : `Corps (fr) : <motif>`.

**Format enregistré** (identique au § 14, sauf l'image, désignée par sa clé ; à documenter dans `README.md`) :

```json
{"type": "paragraphe", "texte": [{"texte": "Le "}, {"texte": "règlement", "gras": true, "lien": "/actualites"}]}
{"type": "intertitre", "niveau": 2, "texte": "…"}
{"type": "citation", "texte": [{"texte": "…"}], "auteur": ""}
{"type": "liste", "numerotee": false, "elements": [[{"texte": "…"}]]}
{"type": "tableau", "colonnes": [{"titre": "Rang", "alignement": "gauche"}], "lignes": [["1"]]}
{"type": "image", "image": 12, "description": "", "legende": "", "credit": ""}
```

**Règles**
- Clés exactes : toute clé absente ou en trop est refusée, à tous les niveaux. Segment : `texte` obligatoire ; `gras`,
  `italique` (booléens) et `lien` facultatifs ; `false` est retiré de la copie rendue. `auteur`, `description`,
  `legende`, `credit` : chaîne obligatoire, vide permise.
- Types stricts : `niveau` est l'entier 2 ou 3 (ni `2.0` ni `True`) ; `image` est un entier (pas un booléen) désignant
  une `Image` existante (une seule requête pour tout le corps) ; `numerotee` est un booléen ; `alignement` :
  `gauche` ou `droite`.
- Vide refusé : liste de segments vide, segment au texte `""`, texte enrichi fait d'espaces seulement, intertitre ou
  titre de colonne blanc, liste sans élément, tableau sans ligne ou dont toutes les cellules sont vides.
- Bornes : 200 blocs ; 5 000 caractères par texte (paragraphe entier, élément de liste, cellule, intertitre, auteur,
  description, légende, crédit) ; 8 colonnes, 100 lignes, chaque ligne de la longueur des colonnes ; 100 éléments de
  liste ; 200 segments par texte ; adresse de lien : 2 000.
- Caractères de contrôle et demi-codets (catégories Unicode `Cc`, `Cs`) refusés : PostgreSQL ne les enregistre pas tous.
- **Aucun HTML** : toute chaîne qui correspond à `<(?:!|/?[A-Za-z][A-Za-z0-9-]*(?:[\s/][^<>]*)?>)` est refusée.
  « score < 3 », « <3 » et « <jean@exemple.bj> » restent permis.
- Liens : page interne (`apps.liens.services.est_interne`), ou adresse qui commence par `https://`, `http://` (avec un
  hôte) ou `mailto:` (avec `@`), sans espace ni `\`.

- [ ] **Étape 1** : tests, voir l'échec :
  `test_accepte_les_six_types` (un corps complet est rendu à l'identique) ;
  `test_refuse` paramétré, chaque cas vérifie `numero == 2` (un bloc valide précède) : type inconnu ; clé `couleur` dans
  le bloc ; clé `html` dans un segment ; clé absente ; chaque cas « vide » ; `niveau` 1, 4, `2.0`, `True` ; `gras="oui"` ;
  image inconnue ; ligne plus courte ; 9 colonnes ; 101 lignes ; 5 001 caractères répartis sur deux segments ; `"\x00"` ;
  `"<script>alert(1)</script>"` dans un segment, une cellule et un auteur ; `"<p>texte</p>"` ; `"<!-- x -->"` ;
  `test_refuse_201_blocs`, `test_refuse_un_corps_qui_n_est_pas_une_liste` ;
  `test_les_chevrons_ordinaires_passent` ;
  `test_liens_autorises` (`/actualites`, `https://exemple.bj/a`, `http://exemple.bj`, `mailto:a@exemple.bj`) et
  `test_liens_refuses` (`javascript:alert(1)`, `JAVASCRIPT:x`, `data:text/html,x`, `//exemple.bj`, `/\exemple.bj`,
  `www.exemple.bj`, `https://`, `ftp://x`, `" https://x"`, `https://x\n`).
- [ ] **Étape 2** : implémenter ; rédiger `README.md` (format, règles, bornes, forme servie, slugs de démonstration).
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/actualites` ; cocher ; commit.

### Tâche 3 : enregistrer un article

**Fichiers :** créer `apps/api/apps/actualites/services.py`, `tests/test_services.py`.

**Interfaces — consomme** `valider_blocs`. **Produit** :

```python
@dataclass(frozen=True, kw_only=True)
class DonneesArticle:
    categorie: str
    titre_fr: str
    chapo_fr: str
    corps_fr: Sequence[object]
    titre_en: str = ""
    chapo_en: str = ""
    corps_en: Sequence[object] = ()
    image: Image | None = None
    description_photo_fr: str = ""   # de même : description_photo_en, legende_fr, legende_en, credit
    signature: str = SIGNATURE
    vedette: bool = False
    tournoi: Tournoi | None = None

def enregistrer_article(donnees: DonneesArticle, article: Article | None = None) -> Article: ...
```

Règles : textes simples débarrassés des espaces de bord, bornés aux tailles du modèle, sans balise ni caractère de
contrôle (`ArticleRefuse` qui nomme le champ) ; catégorie connue ; `titre_fr`, `chapo_fr` et au moins un bloc français
obligatoires ; `corps_en` peut être vide ; signature vide → `SIGNATURE` ; sans image, description, légende et crédit
sont enregistrés vides. Rien n'est écrit ni modifié sur l'objet reçu tant que tout n'est pas validé.

**Slug** : tant que `publie_le` est `None`, recalculé depuis `titre_fr` à chaque enregistrement ; ensuite figé. Remplacer
`œ`→`oe` et `æ`→`ae` (majuscules comprises) avant `django.utils.text.slugify`, qui les supprimerait ; couper à 120 et
retirer les `-` de fin ; vide → `article` ; déjà pris par un autre article → suffixe `-2`, `-3`…

- [ ] **Étape 1** : tests, voir l'échec :
  `test_enregistre_un_brouillon` ; `test_slug_tire_du_titre_francais` (« Cœur d'Ève : la finale » → `coeur-deve-la-finale`) ;
  `test_slug_unique` (`-2`, puis `-3`) ; `test_slug_suit_le_titre_du_brouillon` ; `test_slug_fige_apres_publication`
  (poser `publie_le`) ; `test_reenregistrer_garde_son_slug` ; `test_titre_sans_lettre` ; `test_refuse` paramétré
  (catégorie inconnue, titre blanc, chapô blanc, corps vide, titre de 121, chapô de 301, `<b>` dans le titre) et
  `Article.objects.count() == 0` ; `test_un_refus_ne_change_pas_l_article` (bloc anglais invalide : `langue == "en"`,
  article relu inchangé) ; `test_sans_image_les_textes_de_photo_sont_vides`.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : tests verts ; cocher ; commit.

### Tâche 4 : publier, retirer, lien court

**Fichiers :** modifier `services.py` ; créer `liens.py`, `tests/{test_publication,test_liens}.py`.

**Interfaces — consomme** `apps.liens.services.creer_lien`, `apps.liens.contrat`. **Produit** :

```python
def publier(article: Article, le: datetime | None = None, code: str | None = None) -> Article: ...
def retirer(article: Article) -> Article: ...
# liens.py
PREFIXE = "a"
def trouver(cible: str) -> Contenu | Indisponible: ...   # cible = str(article.pk)
```

`publier`, dans une transaction : `etat=publie`, `publie_le = le or article.publie_le or timezone.now()` ; si l'article
n'a aucun lien `a`, `creer_lien("a", str(pk))` (code tiré au sort) ; puis, si `code`, `creer_lien("a", str(pk), code)`
(le plus récent, donc montré). `CodeDejaPris` et `CodeInvalide` remontent, et rien n'est publié.
`retirer` : seulement un article `publie`, sinon `ArticleRefuse` (un brouillon retiré n'a pas de sens).

`trouver` : cible non numérique ou article absent → `SUPPRIME` ; visible → `Contenu(page=f"/actualites/{slug}", fr=…,
en=…)` ; `retire` avec `publie_le` passé → `SUPPRIME` ; sinon `NON_PUBLIE`. `Texte(titre=titre, surtitre=libellé de la
catégorie)` ; anglais : `Competition`, `Institution`, `National team`, `Community` ; `en=None` si l'article n'est pas
entièrement traduit (`langue_article`, tâche 5 : l'écrire ici, dans `lecture.py`).

- [ ] **Étape 1** : tests, voir l'échec :
  `test_publier_date_et_tire_un_code` ; `test_publier_deux_fois_ne_change_ni_date_ni_code` ;
  `test_publier_avec_un_code_choisi` (deux liens, le plus récent est `sel-tk`) ; `test_code_deja_pris_ne_publie_pas`
  (l'article reste brouillon) ; `test_publier_dans_le_futur` ; `test_retirer` ; `test_retirer_un_brouillon_refuse`.
  Par les routes existantes `GET /api/v1/liens/a/<code>/aller` : `test_lien_publie_redirige` (302, `Location:
  /actualites/<slug>`), pour **chaque** code ; `test_lien_retire_410` ; `test_lien_futur_404` ;
  `test_lien_retire_avant_sa_date_404`. Sur `/api/v1/liens/a/<code>?langue=en` : `test_titre_anglais_si_traduit`,
  `test_titre_francais_sinon`. `test_cible_illisible_supprimee` (`trouver("x")`).
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/actualites apps/api/apps/liens"` ; cocher ; commit.

### Tâche 5 : lecture

**Fichiers :** modifier `lecture.py` ; créer `tests/test_lecture.py`.

**Interfaces — consomme** `lire_langue`, `langue_servie`, `traduit`, `textes`. **Produit** :

```python
PAR_PAGE = 6
def langue_article(article: Article, demandee: Langue) -> Langue: ...
def traduit_en() -> Q: ...                               # même règle, en SQL
def minutes(article: Article, servie: Langue) -> int: ...
@dataclass(frozen=True)
class Page: vedette: Article | None; articles: list[Article]; page: int; total: int
def lister(categorie: str, q: str, page: str, langue: Langue) -> Page: ...
def lies(article: Article) -> list[Article]: ...
def etat_public(slug: str) -> Article | Absent: ...      # Absent d'apps.liens.services
def code_courant(article: Article) -> str: ...           # lien « a » : ("-cree_le", "-pk")
```

- `langue_article` : `langue_servie(article, ["titre", "chapo", "corps", "description_photo", "legende"], demandee)`.
  Pour le lot 1, une liste vide n'est pas « remplie » : un `corps_en` vide donne `"fr"` (un test le prouve).
- `minutes` : `chapo` et `textes(corps)` de la langue servie ; les segments d'un même texte sont collés avant le
  découpage (un mot à moitié en gras compte une fois) ; `max(1, ceil(mots / 200))`. Les blocs image ne comptent pas.
- `lister` : catégorie inconnue → ignorée. `q` : retirer `\x00`, couper à 100, `split()` ; **chaque** mot est dans le
  titre **ou** le chapô de la langue servie (`__unaccent__icontains`) : avec `en`, champs `_en` des articles
  `traduit_en()`, champs `_fr` des autres. Sans filtre ni mot, la vedette visible la plus récente est retirée de la
  grille de **toutes** les pages et rendue seulement en page 1 ; `total` ne la compte pas. `page` illisible ou < 1 → 1 ;
  au-delà de la dernière → dernière ; aucun résultat → 1.
- `lies` : 3 visibles autres que l'article, même catégorie d'abord, puis les plus récents.
- `etat_public` : visible → l'article ; `retire` avec `publie_le` passé → `Absent.SUPPRIME` ; sinon `INTROUVABLE`.

- [ ] **Étape 1** : tests, voir l'échec :
  `test_langue_article` paramétré (tout traduit ; titre, chapô, corps, description ou légende manquant → `fr`) ;
  `test_traduit_en_concorde_avec_langue_article` (mêmes cas, en base) ; `test_minutes` (0 et 200 mots → 1 ; 201 → 2) ;
  `test_mot_coupe_par_le_gras` ; `test_recherche_sans_accents_ni_casse` (« SELECTION » trouve « sélection », et
  l'inverse) ; `test_tous_les_mots` ; `test_recherche_dans_la_langue_servie` (article traduit : le mot français ne le
  trouve plus en `en` ; non traduit : il le trouve) ; `test_caracteres_de_motif` (`%`, `_`, `\` pris à la lettre) ;
  `test_q_coupee_a_100` ; `test_q_avec_octet_nul` ; `test_vedette_hors_de_la_grille_sur_toutes_les_pages` (14 articles :
  pages de 6, 6, 1 ; `total == 13`) ; `test_filtre_sans_vedette` (elle revient dans la grille) ;
  `test_page_hors_bornes` (`"0"`, `"-1"`, `"abc"`, `"999999999999999999999"`, `""`) ; `test_non_visibles_absents`
  (vedette, grille, recherche, liés) ; `test_lies_meme_categorie_puis_recents` ; `test_etat_public` paramétré
  (inconnu, brouillon, futur, retiré passé, retiré futur, publié).
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : tests verts ; cocher ; commit.

### Tâche 6 : sérialiseurs, routes et schéma

**Fichiers :** créer `serializers.py`, `views.py`, `urls.py`, `tests/{test_api_liste,test_api_article,test_schema}.py` ;
régénérer `apps/api/openapi.yaml` et `apps/web/src/api/schema.d.ts`.

**Interfaces — consomme** `ImageSerializer`, tâche 5. **Produit** :

- `ArticleResumeSerializer(instance, many=…, context={"langue": langue})` : **`context["langue"]` est la langue
  demandée**, la langue servie se calcule article par article. Le lot 7 l'emploie ainsi ; lui fournir des articles avec
  `select_related("image")`.
- `GET /api/v1/actualites` (`lister_actualites`) → composant `ListeActualites`, forme `Liste` du § 14.
- `GET /api/v1/actualites/<slug:slug>` (`lire_article`) → `Article` ; 404 et 410 → `ErreurArticle {detail}`.
- `GET /api/v1/etats/actualites` → 204 ; `GET /api/v1/etats/actualites/<slug:slug>` → 204, 404, 410, corps vide.

Vues de liste et d'article : `APIView`, `authentication_classes = []`, `AllowAny`. Routes d'état : vues Django simples
`require_safe` (aucune négociation, jamais de 406 ; comme `aller` des liens), hors schéma. Toutes sous `never_cache`.
Paramètres déclarés au schéma : `PARAMETRE_LANGUE` (de `apps.noyau.traduction`), et `categorie`, `q`, `page` en chaînes
libres. `lire_langue` lève `ValidationError` (400), chaîne vide et `EN` compris.

Forme servie : ordre et noms du § 14. `publie_le` : `DateTimeField` (ISO 8601). Bloc image : la clé est remplacée par
l'objet `Image` (une requête pour tout le corps ; image disparue → bloc omis). `description_photo`, `legende`, `credit`
valent `""` sans image. `tournoi` : `null` s'il manque, est `brouillon` ou `annule` ; sinon `slug`, `nom` et `lieu`
traduits (`langue_servie(tournoi, ["nom", "lieu"], …)`, rendue dans `langue`), `code` du `premier_jeu` (`""` sans jeu),
`debut` avec le champ DRF qui correspond à son type dans le modèle. `lien` : `{prefixe: "a", code: code_courant(...)}`.

**Schéma** : un sérialiseur par bloc (`BlocParagrapheSerializer`… → composants `BlocParagraphe`, `BlocIntertitre`,
`BlocCitation`, `BlocListe`, `BlocTableau`, `BlocImage`), `SegmentSerializer` (`gras`, `italique`, `lien` :
`required=False`), `ColonneTableauSerializer` ; `corps` annoté par `extend_schema_field(PolymorphicProxySerializer(
component_name="Bloc", serializers={"paragraphe": …, …}, resource_type_field_name="type", many=True))`. `type` de chaque
bloc et `niveau` : schéma **en ligne** par `extend_schema_field` (comme le lot 7), par exemple
`{"type": "string", "enum": ["paragraphe"]}` et `{"type": "integer", "enum": [2, 3]}` ; six `ChoiceField` nommés `type`
entreraient en collision. `image` (résumé), `vedette`, `tournoi` : `allow_null=True`. **À vérifier** (rien n'est installé
sur l'hôte) : `many=True` et le traitement des énumérations par drf-spectacular 0.30, avec `make generate`, qui échoue à
tout avertissement. Si seul `ENUM_NAME_OVERRIDES` en lève un (`config/settings.py`, hors lot), s'arrêter et le signaler.

- [ ] **Étape 1** : tests, voir l'échec (égalité de la réponse complète au moins une fois par route) :
  `test_liste_forme_exacte` ; `test_liste_filtre_recherche_page` (les trois combinés) ;
  `test_liste_valeurs_inconnues_repondent_200` ; `test_langue_inconnue_400` ; `test_article_forme_exacte` (avec photo,
  tournoi, liés, lien, les six blocs) ; `test_article_non_traduit_sert_le_francais` (`?langue=en` → `langue == "fr"`) ;
  `test_article_traduit` ; `test_tournoi_brouillon_ou_annule_masque` ; `test_404_et_410` (brouillon et futur ne se
  distinguent pas d'un slug inconnu) ; `test_etats` paramétré (statut et `content == b""`) ;
  `test_etats_acceptent_text_html` ; `test_pas_de_cache` ; `test_lecture_anonyme_seulement` (POST → 405).
  `test_schema.py` (`SchemaGenerator().get_schema(request=None, public=True)`) : `Bloc.oneOf` a six références,
  `Bloc.discriminator.propertyName == "type"` ; chaque bloc n'admet qu'une valeur de `type` (en suivant les `$ref`) ;
  `Article.required` contient toutes les clés du § 14 ; `Segment.required == ["texte"]` ; `image`, `tournoi` et
  `vedette` sont `nullable`.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make generate` ; relire `schema.d.ts` (`Bloc` est une union discriminée, `| null` aux bons
  endroits) ; `make typecheck` ; tests verts ; cocher ; commit (générés compris).

### Tâche 7 : données de démonstration

**Fichiers :** créer `demo.py`, `demo_articles.py` (données), `tests/test_demo.py`.

**Interfaces — consomme** `enregistrer_article`, `publier`, `retirer`, `photo_demo`, `apps.tournois.demo.charger()`.

**Ordre de chargement** : `donnees_demo` suit l'ordre alphabétique des apps ; `actualites` passe **avant** `images`,
`jeux`, `liens` et `tournois`. `charger()` commence donc par appeler `apps.tournois.demo.charger()`, qui charge lui-même
les jeux (plan du lot 5 ; relançable par `update_or_create`, rappelé ensuite). Si le code fusionné diffère, s'arrêter et
le signaler. `photo_demo(n)` s'appelle directement (une seule image par numéro).

`photo_demo` prépare elle-même le bucket (lot 1) : rien à faire ici, bien que `actualites` passe avant `images`.

Relançable : un article dont le slug attendu existe est laissé tel quel (ni republication ni nouveau code). Tournoi de
l'article 30a : slug `open-national-tekken-8-etape-3` (lot 5). Dates à 10 h, fuseau du projet. Chaque article a chapô et
corps français, et leur traduction anglaise (rédigée ici, relue par le porteur avant la spec 8), sauf le numéro 10.

| # | Date | Cat. | Titre français | Vedette | Photo | Particularité |
|---|---|---|---|---|---|---|
| 1 | 2026-10-05 | competition | Kpakpato remporte l'étape 2 du circuit Tekken | | 2 | |
| 2 | 2026-10-02 | selection | La sélection Tekken dévoilée pour les Championnats d'Afrique | oui | 1 | article 30a, code `sel-tk` |
| 3 | 2026-09-29 | competition | La Coupe du Bénin EA FC 27 ouvre ses inscriptions | | 3 | |
| 4 | 2026-09-28 | institution | Assemblée générale : le règlement sportif 2027 adopté | oui | 5 | |
| 5 | 2026-09-21 | communaute | Le Borgou ouvre sa ligue départementale | oui | 1 | |
| 6 | 2026-09-18 | competition | Coupe du Bénin EA FC 27 : 128 places à prendre | oui | 3 | |
| 7 | 2026-09-15 | selection | Stage national : 12 joueurs convoqués | oui | 4 | |
| 8 | 2026-09-12 | institution | Rejoindre la FBSE : l'adhésion passe en ligne | oui | 2 | sixième vedette |
| 9 | 2026-09-08 | communaute | Girls Level Up lance un tournoi féminin mensuel | | aucune | sans photo |
| 10 | 2026-09-05 | competition | Ligue du Littoral : la sixième journée en résumé | | 4 | non traduit |
| 11–21 | du 2026-08-31 au 2026-06-30, décroissantes | les quatre en alternance | titres fictifs distincts, au choix | | 1 à 5 en rotation | |
| 22 | aucune | institution | Projet de calendrier 2027 | | 5 | brouillon |
| 23 | 2099-01-01 | competition | Finale nationale : le programme | | 3 | futur |
| 24 | 2026-07-01 | communaute | Ancien appel aux bénévoles | | 2 | publié puis retiré |

**Article 30a** : chapô, paragraphes, intertitres 2 « Une liste issue du classement » et 3 « Le programme de
préparation », citation (auteur « Directeur technique national »), liste à puces de trois éléments, tableau (Rang,
Joueur, Département à gauche ; Points à droite ; cinq lignes), image (`photo_demo(3)`, légende « Zangbéto, finaliste des
Championnats d'Afrique 2026, sera le leader de la sélection. »), légende de la photo principale « Les sélectionnés lors du
stage de septembre au Palais des Sports. », crédit « FBSE » : textes **recopiés** de `design/source/Actualites.dc.html`
(balisage 30a et `renderVals()`, `tbl`). Ajouter dans un paragraphe un segment en gras, un en italique et un lien interne
`/actualites`, pour que chaque style soit visible.

- [ ] **Étape 1** : tests, voir l'échec :
  `test_charger_sur_base_vide` (appel d'`apps.actualites.demo.charger()` seul : 24 articles, 6 vedettes visibles,
  1 brouillon, 1 futur, 1 retiré, au moins un sans photo, un visible non traduit, et l'article 30a a le tournoi `open-national-tekken-8-etape-3`) ;
  `test_charger_deux_fois` (mêmes nombres d'articles et de liens, mêmes codes) ; `test_article_complet` (les six types,
  les trois styles, code courant `sel-tk`, chaque corps repasse `valider_blocs`) ; `test_grande_image_est_l_article_30a`
  (`lister("", "", "1", "fr").vedette`) ; `test_liste_et_detail_repondent` (chaque article visible → 200, `fr` et `en`).
- [ ] **Étape 2** : implémenter ; noter dans `README.md` les slugs des articles 2
  (`la-selection-tekken-devoilee-pour-les-championnats-dafrique`), 10, 22, 23 et 24, que les lots 12 et 13 emploient.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/actualites apps/api/apps/noyau/tests/test_demo.py"`, puis
  `make demo` deux fois ; cocher ; commit.

---

### Tâche 8 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/api/apps/actualites apps/api/apps/liens apps/api/apps/noyau apps/api/apps/tournois"`.
- [ ] `make coverage-diff BASE=feature/accueil-actualites` : 100 % du code modifié.
- [ ] `make check-generated` et `make migrations-check`.
- [ ] e2e : sans objet (profil `api`, aucune page).
- [ ] Périmètre : `make devteam-perimetre LOT=6-actualites PLAN=docs/superpowers/plans/accueil-actualites/6-actualites.md BASE=origin/feature/accueil-actualites` ;
  attendu : « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée, jamais le plan modifié pour la faire
  disparaître).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
