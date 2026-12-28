# Circuits, modèles et cumul — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord, cases `- [ ]`.

**Objectif** : l'app `circuits` enregistre circuits, ligues, championnats et coupes, leurs étapes et leur barème, les
publie avec un lien court « c », et calcule un classement cumulé vérifiable, à jour dès qu'une étape finit ou est corrigée.

**Architecture** : `apps/circuits` : `models.py`, `services.py` (seule porte d'écriture), `cumul.py` (calcul, progression,
cache), `lecture.py`, `liens.py`. Aucune route, aucun fichier généré, aucune démonstration (lot 3).

**Stack** : Django 6.1, PostgreSQL 18, Redis, pytest.

**Spec** : `docs/superpowers/specs/2026-12-28-4c-circuits-classements.md` (§ 6 et § 15 « Organisation du travail » ; elle
fait autorité). Plan de la mission `circuits-classements`, lot `2-circuits` sur 13.

**Critères du § 12** couverts côté calcul : N meilleures étapes, finale double, étape corrigée, étape sans tournoi, ligue
en un tournoi ; 100 % du code modifié couvert.

## Exécution

- **Mission** : `circuits-classements` · **Issue** : à compléter au lancement
- **Branche** : `feature/circuits-classements-2-circuits` · **Base** : `feature/circuits-classements` · **Profil** : api
- **Dépendances** (à fusionner avant) : aucune.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- Un commit par tâche (une ligne, Conventional Commits en français, sans numéro d'issue, trailer ni mention d'IA).
  Jamais sur `develop`, `main` ou la branche de la mission ; ni `--force` ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Modèles, contraintes et fabriques
- [ ] **Tâche 2** Services d'écriture
- [ ] **Tâche 3** Publication et lien court « c »
- [ ] **Tâche 4** Classement cumulé
- [ ] **Tâche 5** Cache du cumul
- [ ] **Tâche 6** Lecture, progression et statut
- [ ] **Tâche 7** Vérification du lot

> Reprise : (vide)

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- `publier(circuit, *, code=None)`, `lecture.{ligue_de, langue_du_circuit, epreuve_visible, statut_etape, position}`, `Progression` et `LigneCumul` en identifiants entrent au contrat.
- Un disqualifié marque 0 ; un total nul n'est pas classé.
- Une étape peut viser un tournoi annulé après coup ; sur un brouillon, elle est refusée.

## Fichiers du lot (exclusifs)

Aucun composant d'interface.

- `apps/api/apps/circuits/**` [nouveau]
- `docs/superpowers/plans/circuits-classements/2-circuits.md` (ce plan : Avancement)

## Fichiers en lecture seule

- `apps/api/apps/matchs/{models,lecture,services}.py`, `matchs/tests/fabriques.py`
- `apps/api/apps/tournois/{models,lecture,services}.py`, `tournois/tests/fabriques.py`, `apps/api/apps/inscriptions/**`
- `apps/api/apps/{liens,jeux,textes,noyau,actualites,selections}/**` (`liens.services.creer_lien`,
  `actualites.blocs.verifier_sans_balise`, `noyau.traduction.langue_servie`)
- `apps/api/config/**`, `apps/api/conftest.py`, `apps/api/openapi.yaml`, `apps/web/**`, `docs/superpowers/specs/**`,
  `compose*.yml`, `Makefile`, `make/**`, `scripts/**`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## À vérifier au lancement

- `tournois.models.Categorie` et `Tournoi.{categorie,statut,en_direct,corrige_le,officiel}`, `TournoiJeu.{jeu,tournoi}`
- `tournois.lecture.{PUBLICS,langue_du_tournoi}`
- `matchs.models.ClassementFinal(epreuve, inscription, de, a)` : réécrit par suppression et création (nouveaux `pk`)
- `matchs.models.Disqualification(inscription OneToOne)`
- `matchs.models.Phase(epreuve related_name « phases », ordre, format)`, `Match(phase related_name « matchs », journee, etat)`
- `matchs.services.{configurer,tirer,saisir}`, `DonneesPhase`, `DonneesScore` ; `tournois.services.changer_statut`
- `matchs.tests.fabriques.creer_epreuve_inscrite(n, **reglages)` ; `tournois.tests.fabriques.creer_tournoi`
- `inscriptions.models.Inscription.{joueur_id,team_id,epreuve}` ; `inscriptions.nombres.COMPTEES`
- Dernières migrations de `tournois`, `jeux`, `textes` (ne rien faire dépendre d'une migration du lot `1-classements`)

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base, de l'ORM ni de Redis ; fabriques ou services. Ne
  jamais modifier le code de production pour faire passer un test. 100 % du code modifié couvert. Ni `retry` ni `sleep`.
- `filterwarnings = error`, `mypy` strict, `ruff` avec `S`. Migrations écrites à la main. Pas d'admin Django.
- **Imports** : aucun de `apps.classements` ; `tournois`, `inscriptions` et `matchs` n'importent jamais `circuits` ;
  `models.py` n'importe que Django et `tournois.models.Categorie` (autres références par chaîne).
- Refus des services : `CircuitRefuse(ValueError)`, `"champ : motif"`, rien d'écrit. Signatures du § 15 inchangées.

## Décisions communes

- **Étape comptée** : `epreuve` non nulle, tournoi `termine` et de la catégorie du circuit. `annule` ne compte ni dans la
  progression ni dans le cumul. Tournoi en brouillon : traité comme une étape sans tournoi (aucune fuite de nom).
- **Points d'une étape** : palier du barème du circuit pour `ClassementFinal.de` (meilleure place du groupe) ×
  `coefficient` (entier). Ni coefficient « homologué » ni seuil de huit participants : règles du national (§ 5).
  Disqualification : 0 point dans l'étape.
- **Qui figure** : un joueur ou une team (`joueur_id`, `team_id`), jamais un aligné ; total > 0.
- **Aucun nom en cache ni dans `LigneCumul`** : identifiants seuls. Le masquage (§ 7) est au lot 5, à chaque demande.

## Points de revue

1. **Total inexplicable** : `points`, `retenues` et `total` cohérents, alignés sur **toutes** les étapes dans l'ordre.
2. **Cache périmé** : correction, réouverture, `update()` ou barème changé (aucun signal nécessaire).
3. **Fuite** : tournoi en brouillon (nom, lien), circuit non publié (`etape_de`, lien court), nom dans le cache.
4. **Égalités** : ordre stable, jamais par nom ; rang partagé « 1, 1, 3 ».
5. **Concurrence** : deux circuits prenant la même épreuve ; `enregistrer_etapes` sous verrou.
6. **Dates** : saison « 2026–27 » (tiret demi-cadratin), `mois` au premier du mois.
7. **Requêtes** constantes quel que soit le nombre d'étapes et de circuits.

Aucune interface : ni e2e ni contrôle visuel.

**Fin de chaque tâche** : test vu en échec, code, `make test-cible T=apps/api/apps/circuits` vert (et
`make migrations-check` après une migration), cocher, commit.

Chemins des tâches sous `apps/api/apps/circuits/`.

---

### Tâche 1 : modèles, contraintes et fabriques

**Fichiers :** créer `__init__.py`, `apps.py`, `models.py`, `migrations/{__init__,0001_initial}.py`,
`tests/{__init__,fabriques,test_modele,test_imports}.py`.

**Interfaces** (produit) :
- `Circuit` : `nom_fr`, `nom_en` (120) ; `slug` (unique) ; `type` (`circuit`, `ligue`, `championnat`, `coupe`) ;
  `jeu` (FK `jeux.Jeu`, PROTECT) ; `categorie` (`tournois.models.Categorie`) ; `saison` (7) ; `bareme` (JSON) ;
  `etapes_comptees` (null : toutes) ; `reglement` (FK `textes.Document`, PROTECT, null) ; `officiel` (True) ; `publie`
  (False).
- `Etape` : `circuit` (CASCADE, `etapes`) ; `ordre` ; `epreuve` (OneToOne `tournois.TournoiJeu`, **PROTECT**, null,
  `related_name="etape"`) ; `ville_fr`, `ville_en` (80) ; `mois` (DateField null) ; `coefficient` (1). `ordering = ["ordre"]`.
- Contraintes `circuits_` : `nom_rempli`, `slug_rempli`, `type_connu`, `categorie_connue`, `etapes_comptees_positif`,
  `bareme_liste` (`jsonb_typeof`), `etape_unique` (circuit, ordre), `etape_coefficient` (1 à 10), `etape_annoncee`
  (sans épreuve : `ville_fr` et `mois` remplis), `etape_mois` (jour 1).
- Fabriques : `creer_circuit(**champs)` (barème `[[1,100],[2,70],[3,50],[4,30],[9,15],[17,5]]`),
  `creer_etape(circuit, **champs)`, `terminer_etape(etape, places: Sequence[tuple[Inscription, int, int]])` (crée les
  `ClassementFinal` et pose le statut `termine` sur un tournoi sans phase).

- [ ] **Étape 1** : `test_modele` : un refus nommé par contrainte ; même épreuve dans deux circuits refusée ; les deux
  épreuves d'un même tournoi dans deux circuits acceptées ; supprimer une épreuve rattachée lève `ProtectedError`.
  `test_imports` (`ast`, sur tout `apps/`) : les deux sens de la règle « Imports ».
- [ ] Commit `feat(circuits): ajoute les circuits et leurs étapes`.

### Tâche 2 : services d'écriture

**Fichiers :** créer `services.py`, `lecture.py` (seulement `ligue_de`), `tests/{test_services,test_lecture}.py`.

**Interfaces :**

```python
class CircuitRefuse(ValueError): ...
@dataclass(frozen=True, kw_only=True)
class DonneesCircuit:
    nom_fr: str; type: str; jeu: Jeu; categorie: str; saison: str; bareme: Sequence[Sequence[int]]
    nom_en: str = ""; slug: str = ""; etapes_comptees: int | None = None; reglement: Document | None = None; officiel: bool = True
@dataclass(frozen=True, kw_only=True)
class DonneesEtape:
    epreuve: TournoiJeu | None = None; ville_fr: str = ""; ville_en: str = ""; mois: date | None = None; coefficient: int = 1
def creer_circuit(donnees: DonneesCircuit) -> Circuit: ...
def modifier_circuit(circuit: Circuit, donnees: DonneesCircuit) -> Circuit: ...
def enregistrer_etapes(circuit: Circuit, etapes: Sequence[DonneesEtape]) -> list[Etape]: ...   # ordre = ordre reçu, depuis 1
# lecture.py
def ligue_de(circuit: Circuit) -> Phase | None: ...   # type « ligue », une seule étape non annulée, avec épreuve dont la phase 1 est « championnat »
```

Règles (`@transaction.atomic`, tout validé avant d'écrire ; circuit existant relu sous `select_for_update`) :
1. Textes coupés, sans balise, bornés ; `nom_fr` obligatoire ; type et catégorie connus.
2. Saison `AAAA` ou `AAAA–AA` (année suivante) ; un trait d'union reçu est écrit « – ».
3. Barème : liste de `[de, points]`, 20 paliers au plus, entiers (`type(x) is int`), premier `de` = 1, `de`
   strictement croissants, points de 0 à 100 000 non croissants. Liste vide permise pour le seul type `ligue`.
4. `etapes_comptees` : nul ou ≥ 1. `reglement` comme pour un tournoi (tout `textes.Document`).
5. Slug : `slugify(slug or nom_fr)`, suffixe `-2`, `-3` ; fixé à la création.
6. Étapes : épreuve du jeu et de la catégorie du circuit, tournoi ni brouillon ni annulé à l'ajout (une étape déjà là
   dont le tournoi a été annulé reste) ; mêmes `participants` (joueurs ou teams) sur toutes ; une épreuve une fois ;
   déjà prise ailleurs (contrôle, puis `IntegrityError` traduite) : « etapes : un tournoi sert déjà un autre circuit ».
   Sans épreuve : `ville_fr` et `mois` (ramené au 1er).
7. Anglais : `ville_en` sans `ville_fr` refusée ; `nom_en` rempli exige `ville_en` pour chaque `ville_fr`.
8. `modifier_circuit` : refus de changer `jeu` ou `categorie` si une étape a une épreuve ; circuit publié : slug gardé,
   règles de publication (tâche 3) toujours tenues.
9. `enregistrer_etapes` remplace toutes les lignes (supprime, recrée) et oublie le préchargement `etapes`.

- [ ] **Étape 1** : `test_services` : création relue champ par champ ; un refus paramétré par règle avec ses bornes
  (`match="^<champ> :"`, rien écrit ni modifié) ; « 2026-27 » → « 2026–27 », « 2026–28 » refusée ; réordonner les étapes ;
  `transaction=True` : deux circuits prennent la même épreuve, le second reçoit `CircuitRefuse`.
  `test_lecture` : `ligue_de` rend la phase ; `None` pour type `circuit`, deux étapes, phase `simple`, aucune phase.
- [ ] Commit `feat(circuits): écrit les circuits et leurs étapes par un service`.

### Tâche 3 : publication et lien court « c »

**Fichiers :** créer `liens.py`, `tests/test_liens.py` ; modifier `services.py`, `lecture.py`, `tests/test_services.py`.

**Interfaces :**

```python
def publier(circuit: Circuit, *, code: str | None = None) -> Circuit: ...
# liens.py : PREFIXE = "c" ; trouver(cible: str) -> Contenu | Indisponible
# lecture.py : langue_du_circuit(circuit, demandee: Langue) -> Langue   (« nom », puis les « ville » des étapes)
```

- `publier` : au moins une étape ; aucune étape sur un tournoi en brouillon ; barème non vide sauf `ligue_de` non nul.
  Pose `publie`, crée le lien s'il manque (`creer_lien("c", str(pk), code)` ; sans code : tiré au sort). `code` choisi et
  refusé (`CodeDejaPris`, `CodeInvalide`) : rien n'est publié. Republier : aucun second lien.
- `trouver` : modèle découvert par `apps.liens.registre`, rien à déclarer ailleurs. Cible illisible, absente ou non
  publiée : `NON_PUBLIE` (aucune suppression de circuit). Sinon `page="/circuits/<slug>#classement"`, titre = nom,
  surtitre « Circuit | Ligue | Championnat | Coupe · <jeu> » / « Circuit | League | Championship | Cup · <jeu> » ;
  `en` selon `langue_du_circuit`.

- [ ] **Étape 1** : `GET /api/v1/liens/c/tk26` : 200 (fr, en ; sans `nom_en` → français) ; non publié → 404, même corps
  qu'un code inconnu ; `aller` → 302 vers la page ; `code` pris : `publie` reste faux ; republication ; refus de
  publication un par un.
- [ ] Commit `feat(circuits): publie un circuit avec son lien court « c »`.

### Tâche 4 : classement cumulé

**Fichiers :** créer `cumul.py`, `tests/test_cumul.py`.

**Interfaces** (consommées par les lots 3, 5, 6) :

```python
@dataclass(frozen=True, kw_only=True)
class Evolution: sens: Literal["monte", "descend", "stable", "nouveau"]; ecart: int
@dataclass(frozen=True, kw_only=True)
class LigneCumul:
    rang: int; joueur_id: int | None; team_id: int | None
    inscription_id: int                     # la plus récente comptée : le lot 5 en tire le camp
    points: tuple[int | None, ...]          # une case par étape du circuit ; None : non comptée ou non jouée
    retenues: tuple[bool, ...]
    total: int; evolution: Evolution | None
def cumul(circuit: Circuit, *, jusqu_a: int | None = None) -> list[LigneCumul]: ...   # jusqu_a : Etape.ordre inclus
```

Règles :
- `[]` si aucune étape comptée ou si `ligue_de(circuit)` n'est pas nul.
- Retenues : les `etapes_comptees` plus gros points (toutes si nul) ; à égalité, l'étape la plus ancienne. `total` = leur
  somme.
- Tri : total décroissant, puis nombre de victoires d'étape (`de == 1`), puis meilleure place (le plus petit `de`), sur
  **toutes** les étapes comptées, retenues ou non ; ensuite rang partagé, ordre par `joueur_id` / `team_id`.
- `evolution` : rang comparé au cumul arrêté à l'étape comptée précédente ; `None` s'il n'y en a pas ; absent avant :
  `nouveau`, écart 0.
- Lectures en lot (étapes, `ClassementFinal`, disqualifications), en nombre constant ; seuls les tournois `termine`.
  `classement(epreuve)` de `matchs.lecture` n'est pas appelé étape par étape : même filtre, en une requête.

- [ ] **Étape 1** : tests, chaque total refait à la main depuis les places et le barème :
  place partagée 5–8 (30 chacun) ; finale coefficient 2 ; 3 meilleures de 4 (cases `retenues` exactes, égalité de points
  → la plus ancienne) ; égalité départagée par victoires, puis par meilleure place, puis parfaite (1, 1, 3) ; absent d'une
  étape (`None`) ; étape sans tournoi, annulée, en brouillon, en cours, d'une autre catégorie : cases `None` ;
  disqualifié à 0 ; total nul absent ; teams ; évolution `monte`, `descend`, `stable`, `nouveau`, `None` ; `jusqu_a` ;
  ligue → `[]` ; requêtes égales pour 2 et 6 étapes (`ligue_de` compris).
- [ ] Commit `feat(circuits): calcule le classement cumulé d'un circuit`.

### Tâche 5 : cache du cumul

**Fichiers :** modifier `cumul.py` ; créer `tests/test_cache.py`.

**Décision** : **aucun signal**. `update()` et `bulk_create` n'en émettent pas (même constat que le lot 4 de la 4b), et la
4b ne garantit l'écriture ligne à ligne ni de `ClassementFinal` ni de `Disqualification`. La clé porte une empreinte lue
en base à chaque appel ; « vidé à la fin ou à la correction d'une étape » vaut par changement de clé.

- Clé `circuits:cumul:<pk>:<jusqu_a>:<sha256>`. Empreinte : `type`, `categorie`, `bareme`, `etapes_comptees` ; par étape
  `(ordre, coefficient, epreuve_id, statut, categorie, corrige_le, format de la phase 1)` ; par épreuve comptée, l'agrégat
  des classements `(Count, Max(pk), Sum(de))` et le nombre de disqualifications. Requêtes en nombre constant.
- Valeur : les `LigneCumul` (identifiants seuls) ; durée 24 h. `RedisError` en lecture ou écriture : journalisé, résultat
  calculé, jamais d'erreur. `cumul` n'ouvre pas d'`instantane()` : l'appelant (lot 5) le fait ; `Max(pk)` ne revient
  jamais en arrière, une valeur rangée sous une ancienne clé n'est plus lue.

- [ ] **Étape 1** (`cache.clear()` en tête) : chaque fois cache chaud puis nouveau résultat : étape terminée ; **étape
  corrigée** par le vrai chemin (`configurer`, `tirer`, `saisir`, `changer_statut`, puis correction avec motif) ; tournoi
  rouvert puis annulé ; barème, `etapes_comptees`, coefficient changés ; `QuerySet.update()` sur le statut. Cache chaud
  sans changement : moins de requêtes qu'à froid. Redis injoignable (`override_settings(CACHES=…)` vers un port fermé) :
  même résultat.
- [ ] Commit `feat(circuits): met le cumul en cache sous une empreinte des résultats`.

### Tâche 6 : lecture, progression et statut

**Fichiers :** modifier `lecture.py`, `cumul.py`, `tests/{test_lecture,test_cumul}.py`.

**Interfaces :**

```python
# lecture.py
def publies() -> QuerySet[Circuit]: ...          # saison décroissante, nom_fr, pk ; jeu, étapes, épreuves, tournois préchargés
def du_jeu(jeu: Jeu) -> QuerySet[Circuit]: ...   # publies() de ce jeu
def epreuve_visible(etape: Etape) -> TournoiJeu | None: ...      # None : sans tournoi ou tournoi en brouillon
def statut_etape(etape: Etape) -> str: ...       # a-venir | en-cours | en-direct (en cours et « en_direct ») | termine | annule
def etape_de(epreuve: TournoiJeu) -> Etape | None: ...           # None si le circuit n'est pas publié
def position(etape: Etape) -> tuple[int, int] | None: ...        # « étape 3 sur 6 », annulées exclues ; None si annulée
# cumul.py
@dataclass(frozen=True, kw_only=True)
class Progression:
    faites: int; total: int; unite: Literal["etape", "journee"]
    statut: Literal["a-venir", "en-cours", "en-direct", "termine"]
    apres: int | None                            # ordre de la dernière étape comptée
def progression(circuit: Circuit) -> Progression: ...
```

- Étapes : `faites` = terminées, `total` = non annulées. Statut : `en-direct` si une étape l'est ; `termine` si `total > 0`
  et tout est fini ; `en-cours` si une étape est en cours ou finie ; sinon `a-venir`.
- Ligue en un tournoi : `unite="journee"`, journées de la phase ; faite si aucun de ses matchs n'est `a-venir` ni
  `en-direct` ; avant tirage : 0 / 0 ; statut celui du tournoi ; `apres=None`. Pas de cache (deux requêtes au plus).

- [ ] **Étape 1** : `publies` sans brouillon et dans l'ordre ; `du_jeu` ; `etape_de` (publié, non publié, épreuve
  libre) ; `position` avec une étape annulée au milieu ; les cinq `statut_etape` ; progression « 2 / 6 » avec une étape
  sans tournoi et une annulée ; les quatre statuts ; ligue à 10 journées, dont une à moitié jouée, puis tournoi fini ;
  requêtes constantes sur `publies()` avec 1 et 3 circuits, `statut_etape` et `position` compris.
- [ ] Commit `feat(circuits): lit les circuits publiés et leur progression`.

### Tâche 7 : vérification du lot

**Fichiers :** aucun nouveau (corrections dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts ; `make test-cible T="apps/api/apps/circuits apps/api/apps/liens apps/api/apps/tournois apps/api/apps/matchs"`.
- [ ] `make coverage-diff BASE=feature/circuits-classements` : 100 % du code modifié.
- [ ] `make check-generated` (aucun écart) et `make migrations-check`.
- [ ] e2e et contrôle visuel (375, 768, 1024, 1440, 1920 px) : sans objet, aucune interface ni route.
- [ ] Périmètre : `make devteam-perimetre LOT=2-circuits PLAN=docs/superpowers/plans/circuits-classements/2-circuits.md BASE=origin/feature/circuits-classements` : « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
