# Administration de la base, API de pilotage — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : sous `/api/v1/admin`, lire le journal et l'exporter, servir le tableau de bord et la recherche du panel,
sans qu'aucune réponse ne dépasse le rôle de la personne ni ne trahisse un signalement.

**Architecture** : journal dans `apps/administration/admin/`, au-dessus de `journal.visibles` ; nouvelle app
`apps/pilotage/` (aucun modèle, aucune migration) pour les chiffres, la courbe, l'activité et la recherche. Lecture
seule, hors l'inscription de l'export au journal.

**Stack** : Django 6.1, DRF, drf-spectacular, PostgreSQL 18, pytest. Aucune dépendance ajoutée.

**Spec** : `docs/superpowers/specs/2026-12-28-6b-administration-competitions-base.md` (§ 4, 8 à 10, 16 « Mission 6c » ;
elle fait autorité), avec la 6a (§ 6, 7, 10, 11). Plan de la mission `administration-base`, lot `6-api-pilotage` sur 16.

**Critères du § 13**, côté API : signalement invisible, compte compris (API, recherche, tableau de bord, journal) ;
chiffres vérifiés par un calcul indépendant ; données des graphiques.

## Exécution

- **Mission** : `administration-base` · **Issue** : à compléter au lancement
- **Branche** : `feature/administration-base-6-api-pilotage` · **Base** : `feature/administration-base` ·
  **Profil** : complet
- **Dépendances** (à fusionner avant) : `16-api-structures`.
- `make` dans le worktree du lot. Un commit par tâche, Conventional Commits en français, une ligne, sans trailer,
  **jamais de mention de co-auteur IA**. Jamais sur `develop`, `main` ou la branche de la mission ; ni `--force` ni
  `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Journal : liste et filtres · `feature/administration-base-6-api-pilotage`
- [ ] **Tâche 2** Journal : export CSV
- [ ] **Tâche 3** Chiffres et courbe
- [ ] **Tâche 4** Tableau de bord : compétitions, jeux, activité, route
- [ ] **Tâche 5** Recherche dans l'administration
- [ ] **Tâche 6** Étanchéité des signalements sur les quatre lectures
- [ ] **Tâche 7** Vérification du lot

> Reprise : (vide)

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Attend le lot 16.
- Chaque route a sa ligne dans `tests/droits_attendus.py` de son app : demandes et reclamations (4), personnes (5), structures (16), administration (6).
- Secret des signalements : hors de la commission, ni liste, ni nombre, ni filtre, ni recherche, ni journal, ni e-mail en échec n'en trahit l'existence ; 404 identique à celui d'une clé inconnue. Aucun numéro qui se suit n'est rendu : `Demande.cle` est un UUID, et les identifiants du journal ne sont pas servis.
- Journal d'un signalement : toujours `reserve=True` ; `ecriture.enregistrer` (6a) n'est jamais employé sur un signalement. L'export du journal ne contient jamais d'entrée réservée, même pour un membre de la commission.
- Compter, lister et chercher des demandes passe par `demandes.lecture.visibles(utilisateur)`, qui tient compte d'un membre écarté.
- Sans le droit MINEURS, mineurs et âges inconnus sont absents des listes, totaux et recherches, et leur fiche répond 404 (`joueurs/admin/visibilite.py`).
- `test_commission_l_exporte` devient « l'export d'un membre n'a aucune entrée réservée ». Un membre de la commission sans droit ADMINISTRATEURS lit les seules entrées réservées ; un super administrateur hors commission ne les voit pas.
- Les comptes de demandes viennent du lot 4, jamais de `pilotage`.

## Fichiers du lot (exclusifs)

- `apps/api/apps/pilotage/**` [nouveau]
- `apps/api/apps/administration/admin/**` [nouveau]
- `apps/api/apps/administration/tests/droits_attendus.py` (ajout à la spec : contrat de la matrice, 6a lot 18)
- `apps/api/openapi.yaml` (généré : `make generate`)
- `apps/web/src/api/schema.d.ts` (généré : `make generate`)
- `docs/superpowers/plans/administration-base/6-api-pilotage.md` (ce plan : Avancement)

Aucun composant.

## Fichiers en lecture seule

Tout le reste du dépôt, dont les modèles, `journal`, `droits` et `routes` d'`administration`. Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## À vérifier au lancement

Lire le code et les « Arbitrages reçus » avant la tâche 1. Un nom différent se suit ; une fonction absente arrête la
tâche.

- `administration.routes.VueAdmin` : `permission` en séquence = « l'une » ; `no-store` appliqué aussi à un `HttpResponse`
- montage de `apps.<domaine>.admin.urls` sous `/api/v1/admin/`, `administration.admin` compris
- `administration.droits.{Permission, autorise, permissions_de, role_de, commission}`
- `administration.journal.{visibles, inscrire}` ; modèle `EntreeJournal` (`le`, `auteur_id`, `auteur_libelle`, `action`,
  `objet_type`, `objet_id`, `objet_libelle`, `avant`, `apres`, `reserve`)
- **format de `objet_type`** (`app.modele` supposé) et valeurs de `action` (connexions comprises)
- index de `EntreeJournal` sur `le` et `(objet_type, objet_id)` : absents, le signaler (modèle hors périmètre)
- `administration.tests.outils.{ouvrir_panel, routes_admin}`, fabriques d'administrateurs par rôle et de la commission
- `noyau.tableur.neutraliser` et l'écriture CSV (BOM, `;`) de la 4c
- `demandes.models.Demande` : comment retrouver la demande d'un message ou d'une réclamation (identifiant servi)
- `demandes` : service qui ouvre, prend en charge et clôt un signalement ; routes du lot 4 pour le lire (tâche 6)
- `contact.models.{Message, Objet}` après le lot 1 ; `reclamations.models.{Demande, Fusion}` (`Fusion.fondu`)
- `tournois` : `Statut`, `publies`, `lieu_affiche` ; `TournoiJeu.places` ; `inscriptions.models.Inscription`
  (`etat`, `inscrite_le`)
- `matchs.models.Match` : valeur « terminé » de `etat`, `forfait`, `horaire`, lien vers le tournoi
- `Team.depuis` (date d'ajout à la base, demandée au lot `2-services-base`) : absent, voir Décisions

## Décisions

**Routes** (préfixe `/api/v1/admin/`) :

| Route | Méthode | Droit |
|---|---|---|
| `tableau-de-bord?periode=7j\|30j\|90j\|12m` | GET | tout rôle (`list(Permission)`) |
| `recherche?q=` | GET | tout rôle |
| `journal?personne=&type=&objet=&du=&au=&page=` | GET | `ADMINISTRATEURS` **ou** membre de la commission |
| `journal/export` | POST | **rôle** super administrateur, case `ADMINISTRATEURS` insuffisante |

**Journal**

- Une seule source : `journal.visibles(utilisateur)`. Lignes, total, pages et listes de filtres en viennent tous.
- Membre de la commission sans `ADMINISTRATEURS` : ses seules entrées `reserve=True`. Membre avec : tout. Autre : jamais
  une entrée réservée.
- **Aucun identifiant d'entrée n'est servi** : la numérotation trouée trahirait les entrées réservées.
- Ligne : `{le, auteur, action, objet_type, objet_id, objet_libelle, avant, apres, tronque}`. En liste, une valeur de
  plus de 300 caractères est coupée (`tronque: true`) : 50 corps d'article ne passent pas en 3G.
- `du`, `au` : jours du Bénin, bornes comprises. `objet` exige `type`. Valeur illisible : 422. Page bornée.
- Aucune méthode d'écriture sur une entrée ; la base la refuse déjà (6a).
- **Export** : mêmes filtres en corps `POST`, mêmes lignes que `visibles`, moins toute entrée réservée. Plus de **10 000** lignes : 422
  `filtres: ["trop_de_lignes"]`, jamais de coupe silencieuse. Cellule bornée à 2 000 caractères, **toutes** passées par
  `neutraliser`. Inscrit au journal (`export-journal`, objet : le `RoleAdmin` du demandeur, filtres seuls, **aucun
  compte**) ; `reserve = commission(demandeur)`, pour que ni les filtres ni le résultat d'un membre ne parlent aux autres.

**Tableau de bord** : une requête HTTP, réponse `{periode, chiffres, courbe, competitions, jeux, activite}`. Un bloc ou un
chiffre interdit vaut `null` et **n'est pas calculé**. Il ne compte **aucune demande** : « À traiter » et les pastilles
viennent du lot 4, seul maître de leur visibilité. `pilotage` n'importe `demandes` que pour la recherche, jamais pour un
chiffre.

| Donnée | Droit (l'un d'eux) | Calcul |
|---|---|---|
| Joueurs référencés | `BASE` | tous, affichables ou non, hors profils fondus ; `ajoutes` = `depuis` dans la période |
| Teams | `BASE` | toutes ; `ajoutes` par `Team.depuis`, `null` si le champ manque |
| Tournois actifs | `TOURNOIS`, `RESULTATS`, `ACCUEIL` | statut inscriptions ouvertes ou en cours ; aucune évolution |
| Inscriptions, courbe | idem | non retirées, par `inscrite_le` (heure du Bénin) ; `pourcentage` |
| Matchs joués | idem | terminés, sans forfait, datés par `horaire`, sinon début du tournoi ; `pourcentage` |
| Compétitions | idem ; brouillons : `TOURNOIS` seul | ni terminés ni annulés, 6 au plus, par début |
| Joueurs par jeu | `BASE` | jeux actifs, mêmes joueurs que le premier chiffre |

`pourcentage` : entier, `null` si la période précédente vaut 0. Période : 7, 30, 90 jours finissant aujourd'hui, ou les
12 mois civils finissant par le mois en cours ; précédente : même durée juste avant (12 m : un an plus tôt). Courbe : par
jour (7 j), par tranches de 7 jours finissant aujourd'hui (30 j, 90 j, la plus ancienne partielle), par mois (12 m) ;
points à zéro compris, **somme égale au chiffre**. `periode` inconnue : `30j`.

**Activité récente** : 8 entrées, `reserve=False` toujours (commission comprise), connexions et échecs exclus, filtrées par
liste **permise** sur l'app de `objet_type` ; type inconnu : `ADMINISTRATEURS` seul. Sert `{le, auteur, action,
objet_type, objet_id, objet_libelle}`, sans `avant` ni `apres`.

| App | Droit | App | Droit |
|---|---|---|---|
| `tournois`, `circuits`, `lieux` | `TOURNOIS` | `actualites`, `images`, `partenaires`, `selections`, `federation`, `textes` | `CONTENUS` |
| `inscriptions` | `ACCUEIL` | `jeux` | `JEUX` |
| `matchs` | `RESULTATS` | `parametres`, `legal` | `PARAMETRES` |
| `classements` | `RELEVES` | `reclamations` | `RECLAMATIONS` |
| `joueurs`, `teams`, `communautes`, `associations` | `BASE` | `contact` | `MESSAGES` |

**Recherche** : `q` borné à 60 caractères ; moins de 2 après nettoyage : groupes vides, aucune requête. 5 résultats par
groupe et `suite: bool`, sans total. Sans accents ni casse, tous les mots. Réponse `{q, groupes: [{genre, resultats:
[{id, libelle, detail}], suite}]}` ; les groupes présents dépendent du seul rôle.

| Groupe | Droit | Cherche sur | `libelle`, `detail` |
|---|---|---|---|
| `joueurs` | `BASE` | pseudo, nom, prénom ; hors fondus | pseudo, `null` |
| `teams` | `BASE` | nom, tag | nom, tag |
| `tournois` | `TOURNOIS`, `RESULTATS`, `ACCUEIL` | nom ; brouillons : `TOURNOIS` | nom, date |
| `contenus` | `CONTENUS` | titres d'article | titre, état |
| `demandes` | `MESSAGES`, `RECLAMATIONS` (chacun sa part) | référence ; pseudo réclamé | référence, type |

Jamais de recherche sur un e-mail, une date de naissance, un identifiant de jeu ou le texte et le nom d'un message ;
aucun champ ne dit qu'un joueur est mineur. Les messages se filtrent par liste **permise** d'objets (`general`, `presse`,
`partenariat`, `affiliation`, `tournoi`, `referencement`) : **un signalement n'est cherché par personne**, commission
comprise (sa file est au lot 4).

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM ; fabriques et services. Ne jamais
  modifier le code de production pour faire passer un test. 100 % du code modifié couvert. Ni `retry` ni `sleep`.
- `filterwarnings = error`, `mypy` strict, `ruff` avec `S`. Données en `.example`, aucun faux signalement réaliste.
- Chaque route hérite de `VueAdmin`, déclare `permission` et ajoute sa ligne au `droits_attendus.py` de son app **dans
  la même tâche** (`pilotage/tests/`, `administration/tests/`).
- Composants OpenAPI préfixés `Admin` ; le schéma ne contient jamais le mot « mineur ». Tout commit qui change l'API
  lance `make generate`.

## Points de revue

1. **Signalement** : nombre, ligne, trou d'identifiant, option de filtre, total, taille ou forme de réponse, nombre de
   requêtes qui change.
2. **Rôle** : chiffre ou bloc servi (ou calculé) sans droit ; case décochée ; export par un rôle délégué.
3. **Mineurs** : nom, âge ou e-mail par la recherche, l'activité ou le CSV.
4. **CSV** : formule dans un nom de team, un libellé, un auteur, une valeur avant ou après ; taille.
5. **Dates** : minuit au Bénin, premier et dernier jour d'une période, février, changement d'année.
6. **3G** : requêtes constantes, réponses bornées.

Aucune interface : ni e2e ni contrôle visuel (375, 768, 1024, 1440 et 1920 px : aux lots 9 et 11).

**Fin de chaque tâche** : test vu en échec, code, `make generate`,
`make test-cible T="apps/api/apps/pilotage apps/api/apps/administration"`, `make check-generated`, cocher, commit.
(Chemins des tâches sous `apps/api/apps/`.)

---

### Tâche 1 : journal, liste et filtres

**Fichiers :** créer `administration/admin/{__init__,urls,views,serializers,journal}.py`,
`administration/admin/tests/{__init__,test_api_journal}.py` ; compléter `administration/tests/droits_attendus.py` ;
fichiers générés.

**Interfaces** (produit) :

```python
@dataclass(frozen=True, kw_only=True)
class Filtres: personne: int | None; type: str; objet: str; du: date | None; au: date | None
def lire_filtres(donnees: Mapping[str, str]) -> Filtres: ...          # SaisieRefusee
def entrees(utilisateur: Utilisateur, filtres: Filtres) -> QuerySet[EntreeJournal]: ...   # -le, -pk
```

Réponse : `ListeAdmin<AdminEntreeJournal>` + `{personnes: [{id, nom}], types: [str]}`.

- [ ] Tests : `test_filtres` (personne, type, objet, `du` et `au` à 23 h 59 et 0 h 00 heure du Bénin) ;
  `test_50_par_page_la_plus_recente_d_abord` ; `test_hors_commission_aucune_entree_reservee` (lignes, total, `personnes`
  d'un auteur qui n'a que du réservé, `types`) ; `test_commission_sans_la_case_ne_voit_que_le_reserve` ;
  `test_commission_avec_la_case_voit_tout` ; `test_aucun_identifiant_d_entree` ; `test_valeur_longue_coupee` ;
  `test_filtre_illisible_422` ; `test_aucune_methode_ne_modifie` (PUT, PATCH, DELETE, POST : 405, table inchangée) ;
  `test_droits` (quatre rôles, anonyme 404) ; `test_requetes_constantes` (2 puis 60 entrées).
- [ ] Commit `feat(administration): lit le journal depuis l'API du panel`.

### Tâche 2 : export CSV

**Fichiers :** créer `administration/admin/export.py`, `tests/test_api_export.py` ; modifier `views`, `urls`,
`serializers`, `droits_attendus.py`.

**Interfaces** : consomme `entrees`, `noyau.tableur`. Produit `def fichier_journal(entrees: Iterable[EntreeJournal]) ->
bytes` et `PLAFOND_EXPORT = 10_000`, `CELLULE_MAX = 2_000`. Colonnes `Date;Auteur;Action;Type;Identifiant;Objet;Avant;
Après`, date à l'heure du Bénin, `avant` et `apres` en JSON. `200 text/csv; charset=utf-8`,
`attachment; filename="journal-<AAAA-MM-JJ>.csv"`, `X-Content-Type-Options: nosniff`.

- [ ] Tests : `test_formules_neutralisees` (paramétré `=`, `+`, `-`, `@`, tabulation, retour chariot, espace puis `=`,
  dans objet, auteur et valeurs) ; `test_separateur_guillemet_et_saut_de_ligne` (relu par `csv.reader`) ;
  `test_reserve_absent_hors_commission` ; `test_export_d_un_membre_sans_entree_reservee` ; `test_memes_filtres_que_la_liste` ;
  `test_plafond_422_sans_fichier_ni_entree` (10 001 par `bulk_create`) ; `test_cellule_bornee` ;
  `test_l_export_est_au_journal_sans_compte` ; `test_export_visible_de_tout_lecteur_du_journal` ;
  `test_csrf_et_get_refuse` ; `test_droits` (case `ADMINISTRATEURS` donnée au modérateur : liste 200, export 403).
- [ ] Commit `feat(administration): exporte le journal en CSV pour le super administrateur`.

### Tâche 3 : chiffres et courbe

**Fichiers :** créer `pilotage/{__init__,apps,periodes,lecture}.py`, `pilotage/tests/{__init__,fabriques,test_periodes,
test_chiffres,test_courbe}.py`.

**Interfaces** (produit, contrat du § 16) :

```python
class Periode(TextChoices): J7 = "7j"; J30 = "30j"; J90 = "90j"; M12 = "12m"
def bornes(periode: Periode, jour: date) -> Bornes: ...        # debut, fin, precedent_debut, precedent_fin
@dataclass(frozen=True, kw_only=True)
class Chiffre: valeur: int; ajoutes: int | None = None; pourcentage: int | None = None
def chiffres(periode: Periode, droits: Collection[str], jour: date | None = None) -> dict[str, Chiffre | None]: ...
    # clés : joueurs, teams, tournois, inscriptions, matchs
def courbe(periode: Periode, jour: date | None = None) -> Courbe: ...   # pas: jour|semaine|mois ; points (debut, fin, valeur)
```

- [ ] Tests : `test_bornes` (quatre périodes, 1er janvier, 29 février) ; `test_chiffres_comptes_a_la_main` (jeu de
  données dont chaque total est écrit en dur : non affichable compté, fondu et retirée exclus, forfait exclu, brouillon
  et annulé hors actifs) ; `test_sans_periode_precedente_aucun_pourcentage` ; `test_pourcentage_arrondi_et_negatif` ;
  `test_droit_absent_ni_valeur_ni_requete` ; `test_courbe_somme_egale_au_chiffre` (paramétré) ;
  `test_minuit_au_benin` (inscription à 23 h 30 UTC : lendemain) ; `test_courbe_une_requete`.
- [ ] Commit `feat(pilotage): calcule les chiffres et la courbe du tableau de bord`.

### Tâche 4 : tableau de bord

**Fichiers :** créer `pilotage/activite.py`, `pilotage/admin/{__init__,urls,views,serializers}.py`,
`pilotage/tests/{droits_attendus,test_activite,test_api_tableau}.py` ; modifier `lecture.py` ; fichiers générés.

**Interfaces** (produit) :

```python
def competitions(droits: Collection[str]) -> list[Competition] | None: ...  # id, nom, lieu, debut, fin, statut, inscrits, places
def joueurs_par_jeu() -> ParJeu: ...                                        # total, lignes (jeu, joueurs), décroissant
def recente(utilisateur: Utilisateur) -> list[Activite]: ...
```

`places` : somme des épreuves, `null` si l'une est sans limite ; `inscrits` et `places` annotés, sans requête par ligne.

- [ ] Tests : `test_forme_par_role` (les quatre rôles : blocs `null` attendus, rédacteur sans aucun chiffre) ;
  `test_case_decochee_a_la_requete_suivante` ; `test_brouillon_pour_le_seul_droit_tournois` ; `test_6_competitions` ;
  `test_total_des_jeux_sans_doublon_de_joueur` ; `test_activite_filtree_par_app` (paramétré sur la table) ;
  `test_type_inconnu_reserve_aux_administrateurs` ; `test_activite_sans_reserve_ni_connexion` ; `test_activite_sans_avant_apres` ;
  `test_periode_inconnue_30j` ; `test_requetes_constantes` (volumes 2 puis 30) ; `test_droits`.
- [ ] Commit `feat(pilotage): sert le tableau de bord selon les droits`.

### Tâche 5 : recherche

**Fichiers :** créer `pilotage/recherche.py`, `tests/test_recherche.py` ; modifier `admin/{urls,views,serializers}.py`,
`droits_attendus.py` ; fichiers générés.

**Interfaces** (produit) : `def chercher(terme: str, utilisateur: Utilisateur) -> list[Groupe]` ; consomme
`joueurs.recherche.mots`, `Unaccent`, `Demande`.

- [ ] Tests : `test_sans_accents_tous_les_mots` ; `test_groupes_selon_le_role` (paramétré) ; `test_terme_trop_court_aucune_requete` ;
  `test_5_par_groupe_et_suite` ; `test_caractere_nul_et_terme_long` ; `test_joueur_mineur_pseudo_seul` (mêmes clés qu'un
  majeur) ; `test_ni_email_ni_nom_de_responsable_ni_texte_de_message` ; `test_profil_fondu_absent` ;
  `test_demandes_chaque_droit_sa_part` ; `test_reference_d_un_signalement_comme_inconnue` (commission comprise) ;
  `test_requetes_bornees_et_constantes` (6 au plus) ; `test_droits`.
- [ ] Commit `feat(pilotage): cherche dans l'administration sans dépasser le rôle`.

### Tâche 6 : étanchéité des signalements

**Fichiers :** créer `pilotage/tests/test_signalements.py`.

**Interfaces** : consomme le service et les routes des lots 1 et 4 ; aucune production nouvelle.

Pour chaque rôle **hors commission** (super administrateur compris) : relever le tableau de bord (quatre périodes), la
recherche (référence, nom, mot du message), le journal (chaque page et filtre) et l'export ; créer un signalement par le
service, le faire lire, prendre en charge, noter et clore par la commission **par les routes du lot 4** ; relever de
nouveau.

- [ ] `test_reponses_identiques_avant_et_apres` : mêmes corps (hors instant du relevé et entrées des exports
  eux-mêmes, filtrées à la comparaison) et **même nombre de requêtes**.
- [ ] `test_la_commission_lit_ses_entrees_au_journal` (preuve que le scénario a bien écrit).
- [ ] Un écart vient d'un lot amont (entrée non `reserve`) : **le signaler**, ne pas le masquer dans la lecture.
- [ ] Commit `test(pilotage): prouve qu'un signalement ne se devine pas`.

### Tâche 7 : vérification du lot

**Fichiers :** aucun nouveau (corrections dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/api/apps"` (matrice des droits, schéma sans « mineur », découverte des apps).
- [ ] `make coverage-diff BASE=feature/administration-base` : 100 % du code modifié.
- [ ] `make check-generated` et `make migrations-check` (aucune migration). e2e : sans objet.
- [ ] `make devteam-perimetre LOT=6-api-pilotage PLAN=docs/superpowers/plans/administration-base/6-api-pilotage.md BASE=origin/feature/administration-base` :
  « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler au lot
  `9-ecrans-pilotage` (« À traiter » lu au lot 4 ; export en `POST`, fichier à relayer tel quel ; entrée « Journal » aussi
  pour un membre de la commission ; blocs `null` ; évolution absente).
