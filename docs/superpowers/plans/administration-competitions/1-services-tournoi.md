# Services d'accueil et de tournoi pour le panel — Plan d'implémentation

**Objectif** : les services qui manquent aux lots 3 et 4 : garde des joueurs, profil sur place, accueil, liste collée,
gestion d'un tournoi.

**Architecture** : services et lectures seuls ; aucune route, fichier généré ni démonstration. On étend les 4a et 5b sans
les réécrire. **Stack** : Django 6.1, PostgreSQL 18, pytest.

**Spec** : `docs/superpowers/specs/2026-12-28-6b-administration-competitions-base.md` (§ 5, 6 ; § 16 fait autorité).
Mission `administration-competitions`, lot `1-services-tournoi`. Matchs, classements, circuits : lot
`15-services-matchs`.

**Critères du § 13** : aucun mineur sans accord pointé, aligné ou inscrit ; profil créé sur place public nulle part avant
vérification de l'âge.

## Exécution

- **Mission** : `administration-competitions` · **Issue** : à compléter au lancement
- **Branche** : `feature/administration-competitions-1-services-tournoi` · **Base** :
  `feature/administration-competitions` · **Profil** : api
- **Dépendances** (à fusionner avant) : aucune.
- `make` dans le worktree du lot. Un commit d'une ligne par tâche (Conventional Commits en français, sans trailer). Ni
  `--force` ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Garde, majorité vérifiée, profil sur place
- [ ] **Tâche 2** Ajout sur place, pointage et clôture de l'accueil
- [ ] **Tâche 3** Liste collée
- [ ] **Tâche 4** Tournois : dupliquer, contrôler, annuler
- [ ] **Tâche 5** Vérification du lot

> Reprise : (vide)

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Scindé : matchs, classements et circuits sont au lot 15.
- Pointage : `PATCH /admin/inscriptions/{id} { present, envoi, le }` avec `If-Match` ; `le` est l'instant du geste, le plus récent gagne (`Inscription.pointee_le`). Aucune route `…/pointage`.
- Retirer une inscription faite par erreur : `DELETE /admin/inscriptions/{id}` avec `If-Match`, avant le tirage seulement (refus `tiree`), journalisé.
- Dupliquer : `dupliquer(tournoi, *, nom_fr, debut, fin, par)` ; l'écran demande le nom et les dates, l'adresse de la copie en découle.
- `Consequences(inscrits_a_prevenir, responsables, deplace, refus)` ; les refus sont tenus par les services d'écriture. `Manque(champ, motif, vue, epreuve)`. `Tournoi.libelle_journal`.
- Un tournoi publié avec des inscrits ne repasse pas en brouillon : il s'annule.
- Accord retiré après le tirage : le joueur reste au tableau, n'est plus pointable, et l'arbitre le disqualifie.
- Les services n'écrivent pas au journal ; les vues des lots 3 à 6 le font.

## Fichiers du lot (exclusifs)

Nouveaux composants : sans objet.

- `apps/api/apps/tournois/**`
- `apps/api/apps/inscriptions/**`
- `apps/api/apps/joueurs/**`
- `docs/superpowers/plans/administration-competitions/1-services-tournoi.md` (ce plan : Avancement)

## Fichiers en lecture seule

- Couverts par les globs mais **non modifiés** : `demo*.py` (lot 2), dossiers `admin/` (lots 3 à 6).
- Tout le reste, dont `apps/api/apps/{matchs,classements,circuits,accords,selections,reclamations,avis,parametres}/**`
  et `apps/web/**`.

Besoin d'y toucher → **s'arrêter et le signaler**.

## À vérifier au lancement

Un nom différent s'adapte ; un écart de sens se signale.

- `inscriptions.conditions.{est_mineur,empechement,InscriptionRefusee}`
- `accords.lecture.{accord_valide,joueurs_avec_accord}` ; `selections.mineurs.{RegleMineurs,Cas}`
- `joueurs.visibilite.a_change`
- `inscriptions.services.{inscrire,retirer,pointer,modifier_alignement,confirmer_sur_place}`
- `inscriptions.nombres.COMPTEES` ; états `attente-courriel`, `attente-accord`
- `tournois.services.{DonneesTournoi,enregistrer_tournoi,changer_statut}` ; `tournois.signaux.tournoi_deplace`
- `TournoiJeu.tirage_le`, relation inverse `TournoiJeu.phases`
- `avis.destinataires.{inscrits,responsable}` ; `parametres.lecture.lire().categories_ouvertes`
- `reclamations` : `test_toute_cle_vers_joueur_est_traitee` ; `joueurs/fusion.py` (`CHAMPS`)
- Démonstrations 4a à 5b : aucune ne crée une catégorie fermée par défaut (`veterans`), ne pointe ou n'aligne un mineur
  sans accord hors tournoi terminé, ni n'ajoute sur place hors âge ou catégorie

## Déjà livré : ne rien refaire

4a : `enregistrer_tournoi`, `changer_statut`, `supprimer_brouillon`, `retirer`. 5b : places, conditions, `inscrire`,
`confirmer_sur_place`, compositions, `teams_incompletes`.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base, de l'ORM ni de l'horloge (instant en paramètre) ;
  fabriques ou services. Ne jamais changer le code de production pour un mauvais test. 100 % du code modifié couvert. Ni
  `retry` ni `sleep`. Commandes par `make`.
- `filterwarnings = error`, `mypy` strict, `ruff` avec `S`. Migrations à la main ; aucune dépendance.
- Refus : l'exception du domaine, `"champ : motif"`, rien d'écrit. Rien ne dit pourquoi un joueur est retenu, ni son âge.
- Verrous : tournoi d'abord, puis team, passages, épreuve ; objet reçu **relu après** le verrou.
- Droit et journal sont aux vues (6a) : les services reçoivent `par` sans journaliser.

## Points de revue

1. **Mineurs** : inscrire, pointer, aligner et recomposer passent par la garde.
2. **Gestes hors ligne** : un pointage ancien n'écrase jamais un plus récent.
3. **Homonymes** : jamais de choix automatique.
4. Les refus « dès la première inscription » tiennent sous concurrence, pas seulement à l'annonce.
5. Les absents retirés reçoivent les avis 5b (`inscription_changee`).
6. Requêtes constantes (accueil à 256, liste de 256 lignes).

Aucune interface : ni e2e ni contrôle visuel (375, 768, 1024, 1440, 1920 px : lots 8 à 11).
Chemins sous `apps/api/apps/`.

---

### Tâche 1 : garde, majorité, profil sur place

**Fichiers :** créer `joueurs/{garde,sur_place}.py`, une migration de `joueurs`,
`joueurs/tests/{test_garde,test_sur_place}.py` ; modifier `joueurs/{models,fusion}.py`, `inscriptions/conditions.py`.

```python
# garde.py : seule règle ; est_mineur y descend, inscriptions.conditions le réimporte
def est_mineur(joueur, regle: RegleMineurs) -> bool: ...
def motifs(joueurs: Sequence[Joueur]) -> dict[int, str]: ...   # pk -> "accord" | "courriel" ; requêtes constantes
def peut_jouer(joueur) -> bool: ...                            # motif autre que "accord"
def majorite_verifiable(joueurs: Sequence[Joueur]) -> set[int]: ...
# models.py : CreationSurPlace(cle UUID unique, joueur FK CASCADE, le)
@dataclass(frozen=True, kw_only=True)
class DonneesSurPlace:
    pseudo: str; jeu: Jeu; majeur_verifie: bool = False
    prenom: str = ""; nom: str = ""; plateforme: str = ""; identifiant: str = ""
def verifier_majorite(joueur: Joueur, par: Utilisateur) -> Joueur: ...
def creer_sur_place(donnees: DonneesSurPlace, par: Utilisateur, *, envoi: UUID) -> Joueur: ...
def proches(pseudo: str, identifiant: str = "") -> list[Joueur]: ...      # 10 au plus
```

- `accord` : mineur ou âge inconnu sans accord valide. `courriel` : majeur au compte non confirmé ; il ne ferme pas la
  garde (la 5b le tient par l'état `attente-courriel`). `accord` l'emporte.
- `creer_sur_place` passe par `enregistrer_joueur` : `mineur = not majeur_verifie`, `masque=False` ; le nom d'un majeur
  vérifié est écrit dès la création, refusé sinon. `envoi` rejoué (verrou consultatif) : le même joueur, rien d'écrit.
- `verifier_majorite` : sous verrou, `mineur=False` puis `a_change` ; déjà majeur : sans effet. Refus « majorite : » si
  un compte daté le dit mineur (seul l'accord vaut), ou sans date et dans une sélection Jeunes (toujours retenu) ;
  `majorite_verifiable` dit les mêmes cas. Ni date, ni copie, ni numéro reçus.
- `proches` : pseudo sans accent ni casse égal ou contenu, ou même identifiant de jeu ; non affichables compris, fondus
  exclus ; égaux d'abord.
- `joueurs/fusion.py` : `joueurs.CreationSurPlace.joueur` dans `CHAMPS` (ligne conservée).

- [ ] Tests d'abord : non vérifié, vérifié, compte mineur sans accord, avec, retiré, majeur masqué, majeur non confirmé ;
  requêtes égales à 2 et 256 joueurs. Profil non vérifié absent de l'annuaire, de la recherche, des chiffres ; lien court
  404. Même `envoi` deux fois et en concurrence : un joueur. Refus sans écriture. `proches` : homonymes, accents,
  identifiant, fondu. `reclamations` et `inscriptions` verts.
- [ ] Commit `feat(joueurs): garde qui peut jouer et crée un profil sur place`.

### Tâche 2 : ajout sur place, pointage, clôture

**Fichiers :** créer une migration de `tournois` et une d'`inscriptions`, `inscriptions/accueil.py`,
`inscriptions/tests/test_accueil.py` ; modifier `tournois/models.py`, `inscriptions/{models,services}.py`.

```python
# TournoiJeu.accueil_clos_le, Inscription.pointee_le : DateTimeField null
def pointer(inscription: Inscription, present: bool = True, *, le: datetime | None = None) -> Inscription: ...
def retirer_ajout(inscription: Inscription, par: Utilisateur) -> Inscription: ...
def inscrire(..., certifie: bool = False) -> Inscription: ...
def clore_accueil(epreuve: TournoiJeu, retirer_absents: bool) -> int: ...   # nombre retirés
# accueil.py
@dataclass(frozen=True, kw_only=True)
class LigneAccueil: inscription: Inscription; alertes: tuple[str, ...]   # accord, courriel, incomplete
@dataclass(frozen=True, kw_only=True)
class Accueil: lignes: list[LigneAccueil]; presents: int; inscrits: int; clos_le: datetime | None
def accueil(epreuve: TournoiJeu) -> Accueil: ...   # tout sauf retirées ; présents et inscrits : COMPTEES
def accueil_clos(epreuve: TournoiJeu) -> bool: ...
```

- `inscrire` à l'origine `sur-place` contrôle **âge et catégorie** au premier jour (codes `age`, `categorie` de la 5b),
  joueur ou alignés. Majeur vérifié sans date : admis si `age_minimum` ≤ 18, jamais en Jeunes ni Vétérans ; Féminin :
  `certifie` exigé. L'origine `federation` (historique) ne change pas.
- `pointer` : règles 4a ; aucune condition de date (un tournoi avant son jour est accepté). `present=True` passe par la
  garde sur le joueur ou **chaque** aligné (« accord : manquant », personne désigné). `le` = instant du geste (défaut et
  plafond : maintenant), gardé dans `pointee_le` ; un geste plus ancien que `pointee_le` est sans effet : **le plus récent
  gagne**.
- `retirer_ajout` : origine `sur-place`, avant le tirage ; appelle `retirer` (5b) et vide `pointee_le`.
- `modifier_alignement` passe par la garde (sauf tournoi terminé).
- Alertes : `courriel` = `attente-courriel` (`confirmer_sur_place` avant de pointer) ; `incomplete` = team sous
  `titulaires`.
- `clore_accueil` : refus si tirée, annulé ou terminé. `retirer_absents` retire inscrites et `attente-courriel`, jamais
  les présentes. Pose `accueil_clos_le` (premier instant gardé) ; rejouable ; n'interdit ni ajout tardif ni pointage.

- [ ] Tests d'abord : chaque refus d'âge et de catégorie ; pointer, dépointer, en concurrence ; geste ancien ignoré,
  horloge en avance plafonnée ; accord retiré après tirage : refus ; team avec un aligné refusé ; retrait d'un ajout
  (en ligne et tiré : refus) puis réajout ; clôture avec et sans retrait, rejouée ; `enregistrer_tournoi` garde
  `accueil_clos_le` ; mêmes requêtes à 2 et 256 inscrits.
- [ ] Commit `feat(inscriptions): ajoute et pointe sur place, et clôt l'accueil`.

### Tâche 3 : liste collée

**Fichiers :** créer `inscriptions/liste.py`, `inscriptions/tests/test_liste.py`.

```python
@dataclass(frozen=True, kw_only=True)
class LigneAnalysee:
    saisie: str; etat: str                # connu | nouveau | ambigu | age-a-verifier
    candidats: tuple[Joueur, ...]; inscription: int | None = None
def analyser_liste(texte: str, epreuve: TournoiJeu) -> list[LigneAnalysee]: ...     # n'écrit rien
```

- Lignes vides ignorées ; pseudo égal sans accent, casse ni espaces de bord ; une saisie répétée n'est rendue qu'une
  fois. Refus : plus de 256 lignes remplies, ligne de plus de 40 caractères ou avec balise, épreuve « teams ».
- Aucun profil : `nouveau`. Un seul : `connu`, ou `age-a-verifier` si la garde le refuse ; `inscription` dit qu'il est
  déjà inscrit. **Deux ou plus** : `ambigu`, même si l'un est inscrit.
- Rien n'est inscrit en masse : chaque personne passe par `inscrire` (ou la tâche 1), une à une.

- [ ] Tests d'abord : les quatre états ; homonymes mineur et majeur ; répétition ; 256 lignes aux mêmes requêtes que 10 ;
  257 refusées.
- [ ] Commit `feat(inscriptions): analyse une liste de pseudos`.

### Tâche 4 : tournois

**Fichiers :** créer `tournois/panel.py`, `tournois/tests/test_panel.py` ; modifier `tournois/{models,services,signaux}.py`
(les fonctions sont réexportées par `services`).

```python
tournoi_duplique = Signal()      # source=, copie= ; dans la transaction (phases copiées par le lot 15)
@dataclass(frozen=True, kw_only=True)
class Manque: champ: str; motif: str; vue: str; epreuve: int | None = None        # vue : fiche | phases
@dataclass(frozen=True, kw_only=True)
class Consequences:
    inscrits_a_prevenir: int; responsables: int; deplace: bool; refus: dict[str, str]
def dupliquer(tournoi: Tournoi, *, nom_fr: str, debut: date, fin: date, par: Utilisateur) -> Tournoi: ...
def manques(tournoi: Tournoi) -> list[Manque]: ...
def consequences(tournoi: Tournoi, donnees: DonneesTournoi) -> Consequences: ...    # n'écrit rien
def annuler(tournoi: Tournoi, par: Utilisateur, *, motif_fr: str, motif_en: str = "") -> Tournoi: ...
# Tournoi.libelle_journal() -> str : nom_fr
```

- `dupliquer` : brouillon reprenant `DonneesTournoi`, épreuves et étapes, avec le nom et les dates reçus (l'adresse vient
  du nouveau nom) ; ouverture et clôture décalées d'autant que le début ; ni inscriptions, code court, annulation,
  `tirage_le` ni `accueil_clos_le`.
- `manques`, tous bloquants pour la publication **[à confirmer]** : `fin` passée (`passee`), `presentation_fr` vide,
  `reglement` (ni document ni points) (`absent`), et par épreuve sans phase (`vue="phases"`).
- `consequences` : `inscrits_a_prevenir` = personnes d'`avis.destinataires.inscrits` (toujours rempli ; imports dans la
  fonction) ; `responsables` = celles qui ont un `avis.destinataires.responsable` ; `deplace` : date, heure ou lieu changés
  hors brouillon ; `refus` : `epreuves` (jeux, titulaires, participants) et `categorie`, dès une inscription, retirée
  comprise.
- Ces refus sont **tenus par `enregistrer_tournoi`**, sous le verrou du tournoi (relation inverse, sans importer
  `inscriptions`), par la même fonction que `consequences`.
- `enregistrer_tournoi` refuse aussi, à la **création**, une catégorie fermée par les paramètres (« categorie : fermée »).
- `changer_statut` : un tournoi publié qui a une inscription ne repasse pas en brouillon (« statut : »).
- `annuler` : `motif_fr` (phrase publique) obligatoire, puis `changer_statut`.

- [ ] Tests d'abord : copie champ par champ, source intacte, clôture décalée ; catégorie fermée puis ouverte ; chaque
  manque avec sa vue ; nombres à prévenir, responsables, `deplace` ; chaque refus annoncé **et** appliqué, inscription
  concurrente comprise (`transaction=True`) ; retour en brouillon refusé ; motif vide.
- [ ] `make test-cible T=apps/api` ; commit `feat(tournois): duplique, contrôle et annule un tournoi`.

### Tâche 5 : vérification du lot

**Fichiers :** aucun nouveau.

- [ ] `make lint` et `make typecheck` verts ; `make test-cible T=apps/api`.
- [ ] `make coverage-diff BASE=feature/administration-competitions` : 100 % du code modifié.
- [ ] `make check-generated` (aucun écart) et `make migrations-check`.
- [ ] e2e et contrôle visuel : sans objet (profil api).
- [ ] Périmètre : `make devteam-perimetre LOT=1-services-tournoi
  PLAN=docs/superpowers/plans/administration-competitions/1-services-tournoi.md
  BASE=origin/feature/administration-competitions` : « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, commits, commandes et résultats, points à signaler.
