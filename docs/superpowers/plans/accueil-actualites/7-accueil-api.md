# Route `accueil` — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : `GET /api/v1/accueil?langue=fr|en` rend toute la page d'accueil en un appel, avec les tris, limites et
exclusions des § 5 et § 6, en un nombre de requêtes SQL borné.

**Architecture** : une app Django `accueil` sans modèle. `services.py` choisit les objets de chaque section,
`serializers.py` les met à la forme du type `Accueil` du § 14, `views.py` les assemble. Elle lit les modèles des lots 5
et 6 et réutilise `ArticleResumeSerializer` et `ImageSerializer`. Aucune route d'écriture, aucun cache serveur.

**Stack** : Django 6.1, DRF, drf-spectacular 0.30, PostgreSQL 18, pytest.

**Spec** : `docs/superpowers/specs/2026-12-23-2a-accueil-actualites.md` (§ 5, § 6, § 10 et § 14 « Organisation du
travail » ; elle fait autorité). Plan de la mission `accueil-actualites`, lot `7-accueil-api` sur 14.

## Exécution

- **Mission** : `accueil-actualites` · **Issue** : à créer
- **Branche** : `feature/accueil-actualites-7-accueil-api` · **Base** : `feature/accueil-actualites` · **Profil** : api
- **Dépendances** : `6-actualites` (et donc `1-socle-api`, `5-domaines`), fusionné dans la base avant de démarrer.
  Jamais actif en même temps que le lot 6 (`openapi.yaml`, `schema.d.ts`).
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne, Conventional
  Commits en français, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon, aucun commit
  sans demande explicite. Jamais de commit sur `develop`, `main` ou `feature/accueil-actualites`, jamais de `--force`,
  jamais de `--no-verify`.

## Avancement

Statut : ✅ terminé · Prochaine tâche : aucune

- [x] **Tâche 1** Route, langue, carrousel et actualités · `feature/accueil-actualites-7-accueil-api`
- [x] **Tâche 2** Sections des domaines
- [x] **Tâche 3** Requêtes bornées et données de démonstration
- [x] **Tâche 4** Contrat OpenAPI et types générés
- [x] **Tâche 5** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours
de tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la prochaine
étape.

## Fichiers du lot (exclusifs)

- `apps/api/apps/accueil/**` [nouveau]
- `apps/api/openapi.yaml` (généré : `make generate`)
- `apps/web/src/api/schema.d.ts` (généré : `make generate`)
- `docs/superpowers/plans/accueil-actualites/7-accueil-api.md` (ce plan : Avancement)

## Fichiers en lecture seule

- `apps/api/apps/{noyau,images}/**` (lot 1), `apps/api/apps/{jeux,tournois,communautes,associations,partenaires,chiffres}/**`
  (lot 5), `apps/api/apps/actualites/**` (lot 6), `apps/api/apps/liens/**`
- `apps/api/config/**`, `apps/api/conftest.py`, `apps/api/pyproject.toml`, `Makefile`, `make/**`
- Tout `apps/web/**` hors `schema.d.ts`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue** (jamais de modification de ces fichiers depuis ce
lot).

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM ; données créées par les services ou
  des fabriques. Ne jamais modifier le code de production pour faire passer un test (le signaler). 100 % du code
  modifié couvert. Ni `retry` ni attente fixe. Commandes par `make` seulement.
- `pytest` tourne avec `filterwarnings = error` (une liste paginée ou tronquée sans tri total est à éviter) ; `mypy`
  est strict.
- Aucune liste centrale à modifier : l'app est découverte par `apps.py`, ses routes par `urls.py`.
- Aucun modèle, aucune migration, pas de `demo.py` : les données viennent des lots 5 et 6.

## Avant la tâche 1 : lire le code réel des lots amont

Le § 14 ne fixe pas tout. Relever dans le code fusionné, sans le modifier :

| À relever | Où | Sert à |
|---|---|---|
| Nom du champ « en vedette » et du champ image d'`Article` ; forme de `DonneesArticle` | `apps/actualites/{models,services}.py` | tâche 1 |
| Comment la vue de liste passe la langue à `ArticleResumeSerializer` (`context` ou autre) et ce qu'elle précharge | `apps/actualites/{serializers,views}.py` | tâches 1, 3 |
| Stockage des déclinaisons d'une `Image` (relation à précharger ou champ) ; usage d'`ImageSerializer` | `apps/images/{models,serializers}.py` | tâche 3 |
| `Communaute.jeu` (attendu : clé vers `Jeu`), type de `plateformes`, relation ordonnée `Tournoi.jeux`, corps de `premier_jeu` | `models.py` du lot 5 | tâches 2, 3 |
| Fabriques déjà livrées | `apps/*/tests/` | tâche 2 |

Un écart avec le contrat du § 14 (nom, signature, forme) : **s'arrêter et le signaler**.

## Points de revue

1. § 12 « cocher En vedette fait entrer dans le carrousel ; un sixième fait sortir le plus ancien » (tâche 1).
2. § 12 « aucun article du carrousel n'est répété dans la section Actualités » (tâche 1).
3. § 12 « un brouillon, un article futur ou retiré n'apparaît nulle part : accueil » : seul `Article.objects.visibles()`
   sert de source d'articles (tâche 1).
4. § 12 « zéro, un et cinq en vedette ; zéro, deux et six jeux ; chaque section vide » : la part de l'API est une liste
   exacte, éventuellement vide, réponse 200 (tâches 1 et 2). L'affichage est au lot 14.
5. § 6 : brouillons, terminées et annulées exclues ; `inscriptions-ouvertes` sort en `a-venir` (tâche 2).
6. § 10 : un seul appel, nombre de requêtes **constant** quel que soit le volume, et plafonné (tâche 3).
7. Types générés identiques au type `Accueil` du § 14, `image` nullable comprise (tâche 4).
8. Aucune UI dans ce lot : ni test navigateur, ni contrôle visuel.

---

### Tâche 1 : route, langue, carrousel et actualités

**Fichiers :**
- Créer : `apps/api/apps/accueil/{__init__,apps,services,serializers,views,urls}.py`
- Test : `apps/api/apps/accueil/tests/{__init__,fabriques,test_articles}.py`

**Interfaces :**
- Consomme : `lire_langue(request) -> Langue` (400 si inconnue), `Article.objects.visibles()`,
  `ArticleResumeSerializer`, `enregistrer_article`, `publier`, `retirer`.
- Produit :
  - `AccueilConfig(name="apps.accueil", verbose_name="Accueil")`.
  - `services.py` : `CARROUSEL = 5`, `ACTUALITES = 6` ; `@dataclass(frozen=True, kw_only=True) class Accueil` à huit
    listes d'objets (`carrousel`, `actualites`, `chiffres`, `tournois`, `jeux`, `communautes`, `associations`,
    `partenaires`) ; `composer() -> Accueil` (la langue n'intervient pas dans le choix).
  - `carrousel` = les `CARROUSEL` premiers `visibles()` en vedette. `actualites` = les `ACTUALITES` premiers
    `visibles()` **hors des identifiants du carrousel** : un sixième article en vedette y est donc admis. Ne pas exclure
    « tout ce qui est en vedette ».
  - `views.py` : `AccueilView(APIView)`, `authentication_classes = []`, `permission_classes = [AllowAny]`,
    `extend_schema(operation_id="accueil", parameters=[PARAMETRE_LANGUE], responses={200: AccueilSerializer})`
    (`PARAMETRE_LANGUE` vient de `apps.noyau.traduction`). Pas d'autre méthode que `GET`.
  - `urls.py` : `path("accueil", AccueilView.as_view(), name="accueil")`.
  - `serializers.py` : `AccueilSerializer` (composant `Accueil`), avec d'abord `carrousel` et `actualites` en
    `ArticleResumeSerializer(many=True)` ; la tâche 2 ajoute les six autres clés.
- `tests/fabriques.py` : `article(titre: str, *, vedette: bool = False, il_y_a: timedelta, anglais: bool = False) ->
  Article`, bâti sur `enregistrer_article` puis `publier(article, le=timezone.now() - il_y_a)`. Les dates sont toujours
  distinctes (`il_y_a` explicite) : aucun test ne dépend de l'ordre d'insertion.

- [ ] **Étape 1** : écrire `test_articles.py` (`django_db`, client Django, `GET /api/v1/accueil`), le voir échouer.
  Comparer des listes de `titre`, dans l'ordre.
  - `test_sans_aucun_contenu_tout_est_vide` : 200 ; `carrousel == [] == actualites`.
  - `test_le_carrousel_prend_les_cinq_vedettes_les_plus_recentes` : six en vedette → les cinq plus récentes, récentes
    d'abord ; la sixième est **dans `actualites`**.
  - `test_une_nouvelle_vedette_fait_sortir_la_plus_ancienne` : cinq en vedette, lecture ; en publier une sixième plus
    récente, relecture : elle est en tête, l'ancienne dernière a quitté le carrousel.
  - `test_une_seule_vedette` : `carrousel` à un élément.
  - `test_les_actualites_ne_repetent_pas_le_carrousel` : cinq vedettes et huit autres, dates entrelacées →
    `len(actualites) == 6`, les six plus récentes hors carrousel, intersection des slugs vide.
  - `test_sans_vedette_les_actualites_prennent_les_plus_recentes`.
  - `test_un_article_invisible_n_apparait_nulle_part` : paramétré brouillon, date future, retiré, chacun en vedette
    et plus récent que les autres ; son titre est absent de `reponse.content`.
  - `test_l_article_suit_la_langue` : un traduit et un non traduit, `?langue=en` → `(titre anglais, "en")` et
    `(titre français, "fr")`.
  - `test_une_langue_inconnue_est_refusee` : `?langue=de` → 400.
  - `test_la_route_est_publique_et_en_lecture_seule` : anonyme 200 ; `POST` → 405.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/accueil` ; cocher l'Avancement ; commit d'une ligne.

### Tâche 2 : sections des domaines

**Fichiers :**
- Modifier : `apps/api/apps/accueil/{services,serializers,views}.py`, `apps/api/apps/accueil/tests/fabriques.py`
- Test : `apps/api/apps/accueil/tests/test_sections.py`

**Interfaces :**
- Consomme : modèles du lot 5, `ImageSerializer`, `photo_demo`, `langue_servie`, `traduit`.
- Produit : `composer()` complet ; `TOURNOIS = 6`, `COMMUNAUTES = 4`, `ASSOCIATIONS = 6`. L'ordre des chiffres est celui de
  `ChiffreCle.Cle.values` (lot 5), sans le recopier.

| Clé | Sélection et tri (le `pk` départage toujours en dernier) | Champs rendus |
|---|---|---|
| `chiffres` | `valeur > 0` ; ordre de `ChiffreCle.Cle.values` | `cle`, `valeur` |
| `tournois` | statut `en-cours`, `a-venir` ou `inscriptions-ouvertes` ; en cours d'abord, puis `debut` croissant ; 6 | `slug`, `nom`, `code`, `statut`, `langue`, `image` |
| `jeux` | `actif=True`, par `ordre` puis `nom` ; tous | `slug`, `nom`, `code`, `image` |
| `communautes` | `membres` décroissant, puis `nom` ; 4 | `slug`, `nom`, `sigle`, `jeu`, `ville`, `membres`, `plateformes`, `image` |
| `associations` | `nom` sans tenir compte de la casse (`Lower("nom")`) ; 6 | `slug`, `nom`, `sigle`, `image` |
| `partenaires` | par `ordre` puis `nom` ; tous | `nom`, `lien`, `image` |

- `image` : `ImageSerializer(allow_null=True)` partout ; `null` sans image.
- Tournoi : `servie = langue_servie(tournoi, ("nom", "lieu"), langue)` (même règle que la fiche d'article, pour qu'un
  tournoi ait la même langue partout) ; `nom = traduit(tournoi, "nom", servie)` ; `langue = servie`.
  `code` = code du premier jeu dans l'ordre choisi, `""` sans jeu. `statut` = `en-cours` si en cours, sinon `a-venir`.
- Communauté : `jeu` = **nom** du jeu (`Communaute.jeu.nom`) ; `plateformes` = liste de chaînes telle qu'enregistrée.
- Composants OpenAPI, préfixés pour n'entrer en collision avec aucun autre lot : `AccueilChiffreSerializer`,
  `AccueilTournoiSerializer`, `AccueilJeuSerializer`, `AccueilCommunauteSerializer`,
  `AccueilAssociationSerializer`, `AccueilPartenaireSerializer`.
- `AccueilTournoi.statut` se déclare avec un schéma **en ligne** :
  `@extend_schema_field({"type": "string", "enum": ["en-cours", "a-venir"]})` sur la méthode `get_statut` d'un
  `SerializerMethodField`. Un `ChoiceField` entrerait en collision avec le `StatutEnum` existant de `Sante` et
  changerait le schéma d'un autre lot. `categorie` et `langue` des articles viennent du lot 6, sans rien redéclarer.
- Fabriques : une par modèle (`jeu`, `tournoi`, `communaute`, `association`, `partenaire`, `chiffre`), avec des valeurs
  par défaut valides ; réutiliser celles du lot 5 si elles existent.

- [ ] **Étape 1** : écrire `test_sections.py`, le voir échouer.
  - `test_les_sections_vides_sont_des_listes_vides` : les six clés valent `[]` ; l'ensemble des clés de la réponse est
    exactement les huit du type `Accueil`.
  - `test_les_chiffres_suivent_l_ordre_fixe_et_masquent_les_nuls` : créés dans le désordre, `matchs = 0`, `lieux`
    absent → `joueurs, teams, tournois`.
  - `test_les_tournois_en_cours_passent_devant_puis_par_date` : un « en cours » commencé après un « à venir » reste
    premier.
  - `test_brouillons_termines_et_annules_sont_exclus` (paramétré sur les trois).
  - `test_les_inscriptions_ouvertes_s_affichent_a_venir` : `statut == "a-venir"`.
  - `test_six_tournois_au_plus` (huit créés, les six attendus par slug).
  - `test_le_code_est_celui_du_premier_jeu_dans_l_ordre_choisi` : deux jeux ordonnés à l'inverse de leur création et
    de leur `ordre` propre ; `test_un_tournoi_sans_jeu_a_un_code_vide`.
  - `test_le_tournoi_n_est_en_anglais_que_si_nom_et_lieu_le_sont` : nom seul traduit → nom français, `"fr"` ; les deux
    → nom anglais, `"en"`.
  - `test_seuls_les_jeux_actifs_dans_l_ordre_choisi` : zéro, puis deux, puis six actifs et un inactif.
  - `test_les_quatre_communautes_les_plus_nombreuses` : cinq créées, `ex aequo` départagés par nom ; corps complet
    d'une entrée comparé (dont `jeu == "Tekken 8"`, `plateformes == ["WhatsApp", "Discord"]`).
  - `test_six_associations_par_ordre_alphabetique` : noms avec minuscule initiale et accent (`"zeta"`, `"Élan"`,
    `"Alpha"`, `"béta"`…) : `Élan` après `béta`, avant `zeta`.
  - `test_tous_les_partenaires_dans_l_ordre_choisi` (huit, ordre inverse de la création).
  - `test_une_image_est_decrite_ou_nulle` : un jeu avec `photo_demo(1)` et un sans ; le premier a `adresse`,
    `largeur`, `hauteur`, `partage`, `declinaisons`, le second `null`.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/accueil` ; cocher ; commit.

### Tâche 3 : requêtes bornées et données de démonstration

**Fichiers :**
- Modifier : `apps/api/apps/accueil/services.py`
- Test : `apps/api/apps/accueil/tests/{test_requetes,test_demo}.py`

**Interfaces :**
- Consomme : `composer()`, commande `donnees_demo`, `django_assert_max_num_queries` et `CaptureQueriesContext`.
- Produit : préchargements dans `composer()` seulement (`select_related` pour les images et `Communaute.jeu`,
  `prefetch_related` pour les déclinaisons si elles sont une relation, et les jeux d'un tournoi dans leur ordre).

`Tournoi.premier_jeu` (lot 5) profite de `prefetch_related("liaisons__jeu")` : l'employer. Ne pas lire
`tournoi.jeux.all()`, dont l'ordre n'est pas garanti. De même, un préchargement exigé par `ArticleResumeSerializer` se pose ici.

- [ ] **Étape 1** : écrire les tests.
  - `test_le_nombre_de_requetes_ne_depend_pas_du_volume` : mesurer avec **un** élément par section (avec image ; une
    vedette et une actualité ; un tournoi à un jeu), puis avec les sections pleines (cinq vedettes, six actualités, six
    tournois à deux jeux, six jeux, quatre communautés, six associations, six partenaires, cinq chiffres, images
    partout). Les deux nombres sont **égaux**. Images distinctes (`photo_demo(1..5)`) pour ne pas masquer un N+1.
  - `test_l_accueil_plein_reste_sous_le_plafond` : au plus 20 requêtes. Un dépassement se corrige ; si la forme des
    modèles amont l'interdit, le signaler avec la liste des requêtes au lieu de relever le plafond.
  - `test_les_donnees_de_demonstration_remplissent_l_accueil` : `call_command("donnees_demo")` deux fois, puis
    longueurs `carrousel 5`, `actualites 6`, `chiffres 5`, `tournois 6`, `jeux 6`, `communautes 4`, `associations 6`,
    `partenaires 6` ; slugs du carrousel et des actualités disjoints ; tous les `jeux[].image` à `null` (§ 11, aucun
    visuel de jeu). Une longueur fausse vient des données des lots 5 ou 6 : la signaler, ne pas assouplir le test.
- [ ] **Étape 2** : précharger jusqu'au vert.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/accueil` ; cocher ; commit.

### Tâche 4 : contrat OpenAPI et types générés

**Fichiers :**
- Modifier : `apps/api/openapi.yaml`, `apps/web/src/api/schema.d.ts`
- Test : `make check-generated`, `make typecheck`

**Interfaces :**
- Produit : opération `accueil` et composant `components['schemas']['Accueil']`, consommés par le lot 14.

- [ ] **Étape 1** : `make generate` (`--fail-on-warn` : aucun avertissement ; une collision de nom ou d'énumération se
  corrige dans `apps/accueil/serializers.py`, jamais dans `config/settings.py`).
- [ ] **Étape 2** : relire le diff. Attendu : des ajouts seulement ; aucun composant existant renommé ou modifié ; les
  huit clés requises ; `image` nullable dans les six types qui la portent ; `statut` = `"en-cours" | "a-venir"` ;
  `carrousel` et `actualites` pointent vers `ArticleResume` et les images vers `Image`, sans doublon de composant.
  `image` non nullable dans `schema.d.ts` : à comparer avec la façon dont le lot 6 l'a déclarée dans `ArticleResume`,
  et signaler.
- [ ] **Étape 3** : commit avec les deux fichiers générés, puis `make check-generated` et `make typecheck` ; cocher.

---

### Tâche 5 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make format`, puis `make lint` et `make typecheck` verts.
- [ ] `make test-cible T=apps/api/apps/accueil`, puis `make test-cible T="apps/api"`.
- [ ] `make coverage-diff BASE=feature/accueil-actualites` : 100 % du code modifié (jamais en même temps que
  `test-cible`).
- [ ] `make check-generated` et `make migrations-check` (aucune migration attendue).
- [ ] e2e : sans objet (profil `api`, aucune page).
- [ ] Périmètre : `make devteam-perimetre LOT=7-accueil-api PLAN=docs/superpowers/plans/accueil-actualites/7-accueil-api.md BASE=origin/feature/accueil-actualites` ;
  attendu : « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée, jamais le plan modifié pour la
  faire disparaître).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
