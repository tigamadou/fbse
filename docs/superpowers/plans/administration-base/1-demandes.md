# File « À traiter » : app `demandes` — Plan d'implémentation

> Tâche par tâche, tests d’abord.

**Objectif** : aucune demande sans réponse ; les signalements pour la seule commission de discipline.

**Architecture** : app `demandes`, une ligne de suivi par objet (état, personne, dates ; **aucune copie des données**).
Chaque app déclare ses sources dans `demandes.py`. Routes au lot 4.

**Spec** : `docs/superpowers/specs/2026-12-28-6b-administration-competitions-base.md` (§ 8, 12, 13 ; § 16 « Mission
6c », qui fait autorité). Mission `administration-base`, lot `1-demandes`.

## Exécution

- **Mission** : `administration-base` · **Issue** : à compléter au lancement
- **Branche** : `feature/administration-base-1-demandes` · **Base** : `feature/administration-base` · **Profil** : api
- **Dépendances** (à fusionner avant) : aucune.
- Un commit par tâche : une ligne, Conventional Commits en français, sans
  trailer ni mention d'IA. Jamais sur une branche protégée, ni `--force`, ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Modèles et visibilité
- [ ] **Tâche 2** Sources et synchronisation
- [ ] **Tâche 3** Prise en charge, notes, clôture et signalements
- [ ] **Tâche 4** Tâches en échec
- [ ] **Tâche 5** Réclamations : comparaison, preuve et durée
- [ ] **Tâche 6** Avis et durées des signalements
- [ ] **Tâche 7** Rappels du matin
- [ ] **Tâche 8** Vérification du lot

> Reprise : (vide)

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Secret des signalements : hors de la commission, ni liste, ni nombre, ni filtre, ni recherche, ni journal, ni e-mail en échec n'en trahit l'existence ; 404 identique à celui d'une clé inconnue. Aucun numéro qui se suit n'est rendu : `Demande.cle` est un UUID, et les identifiants du journal ne sont pas servis.
- Journal d'un signalement : toujours `reserve=True` ; `ecriture.enregistrer` (6a) n'est jamais employé sur un signalement. L'export du journal ne contient jamais d'entrée réservée, même pour un membre de la commission.
- Compter, lister et chercher des demandes passe par `demandes.lecture.visibles(utilisateur)`, qui tient compte d'un membre écarté.
- Commission vide : l'avis d'un signalement ne part qu'aux membres ; un rappel quotidien « la commission n'a aucun membre » part aux super administrateurs tant qu'elle est vide, signalement ou non. Remplace la règle de la 6a.
- Réclamation traitée : effacée 12 mois après la décision, avec ses notes. Un signalement ouvert n'est jamais effacé. Durée d'un profil créé à l'accueil et jamais réclamé : à fixer par le porteur ; rien n'est purgé d'ici là.
- `compter(utilisateur)` rend aussi le détail par type visible (`types`), que le lot 4 sert. Décisions d'un signalement : « sans-suite », « mesure-prise », « transmis », à confirmer par la commission de discipline.
- `Demande.pour(objet)` retrouve la demande d'un message ou d'une réclamation. `echecs.noter_echec` enregistre un relevé en échec (lot 3 l'emploie).
- `ecarter` un membre visé par un signalement : il ne le voit plus ; l'avis de réception (référence et date) lui est déjà parvenu. À confirmer par le porteur.

## Fichiers du lot (exclusifs)

- `apps/api/apps/demandes/**` [nouveau]
- `apps/api/apps/contact/**`
- `apps/api/apps/reclamations/**`
- `apps/api/apps/courriel/**`
- `apps/api/apps/administration/droits.py`
- `apps/api/apps/administration/tests/test_droits.py`
- `apps/api/apps/administration/tests/test_commission.py`
- `apps/api/apps/parametres/tests/test_contact.py`
- `docs/superpowers/plans/administration-base/1-demandes.md` (ce plan : Avancement)

## Fichiers en lecture seule

Tout le reste. Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## À vérifier au lancement

- `administration.droits`, `journal.{inscrire(…, reserve), visibles}`, modèles et fabriques 6a ; `classements.services.relever`
- `reclamations.models.Demande` (`reference`, `etat`, `origine`, `decidee_le`, `conflit_le`, `capture`)
- `reclamations.services.{accepter, refuser, apercu_fusion, adresse_capture}` ; `reclamations.tasks` (`purger_captures`,
  tâche `reclamations-purges`)
- `accepter` refuse les rivales par `save` ligne à ligne (les signaux en dépendent)
- `contact.services.purger` ; `contact.courriels` (6a : avis aux super administrateurs si commission vide) ;
  `parametres/tests/test_contact.py::test_commission_vide_aux_super_administrateurs`

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM ; fabriques et services. Ni `retry` ni
  `sleep`. Jamais de code de production plié à un test. 100 % du code modifié couvert. Commandes par `make`.
- `filterwarnings = error`, `mypy` strict, `ruff` avec `S`. Données inventées, adresses en `.example` ; un signalement
  de test dit « message de test ». Aucune dépendance ni route (`openapi.yaml` inchangé).
- Journaux techniques : des clés seulement.

## Points de revue

1. **Secret des signalements** : liste, compteurs, lecture, journal, e-mails en échec, rappels. Filtre en SQL, dans le
   gestionnaire et `lecture`, jamais en Python après coup.
2. **Effacement** : objet supprimé → ligne et notes supprimées ; signalement ouvert jamais effacé.
3. **Tâches en échec** : ni arguments, ni trace, ni message d'exception, ni `EnvoiCourriel.erreur`.

Pas d’interface.

---

### Tâche 1 : modèles et visibilité

**Fichiers :** créer `apps/api/apps/demandes/{__init__,apps,models,types,lecture}.py`,
`migrations/{__init__,0001_initial}.py`, `tests/{__init__,fabriques,test_modele,test_visibilite}.py`.

**Interfaces — Produit** (lu par les lots suivants) :

```python
class Demande:
    cle: UUID unique, uuid4          # seul identifiant servi : un numéro qui se suit trahirait les lignes cachées
    type: "signalement"|"reclamation"|"affiliation"|"referencement"|"message"|"lien"|"tache"
    source: str ; objet_id: str      # jamais servis
    reservee: bool                   # commission seule
    etat: "nouvelle"|"en-cours"|"close" ; personne: FK Utilisateur SET_NULL null
    recue_le ; urgente_le null ; close_le null ; decision: str blank ; lien_signale: bool ; prevenu_le null
    ecartes: M2M Utilisateur
    objects = gestionnaire SANS les réservées ; toutes = Manager()
    objet -> Model | None            # l'objet de la source
    @classmethod pour(cls, objet) -> Demande | None   # la plus récente, par `objects` : jamais une réservée
    libelle_journal() -> str         # "Demande <8 caractères de cle>"
class Note: demande FK CASCADE ; auteur FK SET_NULL null ; texte str(2000) ; le
class TacheEchouee: tache ; erreur str(100) ; le ; resolue_le null        # une ouverte par tâche
class Rappel: utilisateur FK CASCADE ; genre ; jour: date                 # unique ensemble

# types.py : délai d’urgence, permission, décisions (liste fermée)
# signalement : 0 j, commission, ("sans-suite", "mesure-prise", "transmis") (à fixer par la commission)
# message : 5 j, MESSAGES, ("repondu", "sans-suite") ; affiliation, referencement : 10 j, les mêmes et "cree"
# reclamation : 5 j, RECLAMATIONS, () ; lien : urgent si signalé, LIENS, () ; tache : 0 j, TACHES, ()

# lecture.py
def signalements(utilisateur) -> QuerySet[Demande]   # none() hors commission() ; sans les écartées
def visibles(utilisateur) -> QuerySet[Demande]       # types permis non réservés, plus les réservées de la commission
def lire(utilisateur, cle: UUID) -> Demande          # Introuvable : inconnue ou invisible, même exception
def file(utilisateur, *, type=None, personne=None, close=False) -> QuerySet[Demande]
def compter(utilisateur) -> {ouvertes: int, urgentes: int}      # sur `visibles` seul
```

`file` : urgentes d'abord, puis `recue_le`, puis `pk`. `reservee` l'emporte sur la permission.

- [ ] **Étape 1** : `test_modele` (contraintes nommées ; une ligne ouverte par `(source, objet_id)` ; `close_le` si et
  seulement si close) ; `test_gestionnaire_sans_reservees` ;
  `test_le_modele_ne_garde_aucune_donnee` (liste exacte des champs) ; `test_visibilite` (quatre rôles, avec et sans
  commission) ; `test_super_admin_hors_commission` (mêmes résultats et requêtes avec 0
  et 3 signalements) ; `test_lire_reservee_egale_inconnue` ; `test_urgent` ; `test_tri`.
- [ ] **Étape 2** : implémenter ; `make test-cible T=apps/api/apps/demandes`, `make migrations-check`. Commit
  `feat(demandes): tient la file des demandes et cache les signalements`.

### Tâche 2 : sources et synchronisation

**Fichiers :** créer `demandes/{sources,suivi,periodique,tasks}.py`, `contact/demandes.py`,
`reclamations/demandes.py`, `demandes/tests/{test_suivi,test_sources}.py`, `contact/tests/test_demandes.py`,
`reclamations/tests/test_file.py` ; modifier `demandes/apps.py`.

**Interfaces — Produit** (le lot 2 écrit `communautes/demandes.py` sur ce contrat) :

```python
# <app>/demandes.py : SOURCES: tuple[Source, ...]      (modules_des_apps("demandes"))
@dataclass(frozen=True, kw_only=True)
class Source:
    cle: str ; type: str ; modele: type[Model]
    a_traiter: Callable[[], QuerySet]                        # ce qui ouvre une ligne
    recue_le: Callable[[Model], datetime]
    reglee: Callable[[Model, datetime], bool] | None          # None : l'état vit dans demandes
    decrire: Callable[[Collection[str]], dict[str, Resume]]  # par lot, lu à la demande
    reservee: Callable[[Model], bool]                        # défaut : faux
@dataclass(frozen=True) class Resume: titre: str ; reference: str ; raison: str = "" ; destinataire: str = ""
# sources.py
def decrire(demande: Demande) -> Resume
def decrire_toutes(demandes: Sequence[Demande]) -> dict[UUID, Resume]     # une requête par source
# suivi.py
def suivre(source: Source, objet: Model) -> None             # ouvre ou clôt, idempotent
def synchroniser() -> None                                   # écritures en masse, oublis
```

- `reglee` nulle : une seule ligne à vie par objet ; sinon la ligne se clôt quand `reglee(objet, recue_le)` est vrai,
  et une close en laisse ouvrir une neuve.
- `apps.ready` branche `post_save` (`transaction.on_commit(…, robust=True)`) et `post_delete` (ligne supprimée, notes
  en cascade) sur chaque `modele`.
- `synchroniser` n'est **jamais** appelée depuis une requête (sa durée dépendrait des signalements) : tâche
  `demandes-entretien` (`crontab(minute=0)`, `tasks.entretien(maintenant: str | None)`).

| Source | types | `a_traiter` / `reglee` | Résumé |
|---|---|---|---|
| `contact.message` (une par type) | `signalement` (réservée), `affiliation`, `referencement`, `message` (général, presse, partenariat, tournoi) | tous / nulle | libellé de l'objet, référence |
| `reclamations.demande` | `reclamation` | `envoyee`, `en-examen` / acceptée ou refusée | « Réclamation de profil », `REC-…` |

- [ ] **Étape 1** : `test_un_message_ouvre_sa_ligne` (`django_capture_on_commit_callbacks`) ;
  `test_signalement_reserve` ; `test_objet_supprime_ligne_et_notes_supprimees` ; `test_reclamation_tranchee_close`
  (rivale comprise) ; `test_message_clos_ne_rouvre_pas` ; `test_resumes_sans_donnee` ;
  `test_requetes_constantes` (1 et 30 lignes) ; `test_panne_du_suivi_garde_le_message`.
- [ ] **Étape 2** : implémenter ; `make test-cible` des trois apps. Commit
  `feat(demandes): rassemble les messages et les réclamations dans la file`.

### Tâche 3 : prise en charge, notes, clôture et signalements

**Fichiers :** créer `demandes/services.py`, `demandes/tests/{test_actions,test_concurrence,test_signalements}.py` ;
modifier `demandes/lecture.py`.

**Interfaces — Produit** (lot 4) :

```python
class DejaPrise(SaisieRefusee)        # champs {"personne": ["deja_prise"]} ; .personne
def prendre(cle, par) -> Demande ; def liberer(cle, par) -> Demande
def attribuer(cle, a: Utilisateur | None, par) -> Demande   # a doit pouvoir la voir ; None : libère
def noter(cle, texte, par) -> Note
def clore(cle, decision: str, par) -> Demande     # liste de types.py ; type sans décision : {"etat": ["par_la_source"]}
def exiger_libre_ou_mienne(cle, par) -> Demande   # sous verrou
def lire_signalement(cle, par) -> Demande         # inscrit « consultation » au journal, réservé
def ecarter(cle, membre, par) -> None             # membre de la commission visé
def controle_lien(cle, communaute_pk, par) -> None
def valeurs(demande) -> {etat, personne, decision}          # pour version_de
```

- Toutes : atomiques, `lire` d'abord, `select_for_update`. Chaque écriture inscrit **une** entrée au journal (le lot 4
  n'en ajoute pas), `reserve=reservee` : état, personne (clé), décision ; **jamais** le texte d'une note. Une personne
  qui a perdu son droit ne bloque plus.
- **`ecarter`** : `par` membre, `membre ≠ par`. L'écarté ne la voit ni ne la compte plus, perd la prise en charge, ne
  reçoit plus d'e-mail à son sujet. Refus s'il ne resterait aucun membre.
- `controle_lien` : depuis un signalement seul ; ligne `lien` (source `communautes.lien`, `lien_signale`, urgente
  aussitôt), sans note ni renvoi au signalement ; journal **réservé** ; déjà ouverte : devient urgente, sans erreur.
  Source au lot 2 : tester avec une source fabriquée sur un modèle existant.
- Lot 4 : **jamais** `ecriture.enregistrer` (elle inscrit une seconde fois, sans `reserve`).

- [ ] **Étape 1** : `test_deux_prises_une_seule` (`transaction=True`, `Barrier(2, timeout=10)`) ; `test_deux_clotures` ;
  `test_decision_hors_liste_refusee` ; `test_clore_une_reclamation_refuse` ;
  `test_hors_droit_introuvable_et_rien_ecrit` ; `test_une_entree_par_ecriture_sans_texte` ;
  `test_signalement_au_journal_reserve` ; `test_chaque_lecture_inscrite` ; `test_membre_ecarte` ;
  `test_dernier_membre` ; `test_controle_lien_sans_trace_du_signalement`.
- [ ] **Étape 2** : implémenter. Commit `feat(demandes): prend en charge, note et clôt les demandes`.

### Tâche 4 : tâches en échec

**Fichiers :** créer `courriel/demandes.py`, `courriel/migrations/00NN_envoicourriel_motif.py`,
`demandes/{demandes,echecs}.py`, `demandes/tests/test_echecs.py`, `courriel/tests/test_relance.py` ; modifier
`courriel/{models,tasks,services}.py`, `demandes/{apps,services}.py`, `contact/demandes.py`.

**Interfaces — Produit :**

```python
EnvoiCourriel.motif: ""|"destinataire-refuse"|"serveur-injoignable"|"refuse"|"illisible"     # posé par envoyer
# courriel.services
def masquer(adresse: str) -> str                  # "p…@domaine.example"
def relancer_envoi(envoi_id: int) -> None         # échec sans essai prévu ; tentatives à 0 ; on_commit
# demandes.echecs
def noter_echec(tache, erreur, *, le=None) -> TacheEchouee   # aussi pour le lot 3
# demandes.services
def relancer(cle, par) -> Demande                 # type tache ; journal, réservée comprise
```

- `courriel.envoi` (type `tache`) : `a_traiter` = `ECHEC` sans `essai_prevu_le` ; résumé = `type_message`, `raison` =
  motif, `destinataire` masqué. Jamais `sujet`, `texte`, `html` ni `erreur`.
- **Exclus** : `admin-rappel-demandes`, `admin-signalement-echeance` (renvoyés d'eux-mêmes ; leur échec dirait qu'une
  demande attend). **Réservés**, donc masqués hors commission : `contact_signalement` et tout envoi lié
  (`Message.envois`) à un signalement, **accusé de réception compris** (règle dans `contact/demandes.py`).
- `demandes.echec` (source de `demandes/demandes.py`) : `task_failure` des tâches `apps.*` garde nom et **classe** de
  l'exception, jamais `args`, `kwargs`, trace ni message ; `task_success` pose `resolue_le`.
- Relance d'une tâche : seulement un nom de `CELERY_BEAT_SCHEDULE` (`send_task` sans argument) ; `controler`, qui
  n'agit qu'à 6 h, se relance par `classements.services.relever()`. Sinon `{"tache": ["non_relancable"]}`.

- [ ] **Étape 1** : `test_motif_par_exception` ; `test_adresse_masquee_et_rien_d_autre` (erreur qui la recopie) ;
  `test_persistant_en_reprise_absent` ; `test_relance_deux_fois_un_seul_envoi` ;
  `test_envois_d_un_signalement_reserves` ; `test_rappel_en_echec_absent` ;
  `test_tache_en_echec_sans_argument_ni_message` ; `test_deux_echecs_une_ligne` ; `test_releve_relance_hors_6h`.
- [ ] **Étape 2** : implémenter ; `make migrations-check`. Commit
  `feat(demandes): montre et relance les e-mails et les tâches en échec`.

### Tâche 5 : réclamations, comparaison, preuve et durée

**Fichiers :** créer `reclamations/examen.py`, `reclamations/tests/{test_examen,test_conservation}.py` ; modifier
`reclamations/{services,tasks}.py`.

**Interfaces — Produit :**

```python
@dataclass(frozen=True) class Comparaison:
    identifiant; temoin; message                        # déclaré
    pseudo; identifiants: list[str]; depuis             # fiche réclamée
    rivales: list[str]; fusion: Apercu | None; conflit_le; capture: bool
def comparer(demande) -> Comparaison                    # ni e-mail, ni date de naissance, ni nom
def lire_capture(demande) -> tuple[bytes, str] | None   # octets et type MIME ; jamais d'adresse
# reclamations.services
MOIS_DE_CONSERVATION = 12                               # seul réglage ; durée proposée au porteur
def purger_traitees(maintenant: datetime) -> int
```

- Un refus `preuve-insuffisante` ne compte pas dans les trois demandes en 30 jours.
- **Preuves** : la 5a les purge déjà dans `reclamations/tasks.py::purger_captures` (`decidee_le` + 30 jours, tâche
  `reclamations-purges`, 3 h 45) ; la suppression d'une demande (`post_delete`, 5a) efface le fichier restant.
- `purger_traitees`, appelée par la même tâche : demandes tranchées depuis 12 mois calendaires, supprimées une à une
  (preuve restante, puis ligne `demandes` et notes par `post_delete`). Une demande ouverte reste ; les `Fusion` aussi.

- [ ] **Étape 1** : `test_comparer_montre_les_deux_cotes` ; `test_mineur_sans_nom_ni_date` ;
  `test_capture_octets_et_type` ; `test_capture_effacee_rend_none` ;
  `test_nouvelle_demande_apres_preuve_insuffisante` ; `test_effacee_a_12_mois_pas_la_veille` (notes et capture
  comprises) ; `test_ouverte_gardee`.
- [ ] **Étape 2** : implémenter. Commit `feat(reclamations): compare une demande et l'efface après douze mois`.

### Tâche 6 : avis et durées des signalements

**Fichiers :** créer `demandes/{durees,courriels}.py`, `demandes/tests/test_durees.py` ; modifier
`administration/droits.py`, ses tests, `contact/{services,courriels}.py`, `contact/tests/`,
`parametres/tests/test_contact.py`, `demandes/tasks.py`.

**Interfaces — Produit :**

```python
def destinataires_signalement() -> list[str]          # membres actifs SEULS ; vide : []
def supprimer_message(message: Message) -> None       # contact.services : envois d'abord
def purger_signalements(maintenant: datetime) -> int  # demandes.durees
def prevenir_echeances(maintenant: datetime) -> int
```

- **Avis** (remplace l'envoi de la 6a) : `contact_signalement` aux membres seuls ; commission vide : aucun envoi,
  message gardé, erreur journalisée sans contenu. « Aussitôt » : ce seul avis.
- La purge des signalements de `contact.services.purger` est **remplacée** (elle effaçait un ouvert à 24 mois) :
  `purger` ne traite plus que les autres messages.
- `purger_signalements` : **clos**, à `recu_le + 24 mois` ; clos après ce terme, 30 jours après `close_le`. **Ouvert**
  ou sans ligne : jamais. Message, envois, ligne, notes disparaissent ; le journal (masqué) reste.
- Ouvert à `recu_le + 23 mois` : `admin-signalement-echeance` aux membres non écartés, puis chaque mois (`prevenu_le`),
  sans contenu ni référence ; commission vide : rien.
- Purge aussi les `TacheEchouee` résolues depuis 12 mois et les `Rappel` de plus de 7 jours.

- [ ] **Étape 1** : `test_commission_vide_aucun_avis` (remplace `test_commission_vide_aux_super_administrateurs` et
  adapte `test_les_prevenus_de_la_commission`) ; adapter `test_la_purge_respecte_les_deux_durees` ;
  `test_clos_efface_a_24_mois_pas_la_veille` ; `test_clos_tard_efface_30_jours_apres` ; `test_ouvert_garde_a_36_mois` ;
  `test_prevenue_a_23_mois_puis_chaque_mois` ; `test_journal_des_emails_efface`.
- [ ] **Étape 2** : implémenter. Commit `feat(demandes): réserve les avis à la commission et garde un signalement ouvert`.

### Tâche 7 : rappels du matin

**Fichiers :** créer `demandes/rappel.py`, `demandes/tests/test_rappel.py` ; modifier
`demandes/{courriels,tasks}.py`.

**Interfaces — Produit :** `envoyer_rappels(maintenant) -> int` ; `rappeler_commission_vide(maintenant) -> int`.

- `entretien`, quand `timezone.localtime(maintenant).hour == 8` : rappels, échéances, purges. Un envoi par personne,
  genre et jour (`Rappel`).
- `admin-rappel-demandes` : tout compte à rôle actif dont `visibles` contient une demande ouverte, sans personne ou à
  lui. **Sujet et texte identiques pour tous**, lien `SITE_URL/admin/a-traiter` ; ni nombre, ni type, ni nom.
- `admin-rappel-commission` : tant que la commission n'a aucun membre actif, chaque jour aux super administrateurs
  actifs, « La commission de discipline n'a aucun membre », **signalement ou non** (aucune requête sur les demandes).

- [ ] **Étape 1** : `test_huit_heures_du_benin` (07:00 UTC, pas 06:00 ni 08:00) ; `test_une_fois_par_jour` ;
  `test_prise_par_un_autre_rien` ; `test_signalement_seul_previent_les_membres_seuls` ; `test_texte_identique` ;
  `test_commission_vide_rappel_constant` ; `test_un_membre_plus_de_rappel`.
- [ ] **Étape 2** : implémenter. Commit `feat(demandes): rappelle chaque matin les demandes et la commission vide`.

### Tâche 8 : vérification du lot

**Fichiers :** aucun nouveau.

- [ ] `make lint` et `make typecheck` verts ; `make test-cible T=apps/api`.
- [ ] `make coverage-diff BASE=feature/administration-base` : 100 % ; `make check-generated`, `make migrations-check` ; e2e sans objet.
- [ ] `make devteam-perimetre LOT=1-demandes PLAN=docs/superpowers/plans/administration-base/1-demandes.md
  BASE=origin/feature/administration-base` : « Périmètre OK ».
- [ ] Rapport final (`Statut: DONE|PARTIAL|BLOCKED`, commits, commandes), à signaler :
  - lot 2 : source `communautes.lien`, `reglee` = lien contrôlé depuis `recue_le` ; lot 3 : `echecs.noter_echec` ;
  - lot 4 : journal déjà inscrit par les services ; `raison` = motif, jamais `erreur` ;
  - lot `15-services-personnes` : ce lot ne retouche plus `reclamations/services.py` après sa fusion ; le 15 la
    complète si la fusion de joueurs l'exige ;
  - lot 6 : `Demande.pour` ; journal sans `EntreeJournal.pk` ni entrées d'une demande dont le lecteur est écarté.
