# Tournois, API de l'annuaire et du calendrier — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : l'API sert l'annuaire des tournois (recherche, filtres, tris, pagination), le calendrier d'un mois et
leurs états ; `/tournois` et `/calendrier` entrent au registre des fiches ; les fichiers générés suivent.

**Architecture** : lectures dans `apps/tournois/{annuaire,calendrier}.py`, formes dans `serializers.py`, vues dans
`views.py`, routes dans `urls.py` (découvert). Chaque réponse se compose dans `selections.lecture.instantane()`, en un
nombre constant de requêtes. Aucune migration, aucune page, aucune écriture.

**Stack** : Django 6.1, DRF, drf-spectacular, PostgreSQL 18, pytest ; Next.js, TypeScript, Vitest.

**Spec** : `docs/superpowers/specs/2026-12-28-4a-tournois.md` (§ 5 à 8, 11, 14 et § 17 « Organisation du travail » ;
elle fait autorité). Plan de la mission `tournois`, lot `4-api-annuaire` sur 15. Critères du § 14 couverts, côté API :
annuaire (filtres, tris, états vides, panne), calendrier (deux années, plusieurs semaines, jour vide), « Inscriptions
ouvertes » nulle part, brouillon absent et annulé hors des nombres.

## Exécution

- **Mission** : `tournois` · **Issue** : à compléter au lancement
- **Branche** : `feature/tournois-4-api-annuaire` · **Base** : `feature/tournois` · **Profil** : complet
- **Dépendances** : `2-inscriptions-modeles` fusionné (donc aussi `1-tournois-modeles`). Seul lot à régénérer les
  fichiers générés tant qu'il est actif ; `5-api-fiche` l'attend.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne, Conventional
  Commits en français, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon, aucun commit
  sans demande explicite. Jamais de commit sur `develop`, `main` ou `feature/tournois`, jamais de `--force`, jamais de
  `--no-verify`.

## Avancement

Statut : 🟡 en cours · Prochaine tâche : 6

- [x] **Tâche 1** Liste par défaut, ligne, pagination et état · `feature/tournois-4-api-annuaire`
- [x] **Tâche 2** Recherche et filtres
- [x] **Tâche 3** Périodes et tris
- [x] **Tâche 4** Calendrier et son état
- [x] **Tâche 5** Registre des fiches
- [ ] **Tâche 6** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours
de tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la prochaine
étape.

## Fichiers du lot (exclusifs)

- `apps/api/apps/tournois/annuaire.py` [nouveau]
- `apps/api/apps/tournois/calendrier.py` [nouveau]
- `apps/api/apps/tournois/serializers.py`
- `apps/api/apps/tournois/views.py` [nouveau]
- `apps/api/apps/tournois/urls.py` [nouveau]
- `apps/api/apps/tournois/tests/test_api_annuaire.py` [nouveau]
- `apps/api/apps/tournois/tests/test_api_calendrier.py` [nouveau]
- `apps/api/apps/tournois/tests/test_schema.py` [nouveau]
- `apps/api/openapi.yaml` (généré : `make generate`)
- `apps/web/src/api/schema.d.ts` (généré : `make generate`)
- `apps/web/src/fiches/**`
- `apps/web/src/proxy.test.ts`
- `docs/superpowers/plans/tournois/4-api-annuaire.md` (ce plan : Avancement)

Règle commune des nouveaux composants (§ 17) : sans objet, ce lot n'en crée aucun.

## Fichiers en lecture seule

- `apps/api/apps/tournois/{models,lecture,services}.py`, `tournois/tests/fabriques.py` (lot 1)
- `apps/api/apps/inscriptions/**` (lot 2)
- `apps/api/apps/{joueurs,jeux,lieux,communautes,federation,noyau,selections}/**`, `apps/api/config/**`
- `apps/web/src/proxy.ts` et tout le reste de `apps/web/**`, `docs/superpowers/specs/**`, `make/**`, `scripts/**`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue** (jamais de modification de ces fichiers depuis ce
lot).

## Arbitrages de la relecture croisée

Rendus le 2026-12-28 ; ils l'emportent sur le reste du plan.

- `departement_affiche` rend la clé.
- `filtres.departements` : les douze départements, sans « en ligne » ; les pages ajoutent ce choix (`en-ligne`).
- « Saison » reste l'année civile : en fin d'année, la fenêtre vers l'avenir est courte, et c'est voulu jusqu'à la 4c.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM ; données par les fabriques ou les
  services. Ne jamais modifier le code de production pour faire passer un test (le signaler). 100 % du code modifié
  couvert. Ni `retry` ni attente fixe. Commandes par `make` (et `git`).
- `pytest` : `filterwarnings = error` ; `mypy` strict ; `ruff` avec les règles `S`.
- Toute route : `never_cache`, `AllowAny`, `authentication_classes = []`, lecture seule. Le schéma ne contient jamais le
  mot « mineur ». Aucune réponse de ce lot ne charge ni ne nomme un joueur ou une team.
- Tout commit qui change l'API lance `make generate` et commite les deux fichiers générés.
- **Dates fixées** : « aujourd'hui » vaut `timezone.localdate()` (`Africa/Porto-Novo`), lu **dans la vue** et passé aux
  lectures (`aujourdhui: date`). Les tests remplacent `django.utils.timezone.now` par `monkeypatch` (fixture locale,
  défaut `2026-10-06T12:00Z`) et donnent `debut` et `fin` en dates littérales à chaque tournoi créé
  (`creer_tournoi` a des dates relatives par défaut).

## Ce que les lots amont livrent

**Avant la tâche 1**, vérifier dans le code (plans `1` et `2`) ; un écart qui empêche une règle : s'arrêter et le
signaler.

- `tournois.lecture` : `PUBLICS`, `publies()`, `statut_public()`, `label()`, `lieu_affiche(t, langue)`,
  `departement_affiche(t)`, `langue_du_tournoi(t, demandee)`. `departement_affiche` est attendue comme la **clé**
  (`""` sans département) ; si elle rend un nom, tirer la clé du modèle dans `serializers.py` (lieu d'accueil, sinon
  aucun en ligne, sinon `departement`) et le signaler.
- Modèle : `Tournoi.{en_ligne, departement, categorie, ouverture_inscriptions}`, `Tournoi.Categorie`,
  `TournoiJeu.{participants, titulaires, places}`, `related_name="liaisons"`.
- `inscriptions.nombres.inscrits()` : `Count` pour `annotate()` sur `Tournoi` ; fabriques `inscriptions.tests.fabriques.{creer_epreuve,creer_inscription,aligner}`.

## Décisions

**Visibles** : annuaire et calendrier partent de `publies()`. `base` = publiés hors annulés, sans recherche ni filtre
(0 : aucun tournoi ; `total == 0` sans filtre et `base > 0` : rien d'annoncé ; avec filtre : aucun résultat).

**Paramètres** : une valeur inconnue et un paramètre inconnu sont ignorés ; aucune valeur ne provoque d'erreur, sauf
`langue` (400, comme partout). Valeurs comparées en Python ; `lieu` et `communaute` doivent correspondre à
`[A-Za-z0-9_-]{1,120}` avant toute requête (le caractère nul casse PostgreSQL). Les filtres se cumulent (ET).

| Paramètre | Règle |
|---|---|
| `q` | chaque mot de `joueurs.recherche.mots` dans `nom_fr`, `nom_en`, `lieu_fr`, `lieu_en`, `lieu_accueil.nom` ou `.ville` (`unaccent__icontains`) |
| `jeu` | répétable (`getlist`) ; OU entre les jeux **actifs** reconnus ; aucun reconnu : pas de filtre |
| `statut` | `a-venir` (inscriptions ouvertes comprises), `en-cours`, `termine`, `annule` ; sinon en cours + à venir |
| `label` | `officiel` : `officiel=True` ; `communautaire` : `officiel=False`, homologués compris |
| `categorie` | `Tournoi.Categorie.values` |
| `departement` | clé de `Departement` : `lieu_accueil__departement`, ou, sans lieu ni en ligne, `departement` ; `en-ligne` : `en_ligne=True` |
| `periode` | voir ci-dessous |
| `lieu`, `communaute` | adresse d'un lieu ou d'une communauté **publiés** ; sinon ignorée et `filtres.lieu` / `.communaute` nul |
| `tri`, `sens` | voir ci-dessous |
| `page` | `page_bornee`, 20 par page |

**Périodes** (J = aujourd'hui au Bénin, bornes incluses, un tournoi compte s'il **touche** la fenêtre :
`debut <= haut` et `fin >= bas`) :

| Valeur | Vers l'avenir `[bas, haut]` | Avec `statut=termine` |
|---|---|---|
| `30-jours` | J, J + 30 jours | J − 30 jours, J |
| `3-mois` | J, J + 3 mois civils | J − 3 mois civils, J |
| `saison` | J, 31 décembre de l'année de J | 1er janvier de l'année de J, J |

« + 3 mois » : même quantième, ramené au dernier jour du mois (30 novembre 2026 → 28 février 2027).

**Tri** : `tri` vaut `participants` ou `nom`, sinon date. `sens` `asc` ou `desc` est respecté ; sinon le défaut de la
colonne. Départage toujours `Lower(Unaccent("nom_fr"))`, puis `slug`, croissants.

| Colonne | Défaut | Critères (inversés ensemble par l'autre sens) |
|---|---|---|
| date, statut autre que terminé | `asc` | en cours d'abord, puis `debut`, `fin` |
| date, `statut=termine` | `desc` | `fin`, `debut` |
| `participants` | `desc` | nombre d'inscrits |
| `nom` | `asc` | `nom_fr` sans accent ni casse |

**Ligne** (contrat `LigneTournoi`) : `langue` = `langue_du_tournoi` et tous les textes de la ligne dans cette langue ;
`jeux` dans l'ordre des `liaisons`, jeux désactivés compris ; `format` = `{participants, titulaires}` si toutes les
épreuves ont le même couple, sinon `null` ; `places` = celles de l'épreuve unique, `null` s'il y en a plusieurs ;
`ouverture` = `ouverture_inscriptions` si elle est **strictement après** J, sinon `null` ; `inscrits` = toutes les
inscriptions comptées, non affichables comprises.

**Schéma** : une énumération `categorie` (`CategorieEnum`, actualités) et `statut` (`StatutEnum`) existent déjà. Les
champs `statut`, `label`, `categorie`, `participants` sont des `CharField` annotés
`{"oneOf": [{"type": "string", "enum": [...]}]}` (voir le commentaire d'`accueil/serializers.py`) : aucun composant
d'énumération nouveau. `communautes` et `lieux` importent `tournois.serializers` : celui-ci **n'importe jamais** leurs
`serializers` (cycle) ; composants des filtres nommés `TournoiLieuFiltre` et `TournoiCommunauteFiltre`.

## Points de revue

1. **Nombres faux** : filtrer par jeu avec une jointure fausse `inscrits` et double les lignes. Sous-requête
   `pk__in=TournoiJeu.objects.filter(jeu__in=…).values("tournoi")`.
2. **Date** : 23 h 30 UTC est déjà le lendemain au Bénin (périodes, `ouverture`, mois et `aujourdhui` du calendrier).
3. **Brouillon** absent partout (lignes, totaux, jours, bornes de navigation) ; **annulé** seulement avec
   `statut=annule`, jamais au calendrier ; « inscriptions-ouvertes » n'est dans aucune réponse.
4. Lieu rattaché **non publié** : son nom et sa ville restent affichés (§ 5), mais `?lieu=` l'ignore.
5. Requêtes constantes : `select_related("lieu_accueil")`, `prefetch_related("liaisons__jeu")`, aucun appel par ligne.
6. Valeurs hostiles : `\x00`, 300 caractères, `page` démesurée, `mois=9999-12`, `mois=2026-13`.

Aucune interface : ni test de bout en bout, ni contrôle visuel dans ce lot (ils sont aux lots 11 et 12).

---

### Tâche 1 : liste par défaut, ligne, pagination et état

**Fichiers :**
- Créer : `tournois/{annuaire,views,urls}.py`
- Modifier : `tournois/serializers.py`, fichiers générés
- Test : `tournois/tests/test_api_annuaire.py`, `tournois/tests/test_schema.py`

**Interfaces :**
- Consomme : `lecture`, `nombres.inscrits`, `joueurs.recherche.page_bornee`,
  `joueurs.serializers.{JeuCiteSerializer, DepartementCiteSerializer, departement_cite}`, `noyau.traduction`,
  `selections.lecture.instantane`.
- Produit :

```python
# tournois/annuaire.py
PAR_PAGE = 20
@dataclass(frozen=True, kw_only=True)
class LigneLue: tournoi: Tournoi; inscrits: int
# Annuaire : base, total, page, par_page, tournois: list[LigneLue], jeux: list[Jeu], lieu: Lieu | None,
#            communaute: Communaute | None
def annuaire(*, q: str, jeux: Sequence[str], statut: str, label: str, categorie: str, departement: str,
             periode: str, lieu: str, communaute: str, tri: str, sens: str, page: str, aujourdhui: date) -> Annuaire: ...
# tournois/serializers.py — repris par les lots 5 (fiche) et la tâche 4 (calendrier)
def format_commun(liaisons: Sequence[TournoiJeu]) -> dict[str, Any] | None: ...
def commun(tournoi: Tournoi, demandee: Langue) -> dict[str, Any]: ...   # slug, nom, langue, debut, fin, statut,
                                                                        # jeux, format, en_ligne, lieu
```

`commun` a exactement les clés de `TournoiCalendrier` ; la ligne y ajoute `label`, `categorie`, `departement`,
`inscrits`, `places`, `ouverture` (`context["aujourdhui"]`). Composants : `AnnuaireTournois`, `LigneTournoi`,
`FormatEpreuve`, `FiltresTournois`, `TournoiLieuFiltre`, `TournoiCommunauteFiltre`. Routes `tournois`
(`lister_tournois`) et `etats/tournois` (vue Django `require_safe`, 204 après `publies().exists()`, comme
`lieux/views.py`). La vue déclare les treize paramètres du contrat, dont `jeu` avec `many=True`, et les passe tous ;
ceux des tâches 2 et 3 sont lus mais pas encore appliqués.

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - `test_ligne_entiere` : JSON complet d'un tournoi (lieu d'accueil, une épreuve de joueurs à 128 places, 3 inscrits,
    1 retiré non compté) ; `filtres` entiers : jeux actifs dans l'ordre, douze départements, `lieu` et `communaute` nuls.
  - `test_ligne_de_teams_plusieurs_jeux_et_en_ligne` : deux formats → `format is None`, `places is None`,
    `departement is None`, `lieu == "En ligne"` / `"Online"` ; deux épreuves « teams de 5 » → `format` commun.
  - `test_langue` : anglais complet → `en` ; incomplet → `fr` pour nom et lieu ; `?langue=de` → 400.
  - `test_ouverture_a_venir_seulement` : J+1 servie ; J et J−1 → `null` ; à 23 h 30 UTC, la date UTC du lendemain est J.
  - `test_liste_par_defaut` : en cours en tête (même avec un `debut` plus tardif qu'un à venir), inscriptions ouvertes
    servies `a-venir` ; brouillon, terminé, annulé absents ; `base` compte le terminé, ni brouillon ni annulé.
  - `test_pagination` : 21 → 20 puis 1 ; `page` = `0`, `abc`, `999`, 30 chiffres ; `total`, `par_page == 20`.
  - `test_base_vide` : `base == total == 0`, `page == 1`, `tournois == []`.
  - `test_parametres_inconnus_ignores` : `?x=1&y=%00` rend la même réponse que sans.
  - `test_requetes_constantes` : même nombre avec 1 puis 20 tournois (lieux, épreuves, inscrits), page 2 comprise.
  - `test_instantane` (`transaction=True`, `lire_pendant` de `jeux.tests.test_lecture_coherente`) : un tournoi publié
    avant la première lecture de `tournois_tournoijeu` reste hors de la réponse.
  - `test_etat` : 204 base vide, corps vide, `post` 405, `Cache-Control` `no-store` sur la liste et l'état.
  - `test_schema` : `required` exacts des six composants ; annulables de `LigneTournoi` == `{format, departement,
    places, ouverture}` ; énumérations en ligne de `statut` (quatre valeurs), `label`, `categorie`, `participants`.
- [ ] **Étape 2** : implémenter ; `make generate`.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/tournois`, `make check-generated`, `make typecheck` ; cocher ;
  commit `feat(tournois): sert la liste des tournois`.

---

### Tâche 2 : recherche et filtres

**Fichiers :**
- Modifier : `tournois/annuaire.py`, `serializers.py` (`lieu`, `communaute` des filtres), fichiers générés au besoin
- Test : `tournois/tests/test_api_annuaire.py`

**Interfaces :**
- Consomme : `joueurs.recherche.mots`, `lieux.lecture.publies`, `communautes.lecture.publiees`,
  `federation.models.Departement`.
- Produit : la sélection filtrée selon le tableau « Paramètres » ; `filtres.lieu` et `.communaute` = `{slug, nom}`.

- [ ] **Étape 1** : écrire les tests, les voir échouer. Sur un monde commun, assertion sur la liste des slugs et `total`.
  - `test_filtre_seul` paramétré : un cas par valeur utile de `jeu`, `statut` (quatre, plus `brouillon`,
    `inscriptions-ouvertes` et `x` = défaut), `label` (homologué sous `communautaire`), `categorie`, `departement`
    (par lieu d'accueil, par texte libre, `en-ligne`), `lieu`, `communaute`.
  - `test_jeu_repetable` : `jeu=a&jeu=b` → union, un tournoi aux deux jeux une seule fois ; `jeu=a&jeu=inconnu` → comme
    `jeu=a` ; que des inconnus ou un jeu désactivé → liste par défaut.
  - `test_jeu_ne_fausse_pas_les_inscrits` : deux épreuves, 2 et 3 inscrits, filtre sur les deux jeux → `inscrits == 5`.
  - `test_recherche` : nom français et anglais, texte du lieu, nom et ville du lieu d'accueil, accents, casse, deux mots,
    `%`, `_`.
  - `test_filtres_cumules` : tous ensemble sur un seul survivant, puis chacun retiré tour à tour fait réapparaître son
    témoin ; `base` inchangée.
  - `test_lieu_ou_communaute_non_publies` : ignorés, filtre renvoyé `null` ; le nom du lieu reste sur la ligne.
  - `test_valeurs_hostiles` paramétré (`\x00`, 300 caractères) sur chaque paramètre : 200.
  - `test_requetes_constantes` étendu à `q`, deux `jeu`, `lieu` et `communaute`.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/tournois`, `make check-generated` ; cocher ; commit
  `feat(tournois): filtre l'annuaire des tournois`.

---

### Tâche 3 : périodes et tris

**Fichiers :**
- Modifier : `tournois/annuaire.py`
- Test : `tournois/tests/test_api_annuaire.py`

**Interfaces :**
- Produit : `def fenetre(periode: str, *, passe: bool, aujourdhui: date) -> tuple[date, date] | None` (inconnue :
  `None`) et le tri du tableau.

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - `test_periode_a_venir` : pour les trois valeurs, un tournoi sur chaque borne (dedans) et au-delà d'un jour (dehors) ;
    un tournoi de trois semaines commencé avant J et en cours est dedans.
  - `test_periode_passee` : mêmes bornes avec `statut=termine` ; un terminé commencé avant `bas` et fini après est dedans.
  - `test_trois_mois_fin_de_mois` : J = 2026-11-30 → borne 2027-02-28.
  - `test_saison_fin_decembre` : J = 2026-12-28 → un tournoi du 2027-01-02 est dehors, du 2026-12-31 dedans.
  - `test_periode_heure_du_benin` : à `2026-12-31T23:30Z`, la saison est 2027. Valeur inconnue : ignorée.
  - `test_tri` paramétré : date (défaut, `desc`, `statut=termine` défaut et `asc`), `participants` (défaut et `asc`),
    `nom` (défaut et `desc`, « Épée » avant « Zoo »), `tri=x`, `sens=x` ; égalités départagées par nom puis slug.
  - `test_tri_cumule` : `tri=participants` avec `jeu` et `periode`, et page 2 sans doublon ni trou.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/tournois` ; cocher ; commit
  `feat(tournois): trie l'annuaire et le borne par période`.

---

### Tâche 4 : calendrier et son état

**Fichiers :**
- Créer : `tournois/calendrier.py`
- Modifier : `tournois/{serializers,views,urls}.py`, fichiers générés
- Test : `tournois/tests/test_api_calendrier.py`, `test_schema.py`

**Interfaces :**
- Consomme : `commun`, les filtres `jeu` et `departement` de `annuaire.py` (fonctions partagées, pas recopiées).
- Produit :

```python
ANNEE_MIN, ANNEE_MAX = 2000, 2100
# CalendrierLu : mois, precedent: str | None, suivant: str | None, aujourdhui: date,
#   jours: list[tuple[date, list[str]]], tournois: dict[str, Tournoi], jeux: list[Jeu]
def calendrier(*, mois: str, jeux: Sequence[str], departement: str, aujourdhui: date) -> CalendrierLu: ...
```

Contrat `Calendrier` du § 17 ; composants `Calendrier`, `JourCalendrier`, `TournoiCalendrier`, `FiltresCalendrier`
(`tournois` : `DictField` de `TournoiCalendrier`). Routes `calendrier` (`lire_calendrier`, paramètres `mois`, `jeu`
répétable, `departement`, `langue`) et `etats/calendrier`.

Règles :
- `mois` : `AAAA-MM` en chiffres ASCII, mois 01 à 12, année 2000 à 2100 ; sinon le mois de J.
- `jours` : `calendar.Calendar(firstweekday=0).itermonthdates()`, semaines entières ; les jours des mois voisins portent
  aussi leurs tournois.
- Visibles : publiés hors annulés, terminés compris, qui touchent la grille. Un tournoi figure chaque jour de `debut` à
  `fin` ; dans un jour, ordre `debut`, nom, slug. `tournois` ne contient que les slugs cités.
- Navigation : bornes = premier et dernier mois occupés par un tournoi visible (**sans** les filtres), élargies au mois
  de J. `precedent` = mois − 1 s'il est au moins à la borne basse, `suivant` = mois + 1 s'il est au plus à la borne
  haute, sinon `null`. Un mois valide hors bornes est servi, vide.

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - `test_grille_octobre_2026` : du 2026-09-28 au 2026-11-01, 35 jours, jour sans tournoi `tournois == []`.
  - `test_a_cheval_sur_deux_annees` : un tournoi du 28 décembre au 3 janvier, en `2026-12` et en `2027-01` ; `suivant`
    et `precedent` passent d'une année à l'autre.
  - `test_plusieurs_semaines` : présent chaque jour de `debut` à `fin`, commencé avant la grille compris.
  - `test_mois_absent_ou_mal_forme` paramétré (`""`, `2026-13`, `2026-00`, `26-10`, `1999-12`, `2101-01`, `9999-12`,
    `x`, `\x00`) → mois de J ; `2000-01` et `2100-12` servis, grille complète.
  - `test_aujourdhui_au_benin` : à `2026-10-31T23:30Z`, `aujourdhui == "2026-11-01"` et mois `2026-11`.
  - `test_bornes` : base vide → `precedent` et `suivant` nuls ; tournois en août et décembre → bornes ; mois au-delà
    (`2027-06`) : `precedent` non nul, `suivant` nul ; en deçà : l'inverse ; les filtres ne les changent pas ; brouillon
    et annulé ne les élargissent pas.
  - `test_filtres` : `jeu` seul et répété, `departement` et `en-ligne`, cumulés ; inconnus ignorés (`statut`, `tri`
    compris).
  - `test_visibles` : brouillon et annulé absents, terminé présent, aucune clé « inscriptions-ouvertes ».
  - `test_reponse_et_langue` : JSON d'un `TournoiCalendrier` entier en `en` ; `?langue=de` 400.
  - `test_requetes_constantes` (1 puis 20 tournois), `test_etat` (204, 405, `no-store`), `test_schema` (quatre
    composants, annulables `precedent`, `suivant`, `format`).
- [ ] **Étape 2** : implémenter ; `make generate`.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/tournois`, `make check-generated`, `make typecheck` ; cocher ;
  commit `feat(tournois): sert le calendrier des tournois`.

---

### Tâche 5 : registre des fiches

**Fichiers :**
- Modifier : `apps/web/src/fiches/registre.ts`, `apps/web/src/proxy.test.ts`
- Test : `apps/web/src/fiches/registre.test.ts`, `proxy.test.ts`

**Interfaces :**
- Produit : deux entrées **exactes**, `/^\/tournois$/` → `/api/v1/etats/tournois` et `/^\/calendrier$/` →
  `/api/v1/etats/calendrier`. La fiche `/tournois/{slug}` est au lot 5 ; aucune page n'est ouverte.

- [ ] **Étape 1** : adapter les tests, les voir échouer.
  - `registre.test` : les deux fiches ; `/tournois/`, `/tournois/x`, `/tournois-x`, `/calendrier/`, `/calendrier/x`,
    `/x/calendrier` n'en sont pas.
  - `proxy.test` : ajouter `/tournois`, `/en/tournois`, `/calendrier` à « API injoignable : répond 503 » et à « GET sur
    … lit … », et `/calendrier` en 500 → 503.
  - `proxy.test` emploie `/tournois` comme page **sans fiche** : le remplacer par `/classements`, assertions inchangées
    (« réécrit », « laisse passer », « efface x-fbse-chemin », « aucune demande pour ») ; `/tournois/demo` de « ne ferme
    pas » devient `/classements/demo`, pour que le lot 5 ne casse pas ce cas.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/fiches apps/web/src/proxy.test.ts"`, `make typecheck` ; cocher ;
  commit `feat(web): inscrit les tournois et le calendrier au registre des fiches`.

---

### Tâche 6 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/api apps/web/src"`.
- [ ] `make coverage-diff BASE=feature/tournois` : 100 % du code modifié.
- [ ] `make check-generated` et `make migrations-check` (aucune migration nouvelle).
- [ ] e2e et contrôle visuel : sans objet (aucune page) ; la CI de la PR joue la suite complète.
- [ ] Périmètre : `make devteam-perimetre LOT=4-api-annuaire PLAN=docs/superpowers/plans/tournois/4-api-annuaire.md BASE=origin/feature/tournois` ;
  attendu : « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée, jamais le plan modifié pour la faire
  disparaître).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
