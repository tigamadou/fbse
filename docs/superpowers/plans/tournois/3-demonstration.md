# Démonstration des tournois — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : les données du § 13 : assez de tournois pour deux pages d'annuaire et un calendrier d'octobre à décembre
2026, des joueurs et des teams fictifs en nombre, leurs inscriptions, le tout relançable et rapide.

**Architecture** : `tournois/demo.py` décrit les tournois ; `joueurs/demo_inscrits.py` et `teams/demo_inscrits.py`
ajoutent des joueurs et des teams chargés **seulement** par `inscriptions/demo.py` (découvert par `donnees_demo`), qui
inscrit tout le monde par les services. Les démonstrations existantes des joueurs et des teams ne changent pas.

**Stack** : Django 6.1, PostgreSQL 18, pytest ; Playwright.

**Spec** : `docs/superpowers/specs/2026-12-28-4a-tournois.md` (§ 5, 6, 13 et § 17 « Organisation du travail » ; elle fait
autorité). Plan de la mission `tournois`, lot `3-demonstration` sur 15.

## Exécution

- **Mission** : `tournois` · **Issue** : à compléter au lancement
- **Branche** : `feature/tournois-3-demonstration` · **Base** : `feature/tournois` · **Profil** : complet
- **Dépendances** : `2-inscriptions-modeles` fusionné (donc aussi `1-tournois-modeles`).
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne, Conventional
  Commits en français, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon, aucun commit
  sans demande explicite. Jamais de commit sur `develop`, `main` ou `feature/tournois`, jamais de `--force`, jamais de
  `--no-verify`.

## Avancement

Statut : ✅ terminé

- [x] **Tâche 1** Tournois existants complétés, date de référence · `feature/tournois-3-demonstration`
- [x] **Tâche 2** Tournois ajoutés : deux pages d'annuaire et le calendrier
- [x] **Tâche 3** Joueurs et teams fictifs en nombre
- [x] **Tâche 4** Inscriptions
- [x] **Tâche 5** Effets sur les tests de la démonstration complète et les tests navigateur
- [x] **Tâche 6** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours
de tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la prochaine
étape.

## Fichiers du lot (exclusifs)

- `apps/api/apps/tournois/demo*.py`
- `apps/api/apps/inscriptions/demo*.py`
- `apps/api/apps/joueurs/demo*.py`
- `apps/api/apps/teams/demo*.py`
- `apps/api/apps/tournois/tests/test_demo*.py`
- `apps/api/apps/inscriptions/tests/test_demo*.py`
- `apps/api/apps/joueurs/tests/test_demo*.py`
- `apps/api/apps/teams/tests/test_demo*.py`
- `apps/api/apps/accueil/tests/test_demo.py`
- `apps/api/apps/lieux/tests/test_demo.py`
- `apps/api/apps/communautes/tests/test_demo.py`
- `apps/web/e2e/tests/accueil.spec.ts`
- `apps/web/e2e/tests/jeux.spec.ts`
- `apps/web/e2e/tests/jeu.spec.ts`
- `apps/web/e2e/tests/joueurs.spec.ts`
- `apps/web/e2e/tests/joueur.spec.ts`
- `apps/web/e2e/tests/teams.spec.ts`
- `apps/web/e2e/tests/team.spec.ts`
- `apps/web/e2e/tests/lieux.spec.ts`
- `apps/web/e2e/tests/lieu.spec.ts`
- `apps/web/e2e/tests/communautes.spec.ts`
- `apps/web/e2e/tests/communaute.spec.ts`
- `apps/web/e2e/tests/federation.spec.ts`
- `apps/web/poids/joueurs.json`
- `apps/web/poids/teams.json`
- `apps/api/apps/chiffres/tests/test_chargement.py`
- `docs/superpowers/plans/tournois/3-demonstration.md` (ce plan : Avancement)

Règle commune de la mission : tout nouveau composant du lot apporterait son dossier, sa démonstration, son test et sa
fiche ; **ce lot n'en crée aucun**.

## Fichiers en lecture seule

- `apps/api/apps/tournois/{models,services,lecture}.py`, `apps/api/apps/inscriptions/{models,services,nombres,lecture}.py`
- `apps/api/apps/{joueurs,teams}/{models,services,lecture}.py`, `apps/api/apps/noyau/**`
- `apps/api/apps/{lieux,communautes,jeux,textes,images,associations,actualites,selections,liens}/demo*.py`
- `apps/api/apps/jeux/lecture.py`, `apps/api/apps/accueil/services.py`
- `apps/api/apps/jeux/tests/test_demo.py` (**doit rester vert sans changement**),
  `apps/api/apps/chiffres/tests/test_chargement.py` (voir A1)
- `apps/web/src/**`, `scripts/**`, `make/**`, `design/**`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue** (jamais de modification de ces fichiers depuis ce lot).

## Arbitrages

- **A1, accordé** : `apps/api/apps/chiffres/tests/test_chargement.py` attend **13** tournois après
  `donnees_demo` ; il en faut 30. Il n'est pas dans les globs du lot (le § 17 le donne au lot 6, qui vient après).
  Il est ajouté aux fichiers de ce lot, pour ce seul nombre (`13` → `30`).
- **A2, dates** : la démonstration reste datée par rapport au jour du chargement. `J` = date de référence ; les écarts
  sont ceux des maquettes pour `J` = **10 octobre 2026** (jour de l'Étape 3). Tous les tournois tiennent dans
  `[J − 63, J + 82]` : chargée au 10 octobre, la démonstration couvre octobre, novembre et décembre 2026. Les tests
  fixent `J` par `charger(jour)` ; `donnees_demo` appelle `charger()` (aujourd'hui). Rien d'autre à fixer.
- **A3, ne rien changer ailleurs** (tests hors des globs, accueil et page de Tekken 8 inchangés) : aucun tournoi ajouté
  n'est en cours ; aucun tournoi ajouté **à venir** ne commence avant `J + 36` ; aucun tournoi **Tekken 8** ajouté n'est
  terminé, et aucun ne commence avant `J + 50`.
- **A4** les joueurs et teams ajoutés ne sont chargés que par `inscriptions/demo.py` : `joueurs.demo.charger()` (41) et
  `teams.demo.charger()` (13) gardent leurs comptes. Après `donnees_demo` : 115 joueurs affichables, 19 teams
  (l'annuaire des teams reste à **deux** pages de 12 : jamais plus de 24).

## Arbitrages de la relecture croisée

Rendus le 2026-12-28 ; ils l'emportent sur le reste du plan.

- `apps/api/apps/chiffres/tests/test_chargement.py` est à ce lot, pour le seul nombre de tournois (A1 accordé).
- Dans l'Étape 3, les joueurs affichables **qui ont une photo** prennent les têtes de série et les premiers rangs : la première page de 48 est celle que `make poids` mesure.
- Les inscriptions d'un tournoi se font avant une relance qui changerait `titulaires` : le lot 2 le refuse ensuite.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM ; aucune horloge simulée : `jour` est un
  paramètre. Ne jamais modifier le code de production (modèles, services) pour faire passer un test (le signaler).
  100 % du code modifié couvert. Ni `retry` ni attente fixe. Commandes par `make` (et `git`).
- `mypy` strict, `ruff` avec les règles `S`, `pytest` avec `filterwarnings = error`.
- Écritures par les **services** seulement. Aucune migration, aucune route, aucune dépendance.
- Dépôt public : tout participant est fictif ; aucun nom de personnalité, de sportif ou de joueur connu ; aucune vraie
  adresse, aucun numéro. Les joueurs ajoutés (tous majeurs) reçoivent les photos de démonstration `photo_demo(1..5)` à tour de
  rôle, sans image nouvelle (issue #440 : remplace « aucune photo pour les joueurs ajoutés »).
  Une relance laisse le tirage de l’Étape 3 tel quel, même si une photo a été ajoutée depuis.

## Ce que les lots amont livrent

**Avant la tâche 1**, lire les modèles, services et démonstrations réellement fusionnés. `tournois/demo.py` aura été porté
par le lot 1 sur le nouveau modèle (lieu vide si rattaché, lien `t` `otk3` de l'Étape 3, façon de changer les statuts) :
repartir de lui.

- Lot 1 : `enregistrer_tournoi(DonneesTournoi, tournoi=None)` (épreuves, étapes, lien `t`), `changer_statut`,
  `supprimer_brouillon` ; `TournoiJeu` : `participants`, `titulaires`, `remplacants`, `places`.
- Lot 2 : `inscrire(epreuve, joueur|team, titulaires, remplacants, origine, tete_de_serie)`, `retirer`, `pointer` ;
  `nombres.inscrits_par_epreuve` ; `lecture.participants(epreuve, page)`.

**Hypothèses à vérifier** (sinon s'arrêter et le signaler, ne pas contourner) : `inscrire` avec l'origine
`federation` accepte un tournoi en cours ou terminé et une clôture passée ; les statuts se posent sur des dates passées ;
relancer `changer_statut` vers le statut déjà en place s'évite dans la démonstration.

## Points de revue

1. **Mineurs** : les 3 non affichés de l'Étape 3 et tous les inscrits de la coupe Jeunes sont absents de `participants()`
   et comptés ; aucun nom sur un joueur marqué mineur.
2. **Places** : jamais plus d'inscrits que de places ; le tournoi complet l'est exactement ; une retirée n'est pas comptée.
3. **Relance** : mêmes clés, aucun doublon, aucune erreur, même un autre jour (dates déplacées, inscriptions gardées).
4. **Données réelles** : relire les 80 joueurs et les 6 teams un à un.
5. **Durée** : `donnees_demo` est appelée par de nombreux tests et par `make poids` (API attendue 180 s au plus).
6. Aucun test existant affaibli : un nombre change, l'assertion reste exacte.

Pour toute UI : un test de bout en bout **et** un contrôle visuel à 375, 768, 1024, 1440 et 1920 px.

Critères du § 14 préparés (les preuves viennent des lots 4 à 15) : filtres, tris et deux pages de l'annuaire ; calendrier
d'octobre à décembre et tournoi de plusieurs semaines ; participant non affichable compté ; team et tournoi Jeunes ;
brouillon et annulé ; page de 48 participants pour `make poids`.

---

### Tâche 1 : tournois existants complétés, date de référence

**Fichiers :**
- Modifier : `apps/api/apps/tournois/demo.py` (textes longs dans `demo_textes.py` [nouveau] si le fichier dépasse ~300
  lignes)
- Test : `apps/api/apps/tournois/tests/test_demo.py`

**Interfaces :**
- Produit : `def charger(jour: date | None = None) -> None` (`None` : `timezone.localdate()`).

Contenu des 13 existants (slugs, noms, écarts, statuts et rattachements inchangés) :

- **Étape 3**, d'après `design/source/Tournoi.dc.html`, FR et EN : heure 10 h 00 ; 128 places, joueurs ; clôture `J − 1`
  à 23 h 59 (heure du Bénin) ; âge 13 ; participation 0 ; présentation (sans la promesse de points datée d'une saison si
  elle dépasse 1 000 caractères) ; déroulé (les étapes de la maquette, six au plus) ; les quatre points de règlement
  **et** le document « Annexe 1 — Tekken 8 » (`textes.demo.charger()` puis recherche par titre) ; accueil « 9 h 00 –
  9 h 45 », matériel « 24 postes PS5 fournis », spectateurs « Entrée libre et gratuite ».
- **MLBB Saison 1** : en ligne (aucun texte de lieu), teams de 5 titulaires et 1 remplaçant, 16 places, du `J + 22` au
  `J + 64`. C'est le tournoi de teams et de plusieurs semaines.
- **Nuit des Combattants** : SF6 et TK8, 32 places chacun.
- Places des autres : Coupe du Bénin 128, Monthly #10 48, Étape 2 64, eFootball Atlantique 64, Étape 4 et Parakou Cup
  128 avec `ouverture_inscriptions = J + 10`. Heures sur la plupart ; `departement` saisi pour un texte libre.

- [ ] **Étape 1** : adapter et ajouter les tests, les voir échouer (`REFERENCE = date(2026, 10, 10)`) :
  - `test_la_date_de_reference_date_tout` : `charger(REFERENCE)` → Étape 3 `debut == REFERENCE`, clôture le 9 octobre à
    23 h 59 en heure du Bénin ; `charger()` → `debut == timezone.localdate()`.
  - `test_l_etape_3_est_complete` : heure, 128 places, nombre d'étapes et de points, document rattaché, textes FR et EN
    non vides, lien `t` `otk3`.
  - `test_le_championnat_mlbb_est_en_ligne_et_par_teams` : en ligne, lieux vides, `(titulaires, remplacants, places) ==
    (5, 1, 16)`, `fin − debut == 42` jours.
  - Les tests existants (dates/statuts, lieux, communautés, détachement) gardent leurs assertions, avec `charger(REFERENCE)`
    et la comparaison à `REFERENCE`.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/tournois/tests/test_demo.py apps/api/apps/actualites/tests/test_demo.py"`
  vert ; cocher ; commit `feat(tournois): complète les tournois de démonstration d'après les maquettes`.

---

### Tâche 2 : tournois ajoutés, deux pages et le calendrier

**Fichiers :**
- Modifier : `apps/api/apps/tournois/demo.py`
- Test : `tournois/tests/test_demo.py`, `communautes/tests/test_demo.py` et `lieux/tests/test_demo.py` (les lancer ; ne
  les changer que s'ils échouent), `chiffres/tests/test_chargement.py` (A1 seulement)

**Interfaces :**
- Consomme : `lieux.demo`, `communautes.demo` (chargées par `tournois.demo`).

17 tournois ajoutés (30 en tout). « ouv. » = inscriptions ouvertes, sinon « à venir ». Communautaire sauf mention.

| Slug | Jeux | Début (fin) | Lieu | Particularité |
|---|---|---|---|---|
| `ligue-du-littoral-ea-fc-j6` | FC27 | J−14 | Cyber Akpakpa | **terminé**, homologué, teams 2 + 0, 16 places |
| `open-de-ouidah` | eFB | J+40 | Ouidah (texte) | **annulé**, phrase FR et EN |
| `clash-royale-abomey-open` | CR | J+38 | Espace Culturel | ouv., **complet** : 16 places |
| `efootball-coupe-des-collines-j2` | eFB | J+39 | Dassa-Zoumè (texte) | **sans image ni heure** |
| `coupe-jeunes-ea-fc` | FC27 | J+41 | Cotonou (texte) | ouv., **Jeunes**, 16 places |
| `porto-novo-showdown-ii` | SF6 | J+42 | Centre Songhaï | homologué, payant : 2 000 F CFA |
| `girls-level-up-open` | SF6 | J+43 | Cotonou (texte) | Féminin, communauté `girls-level-up` |
| `tournoi-des-veterans` | eFB | J+44 | Lokossa (texte) | Vétérans |
| `festival-gaming-d-abomey` | SF6, FC27, eFB | J+45 (J+46) | Abomey (texte) | **trois jeux**, officiel |
| `ligue-en-ligne-clash-royale` | CR | J+47 (J+75) | en ligne | communauté `clash-royale-benin` |
| `fgc-benin-finale` | SF6 | J+49 | Cotonou (texte) | communauté `fgc-benin` |
| `open-de-lokossa` | eFB | J+49 | Lokossa (texte) | |
| `mlbb-cup-porto-novo` | MLBB | J+49 | Porto-Novo (texte) | teams 5 + 1 |
| `open-de-natitingou` | CR | J+53 | Natitingou (texte) | |
| `nuit-du-versus` | TK8, SF6 | J+60 | Parakou (texte) | |
| `coupe-de-fin-d-annee-ea-fc` | FC27 | J+70 | Espace Jeunes | officiel |
| `grand-final-de-la-saison` | SF6 | J+80 (J+81) | Palais des Congrès | officiel |

Avec Monthly #10, `J+49` porte quatre tournois (case « + 1 » du calendrier). Aucun rattachement à `maison-des-jeunes`,
au lieu au nom long, ni à un lieu non publié (`lieu.spec.ts` les veut sans tournoi). Images : `photo_demo` en boucle sauf
mention. `COMMUNAUTES` et `LIEUX` complétés (le lieu rattaché laisse les textes vides).

- [ ] **Étape 1** : écrire les tests, les voir échouer (tous sur `charger(REFERENCE)`) :
  - nombre : 30 ; `Counter` des statuts `{en-cours 1, inscriptions-ouvertes 6, a-venir 16, termine 5, annule 1,
    brouillon 1}`.
  - `test_deux_pages_d_annuaire` : en cours + à venir ≥ 21 (23).
  - `test_le_calendrier_couvre_octobre_a_decembre_2026` : mois des débuts ⊇ `{10, 11, 12}`, toute `fin` ≤ 31/12/2026,
    quatre tournois le 28 novembre, au moins un jour d'octobre sans tournoi.
  - `test_les_cas_du_paragraphe_13` : un par ligne (trois jeux, en ligne, annulé avec phrase, brouillon, sans image ni
    heure, Jeunes, teams, plusieurs semaines, homologué non officiel, payant).
  - `test_rien_ne_passe_devant_l_accueil_ni_la_page_de_tekken` (A3).
  - relance : 30 tournois, mêmes clés, mêmes clés d'épreuves, mêmes codes `t`.
  - rattachements : compléter le dictionnaire attendu ; Cyber Akpakpa : `nombre == 2`, `a_venir` inchangé ; Tekken
    Cotonou : `nombre == 1`.
- [ ] **Étape 2** : implémenter (A1 selon la décision).
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/tournois/tests/test_demo.py apps/api/apps/lieux/tests/test_demo.py apps/api/apps/communautes/tests/test_demo.py apps/api/apps/jeux/tests/test_demo.py"`
  vert ; cocher ; commit `feat(tournois): remplit l'annuaire et le calendrier de démonstration`.

---

### Tâche 3 : joueurs et teams fictifs en nombre

**Fichiers :**
- Créer : `apps/api/apps/joueurs/demo_inscrits.py`, `apps/api/apps/teams/demo_inscrits.py`
- Test : `joueurs/tests/test_demo_inscrits.py`, `teams/tests/test_demo_inscrits.py` [nouveaux]

**Interfaces :**
- Produit :

```python
# joueurs/demo_inscrits.py
INSCRITS: tuple[Inscrit, ...]           # NamedTuple(pseudo, prenom, nom, departement, jeux) ; 80 lignes écrites en clair
def charger() -> list[Joueur]: ...      # dans l'ordre d'INSCRITS ; crée les absents (par slug), n'écrit rien sinon
# teams/demo_inscrits.py
EQUIPES: tuple[EquipeMlbb, ...]         # 6 teams « mlbb » : (tag, nom, ville, departement)
def charger() -> list[Team]: ...        # charge les joueurs ; 5 passages par team, un 6e pour la première (remplaçant)
```

Règles : tous majeurs, non masqués, avec prénom, nom, département (les douze représentés) et un ou deux jeux ; les 31
premiers composent les teams (jeu `mlbb` en tête, entrée `01.2026`, un capitaine). Pseudos inventés et composés (mot +
chiffres ou suffixe), prénoms et noms courants combinés à la main ; relire contre toute personne connue. Aucun texte ne
contient `sena`, `mawuena`, `ayaba`, `kpakpato`, `rodrigue`, `ahouansou`, `houessou`, `vodounon` (recherches des tests),
aucun nom ni tag de team ne contient `ctn`. Aucune team existante n'est modifiée.

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - 80 joueurs créés, tous dans `affichables()` ; relance : mêmes clés, aucune écriture (`CaptureQueriesContext` : aucun
    `INSERT`, `UPDATE`, `DELETE`).
  - Après `joueurs.demo.charger()` en plus : 121 joueurs, 115 affichables ; aucun pseudo (`cle_de_tri`) n'est contenu
    dans un prénom ou un nom ; aucun des fragments réservés ; slugs sans collision avec `PSEUDOS`.
  - Teams : 6 créées, 19 avec `teams.demo` ; 5 joueurs actuels (6 pour la première) ; relance sans écriture ni passage
    en double.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/joueurs/tests apps/api/apps/teams/tests"` vert (les deux
  `test_demo.py` existants inchangés) ; cocher ; commit `feat(joueurs): ajoute les joueurs et teams fictifs des tournois`.

---

### Tâche 4 : inscriptions

**Fichiers :**
- Créer : `apps/api/apps/inscriptions/demo.py`
- Test : `apps/api/apps/inscriptions/tests/test_demo.py`

**Interfaces :**
- Consomme : `tournois.demo.charger(jour)`, `joueurs.demo`, `teams.demo`, les deux `demo_inscrits`, `inscrire`,
  `retirer`, `pointer`.
- Produit : `def charger(jour: date | None = None) -> None`, relançable : une inscription présente (même épreuve et même
  joueur ou team, **tous états**) n'est ni recréée ni modifiée ; lue en une requête, pas une par participant.

| Tournoi (épreuve) | Inscriptions comptées |
|---|---|
| Étape 3 | **112 sur 128** : 109 affichables (Kpakpato compris) et `Masque_Demo`, `Mini_Striker`, `Kiki229` ; têtes de série 1 à 8 ; une quarantaine pointées ; plus une 113e **retirée** |
| Nuit des Combattants | 41 : SF6 21, TK8 20 |
| Coupe du Bénin | 96 |
| Monthly #10 | 18 |
| Étape 2 · Étape 1 · Monthly #8 · Coupe de l'Ouémé | 64 · 32 · 16 · 16, Kpakpato dans chacun |
| Ligue du Littoral J6 (teams de 2) | CTN (`Akpovi`, `Dossou_FC`), OUI (`Codjo`, `Tchokpon`), ABM (`Coffi_FC`, `Sans_Age`) |
| MLBB Saison 1 | les 6 teams ajoutées, la première avec son remplaçant |
| Clash Royale Abomey Open | 16 sur 16 |
| Coupe Jeunes | les cinq mineurs existants |
| Autres | aucune (onglet « Participants » absent) |

Origine : `en-ligne` pour les à venir, `sur-place` pour quelques-unes de l'Étape 3, `federation` pour les terminés et les
teams (selon ce que le service du lot 2 accepte). Les joueurs sont pris dans un ordre stable (pas de hasard). Le
tournoi annulé, le brouillon et les tournois à `ouverture_inscriptions` future restent vides.

- [ ] **Étape 1** : écrire les tests, les voir échouer (`charger(REFERENCE)`, sans préalable) :
  - `test_l_etape_3` : `inscrits_par_epreuve` == 112 ; `participants(epreuve, "1")` : `inscrits == 112`,
    `non_affiches == 3`, `total == 109`, 48 inscriptions ; page 3 : 13 ; la retirée absente.
  - `test_aucune_epreuve_ne_depasse_ses_places` ; l'Abomey Open a `inscrits == places == 16`.
  - `test_la_coupe_jeunes_ne_montre_personne` : `total == 0`, `non_affiches == inscrits == 5`.
  - `test_les_teams` : 6 à la Saison 1, chacune 5 titulaires ; CTN aligne un mineur, absent des alignés rendus.
  - `test_la_relance` : mêmes clés d'inscriptions et d'alignés, aucune écriture dans les deux tables ; puis
    `charger(REFERENCE + timedelta(days=3))` : mêmes clés, sans refus.
  - `test_donnees_demo_charge_tout_deux_fois` : `call_command("donnees_demo")` deux fois.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/inscriptions apps/api/apps/noyau/tests/test_demo.py"` vert ;
  cocher ; commit `feat(inscriptions): inscrit les participants fictifs des tournois`.

---

### Tâche 5 : effets sur la démonstration complète et les tests navigateur

**Fichiers :** `accueil/tests/test_demo.py`, les fichiers e2e du lot.

| Fichier | Attente |
|---|---|
| `accueil/tests/test_demo.py` | `(joueurs, teams) == (115, 19)` ; les six tournois, communautés, jeux et `chiffres == 5` inchangés |
| `accueil.spec.ts`, `federation.spec.ts` | `[35, 13]` → `[115, 19]` et les deux `toHaveText` |
| `joueur.spec.ts` | `tous()` parcourt six pages et « deux teams… » lit 115 fiches : `test.slow()`, sans toucher aux assertions |
| `joueurs.spec.ts`, `teams.spec.ts`, `team.spec.ts` | lisent l'API : lancer ; vérifier le cumul `jeu=tekken-8&departement=littoral&lettre=K` (Kpakpato en page 1) et les deux pages de teams |
| `jeux`, `jeu`, `lieux`, `lieu`, `communautes`, `communaute` `.spec.ts` | attendus inchangés (A3) ; lancer ; `jeu.spec` : 3 à venir, 4 passés, 3 communautés |
| `poids/{joueurs,teams}.json` | en principe inchangés |

- [ ] **Étape 1** : adapter `test_demo` de l'accueil, le voir échouer avant la tâche 4 ou noter qu'elle l'a fait échouer ;
  adapter les e2e. Préalable : `make agent-up LOT=3-demonstration PROFIL=complet BASE=feature/tournois`,
  `make e2e-fixtures`.
- [ ] **Étape 2** : `make test-cible T=apps/api` vert ; avec le jeton e2e,
  `make e2e ARGS="tests/accueil.spec.ts tests/federation.spec.ts tests/jeux.spec.ts tests/jeu.spec.ts tests/joueurs.spec.ts tests/joueur.spec.ts tests/teams.spec.ts tests/team.spec.ts tests/lieux.spec.ts tests/lieu.spec.ts tests/communautes.spec.ts tests/communaute.spec.ts"`,
  puis, lus seulement : `tests/{habillage,parcours-3c,article,fiches,qr,partage,liens,selection}.spec.ts`. Un échec hors
  globs : signaler, ne pas modifier.
- [ ] **Étape 3** : cocher ; commit `test(web): adapte les parcours à la démonstration des tournois`.

---

### Tâche 6 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T=apps/api`.
- [ ] `make coverage-diff BASE=feature/tournois` : 100 % du code modifié (pas en même temps que `test-cible`).
- [ ] `make check-generated` et `make migrations-check` (sans changement attendu).
- [ ] Sur la pile du lot, `make demo` deux fois : les deux réussissent ; noter les deux durées (le second chargement ne
  doit pas être plus long que le premier ; au-delà de 60 s, le signaler).
- [ ] e2e de la tâche 5 verts.
- [ ] `make poids` vert, plafonds inchangés (accueil, `/joueurs`, `/teams`, `/jeux/tekken-8`).
- [ ] Contrôle visuel à 375, 768, 1024, 1440 et 1920 px, FR et EN : `/joueurs` (six pages), `/teams`, l'accueil,
  `/lieux/cyber-akpakpa`.
- [ ] Périmètre : `make devteam-perimetre LOT=3-demonstration PLAN=docs/superpowers/plans/tournois/3-demonstration.md BASE=origin/feature/tournois` ;
  attendu : « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée, jamais le plan modifié pour la faire
  disparaître).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, durées de `make demo`,
  points à signaler.
