# Pages de la fédération, textes officiels et textes légaux, API du panel — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : sous `/api/v1/admin`, lire et écrire tout ce que montrent les pages de la fédération (dates clés, bureau,
commissions, ligues, mandat, questions fréquentes), les textes officiels et les textes légaux. Les coordonnées ne sont
pas de ce lot : elles s'écrivent dans `/parametres/identite` (lots 2, 5, 15).

**Architecture** : trois sous-paquets `admin/` (federation, textes, legal). Les vues héritent de `VueAdmin`, appellent les
services des domaines et ne recopient aucune règle ; contrôle de version, journal et refus viennent du lot 1. Aucune
migration, aucune page, aucune dépendance, aucun réglage.

**Stack** : Django 6.1, DRF, drf-spectacular, PostgreSQL 18, pytest.

**Spec** : `docs/superpowers/specs/2026-12-28-6a-administration-socle-contenus.md` (§ 6 à 8, 10, 11, et § 17
« Organisation du travail » ; elle fait autorité). Aussi 2b § 6, 7 et 2c. Plan de la mission `administration`, lot
`7-api-pages` sur 18.

Critères du § 14 couverts côté API : droits par rôle sur ces routes ; « faux PDF refusé par l'API » ; « deux auteurs :
rien d'écrasé » ; « chaque contenu des specs 2a à 3a se crée et se modifie sans `make demo` » (pour ces contenus) ; 100 %
du code modifié couvert.

## Exécution

- **Mission** : `administration` · **Issue** : à compléter au lancement
- **Branche** : `feature/administration-7-api-pages` · **Base** : `feature/administration` · **Profil** : complet
- **Dépendances** (à fusionner avant) : `6-api-articles`, `19-contenus-federation`.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne, Conventional
  Commits en français, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon, aucun commit
  sans demande explicite. Jamais de commit sur `develop`, `main` ou `feature/administration`, jamais de `--force`, jamais
  de `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Une fiche par élément : dates clés, membres, commissions, questions · `feature/administration-7-api-pages`
- [ ] **Tâche 2** Mandat, ligues, index des pages
- [ ] **Tâche 3** Textes officiels : dépôt, remplacement, publication, retrait
- [ ] **Tâche 4** Ordre, à part
- [ ] **Tâche 5** Textes légaux : brouillon, lecture pour comparaison, publication
- [ ] **Tâche 6** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours
de tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la prochaine
étape.

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Services de `legal` (lot 19) : `brouillon`, `numero_suivant`, `enregistrer_brouillon`, `publier_depuis_le_panel`. `textes.services` : `supprimer`, `supprimable`.
- Coordonnées, réseaux et destinataires : section `identite` des paramètres seule (lots 2, 5 et 15).
- Versions légales : celles du dépôt restent en 0.x, celles du panel commencent à 1.0. Une migration du dépôt n'écrit rien si une version égale ou supérieure existe.
- Médiathèque : un rédacteur ne voit et n'emploie que les images `mediatheque`, ou la valeur déjà en place ; jamais une photo de joueur.
- Version d'une fiche : empreinte de ses valeurs (`version_de`, lot 1). Chaque vue fournit `valeurs(objet)`. Écriture sans `If-Match` : 428. 409 : `actuel` est la fiche entière, avec sa `version`.

## Fichiers du lot (exclusifs)

Règle commune des nouveaux composants : sans objet (aucun composant).

- `apps/api/apps/federation/admin/**` [nouveau]
- `apps/api/apps/textes/admin/**` [nouveau]
- `apps/api/apps/legal/admin/**` [nouveau]
- `apps/api/openapi.yaml` (généré : `make generate`)
- `apps/web/src/api/schema.d.ts` (généré : `make generate`)
- `docs/superpowers/plans/administration/7-api-pages.md` (ce plan : Avancement)

## Fichiers en lecture seule

- `apps/api/apps/{federation,textes,legal}/**` hors `admin/` (services, modèles, routes publiques, tests existants)
- `apps/api/apps/{administration,contact,images,actualites,comptes,noyau}/**`, `apps/api/config/**`
- `apps/web/**` hors `schema.d.ts`, `docker/**`, `compose*.yml`, `make/**`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## À vérifier au lancement

Lire le code et les « Arbitrages reçus » des lots 1, 2, 3, 6 et 19 : leurs noms l'emportent. Un service absent : le
signaler, **ne pas écrire la règle dans une vue**.

- Lot 1 : `VueAdmin` (`permission`, `valeurs(objet)`, CSRF et `no-store`) ; montage de `apps.<domaine>.admin.urls` sous
  `/api/v1/admin/` ; `Permission.CONTENUS` et `.PARAMETRES`.
- Lot 1, `ecriture` : `version_de`, `enregistrer(vue, objet, version, ecrire)`, `creer(vue, ecrire)`, `Conflit`, 428 sans
  `If-Match` ; **forme de l'appel pour une liste** (empreinte de l'ordre) et pour une fiche unique pas encore créée.
- Lot 1 : `journal.{inscrire,modifie}` ; sérialiseurs communs `FicheAdmin` et `ListeAdmin`, 422 `{ champs }`, fabriques
  d'un administrateur à session validée, tests génériques des permissions et du journal.
- Lot 19, federation : `supprimer_date_cle`, `supprimer_membre`, `supprimer_commission`, `retirer_ligue` ; effacement de la
  photo retirée ou remplacée.
- Lot 2, contact : `supprimer_question`, qui refuse une question publiée.
- Lot 19, textes : `supprimer(document)` qui refuse un document déjà publié, et la lecture « jamais publié ».
- Lot 19, legal : brouillon unique par document et sa lecture (supposée `brouillon(cle)`).
- Lot 6 : `envoi.borner(request, maximum) -> EnvoiBorne` (`depasse`) et la règle « image de la médiathèque ».
- `comptes.services.cgu_a_accepter` ; `GET /compte/session` (`cgu_a_accepter`, `confidentialite_a_annoncer`).

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM ; données par les services ou les
  fabriques existantes. Ne jamais modifier le code de production pour faire passer un test (le signaler). 100 % du code
  modifié couvert. Ni `retry` ni attente fixe. Commandes par `make` (et `git`).
- `permission` : `CONTENUS` pour `/pages/**` et `/documents/**` ; `PARAMETRES` pour `/textes-legaux/**`. Non connecté,
  sans rôle, sans code ou suspendu : 404 ; rôle insuffisant : 403.
- Toute écriture est atomique avec son entrée de journal ; `If-Match` sur toute écriture d'une fiche existante,
  retrait et suppression compris ; une création n'en porte pas.
- Toute fiche (`FicheAdmin`) porte `supprimable: boolean` ; le `DELETE` d'une fiche non supprimable : 422.
- 409 `{ actuel, auteur, le }` ; 422 `{ champs }` : « champ : raison » donne `champs[champ]` ; un refus sans champ va
  sous `global`, message entier. Rien n'est écrit sur un refus, ni en base ni au stockage.
- `PUT` remplace la fiche entière : **tous** les champs sont requis (un champ omis serait vidé).
- `bornes` se lit du modèle (`_meta.get_field(...).max_length`) ou des constantes du service, jamais recopiées.
- Composants OpenAPI préfixés `Admin` (`Membre`, `Commission`, `Ligue`, `Mandat`, `DateCle`, `Textes` sont pris) ;
  énumérations en ligne, comme dans `textes/serializers.py`.
- Tout commit qui change l'API lance `make generate` et commite les deux fichiers générés.
- **Versions légales du panel : à partir de 1.0** (les 0.x restent aux fichiers de `legal/redaction`). Aucun numéro
  réellement publié par le projet n'est écrit dans les tests.

## Points de revue

1. **CGU** : publier redemande l'acceptation à tous les comptes, même pour une coquille ; enregistrer un brouillon ne
   change rien ; l'avertissement est à l'écran (lot 13).
2. **Ancienne adresse** d'un PDF remplacé, renommé ou retiré : absente du stockage public et des réponses publiques ; un
   changement d'ordre n'en change aucune. Original d'un brouillon : jamais dans le stockage public.
3. **Ordre** : liste entière ou rien ; un élément ajouté entre-temps rend l'empreinte périmée.
4. **Anglais** : un texte légal est complet ou absent en anglais ; `anglais_manquant` suit la règle de `langue_servie`.
5. **Photo** : un `image_id` qui n'est pas de la médiathèque (photo d'un joueur, peut-être mineur) est refusé.
6. **Concurrence** : deux écritures sur la même version donnent un 409 ; deux créations du mandat, d'une ligue ou du
   brouillon légal n'en font qu'une.
7. **Version publiée** : aucune route ne la modifie ni ne la supprime.
8. Droits : le Rédacteur n'atteint aucun texte légal ; Modérateur et Organisateur n'atteignent rien de ce lot.
9. Schéma public inchangé : les tests `test_schema.py` existants passent sans retouche.

Aucune interface : ni e2e nouveau ni contrôle visuel (375, 768, 1024, 1440, 1920 px : sans objet, au lot 13).

---

### Tâche 1 : une fiche par élément

**Fichiers :**
- Créer : `federation/admin/{__init__,urls,views,serializers}.py`
- Test : `federation/admin/tests/test_api_elements.py`

**Interfaces :**
- Consomme : `VueAdmin`, `ecriture` ; `federation.services.{DonneesDateCle,DonneesMembre,DonneesCommission}`, leurs
  `enregistrer_*` et `supprimer_*` ; `contact.services.{enregistrer_question,supprimer_question,ContactRefuse}` ;
  `ImageSerializer`.
- Produit :
  - `GET, POST /pages/{dates-cles,membres,commissions,questions}` et `GET, PUT, DELETE …/{id}`, un schéma par ressource.
  - Liste : `?q=&page=`, lignes avec `id` et `anglais_manquant`. Fiche : `FicheAdmin<T>` et `supprimable`.
  - Valeurs : champs des `Donnees*` sans `ordre` (une création se place à la fin) ; `mois` en `AAAA-MM` ; membre :
    `image_id: number | null`, `image` en lecture ; question : avec `publiee`.
  - `DELETE` : 204. Dates clés, membres, commissions : retrait du site, `supprimable` vrai. Question publiée :
    `supprimable` faux, 422 ; elle se dépublie d'abord.

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - `test_creer_un_membre_le_montre_au_public` : `GET /api/v1/federation/bureau?langue=en` sert l'anglais saisi ; sans
    `presentation_en`, `langue == "fr"` et `anglais_manquant == ["presentation_en"]`.
  - `test_bornes_sont_celles_du_modele` ; `test_au_dela_de_la_borne_422` (par champ, rien écrit).
  - `test_version_perimee_409` (`PUT` et `DELETE` ; `actuel`, `auteur`, `le`) ; `test_sans_if_match_428`.
  - `test_retirer` : absent du site ; puis 404. `test_question_publiee_ne_se_supprime_pas` ;
    `test_question_depubliee_se_supprime`.
  - `test_photo_hors_mediatheque_422` ; `test_photo_deja_en_place_acceptee`.
  - `test_droits` (super-admin, rédacteur passent ; modérateur, organisateur 403 ; anonyme, sans rôle 404) ;
    `test_sans_jeton_csrf_403` ; `test_jamais_en_cache` ; `test_chaque_ecriture_a_son_journal`.
- [ ] **Étape 2** : implémenter une base commune aux quatre ressources.
- [ ] **Étape 3** : `make generate` ; tout vert ; cocher l'Avancement ; commit d'une ligne.

---

### Tâche 2 : mandat, ligues, index

**Fichiers :**
- Modifier : `federation/admin/{urls,views,serializers}.py`
- Test : `federation/admin/tests/test_api_uniques.py`

**Interfaces :**
- Consomme : la base de la tâche 1 ; `enregistrer_mandat`, `enregistrer_ligue`, `retirer_ligue`.
- Produit :
  - `GET, PUT /pages/mandat` ; `supprimable` faux. Absent : `valeurs` vides et une version.
  - `GET /pages/ligues` (les douze départements, `etat: ""` sans ligue) ; `GET, PUT /pages/ligues/{departement}` ;
    `PUT` avec `etat: ""` retire la ligue (`supprimable` : une ligue existe). Aucun département créé ni renommé.
  - `GET /pages` : `{ pages: [{ cle, total, anglais_manquant: number }] }` pour `dates-cles`, `membres`, `commissions`,
    `ligues`, `mandat`, `questions`.

- [ ] **Étape 1** : écrire les tests.
  - `test_mandat_cree_puis_modifie` ; `test_fin_avant_debut_422` ; `test_creation_concurrente_un_seul_mandat`.
  - `test_les_douze_departements` ; `test_departement_inconnu_404` ; `test_responsable_sans_role_422` ;
    `test_retirer_une_ligue` (la page publique ne la montre plus).
  - `test_index_compte_l_anglais_manquant` ; `test_aucune_route_coordonnees` (404).
  - droits, journal, 409 et CSRF paramétrés sur les nouvelles routes.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make generate` ; tout vert ; cocher ; commit.

---

### Tâche 3 : textes officiels

**Fichiers :**
- Créer : `textes/admin/{__init__,urls,views,serializers}.py`
- Test : `textes/admin/tests/test_api_documents.py`

**Interfaces :**
- Consomme : `textes.services.{DonneesDocument,enregistrer_document,publier,retirer,supprimer}`, `DocumentRefuse`,
  `fichiers.TAILLE_MAX`, `envoi.borner`.
- Produit :
  - `GET /documents?q=&etat=brouillon|publie&famille=&page=` (`anglais_manquant` par ligne) ; `POST /documents`
    (multipart, `fichier` requis, brouillon) ; `GET, PUT, DELETE /documents/{id}` (`PUT` multipart, `fichier`
    facultatif = remplacement) ; `POST, DELETE /documents/{id}/publication`.
  - `GET /documents/{id}/fichier` : l'original privé, en pièce jointe, `no-store`.
  - Valeurs : champs de `DonneesDocument` sans `ordre` ; en lecture `publie, adresse, format, taille` ; `supprimable` :
    jamais publié. `bornes` : `titre_fr, titre_en, version`, `fichier` (octets).

- [ ] **Étape 1** : écrire les tests.
  - `test_deposer_reste_invisible_du_public` (aucune copie publique).
  - `test_faux_pdf_422`, `test_classeur_a_macros_422`, `test_au_dela_de_20_mo_refuse` (rien en base ni au stockage).
  - `test_publier_puis_lire_sur_le_site` (liste publique fr et en).
  - `test_remplacer_le_pdf_change_l_adresse_et_coupe_l_ancienne` (`django_capture_on_commit_callbacks(execute=True)` ;
    ancienne clé absente de `StockageTextes`, nouvelle présente, liste publique à jour).
  - `test_renommer_un_publie_change_l_adresse` ; `test_retirer_coupe_l_adresse`.
  - `test_supprimable_seulement_jamais_publie` (retiré compris : 422) ; `test_original_reserve_au_panel`.
  - `test_remplacement_sur_version_perimee_409_ne_touche_pas_au_stockage`.
  - droits, CSRF, journal (format et taille, jamais le contenu).
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make generate` ; tout vert ; cocher ; commit.

---

### Tâche 4 : ordre, à part

**Fichiers :**
- Créer : `federation/admin/ordre.py`
- Modifier : `{federation,textes}/admin/{urls,views,serializers}.py`
- Test : `federation/admin/tests/test_api_ordre.py`, `textes/admin/tests/test_api_ordre.py`

**Interfaces :**
- Consomme : `ecriture` (cas d'une liste), `enregistrer_{membre,commission,question,document}`.
- Produit (convention reprise par le lot 8) :
  - `PUT /pages/{membres,commissions,questions}/ordre` et `PUT /documents/ordre` : `{ ids: number[] }`, la liste
    **entière** ; documents : avec `?famille=` (brouillons compris).
  - La liste rend `version_ordre` (empreinte des identifiants dans l'ordre servi) et toutes ses lignes, en une page,
    sans recherche ; documents : quand `famille` est seule donnée. Elle est passée en `If-Match`.
  - Lignes verrouillées, réécrites par le service du domaine (`ordre` = rang), une transaction, une entrée de journal
    « ordonner ».
- Les dates clés (par mois) et les ligues (par département) ne s'ordonnent pas.

- [ ] **Étape 1** : écrire les tests.
  - `test_l_ordre_est_enregistre_et_servi_au_public` (paramétré sur les quatre).
  - `test_ids_incomplets_en_double_ou_etrangers_422` (rien écrit) ; `test_document_d_une_autre_famille_422`.
  - `test_version_ordre_perimee_409` (réordonné, ou élément ajouté entre-temps) ; `test_sans_if_match_428`.
  - `test_ordonner_les_documents_garde_leurs_adresses` ; droits, CSRF, journal.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make generate` ; tout vert ; cocher ; commit.

---

### Tâche 5 : textes légaux

**Fichiers :**
- Créer : `legal/admin/{__init__,urls,views,serializers}.py`
- Test : `legal/admin/tests/test_api_textes_legaux.py`

**Interfaces :**
- Consomme : `legal.services.{DonneesVersion,enregistrer_version,supprimer,publier,VersionRefusee}` et ses constantes,
  `legal.lecture.derniere_publiee`, le brouillon du lot 19, `CorpsLegalField`.
- Produit (`VersionLegaleAdmin` = champs de `DonneesVersion` sans `document`, les deux langues) :
  - `GET /textes-legaux` : les quatre clés, `{ cle, publiee: { numero, mis_a_jour_le } | null, brouillon: boolean,
    anglais_manquant, effet: 'acceptation' | 'annonce' | 'aucun' }` ; `cgu` → acceptation, `confidentialite` → annonce.
  - `GET /textes-legaux/{cle}` : la version publiée entière (comparaison faite par l'écran).
  - `GET, PUT, DELETE /textes-legaux/{cle}/brouillon` : `FicheAdmin<VersionLegaleAdmin> & { existe, supprimable }`.
    Sans brouillon, `GET` propose une copie de la version publiée : numéro mineur suivant, **1.0 au moins**, date du jour ;
    `PUT` le crée (sans `If-Match`).
  - `POST /textes-legaux/{cle}/publication` avec `If-Match` du brouillon ; sans brouillon : 404.
  - `numero` au majeur 0 : 422 `champs.numero`. `bornes` : `introduction_fr, introduction_en, titre, cle, articles`.
    Clé inconnue : 404. Un refus nomme l'article et la langue.

- [ ] **Étape 1** : écrire les tests.
  - `test_brouillon_invisible_du_public` ; `test_copie_proposee_numerotee_1_0_au_moins` ; `test_numero_0_x_422`.
  - `test_publier_les_cgu_redemande_l_acceptation` : compte ayant accepté ; après le brouillon,
    `cgu_a_accepter` faux ; après publication, vrai.
  - `test_publier_la_confidentialite_annonce_sans_redemander` ; `test_publier_les_mentions_ne_demande_rien`.
  - `test_bloc_autre_que_paragraphe_ou_liste_422` ; `test_balise_et_lien_javascript_422` (rien écrit).
  - `test_anglais_incomplet_422` ; sans anglais : publié, `?langue=en` sert le français, `anglais_manquant` rempli.
  - `test_numero_pas_superieur_ou_date_future_422`.
  - `test_publication_sur_version_perimee_409` ; `test_deux_creations_un_seul_brouillon`.
  - `test_aucune_route_ne_modifie_une_version_publiee` ; `test_supprimer_le_brouillon`.
  - droits (rédacteur, modérateur, organisateur : 403) ; CSRF ; journal de chaque écriture.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make generate` ; tout vert ; cocher ; commit.

---

### Tâche 6 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/api/apps/federation apps/api/apps/textes apps/api/apps/legal apps/api/apps/administration"`.
- [ ] `make coverage-diff BASE=feature/administration` : 100 % du code modifié.
- [ ] `make check-generated` et `make migrations-check` (aucune migration attendue).
- [ ] `make e2e-fixtures` puis `make e2e`, avec le jeton e2e du superviseur : les pages publiques sont inchangées.
- [ ] Périmètre : `make devteam-perimetre LOT=7-api-pages PLAN=docs/superpowers/plans/administration/7-api-pages.md
  BASE=origin/feature/administration` ; attendu : « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
