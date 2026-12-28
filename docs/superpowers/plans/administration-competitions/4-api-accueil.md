# Administration des compétitions, API de l'accueil — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : l'API du panel sert l'accueil d'un tournoi depuis un téléphone : inscrits, pointage, majorité vérifiée,
ajout sur place, liste collée, clôture de l'accueil et QR de réclamation.

**Architecture** : vues minces dans `apps/inscriptions/admin/` sur les services du lot `1-services-tournoi` ; les vues du
QR dans `apps/reclamations/admin/qr*.py`, déclarées par `inscriptions/admin/urls.py`. Aucun modèle, aucune migration,
aucune page.

**Spec** : `docs/superpowers/specs/2026-12-28-6b-administration-competitions-base.md` (§ 5, 10, 13, 16 « Organisation du
travail » ; elle fait autorité). Mission `administration-competitions`, lot `4-api-accueil` sur 15.

Critères du § 13 côté API : « Terrain » (pointage de 20 personnes, double envoi, mineur, profil créé sur place) ; § 10.

## Exécution

- **Mission** : `administration-competitions` · **Issue** : à compléter au lancement
- **Branche** : `feature/administration-competitions-4-api-accueil` · **Base** : `feature/administration-competitions` ·
  **Profil** : complet
- **Dépendances** (à fusionner avant) : `3-api-tournois`.
- `make` dans le worktree du lot. Un commit par tâche, Conventional Commits en français, une ligne, sans trailer ni
  mention d'IA ; jamais sur `develop`, `main` ni la branche de mission, ni `--force`, ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Liste d'accueil · `feature/administration-competitions-4-api-accueil`
- [ ] **Tâche 2** Pointage et confirmation sur place
- [ ] **Tâche 3** Majorité vérifiée et joueur connu
- [ ] **Tâche 4** Profil créé sur place et doublons
- [ ] **Tâche 5** Liste collée
- [ ] **Tâche 6** Clore l'accueil
- [ ] **Tâche 7** QR de réclamation
- [ ] **Tâche 8** Vérification du lot

> Reprise : (vide)

Cocher **après tests verts** ; interruption : noter l'étape et la suite sous « Reprise ».

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Chaque route a sa ligne dans `tests/droits_attendus.py` de son app : tournois (3), inscriptions et reclamations (4), matchs (5), circuits et classements (6).
- Pointage : `PATCH /admin/inscriptions/{id} { present, envoi, le }` avec `If-Match` ; `le` est l'instant du geste, le plus récent gagne (`Inscription.pointee_le`). Aucune route `…/pointage`.
- Retirer une inscription faite par erreur : `DELETE /admin/inscriptions/{id}` avec `If-Match`, avant le tirage seulement (refus `tiree`), journalisé.
- Clore l'accueil : route du lot 4, bouton dans l'écran du tirage (lot 13). Passer « en cours » : route `/statut` du lot 3, qui refuse `termine` et ne rouvre rien.
- `annuler_qr` vit dans `reclamations/admin/qr_services.py` ; les routes du QR sont déclarées dans `inscriptions/admin/urls.py`. La 6c garde ces fichiers.
- Une team incomplète se recompose par son capitaine (5b) ; aucun ajout de team sur place.
- Services du lot 1 : `pointer(…, le=)`, `creer_sur_place(…, envoi=)`, `inscrire(…, certifie=)`, `retirer_ajout`.
- Accord retiré après le tirage : le joueur reste au tableau, n'est plus pointable, et l'arbitre le disqualifie.

## Fichiers du lot (exclusifs)

Aucun composant : la règle commune des nouveaux composants n'ajoute aucun fichier.

- `apps/api/apps/inscriptions/admin/**` [nouveau]
- `apps/api/apps/reclamations/admin/qr*.py` [nouveau]
- `apps/api/openapi.yaml` (généré : `make generate`)
- `apps/web/src/api/schema.d.ts` (généré : `make generate`)
- `apps/api/apps/reclamations/admin/__init__.py` [nouveau] (ajout à la spec : paquet vide, sans `urls.py`)
- `apps/api/apps/inscriptions/tests/droits_attendus.py` [nouveau] (ajout à la spec : contrat du lot 18 de la 6a)
- `docs/superpowers/plans/administration-competitions/4-api-accueil.md` (ce plan : Avancement)

## Fichiers en lecture seule

Le reste du dépôt, dont les modèles, services, lectures et `demo*.py` des apps et `apps/web/src/**` hors le fichier
généré. Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## À vérifier au lancement

Un nom différent se suit ; une fonction **absente** arrête la tâche (signaler, ne pas recoder la règle dans la vue).

- 6b-1 : `joueurs.garde.peut_jouer(joueur)`, en requêtes constantes sur 256 personnes ; faux pour mineur ou âge inconnu
  sans accord ; sa réponse pour un majeur au compte non confirmé.
- 6b-1 : `inscriptions.services.pointer(inscription, present: bool)`, qui applique la garde (joueur, alignés).
- 6b-1 (hors contrat § 16, à lui demander) : `Inscription.pointee_le`, écrit à chaque changement de pointage ; une
  lecture de « l'accueil de cette épreuve est clos ».
- 6b-1 : `inscriptions.services.{verifier_majorite(joueur, par), creer_sur_place(donnees, par), proches(pseudo,
  identifiant), analyser_liste(texte, epreuve), clore_accueil(epreuve, retirer_absents)}` ; où `creer_sur_place` prend le
  nom d'un majeur vérifié (`joueurs_mineur_sans_nom` interdit de l'écrire avant) et le jeu.
- 6b-1 : ces services inscrivent-ils au journal ? Une écriture, **une** entrée. `inscrire(origine="sur-place")`
  vérifie-t-il âge et catégorie ?
- 4a, 5b : `inscriptions.services.{inscrire, InscriptionRefusee.code, confirmer_sur_place}` ; états `attente-courriel`,
  `attente-accord` ; lignes sans participant.
- 5a : `reclamations.services.creer_qr(joueur) -> str`, `SaisieRefusee` ; `reclamations.models.QrReclamation`.
- 6a : `VueAdmin` (`permission`, `lecture`, `sans_journal` lu sur l'instance), `ecriture.{version_de, Conflit,
  VersionAbsente}`, `journal.inscrire`, montage des `admin/urls.py`, `tests/outils.ouvrir_panel`, 422 `{champs}`.
- Lots 7 et 9 : `Outbox` envoie un `PATCH` avec `If-Match` et reçoit `actuel` au 409.

## Décisions

**Droit** : `Permission.ACCUEIL` partout (super administrateur, modérateur, organisateur).

**Routes** (préfixe `/api/v1/admin`, `T` = `tournois/{id}/accueil`, `jeu` = slug de l'épreuve), à la forme attendue par
le lot 9 :

| Route | Méthode | Version |
|---|---|---|
| `T?jeu=` | GET | — |
| `inscriptions/{id}` `{present, envoi?}` | PATCH | `If-Match` de la ligne |
| `inscriptions/{id}/confirmation` `{piece_verifiee}` | POST | `If-Match` de la ligne |
| `joueurs/{id}/majorite` `{piece_verifiee}` | POST | sans : ne va que dans un sens |
| `T/joueurs?q=` | GET | — |
| `T/proches` `{pseudo, identifiant}` | POST (`lecture`) | — |
| `T/inscriptions` | POST | création |
| `T/liste` `{jeu, texte}` | POST (`lecture`) | — |
| `T/cloture` `{jeu, retirer_absents}` | POST | `If-Match` de l'accueil |
| `joueurs/{id}/qr` | POST, DELETE | création |

L'accueil est **sans pagination** (une épreuve, 256 au plus) : le téléphone cherche sans réseau.

**Ce qui sort d'une personne** : identifiant, pseudo, nom (d'un majeur, pour le chercher et le comparer à la pièce),
team, présence, blocage, version. Jamais de date, d'âge, d'indicateur « mineur », d'e-mail, de téléphone, de responsable,
de photo ni de département. **Bloquée** (`bloque: 'accord'` : `peut_jouer` faux, ou `attente-accord` ; un simple e-mail
non confirmé ne bloque pas ainsi) : `nom` nul, et « mineur » comme « âge inconnu » rendent le même corps. `peut.majorite`
est faux quand le service refuserait (compte daté trop jeune, sélection Jeunes), sans dire pourquoi.

Aucune route ne prend un accord, une date de naissance, une pièce ni son numéro ; champ en trop 422, fichier 415. La
majorité se vérifie **une personne à la fois**.

**Versions** (`version_de`) : ligne `{etat, pointee_le}` (pointée puis dépointée, elle change) ; accueil : les `(pk,
etat)` triés de l'épreuve.

**Renvoi après coupure** (`ecrire_une_fois`, dans `admin/ecriture.py`), sous verrou du tournoi puis relecture :
1. `If-Match` absent : 428 ; 2. **état demandé déjà atteint** : 200 avec la fiche courante, ni écriture ni journal
(`self.sans_journal = True` pour cette requête), quelle que soit la version ; 3. version périmée : 409
`{actuel, auteur, le}` ; 4. écrire puis journaliser. `envoi` d'un pointage est admis et inutile : l'état est absolu.

**Refus** : 422 `{champs: {jeu: [code]}}` avec le code du service (`ferme`, `tiree`, `complet`, `age`, `categorie`,
`composition`), jamais son message ; personne bloquée au pointage : `accord-manquant`, examiné **avant** tout autre
motif. Tournoi, jeu hors tournoi, inscription ou joueur inconnus : 404, après le droit. Écritures d'accueil sur un
tournoi à venir, aux inscriptions ouvertes ou en cours seulement.

**Journal** : identifiants et états seuls ; jamais pseudo, nom, identifiant de jeu, texte collé ni code. Libellé par
défaut. Majorité : objet le joueur, `apres={"piece_verifiee": true}`, inscrit **après** le service, sans état antérieur.

**Schéma** : composants préfixés `Admin` ; le mot « mineur » n'y apparaît pas.

## Contraintes globales

- Test d'abord, vu en échec. Aucun mock de la base ni de l'ORM ; services et fabriques ; Redis réel. Jamais de code de
  production plié à un test. 100 % du code modifié couvert. Ni `retry` ni `sleep`. `make` seulement.
- `filterwarnings = error`, `mypy` strict, `ruff` avec `S`. Données inventées, adresses en `.example`.
- Aucune dépendance, réglage ni migration. Tout commit qui change l'API lance `make generate`, commite les deux fichiers
  générés et complète `droits_attendus.py`.
- Aucune interface : e2e et contrôle visuel à 375, 768, 1024, 1440 et 1920 px aux lots 9, 10 et 12.

## Points de revue

1. **Mineurs** : joueur seul, aligné d'une team, demande `attente-accord`, liste collée,
   profil créé : aucun chemin ne contourne la garde, et la réponse ne dit rien d'autre que « accord manquant ».
2. **Deux personnes** sur la même ligne, la même épreuve pleine, le même pseudo, la clôture pendant un pointage.
3. **Renvoi** : aucune ligne, aucun profil, aucune entrée de journal en double ; un vieil envoi n'annule pas un geste
   postérieur.
4. **Lignes sans participant** (5b, adresse déjà prise) : absentes de la liste, des compteurs et du pointage (404).
5. **Fuites** : réponses, 409 (`actuel`), 422, journal, logs, profil public après création (404 partout).
6. **QR** : code dans le seul corps de la réponse au `POST`, jamais dans une adresse, le journal ou un log ; profil avec
   compte refusé ; `no-store`.

---

### Tâche 1 : liste d'accueil

**Fichiers :** créer `inscriptions/admin/{__init__,urls,views,serializers,lecture}.py`, `inscriptions/tests/droits_attendus.py`
- Test : `inscriptions/admin/tests/{__init__,outils,test_liste,test_schema}.py`

**Interfaces :**
- Consomme : `VueAdmin`, `peut_jouer`, `joueurs.lecture.cle_de_tri`.
- Produit (lu par le lot 9 ; chemins de tous les fichiers du lot sous `apps/api/apps/`) :

```ts
type Peut = { majorite: boolean; qr: boolean };                     // qr : sans compte, ni masqué ni fondu
type AdminMembre = { joueur: number; pseudo: string; bloque: 'accord' | null; peut: Peut };
type AdminInscrit = { id: number; version: string; joueur: number | null; pseudo: string;   // nom de la team sinon
  nom: string | null; team: string | null; presente: boolean;
  inscrite: boolean;                                                // false : demande sans place, hors compteur
  bloque: 'accord' | null; courriel_a_confirmer: boolean; incomplete: boolean; peut: Peut; membres: AdminMembre[] };
type AdminAccueil = { tournoi: { id: number; nom: string }; epreuve: string; version: string; clos: boolean;
  epreuves: { jeu: string; nom: string; participants: 'joueurs' | 'teams' }[]; inscrits: AdminInscrit[] };
```

Règles : sans `jeu`, la première épreuve. Lignes non retirées **ayant un participant**, attentes comprises ; tri par
pseudo ou nom de team sans accent ni casse, puis clé. `incomplete` : moins de titulaires que fixé, ou un titulaire
bloqué.

- [ ] **Étape 1** : tests, vus en échec : `test_forme_exacte_des_cles` ; `test_mineur_et_age_inconnu_meme_ligne` ;
  `test_aucune_donnee_personnelle` (corps entier : ni e-mail, date, nom d'un bloqué, « mineur ») ;
  `test_courriel_non_confirme_garde_le_nom` ; `test_ligne_sans_participant_absente` ; `test_team_incomplete` ;
  `test_requetes_constantes_a_2_et_256` ; `test_droits` (quatre rôles, anonyme, sans rôle) ; `test_no_store` ;
  `test_schema_sans_le_mot_mineur`.
- [ ] **Étape 2** : code, ligne dans `droits_attendus.ATTENDU`, `make generate`.
- [ ] **Étape 2** : code, droits, `make generate` ; tests verts ; cocher ; commit
  `feat(api): sert la liste d'accueil d'un tournoi`.

### Tâche 2 : pointage et confirmation sur place

**Fichiers :** modifier `inscriptions/admin/{urls,views,serializers}.py` ; créer `admin/ecriture.py`
- Test : `admin/tests/{test_pointage,test_confirmation,test_concurrence}.py`

**Interfaces :**
- Consomme : `pointer`, `confirmer_sur_place`, `version_de`, `Conflit`, `journal.inscrire`.
- Produit : `ecrire_une_fois(vue, request, *, deja, version, actuel, ecrire)` (quatre fonctions sans argument) ; les deux
  routes rendent `AdminInscrit` (200).

- [ ] **Étape 1** : tests : `test_pointer_puis_depointer` ; `test_meme_envoi_deux_fois_une_entree_au_journal` ;
  `test_deux_personnes_pointent_les_deux_recoivent_200` (`transaction=True`, `Barrier(2, timeout=10)`) ;
  `test_vieil_envoi_apres_depointage_409` (la ligne reste absente) ; `test_sans_if_match_428` ;
  `test_bloquee_422_rien_ecrit` (paramétré : mineur, âge inconnu, attente-accord, team avec un aligné bloqué) ;
  `test_refus_retiree_brouillon_annule_termine` ; `test_confirmation_exige_piece_verifiee` ;
  `test_confirmation_rejouee_200` ; `test_confirmation_echue_sans_place_complet` ;
  `test_confirmation_d_un_mineur_refusee` ; `test_journal_sans_pseudo_ni_nom` ; `test_sans_csrf_403` ;
  `test_pointage_a_256_sous_une_seconde_requetes_constantes`.
- [ ] **Étape 2** : code, droits, `make generate` ; tests verts ; cocher ; commit
  `feat(api): pointe les présents et confirme un e-mail sur place`.

### Tâche 3 : majorité et joueur connu

**Fichiers :** modifier `inscriptions/admin/{urls,views,serializers,lecture}.py`
- Test : `admin/tests/{test_recherche,test_majorite,test_inscription}.py`

**Interfaces :**
- Consomme : `verifier_majorite`, `inscrire(origine="sur-place")`.
- Produit :
  - `GET T/joueurs?q=` : `{ joueurs: AdminJoueur[] }`, `AdminJoueur = { id; pseudo; nom: string | null;
    bloque: 'accord' | null; peut: Peut; inscription: number | null }` ; `q` de 2 caractères au moins, 10 résultats,
    profils fondus exclus.
  - `POST joueurs/{id}/majorite` : 200 `AdminJoueur` (`inscription` nul) ; déjà vérifié : 200 sans journal ; refus du
    service : 422, sans motif détaillé.
  - `POST T/inscriptions { jeu, envoi, joueur, certifie? }` : `{ etat: 'inscrit' | 'a-verifier'; joueur: AdminJoueur;
    ligne: AdminInscrit | null }`. 201 à la création ; déjà inscrit : 200, la ligne ; bloqué : 200 `a-verifier`, rien
    écrit. La ligne n'est **pas pointée**. Épreuve de teams : 422 `composition`.

- [ ] **Étape 1** : tests : `test_recherche_par_pseudo_nom_identifiant_de_jeu` ; `test_recherche_cles_exactes` ;
  `test_majorite_au_journal_avec_auteur_et_heure` ; `test_majorite_rejouee_une_seule_entree` ;
  `test_majorite_refuse_piece_absente_champ_en_trop_ou_fichier` ; `test_majorite_compte_date_trop_jeune_422` ;
  `test_un_joueur_connu_bloque_ne_s_inscrit_pas` puis s'inscrit après vérification ou accord ;
  `test_inscription_double_une_ligne` (simultanée comprise) ; `test_derniere_place_deux_arbitres` (un 201, un 422
  `complet`) ; `test_refus_par_code` (paramétré).
- [ ] **Étape 2** : code, droits, `make generate` ; tests verts ; cocher ; commit
  `feat(api): ajoute à l'accueil un joueur connu`.

### Tâche 4 : profil créé sur place et doublons

**Fichiers :** modifier `inscriptions/admin/{urls,views,serializers}.py`
- Test : `admin/tests/test_profils.py`

**Interfaces :**
- Consomme : `proches`, `creer_sur_place`, `verifier_majorite`, la tâche 3.
- Produit : `POST T/proches` → `{ joueurs: AdminJoueur[] }` ; `POST T/inscriptions { jeu, envoi, certifie?, nouveau:
  { pseudo, identifiant: { plateforme, identifiant } | null, nom?: { prenom, nom }, majeur_verifie, ecartes: number[] } }`
  → la réponse de la tâche 3, ou 409 `{ genre: 'proches'; proches: AdminJoueur[] }`.

Règles : `joueur` **ou** `nouveau`, `envoi` (UUID) obligatoire. Sous verrou du tournoi :
1. `envoi` déjà servi (cache, clé `accueil:envoi:<uuid>` → joueur, 24 h, posée avant la validation ; ignorée si le
   joueur n'existe pas) : la réponse de ce profil, rien de créé ;
2. un proche absent d'`ecartes` (vus et écartés, 20 au plus) : 409 ; couvre deux arbitres et un cache perdu ;
3. création. `nom` sans `majeur_verifie` : 422. Sans vérification : profil seul, `a-verifier`. Avec : profil, majorité
   au journal, inscription, dans **une** transaction ; un refus annule tout. Pseudo 40 caractères au plus.

- [ ] **Étape 1** : tests : `test_sans_verification_profil_bloque_non_inscrit` ;
  `test_profil_non_verifie_public_nulle_part` (fiche 404, annuaire, recherche, participants, lien court) ;
  `test_nom_sans_verification_422` ; `test_verifie_inscrit` ; `test_proches_sans_effet` ;
  `test_doublon_non_ecarte_409` (pseudo, identifiant de jeu) ; `test_ecartes_cree_un_second_profil` ;
  `test_meme_envoi_deux_fois_un_profil` ; `test_deux_creations_simultanees_un_profil` ;
  `test_epreuve_complete_ne_laisse_aucun_profil` ; `test_journal_sans_pseudo` ; 422 sans recopie de la valeur.
- [ ] **Étape 2** : code, droits, `make generate` ; tests verts ; cocher ; commit
  `feat(api): crée un profil sur place et signale les doublons`.

### Tâche 5 : liste collée

**Fichiers :** modifier `inscriptions/admin/{urls,views,serializers}.py`
- Test : `admin/tests/test_liste_collee.py`

**Interfaces :**
- Consomme : `analyser_liste`.
- Produit : `POST T/liste` → `{ lignes: { saisie; etat: 'connu' | 'nouveau' | 'ambigu' | 'age-a-verifier';
  candidats: AdminJoueur[] }[] }`, rien écrit.

Limites : **256 lignes non vides**, 40 caractères par ligne, `texte` 12 000 au plus, corps borné avant lecture ; au-delà
422, rien analysé. L'inscription passe ensuite par `T/inscriptions`, **une requête par personne** : ni création ni
majorité en masse.

- [ ] **Étape 1** : tests : `test_les_quatre_etats` (l'âge à vérifier ne dit que le pseudo) ;
  `test_lignes_vides_et_doublons_de_la_liste` ; `test_257_lignes_ou_ligne_trop_longue_422` ;
  `test_corps_trop_gros_refuse` ; `test_analyse_n_ecrit_rien` ; `test_requetes_constantes`.
- [ ] **Étape 2** : code, droits, `make generate` ; tests verts ; cocher ; commit
  `feat(api): analyse une liste de pseudos collée`.

### Tâche 6 : clore l'accueil

**Fichiers :** modifier `inscriptions/admin/{urls,views,serializers}.py`
- Test : `admin/tests/test_cloture.py`

**Interfaces :**
- Consomme : `clore_accueil`, `ecrire_une_fois`.
- Produit : `POST T/cloture { jeu, retirer_absents }` → 200 `AdminAccueil`.

Règles : « déjà atteint » = accueil clos et, si `retirer_absents`, plus aucun absent. Quelqu'un pointé ou ajouté depuis
la lecture : 409, rien retiré.

- [ ] **Étape 1** : tests : `test_retirer_absents_garde_les_presents` ; `test_sans_retrait_rien_ne_part` ;
  `test_pointage_entre_lecture_et_cloture_409` ; `test_rejouee_200_sans_journal` ; `test_epreuve_tiree_422` ;
  `test_jeu_hors_tournoi_404`.
- [ ] **Étape 2** : code, droits, `make generate` ; tests verts ; cocher ; commit
  `feat(api): clôt l'accueil et retire les absents`.

### Tâche 7 : QR de réclamation

**Fichiers :** créer `reclamations/admin/{__init__,qr,qr_services}.py` ; modifier `inscriptions/admin/urls.py`
- Test : `inscriptions/admin/tests/test_qr.py`

**Interfaces :**
- Consomme : `creer_qr` (48 heures, usage unique, empreinte seule, annule les précédents), `QrReclamation`.
- Produit : `qr_services.annuler(joueur) -> int` (pose `annule_le` ; aucun service 5a ne le fait) ; `POST joueurs/{id}/qr`
  → 201 `{ code, expire_le }` (le lot 9 compose `/r/<code>`) ; profil avec compte, masqué ou fondu : 422
  `non-reclamable` ; `DELETE` → 204, sans journal si aucun QR actif.

Règles : permis pour une personne bloquée (c'est la voie vers l'accord, qui reste au responsable). Le code n'est rendu
qu'une fois ; réponse perdue : un nouveau `POST` le remplace. Jamais journalisé (`apres={"expire_le": …}`).

- [ ] **Étape 1** : tests : `test_code_absent_de_la_base_du_journal_et_des_logs` (`caplog`) ;
  `test_expire_a_48_heures` (`lire_qr` une seconde avant et à l'instant) ; `test_recreer_annule_le_precedent` ;
  `test_annule_le_code_ne_vaut_plus` ; `test_annuler_deux_fois_204` ; `test_profil_avec_compte_masque_ou_fondu_422` ;
  `test_reclamer_ne_donne_pas_l_accord` ; `test_droits` ; `test_no_store`.
- [ ] **Étape 2** : code, droits, `make generate` ; tests et `make typecheck` verts ; cocher ; commit `feat(api): crée et annule un QR de réclamation`.

---

### Tâche 8 : vérification du lot

**Fichiers :** aucun nouveau (corrections dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/api/apps/inscriptions apps/api/apps/reclamations apps/api/apps/administration"`.
- [ ] `make coverage-diff BASE=feature/administration-competitions` : 100 % du code modifié.
- [ ] `make check-generated` et `make migrations-check` (aucune migration).
- [ ] e2e : sans objet (aucune page) ; la CI de la PR reste le juge.
- [ ] `make devteam-perimetre LOT=4-api-accueil PLAN=docs/superpowers/plans/administration-competitions/4-api-accueil.md BASE=origin/feature/administration-competitions` :
  « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, routes et types livrés pour
  les lots 9 et 10, points à signaler.
