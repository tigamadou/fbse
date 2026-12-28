# Administration, services des médias et des articles — Plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche, tests d'abord.

**Objectif** : la médiathèque (importer, décrire, savoir où une image sert, supprimer, retirer le fichier du public) et
les articles (brouillon, versions, programmation, aperçu) s'écrivent par des services.

**Architecture** : `images` et `actualites` gardent leur porte d'écriture (`services.py`). **Aucune route, aucun
sérialiseur, aucun fichier généré** (lot 6). Permissions, journal et `If-Match` sont posés par les routes : les services
restent atomiques pour y entrer. **Ni tâche planifiée ni cache à vider** : la visibilité se calcule à la lecture
(`publie_le__lte=now()`), donc une publication programmée reste exacte après un arrêt ; les routes publiques sont
`never_cache`, le site en `no-store`.

**Spec** : `docs/superpowers/specs/2026-12-28-6a-administration-socle-contenus.md` (§ 7, 8, 17 ; elle fait autorité).
Plan de la mission `administration`, lot `3-contenus` sur 19 (le reste du § 8 est au lot `19-contenus-federation`).

**Critères du § 14** (côté services) : article illustré, corrigé, retiré ; `script`, `javascript:` et faux JPG refusés ;
au plus 30 s perdues ; articles et images écrits sans `make demo`.

## Exécution

- **Mission** : `administration` · **Issue** : à compléter au lancement
- **Branche** : `feature/administration-3-contenus` · **Base** : `feature/administration` · **Profil** : api
- **Dépendances** (à fusionner avant) : `1-acces`.
- Commandes `make` dans le worktree du lot.
- Un commit par tâche sur la branche du lot (une ligne, Conventional Commits en français, sans numéro d'issue, sans
  trailer, jamais de mention d'IA). Jamais sur `develop`, `main` ou `feature/administration` ; jamais de `--force` ni de
  `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Médiathèque : import, usages, suppression
- [ ] **Tâche 2** Un fichier retiré ne reste pas en ligne
- [ ] **Tâche 3** Articles : brouillon en attente et dix versions
- [ ] **Tâche 4** Articles : publier, programmer, aperçu
- [ ] **Tâche 5** Vérification du lot

> Reprise : (vide)

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Ce lot ne garde que `images` et `actualites` ; le reste est au lot 19.
- Aperçu : page publique `/actualites/apercu/<jeton>` (lot 12), `no-store` et `noindex`, qui lit `GET /admin/apercu/articles/{jeton}?langue=` (lot 6) ; jeton d'une heure sans point, plus la session du panel. En 6a, l'aperçu n'existe que pour les actualités.
- Les fichiers `serializers.py`, `views.py` et `urls.py` publics ne changent pas.

## Fichiers du lot (exclusifs)

Aucun composant d'interface : pas de règle commune. Aucun `demo*.py`, `serializers.py`, `views.py` ni `urls.py`.

- `apps/api/apps/images/models.py`
- `apps/api/apps/images/services.py`
- `apps/api/apps/images/usages.py` [nouveau]
- `apps/api/apps/images/retrait.py` [nouveau]
- `apps/api/apps/images/apps.py`
- `apps/api/apps/images/migrations/**`
- `apps/api/apps/images/tests/**`
- `apps/api/apps/actualites/models.py`
- `apps/api/apps/actualites/services.py`
- `apps/api/apps/actualites/apercu.py` [nouveau]
- `apps/api/apps/actualites/README.md`
- `apps/api/apps/actualites/migrations/**`
- `apps/api/apps/actualites/tests/**`
- `docs/superpowers/plans/administration/3-contenus.md` (ce plan : Avancement)

## Fichiers en lecture seule

`apps/api/apps/{administration,parametres,comptes,joueurs,noyau,liens,tournois}/**`, `apps/api/config/**`,
`apps/api/openapi.yaml`, `apps/web/**`, `docker/**`, et les fichiers d'`images` et `actualites` non listés.

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## À vérifier au lancement

- 5a : `images.services.{enregistrer_image(contenu, *, publier, nettoyer_original), depublier, republier, effacer_image}` ; les trois derniers sont-ils relançables sans erreur ? comment sait-on qu'une image est dépubliée ?
- 5a : migrations ajoutées à `images`.
- 6a-1 : `administration.ecriture.enregistrer(vue, objet, version, ecrire)` : d'où vient `version` ? Si le modèle doit porter une date de modification, l'ajouter à la migration de `Image` et d'`Article`.

## Contraintes globales

- Test écrit d'abord et vu en échec. Aucun mock de la base ni de l'ORM ; fabriques. Stockage S3 réel de test.
- Jamais de code de production changé pour faire passer un mauvais test : le signaler. 100 % du code modifié couvert.
- Ni `retry` ni attente fixe ; le temps se fige ou se passe en paramètre. Commandes par `make` seulement.
- Un refus ne change rien, ni en base ni au stockage ; son message commence par le champ. Tout geste sur un objet
  existant le relit sous `select_for_update`. Une suppression de fichier public part `on_commit`.

## Points de revue

1. **Photos de joueurs** : jamais dans la médiathèque (un rédacteur ne les voit jamais), jamais republiées par le
   mécanisme de retrait (la 5a décide seule de leur visibilité).
2. **Retrait** : image partagée par deux objets, citée par un bloc ou un brouillon en attente seulement, suppression en
   cascade, transaction annulée, stockage en panne.
3. **Concurrence** : suppression d'une image pendant qu'un article la cite (un bloc n'a pas de clé étrangère) ; deux
   imports de la même `cle` ; enregistrement automatique pendant une publication.
4. **Page publique intacte** : aucun brouillon d'un article publié ou programmé n'en sort (liste, fiche, lien court).
5. **Dates** : programmation franchie sans worker ; date passée refusée à la programmation.
6. **HTML** : chaque champ texte refuse balises et caractères de contrôle.

Aucune interface : e2e et contrôle visuel à 375, 768, 1024, 1440 et 1920 px aux lots d'écrans.

---

### Tâche 1 : médiathèque : import, usages, suppression

**Fichiers :** modifier `images/{models,services}.py` ; créer `images/usages.py`, la migration,
`images/tests/test_mediatheque.py`, `test_usages.py`.

**Interfaces** (produit, lu par les lots 6 et 19 et les tâches 2 et 3) :

```python
# models.py, sur Image : mediatheque: bool (False) ; cle_import: UUID (null, unique) ; description_fr, description_en
# (300, vides) ; credit (120, vide) ; droits_acquis: bool (False) ; importee_le: datetime | null
# services.py
def importer(fichier: BinaryIO, *, cle: UUID, description_fr: str, description_en: str = "", credit: str = "", droits: bool) -> Image
def modifier(image, *, description_fr, description_en="", credit="", droits: bool) -> Image
def mediatheque() -> QuerySet[Image]        # mediatheque=True, les plus récentes d'abord : seule liste proposée au panel
def supprimer(image) -> None                # ImageEmployee(ImageRefusee).usages : list[Usage]
# usages.py
@dataclass(frozen=True) class Usage: modele: str; pk: int; libelle: str; champ: str
def images_de(instance) -> set[int]         # toutes les FK vers Image ; pour Article : FK, corps_fr, corps_en, brouillon
def usages(image) -> list[Usage]            # contenus et brouillons en attente, jamais les versions
```

Décisions : `importer` lit au plus `POIDS_MAX + 1` octets, puis `enregistrer_image(contenu, nettoyer_original=True)` ;
`description_fr` et `droits=True` obligatoires. **Rejouable** : sous verrou consultatif sur `cle`, une clé connue rend
l'image existante sans rien écrire. Les FK se découvrent par `Image._meta.get_fields(include_hidden=True)` (elles ont
`related_name="+"`), sans liste : le logo des paramètres (lot 2, clé étrangère `Reglage.image`) et les modèles de la 6b
sont couverts. La migration passe à `mediatheque=True` les images référencées par les contenus, **jamais celles de
`joueurs.Joueur`**. `modifier` et `supprimer` refusent une image hors médiathèque ; `supprimer` verrouille la ligne,
refuse si employée, puis `effacer_image`.

- [ ] **Étape 1** : tests : `test_import_sans_droits_ou_sans_description_n_ecrit_rien` (0 ligne, 0 objet S3) ;
  `test_import_rejoue_ne_cree_qu_une_image` ; `test_faux_jpg_refuse` ; `test_original_sans_position` (aucun EXIF) ;
  `test_photo_de_joueur_absente_de_la_mediatheque` ; `test_usages_par_cle_etrangere_bloc_et_brouillon` (brouillon :
  ajouté à la tâche 3) ; `test_chaque_fk_vers_image_est_decouverte` (compare à `get_models()`) ;
  `test_supprimer_refuse_si_employee` ; `test_supprimer_efface_public_et_original`.
- [ ] **Étape 2** : implémenter (un bloc mal formé est ignoré au balayage), puis commit
  `feat(images): médiathèque, usages et suppression refusée d'une image employée`.

### Tâche 2 : un fichier retiré ne reste pas en ligne

**Fichiers :** créer `images/retrait.py`, `images/tests/test_retrait.py` ; modifier `images/apps.py` (`ready`).

**Interfaces :** consomme `images_de`, `usages`, `depublier`, `republier`. Produit
`appliquer(anciennes: set[int], nouvelles: set[int]) -> None` (appelée aussi par le lot 19), branché sur `pre_save`,
`post_save` et `post_delete`.

Décision : un seul mécanisme central, pour ne pas toucher chaque service (ni `tournois`, `lieux`, `communautes`).
`on_commit(robust=True)` : une image ajoutée est republiée ; une image quittée et sans aucun usage est dépubliée
(l'original privé reste, elle reste dans la médiathèque). `joueurs.Joueur` est exclu. Un échec du stockage est
journalisé avec le dossier (comme `textes._supprimer_copie`). `update()` et `bulk_create` ne passent pas par là.

- [ ] **Étape 1** : tests : `test_photo_remplacee_disparait_du_stockage_public` ;
  `test_image_encore_employee_reste` ; `test_reemploi_republie` ; `test_suppression_de_l_objet_depublie` ;
  `test_transaction_annulee_ne_depublie_rien` ; `test_photo_de_joueur_jamais_republiee` ;
  `test_stockage_en_panne_journalise_et_n_annule_pas` (stockage réellement injoignable par réglage, sans mock de base).
- [ ] **Étape 2** : implémenter, toute la suite API verte, puis commit
  `feat(images): une image qui ne sert plus quitte le stockage public`.

### Tâche 3 : articles : brouillon en attente et dix versions

**Fichiers :** modifier `actualites/{models,services,README.md}` ; créer la migration, `tests/test_brouillon.py`,
`test_versions.py`.

**Interfaces :**

```python
# models.py : Article.brouillon = JSONField(null)  # corrections en attente d'un article publié ou programmé
class VersionArticle: article (CASCADE, "versions"), cree_le, auteur (FK utilisateur, null, SET_NULL), automatique: bool, contenu (JSON)
# services.py
def enregistrer_brouillon(donnees: DonneesArticle, article: Article | None = None, *, par, automatique: bool = False) -> Article
def contenu_en_cours(article) -> Article            # copie en mémoire, brouillon appliqué, jamais enregistrée
def versions(article) -> list[VersionArticle]       # dix au plus, la plus récente d'abord
@dataclass(frozen=True) class Restauration: article: Article; images_retirees: list[int]
def restaurer(article, version, *, par) -> Restauration   # passe par enregistrer_brouillon
def supprimer_brouillon(article) -> None            # jamais publié : publie_le None et etat != publié
```

Décisions : un brouillon peut être **incomplet** (titre, chapô ou corps vides ; blocs encore vides retirés avant
`valider_blocs`), mais longueurs, HTML, liens et forme des blocs restent refusés ; les services actuels gardent leur
comportement. Article en état `publie` (programmé compris) : seul `brouillon` est écrit (image et tournoi par clé), la
page publique ne change pas. Contenu identique : aucune version. Les automatiques d'un même auteur de moins de 10 minutes
**se remplacent**, sinon 30 s × 10 effaceraient l'historique ; au-delà de dix, la plus ancienne tombe. Les images des
blocs sont verrouillées (`select_for_update`) avant validation. **Les versions ne retiennent pas une image** :
restaurer retire le bloc ou la photo disparus et les rend dans `images_retirees`.

- [ ] **Étape 1** : tests : `test_brouillon_incomplet_accepte` ; `test_balise_script_et_lien_javascript_refuses` (fr, en,
  chaque type de bloc) ; `test_brouillon_d_un_article_publie_ne_change_pas_la_page` (API publique identique) ;
  `test_contenu_identique_sans_version` ; `test_onzieme_version_chasse_la_plus_ancienne` ;
  `test_automatiques_rapprochees_fusionnees` ; `test_une_version_ne_retient_pas_une_image` ;
  `test_restaurer_retire_l_image_disparue_et_le_dit` ; `test_supprimer_refuse_un_article_deja_public`.
- [ ] **Étape 2** : implémenter, puis commit `feat(actualites): brouillon en attente et dix versions restaurables`.

### Tâche 4 : articles : publier, programmer, aperçu

**Fichiers :** modifier `actualites/services.py` ; créer `actualites/apercu.py`, `tests/test_programmation.py`,
`test_apercu.py`.

**Interfaces :**

```python
def publier(article, le=None, code=None) -> Article   # existant : vérifie d'abord la complétude et applique le brouillon
def programmer(article, le: datetime) -> Article      # le > maintenant, sinon ArticleRefuse
# apercu.py : django.core.signing, sel dédié, compress=False, sans table
def creer(objet: models.Model) -> str                 # jeton sans « . » : [A-Za-z0-9_:-], 200 au plus
def lire(jeton: str) -> models.Model | None           # None : falsifié, plus d'une heure, objet disparu ; Article rendu par contenu_en_cours
```

Décisions : corriger un article publié garde `publie_le` et `slug`. `publier` sur un article incomplet refuse sans rien
écrire. La route qui lit un aperçu (lot 6) exige en plus la session du panel.

- [ ] **Étape 1** : tests : `test_programme_visible_a_l_heure_sans_aucune_tache` (temps figé avant puis bien après :
  404 puis 200, `publie_le` inchangé) ; `test_programmer_dans_le_passe_refuse` ;
  `test_publier_applique_le_brouillon_et_garde_date_et_adresse` ; `test_publier_incomplet_refuse` ;
  `test_retire_repond_410_des_la_requete_suivante` ; `test_jeton_sans_point` ; `test_jeton_perime_ou_falsifie` ;
  `test_apercu_montre_le_brouillon_sans_l_ecrire`.
- [ ] **Étape 2** : implémenter, `test_publication.py` et `test_services.py` existants verts sans changement, puis commit
  `feat(actualites): publication des corrections, programmation et aperçu d'une heure`.

---

### Tâche 5 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/api/apps/images apps/api/apps/actualites"`, puis `make test-cible T=apps/api` (le retrait
  écoute tous les modèles).
- [ ] `make coverage-diff BASE=feature/administration` : 100 % du code modifié.
- [ ] `make check-generated` (aucune différence) et `make migrations-check`.
- [ ] e2e : sans objet.
- [ ] Périmètre : `make devteam-perimetre LOT=3-contenus PLAN=docs/superpowers/plans/administration/3-contenus.md BASE=origin/feature/administration` ; attendu « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, commits, commandes, points à signaler.
