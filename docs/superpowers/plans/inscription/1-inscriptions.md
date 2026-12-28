# Inscription aux tournois, règles et réservation — Plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche, tests d'abord, cases `- [ ]`.

**Objectif** : joueurs et teams s'inscrivent sous conditions ; aucune place promise deux fois ni donnée à un mineur sans
accord ; les places à confirmer se périment ; comptes et accords font changer les états ; chaque tournoi a son lien `i`.

**Architecture** : `apps/inscriptions` (modèle 4a étendu, `conditions.py`, `services.py`, `reponses.py`, `liens.py`,
tâches) ; `apps/tournois` émet ses signaux et assure le lien `i`. Aucune route, page ni e-mail (lots 2, 4, 5).

**Stack** : Django 6.1, PostgreSQL 18, Celery, pytest.

**Spec** : `docs/superpowers/specs/2026-12-28-5b-inscription.md` (§ 5 à 7, 10, 15 « Organisation du travail » ; elle
fait autorité). Mission `inscription`, lot `1-inscriptions` sur 11.

**Critères du § 12** (côté services) : vingt demandes pour une place ; mineur sans accord jamais compté ; 24 heures puis
rendue, confirmation avant, après et sur place ; frontières d'âge et de clôture ; deux envois, une inscription ;
non-capitaine refusé, membre non alignable ni nommé ni expliqué.

## Exécution

- **Mission** : `inscription` · **Issue** : à compléter au lancement
- **Branche** : `feature/inscription-1-inscriptions` · **Base** : `feature/inscription` · **Profil** : api
- **Dépendances** (à fusionner avant) : aucune.
- `make` dans le worktree du lot. Un commit par tâche (exécution automatisée), Conventional Commits en français, une
  ligne, sans trailer ni mention d'IA ; jamais sur `develop`, `main` ou `feature/inscription`, ni `--force` ni
  `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** États, champs, places en base et à la lecture
- [ ] **Tâche 2** Conditions et codes de refus
- [ ] **Tâche 3** `demander` et la place retenue
- [ ] **Tâche 4** Retrait, confirmation, péremption
- [ ] **Tâche 5** Inscription d'une team
- [ ] **Tâche 6** Réponse aux signaux de compte et d'accord
- [ ] **Tâche 7** Signaux des tournois et lien `i`
- [ ] **Tâche 8** Vérification du lot

> Reprise : (vide)

Cocher **après tests verts** ; interruption : noter sous « Reprise ».

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- `compte_supprime(utilisateur=)` part avant tout effacement, dans la transaction (tranché dans la 5a).
- `cle_envoi` : un UUID en texte ; un second envoi rend l'état déjà obtenu, jamais une erreur de base.
- Ajouter les lectures sans écriture, en requêtes constantes : `refus_previsible(epreuve, *, naissance=None, certifie=False) -> str | None`, `empechements(joueur | None, epreuves)`, `teams_gerees(joueur, epreuves)`, `modifiables(inscriptions)`, et `nombres.etats_inscription(tournois, maintenant) -> dict[int, EtatOuverture(ouverte, motif)]`.
- Ajouter `quitter_composition(inscription, joueur)` et `Inscription.version_composition`, vérifiée sous le verrou (`changer_composition(…, version)`).
- Un retrait d'accord ou une suppression de compte retire aussi le joueur des compositions des tournois non commencés. Pour un aligné, `age` et `accord` ne sont jamais rendus au capitaine.
- La règle de saisie est stricte : aucune origine ne laisse passer un mineur sans accord dans un tournoi à venir. Les démonstrations de `matchs`, `classements` et `circuits` qu'elle casse sont ajoutées à ce lot ; celles de tournois à venir sont reprises au lot 3.
- Place non confirmée en 24 heures : perdue, sans reprise automatique ; le joueur peut redemander.

## Fichiers du lot (exclusifs)

Aucun composant d'interface : pas de règle commune.

- `apps/api/apps/inscriptions/**`
- `apps/api/apps/tournois/**`
- `docs/superpowers/plans/inscription/1-inscriptions.md` (ce plan : Avancement)
- `apps/api/apps/matchs/demo*.py`
- `apps/api/apps/matchs/tests/test_demo*.py`
- `apps/api/apps/classements/demo*.py`
- `apps/api/apps/classements/tests/test_demo*.py`
- `apps/api/apps/circuits/demo*.py`
- `apps/api/apps/circuits/tests/test_demo*.py`

## Fichiers en lecture seule

`apps/api/apps/{comptes,accords,selections,joueurs,teams,matchs,classements,circuits,liens,noyau,courriel,effacements}/**`,
`apps/api/config/**`, `apps/api/openapi.yaml`, `apps/web/**`, `docker/**`. Besoin d'y toucher → **s'arrêter et le
signaler dans l'issue**.

## À vérifier au lancement

- 4a : `inscriptions.models.Inscription` (`etat` en `max_length=10`), contraintes `inscriptions_*`, déclencheurs `0002`.
- 4a : `inscriptions.services.{InscriptionRefusee,inscrire,retirer,pointer,placer,modifier_alignement}`, `nombres.{COMPTEES,inscrits,inscrits_par_epreuve}`, `tests/{fabriques,concurrence}`.
- 4a : `tournois.services.{enregistrer_tournoi,changer_statut}` ; `Tournoi.{heure,cloture_inscriptions,categorie,age_minimum}`.
- 4b : `TournoiJeu.tirage_le` ; endroit où `t` et `b` sont assurés ; la fin d'un tournoi passe-t-elle par `changer_statut` ?
- 5a : `selections.mineurs.{RegleMineurs.cas,Cas,limite}` ; `comptes.services.{age,reglages_age}` ; `joueur.compte.{date_naissance,confirme_le}`.
- 5a : `accords.models.Accord`, `accords.lecture.accord_valide`, `accords.signaux.accord_change(accord=)`.
- 5a : `comptes.signaux.compte_confirme(utilisateur=)`.
- 5a : `compte_supprime` : `1-comptes` écrit `(utilisateur)`, `4-vie-du-compte` `(utilisateur_id, joueur_id)` ; prendre la signature codée.
- 5a : `effacer_profil` et `accords.services.retirer` appellent `retirer` : vérifier qu'ils couvrent les états d'attente.
- 5a : `noyau.jetons.{creer,lire,consommer}`.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base, de l'ORM ni de l'horloge (`maintenant` en
  paramètre, ou dates reculées en base) ; fabriques ou services. Ne jamais changer le code de production pour un mauvais
  test. 100 % du code modifié couvert. Ni `retry` ni `sleep`.
- `filterwarnings = error`, `mypy` strict, `ruff` avec `S`. Migrations à la main, tout `RunSQL` a son inverse.
- Tout refus est `InscriptionRefusee`, rien d'écrit. Aucun message, journal ni signal ne porte une date de naissance, un
  jeton ou la raison d'un non-alignement. Heure du Bénin.
- Toute prise de place : `atomic`, **verrou du tournoi** (`select_for_update`), puis relecture.

## Décisions

**États.** `Etat` gagne `attente-courriel` et `attente-accord`.

| Ensemble | Contenu | Sert à |
|---|---|---|
| `COMPTEES` (4a, **inchangé**) | inscrite, présente | listes, tirage, tournois joués, classements |
| `OCCUPANTES` (nouveau) | les mêmes, plus attente-courriel **non échue** | places, « 96 / 128 », « Complet » |

`attente-accord` n'est dans aucun : 4b et 4c n'alignent jamais une attente, sans changer.

**Péremption à la lecture** : les lectures **filtrent** les réservations échues sans écrire (aucun GET n'écrit) ; la
tâche et les écritures les soldent.

**Clôture** (`borne_cloture`) : `cloture_inscriptions`, sinon le début (jour et heure ; sans heure, 23 h 59 ce jour).
`reservee_jusqu_a = min(maintenant + 24 h, début)`.

**Adresse déjà prise (page QR)** : `creer_compte` n'y crée pas de compte. Sans ligne, le compteur public ou un second
envoi trahiraient l'existence du compte. `retenir_place` écrit alors une ligne **sans participant**, dans l'état qu'aurait
eu la demande (majeur : attente-courriel, comptée ; mineur : attente-accord), supprimée à l'échéance, jamais tirée,
listée ni notifiée.

**Codes de refus** (`.code` ; le message 4a `"champ : motif"` reste) :

| Code | Quand |
|---|---|
| `ferme` | statut autre qu'« inscriptions ouvertes », clôture atteinte, tournoi, épreuve ou inscription disparus |
| `tiree` | tirage fait : inscrire, retirer une place comptée, composer |
| `deja-inscrit` | ligne occupante ou en attente d'accord de ce participant à ce jeu |
| `courriel` | joueur sans compte ; e-mail non confirmé en source `compte` ; confirmation d'une ligne sans participant |
| `age` | sous `age_minimum` au premier jour |
| `categorie` | Jeunes : 18 ans ou plus ce jour-là ; Vétérans : moins de 35 ans ; Féminin sans certification |
| `complet` | aucune place libre |
| `accord` | **saisie** ou confirmation sur place d'un mineur sans accord (une demande, elle, n'est pas refusée) |
| `non-capitaine` | ni capitaine de ce jeu ni manager actuel ; inscription d'autrui |
| `composition` | le reste : nature, nombres, doublon, membre non alignable, parti ou aligné ailleurs, tête de série |

Ordre d'examen de `demander` et `retenir_place` : celui du tableau, de `ferme` à `complet`.

**Qui est mineur** (`est_mineur`) : compte daté : né après `mineurs.limite(aujourd'hui, max(18, reglages.accord))` ;
sinon `cas(joueur)` est `RETENU` et le joueur n'est pas masqué (âge inconnu, sélection Jeunes). Aucune seconde règle.

**Saisie** (`inscrire`, 4a) : un mineur sans accord est refusé, seul (`accord`) ou aligné (`composition`), quelle que
soit l'origine, **sauf** tournoi terminé (historique).

## Points de revue

1. **Dernière place** : service, SQL direct, confirmation d'une réservation échue.
2. **Mineurs** : compte, QR, team, saisie, sur place, accord tardif ; refus au capitaine sans nom, nombre ni motif.
3. **Énumération** : adresse connue ou non : mêmes refus, compteurs et réponse au second envoi.
4. **Course** entre un accord donné et une demande.
5. **Verrous** : accord, tournois (`pk` croissant), team, passages, épreuve. Un récepteur ne fait jamais échouer
   l'appelant.
6. **Dates** : instant de clôture, 24 h pile, minuit, anniversaire le premier jour, 29 février.
7. Une `cle_envoi` rejouée par un autre joueur ne rend jamais la ligne.

Aucune interface : ni e2e ni contrôle visuel (375, 768, 1024, 1440 et 1920 px aux lots d'interface).

**Fin de chaque tâche** : `make test-cible T="apps/api/apps/inscriptions apps/api/apps/tournois"` vert, cocher, un
commit. Chemins sous `apps/api/apps/`.

---

### Tâche 1 : états, champs, places

**Fichiers :** modifier `inscriptions/{models,nombres,services}.py` ; créer `migrations/` (suivante), `urls.py`,
`routes.py`, `tests/{test_places,test_urls}.py`.

**Interfaces :**

```python
# Inscription : etat max_length=16 ; + reservee_jusqu_a, demandee_le, accord_le (null) ; cle_envoi (64, null, unique) ;
#   sans_suite (False) : demande tombée sans avoir été comptée (purge du § 10)
def occupantes(maintenant: datetime | None = None, *, prefixe: str = "") -> Q: ...     # nombres.py
# inscrits() et inscrits_par_epreuve() comptent les OCCUPANTES ; « joués » inchangé
# routes.py : urlpatterns: list[URLPattern] = []      (lot 5)
# urls.py   : urlpatterns = [*routes.urlpatterns]     (lot 4 y ajoute ses chemins)
```

Contraintes : `inscriptions_etat_connu` (cinq) ; `inscriptions_reservation` (attente-courriel ⇒ échéance) ;
`inscriptions_attente_sans_team` ; `inscriptions_joueur_ou_team` remplacée : exactement un, **ou aucun** si attente et
`cle_envoi` non nulle. Déclencheurs (`CREATE OR REPLACE`, inverse = corps 4a) : « comptée » devient occupante
(`reservee_jusqu_a > clock_timestamp()`) pour l'insertion, le changement d'état et la baisse de `places` ; une ligne sans
participant échappe au contrôle de nature.

Services 4a : `retirer` accepte une attente (même après tirage, `sans_suite`) ; `pointer`, `placer`,
`modifier_alignement` la refusent ; `inscrire` sur une ligne en attente la transforme.

- [ ] **Étape 1** : tests. Une réservation échue ne compte plus, sans tâche ; attente-accord absente d'`inscrits` et
  d'`inscrits_par_epreuve` ; attente-courriel dans `participants().inscrits`, pas dans la liste ; SQL direct au-delà des
  places refusé ; échue → inscrite sur épreuve pleine refusée ; un refus par contrainte ; migration aller-retour ;
  `urls` et `routes` vides et reliés.
- [ ] **Étape 2** : implémenter ; `make migrations-check`, `make check-generated` (aucun écart).
- [ ] **Étape 3** : commit `feat(inscriptions): ajoute les places à confirmer et les demandes en attente d'accord`.

---

### Tâche 2 : conditions et codes

**Fichiers :** créer `inscriptions/conditions.py`, `tests/test_conditions.py` ; modifier `services.py`,
`{inscriptions,tournois}/demo*.py` et leurs tests.

**Interfaces** (lues par les lots 4, 5, 6) :

```python
class InscriptionRefusee(ValueError): code: str
def borne_cloture(tournoi) -> datetime: ...
def ouvertes(tournoi, maintenant: datetime | None = None) -> bool: ...
def est_mineur(joueur, regle: RegleMineurs) -> bool: ...
def empechement(joueur, epreuve, *, source: str, certifie: bool | None = None,
                maintenant: datetime | None = None) -> str | None: ...   # certifie None : non exigé (affichage)
def meme_jour(joueur, tournoi) -> list[Tournoi]: ...     # dates qui se chevauchent ; simple avertissement
```

- [ ] **Étape 1** : tests. Un cas par code ; frontières en littéraux (13, 18 et 35 ans la veille et le premier jour,
  29 février, instant de clôture, sans clôture ni heure) ; mineur : compte daté, sans compte, sélection Jeunes, seuil à
  21 ; saisie sans accord refusée pour les trois origines, acceptée sur un terminé ou avec accord.
- [ ] **Étape 2** : implémenter ; chaque `raise` de la 4a reçoit un code. Démonstrations : un mineur sans accord inscrit
  à un tournoi non terminé est remplacé par un majeur non affiché, sinon retiré ; noter les nombres qui changent.
- [ ] **Étape 3** : `make test-cible T=apps/api` ; commit `feat(inscriptions): vérifie les conditions et code chaque refus`.

---

### Tâche 3 : `demander`

**Fichiers :** modifier `services.py` ; créer `signaux.py`, `tests/{test_demander,test_demander_concurrence}.py`.

**Interfaces :**

```python
inscription_changee = Signal()   # inscription=, avant: str | None ; dans la transaction, jamais sans participant
def demander(joueur, epreuve, *, certifie: bool = False, source: str,
             cle_envoi: str | None = None) -> Inscription: ...      # source : compte, qr ; origine en-ligne
def retenir_place(epreuve, *, naissance: date, certifie: bool, cle_envoi: str) -> Inscription: ...
def verrouiller_envoi(cle: str) -> None: ...     # pg_advisory_xact_lock ; la page QR l'appelle avant creer_compte
def par_cle(cle: str) -> Inscription | None: ...
```

État obtenu : mineur sans accord → `attente-accord` (`demandee_le`) ; sinon majeur non confirmé (source `qr`) →
`attente-courriel` ; sinon `inscrite` (`accord_le` pour un mineur). Ligne retirée ou échue : réactivée. Verrous :
l'`Accord` du compte `FOR SHARE` s'il existe, puis le tournoi. `cle_envoi` connue pour le même joueur et la même
épreuve : la ligne, sans refus ni signal ; pour un autre : `deja-inscrit`.

- [ ] **Étape 1** : tests. Chaque état et son échéance (24 h ou le début) ; complet aussi pour un mineur ; même clé deux
  fois : une ligne, un signal ; `retenir_place` : mêmes codes et compteurs que `demander` (paramétré). Concurrence
  (`transaction=True`, `Barrier(20, timeout=10)`) : `test_vingt_demandes_pour_une_place` (1 inscrite, 19 `complet`),
  aussi mêlée de `retenir_place` ; deux envois de la même clé ; accord donné pendant une demande : jamais
  `attente-accord` à la fin.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : commit `feat(inscriptions): inscrit un joueur ou enregistre sa demande sans place`.

---

### Tâche 4 : retrait, confirmation, péremption

**Fichiers :** modifier `services.py` ; créer `periodique.py`, `tasks.py`, `tests/{test_retrait,test_perimer}.py`.

**Interfaces :**

```python
def se_retirer(inscription, par: Utilisateur) -> None: ...                  # jusqu'à borne_cloture
def confirmer_sur_place(inscription, par: Utilisateur) -> Inscription: ...  # droits : 6b
def perimer(maintenant: datetime | None = None) -> int: ...
def purger_sans_suite(maintenant: datetime | None = None) -> int: ...       # fin du tournoi + 30 jours
def jeton_annulation(inscription) -> str: ...      # usage « inscription-annulation », valable jusqu'au début
def lire_annulation(jeton: str) -> Inscription | None: ...                  # ne consomme rien
def annuler_par_responsable(jeton: str) -> Inscription | None: ...
# PLANIFICATION : "inscriptions-perimer" (60 s), "inscriptions-purger" (chaque jour)
```

- `se_retirer` : sa propre inscription, attente comprise ; déjà retirée : sans effet ; clôture passée : `ferme`.
- `confirmer_sur_place` : attente-courriel seulement (inscrite : sans effet) ; échue : repasse par les places.
- `perimer` : retire (`sans_suite`) l'attente-courriel échue ou d'un annulé, et l'attente-accord à la clôture ou d'un
  tournoi en cours, terminé ou annulé ; **supprime** la ligne sans participant. Une transaction par tournoi ; un échec
  n'arrête pas les autres.

- [ ] **Étape 1** : tests. Une seconde avant et après 24 h ; place reprise ; nouvelle demande après échéance ; sur place
  avant, puis après échéance avec et sans place ; demande tombée à la clôture, pas avant ; deux passages, un seul signal ;
  purge à 29 et 30 jours ; jeton lu deux fois, consommé une fois, sans effet après clôture.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : commit `feat(inscriptions): retire, confirme sur place et périme les places`.

---

### Tâche 5 : teams

**Fichiers :** modifier `services.py`, `signaux.py` ; créer `tests/test_team.py`.

**Interfaces :**

```python
composition_changee = Signal()    # inscription=, ajoutes: list[Joueur], retires: list[Joueur]
def peut_gerer(team, epreuve, par: Utilisateur) -> bool: ...      # capitaine du jeu ou manager actuel
def alignables(team, epreuve) -> tuple[list[Joueur], bool]: ...
def inscrire_team(team, epreuve, par, titulaires, remplacants, *, certifie: bool = False) -> Inscription: ...
def changer_composition(inscription, par, titulaires, remplacants, *, certifie: bool = False) -> Inscription: ...
def teams_incompletes(maintenant: datetime | None = None) -> QuerySet[Inscription]: ...   # clos, non commencé
```

- **Alignable** : passage actuel, `cas` autre que `RETENU` (mineur sans accord, âge inconnu, compte non confirmé ou
  suspendu, masqué), âge et catégorie au premier jour, pas aligné par une autre team de l'épreuve. Sans compte et majeur :
  accepté si `age_minimum` ≤ 18, jamais en Jeunes ni Vétérans (âge inconnu). Tri par pseudo.
- `inscrire_team`, `changer_composition` : clôture, gestionnaire, alignables, puis `inscrire` ou `modifier_alignement`
  (origine en-ligne). Féminin : `certifie` exigé.
- `se_retirer` sur une team : un gestionnaire retire la team ; un aligné n'ôte que lui (`composition_changee`) ; tout
  autre : `non-capitaine`.

- [ ] **Étape 1** : tests. Capitaine du jeu, manager ; capitaine d'un autre jeu, entraîneur, parti, compte sans joueur :
  `non-capitaine` ; chaque cause de non-alignement : même liste, même booléen, même message sans pseudo ; aligné qui se
  retire : team toujours inscrite, listée par `teams_incompletes` ; après tirage : `tiree` ; deux teams pour la dernière
  place.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : commit `feat(inscriptions): inscrit et compose une team`.

---

### Tâche 6 : signaux de compte et d'accord

**Fichiers :** créer `inscriptions/reponses.py`, `tests/test_reponses.py` ; modifier `apps.py`.

| Signal | Effet (tournois non commencés) |
|---|---|
| `compte_confirme` | attente-courriel non échue → inscrite ; échue : pas de reprise. Attente-accord : rien |
| `accord_change`, donné | chaque attente-accord, par tournoi : conditions revérifiées → inscrite, `accord_le` (ordre des accords) ; sinon retirée, `sans_suite`, `accord_le` posé (le lot 2 lit « place non obtenue ») |
| `accord_change`, retiré ou refusé | attentes et inscriptions individuelles retirées ; joueur ôté des alignements (`composition_changee`) ; épreuve tirée : journalisé, sans erreur |
| `compte_supprime` | attentes restantes supprimées, alignements à venir ôtés ; sans effet si déjà fait, joueur disparu compris |

- [ ] **Étape 1** : tests par les services réels de la 5a. Confirmation avant et après 24 h ; deux mineurs, une place : le
  premier accord l'emporte, pas la première demande ; accord après clôture, après tirage, sur un annulé : décision
  enregistrée, demande retirée ; retrait puis nouvel accord ; `inscrits` inchangé par tout mineur sans accord ;
  suppression d'un compte (inscrit, en attente, aligné, non confirmé à 7 jours) sans `ProtectedError`.
- [ ] **Étape 2** : implémenter (`dispatch_uid`, point de sauvegarde par tournoi).
- [ ] **Étape 3** : commit `feat(inscriptions): suit la confirmation, l'accord et la suppression d'un compte`.

---

### Tâche 7 : signaux des tournois et lien `i`

**Fichiers :** créer `tournois/signaux.py`, `inscriptions/liens.py`, une migration de reprise des liens,
`inscriptions/tests/{test_liens,test_migration_liens}.py`, `tournois/tests/test_signaux.py` ; modifier
`tournois/services.py`.

**Interfaces :**

```python
tournoi_deplace = Signal()      # tournoi= ; debut, fin, heure ou lieu (en ligne, texte, rattaché) changé, hors brouillon
tournoi_annule = Signal()       # tournoi= ; au passage à « annulé »
resultats_publies = Signal()    # tournoi= ; au passage à « terminé »
PREFIXE = "i"                   # liens.py ; cible = str(pk du tournoi)
```

`i` suit le modèle du lien `b` (4b) : même code que `t`, assuré aux mêmes endroits par `creer_lien("i", …)`, reprise sans
inverse. `trouver` : `NON_PUBLIE` pour absent ou brouillon ; page `/tournois/<slug>` (le formulaire `/i/<code>` est au
lot 4) ; surtitre « Inscription · <jeu> » / « Registration · <game> » ; annulé et terminé résolvent.

- [ ] **Étape 1** : tests. Chaque champ déplacé émet une fois, un autre champ ou un brouillon rien ; annulé et terminé
  une fois ; `GET /api/v1/liens/i/<code>` : 404 en brouillon, 200 après, fr et en ; reprise : mêmes codes que `t`.
- [ ] **Étape 2** : implémenter ; `make migrations-check`.
- [ ] **Étape 3** : commit `feat(tournois): signale les changements et donne le lien d'inscription`.

---

### Tâche 8 : vérification du lot

- [ ] `make lint` et `make typecheck` verts ; `make test-cible T=apps/api`.
- [ ] `make coverage-diff BASE=feature/inscription` : 100 % du code modifié.
- [ ] `make check-generated` (aucun écart) et `make migrations-check`.
- [ ] e2e et contrôle visuel : sans objet (profil api) ; signaler tout nombre de démonstration changé qu'un e2e attend.
- [ ] `make devteam-perimetre LOT=1-inscriptions PLAN=docs/superpowers/plans/inscription/1-inscriptions.md BASE=origin/feature/inscription` : « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
