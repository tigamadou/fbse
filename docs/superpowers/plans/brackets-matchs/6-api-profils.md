# Palmarès et matchs des profils, API — Plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche, tests d'abord.

**Objectif** : l'API sert bilan, palmarès et matchs d'un joueur et d'une team, titres et tri par palmarès des annuaires,
vainqueur des tournois passés ; le chiffre « matchs » est calculé.

**Architecture** : la lecture est dans `apps/matchs/palmares.py`, sans dépendance vers les masques ni les sérialiseurs ;
`matchs.noms` s'applique à la sérialisation. Routes dans `joueurs` et `teams`, dans `selections.lecture.instantane()`,
en un nombre constant de requêtes. Aucune migration, aucune page.

**Stack** : Django, DRF, drf-spectacular, PostgreSQL, pytest ; Next.js, TypeScript, Vitest, Playwright.

**Spec** : `docs/superpowers/specs/2026-12-28-4b-brackets-matchs.md` (§ 7, 9, 10, 16 ; elle fait autorité). Mission
`brackets-matchs`, lot `6-api-profils` sur 16. Critères du § 13 (côté API) : « ni pseudo ni identifiant d'un camp non
affichable, profil de l'adversaire et podiums compris », « blocs du § 9 exacts, sans trou quand vides », couverture.

## Exécution

- **Mission** : `brackets-matchs` · **Issue** : à compléter au lancement
- **Branche** : `feature/brackets-matchs-6-api-profils` · **Base** : `feature/brackets-matchs` · **Profil** : complet
- **Dépendances** (à fusionner avant) : `3-demonstration`, `5-api-matchs`.
- Commandes `make` dans le worktree du lot. Un commit par tâche, Conventional Commits en français, une ligne, sans numéro
  d'issue ni trailer, **jamais de mention de co-auteur IA** ; jamais sur `develop`, `main` ou la branche de mission, ni
  `--force` ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Chiffre « matchs » calculé · `feature/brackets-matchs-6-api-profils`
- [ ] **Tâche 2** Lecture du palmarès, du bilan et des matchs
- [ ] **Tâche 3** Blocs des fiches
- [ ] **Tâche 4** Pages paginées et états
- [ ] **Tâche 5** Annuaires : titres, podiums, tri
- [ ] **Tâche 6** Vainqueur des tournois passés
- [ ] **Tâche 7** Registre des fiches et proxy
- [ ] **Tâche 8** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher **seulement après tests verts** ; interrompu : noter sous
« Reprise » l'étape, les fichiers touchés, la suite.

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- `statut_servi` (lot 4) sert partout où un tournoi s'affiche : jeux, lieux, communautés, accueil, tournois d'un profil. `apps/api/apps/accueil/serializers.py` et `apps/web/src/api/fiche-jeu*.ts` sont à ce lot pour cela.
- Le palmarès, les titres, les podiums, les matchs et la part de victoires d'un joueur ne comptent que ses inscriptions **en son nom** (4a, § 6 ; décision du porteur du 2026-12-30). Être aligné par une team n'ajoute rien, et aucune réponse ne le dit.
- Une team n'a, sur sa page et dans ses nombres, que les épreuves où `inscriptions.nombres.teams_montrees` la garde. Ailleurs (adversaire, vainqueur), une team non montrée est `{"genre": "masque"}`.
- `/joueurs/<slug>/teams` entre au registre ici, vers l'état existant du joueur.
- Titre : première place non partagée. Podium : place `de` ≤ 3. `tri=palmares&sens=desc` : les meilleurs d'abord.

## Fichiers du lot (exclusifs)

Règle commune des nouveaux composants : sans objet.

- `apps/api/apps/matchs/palmares.py` [nouveau]
- `apps/api/apps/matchs/serializers.py`
- `apps/api/apps/matchs/tests/test_palmares*.py` [nouveau]
- `apps/api/apps/matchs/tests/test_serializers*.py`
- `apps/api/apps/joueurs/**`
- `apps/api/apps/teams/**`
- `apps/api/apps/chiffres/**`
- `apps/api/apps/jeux/**`
- `apps/api/apps/lieux/**`
- `apps/api/apps/communautes/**`
- `apps/api/apps/accueil/tests/**`
- `apps/api/apps/federation/tests/**`
- `apps/api/openapi.yaml` (généré)
- `apps/web/src/api/schema.d.ts` (généré)
- `apps/web/src/fiches/**`
- `apps/web/src/proxy.test.ts`
- `apps/web/src/api/annuaires.test.ts`
- `apps/web/src/api/fiche-joueur.test.ts`
- `apps/web/src/api/fiche-team.test.ts`
- `apps/web/src/api/jeux.test.ts`
- `apps/web/src/api/lieux.test.ts`
- `apps/web/src/api/communautes.test.ts`
- `apps/web/e2e/tests/accueil.spec.ts`
- `apps/web/e2e/tests/federation.spec.ts`
- `docs/superpowers/plans/brackets-matchs/6-api-profils.md` (ce plan : Avancement)
- `apps/api/apps/accueil/serializers.py`
- `apps/web/src/api/fiche-jeu.ts`
- `apps/web/src/api/fiche-jeu.test.ts`

## Fichiers en lecture seule

Le reste, en particulier `apps/api/apps/matchs/{models,lecture,noms,bracket,matchs,resultats,views,urls}.py`,
`apps/api/apps/{tournois,inscriptions,selections,noyau}/**`, les types `apps/web/src/api/*.ts` (lots 15 et 16),
`apps/api/config/**`, `make/**`, `scripts/**`, les specs. Besoin d'y toucher → **s'arrêter et le signaler**.

## Accord nécessaire avant le lancement

`apps/web/src/api/fiche-jeu.test.ts` vérifie le schéma « dans les deux sens » : `passes[].vainqueur`, obligatoire, casse
`make typecheck` à la tâche 6. Il n'est **pas** au § 16 (qui cite `jeux.test.ts`, la liste des jeux). Proposition :
l'ajouter au lot 6, au § 16 et aux globs ci-dessus, **avant** le lancement ; sinon la tâche 6 s'arrête.

## Règles du lot (décisions)

**Périmètre** : tournois en cours ou terminés, **hors catégorie Jeunes** (brouillon, annulé, à venir : jamais).

- **Palmarès** : une ligne par épreuve (tournoi et jeu) d'un tournoi **terminé** où le profil a une place
  (`ClassementFinal`). Ordre : `-fin`, `-debut`, `-pk` du tournoi, puis `TournoiJeu.ordre`.
- **Joueur** : seulement les épreuves où **il** est l'inscription. Les places de ses teams n'y sont pas, qu'il ait été aligné ou
  non ; `team` est toujours `null` pour un joueur.
- **Team** : seulement les épreuves où **elle** est l'inscription et où `teams_montrees` la garde (palmarès, matchs, bilan, tri et
  nombres) ; `team: null` ; les places en solo de ses membres ne
  comptent pas.
- **Matchs d'un joueur** (liste et bilan) : ceux dont un camp est **son** inscription. Pas ceux de sa team : la base ne
  dit pas qui a joué chaque match.
- **Titre** : `de == 1 and a == 1` (double forfait en finale, 1–2 : aucun). **Podium** : `de <= 3`, titres compris.
- **Bilan** : `matchs` = ceux de `matchs.lecture.joues()` ; `victoires` = `100 * gagnés // matchs`, `None` **sous dix
  matchs** ; un nul compte dans `matchs` seulement.
- **Liste des matchs** : jamais les exemptés ni les annulés ; forfaits compris. Ordre : en direct ; à venir (`jour`, puis
  horaire, croissants, sans horaire en dernier) ; terminés (décroissants) ; égalité : `-tournoi.pk`, `numero`. `jour` :
  date locale de `horaire`, sinon début du tournoi (reprendre la règle des confrontations du lot 5 si elle diffère).
  `prochains` : 5 premiers en direct ou à venir ; `derniers` : 5 premiers terminés.
- **Vainqueur d'un tournoi passé** : un seul jeu et une place `1–1` → `camp(inscription, tournoi)`, sinon `None`. Jeunes
  ou vainqueur non affichable, team non montrée comprise : `{"genre": "masque"}`, jamais `None`.
- **Tri `palmares`** : titres, puis podiums ; `sens=desc` = meilleurs d'abord, absent = croissant (convention des
  annuaires) ; à égalité pseudo (ou nom) puis `slug`, **croissants dans les deux sens**.
- **Participants** d'une ligne : même fonction que le fil des résultats (lot 5).
- **Chiffre « matchs »** : `joues()` des tournois en cours et terminés, **Jeunes compris** (ne désigne personne).

**Imports (pas de cycle)** :

| Module | Peut importer | N'importe jamais |
|---|---|---|
| `matchs.palmares` | modèles, `matchs.lecture`, `inscriptions.nombres` | `matchs.{noms,serializers}`, `joueurs.lecture`, `teams.lecture`, `jeux.*` |
| `joueurs.lecture`, `teams.lecture` | `matchs.palmares` | `matchs.{noms,serializers}` |
| `joueurs.serializers` (dont `LignePalmares`) | `matchs.palmares` | `matchs.serializers`, `tournois.serializers` |
| `matchs.serializers` (dont `LigneMatch`, `PalmaresProfil`, `MatchsProfil`) | `joueurs.serializers` | `teams.serializers` |
| `jeux.serializers` | `matchs.{palmares,noms}`, formes `Camp` | `matchs.serializers` (boucle par `tournois.serializers`) |

## À vérifier au lancement

Non codés à l'écriture ; un écart qui empêche une règle : s'arrêter et le signaler.

- `matchs.models` : `Match` (`phase`, `numero`, `camp_a`, `camp_b`, `etat`, `horaire`, `forfait`, `vainqueur`),
  `Phase.epreuve`, `ClassementFinal(epreuve, inscription, de, a)`, leurs `related_name`.
- `matchs.lecture.joues()`, `classement(epreuve)` ; le module n'importe ni `noms` ni `joueurs.lecture`.
- `matchs.noms.camp(inscription | None, tournoi) -> CampServi` : préchargements ; **aucune requête par appel** ;
  n'importe aucun sérialiseur.
- `matchs.serializers` (lots 4, 5) : formes `Camp` et `MatchServi` (noms, module), calcul de `tours` et `suites` (exige
  les matchs de la phase).
- Lot 5 : calcul de `participants` et du `jour` d'une confrontation.
- `inscriptions.models.Inscription` ; `inscriptions.nombres.teams_montrees`. `Aligne` ne se lit nulle part dans ce lot.
- 4a, lot 6 : `FicheLue.tournois`, `LigneLue.tournois`, `?tri=tournois`, `?langue=` des fiches.
- Fabriques de `matchs/tests`, services `configurer`, `tirer`, `saisir` ; données du lot 3 (dix matchs ou plus, titres
  seul et en team, tournoi passé à un jeu).

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM ; services ou fabriques. Jamais de code de
  production modifié pour un mauvais test (le signaler). 100 % du code modifié couvert. Ni `retry` ni attente fixe.
  Commandes par `make` (et `git`).
- Aucune route d'écriture, migration, dépendance, page ni lien. Routes : `never_cache`, `AllowAny`,
  `authentication_classes = []`. Le schéma ne contient jamais le mot « mineur ».
- Tout commit qui change l'API lance `make generate` et commite les deux fichiers générés.
- Tests de types : sens « écrit » vers le type servi privé des champs ajoutés (`Omit`, à la ligne près pour annuaires et
  `passes[]`), avec commentaire ; les lots 15 et 16 rétablissent l'égalité.

## Points de revue

1. **Mineurs** : profil non affichable en 404 comme un inconnu ; adversaire et vainqueur masqués partout ; Jeunes absent
   des listes, nombres et tri, joueur devenu majeur compris.
2. **Aucune composition** : aucune réponse, de team ou de joueur, ne nomme, ne compte ni ne laisse voir un aligné.
3. Annuaires, bilan et tri donnent les mêmes titres et podiums ; une épreuve où la team n'est pas montrée n'y entre jamais.
4. Requêtes constantes (matchs de tournois différents, listes de vainqueurs) ; ordre total, pagination stable.
5. Cycles d'import ; composants OpenAPI sans conflit (`--fail-on-warn`) ; seuls des tournois publics sont cités.

---

### Tâche 1 : chiffre « matchs » calculé

**Fichiers :**
- Modifier : `apps/api/apps/chiffres/lecture.py`
- Supprimer : `chiffres/demo.py`, `chiffres/tests/test_demo.py` (plus rien à saisir)
- Test : `chiffres/tests/{test_lecture,test_chargement}.py`, `accueil/tests/{test_sections,test_requetes,test_demo}.py`,
  `federation/tests/test_api_presentation.py`, `apps/web/e2e/tests/{accueil,federation}.spec.ts`

**Interfaces :**
- Consomme : `matchs.lecture.joues()`, `tournois.lecture.ORGANISES`.
- Produit : les cinq clés dans `CALCULES` ; la lecture des saisies, devenue vide, disparaît.

- [ ] **Étape 1** : tests vus en échec.
  - Saisie 3274 sans match : pas de tuile. Terminé et nul BO2 comptés ; bye, forfait, double forfait, annulé, à venir, en
    direct, tournoi annulé : non ; tournoi Jeunes : oui.
  - `ChiffreCle` 0 après `donnees_demo` ; `completer` joue un match au lieu de saisir ; `PLAFOND = 20` inchangé.
  - e2e accueil (FR, EN) et fédération : « matchs » égal à l'API, différent de 3274.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/chiffres apps/api/apps/accueil apps/api/apps/federation"` ;
  commit `feat(chiffres): compte les matchs joués`.

---

### Tâche 2 : lecture du palmarès, du bilan et des matchs

**Fichiers :** créer `apps/api/apps/matchs/palmares.py`, `matchs/tests/test_palmares.py`.

**Interfaces** (produit) :

```python
PAR_PAGE, BLOC_PALMARES, BLOC_MATCHS, SEUIL_VICTOIRES = 20, 10, 5, 10
Profil = Joueur | Team
Bilan(titres: int, podiums: int, matchs: int, victoires: int | None)
Place(classement: ClassementFinal, participants: int, team: Team | None)
MatchProfil(match: Match, camp: str, jour: date)          # camp : "a" | "b"
PagePalmares(base, total, page, par_page, lignes: list[Place])
PageMatchs(base, total, page, par_page, lignes: list[MatchProfil])     # base == total
def bilan(profil: Profil) -> Bilan
def derniers_resultats(profil: Profil) -> list[Place]                  # dix
def prochains_matchs(team: Team) -> list[MatchProfil]
def derniers_matchs(team: Team) -> list[MatchProfil]
def page_palmares(profil: Profil, page: str) -> PagePalmares           # joueurs.recherche.page_bornee
def page_matchs(profil: Profil, page: str) -> PageMatchs
def nombre_titres(modele: type[Joueur] | type[Team]) -> Subquery       # OuterRef("pk") ; 0 sans place
def nombre_podiums(modele: type[Joueur] | type[Team]) -> Subquery
def vainqueurs(tournois: Sequence[Tournoi]) -> dict[int, Inscription]  # par pk ; absent : None
```

Les `Match` rendus ont phase, épreuve, tournoi, jeu et camps préchargés, avec ce que `camp()` demande.

- [ ] **Étape 1** : tests vus en échec.
  - Joueur inscrit en son nom : sa place ; titulaire ou remplaçant d'une team : rien, réponse identique à celle d'un membre non
    aligné ; team : ses seules inscriptions, sans celle d'une épreuve où elle n'est pas montrée (palmarès, matchs, `nombre_*`).
  - Places 1–1, 1–2, 2–2, 3–4, 4–4 : titres et podiums exacts ; `nombre_*` annotés égaux au `bilan`.
  - Jeunes, annulé, brouillon exclus ; en cours : matchs oui, palmarès non.
  - `victoires` : 9 matchs → `None` ; 7 sur 10 → 70 ; 11 sur 12 → 91 ; nul, forfait ; match de team hors du bilan.
  - Un cas par critère d'ordre ; byes et annulés absents ; 25 ex aequo sur deux pages sans doublon.
  - `vainqueurs` : un jeu ; deux jeux, double forfait en finale, non terminé : absent ; mêmes requêtes pour 1 et 6.
  - Requêtes constantes (1 puis 12 tournois).
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/matchs` ; commit
  `feat(matchs): lit le palmarès et les matchs d'un profil`.

---

### Tâche 3 : blocs des fiches

**Fichiers :**
- Modifier : `{joueurs,teams}/{lecture,serializers}.py`, `matchs/serializers.py`, fichiers générés,
  `fiche-joueur.test.ts`, `fiche-team.test.ts`
- Test : `test_api_fiche.py`, `test_schema.py`, `test_etancheite.py` des deux apps

**Interfaces :** produit les composants `BilanProfil`, `LignePalmares`, `LigneMatch` (formes du § 16) ; `FicheJoueur` :
`bilan`, `palmares` ; `FicheTeam` : `bilan`, `palmares`, `prochains`, `derniers`. Langue par `langue_du_tournoi`.

- [ ] **Étape 1** : tests vus en échec.
  - Fiches comparées en entier ; nue : `{"titres":0,"podiums":0,"matchs":0,"victoires":null}`, listes vides.
  - Adversaire non affichable (chaque cas de mineur, masqué, team non montrée) : `{"genre":"masque"}` ; ni pseudo, ni slug, ni sa team (match
    entre joueurs) nulle part dans la réponse.
  - Jeunes invisible ; aucun aligné nommé chez la team ; `?langue=en` ; requêtes identiques avec 1 et 12 tournois ;
    schéma : `required`, `team` et `victoires` annulables.
- [ ] **Étape 2** : implémenter ; `make generate` ; tests de types.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/joueurs apps/api/apps/teams apps/api/apps/matchs apps/web/src/api"`,
  `make typecheck`, `make check-generated` ; commit `feat(joueurs): montre bilan, palmarès et matchs sur les fiches`.

---

### Tâche 4 : pages paginées et états

**Fichiers :**
- Créer : `{joueurs,teams}/tests/test_api_palmares.py`
- Modifier : `matchs/serializers.py`, `{joueurs,teams}/{views,urls}.py`, leurs `test_schema.py`, fichiers générés

**Interfaces :** `PalmaresProfil`, `MatchsProfil` (`{base,total,page,par_page,lignes}`) ; routes
`joueurs/<slug:slug>/{matchs,palmares}`, de même `teams/`, et leurs `etats/…` ; `operation_id`
`lister_{matchs,palmares}_{joueur,team}` ; paramètres `page`, `langue`. Inconnu ou non affichable : 404
`{"detail":"introuvable"}`, état 404. Présent sans ligne : 200 vide, état 204.

- [ ] **Étape 1** : tests vus en échec : page entière ; 21 lignes : 20 puis 1 ; `page=99` → dernière ; vide : `total 0`,
  `page 1` ; non affichable identique à une adresse inconnue, en-têtes compris ; adversaire masqué ; Jeunes absent ;
  `langue=de` → 400 ; `post` → 405 ; `no-store` ; requêtes constantes avec 1 puis 12 tournois et phases.
- [ ] **Étape 2** : implémenter (états : vues simples comme les voisines) ; `make generate`.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/joueurs apps/api/apps/teams"`, `make check-generated` ; commit
  `feat(joueurs): sert les pages de palmarès et de matchs`.

---

### Tâche 5 : annuaires, titres, podiums et tri

**Fichiers :** modifier `{joueurs,teams}/{lecture,serializers,views}.py`, fichiers générés, `annuaires.test.ts` ; test
`test_api_annuaire.py`, `test_schema.py`.

**Interfaces :** `LigneJoueur`, `LigneTeam` : `titres`, `podiums` ; `?tri=palmares`. Annotations sur la requête de la page
seulement (`total`, `lettres`, filtres inchangés). `tri` inconnu : tri actuel.

- [ ] **Étape 1** : tests vus en échec.
  - `titres`, `podiums` égaux au `bilan` de la fiche du même profil, 0 compris.
  - `tri=palmares&sens=desc`, puis sans `sens` : ordres exacts (titres, podiums, égalité complète, aucun résultat) ;
    combiné à `lettre`, `jeu`, `q`.
  - Jeunes et annulé sans effet ; 25 ex aequo sur deux pages ; `membres`, `tournois` justes ; requêtes constantes.
- [ ] **Étape 2** : implémenter (aide OpenAPI de `tri`) ; `make generate`.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/joueurs apps/api/apps/teams apps/web/src/api"`, `make typecheck`,
  `make check-generated` ; commit `feat(joueurs): trie les annuaires par palmarès`.

---

### Tâche 6 : vainqueur des tournois passés

**Fichiers :**
- Modifier : `jeux/serializers.py`, fichiers générés, `lieux.test.ts`, `communautes.test.ts`, `jeux.test.ts` au besoin,
  `fiche-jeu.test.ts` (accord ci-dessus) ; au besoin `joueurs/serializers.py`, `matchs/serializers.py`
- Test : `test_api_fiche.py`, `test_schema.py` de `jeux`, `lieux`, `communautes`

**Interfaces :**
- Consomme : `palmares.vainqueurs`, `noms.camp`, la forme `Camp`.
- Produit : `JeuTournoiPasse.vainqueur: Camp | null`. `JeuTournoiAnnonceSerializer` hérite de
  `JeuTournoiPasseSerializer` : sortir la base commune, l'annonce ne gagne rien. Vainqueurs lus en une fois par un
  `Meta.list_serializer_class` : `tournois`, `lieux.lecture`, `communautes.lecture` ne changent pas.
- Formes `Camp` : importées d'un module qui n'importe ni `tournois.serializers` ni `jeux.serializers` ; si elles sont dans
  `matchs/serializers.py`, les déplacer dans `joueurs/serializers.py` (mêmes noms de classes, réimportées).

- [ ] **Étape 1** : tests vus en échec : sur jeu, lieu et communauté, vainqueur joueur, team ; plusieurs jeux ou sans
  vainqueur → `null` ; mineur sans accord → `{"genre":"masque"}`, sans pseudo ni slug ; Jeunes masqué ; `a_venir` sans
  la clé ; requêtes identiques avec 1 et 4 passés.
- [ ] **Étape 2** : implémenter ; `make generate` ; tests de types.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/jeux apps/api/apps/lieux apps/api/apps/communautes apps/api/apps/tournois apps/web/src/api"`,
  `make typecheck`, `make check-generated` ; commit `feat(jeux): nomme le vainqueur des tournois passés`.

---

### Tâche 7 : registre des fiches et proxy

**Fichiers :** modifier `apps/web/src/fiches/registre.ts` ; test `registre.test.ts`, `apps/web/src/proxy.test.ts`.

**Interfaces :** entrées `/joueurs/<slug>/matchs`, `…/palmares`, de même pour les teams (un seul groupe capturé par
motif), identifiant `/^[A-Za-z0-9_-]{1,200}$/`, vers les états de la tâche 4 ; et `/joueurs/<slug>/teams` (onglet
« Teams » du § 9) vers l'état de la fiche, car le lot 15 n'a pas `src/fiches/**`.

- [ ] **Étape 1** : tests vus en échec : adresse valide ; `..`, `x.png`, 201 caractères, barre finale, sous-chemin
  refusés ; proxy FR et EN, 404 → `_fiche-introuvable`, API injoignable → 503.
- [ ] **Étape 2** : implémenter (sans page avant le lot 15, un état 204 finit sur la 404 de Next : voulu).
- [ ] **Étape 3** : `make test-cible T="apps/web/src/fiches apps/web/src/proxy.test.ts"` ; commit
  `feat(web): inscrit les onglets des profils au registre`.

---

### Tâche 8 : vérification du lot

**Fichiers :** aucun nouveau.

- [ ] `make lint`, `make typecheck`, `make test-cible T="apps/api apps/web/src"`.
- [ ] `make coverage-diff BASE=feature/brackets-matchs` : 100 % du code modifié.
- [ ] `make check-generated`, `make migrations-check` (aucune migration).
- [ ] `make e2e-fixtures`, puis avec le jeton e2e `make e2e ARGS="tests/<nom>.spec.ts"` pour `accueil`, `federation`,
  `joueurs`, `joueur`, `teams`, `team`, `jeu`, `lieu`, `communaute` (les sept derniers inchangés).
- [ ] Contrôle visuel à 375, 768, 1024, 1440 et 1920 px, FR et EN : chiffres de l'accueil et de `/federation`.
- [ ] `make poids` vert, plafonds inchangés.
- [ ] `make devteam-perimetre LOT=6-api-profils PLAN=docs/superpowers/plans/brackets-matchs/6-api-profils.md BASE=origin/feature/brackets-matchs` :
  « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
