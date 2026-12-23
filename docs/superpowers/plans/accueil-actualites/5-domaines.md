# Lot 5 : modèles minimaux et données de démonstration des domaines — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : poser les modèles `Jeu`, `Tournoi`, `Communaute`, `Association`, `Partenaire` et `ChiffreCle`, limités
aux champs affichés par la spec 2a, avec leurs contraintes en base, leurs fabriques de tests et leurs données de
démonstration.

**Architecture** : six apps `apps/api/apps/<domaine>/`, découvertes par leur `apps.py`. Ni route, ni serializer, ni
service d'écriture : les lots 6 et 7 lisent les modèles. Chaque app charge sa démonstration par `demo.charger()`, qui
appelle d'abord le `charger()` des apps dont elle dépend.

**Stack** : Django 6.1, PostgreSQL, pytest et pytest-django. Aucune dépendance ajoutée.

**Spec** : `docs/superpowers/specs/2026-12-23-2a-accueil-actualites.md` (§ 10, § 11 et § 14 « Organisation du travail » ;
elle fait autorité). Plan de la mission `accueil-actualites`, lot 5 sur 14.

## Exécution

- **Mission** : `accueil-actualites` · **Issue** : à créer
- **Branche** : `feature/accueil-actualites-5-domaines` · **Base** : `feature/accueil-actualites` · **Profil** : `api`
- **Dépendances** : lot `1-socle-api` (app `apps.images` : modèle `Image`, `photo_demo`) fusionné dans la base.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne, au format
  Conventional Commits en français, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon,
  aucun commit sans demande explicite. Jamais de commit sur `develop` ni `main`, jamais de `--force` ni de
  `--no-verify`.

## Avancement

Statut : 🟡 en cours · Prochaine tâche : 5

- [x] **Tâche 1** Jeux · `feature/accueil-actualites-5-domaines`
  - [x] Modèle, migration, fabrique, tests
  - [x] Démonstration
- [x] **Tâche 2** Tournois
  - [x] Modèles, migration, fabrique, tests
  - [x] Démonstration
- [x] **Tâche 3** Communautés
- [x] **Tâche 4** Associations et partenaires
- [ ] **Tâche 5** Chiffres clés et chargement complet
- [ ] **Tâche 6** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours
de tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la prochaine
étape.

## Fichiers du lot (exclusifs)

- `apps/api/apps/jeux/**` [nouveau]
- `apps/api/apps/tournois/**` [nouveau]
- `apps/api/apps/communautes/**` [nouveau]
- `apps/api/apps/associations/**` [nouveau]
- `apps/api/apps/partenaires/**` [nouveau]
- `apps/api/apps/chiffres/**` [nouveau]
- `docs/superpowers/plans/accueil-actualites/5-domaines.md` (ce plan : Avancement)

## Fichiers en lecture seule

`apps/api/apps/images/**` (lot 1), `apps/api/apps/noyau/**` (dont `donnees_demo`), `apps/api/config/**` (dont
`decouverte.py` et `settings.py`), `apps/api/conftest.py`, `apps/api/pyproject.toml`, `docs/kit/03-donnees.md`,
`design/source/Accueil.dc.html`, la spec.

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue** (jamais de modification de ces fichiers depuis ce
lot).

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM ; fabriques pour les données.
- Ne jamais modifier le code de production pour faire passer un mauvais test : s'arrêter et le signaler.
- 100 % du code modifié couvert (`__str__`, propriétés et `demo.py` compris). Ni `retry` ni attente fixe.
- Commandes par `make` seulement. `filterwarnings = ["error"]` : un avertissement fait échouer le test.
- **Migrations écrites à la main** : aucune cible `make` n'en crée. Modèle de présentation :
  `apps/api/apps/liens/migrations/0001_initial.py`. `make migrations-check` les valide et décrit tout écart. La
  dépendance vers `images` porte le nom réel de la migration du lot 1 (à lire dans `apps/api/apps/images/migrations/`).
- Chaque app : `__init__.py`, `apps.py` (`name = "apps.<domaine>"`, `verbose_name` français), `models.py`,
  `migrations/{__init__,0001_initial}.py`, `demo.py`, `tests/{__init__,fabriques,test_modele,test_demo}.py`.
- Modèles : `__str__` rend le nom (la clé pour `ChiffreCle`), `verbose_name` français, aucun `null=True` sur un texte
  (vide = `""`). Image facultative : `models.ForeignKey("images.Image", on_delete=models.PROTECT, null=True,
  blank=True, related_name="+")`.
- **Fabriques** : fonctions typées `creer_<objet>(**champs: object) -> <Modele>` dans `tests/fabriques.py`, avec des
  valeurs uniques par `itertools.count`, sans image par défaut. Pas de `factory-boy` (types non garantis sous
  `mypy --strict`, et `pyproject.toml` appartient au lot 1). Les lots 6 et 7 les importent.
- **Démonstration** : `charger() -> None`, relançable par `update_or_create` sur la clé indiquée. Noms fictifs
  seulement (dépôt public), liens en `https://example.org/…`. **Aucun visuel de jeu** : seuls les tournois ont une
  image, par `apps.images.demo.photo_demo(n)`.
- **Ordre de chargement** : `donnees_demo` suit l'ordre alphabétique des apps (`communautes` passe avant `jeux`). Ne
  pas le changer : un `demo.py` dépendant appelle d'abord `apps.jeux.demo.charger()`.

## Points de revue

1. Contrats du § 14 : noms de champs, valeurs de `statut` et `cle`, `Tournoi.premier_jeu -> Jeu | None`.
2. Les jeux d'un tournoi se lisent dans l'ordre par `liaisons` ou `premier_jeu` ; `tournoi.jeux.all()` ne garantit pas
   l'ordre choisi (à dire dans le rapport final pour les lots 6 et 7).
3. Chaque contrainte en base a un test qui l'enfreint et attend `IntegrityError`.
4. `make demo` deux fois de suite ne crée aucun doublon ; chaque `demo.py` se charge seul sur une base vide.
5. Dépôt public : aucun nom d'organisation réelle chez les partenaires, aucun fichier `jeu-*.jpg`.
6. Critères du § 12 préparés ici, vérifiés à l'écran par les lots 7 et 14 : six jeux ; brouillon et terminé absents de
   l'accueil ; chaque section a des données. Aucune UI dans ce lot : ni e2e ni contrôle visuel.

---

### Tâche 1 : jeux

**Fichiers :**
- Créer : `apps/api/apps/jeux/{__init__,apps,models,demo}.py`, `apps/api/apps/jeux/migrations/{__init__,0001_initial}.py`
- Test : `apps/api/apps/jeux/tests/{__init__,fabriques,test_modele,test_demo}.py`

**Interfaces :**
- Consomme : `images.Image`.
- Produit : `Jeu`, `creer_jeu`, `apps.jeux.demo.charger()`.

| Champ de `Jeu` | Définition |
|---|---|
| `nom` | `CharField(max_length=60)` |
| `code` | `CharField(max_length=8, unique=True)` |
| `slug` | `SlugField(max_length=60, unique=True)` |
| `actif` | `BooleanField(default=True)` |
| `ordre` | `PositiveSmallIntegerField(default=0)` |
| `image` | facultative (voir contraintes globales) |

`Meta.ordering = ["ordre", "nom"]`. Contraintes : `jeux_nom_rempli`, `jeux_code_rempli`, `jeux_slug_rempli`
(`CheckConstraint(condition=~Q(<champ>=""))`).

Démonstration (clé `slug`, sans image, toutes actives), `nom`, `code`, `slug`, `ordre` :

| `ordre` | `nom` | `code` | `slug` |
|---|---|---|---|
| 1 | Tekken 8 | TK8 | `tekken-8` |
| 2 | Street Fighter 6 | SF6 | `street-fighter-6` |
| 3 | EA FC 27 | FC27 | `ea-fc-27` |
| 4 | eFootball | eFB | `efootball` |
| 5 | Clash Royale | CR | `clash-royale` |
| 6 | MLBB | MLBB | `mlbb` |

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - `test_les_jeux_se_lisent_dans_l_ordre_choisi` : créés avec les ordres 2, 1 → lus 1, 2.
  - `test_la_base_refuse_un_code_ou_un_slug_deja_pris` (paramétré).
  - `test_la_base_refuse_un_nom_un_code_ou_un_slug_vide` (paramétré).
  - `test_un_jeu_s_affiche_par_son_nom`.
  - `test_la_demonstration_cree_six_jeux_actifs_sans_image` : codes dans l'ordre du tableau.
  - `test_la_demonstration_se_relance_sans_doublon` : deux appels, six jeux.
- [ ] **Étape 2** : écrire l'app, la migration et la fabrique, puis `demo.py`.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/jeux`, `make migrations-check` ; cocher l'Avancement ; commit
  `feat: ajoute les jeux et leurs données de démonstration`.

---

### Tâche 2 : tournois

**Fichiers :**
- Créer : `apps/api/apps/tournois/{__init__,apps,models,demo}.py`,
  `apps/api/apps/tournois/migrations/{__init__,0001_initial}.py`
- Test : `apps/api/apps/tournois/tests/{__init__,fabriques,test_modele,test_demo}.py`

**Interfaces :**
- Consomme : `Jeu`, `creer_jeu`, `apps.jeux.demo.charger()`, `photo_demo(numero: int) -> Image`.
- Produit :
  - `Tournoi`, `Tournoi.Statut` (`TextChoices`), `TournoiJeu` ;
  - `Tournoi.premier_jeu -> Jeu | None` (propriété) ;
  - `Tournoi.definir_jeux(self, jeux: Sequence[Jeu]) -> None` : remplace les jeux dans l'ordre donné, en une
    transaction ; liste vide → `ValueError` ;
  - `creer_tournoi(jeux: Sequence[Jeu] | None = None, **champs: object) -> Tournoi` (un jeu neuf par défaut, statut
    `a-venir`, dates futures) ;
  - `apps.tournois.demo.charger()` (charge les jeux).

| Champ de `Tournoi` | Définition |
|---|---|
| `nom_fr`, `nom_en` | `CharField(max_length=120)` ; `nom_en` `blank=True` |
| `slug` | `SlugField(max_length=120, unique=True)` |
| `jeux` | `ManyToManyField("jeux.Jeu", through="TournoiJeu", related_name="tournois")` |
| `debut`, `fin` | `DateField` |
| `lieu_fr`, `lieu_en` | `CharField(max_length=120)` ; `lieu_en` `blank=True` |
| `statut` | `CharField(max_length=24, choices=Statut)`, défaut `brouillon` : `brouillon`, `a-venir`, `inscriptions-ouvertes`, `en-cours`, `termine`, `annule` |
| `officiel` | `BooleanField(default=True)` |
| `image` | facultative |

`TournoiJeu` : `tournoi` (`CASCADE`, `related_name="liaisons"`), `jeu` (`PROTECT`, `related_name="+"`), `ordre`
(`PositiveSmallIntegerField`) ; `ordering = ["ordre"]`.

`Tournoi.Meta.ordering = ["debut", "nom_fr"]`. Contraintes : `tournois_nom_rempli`, `tournois_slug_rempli`,
`tournois_dates_ordonnees` (`fin__gte=F("debut")`), `tournois_statut_connu` (`statut__in=Statut.values`),
`tournois_jeu_unique` (`tournoi`, `jeu`), `tournois_ordre_unique` (`tournoi`, `ordre`).

`premier_jeu` parcourt `self.liaisons.all()` (pas de `.first()`), pour profiter de
`prefetch_related("liaisons__jeu")`.

Démonstration (clé `slug`), `J = timezone.localdate()`. Les dates sont relatives pour que « à venir » reste vrai quel
que soit le jour du chargement. Jeux désignés par leur code, premier en tête.

| `slug` | `nom_fr` / `nom_en` | jeux | `debut`, `fin` | `lieu_fr` / `lieu_en` | `statut` | off. | photo |
|---|---|---|---|---|---|---|---|
| `open-national-tekken-8-etape-3` | Open National Tekken 8 — Étape 3 / Tekken 8 National Open — Stage 3 | TK8 | J, J+1 | Palais des Sports, Cotonou / Sports Palace, Cotonou | `en-cours` | oui | 2 |
| `nuit-des-combattants` | Street Fighter 6 — Nuit des Combattants / Street Fighter 6 — Fighters' Night | SF6, TK8 | J+6, J+6 | Cyber Akpakpa, Cotonou / Akpakpa Cyber Café, Cotonou | `inscriptions-ouvertes` | non | 5 |
| `coupe-du-benin-ea-fc-27` | Coupe du Bénin EA FC 27 / EA FC 27 Benin Cup | FC27 | J+14, J+15 | Stade de l'Amitié, Cotonou / Friendship Stadium, Cotonou | `inscriptions-ouvertes` | oui | 3 |
| `championnat-national-mlbb-saison-1` | Championnat national MLBB — Saison 1 / MLBB National Championship — Season 1 | MLBB | J+22, J+64 | En ligne / Online | `inscriptions-ouvertes` | oui | 1 |
| `clash-royale-parakou-cup` | Clash Royale Parakou Cup / Clash Royale Parakou Cup | CR | J+28, J+29 | Espace Jeunes, Parakou / Youth Centre, Parakou | `a-venir` | non | 4 |
| `efootball-ligue-atlantique` | eFootball Ligue Atlantique / eFootball Atlantic League | eFB | J+35, J+35 | Salle Pahou, Ouidah / Pahou Hall, Ouidah | `a-venir` | oui | 2 |
| `open-national-tekken-8-etape-2` | Open National Tekken 8 — Étape 2 / Tekken 8 National Open — Stage 2 | TK8 | J-7, J-6 | Palais des Sports, Cotonou / Sports Palace, Cotonou | `termine` | oui | aucune |
| `open-des-collines` | Open des Collines / (vide) | eFB | J+50, J+50 | Dassa-Zoumè / (vide) | `brouillon` | non | aucune |

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - `test_le_premier_jeu_suit_l_ordre_choisi` : `definir_jeux([b, a])` avec `a` créé avant `b` → `b`.
  - `test_un_tournoi_sans_jeu_n_a_pas_de_premier_jeu` : `None`.
  - `test_le_premier_jeu_profite_du_prechargement` : après `prefetch_related("liaisons__jeu")`,
    `django_assert_num_queries(0)`.
  - `test_redefinir_les_jeux_remplace_les_precedents`.
  - `test_definir_les_jeux_refuse_une_liste_vide` : `ValueError`, jeux inchangés.
  - `test_un_jeu_en_double_est_refuse_et_les_jeux_restent` : `IntegrityError`, jeux précédents intacts.
  - `test_la_base_refuse_deux_jeux_au_meme_rang`.
  - `test_la_base_refuse_une_fin_avant_le_debut` ; `test_la_base_accepte_un_tournoi_d_un_jour`.
  - `test_la_base_refuse_un_statut_inconnu` ; `test_la_base_refuse_un_nom_ou_un_slug_vide` (paramétré).
  - `test_un_jeu_employe_par_un_tournoi_ne_se_supprime_pas` : `ProtectedError`.
  - `test_un_tournoi_s_affiche_par_son_nom`.
  - `test_la_demonstration_se_charge_sans_les_jeux_au_prealable` : base vide → huit tournois.
  - `test_la_demonstration_montre_six_tournois_plus_un_brouillon_et_un_termine` : compte par statut
    (1 `en-cours`, 3 `inscriptions-ouvertes`, 2 `a-venir`, 1 `termine`, 1 `brouillon`).
  - `test_les_dates_de_demonstration_concordent_avec_le_statut` : en cours `debut <= J <= fin` ; à venir et
    inscriptions `debut > J` ; terminé `fin < J`.
  - `test_les_tournois_affichables_ont_une_photo_et_les_jeux_aucune`.
  - `test_la_demonstration_se_relance_sans_doublon` : deux appels, 8 tournois, 9 liaisons, `premier_jeu.code == "SF6"`
    pour `nuit-des-combattants`.
- [ ] **Étape 2** : écrire modèles, migration (`dependencies` : `jeux.0001_initial`, `images`), fabrique, démonstration.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/tournois`, `make migrations-check` ; cocher ; commit
  `feat: ajoute les tournois et leurs données de démonstration`.

---

### Tâche 3 : communautés

**Fichiers :**
- Créer : `apps/api/apps/communautes/{__init__,apps,models,demo}.py`,
  `apps/api/apps/communautes/migrations/{__init__,0001_initial}.py`
- Test : `apps/api/apps/communautes/tests/{__init__,fabriques,test_modele,test_demo}.py`

**Interfaces :**
- Consomme : `Jeu`, `creer_jeu`, `apps.jeux.demo.charger()`.
- Produit : `Communaute`, `Communaute.Plateforme` (`TextChoices` : `WhatsApp`, `Discord`, `Telegram`, `TikTok`, valeur
  = libellé), `creer_communaute`, `apps.communautes.demo.charger()`.

| Champ de `Communaute` | Définition |
|---|---|
| `nom` | `CharField(max_length=80)` |
| `sigle` | `CharField(max_length=6)` |
| `slug` | `SlugField(max_length=80, unique=True)` |
| `jeu` | `ForeignKey("jeux.Jeu", on_delete=PROTECT, related_name="communautes")` |
| `ville` | `CharField(max_length=60)` |
| `membres` | `PositiveIntegerField(default=0)` |
| `plateformes` | `JSONField(default=list, blank=True)` : liste de valeurs de `Plateforme` |
| `image` | facultative |

`ordering = ["-membres", "nom"]`. Contraintes : `communautes_nom_rempli`, `communautes_sigle_rempli`,
`communautes_slug_rempli`, `communautes_plateformes_connues` (`plateformes__contained_by=Plateforme.values`) et
`communautes_plateformes_liste` (`Exact(Func("plateformes", function="jsonb_typeof", output_field=CharField()),
"array")`, `Exact` venant de `django.db.models.lookups`). Pas d'`ArrayField` : il demanderait
`django.contrib.postgres` dans `settings.py`, hors périmètre.

Démonstration (clé `slug`, sans image) :

| `slug` | `nom` | `sigle` | jeu | `ville` | `membres` | `plateformes` |
|---|---|---|---|---|---|---|
| `tekken-cotonou` | Tekken Cotonou | TKC | TK8 | Cotonou | 312 | WhatsApp, Discord |
| `mlbb-parakou` | MLBB Parakou | MLP | MLBB | Parakou | 148 | Telegram, TikTok |
| `fc-abomey-gamers` | FC Abomey Gamers | FCA | FC27 | Abomey | 96 | WhatsApp |
| `clash-porto-novo` | Clash Porto-Novo | CRP | CR | Porto-Novo | 204 | Discord, WhatsApp |

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - `test_les_plus_nombreuses_viennent_d_abord`.
  - `test_la_base_refuse_une_plateforme_inconnue` : `["Signal"]`.
  - `test_la_base_refuse_des_plateformes_qui_ne_sont_pas_une_liste` : `"Discord"` et `{}` (paramétré).
  - `test_une_communaute_peut_n_avoir_aucune_plateforme` : `[]` accepté.
  - `test_la_base_refuse_un_slug_deja_pris` ; `..._un_nom_un_sigle_ou_un_slug_vide` (paramétré).
  - `test_une_communaute_s_affiche_par_son_nom`.
  - `test_la_demonstration_se_charge_sans_les_jeux_au_prealable` : quatre communautés, dans l'ordre 312, 204, 148, 96.
  - `test_la_demonstration_se_relance_sans_doublon`.
- [ ] **Étape 2** : écrire modèle, migration, fabrique, démonstration.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/communautes`, `make migrations-check` ; cocher ; commit
  `feat: ajoute les communautés et leurs données de démonstration`.

---

### Tâche 4 : associations et partenaires

**Fichiers :**
- Créer : `apps/api/apps/{associations,partenaires}/{__init__,apps,models,demo}.py`,
  `apps/api/apps/{associations,partenaires}/migrations/{__init__,0001_initial}.py`
- Test : `apps/api/apps/{associations,partenaires}/tests/{__init__,fabriques,test_modele,test_demo}.py`

**Interfaces :**
- Consomme : `images.Image`, les conventions des tâches 1 à 3.
- Produit : `Association`, `Partenaire`, `creer_association`, `creer_partenaire`, les deux `demo.charger()`.

`Association` : `nom` (`CharField(120)`), `sigle` (`CharField(8)`), `slug` (`SlugField(120, unique=True)`), `ville`
(`CharField(60)`), `image`. `ordering = ["nom", "slug"]`. Contraintes `associations_{nom,sigle,slug}_rempli`.

`Partenaire` : `nom` (`CharField(80, unique=True)`), `lien` (`URLField(max_length=200, blank=True)`, vide = pas de
lien), `ordre` (`PositiveSmallIntegerField(default=0)`), `image`. `ordering = ["ordre", "nom"]`. Contraintes
`partenaires_nom_rempli` et `partenaires_lien_web` (`Q(lien="") | Q(lien__regex=r"^https?://")`).

Associations (clé `slug`, sans image), `sigle` · `nom` · `ville` · `slug` :

- AGU · Gaming Universitaire d'Abomey-Calavi · Abomey-Calavi · `gaming-universitaire-abomey-calavi`
- CEC · Cotonou Esports Club · Cotonou · `cotonou-esports-club`
- PGA · Parakou Gamers Association · Parakou · `parakou-gamers-association`
- OES · Ouidah E-Sport · Ouidah · `ouidah-e-sport`
- PFC · Porto-Novo Fighting Club · Porto-Novo · `porto-novo-fighting-club`
- NML · Natitingou Mobile League · Natitingou · `natitingou-mobile-league`

Partenaires (clé `nom`, sans image), `ordre` · `nom` · `lien` :

- 1 · Ministère de tutelle (démo) · `https://example.org/tutelle`
- 2 · Comité sportif (démo) · `https://example.org/comite`
- 3 · Instance internationale (démo) · `https://example.org/instance`
- 4 · Confédération régionale (démo) · `https://example.org/confederation`
- 5 · Opérateur mobile (démo) · `https://example.org/operateur`
- 6 · Équipementier (démo) · `https://example.org/equipementier`

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - `test_les_associations_se_lisent_par_ordre_alphabetique`.
  - `test_la_base_refuse_un_slug_deja_pris` et `..._un_nom_un_sigle_ou_un_slug_vide` (associations).
  - `test_les_partenaires_se_lisent_dans_l_ordre_choisi`.
  - `test_la_base_refuse_un_nom_deja_pris_ou_vide` (partenaires).
  - `test_la_base_refuse_un_lien_qui_n_est_pas_une_adresse_web` : `javascript:alert(1)`, `ftp://example.org`, `/page`.
  - `test_un_partenaire_peut_n_avoir_aucun_lien`.
  - `test_une_association_s_affiche_par_son_nom`, `test_un_partenaire_s_affiche_par_son_nom`.
  - `test_la_demonstration_cree_six_associations_sans_logo` et `..._six_partenaires_sans_logo`.
  - `test_la_demonstration_se_relance_sans_doublon` (dans chaque app).
- [ ] **Étape 2** : écrire modèles, migrations, fabriques, démonstrations.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/associations apps/api/apps/partenaires"`,
  `make migrations-check` ; cocher ; commit `feat: ajoute les associations affiliées et les partenaires`.

---

### Tâche 5 : chiffres clés et chargement complet

**Fichiers :**
- Créer : `apps/api/apps/chiffres/{__init__,apps,models,demo}.py`,
  `apps/api/apps/chiffres/migrations/{__init__,0001_initial}.py`
- Test : `apps/api/apps/chiffres/tests/{__init__,fabriques,test_modele,test_demo,test_chargement}.py`

**Interfaces :**
- Consomme : les cinq modules `demo` précédents.
- Produit : `ChiffreCle`, `ChiffreCle.Cle`, `creer_chiffre`, `apps.chiffres.demo.charger()`.

`ChiffreCle` : `cle` (`CharField(max_length=16, choices=Cle, unique=True)`), `valeur` (`PositiveIntegerField`).
`Cle` est déclaré dans l'ordre d'affichage : `joueurs`, `teams`, `tournois`, `matchs`, `lieux`. Le lot 7 suit l'ordre
de `ChiffreCle.Cle.values`. Contrainte `chiffres_cle_connue` (`cle__in=Cle.values`).

Démonstration (clé `cle`) : joueurs 4812, teams 386, tournois 142, matchs 3274, lieux 57.

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - `test_la_base_refuse_une_cle_inconnue`, `..._deux_valeurs_pour_une_cle`, `..._une_valeur_negative`.
  - `test_un_chiffre_s_affiche_par_sa_cle`.
  - `test_la_demonstration_saisit_les_cinq_chiffres_de_la_maquette`.
  - `test_la_demonstration_se_relance_sans_doublon` : une valeur modifiée revient à celle de la maquette.
  - `test_chargement.py` · `test_la_demonstration_complete_se_relance_sans_doublon` : deux
    `call_command("donnees_demo")`, puis 6 jeux, 8 tournois, 4 communautés, 6 associations, 6 partenaires,
    5 chiffres. Si le lot 1 n'a pas donné de `charger()` à `apps.images.demo`, ce test échoue : le signaler, ne pas
    le contourner.
- [ ] **Étape 2** : écrire modèle, migration, fabrique, démonstration.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/chiffres apps/api/apps/noyau"`, `make migrations-check` ;
  cocher ; commit `feat: ajoute les chiffres clés et vérifie la démonstration des domaines`.

---

### Tâche 6 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/api/apps/jeux apps/api/apps/tournois apps/api/apps/communautes
  apps/api/apps/associations apps/api/apps/partenaires apps/api/apps/chiffres apps/api/apps/noyau apps/api/tests"`.
- [ ] `make coverage-diff BASE=feature/accueil-actualites` : 100 % du code modifié (ne pas le lancer en même temps que
  `test-cible` : même base de test).
- [ ] `make check-generated` (aucune route : fichiers générés inchangés) et `make migrations-check`.
- [ ] `make demo` deux fois de suite, sans erreur.
- [ ] e2e : sans objet (profil `api`, aucune page).
- [ ] Périmètre : `make devteam-perimetre LOT=5-domaines PLAN=docs/superpowers/plans/accueil-actualites/5-domaines.md
  BASE=origin/feature/accueil-actualites` ; attendu : « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou
  signalée, jamais le plan modifié pour la faire disparaître).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler
  (dont le point de revue 2 et l'ordre de chargement, pour les lots 6 et 7).
