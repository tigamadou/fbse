# Vie du compte : export, effacement, 18 ans, purges — Plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche, tests d'abord, cases `- [ ]`.

**Objectif** : un compte s'exporte et s'efface sans perdre les résultats ; les échéances (7, 14, 30 jours, 18 ans, 3 ans) s'appliquent seules, une fois ; chaque effacement se rejoue après une restauration.

**Architecture** : app `apps/effacements` (registre, état propre à ce lot, profil, rejeu) ; façades `comptes/{suppression,export}.py` ; échéances dans `comptes/echeances.py` et les `tasks.py` d'`accords` et de `reclamations`. Aucune vue (lot 8).

**Stack** : Django 6.1, PostgreSQL 18, Celery, S3, pytest.

**Spec** : `docs/superpowers/specs/2026-12-28-5a-comptes.md` (§ 5 à 9, 16 ; elle fait autorité) et § 6 de la spec 8. Plan de la mission `comptes`, lot `4-vie-du-compte` sur 16. Critères du § 13 (part du lot) : frontières d'âge, 29 février compris ; suppression ; rien de public après un refus.

## Exécution

- **Mission** : `comptes` · **Issue** : à compléter au lancement
- **Branche** : `feature/comptes-4-vie-du-compte` · **Base** : `feature/comptes` · **Profil** : api
- **Dépendances** (à fusionner avant) : `3-reclamations`.
- `make` dans le worktree du lot. Un commit par tâche, une ligne, sans trailer ni mention d'IA ; ni `--force` ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Registre des effacements et fichiers à effacer
- [ ] **Tâche 2** Effacer ou anonymiser un profil
- [ ] **Tâche 3** Suppression d'un compte
- [ ] **Tâche 4** Rejeu après restauration
- [ ] **Tâche 5** Export des données
- [ ] **Tâche 6** Échéances des comptes
- [ ] **Tâche 7** Accords et passage à 18 ans
- [ ] **Tâche 8** Purges
- [ ] **Tâche 9** Vérification du lot

> Reprise : (vide)

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- `compte_supprime.send(sender=Utilisateur, utilisateur=…)` part **avant** tout effacement, dans la même transaction : chaque app y retire ses propres données.
- Ce lot supprime le compte après un refus ou 30 jours sans réponse, efface les lignes `EnvoiCourriel` des deux adresses et appelle l'anonymisation des relevés de la 4c.
- Durées proposées au porteur : compte inactif supprimé 30 jours après le préavis ; réclamation traitée gardée 12 mois ; registre des effacements gardé 13 mois, un mois de plus que la plus ancienne sauvegarde.
- Après un retrait de l'accord, le compte reste, son profil est retenu ; un mois plus tard sans nouvel accord, il est supprimé comme après un refus.
- `images.services` (lot 2) : `enregistrer_image(contenu, *, publier=True, nettoyer_original=False)`, `depublier(image)`, `republier(image)`, `effacer_image(image)`. Une photo de joueur s'enregistre avec `nettoyer_original=True` : aucune position GPS n'est gardée, même en privé.
- Reconfirmation (mot de passe, ou connexion de moins de 10 minutes sans mot de passe) pour l'e-mail, le mot de passe, un service délié, l'export et la suppression.
- « Joueur non affiché » n'est jamais enregistré comme pseudo : le joueur est masqué, et chaque page écrit la mention dans sa langue. Un joueur pris dans une `Fusion` est vidé, pas supprimé. `effacer_captures(avant)` vient du lot 3.
- L'export est annoncé par e-mail ; le lien mène au site, connexion exigée. Planifier aussi `expirer_demandes`, `jetons.purger` et les purges de sessions et d'échecs (lot 1).

## Fichiers du lot (exclusifs)

Règle commune des nouveaux composants : sans objet.

- `apps/api/apps/comptes/export.py` [nouveau]
- `apps/api/apps/comptes/suppression.py` [nouveau]
- `apps/api/apps/comptes/echeances.py` [nouveau]
- `apps/api/apps/comptes/periodique.py`
- `apps/api/apps/comptes/tasks.py`
- `apps/api/apps/comptes/tests/test_export*.py`
- `apps/api/apps/comptes/tests/test_suppression*.py`
- `apps/api/apps/comptes/tests/test_echeances*.py`
- `apps/api/apps/comptes/tests/test_periodique*.py`
- `apps/api/apps/comptes/tests/test_tasks*.py`
- `apps/api/apps/accords/periodique.py`
- `apps/api/apps/accords/tasks.py`
- `apps/api/apps/accords/tests/test_periodique*.py`
- `apps/api/apps/accords/tests/test_tasks*.py`
- `apps/api/apps/reclamations/periodique.py`
- `apps/api/apps/reclamations/tasks.py`
- `apps/api/apps/reclamations/tests/test_periodique*.py`
- `apps/api/apps/reclamations/tests/test_tasks*.py`
- `apps/api/apps/effacements/**` [nouveau]
- `docs/superpowers/plans/comptes/4-vie-du-compte.md` (ce plan : Avancement)

## Fichiers en lecture seule

- `apps/api/apps/{comptes,accords,reclamations}/**` hors la liste ci-dessus
- `apps/api/apps/{joueurs,teams,selections,tournois,inscriptions,matchs,classements,images,liens,courriel,contact,noyau}/**`
- `apps/api/config/**`, `apps/api/openapi.yaml`, `apps/web/**`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## À vérifier au lancement

Un nom différent s'adapte ici ; une capacité absente se signale (elle appartient à un lot amont).

- `Utilisateur` : champs du § 16 ; `derniere_connexion` tenue à jour **aussi au renouvellement de session**
- `Acceptation`, `ServiceLie` en `CASCADE` ; `compte_supprime.send(sender=..., utilisateur_id=..., joueur_id=...)`
- `comptes.services.age(utilisateur, le)` : 29 février → 1er mars les années communes
- Lot 1 : fermeture de toutes les sessions d'un compte ; purge des jetons expirés ; `jetons.creer/lire`
- Lot 1 : un compte en attente a déjà son joueur (sinon tout « sans joueur » est admis)
- `Accord` : `utilisateur` en `CASCADE`, `etat`, `courriel` vidable (permis par la base)
- `accords.services.relancer(utilisateur)` (**absent du contrat**) : nouveau lien au responsable, hors des deux renvois
- `accords.services.refuser` **ne supprime pas le compte** (c'est ce lot) ; signal `accord_change`
- `reclamations.models` : demande (`utilisateur`, `joueur`, `reference`, `etat`, `capture`, `identifiant`, `temoin`, `message`, `motif`, `envoyee_le`, `decidee_le`), QR (`joueur`)
- `reclamations.services.refuser(demande, motif)` ; annulation des QR d'un joueur
- `visibilite.a_change(joueur)` ; `classements.services.anonymiser` ; `inscriptions.services.retirer` ; `joueurs.services.enregistrer_joueur`
- `matchs.services.retirer_capture` reste appelé par `a_change` ou par le lot 2
- `on_delete` de chaque clé étrangère vers `Joueur` et `Utilisateur`

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Ni mock de la base, de l'ORM ou de S3, ni `retry`, ni `sleep` ; fabriques ; e-mails lus dans `EnvoiCourriel`. 100 % du code modifié couvert ; `mypy` strict ; `filterwarnings = error`. Ne jamais changer le code de production pour faire passer un test.
- « Aujourd'hui » est `timezone.localdate()` (Africa/Porto-Novo) ; toute échéance reçoit `maintenant` ou `jour` en paramètre.
- Une unité (compte, demande) = une transaction, `Utilisateur` verrouillé, condition **revérifiée sous verrou** ; un échec n'arrête pas les autres. Journaux : identifiant interne et type d'exception seulement.

## Points de revue

1. **Effacement réel** : adresse, ancien pseudo et noms ne restent ni en base (hors code court déjà créé) ni dans S3.
2. **Résultats gardés** : inscriptions, matchs, classements, relevés intacts.
3. **Concurrence** : annuler contre exécuter ; tâche lancée deux fois : un effacement, un e-mail.
4. **Âge** : veille et jour, 29 février, minuit du Bénin ; un devenu majeur n'est jamais supprimé faute d'accord.
5. **Export** : aucun nom d'adversaire, de coéquipier, du responsable ; jeton inutile à un autre compte.
6. **Rejeu** : les séquences reculent à la restauration ; un identifiant repris plus tard n'est pas effacé.
7. **Purge à tort** : superutilisateurs (comptes de la 6a) exclus.

**Fin de chaque tâche** : `make test-cible` des apps touchées, `make migrations-check`, cocher, commit.

---

### Tâche 1 : registre et fichiers à effacer

**Fichiers :** créer `effacements/{__init__,apps,models,services,fichiers}.py`, `migrations/0001_initial.py`, `tests/{__init__,fabriques,test_registre,test_fichiers}.py`.

**Interfaces** (produit) :

```python
class Effacement:          # objet (compte, profil, courriel-responsable, capture) ; identifiant: BigInteger ; le. Rien d'autre, aucune FK
class FichierAEffacer:     # stockage ("default" | "public") ; chemin ; unique ensemble
class DemandeSuppression:  # utilisateur OneToOne CASCADE ; demandee_le
class Export:              # utilisateur FK CASCADE ; fichier ; cree_le
class Prevenance:          # utilisateur CASCADE ; motif ; cle: str ; le ; unique (utilisateur, motif, cle)
effacement_enregistre = Signal()      # on_commit : accroche de la copie hors serveur (spec 8)
def enregistrer(objet: str, identifiant: int, *, le: datetime | None = None) -> Effacement: ...
def marquer(stockage: str, chemins: Iterable[str]) -> None: ...   # dans la transaction ; efface on_commit
def vider() -> int: ...                # reprend les restes ; une erreur S3 garde la ligne
```

Les trois derniers modèles vivent ici : `comptes/models.py` est au lot 1.

- [ ] **Étape 1** : `test_effacement_na_que_objet_identifiant_date` ; `test_signal_apres_validation_seulement` ; fichier effacé après commit, gardé après annulation ; `vider` reprend un reste, deux fois sans erreur.
- [ ] **Étape 2** : implémenter. Commit `feat(effacements): tient le registre des effacements`.

### Tâche 2 : le profil

**Fichiers :** créer `effacements/profil.py`, `tests/test_profil.py`.

**Interfaces** (dans la transaction de l'appelant, joueur verrouillé, compte détaché) :

```python
def effacer_profil(joueur: Joueur) -> Literal["supprime", "anonymise"]: ...
def effacer_photo(joueur: Joueur) -> None: ...   # ligne Image et fichiers, si rien d'autre ne la référence ; aussi pour le lot 8
```

**A un résultat** : inscription comptée ou alignement dans un tournoi en cours ou terminé, match, `LigneReleve`, `Effectif` ou `Resultat` de sélection.

| Table | Avec résultat (anonymisé) | Sans résultat (supprimé) |
|---|---|---|
| `Joueur` | `pseudo="Joueur non affiché"`, `slug="supprime-<pk>"`, noms, département, gamertags vides, `masque=True`, `mineur=True` | supprimé |
| `JeuDuJoueur` | supprimés | cascade |
| Photo | `effacer_photo` : original, déclinaisons, partage | idem |
| `Passage` | gardés ; actuels : `sortie` = mois en cours, `capitaine=False` | supprimés |
| `Effectif`, `Resultat` | gardés | sans objet |
| `Inscription` individuelle à venir | `retirer` ; refus (épreuve tirée) : gardée | supprimée |
| `Aligne`, inscriptions passées, teams | gardés | alignements à venir supprimés |
| `matchs.*` (matchs, manches, classements, disqualifications, tirages) | gardés | sans objet |
| `LigneReleve` | `anonymiser(joueur)` : rang et points gardés, lien coupé | sans objet |
| `Lien` | gardé (indestructible) ; joueur masqué : 404 | gardé ; répond « supprimé » |

`a_change(joueur)` avant toute suppression. `ProtectedError` (référence inconnue) : repli sur l'anonymisation, sous point de sauvegarde. Enregistre `("profil", pk)`.

- [ ] **Étape 1** : un test par ligne ; `test_resultats_intacts` (`values()` identiques hors lien joueur) ; `test_aucune_trace_du_pseudo` ; `test_passage_seul_disparait` ; photo partagée gardée ; deux appels sans effet de plus.
- [ ] **Étape 2** : implémenter. Commit `feat(effacements): efface un profil en gardant ses résultats`.

### Tâche 3 : suppression d'un compte

**Fichiers :** créer `comptes/suppression.py`, `effacements/{courriels,branchements}.py`, `comptes/tests/{test_suppression,test_suppression_concurrence}.py` ; `effacements/apps.py::ready` connecte `branchements`.

**Interfaces** (lots 6, 8) :

```python
DELAI = timedelta(days=14)
avant_effacement = Signal()     # utilisateur, joueur
def demander(utilisateur: Utilisateur, *, maintenant: datetime | None = None) -> date: ...   # garde la première date
def annuler(utilisateur: Utilisateur) -> bool: ...
def echeance(utilisateur: Utilisateur) -> date | None: ...
def executer(utilisateur_id: int, *, si: Callable[[Utilisateur], bool] | None = None, prevenir: bool = True) -> bool: ...
```

`comptes` n'importe ni `accords` ni `reclamations` : `branchements` écoute `avant_effacement`. La reconfirmation est à la vue (lot 8).

`executer`, sous verrou, `si` revérifiée, dans l'ordre :

1. `avant_effacement` : captures du demandeur `marquer`, ses demandes supprimées ; QR du joueur annulés ; demandes **d'autrui** ouvertes sur ce joueur refusées (supprimées s'il disparaît).
2. Supprimer les `EnvoiCourriel` de `email`, `courriel_en_attente` et du responsable (sauf si un autre accord emploie cette adresse).
3. Fichiers d'export `marquer` ; sessions fermées.
4. `utilisateur.delete()` (cascade : acceptations, services liés, accord, demande, export, prévenances).
5. `effacer_profil`, `enregistrer("compte", pk)`, `compte_supprime`.
6. Si `prevenir` et compte confirmé : e-mail `compte-supprime`, sans pseudo.

`contact.Message` : inchangé (durées de la 2b). E-mails FR et EN, texte et HTML : `suppression-demandee` (date, comment annuler), `compte-supprime`.

- [ ] **Étape 1** : échéance à 14 jours (minuit du Bénin) et un seul e-mail pour deux demandes ; `annuler` ; les trois adresses disparues ; adresse de responsable partagée gardée ; capture absente de S3 ; demande d'autrui refusée ; compte sans joueur ; signal et registre. Concurrence (`transaction=True`, `Barrier(2, timeout=10)`) : deux `executer` : un seul `True`, un e-mail ; `annuler` contre `executer` avec `si` : jamais les deux vrais.
- [ ] **Étape 2** : implémenter. Commit `feat(comptes): supprime un compte après quatorze jours de réflexion`.

### Tâche 4 : rejeu après restauration

**Fichiers :** créer `effacements/rejeu.py`, `management/__init__.py`, `management/commands/{__init__,exporter_registre,rejouer_effacements}.py`, `tests/test_rejeu.py`.

**Interfaces** (contrat avec la spec 8) :

```python
# Une ligne JSON par entrée : {"objet": "compte", "identifiant": 12, "le": "2027-01-05T10:00:00+00:00"}
def exporter(flux: TextIO) -> int: ...
def rejouer(entrees: Iterable[str]) -> int: ...     # objets réellement effacés
```

- Ordre de `le`, aucun e-mail. `compte` : `executer(prevenir=False)` ; `profil` : `effacer_profil` ; `courriel-responsable` : adresse vidée ; `capture` : effacée.
- Seulement si l'objet existait avant l'entrée (`cree_le`, `Joueur.depuis`, `envoyee_le` ≤ `le`).
- Réinscrit les entrées absentes avec leur date. À lancer site fermé (dit dans l'aide des commandes).

- [ ] **Étape 1** : supprimer, exporter, recréer les lignes aux mêmes `pk`, rejouer : effacées, aucun `EnvoiCourriel` ; identifiant repris épargné ; second rejeu : 0 ; ligne illisible : refus sans rien effacer.
- [ ] **Étape 2** : implémenter. Commit `feat(effacements): rejoue les effacements après une restauration`.

### Tâche 5 : export

**Fichiers :** créer `comptes/export.py`, `effacements/export_profil.py`, `comptes/tests/test_export.py` ; compléter `effacements/{branchements,courriels}.py`.

**Interfaces** (lot 8) :

```python
VALIDITE = timedelta(hours=24)
sections = Signal()                                              # chaque récepteur rend {cle: données}
def preparer(utilisateur: Utilisateur) -> str: ...               # synchrone ; rend le jeton « export »
def fichier(utilisateur: Utilisateur, jeton: str) -> bytes | None: ...   # None : inconnu, expiré, autre compte
```

Fichier `exports/<aléa>.json`, stockage privé, indenté, UTF-8, clés en français ; un nouvel export remplace le précédent. Jeton lu sans être consommé. E-mail `export-pret` avec `SITE_URL/api/v1/compte/export/<jeton>` (session exigée par le lot 8).

| Section | Contenu | Exclu |
|---|---|---|
| `compte` | adresses, langue, rappels, dates, date de naissance, acceptations, services liés, suppression demandée | mot de passe, sessions |
| `profil` | pseudo, noms, adresse, département, jeux, gamertags, photo, depuis | `mineur`, `masque` |
| `teams`, `selections` | nom, rôle, jeu, mois, statut, rang, résultats | coéquipiers, staff |
| `inscriptions`, `matchs` | tournoi, jeu, date, état, sa team, numéro, score, issue | adversaires, alignés |
| `classements` | jeu, catégorie, jour, rang, points | autres lignes |
| `accord` | état, date, version, adresse saisie | nom et lien du responsable |
| `reclamations` | référence, profil, état, motif, dates, texte écrit par la personne | capture, notes d'examen |

- [ ] **Étape 1** : un test par section ; `test_aucune_donnee_d_autrui` (noms témoins uniques absents) ; jeton d'un autre compte ; expiré ; second export : ancien fichier effacé ; compte sans joueur.
- [ ] **Étape 2** : implémenter. Commit `feat(comptes): exporte les données d'un compte`.

### Tâche 6 : échéances des comptes

**Fichiers :** créer `comptes/{echeances,tasks,periodique}.py` (compléter s'ils existent), `comptes/tests/{test_echeances,test_periodique}.py` ; compléter `effacements/courriels.py`.

```python
def supprimer_non_confirmes(maintenant: datetime) -> int: ...   # confirme_le nul, cree_le ≤ maintenant − 7 j ; prevenir=False
def executer_suppressions(maintenant: datetime) -> int: ...     # demandee_le + 14 j atteint
def prevenir_inactifs(jour: date) -> int: ...
def supprimer_inactifs(jour: date) -> int: ...
# "comptes-echeances" : chaque heure à la minute 5, apps.comptes.tasks.echeances
```

- Superutilisateurs exclus ; chaque suppression passe `si=`.
- Activité = `derniere_connexion`, sinon `cree_le`. 3 ans : e-mail `inactivite` avec la date, `Prevenance("inactivite", cle=date d'activité)` dans la même transaction. Suppression 30 jours après le préavis **[à confirmer]**, si la clé vaut encore l'activité : une connexion relance un cycle.

- [ ] **Étape 1** : 7 j, 14 j, 3 ans (29 février), 30 j, veille et jour ; pseudo rendu ; confirmé entre sélection et verrou : gardé ; jamais supprimé sans préavis, même après 5 ans ; connexion après préavis ; deux passages, un e-mail ; un compte en échec n'arrête pas les suivants.
- [ ] **Étape 2** : implémenter. Commit `feat(comptes): applique les échéances des comptes`.

### Tâche 7 : accords et passage à 18 ans

**Fichiers :** créer `accords/{tasks,periodique}.py`, `accords/tests/{test_tasks,test_periodique}.py` ; compléter `effacements/{courriels,branchements}.py`.

```python
def relancer_accords(maintenant: datetime) -> int: ...          # attendu, confirme_le entre 3 et 14 j, Prevenance "relance-accord"
def supprimer_sans_accord(maintenant: datetime) -> int: ...     # mineur et (refusé, ou attendu à confirme_le + 30 j)
def devenir_majeurs(jour: date) -> int: ...
def effacer_courriels_responsables(jour: date) -> int: ...      # 18 ans + 30 j : adresse vidée, ses envois supprimés, registre
# "accords-echeances" : chaque heure à la minute 15
```

- Majorité : `joueur.mineur=True` et `age ≥ ReglagesAge.accord`. `mineur=False` par `enregistrer_joueur` (sinon la base refuse le nom), `a_change`, `Prevenance("majorite")`, e-mail `majorite` (ajouter son nom). `masque` intact. La règle par la date vaut dès minuit ; les caches se vident au premier passage.
- Refus : le récepteur d'`accord_change` lance la tâche on_commit, sans attendre l'heure. Un retrait ne supprime rien.
- Responsable : `courriel=""` ; nom et lien restent comme preuve.

- [ ] **Étape 1** : veille et jour pour 3, 14, 30 j et 18 ans ; né un 29 février (28 février mineur, 1er mars majeur) ; 23 h 30 UTC = lendemain au Bénin ; relance unique ; 18 ans avant la réponse : gardé ; refus : compte et adresses disparus, résultats d'un profil réclamé gardés ; cache vidé à la majorité ; adresse effacée à 18 ans + 30 j, pas la veille.
- [ ] **Étape 2** : implémenter. Commit `feat(accords): relance, clôt les accords sans réponse et passe les joueurs à 18 ans`.

### Tâche 8 : purges

**Fichiers :** créer `reclamations/{tasks,periodique}.py`, `reclamations/tests/{test_tasks,test_periodique}.py` ; compléter `comptes/{echeances,tasks}.py`.

```python
def purger_captures(maintenant: datetime) -> int: ...   # decidee_le ≤ maintenant − 30 j : fichier, champ vidé, registre
def purger_exports(maintenant: datetime) -> int: ...    # plus de 24 h
# "reclamations-purges" : chaque jour à 3 h 45
```

La tâche des comptes ajoute : `purger_exports`, `fichiers.vider`, jetons expirés, `EnvoiCourriel` `compte-supprime` de plus de 4 jours (dernière trace de l'adresse, après la reprise de 3 jours).

- [ ] **Étape 1** : 30 j veille et jour ; demande ouverte gardée ; capture absente de S3 ; export de 23 h gardé ; envoi de suppression de 3 j gardé, de 5 j effacé ; deux passages sans erreur.
- [ ] **Étape 2** : implémenter. Commit `feat(reclamations): efface les captures et les exports périmés`.

### Tâche 9 : vérification du lot

- [ ] `make lint`, `make typecheck` verts.
- [ ] `make test-cible T="apps/api/apps/effacements apps/api/apps/comptes apps/api/apps/accords apps/api/apps/reclamations apps/api/apps/noyau"`.
- [ ] `make coverage-diff BASE=feature/comptes` : 100 % du code modifié.
- [ ] `make check-generated` (aucun changement attendu) et `make migrations-check`.
- [ ] e2e et contrôle visuel : sans objet (aucune interface).
- [ ] `make devteam-perimetre LOT=4-vie-du-compte PLAN=docs/superpowers/plans/comptes/4-vie-du-compte.md BASE=origin/feature/comptes` : « Périmètre OK ».
- [ ] Rapport final : `Statut`, tâches, commits, commandes et résultats, écarts aux « À vérifier ».
