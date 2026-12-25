# Pages légales, API — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : l'app `legal` garde les versions des quatre documents légaux, rend une version publiée immuable, sert la
dernière version publiée (`GET /api/v1/legal/{document}`) avec sa route d'état, et charge les textes provisoires `0.1`
en français (mot pour mot) et en anglais.

**Architecture** : app Django `apps/legal` sur le modèle d'`apps/textes`. Une ligne par version ; les articles sont une
liste JSON par langue, au format par blocs des actualités limité aux paragraphes et aux listes (`valider_blocs`
réutilisé, `apps/actualites` non modifié). Écritures par `services.py` seulement ; un déclencheur PostgreSQL refuse en
plus toute modification ou suppression d'une version publiée. Les textes sont des fichiers Markdown dans l'app, lus par
un petit lecteur strict. Aucune route d'écriture, aucune dépendance nouvelle.

**Stack** : Django 6.1, DRF, drf-spectacular 0.30, PostgreSQL 18, pytest.

**Spec** : `docs/superpowers/specs/2026-12-24-2c-pages-legales-404.md` (§ 5, 8, 9, 10 et § 13 « Organisation du
travail » ; elle fait autorité). Textes : `docs/superpowers/specs/2026-12-24-2c-textes-legaux.md`. Plan de la mission
`pages-legales`, lot `1-legal-api` sur 4.

## Exécution

- **Mission** : `pages-legales` · **Issue** : à créer
- **Branche** : `feature/pages-legales-1-legal-api` · **Base** : `feature/pages-legales` · **Profil** : api
- **Dépendances** : aucune. Ce lot est le seul de la mission à régénérer les deux fichiers générés.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne, Conventional
  Commits en français, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon, aucun commit
  sans demande explicite. Jamais de commit sur `develop`, `main` ou `feature/pages-legales`, jamais de `--force`, jamais
  de `--no-verify`.

## Avancement

Statut : 🟡 en cours · Prochaine tâche : 6

- [x] **Tâche 1** Modèle, immuabilité en base et brouillons · `feature/pages-legales-1-legal-api`
- [x] **Tâche 2** Publication, concurrence et chargement d'un texte
- [x] **Tâche 3** Lecture, route d'état et contrat OpenAPI
- [x] **Tâche 4** Lecteur de rédaction et textes français
- [x] **Tâche 5** Traduction anglaise et démonstration
- [ ] **Tâche 6** Vérification du lot

> Reprise : tâche 6 faite sauf deux contrôles rouges pour une même cause hors périmètre : `apps/selections/tests/test_schema.py::test_le_schema_ne_dit_rien_de_la_retenue` refuse « mineur » dans tout le schéma, or la clé contractuelle `protection-des-mineurs` y figure. Une fois ce test ajusté (arbitrage, issue #236) : relancer `make test-cible T=apps/api` et `make coverage-diff BASE=origin/feature/pages-legales`, puis cocher.

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours
de tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la prochaine
étape.

## Fichiers du lot (exclusifs)

- `apps/api/apps/legal/**` [nouveau]
- `apps/api/openapi.yaml` (généré : `make generate`)
- `apps/web/src/api/schema.d.ts` (généré : `make generate`)
- `docs/superpowers/plans/pages-legales/1-legal-api.md` (ce plan : Avancement)

## Fichiers en lecture seule

- `apps/api/apps/actualites/**` (`blocs.py`, `serializers.py`, `README.md` : importés, jamais modifiés),
  `apps/api/apps/textes/**` (modèle à reprendre), `apps/api/apps/noyau/**` (`traduction.py`,
  `management/commands/donnees_demo.py`), `apps/api/apps/liens/**`
- `apps/api/config/**`, `apps/api/conftest.py`, `apps/api/pyproject.toml`, `apps/api/uv.lock`
- `docs/superpowers/specs/**`, `compose*.yml`, `Makefile`, `make/**`
- Tout `apps/web/**` hors `src/api/schema.d.ts` (dont `src/api/legal.ts`, aux lots 3 et 4)

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue** (jamais de modification de ces fichiers depuis ce
lot).

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM ; données créées par les services ou les
  fabriques. Ne jamais modifier le code de production pour faire passer un test (le signaler). 100 % du code modifié
  couvert. Ni `retry` ni attente fixe. Commandes par `make` (et `git`).
- `pytest` tourne avec `filterwarnings = error` ; `mypy` est strict ; `ruff` sélectionne les règles `S`.
- Aucune liste centrale : l'app est découverte par `apps.py`, ses routes par `urls.py`, sa démonstration par `demo.py`.
- Pas d'admin Django. Aucune dépendance ajoutée. Dépôt public : aucune information légale inventée, les manques restent
  « [à compléter : …] » / « [to be completed: …] ».
- Les textes français ne sont **ni reformulés ni corrigés**. Une faute repérée se signale dans l'issue.

## Points de revue

1. **Immuabilité** (§ 5) : une version publiée ne se modifie ni ne se supprime, par les services comme par un
   `update()` ou un `delete()` direct.
2. **Numéro** (§ 5) : comparaison d'entiers (`1.10` après `1.9`) ; deux publications simultanées d'un même document
   passent l'une après l'autre.
3. **Mot pour mot** (§ 10) : la copie française a la même empreinte git que le fichier des textes, et le lecteur ne perd
   aucun mot.
4. **États** (§ 6, § 8) : 204 ou 404 ; base en panne : 500, jamais 404 ; `no-store` partout.
5. **Contrat** (§ 13) : le schéma généré reste assignable à `VersionLegale` ; le composant `Bloc` des actualités ne
   change pas.
6. Pas d'interface dans ce lot : test navigateur et contrôle visuel à 375, 768, 1024, 1440 et 1920 px sont au lot
   `4-ouverture-legale`.

---

### Tâche 1 : modèle, immuabilité en base et brouillons

**Fichiers :**
- Créer : `apps/api/apps/legal/{__init__,apps,models,services,lecture}.py`,
  `apps/api/apps/legal/migrations/{__init__,0001_initial}.py`, `apps/api/apps/legal/tests/{__init__,fabriques}.py`
- Test : `apps/api/apps/legal/tests/test_services.py`

**Interfaces :**
- Consomme : `valider_blocs`, `verifier_sans_balise`, `ArticleRefuse`, `CARACTERES_MAX` (`apps.actualites.blocs`).
- Produit :

```python
# apps.py : LegalConfig, name = "apps.legal", verbose_name = "Pages légales"

# models.py
class CleLegale(models.TextChoices):
    MENTIONS = "mentions-legales", "Mentions légales"
    CGU = "cgu", "Conditions générales d'utilisation"
    CONFIDENTIALITE = "confidentialite", "Politique de confidentialité"
    MINEURS = "protection-des-mineurs", "Protection des mineurs"

class Version(models.Model):
    Cle: TypeAlias = CleLegale
    document (CharField 23, choices=Cle), majeur, mineur (PositiveSmallIntegerField)
    mis_a_jour_le (DateField)
    introduction_fr (TextField), introduction_en (TextField, blank)
    articles_fr (JSONField, default=list), articles_en (JSONField, default=list, blank)
    #   [{"cle": str, "titre": str, "corps": [bloc, …]}]
    provisoire (BooleanField, default=True), publiee (BooleanField, default=False)
    # Meta : UniqueConstraint(fields=["document", "majeur", "mineur"], name="legal_version_numero_unique")
    @property
    def numero(self) -> str: ...      # f"{majeur}.{mineur}"

# services.py
class VersionRefusee(Exception): ...  # message affichable au rédacteur ; rien n'est écrit

@dataclass(frozen=True, kw_only=True)
class DonneesVersion:
    document: str
    numero: str
    mis_a_jour_le: date
    introduction_fr: str
    articles_fr: Sequence[Mapping[str, object]]
    introduction_en: str = ""
    articles_en: Sequence[Mapping[str, object]] = ()
    provisoire: bool = True

def enregistrer_version(donnees: DonneesVersion, version: Version | None = None) -> Version: ...  # brouillon
def supprimer(version: Version) -> None: ...                                                     # brouillon seul

# lecture.py
def derniere_publiee(document: str) -> Version | None: ...   # order_by("-majeur", "-mineur")
```

Règles de `enregistrer_version` (tout est contrôlé avant d'écrire, textes coupés de leurs espaces) :
1. `document` dans `Version.Cle.values`.
2. `numero` : `re.fullmatch(r"(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)", …)` (ASCII ; ni « v1.0 », ni « 1 », ni « 1.0.0 », ni
   « 01.0 »), chaque entier au plus 32767.
3. `mis_a_jour_le <= timezone.localdate()` (fuseau du projet, `Africa/Porto-Novo`).
4. `introduction_fr` obligatoire. Introductions : texte simple (`verifier_sans_balise`, donc sans retour à la ligne),
   `CARACTERES_MAX` au plus.
5. Articles d'une langue : liste de 100 au plus ; chacun a exactement les clés `cle`, `titre`, `corps`. `cle` :
   `[a-z0-9]+(-[a-z0-9]+)*`, 80 au plus, unique dans la liste. `titre` : texte simple non vide, 160 au plus. `corps` :
   liste **non vide** ; chaque bloc est un objet de type `paragraphe` ou `liste` (contrôlé **avant**
   `valider_blocs`, qui accepterait les autres), puis la liste passe par `valider_blocs(corps, langue)`, dont la copie
   normalisée est enregistrée. `ArticleRefuse` (dont `BlocRefuse`) devient `VersionRefusee`, précédé de la clé.
6. Au moins un article en français. Anglais **complet ou absent** : `introduction_en` et `articles_en` tous deux vides,
   ou tous deux remplis avec les mêmes clés que le français, dans le même ordre.
7. Numéro strictement supérieur au dernier publié du document : `(majeur, mineur)` comparés en entiers.
8. Version existante : relue sous `select_for_update()` ; disparue ou publiée → refus. Sous `transaction.atomic()`.
9. Numéro déjà pris par une autre version du document : l'`IntegrityError` (levée dans un `atomic()` imbriqué) devient
   `VersionRefusee`.

La fonction privée qui contrôle `donnees` rend le dictionnaire des champs du modèle (`document`, `majeur`, `mineur`,
…) : la tâche 2 la réutilise pour comparer un texte à une version publiée.

`supprimer` : relit sous verrou ; publiée → `VersionRefusee` ; disparue → `VersionRefusee`.

La migration est **écrite à la main** (aucune cible `make` pour `makemigrations`), `dependencies = []`. Après
`CreateModel` et la contrainte, `RunSQL` avec une **liste** d'instructions et son inverse :

```sql
CREATE FUNCTION legal_version_publiee_intouchable() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    RAISE EXCEPTION 'Une version publiée ne se modifie ni ne se supprime' USING ERRCODE = 'restrict_violation';
END
$$;
CREATE TRIGGER legal_version_immuable BEFORE UPDATE OR DELETE ON legal_version
    FOR EACH ROW WHEN (OLD.publiee) EXECUTE FUNCTION legal_version_publiee_intouchable();
-- inverse
DROP TRIGGER legal_version_immuable ON legal_version;
DROP FUNCTION legal_version_publiee_intouchable();
```

Le vidage des tables entre les tests transactionnels (`TRUNCATE`) ne déclenche pas un déclencheur de ligne.

`tests/fabriques.py` : `paragraphe(texte="Texte.") -> dict` ; `article(cle="objet", titre="Objet", corps=None) -> dict` ;
`donnees(**champs) -> DonneesVersion` (défauts : `cgu`, `1.0`, 2026-09-01, « Introduction. », un article) ;
`creer_version(**champs) -> Version` (la tâche 2 y ajoute `publiee=True`, par `publier`).

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - `test_enregistre_un_brouillon` : champs relus, `publiee` faux, `numero == "1.0"`, segments normalisés.
  - `test_refus` (paramétré, `VersionRefusee` et zéro ligne) : document inconnu ; numéros `""`, `"1"`, `"v1.0"`,
    `"1.0.0"`, `"01.0"`, `"1.32768"`, `"١.0"` ; date de demain ; introduction vide, avec balise, avec `\n` ; aucun
    article français ; 101 articles ; article sans `titre`, avec une clé en trop, qui n'est pas un objet ; clés `"Droits"`,
    `"vos droits"`, `"é"`, `"a--b"` ; clé en double ; titre vide, de 161 caractères ; `corps` vide ou non liste ; bloc
    `intertitre`, `citation`, `tableau`, `image`, sans type ; lien `javascript:` (le message contient la clé de
    l'article).
  - `test_anglais_complet_ou_absent` (paramétré, refusés : introduction seule, articles seuls, clé différente, ordre
    différent, article manquant) et `test_anglais_complet_accepte`.
  - `test_date_du_jour_au_fuseau_du_projet` : `monkeypatch` de `django.utils.timezone.now` sur le 31 décembre 2025 à
    23 h 30 UTC ; le 2026-01-01 est accepté, le 2026-01-02 refusé.
  - `test_brouillon_se_modifie_et_se_supprime` ; `test_numero_deja_pris` (deux brouillons `1.0` du même document ;
    permis sur deux documents).
  - `test_version_publiee_intouchable_en_base` : ligne passée à `publiee=True` par `update()` ; ensuite `update()`,
    `save()` et `delete()` (objet et requête) lèvent `IntegrityError`, chacun dans son `transaction.atomic()` ; ligne
    inchangée.
  - `test_services_refusent_une_version_publiee` : `enregistrer_version(…, version)` et `supprimer` lèvent
    `VersionRefusee`, y compris avec un objet périmé (`publiee` encore faux en mémoire).
  - `test_numero_inferieur_au_publie_refuse` : publié `1.9` (par `update()`), `1.9` et `1.8` refusés, `1.10` accepté.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/legal` et `make migrations-check` verts ; cocher l'Avancement ;
  commit.

### Tâche 2 : publication, concurrence et chargement d'un texte

**Fichiers :**
- Modifier : `apps/api/apps/legal/services.py`, `tests/fabriques.py`
- Test : `apps/api/apps/legal/tests/{test_publication,test_verrous}.py`

**Interfaces :**
- Consomme : `DonneesVersion`, `enregistrer_version`, `derniere_publiee`.
- Produit :

```python
def publier(version: Version) -> Version: ...               # déjà publiée : rien ne change
def publier_texte(donnees: DonneesVersion) -> Version: ...  # rejouable : crée et publie, ou ne fait rien
```

`publier`, sous `transaction.atomic()`, dans cet ordre : relire la version sous `select_for_update()` (disparue :
`VersionRefusee`) ; publiée : la rendre ; prendre le verrou du document,
`SELECT pg_advisory_xact_lock(hashtextextended(%s, 0))` avec `f"legal:{document}"` (un verrou de ligne ne suffit pas :
avant la première publication il n'y a rien à verrouiller) ; **puis** lire `derniere_publiee` et refuser un numéro qui
n'est pas strictement supérieur ; `publiee = True`, `save(update_fields=["publiee"])`.

`publier_texte` : contrôle `donnees` ; version du même document et du même numéro déjà publiée : identique sur tous les
champs → la rendre, différente → `VersionRefusee("<document> <numero> est déjà publiée avec un autre contenu : publier
un nouveau numéro")` ; sinon `publier(enregistrer_version(donnees, brouillon_existant_ou_None))`.

- [ ] **Étape 1** : tests, en échec.
  - `test_publier` ; `test_publier_deux_fois` ; `test_publier_une_version_disparue`.
  - `test_la_plus_recente_remplace` : `1.9` puis `1.10` publiées, `derniere_publiee` rend `1.10`, `1.9` reste en base.
  - `test_brouillon_depasse_refuse_a_la_publication` : brouillons `1.1` et `1.2`, `1.2` publiée, `1.1` refusée et reste
    brouillon.
  - `test_publier_texte_rejouable` : deux appels, une ligne, même `pk`.
  - `test_publier_texte_modifie_refuse` (paramétré : introduction, article, date, `provisoire`, anglais) : refus, ligne
    inchangée ; `test_publier_texte_reprend_un_brouillon`.
  - `test_verrous.py` (`django_db(transaction=True)`, technique d'`apps/textes/tests/test_verrous.py` : seconde
    connexion, `SET lock_timeout = '500ms'`, `OperationalError` « lock timeout ») :
    la seconde connexion tient `pg_advisory_xact_lock` de `legal:cgu` → `publier` d'une version `cgu` attend et échoue,
    la version reste brouillon ; une version `confidentialite` se publie pendant ce temps ; la ligne tenue
    `FOR KEY SHARE` → `enregistrer_version`, `publier` et `supprimer` attendent.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : tests verts ; cocher ; commit.

### Tâche 3 : lecture, route d'état et contrat OpenAPI

**Fichiers :**
- Créer : `apps/api/apps/legal/{serializers,views,urls}.py`
- Modifier : `apps/api/openapi.yaml`, `apps/web/src/api/schema.d.ts` (par `make generate`)
- Test : `apps/api/apps/legal/tests/{test_api,test_schema}.py`

**Interfaces :**
- Consomme : `derniere_publiee` ; `lire_langue`, `PARAMETRE_LANGUE`, `langue_servie` ;
  `BlocParagrapheSerializer`, `BlocListeSerializer`, `LANGUES` (`apps.actualites.serializers`).
- Produit, contrat du § 13 à l'identique :

```ts
// GET /api/v1/legal/{document}?langue=fr|en  → 200, ou 404 {detail} (document inconnu ou rien de publié), ou 400 (langue)
type VersionLegale = {
  document: 'mentions-legales' | 'cgu' | 'confidentialite' | 'protection-des-mineurs';
  numero: string; mis_a_jour_le: string; provisoire: boolean; langue: 'fr' | 'en'; introduction: string;
  articles: { cle: string; titre: string; corps: (BlocParagraphe | BlocListe)[] }[];
};
// GET /api/v1/etats/legal/{document}  → 204 ou 404, sans corps ; lit la base
```

- Langue servie : `langue_servie(version, ["introduction", "articles"], demandee)` ; `introduction` et `articles`
  viennent des champs `_{servie}`.
- Routes : `legal/<slug:document>` (nom `lire-version-legale`) et `etats/legal/<slug:document>` (nom
  `etat-version-legale`), toutes deux sous `never_cache`.
- Vue `APIView` publique (`authentication_classes = []`, `AllowAny`), `operation_id="lire_version_legale"`,
  `responses={200: VersionLegaleSerializer, 404: ErreurVersionSerializer}`. Vue d'état comme `etat_textes`
  (`csrf_exempt`, `require_safe`).
- Document inconnu : **pas de raccourci sans requête**. Les deux routes interrogent la base avant de répondre 404, pour
  qu'une panne donne toujours 500.
- Sérialiseurs `VersionLegaleSerializer`, `ArticleLegalSerializer`, `ErreurVersionSerializer`.
  - `document` : énumération **décrite en ligne**, sous `anyOf` (voir `_enumeration` d'`apps/textes/serializers.py` ;
    la réécrire ici, ne pas importer une fonction privée d'une autre app). Sans cela `make generate`
    (`--fail-on-warn`) risque une collision de noms d'énumérations.
  - `langue` : `ChoiceField(choices=LANGUES)` : mêmes choix, donc le composant `LangueEnum` existant.
  - `corps` : `ListField` décoré par `extend_schema_field(PolymorphicProxySerializer(component_name="BlocLegal",
    serializers={"paragraphe": BlocParagrapheSerializer, "liste": BlocListeSerializer},
    resource_type_field_name="type", many=True))`. Le nom `Bloc` est pris par les actualités : ne pas le réutiliser.

- [ ] **Étape 1** : tests, en échec.
  - `test_forme_exacte` : réponse entière comparée pour une version avec un paragraphe (gras et lien) et une liste.
  - `test_langue_servie` : `en` avec traduction → anglais et `langue: "en"` ; sans traduction → français et `"fr"` ;
    sans paramètre → français. `test_langue_inconnue_400` (`de`, vide, `EN`).
  - `test_derniere_publiee_servie` : `1.9`, `1.10` publiées et un brouillon `2.0` → `1.10` ; `provisoire` faux servi tel.
  - `test_introuvable` (paramétré : document inconnu, rien de publié, brouillon seul) : 404 sur les deux routes ; la
    route d'état n'a pas de corps.
  - `test_etat_204` : 1 requête, corps vide, `HTTP_ACCEPT="text/html"` accepté.
  - `test_base_en_panne` (paramétré : les deux routes, document connu et inconnu) : 500, par
    `connection.execute_wrapper` et `Client(raise_request_exception=False)`.
  - `test_sans_cache` : `no-store` sur 200, 204, 404 et 400.
  - `test_methodes` : `POST` sur les deux routes → 405.
  - `test_schema.py` : les champs de `VersionLegale` et `ArticleLegal` sont tous requis ;
    `document` = `anyOf` des quatre clés ; `ArticleLegal.corps` est un tableau de `BlocLegal`, dont le `oneOf` est
    exactement `BlocParagraphe`, `BlocListe` ; `Bloc` garde ses six membres.
- [ ] **Étape 2** : implémenter, puis `make generate`. Vérifier dans le diff des deux fichiers générés que seuls des
  ajouts `legal` apparaissent (`BlocParagraphe`, `BlocListe`, `Segment`, `Bloc` inchangés).
- [ ] **Étape 3** : tests verts, `make typecheck` vert ; cocher ; commit (générés compris), puis `make check-generated`.

### Tâche 4 : lecteur de rédaction et textes français

**Fichiers :**
- Créer : `apps/api/apps/legal/redaction.py`, `apps/api/apps/legal/contenus/fr.md`
- Test : `apps/api/apps/legal/tests/test_redaction.py`

**Interfaces :**
- Produit :

```python
class RedactionInvalide(ValueError): ...
@dataclass(frozen=True)
class Texte:
    titre: str
    introduction: str
    articles: list[dict[str, object]]     # forme attendue par DonneesVersion
def lire(source: str) -> list[Texte]: ... # un Texte par titre « ## », dans l'ordre
```

`docs/` n'est pas monté dans le conteneur de l'API. `contenus/fr.md` est la **copie à l'octet près du fichier des textes
entier**, faite par git et jamais retouchée à la main :

```bash
git cat-file blob fada51494ed5f9af22f8496d1984e719af45685d > apps/api/apps/legal/contenus/fr.md
git hash-object apps/api/apps/legal/contenus/fr.md docs/superpowers/specs/2026-12-24-2c-textes-legaux.md
```

Les deux empreintes doivent être `fada51494ed5f9af22f8496d1984e719af45685d`. Si le fichier des textes a changé depuis ce
plan (autre empreinte), **s'arrêter et le signaler**. Si seule la copie diffère, un filtre de sortie a altéré la
redirection (`rtk`) : la refaire sans filtre et le signaler.

Règles du lecteur (découpage en paquets séparés par des lignes vides) :
- avant le premier `## ` : ignoré ;
- `## Titre`, seul dans son paquet : nouveau document ;
- paquet suivant : `Introduction : …` ou `Introduction: …`, obligatoire ;
- ``### Titre (`cle`)``, seul dans son paquet : nouvel article ; un article a au moins un bloc ;
- paquet commençant par `- ` : liste non numérotée ; une ligne en `- ` ouvre un élément, une ligne en deux espaces le
  continue ;
- tout autre paquet : paragraphe ;
- **retours à la ligne dans un paragraphe, un élément ou l'introduction = une espace** ;
- `**x**` → `{"texte": x, "gras": True}` ; `[t](u)` → `{"texte": t, "lien": u}` ; des crochets non suivis de `(`
  (« [à compléter : …] ») restent du texte ;
- tout le reste est refusé par `RedactionInvalide` : autre niveau de titre, liste numérotée, citation, tableau, `*` ou
  accent grave restant, `](` restant, gras contenant un lien, `- ` en début de ligne d'un paragraphe, bloc hors article.

- [ ] **Étape 1** : tests, en échec.
  - `test_lit_un_document` : petite source écrite dans le test (préambule, lignes coupées, liste avec continuation, gras,
    lien coupé par un retour à la ligne, « [à compléter : x] ») → `Texte` comparé en entier.
  - `test_refus` (paramétré, un cas par règle de refus).
  - `test_copie_du_fichier_des_textes` : empreinte git de `contenus/fr.md`,
    `sha1(b"blob %d\0" % len(contenu) + contenu).hexdigest() == "fada51494ed5f9af22f8496d1984e719af45685d"`. Un
    commentaire dit : le fichier des textes a changé → le recopier, changer l'empreinte **et le numéro de version**.
  - `test_aucun_mot_perdu` : pour chaque document, introduction, titres et textes recollés des blocs (segments joints),
    normalisés par `" ".join(x.split())`, égalent la source dépouillée **par le test lui-même** de sa syntaxe (partie à
    partir du premier `## ` ; lignes `## ` retirées ; « Introduction : », `### `, ``(`cle`)``, `- ` en début de ligne et
    `**` retirés ; `[t](u)` remplacé par `t`).
  - `test_structure_francaise` : quatre titres dans l'ordre de `Version.Cle` (« Mentions légales », « Conditions
    générales d'utilisation », « Politique de confidentialité », « Protection des mineurs ») ; clés d'articles :
    `editeur, directeur-de-la-publication, hebergement, propriete-intellectuelle, signaler-une-erreur` ;
    `objet, acces, formulaire-de-contact, contenus-et-liens, evolution, droit-applicable` ;
    `responsable, formulaire-de-contact, personnes-presentees, destinataires, duree-de-conservation, cookies,
    protection-contre-les-abus, vos-droits` ;
    `ce-que-le-site-publie, en-cas-de-doute, demander-un-retrait, signaler, mineurs-et-contact`.
- [ ] **Étape 2** : faire la copie, implémenter.
- [ ] **Étape 3** : tests verts ; cocher ; commit.

### Tâche 5 : traduction anglaise et démonstration

**Fichiers :**
- Créer : `apps/api/apps/legal/contenus/en.md`, `apps/api/apps/legal/demo.py`
- Test : `apps/api/apps/legal/tests/test_demo.py`

**Interfaces :**
- Consomme : `lire`, `DonneesVersion`, `publier_texte`.
- Produit : `demo.charger() -> None`.

`charger()` lit `contenus/fr.md` et `contenus/en.md` (`Path(__file__).parent`, UTF-8), les associe aux
`Version.Cle.values` (`zip(..., strict=True)`) et appelle pour chacun `publier_texte` : numéro `0.1`,
`mis_a_jour_le=date(2026, 12, 24)`, `provisoire=True`. Rien d'autre : relancer ne change rien, un texte modifié sous
`0.1` lève `VersionRefusee` et `donnees_demo` annule tout.

`contenus/en.md`, à écrire tel quel (écriture anglaise ; mêmes clés, même ordre, mêmes blocs, mêmes liens **sans
préfixe de langue**, mêmes gras ; « [à compléter : …] » devient « [to be completed: …] »). La relecture par le porteur
précède la spec 8.

```markdown
# Provisional legal texts (spec 2c) — English translation

For information only. The French version prevails.

## Legal notice

Introduction: Who publishes this site, who hosts it and how you may reuse its content.

### Publisher (`editeur`)

This site is published by the Beninese Esports Federation (FBSE), whose head office is in Cotonou, Benin.

Legal status and registration number: [to be completed: the federation's registration details].

The federation's address, telephone number and e-mail address are given on the [contact page](/contact).

### Publication director (`directeur-de-la-publication`)

Publication director: [to be completed: name and position].

### Hosting (`hebergement`)

Site host: [to be completed: the host's name, address and telephone number].

### Intellectual property (`propriete-intellectuelle`)

The FBSE name and initials, and the texts published by the federation, may not be reproduced without its permission,
except for short quotations that credit the source.

The names, logos and images of games, partners and photographers belong to their respective owners.

The map of the departments comes from Natural Earth and is in the public domain.

### Report an error (`signaler-une-erreur`)

To report an error or ask for content to be removed, use the [contact form](/contact).

## Terms of use

Introduction: The rules for using the FBSE site. Reading it is free and requires no account.

### Purpose (`objet`)

The site provides information about the federation, its official documents, its national teams, its partners and
esports news in Benin. It also lets you write to the federation.

### Access to the site (`acces`)

Access is free and open to everyone. Any connection costs are paid by the visitor.

The federation may interrupt the site to maintain or fix it.

### Contact form (`formulaire-de-contact`)

By using the form, you agree to:

- give an e-mail address that is your own;
- not send insulting, threatening or deliberately false statements;
- not share more information about another person than your request requires.

The number of submissions per hour is limited to prevent abuse.

### Content and links (`contenus-et-liens`)

The federation takes care that what it publishes is accurate, but cannot guarantee that it is free of errors. The
documents published on the [official documents](/federation/textes) page are the reference for the federation's rules.

Some links lead to other sites, which the federation does not control.

### Changes to these terms (`evolution`)

These terms change when the site changes. The date and version number are shown at the top of the page.

### Applicable law (`droit-applicable`)

These terms are governed by Beninese law. The French version prevails.

## Privacy policy

Introduction: Which personal data the site uses, why, for how long, and how to exercise your rights.

### Data controller (`responsable`)

The Beninese Esports Federation is responsible for the data described here. For any question, use the
[contact form](/contact).

Filings with the Personal Data Protection Authority (APDP): [to be completed: references].

### Contact form data (`formulaire-de-contact`)

When you write to us, we record:

- your name and e-mail address;
- the subject and text of your message;
- the name of your media outlet, for a press enquiry;
- the page or profile concerned, if you give it in a report;
- the language used, the date of receipt and the date of your consent.

This data is used only to handle your request and reply to you. It is recorded with your consent, given by ticking the
box on the form.

### People featured on the site (`personnes-presentees`)

The site publishes:

- the name, role and a short introduction of the board members, sometimes their photo;
- the names of the people in charge of the commissions and leagues;
- the names and roles of the national team staff;
- for national team players, their gamer tag and, depending on the case, their photo, their role as captain, their
  national ranking, their number of selections and their results;
- people mentioned or photographed in the news.

On the national team pages, players are presented under their gamer tag, not their legal name. Stricter rules apply
there to minors: see the [Protection of minors](/protection-des-mineurs) page.

### Who receives your data (`destinataires`)

Your message is sent by e-mail to the people in the federation who handle your request. You receive an acknowledgement
at the address you gave.

The content of a report is never sent by e-mail. It is reserved for the disciplinary commission.

The federation does not sell your data. The site host and the e-mail delivery service act on its behalf:
[to be completed: names and countries].

### How long data is kept (`duree-de-conservation`)

- Contact message: deleted 12 months after it is received.
- Report: deleted 24 months after it is received.
- Record of the e-mails sent for it: deleted at the same time as the message.
- Copy received in the federation's mailbox: [to be completed: duration].

### Cookies and audience measurement (`cookies`)

The site sets no cookies, shows no advertising and does not measure its audience.

The share buttons and the links to WhatsApp, Facebook, X, Telegram or OpenStreetMap send nothing until you open them.
After that, the rules of those services apply.

### Protection against abuse (`protection-contre-les-abus`)

To limit repeated submissions, the site keeps a fingerprint of your IP address and e-mail address for about one hour.
The IP address is not recorded with your message.

The host's technical logs: [to be completed: content and duration].

### Your rights (`vos-droits`)

You may ask to see, correct or delete your data, object to its use or withdraw your consent. Write to us through the
[contact form](/contact), giving the reference of your message if you have it.

We may ask you to confirm that the e-mail address concerned is really yours.

If our reply does not satisfy you, you may refer the matter to the APDP. These rights are provided for by Law No.
2017-20 on the Digital Code in the Republic of Benin.

## Protection of minors

Introduction: Some national team players may be under 18. This page explains what the site shows about them, and how to
report a problem.

### What the site publishes (`ce-que-le-site-publie`)

On the national team pages, the site shows, for a player who is a minor, only their gamer tag and whether they are a
starter or a substitute.

These pages show neither their legal name, nor their age, nor their photo, nor their ranking. The photo of a team that
includes a minor is not displayed there, and a result is credited to the team, not to the player.

A news article may mention or show a minor. A photo removed from a page may also remain accessible to anyone who kept
its address. In both cases, you can ask for it to be removed.

### In case of doubt (`en-cas-de-doute`)

When it does not know a player's age, the federation treats the player as a minor. All players on a youth team are
treated in this way, whatever their age.

### Asking for removal (`demander-un-retrait`)

A minor, a parent or a legal guardian may ask for information or a photo to be removed through the
[contact form](/contact).

### Report behaviour (`signaler`)

Any inappropriate behaviour towards a minor can be reported through the [contact form](/contact?objet=signalement),
with the subject “Report”. The report is confidential and reserved for the disciplinary commission.

**If a child is in danger, also call 138**, the national child helpline, free of charge and available at any time.

### Minors and the contact form (`mineurs-et-contact`)

If you are under 18, ask a parent or a trusted adult to help you before writing to us, unless you want to report a
problem and cannot talk about it with anyone around you.
```

« Report » est bien le libellé anglais de l'objet « Signalement » sur le site (`contact.en.ts`).

- [ ] **Étape 1** : tests, en échec.
  - `test_charger` : quatre versions publiées `0.1`, provisoires, datées du 2026-12-24, `articles_en` rempli ;
    `GET /api/v1/legal/cgu?langue=en` sert `"en"` ; le français servi égale `lire(fr.md)`.
  - `test_anglais_fidele_a_la_structure` : article par article, mêmes clés, même suite de types de blocs, même nombre
    d'éléments de liste, mêmes liens, même nombre de segments en gras, autant de « [to be completed: » que de
    « [à compléter : » ; « à compléter » absent de `en.md`.
  - `test_charger_deux_fois` : mêmes `pk`, quatre lignes.
  - `test_texte_modifie_sous_un_numero_publie` : publier d'abord une `cgu` `0.1` différente par `publier_texte`, puis
    `call_command("donnees_demo")` → `VersionRefusee` dont le message contient « déjà publiée » ; aucune autre version
    n'est restée.
- [ ] **Étape 2** : écrire `en.md`, implémenter `demo.py`.
- [ ] **Étape 3** : tests verts ; `make demo` deux fois de suite sans erreur ; cocher ; commit.

### Tâche 6 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make format`, puis `make lint` et `make typecheck` verts (`fr.md` doit garder son empreinte).
- [ ] Tests ciblés du lot : `make test-cible T=apps/api/apps/legal`.
- [ ] Une fois : `make test-cible T=apps/api` (découverte des apps, routes, démonstration et schéma communs).
- [ ] `make coverage-diff BASE=feature/pages-legales` : 100 % du code modifié.
- [ ] `make check-generated` et `make migrations-check` verts.
- [ ] e2e : sans objet (aucune page ; les tests navigateur sont au lot `4-ouverture-legale`).
- [ ] Périmètre : `make devteam-perimetre LOT=1-legal-api PLAN=docs/superpowers/plans/pages-legales/1-legal-api.md BASE=origin/feature/pages-legales` ;
  attendu : « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée, jamais le plan modifié pour la faire disparaître).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
