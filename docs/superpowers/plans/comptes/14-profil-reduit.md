# Lot 14 — Profil réduit — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : le profil d'un joueur sans nom publié (mineur avec accord, ou majeur sans nom) est en `noindex`, sans
données structurées ni image de partage, sur toutes ses adresses ; l'annuaire le montre sans département et le filtre
par département ne le trahit pas.

**Architecture** : l'API décide (`indexable`, champs retenus). Le site n'a qu'une règle de métadonnées, écrite une fois
dans `joueurs/[slug]/_profil/metadonnees.ts` et appelée par les cinq pages d'un profil. L'annuaire ne change pas de code :
des tests verrouillent son rendu.

**Stack** : Next.js (composants serveur), Vitest, Playwright.

**Spec** : `docs/superpowers/specs/2026-12-28-5a-comptes.md`, § 6 « Ce qui devient public » (section « Organisation du
travail », § 16 ; elle fait autorité). Plan de la mission `comptes`, lot 14 sur 16.

## Exécution

- **Mission** : `comptes` · **Issue** : à compléter au lancement
- **Branche** : `feature/comptes-14-profil-reduit` · **Base** : `feature/comptes` · **Profil** : complet
- **Dépendances** (à fusionner avant) : `6-demonstration`, `8-api-compte`.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne, Conventional
  Commits en français, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon, aucun commit sans
  demande explicite. Jamais de commit sur `develop` ni sur une branche protégée, jamais de `--force`, jamais de
  `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Règle des métadonnées et page de base du profil · `feature/comptes-14-profil-reduit`
- [ ] **Tâche 2** Les quatre onglets à leur adresse
- [ ] **Tâche 3** Annuaire : sans département, sans décompte des écartés
- [ ] **Tâche 4** Parcours de bout en bout du profil réduit
- [ ] **Tâche 5** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher **seulement après tests verts**. Interruption : noter ici
l'étape en cours, les fichiers touchés et la suite.

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Les types de `fiche-joueur*.ts` arrivent du lot 8. Passe `reclamable` à `ProfileHeader`, qui l'accepte déjà. Redirige une ancienne adresse par `slug_successeur`.
- Aucun plan du site ici : la mission 8 en exclut les profils non indexables, et `robots.txt` ne les nomme pas.
- **À confirmer par le porteur** : l'annuaire et les pages de team, indexables, citent le pseudo d'un mineur avec accord.

## Fichiers du lot (exclusifs)

`joueurs/[slug]/reclamer/**` est au lot 13 : les chemins sont énumérés, `joueurs/**` n'est pas écrit.

- `apps/web/src/app/[langue]/(site)/joueurs/page.tsx`
- `apps/web/src/app/[langue]/(site)/joueurs/page.test.tsx`
- `apps/web/src/app/[langue]/(site)/joueurs/criteres.ts`
- `apps/web/src/app/[langue]/(site)/joueurs/criteres.test.ts`
- `apps/web/src/app/[langue]/(site)/joueurs/joueurs.scss`
- `apps/web/src/app/[langue]/(site)/joueurs/[slug]/page.tsx`
- `apps/web/src/app/[langue]/(site)/joueurs/[slug]/page.test.tsx`
- `apps/web/src/app/[langue]/(site)/joueurs/[slug]/joueur.scss`
- `apps/web/src/app/[langue]/(site)/joueurs/[slug]/_profil/**`
- `apps/web/src/app/[langue]/(site)/joueurs/[slug]/palmares/**`
- `apps/web/src/app/[langue]/(site)/joueurs/[slug]/matchs/**`
- `apps/web/src/app/[langue]/(site)/joueurs/[slug]/teams/**`
- `apps/web/src/app/[langue]/(site)/joueurs/[slug]/tournois/**`
- `apps/web/src/app/sitemap*` (réservé ; **rien n'est créé**, voir « Plan du site »)
- `apps/web/src/app/robots*` (réservé ; rien n'est créé)
- `apps/web/src/composants/PlayerDirectory/**`
- `apps/web/src/api/annuaires*.ts`
- `apps/web/src/api/fiche-joueur*.ts`
- `apps/web/src/i18n/dictionnaires/annuaires.*`
- `apps/web/e2e/tests/profil-reduit.spec.ts` [nouveau]
- `docs/superpowers/plans/comptes/14-profil-reduit.md` (ce plan : Avancement)

Aucun nouveau composant. Aucun token nouveau.

## Fichiers en lecture seule

- `apps/web/src/i18n/metadonnees.ts`, `apps/web/src/i18n/dictionnaires/fiche-joueur.*`
- `apps/web/src/composants/{ProfileHeader,Card,Table,SharePanel,ShareCard,DirectoryFilters}/**`
- `apps/web/src/app/[langue]/(site)/joueurs/[slug]/reclamer/**` (lot 13), `apps/web/src/app/[langue]/(site)/teams/**`,
  `apps/web/src/app/[langue]/(site)/tournois/**`, `apps/web/src/app/[langue]/(nu)/**`
- `apps/web/e2e/tests/{joueur,joueurs,partage}.spec.ts`, `apps/web/e2e/outils/**`
- `apps/web/src/{fiches,config,styles}/**`, `apps/web/src/proxy.ts`, `apps/web/src/api/schema.d.ts`, `apps/api/**`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## À vérifier au lancement

- `FicheJoueur` de `apps/web/src/api/fiche-joueur.ts` porte `indexable: boolean` et `reclamable: boolean`, égaux au
  schéma, **ajoutés par le lot 8** avec les objets écrits à la main (dont `ProfileHeader.test.tsx` et
  `demo/composants/c-profile-header/page.tsx`, hors de ce lot). Absents : s'arrêter avant la tâche 1.
- `joueurs/[slug]/_profil/{Profil.tsx,onglets.ts}` et les pages `{palmares,matchs,teams,tournois}/page.tsx`
  (4b, lot 15 ; 4a, lot 14), avec leur `generateMetadata` et leur usage de `metadonnees({ …, partage })`.
- Toute autre page sous `joueurs/[slug]/` ajoutée par la 4c, hors `reclamer/` : elle suit la même règle ; hors des
  globs, la signaler.
- Démonstration (lot 6) : adresse du profil **réduit** (mineur avec accord), avec en base département, photo et un
  gamertag, une team et un tournoi non Jeunes joués ; adresses du mineur sans accord et après retrait.
- L'API (lots 2 et 8) sert au profil réduit `nom: null`, `image: null`, `departement: null`, `gamertags: []`,
  `indexable: false` ; au majeur sans nom, `indexable: false`.
- `apps/api/apps/joueurs/liens.py` (lot 2) n'écrit plus le département dans le `surtitre` d'un profil réduit.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM ; l'API des tests de page est un vrai
  serveur HTTP local. Ne jamais modifier le code de production pour faire passer un mauvais test. 100 % du code modifié
  couvert. Ni `retry` ni attente fixe. Commandes par `make`.
- SCSS natif, BEM, tokens seuls, mobile d'abord, WCAG 2.1 AA, pas de nouveau `'use client'`, aucun texte en dur.
- Le site ne déduit **rien** de l'âge et ne calcule pas qui est indexable : il lit `indexable`. Aucun texte ne dit
  « mineur », « profil réduit » ni pourquoi un champ manque.

## Points de revue

1. **Une page oubliée** : un profil a cinq adresses, en deux langues ; une seule indexable ou avec `og:image` suffit à
   faire échouer le lot.
2. **Fermé par défaut** : `indexable` absent ou autre que `true` vaut « non indexable ».
3. **Signal d'âge** : le majeur sans nom et le mineur avec accord reçoivent exactement les mêmes balises.
4. **Fuites hors du HTML visible** : métadonnées, charge RSC écrite dans la page, plein écran `/qr/j/<code>` (surtitre),
   attributs `alt`.
5. **Filtre par département** : ni le joueur, ni un nombre d'écartés (« X sur Y »), ni une lettre d'index menant à lui.
6. **Blocs vides et ancres** : un profil sans photo, département, gamertags ni résultats ne laisse ni conteneur, ni titre,
   ni colonne vide, ni lien vers un `id` absent.
7. **Partage** : le bouton « Partager », le QR et le lien court restent (3b) ; seule l'image d'aperçu disparaît.

Pour toute UI : un test e2e **et** un contrôle visuel à 375, 768, 1024, 1440 et 1920 px.

## Plan du site et robots : ce que la mission 8 devra exclure

Aucun `sitemap*` ni `robots*` n'est créé ici. La mission 8 :

- hors du plan du site : `/joueurs/<slug>` **et** `/palmares`, `/matchs`, `/teams`, `/tournois`, en français et `/en`,
  de tout joueur non indexable ; liste à lire d'une source serveur (`public(joueur).nom` vide), jamais déduite par le
  site (aucune route d'aujourd'hui ni du § 16 ne la donne : à prévoir) ;
- `robots.txt` **n'interdit pas** ces adresses (le `noindex` ne serait plus lu) et n'en nomme aucune (la liste
  désignerait les mineurs) ;
- à exclure aussi : `/compte`, `/r/<code>`, `/accord/<jeton>`, `/confirmer/<jeton>`, `/mot-de-passe/<jeton>`,
  `/joueurs/<slug>/reclamer`.

---

### Tâche 1 : règle des métadonnées et page de base

**Fichiers :**
- Créer : `joueurs/[slug]/_profil/metadonnees.ts`, `metadonnees.test.ts`
- Modifier : `joueurs/[slug]/page.tsx`, `joueurs/[slug]/page.test.tsx`

**Interfaces :**
- Consomme : `metadonnees({ langue, chemin, titre, description, indexer, partage })`, `FicheJoueur.indexable`.
- Produit :

```ts
export function metadonneesProfil(
  joueur: FicheJoueur,
  page: { langue: Langue; chemin: string; titre: string; description?: string },
): Metadata;
// indexable === true : comme aujourd'hui, partage { image: null, description: pseudo, langueContenu: langue }
// sinon : indexer: false, et aucun `partage` (ni openGraph ni twitter)
```

Titre, description, canonique et `hreflang` ne changent pas. Aucune mise en page ne pose d'`openGraph` par défaut
(vérifié : `[langue]/layout.tsx`, `(site)/layout.tsx`) : sans `partage`, aucune balise n'est héritée.

- [ ] **Étape 1** : tests.
  - `indexable : openGraph et twitter avec l'image au sigle, pas de robots`.
  - `non indexable (fr, en) : robots { index: false, follow: false }, aucune clé openGraph ni twitter`.
  - `indexable absent : non indexable`.
  - `un majeur sans nom et un profil réduit : mêmes clés`.
  - page : `non indexable : métadonnées exactes, sans photo-joueur` ; `aucun script ld+json` (dans les deux cas) ;
    `profil réduit : ni département, ni gamertags, ni photo, initiales seules` ; `rien à montrer : aucun section ni div
    vide` ; `chaque href="#…" a son id`.
  - Le jeu d'essai existant « métadonnées … avec l'image du site » pose `indexable: true`.
- [ ] **Étape 2** : implémenter ; `generateMetadata` appelle `metadonneesProfil`. La panne garde son `noindex` actuel.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/app/[langue]/(site)/joueurs/[slug]"` ; cocher ; commit
  `feat(web): retire des moteurs de recherche le profil d'un joueur sans nom`.

---

### Tâche 2 : les quatre onglets

**Fichiers :** modifier `joueurs/[slug]/{palmares,matchs,teams,tournois}/page.tsx` et leurs `page.test.tsx`.

**Interfaces :** consomme `metadonneesProfil`, et la fiche que chaque page lit déjà.

Chaque `generateMetadata` garde son chemin (dont `?page=N` d'après la page servie) et passe par la règle. Une page sans
contenu garde son `noindex` (4b, décision 3), que le profil soit indexable ou non.

- [ ] **Étape 1** : tests, par page : `non indexable : robots noindex, ni openGraph ni twitter` ; `non indexable, page 2 :
  idem, canonique avec ?page=2` ; `indexable : balises inchangées` ; `aucun script ld+json`.
- [ ] **Étape 2** : implémenter. Aucune page sous `joueurs/[slug]/` (hors `reclamer/`) ne garde un appel à
  `metadonnees` avec `partage`.
- [ ] **Étape 3** : tests verts ; cocher ; commit
  `feat(web): applique la même règle à chaque onglet d'un profil sans nom`.

---

### Tâche 3 : annuaire

**Fichiers :** modifier `composants/PlayerDirectory/PlayerDirectory.test.tsx`, `joueurs/page.test.tsx`,
`api/annuaires.test.ts` ; code (`PlayerDirectory.tsx`, `joueurs/page.tsx`) seulement si un test échoue.

**Interfaces :** consomme `LigneJoueur.departement: DepartementCite | null` (déjà ainsi typé).

Une cellule sans département garde « — » et « Département inconnu » pour les lecteurs d'écran, comme pour tout joueur
qui n'en a pas : un libellé propre aux réduits les désignerait. La carte n'écrit rien. Ces tests verrouillent un
comportement existant : ils peuvent passer d'emblée.

- [ ] **Étape 1** : tests.
  - composant : `ligne réduite : pseudo, team et jeux ; aucun département, nom ni img` (tableau et cartes) ;
    `la ligne réduite et celle d'un majeur sans rien ont le même balisage`.
  - page : `filtre par département : le total écrit est celui de l'API, jamais « base »` (base 5, total 2 : ni « 5 » ni
    « 3 » dans `.p-joueurs__total`, le statut et la pagination) ; `filtre sans résultat : état vide, sans nombre` ;
    `les lettres sont celles de l'API` ; en anglais aussi.
- [ ] **Étape 2** : corriger seulement ce qui échoue.
- [ ] **Étape 3** : `make test-cible` sur les trois fichiers ; cocher ; commit
  `test(web): verrouille l'annuaire sans département des joueurs sans nom`.

---

### Tâche 4 : parcours de bout en bout

**Fichiers :** créer `apps/web/e2e/tests/profil-reduit.spec.ts`.

**Interfaces :** consomme les données du lot 6 (constantes en tête de fichier, comme `joueur.spec.ts`),
`verifierAccessibilite`, `zonesTropPetites`.

- [ ] **Étape 1** : tests (fr et en).
  - `les cinq adresses : 200, meta robots noindex, aucun meta og: ni twitter:, aucun script ld+json`.
  - `corps de la réponse (charge RSC comprise) : ni département, ni gamertag, ni adresse de photo`.
  - `un majeur sans nom (mawuena) : mêmes balises` ; témoin : `kpakpato` garde `og:image` et n'a pas de `noindex`.
  - `plein écran /qr/j/<code> et panneau Partager : sans département` ; `/j/<code>` mène au profil.
  - `annuaire : présent sans département ; absent de ?departement=<chacun des douze> ; aucun « sur N »`.
  - `page de sa team et /tournois/<adresse>/participants : le pseudo, sans département, nom ni photo`.
  - `aucune section vide, aucune ancre sans cible ; accessible ; sans débordement ; capture`.
  - `sans JavaScript : contenu et noindex présents`.
  - `mineur sans accord et après retrait : 404 sur les cinq adresses, pseudo absent du corps et de l'annuaire`.
- [ ] **Étape 2** : `make e2e-fixtures`, puis `make e2e ARGS="tests/profil-reduit.spec.ts"`. Un échec dû à l'API ou aux
  données est **signalé** au lot qui les tient, sans assouplir le test.
- [ ] **Étape 3** : contrôle visuel des captures (profil réduit et annuaire) aux cinq largeurs, contre
  `design/screens` (3a, 3b) ; cocher ; commit `test(web): parcourt le profil réduit d'un mineur`.

---

### Tâche 5 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src/app/[langue]/(site)/joueurs apps/web/src/composants/PlayerDirectory apps/web/src/api/annuaires.test.ts apps/web/src/api/fiche-joueur.test.ts"`.
- [ ] `make coverage-diff BASE=feature/comptes` : 100 % du code modifié.
- [ ] `make check-generated` et `make migrations-check` (sans objet : ni API ni modèle modifiés).
- [ ] `make e2e-fixtures`, puis `make e2e` (avec `joueur`, `joueurs`, `partage` verts), avec le jeton e2e du
  superviseur ; `make poids` vert.
- [ ] Périmètre : `make devteam-perimetre LOT=14-profil-reduit PLAN=docs/superpowers/plans/comptes/14-profil-reduit.md BASE=origin/feature/comptes` ;
  attendu « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée).
- [ ] Critères couverts (spec § 13) : « Avec accord : seulement pseudo, jeux, team, résultats … `noindex` présent » (côté
  page) ; « Sans accord, après un refus et après un retrait : rien de public » (annuaire, profil ; « plan du site » vrai
  par absence) ; « Ensemble » (375 à 1920 px, fr et en, poids, WCAG, couverture).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler (dont
  la liste « mission 8 »).
