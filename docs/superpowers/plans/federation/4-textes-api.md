# Textes officiels, API — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : l'app `textes` garde les documents officiels, refuse les faux PDF et les classeurs à macros, ne met en
ligne que les documents publiés, en téléchargement forcé sous un nom lisible, et sert la liste filtrée
`GET /api/v1/federation/textes` avec sa route d'état.

**Architecture** : app Django `apps/textes` sur le modèle d'`apps/actualites`. L'original reste dans le stockage privé ;
publier en copie un exemplaire sous `public/textes/<jeton>/<nom lisible>`, avec `Content-Disposition` posé sur l'objet.
Retirer ou remplacer supprime cet objet : l'ancienne adresse ne répond plus. Aucune route d'écriture, aucune dépendance
nouvelle (`zipfile`, `xml.etree` de la bibliothèque standard).

**Stack** : Django 6.1, DRF, drf-spectacular 0.30, django-storages, PostgreSQL 18 (`unaccent`), pytest.

**Spec** : `docs/superpowers/specs/2026-12-24-2b-federation.md` (§ 7, § 11, § 12, § 13 et § 16 « Organisation du
travail » ; elle fait autorité). Plan de la mission `federation`, lot `4-textes-api` sur 15.

## Exécution

- **Mission** : `federation` · **Issue** : à créer
- **Branche** : `feature/federation-4-textes-api` · **Base** : `feature/federation` · **Profil** : api
- **Dépendances** : aucune. Les lots 3, 5, 6 et 7 écrivent aussi les deux fichiers générés : en conflit, prendre un
  côté, `make generate`, puis `make check-generated`.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne, Conventional
  Commits en français, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon, aucun commit
  sans demande explicite. Jamais de commit sur `develop`, `main` ou `feature/federation`, jamais de `--force`, jamais de
  `--no-verify`.

## Avancement

Statut : ✅ terminé · Prochaine tâche : aucune

- [x] **Tâche 1** Contrôle du contenu des fichiers · `feature/federation-4-textes-api`
- [x] **Tâche 2** Modèle, migration et enregistrement en brouillon
- [x] **Tâche 3** Publication, retrait, remplacement et téléchargement forcé
- [x] **Tâche 4** Liste publique, route d'état et contrat OpenAPI
- [x] **Tâche 5** Données de démonstration et passage par le proxy
- [x] **Tâche 6** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours
de tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la prochaine
étape.

## Fichiers du lot (exclusifs)

- `apps/api/apps/textes/**` [nouveau]
- `apps/api/openapi.yaml` (généré : `make generate`)
- `apps/web/src/api/schema.d.ts` (généré : `make generate`)
- `docs/superpowers/plans/federation/4-textes-api.md` (ce plan : Avancement)

## Fichiers en lecture seule

- `apps/api/apps/noyau/**` (`stockage.py`, `traduction.py`), `apps/api/apps/actualites/**` (modèle à reprendre),
  `apps/api/config/**`, `apps/api/conftest.py`, `apps/api/pyproject.toml`, `apps/api/uv.lock`
- `docker/Caddyfile` (sa protection de `/media/` **n'est pas affaiblie**), `compose*.yml`, `Makefile`, `make/**`
- Tout `apps/web/**` hors `schema.d.ts`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue** (jamais de modification de ces fichiers depuis ce
lot).

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base, de l'ORM ni du stockage : les tests écrivent dans
  le bucket de test. Données créées par les services ou les fabriques. Ne jamais modifier le code de production pour
  faire passer un test (le signaler). 100 % du code modifié couvert. Ni `retry` ni attente fixe. Commandes par `make`
  (seule exception : la tâche 5, étape 4).
- `pytest` tourne avec `filterwarnings = error` ; `mypy` est strict ; `ruff` sélectionne les règles `S`.
- Aucune liste centrale : l'app est découverte par `apps.py`, ses routes par `urls.py`, sa démonstration par `demo.py`.
- Pas d'admin Django. Aucune dépendance ajoutée. Dépôt public : aucune donnée ni organisme réel, aucun texte officiel
  inventé.
- La suppression d'un document n'est pas au périmètre : ne pas l'écrire.

## Points de revue

1. **Publication** (§ 13) : un document non publié n'a aucun objet sous `public/` ; après retrait ou remplacement,
   l'ancienne adresse ne répond plus. C'est prouvé par des requêtes anonymes, pas par le seul état en base.
2. **Fichiers** (§ 13) : faux PDF et classeur à macros refusés, y compris un `.xlsm` renommé ; un refus n'écrit rien.
3. **Recherche** (§ 13) : « reglement » trouve « Règlement » ; filtre et recherche se combinent ; `total` les suit, les
   compteurs de famille non.
4. **Panne** (§ 13) : la route d'état lit la base (500 si elle est en panne, le site en fait un 503).
5. Aucune valeur de `?famille=` ou `?q=` ne donne une erreur ; nombre de requêtes SQL constant.
6. Pas d'interface dans ce lot : le test navigateur et le contrôle visuel à 375, 768, 1024, 1440 et 1920 px sont au
   lot `10-textes`, qui doit aussi prouver le téléchargement à travers le proxy.

---

### Tâche 1 : contrôle du contenu des fichiers

**Fichiers :**
- Créer : `apps/api/apps/textes/{__init__,apps,fichiers}.py`, `apps/api/apps/textes/tests/{__init__,fabriques}.py`
- Test : `apps/api/apps/textes/tests/test_fichiers.py`

**Interfaces :**
- Consomme : bibliothèque standard seulement.
- Produit (`fichiers.py`) :

```python
Format = Literal["PDF", "XLSX"]
TAILLE_MAX = 20 * 1024 * 1024
DECOMPRESSE_MAX = 100 * 1024 * 1024
ENTREES_MAX = 1000
TYPES_XML_MAX = 1024 * 1024
class DocumentRefuse(Exception): ...            # message affichable au rédacteur
class FichierRefuse(DocumentRefuse): ...
def verifier_fichier(contenu: bytes) -> Format: ...   # le format vient du contenu, jamais d'un nom de fichier
```

`apps.py` : `TextesConfig`, `name = "apps.textes"`, `verbose_name = "Textes officiels"`.

Règles, dans l'ordre :
1. Plus de `TAILLE_MAX` octets : refus.
2. **PDF** : commence par `%PDF-1.` ou `%PDF-2.` ; les 1 024 derniers octets contiennent `startxref` et `%%EOF`. Le PDF
   n'est pas analysé plus loin (pas de recherche de JavaScript : voir le rapport de mission).
3. **XLSX** : commence par `PK\x03\x04` et s'ouvre avec `zipfile.ZipFile`. Avant toute décompression, sur la liste des
   entrées : au plus `ENTREES_MAX` ; somme des `file_size` au plus `DECOMPRESSE_MAX` ; aucune entrée chiffrée
   (`flag_bits & 1`) ; `compress_type` « stocké » ou « deflate » ; aucun nom en double, casse ignorée. Puis
   `testzip()` doit rendre `None` (il borne la lecture à la taille annoncée et vérifie les CRC).
4. **Classeur** : contient `[Content_Types].xml` (au plus `TYPES_XML_MAX`) et `xl/workbook.xml`. Ce XML est refusé s'il
   contient `<!DOCTYPE`, puis lu avec `xml.etree.ElementTree` (`# noqa: S314`, justifié en commentaire). L'`Override`
   de `/xl/workbook.xml` a exactement le type
   `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml`.
5. **Macros et objets** : refus si un `ContentType` contient (casse ignorée) `macroenabled`, `vbaproject` ou
   `macrosheet`, ou si une entrée (casse ignorée) finit par `vbaproject.bin` ou commence par `xl/macrosheets/`,
   `xl/dialogsheets/`, `xl/activex/` ou `xl/embeddings/`.
6. Tout le reste est refusé. `BadZipFile`, `zlib.error`, `NotImplementedError`, `RuntimeError` et `ParseError` sont
   convertis en `FichierRefuse`.

`tests/fabriques.py` (indépendant des fichiers de démonstration) : `pdf(corps: bytes = b"") -> bytes` (PDF minimal qui
passe la règle 2) et `classeur(entrees: Mapping[str, bytes] | None = None, *, principal: str = TYPE_XLSX) -> bytes`
(les deux entrées obligatoires, plus celles passées).

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - `test_pdf_et_classeur_reconnus` : `verifier_fichier(pdf()) == "PDF"`, `verifier_fichier(classeur()) == "XLSX"`.
  - `test_faux_pdf_refuse` (paramétré) : vide, texte, page HTML, en-tête sans `%%EOF`, `%%EOF` sans `startxref`,
    octets avant `%PDF`, image PNG.
  - `test_taille_limite` : un PDF d'exactement 20 Mo passe, d'un octet de plus est refusé.
  - `test_zip_quelconque_refuse` (paramétré) : zip sans classeur, document Word (autre type principal), `.xls` ancien
    (signature `D0 CF 11 E0`), zip tronqué, XML des types illisible, avec `DOCTYPE`, ou de plus d'un Mo.
  - `test_macros_refusees` (paramétré) : type principal `application/vnd.ms-excel.sheet.macroEnabled.main+xml` ;
    `xl/vbaProject.bin` ; `XL/VBAPROJECT.BIN` ; `xl/macrosheets/sheet1.xml` ; `xl/embeddings/oleObject1.bin`.
  - `test_bombe_refusee` : une entrée de 101 Mo de zéros, écrite par blocs d'un Mo en deflate (archive de moins de
    1 Mo), est refusée ; `test_trop_d_entrees_refuse` : 1 001 entrées.
  - `test_entree_abimee_refusee` : un octet modifié dans les données d'une entrée stockée ;
    `test_entree_chiffree_ou_autre_compression_refusee` (bit 0 des drapeaux posé ; entrée BZIP2) ;
    `test_noms_en_double_refuses`.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/textes` vert ; cocher l'Avancement ; commit.

### Tâche 2 : modèle, migration et enregistrement en brouillon

**Fichiers :**
- Créer : `apps/api/apps/textes/{models,services}.py`, `apps/api/apps/textes/migrations/{__init__,0001_initial}.py`
- Modifier : `tests/fabriques.py`
- Test : `apps/api/apps/textes/tests/test_services.py`

**Interfaces :**
- Consomme : `verifier_fichier`, `DocumentRefuse` ; `verifier_sans_balise` et `ArticleRefuse`
  (`apps.actualites.blocs`, à convertir en `DocumentRefuse`).
- Produit :

```python
# models.py ; TextChoices dans cet ordre, qui est l'ordre d'affichage
class Famille: statuts, reglement-interieur, reglement-sportif, reglement-disciplinaire, politiques, assemblees
class Document(models.Model):
    famille (max_length=23)          # libellés : Statuts, Règlement intérieur, Règlement sportif et annexes,
                                     # Règlement disciplinaire, Politiques, Assemblées générales
    titre_fr (160), titre_en (160, blank), version (20, blank), adopte_le (Date)
    ordre (PositiveSmallInteger, 0), langue_fichier ("fr" | "en", "fr"), publie (bool, False)
    fichier (FileField, upload_to="textes/originaux", max_length=200)   # stockage par défaut : privé
    format ("PDF" | "XLSX", 4), taille (PositiveInteger, octets), cle_publique (200, blank)

# services.py
@dataclass(frozen=True, kw_only=True)
class DonneesDocument:
    famille: str; titre_fr: str; adopte_le: date; titre_en: str = ""; version: str = ""
    ordre: int = 0; langue_fichier: str = "fr"
def enregistrer_document(donnees: DonneesDocument, contenu: bytes | None = None,
                         document: Document | None = None) -> Document: ...
```

Règles : textes coupés de leurs espaces, longueurs et balises contrôlées ; `titre_fr` obligatoire ; `famille` et
`langue_fichier` dans leurs listes ; `ordre >= 0` ; `version` sans « v » initial (`"v2.0"` → `"2.0"`). `contenu` est
obligatoire à la création. Tout est validé **avant** la moindre écriture, en base ou au stockage. L'original est
enregistré sous `<uuid4().hex>.pdf|xlsx` ; `format` et `taille` viennent du contenu. Un nouveau `contenu` sur un
document existant remplace l'original, l'ancien étant supprimé par `transaction.on_commit`.

La migration est **écrite à la main** (aucune cible `make` pour `makemigrations`) ; `make migrations-check` la valide.
`dependencies = []`.

Fabrique : `creer_document(*, publie: bool = False, contenu: bytes | None = None, **champs) -> Document` passe par
`enregistrer_document` (défauts : famille `statuts`, titre numéroté, `adopte_le` 2026-03-14, `contenu=pdf()`). La
tâche 3 y ajoute l'appel à `publier`.

- [ ] **Étape 1** : tests, en échec.
  - `test_enregistre_en_brouillon_avec_original_prive` : `publie` faux, `cle_publique == ""`, `format`, `taille`,
    relecture de `fichier` identique au contenu, et aucun objet de plus sous le préfixe `public/textes/`
    (`client_s3().list_objects_v2`).
  - `test_refus_n_ecrit_rien` (paramétré : titre vide, titre de 161 caractères, balise, famille inconnue, langue
    inconnue, ordre -1, création sans contenu, contenu refusé) : `DocumentRefuse`, zéro ligne, liste des objets du
    bucket inchangée.
  - `test_refus_ne_modifie_pas_le_document` : ligne relue identique.
  - `test_version_sans_v` ; `test_modifier_sans_contenu_garde_le_fichier` ;
    `test_remplacer_supprime_l_ancien_original` (avec `django_capture_on_commit_callbacks(execute=True)`).
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/textes` et `make migrations-check` verts ; cocher ; commit.

### Tâche 3 : publication, retrait, remplacement et téléchargement forcé

**Fichiers :**
- Créer : `apps/api/apps/textes/stockage.py`
- Modifier : `services.py`, `models.py` (propriété `adresse`), `tests/fabriques.py`
- Test : `apps/api/apps/textes/tests/test_publication.py`

**Interfaces :**
- Produit :

```python
# stockage.py
class StockageTextes(StockagePublic):
    def get_object_parameters(self, name: str) -> dict[str, str]: ...
    # ContentDisposition: attachment; filename="<dernier segment de name>"
    # ContentType: application/pdf, ou application/vnd.openxmlformats-officedocument.spreadsheetml.sheet
def nom_public(titre_fr: str, version: str, format: Format) -> str: ...

# services.py
def publier(document: Document) -> Document: ...   # déjà publié : rien ne change, l'adresse reste
def retirer(document: Document) -> Document: ...   # déjà retiré : rien ne change
# models.py : Document.adresse -> str  ("/media/textes/<hex>/<nom>", chaîne vide si non publié)
```

`get_object_parameters` part de celui du parent. À vérifier dans le paquet installé : `S3Storage` l'appelle à l'écriture
et respecte un `ContentType` déjà présent ; le test `test_en_tetes_de_telechargement` le prouve.

Nom public : `fbse-<titre>[-v<version>].<pdf|xlsx>`. `<titre>` : apostrophes remplacées par une espace, `œ`/`æ`
dépliés, `slugify`, puis les mots `fbse`, `de-fbse`, `de-la-fbse` retirés, 80 caractères au plus, `document` s'il ne
reste rien. Dans la version, tout ce qui n'est pas lettre ou chiffre devient un tiret (**avant** `slugify`, qui
supprimerait le point).

Clé : `textes/<uuid4().hex>/<nom_public>` (dans `public/`). Règles :
- `publier` copie l'original sous une **nouvelle** clé ; une republication donne donc une nouvelle adresse.
- `retirer` supprime l'objet public **tout de suite**, avant d'enregistrer : si la suppression échoue, l'opération
  échoue et la base ne prétend pas que le texte est retiré.
- `enregistrer_document` sur un document publié : nouveau `contenu`, ou nom public changé (titre français, version) →
  nouvelle clé, l'ancien objet supprimé par `transaction.on_commit` ; sinon la clé ne bouge pas.
- Services sous `transaction.atomic()`.

- [ ] **Étape 1** : tests, en échec. Les lectures sont **anonymes**, sur `f"{S3_ENDPOINT}/{bucket}/public/{cle}"`
  (aide `code_http` à recopier de `apps/noyau/tests/test_stockage.py` ; un objet absent donne 403 ou 404).
  - `test_nom_public` (paramétré) : (« Statuts de la FBSE », « 2.0 », PDF) → `fbse-statuts-v2-0.pdf` ;
    (« Annexe 1 — Tekken 8 », « 3.0 ») → `fbse-annexe-1-tekken-8-v3-0.pdf` ; (« Rapport financier 2025 », « », XLSX) →
    `fbse-rapport-financier-2025.xlsx` ; (« Charte de l’arbitre ») → `fbse-charte-de-l-arbitre.pdf` ; (« FBSE ») →
    `fbse-document.pdf` ; titre de 160 caractères → nom de 90 caractères au plus.
  - `test_en_tetes_de_telechargement` (PDF et XLSX) : GET anonyme 200, corps identique à l'original,
    `Content-Disposition == 'attachment; filename="fbse-….pdf"'`, `Content-Type` attendu.
  - `test_publier_deux_fois_garde_l_adresse` ; `test_retirer_coupe_l_adresse` (200 puis 403/404, `adresse == ""`,
    l'original privé reste lisible par le stockage) ; `test_retirer_un_brouillon_ne_fait_rien`.
  - `test_republier_donne_une_nouvelle_adresse` : l'ancienne reste coupée.
  - `test_remplacer_coupe_l_ancienne_adresse` (callbacks exécutés) : nouvelle adresse 200 avec le nouveau contenu,
    ancienne 403/404 ; `test_changer_le_titre_ou_la_version_renomme` ;
    `test_changer_la_date_ou_l_ordre_garde_l_adresse`.
  - `test_remplacement_annule_garde_l_ancienne_adresse` : dans un `transaction.atomic()` qui lève, l'ancienne répond
    toujours 200.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : tests verts ; cocher ; commit.

### Tâche 4 : liste publique, route d'état et contrat OpenAPI

**Fichiers :**
- Créer : `apps/api/apps/textes/{lecture,serializers,views,urls}.py`
- Modifier : `apps/api/openapi.yaml`, `apps/web/src/api/schema.d.ts` (par `make generate`)
- Test : `apps/api/apps/textes/tests/{test_api,test_schema}.py`

**Interfaces :**
- Consomme : `lire_langue`, `PARAMETRE_LANGUE`, `langue_servie`, `traduit`.
- Produit, contrat du § 16 à l'identique :

```ts
// GET /api/v1/federation/textes?famille=&q=
type Famille = 'statuts' | 'reglement-interieur' | 'reglement-sportif' | 'reglement-disciplinaire' | 'politiques' | 'assemblees';
type Textes = { total: number; familles: { cle: Famille; total: number }[];     // total suit filtre et recherche ; familles, non
  documents: { famille: Famille; titre: string; langue: Langue; version: string; adopte_le: string; format: 'PDF' | 'XLSX';
    taille: number; langue_fichier: Langue; adresse: string }[] };               // taille en octets
// GET /api/v1/etats/federation/textes → 204, sans corps ; lit la base
```

- `lecture.py` : `lister(famille: str, q: str, langue: Langue) -> Liste` (documents, total, compteurs), deux requêtes.
- `familles` : **les six, toujours, dans l'ordre**, compteur 0 compris, calculées sur tous les publiés.
- Tri : famille (ordre du `TextChoices`), puis `ordre`, puis `adopte_le` décroissante, puis `pk` décroissant.
- `q` : comme `apps/actualites/lecture.py` : caractère nul retiré, 100 caractères, chaque mot exigé,
  `__unaccent__icontains` sur le titre **dans la langue servie** (`titre_en` s'il existe et `langue=en`, sinon
  `titre_fr`). `famille` inconnue : ignorée.
- Routes : `federation/textes` (nom `lister-textes`) et `etats/federation/textes` (nom `etat-textes`), toutes deux sous
  `never_cache`. Vue `APIView` publique (`authentication_classes = []`, `AllowAny`), `operation_id="lister_textes"` ;
  vue d'état comme `etat_liste` des actualités.
- Sérialiseurs : `TextesSerializer`, `TotalFamilleSerializer`, `TexteOfficielSerializer`. `langue` :
  `ChoiceField(choices=["fr", "en"])`. `famille`, `cle`, `format`, `langue_fichier` : énumérations **décrites en ligne**
  par `extend_schema_field` (technique de `_type_de_bloc`). Sans cela, `make generate` (`--fail-on-warn`) échoue sur les
  noms d'énumération, et `cle` entrerait en collision avec les lots 3 et 6.

- [ ] **Étape 1** : tests, en échec.
  - `test_forme_exacte` : un PDF publié → réponse entière comparée (six familles, `adopte_le` « 2026-03-14 »,
    `adresse == document.adresse`, `taille == len(contenu)`).
  - `test_non_publie_absent` : brouillon et retiré absents des documents, de `total` et des compteurs.
  - `test_tri` : ordre des familles, puis `ordre`, puis date récente.
  - `test_filtre_et_recherche` : `?famille=reglement-sportif&q=reglement` trouve « Règlement sportif » seul ; `total`
    suit, `familles` identiques à la réponse sans paramètre.
  - `test_recherche_sans_accents_ni_casse` : « REGLEMENT » et « règlement » ; deux mots dans le désordre.
  - `test_langue_servie` : en `en`, titre anglais et `langue: "en"` s'il existe, sinon français et `"fr"` ; la recherche
    anglaise trouve le titre anglais, et le titre français d'un texte non traduit, pas le français d'un texte traduit.
  - `test_valeurs_inconnues_repondent_200` (paramétré : famille inconnue, `%00`, `q` de 500 caractères, `%25_%5C`,
    paramètre inconnu) ; `test_langue_inconnue_400`.
  - `test_requetes_constantes` (1 puis 6 documents) ; `test_sans_cache` (`no-store` sur les deux routes).
  - `test_etat_lit_la_base` (1 requête, 204 même vide) ; `test_etat_base_en_panne` (500, comme aux actualités).
  - `test_schema.py` : champs requis de `Textes`, `TotalFamille`, `TexteOfficiel` ; énumérations de `famille`, `cle`
    (six valeurs), `format`, `langue_fichier`.
- [ ] **Étape 2** : implémenter, puis `make generate`.
- [ ] **Étape 3** : tests verts, `make typecheck` vert ; cocher ; commit (générés compris), puis
  `make check-generated`.

### Tâche 5 : données de démonstration et passage par le proxy

**Fichiers :**
- Créer : `apps/api/apps/textes/{demo,demo_fichiers}.py`
- Test : `apps/api/apps/textes/tests/test_demo.py`

**Interfaces :**
- Consomme : `enregistrer_document`, `publier`, `preparer_bucket`.
- Produit : `demo_fichiers.pdf_demo(titre: str) -> bytes`, `demo_fichiers.xlsx_demo(titre: str) -> bytes`,
  `demo.charger() -> None`.

Fichiers fabriqués par le code, aucun binaire versionné. PDF : une page A4, police Helvetica en `WinAnsiEncoding`, texte
encodé en `cp1252`, `(`, `)`, `\` échappés, table `xref` exacte ; il écrit « Document de démonstration » et le titre.
XLSX : `[Content_Types].xml`, `_rels/.rels`, `xl/workbook.xml`, `xl/_rels/workbook.xml.rels`,
`xl/worksheets/sheet1.xml` avec les mêmes deux lignes en chaînes en ligne.

`charger()` appelle `preparer_bucket()`, puis crée et publie ce qui manque (clé : famille et `titre_fr`), `ordre` =
rang dans sa famille. Les quatorze documents de l'écran 24a (`design/source/Federation.dc.html`, constante `DOCS`) :

| Famille | Titre (version, adopté le) |
|---|---|
| statuts | Statuts de la FBSE (2.0, 2025-03-14) · Récépissé de déclaration et agrément ministériel (1.0, 2024-05-02) |
| reglement-interieur | Règlement intérieur (1.2, 2026-09-28) |
| reglement-sportif | Règlement sportif 2027 (3.0) · Annexe 1 — Tekken 8 (3.0) · Annexe 2 — EA FC 27 (3.0) · Annexe 3 — Méthode de classement national (2.1) ; tous le 2026-09-28 |
| reglement-disciplinaire | Règlement disciplinaire (1.1, 2025-03-14) |
| politiques | Politique de confidentialité (1.3) · Politique de protection des mineurs (1.1) · Charte de modération (1.0) ; tous le 2026-06-01 |
| assemblees | Compte-rendu AG ordinaire — sept. 2026 (2026-09-28) · Compte-rendu AG élective — mars 2025 (2025-03-14) · Rapport financier 2025 (2026-09-28, **XLSX**) ; sans version |

Titres anglais rédigés par l'agent pour treize d'entre eux ; « Compte-rendu AG élective — mars 2025 » reste sans
traduction (mention « Available in French only » au lot 10).

- [ ] **Étape 1** : tests, en échec.
  - `test_fichiers_fabriques` : `verifier_fichier` les reconnaît ; le PDF contient
    `"Document de démonstration".encode("cp1252")`, chaque décalage de sa table `xref` pointe sur `n 0 obj` et
    `startxref` sur `xref` ; la feuille du XLSX contient la mention.
  - `test_charger` : 14 publiés, répartition 2, 1, 4, 1, 3, 3 ; un seul XLSX ; un seul `titre_en` vide ; `adresse` non
    vide partout.
  - `test_charger_deux_fois` : mêmes identifiants et mêmes adresses.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : tests verts, `make demo` sans erreur ; cocher ; commit.
- [ ] **Étape 4** : preuve à travers le proxy, contrôle ponctuel (rien à versionner). Le profil `api` ne lance pas le
  proxy et aucune cible ne le lance seul : depuis le worktree,
  `docker compose --env-file .agent.env -p fbse-ag-4-textes-api -f compose.apps.yml -f compose.agent.yml up -d --wait proxy`.
  Puis, par `docker exec fbse-ag-4-textes-api-api-1 python manage.py shell -c "…"`, pour « Statuts de la FBSE » :
  `urllib.request.urlopen("http://proxy" + document.adresse)` → 200, `Content-Disposition` =
  `attachment; filename="fbse-statuts-v2-0.pdf"`, `Content-Security-Policy` contenant `sandbox` ; `retirer(document)`,
  même adresse → 403 ou 404 ; `publier(document)`. Arrêter ensuite le proxy (mêmes options, `rm -sf proxy`). Noter les
  en-têtes obtenus dans l'issue. Commande refusée ou `.agent.env` non lu : le signaler, ne rien modifier.

### Tâche 6 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make format`, puis `make lint` et `make typecheck` verts.
- [ ] Tests ciblés du lot : `make test-cible T=apps/api/apps/textes`.
- [ ] Une fois : `make test-cible T=apps/api` (découverte des apps, routes et démonstration communes).
- [ ] `make coverage-diff BASE=feature/federation` : 100 % du code modifié.
- [ ] `make check-generated` et `make migrations-check` verts.
- [ ] e2e : sans objet (aucune page ; le test navigateur est au lot `10-textes`).
- [ ] Périmètre : `make devteam-perimetre LOT=4-textes-api PLAN=docs/superpowers/plans/federation/4-textes-api.md BASE=origin/feature/federation` ;
  attendu : « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée, jamais le plan modifié pour la faire disparaître).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
