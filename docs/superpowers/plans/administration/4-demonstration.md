# Démonstration de l'administration — Plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases `- [ ]`.

**Objectif** : les données du § 13 : un compte de panel par rôle et pour le droit de commission, un invité, un suspendu,
des comptes réservés aux tests qui écrivent, un article dans chaque état, une version légale en brouillon, un journal de
deux semaines ; relançables, en local seulement.

**Architecture** : `administration/demo.py` [nouveau] pose les comptes par les services du lot 1 ;
`administration/demo_journal.py` [nouveau] écrit le journal par `journal.inscrire` ; `parametres/demo.py` [nouveau] ouvre
le site ; `actualites/demo.py` et `legal/demo.py` gagnent leurs états. Chaque module appelle ses préalables, sans
dépendre de l'ordre de découverte de `donnees_demo`.

**Stack** : Django 6.1, PostgreSQL 18, pytest ; Playwright.

**Spec** : `docs/superpowers/specs/2026-12-28-6a-administration-socle-contenus.md` (§ 5, 6, 8, 10, 13 et § 17
« Organisation du travail » ; elle fait autorité). Plan de la mission `administration`, lot `4-demonstration` sur 18.
Plans amont à lire, avec leurs « Arbitrages reçus » : `administration/1-acces.md`, `2-parametres.md`, `3-contenus.md`,
`17-textes-legaux.md`, `comptes/6-demonstration.md`, `inscription/3-demonstration.md`.

## Exécution

- **Mission** : `administration` · **Issue** : à compléter au lancement
- **Branche** : `feature/administration-4-demonstration` · **Base** : `feature/administration` · **Profil** : complet
- **Dépendances** (à fusionner avant) : `2-parametres`, `17-textes-legaux`, `19-contenus-federation`.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- Un commit d'une ligne par tâche sur la branche du lot (Conventional Commits en français, sans numéro d'issue, sans
  trailer, **jamais de mention de co-auteur IA**). Jamais sur `develop`, `main` ou `feature/administration`, ni
  `--force`, ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Comptes du panel, garde locale · `feature/administration-4-demonstration`
- [ ] **Tâche 2** Un article dans chaque état, avec des versions
- [ ] **Tâche 3** Version légale en brouillon
- [ ] **Tâche 4** Journal de deux semaines
- [ ] **Tâche 5** Paramètres : site ouvert en local
- [ ] **Tâche 6** Chargement complet, tests existants, documentation
- [ ] **Tâche 7** Vérification du lot

> Reprise : (vide)

Cocher une case **seulement après tests verts**. Interruption : noter ici `> Reprise :` l'étape, les fichiers et la suite.

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Attend aussi les lots 17 et 19.
- Brouillon légal de démonstration : numéro 1.0, jamais publié ; aucun numéro en 0.x.
- Comptes réservés aux tests, par largeur, pour chaque rôle : super administrateur, modérateur, organisateur, rédacteur.
- Reçoit les tests de démonstration de `reclamations`, `accords` et `inscriptions` qui comptent tous les utilisateurs : ils comptent les seules adresses de leur module.
- `make demo` remet la maintenance à « ouvert ».

## Fichiers du lot (exclusifs)

- `apps/api/apps/administration/demo*.py` [nouveau]
- `apps/api/apps/parametres/demo*.py` [nouveau]
- `apps/api/apps/actualites/demo*.py`
- `apps/api/apps/legal/demo*.py`
- `apps/api/apps/comptes/demo*.py` (permis par la spec ; aucune modification prévue)
- `apps/api/apps/administration/tests/test_demo*.py` [nouveau]
- `apps/api/apps/parametres/tests/test_demo*.py` [nouveau]
- `apps/api/apps/actualites/tests/test_demo*.py`
- `apps/api/apps/legal/tests/test_demo*.py`
- `apps/api/apps/comptes/tests/test_demo*.py`
- `apps/api/apps/chiffres/tests/test_chargement.py`
- `apps/web/e2e/tests/accueil.spec.ts`
- `apps/web/e2e/tests/actualites.spec.ts`
- `docs/comptes-de-demonstration.md`
- `docs/superpowers/plans/administration/4-demonstration.md` (ce plan : Avancement)

Règle commune des nouveaux composants : sans objet, aucun composant.
- `apps/api/apps/reclamations/tests/test_demo*.py`
- `apps/api/apps/accords/tests/test_demo*.py`
- `apps/api/apps/inscriptions/tests/test_demo*.py`

## Fichiers en lecture seule

Tout le reste, dont les modèles, services, `journal`, `droits` et `lecture` des apps, `apps/noyau/**`, `config/**`,
`apps/web/src/**`, `apps/web/e2e/outils/**`, `apps/web/poids/**`, `apps/api/apps/legal/contenus/**` et `scripts/**`.
Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## À vérifier au lancement

Lire les services fusionnés avant la tâche 1. Un nom différent se suit ; une capacité absente se signale, sans écriture
directe qui la remplace.

- `administration.services.creer_premier(courriel) -> str` (jeton, derrière `make admin-premier`), et son comportement
  quand un super administrateur existe déjà.
- `administration.services.inviter(courriel, role, par) -> str` (jeton) et
  `accepter_invitation(jeton, mot_de_passe) -> Utilisateur` : sans `Joueur`, compte confirmé ; champ du nom (`Moi.nom`).
- `administration.services.nommer_commission(utilisateur, par)` et les e-mails qu'il envoie.
- Valeurs des rôles (supposées `super-admin`, `moderateur`, `organisateur`, `redacteur`) et moyen de lire le rôle.
- `administration.droits.autorise`, `commission`, `Permission`.
- `administration.journal.inscrire(…, reserve=…, le: datetime | None = None)` : **`le` manque au contrat** ; il faut
  qu'il soit accepté en local seulement. Nom du modèle, des champs de date et d'auteur ; forme des `action`.
- `comptes.services.suspendre(utilisateur)` ; `comptes.demo.MOT_DE_PASSE`.
- `parametres.lecture.lire()`, `maintenance()` ; `parametres.services.modifier("maintenance", donnees, par)` : noms des
  champs ; `modifier` écrit-il lui-même au journal ; valeur d'une base locale neuve.
- `actualites.services.enregistrer_brouillon`, `versions(article)`, `programmer(article, le)` : signatures ; un
  programmé est-il un nouvel état ou un publié à date future ; `publier` refuse-t-il encore une date future.
- `legal.services` : brouillon (`enregistrer_version` existe) ; un seul brouillon par document ?
- Lot 17 fusionné : `demo.EDITIONS` finit par la confidentialité 0.10 et `test_demo.py` attend 20 versions.
- Nombre d'articles de `actualites.demo` (24 aujourd'hui).

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM ; fabriques pour les données ; aucune
  horloge simulée : `jour` est un paramètre. Jamais modifier le code de production pour un test (le signaler). 100 % du
  code modifié couvert. Ni `retry` ni attente fixe. Commandes par `make` (et `git`).
- `mypy` strict, `ruff` avec les règles `S`, `pytest` avec `filterwarnings = error`.
- **Local seulement** : `administration.demo.charger`, `demo_journal.charger` et `parametres.demo.charger` lèvent
  `CommandError` avant toute écriture si `settings.FBSE_ENV != "local"`, même appelés hors de `donnees_demo`.
- Écritures par les services. Sur le journal : **insertions seulement**, par `inscrire` ; aucun `update`, `delete`,
  SQL, déclencheur désactivé ni `bulk_create`.
- **Dépôt public** : tout est inventé ; adresses en `@demo.example` ; aucun secret, aucun serveur SMTP ni identifiant.
- Aucun numéro de version légale écrit en dehors des éditions déjà présentes : celui du brouillon est calculé.
- Ni migration, route ni dépendance. Dates relatives à `jour` (`J`), heure `Africa/Porto-Novo`.

## Points de revue

1. **Hors local** : aucune écriture, et le mot de passe de démonstration n'ouvre rien ailleurs.
2. **Droits** : le super administrateur `super` n'est pas de la commission ; aucun compte ne s'y nomme lui-même.
3. **Journal** : immuabilité intacte ; ni mot de passe, ni jeton, ni donnée de mineur, ni contenu de signalement.
4. **Relance** : ni doublon ni erreur, même un autre jour ; une invitation périmée est refaite ; un compte modifié par
   un test n'est pas rétabli.
5. **Fuites publiques** : aucun administrateur n'a de profil ; brouillons, article programmé et version non publiée
   restent invisibles ; aucun total public ne bouge.
6. **Durée** : `donnees_demo` sert à de nombreux tests et à `make poids` ; 17 mots de passe hachés.
7. **Numéro du brouillon** : il ne doit bloquer aucune édition publiée ensuite.
8. Aucun test affaibli.

## Les comptes

| `@demo.example` | Rôle | État |
|---|---|---|
| `super` | super administrateur | sans la commission |
| `moderateur`, `organisateur`, `redacteur` | le rôle du même nom | actif |
| `commission` | modérateur | membre de la commission, nommé par `super` |
| `invite` | rédacteur | invitation en attente, e-mail dans Mailpit |
| `suspendu` | rédacteur | suspendu |
| `essai-375`, `-768`, `-1024`, `-1440`, `-1920` | super administrateur | **réservés** aux e2e qui écrivent |
| `essai-redacteur-375` … `-1920` | rédacteur | **réservés** de même |

Les quatre rôles et la commission couvrent les quatorze permissions ; les cases gardent leur valeur d'origine. Les
comptes réservés vont par largeur (projets Playwright) : un nouveau code annule le précédent, deux projets ne partagent
donc pas un compte. Deux fichiers e2e d'une même largeur qui se connectent en même temps au même compte restent à
arbitrer par les lots d'écrans (session enregistrée par projet).

---

### Tâche 1 : comptes du panel

**Fichiers :** créer `administration/demo.py`, `administration/tests/test_demo.py`.

**Interfaces :**

```python
# administration/demo.py
LARGEURS = (375, 768, 1024, 1440, 1920)
def charger(jour: date | None = None) -> None: ...   # garde locale ; comptes ; puis demo_journal (tâche 4)
def compte(nom: str) -> Utilisateur: ...             # f"{nom}@demo.example" ; employé par les démonstrations de la 6b
```

- Consomme : services du lot 1, `suspendre`, `comptes.demo.MOT_DE_PASSE` (seul endroit où le mot de passe est écrit).
- `super` d'abord (`creer_premier`, ou invité par un super administrateur déjà là), puis les autres invités par lui.
- Relance : compte retrouvé par son adresse, rien n'est réécrit. `invite` : nouvelle invitation seulement si aucune n'est
  en cours.

- [ ] **Étape 1** : tests, vus en échec :
  - `test_refuse_hors_local` : `override_settings(FBSE_ENV="production")` → `CommandError`, aucun `Utilisateur`.
  - `test_un_compte_par_role` : les rôles du tableau ; pour chaque `Permission`, au moins un compte actif `autorise`.
  - `test_la_commission` : `commission(compte("commission"))` vrai ; faux pour `super` et tous les autres.
  - `test_invite_et_suspendu` : aucun `Utilisateur` pour `invite`, une invitation en cours ; `suspendu_le` non nul et
    `autorise` faux sur chaque permission.
  - `test_les_reserves` : dix comptes actifs, hors commission.
  - `test_aucun_profil` : `joueur is None` pour tous ; `authentifier(…, MOT_DE_PASSE, ip)` réussit pour `super`.
  - `test_relance` : deux fois : mêmes clés, aucune écriture, aucun e-mail de plus.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/administration` ; cocher ; commit
  `feat(administration): charge les comptes de démonstration du panel`.

---

### Tâche 2 : un article dans chaque état

**Fichiers :** modifier `actualites/demo.py`, `actualites/demo_articles.py`, `actualites/tests/test_demo.py`.

Les quatre états existent : publié, brouillon (`projet-de-calendrier-2027`), programmé (`finale-nationale-le-programme`,
2099), retiré (`ancien-appel-aux-benevoles`). Deux ajouts seulement, **sans nouvel article** :

- le programmé passe par `programmer(article, le)` ;
- le brouillon reçoit par `enregistrer_brouillon` une seconde rédaction (chapô et un paragraphe changés), pour que
  « restaurer » ait de quoi faire. Rien si `len(versions(article)) >= 2`.

- [ ] **Étape 1** : tests :
  - `test_charger_sur_base_vide` inchangé : 24 articles, 21 visibles, mêmes slugs par état.
  - `test_le_brouillon_a_des_versions` : au moins deux, la courante porte la seconde rédaction.
  - `test_le_programme_est_invisible` : `publie_le` futur, absent de `visibles()`, 404 à l'API publique.
  - `test_charger_deux_fois` : ajoute le nombre de versions, inchangé ; charger sur une base où les 24 articles existent
    sans versions les ajoute sans doublon.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/actualites` ; cocher ; commit
  `feat(actualites): prépare les versions et l'article programmé de la démonstration`.

---

### Tâche 3 : version légale en brouillon

**Fichiers :** modifier `legal/demo.py`, `legal/tests/test_demo.py`.

`def charger_brouillon(jour: date | None = None) -> None`, appelé à la fin de `charger()`.

- Document : `mentions-legales`, que ni le lot 17 ni la 5b ne publient.
- Numéro : le mineur de la dernière publiée, plus un, **calculé**.
- Contenu : la publiée reprise par `enregistrer_version`, avec un article de plus (clé `essai-de-redaction`, FR et EN),
  `provisoire=True`, `mis_a_jour_le=J`. Jamais `publier`.
- Rien si le document a déjà un brouillon.

- [ ] **Étape 1** : tests :
  - `test_un_brouillon` : une seule version non publiée, sur `mentions-legales`, supérieure à la publiée.
  - `test_le_site_sert_la_publiee` : `/api/v1/legal/mentions-legales` rend le numéro et les articles publiés, sans
    l'article d'essai, en `fr` et `en`.
  - `test_charger_deux_fois` : le total attendu gagne 1 (20 → 21), lignes identiques.
  - `test_une_edition_prend_la_place_du_brouillon` : `publier_texte` au numéro du brouillon réussit.
  - `test_charger`, `test_charger_sur_une_base_existante` : `etat()` attend la ligne `publiee=False` en plus, construite
    à partir de la publiée, sans numéro nouveau écrit ; les autres assertions restent exactes.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/legal` ; cocher ; commit
  `feat(legal): ajoute une version en brouillon à la démonstration`.

---

### Tâche 4 : journal de deux semaines

**Fichiers :** créer `administration/demo_journal.py`, `administration/tests/test_demo_journal.py` ; modifier
`administration/demo.py`.

`def charger(jour: date | None = None) -> None` : garde locale, `actualites.demo.charger()` et `legal.demo.charger()`
(les objets cités), puis `inscrire(…, le=…)`.

Données : une liste écrite `(jours avant J, heure, auteur, action, objet, avant, apres, reserve)`, une trentaine de
lignes de `J − 14` à `J − 1`, jamais dans le futur :

- connexions et un échec ; une invitation, un changement de rôle, la nomination à la commission ;
- publication et correction d'un article, enregistrement du brouillon légal, un réglage modifié ;
- un changement de mot de passe passé à `inscrire` avec une valeur factice, qui doit ressortir « modifié » ;
- une ligne `reserve=True` (objet : le compte `commission`, sans contenu).

Auteurs : les comptes non réservés. Aucune ligne sur un joueur ou un mineur.

**Relance** : rien si une entrée d'un compte de démonstration est datée d'avant la création de ce compte (seules les
lignes semées le sont). Les entrées que les services écrivent eux-mêmes à l'instant présent ne comptent pas.

- [ ] **Étape 1** : tests (`charger(date(2026, 10, 10))`) :
  - `test_deux_semaines` : dates de 26 septembre au 9 octobre ; au moins dix jours distincts ; au moins trois auteurs.
  - `test_une_entree_reservee` : exactement une parmi les lignes semées.
  - `test_aucun_secret` : ni `MOT_DE_PASSE`, ni la valeur factice dans aucun `avant` ou `apres`.
  - `test_le_journal_reste_immuable` : après chargement, `update` et `delete` d'une ligne échouent toujours.
  - `test_relance` : à `J` puis `J + 3` : même nombre, mêmes clés.
  - `test_refuse_hors_local` : `CommandError`, aucune ligne.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/administration` ; cocher ; commit
  `feat(administration): sème deux semaines de journal de démonstration`.

---

### Tâche 5 : paramètres, site ouvert en local

**Fichiers :** créer `parametres/demo.py`, `parametres/tests/test_demo.py`.

Une base neuve peut démarrer en maintenance (§ 9) : la démonstration, les e2e et `make poids` demandent le site ouvert.
`def charger() -> None` : garde locale, `administration.demo.charger()`, puis, seulement si `maintenance()` est active,
`modifier("maintenance", {…inactive}, par=compte("super"))`. Aucun autre réglage : identité, barème, inscriptions et
destinataires gardent leurs valeurs ; SMTP vide (Mailpit en local) ; aucun accès pilote.

- [ ] **Étape 1** : tests :
  - `test_le_site_est_ouvert` : maintenance activée par le service, puis `charger()` : inactive.
  - `test_sans_maintenance_rien_n_est_ecrit` : aucun `INSERT` ni `UPDATE` dans les tables de `parametres` et du journal.
  - `test_rien_d_autre` : `lire()` égal avant et après, hors maintenance.
  - `test_refuse_hors_local`.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/parametres` ; cocher ; commit
  `feat(parametres): ouvre le site dans les données de démonstration`.

---

### Tâche 6 : chargement complet, tests existants, documentation

**Fichiers :** `chiffres/tests/test_chargement.py`, `administration/tests/test_demo.py`,
`docs/comptes-de-demonstration.md` ; les deux `.spec.ts` seulement s'ils échouent.

**Aucun total public ne change** : pas de profil, de tournoi ni d'article de plus. `test_chargement.py` garde ses nombres
et gagne, après les deux `donnees_demo`, le nombre de comptes à rôle (16, l'invité n'ayant pas de compte) et une seule
version légale non publiée. `accueil.spec.ts` et `actualites.spec.ts` sont lancés, pas retouchés d'office.

Les tests de démonstration qui comptent **tous** les `Utilisateur` changent de 16 ; ceux de `reclamations`, `accords` et
`inscriptions` sont hors du lot : les signaler avec la ligne en échec, proposition : compter les seules adresses de leur
module.

`docs/comptes-de-demonstration.md` gagne une section « Panel » : tableau des comptes, mot de passe (renvoi à la section
existante), code à six chiffres lu dans Mailpit, lien d'invitation, comptes réservés aux tests, `make admin-secours`,
maintenance coupée à chaque `make demo`, ce qu'une relance rétablit.

- [ ] **Étape 1** : assertions de `test_chargement.py`, puis `make test-cible T=apps/api` ; chaque échec dans le
  périmètre est adapté sans affaiblir l'assertion, chaque échec hors périmètre est signalé.
- [ ] **Étape 2** : documentation.
- [ ] **Étape 3** : `make agent-up LOT=4-demonstration PROFIL=complet BASE=feature/administration`, jeton e2e,
  `make e2e-fixtures`, `make e2e ARGS="tests/accueil.spec.ts tests/actualites.spec.ts"` ; puis, lu seulement,
  `tests/legal.spec.ts`.
- [ ] **Étape 4** : tout vert ; cocher ; commit `docs: décrit les comptes de démonstration du panel`.

---

### Tâche 7 : vérification du lot

**Fichiers :** aucun nouveau.

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T=apps/api`.
- [ ] `make coverage-diff BASE=feature/administration` : 100 % (pas en même temps que `test-cible`).
- [ ] `make check-generated` et `make migrations-check` (sans changement).
- [ ] `make demo` deux fois : réussite, durées notées (référence prise avant la tâche 1 ; au plus 15 s de plus).
- [ ] e2e de la tâche 6 et `make poids` verts, plafonds inchangés.
- [ ] Contrôle visuel à 375, 768, 1024, 1440 et 1920 px, FR et EN : accueil, `/actualites`, `/mentions-legales`
  (adresses réelles) : rien n'a changé. Un code de connexion et l'invitation se lisent dans Mailpit.
- [ ] Périmètre : `make devteam-perimetre LOT=4-demonstration PLAN=docs/superpowers/plans/administration/4-demonstration.md BASE=origin/feature/administration` ;
  attendu : « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes, résultats, durées, points à signaler.

Critères du § 14 que ces données permettent d'essayer (prouvés par les lots 1 à 16) : routes par rôle, commission jamais
nommée par soi-même, super administrateur sans droit nominatif, code et invitation, versions d'un article.
