# Démonstration des brackets et des matchs — Plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche, tests d'abord.

**Objectif** : les données du § 12 : tournois tirés, joués et classés, un match en direct, les six confrontations
Kpakpato – Zangbéto de la maquette ; relançable et assez rapide pour les tests et `make poids`.

**Architecture** : `tournois/demo.py` et `inscriptions/demo.py` (4a) gagnent trois tournois terminés ; un module
`matchs/demo.py`, découvert par `donnees_demo`, configure, tire et saisit **par les services** du lot 2. Aucune écriture
directe.

**Spec** : `docs/superpowers/specs/2026-12-28-4b-brackets-matchs.md` (§ 5, 6, 12, 13 et § 16 « Organisation du travail » ;
elle fait autorité). Plan de la mission `brackets-matchs`, lot `3-demonstration` sur 16. Plan amont à lire :
`docs/superpowers/plans/tournois/3-demonstration.md`.

## Exécution

- **Mission** : `brackets-matchs` · **Issue** : à compléter au lancement
- **Branche** : `feature/brackets-matchs-3-demonstration` · **Base** : `feature/brackets-matchs` · **Profil** : complet
- **Dépendances** (à fusionner avant) : `2-modeles-services`, `11-textes-legaux`.
- `make` se lance dans le worktree du lot.
- Un commit d'une ligne par tâche sur la branche du lot (Conventional Commits en français, sans numéro d'issue, trailer ni
  mention d'IA). Jamais sur `develop`, `main` ou `feature/brackets-matchs`, ni `--force`, ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Trois tournois terminés et leurs inscrits · `feature/brackets-matchs-3-demonstration`
- [ ] **Tâche 2** Chargeur des matchs et Étape 2 complète
- [ ] **Tâche 3** Phases finales passées et confrontations
- [ ] **Tâche 4** Championnat, teams, mineur sur un podium
- [ ] **Tâche 5** Étape 3 en direct et relance
- [ ] **Tâche 6** Effets sur les tests existants
- [ ] **Tâche 7** Vérification du lot

> Reprise : (vide)

Cocher une case **seulement après tests verts**. Interruption : noter ici `> Reprise :` l'étape, les fichiers et la suite.

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Ce lot attend aussi le 11 : `parcours-4a.spec.ts` est repris après sa fusion ; aucun numéro de version légale n'y est écrit.
- Le tableau de 128 est celui de l'Étape 3, en double élimination seule, **avec son code `b`** ; « Poules → Double élim. » n'est qu'un exemple de maquette.
- Les numéros de match viennent du service : aucune attente n'écrit « M28 ».
- Plus de vingt lignes terminées dans le fil des résultats, pour la pagination de bout en bout.

## Fichiers du lot (exclusifs)

- `apps/api/apps/matchs/demo*.py`
- `apps/api/apps/tournois/demo*.py`
- `apps/api/apps/inscriptions/demo*.py`
- `apps/api/apps/joueurs/demo*.py`
- `apps/api/apps/teams/demo*.py`
- `apps/api/apps/matchs/tests/test_demo*.py`
- `apps/api/apps/tournois/tests/test_demo*.py`
- `apps/api/apps/inscriptions/tests/test_demo*.py`
- `apps/api/apps/joueurs/tests/test_demo*.py`
- `apps/api/apps/teams/tests/test_demo*.py`
- `apps/api/apps/accueil/tests/test_demo.py`
- `apps/api/apps/lieux/tests/test_demo.py`
- `apps/api/apps/communautes/tests/test_demo.py`
- `apps/api/apps/jeux/tests/test_demo.py`
- `apps/api/apps/chiffres/tests/test_chargement.py`
- `apps/web/e2e/tests/accueil.spec.ts`
- `apps/web/e2e/tests/jeu.spec.ts`
- `apps/web/e2e/tests/joueurs.spec.ts`
- `apps/web/e2e/tests/joueur.spec.ts`
- `apps/web/e2e/tests/teams.spec.ts`
- `apps/web/e2e/tests/team.spec.ts`
- `apps/web/e2e/tests/lieu.spec.ts`
- `apps/web/e2e/tests/communaute.spec.ts`
- `apps/web/e2e/tests/tournois.spec.ts`
- `apps/web/e2e/tests/tournoi.spec.ts`
- `apps/web/e2e/tests/calendrier.spec.ts`
- `apps/web/e2e/tests/parcours-4a.spec.ts`
- `docs/superpowers/plans/brackets-matchs/3-demonstration.md` (ce plan : Avancement)

Règle commune des composants : sans objet.

## Fichiers en lecture seule

Tout le reste, dont les modèles, services, `lecture` et `moteur` des apps, `apps/web/src/**` et `scripts/**`. Besoin d'y
toucher → **s'arrêter et le signaler dans l'issue**.

## À vérifier au lancement

Avant la tâche 1. Un écart se signale, il ne se contourne pas.

- `matchs.services.configurer(epreuve, phases) -> list[Phase]` ; champs de `DonneesPhase` (supposés ceux de `Reglage` :
  `format`, `manches`, `manches_finale`, `petite_finale`, `poules`, `qualifies`, `aller_retour`).
- `tirer(epreuve, *, graine)` : mêmes tableaux pour la même graine ; statuts du tournoi qu'il admet.
- La phase suivante se tire seule quand la précédente finit (sinon : quel service la déclenche).
- `planifier(match, *, horaire, poste)` : permis sur un match terminé, ou seulement avant (le chargeur planifie avant).
- `mettre_en_direct(match)` : pose `Tournoi.en_direct`.
- `saisir(match, DonneesScore, *, version, effacer_suites, motif)` ; `DonneesScore(a, b, forfait, manches)` et
  `DonneesManche(score_a, score_b, personnage_a, personnage_b)` ; valeurs de `a`, `b` attendues pour un forfait ;
  correction après la fin : `motif` pose `corrige_le`.
- `disqualifier(inscription)` en élimination double.
- Le verrou de base sur « terminé » accepte un match annulé ou exempté ; `termine → en-cours` reste permis.
- `manches_finale` s'applique-t-il à la finale des gagnants, ou à la seule (grande) finale.
- `tournois.demo` peut être rejouée sur une épreuve tirée (`enregistrer_tournoi` sans changement d'épreuve).
- `tournois.demo.charger(jour)`, `inscriptions.demo.charger(jour)`, `inscriptions.services.placer(inscription, rang)`.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM ; aucune horloge simulée : `jour` est un
  paramètre. Jamais modifier le code de production pour un test (le signaler). 100 % du code modifié couvert. Ni `retry`
  ni attente fixe. Commandes par `make` (et `git`).
- `mypy` strict, `ruff` avec les règles `S`, `pytest` avec `filterwarnings = error`.
- Écritures par les **services** seulement : aucun `save`, `create`, `update` sur les modèles. Aucune migration, route ni
  dépendance.
- Dépôt public : participants fictifs, aucune capture ni photo nouvelle.
- Dates toutes relatives à `jour` (`J`) ; les écarts reproduisent les maquettes pour `J` = 10 octobre 2026. Horaires en
  `Africa/Porto-Novo`.

## Points de revue

1. **Mineurs** : un non-affichable 2e d'un championnat ; aucun nom ajouté à un mineur, aucune capture.
2. **Résultats** : Kpakpato 3 – 2 Zangbéto, manches dans le bon camp ; six confrontations, 4 – 2.
3. **Relance** : une épreuve tirée n'est ni reconfigurée, ni rejouée, ni rouverte ; aucune écriture.
4. **Déterminisme** : graine fixe, ordre de force explicite ; aucun départage par le sort.
5. **Durée** : `donnees_demo` sert à de nombreux tests et à `make poids` (API prête en 180 s, migrations comprises).
6. Aucun test existant affaibli : un nombre change, l'assertion reste exacte.

Critères du § 13 préparés (preuves aux lots 4, 5, 12 à 14) : nul, forfait, disqualification, correction, camp non
affichable au podium, tableau de 128, direct, confrontations.

---

### Tâche 1 : trois tournois terminés et leurs inscrits

**Fichiers :** modifier `tournois/demo.py`, `inscriptions/demo.py` ; tests `tournois/tests/test_demo.py`,
`inscriptions/tests/test_demo.py`, `chiffres/tests/test_chargement.py`.

| Slug | Jeu | Dates | Inscrits | Lieu |
|---|---|---|---|---|
| `tekken-8-open-des-treize` | TK8 | J−330 | 13 | Cotonou (texte) |
| `championnat-national-tekken-2025-finale` | TK8 | J−300 | 8 | Cotonou (texte) |
| `ligue-ea-fc-27-saison-2026` | FC27 | J−40 à J−4 | 6 | en ligne |

Terminés, sans image, lieu rattaché ni communauté.

- Open des Treize, noms de la maquette 5a : Kpakpato, Zangbéto, Ayaba, Mawuena, Sèna, Hadoken229, Agossou, Tchokpon,
  Kéké, Dah_Fist, Gbèto, Lokossa, Yémalin (les deux derniers remplacent « Lokossa_K » et « Vignon », absents).
- Championnat 2025 : Kpakpato, Zangbéto et six joueurs Tekken adultes. Ligue EA FC : Codjo, Dossou_FC, Maxi10, Tchokpon,
  Akpovi, Kéké.
- Étape 2, Étape 1, Monthly #8, Coupe de l'Ouémé : leurs effectifs (64, 32, 16, 16) restent ; la liste des inscrits
  **commence** par Kpakpato, Zangbéto, Ayaba, Mawuena, Sèna, Hadoken229, Agossou, Tchokpon. La démonstration ne complète
  une épreuve que jusqu'à son effectif prévu (une base déjà chargée ne provoque pas de refus « complet »).

- [ ] **Étape 1** : tests, vus en échec (`charger(date(2026, 10, 10))`) :
  - 33 tournois, `termine` passe de 5 à 8, les autres statuts inchangés ; `chiffres` : `30` → `33`.
  - Le test A3 de la 4a : les deux seuls Tekken 8 terminés ajoutés sont ceux ci-dessus ; « rien en cours ni à venir
    ajouté » inchangé.
  - `test_les_nouveaux_inscrits` : 13, 8, 6 ; les huit noms présents dans les quatre épreuves passées.
  - Les autres tests de la 4a (112 à l'Étape 3, relance) restent sans changement.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/tournois apps/api/apps/inscriptions apps/api/apps/chiffres"` ;
  cocher ; commit `feat(tournois): ajoute les tournois passés des brackets`.

---

### Tâche 2 : chargeur des matchs et Étape 2 complète

**Fichiers :** créer `matchs/demo.py`, `matchs/demo_scenarios.py` (données : phases, têtes, surprises, manches),
`matchs/tests/test_demo.py`.

**Interfaces :**

```python
# matchs/demo.py
def charger(jour: date | None = None) -> None: ...   # appelle inscriptions.demo.charger(jour) ; saute toute épreuve qui a des phases
# matchs/demo_scenarios.py
class Scenario(NamedTuple):
    slug: str; jeu: str; phases: tuple[DonneesPhase, ...]; graine: int
    tetes: tuple[str, ...]                              # pseudos ou tags, têtes de série 1, 2, …
    surprises: tuple[Surprise, ...] = ()                # (tableau, gagnant, perdant) ; gagnant "" : quel que soit l'adversaire
```

Déroulé d'une épreuve terminée : `placer` les têtes (libérer d'abord les numéros pris) → `changer_statut(en-cours)` →
`configurer` → `tirer(graine=)` → tant qu'un match est à jouer avec ses deux camps : le lire (`select_related` des camps),
`planifier` s'il le faut, `saisir` avec sa `version` → `changer_statut(termine)`.

Vainqueur : la surprise si elle s'applique, sinon la plus petite tête de série, sinon l'inscription la plus ancienne
(`pk`). Score : le nombre requis par `match.manches` contre `min(1, requis − 1)`, sauf valeur écrite.

**Étape 2** : une phase `double`, BO3, `manches_finale=5` ; têtes : Kpakpato, Ayaba, Zangbéto, Mawuena, Sèna,
Hadoken229, Agossou, Tchokpon ; surprise `("perdants", "Zangbéto", "Ayaba")`. Résultats écrits :

- finale des gagnants Kpakpato – Ayaba 3–1 (2–1 si elle est en BO3) ; Kpakpato – Mawuena 2–0 ;
- grande finale **Kpakpato 3 – 2 Zangbéto**, à `fin` 18 h 30, poste « Poste 1 · scène », manches (score Kpakpato – Zangbéto,
  personnages) : 3–1 Jin/Kazuya ; 2–3 Jin/Kazuya ; 3–2 Jin/Reina ; 1–3 Bryan/Reina ; 3–0 Jin/Kazuya. Les camps sont
  retournés si Kpakpato est `b` ;
- un forfait au premier tour entre deux joueurs sans tête de série ;
- horaires : toutes les rencontres reçoivent `debut` ou `fin` à une heure croissante par tour.

- [ ] **Étape 1** : tests (chargement partagé par module via `django_db_blocker` dans une transaction annulée à la fin,
  pour ne charger qu'une fois) :
  - `test_l_etape_2_est_terminee` : statut `termine`, aucun match `a-venir` ni `en-direct`, `classement` : 64 places,
    1 Kpakpato, 2 Zangbéto, 3 Ayaba.
  - `test_la_grande_finale` : score 3–2 côté Kpakpato, cinq `Manche` avec scores et personnages ci-dessus ; second match
    conditionnel `annule`.
  - `test_il_y_a_un_forfait` : exactement un dans l'épreuve, sans manche.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/matchs/tests/test_demo.py` ; noter la durée du chargement ; cocher ;
  commit `feat(matchs): charge l'étape 2 complète de démonstration`.

---

### Tâche 3 : phases finales passées et confrontations

**Fichiers :** modifier `matchs/demo_scenarios.py`, `matchs/demo.py` ; test `matchs/tests/test_demo.py`.

| Tournoi | Phases | Têtes (1, 2…) | Surprises | Particularité |
|---|---|---|---|---|
| Étape 1 (32) | `double` BO3, finale BO5 | Zangbéto, Kpakpato, Ayaba, Sèna, Mawuena, Hadoken229, Agossou, Tchokpon | `("gagnants","Ayaba","Kpakpato")` | grande finale Zangbéto 3–2 ; **disqualification** |
| Monthly #8 (16) | `poules` 4 × 4, 2 qualifiés, BO3, puis `simple` | Kpakpato, Zangbéto | | finale Kpakpato 2–0 Zangbéto |
| Coupe de l'Ouémé (16) | `simple` BO3, petite finale | Kpakpato, Mawuena, Ayaba, Zangbéto | `("gagnants","Zangbéto","Kpakpato")`, `("petite-finale","","Kpakpato")` | demi 2–1 ; **résultat corrigé** |
| Championnat 2025 (8) | `simple` BO3, petite finale | Kpakpato en 1, Zangbéto en 8 | `("gagnants","","Kpakpato")` avec `tour_min=2` (demi) | quart 2–1 ; Kpakpato 3e |
| Open des Treize (13) | `double` BO3, finale BO5 | les 13 dans l'ordre de la tâche 1 | `("perdants","Ayaba","Zangbéto")` | byes ; M1 à M30 comme la maquette |

`Surprise(tableau, gagnant, perdant, tour_min=0)` : la surprise ne vaut qu'à partir de ce tour.

- **Disqualification** (Étape 1) : après le premier tour, `disqualifier` une inscription sans tête de série encore en
  course ; ses matchs suivants sortent en forfait.
- **Correction** (Ouémé) : après `termine`, `saisir` la **finale** (aucun match ne dépend d'elle), même vainqueur, autre
  score, `motif="Score mal reporté"`.
- Confrontations : un horaire sur chacune des six, datées par leur tournoi. Kpakpato gagne à l'Étape 2, au Monthly #8, au
  Championnat 2025 et à l'Open des Treize (finale des gagnants) ; Zangbéto à l'Étape 1 et à la Coupe de l'Ouémé. Aucune
  autre rencontre entre eux.

- [ ] **Étape 1** : tests :
  - `test_les_confrontations_de_la_maquette` : sur `lecture.joues()`, les matchs qui opposent Kpakpato à Zangbéto sont
    **6**, victoires (4, 2) ; les cinq plus récents valent, du plus récent au plus ancien, 3–2, 2–3, 2–0, 1–2, 2–1 ;
    le sixième est celui de l'Open des Treize.
  - `test_les_places_de_kpakpato` : 1 (Étape 2), 2 (Étape 1), 1 (Monthly #8), 4 (Ouémé), 3 (Championnat 2025).
  - `test_le_tableau_a_treize` : numéros 1 à 30 (31 avec le conditionnel : suivre le lot 2), matchs `exempte` présents,
    têtes 1 à 13.
  - `test_la_disqualification` et `test_le_resultat_corrige` (`Tournoi.corrige_le` non nul pour l'Ouémé seulement).
  - `test_la_petite_finale` : places 3 et 4 distinctes.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : même commande ; cocher ; commit `feat(matchs): joue les phases finales passées et les confrontations`.

---

### Tâche 4 : championnat, teams, mineur sur un podium

**Fichiers :** modifier `matchs/demo_scenarios.py`, `matchs/demo.py` ; test `matchs/tests/test_demo.py`.

- **Ligue EA FC** : `championnat`, aller-retour, **BO2** ; six participants, dix journées, 30 matchs. Ordre de force (les
  têtes) : Codjo, Dossou_FC, Maxi10, Tchokpon, Akpovi, Kéké : victoires 2–0, sauf **un nul 1–1** Maxi10 – Tchokpon à
  l'aller. Points attendus 30, 24, 16, 13, 6, 0 : aucun départage par le sort. Journée `n` (1 à 10) : horaire `J − 40 + 4(n − 1)`
  à 19 h 00. `Dossou_FC`, mineur sans accord, est **2e**.
- **Ligue du Littoral J6** (teams, 4a) : `championnat` aller simple, BO3 ; têtes CTN, OUI, ABM ; 3 matchs. **ABM (Abomey Royals)
  n'y est pas montrée** (un seul joueur affichable pour deux titulaires) : c'est la team non montrée de la mission, 3e. Ne pas y
  ajouter de joueur.

- [ ] **Étape 1** : tests :
  - `test_le_championnat` : `journee` de 1 à 10, 30 matchs, au moins un nul, classement 1 à 6 sans place partagée.
  - `test_un_mineur_est_sur_le_podium` : la place 2 est Dossou_FC, `mineur`, hors de `Joueur.objects.affichables()`.
  - `test_le_tournoi_de_teams` : trois matchs entre teams, classement CTN, OUI, ABM ; `teams_montrees` garde CTN et OUI, pas ABM.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : même commande ; cocher ; commit `feat(matchs): joue le championnat et le tournoi par teams`.

---

### Tâche 5 : Étape 3 en direct et relance

**Fichiers :** modifier `matchs/demo_scenarios.py`, `matchs/demo.py` ; test `matchs/tests/test_demo.py`.

Étape 3 (112 inscrits, têtes 1 à 8 posées par la 4a) : **une seule phase `double`**, BO3, `manches_finale=5` : tableau de
**128** places, la mesure de poids du lot 12 (`/tournois/open-national-tekken-8-etape-3/bracket`). Le statut reste
`en-cours`. Jouer les 48 matchs du premier tour (horaire `J` 10 h 00, puis toutes les 15 minutes, postes 1 à 24), planifier
le tour suivant, puis `mettre_en_direct` un match du tour 2 aux deux camps **affichables**, celui de Kpakpato s'il en a un,
sinon le plus petit numéro.

- [ ] **Étape 1** : tests :
  - `test_l_etape_3_est_en_direct` : `Tournoi.en_direct`, un seul match `en-direct` dans toute la base, ses deux camps
    affichables ; au moins 250 matchs ; aucun classement (`lecture.classement` : `[]`).
  - `test_la_relance` : second `charger(REFERENCE)` puis `charger(REFERENCE + timedelta(days=3))` : mêmes clés de phases,
    matchs, manches et classements, mêmes `version` ; aucun `INSERT`, `UPDATE`, `DELETE` sur les tables de `matchs`
    (`CaptureQueriesContext`).
  - `test_donnees_demo_deux_fois` : `call_command("donnees_demo")` deux fois.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/matchs apps/api/apps/noyau/tests/test_demo.py"` ; puis `make demo`
  sur la pile du lot, deux fois, chronométrées. **Cible : 60 s au plus au premier chargement.** Au-delà : mesurer par
  épreuve, réduire d'abord le premier tour de l'Étape 3 à 16 matchs joués ; si un service du lot 2 est la cause (requêtes
  qui croissent avec le nombre de matchs), le signaler avec le compte, ne pas le modifier ni le contourner. Cocher ;
  commit `feat(matchs): met l'étape 3 en direct dans la démonstration`.

---

### Tâche 6 : effets sur les tests existants

**Fichiers :** `accueil`, `jeux`, `lieux`, `communautes` `tests/test_demo.py` ; les e2e du lot.

Le lot 4, parallèle, servira `en-direct` à la place de `en-cours` pour l'Étape 3. Les assertions de statut de ce lot
doivent donc être justes **avant et après** : elles lisent le statut dans l'API et comparent le libellé correspondant
(table FR/EN des deux statuts), jamais « En cours » écrit en dur ; le filtre « En cours » attend toujours l'Étape 3.

| Fichier | Attente |
|---|---|
| `accueil/tests/test_demo.py`, `communautes`, `lieux` | inchangés en principe (nouveaux tournois sans lieu ni communauté, aucun annoncé) |
| `jeux/tests/test_demo.py` | Tekken 8 : passés 4 → 6 ; EA FC : un passé de plus ; ne changer que les nombres qui échouent |
| `jeu.spec.ts` | `.p-jeu__passes` de Tekken 8 : 6 lignes (au plus 6 servies) |
| `joueur.spec.ts`, `team.spec.ts` | tournois joués de Kpakpato : deux de plus ; lancer, adapter les seuls nombres |
| `tournois`, `calendrier`, `tournoi`, `accueil` `.spec.ts` | statut de l'Étape 3 et annuaire « terminés » : lus dans l'API |
| `parcours-4a.spec.ts` | statut lu dans l'API ; aucun numéro de version légale écrit en dur (le lot 11 le porte) |
| `joueurs`, `teams`, `lieu`, `communaute` `.spec.ts` | attendus inchangés ; lancer |

- [ ] **Étape 1** : `make test-cible T=apps/api` ; adapter chaque échec dans les fichiers du lot (l'échec est le test vu en
  échec) ; un échec hors du lot se signale.
- [ ] **Étape 2** : avec le jeton e2e, `make e2e-fixtures`, puis `make e2e ARGS="…"` sur les douze `.spec.ts` du lot ;
  puis, lus seulement : `tests/{federation,jeux,lieux,communautes,habillage,parcours-3c,partage,liens,qr}.spec.ts`.
- [ ] **Étape 3** : tout vert ; cocher ; commit `test(web): adapte les parcours à la démonstration des matchs`.

---

### Tâche 7 : vérification du lot

**Fichiers :** aucun nouveau.

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T=apps/api` ; noter la durée totale, à comparer à celle de la base de la mission.
- [ ] `make coverage-diff BASE=feature/brackets-matchs` : 100 % du code modifié (pas en même temps que `test-cible`).
- [ ] `make check-generated` et `make migrations-check` (sans changement attendu).
- [ ] e2e de la tâche 6 verts ; `make demo` deux fois, durées notées.
- [ ] `make poids` vert, plafonds inchangés (l'API doit être prête avant 180 s ; `POIDS_DELAI` n'est pas relevé).
- [ ] Contrôle visuel à 375, 768, 1024, 1440 et 1920 px, FR et EN : `/tournois`, le calendrier, la fiche de l'Étape 3,
  `/jeux/tekken-8`, `/joueurs/kpakpato`.
- [ ] Périmètre : `make devteam-perimetre LOT=3-demonstration PLAN=docs/superpowers/plans/brackets-matchs/3-demonstration.md BASE=origin/feature/brackets-matchs` ;
  attendu : « Périmètre OK ».
- [ ] Rapport final : statut, tâches, commits, commandes, résultats, durées de `make demo`, points à signaler.
