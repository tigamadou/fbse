# Circuits et classements, API des circuits — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : l'API sert l'annuaire des circuits, la page d'un circuit (étapes, barème, cumul ou tableau de ligue),
son export CSV et les états lus par le proxy.

**Architecture** : `apps/circuits/{serializers,views,urls,export}.py`, au-dessus des modèles, de `cumul` et de `lecture`
du lot 2. Les camps viennent de `apps.matchs.noms`, le tableau d'une ligue de `apps.matchs.bracket` : aucune seconde
règle de visibilité ni de classement. Chaque lecture se fait dans `selections.lecture.instantane()`. Aucune migration,
aucune route d'écriture, aucune page.

**Stack** : Django 6.1, DRF, drf-spectacular, PostgreSQL 18, pytest ; Next.js, TypeScript, Vitest.

**Spec** : `docs/superpowers/specs/2026-12-28-4c-circuits-classements.md` (§ 6, 7, 9, 12 et § 15 ; elle fait autorité).
Plan de la mission `circuits-classements`, lot `5-api-circuits` sur 13.

**Critères du § 12**, côté API : circuit (N meilleures, finale double, étape corrigée, étape sans tournoi, ligue en un
tournoi) ; non affichable sans pseudo ni département dans l'API et le CSV ; CSV sans formule ; français et anglais.

## Exécution

- **Mission** : `circuits-classements` · **Issue** : à compléter au lancement
- **Branche** : `feature/circuits-classements-5-api-circuits` · **Base** : `feature/circuits-classements` · **Profil** : complet
- **Dépendances** (à fusionner avant) : `2-circuits`, `4-api-classements`.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- Un commit par tâche sur la branche du lot, Conventional Commits en français, une ligne, sans numéro d'issue, sans
  trailer, **jamais de mention de co-auteur IA**. Jamais de commit sur `develop`, `main` ou la branche de la mission ; ni
  `--force` ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Annuaire des circuits
- [ ] **Tâche 2** Page d'un circuit : étapes, barème, règlement, lien
- [ ] **Tâche 3** Classement cumulé et camps
- [ ] **Tâche 4** Ligue en un seul tournoi
- [ ] **Tâche 5** Export CSV
- [ ] **Tâche 6** États et registre des fiches
- [ ] **Tâche 7** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher **après tests verts** ; interruption : noter sous « Reprise »
l'étape, les fichiers touchés et la suite.

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- `points` et `retenues` ont un élément par entrée de `etapes`, annulées comprises. Camp masqué : rang et total gardés, `points` tous `null`, `retenues` toutes `false`, `evolution` `null`. `debut` : `AAAA-MM-JJ` ; `mois` : `AAAA-MM`.
- `neutraliser` vient de `noyau.tableur` (lot 4). `FicheCircuit.jeu` et `LigneCircuit.jeu` portent `en_equipe`.
- `participants` : lignes du cumul ou de la ligue, à défaut inscrits distincts, à défaut `null`. `tournoi` est `null` dès que l'épreuve n'est pas visible.
- 404 seulement : un circuit n'est jamais supprimé.
- L'export du site est servi sans extension : `/classements/export` et `/circuits/<slug>/export` (le proxy ne réécrit pas une adresse à extension). La route de l'API garde `export.csv` et accepte `langue`.

## Fichiers du lot (exclusifs)

- `apps/api/apps/circuits/serializers.py`
- `apps/api/apps/circuits/views.py`
- `apps/api/apps/circuits/urls.py`
- `apps/api/apps/circuits/export.py`
- `apps/api/apps/circuits/tests/test_api*.py`
- `apps/api/openapi.yaml` (généré : `make generate`)
- `apps/web/src/api/schema.d.ts` (généré : `make generate`)
- `apps/web/src/fiches/**`
- `apps/web/src/proxy.test.ts`
- `docs/superpowers/plans/circuits-classements/5-api-circuits.md` (ce plan : Avancement)

Le lot ne crée aucun composant : la règle commune des nouveaux composants ne lui ajoute aucun fichier.

## Fichiers en lecture seule

- `apps/api/apps/circuits/{__init__,apps,models,services,cumul,lecture,liens}.py`, `circuits/migrations/**`, les autres
  tests et fabriques de `circuits`
- `apps/api/apps/{classements,matchs,tournois,inscriptions,joueurs,teams,jeux,textes,liens,noyau,selections}/**`
- `apps/api/config/**`, `apps/api/conftest.py`, `apps/web/src/proxy.ts`, `apps/web/src/api/*.ts` hors `schema.d.ts`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## À vérifier au lancement

Lots 2, 4 et 4b, non codés à l'écriture : les lire avant la tâche 1. Un nom différent s'adapte ; un manque qui empêche
une règle se signale.

- `circuits.models.{Circuit,Etape}` (plan 2, tâche 1 ; `mois` est une date au 1er, `coefficient` un entier)
- `circuits.lecture.{publies,du_jeu,statut_etape,epreuve_visible,ligue_de,langue_du_circuit}`
- `circuits.cumul.cumul` et `LigneCumul.{rang,joueur_id,team_id,inscription_id,points,retenues,total,evolution}`
- `circuits.cumul.progression` : `Progression.{faites,total,unite,statut,apres}`, et son nombre de requêtes
- `circuits/liens.py` : `PREFIXE == "c"`, non publié → `NON_PUBLIE`, page `/circuits/<slug>#classement`
- `matchs.noms.{camp,inscriptions_montrables}`, `matchs.serializers.{CampField,GroupeBracketSerializer}`,
  `matchs.bracket.{choisir,composer}`
- `tournois.lecture.{langue_du_tournoi,lieu_affiche}`, `inscriptions.nombres.COMPTEES`
- `joueurs.lecture.{code_court,cle_de_tri}`, `joueurs.recherche.page_bornee`,
  `joueurs.serializers.{JeuCiteSerializer,ErreurFicheSerializer}`
- Lot 4 : composants `Evolution`, `PalierBareme` ; `classements/export.py` (même règle de neutralisation)
- Fabriques `circuits.tests.fabriques.{creer_circuit,creer_etape,terminer_etape}` et `matchs.tests.fabriques`

## Règles

**Non publié** : `publie` faux ou slug inconnu → 404 `{"detail": "introuvable"}` partout (fiche, CSV, état, lien court),
absent de l'annuaire et de ses filtres.

**Étape au tournoi en brouillon** : servie comme une étape annoncée : `tournoi: null`, `debut: null`,
`statut: "a-venir"`, `ville` et `mois` **de l'étape seuls**, points `null`. Ni nom, ni slug, ni date, ni lieu, ni
inscrit du tournoi ne sort.

**Étape** :
- `statut` = `statut_etape(etape)` ; tournoi montré seulement si `epreuve_visible(etape)`.
- `tournoi` : `{slug, nom, langue}` avec `langue_du_tournoi` ; `debut` = date ISO, alors `mois: null` ; sinon `mois` de
  l'étape au format `AAAA-MM` ou `null`.
- `ville` : celle de l'étape dans la langue servie ; vide et tournoi visible : `lieu_accueil.ville`, sinon
  `lieu_affiche` ; sinon `""`. Jamais d'adresse.

**Statut, progression, `apres`** : ceux de `progression(circuit)`, sans seconde règle. **Langue** :
`langue_du_circuit` ; chaque tournoi garde sa propre `langue`.

**Participants** : nombre de lignes du cumul (ou du tableau de ligue) ; vide : camps distincts des inscriptions
`COMPTEES` des épreuves publiées et non annulées ; 0 → `null`.

**Barème** : `[[de, points]]` → `{de, a, points}`, `a` = `de` suivant − 1, `null` au dernier ; un palier à 0 point est
retiré (il borne le précédent).

**Camps** (porte unique : `matchs.noms`) : passer en une fois les `inscription_id` du cumul à
`inscriptions_montrables`, puis `camp` ; `tete` remis à `null` (une tête de série appartient à un tournoi). Circuit
Jeunes : `{"genre": "masque"}` sans appel. Aucune visibilité mise en cache.

**Ligne masquée** : `camp == {"genre": "masque"}`, `rang` et `total` gardés, `evolution: null`, `points` tous `null`,
`retenues` toutes `false` (§ 7 : ni détail).

**Ordre** : par rang ; à rang partagé, les affichés par nom (`cle_de_tri`) puis `slug`, **les masqués ensuite**, sans
clé tirée de leur identité.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM ; services et fabriques. Ne jamais
  modifier le code de production pour faire passer un test. 100 % du code modifié couvert. Ni `retry` ni attente fixe.
- `filterwarnings = error`, `mypy` strict, `ruff` avec `S`. Routes : `AllowAny`, `authentication_classes = []`,
  `never_cache`. Les tests qui touchent au cumul commencent par `cache.clear()`.
- Schéma sans le mot « mineur » ; `make generate` à chaque changement d'API. Noms et formes du § 15 inchangés.
- `circuits` n'importe rien de `classements`. Les composants propres s'appellent `PalierCircuit`, `EvolutionCircuit`
  (pas de collision avec ceux du lot 4) ; énumérations en ligne.

## Points de revue

1. **Mineurs** : un non affichable n'a ni nom, `slug`, département, image, team, évolution ni détail, dans le JSON, le
   CSV et le tableau de ligue, cumul encore en cache ; son rang dans une égalité ne le situe pas.
2. **Fuite par brouillon** : circuit non publié (lien court compris), tournoi d'étape non publié.
3. **CSV** : tout texte saisi (pseudo, team, ville, nom) neutralisé.
4. **Ligue** : jamais le tableau d'une autre épreuve que celle de l'étape.
5. **Alignement** : `points[i]` et `retenues[i]` répondent à `etapes[i]`, étape annulée comprise.
6. **Règlement** : adresse seulement si le document est publié ; jamais la clé ni l'original privé.
7. Requêtes constantes quand lignes, étapes ou circuits augmentent.

Aucune interface : ni e2e ni contrôle visuel dans ce lot.

---

### Tâche 1 : annuaire

**Fichiers :** créer `circuits/{serializers,views,urls}.py`, `circuits/tests/{test_api_annuaire,test_api_schema}.py`
(sous `apps/api/apps/`) ; fichiers générés.

**Interfaces :**

```python
# serializers.py — sert aussi au lot 6 (circuits/blocs.py)
def lignes_servies(circuits: Sequence[Circuit], langue: Langue) -> list[dict[str, Any]]: ...   # LigneCircuit du § 15
CircuitsSerializer
```

Route `circuits` (`lister_circuits`, `?jeu=&saison=&page=&langue=`), par 20. `jeu` : `slug` ; `jeu` ou `saison` inconnus :
ignorés. Ordre : `en-direct`, `en-cours`, `a-venir`, `termine`, puis saison décroissante, nom, `slug`. `base` : publiés
sans filtre ; `total` : filtrés. `filtres` : jeux (ordre des jeux) et saisons (décroissantes) des seuls publiés.

- [ ] **Étape 1** : tests, vus en échec.
  - `test_ligne_entiere` (JSON entier, fr puis en) ; `test_langue_incomplete_sert_le_francais` ; `?langue=de` : 400.
  - `test_non_publie_absent` : ni ligne, ni jeu, ni saison dans les filtres, ni `base`.
  - `test_statut_et_progression_ceux_du_lot_2` : à venir, en direct, terminé, étape annulée.
  - `test_participants` : cumul, avant toute fin (inscrits distincts sur deux étapes), aucun → `null`, brouillon ignoré.
  - `test_filtres_et_ordre`, `test_page_hostile` (`abc`, `-1`, démesurée), `test_progression_ligue_en_journees`.
  - `test_requetes` (cache chaud) : indépendant du nombre d'étapes et de lignes ; hausse égale par circuit ajouté.
  - Schéma : `required` exacts ; `participants` annulable ; `statut` à quatre valeurs.
- [ ] **Étape 2** : implémenter ; `make generate` ; `make test-cible T=apps/api/apps/circuits`, `make check-generated`.
- [ ] **Étape 3** : cocher ; commit `feat(circuits): sert l'annuaire des circuits`.

---

### Tâche 2 : page d'un circuit

**Fichiers :** modifier `circuits/{serializers,views,urls}.py`, fichiers générés ; test `test_api_fiche.py`,
`test_api_schema.py`.

**Interfaces :** route `circuits/<slug:slug>` (`lire_circuit`, `?page=&langue=`), composants `FicheCircuit`,
`EtapeServie`, `PalierCircuit`. Produit `lire_fiche(slug) -> Circuit | None` (étapes, épreuves, tournois, lieux, jeu et
règlement préchargés).

`FicheCircuit` = ligne + `officiel`, `etapes` (ordre), `bareme`, `etapes_comptees`, `apres`, `reglement` = `{url: document.adresse, ko: taille/1024 arrondi au supérieur}` si
publié, sinon `null`, `lien` = `{prefixe: "c", code}` ou `null` sans code. Ici `cumul: []`, `ligue: null`, champs de page
à zéro (tâches 3 et 4).

- [ ] **Étape 1** : tests, vus en échec.
  - `test_fiche_entiere` (fr, en) : étape terminée, en cours, annoncée sans tournoi (ville et mois), finale coefficient 2.
  - `test_circuit_non_publie_404` et inconnu ; `test_lien_court_non_publie_404` : `/api/v1/liens/c/<code>` et
    `/aller` ; publié : 200, puis redirection vers `/circuits/<slug>`.
  - `test_etape_en_brouillon_ne_dit_rien` : nom, `slug`, date et lieu reconnaissables absents du corps ; `tournoi` et
    `debut` `null`.
  - `test_etape_en_direct` (`mettre_en_direct`), `test_etape_annulee` ; circuit `en-direct`.
  - `test_reglement` : publié (`url` sous `/media/`), dépublié (`null`, `cle_publique` absente), aucun.
  - `test_bareme` : paliers groupés, dernier à 0 retiré.
  - `test_requetes_constantes` (1 puis 6 étapes) ; `no-store` ; `post` 405.
  - Schéma : annulables `tournoi`, `debut`, `mois`, `etapes_comptees`, `apres`, `ligue`, `reglement`, `lien`,
    `participants`.
- [ ] **Étape 2** : implémenter ; `make generate` ; tests, `make check-generated`, `make typecheck`.
- [ ] **Étape 3** : cocher ; commit `feat(circuits): sert la page d'un circuit et ses étapes`.

---

### Tâche 3 : classement cumulé

**Fichiers :** modifier `circuits/serializers.py`, `views.py`, fichiers générés ; test `test_api_cumul.py`.

**Interfaces :** consomme `cumul(circuit)`, `inscriptions_montrables`, `camp` ; produit
`lignes_cumul(circuit) -> list[dict]` (toutes les lignes, masquées et ordonnées, servies aussi au CSV) et les composants
`LigneCumul`, `EvolutionCircuit`. La fiche pagine par 50 (`page_bornee`) ; `base == total` = nombre de lignes,
`participants` de même.

- [ ] **Étape 1** : tests, vus en échec (résultats produits par les services de la 4b).
  - `test_total_refait_a_la_main` : places et barème connus, N meilleures, finale double, `retenues` exactes.
  - `test_etape_corrigee` : après correction, total et rang changés dès la demande suivante.
  - `test_points_alignes` : étape annulée et annoncée → `null` à leur indice.
  - `test_non_affichable` paramétré mineur, masqué, sélection Jeunes : ligne exacte, pseudo, nom, `slug`, département et
    team absents du corps entier ; rang et total identiques à ceux d'un affichable.
  - `test_masque_apres_mise_en_cache` : cumul chaud, `Joueur.objects.filter(...).update(masque=True)` → masqué.
  - `test_circuit_jeunes_tout_masque`, joueurs majeurs puis teams.
  - `test_egalite_ne_situe_pas` : le masqué, renommé premier puis dernier, donne deux réponses identiques.
  - `test_evolution` : `null` à la première étape, puis montée et « nouveau ».
  - `test_teams` : camp team, `tete` `null`.
  - `test_pagination` (51 lignes) ; `test_requetes_constantes` (2 puis 20 lignes, avec images et teams).
  - Schéma : `camp` = `Camp` ; `points` liste d'entiers annulables ; `evolution` annulable.
- [ ] **Étape 2** : implémenter ; `make generate` ; tests, `make check-generated`.
- [ ] **Étape 3** : cocher ; commit `feat(circuits): sert le classement cumulé sans trahir les non affichables`.

---

### Tâche 4 : ligue en un seul tournoi

**Fichiers :** modifier `circuits/serializers.py`, `views.py`, fichiers générés ; test `test_api_ligue.py`.

**Interfaces :** `tableau_de_ligue(circuit, langue) -> dict | None` : si `ligue_de(circuit)` rend une phase,
`choisir(tournoi.slug, jeu.slug, str(phase.ordre))`, puis `composer(choix, langue)["groupes"][0]`.
`None` si tournoi en brouillon, rien de tiré, **`choix.epreuve.pk` différent de l'épreuve de l'étape** (`choisir`
retombe sur une autre épreuve) ou phase non tirée. Une ligue ainsi reconnue a `cumul: []`, même sans tableau ;
`participants` et champs de page = lignes du tableau (servi entier) ; `apres: null`.

- [ ] **Étape 1** : tests, vus en échec.
  - `test_ligue_montre_le_tableau` : lignes égales à celles de `/tournois/<slug>/bracket?phase=` ; `cumul == []` ;
    progression en journées, avant, pendant, après.
  - `test_ligue_non_tiree` et `test_ligue_tournoi_en_brouillon` : `ligue: null`, rien du tournoi.
  - `test_autre_epreuve_tiree` : tournoi à deux jeux, seule l'autre tirée → `null`.
  - `test_ligue_puis_elimination` : la table du championnat.
  - `test_ligue_masque` : mineur et catégorie Jeunes, aucun nom dans le corps.
  - `test_ligue_a_plusieurs_etapes_cumule` : `ligue: null`, cumul servi.
- [ ] **Étape 2** : implémenter ; `make generate` ; tests, `make check-generated`.
- [ ] **Étape 3** : cocher ; commit `feat(circuits): montre le tableau d'une ligue jouée en un tournoi`.

---

### Tâche 5 : export CSV

**Fichiers :** créer `circuits/export.py` ; modifier `views.py`, `urls.py`, fichiers générés ; test
`test_api_export.py`.

**Interfaces :**

```python
def neutraliser(cellule: str) -> str: ...   # « ' » devant si lstrip() commence par = + - @, ou cellule par \t ou \r
def fichier_csv(circuit: Circuit, langue: Langue) -> bytes: ...   # BOM UTF-8, « ; », CRLF, module csv
```

Route `circuits/<slug:slug>/export.csv` (`exporter_circuit`, `?langue`) : `text/csv; charset=utf-8`,
`Content-Disposition: attachment; filename="classement-<slug>.csv"`, négociation qui ignore `Accept` (comme
`tournois/agenda.ics`), 404 en JSON. **Toutes** les lignes, sans pagination.

Colonnes du cumul : rang, évolution, joueur (ou team), département, une par étape non annulée (`Étape n`, ville), total. L'évolution
s'écrit en mots (« monte de 2 », « descend de 1 », « stable », « nouveau » ; anglais de même), jamais avec un signe.
Ligue : rang, joueur ou team, département, joués, gagnés, nuls, perdus, manches pour, manches contre, points.
Masqué : « Joueur non affiché » / « Player not shown », autres cellules vides sauf rang et total (ligue : ses nombres).

- [ ] **Étape 1** : tests, vus en échec.
  - `test_fichier_entier` (fr, en ; accents, BOM) ; `test_ligue`.
  - `test_formules` paramétré : pseudo et nom de team commençant par `=`, `+`, `-`, `@`, tabulation, retour chariot ;
    `;`, guillemet et saut de ligne restent dans leur cellule (relecture par `csv.reader`).
  - `test_non_affichable` : aucune trace du pseudo ni du département ; mêmes rangs que le JSON.
  - `test_non_publie_404` ; `test_accept_ignore` ; `test_tout_sans_pagination` (51 lignes) ; `no-store`, `post` 405.
  - `test_etape_en_brouillon` : en-têtes et cellules sans rien du tournoi.
- [ ] **Étape 2** : implémenter ; `make generate` ; tests, `make check-generated`.
- [ ] **Étape 3** : cocher ; commit `feat(circuits): exporte le classement d'un circuit en CSV`.

---

### Tâche 6 : états et registre

**Fichiers :** modifier `circuits/{views,urls}.py`, `apps/web/src/fiches/registre.ts`, `apps/web/src/proxy.test.ts`,
fichiers générés si le schéma change ; tests `test_api_etats.py`, `apps/web/src/fiches/registre.test.ts`.

**Interfaces :** `etats/circuits` (204, annuaire vide compris) et `etats/circuits/<slug:slug>` (204 publié, 404 sinon),
vues `@csrf_exempt @require_safe` sans corps comme `lieux/views.py`. Registre : `^/circuits$` et `^/circuits/([^/]+)$`,
`identifiant: /^[A-Za-z0-9_-]{1,200}$/`.

- [ ] **Étape 1** : tests, vus en échec : publié 204 ; non publié et inconnu 404 ; corps vide, `no-store`, `post` 405.
  Registre et proxy : deux motifs, `..`, 201 caractères ; `/circuits/a/b` et `/circuits/a/export.csv` hors registre ;
  `/en/circuits/x` en 404 réécrit vers `_fiche-introuvable`.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/circuits apps/web/src/fiches apps/web/src/proxy.test.ts"`,
  `make typecheck` ; cocher ; commit `feat(web): inscrit les circuits au registre des fiches`.

---

### Tâche 7 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/api apps/web/src"`.
- [ ] `make coverage-diff BASE=feature/circuits-classements` : 100 % du code modifié.
- [ ] `make check-generated` et `make migrations-check` (aucune migration).
- [ ] e2e : aucun fichier touché ; la suite complète est laissée à la CI de la PR.
- [ ] Périmètre : `make devteam-perimetre LOT=5-api-circuits PLAN=docs/superpowers/plans/circuits-classements/5-api-circuits.md BASE=origin/feature/circuits-classements` ;
  attendu : « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée, jamais le plan modifié pour la faire
  disparaître).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
