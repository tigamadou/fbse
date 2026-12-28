# Sauvegardes et contrôle d'ouverture dans l'onglet Maintenance — Plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche, tests d'abord.

**Objectif** : dans l'onglet Maintenance du panel, un super administrateur voit l'état des sauvegardes, en demande une,
lit ce qui bloque encore l'ouverture et coche les relectures du § 12. Un état ancien, absent ou illisible est dit en toutes lettres.

**Architecture** : routes du panel (`GET`, `POST /sauvegardes` ; `GET /ouverture` ; `POST`, `DELETE /ouverture/relectures`)
dans les sous-paquets `admin/` des apps des lots 3 et 4 ; trois cartes sur la page Maintenance de la 6a. **Le panel
n'exécute rien sur le serveur** : « Lancer » enregistre une demande en base, que le service du lot 3 vient lire. Ni
adresse ni téléchargement de sauvegarde. Aucun modèle, aucune migration.

**Stack** : DRF, Next.js.

**Spec** : `docs/superpowers/specs/2026-12-28-8-mise-en-production.md` (§ 6, § 10 ; § 16 « Organisation du travail » fait
autorité). Plan de la mission `mise-en-production`, lot `6-ecran-maintenance` sur 11.

Critères couverts : § 6, dernier point ; § 13 « contrôle du § 10 vert » (lecture au panel).

## Exécution

- **Mission** : `mise-en-production` · **Issue** : à compléter au lancement
- **Branche** : `feature/mise-en-production-6-ecran-maintenance` · **Base** : `feature/mise-en-production` ·
  **Profil** : complet
- **Dépendances** (à fusionner avant) : `3-sauvegardes`, `4-controle-ouverture`.
- Commandes `make` dans le worktree du lot. Un commit par tâche sur la branche du lot : une ligne, Conventional Commits en français, sans numéro d'issue ni
  trailer, **jamais de mention de co-auteur IA**. Ni `--force` ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** API : état des sauvegardes · `feature/mise-en-production-6-ecran-maintenance`
- [ ] **Tâche 2** API : demander une sauvegarde
- [ ] **Tâche 3** API : contrôle d'ouverture et relectures
- [ ] **Tâche 4** Carte « Sauvegardes »
- [ ] **Tâche 5** Bouton « Lancer une sauvegarde »
- [ ] **Tâche 6** Carte « Contrôle avant ouverture » et rappel à la levée
- [ ] **Tâche 7** Carte « Relectures »
- [ ] **Tâche 8** Parcours de bout en bout et contrôle visuel
- [ ] **Tâche 9** Vérification du lot

> Reprise : (vide)

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Contrat : `sauvegardes.lecture.etat() -> list[Sauvegarde]`, `Sauvegarde(date, taille, reussie, complete, essai_le, essai_reussi)` ; la santé se juge sur les lignes `complete`. Seuils importés : `ANCIENNE_APRES` (26 h), `ESSAI_ANCIEN_APRES` (35 jours), `DEMANDE_SANS_REPONSE_APRES` (15 minutes).
- `ouverture.controles.controler()` ne rend que ce qui manque ; `ouverture.relectures.{relectures, cocher, decocher}` ; une coche s'inscrit par `journal.inscrire`, dans la même transaction.
- La demande de sauvegarde : `services.demander(par)`, `lecture.demande_en_cours()`. Seul un super administrateur voit le rappel de levée.
- Les copies horaires ne doivent pas chasser les sauvegardes complètes de la liste affichée.

## Fichiers du lot (exclusifs)

- `apps/api/apps/sauvegardes/admin/**` [nouveau]
- `apps/api/apps/ouverture/admin/**` [nouveau]
- `apps/api/apps/sauvegardes/tests/droits_attendus.py` [nouveau] (ajout à la spec : matrice des droits de la 6a)
- `apps/api/apps/ouverture/tests/droits_attendus.py` [nouveau] (ajout à la spec : idem)
- `apps/web/src/app/(admin)/admin/parametres/**`
- `apps/web/src/api/admin/maintenance*.ts` [nouveau]
- `apps/web/e2e/tests/admin/maintenance.spec.ts` [nouveau]
- `apps/api/openapi.yaml` (généré : `make generate`)
- `apps/web/src/api/schema.d.ts` (généré : `make generate`)
- `docs/superpowers/plans/mise-en-production/6-ecran-maintenance.md` (ce plan : Avancement)

## Fichiers en lecture seule

Tout le reste, en particulier `apps/api/apps/{sauvegardes,ouverture}/**` hors les chemins ci-dessus,
`apps/api/apps/{administration,parametres,noyau}/**`, `apps/web/src/{composants,styles}/**`,
`apps/web/e2e/outils/**`, `compose*.yml`, `docker/**`, `Makefile`, `make/**`, `scripts/**`. Besoin d'y toucher →
**s'arrêter et le signaler dans l'issue**.

## Exceptions à demander au porteur

**Aucune** (ni compose, Dockerfile, `.env*`, workflow, volume, restauration ou `Makefile`). S'il en fallait une :
s'arrêter, l'issue passe `etat:bloque`.

## À vérifier au lancement

Nom différent : adapter. Capacité absente : arrêter et signaler.

- Lot 3 : `sauvegardes.lecture.etat() -> list[Sauvegarde]`, champs supposés `date: datetime` (avec fuseau),
  `taille: int | None` (octets), `reussie: bool`, `essai_le: datetime | None`, `essai_reussi: bool | None`.
- Lot 3 : une entrée couvre **base et fichiers** ; les copies horaires de la base seule sont exclues ou distinguables.
- Lot 3 (**absent du contrat**) : `sauvegardes.services.demander(par) -> Demande` (ligne en base, `demandee_le`, une seule
  en attente même à deux demandes simultanées, sinon `DemandeEnCours`) et `sauvegardes.lecture.demande_en_cours() ->
  Demande | None` ; le service de `compose.sauvegarde.yml` exécute la demande puis la clôt, en échec compris.
- Lot 3 : sauvegardes fictives dans `demo.py`.
- Plan du lot 4 (sous `apps.ouverture`) : `controles.controler() -> list[Point]` (`cle`, `bloquant`, `detail`), **les seuls
  problèmes**, liste vide = tout est vert, lecture seule ; `relectures.relectures() -> list[Attendue]` (`cle`,
  `libelle`, `faite`, `perimee`, `relu_par`, `ou`, `cochee_par`, `le: datetime | None`) ;
  `relectures.cocher(cle, par, *, relu_par, ou)` ; `relectures.decocher(cle, par)` ;
  `relectures.RelectureRefusee(ValueError).champs` ; modèle `Relecture` (`cle` unique). Ces services n'écrivent
  pas le journal.
- 6a : `VueAdmin` et montage des `admin/` sous `/api/v1/admin` ; `droits.role_de` ; `journal.inscrire` ; matrice
  `droits_attendus.py` (lot 18) ; `noyau.limites.prendre`.
- 6a, web : `lireAdmin`, `lireMoi`, `ConfirmDialog`, `StatusTag` ; page Maintenance, `actions.ts` et `textes.ts` du lot 15 ;
  `connecterAuPanel` et comptes d'essai du lot 10.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base, de l'ORM ni de `fetch` (fausse API `node:http`) ;
  fabriques. 100 % du code modifié. Ni `retry` ni attente fixe. Code de production jamais modifié pour un test.
  `make` seulement. `mypy` strict, `ruff` (`S`). Données en `.example`, aucun secret ni nom de stockage.
- Panel en **français seul**, textes dans `parametres/textes.ts`. Composants serveur sauf boutons et dialogues. Tokens,
  BEM (`p-parametres`), base à 375 px. Rien côté public ni dans `apps/web/poids/`.
- Tout commit qui change l'API lance `make generate` et complète `droits_attendus.py`.

## Points de revue

1. **Faux « tout va bien »** : panne, vide de sauvegardes, date ancienne ou échec ne s'affichent jamais « à jour » ni
   « prêt ».
2. **Fuite** : ni chemin, clé, bucket, adresse ou trace ; aucun téléchargement ; champs énumérés par le sérialiseur.
3. **Aucun accès au serveur** : ni `subprocess`, ni `call_command`, ni socket Docker ; rien du navigateur ne part vers la
   sauvegarde.
4. **Droit** : super administrateur seul, même si « paramètres » est coché pour un autre rôle. Aucune coche d'office ni
   en lot.
5. **Demandes répétées** : double clic, deux administrateurs, service arrêté.
6. **L'interrupteur de maintenance reste utilisable** si une lecture échoue ; `notFound()` n'est pas avalé
   (`unstable_rethrow`).
7. **Dates** : heure du Bénin (`Africa/Porto-Novo`), bornes exactes testées.

---

### Tâche 1 : API, état des sauvegardes

**Fichiers :**
- Créer : `sauvegardes/admin/{__init__,droits,urls,views,serializers}.py`, `sauvegardes/tests/droits_attendus.py`
- Modifier : fichiers générés
- Test : `sauvegardes/admin/tests/{__init__,test_api_etat}.py`

**Interfaces :**
- Consomme : `sauvegardes.lecture.{etat, demande_en_cours}`, `VueAdmin`, `droits.role_de`, `Permission.PARAMETRES`.
- Produit : `droits.VueSuperAdmin(VueAdmin)` (`permission = Permission.PARAMETRES` ; puis rôle `super-admin` exigé, sinon
  403), reprise par la tâche 3 ; `GET /api/v1/admin/sauvegardes` → 200 :

```ts
{ situation: 'a-jour' | 'ancienne' | 'echec' | 'aucune' | 'inconnue';
  derniere_reussie_le: string | null;
  essai: { situation: 'recent' | 'ancien' | 'echec' | 'aucun' | 'inconnu'; le: string | null };
  demande: { demandee_le: string; sans_reponse: boolean } | null;
  sauvegardes: { date: string; taille: number | null; reussie: boolean }[] }   // 30 au plus, plus récente d'abord
```

Règles, dans l'ordre, en constantes nommées (reprises du lot 3 s'il les publie) :

| Champ | Règle |
|---|---|
| `situation` | lecture en exception → `inconnue` ; liste vide → `aucune` ; la plus récente a échoué → `echec` ; réussie depuis plus de 26 h → `ancienne` ; sinon `a-jour` |
| `essai.situation` | exception → `inconnu` ; aucun → `aucun` ; le dernier a échoué → `echec` ; plus de 35 jours → `ancien` ; sinon `recent` |
| `demande.sans_reponse` | en attente depuis plus de 15 minutes |

Exception : journalisée sans recopier son message dans la réponse ; 200, liste vide, les deux situations inconnues.

- [ ] Tests : une situation par règle du tableau, bornes exactes (26 h, 35 jours, 15 minutes) ;
  `test_lecture_en_panne_rend_inconnue_sans_le_message` ; `test_trente_lignes_au_plus_dans_l_ordre` ;
  `test_cles_exactes_sans_chemin_ni_adresse` ; `test_super_admin_seul` (les quatre rôles, puis `moderateur` avec la case
  « paramètres » cochée : 403) ; `test_anonyme_404_et_no_store`.
- [ ] Code, `ATTENDU` avec `frozenset({"super-admin"})`, `make generate`, vert ; commit
  `feat(api): montre l'état des sauvegardes au super administrateur`.

### Tâche 2 : API, demander une sauvegarde

**Fichiers :** modifier `sauvegardes/admin/{views,serializers}.py`, `sauvegardes/tests/droits_attendus.py`, fichiers
générés · Test : `sauvegardes/admin/tests/test_api_demande.py`

**Interfaces :**
- Consomme : `sauvegardes.services.demander(par)`, `journal.inscrire`, `noyau.limites.prendre`.
- Produit : `POST /api/v1/admin/sauvegardes`, corps ignoré → 202 `{ demandee_le }` ; demande déjà en attente : 409
  `{ demandee_le }` ; plus de 4 par heure et par compte (famille `admin-sauvegarde`) : 429 sans corps.

Demande et entrée de journal (`sauvegarde-demandee`) dans la même transaction.

- [ ] Tests : `test_demande_enregistree_et_journalisee` ; `test_seconde_demande_409_sans_seconde_entree` ;
  `test_deux_demandes_simultanees_une_seule` ; `test_cinquieme_de_l_heure_429` ; `test_sans_csrf_403` ;
  `test_autre_role_403_rien_ecrit`.
- [ ] Code, `make generate`, vert ; commit `feat(api): demande une sauvegarde sans toucher au serveur`.

### Tâche 3 : API, contrôle d'ouverture et relectures

**Fichiers :** créer `ouverture/admin/{__init__,urls,views,serializers}.py`, `ouverture/tests/droits_attendus.py` ;
modifier les fichiers générés · Test : `ouverture/admin/tests/{__init__,test_api_controle,test_api_relectures}.py`

**Interfaces :** consomme les fonctions du lot 4, `VueSuperAdmin`, `journal.inscrire`. Produit :

- `GET /api/v1/admin/ouverture` → `{ situation: 'pret' | 'bloque' | 'inconnue'; controle_le: string;
  points: { cle, bloquant, detail }[]; relectures: Attendue[] | null }`. `bloque` dès un point bloquant, sinon `pret`
  (les non bloquants restent listés). `controler()` en exception → `inconnue`, `points` vide ; `relectures()` en
  exception → `null`. Les deux journalisées.
- `POST /api/v1/admin/ouverture/relectures { cle, relu_par, ou }` → 204 ; `DELETE … { cle }` → 204. `cle` dans le corps :
  aucune route à paramètre pour la matrice. `RelectureRefusee` ou clé inconnue : 422 `{ champs }`.

Coche et entrée de journal (`relecture-cochee`, `relecture-decochee`, avec « relu par » et « où » avant et après) dans
la même transaction, par `inscrire` : `ecriture.enregistrer` exige une ligne existante et `If-Match`, qu'une relecture
jamais cochée n'a pas.

- [ ] Tests : `test_base_neuve_est_bloquee` ; `test_liste_vide_est_pret` ; `test_controle_en_panne_jamais_pret` ;
  `test_super_admin_seul` (les trois méthodes) ; `test_cocher_journalise_relu_par_et_ou` ; `test_decocher_journalise` ;
  `test_refus_ou_journal_en_echec_rien_ecrit` ; `test_sans_csrf_403`.
- [ ] Code, `ATTENDU`, `make generate`, vert ; `make test-cible T="apps/api/apps"` ; commit
  `feat(api): montre le contrôle d'ouverture et trace les relectures`.

### Tâche 4 : carte « Sauvegardes »

**Fichiers :** créer `api/admin/maintenance.ts`, `parametres/_composants/Sauvegardes.tsx` ; modifier
`parametres/maintenance/page.tsx`, `textes.ts`, `parametres.scss` · Test : `maintenance.test.ts`,
`Sauvegardes.test.tsx`, `maintenance/page.test.tsx`

**Interfaces :**
- Consomme : `lireAdmin`, `lireMoi`, types tirés de `schema.d.ts`, `StatusTag`.
- Produit : `lireSauvegardes(): Promise<EtatSauvegardes>` et `lireControle(): Promise<ControleOuverture>` (serveur
  seulement) : 403, panne ou corps illisible → situation `inconnue` ; `notFound()` propagé.
  `Sauvegardes({ etat, action }: { etat: EtatSauvegardes; action?: ReactNode })`, composant serveur.

La carte vient après l'accès pilote, avant « Vider le cache ». Lue et rendue **seulement** si `Moi.role` vaut
`super-admin`. Phrase de tête, le sens porté par les mots, l'étiquette `StatusTag` en appui :

| Situation | Phrase |
|---|---|
| `a-jour` | « Dernière sauvegarde réussie le <date>. » |
| `ancienne` | « Attention : aucune sauvegarde réussie depuis le <date>. » |
| `echec` | « La dernière sauvegarde a échoué. Dernière réussite : <date ou « aucune »>. » |
| `aucune` | « Aucune sauvegarde n'a encore été faite. » |
| `inconnue` | « État des sauvegardes inconnu : impossible de le lire. Ne comptez pas sur une sauvegarde récente. » |

Essai de restauration sur sa ligne (les cinq situations). Texte fixe : rythme et durée de
garde du § 6, « aucun téléchargement depuis le panel ». Tableau : Date, Taille (Ko, Mo, Go ; « inconnue » si nulle), Résultat
(« Réussie » / « Échouée ») ; `<caption>`, défilement horizontal au clavier sous 768 px. **Ni colonne ni lien
« Télécharger »**. Demande en attente : « Sauvegarde demandée le <date>, en attente. » ;
`sans_reponse` : « La demande n'a pas été prise en charge : le service de sauvegarde ne répond pas. Prévenez la personne
chargée du serveur. »

- [ ] Tests : une phrase par situation et par essai ; « inconnue : ni “réussie” ni tableau » ; « heure du Bénin » ;
  « aucun téléchargement » ; « champ `adresse` servi à tort : absent du HTML » ; « autre rôle : carte absente, route non
  appelée » ; « API en panne : interrupteur de maintenance présent » ; adapter un test de la 6a qui exigeait l'absence.
- [ ] Code, vert ; commit `feat(web): montre les sauvegardes dans l'onglet Maintenance`.

### Tâche 5 : bouton « Lancer une sauvegarde »

**Fichiers :** créer `parametres/_composants/LancerSauvegarde.tsx` ; modifier `parametres/actions.ts`, `textes.ts`,
`maintenance/page.tsx` · Test : `LancerSauvegarde.test.tsx`, `actions.test.ts`

**Interfaces :**
- Produit : `lancerSauvegarde(): Promise<'demandee' | 'deja' | 'limite' | 'refuse' | 'panne'>` (action serveur, même
  voie d'écriture que « Vider le cache » ; revalide la page) ; `LancerSauvegarde({ enAttente: boolean })`, passé en
  `action` à la carte.

`ConfirmDialog` : « La sauvegarde sera faite par le serveur dans les minutes qui suivent. Le site reste en ligne. »
Issues dans une zone `role="status"` : « Sauvegarde demandée. Rechargez la page pour suivre son résultat. » ; « Une
sauvegarde est déjà demandée. » ; « Trop de demandes : réessayez dans une heure. » ; droit refusé ; panne. Jamais « faite ». `enAttente` : bouton inactif avec la raison écrite ; lien
« Actualiser l'état ».

- [ ] Tests : « rien avant confirmation, ni à l'annulation » ; « double clic : une demande » ; « cinq issues, cinq
  phrases » ; « bouton inactif en attente ».
- [ ] Code, vert ; commit `feat(web): lance une sauvegarde depuis le panel`.

### Tâche 6 : carte « Contrôle avant ouverture » et rappel à la levée

**Fichiers :** créer `parametres/_composants/ControleOuverture.tsx` ; modifier `maintenance/page.tsx`,
`_composants/Maintenance.tsx`, `textes.ts`, `parametres.scss` · Test : `ControleOuverture.test.tsx`,
`Maintenance.test.tsx`, `page.test.tsx`

**Interfaces :** consomme `lireControle()` ; produit `ControleOuverture({ controle })`, composant serveur, et la prop
`bloquants?: number | 'inconnu'` de `Maintenance` (super administrateur).

Carte en tête, sous l'état du site : « <n> point(s) bloquent l'ouverture. » / « Aucun point bloquant au <date>. » /
« Contrôle impossible : ne pas ouvrir le site avant de l'avoir réussi. » Listes « À corriger avant d'ouvrir » puis
« À surveiller », un `detail` par élément, en texte, `cle` non affichée. « Vérifié le <date> », lien
« Revérifier ».

**Rappel, sans interdire** : site en maintenance et `bloquants` non nul, une phrase près du bouton (« <n> point(s)
bloquent encore l'ouverture. » ou « Contrôle impossible. ») et la même dans le dialogue de levée de la 6a, avec « Vous
pouvez tout de même lever la maintenance. ». Une seule confirmation, sans mot à saisir ; aucun point bloquant :
dialogue inchangé.

- [ ] Tests : les trois situations ; « `<script>` échappé » ; « autre rôle : absente, non appelée » ; « bloquants : rappel
  près du bouton et au dialogue, levée possible » ; « Annuler : aucun `PUT` » ; « sans bloquant : rien d'ajouté » ;
  « lectures en panne : maintenance, accès pilote et cache présents ».
- [ ] Code, vert ; commit `feat(web): liste ce qui bloque l'ouverture et le rappelle avant de rouvrir`.

### Tâche 7 : carte « Relectures »

**Fichiers :** créer `parametres/_composants/Relectures.tsx` ; modifier `actions.ts`, `maintenance/page.tsx`,
`textes.ts`, `parametres.scss` · Test : `Relectures.test.tsx`, `actions.test.ts`

**Interfaces :** consomme `relectures` de `lireControle()` ; produit `cocherRelecture(cle, reluPar, ou)` et
`decocherRelecture(cle)` (actions serveur → `'faite' | 'refuse' | 'panne' | { champs }`, page revalidée) ;
`Relectures({ relectures })`.

Sous le contrôle, super administrateur seul. Par ligne : `libelle`, état en mots (« Faite » : relu par, où, cochée par,
date ; « À refaire : un texte a été publié depuis » ; « Non faite »). « Cocher » (ou « Refaire ») ouvre un
`ConfirmDialog` : « Relu par » (120) et « Où trouver la preuve » (300), obligatoires, une ligne, et « Ne cochez que ce
qui a réellement été relu. » « Décocher » est confirmé. `null` : « Relectures illisibles. », aucun bouton.

- [ ] Tests : les quatre états ; « champ vide : pas d'envoi » ; « rien avant confirmation » ; « 422 près du champ,
  saisie gardée » ; « panne : jamais “Faite” » ; « décocher confirmé ».
- [ ] Code, vert ; commit `feat(web): coche les relectures avant l'ouverture`.

### Tâche 8 : parcours de bout en bout et contrôle visuel

**Fichiers :** créer `apps/web/e2e/tests/admin/maintenance.spec.ts`

Pile partagée : **aucun test ne confirme une demande ni une coche, ne change la maintenance, ni ne suppose une situation
précise**. Chaîne complète : lot 10.

- [ ] Tests : « super administrateur : les trois cartes » ; « base de démonstration : au moins un point bloquant, site en
  200 » ; « dialogues de sauvegarde et de relecture ouverts au clavier puis annulés, aucune écriture » ; « aucun
  téléchargement » ; « rédacteur : refus ; sans session : 404 » ; `verifierAccessibilite`, aucun débordement.
- [ ] Contrôle visuel à 375, 768, 1024, 1440 et 1920 px : page, dialogues, tableau rempli (`demo.py` du lot 3), longs
  détails ; écarts voulus à la maquette : ni « Télécharger », ni colonne « Type », ni « Zone sensible ».
- [ ] `make e2e ARGS="tests/admin/maintenance.spec.ts tests/admin/parametres.spec.ts"` vert ; commit
  `test(e2e): parcourt les sauvegardes et le contrôle d'ouverture`.

---

### Tâche 9 : vérification du lot

**Fichiers :** aucun.

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/api/apps apps/web/src/api/admin apps/web/src/app/(admin)/admin/parametres"`.
- [ ] `make coverage-diff BASE=feature/mise-en-production` : 100 % du code modifié.
- [ ] `make generate` puis `make check-generated` ; `make migrations-check` (aucune migration).
- [ ] `make e2e-fixtures`, `make e2e` (jeton e2e) ; `make poids`, plafonds inchangés.
- [ ] `git grep -nE "subprocess|call_command" -- "apps/api/apps/*/admin"` : rien dans les apps du lot.
- [ ] Périmètre : `make devteam-perimetre LOT=6-ecran-maintenance PLAN=docs/superpowers/plans/mise-en-production/6-ecran-maintenance.md BASE=origin/feature/mise-en-production` ;
  attendu : « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, commits, commandes, résultats, points à signaler.
