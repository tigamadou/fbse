# Lot 9 — Écrans « À traiter » — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : la file « À traiter » et ses demandes, utilisables au téléphone, sans que rien ne trahisse un signalement.

**Architecture** : pages serveur sur les composants des lots 6a et 7 ; lectures serveur (`lireAdmin`) et écritures
navigateur (`appeler`) dans `src/api/admin/demandes*.ts`. **Aucune règle de droit dans le web** : l'API sert les types,
les filtres et les actions permises ; ce qui n'est pas servi n'est pas rendu.

**Stack** : Next.js, React, TypeScript, SCSS, Vitest, Playwright ; aucune dépendance nouvelle.

**Spec** : `docs/superpowers/specs/2026-12-28-6b-administration-competitions-base.md` (§ 7 lien, 8, 16 « Mission 6c » ;
elle fait autorité) ; 6a § 6, 7 ; 5a (réclamations). Plan de la mission `administration-base`, lot `9-ecrans-pilotage`
(tableau de bord et journal : lot `13-ecrans-tableau-journal`).

**Critères du § 13** (écrans) : signalement invisible hors commission ; réclamation acceptée, refusée, concurrente, fusion
bloquée ; 375 à 1920 px, clavier, WCAG 2.1 AA ; poids public inchangé ; 100 % du code modifié couvert.

## Exécution

- **Mission** : `administration-base` · **Issue** : à compléter au lancement
- **Branche** : `feature/administration-base-9-ecrans-pilotage` · **Base** : `feature/administration-base` · **Profil** : complet
- **Dépendances** (à fusionner avant) : `3-demonstration`, `4-api-demandes`, `7-composants-pilotage`, `16-api-structures`.
- `make` dans le worktree du lot. Les lots 8 et 13 peuvent tourner en même temps : ne rien lire, écrire ni **importer** de
  leurs fichiers.
- Un commit par tâche sur la branche du lot (exécution automatisée, sinon sur demande) : une ligne, Conventional Commits en
  français, sans numéro d'issue, sans trailer, **jamais de co-auteur IA**. Ni `--force`, ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Lectures et écritures des demandes · `feature/administration-base-9-ecrans-pilotage`
- [ ] **Tâche 2** File « À traiter »
- [ ] **Tâche 3** Demande : prise en charge, notes, signalement, message
- [ ] **Tâche 4** Réclamation, lien, affiliation et référencement, tâche en échec
- [ ] **Tâche 5** Bout en bout et contrôle visuel
- [ ] **Tâche 6** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher **seulement après tests verts** ; à l'interruption, noter l'étape,
les fichiers et la suite sous « Reprise ».

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Attend aussi le lot 16 (ouverture et contrôle d'un lien).
- Secret des signalements : hors de la commission, ni liste, ni nombre, ni filtre, ni recherche, ni journal, ni e-mail en échec n'en trahit l'existence ; 404 identique à celui d'une clé inconnue. Aucun numéro qui se suit n'est rendu : `Demande.cle` est un UUID, et les identifiants du journal ne sont pas servis.
- Une seule route de comptes : `GET /admin/demandes/resume` → `{ ouvertes, urgentes, types: { [type]: { ouvertes, urgentes } } }`, limitée à ce que la session voit. Pas de `…/compteurs`.
- Preuve : octets servis par la route de l'API sous session, droit relu et consultation journalisée à chaque lecture, `no-store`, type exact, 404 si effacée. Ni adresse signée, ni adresse du stockage.
- Un lien de communauté se désigne par (communauté, `service`).
- Données des tests qui écrivent : `essais.py` (lot 3), chargés par `make e2e-fixtures` seul ; membre de la commission `essai-commission-<largeur>`. Aucun test ne fige un nombre public.
- `ECRANS_LIVRES`, `acces-chemins`, `ecrans.json`, liens et pastilles du menu : lot 11 seul. Les e2e vont aux écrans par leur adresse.
- Les réclamations se décident par la référence de la réclamation, pas par la clé de la demande.

## Fichiers du lot (exclusifs)

- `apps/web/src/app/(admin)/admin/a-traiter/**` [nouveau]
- `apps/web/src/api/admin/demandes*.ts` [nouveau]
- `apps/web/e2e/tests/admin/a-traiter.spec.ts` [nouveau]
- `docs/superpowers/plans/administration-base/9-ecrans-pilotage.md` (ce plan : Avancement)

Règle commune des nouveaux composants : ce lot n'en crée **aucun** sous `src/composants/` ; les pièces propres à ces
écrans sont dans ses dossiers de route. Un composant du lot 7 insuffisant : s'arrêter, signaler.

## Fichiers en lecture seule

Tout le reste, dont `apps/api/**`, `schema.d.ts`, `src/composants/**`, `src/i18n/**`, `src/styles/**`, `proxy*.ts`,
`src/api/admin/{client,types,acces}*.ts`, `(admin)/admin/{page*,layout*,_menu,_session,journal}`, `e2e/outils/**`.

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## Contraintes globales

- Test d'abord, vu en échec. Aucun mock de la base, de l'ORM ni de `fetch` (fausse API `node:http`) ; fabriques. Ne pas
  plier le code à un mauvais test : le signaler. 100 % du code modifié. Ni `retry` ni attente fixe. Tout par `make` ;
  jamais `test-cible` et `coverage-diff` en même temps.
- Panel en français seul : textes dans un `textes.ts` voisin, ou `admin-base.fr` (lot 7) pour ses composants. Libellés de
  types, décisions et motifs indexés par le **code servi** (code inconnu : le code). Aucun texte dans le JSX.
- Composants serveur par défaut ; tokens existants ; BEM `p-a-traiter` ; 375 px puis `mq(md)` ; cibles ≥ 44 px ; vert et
  rouge aux statuts seuls, « Urgent » = icône **et** mot.
- Liens en `<a>`, jamais `Link` ni `router.push` (ni préchargement : chaque lecture d'un signalement est au journal).
- **Aucun lien vers un écran non livré** : tout lien hors `a-traiter/` passe par `ECRANS_LIVRES` (lu, jamais modifié).
  `/admin/a-traiter` est allumé par le lot 11 ; les e2e y vont par son adresse.
- E2e qui écrivent : données de `donnees_essais`, identités inventées, aucun faux signalement réaliste. Aucune capture ni
  trace commitée.

## Points de revue

1. **Signalement hors commission** : aucun mot, option de filtre, compteur, lien ou bloc ; `/admin/a-traiter/<cle>` d'un
   signalement rend la même 404 qu'un identifiant inconnu. Aucun libellé rendu sans que le type soit servi.
2. **Traces sur l'appareil** (téléphone partagé) : titres d'onglet constants, adresses sans type ni sujet (`type=reserve`),
   rien en `localStorage`/`sessionStorage`, aucun `RecordForm` (il garde la saisie), aucune `Notification`,
   `autocomplete="off"`.
3. **Preuve** : adresse de l'API seule, en `no-store` ; ni téléchargement, ni lien ; adresse périmée après 5 minutes.
4. **Décisions** (clore, accepter, refuser) : toujours confirmées, un seul envoi ; réseau coupé : dire de recharger avant
   de refaire, jamais de renvoi automatique.
5. **Concurrence** : 409 à la prise en charge et à toute écriture ; l'état réel est montré, les actions recalculées.
6. **Mineurs** : seul ce que l'API sert ; aucune donnée d'un mineur dans un titre, une adresse ou la console.
7. **Contenus d'un visiteur** : texte jamais interprété ni transformé en lien ; lien externe `https` seul,
   `rel="noreferrer noopener"`.

Toute UI : test e2e **et** contrôle visuel à 375, 768, 1024, 1440 et 1920 px.

Chemins ci-dessous sous `apps/web/src/` ; `file/` = `app/(admin)/admin/a-traiter/`.

---

### Tâche 1 : lectures et écritures

**Fichiers :** créer `api/admin/{demandes,demandes-ecritures,demandes-types}.ts` ; tests à côté.

**Interfaces :**
- Consomme : `lireAdmin`, `appeler`, types de `schema.d.ts` (`AdminFile`, `AdminDemandeFiche`, `AdminReclamation`, sans `as`).
- Produit, serveur : `listerDemandes({ type?, personne?, etat?, page? })`, `lireDemande(cle)`, `lireReclamation(reference)`.
- Produit, navigateur : `prendre(cle, version)`, `attribuer`, `noter(cle, texte)`, `clore(cle, decision, version)`,
  `marquerRepondu`, `relancer`, `creerControleLien(cle, communaute)`, `relireDemande`, `relireReclamation`,
  `accepter(reference, version)`, `refuser(reference, motif, version)`, `ouvrirLien`, `controlerLien`.
- Purs : `typeVersApi` / `typeVersAdresse` (`reserve` ↔ `signalement`, le reste inchangé).

- [ ] Tests : « transmet la version en If-Match », « note et contrôle de lien : sans version », « l'adresse ne porte jamais
  `signalement` », « clé mal formée : aucun appel », « un 404 de lecture appelle notFound », « le 409 rend la fiche
  actuelle ».
- [ ] Implémenter ; commit `feat(admin): lit et écrit les demandes`.

### Tâche 2 : file

**Fichiers :** `file/{page.tsx,textes.ts,a-traiter.scss}`, `file/page.test.tsx`.

**Interfaces :** consomme `listerDemandes`, `TaskQueue` (lot 7). Ligne servie → `Tache` : `cle` → `id`, type →
`typeLibelle`, titre et référence → `objet`, `lien` = `/admin/a-traiter/<cle>`.

- `metadata.title` constant « À traiter ». **Ordre servi**, jamais retrié ; 50 par page ; `maintenant` passé par la page.
- Filtres type, personne (« Moi », « Personne », noms servis), état : options **servies**. Sans filtre : non closes.
- Interdit : message de rôle, sans donnée ni nombre.
- [ ] Tests : « l'ordre servi est gardé et l'urgence dite en mot », « options de type = celles servies », « réponse sans
  signalement : le mot n'apparaît nulle part », « `type=reserve` appelle l'API avec signalement », « titre constant ».
- [ ] Implémenter ; commit `feat(admin): liste les demandes à traiter`.

### Tâche 3 : la demande, commun, signalement et message

**Fichiers :** `file/[cle]/{page.tsx,Demande.tsx,Notes.tsx,Actions.tsx,Signalement.tsx,Message.tsx,textes.ts,demande.scss}`
et tests.

**Interfaces :** consomme `lireDemande`, écritures, `ConfirmDialog`. Produit `Demande({ fiche })` : état en mémoire seul,
remplacé par la fiche rendue à chaque écriture (ni `router.refresh` : il relirait, donc journaliserait) ; un corps par
`type` (tâche 4 pour les autres).

- `metadata.title` constant « Demande » (pas de `generateMetadata`). Au téléphone, une colonne : type, état, urgence,
  personne ; contenu ; notes ; actions en bas. Seules les actions de `valeurs.actions` paraissent.
- « Prendre en charge » : un geste ; 409 → « <nom> s'en occupe déjà » et la fiche à jour. « Attribuer » : personnes servies.
- Notes : ajout seul, auteur et heure ; zone vidée après succès, gardée en mémoire après échec.
- **Signalement** : texte servi tel quel, `page_concernee` en texte ; « Clore » → décision choisie parmi `decisions` puis
  dialogue qui la répète, « définitif ». « Créer une tâche Lien à contrôler » si permise : choix d'une communauté, puis
  confirmation ; aucun texte saisi ni repris du signalement.
- **Message** : expéditeur et texte, « la réponse part de la boîte e-mail de la fédération » avec `mailto:` à l'adresse
  seule (ni sujet ni corps), « Marquer répondu », « Clore » confirmé.
- [ ] Tests : « aucune décision sans confirmation », « deux touches, un envoi », « sans décision choisie, rien »,
  « conflit : nom de la personne et actions recalculées », « action non servie absente », « rien n'est écrit dans
  localStorage ni sessionStorage », « réseau coupé : note gardée à l'écran, aucun renvoi », « le mailto n'a que l'adresse »,
  « une écriture ne relit pas la demande ».
- [ ] Implémenter ; commit `feat(admin): traite un signalement et un message`.

### Tâche 4 : réclamation, lien, affiliation, tâche en échec

**Fichiers :** `file/[cle]/{Reclamation.tsx,Lien.tsx,Referencement.tsx,Echec.tsx,Demande.tsx,page.tsx,textes.ts}` et tests.

**Interfaces :** consomme `lireReclamation`, `EvidenceViewer({ preuves })`, `ConfirmDialog`, `StatusTag`.

- **Réclamation** : la demande porte la référence ; la fiche se lit par elle. Preuves (identifiant, témoin, message en
  texte ; capture par `EvidenceViewer`, lue à la demande) et profil réclamé côte à côte dès `md`, l'un sous l'autre avant.
  « Actualiser les preuves » relit la réclamation. « Accepter » : dialogue qui nomme le profil
  et dit la fusion (`fusion.reprises`) ; `fusion.conflits` non vide ou 422 `fusion-impossible` : dit, sans bouton.
  « Refuser » : motif obligatoire parmi `motifs` ; « preuve insuffisante » dit « permet une nouvelle demande » ;
  confirmation. Décidée : lecture seule avec la décision.
- **Lien** (`valeurs.lien`) : adresse en texte ; « Ouvrir » (nouvel onglet, `ouvrirLien`) ; « Le lien mène au bon groupe »
  `aria-disabled` tant que `ouvert` est faux, raison liée. Dernier contrôle et « à refaire » servis. Corriger l'adresse :
  fiche de la communauté, si livrée.
- **Affiliation, référencement** : message, puis « Créer l'association | la communauté | le lieu » → `…/nouveau?demande=<cle>`
  (clé seule dans l'adresse), si l'écran est livré ; « Clore » confirmé.
- **Tâche en échec** (`valeurs.tache`) : genre, raison, essais, destinataire **masqué tel que servi**, « Relancer » avec
  résultat annoncé. Aucun texte d'e-mail, même si la réponse en contenait.
- [ ] Tests : « une preuve n'a ni lien ni attribut download », « actualiser rend une adresse neuve », « refus sans motif :
  rien », « accepter confirmé avant tout appel », « fusion bloquée : aucun bouton Accepter », « contrôle inactif avant
  ouverture », « lien non https sans lien cliquable », « seuls les champs typés d'une tâche en échec sont rendus »,
  « créer masqué si écran non livré », « relance : un envoi ».
- [ ] Implémenter ; commit `feat(admin): traite réclamations, liens et tâches en échec`.

### Tâche 5 : bout en bout et contrôle visuel

**Fichiers :** `apps/web/e2e/tests/admin/a-traiter.spec.ts`.

Comptes et sessions par `e2e/outils/admin*.ts` (dont `essai-commission-<largeur>`) ; par largeur, la demande d'essai la
plus récente de chaque sorte.

- [ ] À 375 px et au doigt : prendre, noter, clore un signalement d'essai (commission) ; refuser puis accepter des
  réclamations d'essai ; contrôler un lien ; relancer un échec ; second contexte : prise concurrente refusée.
- [ ] Invisibilité : super administrateur hors commission : aucun « signalement » dans liste et filtres ; adresse directe :
  même statut et même texte qu'une clé inconnue ; `?type=reserve` rend une liste vide.
- [ ] Preuve : réponse `cache-control: no-store`, adresse sur le site du lot, absente du DOM après fermeture.
- [ ] Après parcours : `localStorage`, `sessionStorage` et `document.title` sans contenu de demande.
- [ ] Liste et chaque sorte : `verifierAccessibilite`, `zonesTropPetites`, clavier, aucun débordement ; captures regardées à
  375, 768, 1024, 1440 et 1920 px.
- [ ] `make e2e-fixtures`, `make e2e ARGS="tests/admin/a-traiter.spec.ts"` ; commit `test(admin): parcourt « À traiter »`.

### Tâche 6 : vérification du lot

**Fichiers :** aucun nouveau (corrections dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src/api/admin apps/web/src/app/(admin)/admin/a-traiter apps/web/src/composants/admin"`
  (étanchéité comprise).
- [ ] `make coverage-diff BASE=feature/administration-base` : 100 % du code modifié.
- [ ] `make check-generated` ; `make migrations-check` : sans objet.
- [ ] `make e2e-fixtures`, `make e2e` (jeton e2e du superviseur), `make poids` : poids public inchangé.
- [ ] Périmètre : `make devteam-perimetre LOT=9-ecrans-pilotage PLAN=docs/superpowers/plans/administration-base/9-ecrans-pilotage.md BASE=origin/feature/administration-base` ;
  attendu « Périmètre OK ».
- [ ] Rapport : `Statut: DONE|PARTIAL|BLOCKED`, commits, commandes et résultats ; pour le lot 11 : adresses et droits par
  chemin.

---

## À vérifier au lancement

Un écart de nom se suit ; une **capacité absente** arrête la tâche (signaler), sans la simuler. Routes sous `/api/v1/admin`.

- Lot 4 : `GET demandes?type=&personne=&etat=&page=` → `AdminFile` (`filtres.{types,personnes}`) ; `GET demandes/{cle}` →
  `FicheAdmin<AdminDemandeFiche>` (`actions`, `decisions`, `notes`, `message`, `tache`, `lien`) ; 404 identique.
- Lot 4 : `POST demandes/{cle}/{prise,attribution,notes,cloture,repondu,relance}` rendant la fiche ; `…/controle-lien
  {communaute}` → 204 ; `GET reclamations/{reference}` ; `POST …/acceptation`, `…/refus {motif}` ; `preuves.capture` =
  adresse sous `/api/v1/admin/`.
- Lot 4 : la commission sans droit `BASE` doit pouvoir **choisir la communauté** du lien à contrôler (liste servie avec la
  fiche, ou route dédiée) ; `profil.id` pour le lien vers la fiche du joueur (absent : pas de lien).
- Lot 1 : clé de demande opaque ; codes des types, décisions.
- Lot 5 : `POST communautes/{id}/lien/{ouverture,controle}` et la version qu'elles attendent.
- Lot 7 : `TaskQueue`, `EvidenceViewer` aux signatures de son plan ; tolérance d'`ecrans.test.ts`.
- Lot 3 : `demandes/essais.py`, comptes `essai-commission-<largeur>`, une réclamation et une preuve d'essai par largeur.
- Lot 8 : `…/nouveau?demande=<cle>` préremplit la fiche depuis `GET demandes/{cle}`.
- 6a : `lireAdmin`, `appeler`, `ConfirmDialog`, `StatusTag`, `ECRANS_LIVRES`, `connecterAuPanel`.

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Tableau de bord et journal : lot `13-ecrans-tableau-journal`. Aucun import entre les deux lots.
- Identifiant de demande en UUID, 404 identique, `type=reserve` dans l'adresse, preuves par l'API en `no-store`.
- `CommandSearch` est monté dans l'habillage par le lot 11.
- `demandes/essais.py` est au lot 3.
