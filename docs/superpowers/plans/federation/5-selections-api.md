# Équipes nationales : API et règle des mineurs — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : les apps Django `joueurs` (modèle minimal) et `selections` : modèles, services d'écriture, règle des
mineurs, liste, fiche, routes d'état, lien court `s`, données de démonstration et fichiers générés.

**Architecture** : écriture par des services seulement (aucune route d'écriture, aucune route de joueur). Une seule classe,
`apps/selections/mineurs.py::RegleMineurs`, décide qui est traité comme mineur et ce qui est retenu ; les sérialiseurs ne
lisent ni photo, ni rang, ni capitanat, ni pseudo de résultat autrement que par elle. Le lien court passe par l'app
`liens`, qui découvre `selections/liens.py`. Modèles à reprendre : l'app `actualites` (`services.py`, `lecture.py`,
`serializers.py`, `views.py`, `urls.py`, `liens.py`, `tests/`).

**Stack** : Django 6.1, DRF, drf-spectacular 0.30, PostgreSQL, pytest.

**Spec** : `docs/superpowers/specs/2026-12-24-2b-federation.md` (§ 8, 11, 12, 13 et § 16 « Organisation du travail » ;
elle fait autorité). Plan de la mission `federation`, lot `5-selections-api` sur 15.

## Exécution

- **Mission** : `federation` · **Issue** : à créer
- **Branche** : `feature/federation-5-selections-api` · **Base** : `feature/federation` · **Profil** : api
- **Dépendances** : aucune.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne, Conventional
  Commits en français, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon, aucun commit sans
  demande explicite. Jamais de commit sur `develop`, `main` ou `feature/federation`, jamais de `--force`, jamais de
  `--no-verify`.

## Avancement

Statut : ✅ terminé · Prochaine tâche : aucune

- [x] **Tâche 1** App `joueurs` · `feature/federation-5-selections-api`
- [x] **Tâche 2** Modèles des sélections
- [x] **Tâche 3** Services d'écriture
- [x] **Tâche 4** Publication, retrait, lien court `s`
- [x] **Tâche 5** Règle des mineurs
- [x] **Tâche 6** Lecture
- [x] **Tâche 7** Sérialiseurs, routes, schéma, étanchéité
- [x] **Tâche 8** Données de démonstration
- [x] **Tâche 9** Vérification du lot

> Reprise : (vide)

## Fichiers du lot (exclusifs)

- `apps/api/apps/joueurs/**` [nouveau]
- `apps/api/apps/selections/**` [nouveau]
- `apps/api/openapi.yaml` (généré ; exception du § 16)
- `apps/web/src/api/schema.d.ts` (généré ; exception du § 16)
- `docs/superpowers/plans/federation/5-selections-api.md` (ce plan : Avancement)

## Fichiers en lecture seule

`apps/api/apps/{actualites,liens,jeux,images,noyau}/**`, `apps/api/config/**`, `apps/api/pyproject.toml`, la spec,
`design/source/Selections.dc.html`, `Makefile`, `make/**`.

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

En conflit sur un fichier généré avec les lots 3, 4, 6 ou 7 : prendre un côté, `make generate`, `make check-generated`.

## Contraintes globales

Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM ; fabriques pour les données ; ne jamais
modifier le code de production pour faire passer un mauvais test ; 100 % du code modifié couvert ; ni `retry` ni attente
fixe ; commandes par `make` seulement. `filterwarnings = error` (aucune date-heure naïve), mypy strict. Dépôt public :
personnes, pseudos et organismes fictifs seulement (pas de sigle de fédération internationale réelle). `make` ne crée pas
de migration : écrire les `0001_initial.py` à la main (modèle : `apps/api/apps/jeux/migrations`), validés par
`make migrations-check`.

## Points de revue

1. **Mineurs** (§ 8, critère § 13) : la décision n'existe que dans `selections/mineurs.py` ; aucun autre module ne teste
   le marqueur ou la catégorie Jeunes pour retenir une information. Relire `serializers.py` et `lecture.py` : aucun accès
   direct à `selection.image`, `joueur.image`, `.rang`, `.capitaine`, `.nombre_selections`, `resultat.joueur.pseudo`.
2. La réponse ne dit pas qu'une information est retenue : la ligne d'un mineur est **égale** à celle d'un adulte sans
   rien de saisi ; aucune clé ajoutée ; « mineur » absent de `openapi.yaml` (docstrings et `help_text` compris).
3. Aucun brouillon ni sélection retirée dans la liste, le palmarès, les échéances, la fiche et le lien court ; 404 et 410.
4. Filtres combinés, valeur inconnue ignorée, état vide (`selections: []`) ; palmarès et échéances non filtrés.
5. `/api/v1/liens/s/tk8/aller` ouvre `/selections/tekken-8-open` (critère § 13).
6. `make demo` deux fois : mêmes comptes, mêmes codes.
7. Voies non couvertes, à connaître et non à corriger ici : adresses `/media/…` déjà publiées ; textes libres (nom de
   compétition, méthode, staff, échéance, actualités) ; contraste entre un effectif renseigné et une ligne vide.
8. Aucune interface dans ce lot : ni e2e ni contrôle visuel (375 à 1920 px sans objet, couverts par les lots 11 et 12).

---

### Tâche 1 : app `joueurs`

**Fichiers :** créer `apps/api/apps/joueurs/{__init__,apps,models,services,demo}.py`,
`migrations/{__init__,0001_initial}.py`, `tests/{__init__,fabriques,test_modele,test_services,test_demo}.py`.

**Interfaces — produit** (contrat § 16 : `Joueur(pseudo, slug, image?, mineur)`, aucune route) :

```python
class Joueur(models.Model):
    pseudo: CharField(40)
    slug: SlugField(60, unique=True)
    image: FK "images.Image", null, blank, PROTECT, related_name="+"
    mineur: BooleanField(default=True)          # marqueur interne ; jamais publié
class JoueurRefuse(Exception): ...
@dataclass(frozen=True, kw_only=True)
class DonneesJoueur: pseudo: str; mineur: bool; image: Image | None = None   # mineur sans défaut : l'appelant décide
def enregistrer_joueur(donnees: DonneesJoueur, joueur: Joueur | None = None) -> Joueur: ...
# tests/fabriques.py
def creer_joueur(**champs: object) -> Joueur        # défaut : pseudo unique « joueur-N », mineur=False, sans image
# demo.py
def charger() -> None                               # les joueurs du tableau de la tâche 8, relançable par slug
```

Aucun champ de nom civil ni de date de naissance. `pseudo` : espaces de bord retirés, obligatoire, 40 au plus, sans balise
ni caractère de contrôle (`apps.actualites.blocs.verifier_sans_balise`, `ArticleRefuse` converti en `JoueurRefuse`).
Slug : `slugify(pseudo)` ou `joueur`, suffixe `-2`, `-3` ; fixé à la création, inchangé ensuite.

- [ ] **Étape 1** : tests, voir l'échec : `test_un_joueur_cree_sans_precision_est_marque_mineur`
  (`Joueur.objects.create(...)` sans `mineur` → `True`) ; `test_le_modele_n_a_ni_nom_civil_ni_date_de_naissance` (noms des
  champs concrets == `{"id","pseudo","slug","image","mineur"}`) ; `test_slug_unique_et_fige` (deux « Sèna » → `sena`,
  `sena-2` ; renommer ne change pas le slug) ; `test_refuse` paramétré (vide, espaces, 41 caractères, `<b>`, `\x00`) sans
  écriture ; `test_la_demonstration_se_relance_sans_doublon`.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/joueurs`, `make migrations-check` ; cocher ; commit.

### Tâche 2 : modèles des sélections

**Fichiers :** créer `apps/api/apps/selections/{__init__,apps,models}.py`, `migrations/{__init__,0001_initial}.py`
(dépend de `images`, `jeux`, `joueurs`), `tests/{__init__,fabriques,test_modele}.py`.

**Interfaces — produit** (`TextChoices`, valeur « libellé ») :

| Modèle | Champs et contraintes |
|---|---|
| `Selection` | `jeu` FK `jeux.Jeu` PROTECT ; `categorie` 7 : `open` « Open », `feminin` « Féminin », `jeunes` « Jeunes » ; `saison` 20 ; `image` FK null PROTECT `related_name="+"` ; `accroche_fr/_en` 200 blank ; `etapes_fr/_en` `JSONField(default=list, blank=True)` ; `etat` 9 : `brouillon` (défaut), `publiee`, `retiree` ; `publiee_le` null ; `slug` 80 unique. Unique (`jeu`, `categorie`) |
| `Effectif` | `selection` CASCADE `related_name="effectif"` ; `joueur` FK `joueurs.Joueur` PROTECT `related_name="effectifs"` ; `statut` `titulaire` / `remplacant` ; `capitaine` faux ; `nombre_selections`, `rang` entiers positifs null ; `ordre`. Unique (`selection`, `joueur`) ; un capitaine au plus (unique conditionnelle sur `selection` si `capitaine`) ; `ordering = ["ordre", "pk"]` |
| `Staff` | `selection` CASCADE `related_name="staff"` ; `nom` 80 ; `role_fr/_en` 80 ; `ordre` ; `ordering = ["ordre", "pk"]` |
| `Echeance` | `nom_fr/_en` 150 ; `lieu_fr/_en` 120 blank ; `debut` `DateField` ; `precision` `jour` / `mois` ; `type` `competition` / `preparation` ; `selections` M2M `related_name="echeances"` |
| `Resultat` | `selection` CASCADE `related_name="resultats"` ; `joueur` null PROTECT `related_name="+"` ; `rang` ≥ 1 (contrainte) ; `competition_fr/_en` 150 ; `mois` `DateField` (jour 1) |

Le « code court » du § 8 n'est pas une colonne : il vit dans `liens.Lien`, comme pour les articles.

`fabriques.py` : `creer_selection(**champs)` (publiée hier, jeu créé par `creer_jeu`, `open`, slug unique),
`creer_ligne(selection, joueur=None, **champs)`, `creer_echeance(selections, **champs)` (compétition, au jour, dans 30
jours), `creer_resultat(selection, **champs)`, `creer_image()` (reprendre celle de `actualites/tests/fabriques.py`).

- [ ] **Étape 1** : `test_la_base_refuse` paramétré (deux sélections même jeu et catégorie ; joueur deux fois ; deux
  capitaines ; rang de résultat 0) → `IntegrityError` qui nomme la contrainte ; `test_l_effectif_suit_l_ordre_saisi_pas_le_rang`.
- [ ] **Étape 2** : modèles et migration.
- [ ] **Étape 3** : tests et `make migrations-check` verts ; cocher ; commit.

### Tâche 3 : services d'écriture

**Fichiers :** créer `selections/services.py`, `tests/test_services.py`.

**Interfaces — produit** (dataclasses `frozen=True, kw_only=True`) :

```python
class SelectionRefusee(Exception): ...                # message qui nomme le champ
DonneesSelection(jeu, categorie, saison, image=None, accroche_fr="", accroche_en="", etapes_fr=(), etapes_en=())
DonneesLigne(joueur, statut, capitaine=False, nombre_selections=None, rang=None)
DonneesStaff(nom, role_fr, role_en="")
DonneesEcheance(nom_fr, debut, precision, type, selections, nom_en="", lieu_fr="", lieu_en="")
DonneesResultat(selection, rang, competition_fr, mois, competition_en="", joueur=None)
def enregistrer_selection(donnees, selection: Selection | None = None) -> Selection: ...
def enregistrer_effectif(selection, lignes: Sequence[DonneesLigne]) -> None: ...   # remplace tout ; ordre = position
def enregistrer_staff(selection, membres: Sequence[DonneesStaff]) -> None: ...     # remplace tout
def enregistrer_echeance(donnees, echeance: Echeance | None = None) -> Echeance: ...
def enregistrer_resultat(donnees, resultat: Resultat | None = None) -> Resultat: ...
```

Règles : textes simples sans espaces de bord, bornés au modèle, sans balise ni contrôle ; choix connus ; tout est validé
avant la première écriture, dans une transaction.
- Méthode : facultative ; dès qu'un champ français est rempli, `accroche_fr` et **1 à 5** étapes, chacune exactement
  `{"titre" (≤ 80), "texte" (≤ 500)}` non vides. `etapes_en` : vide, ou autant d'étapes que le français, complètes.
- Slug : `f"{jeu.slug}-{categorie}"` tant que `publiee_le` est nul. Après première publication, changer `jeu` ou
  `categorie` est refusé.
- Échéance au mois : `debut` ramené au 1er ; au moins une sélection. Résultat : `mois` ramené au 1er.
- **Marquage** : un joueur inscrit dans une sélection Jeunes (`enregistrer_effectif`, ou `enregistrer_selection` qui
  passe une sélection à `jeunes`) reçoit `mineur=True`, et le garde après en être sorti (changement de saison). Sa levée
  est un geste explicite par `enregistrer_joueur`.
- **Photo d'équipe** : si un enregistrement d'effectif fait sortir un joueur traité comme mineur, `selection.image` est remise à
  `None` dans la même transaction : la photo le montre peut-être encore, et la retenue à la lecture ne jouerait plus.
- Un résultat au nom d'un mineur **est accepté et conservé** : la retenue se fait à la lecture.

- [ ] **Étape 1** : tests : `test_slug_tire_du_jeu_et_de_la_categorie` (`tekken-8-open`) ;
  `test_jeu_et_categorie_figes_apres_publication` ; `test_refuse` paramétré (catégorie, saison vide, accroche sans étape,
  étapes sans accroche, 6 étapes, clé en trop, anglais à 2 étapes pour 3, deux capitaines, joueur en double, `rang=0`,
  échéance sans sélection, `<b>` dans un nom) sans rien écrire ; `test_un_effectif_refuse_garde_l_ancien` ;
  `test_date_au_mois_ramenee_au_premier` ; `test_entrer_en_jeunes_marque_le_joueur` ;
  `test_le_marqueur_reste_apres_la_sortie` ; `test_passer_une_selection_en_jeunes_marque_son_effectif` ;
  `test_un_resultat_de_mineur_est_enregistre` ; `test_la_sortie_d_un_mineur_detache_la_photo_d_equipe` et
  `test_la_sortie_d_un_adulte_garde_la_photo`.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : tests verts ; cocher ; commit.

### Tâche 4 : publier, retirer, lien court

**Fichiers :** modifier `services.py` ; créer `liens.py`, `tests/{test_publication,test_liens}.py`.

**Interfaces — consomme** `apps.liens.services.creer_lien`, `apps.liens.contrat`. **Produit** :

```python
def publier(selection: Selection, code: str | None = None) -> Selection: ...
def retirer(selection: Selection) -> Selection: ...       # seulement « publiee », sinon SelectionRefusee
PREFIXE = "s"
def trouver(cible: str) -> Contenu | Indisponible: ...    # cible = str(selection.pk)
```

`publier`, en transaction : `code` donné → `creer_lien("s", str(pk), code)` ; sinon, sans aucun lien `s`, un code tiré au
sort ; puis `etat=publiee`, `publiee_le` posée une seule fois. `CodeDejaPris` et `CodeInvalide` remontent : rien n'est
publié. `trouver` : cible illisible, absente ou retirée après publication → `SUPPRIME` ; brouillon → `NON_PUBLIE` ; sinon
`Contenu(page=f"/selections/{slug}", fr=Texte(titre="Tekken 8 — Open", surtitre="Sélection nationale"),
en=Texte(titre="Tekken 8 — Open", surtitre="National team"))`. Catégories anglaises : `Open`, `Women`, `Youth`.

- [ ] **Étape 1** : tests : `test_publier_tire_un_code` ; `test_publier_avec_code_choisi` ;
  `test_republier_ne_change_ni_code_ni_date` ; `test_code_pris_ne_publie_pas` ; `test_retirer_un_brouillon_refuse` ; par
  `GET /api/v1/liens/s/<code>/aller` : `302` vers `/selections/<slug>`, `410` retirée, `404` brouillon ;
  `test_titre_dans_les_deux_langues` sur `GET /api/v1/liens/s/<code>?langue=` ; `test_cible_illisible_supprimee`.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/selections apps/api/apps/liens"` ; cocher ; commit.

### Tâche 5 : règle des mineurs

**Fichiers :** créer `selections/mineurs.py`, `README.md`, `tests/test_mineurs.py`.

**Interfaces — produit** :

```python
@dataclass(frozen=True)
class LignePublique:
    pseudo: str; statut: str; capitaine: bool; selections: int | None; rang: int | None; image: Image | None

class RegleMineurs:
    """Seul endroit qui décide qui est traité comme mineur et ce qui est retenu."""
    @classmethod
    def charger(cls) -> "RegleMineurs": ...              # une requête ; l'appelant ne fournit aucune liste
    def ligne(self, ligne: Effectif) -> LignePublique: ...
    def photo(self, selection: Selection) -> Image | None: ...   # lit selection.effectif.all() (préchargé)
    def joueur_du_resultat(self, resultat: Resultat) -> str | None: ...
```

- Traité comme mineur : `Joueur.mineur`, **ou** présent dans l'effectif d'une sélection `jeunes`, quel que soit son état
  (brouillon et retirée comprises). La règle vaut ensuite pour **toutes** ses sélections.
- `ligne` d'un mineur : pseudo et statut seuls ; `capitaine=False`, `selections`, `rang`, `image` à `None`.
- `photo` : `None` si la sélection est `jeunes` (même sans effectif) ou si un joueur de son effectif est mineur.
- `joueur_du_resultat` : `None` sans joueur, si le joueur est mineur, ou si la sélection du résultat est `jeunes`.

`README.md` : la règle, et l'obligation pour toute lecture future (profils 3b, panel 6a, 6b) de passer par cette classe.

- [ ] **Étape 1** : tests, voir l'échec :
  `test_est_retenu` paramétré sur les quatre origines (marqué ; Jeunes publiée ; Jeunes brouillon ; Jeunes retirée) ;
  `test_ligne_de_mineur_egale_a_celle_d_un_adulte_sans_rien` (mêmes pseudo et statut, `LignePublique` égales) ;
  `test_ligne_d_adulte_complete` ; `test_photo_retenue` paramétré (Jeunes vide ; un mineur parmi des adultes ; adulte
  présent aussi en Jeunes ailleurs) et `test_photo_d_adultes_publiee` ; `test_resultat_de_mineur_sans_nom` ;
  `test_resultat_jeunes_sans_nom_meme_apres_la_sortie_du_joueur` (marqueur remis à faux) ;
  `test_resultat_d_adulte_nomme` ; `test_une_seule_requete_pour_charger`.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : tests verts ; cocher ; commit.

### Tâche 6 : lecture

**Fichiers :** créer `selections/lecture.py`, `tests/test_lecture.py`.

**Interfaces — consomme** les modèles. **Produit** :

```python
PALMARES_MAX = 8
ECHEANCES_MAX = 6
@dataclass(frozen=True)
class Page: jeux: list[Jeu]; selections: list[Selection]; palmares: list[Resultat]; echeances: list[Echeance]
def publiees() -> QuerySet[Selection]                     # select_related jeu, image ; prefetch effectif__joueur__image
def lister(jeu: str, categorie: str) -> Page
def a_venir(echeances: QuerySet[Echeance]) -> QuerySet[Echeance]
def prochaine(selection: Selection) -> Echeance | None    # première compétition à venir, jamais une préparation
def etat_public(slug: str) -> Selection | Absent          # Absent d'apps.liens.services
def code_courant(selection: Selection) -> str             # lien « s » le plus récent ("-cree_le", "-pk"), "" sinon
```

- `jeux` : jeux actifs, ordre (`ordre`, `nom`). Cartes : (`jeu.ordre`, `jeu.nom`, open, feminin, jeunes).
- Filtres : `jeu` = `code` d'un jeu actif, `categorie` connue ; sinon ignorés. Ils n'agissent que sur `selections`.
- À venir, avec `timezone.localdate()` : au jour, `debut >= aujourd'hui` ; au mois, `debut >= 1er du mois courant`.
  Ordre (`debut`, `pk`).
- `palmares` : 8 résultats des sélections publiées, ordre (`-mois`, `rang`, `pk`). `echeances` : 6 compétitions à venir
  concernant au moins une sélection publiée, sans doublon ; leurs `selections` préchargées sont les seules publiées, dans
  l'ordre des cartes (`Prefetch` filtré).
- `etat_public` : publiée → la sélection ; retirée avec `publiee_le` → `SUPPRIME` ; sinon `INTROUVABLE`.

- [ ] **Étape 1** : tests : `test_ordre_des_cartes` ; `test_filtres` paramétré (jeu, catégorie, les deux, aucun résultat,
  inconnus, jeu inactif) avec palmarès et échéances inchangés ; `test_a_venir_aux_bornes` (hier, aujourd'hui ; mois
  précédent, mois courant déjà entamé, suivant ; dates tirées de `localdate()`) ; `test_prochaine_ignore_les_preparations` ;
  `test_huit_resultats_six_competitions` ; `test_brouillon_et_retiree_absents_partout` (cartes, palmarès, échéances, listes
  `selections` d'une échéance partagée) ; `test_etat_public` paramétré.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : tests verts ; cocher ; commit.

### Tâche 7 : sérialiseurs, routes, schéma, étanchéité

**Fichiers :** créer `selections/{serializers,views,urls}.py`, `tests/{test_api_liste,test_api_fiche,test_schema,
test_etancheite,test_requetes}.py` ; régénérer `openapi.yaml` et `schema.d.ts`.

**Interfaces — consomme** `RegleMineurs`, tâche 6, `ImageSerializer`, `lire_langue`, `langue_servie`, `traduit`,
`PARAMETRE_LANGUE`. **Produit** (formes du § 16, à l'identique) :

- `GET /api/v1/selections?jeu=&categorie=` (`lister_selections`) → composant `Selections`.
- `GET /api/v1/selections/<slug:slug>` (`lire_selection`) → `Selection` ; 404 et 410 → `ErreurSelection {detail}`.
- `GET /api/v1/etats/selections` → 204 (lit la base) ; `GET /api/v1/etats/selections/<slug:slug>` → 204, 404, 410, sans corps.

Vues comme `actualites/views.py` ; routes toutes sous `never_cache` (la retenue doit agir aussitôt). `context` porte la
langue demandée et **une** `RegleMineurs.charger()` par requête.

Détails de forme :
- `Echeance.debut` : `AAAA-MM` si `precision == "mois"`, sinon `AAAA-MM-JJ`. `Resultat.mois` : `AAAA-MM`.
- `jeu` d'une échéance et d'un résultat : le **nom** du jeu (chaîne) ; `jeu` d'un résumé : `{nom, code}`.
- `joueurs` : taille de l'effectif. `image` : `regle.photo(...)`. `effectif` : `regle.ligne(...)`, ordre saisi.
- Langue servie : échéance `["nom","lieu"]`, résultat `["competition"]`, staff `["role"]`, méthode `["accroche","etapes"]`.
  `methode` est `null` sans `accroche_fr`. `lien` : `{prefixe: "s", code}`.
- Fiche : `echeances` = toutes les échéances à venir de la sélection, préparations comprises ; `palmares` = tous ses
  résultats.

**Schéma** : `categorie`, `statut`, `type` et `precision` en énumérations **en ligne** par `extend_schema_field`
(voir `_type_de_bloc` et `NiveauField` dans `actualites/serializers.py`) : ces noms entrent en collision avec ceux
d'autres apps et `make generate` échoue au moindre avertissement. Noms de sérialiseurs propres à l'app
(`JeuSelectionSerializer`, `LienSelectionSerializer`, `SelectionConcerneeSerializer`) pour ne pas heurter un composant
existant. Une collision qui exigerait `ENUM_NAME_OVERRIDES` (`config/`, hors lot) : s'arrêter et le signaler.

- [ ] **Étape 1** : tests, voir l'échec :
  `test_liste_forme_exacte` et `test_fiche_forme_exacte` (égalité de la réponse entière, échéance au mois et au jour) ;
  `test_fiche_en_anglais_et_repli_par_contenu` ; `test_langue_inconnue_400` ; `test_404_et_410` ; `test_etats` paramétré
  (statut, `content == b""`) ; `test_pas_de_cache` ; `test_post_405`.
  `test_etancheite.py` : un jeu de données avec, pour un mineur marqué dans une sélection Open et un joueur Jeunes, des
  valeurs repérables (photo de joueur et d'équipe propres, rang 987, 654 sélections, capitaine, résultat à son nom) ;
  `test_aucune_route_ne_laisse_passer` parcourt liste (avec et sans filtres), fiches, `liens/s/<code>` et états, en `fr` et
  `en` : aucun `image.dossier` des images concernées nulle part, ni `987`/`654` comme valeur JSON, pseudos seulement dans
  `effectif[].pseudo` (jamais dans `palmares`, `slug` de joueur nulle part) ;
  `test_ligne_de_mineur_indiscernable` (JSON égal à la ligne d'un adulte sans rien) ;
  `test_marquer_un_joueur_retient_des_la_requete_suivante`.
  `test_schema.py` : `Selection.required` et `SelectionResume.required` contiennent toutes les clés du § 16 ; `image`,
  `prochaine`, `methode`, `rang`, `selections`, `joueur` sont `nullable` ; `"mineur"` absent du schéma sérialisé en texte.
  `test_requetes.py` : liste et fiche à nombre de requêtes constant quand on triple sélections, joueurs avec photo,
  échéances et résultats.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make generate` ; relire `schema.d.ts` contre les types du § 16 ; `make typecheck` ; tests verts ;
  cocher ; commit (générés compris).

### Tâche 8 : données de démonstration

**Fichiers :** créer `selections/demo.py`, `tests/test_demo.py` ; compléter `joueurs/demo.py`.

**Interfaces — consomme** les services, `photo_demo`, `apps.jeux.demo.charger()` et `apps.joueurs.demo.charger()`,
appelés en tête de `charger()`. Relançable : sélection retrouvée par (`jeu`, `categorie`), échéance par `nom_fr`,
résultat par (`selection`, `competition_fr`), tous réenregistrés (les dates se rafraîchissent).

| Slug | État | Code | Photo d'équipe | Effectif (pseudos ; `*` = `mineur=True`) |
|---|---|---|---|---|
| `tekken-8-open` | publiée | `tk8` | 1 | Zangbéto, Kpakpato (capitaine), Ayaba, Mawuena, Sèna (remplaçant) |
| `street-fighter-6-open` | publiée | tiré | 2 | Hadoken229, Sika, Agbo |
| `ea-fc-27-open` | publiée | tiré | aucune | Maxi10, Akpovi, Yémalin, Coffi_FC |
| `ea-fc-27-jeunes` | publiée | tiré | 4 (retenue) | Dossou_FC (photo 3), Mini_Striker, Kiki229 |
| `mlbb-open` | publiée | tiré | aucune | Lokossa, Fifamè, Tundé, Nado, Gbèmi, Ras_B |
| `clash-royale-feminin` | publiée | tiré | 5 (retenue) | Reine_CR, Ablawa, Lys\* |
| `efootball-open` | brouillon | aucun | aucune | Koffi_eF |
| `efootball-feminin` | retirée | tiré | aucune | Sika |

Saison `2026–2027`. Seuls les joueurs `*` et ceux des Jeunes sont mineurs ; tous les autres ont `mineur=False`.
`tekken-8-open` (maquette 26a) : sélections 4, 3, 2, 1, 1 et rangs 1 à 5 ; staff « Prénom Nom » × 3 (Sélectionneur, Coach,
Manager de la délégation) ; accroche « Une sélection fondée sur le classement national. » et les trois étapes de
`design/source/Selections.dc.html` (tableau `method`), avec leur anglais. Au moins une autre sélection **sans** méthode.

| Échéance | Quand (depuis le jour du chargement) | Précision, type | Sélections |
|---|---|---|---|
| Stage de préparation (Cotonou · Palais des Sports) | + 30 j | jour, préparation | tekken |
| Match amical en ligne (En ligne) | + 2 mois | mois, préparation | tekken |
| Qualifications africaines MLBB (En ligne) | + 3 mois | mois, compétition | mlbb |
| Championnats d'Afrique de l'esport (Lieu à confirmer) | + 4 mois | mois, compétition | tekken, SF6 |
| Coupe d'Afrique des nations eFootball (Lieu à confirmer) | + 5 mois | mois, compétition | FC open |
| Tournoi féminin continental | + 6 mois | mois, compétition | clash |
| Mondial jeunes | + 8 mois | mois, compétition | FC jeunes |
| Open de préparation | − 60 j | jour, compétition | tekken (passée : absente) |

| Résultat (rang) | Mois | Sélection | Joueur |
|---|---|---|---|
| Championnats d'Afrique — Tekken (2) | − 10 | tekken | Zangbéto |
| Championnats d'Afrique — Tekken par équipes (3) | − 10 | tekken | aucun |
| Coupe d'Afrique eFootball — par équipes (3) | − 9 | FC open | aucun |
| Mondial jeunes — EA FC (5) | − 13 | FC jeunes | Dossou_FC (retenu) |
| Mondial — Tekken (9) | − 13 | tekken | Kpakpato |

Tous les textes ont leur anglais, sauf l'échéance « Tournoi féminin continental » (preuve du repli).

- [ ] **Étape 1** : tests : `test_la_demonstration_remplit_la_page` (6 cartes, 5 résultats,
  5 compétitions à venir, la passée absente ; brouillon 404, retirée 410) ; `test_tk8_ouvre_la_fiche` (302 vers `/selections/tekken-8-open`) ;
  `test_les_retenues_sont_demontrees` (FC jeunes et clash sans image, résultat jeunes sans joueur) ;
  `test_les_echeances_restent_a_venir` ; `test_se_relance_sans_doublon` (comptes et codes identiques).
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/selections apps/api/apps/joueurs apps/api/apps/noyau"` ; cocher ; commit.

---

### Tâche 9 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/api/apps/selections apps/api/apps/joueurs apps/api/apps/liens"`.
- [ ] Suite complète une fois : `make test-cible T=.`.
- [ ] `make coverage-diff BASE=feature/federation` : 100 % du code modifié.
- [ ] `make check-generated` et `make migrations-check`.
- [ ] e2e : sans objet (profil api, aucune interface).
- [ ] Périmètre :
  `make devteam-perimetre LOT=5-selections-api PLAN=docs/superpowers/plans/federation/5-selections-api.md BASE=origin/feature/federation` ;
  attendu : « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
