# Administration, API des articles et des médias — Plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche, tests d'abord.

**Objectif** : l'API du panel permet d'importer et de gérer les médias, d'écrire, enregistrer, prévisualiser, publier,
programmer et retirer un article, et de restaurer une version.

**Architecture** : deux sous-paquets, `apps/images/admin/` et `apps/actualites/admin/`. Les vues héritent de `VueAdmin` (lot 1) et appellent les services du lot 3 ; aucune règle n'y est recopiée.
Écritures par `ecriture.enregistrer` et `journal.inscrire`. Aucun modèle, aucune migration, aucune page.

**Spec** : `docs/superpowers/specs/2026-12-28-6a-administration-socle-contenus.md` (§ 6, 7, 8, 10, 11, 14 et § 17 ; elle
fait foi ; format des articles : spec 2a). Plan de la mission `administration`, lot `6-api-articles` sur 18.

## Exécution

- **Mission** : `administration` · **Issue** : à compléter au lancement
- **Branche** : `feature/administration-6-api-articles` · **Base** : `feature/administration` · **Profil** : complet
- **Dépendances** (à fusionner avant) : `3-contenus`, `5-api-acces`.
- Commandes `make` dans le worktree du lot.
- Un commit par tâche sur la branche du lot, Conventional Commits en français, une ligne, sans numéro d'issue, sans
  trailer, **jamais de mention de co-auteur IA**. Jamais de commit sur `develop`, `main` ou `feature/administration`,
  jamais de `--force` ni de `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Bibliothèque des médias · `feature/administration-6-api-articles`
- [ ] **Tâche 2** Envoi d'un fichier
- [ ] **Tâche 3** Liste et fiche des articles
- [ ] **Tâche 4** Écriture, enregistrement automatique, conflit, suppression
- [ ] **Tâche 5** Publication, programmation, retrait
- [ ] **Tâche 6** Versions et restauration
- [ ] **Tâche 7** Aperçu par jeton
- [ ] **Tâche 8** Vérification du lot

> Reprise : (vide)

Cocher une case **seulement après tests verts**. Interruption : noter à « Reprise » l'étape, les fichiers touchés et la
suite.

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- `usages` compte les brouillons et les contenus, pas les versions. `restaurer` rend `Restauration(article, images_retirees)` : 200, et la réponse nomme les images retirées, jamais 422.
- `importer` exige `cle` (UUID) ; `POST /medias` l'accepte et la transmet ; un second envoi rend la même image.
- Aperçu : page publique `/actualites/apercu/<jeton>` (lot 12), `no-store` et `noindex`, qui lit `GET /admin/apercu/articles/{jeton}?langue=` (lot 6) ; jeton d'une heure sans point, plus la session du panel. En 6a, l'aperçu n'existe que pour les actualités.
- Médiathèque : un rédacteur ne voit et n'emploie que les images `mediatheque`, ou la valeur déjà en place ; jamais une photo de joueur.
- Version d'une fiche : empreinte de ses valeurs (`version_de`, lot 1). Chaque vue fournit `valeurs(objet)`. Écriture sans `If-Match` : 428. 409 : `actuel` est la fiche entière, avec sa `version`.
- `POST /medias` est ouvert aussi à JEUX, BASE et TOURNOIS ; la liste reste à CONTENUS, JEUX, BASE et TOURNOIS pour choisir une image.
- Journal d'un article : le corps y est noté par son nombre de blocs ; le détail est dans les versions.

## Fichiers du lot (exclusifs)

- `apps/api/apps/actualites/admin/**` [nouveau]
- `apps/api/apps/images/admin/**` [nouveau]
- `apps/api/openapi.yaml` (généré : `make generate`)
- `apps/web/src/api/schema.d.ts` (généré : `make generate`)
- `docs/superpowers/plans/administration/6-api-articles.md` (ce plan : Avancement)

## Fichiers en lecture seule

- `apps/api/apps/actualites/{models,services,blocs,lecture,liens,serializers,views,urls}.py`, `actualites/tests/**`
- `apps/api/apps/images/{models,services,serializers}.py`, `images/tests/**`
- `apps/api/apps/{administration,parametres,comptes,liens,noyau,tournois}/**`, `apps/api/config/**`, `apps/web/**` (hors
  `schema.d.ts`), `docker/**`

Besoin d'y toucher → **s'arrêter et le signaler**.

## À vérifier au lancement

Les plans des lots 1, 3 et 5 n'étaient pas écrits. Leur code et leurs « Arbitrages reçus » l'emportent sur ces noms. Un
comportement **absent** (et non renommé) : s'arrêter et le signaler, sans le recoder dans les vues.

- `administration.droits.{Permission, autorise}` ; `Permission.{CONTENUS, JEUX, BASE, TOURNOIS}`.
- `administration.routes.VueAdmin` : `permission` en séquence = « l'une d'elles » ; 404 / 403 ; CSRF, `no-store`.
- Montage de `apps.<domaine>.admin.urls` sous `/api/v1/admin/` sans liste centrale. Supposé : le lot 1 le fait dans
  `administration/urls.py`, en tolérant une app sans paquet `admin`.
- `administration.journal.inscrire(auteur, action, objet, avant, apres, *, reserve=False)`.
- `administration.ecriture.enregistrer(vue, objet, version, ecrire)` : calcul de la version, forme du 409, en-tête
  `If-Match` absent, contenu du journal qu'elle écrit.
- Fabriques d'un administrateur par rôle, avec session au code validé (`administration.tests.fabriques`).
- Forme `ListeAdmin` (pagination), `FicheAdmin` et erreur 422 déjà sérialisées par le lot 1 ou 5 : les réemployer.
- `images.services.importer(fichier, *, description_fr, description_en, credit, droits) -> Image`, avec original nettoyé.
- `images.services.usages(image) -> list[Usage]` (corps, brouillons et versions compris) ; `supprimer(image)`.
- **Modification** d'une description ou d'un crédit (supposé `images.services.modifier`) : absente du contrat.
- **Marque qui distingue une image de la médiathèque** des autres `Image` (photos de joueurs, logos) : absente du contrat.
- `actualites.services.enregistrer_brouillon(donnees, article, *, par, automatique)` : accepte un article incomplet ;
  sur un article publié, **ne change pas la page publique** ; ne crée une version que si le contenu change et, en
  automatique, au plus une par auteur et par tranche de temps.
- Lecture du contenu en cours d'un article (brouillon en attente s'il y en a un) ; application à la publication.
- `actualites.services.{versions, restaurer, programmer}` ; suppression d'un brouillon jamais publié (absente du contrat).
- `actualites.apercu.creer(objet) -> str` et sa **lecture** (supposée `apercu.lire(jeton) -> Article | None`).

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base, de l'ORM ni de S3 ; données par les services et les
  fabriques. Ne jamais modifier le code de production pour faire passer un test. 100 % du code modifié couvert. Ni
  `retry` ni attente fixe (les heures se fixent en datant les lignes). Commandes par `make` et `git`.
- `filterwarnings = error`, `mypy` strict, `ruff` avec les règles `S`.
- Chaque route admin déclare `permission`. Chaque écriture : CSRF, journal, atomique, `If-Match` (hors création, envoi,
  aperçu). Un test d'écriture emploie `APIClient(enforce_csrf_checks=True)` au moins une fois par route.
- Noms de composants OpenAPI propres au panel (`ArticleAdmin`, `LigneArticle`, `FicheArticle`, `Media`, `LigneMedia`) :
  `Article`, `Bloc` et les autres formes publiques restent inchangés. Le schéma ne contient jamais le mot « mineur ».
- Aucune dépendance ni réglage nouveaux. Tout commit qui change l'API lance `make generate` et commite les générés
  avec des tests verts.
-

## Décisions

**Droits** : toutes les routes demandent `CONTENUS` (super administrateur et rédacteur). Le rédacteur **publie**,
programme et retire : le § 6 lui donne les actualités entières. Seule exception, `POST /medias` : `CONTENUS`, `JEUX`,
`BASE` ou `TOURNOIS` (l'import suit le droit de modifier la fiche) ; son `GET` exige en plus `autorise(…, CONTENUS)` (403).

**Routes** (sous `/api/v1/admin`) :

| Route | Méthodes | Réponse |
|---|---|---|
| `medias` | GET `?q=&page=`, POST (multipart) | `ListeAdmin<LigneMedia>` · 201 `Media` |
| `medias/{id}` | GET, PATCH, DELETE | `FicheAdmin<Media>` + `usages` · 204 |
| `articles` | GET `?q=&etat=&page=`, POST | `ListeAdmin<LigneArticle>` · 201 `FicheArticle` |
| `articles/tournois` | GET `?q=` | 20 tournois `{ id, nom, debut, statut }` pour « lier un tournoi » |
| `articles/{id}` | GET, PATCH, DELETE | `FicheArticle` · 204 |
| `articles/{id}/publication` | POST `{ le?: string }`, DELETE | `FicheArticle` |
| `articles/{id}/versions` | GET | `[{ id, le, par, automatique }]`, dix au plus |
| `articles/{id}/versions/{version}` | POST (restaurer) | `FicheArticle` |
| `articles/{id}/apercu` | POST | `{ jeton, expire_le }` |
| `articles/apercu/{jeton}` | GET `?langue=fr\|en` | forme publique `Article` |

`FicheArticle = FicheAdmin<ArticleAdmin> & { etat, publie_le, slug, en_attente: boolean, images: (Image & {id})[] }`.
`ArticleAdmin` reprend les champs de `DonneesArticle`, `image` et `tournoi` en identifiants, corps **stockés** (un bloc
image porte l'identifiant : contrat de la 2a, celui de l'`Editor`). `images` sert à les afficher, sans être réécrit.

**Enregistrement automatique** : même `PATCH`, avec `automatique: true`. Un contenu identique à l'actuel rend 200 avec la
version courante, **sans écriture, version ni journal**, quelle que soit la version envoyée : un envoi rejoué après une
coupure ne fabrique pas de faux conflit. Dans le journal, `corps_fr` et `corps_en` se notent par leur nombre de blocs
(« 12 blocs ») ; le texte est gardé par les versions.

**Conflit** : contenu différent et version périmée → 409 `{ actuel, auteur, le }`, rien n'est écrit. « Garder la mienne » : renvoyer avec la version reçue.

**Médiathèque fermée** : liste, fiche, photo d'article et blocs image n'acceptent que les images de la médiathèque.
Toute autre donne 404 (fiche) ou 422 « image inconnue » (article), même pour un super administrateur.

**Envoi** : un fichier, champ `fichier`, avec `description_fr` (obligatoire), `description_en`, `credit`, `droits`
(obligatoirement vrai). La taille est bornée pendant la réception par un gestionnaire d'envoi posé sur la requête avant
toute lecture du corps (`StopUpload`), à `images.services.POIDS_MAX` : 422 `champs.fichier`, sans différence pour qui n'a
pas d'accès (404). Le type est jugé sur le **contenu** par `importer` ; nom, extension et `Content-Type` sont ignorés.

## Points de revue

1. **Fuite par la médiathèque** : aucune photo de joueur (mineur compris), ni liste, ni fiche, ni identifiant deviné.
2. **Publication involontaire** : ni l'enregistrement automatique ni la restauration ne changent la page d'un article
   publié avant `POST …/publication`.
3. **Concurrence** : deux auteurs, deux `PATCH` avec la même version : un seul passe ; publication et retrait aussi
   exigent la version.
4. **Aperçu** : jeton sans session = 404 ; jeton d'un autre article, périmé ou d'un article supprimé = 404 ; `no-store`,
   `X-Robots-Tag: noindex` ; lire un aperçu n'écrit rien (ni `publie_le`, ni lien court).
5. **Fichiers** : faux JPG, SVG, PDF renommé, bombe de pixels, fichier trop lourd ; aucune position GPS, même en privé ;
   un refus ne laisse ni ligne ni objet S3.
6. **Liens morts** : supprimer une image employée (bloc, brouillon, version) est refusé ; supprimer un article qui a été
   publié est refusé ; restaurer une version dont l'image n'existe plus donne 422, pas 500.
7. **Dates** : `le` passé ou futur, sans fuseau = heure du Bénin ; un article paru ne se reprogramme pas.
8. **Création rejouée** : un `POST /articles` dont la réponse se perd peut laisser deux brouillons ; rien n'est écrasé,
   le doublon se supprime. Accepté, à dire au lot 11.

Aucune interface : ni e2e ni contrôle visuel (lot 12).

---

### Tâche 1 : bibliothèque des médias

**Fichiers :**
- Créer : `apps/api/apps/images/admin/{__init__,urls,views,serializers}.py`, `images/admin/tests/__init__.py`
- Modifier : fichiers générés
- Test : `images/admin/tests/test_api_medias.py`

**Interfaces :**
- Consomme : `VueAdmin`, `journal`, `ecriture`, `usages`, `supprimer`, modification du lot 3.
- Produit : `medias`, `medias/{id}` ; forme `Media` (`id`, image, descriptions, `credit`, `cree_le`) ;
  `images_de_bibliotheque()` (seule porte de lecture du lot, réemployée tâches 4 et 6).

- [ ] **Étape 1**, tests vus en échec :
  - `test_droits_par_role` (paramétré : anonyme, sans rôle, sans code, suspendu → 404 ; modérateur, organisateur → 403 ;
    rédacteur, super administrateur → 200)
  - `test_case_decochee_refuse_a_la_requete_suivante`
  - `test_une_photo_de_joueur_n_est_ni_listee_ni_lue` (404)
  - `test_recherche_par_description_et_cinquante_par_page`, requêtes en nombre constant
  - `test_anglais_manquant_signale_la_description`
  - `test_modification_journalisee_avec_avant_et_apres`, `test_version_perimee_409_sans_ecriture`
  - `test_fiche_dit_ou_l_image_sert` (photo et bloc d'article)
  - `test_supprimer_une_image_employee_422` (ligne et fichiers intacts), `test_supprimer_une_image_libre_204_au_journal`
- [ ] **Étapes 2, 3** : code, générés, commit `feat(api): ouvre la médiathèque au panel`.

### Tâche 2 : envoi d'un fichier

**Fichiers :** créer `images/admin/envoi.py`, modifier `images/admin/{views,serializers}.py`, générés ; test
`images/admin/tests/test_api_envoi.py`.

**Interfaces :**
- Consomme : `importer`, `ImageRefusee`, `POIDS_MAX`.
- Produit : `POST /medias` multipart ; `envoi.borner(request, maximum) -> EnvoiBorne` (attribut `depasse`), réemployable
  par les lots 7 et 8 (textes officiels : 20 Mo).

- [ ] **Étape 1**, tests vus en échec :
  - `test_jpg_png_webp_importes_201` ; `test_le_format_vient_du_contenu` (PNG nommé `.jpg` accepté)
  - `test_refus_422_et_rien_d_ecrit` (paramétré : texte nommé `.jpg`, SVG, PDF, GIF, image tronquée, plus de 40 Mpx)
  - `test_poids_max_exact_accepte_et_un_octet_de_plus_refuse` (`champs.fichier` dit « 10 Mo »)
  - `test_envoi_trop_lourd_anonyme_404`
  - `test_sans_droits_coches_422`, `test_sans_description_422`, `test_sans_fichier_422`
  - `test_original_sans_position_gps` (relu dans le stockage privé)
  - `test_organisateur_importe_mais_ne_liste_pas` (201 puis 403)
  - `test_envoi_sans_jeton_csrf_403`, `test_envoi_au_journal`
- [ ] **Étapes 2, 3** : code, générés, commit `feat(api): reçoit les images du panel en les bornant`.

### Tâche 3 : liste et fiche des articles

**Fichiers :** créer `apps/api/apps/actualites/admin/{__init__,urls,views,serializers}.py`, `admin/tests/__init__.py` ;
générés ; test `actualites/admin/tests/test_api_lecture.py`.

**Interfaces :**
- Consomme : lecture du contenu en cours, `lecture.CHAMPS_TRADUITS`, `tournois.Tournoi`.
- Produit : `GET articles`, `GET articles/{id}`, `articles/tournois` ; `fiche_article(article) -> FicheArticle`, rendue
  par toutes les écritures suivantes.

- [ ] **Étape 1**, tests vus en échec :
  - `test_droits_par_role` (même matrice qu'à la tâche 1, sur les trois routes)
  - `test_tous_les_etats_sont_listes` ; `test_filtre_par_etat` (`brouillon`, `programme`, `publie`, `retire` ; état
    inconnu ignoré) ; `test_recherche_dans_les_titres_sans_accent`
  - `test_ordre_derniere_modification_puis_identifiant` ; `test_cinquante_par_page` ; requêtes constantes
  - `test_anglais_manquant_par_champ` (un champ français vide ne manque pas)
  - `test_fiche_rend_bornes_et_images_des_blocs` (`bornes` lues dans `max_length` du modèle)
  - `test_auteur_et_date_de_derniere_modification` ; `test_article_inconnu_404`
- [ ] **Étapes 2, 3** : code, générés, commit `feat(api): liste et lit les articles pour le panel`.

### Tâche 4 : écriture, enregistrement automatique, conflit, suppression

**Fichiers :** modifier `actualites/admin/{views,serializers,urls}.py`, générés ; test
`actualites/admin/tests/test_api_ecriture.py`.

**Interfaces :**
- Consomme : `enregistrer_brouillon`, `DonneesArticle`, `ArticleRefuse`, `BlocRefuse`, `images_de_bibliotheque`.
- Produit : `POST articles`, `PATCH`/`DELETE articles/{id}` ; `BlocRefuse` → `champs["corps_fr.3"]` (langue et numéro).

- [ ] **Étape 1**, tests vus en échec :
  - `test_creer_un_brouillon_avec_chaque_bloc_201`
  - `test_brouillon_incomplet_accepte` ; `test_identifiant_inconnu_422` (tournoi, image)
  - `test_refus_422_par_champ` (paramétré : balise `script`, lien `javascript:`, champ de Word inconnu dans un bloc,
    titre de 121 caractères) ; rien n'est écrit
  - `test_une_photo_de_joueur_est_refusee_en_photo_et_en_bloc`
  - `test_dix_enregistrements_automatiques_identiques_aucune_version_aucun_journal`
  - `test_vingt_enregistrements_automatiques_modifies_ne_font_pas_vingt_versions`
  - `test_envoi_rejoue_avec_l_ancienne_version_rend_200`
  - `test_deux_redacteurs_le_second_recoit_409_avec_auteur_et_valeurs` (le texte du premier est intact)
  - `test_sans_if_match_rien_n_est_ecrit`
  - `test_article_publie_modifie_reste_identique_sur_le_site` (`GET /api/v1/actualites/<slug>` inchangé, `en_attente`)
  - `test_journal_note_le_corps_par_son_nombre_de_blocs` ; `test_refus_du_journal_annule_l_ecriture`
  - `test_supprimer_un_brouillon_204` ; `test_supprimer_un_article_publie_ou_retire_422`
- [ ] **Étapes 2, 3** : code, générés, commit `feat(api): enregistre les brouillons sans écraser`.

### Tâche 5 : publication, programmation, retrait

**Fichiers :** modifier `actualites/admin/{views,serializers,urls}.py`, générés ; test
`actualites/admin/tests/test_api_publication.py`.

**Interfaces :**
- Consomme : `services.{publier, programmer, retirer}`, application du brouillon en attente.
- Produit : `POST` (publie, ou programme si `le` est futur ; applique le brouillon en attente) et `DELETE` (retire)
  `articles/{id}/publication`.

- [ ] **Étape 1**, tests vus en échec :
  - `test_le_redacteur_publie` ; `test_moderateur_et_organisateur_403` (article inchangé)
  - `test_publier_rend_l_article_visible_et_lui_donne_un_lien`
  - `test_programmer_le_laisse_invisible` ; `test_date_sans_fuseau_lue_a_l_heure_du_benin`
  - `test_article_incomplet_422_par_champ` (rien n'est publié)
  - `test_reprogrammer_un_article_paru_422`
  - `test_publier_les_corrections_les_montre_et_garde_le_slug`
  - `test_retirer_repond_410_au_public` ; `test_retirer_un_brouillon_422`
  - `test_version_perimee_409` (publication et retrait) ; `test_publication_et_retrait_au_journal`
- [ ] **Étapes 2, 3** : code, générés, commit `feat(api): publie, programme et retire depuis le panel`.

### Tâche 6 : versions et restauration

**Fichiers :** modifier `actualites/admin/{views,serializers,urls}.py`, générés ; test
`actualites/admin/tests/test_api_versions.py`.

**Interfaces :** consomme `services.{versions, restaurer}` ; produit `GET …/versions` et `POST …/versions/{version}`.

- [ ] **Étape 1**, tests vus en échec :
  - `test_dix_versions_au_plus_la_plus_recente_d_abord`
  - `test_restaurer_rend_le_contenu_et_garde_l_etat_remplace_en_version`
  - `test_restaurer_un_article_publie_ne_change_pas_le_site`
  - `test_version_d_un_autre_article_404` ; `test_restaurer_avec_version_perimee_409`
  - `test_image_disparue_422` ; `test_restauration_au_journal` ; `test_droits_par_role`
- [ ] **Étapes 2, 3** : code, générés, commit `feat(api): restaure les versions d'un article`.

### Tâche 7 : aperçu par jeton

**Fichiers :** modifier `actualites/admin/{views,serializers,urls}.py`, générés ; test
`actualites/admin/tests/test_api_apercu.py`.

**Interfaces :**
- Consomme : `apercu.creer` et sa lecture ; `actualites.serializers.ArticleSerializer` (lecture seule).
- Produit, pour le lot 12 : `POST …/apercu` puis `GET articles/apercu/{jeton}?langue=`, appelé par le serveur de Next
  avec les cookies de l'administrateur. Contenu en cours (brouillon en attente compris). Un article jamais paru reçoit
  **en mémoire** `publie_le = maintenant` : le sérialiseur public échoue sur une date vide.

- [ ] **Étape 1**, tests vus en échec :
  - `test_apercu_d_un_brouillon_a_la_forme_publique` (mêmes clés que la route publique)
  - `test_apercu_identique_a_la_page_apres_publication` (hors `publie_le`, `lien`)
  - `test_apercu_en_anglais_et_repli_en_francais`
  - `test_apercu_des_corrections_non_publiees`
  - `test_jeton_sans_session_ou_sans_droit` (404, 403) ; `test_jeton_inconnu_ou_de_plus_d_une_heure_404`
  - `test_article_supprime_404` ; `test_langue_inconnue_400`
  - `test_no_store_et_noindex` ; `test_lire_un_apercu_n_ecrit_rien`
  - `test_brouillon_toujours_404_sur_la_route_publique`
- [ ] **Étapes 2, 3** : code, générés, commit `feat(api): montre un brouillon en aperçu pendant une heure`.

### Tâche 8 : vérification du lot

**Fichiers :** aucun nouveau (corrections seulement).

- [ ] `make lint`, `make typecheck` verts.
- [ ] `make test-cible T="apps/api/apps/actualites apps/api/apps/images apps/api/apps/administration"` : les tests
  publics et le test des permissions déclarées restent verts.
- [ ] `make coverage-diff BASE=feature/administration` : 100 % du code modifié.
- [ ] `make check-generated` ; `make migrations-check` (aucune migration).
- [ ] Critères du § 14 couverts, côté API : droits par rôle ; article complet de l'écriture au retrait ; collages et faux
  fichiers refusés ; deux auteurs sans écrasement ; aucun contenu qui demande une commande.
- [ ] Périmètre :
  `make devteam-perimetre LOT=6-api-articles PLAN=docs/superpowers/plans/administration/6-api-articles.md BASE=origin/feature/administration` ;
  attendu « Périmètre OK ».
- [ ] Rapport final.
