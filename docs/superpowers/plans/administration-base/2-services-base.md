# Services des lieux, des groupes et des villes — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord.

**Objectif** : les actes que le panel appellera sur les lieux et les groupes : accord d'un lieu, contrôle d'un lien,
villes, affiliation, date d'ajout d'une team.

**Architecture** : services et lectures seuls ; aucune route, fichier généré ni démonstration. On étend la 3c sans
réécrire ses règles. Nouvelle app `villes`, sans modèle.

**Stack** : Django 6.1, PostgreSQL 18, pytest.

**Spec** : `docs/superpowers/specs/2026-12-28-6b-administration-competitions-base.md` (§ 7 ; § 16 « Mission 6c » fait
autorité). Mission `administration-base`, lot `2-services-base`. Joueurs, comptes, accords : lot
`15-services-personnes`, sans fichier commun.

**Critères du § 13**, côté services : rejouer ne republie rien (tigamadou/fbse#355) ; fusion de villes (#302).

## Exécution

- **Mission** : `administration-base` · **Issue** : à compléter au lancement
- **Branche** : `feature/administration-base-2-services-base` · **Base** : `feature/administration-base` · **Profil** : api
- **Dépendances** (à fusionner avant) : `1-demandes`.
- `make` dans le worktree du lot. Un commit d'une ligne par tâche (Conventional Commits en français, sans trailer). Ni
  `--force` ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Accord d'un lieu en acte explicite
- [ ] **Tâche 2** Liens : ouvrir, contrôler, six mois
- [ ] **Tâche 3** Villes
- [ ] **Tâche 4** Affiliation et date d'ajout d'une team
- [ ] **Tâche 5** Vérification du lot

> Reprise : (vide)

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Scindé : joueurs, comptes et accords sont au lot 15.
- Un lien de communauté se désigne par (communauté, `service`).
- Une fiche n'accepte jamais `mineur`, `accord_le` ni `controle_le` : chacun a son geste, journalisé (tigamadou/fbse#355).
- `Team.depuis` : date d'ajout, vide pour les teams existantes. Aperçu de la fusion de deux villes : valeurs avant et après.
- Association qui n'affilie plus : non publiée, ses teams restent rattachées. À confirmer par le porteur.

## Fichiers du lot (exclusifs)

Nouveaux composants : sans objet.

- `apps/api/apps/lieux/**`
- `apps/api/apps/communautes/**`
- `apps/api/apps/associations/**`
- `apps/api/apps/teams/**`
- `apps/api/apps/villes/**` [nouveau]
- `docs/superpowers/plans/administration-base/2-services-base.md` (ce plan : Avancement)

## Fichiers en lecture seule

- Couverts par les globs mais **non modifiés** : `demo*.py` et leurs tests (lot 3), dossiers `admin/` (lot 5).
- Tout le reste, dont `apps/api/apps/{joueurs,comptes,accords,demandes,inscriptions,selections,reclamations,liens,administration,tournois}/**`
  et `apps/web/**`.

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## À vérifier au lancement

Un nom différent s'adapte ; un écart de sens se signale.

- `demandes.sources.{Source,Resume}` : `cle`, `type`, `modele`, `a_traiter`, `ouverte_le`, `reglee`, `decrire`,
  `reservee` (plan `1-demandes`, tâche 2)
- `demandes.suivi.suivre(source, objet)` ; ligne ouverte ou close aussi par `post_save` du modèle
- `demandes.services.signaler_lien(id, communaute_pk, par)` ouvre la ligne `communautes.lien` **d'une communauté** et
  porte seul la marque « signalé » ; son entrée au journal est **réservée à la commission** (lots 1 et 4)
- Signaux qui vident les caches des lieux, communautés, associations, teams et tournois à l'enregistrement d'une ligne

## Déjà livré : ne rien refaire

3b, 3c : `enregistrer_{lieu,communaute,association,team,passage}`, `supprimer_passage`, `liens.externes.normaliser`.
La spec ne demande **aucune fusion de teams**.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base, de l'ORM ni de l'horloge (`jour` ou `le` en
  paramètre) ; fabriques ou services ; e-mails lus dans `EnvoiCourriel`. 100 % du code modifié couvert. Ni `retry` ni
  `sleep`. Ne jamais changer le code de production pour un mauvais test. Commandes par `make`.
- `filterwarnings = error`, `mypy` strict, `ruff` avec `S`. Aucune dépendance.
- Refus : l'exception du domaine, `"champ : motif"`, rien d'écrit, sans recopier une adresse ni un contact.
- Droit et journal sont aux vues (6a) : les services reçoivent `par` sans journaliser.
- Chaque acte est atomique, relit sous verrou, et **rejoué ne change rien** ou est refusé.

## Points de revue

1. **#355** : aucune date d'accord ni de contrôle d'une fiche existante ne vient du formulaire.
2. **Liens** : le serveur n'ouvre ni ne sonde jamais l'adresse (aucune requête sortante, redirections comprises).
3. **Secret** : rien, dans `communautes`, ne distingue un lien signalé par un signalement d'un autre.
4. **Villes** : l'aperçu n'écrit rien et annonce avant et après, objet par objet ; seul le champ ville change.
5. **Concurrence** : contact ou adresse changés entre la lecture et l'acte.

Aucune interface : ni e2e ni contrôle visuel (375, 768, 1024, 1440, 1920 px : lot 8). Chemins sous `apps/api/apps/`.

---

### Tâche 1 : accord d'un lieu

**Fichiers :** modifier `lieux/{models,services}.py` ; créer une migration,
`lieux/tests/test_accord_acte.py` ; adapter `lieux/tests/{test_accord,test_services}.py`.

**Interfaces** (produit, lots 3, 5, 11) :

```python
class FaconAccord(TextChoices): COURRIEL = "courriel"; ECRIT = "ecrit"; TELEPHONE = "telephone"
# Lieu.accord_facon: str, vide permis
def donner_accord(lieu: Lieu, facon: str, par: Utilisateur, *, le: date | None = None) -> Lieu: ...
def retirer_accord(lieu: Lieu, par: Utilisateur) -> Lieu: ...
def accord_sera_retire(lieu: Lieu, donnees: DonneesLieu) -> bool: ...   # n'écrit rien
```

- `enregistrer_lieu` sur un lieu **existant** ignore `donnees.accord_le` : contact inchangé, date et façon gardées ;
  contact changé (l'un des trois), les deux vidées. À la **création** seulement, la date est lue comme aujourd'hui (la
  démonstration s'en sert ; le lot 5 ne l'expose pas).
- `donner_accord` : verrou ; refus « accord : » si le contact de l'objet reçu (ce que la personne a vu) diffère de la
  ligne, s'il est vide, façon inconnue ou `le` futur. `le` : défaut aujourd'hui, réservé à la démonstration. Accord
  déjà daté : rien n'est réécrit.

- [ ] **Étape 1** : tests.
  - `test_la_meme_ecriture_deux_fois_ne_republie_rien` (#355) : contact changé avec l'ancienne date, envoyé deux fois :
    `accord_le` nul, fiche publique sans responsable.
  - `test_une_date_du_formulaire_est_ignoree` ; `test_un_contact_inchange_garde_son_accord`.
  - `test_donner_accord_publie_le_contact` ; `test_accord_rejoue_apres_changement_de_contact_est_refuse` ;
    `test_deux_fois_garde_la_premiere_date` ; `accord_sera_retire` vrai et faux sans écriture ; retrait rejoué.
- [ ] **Étape 2** : implémenter ; `lieux/tests/test_demo.py` reste vert **sans le modifier** (sinon le signaler).
- [ ] **Étape 3** : commit `feat(lieux): fait de l'accord du responsable un acte explicite`.

### Tâche 2 : liens des communautés

**Fichiers :** modifier `communautes/{models,services}.py` ; créer une migration, `communautes/{controle,demandes}.py`,
`communautes/tests/{test_controle,test_demandes}.py` ; adapter `test_services.py`.

```python
# LienDeJonction : ouvert_le (null), ouvert_par (FK Utilisateur, SET_NULL, null), verifie_a (datetime, null)
# controle.py ; les routes du lot 5 désignent le lien par (communauté, service)
def ouvrir_lien(lien: LienDeJonction, par: Utilisateur) -> str: ...   # rend normaliser(service, adresse)
def controler_lien(lien: LienDeJonction, par: Utilisateur, *, le: date | None = None) -> LienDeJonction: ...
def retirer_controle(lien: LienDeJonction, par: Utilisateur) -> LienDeJonction: ...
def a_recontroler(jour: date) -> QuerySet[LienDeJonction]: ...        # controle_le <= jour moins six mois calendaires
# demandes.py
SOURCES: tuple[Source, ...]   # cle "communautes.lien", type "lien", modele Communaute
```

- `controler_lien` exige une ouverture par la **même personne** du lien actuel ; il pose `controle_le` et `verifie_a`,
  vide l'ouverture (rejeu : refusé, rien ne change), puis appelle `suivre`.
- `_remplacer` recrée les lignes à chaque enregistrement : il reporte `controle_le`, `verifie_a` et `ouvert_*` quand le
  service garde la même adresse, sinon rien. Un objet périmé (ligne disparue) : « lien : a changé ».
- `DonneesLien.controle_le` n'est lu qu'à la **création** de la communauté ; ignoré ensuite (#355).
- Source : `a_traiter` = communautés dont un lien est sans contrôle ou rendu par `a_recontroler` ; `reglee` = un lien
  vérifié depuis `ouverte_le`, ou plus aucun lien. S'il en reste à contrôler, une ligne neuve s'ouvre. Résumé : nom de la
  communauté. Six mois : signalé, **jamais retiré**.

- [ ] **Étape 1** : tests : `test_controler_sans_ouvrir_refuse` (et ouverture par un autre) ;
  `test_adresse_changee_retire_le_lien_du_site` puis même écriture rejouée avec l'ancienne date : `joindre` rend `None` ;
  objet périmé refusé ; adresse en base non conforme : `ouvrir_lien` refuse sans la citer ; enregistrement sans
  changement : dates et ouverture gardées ; six mois la veille et le jour (31 août → fin février), lien toujours joint ;
  ligne ouverte pour un lien jamais contrôlé, close au contrôle ; ligne signalée close par un contrôle postérieur
  seulement.
- [ ] **Étape 2** : implémenter ; `communautes/tests/test_demo.py` reste vert sans le modifier.
- [ ] **Étape 3** : commit `feat(communautes): contrôle un lien en deux gestes et signale les anciens`.

### Tâche 3 : villes

**Fichiers :** créer `villes/{__init__,apps,lecture,services}.py`, `villes/tests/{__init__,test_lecture,test_services}.py` ;
modifier les `services.py` de `lieux`, `teams`, `communautes`, `associations`.

```python
# villes/lecture.py (Lieu, Team, Communaute, Association ; publiés ou non)
def cle(ville: str) -> str: ...      # sans accent ni casse ; espaces, traits d'union et apostrophes confondus
def connues(departement: str) -> list[str]: ...      # une graphie par clé, la plus employée ; pour la saisie
@dataclass(frozen=True, kw_only=True)
class GraphieVille: ville: str; departement: str; lieux: int; teams: int; communautes: int; associations: int
def recensement(departement: str = "") -> list[GraphieVille]: ...   # graphies exactes, voisines côte à côte
def orthographe(ville: str, departement: str, *, sauf: Model | None = None) -> str: ...
# villes/services.py
@dataclass(frozen=True, kw_only=True)
class Touche: type: str; id: int; nom: str; departement: str; avant: str; apres: str
@dataclass(frozen=True, kw_only=True)
class Reprise: libelle: str; nombre: int            # « Lieux », « Teams », « Communautés », « Associations »
@dataclass(frozen=True, kw_only=True)
class ApercuVilles: touches: list[Touche]; reprises: list[Reprise]; empreinte: str
def apercu_fusion(de: str, vers: str, *, departement: str = "") -> ApercuVilles: ...          # n'écrit rien
def fusionner(de: str, vers: str, *, departement: str = "", par: Utilisateur | None = None,
              empreinte: str | None = None) -> list[Reprise]: ...
```

- Les quatre `enregistrer_*` passent la ville par `orthographe` (objet modifié exclu) : une graphie connue du
  département l'emporte. `enregistrer_team` réduit aussi les espaces internes.
- `fusionner` : graphie **exacte** `de`, `departement` vide = partout ; `vers` libre (corrige une faute), 60 caractères
  au plus, sans balise ; refus « de : » si égales ou vide, « empreinte : » si les couples (type, id, ville) ont changé.
  Lignes verrouillées puis relues, `save` ligne à ligne (caches). Rejeu : zéro ligne.

- [ ] **Étape 1** : tests : « Cotonou », « cotonou », « COTONOU » sur les quatre modèles puis fusion : tous à jour,
  filtres publics à un seul choix, rejeu sans effet ; communauté nationale intacte ; aperçu sans écriture, valeurs avant
  et après, libellés et nombres ; fiche ajoutée depuis l'aperçu : refus ; filtre par département ; corriger la seule
  fiche d'une ville reste possible.
- [ ] **Étape 2** : implémenter. Commit `feat(villes): unifie les graphies d'une ville`.

### Tâche 4 : affiliation et date d'ajout d'une team

**Fichiers :** modifier `associations/services.py`, `teams/{models,services}.py` ; créer une migration de `teams`,
`associations/tests/test_affiliation.py`, `teams/tests/test_depuis.py`.

```python
# Team.depuis : DateField null, sans valeur par défaut au modèle (les teams existantes restent vides)
def teams_touchees(association: Association) -> list[Team]: ...
def affilier(association: Association, par: Utilisateur) -> Association: ...     # publiee=True
def desaffilier(association: Association, par: Utilisateur) -> Association: ...  # publiee=False
```

- `enregistrer_team` pose `depuis = timezone.localdate()` à la **création** seulement ; lu par le lot 6.
- « Ne plus affilier » = non publiée, rattachement des teams gardé (3c : elle n'est plus citée) : réaffilier le
  rétablit. Rejoué : sans effet.

- [ ] **Étape 1** : tests : désaffilier puis affilier : mêmes teams, fiches publiques qui suivent ; rejeu ; team créée
  datée du jour, réenregistrée inchangée, ligne d'avant la migration vide ; réponses publiques inchangées.
- [ ] **Étape 2** : implémenter. Commit `feat(teams): date l'ajout d'une team et gère l'affiliation`.

### Tâche 5 : vérification du lot

**Fichiers :** aucun nouveau.

- [ ] `make lint` et `make typecheck` verts ; `make test-cible T=apps/api`.
- [ ] `make coverage-diff BASE=feature/administration-base` : 100 % du code modifié.
- [ ] `make check-generated` (aucun écart) et `make migrations-check`.
- [ ] e2e et contrôle visuel : sans objet (profil api).
- [ ] Périmètre : `make devteam-perimetre LOT=2-services-base
  PLAN=docs/superpowers/plans/administration-base/2-services-base.md BASE=origin/feature/administration-base` :
  « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, commits, commandes et résultats, points à signaler.
