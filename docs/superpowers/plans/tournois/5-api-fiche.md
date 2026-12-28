# Tournois, API de la page d'un tournoi — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : l'API sert la page d'un tournoi, ses participants, son fichier d'agenda et leurs états ; les deux adresses
`/tournois/<slug>` et `/tournois/<slug>/participants` entrent au registre des fiches.

**Architecture** : lecture de la fiche dans `apps/tournois/fiche.py`, fichier d'agenda dans `apps/tournois/agenda.py`
(sans dépendance), participants lus par `apps.inscriptions.lecture` et mis en forme par `apps.inscriptions.serializers`.
Routes dans `apps/tournois/{views,urls}.py`. Chaque page se lit dans `selections.lecture.instantane()`, en un nombre
constant de requêtes. Aucune migration, aucune route d'écriture, aucune page.

**Stack** : Django 6.1, DRF, drf-spectacular, PostgreSQL 18, pytest ; Next.js, TypeScript, Vitest.

**Spec** : `docs/superpowers/specs/2026-12-28-4a-tournois.md` (§ 5, 6, 9, 11, 14 et § 17 ; elle fait autorité). Plan de
la mission `tournois`, lot `5-api-fiche` sur 15.

## Exécution

- **Mission** : `tournois` · **Issue** : à compléter au lancement
- **Branche** : `feature/tournois-5-api-fiche` · **Base** : `feature/tournois` · **Profil** : complet
- **Dépendances** : `4-api-annuaire` fusionné (donc aussi 1 et 2). Ce lot est alors le seul à régénérer
  `apps/api/openapi.yaml` et `apps/web/src/api/schema.d.ts`.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- Un commit par tâche sur la branche du lot, Conventional Commits en français, une ligne, sans numéro d'issue, sans
  trailer, **jamais de mention de co-auteur IA**. Jamais de commit sur `develop`, `main` ou `feature/tournois`, jamais de
  `--force` ni de `--no-verify`.

## Avancement

Statut : 🟡 en cours · Prochaine tâche : 4

- [x] **Tâche 1** Fiche d'un tournoi · `feature/tournois-5-api-fiche`
- [x] **Tâche 2** Participants
- [x] **Tâche 3** Fichier d'agenda
- [ ] **Tâche 4** États et registre des fiches
- [ ] **Tâche 5** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours
de tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la prochaine
étape.

## Fichiers du lot (exclusifs)

- `apps/api/apps/tournois/fiche.py` [nouveau]
- `apps/api/apps/tournois/agenda.py` [nouveau]
- `apps/api/apps/tournois/serializers.py`
- `apps/api/apps/tournois/views.py`
- `apps/api/apps/tournois/urls.py`
- `apps/api/apps/tournois/tests/test_api_fiche.py` [nouveau]
- `apps/api/apps/tournois/tests/test_api_participants.py` [nouveau]
- `apps/api/apps/tournois/tests/test_agenda.py` [nouveau]
- `apps/api/apps/tournois/tests/test_schema.py`
- `apps/api/apps/inscriptions/lecture.py`
- `apps/api/apps/inscriptions/serializers.py` [nouveau]
- `apps/api/openapi.yaml` (généré : `make generate`)
- `apps/web/src/api/schema.d.ts` (généré : `make generate`)
- `apps/web/src/fiches/**`
- `apps/web/src/proxy.test.ts`
- `docs/superpowers/plans/tournois/5-api-fiche.md` (ce plan : Avancement)

Le lot ne crée aucun composant : la règle commune des nouveaux composants ne lui ajoute aucun fichier.

## Fichiers en lecture seule

- `apps/api/apps/tournois/{models,services,lecture,liens,annuaire,calendrier}.py`, `tournois/tests/fabriques.py`
- `apps/api/apps/inscriptions/{models,services,nombres}.py` et `inscriptions/tests/**`
- `apps/api/apps/{joueurs,teams,lieux,communautes,textes,images,liens,noyau,selections,jeux,federation}/**`
- `apps/api/config/**`, `apps/api/conftest.py`, `apps/api/pyproject.toml`, `apps/web/src/proxy.ts`, `docker/**`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## Arbitrages de la relecture croisée

Rendus le 2026-12-28 ; ils l'emportent sur le reste du plan.

- A1, A2 et A3 sont confirmés : lieu non publié → `lieu_accueil: null` ; communauté non publiée → `organisateur: {"slug": "", "nom": ""}` ; langue : la règle du lot 1 seule (étapes et points tenus cohérents par son service).
- `lien` vaut `{"prefixe": "t", "code": ""}` pour un tournoi repris par la migration et jamais réécrit.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM ; données par les services
  (`enregistrer_tournoi`, `changer_statut`, `inscrire`, `retirer`, `pointer`) ou les fabriques. Ne jamais modifier le
  code de production pour faire passer un test. 100 % du code modifié couvert. Ni `retry` ni attente fixe.
- `pytest` : `filterwarnings = error` ; `mypy` strict ; `ruff` avec les règles `S`.
- Toute route : `never_cache`, `AllowAny`, `authentication_classes = []`. Le schéma ne contient jamais le mot « mineur ».
- Aucune dépendance nouvelle. Tout commit qui change l'API lance `make generate` et commite les fichiers générés.
- Noms et formes du § 17 inchangés : `FicheTournoi`, `ParticipantsTournoi`.

## Ce que les lots amont livrent

**Avant la tâche 1**, lire le code des lots 1, 2 et 4 ; un écart qui empêche une règle : s'arrêter et le signaler.

- `tournois.lecture` : `publies`, `statut_public`, `label`, `lieu_affiche`, `departement_affiche` (vérifier s'il rend la
  clé ou le nom : la fiche sert `departement_cite(<clé>)`), `langue_du_tournoi`.
- `tournois/liens.py` : `PREFIXE == "t"`, brouillon `NON_PUBLIE`.
- `inscriptions.nombres` : `COMPTEES`, `inscrits_par_epreuve`.
- `inscriptions.lecture.participants(epreuve, page) -> PageParticipants` (`inscrits`, `non_affiches`, `total`, `page`,
  `par_page`, `inscriptions`), qui retient les non affichables et les tournois Jeunes, trie et pagine. Préchargements
  du plan 2 : `joueur.image`, `joueur.actuels` (à passer à `teams_actuelles`), `team.logo`,
  `inscription.alignes_affiches` (affichables, triés par pseudo).
- Fabriques du lot 2 : `inscriptions.tests.fabriques.{creer_epreuve,creer_inscription,aligner}`.
- Lot 4, dans `tournois/serializers.py` : la forme `LigneTournoi` (champs communs, énumérations en ligne, `FormatEpreuve`
  s'il la déclare). La fiche les **réemploie** (extraire une fonction des champs communs si besoin), sans seconde règle.

## Règles confirmées

- **A1 Lieu non publié** : `lieu_accueil` vaut `null` (le type exige un `slug`, qui ferait un lien mort). Le nom et la
  ville restent dans `lieu` ; ni adresse ni coordonnées ne sortent.
- **A2 Communauté non publiée** : `organisateur == {"slug": "", "nom": ""}`. `null` l'attribuerait à la FBSE, son nom est
  interdit par la 3c (« absent des pages liées »). Les lots 9 et 13 masquent l'organisateur si `nom` est vide.
- **A3 Langue** : une seule, `langue_du_tournoi`, pour tous les textes, étapes et points compris. Si la fonction du lot 1
  ne regarde pas tous ces textes, s'arrêter et le signaler : ne pas écrire de seconde règle.

## Points de revue

1. **Mineurs** : un non affichable n'est dans aucune réponse ; il est compté, et ni la pagination, ni l'ordre, ni un
   numéro (tête de série, identifiant, date d'inscription, rang d'aligné) ne le situe.
2. **Team** : jamais un nombre d'alignés ni de non affichés d'une team, ni titulaire ou remplaçant, même par l'ordre.
3. **Jeunes** : ni joueur, ni team, ni aligné, même marqués majeurs ; les inscrits restent comptés.
4. **Brouillon** : 404 pour la fiche, les participants, l'agenda, les deux états et le lien court.
5. **Non publié** : lieu (adresse, coordonnées, `slug`), communauté (nom, `slug`), règlement (adresse du fichier).
6. **Dates** : heure du Bénin, UTC dans l'agenda, fin exclusive, journée entière sans heure, `ouverture` seulement future.
7. **Places et nombres** : retirées hors des nombres, « inscriptions-ouvertes » jamais servi, annulé visible.
8. Instantané, requêtes constantes, noms de composants OpenAPI sans conflit (`--fail-on-warn`).

Aucune interface : pas de contrôle visuel dans ce lot.

---

### Tâche 1 : fiche d'un tournoi

**Fichiers :**
- Créer : `apps/api/apps/tournois/fiche.py`
- Modifier : `apps/api/apps/tournois/{serializers,views,urls}.py`, fichiers générés
- Test : `apps/api/apps/tournois/tests/{test_api_fiche,test_schema}.py`

**Interfaces :**
- Consomme : `joueurs.lecture.code_court`, `joueurs.serializers.{JeuCiteSerializer,DepartementCiteSerializer,
  departement_cite,LienFicheSerializer,ErreurFicheSerializer,image_servie}`, `images.serializers.ImageSerializer`,
  `textes.serializers.{FormatField,LangueFichierField}`, `noyau.traduction.{lire_langue,traduit,PARAMETRE_LANGUE}`.
- Produit :

```python
# tournois/fiche.py
@dataclass(frozen=True, kw_only=True)
class FicheLue:
    tournoi: Tournoi                 # lieu_accueil, communaute, reglement, image joints ; liaisons__jeu, etapes préchargés
    inscrits: dict[int, int]         # par épreuve
    code_court: str
def lire_fiche(slug: str) -> FicheLue | None: ...      # None : absent ou brouillon
```

Route `tournois/<slug:slug>` (`lire_tournoi`, `?langue`). Forme : `FicheTournoi` du § 17, composants `FicheTournoi`,
`EpreuveTournoi`, `Organisateur`, `LieuDAccueil`, `EtapeTournoi`, `ReglementTournoi`, `DocumentReglement`.

Règles :
- `inscrits` : somme des épreuves, non affichables compris. `jeux` : dans l'ordre des épreuves, avec `participants`,
  `titulaires` (`null` pour des joueurs), `places` (`null` : sans limite), `inscrits`.
- `heure` : `HH:MM` ou `null` ; `cloture` : `timezone.localtime(...).isoformat()` (`+01:00`) ou `null` ;
  `ouverture` : seulement si la date est postérieure à `timezone.localdate()` (même fonction que la ligne du lot 4).
- Textes absents `""` ; `deroule` dans l'ordre des étapes ; `reglement.points` : les textes de la langue servie.
- `reglement.document` : `null` si aucun document **ou** `publie` faux. Les points restent.
- `organisateur` : `null` sans communauté, `{slug, nom}` publiée, A2 sinon. `lieu_accueil` : A1 ; publié,
  `{slug, nom, ville, adresse, latitude, longitude}`.
- `lien = {"prefixe": PREFIXE, "code": code_court(PREFIXE, pk)}` ; `code` vide s'il n'y en a pas.

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - Fiche complète puis nue (en ligne, sans texte, sans image, sans règlement) : JSON entier égal.
  - Brouillon et inconnu : 404 `{"detail": "introuvable"}` ; annulé et terminé : 200, `statut` `annule` (avec
    `annulation`) et `termine` ; `a-venir` et `inscriptions-ouvertes` servent `a-venir`.
  - `/api/v1/liens/t/<code>` d'un brouillon : 404 ; publié : 200.
  - A1 : lieu non publié avec adresse et coordonnées reconnaissables : `lieu_accueil is None`, `lieu` « nom, ville »,
    ni adresse, ni coordonnées, ni `slug` du lieu dans le corps (FR et EN). Publié sans position : `latitude is None`.
  - A2 : communauté non publiée : `{"slug": "", "nom": ""}`, ni son nom ni son `slug` dans le corps.
  - Règlement non publié : `document is None`, les points présents, la clé publique absente du corps.
  - Langue : anglais complet → `en` ; un titre d'étape, puis un point, sans anglais → `fr` et tous les textes français ;
    `?langue=de` : 400.
  - Nombres : deux épreuves, une inscription retirée non comptée, une présente comptée, un non affichable compté.
  - `ouverture` : hier et aujourd'hui → `null`, demain → la date.
  - Requêtes : même nombre avec 1 puis 3 épreuves et 0 puis 6 étapes. `Cache-Control` `no-store` ; `post` 405.
  - Instantané (`transaction=True`, `lire_pendant` de `jeux.tests.test_lecture_coherente`) : une étape ajoutée juste
    avant la première lecture de la table des étapes reste hors de la réponse.
  - Schéma : `required` exacts ; annulables : `heure`, `departement`, `image`, `organisateur`, `lieu_accueil`,
    `ouverture`, `cloture`, `titulaires`, `places`, `latitude`, `longitude`, `document`.
- [ ] **Étape 2** : implémenter ; `make generate`.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/tournois`, `make check-generated`, `make typecheck` ; cocher ; commit
  `feat(tournois): sert la page d'un tournoi`.

---

### Tâche 2 : participants

**Fichiers :**
- Créer : `apps/api/apps/inscriptions/serializers.py`
- Modifier : `apps/api/apps/inscriptions/lecture.py`, `apps/api/apps/tournois/{views,urls}.py`, fichiers générés
- Test : `apps/api/apps/tournois/tests/{test_api_participants,test_schema}.py`

**Interfaces :**
- Consomme : la lecture de la tâche 1 (brouillon écarté), `participants(epreuve, page)`, `FormatEpreuve`,
  `joueurs.lecture.{affichables,teams_actuelles,cle_de_tri}`, `TeamCiteeSerializer`.
- Produit : route `tournois/<slug:slug>/participants` (`lire_participants`, paramètres `jeu`, `page`, `langue`) ;
  `ParticipantsTournoiSerializer` (composants `ParticipantsTournoi`, `JoueurParticipant`, `TeamParticipante`,
  `AligneCite`).

Règles :
- `jeu` : `slug` du jeu ; absent ou inconnu : la première épreuve. La réponse rend le `slug` servi.
- `base` = `inscrits`, `total` = affichables, `non_affiches`, `page`, `par_page = 48`. `page` hostile ou hors bornes :
  ramenée d'après `total` (`page_bornee`), jamais d'après `base`.
- Épreuve de joueurs : `joueurs` rempli, `teams == []` ; inversement pour des teams.
- Ordre : tête de série (jamais publiée) puis pseudo ou nom de team, sans accent ni casse, puis `slug`.
- `alignes` : `alignes_affiches`, triés par pseudo (ni l'ordre d'alignement ni les titulaires d'abord) ; ne jamais lire
  `inscription.alignes`.
- Jeunes : les deux listes vides, `total == 0`, `non_affiches == base`, teams comprises.
- Le lot 2 livre déjà ces règles : ne retoucher `inscriptions/lecture.py` que pour combler un écart (préchargement
  manquant vu par le test des requêtes) ; les tests du lot 2 restent verts sans modification.
- `langue` n'agit que sur son refus (400) : la réponse n'a aucun texte traduit hors noms de départements, servis comme
  dans l'annuaire des joueurs.

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - JSON entier d'une épreuve de joueurs et d'une de teams.
  - Mineur, masqué et joueur d'une sélection Jeunes inscrits : absents du corps (pseudo, nom, `slug`), `non_affiches == 3`.
  - Position : deux mondes, le non affichable ayant la tête de série 1 et le nom premier, puis la dernière et le nom
    dernier : réponses identiques.
  - Pagination : 49 affichables et 5 non affichables → page 1 de 48, page 2 d'un, `page=99` → 2, `total == 49`,
    `base == 54` ; 48 affichables et 1 non affichable → pas de page 2.
  - Aucune clé de la réponse parmi `id`, `tete_de_serie`, `etat`, `origine`, `inscrite_le`, `titulaire`, `ordre` ; une
    team n'a que `slug`, `nom`, `tag`, `logo`, `alignes`.
  - Team avec un aligné non affichable : listée, sans lui, et `base`, `non_affiches`, `total` comptent des teams. Team
    dont aucun aligné n'est affichable : `alignes == []`. Remplaçant alphabétiquement premier : rendu premier.
  - Jeunes, joueurs majeurs puis teams : listes vides, `non_affiches == base`.
  - Retirée : ni listée ni comptée ; présente : les deux. Annulé : servi. Brouillon, inconnu : 404. Sans inscription :
    200, `base == 0`.
  - `jeu` absent, inconnu, second jeu ; `page=abc`, `page=-1`, nombre démesuré.
  - Requêtes : même nombre avec 1 puis 48 joueurs (chacun avec image et team), puis 1 et 12 teams de 5.
  - Schéma : `required` exacts ; annulables `nom`, `image`, `departement`, `logo`, `titulaires`.
- [ ] **Étape 2** : implémenter ; `make generate`.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/tournois apps/api/apps/inscriptions"`, `make check-generated` ;
  cocher ; commit `feat(tournois): sert les participants d'un tournoi`.

---

### Tâche 3 : fichier d'agenda

**Fichiers :**
- Créer : `apps/api/apps/tournois/agenda.py`
- Modifier : `apps/api/apps/tournois/{views,urls}.py`, fichiers générés
- Test : `apps/api/apps/tournois/tests/{test_agenda,test_schema}.py`

**Interfaces :**
- Consomme : `publies`, `statut_public`, `langue_du_tournoi`, `lieu_affiche`, `settings.SITE_URL`.
- Produit :

```python
# tournois/agenda.py : pur, aucune requête au-delà de ce que le tournoi porte déjà
def echapper(texte: str) -> str: ...
def plier(ligne: str) -> str: ...
def fichier_agenda(tournoi: Tournoi, langue: Langue, *, horodatage: datetime) -> bytes: ...
```

Route `tournois/<slug:slug>/agenda.ics` (`lire_agenda_tournoi`, `?langue`).

Contenu (RFC 5545) : `VCALENDAR` avec `VERSION:2.0`, `PRODID:-//FBSE//Tournois//FR`, `CALSCALE:GREGORIAN`,
`METHOD:PUBLISH` ; un `VEVENT` avec `UID:tournoi-<pk>@fbse.bj` (indépendant de la langue, du slug et de
l'environnement), `DTSTAMP` UTC, `DTSTART`, `DTEND`, `SUMMARY` (nom), `LOCATION` (`lieu_affiche`, jamais l'adresse
postale), `URL` (`SITE_URL` + `/tournois/<slug>`, préfixe `/en` en anglais).
- Avec heure : `DTSTART` = début à l'heure du Bénin (`timezone.get_default_timezone()`), écrit `YYYYMMDDTHHMMSSZ` ;
  `DTEND` = minuit du lendemain de `fin`, heure du Bénin, en UTC (23 h 00 Z le jour `fin`).
- Sans heure : `DTSTART;VALUE=DATE:<debut>`, `DTEND;VALUE=DATE:<fin + 1 jour>`.
- `echapper` : `\` d'abord, puis `;` et `,` ; `\r\n`, `\r`, `\n` → `\n` littéral ; autres caractères de contrôle retirés,
  sauf la tabulation ; `:` intact. `URL` est une URI : non échappée.
- `plier` : lignes de 75 **octets** UTF-8 au plus, suites par `CRLF` + une espace (comptée), jamais au milieu d'un
  caractère ; tout le fichier en `CRLF`, dernier compris.

Négociation et schéma : `APIView` avec une classe de négociation qui ignore `Accept` et `?format=` (rend le premier
moteur, `JSONRenderer`) ; le succès est un `HttpResponse` direct, `Content-Type: text/calendar; charset=utf-8`,
`Content-Disposition: attachment; filename="<slug>.ics"` ; le 404 reste en JSON. Schéma :
`responses={(200, "text/calendar"): OpenApiTypes.STR, 404: ErreurFicheSerializer}`.

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - Fichier entier attendu, à horodatage fixé, avec puis sans heure.
  - Heure 10:00, du 31/12/2026 au 02/01/2027 : `20261231T090000Z` et `20270102T230000Z` ; heure 00:30 : `DTSTART` la
    veille à 23:30 Z. Journée entière d'un jour : `DTEND` au lendemain ; aucune ligne `DT*;VALUE=DATE` ne contient `T`.
  - `echapper("a\\b;c,d\r\ne:f\x00")` → `a\\b\;c\,d\ne:f` (une barre littérale par échappement).
  - `plier` : 75 octets non plié, 76 plié ; nom accentué et avec « — » de 120 caractères : chaque ligne ≤ 75 octets et
    décodable seule ; le dépliage rend la ligne d'origine.
  - `UID` identique en FR, EN et après renommage et changement d'adresse ; différent entre deux tournois.
  - Route : `Accept` absent, `*/*`, `text/calendar`, `application/json`, `text/html` → 200 `text/calendar` ;
    `?format=json` → même fichier. Brouillon, terminé, annulé, inconnu : 404 JSON. `no-store`, `post` 405.
  - Lieu et communauté non publiés : ni adresse ni nom de communauté dans le fichier. En ligne : `LOCATION:En ligne`,
    `Online` en anglais, et `URL` préfixée `/en`.
  - Schéma : la réponse 200 de `lire_agenda_tournoi` n'a que `text/calendar`, de type chaîne ; la 404 est en JSON.
- [ ] **Étape 2** : implémenter ; `make generate` (sans avertissement).
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/tournois`, `make check-generated`, `make typecheck` ; cocher ; commit
  `feat(tournois): sert le fichier d'agenda d'un tournoi`.

---

### Tâche 4 : états et registre des fiches

**Fichiers :**
- Modifier : `apps/api/apps/tournois/{views,urls}.py`, `apps/web/src/fiches/registre.ts`, `apps/web/src/proxy.test.ts`
- Test : `tournois/tests/{test_api_fiche,test_api_participants}.py`, `apps/web/src/fiches/registre.test.ts`,
  `apps/web/src/proxy.test.ts`

**Interfaces :**
- Consomme : `publies`, `inscriptions.models.Inscription`, `COMPTEES`, les entrées `tournois` et `calendrier` du lot 4.
- Produit : `etats/tournois/<slug:slug>` (204 publié, 404 sinon) et `etats/tournois/<slug:slug>/participants` (204 publié
  avec au moins une inscription comptée, sur n'importe quelle épreuve, 404 sinon) ; vues `@csrf_exempt @require_safe`
  sans corps, comme `lieux/views.py`. Deux entrées de `FICHES` : motifs `^/tournois/([^/]+)$` et
  `^/tournois/([^/]+)/participants$`, `identifiant: /^[A-Za-z0-9_-]{1,200}$/`.

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - États : publié, annulé, terminé → 204 ; brouillon, inconnu → 404 pour les deux. Participants : sans inscription 404,
    seulement retirée 404, second jeu seul 204, Jeunes avec inscrits 204 (l'onglet dit les comptés). Corps vide,
    `no-store`, `post` 405.
  - `registre.test` : les deux motifs, `..`, `x.png`, 201 caractères ; `/tournois/a/b`, `/tournois/a/participants/x`,
    `/tournois/a/participants/`, `/tournois/` ne sont pas des fiches.
  - `proxy.test` : `/tournois/x/participants` et `/en/…` demandent l'état des participants ; 404 → réécrit vers
    `_fiche-introuvable`. Le cas « ne ferme pas `/tournois/demo` » lit désormais un état : le garder s'il reste vert avec
    l'API factice, sinon le remplacer par un chemin sans fiche, assertion inchangée.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/tournois apps/web/src/fiches apps/web/src/proxy.test.ts"`,
  `make typecheck` ; cocher ; commit `feat(web): inscrit la page d'un tournoi et ses participants au registre`.

---

### Tâche 5 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

Critères du § 14 couverts côté API : non affichable absent et compté, sans position ; team sans nombre d'alignés et
tournoi Jeunes sans participant ; brouillon 404, annulé visible ; « Inscriptions ouvertes » jamais servi ; agenda à la
bonne heure (l'ouverture réelle dans Google Agenda et Calendrier d'Apple reste à faire après le lot 13).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/api apps/web/src"`.
- [ ] `make coverage-diff BASE=feature/tournois` : 100 % du code modifié.
- [ ] `make check-generated` et `make migrations-check` (aucune migration nouvelle).
- [ ] e2e : aucun fichier touché ; la suite complète est laissée à la CI de la PR (§ 17).
- [ ] Périmètre : `make devteam-perimetre LOT=5-api-fiche PLAN=docs/superpowers/plans/tournois/5-api-fiche.md BASE=origin/feature/tournois` ;
  attendu : « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée, jamais le plan modifié pour la faire
  disparaître).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
