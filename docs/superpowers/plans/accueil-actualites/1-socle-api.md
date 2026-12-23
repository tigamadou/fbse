# Accueil et actualités, lot 1-socle-api — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : livrer les trois mécanismes communs de l'API dont les lots 5, 6 et 7 ont besoin : contenus traduits,
recherche sans accents, images (vérification, nettoyage, déclinaisons), avec les cinq photos de démonstration.

**Architecture** : `apps/noyau/traduction.py` porte les règles de langue, une migration de `noyau` active l'extension
PostgreSQL `unaccent`, et une nouvelle app `apps/images` porte le modèle `Image`, le service `enregistrer_image`, le
composant OpenAPI `Image` et les photos de démonstration. Les déclinaisons sont produites à l'envoi, dans la requête de
l'appelant (pas de tâche Celery : le contrat rend un objet `Image` complet). Aucune route n'est ajoutée.

**Stack** : Django 6.1, Django REST framework, drf-spectacular, PostgreSQL 18, stockage S3, Pillow (nouvelle
dépendance), Python 3.14, pytest.

**Spec** : `docs/superpowers/specs/2026-12-23-2a-accueil-actualites.md` (§ 5, § 9, § 14 « Organisation du travail » ;
elle fait autorité). Plan de la mission `accueil-actualites`, lot 1 sur 14.

## Exécution

- **Mission** : `accueil-actualites` · **Issue** : à créer
- **Branche** : `feature/accueil-actualites-1-socle-api` · **Base** : `feature/accueil-actualites` · **Profil** : api
- **Dépendances** : aucune.
- Toutes les commandes se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne, Conventional
  Commits en français, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon, aucun commit sans
  demande explicite. Jamais de commit sur `develop` ni sur une branche protégée, jamais de `--force`, jamais de
  `--no-verify`.

## Avancement

Statut : 🟡 en cours · Prochaine tâche : 6

- [x] **Tâche 1** Contenus traduits · `feature/accueil-actualites-1-socle-api`
- [x] **Tâche 2** Recherche sans accents
- [x] **Tâche 3** Pillow, app `images`, vérification et nettoyage d'une image
- [x] **Tâche 4** Modèle `Image`, déclinaisons, image de partage, stockage
- [x] **Tâche 5** `ImageSerializer`, composant OpenAPI `Image`
- [ ] **Tâche 6** Photos de démonstration
- [ ] **Tâche 7** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours
de tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la suite.

## Fichiers du lot (exclusifs)

- `apps/api/apps/images/**` [nouveau]
- `apps/api/apps/noyau/**`
- `apps/api/config/settings.py`
- `apps/api/pyproject.toml`
- `apps/api/uv.lock`
- `docs/superpowers/plans/accueil-actualites/1-socle-api.md` (ce plan : Avancement)

## Fichiers en lecture seule

`apps/api/conftest.py`, `apps/api/config/{decouverte,settings_test,urls}.py`, `apps/api/garde_fou.py`,
`apps/api/apps/{liens,comptes,courriel}/**`, `apps/api/openapi.yaml` (ne change pas dans ce lot), `design/**`,
`docker/**`, `compose.*.yml`, `Makefile`, `make/**`.

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base, de l'ORM, du stockage S3 ni de Pillow ; les images
  de test sont fabriquées par `apps/images/tests/fabriques.py`. Ne jamais modifier le code de production pour faire
  passer un mauvais test : le signaler. Couverture de 100 % du code modifié. Ni `retry` ni attente fixe.
- `filterwarnings = ["error"]` : tout avertissement fait échouer un test. Le corriger, ne pas le filtrer.
- `mypy --strict` et `ruff` (ligne de 120) passent. Messages et docstrings en français.
- Sur la machine : `docker`, `make`, `git`, `gh` seulement.
- Dépôt public : aucune donnée réelle (coordonnées GPS de test inventées).
- Contrats du § 14, à l'identique (chemins relatifs à `apps/api/`) :
  ```python
  # apps/noyau/traduction.py ; champs suffixés _fr et _en
  Langue = Literal["fr", "en"]
  def lire_langue(request: Request) -> Langue: ...                     # ?langue=, français à défaut ; valeur inconnue : 400
  def langue_servie(objet: object, champs: Sequence[str], langue: Langue) -> Langue: ...
      # « en » seulement si chaque champ rempli en français l'est aussi en anglais
  def traduit(objet: object, champ: str, servie: Langue) -> str: ...

  # apps/images ; modèle Image (original privé, déclinaisons publiques), sans description : elle appartient à l'usage
  def enregistrer_image(contenu: bytes) -> Image: ...                  # services.py ; ImageRefusee si le contenu ne convient pas
  class ImageSerializer: ...                                           # serializers.py ; composant OpenAPI « Image »
  def photo_demo(numero: int) -> Image: ...                            # demo.py ; 1 à 5, une seule image par numéro
  ```
  Forme JSON de `Image` :
  `{ adresse: string; largeur: number; hauteur: number; partage: string; declinaisons: {largeur; adresse}[] }`.

## Points de revue

1. Critères du § 12 couverts : « une photo contenant une position GPS n'en a plus dans ses déclinaisons ; un faux JPEG
   est refusé » (tâches 3 et 4). « « selection » trouve « sélection » » : ce lot livre et prouve le mécanisme (tâche 2) ;
   la recherche des actualités relève des lots 6 et 12.
2. L'**original** est conservé octet pour octet, dans le préfixe privé : il garde ses métadonnées, GPS comprise. Seuls les
   fichiers publics sont nettoyés. À confirmer par le porteur.
3. Aucune image refusée n'écrit quoi que ce soit, ni en base ni dans le bucket.
4. Une photo de téléphone au format MPO (JPEG à plusieurs vues) est acceptée : la restriction porte sur les décodeurs
   (`formats=`), jamais sur `image.format == "JPEG"`.
5. « Sans jamais l'agrandir » vaut pour les WebP. L'image de partage, de taille imposée, agrandit une source plus petite.
6. Une image enregistrée puis abandonnée (transaction annulée) laisse des fichiers orphelins dans le bucket : accepté,
   aucun nettoyage dans cette mission.
7. Les adresses de `Image` sont des chemins relatifs (`/media/…`) : le lot 13 les complète avec l'adresse du site pour
   les balises de partage.
8. Interface : aucune. Test navigateur et contrôle visuel **sans objet**.

---

### Tâche 1 : contenus traduits

**Fichiers :**
- Créer : `apps/api/apps/noyau/traduction.py`
- Test : `apps/api/apps/noyau/tests/test_traduction.py`

**Interfaces :**
- Produit : `Langue`, `lire_langue`, `langue_servie`, `traduit` (signatures ci-dessus), et en plus
  `PARAMETRE_LANGUE = OpenApiParameter("langue", str, enum=["fr", "en"], description="Français à défaut")`, à reprendre
  par les vues des lots 6 et 7 dans `extend_schema`.

Règles :
- `lire_langue` : paramètre absent → `"fr"` ; `fr` ou `en` → tel quel ; tout le reste, **chaîne vide et `EN` compris**,
  lève `rest_framework.exceptions.ValidationError({"langue": [...]})` (DRF en fait un 400).
- « Rempli » : valeur vraie ; pour une chaîne, non vide après `strip()`. `None`, `""`, `"  "` et `[]` ne le sont pas (le
  corps d'un article est une liste de blocs).
- `langue_servie` rend `"en"` si `langue == "en"` et qu'aucun champ n'est rempli en `_fr` et vide en `_en`. Un champ vide en
  français est ignoré. Les noms de `champs` sont sans suffixe.
- `traduit` rend `getattr(objet, f"{champ}_{servie}")`, ou `""` si la valeur est `None`. Il ne sert qu'aux textes : le
  corps se lit directement (`article.corps_en`).

- [ ] **Étape 1** : écrire les tests, les voir échouer. Objets : un `dataclass` local avec `titre_fr/en`, `legende_fr/en`,
  `corps_fr/en`. Requêtes : `APIRequestFactory`.
  - `test_sans_parametre_la_langue_est_le_francais`, `test_la_langue_demandee_est_lue` (paramétré `fr`, `en`).
  - `test_une_langue_inconnue_donne_400` (paramétré `de`, `""`, `EN`) : une `APIView` locale (`AllowAny`) qui appelle
    `lire_langue` répond 400 avec la clé `langue`.
  - `test_anglais_servi_si_tout_est_traduit`, `test_francais_servi_si_un_champ_rempli_manque_en_anglais` (paramétré `""`,
    `"   "`, `None`), `test_un_corps_anglais_vide_ramene_au_francais` (`[]`),
    `test_un_champ_vide_en_francais_n_empeche_pas_l_anglais`, `test_le_francais_demande_reste_le_francais`.
  - `test_traduit_rend_le_champ_de_la_langue_servie`, `test_traduit_rend_une_chaine_vide_pour_une_valeur_absente`.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/noyau"` vert ; cocher ; commit
  `feat(api): ajoute la lecture de la langue et la bascule des contenus traduits`.

---

### Tâche 2 : recherche sans accents

**Fichiers :**
- Créer : `apps/api/apps/noyau/migrations/__init__.py`, `apps/api/apps/noyau/migrations/0001_unaccent.py`
- Modifier : `apps/api/config/settings.py`
- Test : `apps/api/apps/noyau/tests/test_recherche.py`

**Interfaces :**
- Produit : la recherche `champ__unaccent__icontains` sur tout champ texte, pour le lot 6. La transformation `unaccent`
  est bilatérale : le terme cherché perd aussi ses accents.

Détails : ajouter `"django.contrib.postgres"` à `INSTALLED_APPS`, après `django.contrib.sessions`. La migration contient la
seule opération `django.contrib.postgres.operations.UnaccentExtension()`, sans dépendance. **Lot 6** : la migration
initiale d'`actualites` n'en a besoin que si elle crée un index sur `unaccent` ; dans ce cas, dépendre de
`("noyau", "0001_unaccent")`.

À vérifier avant d'écrire (dans le conteneur `api`, avec la commande `API` de la tâche 3) :
`python -c "import django.contrib.postgres.operations as o, django.contrib.postgres.lookups as l; print(o.UnaccentExtension, l.Unaccent.bilateral)"`
(précédé de `django.setup()` si l'import le demande).

- [ ] **Étape 1** : tests `django_db`, sur `get_user_model()` (aucun modèle de test à créer), les voir échouer :
  - `test_un_terme_sans_accent_trouve_un_texte_accentue` : créer `sélection@fbse.test` ;
    `filter(email__unaccent__icontains="SELECTION")` le trouve.
  - `test_un_terme_accentue_trouve_un_texte_sans_accent` : créer `selection@fbse.test`, chercher `"Sélect"`.
  - `test_un_autre_terme_ne_trouve_rien`.
- [ ] **Étape 2** : réglage et migration.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/noyau"` et `make migrations-check` verts ; cocher ; commit
  `feat(api): active la recherche sans accents`.

---

### Tâche 3 : Pillow, app `images`, vérification et nettoyage

**Fichiers :**
- Modifier : `apps/api/pyproject.toml`, `apps/api/uv.lock`
- Créer : `apps/api/apps/images/{__init__,apps,services}.py`,
  `apps/api/apps/images/tests/{__init__,fabriques,test_preparation}.py`

**Interfaces :**
- Produit, dans `services.py` :
  ```python
  class ImageRefusee(Exception): ...                       # message français, affichable au rédacteur
  POIDS_MAX = 10 * 1024 * 1024
  PIXELS_MAX = 40_000_000
  def preparer(contenu: bytes) -> ImagePIL.Image: ...      # vérifiée, redressée, RGB ou RGBA, sans aucune métadonnée
  ```
  Importer Pillow sous le nom `ImagePIL` : `Image` est le modèle.
- Produit, dans `tests/fabriques.py` :
  `octets_image(largeur=64, hauteur=48, format="JPEG", mode="RGB", couleur=…, **options_de_save) -> bytes`.

Ordre des contrôles de `preparer` :
1. `len(contenu) > POIDS_MAX` → refus, avant tout décodage.
2. `ImagePIL.open(BytesIO(contenu), formats=("JPEG", "PNG", "WEBP"))`.
3. `largeur * hauteur > PIXELS_MAX` → refus, **avant** `load()`.
4. `load()`, puis `ImageOps.exif_transpose`. D'une image animée, seule la première vue est gardée.
5. Couleurs : un profil ICC présent est converti en sRGB (`ImageCms.profileToProfile`), sinon les photos Display P3 des
   téléphones ternissent ; un profil illisible est ignoré. La transparence (`has_transparency_data`) donne `RGBA`, le reste
   `RGB` (CMJN, gris et palette compris). Un PNG gris 16 bits (mode `I…`) est ramené à 8 bits par division avant
   conversion, sans quoi il sort blanc.
6. `image.info.clear()` : EXIF, XMP, ICC et commentaire ne doivent pas être repris à l'enregistrement.

Toute exception de décodage devient `ImageRefusee` : `OSError` (dont `UnidentifiedImageError`), `SyntaxError`,
`ValueError`, `ImagePIL.DecompressionBombError` et `ImagePIL.DecompressionBombWarning`. Ne pas modifier
`ImagePIL.MAX_IMAGE_PIXELS`.

- [ ] **Étape 1** : ajouter la dépendance, sans `make build` préalable (le conteneur `api` a `uv`, et `apps/api` y est
  monté) :
  ```bash
  API="docker compose --env-file .agent.env -p fbse-ag-1-socle-api -f compose.apps.yml -f compose.agent.yml run --rm -T --no-deps api"
  $API uv add --no-sync 'pillow>=12,<13'
  make build
  make up
  ```
  Vérifier : `git diff` ne touche que la ligne de dépendance et les entrées `pillow` du verrou ; le verrou liste des roues
  `cp314` ; `$API python -c "from PIL import features; print(features.check('webp'), features.check('littlecms2'), features.check('jpg'))"`
  affiche trois `True`. Sinon, s'arrêter et le signaler (aucune modification du Dockerfile). Borne `<13` à vérifier : si la
  dernière version stable est plus récente, la prendre et le noter dans la PR. Relever la licence (MIT-CMU attendue) dans la
  PR.
- [ ] **Étape 2** : écrire les tests de `preparer`, les voir échouer :
  - `test_les_formats_admis_sont_acceptes` (paramétré JPEG, PNG, WebP).
  - `test_une_photo_mpo_de_telephone_est_acceptee` : `format="MPO", save_all=True, append_images=[…]`.
  - `test_un_faux_jpeg_est_refuse` (paramétré : `b"\xff\xd8\xff\xe0" + b"faux" * 100`, texte brut, contenu vide, JPEG
    tronqué à la moitié).
  - `test_un_format_non_admis_est_refuse` (GIF, BMP, TIFF réels, et un SVG en texte).
  - `test_plus_de_10_mo_est_refuse` : JPEG valide complété de zéros à `POIDS_MAX + 1`, message citant « 10 Mo » ;
    `test_10_mo_exactement_sont_acceptes` : le même à `POIDS_MAX`.
  - `test_plus_de_40_megapixels_est_refuse` : PNG à en-tête forgé 8000 × 5001 (signature, `IHDR`, `IDAT` minime, `IEND`, CRC
    par `zlib.crc32`) ; le message cite « 40 mégapixels », ce qui prouve le refus avant décodage.
  - `test_une_bombe_de_decompression_est_refusee` (paramétré : en-têtes forgés 10 000 × 10 000, zone de l'avertissement, et
    50 000 × 50 000, zone de l'erreur).
  - `test_l_orientation_est_appliquee` : JPEG 400 × 200, moitié gauche rouge et moitié droite bleue, EXIF `0x0112 = 6` ;
    attendu 200 × 400, pixel (100, 50) rouge et (100, 350) bleu.
  - `test_aucune_metadonnee_ne_reste` : JPEG avec GPS (`exif.get_ifd(0x8825)`), XMP et commentaire ; précondition : la
    source rouverte porte bien le GPS ; puis `info == {}` et `not getexif()`.
  - `test_la_transparence_est_conservee` (PNG RGBA et PNG palette avec `transparency`) → mode `RGBA`.
  - `test_une_image_cmjn_est_convertie` → `RGB` ; `test_un_gris_16_bits_garde_ses_valeurs` (gris moyen → pixel ≈ 128).
  - `test_le_profil_de_couleur_est_converti_puis_retire` (profil `ImageCms.createProfile("sRGB")` sérialisé : `RGB`, sans
    `icc_profile`) et `test_un_profil_illisible_est_ignore` (`icc_profile=b"faux"`).
- [ ] **Étape 3** : implémenter `apps.py` (`ImagesConfig`, `name = "apps.images"`, `verbose_name = "Images"`) et
  `preparer`.
- [ ] **Étape 4** : `make test-cible T="apps/api/apps/images"` vert ; cocher ; commit
  `feat(api): vérifie et nettoie les images envoyées`.

---

### Tâche 4 : modèle, déclinaisons, partage, stockage

**Fichiers :**
- Créer : `apps/api/apps/images/models.py`, `apps/api/apps/images/migrations/{__init__,0001_initial}.py`,
  `apps/api/apps/images/tests/test_enregistrement.py`
- Modifier : `apps/api/apps/images/services.py`

**Interfaces :**
- Consomme : `preparer`, `storages["public"]`, stockage par défaut (privé).
- Produit : `enregistrer_image(contenu: bytes) -> Image` et le modèle :

| Champ | Type | Contenu |
|---|---|---|
| `original` | `FileField(upload_to="images/originaux", max_length=200)` | octets reçus, stockage privé par défaut |
| `largeurs_hauteurs` | `JSONField` | `[[480, 270], …]`, largeurs croissantes |
| `dossier` | `CharField(max_length=64, unique=True)` | `images/<uuid4().hex>` |
| `cle_demo` | `PositiveSmallIntegerField(null=True, blank=True, unique=True)` | numéro de photo de démonstration |
| `cree_le` | `DateTimeField(auto_now_add=True)` | |

Propriétés du modèle (lues par le sérialiseur, chemins via `storages["public"].url`) : `declinaisons`
(`list[dict]` `{largeur, adresse}`), `adresse`, `largeur`, `hauteur` (la **plus grande** déclinaison et ses dimensions),
`partage`. Fichiers publics : `<dossier>/<largeur>.webp` et `<dossier>/partage.jpg`. `__str__` rend `dossier`.

Règles :
- Largeurs : `[l for l in (480, 768, 1200, 1920) if l < L] + [min(L, 1920)]`, où `L` est la largeur redressée. Une source
  plus étroite que 1920 garde donc sa pleine largeur, sans agrandissement.
- Hauteur : `max(1, round(H * l / L))`. Une hauteur de déclinaison au-delà de 16 383 (limite de WebP) → `ImageRefusee`.
- WebP : `LANCZOS`, `quality=75`. Le nom du type MIME est déduit de l'extension.
- Partage : `ImageOps.fit` à 1200 × 630 (recadrage centré), transparence posée sur blanc, JPEG `quality=80`,
  `optimize=True`.
- Tout est calculé en mémoire avant la première écriture ; puis les fichiers, puis la ligne.
- Original : extension `jpg`, `png` ou `webp` d'après le format décodé (`MPO` → `jpg`). `preparer` ne rend pas le format :
  le faire rendre par une fonction privée `_ouvrir` partagée, sans changer la signature de `preparer`.

- [ ] **Étape 1** : créer les tests `django_db`, les voir échouer. Lire les fichiers publics avec
  `storages["public"].open(f"{image.dossier}/…")`.
  - `test_quatre_declinaisons_webp_pour_une_grande_image` : source 2000 × 1125 → `[480, 768, 1200, 1920]`, hauteurs
    `[270, 432, 675, 1080]`, chaque fichier rouvert est un WebP aux dimensions annoncées ; `adresse` finit par
    `/1920.webp`, `largeur == 1920`, `hauteur == 1080`.
  - `test_jamais_d_agrandissement` (paramétré : 1000 → `[480, 768, 1000]` ; 768 → `[480, 768]` ; 300 → `[300]`).
  - `test_l_image_de_partage_est_un_jpeg_de_1200_sur_630` (paramétré : paysage, portrait, 300 × 200).
  - `test_la_transparence_du_partage_devient_blanche`.
  - `test_la_position_gps_disparait_de_tous_les_fichiers_publics` : source JPEG avec GPS et XMP contenant
    `MARQUE-SECRETE` ; précondition sur la source ; pour chaque déclinaison **et** le partage : `not getexif()`, ni `exif`,
    `xmp`, `icc_profile`, `comment` dans `info`, et `b"MARQUE-SECRETE"` absent des octets.
  - `test_les_dimensions_suivent_l_orientation` : source 400 × 200 orientation 6 → `largeur 200`, `hauteur 400`.
  - `test_l_original_est_garde_prive_et_intact` : `image.original.read() == contenu` ; nom sous `images/originaux/` ;
    l'adresse S3 directe `…/prive/<nom>` répond 403 (modèle : `adresse_directe` et `code_http` de
    `noyau/tests/test_stockage.py`, à redéfinir dans `tests/fabriques.py`).
  - `test_les_declinaisons_sont_publiques_et_typees` : `…/public/<dossier>/480.webp` répond 200 avec `image/webp`,
    `partage.jpg` avec `image/jpeg`.
  - `test_deux_envois_du_meme_contenu_ont_des_adresses_differentes`.
  - `test_une_image_refusee_n_ecrit_rien` : faux JPEG ; `Image.objects.count() == 0` et liste des clés du bucket inchangée
    (`client_s3().list_objects_v2`).
  - `test_une_image_trop_allongee_est_refusee` : 100 × 20 000.
- [ ] **Étape 2** : écrire le modèle, puis la migration :
  `$API python manage.py makemigrations images`.
- [ ] **Étape 3** : implémenter `enregistrer_image`.
- [ ] **Étape 4** : `make test-cible T="apps/api/apps/images"` et `make migrations-check` verts ; cocher ; commit
  `feat(api): décline les images en WebP et produit l'image de partage`.

---

### Tâche 5 : `ImageSerializer`

**Fichiers :**
- Créer : `apps/api/apps/images/serializers.py`, `apps/api/apps/images/tests/test_serializer.py`

**Interfaces :**
- Consomme : les propriétés d'`Image`.
- Produit : `ImageSerializer(serializers.Serializer[Image])` (champs `adresse`, `largeur`, `hauteur`, `partage`,
  `declinaisons = DeclinaisonSerializer(many=True)`), composants OpenAPI `Image` et `Declinaison`. Les lots 6 et 7 l'emploient
  imbriqué avec `allow_null=True` quand la photo est facultative, et chargent l'image par `select_related` (aucune requête
  propre au sérialiseur).

- [ ] **Étape 1** : tests, les voir échouer :
  - `test_la_forme_est_celle_du_contrat` : `data` d'une image 800 × 600 : clés exactes, adresses commençant par
    `/media/images/`, `declinaisons == [{"largeur": 480, …}, {"largeur": 768, …}, {"largeur": 800, …}]`.
  - `test_une_image_absente_vaut_null` : sérialiseur local avec `photo = ImageSerializer(allow_null=True)` sur un objet dont
    `photo` vaut `None`.
  - `test_le_composant_openapi_s_appelle_image` : `drf_spectacular.generators.SchemaGenerator(patterns=[…])` sur une
    `APIView` locale (`extend_schema(responses=ImageSerializer)`) ; `components.schemas.Image.required` contient les cinq
    champs, `declinaisons.items` référence `Declinaison`.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/images"` et `make check-generated` verts (aucune route : contrat
  inchangé) ; cocher ; commit `feat(api): décrit une image dans les réponses de l'API`.

---

### Tâche 6 : photos de démonstration

**Fichiers :**
- Créer : `apps/api/apps/images/photos/hero-{1..5}.jpg`, `apps/api/apps/images/photos/CREDITS.md`,
  `apps/api/apps/images/demo.py`, `apps/api/apps/images/tests/test_demo.py`

**Interfaces :**
- `photo_demo` prépare elle-même le bucket (`preparer_bucket()`) avant de créer une image : `actualites` et `tournois`
  l'appellent, et `actualites` se charge **avant** `images` (ordre alphabétique).
- Produit : `photo_demo(numero: int) -> Image` (1 à 5, sinon `ValueError`) et `charger() -> None`.
  `charger()` est **obligatoire** : `donnees_demo` l'appelle sur tout module `demo` découvert. Il prépare le bucket
  (`preparer_bucket()`, relançable : `make demo` n'exécute pas `preparer_stockage`), puis charge les cinq photos.
- `photo_demo` rend l'image dont `cle_demo == numero` ; à défaut elle lit `photos/hero-<numero>.jpg`, appelle
  `enregistrer_image`, pose `cle_demo`. Les lots 5 et 6 peuvent l'appeler dans n'importe quel ordre.

- [ ] **Étape 1** : copier les photos avec `git` seul, puis contrôler les empreintes (identiques deux à deux) :
  ```bash
  mkdir -p apps/api/apps/images/photos
  for n in 1 2 3 4 5; do git cat-file blob HEAD:design/img/hero-$n.jpg > apps/api/apps/images/photos/hero-$n.jpg; done
  git hash-object apps/api/apps/images/photos/hero-*.jpg
  git ls-files -s design/img
  ```
  `CREDITS.md` reprend le tableau des sources et licences de `design/img/CREDITS.md`. Aucun autre fichier de `design/`.
- [ ] **Étape 2** : tests `django_db`, les voir échouer :
  - `test_les_cinq_photos_se_chargent` : `charger()` → 5 images, `cle_demo` de 1 à 5.
  - `test_une_seule_image_par_numero` : `photo_demo(1).pk == photo_demo(1).pk`, `count() == 1`, aucun nouveau fichier au
    second appel.
  - `test_relancable` : `charger()` deux fois → 5 images.
  - `test_un_numero_hors_liste_est_refuse` (paramétré 0, 6).
  - `test_les_photos_tiennent_dans_le_budget` : pour les cinq, déclinaisons 768 et 1200 ≤ 120 × 1024 octets (§ 9 : première
    photo du carrousel en 375 px) et `partage.jpg` ≤ 300 × 1024 octets (aperçu WhatsApp).
- [ ] **Étape 3** : implémenter. Si le budget échoue, baisser la qualité WebP, **pas en dessous de 65**, et le noter dans la
  PR ; au-delà, signaler sans toucher au test.
- [ ] **Étape 4** : `make test-cible T="apps/api/apps/images apps/api/apps/noyau"` et `make demo` (deux fois de suite) verts ;
  cocher ; commit `feat(api): ajoute les photos de démonstration`.

---

### Tâche 7 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/api"` : toute l'API, réglage `django.contrib.postgres` compris.
- [ ] `make coverage-diff BASE=feature/accueil-actualites` : 100 % du code modifié.
- [ ] `make check-generated` et `make migrations-check` verts.
- [ ] e2e : sans objet (profil `api`, aucune interface) ; la CI de la PR les lance.
- [ ] Périmètre :
  `make devteam-perimetre LOT=1-socle-api PLAN=docs/superpowers/plans/accueil-actualites/1-socle-api.md BASE=origin/feature/accueil-actualites` ;
  attendu : « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée, jamais le plan modifié pour la faire
  disparaître).
- [ ] La PR signale : après fusion, `make build` puis `make up` sur la pile principale et le worktree d'intégration
  (nouvelle dépendance).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
