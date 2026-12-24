# Fédération, lot 3 : institution (API) — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : livrer l'app `federation` (dates clés, membres, commissions, ligues, mandat), ses services d'écriture, sa
démonstration et les routes `federation`, `federation/bureau` et `etats/federation/bureau`.

**Architecture** : une app Django autonome `apps/api/apps/federation/`, découverte par son `apps.py`. `services.py` est la
seule porte d'écriture (démonstration aujourd'hui, 6a ensuite), `lecture.py` compose les réponses, `serializers.py` choisit
la langue élément par élément. Les chiffres clés sont lus dans `apps.chiffres`, « departements » est calculé sur les ligues.

**Stack** : Django 6.1, DRF, drf-spectacular, PostgreSQL, pytest-django.

**Spec** : `docs/superpowers/specs/2026-12-24-2b-federation.md`, § 5, 6, 11, 12, 13 et 16 (section « Organisation du
travail » ; elle fait autorité). Plan de la mission `federation`, lot 3 sur 15.

## Exécution

- **Mission** : `federation` · **Issue** : à créer
- **Branche** : `feature/federation-3-institution-api` · **Base** : `feature/federation` · **Profil** : api
- **Dépendances** : aucune.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne, Conventional
  Commits en français, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon, aucun commit sans
  demande explicite. Jamais de commit sur `develop` ni `main`, jamais de `--force`, jamais de `--no-verify`.

## Avancement

Statut : 🟡 en cours · Prochaine tâche : 2

- [x] **Tâche 1** Modèles, migration et fabriques · `feature/federation-3-institution-api`
- [ ] **Tâche 2** Services d'écriture
- [ ] **Tâche 3** Route `federation`
- [ ] **Tâche 4** Routes `federation/bureau` et `etats/federation/bureau`
- [ ] **Tâche 5** Démonstration
- [ ] **Tâche 6** Contrat OpenAPI et types générés
- [ ] **Tâche 7** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours de
tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la prochaine étape.

## Fichiers du lot (exclusifs)

- `apps/api/apps/federation/**` [nouveau]
- `apps/api/openapi.yaml` (généré, partagé avec les lots 4 à 7 : exception du § 16)
- `apps/web/src/api/schema.d.ts` (généré, même exception)
- `docs/superpowers/plans/federation/3-institution-api.md` (ce plan : Avancement)

Conflit sur un fichier généré : prendre un côté, `make generate`, puis `make check-generated`.

## Fichiers en lecture seule

Tout le reste, dont : `apps/api/apps/chiffres/` (modèle `ChiffreCle`, fabrique `creer_chiffre`), `apps/api/apps/images/`
(`Image`, `ImageSerializer`), `apps/api/apps/noyau/traduction.py` (`lire_langue`, `langue_servie`, `traduit`,
`PARAMETRE_LANGUE`, `Langue`), `apps/api/apps/actualites/` (modèle à suivre ; `tests/fabriques.py:creer_image`),
`apps/api/config/`.

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM ; fabriques pour les données. Ne jamais
  modifier le code de production pour faire passer un mauvais test. 100 % du code modifié couvert. Ni `retry` ni attente
  fixe. Toutes les commandes par `make`.
- Aucune liste centrale : ni `settings.py` ni `config/urls.py` ne changent.
- Aucune route d'écriture. Pas d'admin Django.
- Dépôt public : toute personne s'appelle « Prénom Nom », aucun organisme réel, aucune photo.
- mypy strict et ruff (lignes de 120).

## Points de revue

1. Formes JSON identiques au contrat du § 16 (noms, types, `null`), et identiques dans `schema.d.ts` (unions littérales).
2. `departement` est servi sous son **nom** (« Ouémé »), dans l'ordre alphabétique ; les lots 8 et 9 l'affichent tel quel.
3. Seules les ligues enregistrées sont servies (douze avec la démonstration) ; « departements » est leur nombre.
4. Un élément non traduit en entier est servi en français, avec `langue: "fr"` (§ 11).
5. Sections vides : listes vides et `mandat: null`, jamais d'erreur (§ 13, sections masquées par le site).
6. Base en panne : la route d'état répond 500, dont le proxy fait un 503 (§ 13, « API arrêtée »).
7. Nombre de requêtes indépendant du volume ; aucune réponse mise en cache.

UI : sans objet (profil api) ; les tests navigateur et le contrôle visuel à 375, 768, 1024, 1440 et 1920 px reviennent aux
lots 8 et 9.

---

### Tâche 1 : modèles, migration et fabriques

**Fichiers :**
- Créer : `apps/api/apps/federation/{__init__,apps,models}.py`, `migrations/{__init__,0001_initial}.py`
- Test : `apps/api/apps/federation/tests/{__init__,fabriques,test_modele}.py`

**Interfaces :**
- Consomme : `images.Image`.
- Produit : `FederationConfig(name="apps.federation", verbose_name="Fédération")` et les modèles ci-dessous.

| Modèle | Champs | `ordering` |
|---|---|---|
| `DateCle` | `mois` DateField (toujours le 1er du mois) ; `titre_fr` 120 ; `titre_en` 120 vide permis ; `texte_fr` 300 ; `texte_en` 300 vide permis | `mois`, `pk` |
| `Membre` | `nom` 120 ; `fonction_fr` 120 ; `fonction_en` 120 vide permis ; `presentation_fr` 300 ; `presentation_en` 300 vide permis ; `image` FK `images.Image` (PROTECT, `null`, `blank`, `related_name="+"`) ; `ordre` PositiveSmallIntegerField, 0 | `ordre`, `pk` |
| `Commission` | `nom_fr`, `nom_en` 120 ; `role_fr`, `role_en` 80 ; `description_fr`, `description_en` 300 (les `_en` vides permis) ; `presidence` 120 ; `membres` PositiveSmallIntegerField ; `ordre` | `ordre`, `pk` |
| `Ligue` | `departement` 10, unique, choix `Departement` ; `etat` 11, choix `Etat` ; `responsable` 120 vide permis ; `role` 13, choix `Role`, vide permis | `departement` |
| `Mandat` | `debut`, `fin` PositiveSmallIntegerField | (un seul enregistrement, `pk=1`) |

Énumérations `TextChoices`, hors des classes comme `CleChiffre` dans `chiffres/models.py`, exposées par `Ligue.Departement`,
`Ligue.Etat`, `Ligue.Role` :

- `Departement`, **déclarées dans cet ordre** (code, libellé) : `alibori` Alibori, `atacora` Atacora, `atlantique`
  Atlantique, `borgou` Borgou, `collines` Collines, `couffo` Couffo, `donga` Donga, `littoral` Littoral, `mono` Mono,
  `oueme` Ouémé, `plateau` Plateau, `zou` Zou. L'ordre des codes est l'ordre alphabétique des noms.
- `Etat` : `active` « Active », `en-creation` « En création ».
- `Role` : `president` « Président », `correspondant` « Correspondant ».

Contraintes (`CheckConstraint(condition=…, name=…)`) : `federation_ligue_departement_connu`,
`federation_ligue_etat_connu`, `federation_ligue_responsable_et_role` (`responsable` et `role` tous deux vides ou tous deux
remplis ; `role` hors liste refusé par `federation_ligue_role_connu`), `federation_mandat_unique` (`pk=1`),
`federation_mandat_ordre` (`fin > debut`).

Fabriques : `creer_date_cle`, `creer_membre`, `creer_commission`, `creer_ligue`, `creer_mandat`, toutes `(**champs: object)`,
champs `_fr` numérotés et `_en` vides par défaut (modèle : `partenaires/tests/fabriques.py`). `creer_ligue` sans
`departement` prend le premier libre, `etat="active"`, sans responsable. `creer_mandat` : 2025, 2029, `pk=1`.

- [ ] **Étape 1** : écrire `test_modele.py`, le voir échouer :
  - `test_les_douze_departements_sont_declares_dans_l_ordre_alphabetique` : la liste exacte des douze codes ;
  - `test_les_dates_cles_se_lisent_dans_l_ordre_du_temps` : créées à l'envers, rendues par mois croissant ;
  - `test_les_membres_et_les_commissions_suivent_l_ordre_choisi` ;
  - `test_les_ligues_se_lisent_par_departement` : `zou`, `alibori`, `oueme` créées, lues `alibori`, `oueme`, `zou` ;
  - `test_la_base_refuse_deux_ligues_pour_un_departement` (`IntegrityError`) ;
  - `test_la_base_refuse_une_ligue_incoherente`, paramétré : département `paris`, état `dissoute`, rôle `chef` avec
    responsable, responsable sans rôle, rôle sans responsable ; chaque cas nomme sa contrainte dans `match` ;
  - `test_la_base_refuse_un_second_mandat` et `test_la_base_refuse_un_mandat_qui_finit_avant_de_commencer` (fin = début).
- [ ] **Étape 2** : écrire les modèles. `make` ne crée pas de migration : écrire `0001_initial.py` **à la main** (modèle :
  `apps/liens/migrations/0001_initial.py`), `dependencies = [("images", "0001_initial")]`.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/federation` vert ; `make migrations-check` : aucun changement détecté.
  Commit : `feat: ajoute les modèles de la fédération`.

---

### Tâche 2 : services d'écriture

**Fichiers :**
- Créer : `apps/api/apps/federation/services.py`
- Test : `apps/api/apps/federation/tests/test_services.py`

**Interfaces :**
- Consomme : les modèles de la tâche 1.
- Produit (dataclasses `frozen=True, kw_only=True`, champs de même nom que le modèle) :

```python
class FederationRefusee(ValueError): ...          # message « champ : raison »
DonneesDateCle(mois: date, titre_fr: str, texte_fr: str, titre_en: str = "", texte_en: str = "")
DonneesMembre(nom: str, fonction_fr: str, presentation_fr: str, fonction_en: str = "", presentation_en: str = "",
              image: Image | None = None, ordre: int = 0)
DonneesCommission(nom_fr: str, role_fr: str, description_fr: str, presidence: str, membres: int,
                  nom_en: str = "", role_en: str = "", description_en: str = "", ordre: int = 0)
DonneesLigue(departement: str, etat: str, responsable: str = "", role: str = "")   # departement : le code

def enregistrer_date_cle(donnees: DonneesDateCle, date_cle: DateCle | None = None) -> DateCle: ...
def enregistrer_membre(donnees: DonneesMembre, membre: Membre | None = None) -> Membre: ...
def enregistrer_commission(donnees: DonneesCommission, commission: Commission | None = None) -> Commission: ...
def enregistrer_ligue(donnees: DonneesLigue) -> Ligue: ...      # crée ou remplace la ligue du département
def enregistrer_mandat(debut: int, fin: int) -> Mandat: ...     # crée ou remplace le seul mandat
```

Règle commune, dans une seule fonction privée : travailler sur une **copie** (`copy.copy`) de l'objet existant, ou sur un
objet neuf (`pk=1` pour le mandat) ; retirer les espaces de bord des textes ; `full_clean()` (champs obligatoires,
longueurs, choix, contraintes) ; convertir `ValidationError` en `FederationRefusee` ; `save()` ; rendre l'objet
enregistré. Un refus ne change rien, ni en base ni sur l'objet passé. `mois` est ramené au 1er du mois.

- [ ] **Étape 1** : écrire les tests, les voir échouer :
  - `test_une_date_cle_est_ramenee_au_premier_du_mois` : 17 mai 2024 → 1er mai 2024 ;
  - `test_les_espaces_de_bord_sont_retires` ;
  - `test_un_texte_obligatoire_vide_est_refuse`, paramétré sur les cinq services avec `"   "` (`titre_fr`,
    `fonction_fr`, `nom_fr`, `responsable` avec rôle) et, pour le mandat, `fin < debut` ; `count() == 0` ensuite ;
  - `test_un_texte_trop_long_est_refuse` : `titre_fr` de 121 caractères, message contenant `titre_fr` ;
  - `test_un_refus_ne_change_ni_la_base_ni_l_objet` : modification refusée d'un membre existant ; `membre.nom` et la
    base gardent l'ancienne valeur ;
  - `test_un_membre_garde_sa_photo` (`creer_image()`) et `test_un_membre_peut_n_avoir_aucune_photo` ;
  - `test_un_nombre_de_membres_negatif_est_refuse` (commission) ;
  - `test_la_ligue_d_un_departement_est_remplacee` : `en-creation` puis `active` sur `donga` : une seule ligne, `active` ;
  - `test_une_ligue_incoherente_est_refusee`, paramétré : département inconnu, état inconnu, rôle sans responsable ;
  - `test_le_mandat_est_remplace` : (2025, 2029) puis (2029, 2033) : un seul, 2029 à 2033.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/federation` vert. Commit :
  `feat: ajoute les services d'écriture de la fédération`.

---

### Tâche 3 : route `federation`

**Fichiers :**
- Créer : `apps/api/apps/federation/{lecture,serializers,views,urls}.py`
- Test : `apps/api/apps/federation/tests/test_api_presentation.py`

**Interfaces :**
- Consomme : `ChiffreCle`, `lire_langue`, `langue_servie`, `traduit`, `PARAMETRE_LANGUE`.
- Produit : `GET /api/v1/federation?langue=fr|en` (contrat § 16, à l'identique) :

```ts
type Ligue = { departement: string; etat: 'active' | 'en-creation'; responsable: string; role: 'president' | 'correspondant' | '' };
type Presentation = { dates: { mois: string; titre: string; texte: string; langue: Langue }[];
  chiffres: { cle: 'joueurs' | 'teams' | 'tournois' | 'departements' | 'lieux'; valeur: number }[]; ligues: Ligue[] };
```

- `lecture.py` : `presentation() -> Presentation` (dataclass `dates: list[DateCle]`, `chiffres: list[tuple[str, int]]`,
  `ligues: list[Ligue]`). Chiffres dans l'ordre `joueurs, teams, tournois, departements, lieux` ; `matchs` écarté ; valeur
  nulle ou absente : entrée omise. `departements` = nombre de ligues enregistrées, quel que soit leur état.
- Sérialiseurs, dont les noms fixent les composants OpenAPI : `PresentationSerializer`, `DateCleSerializer`,
  `ChiffreFederationSerializer`, `LigueSerializer`. `context["langue"]` est la langue demandée ; champs comparés pour une
  date : `titre`, `texte`. `mois` au format `AAAA-MM`. `departement` = `get_departement_display()`. `langue` :
  `ChoiceField(choices=["fr", "en"])`.
- **Énumérations** (`etat`, `role`, `cle`) : un champ décrit en ligne par
  `extend_schema_field({"oneOf": [{"type": "string", "enum": [v]} for v in valeurs]})`, comme `get_statut` de
  `accueil/serializers.py` et `_type_de_bloc` des actualités. Un `ChoiceField` créerait des composants `CleEnum` ou
  `EtatEnum` que les lots 4 à 7 feraient renommer.
- Vue `PresentationView` (`APIView`, `authentication_classes = []`, `AllowAny`,
  `extend_schema(operation_id="lire_federation", parameters=[PARAMETRE_LANGUE])`) ; route
  `path("federation", never_cache(...), name="federation")`.

- [ ] **Étape 1** : écrire les tests, les voir échouer :
  - `test_une_federation_vide_repond_avec_des_listes_vides` : `{"dates": [], "chiffres": [], "ligues": []}` ;
  - `test_les_dates_cles_sont_servies_au_mois_dans_l_ordre_du_temps` : JSON exact de deux dates ;
  - `test_en_anglais_une_date_a_moitie_traduite_reste_en_francais` : `titre_en` seul → français et `langue: "fr"` ; une
    date entière en anglais → `langue: "en"` ;
  - `test_les_chiffres_suivent_l_ordre_de_la_spec_sans_les_matchs` : cinq `creer_chiffre` et deux ligues (une
    `en-creation`) → clés `joueurs, teams, tournois, departements, lieux`, `departements == 2` ;
  - `test_un_chiffre_nul_ou_absent_est_masque` : `joueurs` à 0, aucune ligue → `chiffres == []` ;
  - `test_les_ligues_sont_servies_par_nom_de_departement` : `zou` et `oueme` → `Ouémé` puis `Zou`, avec `etat`,
    `responsable`, `role` exacts, dont `role: ""` ;
  - `test_langue_inconnue` : `?langue=de` → 400 ;
  - `test_pas_de_cache` : `no-store` dans `Cache-Control` ;
  - `test_le_nombre_de_requetes_ne_depend_pas_du_volume` : 3 requêtes avec une, puis plusieurs dates et ligues
    (`django_assert_num_queries(3)`) ;
  - `test_la_route_est_en_lecture_seule` : `POST` → 405.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/federation` vert. Commit :
  `feat: sert la présentation de la fédération`.

---

### Tâche 4 : routes `federation/bureau` et `etats/federation/bureau`

**Fichiers :**
- Modifier : `apps/api/apps/federation/{lecture,serializers,views,urls}.py`
- Test : `apps/api/apps/federation/tests/test_api_bureau.py`

**Interfaces :**
- Consomme : `ImageSerializer`, `LigueSerializer` (tâche 3).
- Produit (contrat § 16) :

```ts
// GET /api/v1/federation/bureau
type Bureau = { mandat: { debut: number; fin: number } | null;
  membres: { nom: string; fonction: string; presentation: string; langue: Langue; image: Image | null }[];
  commissions: { nom: string; role: string; description: string; langue: Langue; presidence: string; membres: number }[];
  ligues: Ligue[] };
// GET /api/v1/etats/federation/bureau → 204, sans corps
```

- `lecture.bureau() -> Bureau` (dataclass) ; membres avec `select_related("image")`. Champs comparés : membre `fonction`,
  `presentation` ; commission `nom`, `role`, `description`.
- Sérialiseurs `BureauSerializer`, `MandatSerializer`, `MembreSerializer`, `CommissionSerializer` ; `image` :
  `ImageSerializer(allow_null=True)`.
- `BureauView`, `operation_id="lire_bureau_federation"`, route `federation/bureau` (nom `bureau-federation`). `etat_bureau`
  sur le modèle de `etat_liste` des actualités (`csrf_exempt`, `require_safe`, une requête
  `Membre.objects.exists()`, 204), route `etats/federation/bureau` (nom `etat-bureau-federation`). Les deux sous
  `never_cache`.

- [ ] **Étape 1** : écrire les tests, les voir échouer :
  - `test_un_bureau_vide` : `{"mandat": null, "membres": [], "commissions": [], "ligues": []}` ;
  - `test_le_bureau_complet` : JSON exact (mandat 2025 à 2029, un membre sans photo `image: null`, une commission, une
    ligue) ;
  - `test_la_photo_d_un_membre_est_servie` : `image.adresse` commence par `/media/` ;
  - `test_en_anglais_chaque_element_choisit_sa_langue` : un membre traduit (`en`), un sans `presentation_en` (`fr`,
    `fonction` en français), une commission sans `nom_en` (`fr`) ;
  - `test_le_nombre_de_requetes_ne_depend_pas_du_volume` : 4 requêtes avec un puis plusieurs membres à photos
    différentes ;
  - `test_langue_inconnue` (400) et `test_pas_de_cache`, sur les deux routes pour le cache ;
  - `test_etat_du_bureau_lit_la_base` : 204, corps vide, une requête, même sans aucun membre ;
  - `test_etat_du_bureau_base_en_panne` : `connection.execute_wrapper` qui lève `OperationalError`,
    `Client(raise_request_exception=False)` → 500 (modèle : `actualites/tests/test_api_liste.py`).
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/federation` vert. Commit :
  `feat: sert le bureau et l'organisation de la fédération`.

---

### Tâche 5 : démonstration

**Fichiers :**
- Créer : `apps/api/apps/federation/demo.py`
- Test : `apps/api/apps/federation/tests/test_demo.py`

**Interfaces :**
- Consomme : les services de la tâche 2 (jamais `objects.create`).
- Produit : `charger() -> None`, relançable. Clés de reprise : date par `mois`, membre par `fonction_fr`, commission par
  `nom_fr` (objet existant repassé au service) ; ligue et mandat sont déjà remplacés par leur service. Aucune photo.

**Mandat** : 2025, 2029. **Membres** (`nom="Prénom Nom"`, `ordre` 1 à 6) :

| fonction_fr / fonction_en | presentation_fr / presentation_en |
|---|---|
| Président / President | Ancien organisateur de tournois à Cotonou, à l'initiative de la fédération. / Former tournament organiser in Cotonou and founder of the federation. |
| Vice-présidente / Vice-President | Chargée du développement territorial et des ligues. / In charge of regional development and leagues. |
| Secrétaire général / Secretary General | Juriste, responsable des textes et de la conformité. / Lawyer in charge of regulations and compliance. |
| Trésorière / Treasurer | Expert-comptable, gestion des subventions et partenariats. / Chartered accountant managing grants and partnerships. |
| Directeur technique / Technical Director | Responsable des sélections nationales et du classement. / Head of national teams and rankings. |
| Chargée des mineurs / Safeguarding Officer | Référente protection de l'enfance et prévention. / Lead for child protection and prevention. |

**Commissions** (`presidence="Prénom Nom"`, `ordre` 1 à 3) :

| nom | role | description (fr / en) | membres |
|---|---|---|---|
| Commission sportive / Sports Commission | Calendrier, homologation / Calendar, approval | Établit le calendrier, homologue les tournois communautaires et valide les résultats. / Sets the calendar, approves community tournaments and validates results. | 7 |
| Commission d'arbitrage / Refereeing Commission | Formation des arbitres / Referee training | Forme et certifie les arbitres, désigne les officiels des compétitions nationales. / Trains and certifies referees and appoints officials for national competitions. | 5 |
| Commission de discipline / Disciplinary Commission | Sanctions, recours / Sanctions, appeals | Instruit les signalements, prononce les sanctions, examine les recours en première instance. / Investigates reports, issues sanctions and hears first-instance appeals. | 5 |

**Ligues** : actives, `president`, « Prénom Nom » : `alibori`, `atlantique`, `borgou`, `collines`, `littoral`, `mono`,
`oueme`, `plateau`, `zou`. En création sans responsable : `atacora`, `couffo`. En création avec `correspondant`
« Prénom Nom » : `donga`.

**Dates clés** (aucun organisme ni lieu nommé) :

| mois | titre (fr / en) | texte (fr / en) |
|---|---|---|
| 2024-05 | Fondation / Founding | Assemblée constitutive à Cotonou, dépôt des statuts. / Constituent assembly in Cotonou and filing of the statutes. |
| 2024-11 | Agrément ministériel / Ministry approval | Reconnaissance comme fédération sportive nationale. / Recognition as a national sports federation. |
| 2025-03 | Première AG élective / First elective general assembly | Élection du bureau exécutif pour 2025–2029. / Election of the executive board for 2025–2029. |
| 2025-06 | Affiliation internationale / International affiliation | Admission dans les instances internationales et africaines (démo). / Admission to international and African bodies (demo). |
| 2025-12 | Premier championnat national / First national championship | Finales des premiers titres nationaux à Cotonou. / Finals of the first national titles in Cotonou. |
| 2026-09 | Règlement sportif 2027 / 2027 sporting rules | Harmonisation des formats sur tous les titres officiels. / Formats harmonised across all official titles. |

- [ ] **Étape 1** : écrire les tests, les voir échouer :
  - `test_la_demonstration_remplit_la_federation` : après `charger()`, 6 dates, 6 membres, 3 commissions, 12 ligues dont
    9 actives, mandat (2025, 2029) ; `?langue=en` sur les deux routes : toutes les `langue` valent `en`, et
    `departements == 12` ;
  - `test_les_personnes_sont_fictives_et_sans_photo` : tous les `nom` et `presidence` valent « Prénom Nom », les
    `responsable` sont « Prénom Nom » ou vides, aucune `image` ;
  - `test_la_demonstration_se_relance_sans_doublon` : `charger()`, une présentation de membre altérée en base,
    `charger()` : mêmes nombres, présentation rétablie.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/federation apps/api/apps/noyau/tests/test_demo.py"` vert. Commit :
  `feat: charge les données de démonstration de la fédération`.

---

### Tâche 6 : contrat OpenAPI et types générés

**Fichiers :**
- Modifier : `apps/api/openapi.yaml`, `apps/web/src/api/schema.d.ts` (par `make generate` seulement)
- Test : `apps/api/apps/federation/tests/test_schema.py`

**Interfaces :**
- Produit : composants `Presentation`, `DateCle`, `ChiffreFederation`, `Ligue`, `Bureau`, `Mandat`, `Membre`,
  `Commission` ; opérations `lire_federation`, `lire_bureau_federation`. Les lots 8 et 9 en tirent leurs types.

- [ ] **Étape 1** : écrire `test_schema.py` (modèle : `actualites/tests/test_schema.py`, `SchemaGenerator`) :
  - `test_champs_de_la_presentation_et_du_bureau` : `required` de chaque composant égal aux clés du contrat ;
  - `test_les_valeurs_fermees_sont_decrites_en_ligne` : `etat`, `role` (avec `""`) et `cle` sont des `oneOf` des valeurs
    exactes du contrat, sans `$ref` ;
  - `test_le_mandat_et_la_photo_sont_annulables` : `nullable` sur `Bureau.mandat` et `Membre.image`.

  Les routes existant déjà, le voir échouer en remplaçant d'abord, dans `serializers.py`, un champ décrit en ligne par un
  `CharField` simple (`etat` de la ligue), puis le rétablir.
- [ ] **Étape 2** : `make generate` (échoue sur tout avertissement de drf-spectacular) ; relire le diff : ajouts seulement,
  aucune énumération existante renommée.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/federation`, `make typecheck` verts. Commit :
  `feat: publie le contrat d'API de la fédération` ; puis `make check-generated` vert.

---

### Tâche 7 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] Tests ciblés : `make test-cible T="apps/api/apps/federation apps/api/apps/accueil apps/api/apps/noyau"`.
- [ ] `make coverage-diff BASE=feature/federation` : 100 % du code modifié (jamais en même temps que `test-cible`).
- [ ] `make check-generated` et `make migrations-check` verts.
- [ ] `make demo` deux fois de suite : « Données de démonstration chargées ».
- [ ] e2e : sans objet (profil api, aucune page) ; aucun jeton e2e.
- [ ] Périmètre : `make devteam-perimetre LOT=3-institution-api PLAN=docs/superpowers/plans/federation/3-institution-api.md BASE=origin/feature/federation` ;
  attendu : « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée, jamais le plan modifié pour la faire
  disparaître).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
