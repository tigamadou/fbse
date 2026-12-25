# Jeux, API — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : le modèle `Jeu` porte la fiche d'un jeu ; des services l'enregistrent, l'activent (adresse figée, lien
court `/g/<code>`) et le désactivent ; l'API sert la liste (`GET /api/v1/jeux`), la page (`GET /api/v1/jeux/{slug}`) et
leurs routes d'état ; la démonstration montre les six jeux, leurs tournois, une communauté et un jeu désactivé.

**Architecture** : tout vit dans `apps/jeux` (`services.py` pour les écritures, `lecture.py` pour les lectures,
`liens.py` pour le préfixe « g », découvert comme les routes). Un jeu a une page s'il est **actif ou déjà ouvert**
(`ouvert_le`). La base refuse de changer l'adresse d'un jeu ouvert ou de le supprimer. La page est lue dans un seul
instantané, en un nombre constant de requêtes.

**Stack** : Django 6.1, DRF, drf-spectacular 0.30, PostgreSQL 18, pytest.

**Spec** : `docs/superpowers/specs/2026-12-25-3a-jeux.md` (§ 5, 7, 9, 10 et § 14 « Organisation du travail » ; elle
fait autorité). Plan de la mission `jeux`, lot `1-jeux-api` sur 4.

## Exécution

- **Mission** : `jeux` · **Issue** : à créer
- **Branche** : `feature/jeux-1-jeux-api` · **Base** : `feature/jeux` · **Profil** : api
- **Dépendances** : aucune. Ce lot est le seul de la mission à régénérer les deux fichiers générés.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne, Conventional
  Commits en français, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon, aucun commit
  sans demande explicite. Jamais de commit sur `develop`, `main` ou `feature/jeux`, jamais de `--force`, jamais de
  `--no-verify`.

## Avancement

Statut : 🟡 en cours · Prochaine tâche : 4

- [x] **Tâche 1** Modèle, adresse figée par la base et fabrique · `feature/jeux-1-jeux-api`
- [x] **Tâche 2** Services, lien court « g » et ouverture des jeux existants
- [x] **Tâche 3** Lecture, routes d'état et contrat OpenAPI
- [ ] **Tâche 4** Démonstration
- [ ] **Tâche 5** Vérification du lot

> Reprise : tâche 4 écrite et commitée, ses tests verts ; `make test-cible T=apps/api` échoue sur un seul test hors des > fichiers du lot, `apps/api/apps/chiffres/tests/test_chargement.py` (comptes de la démonstration : `[6, 8, 4, …]` devient > `[7, 13, 5, …]`). Prochaine étape : accord pour ce fichier, corriger, relancer `make test-cible T=apps/api`, cocher la > tâche 4, puis tâche 5 (`coverage-diff` pas encore joué) et PR.

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours
de tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la prochaine
étape.

## Fichiers du lot (exclusifs)

- `apps/api/apps/jeux/**`
- `apps/api/apps/tournois/demo.py`
- `apps/api/apps/communautes/demo.py`
- `apps/api/apps/tournois/tests/**`
- `apps/api/apps/communautes/tests/**`
- `apps/api/apps/accueil/tests/**`
- `apps/api/apps/selections/tests/**`
- `apps/api/openapi.yaml` (généré : `make generate`)
- `apps/web/src/api/schema.d.ts` (généré : `make generate`)
- `docs/superpowers/plans/jeux/1-jeux-api.md` (ce plan : Avancement)

## Fichiers en lecture seule

- `apps/api/apps/liens/**` (`services.py` : `creer_lien`, `tirer_code`, `FORME_CODE`, `CodeDejaPris`, `CodeInvalide` ;
  `contrat.py` ; `models.py`)
- `apps/api/apps/textes/**` (`Document`, `FamilleDocument`, `serializers.FormatField`, `LangueFichierField`, `demo.py`)
- `apps/api/apps/accueil/{services,serializers,views}.py` (`TOURNOIS_ANNONCES` importé)
- `apps/api/apps/selections/{lecture,demo}.py` (`instantane` importé ; la démonstration appelle `jeux.demo.charger`)
- `apps/api/apps/actualites/**` (sa démonstration charge les tournois, donc les jeux, avant les textes),
  `apps/api/apps/images/**`, `apps/api/apps/noyau/**`
- `apps/api/apps/{tournois,communautes}/{models.py,migrations/**}`
- `apps/api/config/**`, `apps/api/conftest.py`, `apps/api/pyproject.toml`, `apps/api/uv.lock`
- `docs/superpowers/specs/**`, `compose*.yml`, `Makefile`, `make/**`, `scripts/**`
- Tout `apps/web/**` hors `src/api/schema.d.ts`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue** (jamais de modification de ces fichiers depuis ce
lot).

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM ; données créées par les services ou les
  fabriques. Ne jamais modifier le code de production pour faire passer un test (le signaler). 100 % du code modifié
  couvert. Ni `retry` ni attente fixe. Commandes par `make` (et `git`).
- `pytest` tourne avec `filterwarnings = error` ; `mypy` est strict ; `ruff` sélectionne les règles `S`.
- Aucune liste centrale : routes, liens et démonstration sont découverts. Pas d'admin Django. Aucune dépendance ajoutée.
- Écritures des jeux par `apps.jeux.services` seulement (la migration de données est la seule exception).
- Aucun logo ni visuel d'éditeur dans le dépôt ; aucun âge PEGI deviné ; aucune route d'écriture ; aucune donnée de
  joueur.
- Un test existant adapté doit prouver au moins autant qu'avant.
- Les migrations sont **écrites à la main** (aucune cible `make` pour `makemigrations`), puis contrôlées par
  `make migrations-check`.

## Points de revue

1. **Adresse figée** (§ 5) : après la première activation, ni un service ni un `update()` direct ne change `slug` ou
   `ouvert_le`, et le jeu ne se supprime pas.
2. **Lien court** (§ 7) : un seul par jeu à l'ouverture, même après deux activations (simultanées ou par un objet
   périmé) ; code du jeu en minuscules, sinon tiré au sort.
3. **Visibilité** (§ 5) : jamais activé = 404 et absent partout ; désactivé = page et `/g/…` valables, absent de la
   liste et de l'accueil.
4. **Règlement** (§ 5, 7) : famille « reglement-sportif » seulement, contrôlée à l'écriture **et** à la lecture ; retenu
   sur le jeu quand il est dépublié, mais pas servi.
5. **Comptes** (§ 7) : en cours et terminés ; un tournoi à deux jeux compte une fois pour chacun.
6. **Lecture** (§ 9) : instantané unique, nombre de requêtes constant.
7. **Accueil inchangé** (§ 10) : mêmes six tournois, quatre communautés et six jeux avec la démonstration.
8. Pas d'interface dans ce lot.

---

### Tâche 1 : modèle, adresse figée par la base et fabrique

**Fichiers :**
- Créer : `apps/api/apps/jeux/migrations/0002_fiche.py`
- Modifier : `apps/api/apps/jeux/models.py`, `apps/api/apps/jeux/tests/fabriques.py`
- Test : `apps/api/apps/jeux/tests/test_modele.py`

**Interfaces :**
- Consomme : `images.Image`, `textes.Document`.
- Produit : les champs ci-dessous sur `Jeu`, la propriété `Jeu.nom_affiche`, la constante `AGES_PEGI`.
  `creer_jeu(**champs)` garde sa signature.

```python
AGES_PEGI = (3, 7, 12, 16, 18)

# Ajoutés à Jeu, tous facultatifs en base (blank=True ; "" pour les textes, null pour les autres)
nom_complet = CharField("nom complet", max_length=80)
editeur     = CharField("éditeur", max_length=60)
genre_fr    = CharField("genre (français)", max_length=40)
genre_en    = CharField("genre (anglais)", max_length=40)
format      = CharField("format", max_length=20)
plateformes = JSONField("plateformes", default=list)          # liste ordonnée de textes
pegi        = PositiveSmallIntegerField("âge PEGI", null=True)
presentation_fr = CharField("présentation (français)", max_length=600)
presentation_en = CharField("présentation (anglais)", max_length=600)
logo        = ForeignKey("images.Image", on_delete=PROTECT, null=True, related_name="+")
banniere    = ForeignKey("images.Image", on_delete=PROTECT, null=True, related_name="+")
reglement   = ForeignKey("textes.Document", on_delete=PROTECT, null=True, related_name="+")
ouvert_le   = DateTimeField("ouvert le", null=True)           # première activation, posée par le service

# Contraintes ajoutées
#   jeux_pegi_connu        : Q(pegi__isnull=True) | Q(pegi__in=AGES_PEGI)
#   jeux_plateformes_liste : jsonb_typeof(plateformes) = 'array' (même écriture que communautes_plateformes_liste)

@property
def nom_affiche(self) -> str: return self.nom_complet or self.nom
```

`actif` garde son défaut `True`, et `__str__` reste `nom` (accueil, sélections et tournois ne changent pas).

`0002_fiche` : dépendances `("jeux","0001_initial")`, `("images","0001_initial")`, `("textes","0001_initial")` ;
`AddField`, `AddConstraint`, puis `RunSQL` avec une liste d'instructions et son inverse :

```sql
CREATE FUNCTION jeux_jeu_ouvert() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'UPDATE' THEN
    IF NEW.slug = OLD.slug AND NEW.ouvert_le IS NOT DISTINCT FROM OLD.ouvert_le THEN
      RETURN NEW;
    END IF;
  END IF;
  RAISE EXCEPTION 'jeu ouvert : adresse figée, aucune suppression' USING ERRCODE = 'restrict_violation';
END $$;
CREATE TRIGGER jeux_jeu_ouvert BEFORE UPDATE OR DELETE ON jeux_jeu
  FOR EACH ROW WHEN (OLD.ouvert_le IS NOT NULL) EXECUTE FUNCTION jeux_jeu_ouvert();
-- inverse
DROP TRIGGER jeux_jeu_ouvert ON jeux_jeu;
DROP FUNCTION jeux_jeu_ouvert();
```

Fabrique : un jeu actif (défaut) est un jeu ouvert. `creer_jeu(actif=False)` reste un jeu jamais activé, comme les
tests existants l'emploient. La fabrique ne crée pas de lien court.

```python
def creer_jeu(**champs: object) -> Jeu:
    numero = next(_numeros)
    valeurs: dict[str, Any] = {"nom": f"Jeu {numero}", "code": f"J{numero}", "slug": f"jeu-{numero}"}
    valeurs |= champs
    if valeurs.get("actif", True):
        valeurs.setdefault("ouvert_le", timezone.now())
    return Jeu.objects.create(**valeurs)
```

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - `test_un_jeu_actif_de_la_fabrique_est_ouvert` et `creer_jeu(actif=False).ouvert_le is None`.
  - `nom_affiche` : avec et sans nom complet.
  - Contraintes : `pegi=13` refusé (`jeux_pegi_connu`), `pegi=None` et `12` acceptés ; `plateformes="PS5"` refusé
    (`jeux_plateformes_liste`).
  - Jeu ouvert : `Jeu.objects.filter(pk=…).update(slug="autre")`, `update(ouvert_le=None)` et `delete()` lèvent
    `IntegrityError` (chacun dans `transaction.atomic()`) ; `update(nom="Autre")` passe.
  - Jeu jamais ouvert : adresse modifiable, suppression permise.
- [ ] **Étape 2** : modèle, migration, fabrique.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps` (la fabrique sert à d'autres apps), `make migrations-check` ;
  cocher ; commit `feat(jeux): ajoute la fiche d'un jeu et fige son adresse à l'ouverture`.

---

### Tâche 2 : services, lien court « g » et ouverture des jeux existants

**Fichiers :**
- Créer : `apps/api/apps/jeux/{services,liens}.py`,
  `apps/api/apps/jeux/migrations/0003_ouvrir_les_jeux_actifs.py`
- Test : `apps/api/apps/jeux/tests/{test_services,test_liens,test_verrous,test_migration}.py`,
  `apps/api/apps/accueil/tests/test_sections.py`

**Interfaces :**
- Consomme : `creer_lien`, `tirer_code`, `FORME_CODE`, `CodeDejaPris` (`apps.liens.services`), `Lien`,
  `verifier_sans_balise`, `ArticleRefuse` (`apps.actualites.blocs`), `Document`.
- Produit :

```python
# services.py
class JeuRefuse(Exception): ...   # message affichable, préfixé du champ ; rien n'est écrit

@dataclass(frozen=True, kw_only=True)
class DonneesJeu:
    nom: str
    code: str
    slug: str
    ordre: int = 0
    nom_complet: str = ""
    editeur: str = ""
    genre_fr: str = ""
    genre_en: str = ""
    format: str = ""
    plateformes: Sequence[str] = ()
    pegi: int | None = None
    presentation_fr: str = ""
    presentation_en: str = ""
    image: Image | None = None
    logo: Image | None = None
    banniere: Image | None = None
    reglement: Document | None = None

def enregistrer_jeu(donnees: DonneesJeu, jeu: Jeu | None = None) -> Jeu: ...
def activer(jeu: Jeu, code: str | None = None) -> Jeu: ...
def desactiver(jeu: Jeu) -> Jeu: ...

# liens.py
PREFIXE = "g"
def code_souhaite(code: str) -> str | None: ...   # code en minuscules s'il a la forme d'un lien, sinon None
def trouver(cible: str) -> Contenu | Indisponible: ...
```

Règles de `enregistrer_jeu` (`@transaction.atomic`, tout contrôlé avant d'écrire, textes coupés de leurs espaces) :
1. `nom`, `code`, `slug` obligatoires ; `slug` de la forme `[a-z0-9]+(-[a-z0-9]+)*`.
2. Chaque texte : longueur maximale lue sur le champ du modèle, puis `verifier_sans_balise` (ni HTML, ni caractère de
   contrôle, donc pas de retour à la ligne) ; `ArticleRefuse` devient `JeuRefuse`.
3. `genre_en` exige `genre_fr` ; `presentation_en` exige `presentation_fr`.
4. `ordre` de 0 à 32767.
5. `plateformes` : liste ou tuple (une chaîne seule est refusée), 6 au plus, chaque élément une `str` non vide, sans
   balise, 30 caractères au plus ; l'ordre est gardé.
6. `pegi` : `None`, ou `type(pegi) is int and pegi in AGES_PEGI`.
7. `reglement` : `None`, ou `Document.objects.filter(pk=…, famille="reglement-sportif").exists()` (relu en base, publié
   ou non).
8. Jeu existant : relu sous `select_for_update()` ; s'il est ouvert, un `slug` différent est refusé.
9. Nouveau jeu : `actif=False`, `ouvert_le=None` (jamais activé). `actif` et `ouvert_le` ne sont jamais écrits ici
   ensuite.
10. Code ou adresse déjà pris : l'`IntegrityError`, levée dans un `atomic()` imbriqué, devient `JeuRefuse`.

`activer` et `desactiver` : `@transaction.atomic`, ligne relue sous `select_for_update()`.

```python
@transaction.atomic
def activer(jeu: Jeu, code: str | None = None) -> Jeu:
    """La première fois : ouvert_le et lien « g ». `code` choisit le code de ce lien ; il est ignoré ensuite.

    Un code choisi refusé (`CodeDejaPris`, `CodeInvalide`) n'active rien.
    """
    _verrouiller(jeu)
    if jeu.ouvert_le is None:
        _creer_lien_court(jeu, code)
        jeu.ouvert_le = timezone.now()
    jeu.actif = True
    jeu.save(update_fields=["actif", "ouvert_le"])
    return jeu


def _creer_lien_court(jeu: Jeu, code: str | None) -> None:
    cible = str(jeu.pk)
    if code is not None:
        creer_lien(PREFIXE, cible, code)
        return
    souhaite = code_souhaite(jeu.code)
    if souhaite is not None:
        try:
            creer_lien(PREFIXE, cible, souhaite)
            return
        except CodeDejaPris:
            pass
    creer_lien(PREFIXE, cible)
```

`desactiver` pose seulement `actif=False`.

`liens.py` (modèles importés dans la fonction, voir `apps/liens/contrat.py`) : cible = clé du jeu. Cible non numérique
ou jeu absent → `SUPPRIME` ; jeu ni actif ni ouvert → `NON_PUBLIE` ; sinon
`Contenu(page=f"/jeux/{slug}", fr=Texte(titre=nom_affiche, surtitre="Jeu"), en=Texte(titre=nom_affiche, surtitre="Game"))`.
Un jeu désactivé répond donc toujours.

`code_souhaite` : `code.lower() if FORME_CODE.fullmatch(code) else None` (forme vérifiée **avant** la mise en
minuscules).

**Migration de données** `0003_ouvrir_les_jeux_actifs`, dépendances `("jeux","0002_fiche")` et
`("liens","0002_permanence")`. Elle n'emploie que les modèles historiques : les règles des liens (unicité, forme,
permanence) sont tenues par la base, et elle n'ajoute que des lignes.

```python
def ouvrir(apps, schema_editor):
    Jeu, Lien = apps.get_model("jeux", "Jeu"), apps.get_model("liens", "Lien")
    maintenant = timezone.now()
    for jeu in Jeu.objects.filter(actif=True, ouvert_le=None).order_by("ordre", "nom", "pk"):
        jeu.ouvert_le = maintenant
        jeu.save(update_fields=["ouvert_le"])
        cible = str(jeu.pk)
        if Lien.objects.filter(prefixe="g", cible=cible).exists():
            continue
        code = code_souhaite(jeu.code)
        while code is None or Lien.objects.filter(prefixe="g", code=code).exists():
            code = tirer_code()
        Lien.objects.create(prefixe="g", code=code, cible=cible)


operations = [migrations.RunPython(ouvrir, migrations.RunPython.noop)]
```

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - `test_services` : enregistrement complet relu ; nouveau jeu inactif et jamais ouvert ; refus paramétrés (chaque
    règle 1 à 7 et 10, dont 601 caractères, `\n`, `<b>`, 7 plateformes, `"PS5"` à la place d'une liste, `pegi=True`,
    `pegi=13`, règlement d'une autre famille, anglais sans français), aucune ligne écrite ; règlement en brouillon
    accepté ; adresse modifiable avant ouverture, refusée après (jeu désactivé compris) ; modifier un jeu ouvert ne
    touche ni `actif` ni `ouvert_le`.
  - Activation : `ouvert_le` et lien `g` en `tk8` ; désactiver puis réactiver garde la date et un seul lien ; objet
    périmé (`Jeu.objects.get` pris avant une première activation) : un seul lien ; codes « eFB » puis « EFB » : le
    second reçoit un code de 4 caractères ; code « A » (invalide comme lien) : tiré au sort ; code choisi respecté ;
    code choisi pris ou invalide : exception, jeu inchangé.
  - `test_liens` : `resoudre("g", "tk8")` avant et après désactivation ; textes fr et en, nom complet ; jeu jamais
    ouvert → introuvable ; cible `"abc"` et cible inconnue → supprimé ;
    `client.get("/api/v1/liens/g/tk8/aller")` → 302 vers `/jeux/<slug>`.
  - `test_verrous` (`django_db(transaction=True)`) : le montage `tenue` de `selections/tests/test_verrous.py`, recopié ;
    `enregistrer_jeu` sur un jeu existant, `activer` et `desactiver` lèvent `OperationalError` « lock timeout » ; aucun
    lien créé.
  - `test_migration` (`django_db(transaction=True)`) : `MigrationExecutor(connection).migrate([("jeux", "0002_fiche")])` ;
    créer par les modèles historiques (`loader.project_state([...]).apps`) deux jeux actifs « eFB » et « EFB », un actif
    au code « A », un inactif, et un jeu actif qui a déjà son lien ; migrer ; vérifier `ouvert_le`, les codes (`efb`,
    tirés au sort), l'absence de lien du jeu inactif et l'absence de doublon. En `finally`, remigrer jusqu'aux
    `loader.graph.leaf_nodes()` avec un nouvel exécuteur.
  - `accueil/tests/test_sections.py` : un jeu désactivé par `desactiver` disparaît de `jeux` et ses tournois et
    communautés restent affichés avec son code ou son nom.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/jeux apps/api/apps/accueil apps/api/apps/liens"`,
  `make migrations-check` ; cocher ; commit `feat(jeux): enregistre, active et désactive les jeux avec leur lien court`.

---

### Tâche 3 : lecture, routes d'état et contrat OpenAPI

**Fichiers :**
- Créer : `apps/api/apps/jeux/{lecture,serializers,views,urls}.py`
- Modifier : `apps/api/openapi.yaml`, `apps/web/src/api/schema.d.ts` (`make generate`)
- Test : `apps/api/apps/jeux/tests/{test_api,test_requetes,test_lecture_coherente,test_schema}.py`

**Interfaces :**
- Consomme : `instantane` (`apps.selections.lecture`), `TOURNOIS_ANNONCES` (`apps.accueil.services`), `ImageSerializer`,
  `LANGUES` (`apps.actualites.serializers`), `FormatField`, `LangueFichierField` (`apps.textes.serializers`),
  `langue_servie`, `traduit`, `lire_langue`, `PARAMETRE_LANGUE`.
- Produit : les routes et les formes JSON du contrat du § 14 (`JeuResume`, `ListeJeux`, `FicheJeu`, `TournoiPasse`,
  `TournoiAnnonce`). Toutes les clés sont toujours présentes ; « absent » = chaîne vide, `null` ou liste vide.

```python
# lecture.py
ORGANISES = (Tournoi.Statut.EN_COURS, Tournoi.Statut.TERMINE)
A_VENIR_MAX, COMMUNAUTES_MAX, PASSES_MAX = 3, 3, 4

def pages() -> QuerySet[Jeu]:            # Q(actif=True) | Q(ouvert_le__isnull=False)
def lister() -> list[Jeu]:               # une requête
    organises = Count("tournois", filter=Q(tournois__statut__in=ORGANISES), distinct=True)
    actifs = Jeu.objects.filter(actif=True).select_related("logo").annotate(nombre_tournois=organises)
    return list(actifs.order_by("ordre", "nom", "pk"))   # tri explicite : annotate abandonne celui de Meta

@dataclass(frozen=True, kw_only=True)
class Fiche:
    jeu: Jeu
    reglement: Document | None           # publié ET famille « reglement-sportif »
    code_court: str                      # lien « g » le plus récent ; "" s'il n'y en a pas
    tournois: int
    total_communautes: int
    a_venir: list[Tournoi]
    passes: list[Tournoi]
    communautes: list[Communaute]

def lire_fiche(slug: str) -> Fiche | None:
```

Choix de la page :
- jeu : `pages().filter(slug=slug).select_related("logo", "banniere", "image", "reglement").first()` ;
- chiffres : `Tournoi.objects.filter(jeux=jeu, statut__in=ORGANISES).count()`, `Communaute.objects.filter(jeu=jeu).count()` ;
- à venir : `statut__in=TOURNOIS_ANNONCES`, en cours d'abord (`Case`), puis `"debut", "pk"`, trois ;
- passés : `statut=TERMINE`, `order_by("-fin", "-debut", "-pk")`, quatre ;
- communautés : `order_by("-membres", "nom", "pk")`, trois.

Formes :
- `nom` = `nom_affiche` ; `langue` du résumé = `langue_servie(jeu, ["genre"], demandée)` ; `langue` de la fiche =
  `langue_servie(jeu, ["genre", "presentation"], demandée)`, appliquée aux deux ;
- tournois (à venir **et** passés) : `langue_servie(tournoi, ["nom", "lieu"], demandée)`, comme l'accueil ; `statut` vaut
  `en-cours` ou `a-venir` (« inscriptions ouvertes » compris) ;
- `reglement` : `null` ou `{format, taille, langue_fichier, adresse: document.adresse}` ;
- `lien` : `{"prefixe": "g", "code": code_court}` ;
- `image` = `jeu.image` (aperçu de partage), `logo`, `banniere` : `ImageSerializer(allow_null=True)`.

**Énumérations** : suivre `accueil/serializers.py` et `textes/serializers.py`. Aucune énumération posée directement sur
une propriété, sauf `langue` (`ChoiceField(choices=LANGUES)`, composant existant) :
- `statut` : `SerializerMethodField` décrit par `oneOf`, un choix par valeur, comme `AccueilTournoiSerializer` ;
- `reglement.format`, `reglement.langue_fichier` : `FormatField`, `LangueFichierField` importés ;
- `pegi` : champ entier nullable décrit par
  `extend_schema_field({"nullable": True, "oneOf": [{"type": "integer", "enum": [3, 7, 12, 16, 18]}]})`. Le type
  généré doit être `3 | 7 | 12 | 16 | 18 | null` ; s'il perd `null`, ajouter `None` aux valeurs de l'`enum`.

Composants nommés : `JeuResume`, `ListeJeux`, `FicheJeu`, `JeuReglement`, `JeuLien`, `JeuChiffres`, `JeuTournoiPasse`,
`JeuTournoiAnnonce`, `JeuCommunaute`, `ErreurJeu` (aucun ne doit renommer un composant existant).

Vues (`authentication_classes = []`, `AllowAny`), `operation_id` `lister_jeux` et `lire_jeu` ; la fiche se lit et se
sérialise **dans** `with instantane():` ; inconnu → `404 {"detail": "introuvable"}`. États : vues Django simples
(`csrf_exempt`, `require_safe`), comme les sélections : liste, `Jeu.objects.filter(actif=True).exists()` puis 204 ;
fiche, `pages().filter(slug=slug).exists()` → 204 ou 404. Base en panne : l'erreur remonte (le proxy du site en fait un
503).

```python
urlpatterns = [
    path("jeux", never_cache(ListeJeuxView.as_view()), name="lister-jeux"),
    path("jeux/<slug:slug>", never_cache(FicheJeuView.as_view()), name="lire-jeu"),
    path("etats/jeux", never_cache(etat_jeux), name="etat-jeux"),
    path("etats/jeux/<slug:slug>", never_cache(etat_jeu), name="etat-jeu"),
]
```

- [ ] **Étape 1** : écrire les tests, les voir échouer. Jeux ouverts par `creer_jeu` / les services, tournois et
  communautés par leurs fabriques, règlement par `textes.tests.fabriques.creer_document`.
  - Liste : zéro, un et sept jeux actifs ; ordre ; inactif et désactivé absents ; nom complet ; `tournois` à 0 ; en
    cours et terminés comptés, brouillon, à venir, inscriptions et annulé non ; un tournoi à deux jeux compte 1 pour
    chacun.
  - Fiche : jeu complet ; jeu nu (chaînes vides, `null`, listes vides, `lien.code == ""`) ; désactivé : 200 et
    `actif` faux ; jamais activé et inconnu : 404.
  - Tournois : trois au plus à venir, en cours d'abord puis par date ; quatre passés les plus récents ; brouillon et
    annulé nulle part ; tournoi à deux jeux sur les deux fiches.
  - Communautés : trois plus grandes ; `chiffres.communautes` compte toutes.
  - Règlement : servi ; dépublié (`retirer`) → `null` puis revient à la republication ; famille changée après coup par
    `enregistrer_document` → `null`.
  - Langue : `?langue=en` avec et sans anglais (genre seul traduit : liste `en`, fiche `fr`) ; `?langue=xx` → 400 ;
    tournoi à moitié traduit servi en français.
  - États : 204 ; 204 pour un désactivé ; 404 ; `Cache-Control` sans cache sur les quatre routes ; `POST` → 405.
  - `test_requetes` : nombre de requêtes identique avec un élément par bloc et avec des blocs au-delà de leur limite
    (images distinctes), pour la liste et la fiche.
  - `test_lecture_coherente` : le montage `lire_pendant` de `selections/tests/test_lecture_coherente.py`, recopié ; une
    communauté créée juste avant la première lecture de `communautes_communaute` n'apparaît ni dans le chiffre ni dans
    la liste.
  - `test_schema` : `pegi`, `statut`, `reglement.format`, `reglement.langue_fichier` décrits en ligne avec leurs
    valeurs ; `Sante.statut` reste `#/components/schemas/StatutEnum`.
- [ ] **Étape 2** : implémenter ; `make generate` ; relire le diff des deux fichiers générés (aucun composant existant
  renommé ; types conformes au contrat du § 14). Tout écart avec ce contrat se signale dans l'issue.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/jeux`, `make typecheck` ; cocher ; commit
  `feat(api): sert la liste des jeux et leur page`.

---

### Tâche 4 : démonstration

**Fichiers :**
- Modifier : `apps/api/apps/jeux/demo.py`, `apps/api/apps/tournois/demo.py`, `apps/api/apps/communautes/demo.py`
- Test : `apps/api/apps/jeux/tests/test_demo.py`, `apps/api/apps/tournois/tests/test_demo.py`,
  `apps/api/apps/communautes/tests/test_demo.py`, `apps/api/apps/accueil/tests/test_demo.py`

**Interfaces :**
- Consomme : `enregistrer_jeu`, `activer`, `desactiver`, `Document`.
- Produit : `jeux.demo.charger()` (même nom, encore appelé par les démonstrations des tournois, communautés et
  sélections).

**Jeux** (ordre 1 à 6, activés) :

| nom | code | slug | nom complet | éditeur | genre fr / en | format | plateformes | PEGI | annexe |
|---|---|---|---|---|---|---|---|---|---|
| Tekken 8 | TK8 | tekken-8 | | Bandai Namco | Combat / Fighting | 1v1 | PS5, PC | 12 | Annexe 1 — Tekken 8 |
| Street Fighter 6 | SF6 | street-fighter-6 | | Capcom | Combat / Fighting | 1v1 | PS5, PC | | |
| EA FC 27 | FC27 | ea-fc-27 | | EA Sports | Football / Football | 1v1 | PS5 | | Annexe 2 — EA FC 27 |
| eFootball | eFB | efootball | | Konami | Football / Football | 1v1 | Mobile | | |
| Clash Royale | CR | clash-royale | | Supercell | Stratégie / Strategy | 1v1 | Mobile | | |
| MLBB | MLBB | mlbb | Mobile Legends: Bang Bang | Moonton | MOBA / MOBA | 5v5 | Mobile | | |

Présentations (fr / en), la première mot pour mot d'après la maquette :

- `tekken-8` : « Jeu de combat en trois dimensions, discipline historique de la scène béninoise. Compétitions jouées sur
  PS5, paramètres de tournoi FBSE, manches en 3 rounds gagnants. » / « A three-dimensional fighting game and a
  long-standing discipline of the Beninese scene. Competitions are played on PS5 with FBSE tournament settings, first to
  3 rounds. »
- `street-fighter-6` : « Jeu de combat en un contre un. » / « A one-on-one fighting game. »
- `ea-fc-27` : « Simulation de football en un contre un. » / « A one-on-one football simulation. »
- `efootball` : « Jeu de football joué sur mobile. » / « A football game played on mobile. »
- `clash-royale` : « Jeu de stratégie en temps réel sur mobile. » / « A real-time strategy game on mobile. »
- `mlbb` : « Jeu d'arène en équipes de cinq sur mobile. » / « A five-a-side team arena game on mobile. »

**Septième jeu**, fictif, en français seulement (montre la mention de langue) : « Duel des Lagunes », code `DDL`, slug
`duel-des-lagunes`, ordre 7, genre « Combat », format « 1v1 », plateformes « Mobile », présentation « Jeu fictif de
démonstration, retiré des titres officiels. », activé une première fois puis désactivé.

```python
def charger() -> None:
    for ordre, exemple in enumerate(JEUX, start=1):
        existant = Jeu.objects.filter(slug=exemple.slug).first()
        jeu = enregistrer_jeu(_donnees(exemple, ordre, existant), existant)
        if exemple.retire:
            if jeu.ouvert_le is None:
                activer(jeu)
            desactiver(jeu)
        else:
            activer(jeu)
```

`_donnees` garde `image`, `logo` et `banniere` du jeu existant. Règlement :
`Document.objects.filter(famille="reglement-sportif", titre_fr=exemple.annexe).first()`, et à défaut celui du jeu
existant ; aucune requête si `exemple.annexe` est vide.

**Règlements** : `jeux.demo` ne charge **pas** les textes (les autres démonstrations et leurs tests ne créent ainsi
aucun document ni fichier). Il rattache les annexes déjà présentes. Avec `make demo`, les apps passent par ordre
alphabétique : `tournois` vient après `textes` et rappelle `jeux.demo.charger`, qui les rattache dès le premier
chargement. Le dire dans la docstring du module ; le test par `donnees_demo` ci-dessous le prouve. Ne pas retirer
l'appel de `tournois/demo.py`.

**Tournois ajoutés** (jours relatifs à aujourd'hui, jeu `TK8`) :

| slug | nom fr / en | début, fin | lieu fr / en | statut | officiel | photo |
|---|---|---|---|---|---|---|
| open-national-tekken-8-etape-1 | Open National Tekken 8 — Étape 1 / Tekken 8 National Open — Stage 1 | -28, -27 | Palais des Sports, Cotonou / Sports Palace, Cotonou | terminé | oui | |
| tekken-cotonou-monthly-8 | Tekken Cotonou Monthly #8 / idem | -49, -49 | Cyber Akpakpa, Cotonou / Akpakpa Cyber Café, Cotonou | terminé | non | |
| coupe-de-l-oueme-tekken | Coupe de l'Ouémé Tekken / Ouémé Tekken Cup | -63, -63 | Porto-Novo / Porto-Novo | terminé | non | |
| tekken-cotonou-monthly-10 | Tekken Cotonou Monthly #10 / idem | 49, 49 | Cyber Akpakpa, Cotonou / Akpakpa Cyber Café, Cotonou | inscriptions ouvertes | non | 4 |
| open-national-tekken-8-etape-4 | Open National Tekken 8 — Étape 4 / Tekken 8 National Open — Stage 4 | 56, 57 | Palais des Congrès, Parakou / Conference Centre, Parakou | à venir | oui | 5 |

Les deux tournois à venir commencent après J+35, dernier annoncé d'aujourd'hui : les six de l'accueil ne changent pas.

**Communauté ajoutée** : `("tekken-parakou", "Tekken Parakou", "TKP", "TK8", "Parakou", 86, [Plateforme.WHATSAPP])`,
sous les 96 membres de la quatrième : l'accueil ne change pas.

- [ ] **Étape 1** : adapter et compléter les tests, les voir échouer.
  - `jeux/tests/test_demo.py` : codes actifs dans l'ordre `["TK8", "SF6", "FC27", "eFB", "CR", "MLBB"]` ; sept jeux en
    tout, le septième inactif et ouvert ; aucune image, logo, bannière ; `Image` vide ; PEGI `{"TK8": 12}` seulement ;
    présentation de Tekken 8 exacte ; `/g/tk8` mène à `/jeux/tekken-8` ; `charger()` seul ne crée aucun `Document` ;
    relance sans doublon de jeux ni de liens ; relance d'un jeu désactivé à la main parmi les six : réactivé, même
    `ouvert_le` ; un règlement et un logo posés avant relance sont gardés.
  - Après `call_command("donnees_demo")` (une fois, base vide) : `tekken-8` et `ea-fc-27` portent leur annexe, les
    cinq autres aucun ; la fiche `tekken-8` a 5 tournois organisés, 2 communautés, à venir
    `open-national-tekken-8-etape-3`, `nuit-des-combattants`, `tekken-cotonou-monthly-10`, passés étape 2, étape 1,
    monthly 8, Coupe de l'Ouémé.
  - `tournois/tests/test_demo.py` : 13 tournois ; statuts `en-cours` 1, `inscriptions-ouvertes` 4, `a-venir` 3,
    `termine` 4, `brouillon` 1 ; 14 liaisons ; tournois sans photo toujours `{"termine", "brouillon"}` et 8 avec ;
    renommer le test qui annonce « six » ; les autres assertions restent.
  - `communautes/tests/test_demo.py` : `[312, 204, 148, 96, 86]`, 5 après relance.
  - `accueil/tests/test_demo.py` : garder toutes les assertions et ajouter les preuves que rien n'a changé : slugs des
    tournois égaux à `open-national-tekken-8-etape-3`, `nuit-des-combattants`, `coupe-du-benin-ea-fc-27`,
    `championnat-national-mlbb-saison-1`, `clash-royale-parakou-cup`, `efootball-ligue-atlantique` ; communautés
    `tekken-cotonou`, `clash-porto-novo`, `mlbb-parakou`, `fc-abomey-gamers` ; jeux, les six slugs.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/api` (les démonstrations des sélections et des actualités chargent aussi les
  jeux) ; `make demo` deux fois sur la pile du lot ; cocher ; commit
  `feat(jeux): complète la démonstration des jeux, de leurs tournois et communautés`.

---

### Tâche 5 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] Tests du lot et de leurs consommateurs : `make test-cible T=apps/api`.
- [ ] `make coverage-diff BASE=feature/jeux` : 100 % du code modifié (après les tests, pas en même temps).
- [ ] `make check-generated` et `make migrations-check`.
- [ ] e2e : sans objet pour le profil `api` ; la CI de la PR les joue avec la nouvelle démonstration.
- [ ] Périmètre :
  `make devteam-perimetre LOT=1-jeux-api PLAN=docs/superpowers/plans/jeux/1-jeux-api.md BASE=origin/feature/jeux` ;
  attendu : « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée, jamais le plan modifié pour la faire
  disparaître).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
