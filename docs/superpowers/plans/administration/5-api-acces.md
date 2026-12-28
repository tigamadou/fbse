# Administration, API de l'accès et des paramètres — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : l'API du panel sert l'entrée et le code, « moi », les administrateurs, les invitations, la commission,
les rôles, les paramètres, l'essai SMTP, l'accès pilote et « Vider le cache ».

**Architecture** : vues minces dans `apps/{administration,parametres}/{serializers,views,urls}.py`, au-dessus des
services des lots 1 et 2. Les droits, la session du panel, le journal et le conflit d'écriture viennent du lot 1 ; les
règles des réglages viennent du lot 2. Aucun modèle, aucune migration, aucune page.

**Spec** : `docs/superpowers/specs/2026-12-28-6a-administration-socle-contenus.md` (§ 5, 6, 9, 10, 11, 14, 17 ; elle
fait autorité). Mission `administration`, lot `5-api-acces` sur 18.

Critères du § 14 couverts côté API : « Accès » 1, 3 et 4 pour les routes du lot ; essai SMTP aux trois messages et mot
de passe absent des réponses et des journaux.

## Exécution

- **Mission** : `administration` · **Issue** : à compléter au lancement
- **Branche** : `feature/administration-5-api-acces` · **Base** : `feature/administration` · **Profil** : complet
- **Dépendances** (à fusionner avant) : `2-parametres`.
- `make` se lance dans le worktree du lot. Un commit par tâche sur sa branche, une ligne, Conventional Commits en
  français, sans numéro d'issue ni trailer, **jamais de mention de co-auteur IA**. Jamais sur `develop`, `main` ou
  `feature/administration` ; ni `--force` ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Entrée, code, liens et « moi » · `feature/administration-5-api-acces`
- [ ] **Tâche 2** Administrateurs, invitations et commission
- [ ] **Tâche 3** Rôles et permissions
- [ ] **Tâche 4** Paramètres : sections, logo, aperçu du barème
- [ ] **Tâche 5** SMTP, essai, accès pilote et cache
- [ ] **Tâche 6** Droits de toutes les routes et schéma
- [ ] **Tâche 7** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher **après tests verts** ; interruption : noter l'étape et la suite.

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- `POST /entree/lien { jeton, nom?, mot_de_passe? }` ; `nom` demandé à l'acceptation d'une invitation (`RoleAdmin.nom`).
- `PATCH /administrateurs/{id}` accepte `suspendu`.
- Accès pilote : l'API rend `{ jeton }` ; l'écran montre `<site>/pilote/<jeton>`. `{ lien }` n'existe pas.
- Mot de passe redemandé : champ `mot_de_passe_actuel` dans l'écriture, partout. Aucune route de reconfirmation.
- Version d'une fiche : empreinte de ses valeurs (`version_de`, lot 1). Chaque vue fournit `valeurs(objet)`. Écriture sans `If-Match` : 428. 409 : `actuel` est la fiche entière, avec sa `version`.
- `Moi.permissions` : `string[]`, sans énumération au schéma. L'essai SMTP rend aussi `sans-reponse`.

## Fichiers du lot (exclusifs)

- `apps/api/apps/administration/serializers.py`
- `apps/api/apps/administration/views.py`
- `apps/api/apps/administration/urls.py`
- `apps/api/apps/administration/tests/test_api*.py`
- `apps/api/apps/parametres/serializers.py`
- `apps/api/apps/parametres/views.py`
- `apps/api/apps/parametres/urls.py`
- `apps/api/apps/parametres/tests/test_api*.py`
- `apps/api/openapi.yaml` (généré : `make generate`)
- `apps/web/src/api/schema.d.ts` (généré : `make generate`)
- `docs/superpowers/plans/administration/5-api-acces.md` (ce plan : Avancement)

## Fichiers en lecture seule

Le reste du dépôt, dont les modèles, services, droits, journal, écriture et `routes.py` de `administration` et
`parametres`. Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## À vérifier au lancement

Lots 1 et 2 : leurs noms et arbitrages l'emportent. Fonction **absente** : arrêter la tâche, ne pas la réécrire dans une vue.

- Lot 1 : `administration.droits.{Permission, autorise, commission}` ; avec une séquence, `VueAdmin.permission` vaut
  « au moins une ».
- Lot 1 : `administration.routes.VueAdmin` : 404 ou 403, `no-store`, CSRF, forme du 422 et du 409.
- Lot 1 : une base déclarée pour les routes « rôle sans code » (entrée) et pour les routes anonymes (liens), admises
  par le test « toute route admin déclare son droit ».
- Lot 1 : comment les routes sont montées sous `/api/v1/admin`. À défaut : `urls.py` de l'app, chemins préfixés
  `admin/`, découverts par `config/urls.py`.
- Lot 1 : envoi et vérification du code (refus « trop tôt », nombre d'essais), lecture « code validé pour cette
  session ».
- Lot 1 : lecture et consommation d'une invitation, du lien du premier administrateur et du lien de secours (ce que la
  consommation ouvre : session, mot de passe).
- Lot 1 : services inviter, renvoyer et annuler une invitation, changer un rôle, retirer un accès, nommer ou retirer à
  la commission, lire et écrire la matrice des rôles ; leurs refus (soi-même, dernier super administrateur).
- Lot 1 : `administration.journal.inscrire` (objet à employer pour une action sans ligne : essai, cache) ;
  `CHAMPS_SECRETS` contient `mot_de_passe`, `mot_de_passe_actuel`, `jeton`, `code`.
- Lot 1 : `administration.ecriture.{enregistrer, Conflit}` : calcul de `version` (objet, matrice, administrateur),
  sérialisation de `actuel`, conduite sans `If-Match`.
- Lot 1 : le test « route qui écrit sans journal » admet un `POST` de lecture (aperçu) ; fabriques d'administrateurs
  par rôle et d'une session à code validé.
- Lot 2 : `parametres.lecture.{lire, Parametres}`, noms des sections et de leurs champs, modèle porteur de la version.
- Lot 2 : `parametres.services.{modifier, essayer_smtp, apercu_bareme}`, formes de `Resultat` et `Mouvement`, erreurs
  de saisie ; `essayer_smtp` rend-il son résultat dans la requête ?
- Lot 2 : création et révocation de l'accès pilote ; vidage du cache des réglages ; champ du logo.
- Comptes : `comptes.views.reconfirmer(request, mot_de_passe)` (ou aide du lot 1) ;
  `noyau.limites.prendre(famille, cles, duree)` ; `images.services.{preparer, enregistrer_image, effacer_image}`.

## Décisions

**Routes** (préfixe `/api/v1/admin` ; le droit est déclaré sur la vue) :

| Route | Méthodes | Droit |
|---|---|---|
| `/entree` | GET | rôle, sans code |
| `/entree/code`, `/entree/verification` | POST | rôle, sans code |
| `/entree/lien/lecture`, `/entree/lien` | POST | anonyme, jeton |
| `/moi` | GET | tout rôle (`list(Permission)`) |
| `/administrateurs` | GET, POST (invite) | `ADMINISTRATEURS` |
| `/administrateurs/{id}` | GET, PATCH, DELETE | `ADMINISTRATEURS` |
| `/invitations/{id}`, `/invitations/{id}/renvoi` | DELETE ; POST | `ADMINISTRATEURS` |
| `/roles` | GET, PUT | `ADMINISTRATEURS` |
| `/parametres/{section}` | GET, PUT | `PARAMETRES` |
| `/parametres/identite/logo` | POST, DELETE | `PARAMETRES` |
| `/parametres/competitions/apercu` | POST | `PARAMETRES` |
| `/parametres/courriel/essai` | POST | `PARAMETRES` |
| `/parametres/maintenance/pilote` | POST, DELETE | `PARAMETRES` |
| `/cache` | DELETE | `PARAMETRES` |

`GET /entree`, `entree/lien*`, `invitations`, `logo`, `apercu` et `pilote` manquent au contrat du § 17 ; les § 5 et 9
les exigent.

**Entrée sans oracle** : aucune route ne prend une adresse e-mail pour dire si elle a un rôle. La connexion reste
`/compte/connexion`, identique pour tous ; `/entree*` ne parle que du compte connecté (sans rôle : 404, comme sans
connexion). Jeton inconnu, expiré ou employé : même 404. Un jeton voyage dans un corps `POST`, jamais dans une adresse
d'API ; aucun `GET` ne le consomme.

**404 contre 403** : non connecté, sans rôle, sans code, suspendu : 404 au corps identique ; rôle insuffisant : 403
sans détail ; identifiant ou section inconnus : 404, **après** le contrôle du droit.

**Écritures** : CSRF partout, anonymes comprises ; `If-Match` sur tout `PATCH` et `PUT` et sur les `DELETE`
d'un administrateur ; absent : 428 ; périmé : 409 `{ actuel, auteur, le }`. Corps JSON objet borné à 40 000 octets
(modèle `comptes`), 422 `{ champs }` sans jamais recopier une valeur reçue.

**Mot de passe redemandé** (§ 5) : champ `mot_de_passe_actuel` sur toute écriture des administrateurs, invitations, rôles,
section `courriel` et essai ; compte sans mot de passe : connexion de moins de 10 minutes.

**Réservé au rôle super administrateur**, même si la case `ADMINISTRATEURS` est donnée à un autre rôle : donner ce rôle,
modifier ou retirer un super administrateur, changer la commission, modifier la matrice des rôles. Sinon 403.

**Secrets** : `mot_de_passe` (SMTP) est en écriture seule ; lecture : `mot_de_passe_defini`. Vide ou absent : conservé ;
`effacer_mot_de_passe` l'efface. Si serveur, port, chiffrement ou identifiant changent (écriture ou essai), il doit être
ressaisi (422 `mot_de_passe: ["obligatoire"]`) : le mot de passe enregistré n'est jamais présenté à un autre serveur. Le
lien pilote n'est rendu qu'à sa création.

**Limites** (`noyau.limites.prendre`, fenêtre d'une heure, 429 sans corps) :

| Famille | Clés et limites |
|---|---|
| `admin-code` | 10 par IP en plus du renvoi limité du lot 1 |
| `admin-verification` | 30 par IP (les 5 essais par code sont au lot 1) |
| `admin-lien` | 30 par IP |
| `admin-invitation` (invitation et renvoi) | 20 par compte, 3 par adresse visée |
| `admin-essai-smtp` | 5 par compte, 3 par destinataire, 10 par IP |

**Schéma public** : `openapi.yaml` et `schema.d.ts` sont lisibles de tous ; aucune route ne sert le schéma et
`schema.d.ts` n'est que des types (aucun JavaScript public en plus). Ni exemple, ni valeur, ni adresse réelle ; le mot
« mineur » n'apparaît nulle part (`permissions` et les clés de la matrice sont des chaînes libres, sans énumération) ;
composants préfixés `Admin`.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM ; services et fabriques des lots 1 et 2 ;
  Redis réel. Ne jamais modifier le code de production pour faire passer un test. 100 % du code modifié couvert. Ni
  `retry` ni attente fixe. `make` seulement.
- `filterwarnings = error`, `mypy` strict, `ruff` avec les règles `S`. Adresses de test en `.example`.
- Toute écriture est journalisée, dans la même transaction (service du lot 1 ou `inscrire` : le vérifier, jamais deux
  entrées).
- Aucune dépendance, réglage ni migration. Tout commit qui change l'API lance `make generate` et commite les
  deux fichiers générés.
- Aucune interface : e2e et contrôle visuel à 375, 768, 1024, 1440, 1920 px aux lots 10, 15 et 18.

## Points de revue

1. **Élévation** : se nommer à la commission, se donner le rôle super administrateur, se retirer, retirer le dernier.
2. **Secrets** : absents des réponses, du `actuel` d'un 409, des 422, du journal, des logs et du schéma.
3. **SMTP** : l'essai ouvre une connexion vers l'hôte saisi ; limité, réponse réduite à trois codes (aucun texte du
   serveur distant), mot de passe enregistré jamais envoyé ailleurs ; pas de transaction ouverte pendant le réseau.
4. **Signalements** : aucun destinataire `signalement` proposé ni accepté dans la section `identite`.
5. **Concurrence** : section jamais enregistrée (version stable des valeurs par défaut, deux premières écritures : une
   seule passe) ; deux super administrateurs se retirant l'un l'autre (verrou du service).
6. **Cache** : jamais `cache.clear()`, qui remettrait à zéro les limites d'essais.
7. Droit relu en base à chaque requête ; `no-store` sur toute réponse, refus compris.

---

### Tâche 1 : entrée, code, liens et « moi »

**Fichiers :** modifier ou créer `administration/{serializers,views,urls}.py`, fichiers générés
- Test : `administration/tests/test_api_entree.py`, `test_api_outils.py` (aides partagées)

**Interfaces :**
- Consomme : bases de vues, code, liens et droits du lot 1.
- Produit :
  - `GET /entree` : `{ etat: 'code-requis' | 'ouverte' }`, pose le cookie CSRF.
  - `POST /entree/code` : 202 `{}` ; renvoi trop tôt : 429. `POST /entree/verification { code }` : 204 ; sinon 422
    `code: ["invalide"]` (faux, périmé, employé, essais épuisés).
  - `POST /entree/lien/lecture { jeton }` : `{ genre: 'invitation' | 'premier' | 'secours'; courriel; role;
    mot_de_passe_requis: bool }`. `POST /entree/lien { jeton, mot_de_passe? }` : 204 ; mot de passe refusé : 422, lien
    non consommé.
  - `GET /moi` : `Moi` du § 17, à l'identique.

- [ ] Tests : `test_anonyme_et_sans_role_meme_404` (paramétré sur les trois routes d'entrée) ;
  `test_suspendu_404` ; `test_sans_code_moi_404_puis_200_apres_verification` ;
  `test_le_code_part_au_seul_compte_connecte` (`mail.outbox`, corps de requête ignoré) ;
  `test_code_faux_perime_employe_ou_sixieme_essai_refuse` ; `test_renvoi_trop_tot_429` ;
  `test_google_ne_dispense_pas_du_code` (session ouverte sans mot de passe) ;
  `test_lien_inconnu_expire_ou_employe_meme_404` ; `test_lien_de_secours_une_seule_fois_et_journalise` ;
  `test_get_sur_un_lien_ne_consomme_rien` ; `test_sans_jeton_csrf_403` (`enforce_csrf_checks=True`) ;
  `test_limite_des_liens_429` ; `test_moi_cinq_champs_et_permissions_par_role`.
- [ ] Code, `make generate`, vert ; commit `feat(api): ouvre l'entrée du panel`.

### Tâche 2 : administrateurs, invitations et commission

**Fichiers :** `administration/{serializers,views,urls}.py`, fichiers générés
- Test : `administration/tests/test_api_administrateurs.py`

**Interfaces :**
- Produit :
  - `GET /administrateurs?q=&etat=&page=` : `ListeAdmin<{ id; nom; courriel; role; commission; etat: 'actif' |
    'suspendu'; derniere_connexion }>` (50 par page) et `invitations: { id; courriel; role; expire_le }[]`.
  - `POST /administrateurs { courriel, role, mot_de_passe_actuel }` : 201 ; refus du service : 422.
  - `GET /administrateurs/{id}` : `FicheAdmin<{ courriel; nom; role; commission }>`.
  - `PATCH { role?, commission?, mot_de_passe_actuel }` : 200 ; `DELETE { mot_de_passe_actuel }` : 204.
  - `DELETE /invitations/{id}`, `POST /invitations/{id}/renvoi` : 204.
  - `reconfirmer_ou_422(request, mot_de_passe_actuel)`, réemployée par les tâches 3 et 5.

- [ ] Tests : `test_liste_administrateurs_et_invitations_en_attente` (aucun compte sans rôle) ;
  `test_inviter_envoie_un_courriel_et_journalise` ; `test_inviter_adresse_avec_ou_sans_compte_meme_reponse` ;
  `test_sans_mot_de_passe_422_rien_ecrit` (paramétré) ; `test_nul_ne_se_nomme_a_la_commission` ;
  `test_commission_reservee_au_super_administrateur_et_courriels_envoyes` ;
  `test_role_delegue_ne_touche_pas_un_super_administrateur` ; `test_se_retirer_422` ;
  `test_dernier_super_administrateur_protege` (retrait et rétrogradation) ;
  `test_retrait_coupe_a_la_requete_suivante` ; `test_if_match_absent_428_perime_409` ;
  `test_identifiant_d_un_compte_sans_role_404`.
- [ ] Code, `make generate`, vert ; commit `feat(api): gère les administrateurs et la commission`.

### Tâche 3 : rôles et permissions

**Fichiers :** `administration/{serializers,views,urls}.py`, fichiers générés
- Test : `administration/tests/test_api_roles.py`

**Interfaces :**
- Produit : `GET /roles` : `FicheAdmin<{ roles: { role; permissions: string[]; modifiable: bool }[] }>`.
  `PUT /roles { roles, mot_de_passe_actuel }` : 200. Quatre rôles exactement ; la ligne super administrateur est refusée si
  elle diffère (422 `roles`) ; permission ou rôle inconnu : 422 ; ni création ni suppression.

- [ ] Tests : `test_la_matrice_par_defaut_suit_le_paragraphe_6` (tableau écrit en entier) ;
  `test_une_case_decochee_agit_a_la_requete_suivante` ; `test_super_admin_non_modifiable` ;
  `test_la_commission_n_est_pas_une_case` ; `test_matrice_reservee_au_super_administrateur` ;
  `test_changement_journalise_avec_avant_et_apres` ; `test_if_match_et_mot_de_passe`.
- [ ] Code, `make generate`, vert ; commit `feat(api): règle les permissions des rôles`.

### Tâche 4 : paramètres

**Fichiers :** `parametres/{serializers,views,urls}.py`, fichiers générés
- Test : `parametres/tests/test_api_sections.py`, `test_api_logo.py`

**Interfaces :**
- Consomme : `lire`, `modifier(section, donnees, par)`, `apercu_bareme`, `ecriture.enregistrer`, `images.services`.
- Produit : `GET|PUT /parametres/{section}` → `FicheAdmin<T>`, sections `identite`, `competitions`, `inscriptions`,
  `courriel`, `maintenance` (champs du lot 2), un sérialiseur par section, au schéma en union. `PUT` remplace la
  section ; `bornes` viennent des champs du lot 2. Champs affichés non modifiables (sigle, domaine, départements,
  anglais) : rendus s'ils sont fournis par le lot 2, refusés en écriture.
  - `POST /parametres/identite/logo` (multipart `logo`, PNG ou WebP sur contenu réel, 10 Mo, `If-Match`) et `DELETE`.
  - `POST /parametres/competitions/apercu` : mêmes champs que l'écriture → `{ mouvements: Mouvement[] }`, rien écrit.

- [ ] Tests : `test_chaque_section_a_la_forme_d_une_fiche` ; `test_section_inconnue_404` ;
  `test_une_section_jamais_reglee_rend_les_defauts_et_une_version` ; `test_ecriture_journalisee` ;
  `test_refus_par_champ` (âge sous 13 ou 18 ans, texte trop long, barème refusé) ; `test_champ_non_modifiable_422` ;
  `test_deux_auteurs_le_second_recoit_409` ; `test_aucun_destinataire_signalement` ;
  `test_logo_svg_ou_faux_png_refuse` ; `test_apercu_n_ecrit_rien` ; `test_bareme_change_cree_une_version`
  (relevés passés inchangés).
- [ ] Code, `make generate`, vert ; commit `feat(api): sert les paramètres du panel`.

### Tâche 5 : SMTP, essai, accès pilote et cache

**Fichiers :** `parametres/{serializers,views,urls}.py`, fichiers générés
- Test : `parametres/tests/test_api_courriel.py`, `test_api_maintenance.py`

**Interfaces :**
- Consomme : `essayer_smtp(donnees, vers)`, pilote et vidage du cache du lot 2, `reconfirmer_ou_422`.
- Produit :
  - `POST /parametres/courriel/essai { vers, …champs SMTP saisis, mot_de_passe_actuel }` : 200
    `{ issue: 'reussi' | 'refuse' | 'injoignable' }`. N'enregistre rien ; journalise serveur, port, destinataire, issue.
  - Fiche `courriel` : `messages: { cle, libelle, actif, obligatoire }[]`.
  - `POST /parametres/maintenance/pilote` : 201 `{ lien }` (remplace le précédent) ; `DELETE` : 204. La fiche
    `maintenance` rend `pilote_actif`.
  - `DELETE /cache` : 204, vide les caches de réglages par la fonction du lot 2, journalisé.

- [ ] Tests (serveur SMTP local minimal ou port fermé, selon ce que permet le lot 2 ; aucun réseau extérieur) :
  `test_essai_reussi_refuse_injoignable` ; `test_essai_ne_rend_aucun_texte_du_serveur` ;
  `test_essai_sans_mot_de_passe_vers_un_autre_serveur_422` ; `test_ecriture_vers_un_autre_serveur_exige_le_mot_de_passe` ;
  `test_mot_de_passe_jamais_rendu` (GET, PUT, 409, 422, essai, journal, `caplog`) ;
  `test_mot_de_passe_vide_conserve` ; `test_message_de_securite_non_coupable_422` ; `test_sixieme_essai_429` ;
  `test_lien_pilote_rendu_une_fois_et_absent_du_journal` ; `test_pilote_revoque_ne_passe_plus` ;
  `test_vider_le_cache_garde_les_limites_d_essais`.
- [ ] Code, `make generate`, vert ; commit `feat(api): essaie le SMTP et ouvre l'accès pilote`.

### Tâche 6 : droits de toutes les routes et schéma

**Fichiers :**
- Test : `administration/tests/test_api_droits.py`, `test_api_schema.py`
- Modifier au besoin : les `views.py` et `serializers.py` du lot

**Interfaces :**
- Consomme : `urlpatterns` des deux apps, fabriques par rôle.
- Produit : la preuve que le lot 18 étendra aux autres domaines.

- [ ] Tests : `test_chaque_route_et_methode_avec_chaque_role` (tableau attendu écrit en entier ; une route absente du
  tableau fait échouer) ; `test_anonyme_sans_role_sans_code_suspendu_404` ; `test_toute_reponse_est_no_store` ;
  `test_toute_ecriture_refusee_sans_csrf` ; `test_toute_ecriture_reussie_laisse_une_entree_au_journal` (exceptions
  nommées : aperçu) ; `test_schema_sans_secret_en_lecture` (`mot_de_passe`, `mot_de_passe_actuel` en `writeOnly`) ;
  `test_schema_sans_le_mot_mineur` ; `test_moi_a_la_forme_du_contrat`.
- [ ] Vert, `make generate`, commit `test(api): prouve les droits des routes d'accès`.

---

### Tâche 7 : vérification du lot

**Fichiers :** aucun nouveau.

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/api/apps/administration apps/api/apps/parametres apps/api/apps/tournois/tests/test_schema.py"`.
- [ ] `make coverage-diff BASE=feature/administration` : 100 %.
- [ ] `make generate` puis `make check-generated` ; `make migrations-check` (aucune migration).
- [ ] `make devteam-perimetre LOT=5-api-acces PLAN=docs/superpowers/plans/administration/5-api-acces.md BASE=origin/feature/administration` :
  « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, routes livrées pour les
  lots 10 et 15.
