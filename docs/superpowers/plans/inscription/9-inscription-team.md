# Lot 9 — Inscription d'une team — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord.

**Objectif** : sur `/tournois/<adresse>/inscription` (et `/en`), le capitaine du jeu ou un manager inscrit sa team,
change sa composition ou la désinscrit ; un aligné voit par quelle team il est aligné et peut se retirer.

**Architecture** : la page du lot 8 garde son cadre ; pour une épreuve « teams » (`FicheTournoi.jeux[].participants`),
elle rend un dossier privé `_team/` (composants serveur, actions, choix de la vue en fonctions pures). Les règles sont à
l'API : la page affiche ses réponses et traduit ses codes. Blocs du lot 7 (`c-lineup-picker`, `c-registration-summary`,
`c-registration-list`). Tout fonctionne sans JavaScript : liens pour choisir le jeu et la team, formulaires à action.

**Stack** : Next.js (composants serveur, actions), SCSS et BEM, Vitest, Playwright.

**Spec** : `docs/superpowers/specs/2026-12-28-5b-inscription.md` (§ 6 « Une team », 9, 12 ; § 15 « Organisation du
travail » fait autorité). Mission `inscription`, lot `9-inscription-team` sur 11.

## Exécution

- **Mission** : `inscription` · **Issue** : à compléter au lancement
- **Branche** : `feature/inscription-9-inscription-team` · **Base** : `feature/inscription` · **Profil** : complet
- **Dépendances** (à fusionner avant) : `8-page-inscription`.
- `make` dans le worktree du lot. Un commit par tâche (automatisé, sinon sur demande) : une ligne, Conventional Commits
  en français, sans numéro d'issue, sans trailer, **aucune mention d'IA**. Jamais de commit sur `develop`, `main` ou
  `feature/inscription`, ni `--force`, ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Lectures, écritures et saisie de la composition · `feature/inscription-9-inscription-team`
- [ ] **Tâche 2** Textes et choix de la vue
- [ ] **Tâche 3** Choisir sa team et l'inscrire
- [ ] **Tâche 4** Recomposer, team incomplète, désinscrire
- [ ] **Tâche 5** Être aligné et se retirer
- [ ] **Tâche 6** Bout en bout, poids, contrôle visuel
- [ ] **Tâche 7** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher **après tests verts** ; interruption : noter l'étape, les fichiers
touchés et la suite sous `> Reprise :`.

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- `Composition` gagne `inscrite`, `modifiable` et `version`. `PUT …/composition { jeu, team, titulaires, remplacants, reglement, certifie, cle, version }` crée (201) ou recompose (200), et rend `{ etat }` ; une version dépassée répond 409 `composition-changee`, vérifiée sous le verrou : un aligné qui s'est retiré n'est jamais remis sans que le capitaine le voie.
- `MonInscription.epreuves[]` gagne `retirable: boolean`, `accord_attendu: boolean` et `alignement: { team: TeamCitee; retrait_possible: boolean } | null`. `empeche: 'accord'` n'existe pas : un mineur sans accord peut demander, sans place. Les pages ne comparent aucune date.
- `DELETE …/inscription { jeu, team? }` rend 200 `{ etat }` : avec `team`, la team ; sans, le joueur connecté, ou son alignement.
- `409 { code }` devient l'état `conflit` de `relayer`, avec son code (`relais*.ts`, lot 7).
- Les tests qui écrivent emploient le tournoi et la team réservés du lot 3, et n'affirment aucun nombre d'inscrits d'un autre tournoi.

## Fichiers du lot (exclusifs)

Ceux du lot 8 :

- `apps/web/src/app/[langue]/(site)/tournois/[slug]/inscription/**`
- `apps/web/src/api/inscription*.ts`
- `apps/web/src/i18n/dictionnaires/inscription.*`
- `apps/web/e2e/tests/inscription.spec.ts`
- `apps/web/poids/inscription.json`

Composants du lot 7 (défaut ou manque vu sur la vraie page) :

- `apps/web/src/composants/RegistrationSummary/**`
- `apps/web/src/composants/LineupPicker/**`
- `apps/web/src/composants/RegistrationList/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-registration-summary/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-lineup-picker/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-registration-list/**`
- `apps/web/e2e/tests/demo/c-registration-summary.spec.ts`
- `apps/web/e2e/tests/demo/c-lineup-picker.spec.ts`
- `apps/web/e2e/tests/demo/c-registration-list.spec.ts`
- `docs/composants/c-registration-summary.md`
- `docs/composants/c-lineup-picker.md`
- `docs/composants/c-registration-list.md`

Du lot :

- `apps/web/e2e/tests/inscription-team.spec.ts` [nouveau]
- `docs/superpowers/plans/inscription/9-inscription-team.md` (ce plan : Avancement)

## Fichiers en lecture seule

`apps/api/**` (les `services.py`, `views.py`, `serializers.py`, `demo.py` d'`inscriptions` et de `teams` se lisent),
`apps/web/src/api/schema.d.ts` et les autres fichiers de `src/api/` (dont `relais*.ts`, `session*.ts`,
`fiche-tournoi*.ts`), `src/styles/**`, `src/config/**`, `src/proxy.ts`, `src/composants/{Form,Field,Button}*/**`,
`e2e/outils/**`, `scripts/**`, `docker/**`. Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## Compléments de contrat nécessaires (lots 1 et 5)

Le § 15 ne permet pas ces parcours tel quel. **Vérifier avant la tâche 1** ; un manque arrête le lot (rien n'est deviné
ni simulé côté page).

1. **Première inscription** : `PUT …/composition` inscrit la team si elle ne l'est pas, sinon la recompose. Corps
   `{ jeu, team, titulaires, remplacants, reglement, certifie, cle }`, réponse 200 ou 201, refus 409 `{ code }`.
   (`POST …/inscription` ne porte ni team ni alignés.) Composition identique à l'enregistrée : succès sans e-mail.
2. `Composition` gagne `inscrite: boolean` et `modifiable: boolean` (faux après la clôture ou le tirage ; vrai pour une
   team inscrite d'une épreuve complète, ce que `ouverte` ne dit pas).
3. `Composition.choisis` ne cite que des slugs présents dans `membres` : un aligné devenu non alignable n'y est plus.
4. `MonInscription.epreuves[]` gagne `alignement: { team: { slug; nom; tag }; retrait_possible: boolean } | null`.
5. `DELETE …/inscription` : `{ jeu, team }` désinscrit la team (capitaine, manager) ; `{ jeu }` sur une épreuve de teams
   retire **le joueur connecté** de l'alignement.
6. Souhaité : `Composition.version: string`, renvoyée par le `PUT` ; version périmée → 409 `composition`. Sans elle, un
   formulaire ouvert avant le retrait d'un aligné le remet sans le dire (à signaler dans le rapport).

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base, de l'ORM ni de `fetch` (fausse API HTTP ;
  `next/headers` seul simulé). Jamais de code de production changé pour un mauvais test. 100 % du code modifié. Ni
  `retry` ni attente fixe. Tout par `make`.
- Tokens seuls, BEM `p-inscription`, mobile d'abord ; composants serveur par défaut ; aucun texte en dur dans un
  composant client ; FR et EN ; WCAG 2.1 AA.
- **La page ne décide rien** : ni âge, ni accord, ni droit de capitaine, ni clôture calculés ici. Page privée,
  `force-dynamic`, `noindex` ; aucune réponse en cache.
- Aucune valeur de démonstration dans le code de production. Signatures du § 15 (et compléments) inchangées.

## Points de revue

1. **Membre non alignable** : une seule phrase, « Certains membres ne peuvent pas être alignés », affichée si
   `non_alignables` ; jamais de compte, de pseudo, de ligne grisée, ni de motif, y compris par les codes `age`,
   `accord`, `courriel`, `categorie` d'un envoi de team (même message neutre). Rien dans le HTML ni la charge RSC.
2. Un slug de `choisis` absent de `membres` n'est ni affiché ni renvoyé ; il ne laisse qu'un « Il manque n titulaire ».
3. **Capitaine qui change** : droits relus à chaque demande (`teams` de `MonInscription`), jamais gardés dans l'état du
   formulaire ; `?team=` étranger ignoré sans demander la composition ; ancien capitaine : 409 `non-capitaine`.
4. **Plusieurs teams** : la team soumise est celle de l'écran (champ caché) ; un changement de team ne garde aucune
   case cochée de la précédente (`key={team}`).
5. **Joueur déjà aligné ailleurs** : le refus ne nomme personne.
6. Complet : une team déjà inscrite se recompose et se désinscrit encore.
7. Double envoi et retour arrière : une inscription, un message ; un refus garde la saisie (sans JavaScript aussi).
8. Jamais de nombre d'alignés sur une page publique (4a § 6) : ce lot n'en ajoute à aucune.

Pour toute UI : test de bout en bout **et** contrôle visuel à 375, 768, 1024, 1440 et 1920 px, FR et EN.

Critères du § 12 couverts (côté page) : non-capitaine sans accès, membre non alignable ni nommé ni expliqué ; mineur sans
accord jamais proposé ; clôture ; deux envois, une inscription ; captures, FR / EN, `make poids`, WCAG, couverture.

---

Chemins des tâches sous `apps/web/src/` ; `…/inscription/` = `app/[langue]/(site)/tournois/[slug]/inscription/`.
**Fin de chaque tâche** : test vu en échec, code, `make test-cible` des fichiers touchés et `make typecheck` verts,
cocher, commit d'une ligne.

### Tâche 1 : lectures, écritures et saisie

**Fichiers :** créer `api/inscription-team.ts`, `api/inscription-team.test.ts` ; adapter les types de
`api/inscription*.ts` (lot 7) aux compléments.

**Interfaces :**
- Consomme : `relayer` (lot 10), la lecture de `MonInscription` et le traitement du 409 `{ code }` écrits par le lot 8.
- Produit :

```ts
export type SaisieComposition = { titulaires: string[]; remplacants: string[] };
export type ResultatEnvoi = { etat: 'ok' } | { etat: 'refus'; code: CodeRefus }
  | { etat: 'limite' | 'panne' | 'session' };                       // 429 ; panne ; 401
export async function lireComposition(slug: string, jeu: string, team: string):
  Promise<{ etat: 'ok'; composition: Composition } | { etat: 'non-capitaine' | 'introuvable' | 'indisponible' }>;
export async function envoyerComposition(slug: string, envoi: SaisieComposition & { jeu: string; team: string;
  reglement: boolean; certifie: boolean; cle: string; version?: string }): Promise<ResultatEnvoi>;
export async function retirerDeLEpreuve(slug: string, envoi: { jeu: string; team?: string }): Promise<ResultatEnvoi>;
export function lireSaisie(donnees: FormData): SaisieComposition;
export function manquants(c: Composition): number;   // titulaires − choisis.titulaires présents dans membres, ≥ 0
```

- [ ] Tests : adresses (`jeu`, `team` encodés), méthodes et corps exacts, sans champ de trop ; un cas par statut HTTP ;
  409 → code ; 403 et 409 `non-capitaine` → `non-capitaine` ; aucun journal ne cite un pseudo ; `lireSaisie` : ordre
  gardé, vides écartés ; `manquants` : complet 0, un slug inconnu compte comme manquant ; types prouvés contre
  `schema.d.ts`, sans `as`. Commit `feat(web): lit et envoie la composition d'une team`.

### Tâche 2 : textes et choix de la vue

**Fichiers :** modifier `i18n/dictionnaires/inscription.{fr,en}.ts` ; créer `…/inscription/_team/vue.ts` et
`vue.test.ts`, `_team/refus.test.ts`.

**Interfaces :** consomme l'épreuve de `MonInscription` et de `FicheTournoi.jeux`. Produit :

```ts
export type VueTeam =
  | { vue: 'sans-team' }                                  // teams vide
  | { vue: 'choisir'; teams: Epreuve['teams'] }           // plusieurs, aucune (ou une inconnue) dans ?team=
  | { vue: 'team'; team: Epreuve['teams'][number] };      // une seule, ou ?team= parmi elles
export function vueTeam(epreuve: Epreuve, demandee: string | undefined): VueTeam;
export function messageRefus(code: CodeRefus, textes: TextesTeam): string;
```

`alignement` s'ajoute à toute vue (tâche 5). Messages (FR ; EN au même sens, mêmes silences) :

| Cas | Texte |
|---|---|
| sans team | « Le capitaine ou un manager inscrit la team. » |
| `ferme` | « Les inscriptions sont closes. » |
| `complet` | « Complet. » |
| `tiree` | « Le tirage est fait : la composition ne change plus. » |
| `non-capitaine` | « Vous n'êtes plus capitaine ni manager de cette team pour ce jeu. » |
| `deja-inscrit`, `composition` | « Composition refusée : un joueur choisi est peut-être déjà aligné par une autre team, ou la composition a changé. Vérifiez et recommencez. » |
| `age`, `categorie`, `courriel`, `accord` | « Certains membres ne peuvent pas être alignés. » |
| effectif faux (vu avant l'envoi) | « Choisissez exactement {n} titulaires et {m} remplaçants au plus, chacun une fois. » |

- [ ] Tests : `vueTeam` pour 0, 1, 2 teams, `?team=` inconnu ; `test.each` de **tous** les `CodeRefus` ; les quatre codes
  de personne rendent exactement la même chaîne ; aucun message ne contient « mineur », « âge », « accord » ni « e-mail »
  (FR et EN) ; accords au singulier. Commit `feat(web): prépare la vue d'inscription d'une team`.

### Tâche 3 : choisir sa team et l'inscrire

**Fichiers :** créer `_team/{InscriptionTeam.tsx,ChoixTeam.tsx,FormulaireComposition.tsx,actions.ts,team.scss}` et leurs
tests ; modifier `…/inscription/page.tsx` (branche « teams ») et son test.

**Interfaces :**
- Consomme : tâches 1 et 2 ; `LineupPicker`, `RegistrationSummary`, `Form` et `ResumeErreurs`, la case du règlement, la
  clé d'envoi et la confirmation de la page du lot 8 (réemployées, pas recopiées).
- Produit : `InscriptionTeam({ slug, langue, tournoi, epreuve, team?: string })` ;
  `composer(precedent, donnees): Promise<EtatFormulaire>` (`'use server'`).

Règles :
- `choisir` : liste de liens `?jeu=&team=` (nom, tag, « inscrite » le cas échéant). Une seule team : pas de liste ;
  plusieurs : un lien « Changer de team » reste visible.
- Team non inscrite et `ouverte` fausse : état de l'épreuve (`empeche`), aucun formulaire, aucune demande de
  composition.
- Formulaire : champs cachés `jeu`, `team`, `cle`, `version` ; `LineupPicker` avec les seuls `membres` ; consigne
  « {n} titulaires, {m} remplaçants au plus » ; phrase des non alignables ; règlement, certification `feminin`,
  avertissement `meme_jour` comme pour un joueur. Moins de membres que de titulaires : la phrase « Pas assez de joueurs à
  aligner. », sans bouton.
- `composer` : `lireSaisie` ; effectif faux ou slug en double → erreur sans appel ; sinon `envoyerComposition`. Succès :
  revalidation puis confirmation du lot 8. Refus : erreur au résumé, **saisie gardée**. `session` → connexion avec
  `suite`. `limite`, `panne` : états de `Form`.

- [ ] Tests : les trois vues ; aucune composition demandée pour `sans-team`, `choisir`, épreuve close ;
  `non_alignables` vrai puis faux (phrase présente une fois, puis absente ; HTML sans autre pseudo que ceux de
  `membres`) ; envoi exact ; effectif faux sans appel ; chaque refus garde les cases ; règlement non coché ; épreuve
  « joueurs » : rendu du lot 8 inchangé. Commit `feat(web): inscrit une team à un tournoi`.

### Tâche 4 : recomposer, team incomplète, désinscrire

**Fichiers :** créer `_team/TeamInscrite.tsx` et son test ; modifier `_team/{InscriptionTeam,FormulaireComposition}.tsx`,
`actions.ts`, dictionnaires.

**Interfaces :** consomme `composition.{inscrite,modifiable,choisis}`, `manquants`, `RegistrationList`. Produit
`desinscrireTeam(precedent, donnees): Promise<EtatFormulaire>`.

Règles :
- Inscrite : « {team} est inscrite. », titulaires et remplaçants actuels.
- `manquants > 0` : avertissement `role="status"` « Il manque {k} titulaire(s). », sans nom ni raison ; si
  `modifiable`, « Complétez la composition avant la clôture. », sinon « Contactez l'organisateur. » (lien par
  `adresseDisponible('contact')`). La team reste inscrite.
- `modifiable` : formulaire prérempli des `choisis`, bouton « Enregistrer la composition » (sans règlement) ; bloc
  `<details>` « Désinscrire la team » avec bouton de confirmation (sans JavaScript).
- Non modifiable : lecture seule, aucun formulaire, « Contacter l'organisateur ».

- [ ] Tests : préremplissage ; recomposition envoyée et confirmée ; épreuve complète et team inscrite : formulaire
  présent ; non modifiable : aucun bouton ; 1 et 2 manquants, FR et EN ; aligné non alignable : ni son slug ni son
  pseudo dans le HTML ni dans l'envoi ; `ferme` et `tiree` reçus à l'envoi ; `non-capitaine` à l'envoi puis page relue :
  plus de formulaire ; désinscription : corps `{ jeu, team }`. Commit `feat(web): recompose et désinscrit une team`.

### Tâche 5 : être aligné et se retirer

**Fichiers :** créer `_team/Alignement.tsx` et son test ; modifier `InscriptionTeam.tsx`, `actions.ts`, dictionnaires.

**Interfaces :** consomme `epreuve.alignement`. Produit `meRetirer(precedent, donnees): Promise<EtatFormulaire>`.

- `alignement` non nul : « Vous êtes aligné par {nom} [{tag}]. » au-dessus de la vue (capitaine compris).
  `retrait_possible` : `<details>` « Me retirer », « La team et son capitaine sont prévenus. », confirmation ; sinon
  lien vers l'organisateur. Envoi `{ jeu }` **sans** `team` : il ne désinscrit jamais la team.
- Non capitaine et aligné : pas de « Le capitaine ou un manager… » en plus. Ni liste des autres alignés ni composition.

- [ ] Tests : aligné simple, capitaine aligné, sans alignement ; corps sans `team` ; refus `ferme`, `tiree` ; aucune
  composition demandée pour un non-capitaine ; « Mon compte » mène ici par `?jeu=` (le signaler au lot 11 si le lien
  manque). Commit `feat(web): permet à un aligné de se retirer`.

### Tâche 6 : bout en bout, poids, contrôle visuel

**Fichiers :** créer `apps/web/e2e/tests/inscription-team.spec.ts` ; compléter `inscription.spec.ts` si la branche
« teams » change une attente.

**Données** : les teams ne se créent pas par le site. Le lot 3 doit fournir, **réservées aux tests**, par largeur
(`info.project.name`) et par mode (avec, sans JavaScript) : un capitaine de deux teams, un membre avec compte, un membre
non alignable et une épreuve de teams ouverte. Absentes : le signaler, ne jamais modifier les teams de démonstration
décrites au § 11.

- [ ] Parcours, avec et sans JavaScript : connexion ; choix de team ; refus d'effectif ; inscription ; le membre se
  retire ; le capitaine voit « Il manque 1 titulaire », recompose, désinscrit (état rendu pour une relance). Le membre
  non alignable n'apparaît nulle part dans `page.content()`. Non-capitaine : aucun formulaire. FR et EN, axe, zones
  tactiles, pas de débordement, captures aux cinq largeurs (choix de team, formulaire, inscrite, incomplète).
- [ ] `make e2e-fixtures`, `make e2e` (jeton e2e) ; `make poids` vert ; commit
  `test(web): parcourt l'inscription d'une team`.

### Tâche 7 : vérification du lot

- [ ] `make lint`, `make typecheck` ; `make test-cible T="apps/web/src"` ; `make coverage-diff BASE=feature/inscription`.
- [ ] `make check-generated` ; `make migrations-check` : sans objet.
- [ ] `make e2e-fixtures`, `make e2e`, `make poids`.
- [ ] `make devteam-perimetre LOT=9-inscription-team PLAN=docs/superpowers/plans/inscription/9-inscription-team.md
  BASE=origin/feature/inscription` : « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.

## À vérifier au lancement

- Lot 5 : les six « Compléments de contrat » ci-dessus, et les noms des champs dans `schema.d.ts`.
- Lot 5 : `GET …/composition` d'un non-capitaine : 403 ou 409 `non-capitaine` ; `CodeRefus` en union dans le schéma.
- Lot 1 : codes rendus par `inscrire_team` pour un joueur déjà aligné ailleurs et pour un membre devenu non alignable.
- Lot 1 : un aligné retiré peut-il être réaligné par le capitaine (supposé : oui, et prévenu de nouveau).
- Lot 1 : droit de manager (tous les jeux de la team, ou le jeu de son passage) : la page suit `teams`.
- Lot 7 : propriétés de `LineupPicker`, `RegistrationSummary`, `RegistrationList` ; noms des champs émis (supposés
  `titulaires` et `remplacants`, un par choix) ; utilisable sans JavaScript.
- Lot 8 : découpage de `…/inscription/page.tsx`, lecture de `MonInscription`, `?jeu=`, clé d'envoi, confirmation,
  retour après connexion, noms des dictionnaires.
- Lot 8 : traitement du 409. `relayer` (5a) range tout statut inconnu en `indisponible` et perd le `code`.
- Lot 3 : les données réservées aux tests de la tâche 6.
- 4a : `FicheTournoi.jeux[].{participants,titulaires}` ; le nombre de remplaçants vient de `Composition`.
