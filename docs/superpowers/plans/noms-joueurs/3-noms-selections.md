# Nom des joueurs dans l'effectif d'une sélection — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : sur la page d'une sélection, le nom de chaque joueur s'affiche sous son pseudo quand l'API le donne.

**Architecture** : `Effectif.tsx` rend `effectif[].nom` tel que reçu, sans rien décider. Une classe SCSS de plus, puis
des parcours sur les pages de démonstration.

**Stack** : Next.js (composants serveur), SCSS natif, Vitest, Playwright.

**Spec** : `docs/superpowers/specs/2026-12-26-3b-bis-noms-joueurs.md` (§ 4, 6 et 14 ; le § 14 fait autorité). Plan de la
mission `noms-joueurs`, lot 3 sur 4.

## Exécution

- **Mission** : `noms-joueurs` · **Issue** : (à renseigner)
- **Branche** : `feature/noms-joueurs-3-noms-selections` · **Base** : `feature/noms-joueurs` · **Profil** : complet
- **Dépendances** : `1-noms-api`, fusionné dans la base avant de démarrer (contrat, schéma régénéré, démonstration).
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne, en français,
  Conventional Commits, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon, aucun commit
  sans demande explicite. Jamais de commit sur la branche d'intégration ni sur une branche protégée, jamais de `--force`,
  jamais de `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Le nom dans l'effectif · `feature/noms-joueurs-3-noms-selections`
- [ ] **Tâche 2** Style, parcours de bout en bout et contrôle visuel
- [ ] **Tâche 3** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours
de tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la prochaine
étape.

## Fichiers du lot (exclusifs)

- `apps/web/src/app/[langue]/(site)/selections/**`
- `apps/web/e2e/tests/selection.spec.ts`
- `apps/web/e2e/tests/selections.spec.ts` (rien à changer : à rejouer)
- `docs/superpowers/plans/noms-joueurs/3-noms-selections.md` (ce plan : Avancement)

## Fichiers en lecture seule

- `apps/web/src/api/selections.ts`, `selections.test.ts`, `schema.d.ts` (lot 1 ; le type de `nom` vient du schéma)
- `apps/web/src/styles/**` (lot 2) : un token manquant se signale
- `apps/api/apps/{selections,joueurs}/**` (lot 1), dont `mineurs.py` et les deux `demo.py`
- `apps/web/e2e/outils/**`, `apps/web/poids/**`, `scripts/poids-plafonds.json`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**. Aucune fiche `docs/composants/` n'est concernée :
l'effectif d'une sélection est un bloc de page, sans fiche.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code ; couverture de 100 % du code modifié.
- Aucun mock de la base ni de l'ORM ; fabriques pour les données ; ni `retry` ni attente fixe.
- Ne pas changer le code de production pour faire passer un mauvais test : le signaler.
- Aucune donnée réelle (dépôt public). Toutes les commandes passent par `make`.
- Tokens existants seulement ; BEM ; composant serveur ; contraste ≥ 4,5:1 ; plafonds de poids inchangés.
- **Le site ne décide rien** : aucun test de catégorie, de mineur ou de `joueur === null` pour afficher le nom.

## Points de revue

1. `nom === null` : ni élément, ni ligne vide, ni tiret, ni attribut. Le HTML d'une ligne sans nom est celui d'avant le lot.
   Aucun texte ni classe ne distingue un nom absent d'un nom retenu.
2. Le nom est hors du lien : le texte du lien reste le seul pseudo.
3. Palmarès (pseudo seul), staff, titre, description, aperçus de partage et `alt` : inchangés.
4. La classe est `p-selection__nom-joueur`. **`p-selection__nom` existe déjà** (nom d'un membre du staff) : ne pas la
   réutiliser.
5. Le nom n'est ni traduit, ni mis en capitales ; il est identique en français et en anglais.

Pour l'interface : un test de bout en bout **et** un contrôle visuel à 375, 768, 1024, 1440 et 1920 px.

## Données de démonstration utilisées

Une ligne est retenue si le joueur est mineur, masqué ou inscrit dans une sélection Jeunes ; un seul retenu et l'API met
`nom: null` pour tout l'effectif. D'après `apps/joueurs/demo.py` et `apps/selections/demo.py` :

| Adresse | Effectif | Noms |
|---|---|---|
| `/selections/tekken-8-open` | Zangbéto, Kpakpato, Ayaba, Mawuena, Sèna : tous affichables | montrés |
| `/selections/street-fighter-6-open`, `/ea-fc-27-open`, `/mlbb-open` | tous affichables | montrés |
| `/selections/clash-royale-feminin` | Reine_CR, Ablawa (majeures), **Lys (mineure)** | aucun |
| `/selections/ea-fc-27-jeunes` | Dossou_FC, Mini_Striker, Kiki229 (mineurs, donc sans nom enregistré) | aucun |

Valeurs attendues du lot 1 (à vérifier au démarrage, par l'API) :

- **Kpakpato = « Rodrigue Ahouansou »** (sûr, spec § 10).
- **Reine_CR = « Carine Quenum »** et **Ablawa = « Mireille Houéto »** : sans ces noms, le contrôle de
  `clash-royale-feminin` ne prouverait rien. Le test les lit sur `/api/v1/joueurs/{reine_cr,ablawa}`.
- Zangbéto = « Arnaud Kpadonou », Sèna = « Prisca Adjovi » : lus par l'API, non figés dans les tests.
- Dans ce même effectif de `tekken-8-open`, **Mawuena n'a pas de nom** et **Ayaba a un nom très long** (« Marie-Bénédicte
  Oluwaféyisayo Houéfa Hounkpatin-Tossavi N'Tcha-Kpodjinou ») : les relire au contrôle visuel.

---

### Tâche 1 : le nom dans l'effectif

**Fichiers :**
- Modifier : `apps/web/src/app/[langue]/(site)/selections/[slug]/Effectif.tsx`
- Test : `[slug]/Effectif.test.tsx`, `[slug]/page.test.tsx`

**Interfaces :**
- Consomme : `Selection['effectif'][number].nom: string | null` (lot 1).
- Produit : `<span class="p-selection__nom-joueur">{nom}</span>`, entre `.p-selection__pseudo` et `.p-selection__role`,
  seulement si `nom !== null`. Signatures de `Effectif` et `composition` inchangées.

Le lot 1 a déjà ajouté `nom` aux jeux d'essai de ces tests ; garder `nom: null` par défaut dans `joueur()`.

- [ ] **Étape 1** : écrire les tests, les voir échouer
  (`make test-cible T="apps/web/src/app/[langue]/(site)/selections"`).
  - `Effectif.test.tsx` :
    - « le nom sous le pseudo, avant le rôle (fr et en) » : `textes(ligne)` vaut
      `['Kpakpato', 'Rodrigue Ahouansou', 'Titulaire']` en français, le statut anglais venant du
      dictionnaire en anglais ; la ligne contient
      `<span class="p-selection__nom-joueur">Rodrigue Ahouansou</span>` ;
    - « le nom reste hors du lien » : avec `joueur: 'kpakpato'`, la ligne contient
      `href="/joueurs/kpakpato">Kpakpato</a></span><span class="p-selection__nom-joueur">` ;
    - « sans nom : aucun emplacement » : le paragraphe vaut exactement
      `<p class="p-selection__identite"><span class="p-selection__pseudo">Zangbéto</span><span class="p-selection__role">Titulaire</span></p>` ;
    - « deux joueurs du même nom » : deux lignes, chacune avec le nom.
  - `page.test.tsx` :
    - « le nom est dans l'effectif, pas dans le palmarès ni les métadonnées » : servir `SELECTION` avec un nom inventé
      sur Zangbéto ; le nom est dans `.p-selection__effectif`, absent de `.c-palmares` (qui garde `Zangbéto`) et de
      `generateMetadata` ;
    - « sélection Jeunes aux valeurs nulles » : ajouter `nom: null` à `sans` et `nom-joueur` au motif refusé ; le texte
      attendu reste `Effectif Dossou_FC Titulaire Kiki229 Remplaçant`.
- [ ] **Étape 2** : ajouter `nom` à la déstructuration de `LigneJoueur` et rendre l'élément.
- [ ] **Étape 3** : mêmes tests et `make typecheck` verts ; cocher ; commit
  `feat(web): affiche le nom des joueurs dans l'effectif d'une sélection`.

---

### Tâche 2 : style, parcours de bout en bout et contrôle visuel

**Fichiers :**
- Modifier : `apps/web/src/app/[langue]/(site)/selections/[slug]/selection.scss`
- Test : `apps/web/e2e/tests/selection.spec.ts`

**Interfaces :**
- Consomme : la classe de la tâche 1, la démonstration du lot 1, `GET /api/v1/selections/{slug}` et
  `GET /api/v1/joueurs/{slug}`.
- Produit : les captures `resultats/captures/selection-{fr,en}-*.png` (existantes) et `selection-nom-long-*.png`.

Chaque test s'exécute aux cinq largeurs (projets Playwright) : ne pas forcer de taille.

- [ ] **Étape 1** : écrire les tests.
  - Constantes : `const RETENUES = ['reine_cr', 'ablawa'];`,
    `const nomsAffiches = (page: Page) => page.locator('.p-selection__nom-joueur');`.
  - Test existant « tous les blocs de 26a » : `morceaux(joueur(page, 'Kpakpato'))` vaut
    `['Kpakpato', 'Rodrigue Ahouansou', 'Titulaire · capitaine', '3 sélections · 2e national']` ; aucun
    `.c-palmares__ligne` ne contient « Rodrigue Ahouansou ».
  - « effectif affichable : les noms de l'API sous les pseudos (fr, en) », `tekken-8-open` :
    - `nomsAffiches.allTextContents()` égale les `nom` non nuls de l'API, dans l'ordre (au moins un) ;
    - le texte de chaque `.p-selection__profil` égale le `pseudo` de l'API (le nom n'y est pas) ;
    - sur chaque ligne nommée, le nom est sous le pseudo (`y` supérieur) et sa `font-size` calculée est **plus petite**
      que celle du pseudo.
  - « un joueur retenu : aucun nom, HTML brut compris (fr, en) », `clash-royale-feminin` :
    - `nom` non nul sur `/api/v1/joueurs/{reine_cr,ablawa}?langue=fr` (prouve que les noms existent) ;
    - `effectif[].nom` de la sélection : `null` partout ;
    - `(await request.get(adresse)).text()` ne contient ni ces noms, ni le nom de famille seul, ni `nom-joueur` ;
    - `nomsAffiches` compte 0.
  - « Jeunes : aucun nom », `ea-fc-27-jeunes`, fr et en : `nom` `null` partout, 0 élément, HTML brut sans `nom-joueur`.
  - Test « la sélection Jeunes : pseudos et statut seuls » : inchangé (deux morceaux par ligne).
  - Test « balises d'aperçu » : ajouter `Ahouansou` au motif refusé dans `og:description`.
  - « un nom de joueur très long reste dans sa carte » (`tekken-8-open`, après `attendreHydratation`) : écrire dans le
    premier `.p-selection__nom-joueur`
    `'Marie Ahouéfa Bernadette Houénoukpo Akplogan Dossou Gbènoukpo'`, dans le dernier `'NomSansEspace'.repeat(8)` ;
    `debordement(page)` vaut 0 ; chaque boîte de nom tient dans celle de son `.p-selection__joueur` ; le premier ne coupe
    aucun mot (même mesure par `Range` que le test « un nom long se coupe entre les mots ») ; les textes injectés sont
    encore là ; capture pleine page `selection-nom-long-${info.project.name}.png`.
- [ ] **Étape 2** : `make e2e-fixtures`, puis `make e2e ARGS="tests/selection.spec.ts"` avec le jeton e2e. Attendu :
  **échec** sur la taille du nom (hérité, pas plus petit que le pseudo sous « lg »). Les tests « aucun nom » sont des
  gardes, verts d'emblée.
- [ ] **Étape 3**, dans `selection.scss`, après `.p-selection__pseudo` :
  `.p-selection__nom-joueur { color: $color-ink-2; @include type(label); }` (14 px, sous le pseudo de 15 puis 19 px ;
  contraste supérieur à 4,5:1 ; le retour à la ligne vient du `overflow-wrap: anywhere` de `.p-selection`).
- [ ] **Étape 4** : `make e2e ARGS="tests/selection.spec.ts tests/selections.spec.ts"` vert, dont accessibilité et zones
  tactiles existantes. Une donnée de démonstration qui manque se signale, elle ne se contourne pas.
- [ ] **Étape 5**, contrôle visuel à 375, 768, 1024, 1440 et 1920 px, FR et EN : relire `selection-{fr,en}-*.png` et
  `selection-nom-long-*.png`. Attendu : nom en gris sous le pseudo, plus petit ; aucun débordement ; cartes alignées en
  une rangée dès 1024 px ; lignes mobiles centrées sur l'avatar. Relire aussi `/selections/clash-royale-feminin` à
  375 et 1440 px : aucun trou. Corriger les défauts avec leur test d'abord. Cocher ; commit
  `test(web): contrôle les noms des joueurs sur les pages des sélections`.

---

### Tâche 3 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make format`, puis `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src/app/[langue]/(site)/selections apps/web/src/api"`.
- [ ] `make coverage-diff BASE=feature/noms-joueurs` : 100 % du code modifié.
- [ ] `make check-generated` ; `make migrations-check` : sans objet (aucune migration dans ce lot).
- [ ] e2e du lot, avec le jeton e2e du superviseur : `make e2e-fixtures`, puis
  `make e2e ARGS="tests/selection.spec.ts tests/selections.spec.ts"`. L'e2e complet est laissé à la CI de la PR.
- [ ] `make poids` vert, plafonds inchangés.
- [ ] Périmètre :
  `make devteam-perimetre LOT=3-noms-selections PLAN=docs/superpowers/plans/noms-joueurs/3-noms-selections.md BASE=origin/feature/noms-joueurs` ;
  attendu « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée, jamais le plan modifié).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
