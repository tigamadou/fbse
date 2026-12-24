# Partenaires : niveaux et descriptions (API) — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : chaque partenaire a un niveau et une description courte ; `GET /api/v1/partenaires` les rend groupés ;
la démonstration en compte quatorze ; l'accueil ne change pas de comportement.

**Architecture** : l'app `apps/api/apps/partenaires` existante (modèle et `demo.py`) gagne une migration, un service
d'écriture, une lecture, un sérialiseur et ses routes, sur le modèle de `apps/actualites`. Aucune liste centrale :
`urls.py` et `demo.py` sont découverts. L'app `accueil` n'est pas modifiée, seul son test de démonstration change.

**Stack** : Django 6.1, DRF, drf-spectacular, PostgreSQL, pytest.

**Spec** : `docs/superpowers/specs/2026-12-24-2b-federation.md` (§ 9, § 11, § 12, § 16 ; elle fait autorité).

## Exécution

- **Mission** : `federation` · **Issue** : à créer
- **Branche** : `feature/federation-6-partenaires-api` · **Base** : `feature/federation` · **Profil** : api
- **Dépendances** : aucune. Les lots 3, 4, 5 et 7 touchent aussi les deux fichiers générés : en conflit, prendre un
  côté, `make generate`, puis `make check-generated`.
- **Tests existants** : `apps/api/apps/chiffres/tests/test_chargement.py` attend six partenaires ; il passe à quatorze dans ce lot.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne, Conventional
  Commits en français, sans trailer, **jamais de mention de co-auteur IA**. Jamais de commit sur `develop`, `main` ou
  `feature/federation`, jamais de `--force`, jamais de `--no-verify`.

## Avancement

Statut : 🟦 en cours · Prochaine tâche : 4

- [x] **Tâche 1** Modèle, migration et service d'écriture · `feature/federation-6-partenaires-api`
  - [x] Tests en échec
  - [x] Modèle, migration, service
- [x] **Tâche 2** Routes `partenaires` et `etats/partenaires`, contrat régénéré
  - [x] Tests en échec
  - [x] Lecture, sérialiseur, vues, routes, `make generate`
- [x] **Tâche 3** Quatorze partenaires de démonstration
  - [x] Tests en échec
  - [x] `demo.py`
- [ ] **Tâche 4** Vérification du lot

> Reprise : (vide)

## Fichiers du lot (exclusifs)

- `apps/api/apps/partenaires/**`
- `apps/api/apps/accueil/tests/test_demo.py`
- `apps/api/apps/chiffres/tests/test_chargement.py`
- `apps/api/apps/accueil/tests/test_requetes.py` (aucun changement attendu : il crée ses six partenaires par fabrique)
- `apps/api/openapi.yaml` (généré)
- `apps/web/src/api/schema.d.ts` (généré)
- `docs/superpowers/plans/federation/6-partenaires-api.md` (ce plan : Avancement)

## Fichiers en lecture seule

`apps/api/apps/accueil/` (hors les deux tests ci-dessus), `apps/api/apps/actualites/` (modèle à suivre),
`apps/api/apps/noyau/traduction.py`, `apps/api/apps/images/`, `apps/api/config/**`, `apps/web/**` hors `schema.d.ts`.

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## Contraintes globales

Test écrit d'abord, vu en échec, puis code ; aucun mock de la base ni de l'ORM ; fabriques pour les données ; ne jamais
modifier le code de production pour faire passer un mauvais test ; 100 % du code modifié couvert ; ni `retry` ni attente
fixe ; dépôt public : aucune organisation réelle ; commandes par `make` seulement. Pytest traite tout avertissement
comme une erreur ; mypy est en mode strict.

## Points de revue

1. L'accueil montre **tous** les partenaires, triés par `ordre`, `nom`, `pk`, quel que soit leur niveau ; sa forme JSON
   ne gagne aucun champ. `Partenaire.Meta.ordering` reste `["ordre", "nom"]`.
2. Forme JSON identique au contrat du § 16 ; niveaux vides absents (§ 13 « chaque section vide est masquée »).
3. La route d'état lit la base : base en panne → 500, que le site change en 503 (§ 13 « API arrêtée »).
4. Aucune route d'écriture, aucune authentification, réponses jamais mises en cache.
5. Le schéma généré n'ajoute aucune énumération nommée (`CleEnum` se heurterait aux champs `cle` des lots 3 et 4).
6. Critères du § 13 « `ci-ok` vert, 100 % couvert » ; les critères de page (captures, accessibilité, poids de
   `/partenaires`) reviennent au lot 13.

Interface : sans objet (lot API) ; ni test navigateur ni contrôle visuel.

---

### Tâche 1 : modèle, migration et service d'écriture

**Fichiers :**
- Modifier : `apps/api/apps/partenaires/models.py`
- Créer : `apps/api/apps/partenaires/migrations/0002_partenaire_niveau_description.py`,
  `apps/api/apps/partenaires/services.py`
- Test : `apps/api/apps/partenaires/tests/test_modele.py` (compléter),
  `apps/api/apps/partenaires/tests/test_services.py`, `apps/api/apps/partenaires/tests/test_migration.py`

**Interfaces :**

```python
# models.py
class NiveauPartenaire(models.TextChoices):  # l'ordre de déclaration est l'ordre d'affichage
    INSTITUTIONS = "institutions", "Tutelle et institutions"
    FEDERATIONS = "federations", "Fédérations internationales"
    OFFICIELS = "officiels", "Partenaires officiels"
    LOCAUX = "locaux", "Partenaires locaux"
# Partenaire.Niveau: TypeAlias = NiveauPartenaire  (comme Article.Categorie, même « noqa: UP040 »)
# niveau = CharField("niveau", max_length=12, choices=Niveau, default=Niveau.OFFICIELS)
# description_fr = CharField("description (français)", max_length=160, blank=True)
# description_en = CharField("description (anglais)", max_length=160, blank=True)
# contrainte ajoutée : CheckConstraint(condition=Q(niveau__in=NiveauPartenaire.values), name="partenaires_niveau_connu")

# services.py
class PartenaireRefuse(ValueError): ...

@dataclass(frozen=True, kw_only=True)
class DonneesPartenaire:
    nom: str
    niveau: str = "officiels"
    description_fr: str = ""
    description_en: str = ""
    lien: str = ""
    ordre: int = 0
    image: Image | None = None

def enregistrer_partenaire(donnees: DonneesPartenaire, partenaire: Partenaire | None = None) -> Partenaire: ...
```

Règles du service, toutes vérifiées **avant** d'écrire (un refus ne change ni la base ni l'objet passé) ; chaque message
commence par le nom du champ (`"nom : obligatoire"`) :

- `nom`, `description_fr`, `description_en`, `lien` sont débarrassés des espaces de bord ;
- `nom` : obligatoire, 80 caractères au plus, pas déjà pris par un autre partenaire ;
- descriptions : 160 au plus ; `nom` et descriptions passent par `apps.actualites.blocs.verifier_sans_balise`, dont
  l'exception `ArticleRefuse` est convertie en `PartenaireRefuse` ;
- `niveau` dans `Partenaire.Niveau.values` ;
- `lien` : vide, ou `django.core.validators.URLValidator(schemes=["http", "https"])`, 200 au plus ;
- `ordre` : de 0 à 32767.

La migration est écrite à la main (il n'y a pas de cible `make` pour `makemigrations`) ; `make migrations-check`
confirme qu'elle correspond au modèle. Dépendance : `("partenaires", "0001_initial")`. Opérations : `AddField` de
`niveau` (`default="officiels"`, c'est lui qui classe les partenaires déjà enregistrés), de `description_fr` et de
`description_en`, puis `AddConstraint`.

- [ ] **Étape 1** : écrire les tests.
  - `test_modele.py` : `test_un_partenaire_est_officiel_et_sans_description_par_defaut` (`niveau == "officiels"`, deux
    descriptions `""`) ; `test_la_base_refuse_un_niveau_inconnu` (`IntegrityError`, `match="partenaires_niveau_connu"`).
  - `test_services.py` :
    - `test_cree_un_partenaire_avec_ses_champs_sans_espaces_de_bord` (tous les champs relus depuis la base) ;
    - `test_remplace_le_contenu_d_un_partenaire_existant` (même `pk`, un seul enregistrement) ; réenregistrer sous son
      propre nom est accepté ;
    - `test_refuse_et_ne_change_rien`, paramétré : nom vide, nom d'espaces, nom de 81, nom avec `<b>`, nom déjà pris,
      description de 161 (fr puis en), description avec `<script>`, description avec `"\x00"`, niveau `"or"`, liens
      `"javascript:alert(1)"`, `"ftp://example.org"`, `"/page"`, lien de plus de 200, ordre `-1` et `32768`.
      Assertions : `PartenaireRefuse` avec `match=` sur le nom du champ ; l'objet existant et sa ligne sont inchangés.
  - `test_migration.py` : `test_les_partenaires_deja_enregistres_deviennent_officiels`, avec
    `django.db.migrations.executor.MigrationExecutor(connection)` dans un test `django_db` ordinaire (le DDL de
    PostgreSQL est annulé avec la transaction) : migrer vers `("partenaires", "0001_initial")`, créer un partenaire par
    le modèle historique (`executor.loader.project_state(...).apps.get_model`), **sans image**, recréer l'exécuteur,
    migrer vers `0002`, relire `niveau == "officiels"` et `description_fr == ""`. Si le DDL est refusé dans la
    transaction, passer en `django_db(transaction=True)` en remettant la base à la dernière migration en fin de test.
- [ ] **Étape 2** : `make test-cible T=apps/api/apps/partenaires` → échecs attendus (champs et module absents).
- [ ] **Étape 3** : modèle, migration, service ; relancer, puis `make migrations-check` ; cocher ; commit
  `feat: ajoute le niveau et la description des partenaires`.

---

### Tâche 2 : routes de lecture et d'état

**Fichiers :**
- Créer : `apps/api/apps/partenaires/{lecture,serializers,views,urls}.py`
- Modifier (générés) : `apps/api/openapi.yaml`, `apps/web/src/api/schema.d.ts`
- Test : `apps/api/apps/partenaires/tests/test_api.py`, `apps/api/apps/partenaires/tests/test_schema.py`

**Interfaces :**
- Consomme : `lire_langue`, `PARAMETRE_LANGUE`, `langue_servie(p, ["description"], demandee)`, `traduit` ;
  `ImageSerializer` ; `LANGUES` de `apps.actualites.serializers` (pour réutiliser `LangueEnum`).
- Produit : `lecture.par_niveau() -> list[tuple[str, list[Partenaire]]]` (ordre de `Partenaire.Niveau.values`, niveaux
  vides absents, dans un niveau `ordre`, `nom`, `pk` ; une seule requête, `select_related("image")`).
- Sérialiseurs (leur nom fixe le composant OpenAPI) : `PartenaireSerializer` (`nom`, `description`, `langue`, `lien`,
  `image` annulable), `NiveauPartenairesSerializer` (`cle`, `partenaires`), `PartenairesSerializer` (`niveaux`).
- `cle` est déclaré comme `AccueilTournoiSerializer.get_statut` : un `oneOf` d'énumérations à une valeur, par
  `extend_schema_field`, pour qu'aucune énumération `CleEnum` ne soit extraite.
- `views.py` : `PartenairesView` (`APIView`, `authentication_classes = []`, `AllowAny`,
  `operation_id="lister_partenaires"`, `parameters=[PARAMETRE_LANGUE]`) et `etat_partenaires` (`csrf_exempt`,
  `require_safe`, `Partenaire.objects.exists()` puis 204).
- `urls.py` : `path("partenaires", never_cache(...), name="lister-partenaires")` et
  `path("etats/partenaires", never_cache(etat_partenaires), name="etat-partenaires")`.

- [ ] **Étape 1** : écrire les tests (partenaires créés par `creer_partenaire`).
  - `test_sans_partenaire_aucun_niveau` : `{"niveaux": []}`.
  - `test_les_niveaux_suivent_l_ordre_fixe_et_les_vides_sont_absents` : créer `locaux` puis `institutions` puis
    `officiels` → clés `["institutions", "officiels", "locaux"]`.
  - `test_dans_un_niveau_l_ordre_choisi_puis_le_nom` : ni l'ordre de création ni l'alphabet ne donnent le résultat.
  - `test_forme_exacte` : égalité complète du JSON, avec une image (`photo_demo(1)`, champs comme dans
    `accueil/tests/test_sections.py`) et un partenaire sans image ni lien (`image: null`, `lien: ""`).
  - `test_la_description_est_servie_dans_la_langue_demandee`, paramétré : en/en rempli → texte anglais, `"en"` ; en
    anglais vide et français rempli → texte français, `"fr"` ; deux vides → `""`, `"en"` ; `fr` → `"fr"`.
  - `test_langue_inconnue_400` (`?langue=de`).
  - `test_requetes_constantes` : autant de requêtes avec un partenaire à image qu'avec un par niveau, images
    différentes (`CaptureQueriesContext`).
  - `test_la_reponse_n_est_pas_mise_en_cache` : `"no-store" in reponse["Cache-Control"]`.
  - `test_etat_lit_la_base` : `django_assert_num_queries(1)`, 204, corps vide.
  - `test_etat_base_en_panne` : 500, comme `test_etat_liste_base_en_panne` d'`actualites` ;
    `test_etat_refuse_un_post` : 405.
  - `test_schema.py` (modèle : `actualites/tests/test_schema.py`) : `required` exacts de `Partenaire`,
    `NiveauPartenaires` et `Partenaires` ; les valeurs du `oneOf` de `cle` sont les quatre niveaux dans l'ordre ;
    `Partenaire.image` annulable ; aucun composant `CleEnum`.
- [ ] **Étape 2** : `make test-cible T=apps/api/apps/partenaires` → 404 sur les routes.
- [ ] **Étape 3** : implémenter ; `make generate` (échoue sur tout avertissement) ; relire le diff des deux fichiers
  générés : seuls des ajouts liés aux partenaires, aucune énumération renommée.
- [ ] **Étape 4** : tests verts, `make typecheck` ; cocher ; commit `feat: ajoute la route de lecture des partenaires`.

---

### Tâche 3 : quatorze partenaires de démonstration

**Fichiers :**
- Modifier : `apps/api/apps/partenaires/demo.py`, `apps/api/apps/partenaires/tests/test_demo.py`,
  `apps/api/apps/accueil/tests/test_demo.py`, `apps/api/apps/chiffres/tests/test_chargement.py` 

**Interfaces :**
- Consomme : `enregistrer_partenaire`, `DonneesPartenaire`.
- Produit : `charger()` relançable, retrouvant chaque partenaire par son nom et conservant son `image`.

`ordre` = rang dans le tableau (les six de la spec 2a gardent les rangs 1 à 6, leurs noms et leurs liens, donc l'accueil
commence comme avant). Lien : `https://example.org/<chemin>` ; chemin vide : pas de lien.

| Nom | Niveau | Chemin | Description fr | Description en |
|---|---|---|---|---|
| Ministère de tutelle (démo) | institutions | tutelle | Tutelle ministérielle | Supervising ministry |
| Comité sportif (démo) | federations | comite | Partenaire associé | Associate partner |
| Instance internationale (démo) | federations | instance | Affiliation mondiale | World affiliation |
| Confédération régionale (démo) | federations | confederation | Affiliation continentale | Continental affiliation |
| Opérateur mobile (démo) | officiels | operateur | Connectivité des tournois | Tournament connectivity |
| Équipementier (démo) | officiels | equipementier | Équipement des postes | Gaming station equipment |
| Agence du numérique (démo) | institutions | agence-numerique | Soutien institutionnel | Institutional support |
| Ville partenaire (démo) | institutions | ville | Mise à disposition des lieux | Venue provision |
| Banque partenaire (démo) | officiels | banque | Dotations des circuits | Circuit prize money |
| Média national (démo) | officiels | media | Couverture éditoriale | Editorial coverage |
| Cybercafé partenaire (démo) | locaux | cybercafe | Lieu partenaire | Partner venue |
| Centre culturel (démo) | locaux | centre-culturel | Accueil d'événements | Event hosting |
| Université partenaire (démo) | locaux | universite | Partenariat universitaire | University partnership |
| Salle de jeu (démo) | locaux | (vide) | Lieu partenaire | Partner venue |

Soit 3, 3, 4 et 4 par niveau, comme la maquette `design/source/Partenaires et Contact.dc.html`.

- [ ] **Étape 1** : mettre à jour les tests.
  - `partenaires/tests/test_demo.py` : `test_la_demonstration_cree_quatorze_partenaires_sans_logo` (ordres 1 à 14 ; tous
    les noms finissent par « (démo) » ; les six premiers noms sont ceux de la spec 2a, dans l'ordre ; effectifs par
    niveau `[3, 3, 4, 4]` ; descriptions fr et en remplies ; liens vides ou sous `https://example.org/`, un seul vide ;
    aucune image).
  - `test_la_demonstration_se_relance_sans_doublon` : 14.
  - `test_la_demonstration_classe_les_partenaires_deja_la_et_garde_leur_logo` : créer d'abord « Comité sportif (démo) »
    (`officiels`, image `photo_demo(1)`), charger : même `pk`, niveau `federations`, image conservée.
  - `accueil/tests/test_demo.py` : `"partenaires": 14` ; ajouter que les six premiers noms de
    `accueil["partenaires"]` sont ceux de la spec 2a, dans l'ordre.
  - `chiffres/tests/test_chargement.py` : `[6, 8, 4, 6, 14, 5]`.
- [ ] **Étape 2** : `make test-cible T="apps/api/apps/partenaires apps/api/apps/accueil apps/api/apps/chiffres"` →
  échecs sur les effectifs.
- [ ] **Étape 3** : écrire `demo.py` ; relancer, tout vert ; cocher ; commit
  `feat: porte les partenaires de démonstration à quatorze`.

---

### Tâche 4 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T=.` (une fois, à la fin).
- [ ] `make coverage-diff BASE=feature/federation` : 100 % du code modifié (ne pas le lancer en même temps que
  `test-cible`).
- [ ] `make check-generated` (après commit des fichiers générés) et `make migrations-check`.
- [ ] `make poids` : la page d'accueil, qui porte huit partenaires de plus, reste sous ses plafonds. Un dépassement se
  signale (l'accueil n'est pas dans ce lot, les plafonds ne se relèvent pas).
- [ ] e2e : sans objet (profil `api`). Le contrôle de l'accueil au navigateur revient au lot 15.
- [ ] Périmètre :
  `make devteam-perimetre LOT=6-partenaires-api PLAN=docs/superpowers/plans/federation/6-partenaires-api.md BASE=origin/feature/federation`
  ; attendu : « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
