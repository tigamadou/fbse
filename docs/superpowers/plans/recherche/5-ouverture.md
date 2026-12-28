# Ouverture de la recherche — Plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche, tests d'abord, cases `- [ ]`.

**Objectif** : la recherche est ouverte (bouton de l'en-tête, champ de la 404), la confidentialité le dit, et chaque
critère du § 9 est prouvé.

**Architecture** : la loupe de l'en-tête existe déjà et suit `PAGES.recherche.disponible` (simple lien serveur,
`SiteHeader.tsx` inchangé). La 404 gagne un formulaire `GET` vers `/recherche`, sans appel à l'API. Confidentialité :
nouvelle version immuable. Ni route ni modèle.

**Stack** : Next.js, Django, Vitest, pytest, Playwright.

**Spec** : `docs/superpowers/specs/2026-12-28-7a-recherche.md` (§ 11 « Organisation du travail » ; elle fait autorité).
Plan de la mission `recherche`, lot `5-ouverture`, 5e de 5 lots.

## Exécution

- **Mission** : `recherche` · **Issue** : à compléter au lancement
- **Branche** : `feature/recherche-5-ouverture` · **Base** : `feature/recherche` · **Profil** : complet
- **Dépendances** (à fusionner avant) : `4-page-recherche`.
- Commandes `make` dans le worktree du lot.
- Un commit par tâche : Conventional Commits en français, une ligne, sans numéro d'issue, sans trailer, **sans mention de
  co-auteur IA**. Jamais sur `develop`, `main` ou `feature/recherche`, ni `--force` ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Confidentialité, version suivante · `feature/recherche-5-ouverture`
- [ ] **Tâche 2** Champ de recherche de la 404
- [ ] **Tâche 3** Ouverture au registre, en-tête, proxy
- [ ] **Tâche 4** Tests navigateur existants
- [ ] **Tâche 5** Parcours du § 9
- [ ] **Tâche 6** Poids, journaux, contrôle visuel, critères, README
- [ ] **Tâche 7** Vérification du lot

> Reprise : (vide)

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- « tekan » trouve « Tekken 8 » par ressemblance (spec § 5). L'état « aucun résultat, vouliez-vous dire » se teste avec une faute plus éloignée, que le lot 1 choisit, fige dans un test et cite dans son rapport.
- La limite se compte sur `noyau.visiteur.adresse_visiteur` ; le rendu serveur de la page recopie `X-Forwarded-For`. Chaque test navigateur qui cherche emploie sa propre adresse.
- `adresses.json` et `erreurs.*` sont ajoutés aux fichiers du lot.
- Champ de la 404 : `SearchBox` s'il ajoute au plus 2 Ko, sinon un formulaire sans script.
- Confidentialité : numéro 0.x suivant celui publié par la 6c ; la 7b prend le suivant si elle en publie un.

## Fichiers du lot (exclusifs)

Règle commune des nouveaux composants : sans objet.

- `apps/web/src/composants/SiteHeader/**`
- `apps/web/src/composants/Introuvable/**`
- `apps/web/src/app/global-not-found*`
- `apps/web/src/config/**`
- `apps/web/src/fiches/**`
- `apps/web/src/proxy*.ts`
- `apps/api/apps/legal/**`
- `apps/web/e2e/tests/**`
- `docs/superpowers/specs/README.md`
- `docs/superpowers/plans/recherche/5-ouverture.md` (ce plan : Avancement)
- `apps/web/e2e/outils/adresses.json`
- `apps/web/src/i18n/dictionnaires/erreurs.*`

## Fichiers en lecture seule

- `apps/web/src/composants/SearchBox/**`, `apps/web/src/api/**`, `apps/web/src/styles/**`,
  `apps/web/src/app/[langue]/**` (dont `recherche/**` et `(site)/not-found.tsx`)
- `apps/api/apps/**` hors `legal` (dont `recherche/**`, les `demo.py`, `noyau/**`), `docker/**`, `scripts/**`,
  `apps/web/poids/**`, `apps/web/e2e/outils/` (hors `adresses.json` si arbitré), `design/**`

Y toucher : **s'arrêter et le signaler dans l'issue**.

## Contraintes globales

- Test écrit d'abord, vu en échec. Aucun mock de la base, de l'ORM ni de `fetch` (fausse API `node:http`). Code de
  production jamais modifié pour un test ; 100 % du code modifié ; ni `retry` ni attente fixe.
- Un test unitaire **pose lui-même** l'état du registre qu'il suppose et le rend ensuite.
- Sans JavaScript ; tokens existants ; FR et EN ; WCAG 2.1 AA.
- **Aucun terme cherché** dans un journal, une erreur ou une trace ajoutés par ce lot.
- Plafonds de `scripts/poids-plafonds.json` inchangés.
- Textes légaux : **mot pour mot** ; anciens fichiers de `contenus/` inchangés au octet près ; aucun fait en plus.
- Côté navigateur, aucun numéro de version légale hors de `legal.spec.ts`.
- **Limite de 60 par minute**, et tous les tests navigateur partent de la même adresse : les parcours indépendants de la
  largeur tournent sur le seul projet 1440, en série, sous 30 recherches par minute.

## À vérifier au lancement

Un écart : **s'arrêter et le signaler**.

- 1 : `joueurs/demo*.py` : homonymes ; un non affichable au pseudo proche d'un public, avec un fragment qu'il est seul à
  porter ; quels autres cas cachés existent (mineur sans accord, âge inconnu, suspendu), brouillons et dépubliés
- 1 : test d'API « avec et sans » : les mêmes recherches sur une base avec puis sans la fiche cachée rendent des
  `Resultats` et un `proposer` identiques (totaux, ordre, pages, correction) ; tests « retiré : absent à la requête
  suivante » par type ; volume 20 000 joueurs et 2 000 tournois sous 300 ms
- 2 : `GET /api/v1/recherche?q=&type=&page=&langue=`, type `Recherche` du § 11 ; 429 au-delà de 60 par minute ; aucun
  terme dans les journaux du proxy, de Next (mode développement compris) ni de l'API, erreurs comprises
- 2 : durée et forme de l'empreinte de la limite : `noyau.limites.prendre(famille, cles, duree)` avec `duree` de 60 s
  (sinon corriger « environ une minute » dans le texte)
- 3 : `SearchBox` reste exporté par `composants/SearchBox/SearchBox.tsx` avec `action`, `libelle`, `bouton` ; champ
  `name="q"`, borne 80
- 4 : page `/recherche` : champ en `autofocus` sur la page vide, `noindex`, formulaire sans JavaScript, `c-error-state` ;
  le rendu serveur transmet l'adresse du visiteur à l'API (sinon tous partagent la même limite)
- 4 : sélecteurs de la page, `apps/web/poids/recherche.json`, `e2e/tests/recherche.spec.ts`
- 6c : dernière confidentialité `{fr,en}-0.11.md`, `EDITIONS` finit par la 0.11 ; 0.12 libre (sinon numéro suivant,
  partout, fichiers et nom de test compris)

## Points de revue

1. **Fuite d'existence** : un non affichable ne se lit ni dans un total, une page, un ordre, une correction, un message.
2. **404 sans API** : ni l'en-tête, ni le pied (paramètres de la 6a), ni le champ ne doivent la faire échouer.
3. **Poids** : `(site)/not-found.tsx` est un composant client chargé par toutes les pages ; `SearchBox` importé dans
   `Introuvable` les alourdit peut-être toutes.
4. **Promesse de vie privée** : la phrase « retirés des journaux » n'est publiée que si elle est vraie (tâche 6).
5. En-tête à 1280 px en anglais, loupe comprise : une seule ligne.
6. `/recherche` n'entre ni dans le pied, ni dans un plan de site, ni dans les raccourcis de la 404.
7. 429 avec la suite complète : jamais masqué.

Contrôle visuel : 375, 768, 1024, 1440 et 1920 px.

---

### Tâche 1 : confidentialité, version suivante

**Fichiers :**
- Créer : `apps/api/apps/legal/contenus/fr-0.12.md`, `en-0.12.md`, `apps/api/apps/legal/tests/test_textes_0_12.py`
- Modifier : `apps/api/apps/legal/demo.py`, `tests/test_demo.py`, `tests/test_redaction.py`,
  `apps/web/e2e/tests/legal.spec.ts`

**Interfaces :**
- Consomme : `lire()`, `Edition(numero, mis_a_jour_le, suffixe, documents)`, la confidentialité 0.11.
- Produit : confidentialité **0.12** publiée par `demo.charger()` ; les trois autres documents inchangés.

Chaque fichier : le seul document de confidentialité de la 0.11, à l'identique (titre, introduction, articles), avec en
plus l'article `recherche` **juste après `personnes-presentees`**. En-tête : « Textes légaux provisoires, confidentialité
version 0.12 (spec 7a, § 7) », « **non relus par un juriste** » ; en anglais « Provisional legal texts, privacy policy
version 0.12 (spec 7a, § 7) — English translation », « For information only. The French version prevails. ».

```markdown
### La recherche sur le site (`recherche`)

La recherche porte sur les contenus publiés du site. Elle ne montre aucune personne ni aucune fiche qui n'y est pas affichée.

**Les termes que vous cherchez ne sont ni enregistrés, ni rattachés à un compte.** Ils sont retirés des journaux du site.

Ils figurent dans l'adresse de la page des résultats : votre navigateur peut la garder dans son historique, et une personne à qui vous la transmettez peut les lire.

Pour limiter les abus, une adresse IP peut lancer 60 recherches par minute. Le site garde pour cela une empreinte de votre adresse IP pendant environ une minute.
```

```markdown
### Searching the site (`recherche`)

Search covers the published content of the site. It shows no person and no entry that is not displayed there.

**The terms you search for are neither recorded nor linked to an account.** They are removed from the site's logs.

They appear in the address of the results page: your browser may keep it in its history, and anyone you send it to can read them.

To limit abuse, one IP address can run 60 searches per minute. For this, the site keeps a fingerprint of your IP address for about one minute.
```

- [ ] **Étape 1** : tests.
  - `test_textes_0_12.py` : `test_cles[fr|en]` (clés de la 0.11 avec `recherche` après `personnes-presentees`) ;
    `test_reste_inchange[fr|en]` (introduction et tous les autres articles égaux à la 0.11) ; `test_promesses[fr|en]`
    (« ni enregistrés, ni rattachés à un compte » / « neither recorded nor linked to an account » ; « 60 » ; « une
    minute » / « one minute »).
  - `test_redaction.test_aucun_mot_perdu` : `"fr-0.12"`, `"en-0.12"`. `test_demo.py` : `"-0.12"` dans la fidélité de
    l'anglais ; la 0.11 passe dans les passées ; dernière confidentialité 0.12, mineurs 0.11 ; « base en 0.11 » ;
    chargement deux fois : une version de plus, aucun refus ; 0.12 modifiée après publication : refusée.
  - `legal.spec.ts` : `VERSIONS.confidentialite` = `['0.12', <date du texte>]`, les trois autres inchangés.
- [ ] **Étape 2** : voir l'échec (`make test-cible T=apps/api/apps/legal`), écrire les fichiers, ajouter à la fin de
  `EDITIONS` `Edition("0.12", <date du jour>, "-0.12", (Version.Cle.CONFIDENTIALITE.value,))`, docstring.
- [ ] **Étape 3** : commit `feat(legal): décrit la recherche dans la confidentialité 0.12`.

---

### Tâche 2 : champ de recherche de la 404

**Fichiers :**
- Modifier : `Introuvable/{Introuvable.tsx,introuvable.scss}`, `dictionnaires/erreurs.{fr,en}.ts`
- Test : `Introuvable/Introuvable.test.tsx`, `apps/web/src/app/global-not-found.test.tsx`

**Interfaces :**
- Consomme : `adresseDisponible('recherche', langue)` ; `SearchBox` (`action`, `libelle`, `bouton`) ;
  `habillage.recherche` pour le bouton.
- Produit : `introuvable.champ` (« Rechercher dans la base » / « Search the database ») et
  `introuvable.messageRecherche` (« Vérifiez l’adresse, ou recherchez un joueur, une team ou un tournoi. » / « Check the
  address, or search for a player, a team or a tournament. »). Page ouverte : ce message puis le champ, entre message et
  raccourcis, largeur maximale par un token existant. Fermée : rendu actuel à l'identique.

- [ ] **Étape 0** : avant tout changement, `make poids` ; noter le JavaScript de chaque page (référence).
- [ ] **Étape 1** : tests, FR et EN : ouvert → un `form[role="search"]` avec `action` `/recherche` ou `/en/recherche`,
  champ `q` étiqueté, bouton nommé ; fermé → aucun formulaire ; quatre raccourcis inchangés, sans `/recherche`. Dans
  `global-not-found.test.tsx` : la 404 du document et celle du site gardent le même `<main>` ; nouveau test « API
  injoignable » (`API_URL=http://127.0.0.1:1`, puis fausse API `node:http` qui compte) : le rendu réussit, `<h1>` et
  formulaire présents, **zéro requête reçue**. Voir échouer.
- [ ] **Étape 2** : implémenter avec `SearchBox`. Relancer `make poids` : si une page qui n'employait pas `SearchBox`
  gagne plus de 2 Ko de JavaScript ou dépasse un plafond, remplacer dans `Introuvable` par un
  `<form method="get" role="search">` sans script, avec les classes `c-search-box` et sa feuille importée, et le noter
  dans le rapport.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/composants/Introuvable apps/web/src/app/global-not-found.test.tsx"`
  vert ; commit `feat(web): remet le champ de recherche sur la page 404`.

Une fiche dont l'API est en panne reste un 503 : inchangé.

---

### Tâche 3 : ouverture au registre, en-tête, proxy

**Fichiers :**
- Modifier : `config/navigation.ts` (`recherche` disponible), `e2e/outils/adresses.json` (`/recherche`)
- Test : `config/navigation.test.ts`, `SiteHeader/SiteHeader.test.tsx`, `proxy.test.ts`,
  `Introuvable/raccourcis.test.ts`

**Interfaces :**
- Consomme : la page du lot 4. Produit : la loupe sur toutes les pages, 404 comprise.

`NAVIGATION`, `PIED`, `raccourcis.ts`, `fiches/registre.ts`, `proxy.ts` inchangés : **pas** de route d'état pour
`/recherche`, la page garde la saisie en panne (§ 6).

- [ ] **Étape 1** : tests.
  - `navigation.test.ts` : `recherche` disponible.
  - `SiteHeader.test.tsx`, registre réel, FR et EN : un lien `/recherche` ou `/en/recherche`, `aria-label` « Rechercher » /
    « Search », hors de la barre de rubriques et du pied ; **aucun `<form` ni `<input` dans l'en-tête**. Retirer « sans
    recherche » de l'ancien test et de son titre.
  - `proxy.test.ts` : `/recherche?q=a` et `/en/recherche?q=a` sont réécrits, paramètres gardés, **aucun appel à l'API**,
    API injoignable comprise (200 transmis, pas de 503) ; `/inconnu` de même, aucun appel.
  - `raccourcis.test.ts` : jamais `/recherche`.
  Voir échouer.
- [ ] **Étape 2** : ouvrir le registre, compléter `adresses.json`.
- [ ] **Étape 3** : `make test-cible T="apps/web/src"` et `make typecheck` verts ; commit
  `feat(web): ouvre la recherche depuis l'en-tête`.

Chercher les autres tests qui la supposent fermée (`git grep -n recherche -- apps/web/src`).

---

### Tâche 4 : tests navigateur existants

**Fichiers :** `e2e/tests/{erreurs,navigation,habillage}.spec.ts`, et ceux que désigne
`git grep -nE "recherche|searchbox|textbox" -- apps/web/e2e/tests`.

Préalable : `make agent-up LOT=5-ouverture PROFIL=complet BASE=feature/recherche`, `make e2e-fixtures`, jeton e2e.

- [ ] `erreurs.spec.ts` : le « aucun `textbox` ni `searchbox` » devient « un seul `searchbox` », nommé FR / EN ; ordre
  clavier : évitement, champ, bouton, raccourcis ; nouveau test, avec et sans JavaScript : saisir depuis `/inconnu` et
  `/en/inconnu.png`, Entrée → `/recherche?q=…` de la bonne langue, statut 200, champ rempli.
- [ ] `navigation.spec.ts` : la loupe (FR, EN, à 375 et 1440) mène à la page, **champ vide qui a le focus**, avec et sans
  JavaScript ; dans « sur une ligne autour de son seuil », ajouter : loupe visible, et bord droit de la navigation ≤ bord
  gauche des actions à 1280.
- [ ] `habillage.spec.ts` : parcours des liens et zones de 44 px avec `/recherche` ; aucune assertion affaiblie.
- [ ] Défaut d'en-tête : `site-header.scss`, espacements existants ; défaut de la page de recherche : signalé. `make e2e ARGS="tests/erreurs.spec.ts tests/navigation.spec.ts tests/habillage.spec.ts"`
  vert ; commit `test(web): adapte les parcours à l'ouverture de la recherche`.

---

### Tâche 5 : parcours du § 9

**Fichiers :** Créer `e2e/tests/parcours-7a.spec.ts`. Sans répéter `recherche.spec.ts` (lot 4).

**Interfaces :** route de recherche, page, `demo.py` (lus).

- [ ] « les termes du § 9 » : un tableau `[terme, langue, type, slug attendu]` : « kpa » (Kpakpato dans les trois premiers
  joueurs), « cotonou », « zangbeto » (trouve « Zangbéto »), tag seul, nom de famille publié, terme anglais cherché depuis
  la page FR ; le slug attendu est dans les trois premières lignes de son groupe et la page l'affiche dans cet ordre.
- [ ] « tekan » trouve « Tekken 8 ». La faute éloignée du lot 1 : `total` 0 et une `proposition` ; le lien mène à des résultats non vides, sans JavaScript aussi.
- [ ] « non affichable » (un cas par fiche cachée de la démonstration, FR et EN), recherchée par pseudo exact, fragment
  propre et pseudo avec une faute : (a) `total` = somme des `groupes[].total` et les lignes tiennent dans ces totaux ;
  (b) son pseudo, son nom et son slug absents du JSON et du HTML hors de `q` et de la saisie ; (c) `proposition` n'est
  jamais son pseudo ; (d) le fragment propre répond **à l'identique** d'un terme inventé de même longueur (mêmes champs
  hors `q` : `total` 0, `proposition` nulle, `groupes` vide) et la page dit le même message ; (e) sa fiche répond 404.
  Le joueur public au pseudo proche, lui, est trouvé. La preuve « avec et sans la fiche » reste le test d'API du lot 1.
- [ ] « brouillon et dépublié » : par leur nom, un article brouillon et une fiche non publiée : mêmes assertions (a) à (e).
- [ ] « saisies limites » : `%`, `_`, `"`, `'`, `\`, 80 caractères → 200, sans erreur, `%` seul ne rend pas tout ;
  1 et 81 caractères → `trop` `court` / `long` et message visible sur la page, FR et EN.
- [ ] « de l'en-tête à la fiche » au clavier puis sans JavaScript : loupe, saisie, résultat, fiche en 200.
- [ ] « confidentialité » : l'article `#recherche` est visible en FR et en EN (sans numéro de version).
- [ ] `verifierAccessibilite` et débordement nul aux cinq largeurs : 404 avec champ, recherche vide, avec résultats, sans
  résultat ; captures dans `resultats/captures/`.
- [ ] `make e2e ARGS="tests/parcours-7a.spec.ts"` vert ; commit `test(web): parcourt les critères de la recherche`.

---

### Tâche 6 : poids, journaux, contrôle visuel, critères, README

**Fichiers :** Modifier `docs/superpowers/specs/README.md` (suites constatées, sous « Points à trancher » ; sinon rien).

- [ ] `make poids` vert, `/recherche` compris ; comparer à la référence de l'étape 0 et noter les chiffres. La 404 n'est
  pas mesurée (`make poids` refuse un 404) : dire les octets du champ d'après l'écart des autres pages.
- [ ] Journaux : chercher une chaîne unique (`zzjournalsept`) par la page (avec et sans JavaScript), par le champ de la
  404, par l'API, avec une valeur trop longue et après le 429 ; lire
  `docker compose -p fbse-ag-5-ouverture logs --since 10m` : la chaîne n'y figure **nulle part**. Sinon arrêt, issue
  `etat:bloque` : la confidentialité 0.12 serait fausse.
- [ ] Contrôle visuel aux cinq largeurs, FR et EN (en-tête, 404, recherche et ses états) ; comparer à
  `design/screens/L6-utilitaires/Recherche et 404.jpg` (34a, 34b, 35a, 35b) à 375 et 1440 ; lister les écarts (dont un
  bouton en icône sur la 404 si `SearchBox` n'en a pas à texte).
- [ ] Parcourir le tableau ; un critère sans preuve est complété (dans le lot) ou signalé :

| Critère du § 9 | Prouvé par | Contrôle du lot 5 |
|---|---|---|
| 1. Termes, résultat et ordre attendus | 1 (moteur, ordre, correction) | « les termes du § 9 », « tekan » |
| 2. Non affichable, brouillon, dépublié : résultats, totaux, corrections, dès la requête suivante | 1 (« avec et sans », retrait), 2 | « non affichable », « brouillon et dépublié » |
| 3. `%`, `_`, guillemets, 80, un caractère | 1, 2, 4 | « saisies limites » |
| 4. Frappe rapide ; clavier, lecteur d'écran, sans JavaScript | 3, 4 (`recherche.spec.ts` : annulation, annonce) | tâche 4, « de l'en-tête à la fiche », axe |
| 5. Temps du § 7 ; aucun terme dans les journaux | 1 (volume), 2 (journaux) | lecture des journaux |
| 6a. Captures 375 et 1440, aucun débordement, FR et EN | 3, 4 | contrôle visuel, parcours |
| 6b. `make poids` vert, type standard | 4 (`recherche.json`) | `make poids` |
| 6c. WCAG 2.1 AA | 3, 4 | parcours aux cinq largeurs |
| 6d. `ci-ok` vert, 100 % du code modifié | tous | tâche 7, PR |

« Moins d'une seconde en 3G » (§ 1) : sans test, le dire au rapport.

- [ ] Cocher ; commit `docs(specs): note les suites de la recherche` s'il y a une note.

---

### Tâche 7 : vérification du lot

- [ ] `make format`, `make lint`, `make typecheck`, `make check-generated`, `make migrations-check` verts.
- [ ] `make test-cible T="apps/web/src apps/api/apps/legal"`, puis `make coverage-diff BASE=feature/recherche` (100 %).
- [ ] Avec le jeton e2e : `make e2e-fixtures`, puis `make e2e` complet ; un 429
  est signalé, jamais contourné.
- [ ] `make poids`.
- [ ] Périmètre : `make devteam-perimetre LOT=5-ouverture PLAN=docs/superpowers/plans/recherche/5-ouverture.md BASE=origin/feature/recherche` ;
  attendu : « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, poids avant et après,
  critères du § 9 sans preuve, points à signaler.
