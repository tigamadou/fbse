# Lot 18 — Ouverture du panel — Plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche, tests d'abord, cases `- [ ]`.

**Objectif** : chaque critère du § 14 prouvé, droits essayés route par rôle, panel absent des pages publiques, lien
depuis « Mon compte », guide pour non-techniciens.

**Architecture** : deux inventaires qui échouent dès qu'une route manque (URLconf Django, `src/app/(admin)`), un test du
graphe d'imports public, des parcours Playwright avec le code lu dans Mailpit. Production : menu allumé, lien du compte,
défauts trouvés.

**Stack** : pytest, Vitest, Playwright, axe, `make poids`.

**Spec** : `docs/superpowers/specs/2026-12-28-6a-administration-socle-contenus.md` (§ 17 « Organisation du travail » ;
elle fait autorité). Plan de la mission `administration`, lot `18-ouverture`, 18e de 18 lots.

## Exécution

- **Mission** : `administration` · **Issue** : à compléter au lancement
- **Branche** : `feature/administration-18-ouverture` · **Base** : `feature/administration` · **Profil** : complet
- **Dépendances** (à fusionner avant) : tous les autres lots.
- En exécution automatisée, un commit par tâche sur la branche du lot (ailleurs jamais) : Conventional Commits en
  français, une ligne, sans trailer, **sans mention de co-auteur IA**. Sinon aucun commit sans demande. Ni `--force` ni
  `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Matrice des droits sur toutes les routes du panel · `feature/administration-18-ouverture`
- [ ] **Tâche 2** Rien du panel dans les pages publiques
- [ ] **Tâche 3** Lien vers le panel depuis « Mon compte »
- [ ] **Tâche 4** Tous les écrans, pour chaque rôle
- [ ] **Tâche 5** Parcours complets avec le code lu dans Mailpit
- [ ] **Tâche 6** Guide d'administration
- [ ] **Tâche 7** Poids, contrôle visuel, § 14, README des specs
- [ ] **Tâche 8** Vérification du lot

> Reprise : (vide)

Cocher **après tests verts**.

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Menu : `ECRANS_LIVRES` vit au lot 10 (`admin/_menu/ecrans.ts`) ; le lot 18 l'étend. `AdminMenu` le reçoit et n'a aucune liste. Les e2e des lots 12 à 15 vont aux écrans par leur adresse.
- Connexion au panel : `e2e/outils/admin*.ts` (lot 10), session enregistrée par largeur et par rôle, sans fausse adresse IP ; compte `essai-…` du lot 4. Aucun test n'active la maintenance, ne ferme un réglage commun, ni ne fige un nombre public.
- Poids public : pas de worktree de référence. La preuve est le manifeste du build (aucun module de `composants/admin` ni d'`api/admin` dans une page publique) et `make poids` sous les plafonds inchangés.
- Reçoit le message `dernier_super_admin` à la suppression de son compte (« Mon compte »).
- Chaque route du panel a sa ligne dans `tests/droits_attendus.py` de son app ; les missions 6b et 6c y ajoutent les leurs.

## Fichiers du lot (exclusifs)

Globs de la spec :

- `apps/web/src/app/(admin)/**`
- `apps/web/src/composants/admin/**`
- `apps/web/src/api/admin/**`
- `apps/web/src/app/[langue]/(site)/compte/**`
- `apps/web/e2e/tests/**`
- `docs/administration.md` [nouveau]
- `docs/superpowers/specs/README.md`

Règle commune des composants (défauts vus en page ; aucun composant nouveau prévu) :

- `apps/web/src/app/[langue]/(demo)/demo/composants/admin/**`
- `docs/composants/c-admin-*.md`

Ajouts à la spec (aucun autre lot actif à ce moment) :

- `apps/api/apps/administration/tests/test_matrice_droits.py` [nouveau]
- `apps/api/apps/*/tests/droits_attendus.py` [nouveau] (un tableau par app : aucune liste centrale pour la 6b)
- `apps/web/src/i18n/dictionnaires/compte.*` (libellé du lien)
- `apps/web/src/i18n/dictionnaires/admin.*` (textes fautifs vus en parcours)
- `apps/web/e2e/outils/prechauffage.ts` (routes du panel compilées avant les tests)
- `docs/superpowers/plans/administration/18-ouverture.md` (ce plan : Avancement)

## Fichiers en lecture seule

Tout le reste, en particulier : la production de `apps/api/**`, `apps/web/src/{styles,config,fiches}/**`, `proxy*.ts`,
`next.config.ts`, `schema.d.ts`, le reste de `e2e/outils/`, `poids/**`, `scripts/**`, `make/**`, `design/**`.
Besoin d'y toucher → **s'arrêter et le signaler dans l'issue** (compose, Dockerfile, `.env` : accord du porteur).

## À vérifier au lancement

Lire le code fusionné et les plans 1, 4, 5, 10, 12 à 16.

- `administration.droits.{Permission,autorise,commission}` ; fabriques d'un rôle, d'un droit nominatif et d'une session
  au code validé ; `VueAdmin.permission` en séquence (« l'une » ou « toutes »).
- Montage des `admin/` sous `/api/v1/admin` (lot 1) ; routes « rôle, sans code » et à jeton (lot 5).
- `GET /entree` → `{ etat: 'code-requis' | 'ouverte' }`, 404 sans rôle (lot 5) ; `permissionsRequises`, `/admin/interdit`
  en 403, 307 vers `/admin/entree` sans code (lot 10).
- `_menu/ecrans.ts` : `ECRANS_LIVRES` (lot 10) et les adresses réellement livrées par les lots 12 à 15.
- `e2e/outils/admin.ts` : `connecterAuPanel(page, request, compte)` (lot 10), avec IP fictive (`admin-code` : 10 par IP et par heure) ; `mailpit.ts`.
- Comptes du lot 4 : `super`, `moderateur`, `organisateur`, `redacteur`, `commission`, `invite`, `suspendu`,
  `essai-<largeur>`, `essai-redacteur-<largeur>` (réservés aux e2e qui écrivent).
- La preuve des droits du lot 5 (`test_api_droits.py`), l'étanchéité des lots 9 et 10.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base, de l'ORM ni de `fetch` (fausse API `node:http`) ;
  fabriques. 100 % du code modifié couvert. Ni `retry` ni attente fixe. Ne jamais modifier le code de production pour
  faire passer un test (le signaler). Commandes : `make` (et `git grep` pour chercher).
- Une preuve verte d'emblée est vue en échec en cassant son sujet, puis rétablie.
- Commandes dans le worktree du lot. Panel en français. Tokens existants. Composants serveur.
- Un e2e qui écrit crée ses données (adresses `@demo.example`, titres uniques par largeur) et ne change ni rôle, ni
  permission, ni réglage, ni maintenance des comptes et de la base partagés.
- Un e2e ne supprime aucun message de Mailpit et cherche les siens (`tag:lot-<lot>`, destinataire).
- Aucun numéro de version légale ici (`legal.spec.ts` seul). Aucun plafond de poids relevé, aucun fichier `poids/` pour le panel.

## Points de revue

0. Les écrans des lots 12 à 15 sont **allumés** au menu (`ECRANS_LIVRES`, tâche 4).
1. La matrice est écrite à la main d'après le § 6, jamais calculée avec `autorise` ; une route absente du tableau échoue.
2. Une route sans `VueAdmin` sous `/api/v1/admin` est dans une liste close et justifiée.
3. Non connecté, sans rôle, sans code, suspendu, retiré : **404**, jamais 401 ni 403 ni redirection qui révèle le panel.
4. Commission : le super administrateur n'a rien d'office et ne se nomme pas ; entrées réservées invisibles.
5. Le lien de « Mon compte » : absent pour un joueur, un mineur, un suspendu, un retiré et en cas de panne ; aucun cache partagé.
6. Aucun module du panel (ni `@tiptap`, ni ses dictionnaires, ni son SCSS) atteignable depuis une page publique.
7. Codes et liens : jamais dans un journal de test ni une capture commitée. Aucun test existant affaibli.

Pour toute UI : test de bout en bout **et** contrôle visuel à 375, 768, 1024, 1440 et 1920 px.

---

### Tâche 1 : matrice des droits sur toutes les routes du panel

**Fichiers :**
- Créer : `apps/api/apps/administration/tests/test_matrice_droits.py`, `apps/api/apps/<domaine>/tests/droits_attendus.py`
  (chaque app qui a des routes du panel)

**Interfaces :**
- Consomme : `get_resolver()` (parcouru récursivement), `modules_des_apps` (`config/decouverte.py`), `VueAdmin`, `Permission`.
- Produit (contrat pour la 6b) :

```python
# apps/<domaine>/tests/droits_attendus.py
ATTENDU: dict[tuple[str, str], frozenset[str]]   # (méthode, motif complet « api/v1/admin/… ») -> rôles admis
```

Acteurs : anonyme, joueur sans rôle, joueur mineur, les quatre rôles avec code, un rôle sans code, suspendu avec rôle,
rôle retiré. Les ensembles admis sont recopiés du tableau du § 6.

- [ ] **Étape 1** : écrire et voir échouer (tableaux vides) :
  - `test_toute_route_est_au_tableau` : chaque `(méthode, motif)` du resolver sous `api/v1/admin/` est dans un `ATTENDU`
    ou dans `SANS_PERMISSION` (liste close : `entree*`, à jeton ou « rôle, sans code ») ; aucune ligne morte ;
  - `test_matrice` (paramétré route × acteur) : anonyme, sans rôle, sans code, suspendu, retiré → 404 ; rôle non admis →
    403 ; rôle admis → ni 403 ni 404 sur une route sans paramètre ; sur une route à paramètre, objet créé par fabrique ;
  - écritures : un rôle non admis n'ajoute aucune ligne au journal et ne change rien ;
  - `test_case_decochee_a_la_requete_suivante` : même session, permission retirée par le service, 200 puis 403 ;
  - `test_commission` : le super administrateur sans droit nominatif a `commission` à faux dans `/moi` ; se nommer
    est refusé ; aucune route du panel de la 6a ne rend un message de contact ni une entrée `reserve=True` ;
  - `test_reponses_non_mises_en_cache` : chaque GET admis porte `Cache-Control: no-store`.
- [ ] **Étape 2** : remplir les tableaux. Une route qui contredit le § 6 est un défaut de son lot : la signaler, ne pas
  adapter le tableau.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps"` vert ; cocher ; commit
  `test(administration): essaie chaque route du panel avec chaque rôle`.

---

### Tâche 2 : rien du panel dans les pages publiques

**Fichiers :**
- Créer (ou étendre celui du lot 9) : `apps/web/src/composants/admin/etancheite.test.ts`
- Test : le même

**Interfaces :**
- Consomme : l'API du compilateur `typescript` (déjà en dépendance) pour lire imports statiques, réexports et `import()` ;
  `@use` des `.scss`.
- Produit : `modulesAtteints(entrees: string[]): Map<string, string[]>` (module → chaîne d'imports depuis une entrée).

Étend les preuves des lots 9 et 10. Entrées : les fichiers de route de `src/app/` hors `(admin)` et `(demo)`, plus `global-not-found.tsx` et `proxy.ts`. Interdits : `src/composants/admin/`, `src/api/admin/`,
`src/app/(admin)/`, `dictionnaires/admin.*`, tout paquet `@tiptap/`.

- [ ] **Étape 1** : tests « les entrées publiques sont trouvées » (au moins `/`, `/compte`, la 404, `proxy.ts`), « aucune
  n'atteint un module du panel » (l'échec imprime la chaîne), « le détecteur voit un import interdit » (sur des fichiers
  temporaires : statique, réexport, `import()`, `@use`). Voir échouer.
- [ ] **Étape 2** : implémenter. Une fuite dans un fichier hors lot (`SiteHeader`, `proxy.ts`…) est signalée.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/composants/admin/etancheite.test.ts"` vert ; cocher ; commit
  `test(web): prouve qu'aucune page publique n'importe le panel`.

---

### Tâche 3 : lien vers le panel depuis « Mon compte »

**Fichiers :**
- Créer : `(site)/compte/_composants/panel.ts`, `(site)/compte/_composants/panel.test.ts`
- Modifier : `(site)/compte/page.tsx`, `(site)/compte/compte.scss`, `dictionnaires/compte.{fr,en}.ts`
- Test : `(site)/compte/page.test.tsx`, `e2e/tests/admin/lien-compte.spec.ts`

**Interfaces :**
- Consomme : `GET /api/v1/admin/entree` (voir « À vérifier »), le client typé et la transmission des cookies de
  `src/api/compte.ts`.
- Produit : `aAccesAuPanel(): Promise<boolean>` — `true` sur 200 seulement ; 404, panne, délai → `false` ; `no-store`.
  Volontairement hors de `src/api/admin/` (tâche 2).

Décisions : lien « Administration » (EN « Administration ») vers `/admin`, sans préfixe de langue, `prefetch={false}`,
rendu par le serveur, utilisable sans JavaScript. Tout rôle actif le voit, code validé ou non. Il est sur `/compte` seul :
ni dans l'en-tête ni dans le pied.

- [ ] **Étape 1** : tests « 200 → lien `href="/admin"` en FR et en EN », « 404 → aucun lien ni mot sur
  l'administration », « API en panne sur cette route → page rendue, sans lien », « visiteur → redirigé, route du panel
  non appelée ». Voir échouer.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : e2e « chaque rôle voit le lien ; un joueur, un mineur et un suspendu non », avec et sans JavaScript ;
  axe et débordement nul ; vert ; cocher ; commit `feat(web): mène au panel depuis « Mon compte » selon le rôle`.

---

### Tâche 4 : tous les écrans, pour chaque rôle

**Fichiers :**
- Créer : `e2e/tests/admin/ecrans.json`, `apps/web/src/app/(admin)/ecrans.test.ts`, `e2e/tests/admin/ecrans.spec.ts`
- Modifier : `(admin)/admin/_menu/ecrans.ts` et ses tests, `e2e/outils/prechauffage.ts` (adresses du panel, 404 attendu)

**Interfaces :**
- Consomme : `ECRANS_LIVRES`, `permissionsRequises`, `connecterAuPanel`.
- Produit : `ecrans.json`, `{ adresse: string; roles: Role[]; exemple?: { liste: string } }[]` (« [id] » : premier objet
  de la liste).

`ECRANS_LIVRES` reçoit tous les écrans des lots 12 à 15 : c'est l'ouverture. Une session par rôle et par ouvrier
(`storageState` sous `resultats/`). Un nouveau code annule le précédent : `super` et `redacteur` sont remplacés par
`essai-<largeur>` et `essai-redacteur-<largeur>` ; pour modérateur et organisateur, un compte invité par largeur.

- [ ] **Étape 1** : `ecrans.test.ts` : « chaque `page.tsx` de `(admin)` a sa ligne, aucune ligne morte » et « chaque
  entrée du menu dont l'écran existe est allumée, aucune autre (6b) ». Voir échouer.
- [ ] **Étape 2** : `ecrans.spec.ts`, pour chaque écran :
  - anonyme et joueur sans rôle : 404, `noindex`, FR ; `/en<adresse>` : 404 ;
  - rôle sans code : 307 vers `/admin/entree?suite=…`, aucun contenu de l'écran ;
  - rôle admis : 200, `noindex`, `Cache-Control` contenant `no-store`, un seul `h1`, axe, aucun débordement horizontal,
    capture `resultats/captures/admin-<nom>-<largeur>.png` ;
  - rôle non admis : 403 (`interdit`), aucune donnée de l'écran dans `page.content()` ;
  - menu : les entrées visibles de chaque rôle sont exactement ses écrans admis ; à 375 px, menu ouvert, parcouru et
    fermé au clavier, focus rendu au bouton.
- [ ] **Étape 3** : corriger les défauts dans les fichiers du lot (test d'abord), signaler les autres ;
  `make e2e ARGS="tests/admin/ecrans.spec.ts"` vert ; cocher ; commit
  `test(web): parcourt chaque écran du panel avec chaque rôle`.

---

### Tâche 5 : parcours complets

**Fichiers :**
- Créer : `e2e/tests/parcours-6a.spec.ts`

**Interfaces :** consomme `connecterAuPanel`, `mailpit.ts`, les écrans des lots 10 et 12 à 15.

Parcours longs à 375 et 1440 px (condition commentée ; les autres largeurs : tâche 4), avec les comptes réservés de la
largeur ou des administrateurs invités par le parcours.

- [ ] « de l'invitation à la première entrée » : invitation d'un rédacteur → e-mail → mot de passe → code lu dans Mailpit
  → menu du rédacteur ; le même lien d'invitation rejoué est refusé.
- [ ] « code » : sans code, `/admin` et un écran ne montrent rien ; code faux cinq fois puis le bon : refusé ; code déjà
  employé : refusé. (Code périmé : test d'API, sans attente.)
- [ ] « un article de bout en bout » : écrire avec chaque bloc de la 2a, image importée avec description et droits,
  aperçu en FR et en EN, publier ; page publique en moins d'une minute (`expect.poll`, borne 60 s) ; **le texte et la
  structure de la page publique sont ceux de l'aperçu** ; corriger ; retirer → 404.
- [ ] « deux auteurs » : deux contextes sur le même article ; le second voit les différences et choisit ; rien d'écrasé.
- [ ] « coupure » : `context.setOffline(true)` pendant la frappe, rechargement, saisie restaurée.
- [ ] « refus » : collage avec `script` et lien `javascript:`, faux PDF, faux JPG : nettoyés ou refusés à l'écran.
- [ ] « retrait d'accès » : un administrateur invité est retiré par le super administrateur ; sa requête suivante : 404.
- [ ] Pas de maintenance ici (elle couperait les autres tests) : `maintenance.spec.ts`.
- [ ] `make e2e ARGS="tests/parcours-6a.spec.ts"` vert ; cocher ; commit
  `test(web): parcourt l'administration de bout en bout`.

---

### Tâche 6 : guide d'administration

**Fichiers :**
- Créer : `docs/administration.md`

Public : une personne formée en une heure ; aucun terme technique inexpliqué. Français, phrases courtes, une étape par ligne, les libellés **exactement** ceux des écrans livrés.
Dépôt public : ni adresse réelle, ni identifiant, ni capture.

Sommaire imposé :

1. Entrer : invitation, mot de passe, code, durée de session, « je ne reçois pas le code ».
2. Qui peut quoi : les quatre rôles en mots courants ; la commission de discipline.
3. Publier un article illustré : brouillon, image (description, crédit, droits), aperçu, anglais, publier, programmer,
   corriger, retirer, retrouver une version.
4. Pages, textes officiels et légaux, sélections, partenaires, jeux, médias.
5. Réglages : identité, inscriptions, e-mails et essai, maintenance, accès pilote, barème.
6. Protéger les personnes : mineurs, photo retirée, journal.
7. Problèmes : deux personnes sur une fiche, saisie interrompue, e-mails en panne (`make admin-secours`, **à demander à
   la personne qui gère le serveur**), à qui s'adresser (sans nom).

- [ ] **Étape 1** : rédiger en suivant chaque écran, avec le rôle concerné.
- [ ] **Étape 2** : faire le point 3 à la lettre avec un rédacteur invité ; corriger le guide à tout écart.
- [ ] Cocher ; commit `docs(administration): écrit le guide du panel`.

---

### Tâche 7 : poids, contrôle visuel, § 14, README

**Fichiers :** modifier `docs/superpowers/specs/README.md` ; corrections dans les fichiers du lot.

- [ ] Poids, référence : `git worktree add --detach ../fbse-wt-poids-ref $(git merge-base origin/develop HEAD)`, puis
  dans ce dossier `make env-worktree` et `make poids` ; ensuite `make poids` dans le lot. Comparer page par page le
  JavaScript et le total des pages publiques. Aucune hausse attendue : toute hausse est listée avec sa cause ; venue du
  panel, elle bloque. Retirer ensuite le worktree (`git worktree remove`) et signaler ses base et bucket à nettoyer.
- [ ] Contrôle visuel à 375, 768, 1024, 1440 et 1920 px : captures de la tâche 4, états (liste vide, erreur, conflit,
  confirmation, barre, éditeur), `/compte` en FR et EN. À 1440, comparer à `design/screens/A-admin/`, écarts du § 4 compris.
- [ ] Clavier : connexion, menu, liste, fiche, éditeur (sortie de la zone de texte), dialogues. Lecteur d'écran :
  assertions de noms et d'annonces ; l'écoute réelle reste **à la main par le porteur**.
- [ ] Pour chaque ligne ci-dessous, nommer le test dans le rapport ; une ligne sans preuve est complétée ou signalée.

| Critère du § 14 (abrégé) | Lots | Contrôle du lot 18 |
|---|---|---|
| Chaque route, chaque rôle ; case décochée | 1, 5 à 8 | tâches 1 et 4 |
| Commission : ni lecture d'office, ni nomination de soi | 1, 5 | `test_commission` (écran des signalements : 6b) |
| Code refusé ; secours ; dernier super administrateur | 1, 5, 10 | « code », tests du lot 1 |
| Article : chaque bloc, page identique à l'aperçu | 6, 11, 12 | « un article de bout en bout » |
| Word, `script`, `javascript:`, faux PDF et JPG | 3, 6, 7, 11 | « refus », tests d'API |
| Coupure, fermeture, deux auteurs | 11, 12 | « coupure », « deux auteurs » |
| Chaque contenu des 2a à 3a sans commande | 12 à 14 | un e2e de création et de modification par contenu |
| Enregistrer et annuler ; trois messages SMTP ; mot de passe absent | 2, 5, 15 | tests des lots |
| Maintenance ; barème sans relevé passé modifié | 2, 16 | `maintenance.spec`, test du lot 2 |
| Captures à 1440, autres largeurs, clavier, WCAG | 9 à 15 | tâche 4, contrôle visuel |
| Poids public inchangé, `ci-ok`, 100 % | tous | tâches 2, 7 et 8 |

- [ ] Arbitrage « une route qui écrit sans journal fait échouer un test » : nommer ce test ; absent, l'ajouter à
  `test_matrice_droits.py` (chaque écriture admise et réussie ajoute une entrée).
- [ ] `README.md` des specs : retirer les points réglés ; n'ajouter qu'un point réellement ouvert.
- [ ] Cocher ; commit `docs(specs): met à jour les points ouverts après la 6a`.

---

### Tâche 8 : vérification du lot

**Fichiers :** aucun nouveau (corrections dans ceux du lot).

- [ ] `make lint`, `make typecheck`.
- [ ] `make test-cible T="apps/api/apps apps/web/src"`.
- [ ] `make coverage-diff BASE=feature/administration` (pas en même temps que `test-cible`).
- [ ] `make check-generated`, `make migrations-check` (rien d'attendu).
- [ ] `make e2e-fixtures`, puis les fichiers e2e du lot et de `tests/admin/`, avec le jeton du superviseur.
- [ ] `make poids`.
- [ ] Périmètre : `make devteam-perimetre LOT=18-ouverture PLAN=docs/superpowers/plans/administration/18-ouverture.md BASE=origin/feature/administration` ;
  attendu : « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, poids comparés, critères
  du § 14 sans preuve, défauts signalés hors des fichiers du lot.
