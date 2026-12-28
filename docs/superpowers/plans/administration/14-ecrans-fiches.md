# Lot 14 — Écrans des sélections, partenaires et jeux — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : sous `/admin/selections`, `/admin/partenaires` et `/admin/jeux`, créer et modifier tout ce que les pages
publiques montrent de ces trois domaines, sans commande, sans écraser le travail d'un autre et sans exposer un mineur.

**Architecture** : pages serveur sur les gabarits `AdminList` et `RecordForm` (lot 9) ; lectures et écritures dans
`src/api/admin/fiches*.ts` (serveur), écritures appelées par des actions serveur voisines des pages. Aucune règle
métier dans le web : retenue d'un mineur, refus et bornes viennent de l'API. Neufs : `ApercuCadrage`, `ChoixJoueur`.

**Spec** : `docs/superpowers/specs/2026-12-28-6a-administration-socle-contenus.md` (§ 6, 7, 8, 14, 17 « Organisation du
travail » ; elle fait autorité). Règles des contenus : spec 2b (§ 8, 9) et 3a (§ 5, 7). Mission `administration`, lot
`14-ecrans-fiches`, sur 18.

**Critères du § 14 couverts** : contenus 2a à 3a créés et modifiés sans commande (les trois domaines) ; faux
JPG refusé ; rien d'écrasé à deux ; clavier, lecteur d'écran, toutes largeurs ; poids public inchangé.

## Exécution

- **Mission** : `administration` · **Issue** : à compléter au lancement
- **Branche** : `feature/administration-14-ecrans-fiches` · **Base** : `feature/administration` · **Profil** : complet
- **Dépendances** (à fusionner avant) : `8-api-fiches`, `10-habillage`.
- Toutes les commandes `make` se lancent dans le worktree du lot. Les lots 12, 13 et 15 travaillent en même temps dans
  d'autres dossiers de `(admin)/admin/` : ne rien y lire ni écrire.
- Un commit par tâche autorisé en exécution automatisée (sinon sur demande) : Conventional Commits en français, une
  ligne, sans trailer ni **mention de co-auteur IA**. Jamais sur `develop`, `main` ou `feature/administration`, ni
  `--force`, ni `--no-verify`.

## À vérifier au lancement

Lire `schema.d.ts`, `src/composants/admin/**` et les plans 3, 8, 9, 10.
Une route, un champ ou une signature qui manque : **s'arrêter et le signaler**, sans le simuler.

- `src/api/admin/client.ts` (lot 9) : relais serveur (cookies, CSRF, `If-Match`, 422, 409), `ListeAdmin`, `FicheAdmin`, `ResultatEcriture`.
- `AdminList`, `RecordForm`, `BilingualField`, `MediaPicker`, `ConfirmDialog`, `SortableList`, `StatusTag` (lot 9) : propriétés.
- `MediaPicker` (lot 9) liste et envoie lui-même les images, sans `api/admin/medias*.ts` (lot 12, parallèle), et permet de retirer l'image choisie.
- `RecordForm` : montre les différences d'une liste (effectif, staff) de façon lisible ; accepte une erreur de ligne (`effectif.2.rang`).
- Garde de page et de droit de `(admin)` (lot 10) : 404 sans accès, 403 pour un rôle insuffisant ; entrées du menu.
- Aide de connexion au panel pour les e2e, `e2e/outils/admin.ts` (lot 10), et compte rédacteur et super admin de démonstration (lot 4).
- Lot 8, sous `/api/v1/admin`, chaque écriture avec `If-Match` et journal :
  - `GET|POST /selections`, `GET|PUT|DELETE /selections/{id}` : sélection, `effectif` et `staff` écrits d'un seul tenant, une seule version.
  - `POST /selections/{id}/publication` `{ code_lien? }`, `DELETE` pour retirer.
  - `GET /selections/joueurs?q=` : 20 au plus, `{ id, pseudo, retenu: boolean }` ; ni nom, ni date, ni e-mail. Chaque ligne d'effectif porte aussi `retenu`.
  - `GET|POST /selections/echeances`, `GET|PUT /selections/echeances/{id}` ; de même `/selections/resultats`.
  - `GET|POST /partenaires`, `GET|PUT /partenaires/{id}`, `GET|PUT /partenaires/ordre` `{ ids }` avec version.
  - `GET|POST /jeux`, `GET|PUT /jeux/{id}`, `POST /jeux/{id}/activation` `{ code_lien? }`, `DELETE`, `GET|PUT /jeux/ordre`.
  - fiche d'un jeu : `etat` (`jamais-active`, `actif`, `desactive`), `emplois: { tournois: number; selections: number }`, choix de `reglement` (famille « Règlement sportif »).
  - `GET /{domaine}/nouveau` : `FicheAdmin` vide avec ses `bornes` ; lignes de liste avec `anglais_manquant`.
- Lot 3 : `supprimer` d'une sélection jamais publiée ; individuel ou en équipe d'un jeu (§ 8, absent de `jeux.Jeu`) ; retrait d'un partenaire (`etat`).

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Lectures et écritures du panel des trois domaines · `feature/administration-14-ecrans-fiches`
- [ ] **Tâche 2** `ApercuCadrage`
- [ ] **Tâche 3** Écrans des partenaires
- [ ] **Tâche 4** Écrans des jeux
- [ ] **Tâche 5** `ChoixJoueur`
- [ ] **Tâche 6** Écrans d'une sélection
- [ ] **Tâche 7** Échéances et résultats
- [ ] **Tâche 8** Bout en bout et contrôle visuel
- [ ] **Tâche 9** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher **seulement après tests verts** ; à l'interruption, noter l'étape,
les fichiers touchés et la suite sous « Reprise ».

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Les routes sont celles du plan 8. `Jeu.en_equipe` existe depuis la 4c.
- Médiathèque : un rédacteur ne voit et n'emploie que les images `mediatheque`, ou la valeur déjà en place ; jamais une photo de joueur.
- Menu : `ECRANS_LIVRES` vit au lot 10 (`admin/_menu/ecrans.ts`) ; le lot 18 l'étend. `AdminMenu` le reçoit et n'a aucune liste. Les e2e des lots 12 à 15 vont aux écrans par leur adresse.
- Connexion au panel : `e2e/outils/admin*.ts` (lot 10), session enregistrée par largeur et par rôle, sans fausse adresse IP ; compte `essai-…` du lot 4. Aucun test n'active la maintenance, ne ferme un réglage commun, ni ne fige un nombre public.
- Pas d'outil de recadrage : un aperçu des cadres publics. Publication et activation de bout en bout : lot 18, en série.
- Un partenaire naît brouillon.

## Fichiers du lot (exclusifs)

- `apps/web/src/app/(admin)/admin/selections/**` [nouveau]
- `apps/web/src/app/(admin)/admin/partenaires/**` [nouveau]
- `apps/web/src/app/(admin)/admin/jeux/**` [nouveau]
- `apps/web/src/api/admin/fiches*.ts` [nouveau]
- `apps/web/e2e/tests/admin/selections.spec.ts` [nouveau]
- `apps/web/e2e/tests/admin/partenaires.spec.ts` [nouveau]
- `apps/web/e2e/tests/admin/jeux.spec.ts` [nouveau]
- `apps/web/src/composants/admin/ApercuCadrage/**` [nouveau]
- `apps/web/src/composants/admin/ChoixJoueur/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/admin/c-apercu-cadrage/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/admin/c-choix-joueur/**` [nouveau]
- `apps/web/e2e/tests/demo/admin/c-apercu-cadrage.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/admin/c-choix-joueur.spec.ts` [nouveau]
- `docs/composants/c-apercu-cadrage.md` [nouveau]
- `docs/composants/c-choix-joueur.md` [nouveau]
- `docs/superpowers/plans/administration/14-ecrans-fiches.md` (ce plan : Avancement)

Si le lot 9 range les démonstrations ailleurs que `demo/composants/admin/`, le signaler avant de créer.

## Fichiers en lecture seule

Tout le reste, en particulier `apps/api/**`, `schema.d.ts`, `src/api/admin/{client,types}*.ts`, les gabarits du lot 9
(figés : un défaut se signale), `src/{styles,i18n}/**`, `proxy.ts`, les pages publiques, `e2e/outils/**`,
`package.json`, `compose*.yml`, `docker/**`, `.env*`, `make/**`.

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## Contraintes globales

- Test d'abord, vu en échec. Aucun mock de la base, de l'ORM ni de `fetch` (fausse API `node:http`) ; fabriques. 100 %
  du code modifié couvert. Ni `retry` ni attente fixe. Ne pas plier le code à un mauvais test : le signaler.
- Toutes les commandes par `make` ; jamais `test-cible` et `coverage-diff` en même temps.
- Panel en français seul : textes dans un `textes.ts` voisin, aucun dans le JSX. Les contenus restent FR et EN côte à côte.
- Composants serveur par défaut. Tokens existants seuls ; BEM ; mobile d'abord (375 px puis `mq(md)`) ; WCAG 2.1 AA.
- Rien du panel dans une page publique ; aucun fichier dans `apps/web/poids/`.
- Aucune règle recopiée : longueurs depuis `bornes`, refus des 422, « retenu » de l'API.

## Points de revue

1. **Mineurs** : rien d'autre que `id`, `pseudo`, `retenu` ne traverse ; rien dans l'adresse, la console ni le
   navigateur. « Retenu » couvre aussi un joueur masqué : écrire « affichage réduit », jamais « mineur » ni un âge.
2. L'avertissement précède l'ajout, pas l'enregistrement, et couvre le passage à Jeunes.
3. **Conflit** : publication, retrait, activation et ordre portent aussi la version, jamais avec une saisie en attente.
4. Après une écriture, fiche et version sont relues : l'API peut avoir retiré la photo d'équipe.
5. **Irréversible**, dit avant : adresse d'un jeu activé, jeu et catégorie d'une sélection publiée, marque Jeunes.
6. **Liens morts** : un jeu désactivé garde page et QR ; changer son code rompt les adresses `?jeu=` partagées.
7. **Clavier** : après ajout, retrait ou déplacement, le focus est prévisible, jamais sur `body`.

Toute UI : un test e2e **et** un contrôle visuel à 375, 768, 1024, 1440 et 1920 px.

---

### Tâche 1 : lectures et écritures du panel

**Fichiers :**
- Créer : `apps/web/src/api/admin/fiches.ts` (lectures, serveur), `fiches-ecritures.ts`, `fiches-types.ts`
- Test : `apps/web/src/api/admin/fiches.test.ts`, `fiches-ecritures.test.ts`

**Interfaces :**
- Consomme : le client et le relais du lot 9, les types de `schema.d.ts` (lot 8).
- Produit : `listerSelections|listerPartenaires|listerJeux(criteres)`, `lireFiche<D>(domaine, id | 'nouveau')`,
  `lireOrdre(domaine)`, `chercherJoueurs(q)` ; `ecrireFiche(domaine, id | null, valeurs, version)`, `publier`, `retirer`,
  `activer`, `desactiver`, `supprimerBrouillon`, `ecrireOrdre(domaine, ids, version)` → `ResultatEcriture`.

- [ ] Tests : « transmet la version lue en If-Match », « rend le conflit avec la valeur actuelle, son auteur et sa date »,
  « rend les erreurs de champ d'un 422 », « refuse un identifiant qui n'est pas un entier sans appeler l'API » (un segment
  `..` atteindrait une autre route), « distingue introuvable, interdit et indisponible », « n'écrit pas la requête de
  recherche dans le journal du serveur ».
- [ ] Implémenter, `typecheck` vert, commit.

### Tâche 2 : `ApercuCadrage`

**Fichiers :** créer `composants/admin/ApercuCadrage/{ApercuCadrage.tsx,apercu-cadrage.scss,textes.ts}`, démonstration,
fiche ; test `ApercuCadrage.test.tsx`, `c-apercu-cadrage.spec.ts`.

**Interfaces :**
- Produit : `ApercuCadrage({ image: ImageServie | null, format: 'jeu-accueil' | 'jeu-banniere' | 'jeu-logo' |
  'selection-carte' | 'selection-fiche' | 'partenaire-logo' })`.

**Décision** : aucun outil de recadrage ni point focal (`images.Image` n'en a pas, la spec n'en demande pas). L'écran
montre ce que le site rognera, au téléphone et à l'ordinateur côte à côte : bannière en `cover` aux hauteurs
`$game-banner-height`, logos en `contain` (`$game-logo-size`, `$partner-logo-height`), visuel d'accueil au rapport du
panneau `$coverflow-*`, sélection aux cadres de `SelectionCard` (16/9) et de sa fiche.

- [ ] Tests : « montre le cadre téléphone et le cadre ordinateur avec leur libellé », « recadre une bannière et contient
  un logo » (classe de modificateur), « sans image, dit ce que le site montrera à la place », « l'aperçu a un texte de
  remplacement » ; e2e de démonstration : axe, aucun débordement aux cinq largeurs.
- [ ] Implémenter ; commit.

### Tâche 3 : partenaires

**Fichiers :** `admin/partenaires/{page.tsx,nouveau/page.tsx,[id]/page.tsx,ordre/page.tsx,FormulairePartenaire.tsx,actions.ts,textes.ts,partenaires.scss}` et leurs tests.

**Interfaces :** consomme tâches 1 et 2, gabarits du lot 9. Produit le modèle des trois domaines : liste, fiche, ordre.

- Liste : recherche, filtre par niveau, marque « anglais manquant », « + Créer ». Fiche : nom, niveau, description FR/EN
  (`BilingualField`), lien, logo (`MediaPicker` et aperçu). « Retirer du site » avec confirmation ; aucune suppression.
- Ordre sur une page à part (`SortableList`, groupé par niveau comme le site), liste entière, version propre.
- [ ] Tests : « crée un partenaire et ouvre sa fiche », « montre le refus de l'API près du champ et dans le résumé »
  (nom déjà pris, lien `javascript:`), « Enregistrer inactif sans modification », « un 409 montre les différences et
  n'écrit rien », « déplace au clavier, le focus suit l'élément », « l'ordre périmé est refusé et rechargé », « interdit
  sans la permission CONTENUS ».
- [ ] Implémenter ; commit.

### Tâche 4 : jeux

**Fichiers :** `admin/jeux/{page.tsx,nouveau/page.tsx,[id]/page.tsx,ordre/page.tsx,FormulaireJeu.tsx,Activation.tsx,Plateformes.tsx,actions.ts,textes.ts,jeux.scss}` et leurs tests.

**Interfaces :** consomme tâches 1 à 3 ; droit `JEUX`. Produit la route `/admin/jeux/[id]`.

- Fiche : sections « Identité » (nom, nom complet, code, adresse, éditeur, format, PEGI en liste, individuel ou en
  équipe), « Textes » (genre, présentation FR/EN), « Plateformes » (six au plus, ordonnées), « Images » (visuel
  d'accueil, logo, bannière, chacune avec son aperçu), « Règlement » (liste des textes servis par la fiche).
- En tête : état, et « Employé par N tournois et M sélections ».
- `Activation`, hors du formulaire, inactive tant que la fiche est modifiée. Première activation : confirmation
  « l'adresse se fige », code court facultatif. Désactivation : confirmation qui dit que le jeu quitte la liste, l'accueil
  et les filtres, que sa page et son QR restent, et que les tournois qui l'emploient gardent son nom. Jamais de suppression.
- Adresse en lecture seule après ouverture ; changer le code d'un jeu ouvert affiche l'avertissement du point 6.
- [ ] Tests : « un jeu employé affiche ses emplois avant la désactivation », « n'offre aucune suppression »,
  « l'adresse d'un jeu ouvert n'est pas modifiable », « un code court déjà pris n'active rien et le dit », « l'activation
  est inactive avec des modifications non enregistrées », « une septième plateforme est impossible », « après le retrait
  d'une plateforme, le focus va à la suivante ou à Ajouter », « interdit à un rédacteur ».
- [ ] Implémenter ; commit.

### Tâche 5 : `ChoixJoueur`

**Fichiers :** créer `composants/admin/ChoixJoueur/{ChoixJoueur.tsx,choix-joueur.scss,textes.ts}`, démonstration, fiche ;
test `ChoixJoueur.test.tsx`, `c-choix-joueur.spec.ts`.

**Interfaces :**
- Produit : `ChoixJoueur({ libelle, chercher: (q: string) => Promise<JoueurChoisi[]>, exclus: number[], onChoisir })`,
  `JoueurChoisi = { id: number; pseudo: string; retenu: boolean }`. `chercher` est une action serveur.

- Motif ARIA « combobox » : flèches, Début, Fin, Entrée, Échap ; recherche à partir de deux caractères ; 20 résultats au
  plus avec « précisez la recherche » ; nombre annoncé en `aria-live` ; une réponse ancienne n'écrase pas la nouvelle ;
  « affichage réduit » écrit en toutes lettres dans l'option.
- [ ] Tests : « se choisit entièrement au clavier », « Échap ferme sans choisir et garde le focus », « annonce le nombre
  de résultats », « ignore la réponse d'une saisie dépassée », « ne propose pas un joueur déjà inscrit », « dit quand la
  recherche échoue » ; e2e de démonstration : axe et clavier.
- [ ] Implémenter ; commit.

### Tâche 6 : une sélection

**Fichiers :** `admin/selections/{page.tsx,nouveau/page.tsx,[id]/page.tsx,FormulaireSelection.tsx,Effectif.tsx,Staff.tsx,Methode.tsx,Publication.tsx,avertissement.ts,actions.ts,textes.ts,selections.scss}` et leurs tests.

**Interfaces :** consomme tâches 1, 2 et 5. Produit `avertissement(categorie, joueurs): string[]`.

- Liste : filtres jeu, catégorie, état. Fiche : jeu, catégorie (figés après publication), saison, photo et aperçu ;
  effectif (statut, capitaine en boutons radio avec « aucun », nombre de sélections, rang, ordre par `SortableList`,
  lignes repliées sous 768 px) ; staff ; méthode (accroche, cinq étapes au plus, FR et EN côte à côte).
- **Avertissement** (`ConfirmDialog`, avant l'ajout) pour un joueur retenu, ou pour tout joueur d'une sélection Jeunes :
  seront publics le pseudo et « titulaire » ou « remplaçant » ; ni photo, ni nom, ni rang, ni nombre de sélections, ni
  capitanat ; la photo d'équipe ne sera pas publiée ; aucun joueur de l'effectif ne sera relié à son profil ; un résultat
  ira à la sélection ; en Jeunes, la marque reste sur le joueur même retiré. Passer à Jeunes avec un effectif le redit.
  Refuser n'ajoute rien.
- Ligne retenue : ses champs non publiés portent « non affiché ». Photo choisie avec une ligne retenue : « ne sera pas
  publiée ». Si la relecture rend la photo vide alors qu'elle était choisie, le dire.
- Refus « retirer le nom » : afficher le message de l'API et dire qu'un modérateur ou un super administrateur le retire.
- `Publication` : publier (code court facultatif), retirer ; supprimer seulement un brouillon jamais publié, après
  confirmation. Lien vers l'aperçu seulement si le lot 8 l'offre.
- [ ] Tests : « ajouter un joueur retenu demande confirmation et dit ce qui sera public », « refuser n'ajoute rien »,
  « passer à Jeunes avertit pour tout l'effectif », « aucun texte ne contient mineur ni âge », « signale la photo retirée
  par l'API », « jeu et catégorie figés après publication », « un seul capitaine », « une sélection publiée n'a pas de
  suppression », « publication inactive avec des modifications », « deux auteurs : le second voit les différences de
  l'effectif ».
- [ ] Implémenter ; commit.

### Tâche 7 : échéances et résultats

**Fichiers :** `admin/selections/echeances/{page.tsx,nouveau/page.tsx,[id]/page.tsx,FormulaireEcheance.tsx}`, de même
`resultats/` avec `FormulaireResultat.tsx`, et leurs tests ; liens depuis la liste et la fiche (`?selection=<id>`).

**Interfaces :** consomme tâches 1, 5 et 6. Deux fiches indépendantes avec leur version : une échéance concerne plusieurs
sélections.

- Échéance : nom et lieu FR/EN, précision (au jour : champ date ; au mois : champ mois), type, sélections (cases, au moins
  une). Résultat : sélection, rang, compétition FR/EN, mois, joueur facultatif (`ChoixJoueur`), avec la mention du
  point « résultat attribué à la sélection » si retenu ou Jeunes. Aucune suppression (§ 7).
- Listes de 50, plus récentes d'abord, filtre par sélection, pagination atteignable au clavier.
- [ ] Tests : « une date au mois envoie le premier du mois », « la date ne glisse pas d'un jour » (aucun passage par
  `Date` en UTC), « sans sélection, refus près du champ », « le résultat d'un joueur retenu le dit avant d'enregistrer »,
  « le filtre par sélection survit à la pagination ».
- [ ] Implémenter ; commit.

### Tâche 8 : bout en bout et contrôle visuel

**Fichiers :** les trois `e2e/tests/admin/*.spec.ts`.

Les tests publics figent des totaux (14 partenaires et 6 cartes de jeu sur l'accueil, total des cartes de
`/selections`) et tournent en même temps : **aucun test de ce lot n'ajoute rien de visible au public**.

- [ ] `jeux.spec.ts` : crée un jeu **jamais activé** (nom unique par projet et passage), importe un logo, modifie,
  recharge ; `/jeux/<adresse>` répond 404 ; deux contextes : le second enregistrement est averti ; faux JPG refusé.
- [ ] `selections.spec.ts` : sur son jeu, crée un **brouillon**, ajoute un joueur de démonstration retenu (confirmation
  lue), enregistre, supprime le brouillon.
- [ ] `partenaires.spec.ts` : liste et recherche ; refus d'un lien `javascript:` à la création, rien n'est écrit ;
  création complète seulement si le lot 3 donne un état non public au partenaire (sinon la signaler comme non prouvée).
- [ ] Chacun : parcours au clavier seul d'une liste à sa fiche, `verifierAccessibilite`, aucun débordement horizontal.
- [ ] Regarder les captures (listes, fiches, avertissement) aux cinq largeurs, effectif de douze et pseudos longs.
- [ ] `make e2e-fixtures`, puis `make e2e ARGS="tests/admin/<fichier>"` pour les trois ; commit.

---

### Tâche 9 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src/api/admin apps/web/src/app/(admin)/admin/selections apps/web/src/app/(admin)/admin/partenaires apps/web/src/app/(admin)/admin/jeux apps/web/src/composants/admin/ApercuCadrage apps/web/src/composants/admin/ChoixJoueur"`.
- [ ] `make coverage-diff BASE=feature/administration` : 100 % du code modifié.
- [ ] `make check-generated` ; `make migrations-check` : sans objet.
- [ ] `make e2e` avec le jeton e2e du superviseur ; `make poids` : poids public inchangé.
- [ ] Périmètre : `make devteam-perimetre LOT=14-ecrans-fiches PLAN=docs/superpowers/plans/administration/14-ecrans-fiches.md BASE=origin/feature/administration` ;
  attendu : « Périmètre OK ».
- [ ] Rapport final (`Statut: …`, commits, commandes, points à signaler).
