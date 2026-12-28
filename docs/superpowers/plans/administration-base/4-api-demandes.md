# Administration, API des demandes — Plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche, tests d'abord.

**Objectif** : l'API du panel sert la file « À traiter », les messages, les tâches en échec, les signalements et les
réclamations de profil avec leurs preuves, sans qu'un signalement se devine hors de la commission.

**Architecture** : vues minces sur les services du lot `1-demandes` et de la 5a. Aucun modèle ni page.

**Spec** : `docs/superpowers/specs/2026-12-28-6b-administration-competitions-base.md` (§ 7, 8, 10, 13, 16 « Organisation
du travail » ; elle fait autorité). Mission `administration-base`, lot `4-api-demandes` sur 16.

Critères du § 13 côté API : signalement invisible ; réclamation acceptée, refusée, concurrente, fusion bloquée.

## Exécution

- **Mission** : `administration-base` · **Issue** : à compléter au lancement
- **Branche** : `feature/administration-base-4-api-demandes` · **Base** : `feature/administration-base` · **Profil** : complet
- **Dépendances** (à fusionner avant) : `1-demandes`.
- `make` dans le worktree du lot. Un commit par tâche, Conventional Commits en français, une ligne, sans trailer ni
  mention d'IA ; jamais sur `develop`, `main` ni la branche de mission, ni `--force`, ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** File « À traiter » · `feature/administration-base-4-api-demandes`
- [ ] **Tâche 2** Fiche d'une demande et consultation d'un signalement
- [ ] **Tâche 3** Prise en charge, notes, clôture, relance
- [ ] **Tâche 4** Fiche d'une réclamation et preuve
- [ ] **Tâche 5** Décision sur une réclamation
- [ ] **Tâche 6** Secret des signalements, droits et schéma d'ensemble
- [ ] **Tâche 7** Vérification du lot

> Reprise : (vide)

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Chaque route a sa ligne dans `tests/droits_attendus.py` de son app : demandes et reclamations (4), personnes (5), structures (16), administration (6).
- Secret des signalements : hors de la commission, ni liste, ni nombre, ni filtre, ni recherche, ni journal, ni e-mail en échec n'en trahit l'existence ; 404 identique à celui d'une clé inconnue. Aucun numéro qui se suit n'est rendu : `Demande.cle` est un UUID, et les identifiants du journal ne sont pas servis.
- Journal d'un signalement : toujours `reserve=True` ; `ecriture.enregistrer` (6a) n'est jamais employé sur un signalement. L'export du journal ne contient jamais d'entrée réservée, même pour un membre de la commission.
- Compter, lister et chercher des demandes passe par `demandes.lecture.visibles(utilisateur)`, qui tient compte d'un membre écarté.
- Une seule route de comptes : `GET /admin/demandes/resume` → `{ ouvertes, urgentes, types: { [type]: { ouvertes, urgentes } } }`, limitée à ce que la session voit. Pas de `…/compteurs`.
- Preuve : octets servis par la route de l'API sous session, droit relu et consultation journalisée à chaque lecture, `no-store`, type exact, 404 si effacée. Ni adresse signée, ni adresse du stockage.
- La commission sans droit BASE choisit la communauté d'un lien à contrôler dans une liste servie par ce lot. Une réclamation rend `profil.id`. L'API n'écrit à aucun visiteur.
- Les services du lot 1 journalisent eux-mêmes, une entrée par geste : la vue n'en ajoute pas. La raison d'un échec est le code `motif`, jamais le texte de l'erreur.
- Les fichiers `reclamations/admin/qr*.py` de la 6b restent tels quels.

## Fichiers du lot (exclusifs)

Aucun composant.

- `apps/api/apps/demandes/admin/**` [nouveau]
- `apps/api/apps/reclamations/admin/**` (le paquet et les `qr*.py` de la 6b existent : **gardés tels quels**)
- `apps/api/openapi.yaml` (généré : `make generate`)
- `apps/web/src/api/schema.d.ts` (généré : `make generate`)
- `apps/api/apps/demandes/tests/droits_attendus.py` [nouveau] (ajout à la spec : contrat du lot 18 de la 6a)
- `apps/api/apps/reclamations/tests/droits_attendus.py` [nouveau] (idem)
- `docs/superpowers/plans/administration-base/4-api-demandes.md` (ce plan : Avancement)

## Fichiers en lecture seule

Tout le reste, dont `demandes` hors `admin/` et `droits_attendus.py`, `reclamations/{models,services,lecture}.py`, `contact`,
`courriel`, `administration`, `inscriptions/admin/**` (routes du QR). Besoin d'y toucher → **s'arrêter et le signaler
dans l'issue**.

## À vérifier au lancement

Lire le plan `1-demandes`, ses « Arbitrages reçus » et son code. « (supposé) » : hors du contrat § 16. Un nom différent
se suit ; une fonction **absente** arrête la tâche, jamais recodée dans une vue.

- `demandes.models.Demande(type, objet, etat, personne, urgente_le, decision)`, `Note`, date de réception.
- `Demande.cle` (supposé), UUID aléatoire unique, **indispensable** : un numéro qui se suit montre les signalements par
  ses trous. Absent : arrêter à la tâche 1.
- Valeurs de `type` et de `decision`.
- `demandes.lecture.signalements(utilisateur)` ; `demandes.lecture.visibles(utilisateur)` (supposé).
- `demandes.sources.decrire(demande)` (supposé) ; comment `etat` suit la source (réclamation tranchée, rivales, renvoi).
- `demandes.services.{prendre, attribuer, noter, clore, relancer, controle_lien}` (supposés) : verrous, refus, journal
  déjà inscrit ou non (**une** entrée par écriture, `reserve=True` pour un signalement).
- Tâches en échec : la source écarte, hors commission, les e-mails d'un signalement (`contact_accuse` compris, lié par
  `Message.envois`) et l'avis à la commission.
- `contact.models.{Message, Objet}` ; champs du lien d'une communauté (lot 2).
- 5a : `reclamations.models.{Demande, QrReclamation}` ; `reclamations.services.{examiner, accepter, refuser,
  apercu_fusion, FusionRefusee}` ; `reclamations.lecture.premier_tournoi` ; `capture` vidée à l'effacement.
- 6a : `VueAdmin` (`permission`, `sans_journal` sur l'instance), `droits.{Permission, autorise, commission}`,
  `journal.inscrire`, `ecriture.{version_de, Conflit, VersionAbsente}`, montage des `admin/urls.py`,
  `tests/outils.ouvrir_panel`, `ListeAdmin` (50), 422 `{champs}`.

## Décisions

**Visibilité, une seule porte.** Toute route part de `visibles(utilisateur)` ; une réclamation, de
`autorise(RECLAMATIONS)`. Types : message, affiliation, référencement → `MESSAGES` ; réclamation → `RECLAMATIONS` ;
lien → `LIENS` ; tâche → `TACHES` ; signalement → `commission`, jamais déduit d'un rôle. Aucune vue ne lit
`Demande.objects` directement.

**404 uniforme.** Clé inconnue, signalement hors commission, type sans droit : **même 404, corps et en-têtes compris**,
en lecture comme en écriture. Ordre : rôle et session (`VueAdmin`), recherche dans `visibles`, puis
`If-Match`, puis le corps : ni 428, ni 422, ni 409 ne précèdent la recherche.

**Droit des vues `demandes`** : `permission = tuple(Permission)` : un rédacteur de la commission lit ses signalements.
Sans type visible : file vide, pas de 403.

**Routes** (préfixe `/api/v1/admin`) :

| Route | Méthode | Droit | Version |
|---|---|---|---|
| `demandes?type=&personne=&etat=&page=` | GET | types visibles | — |
| `demandes/{cle}` | GET | idem | — |
| `demandes/{cle}/prise`, `…/attribution`, `…/cloture`, `…/repondu` | POST | idem | `If-Match` |
| `demandes/{cle}/notes` | POST | idem | création |
| `demandes/{cle}/relance` | POST | `TACHES` | `If-Match` |
| `demandes/{cle}/controle-lien` | POST | commission | création |
| `reclamations/{reference}` | GET | `RECLAMATIONS` | — |
| `reclamations/{reference}/preuve?j=` | GET | `RECLAMATIONS` | — |
| `reclamations/{reference}/acceptation`, `…/refus` | POST | `RECLAMATIONS` | `If-Match` |

Aucune réponse ne porte de clé primaire de demande, note, message, envoi ni journal (référence de réclamation :
aléatoire, 5a).

**Réponse à un visiteur** : elle part de la boîte de la fédération (§ 8). **L'API n'écrit à aucun visiteur** et rend la
seule adresse (le lot 9 fait un `mailto:` sans sujet ni corps). Aucune fiche ne cite une autre demande, même de la même
adresse (ni « précédents messages », ni compteur).

**Preuve** : § 8, « aucune adresse directe du stockage » : `adresse_capture` (5a, adresse S3) n'est **pas** servie. La fiche rend l'adresse de l'API, sans signature ;
la route revérifie session et droit à chaque lecture, puis sert les octets.

**Journal** : lire un signalement (toute réponse qui porte son contenu, 409 compris) inscrit `consultation`,
`reserve=True`, dans une transaction, **à chaque fois**. Lire une réclamation ou sa preuve inscrit `consultation` ou
`consultation-preuve`. Jamais le texte d'une note, d'un message ou d'une preuve, ni une adresse.

**Décision définitive** : les services 5a verrouillent joueur, compte, puis demandes. La vue **ne verrouille rien avant
eux** (donc pas `ecriture.enregistrer`) : version comparée sans verrou, service ; refus « déjà tranchée » relu : même
décision et motif → 200 sans écriture ni e-mail (`sans_journal`), sinon 409. Les e-mails partent des services.

## Contraintes globales

- Test d'abord, vu en échec. Aucun mock de la base ni de l'ORM ; services et fabriques ; Redis et S3 réels. Jamais de
  code de production plié à un test. 100 % du code modifié couvert. Ni `retry` ni `sleep`. `make` seulement.
- `filterwarnings = error`, `mypy` strict, `ruff` avec `S`. Données manifestement inventées (signalement : « contenu
  d'essai »), adresses en `.example`. Aucune dépendance, réglage ni migration.
- Tout commit qui change l'API lance `make generate`, commite les fichiers générés et complète `droits_attendus.py`.
- Schéma : composants préfixés `Admin` ; le mot « mineur » n'y paraît pas.
- Aucune interface : e2e et contrôle visuel à 375, 768, 1024, 1440 et 1920 px aux lots 9 et 11.

## Points de revue

1. **Secret des signalements** : total, pagination, tri, filtres, personnes, 404, 428, 409, nombre de requêtes, e-mails
   en échec : rien ne change hors commission, super administrateur compris, quand il en existe.
2. **Preuves** : droit relu à chaque fois, aucune adresse de stockage, consultation journalisée, effacée → 404.
3. **Décision** : deux personnes, double clic, rivales : un rattachement, chaque e-mail une fois ; conflit : rien
   d'écrit.
4. **Visiteur** : aucune autre demande dans une fiche ; aucun e-mail envoyé par ces routes.
5. **E-mails en échec** : jamais `texte`, `html` ni `sujet` ; adresse masquée, **y compris dans `erreur`**.
6. **Mineurs** : strict nécessaire ; nom et e-mail derrière `MINEURS`.

---

### Tâche 1 : file « À traiter »

**Fichiers :** créer `apps/api/apps/demandes/admin/{__init__,urls,views,serializers,lecture}.py`,
`demandes/tests/droits_attendus.py`
- Test : `demandes/admin/tests/{__init__,outils,test_liste,test_secret_liste}.py`

**Interfaces :**
- Consomme : `visibles`, `signalements`, `sources.decrire`, `VueAdmin`.
- Produit (lu par le lot 9) :

```ts
type AdminPersonne = { id: number; nom: string };
type AdminDemande = { cle: string; type: string; reference: string; titre: string; etat: 'nouvelle' | 'en-cours' | 'close';
  recue_le: string; urgente: boolean; personne: AdminPersonne | null; reclamation: string | null };
type AdminFile = ListeAdmin<AdminDemande> & { filtres: { types: string[]; personnes: AdminPersonne[] } };
// GET demandes/resume
type AdminResume = { ouvertes: number; urgentes: number; types: Record<string, { ouvertes: number; urgentes: number }> };
```

Règles : sans `etat`, les non closes. Tri en base : urgentes d'abord, puis réception la plus ancienne, puis `pk`.
`personne` : `moi`, `aucune` ou un identifiant. `type` non visible **ou inexistant** : 200, liste vide, à l'identique.
`types` et `personnes` se déduisent des droits, jamais des données. Ligne d'un signalement : `titre` « Signalement », la
référence, rien du message. Lire la file n'inscrit rien au journal.

- [ ] **Étape 1** : tests, vus en échec : `test_forme_exacte_des_cles` ; `test_types_par_permission` ;
  `test_urgentes_puis_anciennes` ; `test_filtres` ; `test_cinquante_par_page` ;
  `test_file_identique_avec_ou_sans_signalement` (super-admin hors commission : corps **à l'octet** et nombre de requêtes,
  0 puis 60 signalements, chaque page et filtre) ; `test_type_signalement_comme_un_type_inconnu` ;
  `test_la_commission_les_voit` (rédacteur compris) ; `test_resume_selon_la_session` (corps identique avec ou sans signalement hors commission) ; `test_requetes_constantes` ; `test_anonyme_404`.
- [ ] **Étape 2** : code, `droits_attendus.ATTENDU`, `make generate`.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/demandes`, `make check-generated` ; cocher ; commit
  `feat(api): sert la file des demandes à traiter`.

### Tâche 2 : fiche d'une demande

**Fichiers :** modifier `demandes/admin/{urls,views,serializers,lecture}.py`
- Test : `demandes/admin/tests/{test_fiche,test_fiche_signalement,test_fiche_tache}.py`

**Interfaces :**
- Produit : `GET demandes/{cle}` → `FicheAdmin<AdminDemandeFiche>`, `AdminDemande` et
  `{ actions: string[]; decisions: string[]; notes: { auteur: string; le: string; texte: string }[]; decision: string | null;
  message: { nom; courriel; objet; texte; media; page_concernee; langue } | null;
  tache: { genre: 'courriel' | 'releve'; raison: string; destinataire: string | null; essais: number } | null;
  lien: { communaute: number; adresse; ouvert: boolean; controle_le: string | null; a_refaire: boolean } | null }`.
  `version` = `version_de` de `{etat, personne, decision}`.

Règles : `message` pour signalement, affiliation, référencement et message ; `page_concernee` en texte. `actions` et
`decisions` se calculent des droits et de l'état (signalement : ni `repondu` ni réponse). `destinataire` masqué
(`a***@domaine.example`) ; toute adresse dans `raison` masquée de même, raison tronquée à 500. Signalement : `consultation`
réservée au journal.

- [ ] **Étape 1** : tests : `test_fiche_message` ; `test_fiche_ne_cite_aucune_autre_demande` (même adresse : un message
  et un signalement ; corps identique avec ou sans le second) ; `test_404_identique` (inconnue, signalement hors
  commission, type sans droit : statut, corps, en-têtes) ; `test_chaque_lecture_d_un_signalement_au_journal_reserve` (deux
  GET, deux entrées ; invisibles dans `journal.visibles` d'un super-admin hors commission ; aucune valeur en clair) ;
  `test_lecture_refusee_n_inscrit_rien` ; `test_membre_retire_404_a_la_requete_suivante` ;
  `test_tache_sans_texte_ni_sujet_et_adresses_masquees` (erreur SMTP qui recopie l'adresse) ;
  `test_envois_d_un_signalement_404_hors_commission` (e-mail à la fédération, accusé et avis en échec, absents aussi de
  la file d'un super-admin).
- [ ] **Étape 2** : code, droits, `make generate` ; vert ; cocher ; commit `feat(api): sert la fiche d'une demande et trace la lecture d'un signalement`.

### Tâche 3 : prise en charge, notes, clôture, relance

**Fichiers :** modifier `demandes/admin/{urls,views,serializers}.py` ; créer `demandes/admin/ecriture.py`
- Test : `demandes/admin/tests/{test_prise,test_notes,test_cloture,test_relance,test_lien,test_concurrence}.py`

**Interfaces :**
- Consomme : `prendre`, `attribuer`, `noter`, `clore`, `relancer`, `controle_lien`.
- Produit : `POST …/prise {}`, `…/attribution {personne: number | null}`, `…/notes {texte}`, `…/cloture {decision}`,
  `…/repondu {}`, `…/relance {}` → 200 la fiche ; `…/controle-lien {communaute: number}` → 204.

Règles : sous verrou de la demande : version absente 428 ; **état demandé déjà atteint** (prise par moi, close avec la
même décision, envoi déjà reparti) : 200 sans écriture ni journal ; version périmée 409 `{actuel, auteur, le}` ; sinon
écrire. Attribution : seulement à une personne qui verrait la demande (signalement : un membre), sinon 422 `personne`.
Clôture : `decision` de la liste du lot 1 ; `repondu` la pose, message seul. Réclamation : `cloture` 404, elle se tranche à la
tâche 5 ; sa prise appelle `examiner`. Note : 1 à 2 000 caractères ; au journal, le fait seul. Lien à contrôler : depuis
un signalement seul ; aucune mention de lui, de son auteur ni de la personne ; journal `reserve=True` ; déjà ouvert : 204,
rien de plus.

- [ ] **Étape 1** : tests : `test_deux_personnes_une_seule_prise` (`transaction=True`, une 200, une 409) ;
  `test_double_envoi_une_entree` ; `test_ecriture_sur_signalement_hors_commission_404` (chaque route, avec et sans
  `If-Match`, corps valide et invalide : identique à une clé inconnue, rien écrit, rien au journal) ;
  `test_attribuer_un_signalement_hors_commission_422` ; `test_note_sans_texte_au_journal` ;
  `test_cloture_d_un_message_n_envoie_rien` (`mail.outbox` vide) ; `test_cloture_deux_fois_une_entree` ;
  `test_relance_remet_en_file_une_fois` ; `test_relance_sans_taches_404` ; `test_relance_releve` ;
  `test_lien_a_controler_ne_dit_rien_du_signalement` (file et fiche d'un modérateur, journal visible) ;
  `test_sans_csrf_403`.
- [ ] **Étape 2** : code, droits, `make generate` ; vert ; cocher ; commit `feat(api): prend en charge, note et clôt les demandes`.

### Tâche 4 : fiche d'une réclamation et preuve

**Fichiers :** créer `reclamations/admin/{urls,views,serializers,lecture}.py`, `reclamations/tests/droits_attendus.py`
- Test : `reclamations/admin/tests/{__init__,test_fiche,test_preuve}.py`

**Interfaces :**
- Consomme : modèles 5a, `premier_tournoi`, `apercu_fusion`.
- Produit :

```ts
type AdminReclamation = { reference: string; origine: 'formulaire' | 'qr'; etat: 'envoyee' | 'en-examen' | 'acceptee' | 'refusee';
  motif: string | null; envoyee_le: string; decidee_le: string | null; conflit_le: string | null;
  profil: { id: number; pseudo: string; slug: string; gamertags: Record<string, string>; jeux: string[]; tournoi: { nom: string; jour: string } | null };
  demandeur: { pseudo: string | null; inscrit_le: string; courriel: string | null }; motifs: string[];
  preuves: { identifiant: string; temoin: string; message: string; capture: string | null };
  fusion: { conflits: string[]; reprises: number } | null; rivales: number };
```

  `GET reclamations/{reference}` → `FicheAdmin<AdminReclamation>`, `version` de `{etat, motif}`.

Règles : `courriel` seulement avec `MINEURS` ; jamais date de naissance, responsable, téléphone ni accord. Profil ou
demandeur mineur : aucun nom. `fusion` nulle si le demandeur n'a pas d'autre profil. `gamertags` à la forme réelle du
modèle. Preuve : sans session ou sans droit, 404 ; capture vide ou
effacée : 404 et `capture` nulle. Réponse : octets lus puis fichier fermé, `Content-Type` `image/jpeg` ou `image/png`,
`Content-Disposition: inline` au nom neutre, `nosniff`, `Content-Security-Policy: default-src 'none'; sandbox`,
`no-store`.

- [ ] **Étape 1** : tests : `test_forme_exacte` ; `test_courriel_seulement_avec_la_permission` ;
  `test_aucune_date_ni_responsable` ; `test_fusion_bloquee_annonce_les_conflits` ; `test_droits` (organisateur et
  rédacteur 403 ou 404 selon `VueAdmin`) ; `test_preuve_servie_et_journalisee_a_chaque_fois` ;
  `test_aucune_adresse_de_stockage` (ni corps ni en-têtes : bucket, `prive/`, `X-Amz`) ;
  `test_preuve_sans_session_404` ; `test_droit_retire_apres_la_fiche_refuse` ; `test_capture_effacee_404` ;
  `test_journal_sans_preuve`.
- [ ] **Étape 2** : code, droits, `make generate`.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/reclamations` ; cocher ; commit
  `feat(api): sert une réclamation et sa preuve aux examinateurs`.

### Tâche 5 : décision sur une réclamation

**Fichiers :** modifier `reclamations/admin/{urls,views,serializers}.py`
- Test : `reclamations/admin/tests/{test_decision,test_concurrence}.py`

**Interfaces :**
- Consomme : `accepter`, `refuser`, `FusionRefusee`.
- Produit : `POST reclamations/{reference}/acceptation {}` et `…/refus {motif}` → 200 la fiche ; fusion refusée : 422
  `{champs: {decision: ['fusion-impossible']}}`.

Règles : `motif` obligatoire au refus, de la liste 5a (`motifs`). Une écriture, une entrée de journal
(objet la demande, `apres={"etat", "motif"}`). Aucune route n'annule ni ne change une décision. La vue ne crée aucun
e-mail.

- [ ] **Étape 1** : tests : `test_accepter_rattache_une_fois` ; `test_refuser_avec_motif` ; `test_refus_sans_motif_422` ;
  `test_meme_decision_rejouee_sans_second_courriel` ; `test_decision_contraire_409` ;
  `test_rivales_refusees_et_sorties_de_la_file` ; `test_fusion_bloquee_422_rien_ecrit_ni_envoye` ;
  `test_deux_personnes_un_courriel` (`transaction=True`, `Barrier(2, timeout=10)`) ; `test_droit_retire_403`.
- [ ] **Étape 2** : code, droits, `make generate` ; vert ; cocher ; commit `feat(api): tranche une réclamation une seule fois`.

### Tâche 6 : secret, droits et schéma d'ensemble

**Fichiers :**
- Test : `demandes/admin/tests/{test_secret,test_droits,test_schema}.py`
- Modifier au besoin : les vues et sérialiseurs du lot

- [ ] Tests : `test_toute_route_identique_avec_ou_sans_signalement` (parcourt les `urlpatterns` ; une route hors tableau
  échoue ; super-admin et modérateur hors commission) ; `test_chaque_route_et_role` ;
  `test_toute_ecriture_laisse_une_entree` ; `test_aucune_cle_primaire_de_demande` ; `test_schema_sans_le_mot_mineur` ;
  `inscriptions/admin/tests/test_qr.py` (6b) vert, `qr*.py` inchangés.
- [ ] `make typecheck` ; cocher ; commit `test(api): prouve le secret des signalements et les droits des demandes`.

---

### Tâche 7 : vérification du lot

**Fichiers :** aucun nouveau.

- [ ] `make lint`, `make typecheck` verts.
- [ ] `make test-cible T="apps/api/apps/demandes apps/api/apps/reclamations apps/api/apps/inscriptions apps/api/apps/administration"`.
- [ ] `make coverage-diff BASE=feature/administration-base` : 100 % du code modifié.
- [ ] `make check-generated`, `make migrations-check` (aucune) ; e2e sans objet.
- [ ] `make devteam-perimetre LOT=4-api-demandes PLAN=docs/superpowers/plans/administration-base/4-api-demandes.md BASE=origin/feature/administration-base` :
  « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, commits, commandes, routes et types livrés aux lots 6 et 9.
