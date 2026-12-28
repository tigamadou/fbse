# Démonstration de l'inscription — Plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases `- [ ]`.

**Objectif** : les données du § 11 : chaque état que les lots 4 à 11 doivent montrer (ouvert, complet, une place, bientôt
clos, clos, place en attente d'e-mail, demande en attente d'accord, mineur accepté, team complète et incomplète),
relançables, avec des dates relatives.

**Architecture** : `tournois/demo.py` pose statuts, clôtures et places. Un module `inscriptions/demo_ouvertes.py`
[nouveau] inscrit par les services du lot 1 et de la 4a. Il dépend de comptes (5a) et de l'instant présent : il est appelé
par `accords/demo.py`, premier module découvert par `donnees_demo`, **seulement quand `jour` est aujourd'hui**. Aucun
tournoi, joueur, team ni compte ajouté : les totaux des démonstrations précédentes ne bougent pas.

**Stack** : Django 6.1, PostgreSQL 18, pytest ; Playwright.

**Spec** : `docs/superpowers/specs/2026-12-28-5b-inscription.md` (§ 5 à 7, 11, 12 et § 15 « Organisation du travail » ;
elle fait autorité). Plan de la mission `inscription`, lot `3-demonstration` sur 11. Plans amont à lire, avec leurs
arbitrages : `tournois/3-demonstration.md`, `brackets-matchs/3-demonstration.md`,
`circuits-classements/3-demonstration.md`, `comptes/6-demonstration.md`, et les lots 1 et 2 de cette mission.

## Exécution

- **Mission** : `inscription` · **Issue** : à compléter au lancement
- **Branche** : `feature/inscription-3-demonstration` · **Base** : `feature/inscription` · **Profil** : complet
- **Dépendances** (à fusionner avant) : `2-courriels-tournoi`.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- Un commit d'une ligne par tâche sur la branche du lot (Conventional Commits en français, sans numéro d'issue, sans
  trailer, **jamais de mention de co-auteur IA**). Jamais sur `develop`, `main` ou `feature/inscription`, ni `--force`,
  ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** États des tournois : ouverts, clos, bientôt clos, une place · `feature/inscription-3-demonstration`
- [ ] **Tâche 2** Inscriptions fictives : 40 à l'Étape 4, une place à Lokossa
- [ ] **Tâche 3** Deux compositions de team, dont une incomplète
- [ ] **Tâche 4** Mineurs, place à confirmer, enchaînement dans `donnees_demo`
- [ ] **Tâche 5** Tests existants et parcours navigateur
- [ ] **Tâche 6** Vérification du lot

> Reprise : (vide)

Cocher une case **seulement après tests verts**. Interruption : noter ici `> Reprise :` l'étape, les fichiers et la suite.

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Aucun mineur sans accord dans un tournoi à venir : ceux de la Coupe Jeunes et de l'Étape 3 reçoivent un compte fictif et un accord. Dans un tournoi terminé, ils restent masqués, comme en 4a.
- Réserver aux tests, par largeur et par mode : un tournoi ouvert, une épreuve de team ouverte, une team dont le capitaine et un membre ont un compte, avec un membre non alignable, et un capitaine de deux teams.
- Les chargements passent par les services sans envoyer d'e-mail.
- Les tests e2e cassés par l'Étape 4 ouverte sont ajoutés à ce lot ; les libellés de statut changent au lot 6, qui attend celui-ci.

## Fichiers du lot (exclusifs)

- `apps/api/apps/inscriptions/demo*.py`
- `apps/api/apps/tournois/demo*.py`
- `apps/api/apps/comptes/demo*.py`
- `apps/api/apps/accords/demo*.py`
- `apps/api/apps/teams/demo*.py`
- `apps/api/apps/inscriptions/tests/test_demo*.py`
- `apps/api/apps/tournois/tests/test_demo*.py`
- `apps/api/apps/comptes/tests/test_demo*.py`
- `apps/api/apps/accords/tests/test_demo*.py`
- `apps/api/apps/teams/tests/test_demo*.py`
- `apps/api/apps/chiffres/tests/test_chargement.py`
- `apps/web/e2e/tests/tournois.spec.ts`
- `apps/web/e2e/tests/tournoi.spec.ts`
- `apps/web/e2e/tests/calendrier.spec.ts`
- `apps/web/e2e/tests/accueil.spec.ts`
- `apps/web/e2e/tests/compte.spec.ts`
- `docs/superpowers/plans/inscription/3-demonstration.md` (ce plan : Avancement)

Règle commune des nouveaux composants : sans objet, aucun composant.
- `apps/web/e2e/tests/jeu.spec.ts`
- `apps/web/e2e/tests/jeux.spec.ts`
- `apps/web/e2e/tests/joueur.spec.ts`
- `apps/web/e2e/tests/joueurs.spec.ts`
- `apps/web/e2e/tests/team.spec.ts`
- `apps/web/e2e/tests/teams.spec.ts`
- `apps/web/e2e/tests/federation.spec.ts`
- `apps/web/e2e/tests/parcours-*.spec.ts`
- `apps/api/apps/jeux/tests/test_demo.py`

## Fichiers en lecture seule

Tout le reste, dont les modèles, services, signaux, tâches et `lecture` des apps, `joueurs/demo*`, `reclamations/demo*`,
`matchs/demo*`, `circuits/demo*`, `apps/web/src/**`, `apps/web/poids/**`, `scripts/**`. Besoin d'y toucher →
**s'arrêter et le signaler dans l'issue**.

## À vérifier au lancement

Avant la tâche 1. Un écart se signale, il ne se contourne pas.

- `inscriptions.services.demander(joueur, epreuve, *, certifie, source)`, `se_retirer(inscription, par)`,
  `inscrire_team(team, epreuve, par, titulaires, remplacants)`, `alignables(team, epreuve)`, `perimer(maintenant)`.
- `inscriptions.services.inscrire(epreuve, joueur|team, titulaires, remplacants, origine, tete_de_serie)` (4a) après le
  lot 1 : refuse-t-il un mineur sans accord ? avec quelle origine ? (voir A3).
- États d'`Inscription` en base (le contrat TS écrit `inscrit`, `attente-courriel`, `attente-accord`, `retire` ; la 4a
  `inscrite`, `retiree`, `presente`) ; champs `reservee_jusqu_a`, `demandee_le`.
- Une place périmée devient-elle « retirée », et `demander` la réactive-t-il ?
- `demander(source="qr")` admet un compte non confirmé majeur.
- `se_retirer` d'un aligné laisse la team inscrite, incomplète.
- Signaux et lot 2 : `enregistrer_tournoi` émet `tournoi_deplace` quand la date change ; modèle `avis.Avis`.
- `accords.demo.charger(jour)`, `comptes.demo.compte(nom)`, `Utilisateur.joueur`, `teams.demo_inscrits.EQUIPES`,
  `joueurs.demo_inscrits.INSCRITS` (80 lignes), `teams.services.enregistrer_passage(DonneesPassage, passage)`.
- `tournois.demo` réel : statuts posés par `changer_statut`, sans rappel vers un statut déjà en place.
- Nombres de la base de mission (supposés : 38 tournois, dont 6 « inscriptions ouvertes » et 16 « à venir » ;
  Monthly #10 : 19 inscrits).

## Arbitrages

- **A1, deux dates** : « bientôt clos » et les places à confirmer se jugent à l'instant présent. Les démonstrations
  testées avec une date figée (10 octobre 2026) ne doivent donc jamais appeler `demo_ouvertes` : `accords.demo.charger`
  l'appelle seulement si `jour is None or jour == timezone.localdate()`. Les tests de ce lot passent
  `timezone.localdate()` ; aucune horloge simulée.
- **A2, totaux** : aucun compte ni réclamation de plus (`reclamations/tests` en attend treize et quatre), aucune team de
  plus. Le droit d'inscrire une team vient d'un passage « manager » donné à un compte existant.
- **A3, mineurs de la 4a** : la Coupe Jeunes (ouverte) et l'Étape 3 comptent des mineurs sans compte ni accord. Si le
  lot 1 les refuse, les retirer de la seule Coupe Jeunes n'est pas décidé ici : **s'arrêter et le signaler** (§ 12).

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM ; fabriques pour les données. Jamais
  modifier le code de production pour un test (le signaler). 100 % du code modifié couvert. Ni `retry` ni attente fixe.
  Commandes par `make` (et `git`).
- `mypy` strict, `ruff` avec les règles `S`, `pytest` avec `filterwarnings = error`.
- Écritures par les **services** seulement. Aucune migration, route ni dépendance.
- Dépôt public : participants inventés, adresses `@demo.example` et `@parent.example`, aucune photo nouvelle.
- Local seulement : `demo_ouvertes` passe par `comptes.demo.compte` après la garde de `comptes.demo.charger`.
- Dates relatives à `jour` (`J`), heure `Africa/Porto-Novo`.

## Points de revue

1. **Mineurs** : la demande en attente n'entre dans aucun nombre (40 reste 40) ; le non-alignable n'apparaît sur aucune
   page publique ; aucun nom ajouté à un mineur ; rien, dans les noms de tests e2e, ne le désigne.
2. **Péremption** : la place à confirmer disparaît après 24 h. Aucun test e2e ni page mesurée ne dépend d'elle ; un
   rechargement la repose sans doublon, et ne prolonge pas une place encore tenue.
3. **Relance** : ni doublon, ni refus, ni second message, même un autre jour et après la purge du compte non confirmé.
4. **E-mails** : le chargement envoie des confirmations dans Mailpit (commun) ; un autre jour, les dates déplacées
   peuvent produire « date modifiée » : attendu en local, un seul `Avis` par destinataire et tournoi.
5. **Clôtures** : une inscription « en ligne » après la clôture est refusée : la Coupe du Bénin close s'inscrit par
   l'origine `federation`, sinon le premier `make demo` casse.
6. **Lot 6 parallèle** : il remplace le statut affiché (`ouvert`, `complet`) : aucune attente e2e n'écrit un libellé.
7. **Durée** : `donnees_demo` sert aux tests et à `make poids` (API prête en 180 s).

Critères du § 12 préparés (preuves aux lots 1, 4, 8, 9, 11) : mineur jamais compté, place tenue 24 h, clôture à l'heure
du Bénin, place unique, membre non alignable ni nommé ni expliqué.

## États obtenus

| État | Tournoi (slug) | Réglage |
|---|---|---|
| Ouvert, 40 inscrits | `open-national-tekken-8-etape-4` (128 places) | statut « inscriptions ouvertes », ouverture vidée |
| Complet | `clash-royale-abomey-open` (16 / 16) | inchangé (4a) |
| Une place | `open-de-lokossa` | ouvert, 8 places, 7 inscrits |
| Bientôt clos | `nuit-des-combattants` | clôture `J + 1` à 23 h 59 |
| Clos | `coupe-du-benin-ea-fc-27` | clôture `J − 1` à 23 h 59, statut inchangé |
| Teams ouvert | `mlbb-cup-porto-novo` (5 + 1) | ouvert, 8 places, 2 teams |
| Attente d'e-mail | `tekken-cotonou-monthly-10` | `non-confirme` (`Brise_Lokossa`) |
| Attente d'accord | Étape 4 | `mineur-attente` (`Criquet_Porto`) |
| Mineur accepté | Étape 4 | `mineur-accord` (`Perle_Ouidah`), compté dans les 40 |

---

### Tâche 1 : états des tournois

**Fichiers :** modifier `tournois/demo.py`, `inscriptions/demo.py` ; tests `tournois/tests/test_demo.py`,
`inscriptions/tests/test_demo.py`.

**Interfaces :** `tournois.demo.charger(jour: date | None = None)` inchangée ; elle transmet `cloture_inscriptions`
(avec fuseau) à `enregistrer_tournoi` à chaque relance.

Réglages du tableau ci-dessus. `inscriptions/demo.py` : les inscriptions de la Coupe du Bénin prennent l'origine
`federation`.

- [ ] **Étape 1** : tests, vus en échec (`charger(date(2026, 10, 10))`) :
  - statuts : « inscriptions ouvertes » `6 → 9`, « à venir » `16 → 13`, total inchangé (38).
  - `test_les_clotures_suivent_la_date` : Nuit `11/10 23:59`, Coupe du Bénin `09/10 23:59` (Bénin) ; relance à `J + 3` :
    les deux avancent de trois jours.
  - `test_l_etape_4_est_ouverte` : statut, `ouverture_inscriptions is None`, 128 places.
  - places : Lokossa 8, MLBB Cup 8 ; inscriptions de la Coupe du Bénin : 96, toujours.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/tournois apps/api/apps/inscriptions apps/api/apps/circuits"` ;
  commit `feat(tournois): ouvre et clôt des inscriptions de démonstration`.

---

### Tâche 2 : inscriptions fictives

**Fichiers :** créer `inscriptions/demo_ouvertes.py`, `inscriptions/tests/test_demo_ouvertes.py`.

**Interfaces :**

```python
def charger(jour: date | None = None) -> None: ...   # inscriptions.demo.charger(jour) d'abord ; relançable
```

- Étape 4 : `INSCRITS[41:80]` (39), origine `en-ligne` par `inscrire`.
- Lokossa : `INSCRITS[0:7]`.
- Aucun des 41 joueurs de `joueurs.demo` : leurs fiches ne changent pas.
- Une inscription présente, tous états, n'est ni recréée ni modifiée ; lue en une requête par épreuve.

- [ ] **Étape 1** : tests, vus en échec (`charger(timezone.localdate())`) :
  - `test_l_etape_4` : 39 inscriptions comptées (40 à la tâche 4).
  - `test_il_reste_une_place` : Lokossa `7` sur `8`.
  - `test_la_coupe_du_benin_est_close` : `demander` d'un joueur fabriqué avec compte lève `InscriptionRefusee`, code
    `ferme`.
  - `test_complet` : même appel sur l'Abomey Open : code `complet`.
  - `test_relance` : aucune écriture dans les tables d'`inscriptions`.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/inscriptions` ; commit
  `feat(inscriptions): remplit les tournois ouverts de démonstration`.

---

### Tâche 3 : deux compositions de team

**Fichiers :** créer `teams/demo_managers.py`, `teams/tests/test_demo_managers.py` ; modifier
`inscriptions/demo_ouvertes.py` et son test.

**Interfaces :**

```python
# teams/demo_managers.py
def charger(manager: Joueur, mineur: Joueur, titulaire: Joueur) -> tuple[Team, Team]: ...
```

Il reçoit les joueurs en argument (aucun import de `comptes` ni d'`accords`) :

- Team A (`EQUIPES[0]`) : `majeur` (`Lynx_Cotonou`) devient **manager** ; `mineur-attente` devient joueur MLBB (le
  membre non alignable des lots 7 et 9).
- Team B (`EQUIPES[1]`) : `demande-examen` (`Vague_Nokoue`, majeur, profil public) devient joueur MLBB.
- Passage retrouvé par `(team, joueur, role)` avant écriture : la date d'entrée (mois de `J`) ne crée pas de doublon.

Puis, à la MLBB Cup :

- A : `inscrire_team(..., par=majeur, ...)`, les cinq premiers titulaires, le sixième remplaçant.
- B : `inscrire` (origine `en-ligne`), quatre joueurs fictifs et `Vague_Nokoue` titulaires ; puis
  `se_retirer(inscription, par=compte demande-examen)`, seulement à la création : quatre titulaires sur cinq.

- [ ] **Étape 1** : tests (comptes et joueurs par les fabriques pour `demo_managers`) :
  - `test_les_passages` : rôles attendus ; relance, même un autre mois, sans écriture.
  - `test_deux_compositions` : A : 5 titulaires, 1 remplaçant ; B : inscrite, 4 titulaires, `Vague_Nokoue` absent.
  - `test_le_manager_voit_un_non_alignable` : `alignables(A, epreuve)` : booléen vrai, mineur absent de la liste.
  - relance : B n'est pas recomposée, aucune écriture.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/teams apps/api/apps/inscriptions"` ; commit
  `feat(inscriptions): inscrit deux teams de démonstration, une incomplète`.

---

### Tâche 4 : mineurs, place à confirmer, enchaînement

**Fichiers :** modifier `inscriptions/demo_ouvertes.py`, `accords/demo.py` ; tests
`inscriptions/tests/test_demo_ouvertes.py`, `accords/tests/test_demo.py`.

- `mineur-accord` : `demander(…, source="compte")` à l'Étape 4 → inscrit.
- `mineur-attente` : même appel → `attente-accord`.
- `non-confirme` : `demander(…, source="qr")` à Monthly #10 → `attente-courriel`. S'il a été périmé, le redemander ;
  encore tenu ou confirmé, ne rien faire.
- `accords.demo.charger(jour)` finit par `demo_ouvertes.charger(jour)` sous la condition d'A1 (import dans la fonction :
  `demo_ouvertes` lit les comptes, pas `accords.demo`, sans quoi il y aurait un cycle).

- [ ] **Étape 1** : tests, vus en échec (date du jour) :
  - `test_quarante_inscrits` : Étape 4 : 40 comptés, alors que la demande en attente existe.
  - `test_la_demande_en_attente_ne_prend_pas_de_place` : état `attente-accord`, absente de `participants()`.
  - `test_la_place_a_confirmer` : `attente-courriel`, comptée, absente de la liste, `reservee_jusqu_a` dans 24 h ;
    `perimer(maintenant + 25 h)` rend la place ; recharger la repose ; recharger encore : échéance inchangée.
  - `test_pas_avec_une_date_figee` : `accords.demo.charger(date(2026, 10, 10))` : aucune inscription à l'Étape 4.
  - `test_donnees_demo_deux_fois` : `call_command("donnees_demo")` ×2 : mêmes clés d'inscriptions, d'alignés et d'`Avis`.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/accords apps/api/apps/inscriptions apps/api/apps/reclamations"` ;
  commit `feat(inscriptions): pose les demandes en attente de démonstration`.

---

### Tâche 5 : tests existants et parcours

**Fichiers :** les cinq `.spec.ts` du lot, `chiffres/tests/test_chargement.py` (lancer ; ne changer que s'il échoue).

| Fichier | Attente |
|---|---|
| `tournois.spec.ts`, `calendrier.spec.ts` | totaux et contenus par statut lus dans l'API ; aucun libellé écrit |
| `tournoi.spec.ts` | Étape 4 a désormais 40 participants : un exemple « sans participants » passe à `grand-final-de-la-saison` |
| `accueil.spec.ts` | statut de l'Étape 4 lu dans l'API ; nombres de joueurs et teams inchangés |
| `compte.spec.ts` | lancer : `majeur` a désormais une team |

Ajouter à `tournoi.spec.ts` « la fiche de l'Étape 4 montre ses participants » : total égal à celui de l'API (`≥ 39`).

- [ ] **Étape 1** : `make test-cible T=apps/api` ; puis `make agent-up LOT=3-demonstration PROFIL=complet
  BASE=feature/inscription`, jeton e2e, `make e2e-fixtures`,
  `make e2e ARGS="tests/tournois.spec.ts tests/tournoi.spec.ts tests/calendrier.spec.ts tests/accueil.spec.ts tests/compte.spec.ts"` :
  les échecs sont les tests vus en échec.
- [ ] **Étape 2** : adapter ; puis, lus seulement :
  `tests/{jeu,jeux,joueur,joueurs,team,teams,federation,parcours-4a,parcours-4b,parcours-4c,parcours-5a}.spec.ts`.
  Un échec hors du lot se signale.
- [ ] **Étape 3** : tout vert ; commit `test(web): adapte les parcours à la démonstration de l'inscription`.

---

### Tâche 6 : vérification du lot

**Fichiers :** aucun nouveau.

- [ ] `make lint` et `make typecheck` verts ; `make test-cible T=apps/api`.
- [ ] `make coverage-diff BASE=feature/inscription` : 100 % (pas en même temps que `test-cible`).
- [ ] `make check-generated` et `make migrations-check` (sans changement).
- [ ] `make demo` deux fois : réussite ; durée notée avant la tâche 1 puis ici (au plus 10 s de plus).
- [ ] e2e de la tâche 5 et `make poids` verts, plafonds inchangés.
- [ ] Contrôle visuel à 375, 768, 1024, 1440 et 1920 px, FR et EN : `/tournois`, le calendrier, l'accueil, les fiches de
  l'Étape 4, de la Coupe du Bénin et de la MLBB Cup.
- [ ] Périmètre : `make devteam-perimetre LOT=3-demonstration PLAN=docs/superpowers/plans/inscription/3-demonstration.md BASE=origin/feature/inscription` ;
  attendu : « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes, résultats, durées de `make demo`,
  points à signaler.
