# Lieux, socle des données — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : l'app `lieux` porte les lieux et leurs photos ; un service est la seule porte d'écriture ; le lien court
`l` naît avec la fiche ; la démonstration charge les dix lieux de la maquette et les cas limites du § 13.

**Architecture** : `apps/api/apps/lieux` (`apps.py`, `models.py`, `services.py`, `lecture.py`, `liens.py`, `demo.py`,
`migrations/`, `tests/`), découverte par son `apps.py` : réglages, liens et démonstration la trouvent seuls, aucune liste
centrale à modifier. **Aucune route, aucun sérialiseur, aucun fichier généré, aucune interface** (le lot 6 ajoute la
lecture de l'annuaire et de la fiche).

**Stack** : Django 6.1, PostgreSQL 18, pytest, stockage S3 pour les photos.

**Spec** : `docs/superpowers/specs/2026-12-27-3c-lieux-communautes-associations.md` (§ 5, 9, 10, 13, 14 et § 17
« Organisation du travail » ; elle fait autorité). Plan de la mission `lieux-communautes`, lot `2-lieux-modeles` sur 14.

## Exécution

- **Mission** : `lieux-communautes` · **Issue** : à créer
- **Branche** : `feature/lieux-communautes-2-lieux-modeles` · **Base** : `feature/lieux-communautes` · **Profil** : api
- **Dépendances** : aucune (parallèle aux lots 1, 4, 8, 9 et 10).
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne, Conventional
  Commits en français, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon, aucun commit
  sans demande explicite. Jamais de commit sur `develop`, `main` ou `feature/lieux-communautes`, jamais de `--force`,
  jamais de `--no-verify`.

## Avancement

Statut : ✅ terminé · Prochaine tâche : aucune

- [x] **Tâche 1** App `lieux` : modèles, migration, lecture · `feature/lieux-communautes-2-lieux-modeles`
- [x] **Tâche 2** Lien court « l »
- [x] **Tâche 3** Service : champs, contrôles de forme, adresse et lien
- [x] **Tâche 4** Service : accord du responsable et photos
- [x] **Tâche 5** Démonstration
- [x] **Tâche 6** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours
de tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la prochaine
étape.

## Fichiers du lot (exclusifs)

- `apps/api/apps/lieux/**` [nouveau]
- `docs/superpowers/plans/lieux-communautes/2-lieux-modeles.md` (ce plan : Avancement)

## Fichiers en lecture seule

- `apps/api/apps/liens/**` (`contrat.py` ; `services.py` : `creer_lien`, `resoudre`, `FORME_CODE` ; le lot 1 les modifie
  en parallèle sans changer ces noms)
- `apps/api/apps/joueurs/{services,liens}.py` (`creer_lien_court`, `motif_du_refus`, `code_souhaite`)
- `apps/api/apps/contact/services.py` (`TELEPHONE`)
- `apps/api/apps/actualites/blocs.py` (`verifier_sans_balise`, `ArticleRefuse`)
- `apps/api/apps/images/**` (`Image`, `demo.photo_demo`), `apps/api/apps/federation/models.py` (`Departement`)
- `apps/api/apps/{teams,tournois,chiffres,accueil,noyau}/**`, `apps/api/config/**`, `apps/api/conftest.py`,
  `apps/api/pyproject.toml`, `apps/api/openapi.yaml`
- `apps/web/**`, `design/**`, `docs/superpowers/specs/**`, `compose*.yml`, `Makefile`, `make/**`, `scripts/**`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue** (jamais de modification de ces fichiers depuis ce
lot).

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM ; données créées par le service ou la
  fabrique. Ne jamais modifier le code de production pour faire passer un test (le signaler). 100 % du code modifié
  couvert. Ni `retry` ni attente fixe. Chaque test dans `apps/api/apps/lieux/tests/`. Commandes par `make` (et `git`).
- `pytest` tourne avec `filterwarnings = error` ; `mypy` est strict ; `ruff` sélectionne les règles `S`, lignes de 120.
- Pas d'admin Django. Aucune dépendance ajoutée. Photos en `Image` (`images.services.enregistrer_image`).
- Dépôt **public** : aucune donnée réelle ; contacts inventés, e-mails en `.example`.
- La migration est **écrite à la main** (aucune cible `make` pour `makemigrations`), contrôlée par
  `make migrations-check`.
- Tout refus du service est `LieuRefuse`, message préfixé du champ (`"champ : motif"`), rien d'écrit.

## Points de revue

1. **Accord** (§ 5) : aucun chemin du service ne garde l'ancienne date quand le nom, le téléphone ou l'e-mail change.
2. **Lien** (§ 9) : créé une fois, à la création, dans la même transaction ; non publié → 404 (`NON_PUBLIE`), jamais de
   contact dans le titre ni le surtitre.
3. **Formes** (§ 9) : balises refusées partout, villes débarrassées des espaces en trop, téléphone contrôlé par la même
   expression que celui de la fédération.
4. **Refus** : objet périmé ou supprimé jamais recréé ; collision d'adresse convertie en refus.
5. **Démonstration** (§ 13) : aucun contact ni homologation pour un lieu qui existe vraiment ; relançable sans doublon.
6. Pas d'interface (donc ni e2e ni contrôle visuel dans ce lot), pas de route, pas de fichier généré.

---

### Tâche 1 : app `lieux`, modèles, migration, lecture

**Fichiers :**
- Créer : `apps/api/apps/lieux/{__init__,apps,models,lecture}.py`,
  `apps/api/apps/lieux/migrations/{__init__,0001_initial}.py`, `apps/api/apps/lieux/tests/{__init__,fabriques}.py`
- Test : `apps/api/apps/lieux/tests/{test_modele,test_lecture}.py`

**Interfaces :**
- Consomme : `federation.models.Departement`, `images.models.Image`.
- Produit (consommé par les lots 3 et 6) :

```python
# apps.py : class LieuxConfig(AppConfig) : name = "apps.lieux" ; verbose_name = "Lieux"

# models.py
class EquipementLieu(models.TextChoices):      # hors de la classe pour que « Meta » le lise ; ordre d'affichage
    PC = "pc", "PC"
    CONSOLES = "consoles", "Consoles"
    ECRANS_144 = "ecrans-144", "Écrans 144 Hz"
    STICKS = "sticks-arcade", "Sticks arcade"
    VIDEOPROJECTEUR = "videoprojecteur", "Vidéoprojecteur"
    SCENE = "scene", "Scène"
    DIFFUSION = "diffusion", "Diffusion en direct"
    CLIMATISATION = "climatisation", "Climatisation"
    SECOURS = "secours-electrique", "Secours électrique"

class Lieu(models.Model):
    Equipement: TypeAlias = EquipementLieu     # comme Communaute.Plateforme
    nom            = CharField(max_length=80)
    slug           = SlugField(max_length=100, unique=True)
    publie         = BooleanField(default=True)
    adresse        = CharField(max_length=160)
    ville          = CharField(max_length=60)
    departement    = CharField(max_length=10, choices=Departement)
    latitude       = FloatField(null=True, blank=True)
    longitude      = FloatField(null=True, blank=True)
    homologue      = BooleanField(default=False)
    capacite       = PositiveIntegerField(null=True, blank=True)
    postes         = PositiveIntegerField(null=True, blank=True)
    equipements    = JSONField(default=list, blank=True)
    # chacun en _fr et _en, CharField(max_length=160, blank=True) :
    #   detail_postes, precision_equipements, connexion, accessibilite, horaires
    responsable_nom        = CharField(max_length=80, blank=True)
    responsable_telephone  = CharField(max_length=30, blank=True)
    responsable_courriel   = EmailField(max_length=254, blank=True)
    accord_le              = DateField(null=True, blank=True)   # accord du responsable à la publication
    accueille_tournois     = BooleanField(default=True)
    # Meta : verbose_name "lieu", verbose_name_plural "lieux", ordering ["nom", "slug"]

class PhotoDeLieu(models.Model):
    lieu           = ForeignKey(Lieu, on_delete=CASCADE, related_name="photos")
    image          = ForeignKey("images.Image", on_delete=PROTECT, related_name="+")
    description_fr = CharField(max_length=160)
    description_en = CharField(max_length=160, blank=True)
    ordre          = PositiveSmallIntegerField()
    # Meta : ordering ["ordre", "pk"]

# lecture.py
def publies() -> QuerySet[Lieu]: ...

# tests/fabriques.py : sans le service, aucun lien créé (repris par les lots 3 et 6)
def creer_lieu(**champs: object) -> Lieu: ...
    # défauts : nom "Lieu N", slug "lieu-N", adresse "Rue N", ville "Cotonou", departement "littoral"
```

Contraintes de la base (noms exacts) : `lieux_nom_rempli`, `lieux_slug_rempli`, `lieux_ville_remplie`,
`lieux_departement_connu`, `lieux_position_complete` (latitude et longitude toutes deux nulles ou toutes deux remplies),
`lieux_equipements_connus` et `lieux_equipements_liste` (comme les deux contraintes de `communautes.plateformes`),
`lieux_accord_avec_contact` (`accord_le` nul, ou au moins un des trois champs du responsable rempli),
`lieux_photo_decrite` (`description_fr` non vide).

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - `test_modele` : défauts d'un `creer_lieu()` (`publie True`, `homologue False`, `accueille_tournois True`,
    `equipements []`, `latitude`, `capacite`, `accord_le` à `None`) ; `test_la_base_refuse`, paramétré par le nom de la
    contrainte : `nom=""`, `slug=""`, `ville=""`, `departement="paris"`, latitude seule, `equipements=["piscine"]`,
    `equipements="pc"`, `accord_le` sans contact → `IntegrityError` sur ce nom ; photo sans description de même ; slug en
    double refusé ; photos relues dans l'ordre de `ordre` et non de création ; supprimer une `Image` employée lève
    `ProtectedError` ; `str(lieu) == lieu.nom`.
  - `test_lecture` : `publies()` rend le publié et pas l'autre, triés par nom.
- [ ] **Étape 2** : modèles ; migration (dépend de la dernière migration de `images`, vérifier son nom) ; `lecture.py`.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/lieux`, `make migrations-check` ; cocher ; commit
  `feat(lieux): ajoute l'app des lieux et leurs photos`.

---

### Tâche 2 : lien court « l »

**Fichiers :**
- Créer : `apps/api/apps/lieux/liens.py`
- Test : `apps/api/apps/lieux/tests/test_liens.py`

**Interfaces :**
- Consomme : `liens.contrat`, `Lieu`.
- Produit :

```python
# lieux/liens.py : seul `contrat` est importé au niveau du module ; les modèles s'importent dans la fonction
PREFIXE = "l"
def trouver(cible: str) -> Contenu | Indisponible: ...
```

`trouver` : cible qui n'est pas `[0-9]{1,18}` ou lieu absent → `Indisponible.SUPPRIME` ; non publié →
`Indisponible.NON_PUBLIE` ; sinon `Contenu(page=f"/lieux/{slug}", fr=Texte(titre=nom, surtitre=f"Lieu · {ville}"),
en=Texte(titre=nom, surtitre=f"Venue · {ville}"))`. Pas de `joindre`. La page `/lieux/<adresse>` n'existe qu'au lot 11 :
normal.

- [ ] **Étape 1** : écrire le test, le voir échouer. Liens créés par `creer_lien("l", str(lieu.pk), code)`.
  - publié : `GET /api/v1/liens/l/akp` rend 200, la page `/lieux/<slug>` et les deux surtitres (`?langue=en`), mêmes
    clés de réponse que `apps/teams/tests/test_liens.py` ;
  - non publié : 404 ; republié : 200 à la requête suivante ;
  - `trouver("abc")`, `trouver("999999")` → `SUPPRIME` ; non publié → `NON_PUBLIE` ;
  - avec un responsable rempli et daté, ni son nom, ni son téléphone, ni son e-mail ne figurent dans le corps de la
    réponse ;
  - `registre.fournisseur("l")` est ce module.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/lieux apps/api/apps/liens"` ; cocher ; commit
  `feat(lieux): ouvre les liens courts des lieux`.

---

### Tâche 3 : service, champs, contrôles de forme, adresse et lien

**Fichiers :**
- Créer : `apps/api/apps/lieux/services.py`
- Test : `apps/api/apps/lieux/tests/test_services.py`

**Interfaces :**
- Consomme : `creer_lien_court(prefixe, cible, souhaite)` et `motif_du_refus(erreur, motifs)` (`joueurs.services`),
  `code_souhaite` (`joueurs.liens`), `PREFIXE` (`lieux.liens`), `TELEPHONE` (`contact.services`),
  `verifier_sans_balise`.
- Produit (consommé par les lots 3 et 6) :

```python
class LieuRefuse(ValueError):
    """Message affichable, préfixé du champ ; rien n'est écrit."""

PHOTOS_MAX = 12

@dataclass(frozen=True, kw_only=True)
class DonneesPhoto:
    image: Image
    description_fr: str
    description_en: str = ""

@dataclass(frozen=True, kw_only=True)
class DonneesLieu:
    nom: str
    adresse: str
    ville: str
    departement: str
    publie: bool = True
    latitude: float | None = None
    longitude: float | None = None
    homologue: bool = False
    capacite: int | None = None
    postes: int | None = None
    equipements: Sequence[str] = ()
    detail_postes_fr: str = ""
    detail_postes_en: str = ""
    precision_equipements_fr: str = ""
    precision_equipements_en: str = ""
    connexion_fr: str = ""
    connexion_en: str = ""
    accessibilite_fr: str = ""
    accessibilite_en: str = ""
    horaires_fr: str = ""
    horaires_en: str = ""
    responsable_nom: str = ""
    responsable_telephone: str = ""
    responsable_courriel: str = ""
    accord_le: date | None = None
    accueille_tournois: bool = True
    photos: Sequence[DonneesPhoto] = ()
    code: str | None = None      # code souhaité du lien « l » ; lu à la création seulement

def enregistrer_lieu(donnees: DonneesLieu, lieu: Lieu | None = None) -> Lieu: ...   # @transaction.atomic
```

La classe est complète dès cette tâche ; `accord_le` et `photos` sont traités à la tâche 4.

Règles (remplacement complet, comme `enregistrer_team`) :
- Textes : bords coupés, balises et caractères de contrôle refusés, longueur du modèle. `nom`, `adresse`, `ville`
  obligatoires. `ville` : `" ".join(valeur.split())` avant les contrôles (espaces doubles retirés).
- `departement` parmi `Departement.values`. `equipements` : valeurs connues, sans doublon, enregistrées dans l'ordre de
  `Lieu.Equipement`.
- `latitude`, `longitude` : ensemble ou aucune ; au Bénin : `LATITUDES = (6.0, 12.5)`, `LONGITUDES = (0.7, 3.9)`
  (`not mini <= v <= maxi` refuse aussi `nan`).
- `capacite`, `postes` : `None` ou de 1 à 100 000.
- Responsable, chacun facultatif : nom 80 ; téléphone 30 puis `TELEPHONE.fullmatch` ; e-mail 254 et `validate_email`
  (mêmes contrôles que les coordonnées de la fédération). Le refus ne recopie pas la valeur.
- Adresse du site : `slugify(nom)` coupé à 90, `"lieu"` si vide, suffixe `-2`, `-3`… (comme `_slug_libre` des teams) ;
  figée ensuite. Collision `lieux_lieu_slug_key` sous `atomic()` imbriqué → `"nom : adresse prise au même instant,
  recommencer"`.
- Lieu existant : relu par `refresh_from_db(from_queryset=Lieu.objects.select_for_update())` ; disparu →
  `"lieu : n'existe plus"`.
- À la création seulement : `creer_lien_court(PREFIXE, str(lieu.pk), code_souhaite(donnees.code) si code, sinon None)`,
  y compris pour un lieu non publié. `None` donne un code tiré au sort.

- [ ] **Étape 1** : écrire les tests, les voir échouer. Un helper `donnees(**champs) -> DonneesLieu` dans le test.
  - `test_enregistrement_complet` : tous les champs hors accord et photos relus ; espaces de bord coupés ;
    `ville="  Abomey   Calavi "` devient `"Abomey Calavi"` ; équipements donnés dans le désordre relus dans l'ordre.
  - `test_adresse_figee` : deux « Salle Pahou » → `salle-pahou`, `salle-pahou-2` ; renommer garde slug et lien ; nom sans
    lettre latine → `lieu`.
  - `test_lien` : `code="akp"` → `("l", "akp")` ; `"AKP"` → `"akp"` ; absent, invalide (`"a"`, `"é!"`) ou pris → code de
    4 caractères, différent ; une réécriture avec un autre `code` ne crée rien (`Lien.objects.count() == 1`) ; un lieu
    non publié a son lien.
  - `test_refus`, paramétré (champ attendu en tête du message ; aucun `Lieu` ni `Lien` en base) : nom, adresse, ville
    vides ; 81, 161, 61 caractères ; `<b>` dans nom, adresse, ville, un texte fr, un texte en, le responsable ; `\x00` ;
    `departement="paris"` ; équipement inconnu, en double ; latitude seule, `(48.85, 2.35)`, `nan` ; `capacite=0`,
    `postes=100001` ; téléphone `"97 00 abc"`, 31 caractères ; courriel `"pas-une-adresse"`.
  - `test_reecriture` : remplace les champs (un champ omis est vidé) ; dépublie ; un objet dont la ligne est supprimée →
    `"lieu : n'existe plus"`, rien recréé ; un refus laisse la ligne inchangée.
  - `test_collision_d_adresse` (`transaction=True`) : avec `avant_insertion("lieux_lieu", …)` de
    `apps.joueurs.tests.concurrence` → `LieuRefuse(match="adresse prise")`, un seul lieu.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/lieux` ; cocher ; commit `feat(lieux): ajoute le service des lieux`.

---

### Tâche 4 : service, accord du responsable et photos

**Fichiers :**
- Modifier : `apps/api/apps/lieux/services.py`
- Test : `apps/api/apps/lieux/tests/{test_accord,test_photos}.py`

**Interfaces :**
- Produit : aucune signature nouvelle. Règle de `accord_le`, lue par le lot 6 (contact publié seulement s'il est daté) :

| Écriture | Date enregistrée |
|---|---|
| Aucun des trois champs rempli, date `None` | `None` |
| Aucun des trois champs rempli, date donnée, à la création | refus `accord_le : aucun contact` |
| Date future | refus `accord_le : dans le futur` |
| Création avec contact | la date donnée |
| Réécriture, les trois champs inchangés (après nettoyage) | la date donnée (`None` la retire) |
| Réécriture, un champ changé, date donnée **égale** à l'ancienne | `None` (ancienne date reportée par l'appelant) |
| Réécriture, un champ changé, date donnée différente de l'ancienne | la date donnée (nouvel accord explicite) |

Les trois champs vidés avec l'ancienne date reportée : la date s'efface, sans refus (l'effacement précède le contrôle
« aucun contact »). Avec une date **nouvelle** et aucun contact : refus.

Photos : au plus `PHOTOS_MAX` (`photos : 12 au plus`) ; `description_fr` obligatoire, 160 au plus, sans balise, `_en`
idem facultative ; la liste est **remplacée** dans la transaction (`delete` puis `bulk_create`, `ordre` = rang).

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - `test_accord` : une ligne par cas du tableau ; le changement testé paramétré sur les trois champs (ajout,
    modification, retrait) ; changer l'horaire ou le nom du lieu garde la date ; un espace de bord ajouté au téléphone
    n'est pas un changement ; les trois champs vidés → `None`.
  - `test_photos` : deux photos relues dans l'ordre donné avec leurs descriptions coupées ; réécriture inversée ; liste
    vide ; 12 acceptées, 13 refusées ; description vide, 161 caractères, `<b>` (fr et en) refusées, anciennes photos
    intactes ; même image deux fois acceptée. Images par `images.demo.photo_demo(1)` et `(2)`.
- [ ] **Étape 2** : implémenter (lire les anciens contacts et la date **après** le verrou, avant d'affecter).
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/lieux` ; cocher ; commit
  `feat(lieux): efface l'accord du responsable quand son contact change`.

---

### Tâche 5 : démonstration

**Fichiers :**
- Créer : `apps/api/apps/lieux/demo.py`
- Test : `apps/api/apps/lieux/tests/test_demo.py`

**Interfaces :**
- Consomme : `enregistrer_lieu`, `photo_demo`.
- Produit (les lots 3 et 6 appellent `charger()` puis lisent le lieu par son adresse) : `def charger() -> None`. Un lieu
  est retrouvé par son **nom**, puis réécrit par le service ; relançable.

Données. Les quatre lieux marqués « réel » existent : ni contact, ni homologation, ni coordonnées. Pour eux, `adresse` =
`"Adresse à confirmer (démonstration)"` ; ailleurs, adresses inventées.

| Nom (adresse du site) | Ville · département | Places / postes | Équipements | Contact, homologation | Photos |
|---|---|---|---|---|---|
| Cyber Akpakpa | Cotonou · littoral | 80 / 24 | pc, consoles, ecrans-144, sticks-arcade, videoprojecteur | complet, voir ci-dessous ; homologué | 12 |
| Palais des Sports (réel) | Cotonou · littoral | 2000 / 32 | scene, diffusion, videoprojecteur, secours-electrique | aucun | 1 |
| Institut Français (réel) | Cotonou · littoral | 300 / 20 | scene, climatisation | aucun | 1 |
| Centre Songhaï (réel) | Porto-Novo · oueme | 250 / 16 | consoles, secours-electrique | aucun | 1 |
| Salle Pahou | Ouidah · atlantique | 120 / 12 | consoles, sticks-arcade | nom et téléphone **sans accord** ; homologué | 2 |
| Espace Culturel | Abomey · zou | 150 / 10 | consoles, scene | aucun | 1 |
| Maison des Jeunes | Dassa-Zoumè · collines | 100 / 8 | pc, videoprojecteur ; n'accueille pas de tournois | aucun | 1 |
| Espace Jeunes | Parakou · borgou | 180 / 14 | pc, consoles, climatisation | aucun | 1 |
| Palais des Congrès (réel) | Parakou · borgou | 800 / 24 | scene, diffusion, climatisation | aucun | 1 |
| Cyber Peaks | Natitingou · atacora | 60 / 8 | pc, ecrans-144 | téléphone seul, avec accord | 1 |
| Arène Fictive (démo) | Cotonou · littoral | 500 / 40 | pc, scene, diffusion | aucun | 1 |
| Foyer Fictif (démo) | Bohicon · zou | 40 / 6 | consoles | aucun | 1 |

Cyber Akpakpa (slug `cyber-akpakpa`, code **`akp`**) : adresse `Rue 1.024, quartier Sègbèya, Akpakpa` ; latitude
6.3604, longitude 2.4632 ; détail des postes `16 PS5, 8 PC` ; précision `Écrans 27″, sticks arcade sur demande` ;
connexion `Fibre 200 Mb/s · secours 4G` ; accessibilité `Rez-de-chaussée, accès fauteuil` ; horaires
`Lun.–sam. 9 h – 23 h · dim. 14 h – 22 h` ; les cinq textes et les descriptions de photo aussi en anglais.
Responsable `Responsable Akpakpa (démo)`, `+229 01 00 00 00 01`, `contact@cyber-akpakpa.example`, accord du 2026-12-01.

Salle Pahou : `Responsable Pahou (démo)`, `+229 01 00 00 00 02`, `accord_le=None`. Cyber Peaks :
`+229 01 00 00 00 03`, même date d'accord ; horaires en français seulement (cas du repli de langue).

Cas limites ajoutés :
- `Complexe multisports et culturel intercommunal des jeunes de la vallée (démo)` : Cotonou · littoral, publié, **sans
  photo, capacité, postes ni contact**, adresse longue (plus de 100 caractères), `equipements` vide.
- `Salle fermée (démo)` : Lokossa · mono, `publie=False`, code **`cache`**, une photo.

Les deux lieux « Fictif » portent le total au-delà d'une page de 12 : la pagination se prouve ainsi dans le navigateur.

Soit 13 lieux publiés dans 7 départements, et 1 non publié. Photos : `photo_demo(1 à 5)` en boucle, descriptions
distinctes pour Cyber Akpakpa (`Salle principale`, `Postes PS5`, `Façade`, `Scène`, puis `Vue N de la salle`).

- [ ] **Étape 1** : écrire le test, le voir échouer.
  - `test_la_demonstration_charge_les_lieux` : 14 lieux ; les 13 publiés couvrent exactement
    `{"littoral","oueme","atlantique","zou","collines","borgou","atacora"}` ; les dix noms de la maquette au mot près.
  - `test_cyber_akpakpa` : tous les champs ci-dessus, 12 photos, lien `("l","akp")`, accord daté.
  - `test_les_lieux_reels_sont_sans_contact` : pour les quatre, trois champs vides, `accord_le None`,
    `homologue False`, `latitude None`.
  - `test_les_contacts_sont_fictifs` : tout e-mail rempli finit par `.example` ; tout téléphone commence par
    `+229 01 00 00 00`.
  - `test_cas_limites` : le long nom (≥ 70 caractères) sans photo, capacité ni contact ; le non publié absent de
    `publies()` et son lien `l/cache` en 404 ; chaque équipement porté par au moins un lieu publié ; un lieu avec contact
    et sans accord.
  - `test_la_demonstration_se_relance_sans_doublon` : `charger()` deux fois ; mêmes `pk`, slugs, dates d'accord, photos
    `(lieu, ordre, image_id, description_fr)` et liens `(cible, code)`.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/lieux apps/api/apps/noyau apps/api/apps/accueil"`, `make demo`
  deux fois sur la pile du lot ; cocher ; commit `feat(lieux): charge les lieux de démonstration`.

---

### Tâche 6 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [x] `make lint` et `make typecheck` verts.
- [x] `make test-cible T="apps/api/apps/lieux apps/api/apps/liens apps/api/apps/noyau apps/api/apps/accueil apps/api/tests"`.
- [x] `make coverage-diff BASE=feature/lieux-communautes` : 100 % du code modifié.
- [x] `make check-generated` (aucun changement attendu) et `make migrations-check`.
- [x] e2e et contrôle visuel : sans objet (profil api, aucune interface).
- [x] Périmètre : `make devteam-perimetre LOT=2-lieux-modeles
  PLAN=docs/superpowers/plans/lieux-communautes/2-lieux-modeles.md BASE=origin/feature/lieux-communautes` ; attendu :
  « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée, jamais le plan modifié pour la faire
  disparaître).
- [x] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
