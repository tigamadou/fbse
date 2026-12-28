# Services des joueurs, des comptes et des accords — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord.

**Objectif** : les actes que le panel appellera sur les personnes : suspendre et rétablir, renvoyer et relancer, noter
une date de naissance vérifiée, fusionner deux joueurs après les avoir montrés.

**Architecture** : services et lectures seuls ; aucune route, fichier généré ni démonstration. On étend la 5a, la 5b et
la 6b sans réécrire leurs règles.

**Stack** : Django 6.1, PostgreSQL 18, pytest.

**Spec** : `docs/superpowers/specs/2026-12-28-6b-administration-competitions-base.md` (§ 6 ; § 16 « Mission 6c » fait
autorité). Mission `administration-base`, lot `15-services-personnes`, détaché de `2-services-base`.

**Critères du § 13**, côté services : aucun service ne donne un accord à la place du responsable ; aucun mineur sans
accord inscrit ou pointé.

## Exécution

- **Mission** : `administration-base` · **Issue** : à compléter au lancement
- **Branche** : `feature/administration-base-15-services-personnes` · **Base** : `feature/administration-base` ·
  **Profil** : api
- **Dépendances** (à fusionner avant) : `1-demandes`.
- `make` dans le worktree du lot. Un commit d'une ligne par tâche (Conventional Commits en français, sans trailer). Ni
  `--force` ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Suspension, renvois et relance
- [ ] **Tâche 2** Date de naissance vérifiée
- [ ] **Tâche 3** Fusion de deux joueurs montrée avant
- [ ] **Tâche 4** Vérification du lot

> Reprise : (vide)

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Fusion de joueurs : `joueurs.fusion_panel.{apercu_fusion, fusionner}` (lot 15), empreinte de l'aperçu vérifiée sous les verrous, `mot_de_passe_actuel` redemandé ; l'aperçu rend les valeurs avant et après. Pas de fusion de teams.
- Joueur suspendu : profil et recherche masqués ; sa ligne reste dans les tableaux et classements, nom masqué. Motif `suspendu`, distinct de « accord manquant ».
- Une fiche n'accepte jamais `mineur`, `accord_le` ni `controle_le` : chacun a son geste, journalisé (tigamadou/fbse#355).
- Seul à écrire `reclamations/{fusion,services}.py` après le lot 1.

## Fichiers du lot (exclusifs)

Nouveaux composants : sans objet.

- `apps/api/apps/joueurs/**`
- `apps/api/apps/comptes/**`
- `apps/api/apps/accords/**`
- `apps/api/apps/inscriptions/conditions.py`
- `apps/api/apps/inscriptions/services.py`
- `apps/api/apps/inscriptions/accueil.py`
- `apps/api/apps/inscriptions/tests/test_conditions.py`
- `apps/api/apps/inscriptions/tests/test_accueil.py`
- `apps/api/apps/inscriptions/tests/test_personnes_6c.py` [nouveau]
- `apps/api/apps/effacements/export_profil.py`
- `apps/api/apps/effacements/tests/test_export_naissance.py` [nouveau]
- `apps/api/apps/reclamations/fusion.py`
- `apps/api/apps/reclamations/services.py`
- `apps/api/apps/reclamations/tests/test_fusion_controle.py` [nouveau]
- `docs/superpowers/plans/administration-base/15-services-personnes.md` (ce plan : Avancement)

Aucun fichier de `selections/` n'est nécessaire : la retenue suit le marqueur `mineur`, tenu à jour ici.

## Fichiers en lecture seule

- Couverts par les globs mais **non modifiés** : `demo*.py` et leurs tests (lot 3), dossiers `admin/` (lot 5).
- Tout le reste, dont `apps/api/apps/{lieux,communautes,associations,teams,villes,demandes,contact,selections,courriel,noyau}/**`,
  `apps/api/apps/{inscriptions,reclamations}/admin/**` (le lot 4 tourne en même temps), les fichiers générés et
  `apps/web/**`.

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## À vérifier au lancement

Un nom différent s'adapte ; un écart de sens se signale.

- `demandes.sources` : aucune source ici. Supposé : une fusion ou une suspension ne crée ni ne clôt de demande, et la
  source `reclamations.demande` suit seule l'état des réclamations (`post_save`)
- `reclamations.services.{apercu_fusion,fusionner,Apercu,FusionRefusee}` : fichier de `fusionner` et de ses verrous
- `joueurs/fusion.py` : `CHAMPS`, `conflits`, `reprendre`
- `joueurs.garde.{motifs,peut_jouer,est_mineur,majorite_verifiable}` ; `joueurs.visibilite.a_change`
- `inscriptions.conditions.{empechement,InscriptionRefusee}` ; `inscriptions.accueil.{LigneAccueil,accueil}` ; appelants
  de `peut_jouer` et `motifs`, dont `inscriptions/admin/`
- `comptes.services.{suspendre,renvoyer_confirmation,fermer_sessions,SaisieRefusee}` ; `retablir` : existe-t-il déjà ?
- `comptes.suppression.avant_effacement(utilisateur, joueur)` ; `ReglagesAge.{minimum,accord}`
- `effacements.export_profil` (section `profil`)
- `selections.mineurs.{limite,RegleMineurs,Cas}` : un compte suspendu est `RETENU`
- `accords.models.Accord.{etat,renvois,relance_le}`, ses jetons et courriels ; `noyau.limites.prendre`

## Déjà livré : ne rien refaire

5a : **toute la règle de fusion** (conflits, reprises, profil gardé et fondu, redirections), suppression d'un compte
(`comptes.suppression.{demander,annuler}`, que le lot 5 appelle tels quels), accord, règle des trois cas.
`demander_mot_de_passe`. 5b : conditions d'inscription. 6b : `peut_jouer`, `verifier_majorite`, `creer_sur_place`.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base, de l'ORM ni de l'horloge (`jour` en paramètre) ;
  fabriques ou services ; e-mails lus dans `EnvoiCourriel`. 100 % du code modifié couvert. Ni `retry` ni `sleep`. Ne
  jamais changer le code de production pour un mauvais test. Commandes par `make`.
- `filterwarnings = error`, `mypy` strict, `ruff` avec `S`. Aucune dépendance.
- Refus : l'exception du domaine, `"champ : motif"`, rien d'écrit, sans adresse ni âge.
- Droit et journal sont aux vues (6a) : les services reçoivent `par` sans journaliser.
- Chaque acte est atomique, relit sous verrou, et **rejoué ne change rien** ou est refusé.

## Points de revue

1. **Mineurs** : un changement de date vide les caches ; la date n'est servie par aucune réponse publique.
2. **Suspension** : distincte d'un accord manquant, de la garde jusqu'à l'accueil ; aucun résultat effacé.
3. **Fusion** : l'aperçu n'écrit rien et annonce exactement le résultat, valeurs remplacées comprises ; l'empreinte se
   compare **sous les verrous**.
4. **Accord** : aucun chemin ne le passe à `donne` ; la relance ne rend ni adresse ni jeton.
5. **Contournement** : `enregistrer_joueur` accepte `mineur=False` ; les lots 5 et 8 n'exposent jamais ce champ.

Aucune interface : ni e2e ni contrôle visuel (375, 768, 1024, 1440, 1920 px : lot 8). Chemins sous `apps/api/apps/`.

---

### Tâche 1 : suspension, renvois, relance

**Fichiers :** modifier `comptes/services.py`, `joueurs/garde.py`, `inscriptions/{conditions,services,accueil}.py`,
`accords/{services,courriels}.py` ; créer `comptes/tests/test_suspension.py`, `accords/tests/test_relance_federation.py`,
`inscriptions/tests/test_personnes_6c.py`.

**Interfaces** (produit, lots 3, 5, 11) :

```python
def retablir(utilisateur: Utilisateur) -> None: ...                        # vide suspendu_le ; sans effet sinon
def relancer_confirmation(utilisateur: Utilisateur) -> None: ...           # non confirmé ; limité, SaisieRefusee
def relancer_par_federation(accord: Accord, par: Utilisateur) -> None: ... # accords
# garde.motifs : pk -> "accord" | "suspendu" | "courriel" ; InscriptionRefusee.code gagne "suspendu"
```

- `suspendre` (5a) reste le service : sessions fermées et `a_change(joueur)`, ajoutés s'ils manquent.
- Suspendu : profil et recherche masqués ; lignes de tableaux, matchs et classements **gardées** (affichage d'un retenu,
  règle 5a inchangée).
- `peut_jouer` refuse « accord » **et** « suspendu » : ni inscription, ni pointage, ni alignement, sur place compris.
  Priorité : accord, puis suspendu. `inscrire` et `pointer` refusent « suspendu : compte suspendu », jamais « accord :
  manquant » ; `LigneAccueil.alertes` porte `suspendu`. Inscriptions déjà prises intactes.
- `relancer_par_federation` : état `attendu` seulement ; nouveau lien à la même adresse, une par jour (`limites`) ;
  ne touche ni `renvois` ni `relance_le`.

- [ ] **Étape 1** : tests : `test_suspendu_session_morte_profil_et_recherche_masques` (dès la requête suivante) ;
  `test_suspendu_resultats_gardes` (`values()` des inscriptions, matchs et classements ; la ligne reste au tableau) ;
  refus et alerte `suspendu`, distincts de `accord`, seul et aligné ; rétablir : tout revient ; confirmation : un e-mail,
  limite, compte confirmé sans envoi ; relance : un e-mail au responsable, seconde du jour refusée, `renvois` inchangé ;
  `test_aucun_acte_de_la_federation_ne_donne_l_accord`.
- [ ] **Étape 2** : implémenter. Commit `feat(comptes): suspend, rétablit et relance depuis le panel`.

### Tâche 2 : date de naissance vérifiée

**Fichiers :** créer une migration de `joueurs`, `joueurs/naissance.py`, `joueurs/tests/test_naissance.py`,
`effacements/tests/test_export_naissance.py` ; modifier `joueurs/{models,services,apps,garde,fusion}.py`,
`inscriptions/conditions.py`, `effacements/export_profil.py`.

```python
# Joueur.naissance_verifiee : DateField null ; hors du panel, de l'export et de la personne, jamais servie
def date_de_naissance(joueur: Joueur) -> date | None: ...     # naissance.py : compte daté, sinon naissance_verifiee
def noter_date_verifiee(joueur: Joueur, date_: date, par: Utilisateur, *, jour: date | None = None) -> Joueur: ...  # services
```

- Compte daté : on corrige `Utilisateur.date_naissance` (5a § 7) et le champ du joueur reste vide. Sans compte, ou compte
  sans date : `naissance_verifiee`. Aucune pièce, aucun numéro.
- `mineur` recalculé (même seuil que `est_mineur`) ; mineur : prénom et nom vidés ; puis `a_change`. Aucun accord n'est
  créé : sans lui le joueur est retenu.
- Refus « date : » : future, avant 1900, ou sous l'âge minimum.
- `garde.est_mineur` et les conditions `age` et `categorie` (Jeunes, Vétérans) lisent `date_de_naissance` : un majeur à
  date vérifiée sans date de compte y devient admissible selon son âge. Sans aucune date : règles 6b inchangées.
- Sur `avant_effacement`, la date est vidée. Export : section `profil`, `naissance_verifiee`. `fusion.py` : la date suit
  dans le profil gardé, le fondu la perd ; deux dates différentes sont un conflit.

- [ ] **Étape 1** : tests : 18 et 35 ans la veille et le jour, 29 février ; Jeunes et Vétérans admis puis refusés selon
  la date ; la date du compte l'emporte ; compte majeur corrigé en mineur : retenu dès la requête suivante, nom vidé ;
  même date deux fois ; aucune réponse publique ne la porte ; export ; suppression ; fusion (reprise, conflit).
- [ ] **Étape 2** : implémenter. Commit `feat(joueurs): note une date de naissance vérifiée`.

### Tâche 3 : fusion montrée avant

**Fichiers :** créer `joueurs/fusion_panel.py`, `joueurs/tests/test_fusion_panel.py`,
`reclamations/tests/test_fusion_controle.py` ; modifier `reclamations/{fusion,services}.py` (le seul qui porte
`fusionner`). La règle reste celle de `reclamations`, jamais recopiée (import dans la fonction).

```python
# reclamations : seul ajout
def fusionner(garde, fondu, *, avant: Callable[[], None] | None = None) -> None: ...  # appelé verrous pris, avant d'écrire
# joueurs/fusion_panel.py (lots 5 et 8 ; forme de MergePreview, lot 7)
@dataclass(frozen=True, kw_only=True)
class ChampFusion: code: str; libelle: str; garde: str; fondu: str; resultat: str
@dataclass(frozen=True, kw_only=True)
class Reprise: libelle: str; nombre: int
@dataclass(frozen=True, kw_only=True)
class ApercuJoueurs: champs: list[ChampFusion]; reprises: list[Reprise]; conflits: list[str]; empreinte: str
def apercu_fusion(garde: Joueur, fondu: Joueur) -> ApercuJoueurs: ...                            # n'écrit rien
def fusionner(garde: Joueur, fondu: Joueur, par: Utilisateur, *, empreinte: str) -> Joueur: ...  # définitive
```

- `champs` : pseudo, prénom et nom, mineur, visible sur le site, masqué, département, photo, gamertags, jeux, depuis,
  compte (oui ou non), naissance. `garde` et `fondu` = avant ; `resultat` = après, obtenu en appelant la vraie fusion
  dans une transaction **toujours annulée** ; avec conflits, aucun essai et `resultat` vide. Une valeur remplacée se lit
  (`garde` ≠ `resultat`) : inverser les côtés la garde.
- `reprises` : une par champ de `CHAMPS` non nul, avec un libellé en français (« Inscriptions », « Passages en team »,
  « Sélections »…) ; un champ sans libellé fait échouer un test.
- Conflits ajoutés : même profil, déjà fondu, deux comptes différents.
- `empreinte` : valeurs des deux profils, reprises, conflits. `fusionner` la recalcule dans `avant` et refuse
  « empreinte : a changé », rien d'écrit ; `avant` ne verrouille rien de plus.

- [ ] **Étape 1** : tests : aperçu sans écriture ni rappel `on_commit` ; `resultat` égal aux valeurs après fusion, champ
  par champ, dans les deux sens ; mineur d'un côté : nom annoncé vide ; même tournoi et jeu : conflit, rien d'écrit ;
  inscription ajoutée depuis l'aperçu : refus ; deux confirmations concurrentes (`transaction=True`) : une fusion ;
  résultats, teams et inscriptions repris ; `test_chaque_champ_repris_a_un_libelle` ; tests 5a de fusion inchangés.
- [ ] **Étape 2** : implémenter. Commit `feat(joueurs): montre une fusion avant de la faire`.

### Tâche 4 : vérification du lot

**Fichiers :** aucun nouveau.

- [ ] `make lint` et `make typecheck` verts ; `make test-cible T=apps/api`.
- [ ] `make coverage-diff BASE=feature/administration-base` : 100 % du code modifié.
- [ ] `make check-generated` (aucun écart) et `make migrations-check`.
- [ ] e2e et contrôle visuel : sans objet (profil api).
- [ ] Périmètre : `make devteam-perimetre LOT=15-services-personnes
  PLAN=docs/superpowers/plans/administration-base/15-services-personnes.md BASE=origin/feature/administration-base` :
  « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, commits, commandes et résultats, points à signaler.
