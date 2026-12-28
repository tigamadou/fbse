# API de « Mon compte » et champs du profil réduit — Plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche, tests d'abord.

**Objectif** : l'API laisse un compte gérer ses seules données (profil, photo, sécurité, export, suppression), et la fiche publique d'un joueur dit s'il est réclamable et indexable.

**Architecture** : vues minces dans `apps/comptes/{views,serializers,urls}.py`, au-dessus des services des lots 1, 2
et 4. Aucune route ne prend l'identifiant d'un compte : tout part de `request.user`. Aucune migration, aucune page.

**Stack** : Django, DRF, drf-spectacular, PostgreSQL, Pillow, pytest ; Vitest.

**Spec** : `docs/superpowers/specs/2026-12-28-5a-comptes.md` (§ 5, 6, 7, 10, 16 ; elle fait autorité). Plan de la mission `comptes`, lot `8-api-compte` sur 16.
Critères du § 13 couverts côté API : droits d'un compte sur un autre, fichier déguisé, aucun cache partagé, profil
réduit avec accord, couverture.

## Exécution

- **Mission** : `comptes` · **Issue** : à compléter au lancement
- **Branche** : `feature/comptes-8-api-compte` · **Base** : `feature/comptes` · **Profil** : complet
- **Dépendances** (à fusionner avant) : `4-vie-du-compte`, `7-api-connexion`.
- `make` se lance dans le worktree du lot.
- En exécution automatisée, un commit par tâche sur la branche du lot : une ligne, Conventional Commits en français, sans
  numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon, aucun commit sans demande. Jamais sur
  `develop`, `main` ou `feature/comptes`, ni `--force`, ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Lire son compte et sa sécurité · `feature/comptes-8-api-compte`
- [ ] **Tâche 2** Modifier son profil
- [ ] **Tâche 3** Photo
- [ ] **Tâche 4** Gestes sensibles : adresse, mot de passe, services, sessions, accord
- [ ] **Tâche 5** Export et suppression
- [ ] **Tâche 6** Fiche réclamable et indexable, pages privées hors du registre
- [ ] **Tâche 7** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher **seulement après tests verts** ; en cas d'interruption, noter sous
`> Reprise :` l'étape, les fichiers touchés et la suite.

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- `delier_service` vient de `comptes.externe` (lot 17), les sessions de `comptes.services`.
- Ajoutés : `fiche-joueur*.ts`, `ProfileHeader.test.tsx`, sa démonstration, les tests de page d'un joueur (typage de `reclamable` et `indexable`), et `comptes/profil.py`.
- `reclamations.lecture.reclamable(joueur)` est la seule règle : affichable en entier et sans compte ; faux pour un profil réduit, masqué ou fondu.
- `FicheJoueur` : une ancienne adresse rend `slug_successeur` (`reclamations.lecture`), que le lot 14 redirige.
- `POST /compte/accord/renvoi`. `MonCompte.export: { etat: 'en-preparation' | 'pret'; expire_le: string | null } | null`, sans jeton. Reconfirmation (mot de passe, ou connexion de moins de 10 minutes sans mot de passe) pour l'e-mail, le mot de passe, un service délié, l'export et la suppression.
- `images.services` (lot 2) : `enregistrer_image(contenu, *, publier=True, nettoyer_original=False)`, `depublier(image)`, `republier(image)`, `effacer_image(image)`. Une photo de joueur s'enregistre avec `nettoyer_original=True` : aucune position GPS n'est gardée, même en privé.
- La règle « comptes n'importe ni accords ni réclamations » vaut pour les modèles et services ; vues et sérialiseurs les lisent.

## Fichiers du lot (exclusifs)

Nouveaux composants : sans objet.

- `apps/api/apps/comptes/serializers.py`
- `apps/api/apps/comptes/views.py`
- `apps/api/apps/comptes/urls.py`
- `apps/api/apps/comptes/tests/test_api*.py`
- `apps/api/apps/joueurs/serializers.py`
- `apps/api/apps/joueurs/views.py`
- `apps/api/apps/joueurs/tests/test_api*.py`
- `apps/api/apps/joueurs/tests/test_schema.py`
- `apps/api/openapi.yaml` (généré : `make generate`)
- `apps/web/src/api/schema.d.ts` (généré : `make generate`)
- `apps/web/src/fiches/**`
- `apps/web/src/proxy.test.ts`
- `docs/superpowers/plans/comptes/8-api-compte.md` (ce plan : Avancement)
- `apps/api/apps/comptes/profil.py`
- `apps/api/apps/comptes/tests/test_profil*.py`
- `apps/web/src/api/fiche-joueur*.ts`
- `apps/web/src/app/[langue]/(site)/joueurs/[slug]/page.test.tsx`
- `apps/web/src/composants/ProfileHeader/ProfileHeader.test.tsx`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-profile-header/**`

## Fichiers en lecture seule

- `apps/api/apps/**` hors la liste (dont `comptes/{models,services,export,suppression}.py`, `accords`, `images`, `noyau`)
- `apps/api/config/**`, `apps/web/**` hors la liste, `compose*.yml`, `make/**`, `scripts/**`, `docs/superpowers/specs/**`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## Arbitrage demandé avant le lancement

**A1 : la tâche 6 casse `typecheck`.** `apps/web/src/api/fiche-joueur.test.ts` vérifie le schéma dans les deux sens : le
type écrit à la main n'a pas `reclamable` ni `indexable`, obligatoires au schéma. En outre `FicheJoueur`
(`src/api/fiche-joueur.ts`) est au lot 14, alors que le lot 13, parallèle, a besoin de `reclamable` pour son bandeau.
**Proposition** : donner à ce lot les fichiers suivants, pour qu'il ajoute les deux champs au type et aux objets écrits
à la main (lots 13 et 14 en aval) : `src/api/fiche-joueur.ts`, `src/api/fiche-joueur.test.ts`,
`src/app/[langue]/(site)/joueurs/[slug]/page.test.tsx`,
`src/app/[langue]/(demo)/demo/composants/c-profile-header/page.tsx`,
`src/composants/ProfileHeader/ProfileHeader.test.tsx` (tous sous `apps/web/`).
Sans arbitrage inscrit ici, s'arrêter à la tâche 6 et le signaler. Ne pas rendre les champs facultatifs au schéma.

## À vérifier au lancement

Un nom différent se suit ; une fonction **absente** arrête la tâche (signaler, ne pas la réécrire ailleurs).

- Lot 1 : `comptes.services.{SaisieRefusee, authentifier, changer_mot_de_passe, changer_pseudo, age}`, `ReglagesAge`, `ServiceLie`.
- Lot 1, absent des contrats : `demander_changement_courriel(utilisateur, nouveau) -> None` ; `confirmer(jeton)` traite ce
  jeton et prévient l'ancienne adresse.
- Lot 1, absent des contrats : `prochain_changement_pseudo(utilisateur) -> date | None`.
- Lot 1, absent des contrats : `sessions_ouvertes(utilisateur)` (identifiant opaque, ouverture, dernière activité, appareil),
  `fermer_session(utilisateur, identifiant) -> bool`.
- Lot 1 ou 7 : date de la connexion de **cette** session (proposé : `request.session["authentifie_le"]`, posé à toute
  connexion, mot de passe ou service externe).
- Lot 1 : fabriques de comptes pour les tests (confirmé, en attente, majeur, mineur, avec service lié, sans mot de passe).
- Lot 1 : `noyau.limites.prendre(famille, cles, duree) -> bool`.
- Lot 2 : `accords.services.renvoyer(utilisateur)`, `utilisateur.accord`, nombre de renvois (`Accord.renvois`).
- Lot 2 : `joueurs.lecture.public()`, `affichables()`, `joueurs.visibilite.a_change(joueur)`, et si `enregistrer_joueur`
  appelle déjà ce dernier.
- Lot 4 : `comptes.export.preparer(utilisateur)` et la lecture du fichier (proposé : `export.fichier(utilisateur, jeton)`),
  usage du jeton, adresse écrite dans l'e-mail.
- Lot 4 : `comptes.suppression.{demander, annuler}` et l'échéance (proposé : `echeance(utilisateur) -> date | None`).
- Lot 4 : existe-t-il déjà une fonction qui efface une photo et ses fichiers ? La réemployer.
- Lot 7 : aides communes de `comptes/views.py` (corps JSON, CSRF, 422 `{champs}`, 429), forme des codes d'erreur.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM ; fabriques ; stockage et cache réels. Ne
  pas modifier le code de production pour faire passer un test (le signaler). 100 % du code modifié couvert. Ni `retry`
  ni attente fixe. Commandes par `make` (et `git`).
- Routes `/api/v1/compte/…` : `never_cache` dans `urls.py`, `SessionAuthentication`, `IsAuthenticated` (anonyme : 403),
  CSRF sur toute écriture, 422 `{champs: Record<string, string[]>}`, 429.
- Ni journal ni réponse ne porte mot de passe, jeton, clé de session ou date de naissance. Le schéma ne contient jamais le
  mot « mineur » (`majeur` est permis). Aucun numéro de version légale.
- Tout commit qui change l'API lance `make generate` et commite les deux fichiers générés.
- `comptes.services` n'importe ni `accords` ni `reclamations` ; `views` et `serializers` peuvent importer `accords`.
- Aucune migration, dépendance ni page.

## Points de revue

1. **Droits** : aucun identifiant de compte en adresse ou corps ; ce qui est à un autre répond 404 comme un inexistant ;
   les champs en trop sont ignorés.
2. **Écriture concurrente** : `enregistrer_joueur` remplace tout ; sans verrou avant relecture, un masquage ou une fusion
   serait annulé.
3. **Mineurs** : ni nom ni photo enregistrés ; majorité à l'heure du Bénin, le jour même.
4. **Fuites** : position dans l'original privé, ancienne photo restée sous `/media/`, énumération d'adresses.
5. **Caches** : `a_change` après toute écriture du profil ou de la photo.
6. **Session volée** : aucun geste sensible sans mot de passe ou connexion récente.

Aucune interface : e2e et contrôle visuel (375, 768, 1024, 1440, 1920 px) au lot 12.

---

### Tâche 1 : lire son compte et sa sécurité

**Fichiers :** `comptes/{serializers,views,urls}.py`, fichiers générés
- Test : `comptes/tests/test_api_compte.py`

**Interfaces :**
- Consomme : `services.age`, `ReglagesAge`, `affichables()`, `image_servie`, `jeux_cites`.
- Produit : `GET /api/v1/compte/profil` → `MonCompte` (contrat du § 16, à l'identique) ; une fonction `mon_compte(u)` dans
  `serializers.py`, réemployée par les tâches 2 et 3. `GET /api/v1/compte/securite` → `Securite`
  `{courriel_en_attente: str | null, mot_de_passe: bool, services: ('google' | 'discord')[],
  sessions: {id, ouverte_le, vue_le, appareil, courante: bool}[]}`.

Règles : `majeur` = `age(u) >= ReglagesAge.accord` (sans date : vrai, compte d'administrateur) ; `profil` null sans
joueur ; `profil.public` = le joueur est dans `affichables()` ; les données du profil sont les siennes, lues sur
`Joueur` (pas `public()`) ; `accord` null sans accord ; `suppression_le` de `echeance`.

- [ ] **Étape 1** : tests en échec.
  - `test_anonyme_403_sans_donnee`, `test_mon_compte_majeur_a_la_forme_du_contrat` (clés exactes)
  - `test_mineur_majeur_faux_et_public_suit_l_accord` (sans accord : `public` faux ; avec : vrai)
  - `test_sans_joueur_profil_null`, `test_chacun_ne_voit_que_son_compte` (deux comptes, aucune valeur de l'autre dans la réponse)
  - `test_securite_ne_rend_jamais_la_cle_de_session`, `test_la_session_courante_est_marquee`
  - `test_toute_route_du_compte_est_no_store` : parcourt `comptes.urls.urlpatterns` et vérifie `no-store` sur la réponse
    anonyme de chaque chemin, routes des lots 7 et 8 comprises (403, 405, 404 inclus).
- [ ] **Étape 2** : code, `make generate`, vert ; commit `feat(api): sert le profil et la sécurité du compte`.

### Tâche 2 : modifier son profil

**Fichiers :** `comptes/{serializers,views,urls}.py`, fichiers générés
- Test : `comptes/tests/test_api_compte_profil.py`

**Interfaces :**
- Produit : `PATCH /api/v1/compte/profil`, corps partiel `{pseudo?, prenom?, nom?, departement?, langue?,
  jeux?: slug[], gamertags?: {plateforme, identifiant}[]}` → 200 `MonCompte` | 422 | 404 (compte sans joueur, hors
  `langue` seule).
- Consomme : `services.changer_pseudo`, `joueurs.services.{enregistrer_joueur, DonneesJoueur, JoueurRefuse}`, `a_change`.

Règles :
- Une transaction : `select_for_update` sur le `Joueur`, relecture, puis `changer_pseudo` s'il diffère, puis
  `enregistrer_joueur` avec **tous** les champs reportés. Un refus n'écrit rien, pseudo compris.
- `mineur = not majeur` : un compte devenu majeur ce jour peut donner son nom ; un mineur qui envoie `prenom` ou `nom`
  non vide reçoit 422 sur ce champ, et le joueur garde des noms vides.
- `jeux` : slugs de jeux actifs, ou déjà au profil (le conserver) ; inconnu : 422 `jeux`.
- `JoueurRefuse("champ : motif")` devient `champs[champ]` ; `SaisieRefusee.champs` est repris. Pseudo pris, réservé ou
  interdit : une même réponse (celle du service).

- [ ] **Étape 1** : tests en échec.
  - `test_patch_partiel_ne_change_que_le_champ_envoye` (masque, image, depuis, jeux, gamertags intacts)
  - `test_mineur_nom_refuse_et_rien_ecrit`
  - `test_majeur_du_jour_peut_donner_son_nom` (veille : 422 ; jour même : 200 ; né un 29 février : 1er mars)
  - `test_pseudo_change_garde_slug_et_lien_court`, `test_pseudo_avant_90_jours_422`
  - `test_pseudo_indisponible_meme_reponse_retenu_ou_reserve`
  - `test_pseudo_refuse_n_ecrit_aucun_autre_champ`
  - `test_departement_jeu_gamertag_invalides_422` (paramétré)
  - `test_champs_interdits_ignores` (`mineur`, `masque`, `date_naissance`, `joueur`), `test_la_fiche_publique_suit_aussitot` (GET de la fiche après PATCH : nouvelles valeurs)
  - `test_patch_sans_jeton_csrf_403` (`APIClient(enforce_csrf_checks=True)`)
- [ ] **Étape 2** : code, `make generate`, vert ; commit `feat(api): laisse un compte modifier son profil`.

### Tâche 3 : photo

**Fichiers :** `comptes/{serializers,views,urls}.py`, fichiers générés
- Test : `comptes/tests/test_api_compte_photo.py`

**Interfaces :**
- Produit : `PUT /api/v1/compte/photo` (multipart, champ `photo`) → 200 `MonCompte` | 422 `photo` | 429 ;
  `DELETE /api/v1/compte/photo` → 204.
- Consomme : `images.services.{preparer, enregistrer_image, ImageRefusee}`, `limites.prendre`, `a_change`.

Règles :
- PUT : compte confirmé et majeur, avec joueur ; sinon 422. DELETE : toujours permis à son titulaire.
- Taille refusée au-delà de 5 Mo **avant** lecture (`fichier.size`) ; 20 envois par heure et par compte.
- `enregistrer_image` garde l'original tel quel : ne jamais lui donner le fichier reçu. Passer par
  `preparer(contenu)` (contrôle du contenu réel, redressement, métadonnées retirées), réduire à 1920 px de côté, réencoder
  en WebP qualité 90, puis `enregistrer_image`.
- Visibilité : original dans le stockage privé ; déclinaisons publiques (nom aléatoire) seulement parce que l'envoi est
  réservé aux majeurs. Ce qui se publie reste décidé par `public()`.
- Ancienne photo (remplacée ou retirée) : sa ligne `Image` et ses fichiers, privés et publics, sont effacés après le
  commit, sauf photo de démonstration (`cle_demo`) ou encore référencée ailleurs (`ProtectedError`).

- [ ] **Étape 1** : tests, vus en échec (images fabriquées en mémoire, fichiers relus dans le stockage).
  - `test_photo_avec_position_gps_effacee_partout` (original privé et chaque déclinaison : EXIF vide)
  - `test_photo_orientee_est_redressee`
  - `test_fichier_deguise_en_image_422_rien_ecrit` (paramétré : texte, SVG, GIF, JPEG tronqué, nom `.jpg`)
  - `test_au_dela_de_5_mo_422`, `test_exactement_5_mo_accepte`, `test_champ_absent_422`, `test_mineur_422_rien_ecrit`, `test_compte_non_confirme_422`
  - `test_remplacer_efface_les_anciens_fichiers`, `test_retirer_efface_et_image_null`
  - `test_photo_partagee_ou_de_demonstration_conservee`
  - `test_limite_429`, `test_envoi_sans_jeton_csrf_403`
- [ ] **Étape 2** : code, `make generate`, vert ; commit `feat(api): gère la photo du compte sans donnée de position`.

### Tâche 4 : gestes sensibles

**Fichiers :** `comptes/{serializers,views,urls}.py`, fichiers générés
- Test : `comptes/tests/test_api_compte_securite.py`

**Interfaces :**
- Produit (préfixe `/api/v1/compte`) :
  - `POST /courriel {courriel, mot_de_passe?}` → 202 sans corps ;
  - `POST /changement-mot-de-passe {mot_de_passe?, nouveau}` → 204 ;
  - `DELETE /services/{service} {mot_de_passe?}` → 204 | 404 ;
  - `DELETE /sessions/{id}` → 204 | 404 ;
  - `POST /accord/renvoi` → 204 | 404 (aucun accord attendu) | 429 (deux renvois faits). Absente du contrat : à ajouter.
- Produit : `reconfirmer(request, mot_de_passe) -> None`, lève `SaisieRefusee`, réemployée par la tâche 5.

Règles :
- `reconfirmer` : compte avec mot de passe → `authentifier(courriel, mot_de_passe, ip)`, qui compte les échecs (422
  `mot_de_passe`) ; sans mot de passe → connexion de cette session datant de 10 minutes au plus, sinon 422
  `{connexion: [...]}`.
- Changer de mot de passe : `changer_mot_de_passe(u, nouveau, session=<session courante>)` ; la session courante reste
  ouverte, les autres se ferment. Un compte sans mot de passe en crée un de la même façon.
- Délier le seul moyen de connexion (pas de mot de passe, un seul service) : 422.
- Fermer une session n'exige pas de reconfirmation.

- [ ] **Étape 1** : tests en échec.
  - `test_sans_ou_avec_mauvais_mot_de_passe_422_rien_change` (paramétré sur les trois gestes)
  - `test_compte_externe_connexion_recente_acceptee_ancienne_refusee` (heure fixée par la donnée de session)
  - `test_courriel_meme_reponse_libre_ou_pris` (statut et corps égaux ; adresse inchangée avant confirmation ;
    e-mail attendu dans `mail.outbox`)
  - `test_mot_de_passe_ferme_les_autres_sessions_garde_la_courante`
  - `test_mot_de_passe_faible_422` (court, courant, contient le pseudo)
  - `test_delier_dernier_moyen_422`, `test_delier_service_non_lie_404`
  - `test_session_d_un_autre_404_et_toujours_ouverte`, `test_session_inconnue_404`
  - `test_renvoi_accord_deux_fois_puis_429`, `test_renvoi_sans_accord_attendu_404`
- [ ] **Étape 2** : code, `make generate`, vert ; commit `feat(api): protège les gestes sensibles du compte`.

### Tâche 5 : export et suppression

**Fichiers :** `comptes/{serializers,views,urls}.py`, fichiers générés
- Test : `comptes/tests/test_api_compte_donnees.py`

**Interfaces :**
- Produit : `POST /compte/export {mot_de_passe?}` → 202 ; `GET /compte/export/{jeton}` → 200 `application/json`,
  `Content-Disposition: attachment; filename="fbse-mes-donnees.json"` | 404 ; `POST /compte/suppression {mot_de_passe?}`
  → 200 `{suppression_le}` ; `DELETE /compte/suppression` → 204.
- Consomme : `reconfirmer`, `export.preparer`, lecture du fichier, `suppression.{demander, annuler}`.

Règles : le téléchargement exige la session **et** que le jeton désigne ce compte (le jeton seul ne donne rien, et il
peut figurer dans un journal d'accès) ; il ne consomme pas le jeton ; le fichier est lu dans le stockage privé et servi
par la vue, sans URL signée ni redirection. Un export par heure et par compte (429). Demander deux fois la suppression
garde la première échéance ; annuler sans demande : 204.

- [ ] **Étape 1** : tests en échec.
  - `test_export_exige_reconfirmation`, `test_export_202_puis_429`
  - `test_telecharger_rend_le_fichier_en_piece_jointe_no_store` (relisible deux fois)
  - `test_jeton_d_un_autre_404`, `test_jeton_expire_ou_inconnu_404`, `test_anonyme_403`
  - `test_suppression_exige_reconfirmation_rien_prevu_sinon`
  - `test_suppression_a_14_jours_visible_dans_mon_compte`, `test_seconde_demande_meme_echeance`
  - `test_annuler_remet_suppression_le_a_null`
- [ ] **Étape 2** : code, `make generate`, vert ; commit `feat(api): ouvre l'export et la suppression du compte`.

### Tâche 6 : fiche réclamable et indexable, pages privées

**Fichiers :**
- Modifier : `joueurs/serializers.py` (et `views.py` au besoin), fichiers générés ; fichiers de A1
- Test : `joueurs/tests/test_api_fiche.py`, `joueurs/tests/test_api_annuaire.py`, `joueurs/tests/test_schema.py`,
  `apps/web/src/fiches/registre.test.ts`, `apps/web/src/proxy.test.ts`

**Interfaces :**
- Produit : `FicheJoueur.reclamable: boolean` (aucun compte rattaché ; lu dans le même `instantane()`) et
  `FicheJoueur.indexable: boolean` (vrai si et seulement si le `nom` **servi** n'est pas null). `LigneJoueur` :
  forme inchangée, `departement` null si réduit (vidage fait par `public()`, lot 2 : ici prouvé).

- [ ] **Étape 1** : tests en échec.
  - `test_reclamable_sans_compte_seulement`
  - `test_indexable_faux_sans_nom_publie` (paramétré : réduit, majeur sans nom ; vrai pour un majeur nommé)
  - `test_profil_reduit_ne_sert_ni_nom_ni_departement_ni_photo_ni_gamertags` (joueur dont la base porte département,
    photo et gamertags ; fiche : les quatre vides ; ligne d'annuaire : `departement` null ; aucune valeur dans le corps)
  - `test_filtre_departement_ecarte_le_profil_reduit` (`total` sans lui ; échec : lot 2, le signaler)
  - `test_champs_obligatoires` : `FicheJoueur` gagne `reclamable` et `indexable`
  - `registre.test.ts`, « n'est pas une fiche » : `/compte`, `/compte/reclamations`, `/compte/reclamations/abc`
  - `proxy.test.ts` : `/compte` et `/en/compte` passent sans aucun appel à l'API d'états.
- [ ] **Étape 2** : implémenter, `make generate`, fichiers de A1 (`registre.ts` ne change pas : les tests fixent la règle).
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/joueurs apps/web/src/fiches apps/web/src/proxy.test.ts apps/web/src/api"`
  et `make typecheck` verts ; commit `feat(api): dit si un profil est réclamable et indexable`.

---

### Tâche 7 : vérification du lot

**Fichiers :** aucun nouveau.

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible` : les chemins de la tâche 6, plus `apps/api/apps/comptes`.
- [ ] `make coverage-diff BASE=feature/comptes` : 100 % du code modifié.
- [ ] `make check-generated` et `make migrations-check`.
- [ ] e2e : sans objet (aucune page) ; la CI de la PR reste le juge (`ci-ok`).
- [ ] Périmètre : `make devteam-perimetre LOT=8-api-compte PLAN=docs/superpowers/plans/comptes/8-api-compte.md BASE=origin/feature/comptes` ;
  attendu : « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée, jamais le plan modifié pour la faire disparaître).
- [ ] Rapport final : `Statut`, tâches, commits, commandes, résultats, points à signaler.
