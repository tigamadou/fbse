# Comptes, accord parental et règle des trois cas — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord.

**Objectif** : l'app `accords` enregistre la décision du responsable légal ; l'API classe tout joueur en retenu, réduit ou
complet, ne sert d'un réduit que pseudo, jeux, team et résultats, et un changement prend effet aussitôt.

**Architecture** : une seule règle, `selections/mineurs.py` ; `joueurs.lecture.public()` seule porte des données d'un
joueur ; `joueurs.visibilite.a_change()` traite ce qui survit à une requête.

**Stack** : Django, DRF, PostgreSQL, Redis, Celery, pytest.

**Spec** : `docs/superpowers/specs/2026-12-28-5a-comptes.md` (§ 6, 9, 13 et 16 ; elle fait autorité). Mission `comptes`,
lot `2-accords` sur 16.

**Critères du § 13**, côté API : rien de public sans accord, après refus ou retrait, dès la requête suivante ; avec
accord, pseudo, jeux, team et résultats seulement ; frontières d'âge la veille et le jour même, 29 février, heure du
Bénin ; lien d'accord à usage unique et expirant.

## Exécution

- **Mission** : `comptes` · **Issue** : à compléter au lancement
- **Branche** : `feature/comptes-2-accords` · **Base** : `feature/comptes` · **Profil** : api
- **Dépendances** (à fusionner avant) : `1-comptes`.
- `make` dans le worktree du lot. Un commit par tâche, Conventional Commits en français, une ligne, sans trailer ni
  mention d'IA ; jamais sur `develop`, `main` ou `feature/comptes`, jamais `--force` ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** App `accords` : modèle, services, lecture, signal · `feature/comptes-2-accords`
- [ ] **Tâche 2** E-mails de l'accord
- [ ] **Tâche 3** La règle des trois cas
- [ ] **Tâche 4** Profils, annuaire, lien court, teams et sélections
- [ ] **Tâche 5** Participants, bracket, matchs et résultats, Jeunes comprise
- [ ] **Tâche 6** Classements, circuits et CSV
- [ ] **Tâche 7** Effet immédiat : caches, captures, inscriptions
- [ ] **Tâche 8** Balayage des réponses publiques
- [ ] **Tâche 9** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher **après tests verts** ; interruption : noter sous « Reprise ».

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- `compte_supprime.send(sender=Utilisateur, utilisateur=…)` part **avant** tout effacement, dans la même transaction : chaque app y retire ses propres données.
- Le signal est `compte_confirme(utilisateur)` ; appeler `effacer_courriel_responsable` après `demander`.
- `public(joueur, regle)`. `Accord` gagne `demande_le`, `renvois` et `relance_le`. Services : `consulter(jeton) -> Accord | None`, `donner(jeton, *, prenom, nom, lien)`, `refuser(jeton)`, `retirer(jeton)`, `relancer(utilisateur)` (hors des deux renvois) ; `refuser` ne supprime pas le compte, le lot 4 le fait.
- Un compte non confirmé ou suspendu est retenu ; un compte en attente de suppression reste affiché jusqu'au terme.
- `images.services` (lot 2) : `enregistrer_image(contenu, *, publier=True, nettoyer_original=False)`, `depublier(image)`, `republier(image)`, `effacer_image(image)`. Une photo de joueur s'enregistre avec `nettoyer_original=True` : aucune position GPS n'est gardée, même en privé. Ce lot les écrit et dépublie la photo dès que le joueur n'est plus « complet ».
- Un mineur avec accord est visible dans un tournoi, un circuit et un classement Jeunes ; son profil n'en dit rien (tournois, palmarès, rang, confrontations).
- `joueurs/liens.py` : le surtitre du lien court passe par `public()`. Une capture n'est jamais servie avec un joueur réduit.
- Le code court d'un joueur créé par un compte est aléatoire : il ne reprend pas le pseudo.

## Fichiers du lot (exclusifs)

`demo*.py` à la racine des apps est au lot `6-demonstration` (en aval) : ne pas y toucher.

- `apps/api/apps/accords/**` [nouveau]
- `apps/api/apps/joueurs/**`
- `apps/api/apps/selections/**`
- `apps/api/apps/teams/**`
- `apps/api/apps/tournois/**`
- `apps/api/apps/inscriptions/**`
- `apps/api/apps/matchs/**`
- `apps/api/apps/classements/**`
- `apps/api/apps/circuits/**`
- `apps/api/apps/communautes/**` (aucune donnée de joueur servie à la 3c : aucun changement attendu)
- `docs/superpowers/plans/comptes/2-accords.md` (ce plan : Avancement)
- `apps/api/apps/images/services.py`
- `apps/api/apps/images/tests/**`

## Fichiers en lecture seule

`apps/api/apps/{comptes,noyau,courriel,liens,jeux,chiffres,accueil,images,contact,legal}/**`, `apps/api/config/**`,
`apps/api/openapi.yaml`, `apps/web/**`, `docker/**`, `scripts/**`. Besoin d'y toucher → **s'arrêter et le signaler**.

## À vérifier au lancement

Un nom différent s'adapte ; un manque qui empêche une règle se signale.

- Lot 1 : `comptes.models.Utilisateur.{date_naissance,langue,confirme_le,joueur}` (`related_name="compte"`), `ReglagesAge.accord`.
- Lot 1 : `comptes.services.age(utilisateur, le)` ; 29 février = 1er mars les années communes.
- Lot 1 : `comptes.signaux.{compte_confirme,compte_supprime}` : arguments (supposé `utilisateur=`), dans la transaction, Google et Discord compris.
- Lot 1 : **`Utilisateur.courriel_responsable`**, absent du § 16. Sans lui, s'arrêter avant la tâche 1.
- Lot 1 : moment de création du `Joueur` ; `comptes.tests.fabriques` ; `noyau.jetons.{creer,lire,consommer}`.
- 4a : `inscriptions.lecture.participants` ; `inscriptions.services.{retirer,InscriptionRefusee}`.
- 4b : `matchs.noms.{camp,inscriptions_montrables}`, `matchs.bracket.empreinte_visibilite`, `matchs.cache.oublier`.
- 4b : `matchs.services.{saisir,retirer_capture}` (idempotent ? champ de la copie publique ?), condition de `capture` de la fiche.
- 4b : masques ou filtres « Jeunes » de `matchs.{palmares,resultats,confrontations,fiche}`.
- 4c : `classements.lecture.{montrables,rang,lignes}`, `{classements,circuits}/{serializers,export}.py`.
- 4c : les `blocs.py` excluent Jeunes des profils par leur propre filtre, pas par `montrables`.

## Décisions

**La règle** (`selections/mineurs.py`, dans cet ordre ; « compte » = compte lié au joueur) :

| Situation | `cas` (profil, tournois, classements) | Sélection |
|---|---|---|
| `masque`, ou compte non confirmé | RETENU | retenu |
| Compte daté, moins de N ans, sans accord `donne` | RETENU | retenu |
| Compte daté, moins de N ans, accord `donne` | REDUIT | retenu |
| Compte daté, majeur | COMPLET (marqueur `mineur` et Jeunes ignorés) | retenu si la sélection est Jeunes |
| Sans date, `mineur` ou membre d'une sélection Jeunes | RETENU | retenu |
| Sans date, majeur | COMPLET | complet |

`N = max(18, ReglagesAge.accord)`. Majeur au jour `T` (`timezone.localdate()`) : né au plus tard `T` moins N ans ; si ce
jour n'existe pas, le 28 février.

**Données d'un réduit** : `nom`, `nom_civil`, `departement`, `image` à `null`, `gamertags` à `[]`. Champs déjà
annulables : **aucun changement de schéma**. Ni la recherche par nom, ni le filtre ou la liste des départements ne le
situent.

**Jeunes** : les pages d'un tournoi, d'un circuit et d'un classement Jeunes montrent désormais les non retenus (4a § 6,
4c § 7). Ce qui est rattaché à un **profil** reste hors Jeunes, inchangé : tournois joués, palmarès et matchs du profil,
rang, confrontations.

**Capture de match** : publiée et servie seulement si aucun joueur d'un camp (alignés compris) n'est retenu **ni réduit**
(une image d'écran peut porter un gamertag).

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base, de l'ORM, de Redis ni de l'horloge (les fonctions
  reçoivent le jour) ; services et fabriques. Jamais de code de production changé pour un mauvais test (le signaler).
  100 % du code modifié couvert. Ni `retry` ni attente fixe. Commandes par `make` (et `git`).
- `filterwarnings = error`, `mypy` strict, `ruff` avec `S`. Migrations pour la seule app `accords`.
- Aucun message, journal ni schéma ne contient une date de naissance, un nom de mineur ou un jeton ; le schéma ne
  contient jamais le mot « mineur ».
- Requêtes en nombre constant : la règle se charge une fois par réponse, sous `selections.lecture.instantane()`.

## Points de revue

1. **Sérialiseur oublié**, et **fuite indirecte** : recherche, filtre et liste des départements, tri, capture, lien court.
2. **Fermé par défaut** : dans le doute, après refus, retrait ou suppression : retenu.
3. **Sélections** : un réduit y reste un mineur ; aucun lien vers son profil ; aucun rang.
4. **Caches** : clé et `ETag` du bracket au passage complet ↔ réduit ; effet après validation, pas avant.
5. **Concurrence** : deux décisions sur un accord ; lien ancien après un renvoi.
6. **Dates** : veille et jour des 18 ans, 29 février, minuit du Bénin.
7. E-mail au responsable : le pseudo seul ; une inscription tirée ne bloque pas le retrait.

Aucune interface : ni e2e ni contrôle visuel (lot 5, à 375, 768, 1024, 1440 et 1920 px).

**Fin de chaque tâche** : test vu en échec, code, `make test-cible` des apps touchées vert, cocher, commit.
Chemins des tâches sous `apps/api/apps/`.

---

### Tâche 1 : app `accords`

**Fichiers :** créer `accords/{__init__,apps,models,services,lecture,signaux}.py`, `migrations/{__init__,0001_initial}.py`,
`tests/{__init__,fabriques,test_modele,test_services,test_lecture}.py`.

**Interfaces** (produit, lu par les lots 4, 5, 7, 8) :

```python
# models.py
class Accord: utilisateur (OneToOne, CASCADE, related_name="accord"); courriel; etat (attendu, donne, refuse, retire)
    prenom; nom; lien (parent, tuteur, autre); le (null); version (du texte « mineurs » accepté)
    demande_le; renvois = 0; relance_le (null)          # ajouts au § 16, pour les lots 4 et 8
# services.py
class AccordRefuse(ValueError)                           # « champ : motif », rien d'écrit
def demander(utilisateur, courriel: str) -> Accord: ...  # mineur confirmé ; adresse valide, autre que celle du compte
def renvoyer(accord) -> None: ...                        # deux au plus, état attendu
def relancer(accord) -> None: ...                        # une fois (appelée par le lot 4)
def donner(jeton: str, *, prenom: str, nom: str, lien: str, certifie: bool) -> Accord | None: ...
def refuser(jeton: str, *, prenom: str, nom: str, lien: str, certifie: bool) -> Accord | None: ...
def retirer(jeton: str) -> Accord | None: ...            # jeton « accord-suivi »
def lire_demande(jeton: str) -> Accord | None: ...       # ne consomme rien (GET du lot 5)
def lire_suivi(jeton: str) -> Accord | None: ...
# lecture.py
def accord_valide(joueur) -> bool: ...
def joueurs_avec_accord() -> QuerySet: ...               # pk, sous-requête de la règle
# signaux.py
accord_change = Signal()                                 # accord=…, envoyé dans la transaction
```

Règles :
- Jeton de demande : usage `accord`, 14 jours, cible `"<pk>:<renvois>"` : un renvoi périme les anciens. Suivi : usage
  `accord-suivi`, cible `"<pk>"`, 10 ans, jamais consommé par une lecture.
- Transitions sous `select_for_update` : attendu → donne ou refuse ; donne → retire ; retire → donne (lien de suivi) ;
  refuse est terminal. `donner` et `refuser` consomment le jeton et exigent prénom, nom, lien, certification.
- `apps.py` : à `compte_confirme`, un mineur avec `courriel_responsable` → `demander`. Rien au responsable avant.
- Le refus n'efface rien ici : la suppression du compte est au lot 4, qui écoute `accord_change`.

- [ ] **Étape 1** : tests. Chaque transition permise et interdite ; adresse du compte (casse comprise) ; majeur refusé ;
  jeton rejoué, expiré, d'un autre accord, périmé par un renvoi ; troisième renvoi ; champ ou certification manquant (le
  jeton reste valable) ; deux décisions simultanées (`transaction=True`) ; signal dans la transaction ; `accord_valide`
  sans compte, attendu, donné, retiré.
- [ ] **Étape 2** : implémenter ; `make test-cible T=apps/api/apps/accords`, `make migrations-check`.
- [ ] **Étape 3** : commit `feat(accords): enregistre l'accord du responsable légal`.

---

### Tâche 2 : e-mails de l'accord

**Fichiers :** créer `accords/courriels.py` (modèle : `contact/courriels.py`), `tests/test_courriels.py` ; modifier
`services.py`.

**Interfaces :** `demande(accord, jeton)`, `relance(accord, jeton)`, `preuve(accord, jeton_suivi)`, `retrait(accord)` :
par `envoyer_courriel`, texte et HTML, dans `utilisateur.langue`. Liens `{SITE_URL}/accord/<jeton>` (page du lot 5).
Demande : pseudo et explication. Preuve : décision, date, ce qui est public, lien de suivi.

- [ ] **Étape 1** : tests. Destinataire, langue, lien ; ni date de naissance, ni adresse du mineur, ni nom ; preuve d'un
  refus sans lien de suivi ; transaction annulée : aucun envoi ; aucun jeton dans `caplog`.
- [ ] **Étape 2** : implémenter ; commit `feat(accords): écrit au responsable légal`.

---

### Tâche 3 : la règle des trois cas

**Fichiers :** modifier `selections/{mineurs.py,README.md}`, `joueurs/lecture.py` ; tests
`selections/tests/test_mineurs.py`, `joueurs/tests/{test_lecture,fabriques}.py`.

**Interfaces** (produit) :

```python
# selections/mineurs.py
class Cas(StrEnum): RETENU, REDUIT, COMPLET
def limite(le: date, ans: int) -> date: ...                          # dernière date de naissance majeure
class RegleMineurs:
    @staticmethod
    def retenus(le: date | None = None) -> QuerySet[Joueur]: ...
    @staticmethod
    def reduits(le: date | None = None) -> QuerySet[Joueur]: ...
    @classmethod
    def charger(cls) -> RegleMineurs: ...                            # une requête, comme aujourd'hui
    def cas(self, joueur) -> Cas: ...
    def est_retenu(self, joueur) -> bool: ...                        # cas RETENU
    def est_retenu_en_selection(self, joueur, categorie: str) -> bool: ...
# joueurs/lecture.py
def affichables() -> QuerySet[Joueur]: ...                           # réduits compris
@dataclass(frozen=True) class JoueurPublic: slug, pseudo, nom, departement, image, gamertags, reduit
def public(joueur, regle: RegleMineurs) -> JoueurPublic: ...         # lève sur un retenu
```

`public` reçoit la règle chargée (le § 16 écrit `public(joueur)`) : sans elle, une requête par joueur.
`ligne`, `photo`, `profils_liables`, `joueur_du_resultat` emploient `est_retenu_en_selection`.

- [ ] **Étape 1** : tests. `limite` en littéraux (28 et 29 février, 1er mars, années bissextile et commune), même
  verdict que `comptes.services.age` ; chaque ligne du tableau, profil et sélection ; veille et jour des 18 ans ; seuil à
  21, puis sous 18 (ignoré) ; `charger` en une requête ; `public` d'un réduit aux champs posés par `update` : tous vides.
- [ ] **Étape 2** : implémenter. La tâche 4 suit avant toute PR : les sérialiseurs ne passent pas encore par `public`.
- [ ] **Étape 3** : commit `feat(selections): distingue joueur retenu, réduit et complet`.

---

### Tâche 4 : profils, annuaire, lien court, teams et sélections

**Fichiers :** modifier `joueurs/{lecture,serializers,views,liens}.py`, `teams/{lecture,serializers,views}.py`,
`selections/{serializers,services}.py` et leurs tests.

| Endroit | Pour un réduit |
|---|---|
| `FicheJoueurSerializer` | sans `nom`, `image`, `departement`, `gamertags` |
| `LigneJoueurSerializer` | sans `nom`, `image`, `departement` |
| `joueurs.lecture.annuaire` | `q` ne compare prénom et nom que hors réduits ; le filtre `departement` l'écarte |
| `joueurs/liens.py` (aperçu `/j/`) | surtitre sans département |
| `JoueurCiteSerializer` (effectif et passages d'une team) | sans `nom`, `image` |
| Sélections : ligne, lien de profil, photo, résultat, `services` (détacher la photo) | reste un mineur |

Les vues chargent la règle dans `instantane()` et la passent au contexte.

- [ ] **Étape 1** : tests à « deux mondes » : changer nom, département, photo et gamertags d'un réduit ne change aucun
  octet de ces réponses. `q` sur son nom, `departement` sur le sien : absent ; sur son pseudo : présent. Sélection Open
  avec accord : ni nom, ni lien, ni photo ; majeur par la date : retenu en Jeunes, complet en Open. Requêtes constantes.
- [ ] **Étape 2** : implémenter ; `make check-generated` (schéma inchangé).
- [ ] **Étape 3** : commit `feat(joueurs): sert d'un profil réduit le pseudo, les jeux, la team et les résultats`.

---

### Tâche 5 : tournois, bracket, matchs, résultats

**Fichiers :** modifier `inscriptions/lecture.py`, `tournois/{fiche,serializers,views}.py`,
`matchs/{noms,bracket,fiche,resultats,palmares,confrontations,services,serializers,views}.py` selon le besoin, tests.

- **Participants** (joueurs, alignés d'une team) : `public` ; supprimer « Jeunes → `total = 0` ».
- **`matchs.noms.camp`**, porte unique du bracket, des listes et fiches de matchs, des podiums, places, vainqueurs et
  adversaires d'un profil : masqué = `RETENU` seul (plus la catégorie) ; réduit : `nom_civil`, `image`, `departement`
  nuls (`team`, `tag`, `tete` gardés). `inscriptions_montrables` annote `montrable` et `reduit`.
- **Capture** : condition servie, et `saisir(capture_publique=True)` sans copie publique, selon la décision ci-dessus.
- **`empreinte_visibilite`** : retenus **et** réduits des inscrits.
- **Jeunes** : ôter tout masque par catégorie ; `confrontations` et portée du profil (`palmares`, `joués`) inchangées.

- [ ] **Étape 1** : tests. Dictionnaire entier d'un camp réduit ; Jeunes (bracket, participants, match, fil,
  résultats) : retenu masqué, réduit et majeur montrés ; profil : Jeunes toujours absent ; `ETag` différent après complet
  → réduit sans signal ; capture absente avec un réduit ; aligné réduit sans nom civil ; requêtes constantes. Les tests
  amont « Jeunes tout masqué » sont réécrits, pas supprimés.
- [ ] **Étape 2** : implémenter ; `make test-cible T="apps/api/apps/inscriptions apps/api/apps/tournois apps/api/apps/matchs"`.
- [ ] **Étape 3** : commit `feat(matchs): montre les joueurs avec accord, y compris en catégorie Jeunes`.

---

### Tâche 6 : classements, circuits, CSV

**Fichiers :** modifier `classements/{lecture,serializers,views,export}.py`, `circuits/{serializers,views,export}.py`,
tests (les `blocs.py` seulement si un test le montre nécessaire).

- `montrables` : ni anonyme, ni non affichable ; la condition sur Jeunes disparaît.
- Ligne d'un réduit (page, podium, top 10 d'un jeu, CSV) : `nom_civil`, `image`, `departement` vides ; absent du filtre
  `departement` et de la liste `departements`.
- Circuits (cumul et ligue) : retirer « Jeunes : masqué sans appel » ; tout passe par `camp`. Le cumul en cache ne porte
  que des identifiants : rien à vider.
- Profil, annuaire, sélection (`blocs`) : aucun rang Jeunes ; aucun rang de sélection pour un mineur, même avec accord.

- [ ] **Étape 1** : tests. Les deux CSV sans département ni nom du réduit ; seul de son département : non proposé ;
  Jeunes : réduit nommé, retenu « Joueur non affiché » ; fiche et annuaire sans rang Jeunes ; sélection : `rang` nul.
- [ ] **Étape 2** : implémenter ; `make test-cible T="apps/api/apps/classements apps/api/apps/circuits"`, `make check-generated`.
- [ ] **Étape 3** : commit `feat(classements): applique les trois cas aux classements, circuits et exports`.

---

### Tâche 7 : effet immédiat

**Fichiers :** créer `joueurs/visibilite.py`, `joueurs/tests/test_visibilite.py` ; modifier `joueurs/{apps,services}.py`,
`selections/services.py`, `accords/services.py`, tests.

**Interfaces :** `def a_change(joueur: Joueur) -> None`, dans la transaction de l'appelant (les lots 3, 4, 8 l'appellent
après tout changement de cas qu'aucun signal ne porte) :
1. compte mineur : `mineur = True`, prénom et nom effacés (après suppression du compte, le profil reste ainsi retenu) ;
2. cas autre que COMPLET : `matchs.services.retirer_capture` sur les matchs publiés de ses inscriptions, seul ou aligné.
   Une panne du stockage est journalisée (clé du match seule) et ne bloque pas : la capture n'est déjà plus servie ;
3. `transaction.on_commit(matchs.cache.oublier)`.

Branchements (`joueurs/apps.py`) : `compte_confirme`, `compte_supprime`, `accord_change`. Appels directs :
`enregistrer_joueur` (masquage), services de sélection (entrée en Jeunes). Aucun autre cache serveur ne porte de nom
(pages `force-dynamic`, API lue en `no-store`).

`accords.services.retirer` annule aussi, par `inscriptions.services.retirer`, ses inscriptions en son nom aux tournois
non commencés ; un refus (tableau tiré) est journalisé, le joueur restant non affiché. Les alignements dans une team
restent (masqués).

- [ ] **Étape 1** : tests (`django_capture_on_commit_callbacks`, `cache.clear()`). Retrait, cache du bracket chaud :
  l'ancien `ETag` reçoit 200 sans pseudo ; rien avant validation ni après annulation ; copie de capture absente du
  stockage de test ; inscriptions à venir retirées, passées intactes, tableau tiré sans erreur ; accord redonné : le
  pseudo revient ; compte mineur rattaché à un profil nommé : nom effacé.
- [ ] **Étape 2** : implémenter ; commit `feat(accords): applique un retrait dès la requête suivante`.

---

### Tâche 8 : balayage des réponses publiques

**Fichiers :** créer `accords/tests/test_etancheite.py`.

Un joueur à pseudo, nom, département, photo et gamertags uniques, présent partout (team, sélection Open, tournois Open et
Jeunes terminés, bracket, classement, circuit), construit par les services. Paramétré : sans accord, refusé, donné,
retiré. Toutes les routes GET du schéma menant à un joueur (annuaire, fiche et sous-pages, teams, sélections, tournois,
participants, bracket, matchs, résultats, classements, circuits, les deux `export.csv`, jeux, liens courts, états), en
`fr` et `en`.

- [ ] **Étape 1** : sans accord, refus, retrait : ni pseudo ni `slug` dans aucun corps, fiche et état 404. Donné : pseudo
  présent ; nom, département, `dossier` de la photo, gamertags, date de naissance absents partout.
- [ ] **Étape 2** : une route du schéma ni balayée ni listée « sans joueur » fait échouer le test. Une fuite se corrige
  dans les fichiers du lot ; hors du lot, elle se signale.
- [ ] **Étape 3** : commit `test(accords): balaie les réponses publiques selon les trois cas`.

---

### Tâche 9 : vérification du lot

- [ ] `make lint`, `make typecheck` ; `make test-cible T=apps/api` (la règle sert jeux, chiffres, accueil, liens).
- [ ] `make coverage-diff BASE=feature/comptes` : 100 % du code modifié. `make check-generated`, `make migrations-check`.
- [ ] e2e : sans objet (profil api) ; signaler tout e2e du site qui suppose « Jeunes tout masqué ».
- [ ] Périmètre : `make devteam-perimetre LOT=2-accords PLAN=docs/superpowers/plans/comptes/2-accords.md BASE=origin/feature/comptes` ;
  attendu « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
