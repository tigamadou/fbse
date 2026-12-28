# Démonstration des comptes — Plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche, tests d'abord.

**Objectif** : les données du § 12 : un compte fictif par état que les lots 11 à 14 doivent montrer, des profils non
réclamés, une réclamation dans chaque état, un QR valable, deux profils à fusionner ; relançable, en local seulement.

**Architecture** : modules `demo` enchaînés par appel, sans dépendre de l'ordre de `donnees_demo` :
`comptes/demo.py` (comptes) ← `accords/demo.py` (accords) ← `reclamations/demo.py` (réclamations et QR).
`joueurs/demo_comptes.py` (profils non réclamés) et `inscriptions/demo_comptes.py` (leurs résultats) sont chargés par
eux. Écritures par les services des lots 1 à 4. 
**Spec** : `docs/superpowers/specs/2026-12-28-5a-comptes.md` (§ 5, 6, 8, 12, 13 et § 16 « Organisation du travail » ;
elle fait autorité). Plan de la mission `comptes`, lot `6-demonstration` sur 16.

## Exécution

- **Mission** : `comptes` · **Issue** : à compléter au lancement
- **Branche** : `feature/comptes-6-demonstration` · **Base** : `feature/comptes` · **Profil** : complet
- **Dépendances** (à fusionner avant) : `4-vie-du-compte`, `17-connexion-externe`.
- `make` se lance dans le worktree du lot.
- En exécution automatisée, un commit d'une ligne par tâche (Conventional Commits en français, sans numéro d'issue, sans
  trailer, **jamais de mention de co-auteur IA**) ; sinon aucun commit sans demande. Jamais de commit sur `develop`, `main` ou `feature/comptes`, ni `--force`, ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Profils non réclamés et leurs résultats · `feature/comptes-6-demonstration`
- [ ] **Tâche 2** Comptes de démonstration, âges relatifs, garde locale
- [ ] **Tâche 3** Accords du responsable légal
- [ ] **Tâche 4** Réclamations et QR
- [ ] **Tâche 5** Chargement complet, tests existants et documentation
- [ ] **Tâche 6** Vérification du lot

> Reprise : (vide)

Cocher après tests verts ; interruption : noter l'étape et les fichiers sous `> Reprise`.

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- `e2e/outils/mailpit.ts` est créé ici ; les lots 11 à 13 et 16 l'emploient.
- Ajoutés : tests de `accueil` et de `jeux`, `federation.spec.ts`, `teams/demo*`. Le mineur avec accord a tout en base (nom, photo, gamertags, team), pour prouver que rien ne sort ; ajouter un mineur sans accord et un accord retiré.
- QR fixes : un par largeur et par mode (dix), plus un expiré, sur des profils distincts, par `creer_qr(joueur, code=…)`. Un compte aux CGU anciennes.
- Le compte « non confirmé » est recréé à chaque chargement (il disparaît à 7 jours). Reprendre les tests 4a à 4c qui supposaient « Jeunes : tout masqué ».

## Fichiers du lot (exclusifs)

- `apps/api/apps/comptes/demo*.py`
- `apps/api/apps/accords/demo*.py`
- `apps/api/apps/reclamations/demo*.py`
- `apps/api/apps/joueurs/demo*.py`
- `apps/api/apps/tournois/demo*.py`
- `apps/api/apps/inscriptions/demo*.py`
- `apps/api/apps/comptes/tests/test_demo*.py`
- `apps/api/apps/accords/tests/test_demo*.py`
- `apps/api/apps/reclamations/tests/test_demo*.py`
- `apps/api/apps/joueurs/tests/test_demo*.py`
- `apps/api/apps/tournois/tests/test_demo*.py`
- `apps/api/apps/inscriptions/tests/test_demo*.py`
- `apps/api/apps/chiffres/tests/test_chargement.py`
- `apps/web/e2e/tests/joueurs.spec.ts`
- `apps/web/e2e/tests/joueur.spec.ts`
- `apps/web/e2e/tests/accueil.spec.ts`
- `docs/comptes-de-demonstration.md` [nouveau]
- `docs/superpowers/plans/comptes/6-demonstration.md` (ce plan : Avancement)
- `apps/api/apps/accueil/tests/test_demo.py`
- `apps/api/apps/jeux/tests/test_demo.py`
- `apps/api/apps/teams/demo*.py`
- `apps/api/apps/teams/tests/test_demo*.py`
- `apps/web/e2e/tests/federation.spec.ts`
- `apps/web/e2e/outils/mailpit.ts`

## Fichiers en lecture seule

Tout le reste, dont les modèles, services, signaux, tâches et `lecture` des apps, `apps/noyau/**`, `config/**`,
`apps/web/src/**`, `scripts/**`. Besoin d'y toucher → **s'arrêter, le signaler**.

## Arbitrages à obtenir avant le lancement

- **A1** : deux tests hors des globs cassent à coup sûr (le nombre de joueurs affichables change) :
  `apps/api/apps/accueil/tests/test_demo.py` et `apps/web/e2e/tests/federation.spec.ts`. Proposition : le § 16 les
  donne à ce lot, pour ces seuls nombres. Sans cet accord, le lot ne peut pas être vert.
- **A2** : lot 3, `creer_qr(joueur, *, code: str | None = None)` : un code imposé, réservé à la démonstration, remplace
  le QR précédent de ce joueur (48 h, non utilisé). Sans cela, ni le lot 13 ni personne ne peut essayer `/r/<code>`
  avant la 6b : le code n'est gardé qu'en empreinte.
- **A3** : lot 1, `confirmer_compte(utilisateur) -> Utilisateur`, mêmes effets que `confirmer(jeton)` (la 5b en aura
  besoin, § 5). Repli : créer le jeton par `jetons.creer` avec l'usage et la cible du lot 1, puis `confirmer`.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM ; fabriques pour les données ; aucune
  horloge simulée : `jour` est un paramètre. Jamais modifier le code de production pour un test (le signaler). 100 % du
  code modifié couvert. Ni `retry` ni attente fixe. Commandes par `make` (et `git`).
- `mypy` strict, `ruff` avec les règles `S` (le mot de passe de démonstration porte un `noqa: S105` commenté),
  `pytest` avec `filterwarnings = error`.
- Écritures par les services ; directe seulement sans service (date de naissance réalignée, acceptation ancienne),
  suivie de `visibilite.a_change(joueur)` si un profil est touché.
- Ni migration, route ou dépendance.
- **Dépôt public** : tout est inventé ; adresses en `@demo.example` (responsables : `@parent.example`) ; aucun vrai nom,
  numéro, clé ni capture. Aucun nom sur un mineur (prénom et nom du **responsable** inventés seulement).
- **Local seulement** : `comptes.demo.charger` refuse (`CommandError`, avant toute écriture) si
  `settings.FBSE_ENV != "local"`, même appelé hors de `donnees_demo`. `accords` et `reclamations` passent par lui
  d'abord. Aucun code de production ne lit le mot de passe.
- Aucun numéro de version légale écrit ; la version en vigueur est lue en base.
- Dates toutes relatives à `jour` (`J`, par défaut `timezone.localdate()`, heure du Bénin).

## À vérifier au lancement

Lire les services fusionnés avant la tâche 1 ; un écart se signale.

- `comptes.services.creer_compte(donnees)`, champs de `DonneesCompte` (dont l'e-mail du responsable).
- `comptes.services.confirmer_compte(utilisateur)` (A3), ou usage et cible des jetons de confirmation.
- `comptes.services.suspendre(utilisateur)`, `changer_pseudo(utilisateur, pseudo)`, `lier_service(...)`.
- Le moment où le joueur est créé (à la création ou à la confirmation) et si `compte_confirme` part en `on_commit`.
- Liste des pseudos réservés ou interdits : les pseudos ici y échappent.
- `comptes.models.Acceptation` (contrainte d'unicité par document).
- `accords.services.demander`, `donner`, `retirer` (arguments) et leur effet sur les inscriptions à venir.
- `reclamations.services.demander`, `examiner`, `accepter`, `refuser(motif)` (arguments, liste des motifs).
- `reclamations.services.creer_qr(joueur, code=…)` (A2) et la forme admise d'un code (128 bits au moins).
- `comptes.suppression.demander(utilisateur)`.
- `joueurs.visibilite.a_change(joueur)`.
- Un compte suspendu ou en attente de suppression reste-t-il affichable (supposé : oui).
- `inscriptions.services.inscrire` accepte l'origine `federation` sur un tournoi terminé.
- `tournois.demo.charger(jour)` ; nombres réels de tournois (supposé 37), de joueurs (115) et de teams (21).

## Points de revue

1. **Mineurs** : attente, retrait et non confirmé absents partout ; accord donné : pseudo, jeux, résultats seuls.
2. **Dates** : âges relatifs au jour du chargement, 29 février compris.
3. **Relance** : ni doublon ni erreur, même un autre jour ou après les purges du lot 4 (non confirmé à 7 jours, accord en
   attente à 30, suppression à 14) : ce qui a disparu est recréé.
4. **Hors local** : aucune écriture ; ni mot de passe ni code de QR utilisables ailleurs.
5. **Liens secrets** : aucun jeton imprimé ni journalisé.
6. **Durée** : `donnees_demo` sert aux tests et à `make poids` ; le hachage des mots de passe coûte.
7. Aucun test affaibli.

---

### Tâche 1 : profils non réclamés et leurs résultats

**Fichiers :** créer `joueurs/demo_comptes.py`, `inscriptions/demo_comptes.py` ; modifier `tournois/demo.py` ; tests
`joueurs/tests/test_demo_comptes.py`, `inscriptions/tests/test_demo_comptes.py`, `tournois/tests/test_demo.py`.

**Interfaces :**

```python
# joueurs/demo_comptes.py
def charger() -> dict[str, Joueur]: ...            # par pseudo ; crée les absents, n'écrit rien sinon
# inscriptions/demo_comptes.py
def charger(jour: date | None = None) -> None: ... # tournois.demo.charger(jour) + profils ; puis inscrit
```

Six majeurs non masqués (nom et département inventés), par `enregistrer_joueur` :

| Pseudo | Jeu | Sert à |
|---|---|---|
| `Kpakpa_Junior` (Mono) | eFootball | profil libre, écrans 33a et 33b : **aucune réclamation** |
| `Ancien_Ganvie` | eFootball | réclamation envoyée ; fusion à montrer |
| `Sable_Popo` | Tekken 8 | réclamation en examen |
| `Karite_Kandi` | eFootball | réclamation acceptée |
| `Palmier_Allada` | Clash Royale | réclamation refusée |
| `Cauri_Nikki` | Tekken 8 | QR de réclamation |

Aucun pseudo ni nom ne contient `sena`, `mawuena`, `ayaba`, `kpakpato`, `rodrigue`, `ahouansou`, `houessou`,
`vodounon` (recherches des tests e2e).

Un tournoi ajouté : `efootball-mono-cup-3`, « eFootball Mono Cup #3 » (maquette 33a), eFootball, `J − 27` (13 septembre
si `J` = 10 octobre 2026), terminé, **communautaire** (ni officiel ni homologué : aucun classement ne bouge), lieu en
texte (Lokossa, Mono), sans image, lieu rattaché ni communauté, sans bracket. Inscrits : `Kpakpa_Junior`,
`Ancien_Ganvie`, `Karite_Kandi`, `Cauri_Nikki` (origine `federation`). Une inscription présente, tous états, n'est pas
recréée.

- [ ] **Étape 1** : tests, vus en échec (`charger(date(2026, 10, 10))`) :
  - `test_six_profils_non_reclames` : six joueurs affichables, sans compte ; relance sans `INSERT`, `UPDATE`, `DELETE`.
  - `test_la_mono_cup` : terminé, `fin == date(2026, 9, 13)`, quatre inscrits, label communautaire.
  - tournois : total relevé au lancement `+ 1` (37 → 38), un terminé de plus, autres statuts inchangés ; les tests 4a à
    4c (Tekken 8, calendrier, classements) passent sans autre changement.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/joueurs apps/api/apps/inscriptions apps/api/apps/tournois apps/api/apps/classements apps/api/apps/circuits"` ;
  commit `feat(joueurs): ajoute les profils de démonstration à réclamer`.

---

### Tâche 2 : comptes de démonstration

**Fichiers :** créer `comptes/demo.py`, `comptes/demo_ages.py`, `comptes/tests/test_demo.py`,
`comptes/tests/test_demo_ages.py`.

**Interfaces :**

```python
# comptes/demo_ages.py
def naissance(jour: date, ans: int) -> date: ...          # âge `ans` à `jour`, à 100 jours de tout anniversaire
def majeur_demain(jour: date) -> date: ...                # 18e anniversaire à jour + 1 (règle du 29 février)
# comptes/demo.py
MOT_DE_PASSE = "Lagune-Demo-2026"                         # un seul endroit ; documenté
def charger(jour: date | None = None) -> None: ...        # garde locale, jeux, puis les comptes
def compte(nom: str) -> Utilisateur: ...                  # f"{nom}@demo.example", pour accords et reclamations
```

| `@demo.example` | Pseudo | Âge | État posé par ce module |
|---|---|---|---|
| `majeur` | `Lynx_Cotonou` | 25 | complet : nom, département, photo (`photo_demo`), deux jeux, gamertags ; Google lié |
| `mineur-accord` | `Perle_Ouidah` | 15 | confirmé ; un jeu (accord : tâche 3) |
| `mineur-attente` | `Criquet_Porto` | 14 | confirmé |
| `mineur-retrait` | `Comete_Parakou` | 16 | confirmé |
| `bientot-18` | `Faucon_Abomey` | 17, 18 demain | confirmé ; un jeu |
| `non-confirme` | `Brise_Lokossa` | 22 | jamais confirmé |
| `demande-envoyee` | `Rafale_Sud` | 24 | confirmé |
| `demande-examen` | `Vague_Nokoue` | 21 | confirmé |
| `demande-acceptee` | `Tigre_Calavi` | 23 | confirmé |
| `demande-refusee` | `Nuage_Nord` | 27 | confirmé ; a changé de pseudo (`pseudo_modifiable_le` rempli) |
| `suppression` | `Baobab_Djougou` | 30 | suppression demandée |
| `cgu` | `Iroko_Save` | 26 | acceptation des CGU d'une version qui n'est pas en vigueur (`cgu_a_accepter`) |
| `suspendu` | `Pirogue_Ganvie` | 28 | suspendu |

Langue `en` pour `demande-refusee`, `fr` ailleurs. Le profil du compte vient du
service (création puis confirmation, A3) ; les champs de fiche des majeurs par `enregistrer_joueur`.

Relance : compte retrouvé par son adresse. Présent : seule la date de naissance est recalculée (les âges restent vrais
un autre jour), avec `a_change` ; état, mot de passe et sessions ne sont pas touchés. Absent (purgé) : recréé. Un état
modifié à la main ou par un test n'est pas rétabli : la documentation le dit.

- [ ] **Étape 1** : tests, vus en échec :
  - `test_les_ages` (paramétré) : `J` = 10 octobre 2026, 28 février 2027, 29 février 2028, 31 décembre : âge attendu à
    `J` ; `majeur_demain` : `age(le=J) == 17` et `age(le=J + 1) == 18`. Le 28 février d'une année bissextile, personne
    n'a 18 ans le 29 : la fonction rend le 1er mars (majeur dans deux jours), assertion dédiée.
  - `test_refuse_hors_local` : `override_settings(FBSE_ENV="production")` → `CommandError`, zéro utilisateur.
  - `test_les_comptes` : treize adresses ; `authentifier(courriel, MOT_DE_PASSE, ip)` réussit pour le majeur ;
    `confirme_le` nul pour le seul `non-confirme` ; âges ; `suspendu_le` non nul ; suppression demandée.
  - `test_aucun_mineur_nomme` : les quatre profils mineurs ont `prenom == nom == ""`.
  - `test_relance` : deux fois à `J` : mêmes clés, aucune écriture ; à `J + 3` : mêmes clés, `bientot-18` toujours à un
    jour de ses 18 ans.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/comptes` ; commit
  `feat(comptes): charge les comptes de démonstration`.

---

### Tâche 3 : accords

**Fichiers :** créer `accords/demo.py`, `accords/tests/test_demo.py` ; modifier `inscriptions/demo_comptes.py`.

`charger(jour)` : `comptes.demo.charger(jour)`, `inscriptions.demo_comptes.charger(jour)`, puis pour chaque mineur :
l'accord du signal, ou `demander(…, "<nom>@parent.example")` s'il n'existe pas, puis l'état voulu s'il n'est pas atteint :

| Compte | État |
|---|---|
| `mineur-accord`, `bientot-18` | `donne` (responsable inventé, lien « parent ») |
| `mineur-attente` | `attendu` |
| `mineur-retrait` | `donne`, inscription à venir, puis `retire` |

`inscriptions.demo_comptes` gagne `inscrire_compte(joueur, slug)` : `Perle_Ouidah` à `efootball-mono-cup-3` (profil
réduit **avec un résultat**) et à `monthly-fighting-game-10` ; `Comete_Parakou` à `monthly-fighting-game-10` avant le
retrait (inscription annulée par le retrait). Aucun rattachement à une team (voir Rapport).

- [ ] **Étape 1** : tests (`charger(date(2026, 10, 10))`, sans préalable) :
  - `test_les_etats` : `donne`, `donne`, `attendu`, `retire`.
  - `test_les_trois_cas` : `RegleMineurs.cas` : `REDUIT` pour accord et `bientot-18`, `RETENU` pour attente et retrait ;
    `affichables()` suit ; `public(joueur)` de `Perle_Ouidah` : nom, département, photo, gamertags vides.
  - `test_le_retrait_annule_l_inscription` : absente des inscriptions comptées.
  - `test_relance` : aucune écriture dans `accords` ni `inscriptions`, à `J` puis `J + 3`.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/accords apps/api/apps/inscriptions"` ; commit
  `feat(accords): pose les accords de démonstration`.

---

### Tâche 4 : réclamations et QR

**Fichiers :** créer `reclamations/demo.py`, `reclamations/tests/test_demo.py`.

```python
CODE_QR = "..."                                       # fixe, à la forme du lot 3 ; documenté ; local seulement (garde)
def charger(jour: date | None = None) -> None: ...    # accords.demo.charger(jour) d'abord
```

| Compte | Profil visé | État (services dans cet ordre) |
|---|---|---|
| `demande-envoyee` | `Ancien_Ganvie` | `demander` |
| `demande-examen` | `Sable_Popo` | `demander`, `examiner` |
| `demande-acceptee` | `Karite_Kandi` | `demander`, `accepter` |
| `demande-refusee` | `Palmier_Allada` | `demander`, `refuser` (motif « identifiant de jeu ») |

Sans capture. Fusion : `Rafale_Sud` est inscrit à `monthly-fighting-game-10` et `Ancien_Ganvie` à la Mono Cup :
deux tournois différents, `apercu_fusion` sans conflit. Un compte qui a déjà une réclamation n'en dépose pas d'autre
(limite de trois par mois). QR sur `Cauri_Nikki`, recréé à chaque chargement tant que le profil est non réclamé
(48 h, usage unique) ; réclamé, rien n'est fait.

- [ ] **Étape 1** : tests :
  - `test_une_reclamation_par_etat` : les quatre états, chacune sur le bon profil.
  - `test_l_acceptee_est_fondue` : le compte `demande-acceptee` porte `Karite_Kandi`, qui garde sa Mono Cup.
  - `test_deux_profils_a_fusionner` : `apercu_fusion(Ancien_Ganvie, Rafale_Sud)` : sans conflit, deux tournois.
  - `test_kpakpa_junior_reste_libre` : aucun compte, aucune réclamation.
  - `test_le_qr` : `CODE_QR` désigne `Cauri_Nikki` ; après une relance il reste valable ; après
    `reclamer_par_qr`, une relance ne lève rien et ne recrée rien.
  - `test_relance` : aucune écriture dans les tables de `reclamations` hors renouvellement du QR.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/reclamations` ; commit
  `feat(reclamations): charge les réclamations et le QR de démonstration`.

---

### Tâche 5 : chargement complet, tests existants, documentation

**Fichiers :** `chiffres/tests/test_chargement.py`, les trois `.spec.ts`, `docs/comptes-de-demonstration.md`,
`reclamations/tests/test_demo.py`.

Effets attendus après `donnees_demo` : joueurs affichables `115 → 130` (6 profils libres ; `majeur`, `mineur-accord`,
`bientot-18`, `demande-envoyee`, `demande-examen`, `demande-refusee`, `suppression`, `cgu`, `suspendu`) ; teams 21
inchangées ; tournois 37 → 38. Le nombre exact suit la règle réelle (suspendu, suppression).

| Fichier | Changement |
|---|---|
| `chiffres/tests/test_chargement.py` | nombre de tournois `+ 1` |
| `accueil.spec.ts` | `toEqual([…])` des joueurs et teams, et le `toHaveText` des joueurs |
| `joueur.spec.ts` | `Criquet_Porto`, `Comete_Parakou`, `Brise_Lokossa` : 404 (fiche, API, `etats`), absents de l'annuaire ; `Perle_Ouidah` : 200, ni `.c-profile-header__nom`, ni département, ni gamertags. `NON_AFFICHABLES` exige une team : test séparé, sans affaiblir l'existant |
| `joueurs.spec.ts` | attendus lus dans l'API : lancer ; ne changer que ce qui échoue |
| `accueil/tests/test_demo.py`, `federation.spec.ts` | A1 |

`docs/comptes-de-demonstration.md` : chargement (`make demo`), « local seulement », mot de passe, table des adresses et
de leur état, profils libres, adresse `/r/<CODE_QR>` (48 h), ce qu'une relance rétablit ou non, faux Google et Discord.

- [ ] **Étape 1** : test `test_donnees_demo_deux_fois` (`call_command("donnees_demo")` deux fois, treize comptes, quatre
  réclamations) ; `make test-cible T=apps/api` ; l'échec de `test_chargement` est le test vu en échec.
- [ ] **Étape 2** : adapter les tests, écrire la documentation (comparée au code à la relecture).
- [ ] **Étape 3** : `make agent-up LOT=6-demonstration PROFIL=complet BASE=feature/comptes`, jeton e2e,
  `make e2e-fixtures`, `make e2e ARGS="tests/joueurs.spec.ts tests/joueur.spec.ts tests/accueil.spec.ts tests/federation.spec.ts"` ;
  puis, lus seulement : `tests/{jeu,jeux,tournois,tournoi,calendrier,resultats,teams,team,classements,qr,partage,liens}.spec.ts`
  (ceux qui existent). Un échec hors du lot se signale.
- [ ] **Étape 4** : tout vert ; commit `test(web): adapte les parcours à la démonstration des comptes`.

---

### Tâche 6 : vérification du lot

- [ ] `make lint`, `make typecheck` et `make test-cible T=apps/api` verts.
- [ ] `make coverage-diff BASE=feature/comptes` : 100 % (pas en même temps que `test-cible`).
- [ ] `make check-generated` et `make migrations-check` (sans changement).
- [ ] `make demo` deux fois : réussite, durées notées (avant la tâche 1 pour référence ; au plus 15 s de plus).
- [ ] e2e de la tâche 5 et `make poids` verts, plafonds inchangés.
- [ ] Contrôle visuel à 375, 768, 1024, 1440 et 1920 px, FR et EN : `/joueurs`, l'accueil, `/joueurs/perle_ouidah`,
  `/joueurs/kpakpa_junior`.
- [ ] Périmètre : `make devteam-perimetre LOT=6-demonstration PLAN=docs/superpowers/plans/comptes/6-demonstration.md BASE=origin/feature/comptes` ;
  attendu : « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, commits, commandes, résultats, points à signaler (dont : profil réduit sans team).
