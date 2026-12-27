# Lieux, communautés et associations, API — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : l'API sert les annuaires, les fiches et les états des lieux, des communautés et des associations ; la
démonstration des communautés est complète ; le chiffre « lieux » est calculé ; l'accueil et le club d'une team gagnent
les champs du § 17 ; la clé `associations` et six fiches entrent aux registres ; les fichiers générés et le site suivent.

**Architecture** : lectures dans `apps/{lieux,communautes}/lecture.py` (celle des associations vient du lot 4),
`serializers.py`, `views.py`, `urls.py` (découvert). Chaque annuaire et chaque fiche se compose dans
`selections.lecture.instantane()`, en un nombre constant de requêtes. Aucune migration, aucune page.

**Stack** : Django 6.1, DRF, drf-spectacular, PostgreSQL 18, pytest ; Next.js, TypeScript, Vitest, Playwright.

**Spec** : `docs/superpowers/specs/2026-12-27-3c-lieux-communautes-associations.md` (§ 5 à 11, 13, 14 et § 17
« Organisation du travail » ; elle fait autorité). Plan de la mission `lieux-communautes`, lot `6-base-api` sur 14.

## Exécution

- **Mission** : `lieux-communautes` · **Issue** : à créer
- **Branche** : `feature/lieux-communautes-6-base-api` · **Base** : `feature/lieux-communautes` · **Profil** : complet
- **Dépendances** : `3-communautes-modeles`, `4-associations-modeles`, `5-contact`,
  `7-partage` fusionnés (donc aussi 1 et 2). Ce lot est alors le seul à régénérer `apps/api/openapi.yaml` et
  `apps/web/src/api/schema.d.ts`.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne, Conventional
  Commits en français, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon, aucun commit
  sans demande explicite. Jamais de commit sur `develop`, `main` ou `feature/lieux-communautes`, jamais de `--force`,
  jamais de `--no-verify`.

## Arbitrages rendus

- **A1** `apps/web/src/proxy.test.ts` est à ce lot, qui attend donc 7. Ses cas emploient `/lieux` comme page **sans
  fiche** (réécriture, « laisse passer », porte des démonstrations `/lieux/demo`, `x-fbse-chemin`, « aucune demande
  pour ») : l'entrée de la tâche 8 les fait échouer. Y remplacer `/lieux` par `/tournois`, assertions inchangées.
- **A2** la démonstration `c-team-header/page.tsx` est à ce lot : ajouter le seul `slug` à ses clubs littéraux.
- **A3** `docs/composants/c-community-card.md` est à ce lot : la fiche décrit « jeu · ville », la mettre à jour.
- Le lot n'est pas scindé : les deux moitiés se suivraient, à cause des fichiers générés, et retarderaient 11, 12 et 13.

## Avancement

Statut : 🟡 en cours · Prochaine tâche : 8

- [x] **Tâche 1** Chiffre « lieux » calculé et libellé · `feature/lieux-communautes-6-base-api`
- [x] **Tâche 2** Démonstration enrichie et éléments non publiés
- [x] **Tâche 3** Champs ajoutés : accueil, carte d'une communauté, club d'une team
- [x] **Tâche 4** Routes et états des lieux
- [x] **Tâche 5** Annuaire et états des communautés
- [x] **Tâche 6** Fiche d'une communauté
- [x] **Tâche 7** Routes et états des associations
- [ ] **Tâche 8** Clé `associations` et registre des fiches
- [ ] **Tâche 9** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours
de tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la prochaine
étape.

## Fichiers du lot (exclusifs)

- `apps/api/apps/lieux/**`
- `apps/api/apps/communautes/**`
- `apps/api/apps/associations/**`
- `apps/api/apps/tournois/**`
- `apps/api/apps/teams/**`
- `apps/api/apps/accueil/**`
- `apps/api/apps/jeux/**`
- `apps/api/apps/chiffres/**`
- `apps/api/apps/federation/**`
- `apps/api/openapi.yaml` (généré : `make generate`)
- `apps/web/src/api/schema.d.ts` (généré : `make generate`)
- `apps/web/src/api/accueil*.ts`
- `apps/web/src/api/contenus*.ts`
- `apps/web/src/api/fiche-jeu*.ts`
- `apps/web/src/api/fiche-team*.ts`
- `apps/web/src/api/presentation*.ts`
- `apps/web/src/fiches/**`
- `apps/web/src/config/**`
- `apps/web/src/composants/CommunityCard/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-community-card/**`
- `apps/web/src/i18n/dictionnaires/accueil.*`
- `apps/web/src/i18n/dictionnaires/federation.*`
- `apps/web/src/i18n/dictionnaires/habillage.*`
- `apps/web/src/i18n/dictionnaires/cartes.*`
- `apps/web/src/composants/TeamHeader/TeamHeader.test.tsx`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-team-header/page.tsx` (seulement le `slug` des clubs)
- `apps/web/src/proxy.test.ts`
- `docs/composants/c-community-card.md`
- `apps/web/src/app/[langue]/(site)/page.test.tsx`
- `apps/web/src/app/[langue]/(site)/page-sections.tsx`
- `apps/web/src/app/[langue]/(site)/federation/**`
- `apps/web/src/app/[langue]/(site)/jeux/[slug]/page.test.tsx` (jeu d'essai seulement)
- `apps/web/src/app/[langue]/(site)/teams/[slug]/page.test.tsx` (jeu d'essai seulement)
- `apps/web/e2e/tests/accueil.spec.ts`
- `apps/web/e2e/tests/federation.spec.ts`
- `apps/web/e2e/tests/jeu.spec.ts`
- `docs/superpowers/plans/lieux-communautes/6-base-api.md` (ce plan : Avancement)

## Fichiers en lecture seule

- `apps/api/apps/{liens,contact,legal,images,joueurs,noyau,selections,actualites,textes}/**`
- `apps/api/config/**`, `apps/api/conftest.py`, `apps/api/pyproject.toml`
- `apps/web/src/api/{fiche-joueur,images,client}.ts` (types repris), `apps/web/src/composants/TeamHeader/TeamHeader.tsx`
- Tout le reste de `apps/web/**`, `docs/superpowers/specs/**`, `compose*.yml`, `make/**`, `scripts/**`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue** (jamais de modification de ces fichiers depuis ce
lot).

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM ; données par les services ou les
  fabriques. Ne jamais modifier le code de production pour faire passer un test (le signaler). 100 % du code modifié
  couvert. Ni `retry` ni attente fixe. Commandes par `make` (et `git`). Un test adapté prouve au moins autant qu'avant.
- `pytest` : `filterwarnings = error` ; `mypy` strict ; `ruff` avec les règles `S`.
- Aucune route d'écriture, aucune migration, aucune dépendance, aucune page. Aucun lien vers les trois annuaires.
- Toute route : `never_cache`, `AllowAny`, `authentication_classes = []`. Le schéma ne contient jamais le mot « mineur ».
- Tout commit qui change l'API lance `make generate` et commite les deux fichiers générés.
- Données de démonstration fictives (dépôt public).

## Ce que les lots amont livrent

**Avant la tâche 1**, vérifier dans le code (plans `2`, `3`, `4` de la mission) ; un écart qui empêche une règle :
s'arrêter et le signaler.

- Lieux : `Lieu` (`publie`, `equipements`, textes `_fr`/`_en`, `responsable_{nom,telephone,courriel}`, `accord_le`,
  `accueille_tournois`), `PhotoDeLieu` (`lieu.photos`), `lieux.lecture.publies()`, `lieux.liens.PREFIXE == "l"`,
  `lieux.tests.fabriques.creer_lieu` ; démonstration : 13 publiés dans 7 départements, 1 non publié, `cyber-akpakpa`.
- Communautés : `Communaute` (`publiee`, `ville` et `departement` vides si nationale, `type`, `creation`,
  `lieu_habituel`, `jeux` en lignes `JeuDeLaCommunaute`), `LienDeJonction`, `lecture.{publiees, liens_publies}`
  (`liens_controles`), `enregistrer_communaute`, `liens.PREFIXE == "k"`, fabriques `creer_communaute`,
  `creer_lien_de_jonction`.
- Tournois : `tournois.lecture.{Rattaches, rattaches, nombre_organises}` ; la démonstration rattache déjà lieux et
  communauté.
- Associations : `lecture.{publiees, lire_annuaire, lire_fiche, Annuaire, LigneLue, TeamLue, FicheLue, PAR_PAGE}` ;
  `teams.lecture.FicheLue.club: Association | None` ; `associations.demo.ASSOCIATIONS`.

## Points de revue

1. **Contact** (§ 11) : seulement dans la fiche de son lieu, seulement avec `accord_le`.
2. **Adresse d'un groupe** : dans aucune réponse ; lien non daté : ni plateforme, ni bouton.
3. **Non publié** : absent des listes, totaux, choix, chiffres et pages liées ; fiche et état 404.
4. Instantané unique, nombre de requêtes constant, tris stables ; aucune valeur d'adresse ne provoque d'erreur.
5. Noms de composants OpenAPI sans conflit (`make generate` avec `--fail-on-warn`).
6. Aucun joueur chargé ni nommé par les routes des associations.

Pour toute UI : un test de bout en bout **et** un contrôle visuel à 375, 768, 1024, 1440 et 1920 px.

---

### Tâche 1 : chiffre « lieux » calculé et libellé

**Fichiers :**
- Modifier : `apps/api/apps/chiffres/{lecture,demo}.py`, dictionnaires `accueil.{fr,en}.ts`, `federation.{fr,en}.ts`
- Test : `apps/api/apps/chiffres/tests/{test_demo,test_chargement}.py`,
  `apps/api/apps/accueil/tests/{test_sections,test_requetes}.py`,
  `apps/api/apps/federation/tests/test_api_presentation.py`, `(site)/page.test.tsx`, `(site)/federation/page.test.tsx`,
  `apps/web/e2e/tests/{accueil,federation}.spec.ts`

**Interfaces :**
- Consomme : `lieux.lecture.publies()`.
- Produit : `chiffres.lecture.CALCULES` contient `LIEUX` ; `valeurs()["lieux"] == publies().count()`. Une valeur saisie
  est ignorée. Libellés : « lieux référencés » / « listed venues ».

- [ ] **Étape 1** : écrire ou adapter les tests, les voir échouer.
  - `test_sections` : `chiffre(LIEUX, 57)` sans lieu → pas de tuile ; 2 lieux publiés et 1 non publié → `2`.
  - `test_requetes.completer` et `test_api_presentation` : remplacer la saisie de `lieux` par `creer_lieu()` (mêmes
    ordres et nombres de tuiles).
  - `chiffres/test_demo` : `MAQUETTE == {"tournois": 142, "matchs": 3274}`. `test_chargement` : `ChiffreCle` 2.
  - `page.test.tsx` et `federation/page.test.tsx` : « lieux référencés », « listed venues ».
  - e2e accueil et fédération : la valeur « lieux » affichée égale celle de l'API (11 en démonstration).
- [ ] **Étape 2** : implémenter ; `chiffres/demo.py` ne saisit plus `LIEUX`.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/chiffres apps/api/apps/accueil apps/api/apps/federation apps/web/src/app apps/web/src/i18n"` ;
  cocher ; commit `feat(chiffres): compte les lieux publiés`.

---

### Tâche 2 : démonstration enrichie et éléments non publiés

**Fichiers :**
- Modifier : `apps/api/apps/communautes/demo.py`, `apps/api/apps/associations/demo.py`
- Test : `communautes/tests/test_demo.py`, `associations/tests/test_demo.py`, `teams/tests/test_demo.py`,
  `chiffres/tests/test_chargement.py`, `accueil/tests/test_demo.py`, `jeux/tests/test_demo.py`

**Interfaces :**
- Consomme : `enregistrer_communaute`, `DonneesCommunaute`, `DonneesLien`, `lieux.demo.charger` (appelée par
  `communautes.demo.charger`, qui passe avant `lieux` dans l'ordre des apps).
- Produit : 14 communautés dont 13 publiées ; 7 associations dont 6 publiées ; `charger()` relançables.

Les cinq existantes gardent nom, sigle, jeu, ville, membres et adresses de groupes. Toutes les adresses nouvelles
suivent la même forme visiblement fausse (`FBSEDemoFactice<SIGLE>` ou `fbse_demo_factice_<sigle>`).

| Ajoutée (sigle) | Jeux (codes) | Ville · département | Type · membres | Liens datés |
|---|---|---|---|---|
| FGC Bénin (FGC) | TK8, SF6 | nationale | joueurs · 540 | dc, wa |
| Clash Royale Bénin (CRB) | CR | nationale | joueurs · 820 | tg, wa |
| Girls Level Up (GLU) | MLBB, FC27, eFB | Cotonou · littoral | feminine · 210 | dc, tt |
| eFoot Porto-Novo (EFP) | eFB | Porto-Novo · oueme | joueurs · 175 | wa, fb |
| UAC Esport (UAC) | FC27, TK8, MLBB | Abomey-Calavi · atlantique | scolaire · 260 | dc, ig |
| Natitingou Gaming (NTG) | MLBB, eFB, CR | Natitingou · atacora | joueurs · 58 | wa **sans date** |
| Porto-Novo Fighters (PNF) | SF6, TK8 | Porto-Novo · oueme | joueurs · 120 | wa |
| Association des joueuses et joueurs de la vallée du Mono et du Couffo (démo) (AJVM) | eFB | Lokossa · mono | joueurs · 12 | wa |
| Communauté fermée (démo) (FERME), `publiee=False` | TK8 | Cotonou · littoral | joueurs · 900 | wa |

Tekken Cotonou : présentations fictives FR et EN, `creation=2023`, `lieu_habituel` Cyber Akpakpa, liens wa (précision
« Validation par un admin » / « Approval by an admin »), dc, puis fb
(`https://facebook.com/groups/FBSEDemoFacticeTKC`) ; contrôle de wa et dc au jour du chargement, fb 30 jours avant.
Tekken Parakou : présentation en français seul.

Association ajoutée : « Association dissoute (démo) » (AD), Lokossa · mono, `publiee=False`, aucune team, contact
`contact@ad.example`.

- [ ] **Étape 1** : écrire ou adapter les tests, les voir échouer.
  - `communautes/test_demo` : 13 publiées, `departements` distincts non vides des publiées == 7, 2 nationales, NTG sans
    lien daté, GLU et UAC à trois jeux, lien `k/tkc/wa/aller` 302, tous les liens contiennent « factice » ; TKC complet ;
    deux chargements : mêmes pk, liens, dates et codes.
  - `associations/test_demo` et `teams/test_demo` : 7 associations, 6 publiées, CEC garde ses deux teams.
  - `test_chargement` : `Communaute` 14, `Association` 7, `LienDeJonction` et liens `k` recomptés d'après le tableau
    (23 liens dont 22 datés, 14 liens courts).
  - `accueil/test_demo` : les quatre communautés sont `clash-royale-benin`, `fgc-benin`, `tekken-cotonou`,
    `uac-esport` ; associations toujours 6.
  - `jeux/test_demo` : `chiffres.communautes == 5` sur Tekken 8 ; noms des trois listées : FGC Bénin, Tekken Cotonou,
    UAC Esport.
- [ ] **Étape 2** : implémenter. Accueil : `composer()` part de `associations.lecture.publiees()` **ici** (test
  `test_sections` : une association non publiée, première par ordre alphabétique, est absente).
- [ ] **Étape 3** : `make test-cible T="apps/api"` ; `make demo` deux fois sur la pile du lot ; cocher ; commit
  `feat(communautes): complète les communautés de démonstration`.

---

### Tâche 3 : champs ajoutés ailleurs (accueil, carte, club)

**Fichiers :**
- Modifier : `apps/api/apps/accueil/serializers.py`, `apps/api/apps/teams/serializers.py`, fichiers générés,
  `apps/web/src/api/{contenus,fiche-team}.ts`, `composants/CommunityCard/CommunityCard.tsx`,
  `cartes.{fr,en}.ts`, démonstration `c-community-card`, (A2) démonstration `c-team-header`, (A3) sa fiche
- Test : `accueil/tests/test_sections.py`, `teams/tests/{test_api_fiche,test_schema}.py`,
  `CommunityCard.test.tsx`, `(site)/page.test.tsx`, `TeamHeader.test.tsx`, `apps/web/src/api/fiche-team.test.ts`,
  `apps/web/e2e/tests/{accueil,jeu}.spec.ts`

**Interfaces :**
- Produit :

```ts
// Accueil['communautes'][number]
{ slug: string; nom: string; sigle: string; jeux: string[]; ville: string | null; membres: number;
  plateformes: string[]; image: Image | null }
// FicheTeam.club
{ slug: string; nom: string; sigle: string } | null
```

`jeux` : noms courts (`Jeu.nom`), dans l'ordre saisi. `ville` : `null` pour une nationale. Carte : un ou deux jeux
joints par « · », à partir de trois `t.multiJeux` (« Multi-jeux » / « Multi-game ») ; ville absente : `t.nationale`
(« Nationale » / « National »).

**Jeux d'essai du site à adapter** (seuls littéraux concernés, relevés par `git grep`) :
`composants/CommunityCard/CommunityCard.test.tsx`, `app/[langue]/(site)/page.test.tsx` (fonction `communaute`),
`(demo)/demo/composants/c-community-card/page.tsx`, `composants/TeamHeader/TeamHeader.test.tsx` (`club`),
`(demo)/demo/composants/c-team-header/page.tsx` (deux `club`, A2). Inchangés car `club: null` ou liste vide :
`api/fiche-team.test.ts`, `api/accueil.test.ts`, `(site)/teams/[slug]/page.test.tsx`, `composants/Roster/Roster.test.tsx`,
démonstration `c-roster`. La forme de `FicheJeu` ne change pas : `(site)/jeux/[slug]/page.test.tsx`,
`GameHeader.test.tsx` et `CommunityList` restent tels quels.

- [ ] **Étape 1** : écrire ou adapter les tests, les voir échouer.
  - `test_sections` : élément attendu en entier avec `jeux == ["Tekken 8"]` ; deux jeux dans l'ordre inverse du
    catalogue ; nationale `ville is None`.
  - `test_api_fiche` : `club == {"slug": "cec", "nom": "Cotonou Esports Club", "sigle": "CEC"}` ; `test_schema` :
    `ClubCite.required == ["slug", "nom", "sigle"]`.
  - Carte : « Tekken 8 · Cotonou » ; « SF6 · Tekken 8 · Porto-Novo » (deux jeux) ; « Multi-jeux · Cotonou » (trois) ;
    « Tekken 8 · Nationale » ; les deux libellés anglais.
  - Ajouter à la démonstration `c-community-card`, dans le cas « longs » ou « sans image », une carte à trois jeux et
    une nationale.
  - e2e accueil : chaque carte affiche, d'après `/api/v1/accueil`, « Multi-jeux » si trois jeux, « Nationale » sans
    ville (les deux premières le sont) ; aucun débordement aux cinq largeurs.
  - e2e jeu : `.p-jeu__communautes` a `fiche.communautes.length` lignes, et cette longueur vaut 3 ; toujours aucun lien
    vers `/communautes`.
- [ ] **Étape 2** : implémenter ; `make generate`.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/accueil apps/api/apps/teams apps/web/src"`, `make typecheck`,
  `make check-generated` ; cocher ; commit `feat(accueil): montre les jeux et la ville des communautés`.

---

### Tâche 4 : routes et états des lieux

**Fichiers :**
- Créer : `apps/api/apps/lieux/{serializers,views,urls}.py`, `apps/api/apps/tournois/serializers.py`
- Modifier : `apps/api/apps/lieux/lecture.py`, fichiers générés
- Test : `apps/api/apps/lieux/tests/{test_api_annuaire,test_api_fiche,test_schema,test_lecture_coherente}.py`

**Interfaces :**
- Consomme : `joueurs.recherche.{mots,page_bornee}`, `joueurs.lecture.{cle_de_tri,code_court}`,
  `joueurs.serializers.{DepartementCiteSerializer,departement_cite,LienFicheSerializer,ErreurFicheSerializer,image_servie}`,
  `jeux.serializers.{JeuTournoiAnnonceSerializer,JeuTournoiPasseSerializer}`, `rattaches`, `nombre_organises`,
  `langue_servie`, `traduit`, `lire_langue`, `PARAMETRE_LANGUE`.
- Produit :

```python
# tournois/serializers.py (repris en tâche 6) : composant « Rattaches » {nombre, a_venir, passes}
class RattachesSerializer(serializers.Serializer[Any]): ...      # context["langue"] transmis aux tournois
# lieux/lecture.py
PAR_PAGE = 12
CAPACITES = ("50", "100", "300", "1000")
def annuaire(*, q: str, departement: str, ville: str, capacite: str, equipement: str, tri: str, page: str) -> Annuaire: ...
def lire_fiche(slug: str) -> FicheLue | None: ...                 # None si absent ou non publié
```

Formes, noms de composants et champs : exactement `AnnuaireLieux`, `LigneLieu`, `PhotoDeLieu`, `FicheLieu` du § 17
(composants `FiltresLieux`, `ResponsableLieu`). Routes : `lieux` (`lister_lieux`), `lieux/<slug:slug>` (`lire_lieu`),
`etats/lieux`, `etats/lieux/<slug:slug>`. **Les deux routes de lecture** prennent `?langue=` : la photo d'une ligne porte
`description` et `langue` (contrat du § 17).

Règles :
- `base` : publiés ; `departements` : départements distincts des publiés, sans filtre. Recherche : chaque mot sur `nom`
  (`unaccent__icontains`). Filtres cumulés, valeurs inconnues ignorées ; `capacite` : `capacite__gte` (inconnue : sorti) ;
  `equipement` : `equipements__contains=[valeur]`.
- `filtres` : les douze départements (comme en 3b), villes des publiés une fois chacune (`cle_de_tri`), les neuf
  équipements. Tri : tournois organisés décroissants, puis nom sans accent ni casse, puis `slug` ; `tri=nom` : nom, slug.
- `tournois` d'une ligne : `nombre_organises()`. `photo` : la première, ou `null`.
- Fiche : textes absents `""` ; `langue == "en"` seulement si les cinq textes **et** chaque description de photo le
  permettent (`langue_servie`), la même langue pour tous. `responsable` : `None` si `accord_le` est nul ou les trois
  champs vides, sinon `{nom, telephone, courriel}`. `tournois = rattaches(lieu.tournois.all())`, servi même si le lieu
  n'en accueille plus. `lien = {"prefixe": "l", "code": …}`.
- État d'annuaire : 204 après `publies().exists()` ; vues d'état `@csrf_exempt @require_safe`, comme `teams/views.py`
  (une base en panne lève, le proxy répond 503).

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - Fiche complète puis nue : JSON entier égal. Non publiée et inconnue : 404 `{"detail": "introuvable"}`, état 404 ;
    états 204, corps vide, `post` 405, `Cache-Control` `no-store`.
  - Responsable : daté → les trois ; sans date → `null` ; daté avec téléphone seul → les deux autres `""`. Avec un
    contact daté et des valeurs reconnaissables, ni l'annuaire (FR, EN, filtré), ni `/api/v1/liens/l/<code>`, ni
    l'accueil, ni une fiche de communauté ou d'association ne les contiennent.
  - Langue : anglais complet → `en` ; une description de photo sans anglais → `fr` et tous les textes français ;
    `?langue=de` 400.
  - Tournois : en cours, à venir, terminés, brouillon, annulé → `nombre` et les deux listes exactes.
  - Annuaire : `q` (accents, `%`, `_`, `\x00`, 300 caractères), chaque filtre seul puis cumulés, `capacite=99` et
    `equipement=x` ignorés, les deux tris, 13 lieux (`page=99` → 2), base vide
    (`base/total/departements == 0`, `page == 1`), villes sans doublon ni celle d'un non publié.
  - Requêtes : même nombre avec 1 puis 12 lieux (photos, tournois), et 1 puis 12 photos sur la fiche.
  - Instantané (`transaction=True`, `lire_pendant` de `jeux.tests.test_lecture_coherente`) : une photo ajoutée avant la
    lecture de `lieux_photodelieu` reste hors de la réponse.
  - Schéma : `required` et annulables exacts (`capacite`, `postes`, `photo`, `latitude`, `longitude`, `responsable`).
- [ ] **Étape 2** : implémenter ; `make generate`.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/lieux apps/api/apps/tournois"`, `make check-generated`,
  `make typecheck` ; cocher ; commit `feat(lieux): sert l'annuaire et la fiche des lieux`.

---

### Tâche 5 : annuaire et états des communautés

**Fichiers :**
- Créer : `apps/api/apps/communautes/{serializers,views,urls}.py`
- Modifier : `apps/api/apps/communautes/lecture.py`, fichiers générés
- Test : `communautes/tests/{test_api_annuaire,test_schema}.py`

**Interfaces :**
- Consomme : `publiees`, `liens_publies`, les formes partagées de la tâche 4, `JeuCiteSerializer`.
- Produit (la tâche 6 réutilise la ligne pour les similaires) :

```python
# communautes/lecture.py
PAR_PAGE = 12
@dataclass(frozen=True, kw_only=True)
class LigneLue: communaute: Communaute; code: str
def lignes(communautes: QuerySet[Communaute]) -> list[LigneLue]: ...   # jeux, liens publiés et codes « k » préchargés
def annuaire(*, q: str, jeu: str, ville: str, departement: str, type_: str, tri: str, page: str) -> Annuaire: ...
```

Formes : `AnnuaireCommunautes` et `LigneCommunaute` du § 17 ; composants `FiltresCommunautes`, `PlateformeLiee`
`{service, nom}`. Routes `communautes` (`lister_communautes`, paramètre d'adresse `type`), `etats/communautes`.
Pas de `?langue`.

Règles : `membres` = somme des publiées, `departements` = départements distincts des publiées non nationales, tous deux
sans filtre. Recherche : `nom` ou `sigle`. Filtres cumulés : `jeu` (adresse d'un jeu actif, via `jeux__jeu`, sans doubler
les lignes), `ville`, `departement` (écartent les nationales), `type`. `filtres` : jeux actifs, villes présentes (jamais
vide), les douze départements. Tri : `-membres`, nom sans accent ni casse, `slug` ; `tri=nom` : nom, `slug`.
`plateformes` : liens publiés dans l'ordre. `lien.code` : le plus récent, en **une** requête pour la page.

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - Ligne entière comparée (nationale : `ville` et `departement` `null` ; sans lien : `plateformes == []`).
  - Totaux exacts avec une nationale et une non publiée (absente aussi des choix) ; totaux inchangés par les filtres.
  - Filtres seuls puis cumulés, valeurs inconnues ignorées, jeu désactivé absent des choix et ignoré en filtre mais cité
    dans les lignes ; tris ; pages ; base vide ; `q` hostile.
  - Ni la réponse ni l'en-tête ne contiennent `chat.whatsapp`, `discord.gg`, `t.me` ; un lien non daté est absent des
    plateformes, daté il apparaît à la requête suivante.
  - Requêtes : même nombre avec 1 puis 12 communautés (jeux, liens). Schéma exact.
- [ ] **Étape 2** : implémenter ; `make generate`.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/communautes`, `make check-generated` ; cocher ; commit
  `feat(communautes): sert l'annuaire des communautés`.

---

### Tâche 6 : fiche d'une communauté

**Fichiers :**
- Modifier : `communautes/{lecture,serializers,views,urls}.py`, `tests/test_schema.py`, fichiers générés
- Test : `communautes/tests/{test_api_fiche,test_lecture_coherente,test_etancheite}.py`

**Interfaces :**
- Consomme : `lignes`, `rattaches`, `RattachesSerializer`.
- Produit :

```python
SIMILAIRES_MAX = 3
def similaires(communaute: Communaute) -> list[LigneLue]: ...
def lire_fiche(slug: str) -> FicheLue | None: ...
```

Forme `FicheCommunaute` du § 17 (composants `LienCommunaute`, `LieuCite` `{slug, nom}`). Routes
`communautes/<slug:slug>` (`lire_communaute`, `?langue`), `etats/communautes/<slug:slug>`.

Règles : `liens` = publiés seulement, `{service, nom, precision, controle: AAAA-MM-JJ}`, jamais d'adresse ; `langue` servie
de la présentation **et** des précisions ensemble ; `image`, `creation`, `lieu` annulables ; `lieu` : le lieu habituel
s'il est publié, sinon `null`. Similaires : publiées, sauf elle, qui partagent un jeu ou son département (un département
vide ne rapproche personne) ; celles du même jeu d'abord, puis du même département, dans chaque groupe `-membres`, nom,
`slug`.

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - Fiche complète puis nue (JSON entier) ; non publiée et inconnue : 404, état 404 ; lieu non publié → `null` sans son
    nom dans le corps.
  - Similaires : une grande du même département passe après une petite du même jeu ; 3 au plus ; ni elle-même, ni non
    publiée ; une nationale sans jeu commun absente.
  - Rattachés : `nombre`, à venir, passés ; brouillon et annulé absents.
  - Requêtes constantes (1 puis 6 liens, jeux, similaires, tournois). Instantané : un lien daté ajouté juste
    avant la première lecture de `communautes_liendejonction` reste hors de la réponse.
  - `test_etancheite` : un monde avec des adresses de groupes reconnaissables, datées et non datées ; aucune n'est dans
    la fiche, l'annuaire, l'accueil, la page d'un jeu, `/api/v1/liens/k/tkc` ni `/api/v1/liens/k/tkc/wa`, FR et EN ;
    aucune clé de réponse ne nomme un responsable ou un membre.
- [ ] **Étape 2** : implémenter ; `make generate`.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/communautes apps/api/apps/jeux apps/api/apps/accueil"`,
  `make check-generated` ; cocher ; commit `feat(communautes): sert la fiche d'une communauté`.

---

### Tâche 7 : routes et états des associations

**Fichiers :**
- Créer : `apps/api/apps/associations/{serializers,views,urls}.py`
- Modifier : fichiers générés
- Test : `associations/tests/{test_api_annuaire,test_api_fiche,test_schema}.py`

**Interfaces :**
- Consomme : `lire_annuaire`, `lire_fiche` du lot 4, `TeamCiteeSerializer`, `JeuCiteSerializer`, `jeux_cites`.
- Produit : `AnnuaireAssociations`, `LigneAssociation`, `FicheAssociation` du § 17 (composants `FiltresAssociations`,
  `TeamDuClub`). Routes `associations` (`lister_associations`), `associations/<slug:slug>` (`lire_association`,
  `?langue`), `etats/associations`, `etats/associations/<slug:slug>`. `logo` = `Association.image`.

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - Ligne et fiche entières ; `teams` de la fiche : `{slug, nom, tag, logo, ville, membres, jeux}` dans l'ordre rendu par
    la lecture ; sans team `[]` ; présentation sans anglais → `langue == "fr"`.
  - Non publiée : absente de l'annuaire, des totaux, des choix ; fiche et état 404 ; la fiche de sa team a `club` nul.
  - Une team avec un joueur mineur et un masqué : `membres` les compte, aucun pseudo ni adresse de joueur dans le corps.
  - Paramètres d'adresse : chacun transmis (un cas par filtre), inconnus ignorés ; états 204 base vide, 405, `no-store`.
  - Requêtes constantes (1 puis 12 associations ; 1 puis 5 teams). Schéma exact.
- [ ] **Étape 2** : implémenter ; `make generate`.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/associations apps/api/apps/teams"`, `make check-generated` ;
  cocher ; commit `feat(associations): sert l'annuaire et la fiche des associations`.

---

### Tâche 8 : clé `associations` et registre des fiches

**Fichiers :**
- Modifier : `apps/web/src/config/navigation.ts`, `habillage.{fr,en}.ts`, `apps/web/src/fiches/registre.ts`, (A1)
  `apps/web/src/proxy.test.ts`
- Test : `config/navigation.test.ts`, `fiches/registre.test.ts`

**Interfaces :**
- Produit : `ClePage` gagne `'associations'` ; `PAGES.associations = page('associations', 'base')`
  (**`disponible: false`**, comme `lieux` et `communautes`) ; `PIED` « base » :
  `['joueurs','teams','lieux','communautes','jeux','associations']` ; `NAVIGATION` inchangée ; libellés
  « Associations » (FR et EN). `FICHES` : pour `lieux`, `communautes`, `associations`, le motif de la liste et celui de
  la fiche (`identifiant: /^[A-Za-z0-9_-]{1,200}$/`), vers `/api/v1/etats/…`.

- [ ] **Étape 1** : adapter les tests, les voir échouer.
  - `registre.test` : pour les trois, liste, fiche, `..`, `x.png`, 201 caractères ; `/lieux/`, `/lieux/a/b`, `/lieux-x`
    ne sont pas des fiches (de même pour les deux autres).
  - `navigation.test` : la nouvelle clé, son chemin `/associations`, le pied ; la liste des pages disponibles et
    `e2e/outils/adresses.json` **inchangées**.
- [ ] **Étape 2** : implémenter ; A1 dans `proxy.test.ts`.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/config apps/web/src/fiches apps/web/src/composants apps/web/src/i18n apps/web/src/proxy.test.ts"`,
  `make typecheck` ; cocher ; commit `feat(web): inscrit les lieux, communautés et associations aux registres`.

---

### Tâche 9 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/api apps/web/src"`.
- [ ] `make coverage-diff BASE=feature/lieux-communautes` : 100 % du code modifié.
- [ ] `make check-generated` et `make migrations-check` (aucune migration nouvelle).
- [ ] `make e2e-fixtures`, puis avec le jeton e2e : `make e2e ARGS="tests/accueil.spec.ts"`,
  `"tests/federation.spec.ts"`, `"tests/jeu.spec.ts"`, `"tests/demo/c-community-card.spec.ts"`.
- [ ] Contrôle visuel à 375, 768, 1024, 1440 et 1920 px, FR et EN : sections « chiffres » et « communautés » de
  l'accueil, chiffres de `/federation`, démonstration `c-community-card`.
- [ ] `make poids` vert, plafonds inchangés.
- [ ] Périmètre : `make devteam-perimetre LOT=6-base-api PLAN=docs/superpowers/plans/lieux-communautes/6-base-api.md BASE=origin/feature/lieux-communautes` ;
  attendu : « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée, jamais le plan modifié pour la faire
  disparaître).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
