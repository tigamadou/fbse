# Lot 13 — Tableau de bord et journal — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : sur `/admin`, le tableau de bord selon les droits ; sur `/admin/journal`, le journal filtrable et son export.

**Architecture** : pages serveur sur les composants des lots 6a, 7 et 12 ; lectures (`lireAdmin`) et export navigateur
dans `src/api/admin/pilotage*.ts`. **Aucune règle de droit dans le web** : un bloc servi `null` n'est pas rendu, le journal
montre ce que l'API sert. La recherche n'est pas montée ici : `CommandSearch` va dans l'habillage (lot 11).

**Stack** : Next.js, React, TypeScript, SCSS, Vitest, Playwright ; aucune dépendance nouvelle.

**Spec** : `docs/superpowers/specs/2026-12-28-6b-administration-competitions-base.md` (§ 8 secret, 9, 16 « Mission 6c » ;
elle fait autorité) ; 6a § 6, 10. Maquette : `design/source/Admin Tableau de bord.dc.html`,
`design/screens/A-admin/Admin Tableau de bord.jpg` (écran A1). Plan de la mission `administration-base`, lot
`13-ecrans-tableau-journal` (né de la scission du lot 9).

**Critères du § 13** (écrans) : signalement invisible hors commission (tableau de bord, journal, export) ; conforme à la
capture à 1440 px, graphiques accessibles ; 375 à 1920 px, clavier, WCAG 2.1 AA ; poids public inchangé ; 100 % du code
modifié couvert.

## Exécution

- **Mission** : `administration-base` · **Issue** : à compléter au lancement
- **Branche** : `feature/administration-base-13-ecrans-tableau-journal` · **Base** : `feature/administration-base` ·
  **Profil** : complet
- **Dépendances** (à fusionner avant) : `3-demonstration`, `6-api-pilotage`, `7-composants-pilotage`, `12-composants-chiffres`.
- `make` dans le worktree du lot. Les lots 8 et 9 peuvent tourner en même temps : ne rien lire, écrire ni **importer** de
  leurs fichiers.
- Un commit par tâche sur la branche du lot (exécution automatisée, sinon sur demande) : une ligne, Conventional Commits en
  français, sans numéro d'issue, sans trailer, **jamais de co-auteur IA**. Ni `--force`, ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Lectures et export · `feature/administration-base-13-ecrans-tableau-journal`
- [ ] **Tâche 2** Tableau de bord : chiffres, courbe, compétitions, jeux, activité
- [ ] **Tâche 3** Tableau de bord : « À traiter » et accueil sans bloc
- [ ] **Tâche 4** Journal et export
- [ ] **Tâche 5** Bout en bout et contrôle visuel
- [ ] **Tâche 6** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher **seulement après tests verts** ; à l'interruption, noter l'étape,
les fichiers et la suite sous « Reprise ».

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Secret des signalements : hors de la commission, ni liste, ni nombre, ni filtre, ni recherche, ni journal, ni e-mail en échec n'en trahit l'existence ; 404 identique à celui d'une clé inconnue. Aucun numéro qui se suit n'est rendu : `Demande.cle` est un UUID, et les identifiants du journal ne sont pas servis.
- Journal d'un signalement : toujours `reserve=True` ; `ecriture.enregistrer` (6a) n'est jamais employé sur un signalement. L'export du journal ne contient jamais d'entrée réservée, même pour un membre de la commission.
- Une seule route de comptes : `GET /admin/demandes/resume` → `{ ouvertes, urgentes, types: { [type]: { ouvertes, urgentes } } }`, limitée à ce que la session voit. Pas de `…/compteurs`.
- Données des tests qui écrivent : `essais.py` (lot 3), chargés par `make e2e-fixtures` seul ; membre de la commission `essai-commission-<largeur>`. Aucun test ne fige un nombre public.
- `ECRANS_LIVRES`, `acces-chemins`, `ecrans.json`, liens et pastilles du menu : lot 11 seul. Les e2e vont aux écrans par leur adresse.
- `CommandSearch` est monté par le lot 11, pas dans la page.

## Fichiers du lot (exclusifs)

- `apps/web/src/app/(admin)/admin/page*` (page de la 6a reprise ; fichiers voisins nommés `page-*`)
- `apps/web/src/app/(admin)/admin/journal/**` [nouveau]
- `apps/web/src/api/admin/pilotage*.ts` [nouveau]
- `apps/web/e2e/tests/admin/tableau-de-bord.spec.ts` [nouveau]
- `apps/web/e2e/tests/admin/journal.spec.ts` [nouveau]
- `apps/web/e2e/tests/admin/acces.spec.ts` (6a : seulement ce que la nouvelle page `/admin` casse)
- `docs/superpowers/plans/administration-base/13-ecrans-tableau-journal.md` (ce plan : Avancement)

Règle commune des nouveaux composants : ce lot n'en crée **aucun** sous `src/composants/`. Un composant des lots 7 ou 12
insuffisant : s'arrêter, signaler.

## Fichiers en lecture seule

Tout le reste, dont `apps/api/**`, `schema.d.ts`, `src/composants/**`, `src/i18n/**`, `src/styles/**`, `proxy*.ts`,
`src/api/admin/{client,types,acces,demandes}*.ts`, `(admin)/admin/{layout*,textes.ts,admin.scss,a-traiter,_menu,_session}`,
`e2e/outils/**`.

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## Contraintes globales

- Test d'abord, vu en échec. Aucun mock de la base, de l'ORM ni de `fetch` (fausse API `node:http`) ; fabriques. Ne pas
  plier le code à un mauvais test : le signaler. 100 % du code modifié. Ni `retry` ni attente fixe. Tout par `make` ;
  jamais `test-cible` et `coverage-diff` en même temps.
- Panel en français seul : textes dans `page-textes.ts` et `journal/textes.ts`, ou `admin-pilotage.fr` (lot 12) pour ses
  composants. Aucun texte dans le JSX.
- Composants serveur par défaut ; tokens existants ; BEM `p-tableau-de-bord`, `p-journal` ; 375 px puis `mq(md)` ; cibles
  ≥ 44 px ; vert et rouge aux statuts seuls, avec un mot.
- Liens en `<a>`, jamais `Link` ni `router.push`.
- **Aucun lien vers un écran non livré** : tout lien passe par `ECRANS_LIVRES` (lu, jamais modifié). `/admin/journal` est
  allumé par le lot 11 ; les e2e y vont par son adresse.
- Aucune mesure de visite. E2e : aucun nombre figé sur une donnée que d'autres tests changent.

## Points de revue

1. **Signalement hors commission** : aucun mot, ligne, option de filtre, compteur ni groupe ; la page ne devine rien
   (aucun total recalculé, aucune place réservée).
2. Bloc ou chiffre `null` ≠ zéro : rien n'est affiché ; aucun pourcentage sans comparaison.
3. **Journal long** : filtres et page dans l'adresse, rien chargé en entier ; dates à l'heure du Bénin, bornes comprises.
4. **Export** : `POST` avec CSRF, fichier jamais ouvert dans la page, adresse `blob:` révoquée ; trop de lignes dit.
5. **Valeurs du journal** : texte seul, jamais de HTML interprété ; valeurs longues et JSON imbriqué à 375 px.
6. **Mineurs** : seul ce que l'API sert ; rien dans les adresses ni la console.
7. « À traiter » : plusieurs lectures ; l'échec d'une seule ne vide pas le tableau de bord.

Toute UI : test e2e **et** contrôle visuel à 375, 768, 1024, 1440 et 1920 px.

Chemins ci-dessous sous `apps/web/src/` ; `admin/` = `app/(admin)/admin/`.

---

### Tâche 1 : lectures et export

**Fichiers :** créer `api/admin/{pilotage,pilotage-types,pilotage-a-traiter,pilotage-export}.ts` ; tests à côté.

**Interfaces :**
- Consomme : `lireAdmin`, types de `schema.d.ts` (sans `as`).
- Produit, serveur : `lireTableau(periode)`, `listerJournal(filtres)`, `resumerDemandes()` →
  `{ total, groupes: { cle, nombre, urgent }[] } | null`.
- Produit, navigateur : `exporterJournal(filtres): Promise<'ok' | 'trop-de-lignes' | Echec>`.
- `resumerDemandes` : un seul `GET demandes/resume` (`nombre` = `ouvertes`, `urgent` = `urgentes` non nul). Type à zéro omis ; `signalement` →
  `cle` `reserve`. Interdit ou panne : `null`.
- `exporterJournal` : `appeler` attend du JSON, donc `fetch` propre : `POST journal/export`, `X-CSRFToken` relu au cookie,
  `no-store` ; réponse en `Blob`, lien temporaire `download`, `revokeObjectURL` aussitôt.

- [ ] Tests : « période inconnue → 30j », « les filtres vides ne partent pas », « un groupe par type servi, aucun autre »,
  « signalement devient reserve », « une lecture en panne : null », « export : CSRF, filtres en corps, adresse révoquée »,
  `test.each` des statuts (403, 422 `trop_de_lignes`, réseau).
- [ ] Implémenter ; commit `feat(admin): lit le tableau de bord et le journal`.

### Tâche 2 : tableau de bord, blocs

**Fichiers :** modifier `admin/page.tsx` et son test ; créer `admin/{page-chiffres.ts,page-competitions.tsx,
page-textes.ts,page.scss}` et `page-*.test.ts(x)`.

**Interfaces :** consomme `lireTableau`, `KpiTiles`, `PeriodSwitch`, `AreaChart`, `BarList`, `ActivityFeed` (lot 12),
`ECRANS_LIVRES`, `lireAccesPage`, `StatusTag`. Produit les conversions pures de `page-chiffres.ts` vers `Chiffre`, `Point`,
`Activite`.

- Maquette à 1440 px : date du jour (heure du Bénin), titre, `PeriodSwitch` (`?periode=`), « + Créer un tournoi » (droit
  `tournois` et écran livré) ; cinq chiffres ; courbe 2/3 et « À traiter » 1/3 ; compétitions 2/3 et joueurs par jeu 1/3 ;
  activité. Au téléphone : « À traiter » **en premier**, puis le reste en une colonne.
- Chiffres : joueurs et teams, évolution = `ajoutes` (nombre) ; inscriptions et matchs, `pourcentage` ; `null` : aucune ;
  tournois : précision « en cours ou ouverts ». Chiffre `null` : pas de tuile.
- Courbe : libellé par `pas` (jour, semaine, mois). Activité : phrase par code d'`action` (inconnu : « a modifié »),
  `objet_libelle`, `lien: null`.
- Compétitions : tableau sémantique de la page (cartes sous `md`) : nom, lieu, dates, statut en toutes lettres,
  « inscrits / places » ; `AdminList` porterait un titre de page et une pagination en trop. Liens si l'écran est livré.
- Chaque bloc n'existe que si la réponse le porte ; la grille se referme sans trou.
- [ ] Tests : `test.each` des quatre réponses par rôle (« ne rend que ses blocs »), « bloc null : aucun zéro », « pas de
  comparaison : pas de % », `test.each` des conversions, « un seul h1 », « aucun lien mort avec ECRANS_LIVRES réduit »,
  « aucun champ de recherche dans la page ».
- [ ] Implémenter ; commit `feat(admin): montre le tableau de bord selon les droits`.

### Tâche 3 : « À traiter » et accueil sans bloc

**Fichiers :** créer `admin/{page-a-traiter.tsx,page-accueil.tsx}` et tests ; modifier `page.tsx`, `page-textes.ts`.

**Interfaces :** consomme `resumerDemandes`, `TaskSummary` (lot 7).

- `TaskSummary` : libellé par code de type **servi**, `lien` = `/admin/a-traiter?type=<cle>`, « Urgent » en mot. Rendu
  seulement si `/admin/a-traiter` est livré et le résumé non `null` ; total = celui de l'API.
- Ni bloc ni demande (rédacteur) : l'accueil de la 6a (rôle, liens vers les écrans livrés et permis).
- [ ] Tests : « sans signalement servi, le mot n'apparaît nulle part », « écran non livré : pas d'encadré », « panne du
  résumé : les autres blocs restent », « sans bloc, les liens de la 6a ».
- [ ] Implémenter ; commit `feat(admin): montre ce qui est à traiter sur le tableau de bord`.

### Tâche 4 : journal et export

**Fichiers :** `admin/journal/{page.tsx,Differences.tsx,Periode.tsx,Export.tsx,textes.ts,journal.scss}` et tests.

**Interfaces :** consomme `listerJournal`, `AdminList` (`recherche={false}`), `exporterJournal`, `lireAccesPage`.

- `metadata.title` constant « Journal d'activité ». Colonnes : date et heure (Bénin), personne, action, type, objet
  (principale). Ordre servi, 50 par page. Aucune clé d'entrée servie : clé de ligne = rang.
- Filtres personne et type : options servies (libellé par code). Du et au : deux champs date dans un formulaire `get` qui
  conserve les autres critères. Objet : lien « Historique de cet objet » (`?type=&objet=`), puisque `objet` exige `type` ;
  puce « Retirer ».
- « Avant / après » : `<details>` par ligne, tableau champ, avant, après ; « modifié » tel que servi ; imbriqué à plat ;
  `tronque` : « Valeur coupée : voir l'export ».
- « Exporter en CSV » : super administrateur seul (l'API reste la garde), mêmes filtres ; `trop-de-lignes` : « Restreignez
  la période ».
- Interdit : message de rôle. Un membre de la commission sans droit `administrateurs` voit l'écran avec les lignes servies,
  sans mention d'un tri.
- [ ] Tests : « les filtres passent à l'API et survivent à la page suivante », « dates inversées : dit, aucun appel »,
  « une valeur masquée reste "modifié" », « export absent hors super administrateur », « trop de lignes dit », « HTML d'une
  valeur affiché en texte », « vide avec filtres : Effacer les filtres », « options = celles servies ».
- [ ] Implémenter ; commit `feat(admin): consulte et exporte le journal`.

### Tâche 5 : bout en bout et contrôle visuel

**Fichiers :** les trois specs e2e. Comptes et sessions par `e2e/outils/admin*.ts`.

- [ ] `tableau-de-bord` : périodes au clavier et JavaScript coupé ; un rôle restreint ; capture à 1440 px comparée à A1,
  écarts voulus listés au rapport (recherche dans l'habillage, « À traiter » et liens allumés au lot 11).
- [ ] `journal` : filtrer, paginer, déplier, exporter (super administrateur), bouton absent pour les autres ; super
  administrateur hors commission : aucune entrée de signalement à l'écran ni dans le CSV ; commission : entrées réservées.
- [ ] `acces.spec.ts` relancé ; corrigé seulement si la nouvelle page le casse.
- [ ] Deux écrans : `verifierAccessibilite`, `zonesTropPetites`, clavier, aucun débordement ; captures regardées à 375,
  768, 1024, 1440 et 1920 px.
- [ ] `make e2e-fixtures`, `make e2e ARGS="tests/admin/tableau-de-bord.spec.ts"`, puis `journal` et `acces` ; commit
  `test(admin): parcourt le tableau de bord et le journal`.

### Tâche 6 : vérification du lot

**Fichiers :** aucun nouveau (corrections dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src/api/admin apps/web/src/app/(admin)/admin apps/web/src/composants/admin"`
  (étanchéité comprise).
- [ ] `make coverage-diff BASE=feature/administration-base` : 100 % du code modifié.
- [ ] `make check-generated` ; `make migrations-check` : sans objet.
- [ ] `make e2e-fixtures`, `make e2e` (jeton e2e du superviseur), `make poids` : poids public inchangé.
- [ ] Périmètre : `make devteam-perimetre LOT=13-ecrans-tableau-journal PLAN=docs/superpowers/plans/administration-base/13-ecrans-tableau-journal.md BASE=origin/feature/administration-base` ;
  attendu « Périmètre OK ».
- [ ] Rapport : `Statut: DONE|PARTIAL|BLOCKED`, commits, commandes et résultats ; pour le lot 11 : adresses et droits par
  chemin (journal : `administrateurs` **ou** commission).

---

## À vérifier au lancement

Un écart de nom se suit ; une **capacité absente** arrête la tâche (signaler), sans la simuler. Routes sous `/api/v1/admin`.

- Lot 6 : `GET tableau-de-bord?periode=` → `{ periode, chiffres, courbe, competitions, jeux, activite }`, bloc ou chiffre
  interdit `null` ; `Chiffre { valeur, ajoutes, pourcentage }`.
- Lot 6 : `GET journal?personne=&type=&objet=&du=&au=&page=` → lignes `{ le, auteur, action, objet_type, objet_id,
  objet_libelle, avant, apres, tronque }` et `{ personnes, types }` ; `POST journal/export` (filtres en corps, 422
  `trop_de_lignes`).
- Lot 6 : commission sans `ADMINISTRATEURS` : entrées réservées seules ; **export sans aucune entrée réservée** (son plan
  les donne à un membre : à aligner sur l'arbitrage).
- Lot 4 : `GET demandes?type=` → `total`, `lignes[].urgente`, `filtres.types`.
- Lots 7 et 12 : `TaskSummary`, `KpiTiles`, `PeriodSwitch`, `AreaChart`, `BarList`, `ActivityFeed` aux signatures de leurs
  plans ; `admin-pilotage.fr` ; tolérance d'`ecrans.test.ts`.
- 6a : `lireAdmin`, `AdminList`, `StatusTag`, `lireAccesPage`, `ECRANS_LIVRES`, `connecterAuPanel`, comptes (super
  administrateur hors commission) ; lot 3 : journal daté, comptes `essai-commission-<largeur>`.

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Scission du lot 9 : « À traiter » y reste. Aucun import entre les deux lots.
- `CommandSearch` est monté dans l'habillage par le lot 11 ; la page `/admin` n'en monte pas.
- Journal : un membre de la commission sans droit `administrateurs` lit les seules entrées réservées ; un super
  administrateur hors commission ne les voit pas et ne sait pas qu'elles existent, export compris. L'export est au super
  administrateur, sans les entrées réservées.
- `type=reserve` dans toute adresse qui désigne les signalements.
