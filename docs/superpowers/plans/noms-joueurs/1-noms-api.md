# Noms des joueurs, lot 1 : données et API — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : enregistrer le prénom et le nom d'un joueur, les refuser là où la spec l'exige, les servir par l'API et les
rendre cherchables, sans jamais livrer le nom d'un joueur retenu.

**Architecture** : deux champs sur `Joueur`, tenus par deux contraintes de la base et par les services. L'API seule retient :
`affichables()` pour les joueurs et les teams, `RegleMineurs` pour l'effectif d'une sélection. Le site ne change pas.

**Stack** : Django, DRF, drf-spectacular, PostgreSQL (`unaccent`), pytest ; jeux d'essai TypeScript (Vitest).

**Spec** : `docs/superpowers/specs/2026-12-26-3b-bis-noms-joueurs.md` (section « Organisation du travail » ; elle fait
autorité). Plan de la mission `noms-joueurs`, lot `1-noms-api` sur 4.

## Exécution

- **Mission** : `noms-joueurs` · **Issue** : (créée par le superviseur)
- **Branche** : `feature/noms-joueurs-1-noms-api` · **Base** : `feature/noms-joueurs` · **Profil** : `complet`
- **Dépendances** : aucune. Les lots `2-noms-fiches` et `3-noms-selections` attendent celui-ci.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- Un commit par tâche sur la branche du lot ; une ligne, Conventional Commits en français, sans numéro d'issue, sans
  trailer, **jamais de mention de co-auteur IA**. Jamais de commit sur `feature/noms-joueurs`, `develop` ni `main`,
  jamais de `--force` ni de `--no-verify`.

## Arbitrage : tests de contrat

`apps/web/src/api/{annuaires,fiche-joueur,fiche-team}.test.ts` comparent les types écrits à la main au schéma, dans les
**deux sens**. Le sens type écrit → schéma ne compile plus dès que le schéma exige `nom`. Ce lot y ignore `nom` (tâche 5) ;
le lot 2, qui ajoute `nom` à ses types, rétablit le contrôle complet. Les types eux-mêmes et les composants ne sont pas
touchés ici (spec, § 14, Arbitrages).

## Avancement

Statut : ✅ terminé · Prochaine tâche : aucune

- [x] **Tâche 1** Champs, contraintes, migration, service des joueurs · `feature/noms-joueurs-1-noms-api`
- [x] **Tâche 2** Refus des sélections Jeunes
- [x] **Tâche 3** Recherche par pseudo, prénom et nom
- [x] **Tâche 4** Champ `nom` des réponses et étanchéité
- [x] **Tâche 5** Fichiers générés et jeux d'essai web
- [x] **Tâche 6** Démonstration
- [x] **Tâche 7** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours
de tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la prochaine
étape.

## Fichiers du lot (exclusifs)

- `apps/api/apps/joueurs/**`
- `apps/api/apps/teams/**`
- `apps/api/apps/selections/**`
- `apps/api/openapi.yaml` (généré)
- `apps/web/src/api/schema.d.ts` (généré)
- `apps/web/src/api/selections.test.ts` (jeux d'essai et contrat seulement)
- `apps/web/src/api/annuaires.test.ts` (contrat seulement ; rendu au lot 2 ensuite)
- `apps/web/src/api/fiche-joueur.test.ts` (contrat seulement ; rendu au lot 2 ensuite)
- `apps/web/src/api/fiche-team.test.ts` (contrat seulement ; rendu au lot 2 ensuite)
- `apps/web/src/app/[langue]/(site)/selections/**/*.test.tsx` (jeux d'essai seulement)
- `docs/superpowers/plans/noms-joueurs/1-noms-api.md` (ce plan : Avancement)

## Fichiers en lecture seule

`apps/api/apps/legal/**` (lot 4) ; `apps/api/apps/{jeux,images,liens,actualites,federation,associations}/**` ;
`apps/web/src/**` hors la liste ci-dessus, dont `api/{annuaires,fiche-joueur,fiche-team}.ts` (lot 2) ;
`apps/web/e2e/**` (lots 2 à 4) ; `apps/web/poids/**` ; `scripts/**`.

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## Contraintes globales

- Test écrit d'abord, **vu en échec**, puis code. Aucun mock de la base ni de l'ORM ; fabriques pour les données. Ne jamais
  modifier le code de production pour faire passer un mauvais test. 100 % du code modifié couvert. Ni `retry` ni attente
  fixe. Toutes les commandes passent par `make`.
- Aucune donnée réelle : noms de démonstration et d'essai inventés. Le dépôt est public.
- Prénom et nom : 60 caractères au plus chacun, ensemble ou aucun, vides par défaut, vides si « mineur ».
- « Retenu » s'écrit `null`, comme « absent » ; aucune réponse ne dit lequel.
- Seuls `affichables()` et `mineurs.RegleMineurs` décident. Aucun autre module ne teste `mineur`, `masque` ou la catégorie
  pour retenir une information (le refus **à l'écriture** des services n'en est pas une).
- Aucune requête SQL de plus par page.
- Ni le schéma ni les textes qu'il reprend (`help_text`, docstrings des sérialiseurs et des vues) ne contiennent « mineur »
  (`selections/tests/test_schema.py` le vérifie).
- Migrations **écrites à la main** (aucune cible `make` pour `makemigrations`), contrôlées par `make migrations-check`.

## Points de revue

1. Aucune réponse, message d'erreur ou journal ne contient le prénom ou le nom d'un joueur masqué ou inscrit en Jeunes.
   Le message de refus cite le pseudo, jamais le nom ; `Joueur.__str__` reste le pseudo.
2. Recherche : elle part d'`affichables()`. Le nom exact d'un joueur masqué donne la même réponse, octet pour octet, qu'un
   mot inconnu (total, lignes, lettres, filtres).
3. Sélection : `nom` est `null` pour **tous** dès qu'un joueur est retenu, même sans nom enregistré ; `ligne()` sans
   autorisation explicite ne donne aucun nom. La liste `/selections` et le palmarès ne portent aucun nom.
4. Refus Jeunes : joueurs réservés (`FOR UPDATE`, ordre des clés) après la sélection, lus sous ce verrou, **avant** toute
   écriture, photo d'équipe comprise ; les deux portes (`enregistrer_effectif`, `enregistrer_selection`) sont couvertes,
   y compris avec des objets périmés.
5. `JoueurCite` n'est servi que pour des passages non retenus ; aucune autre route ne renvoie `nom`.
6. `DonneesJoueur` a `prenom=""` et `nom=""` par défaut (contrat) : une réécriture sans eux efface le nom. Vérifier que tout
   appelant hors tests les transmet.

Aucune interface dans ce lot : contrôle visuel sans objet.

---

### Tâche 1 : champs, contraintes, migration, service des joueurs

**Fichiers :**
- Créer : `apps/api/apps/joueurs/migrations/0004_noms.py`
- Modifier : `apps/api/apps/joueurs/{models,services}.py`
- Test : `apps/api/apps/joueurs/tests/{test_modele,test_services,test_migration}.py`

**Interfaces :**
- Produit :
  - `Joueur.prenom`, `Joueur.nom` : `CharField(max_length=60, blank=True)`, libellés « prénom » et « nom ».
  - `Joueur.nom_complet -> str | None` (propriété) : `"Prénom Nom"` si `nom`, sinon `None`.
  - Contraintes `joueurs_prenom_et_nom_ensemble` : les deux vides, ou aucun vide ; `joueurs_mineur_sans_nom` :
    `mineur=False`, ou les deux vides.
  - `DonneesJoueur(..., prenom: str = "", nom: str = "")`.
  - Refus `JoueurRefuse` : `prenom : 60 caractères au plus`, `nom : 60 caractères au plus`, balises (mêmes motifs que le
    pseudo), `prenom : obligatoire avec un nom`, `nom : obligatoire avec un prénom`,
    `nom : un joueur marqué mineur n'a ni prénom ni nom`.

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - `test_modele` : renommer `test_le_modele_n_a_ni_nom_civil_ni_date_de_naissance` en
    `test_le_modele_n_a_ni_contact_ni_date_de_naissance` (ensemble attendu + `prenom`, `nom`) ;
    `test_nom_complet` (`"Rodrigue Ahouansou"`, `None` sans nom) ; `test_la_base_refuse` + les cas
    `{"prenom": "A"}`, `{"nom": "B"}` → `joueurs_prenom_et_nom_ensemble` ;
    `{"mineur": True, "prenom": "A", "nom": "B"}` → `joueurs_mineur_sans_nom`.
  - `test_services` : `test_le_nom_est_enregistre_sans_ses_espaces` (accents, tiret, apostrophe, prénoms multiples,
    60 caractères exactement) ; `test_nom_refuse` paramétré sur chaque message ci-dessus (61 caractères, `<b>`, un seul des
    deux, un seul fait d'espaces), rien d'écrit ; `test_marquer_mineur_un_joueur_nomme_demande_de_retirer_le_nom`
    (refus, joueur inchangé ; puis accepté avec `prenom=""`, `nom=""`) ; `test_un_joueur_masque_garde_son_nom` ;
    `test_l_adresse_et_le_lien_ne_viennent_que_du_pseudo` ; `test_deux_joueurs_portent_le_meme_nom`.
  - `test_migration` : `test_la_migration_ne_nomme_aucun_joueur_existant`, de `("joueurs","0003_liens_courts")` à
    `("joueurs","0004_noms")` : `prenom == nom == ""`.
- [ ] **Étape 2** : modèle (la docstring ne dit plus « Ni nom civil » : « Ni contact ni date de naissance »), migration
  (deux `AddField` avec `default=""`, deux `AddConstraint`), validation dans `enregistrer_joueur` avant toute écriture.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/joueurs"`, `make migrations-check` ; cocher ; commit
  `feat(joueurs): enregistre le prénom et le nom des joueurs majeurs`.

---

### Tâche 2 : refus des sélections Jeunes

**Fichiers :**
- Modifier : `apps/api/apps/selections/services.py`
- Test : `apps/api/apps/selections/tests/{test_services,test_verrous,test_objets_perimes}.py`

**Interfaces :**
- Consomme : `Joueur.nom`.
- Produit : `SelectionRefusee(f"joueur : {pseudos} : retirer le nom avant une sélection Jeunes")`, `pseudos` = tous les
  joueurs nommés, triés, séparés par `", "`. Un seul auxiliaire privé, `_refuser_les_nommes(joueurs: Q) -> None`, qui
  réserve puis lit :
  `Joueur.objects.filter(pk__in=Joueur.objects.filter(joueurs).values("pk")).select_for_update().order_by("pk")`
  (la sous-requête évite de réserver les lignes d'effectif).
  - `enregistrer_effectif` : appelé juste après `_verrouiller(selection)` si la catégorie relue est Jeunes, avec
    `Q(pk__in=identifiants)`, **avant** le détachement de la photo et la suppression de l'effectif.
  - `enregistrer_selection` : appelé avant `selection.save()` si `categorie` est Jeunes et que la sélection existe, avec
    `Q(effectifs__selection=selection)`.

Ordre des verrous : sélection, puis joueurs par clé. `enregistrer_joueur` ne réserve que sa ligne et `enregistrer_passage`
prend team, joueur, passage : aucun ne demande une sélection ensuite, donc pas de cycle.

- [ ] **Étape 1** : écrire les tests, les voir échouer (avant le code, la base lève `IntegrityError` par
  `joueurs_mineur_sans_nom`, et non `SelectionRefusee`).
  - `test_services` :
    - `test_une_selection_jeunes_refuse_un_joueur_nomme` : message exact avec deux pseudos triés ; ni le prénom ni le nom
      dans le message ; effectif, `selection.image` et marqueurs `mineur` inchangés, y compris pour le coéquipier sans
      nom et quand un sortant retenu aurait fait détacher la photo.
    - `test_passer_en_jeunes_refuse_un_joueur_nomme` : catégorie, adresse, saison et marqueurs inchangés.
    - `test_une_selection_jeunes_existante_refuse_toute_reecriture_avec_un_nomme` (joueur déclaré majeur puis nommé) :
      changement de saison refusé.
    - `test_le_refus_precede_toute_ecriture` (les deux portes) : sous `CaptureQueriesContext`, aucune requête ne commence
      par `INSERT`, `UPDATE` ou `DELETE`.
    - `test_une_selection_jeunes_accepte_des_joueurs_sans_nom` et `test_une_selection_open_accepte_un_joueur_nomme` (il
      n'est pas marqué).
  - `test_verrous` : `test_l_ecriture_jeunes_attend_le_verrou_des_joueurs`, paramétré « effectif » et « categorie » : avec
    `tenue(joueur)` (`FOR KEY SHARE`, qu'un `UPDATE` de `mineur` traverserait), `OperationalError` « lock timeout », rien
    d'écrit.
  - `test_objets_perimes` : `test_un_nom_ajoute_entre_temps_est_vu` : `DonneesLigne` porte un objet chargé avant que le
    nom soit écrit en base ; refus. Il complète
    `test_une_selection_passee_en_jeunes_entre_temps_marque_les_joueurs` avec un joueur nommé : refus.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/selections apps/api/apps/joueurs"` ; cocher ; commit
  `feat(selections): refuse les joueurs nommés dans une sélection Jeunes`.

---

### Tâche 3 : recherche par pseudo, prénom et nom

**Fichiers :**
- Modifier : `apps/api/apps/joueurs/{lecture,views}.py`
- Test : `apps/api/apps/joueurs/tests/test_api_annuaire.py`

**Interfaces :**
- Produit : dans `annuaire()`, chaque mot filtre
  `Q(pseudo__unaccent__icontains=mot) | Q(prenom__unaccent__icontains=mot) | Q(nom__unaccent__icontains=mot)`, sur une
  sélection issue d'`affichables()`. Tri, `initiale` et `lettres` restent sur le pseudo. Description du paramètre `q` :
  « Parties du pseudo, du prénom ou du nom, sans accents ni casse ».

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - `test_la_recherche_trouve_par_le_nom`, avec Kpakpato « Rodrigue Ahouansou » : `ahouansou`, `AHOUANSOU`,
    `Rodrigue Ahou`, `kpakpato rodrigue` rendent `["Kpakpato"]` ; `rodrigue inconnu` rend `[]`.
  - `test_chaque_mot_se_cherche_sans_accent_dans_les_trois_champs` (`Bénédicte` trouvée par `benedicte`).
  - `test_le_tri_et_les_lettres_restent_sur_le_pseudo` : nom « Abalo » pour le pseudo « Zed » → `lettres == ["Z"]`.
  - `test_chercher_le_nom_d_un_joueur_cache_repond_comme_un_inconnu`, paramétré masqué et inscrit en Jeunes (majeur,
    nommé) : `?q=<nom exact>`, `?q=<prénom>` égaux à `?q=zzzz` (corps complet).
  - `test_le_nombre_de_requetes_ne_depend_pas_du_volume` : joueurs nommés et `q` renseigné.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/joueurs"` ; cocher ; commit
  `feat(joueurs): cherche les joueurs par leur prénom et leur nom`.

---

### Tâche 4 : champ `nom` des réponses et étanchéité

**Fichiers :**
- Modifier : `apps/api/apps/joueurs/serializers.py`, `apps/api/apps/teams/serializers.py`,
  `apps/api/apps/selections/{mineurs,serializers}.py`, `apps/api/apps/selections/README.md`
- Test : `apps/api/apps/joueurs/tests/{test_api_annuaire,test_api_fiche,test_schema,test_liens}.py`,
  `apps/api/apps/teams/tests/{test_api_fiche,test_etancheite,test_schema}.py`,
  `apps/api/apps/selections/tests/{donnees,test_api_fiche,test_api_liste,test_etancheite,test_mineurs,test_requetes,test_schema}.py`

**Interfaces :**
- Consomme : `Joueur.nom_complet`, `RegleMineurs.profils_liables`.
- Produit :
  - `nom = serializers.CharField(allow_null=True)`, placé après `pseudo`, dans `LigneJoueurSerializer`,
    `FicheJoueurSerializer`, `JoueurCiteSerializer` (valeur : `joueur.nom_complet`) et `LigneSelectionSerializer`.
  - `LignePublique` gagne, en dernier, `nom: str | None = None`.
  - `RegleMineurs.ligne(ligne: Effectif, *, effectif_affichable: bool = False) -> LignePublique` : `nom` seulement si
    `effectif_affichable` et que le joueur n'est pas retenu. Le sérialiseur passe
    `effectif_affichable=self.context["profils_liables"]` (valeur de `profils_liables`, déjà calculée une fois).

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - Formes exactes : ajouter `"nom"` à `test_une_ligne_complete`, à la fiche d'un joueur, au `cite` de
    `teams/test_api_fiche::test_la_fiche_complete` et à la ligne de `selections/test_api_fiche::test_fiche_forme_exacte`
    (`donnees.py` : Kpakpato nommé « Rodrigue Ahouansou » ; le palmarès reste `"Kpakpato"`). Un cas sans nom → `None`
    par réponse ; `passages[].joueur.nom` compris.
  - Schémas : `nom` dans les champs obligatoires et annulables de `LigneJoueur`, `FicheJoueur`, `JoueurCite`,
    `LigneSelection`.
  - `test_mineurs` : `test_une_ligne_ne_nomme_que_sur_autorisation` (sans l'argument → `None` ; avec → nom ; joueur
    retenu avec l'argument → `None`). Les tests existants restent inchangés.
  - `selections/test_api_fiche` : `test_aucun_nom_des_qu_un_joueur_est_retenu`, paramétré sur `CAS` : le coéquipier nommé
    a `nom is None`, et son nom est absent du corps ; `test_les_noms_reviennent_quand_le_joueur_redevient_affichable`
    (masqué puis démasqué, les deux noms apparaissent).
  - `selections/test_etancheite` : `test_aucun_nom_ne_sort_d_une_selection_a_un_retenu` : joueur masqué et joueur Jeunes
    nommés (`Prenomsecret`, `Nomsecret`), chacun avec un coéquipier nommé ; sur toutes les adresses d'`adresses()`, ni
    les uns ni les autres dans le corps.
  - `selections/test_api_liste` : aucune clé `nom` de joueur dans `palmares` ni les cartes.
  - `teams/test_etancheite` : `retenir()` nomme les cas `jeunes` et `masque` (`Prenomsecret{rang}`, `Nomsecret{rang}` ;
    `mineur` et `age-inconnu` ne peuvent pas en avoir) ; `monde()` nomme ses joueurs ; `interdits()` + `"Prenomsecret"`,
    `"Nomsecret"` ; `test_la_recherche_d_un_retenu_ne_trouve_rien` + `Prenomsecret3`, `Nomsecret4` ;
    `test_masquer_puis_demasquer` : le nom disparaît à la requête suivante, puis revient.
  - `joueurs/test_liens` : le contenu du lien « j » d'un joueur nommé ne contient pas son nom.
  - Requêtes : joueurs nommés dans `selections/test_requetes::remplir` et les tests de volume des fiches.
- [ ] **Étape 2** : implémenter. README des sélections : la ligne d'effectif d'un joueur retenu ne montre pas son nom ;
  **aucun** nom dans l'effectif dès qu'un joueur est retenu ; « ou nom » ajouté à la liste de ce qui ne se lit que par la
  règle ; paragraphe d'écriture : une sélection Jeunes refuse un joueur nommé.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/joueurs apps/api/apps/teams apps/api/apps/selections"` ; cocher ;
  commit `feat(api): publie le nom des joueurs affichables`.

---

### Tâche 5 : fichiers générés et jeux d'essai web

**Fichiers :**
- Générés : `apps/api/openapi.yaml`, `apps/web/src/api/schema.d.ts`
- Modifier : `apps/web/src/api/{selections,annuaires,fiche-joueur,fiche-team}.test.ts`,
  `apps/web/src/app/[langue]/(site)/selections/[slug]/{page,Effectif}.test.tsx`.

**Interfaces :**
- Produit : `nom: string | null` obligatoire sur `LigneJoueur`, `FicheJoueur`, `JoueurCite`, `Selection['effectif'][number]`.

- [ ] **Étape 1** : `make generate`, puis `make typecheck` : le voir échouer sur ces seuls fichiers de test. Tout autre
  fichier en erreur se signale.
- [ ] **Étape 2** : `selections.test.ts` : `nom: string | null` dans `ContratFiche['effectif']`. `page.test.tsx` :
  `nom: null` sur les deux lignes de `SELECTION` et dans l'objet `sans`. `Effectif.test.tsx` : `nom: null` dans la
  fabrique `joueur`. Aucune assertion ne change.
- [ ] **Étape 3** : dans chaque test de contrat, le sens « type écrit → schéma » ignore `nom` ; le
  lot 2 retirera ces `Omit`.

  ```ts
  // annuaires.test.ts
  type Attendus = Omit<ServisJoueurs, 'joueurs'> & { joueurs: Omit<ServisJoueurs['joueurs'][number], 'nom'>[] };
  const joueursEcrits = (annuaire: AnnuaireJoueurs): Attendus => annuaire;
  // fiche-joueur.test.ts
  const ecrite = (fiche: FicheJoueur): Omit<Servie, 'nom'> => fiche;
  // fiche-team.test.ts
  type Cite = Omit<Servie['effectif'][number]['joueur'], 'nom'>;
  type SansNom<T> = Omit<T, 'joueur'> & { joueur: Cite };
  type Attendue = Omit<Servie, 'effectif' | 'passages'> & {
    effectif: SansNom<Servie['effectif'][number]>[];
    passages: SansNom<Servie['passages'][number]>[];
  };
  const ecrite = (fiche: FicheTeam): Attendue => fiche;
  ```

- [ ] **Étape 4** : `make typecheck`,
  `make test-cible T="apps/web/src/api apps/web/src/app/[langue]/(site)/selections"` verts ; commit
  `chore(api): régénère le contrat avec le nom des joueurs` ; puis `make check-generated` ; cocher.

---

### Tâche 6 : démonstration

**Fichiers :**
- Modifier : `apps/api/apps/joueurs/demo.py`
- Test : `apps/api/apps/joueurs/tests/test_demo.py`, `apps/api/apps/teams/tests/test_demo.py`,
  `apps/api/apps/selections/tests/test_demo.py`

**Interfaces :**
- Consomme : `DonneesJoueur.prenom`, `.nom`.
- Produit : `NOMS: dict[str, tuple[str, str]]` (pseudo → prénom, nom), passé par `charger()`. Constantes citées par les
  tests navigateur des lots 2 et 3 :

| Cas | Pseudo | Affiché | Où |
|---|---|---|---|
| Maquette | `Kpakpato` | Rodrigue Ahouansou | profil ; sélection `tekken-8-open` ; team `cotonou-titans` (et passé à `akpakpa-fight-club`) |
| Affichable sans nom | `Mawuena` | aucun | sélection `tekken-8-open` ; aucune team |
| Nom très long | `Ayaba` | Marie-Bénédicte Oluwaféyisayo Houéfa Hounkpatin-Tossavi N'Tcha-Kpodjinou | sélection `tekken-8-open` ; team `akpakpa-fight-club` |
| Homonymes | `Akpovi`, `Coffi_FC` | Romaric Houessou | sélection `ea-fc-27-open` ; teams `cotonou-titans`, `abomey-royals` |
| Masqué nommé | `Masque_Demo` | Gildas Vodounon (jamais servi) | team `oueme-kings` |

`Ayaba` : prénom « Marie-Bénédicte Oluwaféyisayo Houéfa », nom « Hounkpatin-Tossavi N'Tcha-Kpodjinou » (apostrophe droite).

Les autres (30), sous la forme pseudo : prénom nom.

- Zangbéto : Arnaud Kpadonou · Sèna : Prisca Adjovi · Hadoken229 : Boris Houngbo · Sika : Nadège Tossou
- Agbo : Wilfried Sossou · Maxi10 : Maxime Dégbey · Yémalin : Fabrice Hounkpè · Lokossa : Serge Kakpo
- Fifamè : Grâce Allagbé · Tundé : Landry Akakpo · Nado : Hermann Zannou · Gbèmi : Crespin Dansou
- Ras_B : Rachid Orou · Reine_CR : Carine Quenum · Ablawa : Mireille Houéto · Koffi_eF : Aristide Koudjo
- Agossou : Pascal Ahouandjinou · Azonhiho : Ismaël Sanni · Bossou : Cédric Gnonlonfoun · Codjo : Aurel Tokpo
- Dah_Fist : Judicaël Adéchian · Gandaho : Romuald Assogba · Gbèto : Euloge Chabi · Kéké : Steeve Hounnou
- LuluCR : Lucrèce Amoussou · RoiDuDahomey : Olivier Aïzan · Tchokpon : Marius Loko · Nonvidé : Sandrine Hessou
- Double_Jeu : Armel Kassa · Retour_Demo : Brice Tamou

`Dossou_FC`, `Mini_Striker`, `Kiki229`, `Lys`, `Sans_Age` : aucun nom. Aucun joueur ajouté ni retiré. Aucun prénom ni nom ne
contient un pseudo (sans accent ni casse), pour que les recherches existantes (`seNA`, `lys`) ne changent pas.

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - `joueurs/test_demo` : `CHAMPS` + `prenom`, `nom` (relance sans doublon) ; 41 joueurs, 35 nommés, sans nom exactement
    `{"Mawuena", "Dossou_FC", "Mini_Striker", "Kiki229", "Lys", "Sans_Age"}` ; `test_les_cas_limites_des_noms` (tableau
    ci-dessus) ; `test_aucun_nom_ne_contient_un_pseudo` (`cle_de_tri`).
  - `teams/test_demo` : après `donnees_demo`, `?q=ahouansou`, `?q=Rodrigue Ahou`, `?q=kpakpato rodrigue` →
    `["Kpakpato"]` ; `?q=houessou` → `["Akpovi", "Coffi_FC"]` ; `?q=vodounon` → total 0.
  - `selections/test_demo` : noms de `tekken-8-open`, dans l'ordre :
    `["Arnaud Kpadonou", "Rodrigue Ahouansou", <Ayaba>, None, "Prisca Adjovi"]` ; tous `None` dans
    `clash-royale-feminin` (à cause de Lys) et `ea-fc-27-jeunes` ; deux « Romaric Houessou » dans `ea-fc-27-open` ; la
    relance complète passe (aucun nommé en Jeunes).
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/joueurs apps/api/apps/teams apps/api/apps/selections"` ; cocher ;
  commit `feat(joueurs): nomme les joueurs de démonstration`.

---

### Tâche 7 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/api/apps/joueurs apps/api/apps/teams apps/api/apps/selections apps/web/src/api apps/web/src/app/[langue]/(site)/selections"`.
- [ ] `make coverage-diff BASE=feature/noms-joueurs` : 100 % du code modifié (pas en même temps que `test-cible`).
- [ ] `make check-generated` et `make migrations-check`.
- [ ] `make e2e-fixtures`, puis, avec le jeton e2e, sans modifier aucun test : `make e2e ARGS="tests/joueurs.spec.ts"`, de
  même pour `joueur`, `teams`, `team`, `selection`, `selections`.
- [ ] `make poids` vert, plafonds inchangés.
- [ ] Périmètre : `make devteam-perimetre LOT=1-noms-api PLAN=docs/superpowers/plans/noms-joueurs/1-noms-api.md BASE=origin/feature/noms-joueurs` ;
  attendu : « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée, jamais le plan modifié pour la faire
  disparaître).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
