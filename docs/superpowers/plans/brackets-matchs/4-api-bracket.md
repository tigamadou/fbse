# Brackets et matchs, API du bracket — Plan d'implémentation

**Objectif** : l'API sert le bracket d'une phase et son état ; les tournois disent phases, onglets, lien `b` et « en direct ».

**Architecture** : `apps/matchs` et `apps/tournois`, lus dans `selections.lecture.instantane()`, requêtes constantes ; aucune
migration, aucune page. Critères du § 13, côté API : camp masqué sans pseudo ni identifiant ; score servi en moins de 35 s.

**Spec** : `docs/superpowers/specs/2026-12-28-4b-brackets-matchs.md` (§ 6, 7, 9, 10 et § 16 ; elle fait autorité). Plan de
la mission `brackets-matchs`, lot `4-api-bracket` sur 16.

**Critères du § 13** couverts côté API : camp non affichable sans pseudo ni identifiant ; vainqueur, forfait et direct
dits par des champs ; un score servi en moins de 35 s (cache 3 s, rafraîchissement 30 s) ; blocs vides sans trou.

## Exécution

- **Mission** : `brackets-matchs` · **Issue** : à compléter au lancement
- **Branche** : `feature/brackets-matchs-4-api-bracket` · **Base** : `feature/brackets-matchs` · **Profil** : complet
- **Dépendances** (à fusionner avant) : `2-modeles-services`.
- `make` dans le worktree du lot. Un commit par tâche, Conventional Commits en français, une ligne, sans trailer ni
  mention d'IA ; ni `develop`, ni `main`, ni la branche de la mission, ni `--force`, ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher **après tests verts** ; interruption : noter l’étape sous « Reprise ».

- [ ] **Tâche 1** Camps : la règle du § 7
- [ ] **Tâche 2** Lecture et forme du bracket
- [ ] **Tâche 3** Cache et signaux
- [ ] **Tâche 4** Routes, empreinte, état et registre
- [ ] **Tâche 5** Tournois : « en direct », phases, onglets, lien, types web
- [ ] **Tâche 6** Vérification du lot

> Reprise : (vide)

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- **Teams non montrées** (2026-12-30) : une inscription de team écartée par `inscriptions.nombres.teams_montrees` (4a, § 6) est un camp `masque`, comme un joueur non affichable. Appeler cette fonction, ne jamais réécrire la règle.
- `noms.py` ne dépend d'aucun sérialiseur de `tournois` : il porte la forme `Camp`, `EXEMPT`, `attente()` et `inscriptions_montrables()` ; aucune requête par camp.
- `FicheTournoi` omet le `phases` de la ligne et le remplace. `groupes` d'un bracket vient de `lecture.tables` (lot 2).
- `MatchServi` porte aussi `format: FormatPhase` ; `nomTour` et `phraseMatch` le reçoivent toujours (« Finale gagnants » en double élimination, « Finale » en simple). Le mode affichage a son entrée au registre.
- Dès qu'un joueur, une team ou une inscription cesse d'être affichable, `retirer_capture` est appelé pour ses matchs publiés, dans la même transaction. Vérifié le 2026-12-30 : `Joueur`, `Passage` et `Inscription` s'écrivent par `save()` ou `delete()`, un récepteur de `signals.py` suffit (les matchs du joueur **et** ceux des teams où il a un passage). Seul `selections.services._marquer` écrit par `update()`, sans signal : il émet `selections.signaux.joueurs_retenus` (identifiants), que `matchs/signals.py` reçoit ; `selections` n'importe jamais `matchs`.
- Un test prouve qu'après `saisir`, l'ancien `ETag` reçoit 200 et le nouveau score.
- Les objets écrits à la main dans les tests et démonstrations de la 4a qui ne passent plus `typecheck` sont à ce lot (globs ajoutés), pour ces seuls champs.

## Fichiers du lot (exclusifs)

- `apps/api/apps/matchs/bracket.py`
- `apps/api/apps/matchs/cache.py`
- `apps/api/apps/matchs/noms.py`
- `apps/api/apps/matchs/apps.py`
- `apps/api/apps/matchs/signals.py`
- `apps/api/apps/matchs/serializers.py`
- `apps/api/apps/matchs/views.py`
- `apps/api/apps/matchs/urls.py`
- `apps/api/apps/matchs/tests/test_noms.py`
- `apps/api/apps/matchs/tests/test_bracket.py`
- `apps/api/apps/matchs/tests/test_cache.py`
- `apps/api/apps/matchs/tests/test_signals.py`
- `apps/api/apps/matchs/tests/test_serializers.py`
- `apps/api/apps/matchs/tests/test_views.py`
- `apps/api/apps/selections/signaux.py` (nouveau)
- `apps/api/apps/selections/services.py` (`_marquer` seulement)
- `apps/api/apps/selections/tests/test_services.py`
- `apps/api/apps/tournois/annuaire.py`
- `apps/api/apps/tournois/calendrier.py`
- `apps/api/apps/tournois/fiche.py`
- `apps/api/apps/tournois/serializers.py`
- `apps/api/apps/tournois/views.py`
- `apps/api/apps/tournois/urls.py`
- `apps/api/apps/tournois/tests/test_api*.py`
- `apps/api/apps/tournois/tests/test_schema.py`
- `apps/api/openapi.yaml` (généré)
- `apps/web/src/api/schema.d.ts` (généré)
- `apps/web/src/api/tournois*.ts`
- `apps/web/src/api/calendrier*.ts`
- `apps/web/src/api/fiche-tournoi*.ts`
- `apps/web/src/fiches/**`
- `apps/web/src/proxy.test.ts`
- `docs/superpowers/plans/brackets-matchs/4-api-bracket.md` (ce plan)
- `apps/web/src/app/[langue]/(site)/tournois/**`
- `apps/web/src/app/[langue]/(site)/calendrier/**`
- `apps/web/src/composants/TournamentDirectory/**`
- `apps/web/src/composants/TournamentHeader/**`
- `apps/web/src/composants/TournamentInfo/**`
- `apps/web/src/composants/TournamentList/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-tournament-directory/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-tournament-header/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-tournament-info/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-tournament-list/**`

## Fichiers en lecture seule

`apps/api/apps/matchs/{__init__,models,services,lecture}.py`, `matchs/{moteur,migrations}/**`,
`matchs/tests/fabriques.py`, `tournois/{models,lecture,services,liens,agenda}.py`, les autres apps,
`apps/api/config/**`, `apps/web/src/{proxy.ts,composants,app,i18n}`. Besoin d'y toucher → **s'arrêter et le signaler**.

## À vérifier au lancement

Avant la tâche 1 ; tout écart bloquant se signale.

- `matchs.models.{Phase,Match,Manche,ClassementFinal,TirageAuSort}` et leurs `related_name` (`phases`, `matchs`,
  `classement`, manches d'un match).
- `Match.origine_a` / `origine_b` : colonnes (genre, valeur), `valeur` = `cle` de la même phase.
- Camp d'un match exempté ou suivant un double forfait : vide, ou déjà rempli par le lot 2.
- Lignes → moteur (`MatchPrevu`, `Issue`, participants, tirages, exclus) : fonction attendue du lot 2 ; absente, l'écrire
  dans `bracket.py` sans règle sportive nouvelle, et le signaler.
- Champs de `moteur.Ligne` ; `matchs.apps.MatchsConfig` ; `Tournoi.{en_direct,corrige_le}`.
- Lien `b` posé par le lot 2 avec `cible == str(tournoi.pk)`.
- `tournois.lecture.{publies,statut_public,langue_du_tournoi}`, `tournois.serializers.commun`,
  `tournois.fiche.lire_fiche`, `annuaire.annuaire`, `calendrier.calendrier`.
- `inscriptions.nombres.{COMPTEES,inscrits_par_epreuve}`, `Inscription.{joueur,team,tete_de_serie}`.

## Décisions

**Cache et visibilité.** `update()` et `bulk_create` n'émettent aucun signal (`selections.services` en use) : la
visibilité **ne repose pas sur les signaux**. Chaque demande lit, dans l'instantané, les joueurs retenus parmi les
inscrits du tournoi (`RegleMineurs.retenus()`) et les inscriptions de teams absentes de `teams_montrees`, en une requête, et met les deux listes, avec `statut`, `en_direct` et `categorie`,
dans la clé. Toute écriture, quel qu'en soit le chemin (puis en 5a accord et 18 ans), change la clé dès sa validation.
`oublier()`, sur signaux après validation, ne fait qu'avancer l'affichage d'un score ; à défaut, les 3 s suffisent.

**Empreinte** : `ETag` fort = SHA-256 des octets servis. `Cache-Control: no-cache, private` (et non `never_cache` :
`no-store` empêcherait le navigateur de revalider). **Redis en panne** : réponse calculée, avertissement, jamais 500.

**Jeu et phase** : jeu = son `slug` ; absent, inconnu ou sans phase tirée : la première épreuve qui en a une. Phase = son
`ordre` ; absente ou inconnue : la première tirée non finie, sinon la dernière tirée. Phase non tirée demandée : servie
avec `matchs: []`, `groupes: []`. Aucune phase tirée, brouillon, inconnu : 404 `{"detail": "introuvable"}`.

**Aucune fuite** : un camp masqué est exactement `{"genre": "masque"}`. Ni `id`, ni `cle`, ni clé d'inscription ; aucun
tri par nom (groupes dans l'ordre du moteur, matchs par `numero`) ; `personnages` du côté masqué vidés (texte libre). La
position dans le tableau reste : limite acceptée du § 7.

## Contraintes globales

- Test d'abord, vu en échec. Aucun mock de la base, de l'ORM ni de Redis ; services et fabriques. Ne jamais modifier le
  code de production pour faire passer un test. 100 % du code modifié couvert. Ni `retry` ni `sleep`.
- `filterwarnings = error`, `mypy` strict, `ruff` avec `S`. Routes : `AllowAny`, `authentication_classes = []`.
- Schéma sans le mot « mineur » ; `make generate` à chaque changement d’API. Signatures du § 16
  inchangées. Les tests de cache commencent par `cache.clear()`.

## Points de revue

1. **Mineurs** : après toute écriture, `update()` en masse compris, cache chaud, le joueur n'est plus nommé.
2. **Teams** : une team non montrée n'est nommée dans aucune réponse, captures comprises, dès l'écriture qui la cache.
   **Jeunes** tout masqué ; **brouillon** 404 même en cache ; « en-direct » seulement si « en-cours ».
3. Requêtes constantes ; union `Camp` sans collision de noms (`--fail-on-warn`).

Aucune interface.

---

### Tâche 1 : camps

**Fichiers :** créer `matchs/{noms,serializers}.py` ; tests `test_noms.py`, `test_serializers.py` (chemins sous
`apps/api/apps/`).

**Interfaces :**
- Consomme : `affichables`, `teams_actuelles`, `departement_cite`, `image_servie`, `TeamCiteeSerializer`,
  `DepartementCiteSerializer`, `ImageSerializer`.
- Produit (seule porte de tout sérialiseur de match ; lots 5 et 6) :

```python
# matchs/noms.py
CampServi = CampJoueur | CampMasque | CampExempt | CampAttente            # TypedDict, forme du § 16
EXEMPT: CampExempt
def inscriptions_montrables(ids: Collection[int]) -> dict[int, Inscription]: ...   # annotées « montrable », préchargées
def camp(inscription: Inscription | None, tournoi: Tournoi) -> CampServi: ...      # None : attente sans provenance
def attente(issue: Literal["vainqueur", "perdant"], numero: int) -> CampAttente: ...
# matchs/serializers.py
CampField                       # PolymorphicProxySerializer(component_name="Camp", resource_type_field_name="genre",
                                #   serializers={"joueur","team","masque","exempt","attente"})
```

Règles :
- `camp` ne fait **aucune requête** ; une inscription sans l'annotation `montrable` lève (fermé par défaut).
- Masqué : tournoi Jeunes, joueur hors `affichables()`, ou inscription de team absente de `teams_montrees` ; `inscriptions_montrables`
  pose l'annotation pour les deux natures.
- Joueur : `nom` = pseudo, `nom_civil` = `nom_complet`, `team` = première de `teams_actuelles` (ou `null`), `tag` = le sien
  (ou `""`), `image`, `departement`, `tete` = `tete_de_serie`, `slug`.
- Team : `nom`, `tag`, `logo`, `departement`, `tete` ; `nom_civil` et `team` `null` ; jamais ses alignés ni leur nombre.
- Composants `CampJoueur`, `CampTeam`, `CampMasque`, `CampExempt`, `CampAttente` ; chaque `genre` (et `issue`) décrit en
  ligne (`oneOf` d'une énumération), sans composant d'énumération.

- [ ] **Étape 1** : tests, vus en échec.
  - Dictionnaire entier d'un joueur et d'une team ; sans image, sans team, sans nom civil, sans tête.
  - Paramétré mineur, masqué, sélection Jeunes, tournoi Jeunes (joueur et team majeurs), team sans assez de membres
    affichables : `== {"genre": "masque"}`. La même team, montrée dans une autre épreuve (moins de titulaires), y est nommée.
  - `inscriptions_montrables` : même nombre de requêtes pour 1 et 20 ; `camp` sous `django_assert_num_queries(0)` ;
    inscription non annotée : erreur.
- [ ] **Étape 2** : implémenter ; `make test-cible T=apps/api/apps/matchs` ; commit `feat(matchs): nomme les camps d'un match sans trahir`.

---

### Tâche 2 : lecture et forme du bracket

**Fichiers :** créer `matchs/bracket.py` ; modifier `serializers.py` ; tests `test_bracket.py`, `test_serializers.py`.

**Interfaces :**

```python
# matchs/bracket.py
@dataclass(frozen=True, kw_only=True)
class Choix: tournoi: Tournoi; epreuves: list[TournoiJeu]; epreuve: TournoiJeu; phases: list[Phase]; phase: Phase
def choisir(slug: str, jeu: str, phase: str) -> Choix | None: ...          # nombre de requêtes constant
def empreinte_visibilite(tournoi: Tournoi) -> str: ...                     # une requête (voir « Décisions »)
def composer(choix: Choix, langue: Langue) -> dict[str, Any]: ...           # le Bracket du § 16
```

`serializers.py` : composants `Bracket`, `TournoiDuBracket`, `PhaseDuBracket`, `MatchServi` (repris par le lot 5),
`SuitesMatch`, `MatchDuBracket` (`MatchServi` + `detail`), `Manche`, `GroupeBracket`, `LigneGroupe` ; énumérations
(`etat`, `tableau`, `format`, `forfait`, `vainqueur`) en ligne. `match_servi(match, contexte) -> dict` est la fonction
que les lots 5 et 6 réemploient.

Règles :
- `jeux` : épreuves qui ont une phase tirée. `phases` : toutes celles de l'épreuve ; `finie` : au moins un match, aucun
  `a-venir` ni `en-direct`. `participants` : inscriptions comptées de l'épreuve.
- Matchs de la phase par `numero`, byes et annulés compris. `tours` : plus grand `tour` du même tableau (et du même groupe
  en poule). `suites` : numéros des matchs dont une origine est ce match (vainqueur, perdant), sinon `null`.
- Camp : inscription présente → `camp` ; sinon origine exempte, perdant d'un bye ou suite d'un double forfait → `EXEMPT` ;
  vainqueur ou perdant → `attente(issue, numero)` ; participant non encore connu → attente sans provenance.
- `score` `null` sans score (forfait compris, selon la ligne) ; `vainqueur` `null` si vide ; `corrige` = `corrige_le`
  non nul (ni date ni motif) ; `horaire` ISO à l'heure du Bénin ; `detail` par `ordre`.
- `groupes` (poules et championnat seulement, sinon `[]`) : `moteur.table` avec les tirages enregistrés, camps par
  `camp`, `qualifies` = `Phase.qualifies`, `aleatoire` repris du moteur.

- [ ] **Étape 1** : tests, vus en échec (tableaux construits par `services.configurer`, `tirer`, `saisir`, `mettre_en_direct`).
  - Simple à 5 (byes, petite finale) et double à 8 : JSON entier de matchs témoins ; attentes avec bon numéro ; `suites`.
  - Double forfait : le camp suivant est `exempt`. Phase suivante non tirée : attente sans provenance.
  - Poules et championnat (nul en BO2) : lignes entières, ordre du moteur, départage au sort (`aleatoire`).
  - Choix : jeu et phase absents, inconnus, `abc`, `\x00`, non tirée, deux jeux ; brouillon, inconnu, sans tirage : `None`.
  - Deux mondes : remplacer le joueur masqué (pseudo, nom, département, team) donne la même réponse ; son pseudo, son nom,
    son `slug`, sa team absents du corps entier ; personnages vidés de son seul côté. Même preuve avec une team non montrée.
  - Aucune clé `id`, `cle`, `inscription`, `tete_de_serie`, `capture`, `corrige_le` dans les matchs.
  - Requêtes identiques à 4 et 64 matchs, avec images, teams et manches ; poules 2 puis 8.
  - Schéma : `Camp` = `oneOf` de cinq avec `discriminator.propertyName == "genre"` et son `mapping` ; `required` exacts.
- [ ] **Étape 2** : implémenter ; `make test-cible T=apps/api/apps/matchs` ; commit `feat(matchs): lit le bracket d'une phase`.

---

### Tâche 3 : cache et signaux

**Fichiers :** créer `matchs/{cache,signals}.py`, `selections/signaux.py` ; modifier `matchs/apps.py`, `selections/services.py`
(`_marquer`) ; tests `test_cache.py`, `test_signals.py`, `selections/tests/test_services.py`.

**Interfaces :**

```python
DUREE = 3
def lire(cle: str, calcul: Callable[[], T]) -> T: ...   # clé complétée d'une génération commune
def oublier() -> None: ...                              # avance la génération
```

`signals.py`, branché par `MatchsConfig.ready()` : `post_save` et `post_delete` de `Joueur`, `Inscription`, `Phase`,
`Match`, `Manche`, `TirageAuSort` → `transaction.on_commit(oublier)`. `RedisError` attrapée dans `lire` et `oublier`.

**Captures** : après chaque écriture qui peut cacher un camp, `retirer_capture` sur les matchs publiés dont un camp n'est plus
montré, dans la même transaction. Un tournoi déjà commencé garde sa date de référence : seule une écriture peut y cacher une team.

- [ ] **Étape 1 bis** : tests, vus en échec, capture publiée puis : joueur marqué mineur, masqué, entré dans une sélection Jeunes
  par `enregistrer_effectif` ; passage supprimé ou clos avant le mois du tournoi d'une team juste complète ; membre de cette team
  masqué. Chaque fois : copie publique supprimée du stockage, original privé gardé ; annulation de la transaction : rien ne change ;
  une team qui reste montrée garde sa capture.
- [ ] **Étape 1** : tests, vus en échec : second `lire` sans recalcul ; recalcul après `oublier` ; `ttl` posé de 1 à 3 ;
  chaque modèle, écrit puis supprimé, avance la génération **après** validation
  (`django_capture_on_commit_callbacks`), pas avant, ni après annulation ; Redis injoignable
  (`override_settings(CACHES=…)` sur un port fermé) : `lire` rend le calcul, `oublier` ne lève pas, avertissement écrit.
- [ ] **Étape 2** : implémenter ; `make test-cible T=apps/api/apps/matchs` ; commit `feat(matchs): garde le bracket quelques secondes en cache`.

---

### Tâche 4 : routes, empreinte, état et registre

**Fichiers :** créer `matchs/{views,urls}.py` ; tests `test_views.py`, `apps/web/src/fiches/registre.test.ts`,
`proxy.test.ts` ; modifier `apps/web/src/fiches/registre.ts`, fichiers générés.

**Interfaces :** `GET tournois/<slug:slug>/bracket` (`lire_bracket`, paramètres `jeu`, `phase`, `langue`) ;
`etats/tournois/<slug:slug>/bracket` (204 publié avec une phase tirée, sinon 404 ; `@require_safe`, `never_cache`, comme
`lieux/views.py`).

Vue : `lire_langue` ; dans `instantane()` : `choisir`, `empreinte_visibilite`, puis `lire(cle, calcul)` qui rend
`(etag, octets)` (`JSONRenderer`). La clé porte `pk` du tournoi et de l'épreuve **résolues**, ordre de phase, langue et
empreinte, jamais le texte reçu. Réponse par `django.utils.cache.get_conditional_response` (304 vide, `W/` et listes
compris), avec `ETag` et `Cache-Control` sur 200 et 304.

Registre : `^/tournois/([^/]+)/bracket$` et `^/tournois/([^/]+)/bracket/affichage$`, même état,
`identifiant: /^[A-Za-z0-9_-]{1,200}$/`.

- [ ] **Étape 1** : tests, vus en échec.
  - 200 avec `ETag` ; même `If-None-Match` (nu, `W/`, liste) → 304 sans corps ; ancien → 200 ; `HEAD` ; `post` 405.
  - Cache chaud : second GET sans recalcul (nombre de requêtes moindre et constant à 4 et 64 matchs).
  - Score saisi par `saisir` puis signaux exécutés : nouveau corps, nouvelle empreinte.
  - **Visibilité, cache chaud, sans signaux**, paramétré : `Joueur.objects.filter().update(mineur=True)`,
    `update(masque=True)`, `selections.services.enregistrer_selection` Jeunes, `Effectif.objects.bulk_create`, et, pour une
    team juste complète, le masquage d'un membre puis `Passage.objects.filter().update(sortie=…)` :
    la demande suivante avec l'ancienne empreinte répond 200, sans pseudo ni `slug`, `ETag` différent.
  - Démasqué : le nom revient. Catégorie passée à Jeunes : tout masqué. Dépublié en brouillon : 404.
  - `langue=en` et `fr` : réponses distinctes ; `de` : 400 ; 404 inconnu. Redis injoignable : 200.
  - `ETag` identique pour deux demandes après expiration sans changement (`cache.clear()`).
  - Instantané (`transaction=True`, `lire_pendant` de `jeux.tests.test_lecture_coherente`) : une manche ajoutée en cours de
    lecture n'y est pas.
  - États : tiré 204, non tiré, brouillon, inconnu 404. Registre et proxy : deux motifs, `..`, `/bracket/x` hors registre.
- [ ] **Étape 2** : implémenter ; `make generate` ; `make test-cible T="apps/api/apps/matchs apps/web/src/fiches apps/web/src/proxy.test.ts"`,
  `make check-generated`, `make typecheck` ; commit `feat(matchs): sert le bracket avec son empreinte`.

---

### Tâche 5 : tournois

**Fichiers :** modifier `tournois/{annuaire,calendrier,fiche,serializers,views,urls}.py` (seulement ceux nécessaires),
`tests/{test_api*,test_schema}.py`, `apps/web/src/api/{tournois,calendrier,fiche-tournoi}*.ts`, fichiers générés.

**Interfaces :**

```python
# tournois/serializers.py — n'importe jamais « matchs » (seulement les relations liaisons__phases, classement)
def statut_servi(tournoi: Tournoi) -> str: ...   # statut_public ; « en-direct » si « en-cours » et tournoi.en_direct
```

- `commun` et la fiche emploient `statut_servi` (ligne, calendrier, fiche). `statut_public` et le filtre `?statut=` ne
  changent pas : « en-cours » comprend les tournois en direct ; `?statut=en-direct` est ignoré.
- `LigneTournoi.phases` : formats des phases dans l'ordre ; `[]` si plusieurs jeux ou aucune phase (hors
  `TournoiCalendrier`). Préchargement `liaisons__phases` dans l'annuaire.
- `FicheTournoi` : `phases` = `[{jeu, ordre, format}]` (remplace celles de la ligne), `onglets` = `{bracket, matchs}` vrais
  dès une phase tirée, `resultats` vrai si « termine » avec un classement ; `lien_bracket` = `{prefixe: "b", code}` si
  `bracket` et code non vide, sinon `null` ; `corrige_le` ISO ou `null`. Composants `PhaseTournoi`, `OngletsTournoi`.
- Web : `StatutTournoi` gagne `'en-direct'` (`tournois.ts`, et ses copies de `calendrier.ts`, `fiche-tournoi.ts`) ;
  `FormatPhase` et les champs ajoutés ; `FicheTournoi` omet le `phases` de la ligne ;
  `CriteresTournois.statut?: Exclude<StatutTournoi, 'en-direct'>`.
- Consommateurs, sans changement attendu : `Status` et `cartes.*` connaissent déjà « en-direct » ; l'agenda de l'en-tête
  reste (ni terminé ni annulé) ; « Ouverture » et « Clôture » restent réservées à « a-venir ». Les statuts de l'accueil, du
  jeu et des tournois joués sont d'autres types, non touchés.

- [ ] **Étape 1** : tests, vus en échec.
  - Annuaire, calendrier, fiche : « en-direct » après `mettre_en_direct`, « en-cours » après le score ; `en_direct` vrai
    posé par `update` sur un annulé puis un terminé : ignoré ; `?statut=en-cours` le liste, `?statut=en-direct` = défaut.
  - `phases` (aucune, deux, plusieurs jeux) ; `onglets` et `lien_bracket` avant tirage, après, terminé avec et sans phase.
  - JSON entiers des tests 4a complétés ; requêtes constantes avec phases.
  - Schéma : `statut` à cinq valeurs sur les trois composants, `required` exacts, `lien_bracket` et `corrige_le` annulables.
  - Web : preuves de types de `tournois.test.ts`, `calendrier.test.ts`, `fiche-tournoi.test.ts` dans les deux sens avec
    `schema.d.ts` ; fixtures complétées.
- [ ] **Étape 2** : implémenter ; `make generate` ; `make test-cible T="apps/api/apps/tournois apps/api/apps/matchs apps/web/src"`, `make check-generated`,
  `make typecheck`. **Si `typecheck` échoue sur un fichier hors du lot** (objet `LigneTournoi` ou `FicheTournoi` écrit à la
  main dans un test, une démonstration ou une page) : ne pas y toucher ni rendre les champs facultatifs, s'arrêter et
  signaler la liste. Commit `feat(tournois): sert les phases, les onglets et le statut « en direct »`.

---

### Tâche 6 : vérification du lot

- [ ] `make lint`, `make typecheck`, `make test-cible T="apps/api apps/web/src"`.
- [ ] `make coverage-diff BASE=feature/brackets-matchs` : 100 % du code modifié.
- [ ] `make check-generated`, `make migrations-check` (aucune migration). e2e et visuel : sans objet, la CI joue la suite.
- [ ] Périmètre : `make devteam-perimetre LOT=4-api-bracket PLAN=docs/superpowers/plans/brackets-matchs/4-api-bracket.md BASE=origin/feature/brackets-matchs` ;
  attendu « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, commits, commandes, résultats, points à signaler (dont : `score` et
  `manches` sont des `number[]` au schéma, pour les lots 7 et 12).
