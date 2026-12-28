# Lot 13 — Écrans des pages, textes officiels et textes légaux — Plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche, tests d'abord.

**Objectif** : depuis le panel, modifier les six pages de la fédération, gérer les textes officiels (PDF, XLSX) et
préparer, comparer puis publier une version d'un texte légal. Critères du § 14 couverts côté écran.

**Architecture** : pages serveur sous `(admin)/admin/{pages,textes-legaux}/`, formulaires clients sur les gabarits du lot 9,
éditeur du lot 11 réduit, routes du lot 7. L'API décide, l'écran affiche.

**Stack** : Next.js 16, SCSS et BEM, Vitest avec fausse API `node:http`, Playwright, axe.

**Spec** : `docs/superpowers/specs/2026-12-28-6a-administration-socle-contenus.md` (§ 7, 8, 14, 17 « Organisation du
travail » ; elle fait autorité), 2b § 5 à 7 et 10, 2c, 5a § 11. Plan de la mission `administration`, lot
`13-ecrans-pages`, sur 18 lots. Pas de maquette : les deux gabarits du § 7.

## Exécution

- **Mission** : `administration` · **Issue** : à compléter au lancement
- **Branche** : `feature/administration-13-ecrans-pages` · **Base** : `feature/administration` · **Profil** : complet
- **Dépendances** (à fusionner avant) : `7-api-pages`, `10-habillage`, `11-editeur`.
- Commandes `make` dans le worktree du lot.
- En exécution automatisée, un commit d'une ligne par tâche (Conventional Commits en français, sans trailer, **jamais de
  co-auteur IA**). Jamais sur `develop`, `main` ou `feature/administration`, ni `--force`, ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · 🟡 en cours · ✅ terminé · Prochaine tâche : 1

- [ ] **Tâche 1** Lectures et écritures des trois domaines · `feature/administration-13-ecrans-pages`
- [ ] **Tâche 2** Pages : index et mandat
- [ ] **Tâche 3** Pages à éléments : dates clés, bureau, commissions, ligues, questions, ordre
- [ ] **Tâche 4** Textes officiels
- [ ] **Tâche 5** Textes légaux : liste et brouillon
- [ ] **Tâche 6** Textes légaux : comparaison et publication
- [ ] **Tâche 7** Bout en bout et contrôle visuel
- [ ] **Tâche 8** Vérification du lot

> Reprise : (vide)

Cocher **après tests verts** ; interruption : noter l'étape, les fichiers et la suite sous `> Reprise :`.

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Coordonnées, réseaux et destinataires : section `identite` des paramètres seule (lots 2, 5 et 15).
- Versions légales : celles du dépôt restent en 0.x, celles du panel commencent à 1.0. Une migration du dépôt n'écrit rien si une version égale ou supérieure existe.
- Menu : `ECRANS_LIVRES` vit au lot 10 (`admin/_menu/ecrans.ts`) ; le lot 18 l'étend. `AdminMenu` le reçoit et n'a aucune liste. Les e2e des lots 12 à 15 vont aux écrans par leur adresse.
- Connexion au panel : `e2e/outils/admin*.ts` (lot 10), session enregistrée par largeur et par rôle, sans fausse adresse IP ; compte `essai-…` du lot 4. Aucun test n'active la maintenance, ne ferme un réglage commun, ni ne fige un nombre public.
- La publication d'un texte légal, irréversible, est prouvée en tests unitaires et d'API, pas en e2e.

## Fichiers du lot (exclusifs)

- `apps/web/src/app/(admin)/admin/pages/**` [nouveau]
- `apps/web/src/app/(admin)/admin/textes-legaux/**` [nouveau]
- `apps/web/src/api/admin/pages*.ts` [nouveau]
- `apps/web/src/api/admin/textes*.ts` [nouveau]
- `apps/web/e2e/tests/admin/pages.spec.ts` [nouveau]
- `apps/web/e2e/tests/admin/textes-legaux.spec.ts` [nouveau]
- `apps/web/src/composants/admin/Comparaison/**` [nouveau] (règle commune des nouveaux composants)
- `apps/web/src/app/[langue]/(demo)/demo/composants/admin/c-comparaison/**` [nouveau]
- `apps/web/e2e/tests/demo/c-admin-comparaison.spec.ts` [nouveau]
- `docs/composants/c-admin-comparaison.md` [nouveau]
- `docs/superpowers/plans/administration/13-ecrans-pages.md` (ce plan : Avancement)

## Fichiers en lecture seule

Tout le reste (API, fichiers générés, gabarits du lot 9, `src/styles/**`, reste de `(admin)/`, `proxy.ts`, `e2e/outils/**`).
Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## À vérifier au lancement

Lire les plans 7, 9, 10, 11 et leurs « Arbitrages reçus » ; ils priment. Écart qui tient dans les fichiers du lot :
s'adapter ; sinon s'arrêter.

- Lot 9 : `AdminList`, `RecordForm`, `BilingualField`, `MediaPicker`, `FileUpload`, `ConfirmDialog`, `SortableList`, `StatusTag`
- Lot 9 : un champ sur mesure lit et écrit dans `RecordForm` (attendu : `useChamp(nom)` → valeur, écriture, erreur)
- Lot 9 : champs simples (texte, nombre, date, mois, choix, case) ; forme de `ResultatEcriture` (422, 409)
- Lot 9 : clients serveur et navigateur de `src/api/admin/`, traitement du 404 et du 403, jeton CSRF, `If-Match`
- Lot 9 : entrées de menu `/admin/pages` et `/admin/textes-legaux` ; où mène « Textes officiels »
- Lot 9 : envoi multipart (champs et fichier) du navigateur à l'API, 20 Mo (ni action serveur, ni relais limité à 10 Mo)
- Lot 11 : `Editor` (`initial`, `onChange`, `libelle`, `permis`, `erreurs`, `choisirImage?`), `BlocEditeur`,
  `depuisEnregistrement`, `versEnregistrement`
- Lot 10 : connexion au panel dans `apps/web/e2e/outils/admin*.ts` (à lui, en lecture seule ici)
- Lot 7 : ses routes `/pages…`, `…/ordre` (`version_ordre`), `/documents…` et `/textes-legaux…` ; `supprimable`,
  `existe` ; `If-Match` sur tout `DELETE` ; refus sans champ sous `champs.global`
- Lot 4 : quel document a un brouillon de démonstration ; lot 7 : un refus 422 nomme l'article et la langue

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base, de l'ORM ni de `fetch` (fausse API `node:http`) ;
  fabriques pour les données ; 100 % du code modifié couvert ; ni `retry` ni attente fixe ; ne pas changer le code de
  production pour faire passer un mauvais test.
- Panel en **français seul** : textes dans les fichiers du lot (`_textes.ts`), pas dans `admin.*`. Les contenus sont
  saisis en français et en anglais, avec `lang="en"` sur les champs anglais.
- BEM, SCSS à côté du composant, tokens seuls, mobile d'abord (375 px), WCAG 2.1 AA. Panel avec JavaScript.
- Longueurs lues dans `fiche.bornes`, jamais en dur. Aucune page publique n'importe un fichier de ce lot.
- Aucun numéro de version légale dans le code ni les tests e2e du lot (les unitaires emploient des fabriques).

## Points de revue

1. **Publication légale irréversible** : on ne publie que ce qu'on vient de comparer (`If-Match` du brouillon affiché) ;
   la conséquence sur les comptes est écrite ; un double clic ne publie pas deux fois.
2. **Clés d'articles** : ce sont les ancres (`confidentialite#…`). Une clé déjà publiée n'est pas modifiable ; la clé
   française et l'anglaise sont la même par construction.
3. **Anglais** : complet ou absent (refus de l'API sinon). Une version sans anglais qui en remplace une bilingue le dit.
4. **Fichier officiel remplacé** : l'ancienne adresse meurt et l'ancien fichier est effacé ; changer le titre ou la
   version d'un document publié change aussi l'adresse. Les deux sont annoncés avant.
5. **Rien d'écrasé** : 409 affiché, saisie gardée ; l'éditeur, non contrôlé, est remonté (`key` = version) après choix.
6. **Ordre** : envoyé pour la liste entière (`version_ordre`) ; jamais sur une liste filtrée par une recherche.
7. **Retrait** : bouton seulement si `supprimable`.
8. **Envoi échoué** : les champs saisis restent ; message clair au-delà de 20 Mo et sur un faux PDF.
9. **e2e** : cinq largeurs, deux ouvriers, base partagée avec les tests publics : rien de public ne change.

---

### Tâche 1 : lectures et écritures des trois domaines

**Fichiers :**
- Créer : `apps/web/src/api/admin/{pages,textes-officiels,textes-legaux}.ts`
- Test : les trois `.test.ts` voisins

**Interfaces :**
- Consomme : client de `src/api/admin/` (lot 9), types de `schema.d.ts` (lot 7).
- Produit : `lireIndexPages`, `lireElements(cle)`, `lireFiche(cle, id?)`, `creer`, `ecrire`, `retirer`, `ordonner(cle, ids, version)` ;
  `lireDocuments(criteres)`, `lireDocument(id)`, `publierDocument`, `retirerDocument`, `supprimerDocument` ;
  `lireTextesLegaux`, `lirePubliee(cle)`, `lireBrouillon(cle)`, `ecrireBrouillon`, `supprimerBrouillon`, `publier(cle, version)`.
  Les écritures rendent `ResultatEcriture` ; chaque `DELETE` (retraits compris) reçoit la version.

- [ ] **Étape 1** : tests `transmet_la_version_dans_If-Match`, `rend_les_champs_d_un_422`, `rend_l_auteur_d_un_409`,
  `un_404_et_un_403_suivent_le_client_commun`,
  `tout_DELETE_envoie_If-Match`. Voir échouer.
- [ ] **Étape 2** : implémenter, `make test-cible` vert, cocher, commit `feat(web): lit et écrit les pages et les textes depuis le panel`.

---

### Tâche 2 : index des pages et fiches uniques

**Fichiers :**
- Créer : `pages/page.tsx`, `pages/[cle]/page.tsx`, `pages/_formulaires/Mandat.tsx`, `pages/_registre.ts`,
  `pages/_textes.ts`, `pages/pages.scss` (sous `apps/web/src/app/(admin)/admin/`)
- Test : `.test.tsx` voisins

**Interfaces :**
- Consomme : tâche 1, `RecordForm`, `BilingualField`.
- Produit : registre `cle → { titre, adressePublique, sorte: 'unique' | 'liste', Formulaire }`, complété en tâche 3 ;
  clé inconnue → 404.

Décisions : l'index donne pour chacune des six pages son total et « n champ(s) sans anglais » (`GET /pages`), plus un lien
vers « Textes officiels ». Chaque fiche a « Voir la page publique » (pas d'aperçu avant enregistrement : aucun contrat).
Mandat : début, fin ; tous les champs sont envoyés.

- [ ] **Étape 1** : tests `signale_l_anglais_manquant`, `une_cle_inconnue_donne_404`, `envoie_tous_les_champs`,
  `affiche_le_refus_pres_du_champ`, `enregistrer_inactif_sans_modification`, `annuler_restaure`. Voir échouer.
- [ ] **Étape 2** : implémenter, tout vert, cocher, commit `feat(web): liste les pages et modifie le mandat au panel`.

---

### Tâche 3 : pages à éléments

**Fichiers :**
- Créer : `pages/[cle]/[element]/page.tsx`, `pages/_formulaires/{DateCle,Membre,Commission,Question,Ligue}.tsx`,
  `pages/_formulaires/Ordre.tsx`
- Modifier : `pages/[cle]/page.tsx`, registre
- Test : `.test.tsx` voisins

**Interfaces :**
- Consomme : `AdminList`, `RecordForm`, `SortableList`, `MediaPicker`, `ConfirmDialog`.
- Produit : `[element]` = identifiant, `nouveau` ou département ; `Ordre({ cle, lignes, version })`, réutilisé en tâche 4.

Décisions : liste avec recherche, puis une fiche par élément. Le bouton de `DELETE`, avec confirmation, n'apparaît que si
`supprimable` : « Retirer du site » (dates clés, membres, commissions), « Supprimer » (question, une fois dépubliée par
l'interrupteur « publiée » et enregistrée). Date clé : champ « mois » (`AAAA-MM`). Membre : photo par `MediaPicker`
(`image_id`), facultative, retirable. Ligues : les douze
départements, noms non modifiables, état « aucune / active / en création », responsable et rôle. Ordre (membres,
commissions, questions) : au clavier et au glisser, bouton « Enregistrer l'ordre », masqué pendant une recherche ;
409 : liste rechargée et message.

- [ ] **Étape 1** : tests `creer_mene_a_la_fiche`, `retirer_demande_confirmation`, `pas_de_bouton_si_non_supprimable`,
  `une_question_publiee_ne_se_supprime_pas`, `une_question_depubliee_se_supprime`,
  `douze_departements_dans_l_ordre`, `ligue_sans_etat_la_retire`, `l_ordre_envoie_tous_les_ids`,
  `pas_d_ordre_pendant_une_recherche`, `un_409_d_ordre_recharge`. Voir échouer.
- [ ] **Étape 2** : implémenter, tout vert, cocher, commit `feat(web): modifie les listes des pages de la fédération au panel`.

---

### Tâche 4 : textes officiels

**Fichiers :**
- Créer : `pages/textes-officiels/{page.tsx,nouveau/page.tsx,[id]/page.tsx,FicheDocument.tsx,documents.scss}`
- Test : `.test.tsx` voisins

**Interfaces :**
- Consomme : `AdminList`, `RecordForm`, `FileUpload`, `ConfirmDialog`, `StatusTag`, tâche 1.

Décisions :
- Liste : titre, famille, version, date d'adoption, état (publié, brouillon), anglais manquant ; recherche, filtres famille
  et état. Famille seule choisie : `Ordre` (tâche 3) sur toute la famille.
- Fiche : famille, titre FR et EN, version, date d'adoption, langue du fichier ; fichier actuel (format, taille, lien
  public si publié, « Relire l'original » sinon). Création : fichier obligatoire, document en brouillon.
- **Remplacer** un fichier publié passe par `ConfirmDialog` : « Le nouveau fichier sera en ligne à une nouvelle adresse.
  L'ancienne ne répondra plus et l'ancien fichier sera effacé. Pensez à la version et à la date d'adoption. »
- Titre français ou version modifiés sur un document publié : avertissement près du champ (l'adresse change).
- Publier ; « Retirer du site » (confirmation : le lien meurt) ; « Supprimer » seulement si `supprimable` (jamais publié).
- Envoi : progression, « Réessayer » sans ressaisie, refus de l'API affiché tel quel ; au-delà de `bornes.fichier` : refusé avant envoi.
  `accept=".pdf,.xlsx"` est une aide, l'API juge le contenu.

- [ ] **Étape 1** : tests `creation_exige_un_fichier`, `refuse_plus_de_20_Mo_sans_envoyer`,
  `affiche_le_refus_d_un_faux_pdf_et_garde_la_saisie`, `remplacer_un_publie_demande_confirmation`,
  `annuler_le_remplacement_n_envoie_rien`, `avertit_quand_le_titre_publie_change`, `supprimer_suit_supprimable`, `affiche_le_refus_de_suppression`,
  `liste_signale_l_anglais_manquant`. Voir échouer.
- [ ] **Étape 2** : implémenter, tout vert, cocher, commit `feat(web): gère les textes officiels au panel`.

---

### Tâche 5 : textes légaux, liste et brouillon

**Fichiers :**
- Créer : `textes-legaux/{page.tsx,[cle]/page.tsx,[cle]/FicheVersion.tsx,[cle]/ArticlesLegaux.tsx,_brouillon.ts,_textes.ts,textes-legaux.scss}`
- Test : `.test.ts(x)` voisins

**Interfaces :**
- Consomme : `Editor`, `BlocEditeur`, `depuisEnregistrement`, `versEnregistrement` (lot 11), `RecordForm`, tâche 1.
- Produit (pur) : `versSaisie(version): Saisie` et `versEnvoi(saisie): VersionLegaleAdmin`, où
  `Saisie.articles = { cle, titre_fr, titre_en, corps_fr: BlocEditeur[], corps_en: BlocEditeur[] }[]` ;
  corps lus par `depuisEnregistrement(corps, [])`, envoyés par `versEnregistrement` ;
  `cleDepuisTitre(titre, prises, borne): string` (minuscules, sans accents, tirets, jamais `contenu`).

Décisions :
- Liste : les quatre documents, version publiée et sa date, « brouillon en cours », anglais manquant. Ni création ni
  suppression de document.
- Sans brouillon (`existe: false`) : la fiche montre la copie proposée par l'API (numéro suivant, 1.0 au moins) et dit
  « Pas encore de brouillon » ; rien n'est écrit avant « Enregistrer », actif après une modification.
- Fiche : numéro, date, case « provisoire », introduction FR et EN (texte simple), articles (ajout, retrait, ordre), titre
  et corps côte à côte. `Editor` avec `permis={['paragraphe', 'liste']}`, sans `choisirImage`, `key` = version.
- Clé : verrouillée si publiée ; sinon calculée du titre français et modifiable.
- Anglais tout vide → `articles_en: []`. Commencé mais incomplet : la liste des manques est affichée en haut ;
  l'enregistrement est tenté et le refus de l'API affiché.
- Numéro 0.x : refus 422 de l'API, affiché près du champ. « Supprimer le brouillon » (si `supprimable`) avec confirmation. « Comparer et publier » désactivé tant qu'il reste des modifications.

- [ ] **Étape 1** : tests `aller_retour_saisie_envoi_sans_perte`, `anglais_vide_donne_une_liste_vide`,
  `anglais_partiel_liste_les_manques`, `cle_publiee_non_modifiable`, `cle_unique_et_jamais_contenu`,
  `editeur_reduit_aux_paragraphes_et_listes`, `ouvrir_sans_brouillon_n_ecrit_rien`, `affiche_le_refus_d_un_numero_0_x`,
  `supprimer_suit_supprimable`,
  `comparer_desactive_si_modifications`. Voir échouer.
- [ ] **Étape 2** : implémenter, tout vert, cocher, commit `feat(web): rédige une version d'un texte légal au panel`.

---

### Tâche 6 : comparaison et publication

**Fichiers :**
- Créer : `composants/admin/Comparaison/{Comparaison.tsx,comparer.ts,comparaison.scss}` et ses tests, sa démonstration,
  sa fiche, son e2e ; `textes-legaux/[cle]/publication/{page.tsx,Publication.tsx}` et tests

**Interfaces :**
- `comparer(avant: VersionLegaleAdmin | null, apres: VersionLegaleAdmin, langue): Ecart[]`, avec
  `Ecart = { cle, titre, etat: 'ajoute' | 'retire' | 'modifie' | 'deplace' | 'inchange', unites: { sorte: 'ajoutee' | 'retiree' | 'gardee', segments }[] }`.
  Articles rapprochés par `cle` ; unité = un paragraphe ou un élément de liste (plus longue sous-suite commune) ; gras,
  lien et liste numérotée ou non comptent dans l'égalité. L'introduction est un premier écart.
- `Comparaison({ ecarts, langue })` : `<ins>`/`<del>` avec « Ajouté » / « Retiré » écrits (jamais la couleur seule),
  articles inchangés repliés.

Page : « Version publiée n (date) → brouillon m (date) », changement de « provisoire », onglets FR et EN (« Pas de version
anglaise » le cas échéant), puis « Publier la version m ». `ConfirmDialog` obligatoire, dont la conséquence suit `effet` :
- toujours : « Une version publiée ne se modifie ni ne se retire. Elle remplace l'actuelle sur le site. » ;
- `acceptation` (CGU) : « **Toutes les personnes ayant un compte devront accepter de nouveau les conditions à leur prochaine
  connexion**, même pour une correction mineure. » ;
- `annonce` (confidentialité) : « Chaque compte verra une annonce de ce changement. Aucune acceptation n'est demandée. » ;
- `aucun` : « Aucune action n'est demandée aux comptes. » ;
- sans anglais : « Les pages en anglais afficheront le texte français. », précédé, si la version publiée en a un, de
  « La traduction anglaise actuelle disparaîtra du site. » ;
- « provisoire » décochée : « La mention “provisoire” disparaîtra : le texte doit avoir été relu. » ;
- une case « J'ai relu la comparaison », non cochée, qui active le bouton.

409 : rien n'est publié, la comparaison est rechargée avec l'auteur et l'heure. 422 (numéro) : message et lien vers le brouillon.

- [ ] **Étape 1** : tests `comparer` (ajout, retrait, modification, déplacement, lien changé, liste numérotée, sans version
  publiée) ; `consequence_selon_effet` (paramétré sur les trois) ; `avertit_de_la_perte_de_l_anglais` ;
  `publier_exige_la_case` ; `annuler_ne_publie_rien` ; `publie_avec_la_version_affichee` ;
  `un_double_clic_envoie_une_requete` ; `un_409_recharge_sans_publier` ; sans brouillon → 404. Voir échouer.
- [ ] **Étape 2** : implémenter, tout vert, `make e2e ARGS="tests/demo/c-admin-comparaison.spec.ts"`, cocher, commit
  `feat(web): compare puis publie un texte légal au panel`.

---

### Tâche 7 : bout en bout et contrôle visuel

**Fichiers :** `apps/web/e2e/tests/admin/{pages,textes-legaux}.spec.ts` ; connexion par `e2e/outils/admin*.ts` (lot 10,
lecture seule)

- Écritures dans le seul projet `1440` (`test.skip` ailleurs), en série, avec des objets propres au test, supprimés à la
  fin ; lecture, axe et zones tactiles aux cinq largeurs.
- `pages` : ajouter une question **non publiée** propre au test la retrouver, puis la supprimer.
  Texte officiel : brouillon, faux PDF refusé, fichier remplacé, suppression. Rien de public : les autres tests comptent.
- `textes-legaux` : sur un document sans brouillon, modifier un paragraphe de la copie proposée (collage avec intertitre et
  `script` : nettoyé), enregistrer, voir « Ajouté » et « Retiré », ouvrir la confirmation des CGU ou du document,
  **annuler**, supprimer le brouillon. **Ne jamais publier** : irréversible, et `legal.spec.ts` fige les versions.
- Un rédacteur ouvre `/admin/textes-legaux` : refusé ; sans session : 404.

- [ ] **Étape 1** : écrire les tests, les voir échouer (avant correction d'un défaut).
- [ ] **Étape 2** : `make e2e-fixtures`, `make e2e ARGS="tests/admin/pages.spec.ts"` puis `…/textes-legaux.spec.ts`.
- [ ] **Étape 3** : contrôle visuel de chaque écran à 375, 768, 1024, 1440 et 1920 px (champs FR/EN empilés sous 768 px,
  tableaux en cartes, confirmation en feuille), parcours au clavier ; cocher ; commit
  `test(web): parcourt les pages et les textes du panel`.

---

### Tâche 8 : vérification du lot

**Fichiers :** aucun nouveau (corrections seulement).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src/api/admin apps/web/src/app/(admin)/admin/pages apps/web/src/app/(admin)/admin/textes-legaux apps/web/src/composants/admin/Comparaison"`.
- [ ] `make coverage-diff BASE=feature/administration` : 100 % du code modifié.
- [ ] `make check-generated` ; `migrations-check` : sans objet.
- [ ] e2e du lot avec le jeton e2e du superviseur ; `make poids` : pages publiques inchangées.
- [ ] Périmètre : `make devteam-perimetre LOT=13-ecrans-pages PLAN=docs/superpowers/plans/administration/13-ecrans-pages.md BASE=origin/feature/administration` ;
  attendu : « Périmètre OK ».
- [ ] Rapport final (`Statut: DONE|PARTIAL|BLOCKED`, commits, commandes), qui signale au lot 18 que la publication réelle
  n'est prouvée que par les tests unitaires et d'API.
