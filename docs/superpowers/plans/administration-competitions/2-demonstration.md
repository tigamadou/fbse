# Démonstration des compétitions du panel — Plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases `- [ ]`.

**Objectif** : pour une personne (`make demo`), un tournoi crédible à chaque étape du § 12 ; pour les tests navigateur qui
écrivent (`make e2e-fixtures` seulement), des tournois **réservés par largeur**, rejouables sans remise à zéro.

**Architecture** : `matchs/demo_etapes.py` [nouveau] construit par les services trois tournois de démonstration, et sert
de fabrique à `matchs/essais.py` [nouveau], chargé par la commande `donnees_essais` (découverte du module `essais` de
chaque app). `make e2e-fixtures` = démonstration, puis essais. Aucun joueur, team, compte ni circuit ajouté.

**Stack** : Django 6.1, PostgreSQL 18, pytest ; Playwright.

**Spec** : `docs/superpowers/specs/2026-12-28-6b-administration-competitions-base.md` (§ 5, 12, 13, 16 ; elle fait
autorité). Mission `administration-competitions`, lot `2-demonstration` sur 15. Plans amont, avec leurs « Arbitrages
reçus » : les démonstrations des 4a, 4b, 5b, 6a et `administration-competitions/1-services-tournoi.md`.

## Exécution

- **Mission** : `administration-competitions` · **Issue** : à compléter au lancement
- **Branche** : `feature/administration-competitions-2-demonstration` · **Base** : `feature/administration-competitions` ·
  **Profil** : complet
- **Dépendances** (à fusionner avant) : `1-services-tournoi`, `15-services-matchs`.
- `make` se lance dans le worktree du lot.
- Un commit d'une ligne par tâche sur la branche du lot (Conventional Commits en français, sans numéro d'issue, sans
  trailer, **jamais de mention de co-auteur IA**). Jamais sur `develop`, `main` ou la branche de mission, ni `--force`,
  ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Trois tournois de démonstration · `feature/administration-competitions-2-demonstration`
- [ ] **Tâche 2** Commande `donnees_essais` et `make e2e-fixtures`
- [ ] **Tâche 3** Tournois réservés aux tests
- [ ] **Tâche 4** Rejouer : un essai consommé est remplacé
- [ ] **Tâche 5** Outil `essais.ts`
- [ ] **Tâche 6** Tests navigateur existants
- [ ] **Tâche 7** Vérification du lot

> Reprise : (vide)

Cocher **après tests verts** ; interruption : noter sous « Reprise ».

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Attend aussi le lot 15.
- Tournois réservés aux tests : `baseEssai(etat, largeur)` de `apps/web/e2e/outils/essais.ts` (lot 2), chargés par `make e2e-fixtures` seul. Aucun test ne fige un nombre public.
- `make demo` ne gagne que trois tournois crédibles. `enregistrer_tournoi` refuse désormais une catégorie fermée : vérifier les démonstrations de la 4a à la 5b.

## Fichiers du lot (exclusifs)

- `apps/api/apps/matchs/demo*.py`
- `apps/api/apps/matchs/essais.py` [nouveau]
- `apps/api/apps/matchs/tests/test_demo*.py`
- `apps/api/apps/matchs/tests/test_essais.py` [nouveau]
- `apps/api/apps/noyau/management/commands/donnees_essais.py` [nouveau]
- `apps/api/apps/noyau/tests/test_essais.py` [nouveau]
- `apps/api/apps/chiffres/tests/test_chargement.py`
- `apps/api/apps/accueil/tests/test_demo.py`
- `make/standard.mk` (la seule cible `e2e-fixtures`)
- `apps/web/e2e/outils/essais.ts` [nouveau]
- `apps/web/e2e/tests/essais.spec.ts` [nouveau]
- `apps/web/e2e/tests/accueil.spec.ts`
- `apps/web/e2e/tests/tournois.spec.ts`
- `apps/web/e2e/tests/calendrier.spec.ts`
- `apps/web/e2e/tests/tournoi.spec.ts`
- `apps/web/e2e/tests/jeux.spec.ts`
- `apps/web/e2e/tests/joueur.spec.ts`
- `apps/web/e2e/tests/parcours-4a.spec.ts`
- `apps/web/e2e/tests/parcours-4b.spec.ts`
- `docs/superpowers/plans/administration-competitions/2-demonstration.md` (ce plan : Avancement)

Aucun composant : règle commune sans objet.

## Fichiers en lecture seule

Tout le reste, dont les modèles, services et `lecture` des apps, les autres `demo*.py`, `apps/api/config/**`
`apps/web/src/**`, les autres fichiers de
`e2e/outils/`, `Makefile`, `scripts/**` et `.github/**`. Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## À vérifier au lancement

Avant la tâche 1. Un nom différent se suit ; une capacité absente se signale.

- `inscriptions.services.inscrire(epreuve, joueur=, origine="federation")` accepte un tournoi à venir (4a, 5b).
- `inscriptions.services.pointer(inscription, present)` (6b-1) : accepte un tournoi avant son jour.
- `inscriptions.services.clore_accueil(epreuve, retirer_absents: bool)` (6b-1) : nom de la marque « accueil clos » qu'il
  pose, lue par les tests et les prédicats « neuf ».
- `tournois.services.manques(tournoi) -> list[Manque]` (6b-1) : champs exigés avant publication.
- `matchs.services.configurer`, `DonneesPhase`, `tirer(epreuve, graine=)`, `planifier(match, horaire=, poste=)`,
  `saisir(match, DonneesScore(a=, b=), version=…)` (4b) ; argument `envoi: UUID` ajouté par 6b-1.
- `tournois.services.enregistrer_tournoi(DonneesTournoi)` : slug donné à la création, `-2`, `-3` sur homonyme ;
  `changer_statut` : `brouillon → a-venir → en-cours`.
- `joueurs.demo_inscrits.INSCRITS` (80 majeurs) ; `INSCRITS[41:80]` : aucun n'a de compte.
- `matchs.demo.charger(jour=None)` (4b) : signature ; `make/standard.mk` : `e2e-fixtures: demo`, sans recette.
- Nombre de tournois après `donnees_demo` sur la base de mission (`N` ci-dessous ; supposé 38).
- `make demo` chronométré **avant la tâche 1** (référence).

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM, aucune horloge simulée. Jamais de code de
  production modifié pour un test (le signaler). 100 % du code modifié couvert. Ni `retry` ni attente fixe. `make` et
  `git` seuls. `mypy` strict, `ruff` avec `S`, `filterwarnings = error`.
- Écritures par les **services** seulement. Aucune migration, route ni dépendance.
- **Aucun e-mail** ni avis : participants sans compte. Dépôt public : aucun participant, photo ni adresse nouveaux.

## Choix

- Le brouillon (`open-des-collines`) et les scores en cours (Étape 3) existent : trois tournois manquent.
- **Accueil** : les « en cours » passent d'abord, quels que soient date et jeu ; saisir et terminer exigent cet état. Le
  « prêt à terminer » prend la carte 2 (`efootball-ligue-atlantique` sort) ; **pendant les e2e seulement**, les essais
  `en-cours` puis `a-clore` prennent les cartes 3 à 6 et la tête de `/tournois`. Les tests publics lisent l'API et restent
  vrais ; les essais ont une image (tests de photo).
- Les « à venir » ajoutés sont après les six cartes et hors de la première page de `/tournois`.
- Un essai consommé n'est ni modifié ni supprimé : un autre est créé à côté. Aucune remise à zéro de base.

## Points de revue

1. **Démonstration propre** : après `make demo` seul, aucun slug `essai-`, aucun nom « Essai ».
2. **Concurrence des e2e** : un couple (état, largeur) n'appartient qu'à un fichier de test.
3. **E-mails et mineurs** : ni `EnvoiCourriel` ni `Avis` ; aucun mineur ni âge inconnu inscrit.
4. **Production** : la commande refuse avant toute écriture.
5. **Classements** : un « à clore » terminé par un test entre au relevé suivant. Sur une base gardée plusieurs jours, le
   « prêt à terminer » précède l'Étape 3 à l'accueil.
6. **Durée** : `donnees_demo` sert à de nombreux tests et à `make poids` (API prête en 180 s).
7. Aucun test existant affaibli.

Pour toute UI : un test de bout en bout **et** un contrôle visuel à 375, 768, 1024, 1440 et 1920 px.

Critères préparés : § 13 « Terrain » (preuves aux lots 8, 9, 10, 12) ; § 12, les tournois seuls (le reste : mission 6c).

## Les tournois de démonstration (`make demo`)

eFootball, officiel non, texte libre avec département `littoral`, image de démonstration, noms FR et EN.

| Slug · nom | Statut · date | Contenu |
|---|---|---|
| `efootball-cup-de-calavi` · eFootball Cup de Calavi | à venir · `J + 63` | accueil en cours : 20 inscrits, 8 présents |
| `efootball-open-de-godomey` · eFootball Open de Godomey | à venir · `J + 66` | tirage à faire : 16 présents, accueil clos, phase `simple` BO3 |
| `efootball-challenge-d-akpakpa` · eFootball Challenge d'Akpakpa | en cours · `J`, homologué | prêt à terminer : 8 joueurs, tous les matchs saisis |

**Nombres publics qui changent avec `make demo`** (`N` = nombre de tournois avant le lot) : tournois `N → N + 3` (à venir
+ 2, en cours + 1) ; page d'eFootball et son compteur + 3 ; accueil : carte 2 nouvelle, toujours six cartes. Inchangés :
joueurs 115, teams, lieux, communautés, Tekken 8, résultats, classements.

## Les tournois réservés (`make e2e-fixtures`, contrat des lots 8, 9, 10 et 12)

`L` ∈ 375, 768, 1024, 1440, 1920 (les projets Playwright). Jeu : **eFootball**, épreuve « joueurs », texte libre
« Salle d'essai, Cotonou » (`littoral`), sans lieu rattaché ni communauté, image de démonstration.

| Slug de base | Nom | Statut · date | Contenu | Réservé à |
|---|---|---|---|---|
| `essai-a-publier-L` | Essai L — à publier | brouillon · `J + 82` | complet (`manques == []`), 32 places, aucun inscrit | lot 8 |
| `essai-a-pointer-L` | Essai L — accueil | à venir · `J + 82` | 20 inscrits, aucun présent | lot 9 |
| `essai-a-tirer-L` | Essai L — tirage | à venir · `J + 82` | accueil clos : 16 présents, 2 absents retirés ; phase `simple` BO3 avec petite finale, non tirée | lot 10, `tirage.spec.ts` |
| `essai-en-cours-L` | Essai L — scores | en cours · `J` | 16 joueurs tirés, 8 matchs prêts sur les postes 1 à 4, aucun résultat | lot 10, `scores.spec.ts` |
| `essai-a-clore-L` | Essai L — à clore | en cours · `J`, **homologué** | 8 joueurs, tous les matchs saisis | lot 10, fin |
| `essai-parcours-375` | Essai 375 — parcours | à venir · `J + 82` | comme « à pointer » | lot 12 |

Les autres sont non officiels et non homologués. Soit 26 tournois, dont 5 brouillons.

**Trouver le sien** : la liste du panel, puis `choisirEssai` (tâche 5). Aucun test ne fige le slug exact ni un nombre public.

Comptes du panel : ceux que la 6a réserve (`essai-L@demo.example`). Aucun compte ajouté.

---

### Tâche 1 : trois tournois de démonstration

**Fichiers :** créer `matchs/demo_etapes.py`, `matchs/tests/test_demo_etapes.py` ; modifier `matchs/demo.py`,
`chiffres/tests/test_chargement.py`, `accueil/tests/test_demo.py` (chemins sous `apps/api/apps/`).

**Interfaces :**

```python
# matchs/demo_etapes.py
class Essai(NamedTuple): slug: str; nom_fr: str; nom_en: str; etat: str; jour: int; homologue: bool; places: int; photo: int
def construire(essai: Essai, reference: date) -> Tournoi: ...   # enregistrer, puis le déroulé de l'état
def charger(jour: date | None = None) -> None: ...             # les trois ; saute un slug déjà là
```

Déroulés (états : `a-publier`, `a-pointer`, `a-tirer`, `en-cours`, `a-clore`), tous après `changer_statut(a-venir)` sauf
`a-publier` : à pointer : `inscrire` (origine `federation`) 20 ; à tirer : `inscrire` 18, `pointer` 16,
`clore_accueil(retirer_absents=True)`, `configurer` `simple` BO3 avec petite finale ; en cours : `inscrire` 16,
`pointer`, `configurer`, `tirer(graine=1)`, `changer_statut(en-cours)`, `planifier` le premier tour (`J` 10 h 00,
`Africa/Porto-Novo`, « Poste 1 » à « Poste 4 », toutes les 20 minutes) ; à clore : de même avec 8, puis `saisir` chaque
match à deux camps (`a` 2 – 0, `envoi` neuf, `version` relue). Joueurs : `INSCRITS[41:61]`, lus en une requête.

`matchs.demo.charger(jour)` finit par `demo_etapes.charger(jour)` (ses préalables y sont déjà chargés). Pour « accueil
en cours », 8 des 20 sont pointés après le déroulé.

- [ ] **Étape 1** : tests, vus en échec (`charger(date(2026, 10, 10))`) :
  - `test_un_tournoi_par_etape` : les trois statuts et dates du tableau ; 8 présents sur 20 ; 16 présents, 2 retirés,
    phase non tirée ; aucun match à jouer, `preparer_fin` sans manque et des points non nuls.
  - `test_aucun_mineur_ni_compte` : chaque inscrit est affichable et sans compte.
  - `test_la_relance_n_ecrit_rien` : aucun `INSERT`, `UPDATE`, `DELETE` (`CaptureQueriesContext`).
  - `test_chargement.py` : `Tournoi` `N` → `N + 3`.
  - `accueil/tests/test_demo.py`, seule la liste des slugs : `open-national-tekken-8-etape-3`,
    `efootball-challenge-d-akpakpa`, `nuit-des-combattants`, `coupe-du-benin-ea-fc-27`,
    `championnat-national-mlbb-saison-1`, `clash-royale-parakou-cup`.
- [ ] **Étape 2** : implémenter ; `make test-cible T=apps/api`. Un échec hors du lot se signale, avec la ligne.
- [ ] **Étape 3** : tout vert ; cocher ; commit
  `feat(matchs): charge un tournoi de démonstration à l'accueil, au tirage et à terminer`.

---

### Tâche 2 : commande `donnees_essais`

**Fichiers :** créer `noyau/management/commands/donnees_essais.py`, `noyau/tests/test_essais.py` ; modifier
`make/standard.mk`.

**Interfaces :** `modules_essais() -> Iterable[ModuleType]` (`modules_des_apps("essais")`) ; `Command.handle` : sur le
modèle exact de `donnees_demo` (garde, `transaction.atomic`, `charger()` de chaque module).

```make
e2e-fixtures: demo ## Données des tests de bout en bout : démonstration, puis tournois d'essai
	@$(COMPOSE) run --rm -T api python manage.py donnees_essais
```

- [ ] **Étape 1** : tests, sur un module factice comme `test_demo.py`, vus en échec : relançable ; une erreur annule tout ;
  `test_refusee_hors_local` (`FBSE_ENV = "production"` : `CommandError`, module jamais appelé) ;
  `test_donnees_demo_ne_charge_aucun_essai` (`modules_demo()` ne contient aucun module `essais`).
- [ ] **Étape 2** : implémenter ; `make test-cible T=apps/api/apps/noyau` ; `make e2e-fixtures` passe.
- [ ] **Étape 3** : cocher ; commit `feat(noyau): charge à part les données réservées aux tests`.

---

### Tâche 3 : tournois réservés

**Fichiers :** créer `matchs/essais.py`, `matchs/tests/test_essais.py`.

**Interfaces :**

```python
# matchs/essais.py
LARGEURS = (375, 768, 1024, 1440, 1920)
ETATS = ("a-publier", "a-pointer", "a-tirer", "en-cours", "a-clore", "parcours")
def charger() -> None: ...                     # date du jour ; matchs.demo.charger() d'abord
def couples() -> list[tuple[str, int]]: ...    # 26 couples ; « parcours » à 375 seul
def courant(etat: str, largeur: int) -> Tournoi | None: ...   # la dernière génération
```

Ordre de création : par état dans l'ordre de `ETATS`, puis par largeur. Chaque couple passe par `construire`.

- [ ] **Étape 1** : tests, vus en échec (chargement partagé par module, transaction annulée à la fin) :
  - `test_a_publier` : cinq brouillons, `manques(t) == []`, aucun inscrit.
  - `test_a_pointer_et_parcours` : six à venir à `J + 82`, 20 `inscrite`, aucun présent, accueil non clos.
  - `test_a_tirer` : 16 `presente`, 2 `retiree`, marque de clôture posée, aucun `Match`.
  - `test_en_cours` : 8 matchs à venir avec deux camps, postes `{1, 2, 3, 4}`, aucun terminé ni en direct.
  - `test_a_clore` : aucun match à jouer, huit places classées.
  - `test_aucune_carte_parmi_les_a_venir` : dans `/api/v1/accueil`, aucun essai à venir.
  - `test_sans_e_mail` : `call_command("donnees_essais")` avec `django_capture_on_commit_callbacks(execute=True)` :
    aucun `EnvoiCourriel` ni `Avis` de plus.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/matchs/tests/test_essais.py` ; cocher ; commit
  `feat(matchs): réserve des tournois d'essai par largeur et par état`.

---

### Tâche 4 : rejouer sans remise à zéro

**Fichiers :** modifier `matchs/essais.py` et son test.

**Interfaces :** `def neuf(tournoi: Tournoi, etat: str) -> bool` : lecture seule. `charger()` crée un couple seulement si
`courant()` est absent ou non neuf ; un essai neuf n'est jamais réécrit.

| État | Neuf si |
|---|---|
| a-publier | brouillon |
| a-pointer, parcours | à venir, accueil non clos, non tiré, exactement 20 inscriptions, toutes `inscrite` |
| a-tirer | à venir, accueil clos, non tiré, 16 `presente`, aucune `inscrite` |
| en-cours | en cours, aucun match en direct ni terminé hors d'office |
| a-clore | en cours, aucun match à venir ni en direct |

- [ ] **Étape 1** : tests, vus en échec : `test_la_relance_n_ecrit_rien` ; `test_un_essai_consomme_est_remplace`
  (paramétré sur les six états, consommé par le service) : 27 essais, `courant()` neuf au slug `-2`, l'ancien inchangé ;
  `test_la_generation_la_plus_recente` : deux remplacements → `-3`.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : même commande ; cocher ; commit `feat(matchs): remplace les tournois d'essai déjà consommés`.

---

### Tâche 5 : outil `essais.ts`

**Fichiers :** créer `apps/web/e2e/outils/essais.ts`, `apps/web/e2e/tests/essais.spec.ts`.

**Interfaces** (lues par les lots 8, 9, 10 et 12) :

```ts
export type EtatEssai = 'a-publier' | 'a-pointer' | 'a-tirer' | 'en-cours' | 'a-clore' | 'parcours';
export function baseEssai(etat: EtatEssai, largeur: string): string; // `essai-<état>-<largeur>` ; largeur = info.project.name
export function choisirEssai<T extends { slug: string }>(lignes: readonly T[], etat: EtatEssai, largeur: string): T;
```

`choisirEssai` : parmi les slugs `^<base>(-[0-9]+)?$`, le suffixe le plus grand, comparé en nombre (sans suffixe = 1).
Aucun : erreur « essai absent : lancer make e2e-fixtures ». Aucune requête : la route de la liste arrive au lot 3, chaque
fichier de test la lit et passe ses lignes.

- [ ] **Étape 1** : test sans page, vu en échec : `-10` l'emporte sur `-2` ; `essai-a-pointer-10240` et une autre largeur
  sont écartés ; liste sans essai → erreur.
- [ ] **Étape 2** : implémenter ; `make e2e ARGS="tests/essais.spec.ts"` avec le jeton e2e.
- [ ] **Étape 3** : cocher ; commit `test(web): choisit le tournoi d'essai le plus récent`.

---

### Tâche 6 : tests navigateur existants

**Fichiers :** les huit `.spec.ts` publics du lot, modifiés **seulement s'ils échouent**, pour le seul attendu, lu de
préférence dans l'API. Ils tournent sur la démonstration **et** les essais.

| Fichier | Effet attendu |
|---|---|
| `accueil.spec.ts` | cartes 2 à 6 : le « prêt à terminer » et quatre essais en cours, avec image |
| `tournois.spec.ts` | + 24 tournois publics (+ 11 en cours) ; l'Étape 3 reste en tête |
| `calendrier.spec.ts` | jours `J` et `J + 82` chargés (« + n ») |
| `tournoi.spec.ts` | un exemple « premier en cours ou à venir » peut changer |
| `jeux.spec.ts`, `joueur.spec.ts` | compteur d'eFootball ; `INSCRITS[41:61]` ont des tournois en plus |
| `parcours-4a`, `parcours-4b` | lancer |

- [ ] **Étape 1** : `make agent-up LOT=2-demonstration PROFIL=complet BASE=feature/administration-competitions`, jeton
  e2e, `make e2e-fixtures`, `make e2e ARGS="…"` sur ces huit fichiers : les échecs sont les tests vus en échec.
- [ ] **Étape 2** : adapter ; puis, lus seulement, tous les autres fichiers publics de `e2e/tests/`. Un échec hors du lot
  se signale, sans le modifier.
- [ ] **Étape 3** : `make e2e-fixtures` de nouveau, les huit fichiers toujours verts. Cocher ; commit
  `test(web): adapte les parcours aux tournois du panel` (aucun commit si rien n'a changé).

---

### Tâche 7 : vérification du lot

**Fichiers :** aucun nouveau (corrections dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts ; `make test-cible T=apps/api`.
- [ ] `make coverage-diff BASE=feature/administration-competitions` : 100 % (pas en même temps que `test-cible`).
- [ ] `make check-generated` et `make migrations-check` (sans changement).
- [ ] `make demo` deux fois, durées notées (au plus 10 s de plus que la référence) ; puis `make e2e-fixtures`, durée notée.
- [ ] e2e des tâches 5 et 6 verts ; `make poids` vert, plafonds et `POIDS_DELAI` inchangés.
- [ ] Base chargée par `make demo` seul (**ne rien vider**) : contrôle visuel à 375, 768, 1024, 1440 et 1920 px, FR et EN, accueil, `/tournois`, calendrier, les trois fiches ; aucun
  « Essai ». À faire avant le premier `make e2e-fixtures`.
- [ ] `make devteam-perimetre LOT=2-demonstration PLAN=docs/superpowers/plans/administration-competitions/2-demonstration.md BASE=origin/feature/administration-competitions` : « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes, résultats, durées, points à signaler.
