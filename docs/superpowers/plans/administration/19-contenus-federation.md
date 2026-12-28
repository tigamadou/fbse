# Administration, services de la fédération — Plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche, tests d'abord.

**Objectif** : textes officiels, institution, sélections, partenaires, jeux, associations et versions légales se créent,
se modifient et se retirent par des services, sans commande ni `make demo`.

**Architecture** : chaque app garde sa porte d'écriture (`services.py`). **Aucune route, aucun sérialiseur, aucun
fichier généré** (lots 7 et 8). Journal et `If-Match` sont posés par les routes : les services restent atomiques. Une
image qui ne sert plus quitte le stockage public par `images.retrait` (lot 3). Aucun cache à vider : les routes
publiques sont sans cache.

**Spec** : `docs/superpowers/specs/2026-12-28-6a-administration-socle-contenus.md` (§ 7, 8, 17 ; elle fait autorité).
Plan de la mission `administration`, lot `19-contenus-federation` sur 19.

**Critères du § 14** (côté services) : faux PDF et classeur à macros refusés ; contenus des specs 2b, 2c et 3a créés et
modifiés sans `make demo`.

## Exécution

- **Mission** : `administration` · **Issue** : à compléter au lancement
- **Branche** : `feature/administration-19-contenus-federation` · **Base** : `feature/administration` · **Profil** : api
- **Dépendances** (à fusionner avant) : `1-acces`, `3-contenus`.
- Commandes `make` dans le worktree du lot.
- Un commit par tâche sur la branche du lot (une ligne, Conventional Commits en français, sans numéro d'issue, sans
  trailer, jamais de mention d'IA). Jamais sur `develop`, `main` ou `feature/administration` ; jamais de `--force` ni de
  `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Textes officiels et institution
- [ ] **Tâche 2** Partenaires, jeux et associations
- [ ] **Tâche 3** Sélections : suppressions et photos de mineurs
- [ ] **Tâche 4** Versions légales : brouillon et numéros
- [ ] **Tâche 5** Vérification du lot

> Reprise : (vide)

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- `contact` n'est pas ici : ses services sont au lot 2.
- Versions légales : celles du dépôt restent en 0.x, celles du panel commencent à 1.0. Une migration du dépôt n'écrit rien si une version égale ou supérieure existe.
- Reçoit les tests de `joueurs` et `tournois` que l'effacement de la photo d'un joueur des Jeunes ferait échouer.
- Une photo d'équipe employée ailleurs (un article) reste publique : `retirer` rend ses autres usages, pour que l'écran le dise.

## Fichiers du lot (exclusifs)

Aucun composant d'interface : pas de règle commune. Aucun `demo*.py`, `serializers.py`, `views.py` ni `urls.py` ;
`legal/contenus/**`, `legal/demo.py` et leurs tests sont au lot `17-textes-legaux`.

- `apps/api/apps/textes/models.py`
- `apps/api/apps/textes/services.py`
- `apps/api/apps/textes/migrations/**`
- `apps/api/apps/textes/tests/**`
- `apps/api/apps/federation/services.py`
- `apps/api/apps/federation/ordre.py` [nouveau]
- `apps/api/apps/federation/tests/**`
- `apps/api/apps/partenaires/models.py`
- `apps/api/apps/partenaires/services.py`
- `apps/api/apps/partenaires/lecture.py`
- `apps/api/apps/partenaires/migrations/**`
- `apps/api/apps/partenaires/tests/**`
- `apps/api/apps/jeux/services.py`
- `apps/api/apps/jeux/tests/**`
- `apps/api/apps/associations/services.py`
- `apps/api/apps/associations/tests/**`
- `apps/api/apps/selections/services.py`
- `apps/api/apps/selections/tests/**`
- `apps/api/apps/legal/services.py`
- `apps/api/apps/legal/tests/test_brouillon.py` [nouveau]
- `apps/api/apps/legal/tests/test_numeros.py` [nouveau]
- `docs/superpowers/plans/administration/19-contenus-federation.md` (ce plan : Avancement)
- `apps/api/apps/joueurs/tests/**`
- `apps/api/apps/tournois/tests/**`

## Fichiers en lecture seule

`apps/api/apps/{administration,images,actualites,comptes,joueurs,contact,noyau,liens,tournois}/**`,
`apps/api/apps/selections/mineurs.py`, `apps/api/apps/legal/{models.py,demo.py,redaction.py,contenus/**,migrations/**}`
et ses tests existants, `apps/api/config/**`, `apps/api/openapi.yaml`, `apps/web/**`, `docker/**`.

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## À vérifier au lancement

- Lot 3 : `images.retrait.appliquer(anciennes, nouvelles)`, `images.services.{mediatheque,effacer_image}`.
- 5a : `selections.mineurs.RegleMineurs.est_retenu_en_selection` ; `selections.services` après `comptes/2-accords`.
- 4c : `jeux.services.DonneesJeu.en_equipe`.
- 6a-1 : `ecriture.enregistrer` : d'où vient `version` ? Si le modèle doit porter une date de modification, l'ajouter aux
  migrations du lot.

## Contraintes globales

- Test écrit d'abord et vu en échec. Aucun mock de la base ni de l'ORM ; fabriques. Stockage S3 réel de test.
- Jamais de code de production changé pour faire passer un mauvais test : le signaler. Un test existant que contredit une
  décision de ce plan (photo de sélection) est mis à jour et cité au rapport. 100 % du code modifié couvert.
- Ni `retry` ni attente fixe. Commandes par `make` seulement.
- Un refus ne change rien, ni en base ni au stockage ; son message commence par le champ. Tout geste sur un objet
  existant le relit sous `select_for_update`.
- **Journal** : chaque `supprimer_*` rend l'objet supprimé avec ses valeurs et sa clé, pour `journal.inscrire`.
- Numéros de version légale fictifs dans les tests.

## Points de revue

1. **Mineurs** : aucune photo d'équipe ni de joueur d'une sélection Jeunes ou retenue ne reste lisible par son adresse ;
   un refus plus loin dans la transaction n'efface aucun fichier.
2. **Effacement irréversible** : la photo d'un joueur marqué en Jeunes disparaît pour de bon (§ 8).
3. **Liens morts** : texte retiré mais règlement d'un jeu ; jeu ou partenaire retiré ; adresse d'un jeu ouvert figée.
4. **Dépôt et panel** : `donnees_demo` ne doit ni échouer ni écraser après une publication du panel.
5. **Concurrence** : deux ouvertures de brouillon légal ; ordre réécrit pendant une création.
6. **HTML** : chaque champ texte refuse balises et caractères de contrôle.

Aucune interface : e2e et contrôle visuel à 375, 768, 1024, 1440 et 1920 px aux lots 13 et 14.

---

### Tâche 1 : textes officiels et institution

**Fichiers :** modifier `textes/{models,services}.py`, `federation/services.py` ; créer `federation/ordre.py`, la
migration de `textes`, `textes/tests/test_suppression.py`, `federation/tests/test_suppression.py`.

**Interfaces** (lu par le lot 7) :

```python
# textes : Document.publie_le (null), posé à la première publication ; reprise : maintenant pour les publiés
def supprimable(document: Document) -> bool        # publie_le None et règlement d'aucun jeu
def supprimer(document: Document) -> Document      # DocumentRefuse sinon
# federation/services.py
def supprimer_date_cle(d) -> DateCle ; supprimer_membre(m) -> Membre ; supprimer_commission(c) -> Commission
def retirer_ligue(departement: str) -> Ligue | None          # None : pas de ligue
# federation/ordre.py
def ordonner(modele: type[models.Model], identifiants: Sequence[int]) -> None   # ordre = rang ; liste exacte, sinon ValueError
```

Décisions : dates, membres et commissions sont des **lignes d'une page**, supprimables ; la photo quitte le public par le
retrait. `_enregistrer` passe chaque texte par `verifier_sans_balise` (seul `full_clean` aujourd'hui). L'ordre des membres
et commissions reste porté par `Donnees*.ordre`. `textes.retirer` est inchangé. Mandat, ligues, coordonnées et questions
ont déjà leur écriture.

- [ ] **Étape 1** : tests : `test_supprimer_un_texte_jamais_publie` (original effacé) ;
  `test_supprimer_refuse_un_texte_deja_publie_puis_retire` ; `test_supprimer_refuse_un_reglement_de_jeu` ;
  `test_adresse_d_un_texte_retire_disparue` ; `test_balise_refusee_dans_chaque_champ_de_l_institution` ;
  `test_supprimer_un_membre_retire_sa_photo_du_public` ; `test_retirer_ligue_absente_de_la_page`.
- [ ] **Étape 2** : implémenter, puis commit `feat(federation): suppression des lignes et des textes jamais publiés`.

### Tâche 2 : partenaires, jeux et associations

**Fichiers :** modifier `partenaires/{models,services,lecture}.py`, `jeux/services.py`, `associations/services.py` (si le
test l'exige) ; créer la migration de `partenaires`, les tests `test_etats.py`, `jeux/tests/test_gestes.py`,
`associations/tests/test_contenus.py`.

**Interfaces** (lu par le lot 8) :

```python
# partenaires : Partenaire.etat (brouillon | publie | retire, défaut publie) ; publie_le (null)
def enregistrer_partenaire(donnees, partenaire=None, *, brouillon: bool = False) -> Partenaire   # brouillon : à la création
def publier_partenaire(p) ; retirer_partenaire(p) -> Partenaire
def supprimer_partenaire(p) -> Partenaire          # jamais publié
def ordonner_partenaires(identifiants) -> None
# jeux
def ordonner_jeux(identifiants) -> None
def supprimer_jeu(jeu) -> Jeu                      # jamais ouvert et employé nulle part (ProtectedError → JeuRefuse « jeu : »)
```

Décisions : `brouillon` vaut faux par défaut, donc `demo.py` (hors lot) reste inchangé. La migration donne aux lignes
existantes `publie` et une date. `par_niveau` ne rend que les publiés. `ordonner_*` emploient `federation.ordre`.
`activer`, `desactiver` et `enregistrer_jeu` suffisent au reste. Associations : `publiee` retire déjà ; aucun geste
nouveau (la 6b les complète), on prouve seulement création, retrait et logo.

- [ ] **Étape 1** : tests : `test_brouillon_et_retire_absents_de_l_api` ; `test_supprimer_refuse_un_partenaire_publie` ;
  `test_logo_remplace_quitte_le_public` ; `test_supprimer_refuse_un_jeu_ouvert_ou_employe` ;
  `test_ordonner_jeux_change_l_ordre_public` ; `test_logo_d_association_remplace_quitte_le_public`.
- [ ] **Étape 2** : implémenter, puis commit `feat(api): états des partenaires et gestes d'écriture des jeux`.

### Tâche 3 : sélections : suppressions et photos de mineurs

**Fichiers :** modifier `selections/services.py` ; créer `selections/tests/{test_suppression,test_photos}.py`.

**Interfaces** (lu par le lot 8 ; les signatures existantes ne changent pas) :

```python
def supprimer_selection(selection) -> Selection    # publiee_le None ; les échéances restées sans sélection tombent
def supprimer_echeance(e) -> Echeance ; supprimer_resultat(r) -> Resultat
```

Décisions :
- **Photo d'équipe** : `enregistrer_effectif` la détache dès qu'un joueur retenu **entre** (ou est) dans l'effectif, comme
  à la sortie d'un joueur retenu aujourd'hui ; le retrait la dépublie. Une image qui sert ailleurs reste publique.
- `enregistrer_selection` ignore l'image (None, puis `retrait.appliquer({pk}, set())`) pour une sélection Jeunes ou dont
  l'effectif compte un retenu : elle ne revient pas.
- **`_marquer`** (Jeunes) : en plus de `mineur=True`, met `Joueur.image` à `None` puis `effacer_image`, fichiers effacés
  après la validation de la transaction seulement.

- [ ] **Étape 1** : tests : `test_un_mineur_qui_entre_detache_la_photo_d_equipe` (adresse absente du stockage public) ;
  `test_la_photo_ne_revient_pas_par_la_fiche` ; `test_passage_en_jeunes_efface_la_photo_des_joueurs` (public et
  original) ; `test_refus_dans_l_effectif_n_efface_rien` ; `test_le_joueur_sorti_avant_le_passage_garde_sa_photo` ;
  `test_supprimer_refuse_une_selection_deja_publiee` ; `test_supprimer_echeance_et_resultat`.
- [ ] **Étape 2** : implémenter, puis commit `fix(selections): aucune photo d'un mineur ne reste en ligne`.

### Tâche 4 : versions légales : brouillon et numéros

**Fichiers :** modifier `legal/services.py` ; créer les deux tests.

**Interfaces** (lu par le lot 7 ; la comparaison est faite par l'écran, lot 13) :

```python
class BrouillonExistant(VersionRefusee)                        # le lot 7 en fait un 409
def brouillon(document: str) -> Version | None
def numero_suivant(document: str) -> str                       # « 1.0 » après une 0.x, sinon mineur + 1
def enregistrer_brouillon(donnees: DonneesVersion, version: Version | None = None) -> Version
def publier_depuis_le_panel(version: Version) -> Version       # mis_a_jour_le = jour local
def publier_texte(donnees) -> Version                          # existant, pour les textes du dépôt
```

Décisions : **un seul brouillon par document**, sous `_reserver_document`. Les deux fonctions du panel refusent un numéro
majeur 0 (« numero : à partir de 1.0 ») ; `enregistrer_version` et `publier` restent ouverts au dépôt. `publier_texte` :
si le numéro n'est pas publié et qu'une version publiée supérieure existe, **ne rien écrire** et la rendre ; le même
numéro avec un autre contenu reste refusé. Ni modèle ni déclencheur modifiés : publiée, une version ne change jamais.

- [ ] **Étape 1** : tests : `test_second_brouillon_refuse` ; `test_numero_suivant_passe_de_0_x_a_1_0` ;
  `test_panel_refuse_un_majeur_zero` ; `test_publiee_ne_se_modifie_ni_ne_se_supprime` (service et `update()`) ;
  `test_date_de_publication_est_le_jour_local` ; `test_depot_n_ecrit_rien_sous_une_version_superieure` ;
  `test_tableau_ou_image_refuses`.
- [ ] **Étape 2** : implémenter, `legal/tests` existants verts sans changement, puis commit
  `feat(legal): un brouillon par document et des numéros du panel à partir de 1.0`.

---

### Tâche 5 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/api/apps/textes apps/api/apps/federation apps/api/apps/partenaires apps/api/apps/jeux apps/api/apps/associations apps/api/apps/selections apps/api/apps/legal"`, puis `make test-cible T=apps/api`.
- [ ] `make coverage-diff BASE=feature/administration` : 100 % du code modifié.
- [ ] `make check-generated` (aucune différence) et `make migrations-check`.
- [ ] e2e : sans objet.
- [ ] Périmètre : `make devteam-perimetre LOT=19-contenus-federation PLAN=docs/superpowers/plans/administration/19-contenus-federation.md BASE=origin/feature/administration` ; attendu « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, commits, commandes, points à signaler.
