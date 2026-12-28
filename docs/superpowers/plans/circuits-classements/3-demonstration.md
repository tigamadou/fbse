# Démonstration des circuits et classements — Plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases `- [ ]`.

**Objectif** : les données du § 11 : sept circuits, des classements nationaux Tekken 8 et Street Fighter 6 sur deux pages,
un classement de teams MLBB, une catégorie Féminin, deux relevés, des égalités parfaites, un mineur au rang 3.

**Architecture** : `tournois`, `teams`, `inscriptions` et `matchs` (démonstrations 4a et 4b) gagnent quatre tournois
terminés ; `classements/demo.py` et `circuits/demo.py` [nouveaux] sont découverts par `donnees_demo`. Écritures **par les
services** seulement ; aucun nombre de points, rang ou total n'est saisi.

**Stack** : Django 6.1, PostgreSQL 18, pytest ; Playwright.

**Spec** : `docs/superpowers/specs/2026-12-28-4c-circuits-classements.md` (§ 5 à 7, 11, 12 et § 15 « Organisation du
travail » ; elle fait autorité). Plan de la mission `circuits-classements`, lot `3-demonstration` sur 13. Plans amont à
lire, avec leurs « Arbitrages » : `tournois/3-demonstration.md`, `brackets-matchs/3-demonstration.md`.

## Exécution

- **Mission** : `circuits-classements` · **Issue** : à compléter au lancement
- **Branche** : `feature/circuits-classements-3-demonstration` · **Base** : `feature/circuits-classements` · **Profil** : complet
- **Dépendances** (à fusionner avant) : `1-classements`, `2-circuits`.
- `make` se lance dans le worktree du lot.
- Un commit d'une ligne par tâche sur la branche du lot (Conventional Commits en français, sans numéro d'issue, trailer ni
  mention d'IA). Jamais sur `develop`, `main` ou `feature/circuits-classements`, ni `--force`, ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Quatre tournois terminés, deux teams, inscriptions · `feature/circuits-classements-3-demonstration`
- [ ] **Tâche 2** Résultats joués
- [ ] **Tâche 3** Classements nationaux : jeux en équipe et deux relevés
- [ ] **Tâche 4** Les sept circuits
- [ ] **Tâche 5** Effets sur les tests existants
- [ ] **Tâche 6** Vérification du lot

> Reprise : (vide)

Cocher une case **seulement après tests verts**. Interruption : noter ici `> Reprise :` l'étape, les fichiers et la suite.

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- `DonneesJeu.en_equipe` est donné explicitement. Le code du circuit passe par `publier(code="tk26")`.
- Ligue EA FC finie : 10 journées sur 10, accordé (la maquette, 6 sur 10, est une illustration). Il faut aussi une étape sans tournoi, une étape annulée et un circuit en cours.
- Le relevé de J-7 porte un motif de démonstration.

## Fichiers du lot (exclusifs)

- `apps/api/apps/classements/demo*.py`
- `apps/api/apps/circuits/demo*.py`
- `apps/api/apps/tournois/demo*.py`
- `apps/api/apps/inscriptions/demo*.py`
- `apps/api/apps/matchs/demo*.py`
- `apps/api/apps/joueurs/demo*.py`
- `apps/api/apps/teams/demo*.py`
- `apps/api/apps/jeux/demo*.py`
- `apps/api/apps/selections/demo*.py`
- `apps/api/apps/classements/tests/test_demo*.py`
- `apps/api/apps/circuits/tests/test_demo*.py`
- `apps/api/apps/tournois/tests/test_demo*.py`
- `apps/api/apps/inscriptions/tests/test_demo*.py`
- `apps/api/apps/matchs/tests/test_demo*.py`
- `apps/api/apps/joueurs/tests/test_demo*.py`
- `apps/api/apps/teams/tests/test_demo*.py`
- `apps/api/apps/jeux/tests/test_demo*.py`
- `apps/api/apps/selections/tests/test_demo*.py`
- `apps/api/apps/accueil/tests/test_demo.py`
- `apps/api/apps/lieux/tests/test_demo.py`
- `apps/api/apps/communautes/tests/test_demo.py`
- `apps/api/apps/chiffres/tests/test_chargement.py`
- `apps/web/e2e/tests/accueil.spec.ts`
- `apps/web/e2e/tests/federation.spec.ts`
- `apps/web/e2e/tests/teams.spec.ts`
- `apps/web/e2e/tests/team.spec.ts`
- `apps/web/e2e/tests/tournois.spec.ts`
- `apps/web/e2e/tests/calendrier.spec.ts`
- `apps/web/e2e/tests/resultats.spec.ts`
- `apps/web/e2e/tests/parcours-4a.spec.ts`
- `apps/web/e2e/tests/parcours-4b.spec.ts`
- `docs/superpowers/plans/circuits-classements/3-demonstration.md` (ce plan : Avancement)

Règle commune des composants : sans objet. `selections/demo*` est permis par la spec mais **n'est pas modifié** : le rang
saisi reste en base sans être lu (arbitrage du § 15).

## Fichiers en lecture seule

Tout le reste, dont les modèles, services, `lecture`, `calcul` et `cumul` des apps, `apps/web/src/**`, `apps/web/poids/**`
et `scripts/**`. Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## À vérifier au lancement

Avant la tâche 1. Un écart se signale, il ne se contourne pas.

- `classements.services.relever(jour, *, motif="")` accepte un `jour` **passé** et ne retient que les tournois finis dans
  les 12 mois jusqu'à ce `jour` (`fin <= jour`).
- Un `Bareme` initial existe par migration, valable pour les tournois passés (sinon : `changer_bareme` et ses champs).
- `classements.models.Releve`, `LigneReleve` ; `lecture.dernier()` rend le relevé du plus grand `jour` (ou le dernier fait).
- `jeux.Jeu.en_equipe` ; `DonneesJeu` le porte-t-il, ou `enregistrer_jeu` le déduit-il du format ? Sur une base neuve la
  migration de données ne voit aucun jeu de démonstration.
- Le calcul ignore un résultat de team dans un jeu individuel (Ligue du Littoral J6, EA FC).
- `circuits.services.creer_circuit`, `modifier_circuit` (forme des données), `enregistrer_etapes(circuit, etapes)` (forme
  d'une étape, avec et sans `epreuve`), `publier(circuit)` ; comment le **code `c` choisi** (`tk26`) est donné ; règlement.
- Une étape peut viser un tournoi annulé, à venir ou en cours ; une ligue est-elle reconnue à son étape unique en
  championnat ; `circuits.lecture.publies()`, `cumul.cumul`, `cumul.progression` (champs).
- `matchs.demo.charger(jour)`, `Scenario(slug, jeu, phases, graine, tetes, surprises)` ; `inscriptions.demo.charger(jour)`.
- Labels et officiel réels de `championnat-national-tekken-2025-finale` et `tekken-8-open-des-treize` (4b).
- `teams.demo_inscrits.EQUIPES`, `joueurs.demo_inscrits.INSCRITS` (80 lignes, 31 dans les six teams).

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM ; aucune horloge simulée : `jour` est un
  paramètre. Jamais modifier le code de production pour un test (le signaler). 100 % du code modifié couvert. Ni `retry`
  ni attente fixe. Commandes par `make` (et `git`).
- `mypy` strict, `ruff` avec les règles `S`, `pytest` avec `filterwarnings = error`.
- Aucun `save`, `create`, `update` sur les modèles. Aucune migration, route ni dépendance.
- **Aucun antidatage** : ni `update` de `fait_le`, ni relevé écrit à la main ; les relevés passés viennent de
  `relever(jour=…)`.
- Dépôt public : tout participant, team et tournoi est inventé ; aucune personne connue, adresse, numéro ni photo.
- Dates relatives à `jour` (`J`), heure `Africa/Porto-Novo`.

## Points de revue

1. **Mineurs** : Mini_Striker 3e de SF6 garde rang et points, sans nom ajouté, photo ni département nouveau ; rien dans
   les textes de démonstration ni les noms de tests e2e qui le désigne comme une personne.
2. **Relance** : un second chargement, même trois jours plus tard, n'ajoute ni relevé, ni circuit, ni étape (les relevés
   refusent modification et suppression **en base** : une erreur de relance casse `make demo`).
3. **Ordre de découverte** : `circuits` et `classements` passent avant `tournois` et `matchs` (alphabétique) ; chaque
   module appelle ses préalables.
4. **Relevé J − 7** : ne contient ni l'Étape 2 ni le weekly SF6 ; l'évolution du second est réelle.
5. **Durée** : `donnees_demo` sert à de nombreux tests et à `make poids` (API prête en 180 s).
6. **Protection en base** : `jeu`, `joueur`, `team` en `PROTECT` ; signaler tout nettoyage de test qui les supprime.
7. Aucun test existant affaibli : un nombre change, l'assertion reste exacte.

Critères du § 12 couverts ici : total de chaque classé refait (1) ; relance sans second relevé (3) ; données de « finale
double, étape sans tournoi, ligue en un tournoi » (4) et du non affichable (5). Les autres cas des § 12.2 à 12.4 sont des
tests des lots 1 et 2.

## Ce que la démonstration doit donner

Classés : **TK8** (les 64 entrants de l'Étape 2 suffisent aux deux pages), **SF6** Open et Féminin, **MLBB** (teams).
EA FC (six participants, puis teams), eFootball et Clash Royale restent sans classé : états vides voulus.

| Demande du § 11 | Obtenue par |
|---|---|
| Deux pages TK8 et SF6 (> 50) | Étape 2 (64) ; Grand Open SF6 (64) |
| Teams MLBB (≥ 8) | coupe à 8 teams |
| Catégorie Féminin (≥ 8) | tournoi à 8 |
| Homologué (×0,5) | weekly SF6 ; Open des Treize |
| Non homologué | Monthly #8 |
| Mineur au rang 3 | Mini_Striker, 3e du Grand Open, absent du weekly : 50 points |
| Égalité parfaite | SF6 : la 4e et les quatre 5es places du Grand Open, 30 points sans autre résultat ; circuit Tekken : Kpakpato et Zangbéto à 210 (120 + 90) |
| Deux relevés | `J − 7`, puis `J` |

---

### Tâche 1 : quatre tournois terminés, deux teams, inscriptions

**Fichiers :** modifier `tournois/demo.py`, `inscriptions/demo.py`, `teams/demo_inscrits.py`, `joueurs/demo_inscrits.py` ;
tests `tests/test_demo*.py` de ces quatre apps, `chiffres/tests/test_chargement.py`.

| Slug | Jeu | Fin | Label | Catégorie | Inscrits |
|---|---|---|---|---|---|
| `street-fighter-6-grand-open` | SF6 | J−21 | officiel | Open | 64 : Mini_Striker et 63 de `INSCRITS` |
| `street-fighter-6-weekly-cotonou` | SF6 | J−3 | homologué | Open | 16 du Grand Open, sans Mini_Striker |
| `coupe-feminine-street-fighter-6` | SF6 | J−14 | officiel | Féminin | 8 de `INSCRITS` (liste de slugs écrite) |
| `coupe-des-teams-mlbb` | MLBB | J−10 | officiel | Open | 8 teams, épreuve 5 + 1 |

- Lieu en texte libre avec département, ni image, ni lieu rattaché, ni communauté. Noms FR et EN.
- **Aucun Tekken 8** (la page du jeu ne bouge pas) et **aucun des 41 joueurs de `joueurs.demo`** hors Mini_Striker : les
  fiches et les confrontations de Kpakpato ne changent pas.
- Deux teams MLBB de plus (tags et noms inventés, sans `ctn`), cinq joueurs chacune pris dans `INSCRITS[31:41]`, dont la
  ligne de jeux prend `mlbb` en tête. La Saison 1 garde ses **six** premières teams (`EQUIPES[:6]`).
- Championnat 2025 : officiel. Open des Treize : homologué. Ne changer que ce que la 4b n'a pas déjà posé.

- [ ] **Étape 1** : tests, vus en échec (`charger(date(2026, 10, 10))`) :
  - 37 tournois, `termine` 8 → 12, autres statuts inchangés ; `chiffres` : `33` → `37`.
  - `test_les_tournois_des_classements` : slugs, dates, labels, catégories ; aucun TK8 parmi les quatre.
  - `teams` : 8 créées (21 avec `teams.demo`), 5 ou 6 joueurs ; `inscriptions` : 64, 16, 8, 8 ; Saison 1 toujours 6 ;
    relance sans écriture.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/tournois apps/api/apps/inscriptions apps/api/apps/teams apps/api/apps/joueurs apps/api/apps/chiffres"` ;
  cocher ; commit `feat(tournois): ajoute les tournois classés de la démonstration`.

---

### Tâche 2 : résultats joués

**Fichiers :** modifier `matchs/demo_scenarios.py` (et `matchs/demo.py` si nécessaire) ; test `matchs/tests/test_demo.py`.

Quatre `Scenario`, une phase `simple` BO3, `petite_finale=True`, sans forfait ni surprise : la plus petite tête de série
gagne (déroulé 4b). Têtes :

- Grand Open : A, B (deux slugs d'`INSCRITS`), **Mini_Striker**, D, puis quatre autres : places 1, 2, 3, 4, 5–8.
- Weekly : A, B en 1 et 2 ; les 14 autres pris **parmi les places 17 à 64** du Grand Open (5 points au plus, donc 30 au
  plus après le weekly : personne ne rejoint Mini_Striker à 50). Le 4e et les quatre 5es n'y jouent pas.
- Coupe féminine et coupe des teams : huit têtes écrites.

- [ ] **Étape 1** : tests :
  - `test_les_places_du_grand_open` : 1 A, 2 B, 3 Mini_Striker (hors `Joueur.objects.affichables()`), quatre 5–8.
  - `test_les_quatre_tournois_sont_termines` : aucun match à jouer ; `lecture.classement` non vide.
  - relance : aucune écriture dans les tables de `matchs`.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/matchs` ; cocher ; commit
  `feat(matchs): joue les tournois classés de la démonstration`.

---

### Tâche 3 : classements nationaux

**Fichiers :** créer `classements/demo.py`, `classements/tests/test_demo.py` ; modifier `jeux/demo.py`,
`jeux/tests/test_demo.py`.

```python
# classements/demo.py
def charger(jour: date | None = None) -> None:
    # matchs.demo.charger(jour) ; puis, seulement si aucun Releve n'existe :
    # relever(J - 7 jours), relever(J), dans cet ordre
```

`jeux/demo.py` : MLBB en équipe, les autres individuels (par le moyen que livre le lot 1, sans `update`).

`relever(J − 7)` est le service normal avec son paramètre `jour` : `fait_le` reste l'instant réel, aucune donnée n'est
retouchée. L'Étape 2 (fin J − 6) et le weekly (J − 3) n'y entrent pas. S'il refuse un jour passé : s'arrêter et signaler.

- [ ] **Étape 1** : tests (chargement partagé par module, transaction annulée à la fin) :
  - `test_seul_mlbb_est_en_equipe`.
  - `test_deux_releves` : `jour == [J − 7, J]`, `motif == ""` ; relance à `J` puis `J + 3` : mêmes clés, aucune écriture.
  - `test_deux_pages` : plus de 50 lignes Open pour `tekken-8` et `street-fighter-6` au dernier relevé.
  - `test_les_teams_et_le_feminin` : MLBB : 8 lignes, toutes `team`, aucun `joueur` ; SF6 Féminin : 8 lignes ; aucune
    ligne pour `ea-fc-27`, `efootball`, `clash-royale`.
  - `test_le_mineur_est_troisieme` : SF6 Open : rang 3, 50 points, joueur `mineur`, seul à ce rang.
  - `test_une_egalite_parfaite` : les 4e à 8e du Grand Open (30 points, meilleur résultat 30) ont le même rang ; le rang suivant saute de cinq.
  - `test_chaque_total_est_refait` : pour **chaque** ligne du dernier relevé, recalcul écrit dans le test, sans importer
    `classements.calcul` : tournois terminés officiels ou homologués du jeu et de la catégorie, finis entre `J − 12 mois`
    et `J`, au moins huit participants ; `matchs.lecture.classement` → `place_de` → barème (100, 70, 50, 30, 15, 5 ;
    seuils 1, 2, 3, 4, 9, 17) ; homologué : moitié arrondie au supérieur ; six meilleurs. Égal à `points`, et `tournois`
    cohérent.
  - `test_l_evolution` : au moins une ligne `nouveau` et une évolution non nulle dans TK8 ; aucune ligne de Monthly #8
    dans `retenus`.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/classements apps/api/apps/jeux"` ; cocher ; commit
  `feat(classements): enregistre deux relevés de démonstration`.

---

### Tâche 4 : les sept circuits

**Fichiers :** créer `circuits/demo.py`, `circuits/tests/test_demo.py` (données longues dans `circuits/demo_donnees.py`).

`def charger(jour: date | None = None) -> None` : appelle `matchs.demo.charger(jour)` ; un slug déjà présent n'est pas
réécrit ; crée, pose les étapes, publie. Aucun import de `classements`. Saisons : `str(J.year)`, `str(J.year − 1)`,
`f"{J.year}–{(J.year + 1) % 100:02d}"`. Barème des circuits (maquette) :
`[[1,120],[2,90],[3,70],[4,55],[5,40],[7,30],[9,15],[17,0]]`.

| Slug · type · jeu | Étapes (ordre) | Statut attendu |
|---|---|---|
| `circuit-national-tekken-8-2026` · circuit · TK8 · officiel, code `tk26`, 5 meilleures, Annexe 1 | `open-national-tekken-8-etape-1` à `etape-4`, puis annoncées : Porto-Novo (mois de J+63), Cotonou (mois de J+78, **coefficient 2**) | en direct ; 2 / 6 |
| `ligue-du-littoral-ea-fc` · ligue · FC27 | `ligue-ea-fc-27-saison-2026` seule | terminé ; 10 / 10 journées |
| `championnat-national-mlbb` · championnat · MLBB · saison à cheval | `championnat-national-mlbb-saison-1`, puis 8 annoncées | à venir ; 0 / 9 |
| `circuit-fgc-benin-sf6` · circuit · SF6 | grand open, weekly, `porto-novo-showdown-ii`, `fgc-benin-finale` | en cours ; 2 / 4 |
| `coupe-des-collines-efootball` · coupe · eFB | `open-de-ouidah` (**annulé**), `efootball-coupe-des-collines-j2`, 2 annoncées | à venir ; 0 / 3 |
| `clash-royale-tour-benin` · circuit · CR | `clash-royale-abomey-open`, 3 annoncées | à venir ; 0 / 4 |
| `circuit-national-tekken-2025` · circuit · TK8 · saison précédente | `tekken-8-open-des-treize`, `championnat-national-tekken-2025-finale` | terminé ; 2 / 2 |

Villes et noms FR et EN. Les villes annoncées suivent l'ordre chronologique. Le tableau de la maquette (6 / 10 journées,
148 participants) n'est **pas** reproduit : les nombres viennent du calcul.

- [ ] **Étape 1** : tests :
  - `test_les_sept_circuits` : slugs, types, saisons, tous publiés, progressions et unités du tableau.
  - `test_le_cumul_tekken` : après l'Étape 2 seulement deux étapes comptent ; Kpakpato `[90, 120, …]`, Zangbéto
    `[120, 90, …]`, total 210, **rang 1 partagé**, le suivant au rang 3 ; `points[2:]` tous `None`.
  - `test_la_finale_et_les_etapes_annoncees` : coefficient 2 sur la dernière ; deux étapes sans `epreuve`, avec ville et
    mois ; lien `c/tk26`.
  - `test_la_ligue_en_un_tournoi` et `test_l_etape_annulee` (hors progression et cumul).
  - `test_un_tournoi_dans_un_seul_circuit` ; relance sans écriture.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/circuits` ; cocher ; commit
  `feat(circuits): charge les sept circuits de démonstration`.

---

### Tâche 5 : effets sur les tests existants

Comptes qui changent : **teams 19 → 21**, **tournois 33 → 37** (terminés + 4). Joueurs (115), lieux (13), communautés,
annonces de l'accueil et page de Tekken 8 : inchangés.

| Fichier | Changement |
|---|---|
| `accueil/tests/test_demo.py` | `(joueurs, teams)` : `(115, 19)` → `(115, 21)` |
| `jeux/tests/test_demo.py` | passés de SF6 + 3, de MLBB + 1, là où ils sont écrits |
| `accueil.spec.ts` | **certain** : `toEqual([115, 19])` → `[115, 21]` et le `toHaveText` des teams |
| `federation.spec.ts` | **certain** : idem |
| `teams`, `team` `.spec.ts` | à lancer : nombre de teams et contenu de la dernière page (deux pages, inchangé) |
| `tournois`, `calendrier` `.spec.ts` | à lancer : total des terminés, mois de septembre et d'octobre plus remplis |
| `resultats.spec.ts`, `parcours-4a`, `parcours-4b` `.spec.ts` | à lancer : le weekly (J − 3) devient le premier jour des résultats |

Les fichiers « à lancer » ne sont modifiés que s'ils échouent, et pour le seul attendu ; de préférence lu dans l'API.

- [ ] **Étape 1** : `make test-cible T=apps/api` ; adapter chaque échec dans les fichiers du lot (l'échec est le test vu en
  échec) ; un échec hors du lot se signale.
- [ ] **Étape 2** : `make agent-up LOT=3-demonstration PROFIL=complet BASE=feature/circuits-classements`, jeton e2e,
  `make e2e-fixtures`, `make e2e ARGS="…"` sur les neuf fichiers e2e du lot ; puis, lus seulement :
  `tests/{jeu,jeux,joueur,joueurs,selection,selections,lieu,communaute,partage,liens,qr}.spec.ts`.
- [ ] **Étape 3** : tout vert ; cocher ; commit `test(web): adapte les parcours à la démonstration des classements`.

---

### Tâche 6 : vérification du lot

**Fichiers :** aucun nouveau.

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T=apps/api` ; durée totale comparée à celle de la base de la mission.
- [ ] `make coverage-diff BASE=feature/circuits-classements` : 100 % du code modifié (pas en même temps que `test-cible`).
- [ ] `make check-generated` et `make migrations-check` (sans changement attendu).
- [ ] **Durée de chargement** : sur la pile du lot, chronométrer `make demo` **avant la tâche 1** (référence), puis deux
  fois ici. Attendu : au plus 15 s de plus que la référence et 75 s en tout ; le second pas plus long que le premier.
  Au-delà : mesurer par module ; si un service des lots 1 ou 2 en est la cause, le signaler avec le compte de requêtes,
  sans le contourner.
- [ ] e2e de la tâche 5 verts ; `make poids` vert, plafonds et `POIDS_DELAI` inchangés.
- [ ] Contrôle visuel à 375, 768, 1024, 1440 et 1920 px, FR et EN : `/tournois`, `/resultats`, `/teams`,
  `/jeux/street-fighter-6`, l'accueil. (`/classements` et `/circuits` arrivent aux lots 10 et 11.)
- [ ] Périmètre : `make devteam-perimetre LOT=3-demonstration PLAN=docs/superpowers/plans/circuits-classements/3-demonstration.md BASE=origin/feature/circuits-classements` ;
  attendu : « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes, résultats, durées de `make demo`,
  points à signaler.
