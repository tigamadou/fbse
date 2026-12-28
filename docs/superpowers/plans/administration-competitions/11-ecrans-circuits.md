# Lot 11 : Écrans des circuits et des relevés — Plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche, tests d'abord.

**Objectif** : sous `/admin/circuits`, créer et modifier un circuit, ordonner ses étapes, voir le cumul et publier ; sous
`/admin/classements`, voir le prochain relevé (qui monte, qui descend), le publier avec un motif, rattraper un relevé
manqué, relire les relevés publiés et retirer le nom d'une personne des anciens classements.

**Architecture** : pages serveur (`lireAdmin`) sur `AdminList` et `RecordForm` ; écritures depuis des composants client par
`appeler` et `ecrireFiche` (6a). Aucune règle métier dans le web : bornes, refus, statut
d'une étape, rangs et masquage viennent de l'API.

**Stack** : Next.js, SCSS, Vitest, Playwright ; sans dépendance neuve.

**Spec** : `docs/superpowers/specs/2026-12-28-6b-administration-competitions-base.md`, § 5 « Circuits et classements », 10,
13 et 16 (« Organisation du travail » ; elle fait autorité). Règles métier : spec 4c § 5 à 7. Plan de la mission
`administration-competitions`, lot `11-ecrans-circuits` sur 15.

**Critères du § 13** : circuits créés et modifiés sans `make demo` ; de 375 à 1920 px, au clavier, WCAG 2.1 AA ; poids
public inchangé ; 100 % du code modifié couvert.

## Exécution

- **Mission** : `administration-competitions` · **Issue** : à compléter au lancement
- **Branche** : `feature/administration-competitions-11-ecrans-circuits` · **Base** : `feature/administration-competitions` · **Profil** : complet
- **Dépendances** (à fusionner avant) : `2-demonstration`, `6-api-circuits`, `14-composants-preparation`.
- `make` dans le worktree du lot ; les lots 8 à 10 travaillent en parallèle.
- Un commit par tâche (Conventional Commits en français, une ligne, sans trailer ni mention d'IA) ; jamais sur `develop`,
  `main` ou la branche de la mission ; ni `--force` ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Lectures et types des circuits et des relevés
- [ ] **Tâche 2** Liste et fiche d'un circuit
- [ ] **Tâche 3** Étapes : ordre, ajout, étape déjà jouée
- [ ] **Tâche 4** Aperçu du cumul et publication
- [ ] **Tâche 5** Prochain relevé, publication et rattrapage
- [ ] **Tâche 6** Relevés publiés et retrait d'une personne
- [ ] **Tâche 7** Bout en bout et contrôle visuel
- [ ] **Tâche 8** Vérification du lot

> Reprise : (vide)

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Attend le lot 14 (`StageOrder`, `ImpactNotice`), pas le lot 7.
- Étape déjà jouée : ni retirée ni remplacée. Circuit publié : un motif est demandé si le cumul change. Un circuit brouillon jamais publié se supprime ; un circuit publié, jamais.
- Tournois réservés aux tests : `baseEssai(etat, largeur)` de `apps/web/e2e/outils/essais.ts` (lot 2), chargés par `make e2e-fixtures` seul. Aucun test ne fige un nombre public.
- `ECRANS_LIVRES`, `src/api/admin/acces-chemins.ts` et les liens du menu de la fiche : lot 12 seul. Les e2e vont aux écrans par leur adresse.
- Le retrait d'un nom a son écran. La préparation avant publication vient d'un calcul sans écriture ; un 409 la recalcule. Aucun e2e ne publie un relevé.

## Fichiers du lot (exclusifs)

Règle commune des nouveaux composants : sans objet (aucun composant partagé créé).

- `apps/web/src/app/(admin)/admin/circuits/**` [nouveau]
- `apps/web/src/app/(admin)/admin/classements/**` [nouveau]
- `apps/web/src/api/admin/circuits*.ts` [nouveau]
- `apps/web/e2e/tests/admin/circuits.spec.ts` [nouveau]
- `apps/web/e2e/tests/admin/classements.spec.ts` [nouveau]
- `docs/superpowers/plans/administration-competitions/11-ecrans-circuits.md` (ce plan : Avancement)

## Fichiers en lecture seule

Tout le reste, dont `apps/api/**`, `apps/web/src/api/schema.d.ts`, `src/api/admin/{client,types,acces}*.ts`,
`src/api/{circuits,classements}*.ts`, `src/composants/**` (gabarits 6a, composants du lot 7 et de la 4c, figés : un défaut
se signale), `src/{styles,i18n}/**`, `proxy*.ts`, `(admin)/admin/_menu/**`, `e2e/outils/**`, `package.json`, `compose*.yml`,
`docker/**`, `.env*`, `make/**`. Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

`ECRANS_LIVRES` et `permissionsRequises` sont au lot 12 : les e2e vont aux écrans par leur adresse, et chaque page traite
l'état `interdit` de `lireAdmin`.

## Contrat attendu du lot 6

Routes sous `/api/v1/admin`. Chaque écriture : journal, `If-Match` (création exceptée), droit lu en base. Circuits : droit `tournois`. Classements : droit `releves`.

| Route | Sert |
|---|---|
| `GET /circuits?q=&jeu=&saison=&publie=&page=` | `ListeAdmin<{ id, nom, jeu, categorie, saison, type, publie, faites, total, anglais_manquant }>` + choix des filtres |
| `GET /circuits/nouveau`, `GET /circuits/{id}` | `FicheAdmin<CircuitEdite>` + `choix` (jeux, types, catégories, règlements), `publie`, `apercu` |
| `POST /circuits`, `PUT /circuits/{id}` | circuit **et** étapes, une seule version ; l'ordre reçu est l'ordre enregistré |
| `GET /circuits/{id}/epreuves?q=` | tournois ajoutables (même jeu et catégorie, ni brouillon, ni annulé, libres) |
| `POST /circuits/{id}/publication` `{ code_lien? }` | publie (`circuits.services.publier`) |
| `GET /classements/releves?page=` | liste (`id, jour, fait_le, motif, auteur`), `prochain_le`, `en_retard` |
| `GET /classements/releves/prochain?jeu=&categorie=&page=` | calcul sans écriture, comparé au dernier relevé ; `version` |
| `POST /classements/releves` `{ motif }` | publie ; `If-Match` = `version` de l'aperçu ; 409 si le calcul a changé |
| `GET /classements/releves/{id}?jeu=&categorie=&page=` | lignes publiées |
| `GET /classements/retraits?q=` puis `/{joueur}` | `{ id, pseudo, retenu }` ; puis `{ releves, lignes, version }` |
| `POST /classements/retraits/{joueur}` | anonymise et masque dans la même transaction ; journal **sans pseudo** |

```ts
type EtapeEditee = { cle: string; epreuve: number | null; tournoi: string; ville_fr: string; ville_en: string;
  mois: string /* AAAA-MM ou '' */; coefficient: number; statut: 'a-venir' | 'en-cours' | 'en-direct' | 'termine' | 'annule' };
// cle : stable d'un enregistrement à l'autre (les lignes en base sont recréées) ; tournoi et statut : lecture seule
type CircuitEdite = { nom_fr: string; nom_en: string; slug: string; type: string; jeu: number | null; categorie: string;
  saison: string; bareme: { de: number; points: number }[]; etapes_comptees: number | null; reglement: number | null;
  officiel: boolean; etapes: EtapeEditee[] };
type Mouvement = { rang: number | null; rang_avant: number | null; points: number; points_avant: number | null;
  nom: string | null /* null : « Joueur non affiché » */; sens: 'monte' | 'descend' | 'stable' | 'nouveau' | 'sort' };
type Prochain = Page & { version: string; jeux: JeuCite[]; categories: string[]; bareme_modifie: boolean;
  resume: { montent: number; descendent: number; nouveaux: number; sortent: number }; lignes: Mouvement[] };
```

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base, de l'ORM ni de `fetch` (fausse API `node:http`) ;
  fabriques. 100 % du code modifié couvert. Ni `retry` ni attente fixe. Ne pas plier le code à un mauvais test.
- Jamais `test-cible` et `coverage-diff` en même temps.
- Panel en français seul (`textes.ts` voisins) ; contenus FR et EN côte à côte.
- Composants serveur par défaut, tokens, BEM, mobile d'abord. Cibles d'au moins 44 px. Sens jamais porté par la
  couleur seule. Aucun code du panel dans une page publique ; aucun fichier `poids/`.
- Navigation depuis une fiche par `<a>` (ni `Link` ni `router.push`) ; `router.refresh` permis.

## Points de revue

1. **Irréversible** (publication d'un relevé, retrait d'un nom, publication d'un circuit, adresse figée) : rien n'est
   envoyé sans confirmation ; un double geste n'envoie qu'une fois.
2. **Aperçu périmé** : 409 → aperçu rechargé, motif gardé, nouvelle confirmation ; jamais de renvoi automatique.
3. **Réseau coupé** sur une publication : on ne sait pas si elle a eu lieu ; relire la liste avant de proposer de réessayer.
4. **Mineurs et masqués** : aucun pseudo de ligne masquée dans la page ; aucun pseudo dans une adresse, la console, le
   stockage ou le titre d'un dialogue de journal. La recherche de retrait est la seule à le montrer.
5. **Étape jouée** : retrait, déplacement ou coefficient changé sont annoncés avant d'écrire.
6. **375 px** : aucune page ne défile horizontalement ; seul le cadre du cumul le fait.
7. **Dates** : `AAAA-MM` sans passer par `Date` ; heures du Bénin (`fait_le`, lundi 6 h).

Toute UI : un e2e **et** un contrôle visuel aux cinq largeurs (375, 768, 1024, 1440, 1920 px). Chemins sous `apps/web/src/`,
`admin/` = `app/(admin)/admin/`.

---

### Tâche 1 : lectures et types

**Fichiers :** créer `api/admin/circuits.ts`, `circuits-releves.ts`, `circuits-types.ts` et leurs tests.

**Interfaces :** consomme `lireAdmin`, `ListeAdmin`, `FicheAdmin`, `Page` (6a). Produit (serveur) `listerCircuits`,
`lireCircuit(id | 'nouveau')`, `listerReleves`, `lireProchain(criteres)`, `lireReleve(id, criteres)` ; les types du contrat
ci-dessus. Les lectures du navigateur (`epreuves`, `retraits`) passent par `appeler` dans leur composant.

- [ ] Tests : « ne transmet que les critères connus », « un identifiant non entier donne introuvable sans appel » (un
  `..` atteindrait une autre route), « interdit rendu tel quel », « API muette : lève ».
- [ ] Implémenter, `make typecheck` vert ; commit `feat(web): lit les circuits et les relevés pour le panel`.

### Tâche 2 : liste et fiche d'un circuit

**Fichiers :** créer `admin/circuits/{page.tsx,nouveau/page.tsx,[id]/page.tsx,FicheCircuit.tsx,Bareme.tsx,textes.ts,circuits.scss}` + tests.

**Interfaces :** consomme tâche 1, `AdminList`, `RecordForm`, `AdminField`, `BilingualField`, `useChamp`. Produit
`FicheCircuit({ fiche, choix, publie })` (client), dont `enregistrer` appelle
`ecrireFiche('POST' | 'PUT', '/circuits[/id]', valeurs, version)` ; après création, aller à `/admin/circuits/{id}`.

- Liste : recherche, filtres jeu, saison, publié ; état en toutes lettres ; progression « 2 / 6 étapes » ; « + Créer ».
- Fiche : nom FR/EN, adresse (lecture seule après création), type, jeu et catégorie (inactifs dès qu'une étape a un
  tournoi, avec la raison), saison, barème (un palier par ligne : « à partir de la place », points ; ajout, retrait),
  « étapes comptées » (vide : toutes), règlement, officiel. Aucune suppression ni dépublication (aucun service).
- [ ] Tests : « crée un brouillon et ouvre sa fiche », « chaque 422 est près de son champ et au résumé » (dont `bareme`,
  `saison`, `etapes`), « jeu et catégorie figés avec un tournoi », « ajouter puis retirer un palier garde un focus utile »,
  « un 409 montre les différences et n'écrit rien », « interdit sans le droit tournois », « aucune suppression ».
- [ ] Implémenter ; commit `feat(web): crée et modifie un circuit depuis le panel`.

### Tâche 3 : étapes

**Fichiers :** créer `admin/circuits/{Etapes.tsx,AjoutEtape.tsx,effets.ts}` + tests ; modifier `FicheCircuit.tsx`.

**Interfaces :** consomme `useChamp<EtapeEditee[]>('etapes')`, `StageOrder` (lot 7, sinon `SortableList` de la 6a),
`ConfirmDialog`. Produit :

```ts
export function effets(avant: EtapeEditee[], apres: EtapeEditee[], baremeChange: boolean): string[];
```

- Chaque ligne : numéro, tournoi ou « ville, mois » annoncé, statut en mot, coefficient (1 à la création), « Retirer ».
- **Ordre** : « Monter » et « Descendre » au clavier et au doigt, poignée à glisser au doigt ; focus gardé sur l'élément,
  position annoncée. L'ordre n'est écrit qu'à « Enregistrer » ; « Annuler » le rétablit.
- Ajout : « Un tournoi » (recherche dans `/epreuves`, fiche existante seulement ; avant la création du circuit, seules les
  annonces sont offertes, et l'écran le dit) ou « Une étape annoncée » (ville FR/EN, mois). Une annonce reçoit son
  tournoi par « Choisir le tournoi » sans changer de place.
- **Étape jouée** (`termine`, ou `en-cours`, `en-direct`) : marquée « Jouée » ou « En cours ». `avantEnregistrer` ouvre
  une confirmation si `effets` n'est pas vide : étape jouée retirée, déplacée par rapport à une autre jouée, coefficient
  changé ; barème ou « étapes comptées » changés avec une étape jouée. Texte : « Le classement cumulé sera recalculé dès
  l'enregistrement. » ; si publié : « Il est visible sur le site. » Refus : rien n'est envoyé, la saisie reste.
- [ ] Tests : « monter au clavier garde le focus et annonce », « au premier rang, rien », « l'ordre envoyé est celui
  affiché », « Annuler rétablit », `test.each` d'`effets` (déplacer une étape à venir autour d'une jouée : aucun),
  « refuser la confirmation n'envoie rien », « un tournoi déjà présent n'est pas proposé », « le mois part tel quel »,
  « après un retrait, le focus va à la ligne suivante ou à Ajouter ».
- [ ] Implémenter ; commit `feat(web): ordonne les étapes d'un circuit et avertit pour une étape jouée`.

### Tâche 4 : aperçu du cumul et publication

**Fichiers :** créer `admin/circuits/[id]/{ApercuCumul.tsx,Publication.tsx}` + tests ; modifier `[id]/page.tsx`.

**Interfaces :** consomme `apercu` de la fiche (forme `FicheCircuit` publique de la 4c), `CircuitStandings`, `Trend`,
`ConfirmDialog`, `useFiche`.

- Aperçu : le cumul **enregistré**, tel que le site le montrera (`adresseCamp` rend `undefined`). Avec une saisie en
  attente : « Enregistrez pour mettre l'aperçu à jour. » Aucune étape finie : état vide. Ligue en un tournoi : phrase « La
  page montre le tableau du tournoi. », sans tableau.
- Publier : inactif si modifiée ; confirmation (« l'adresse se fige, le circuit ne peut pas être retiré du site »), code
  court facultatif ; `appeler('POST', …, { version, corps })` ; refus affichés ; succès : `router.refresh()`.
- [ ] Tests : « inactif avec des modifications », « aucun appel avant confirmation », « code déjà pris : non publié et
  dit », « circuit publié : plus de bouton », « 409 : la fiche est relue, rien n'est renvoyé », « aperçu vide ».
- [ ] Implémenter ; commit `feat(web): montre le cumul et publie un circuit`.

### Tâche 5 : prochain relevé, publication et rattrapage

**Fichiers :** créer `admin/classements/{page.tsx,prochain/page.tsx,Mouvements.tsx,PublierReleve.tsx,textes.ts,classements.scss}` + tests.

**Interfaces :** consomme tâche 1, `ImpactNotice` (lot 7), `ConfirmDialog`, `appeler`.

- Accueil des relevés : « Prochain relevé automatique : lundi … à 6 h » ; « Voir le prochain relevé » ; si `en_retard`,
  « Le relevé de lundi n'a pas été fait » avec « Relancer le relevé » (`motif: ''`, confirmation ; un relevé du jour déjà
  pris n'est pas doublé).
- Prochain : résumé « 12 montent, 9 descendent, 3 entrent, 1 sort » ; filtres jeu et catégorie en `get` ; liste par 50,
  une **carte par ligne** sous `md` (aucun tableau large) : rang, « était 4e », points et ancien total, puis le mot
  « Monte de 2 », « Descend de 1 », « Nouveau », « Sort », « Stable » avec flèche décorative. Barème modifié : dit.
  Mention « Calculé sur les résultats d'aujourd'hui ; celui de lundi peut différer. »
- Publier maintenant : motif obligatoire (300 au plus, `bornes` si servi), confirmation qui reprend le résumé et « Un
  relevé publié ne peut plus être modifié. » ; `version` en `If-Match` ; bouton inactif pendant l'envoi. 409 : « Les
  résultats ont changé », aperçu relu, motif gardé. `indisponible` : « On ne sait pas si le relevé est parti », lien
  vers la liste, aucun renvoi automatique.
- [ ] Tests : « le sens se lit dans le mot », « une ligne masquée n'a aucun nom », « sans motif, aucun appel », « aucun
  `POST` avant confirmation, un seul au double clic », « 409 : motif gardé, aucun second envoi », « coupure : pas de
  renvoi », « le bouton Relancer n'existe que si en retard », « premier relevé : aucun “était” », « interdit sans le droit
  releves ».
- [ ] Implémenter ; commit `feat(web): montre le prochain relevé et le publie avec un motif`.

### Tâche 6 : relevés publiés et retrait d'une personne

**Fichiers :** créer `admin/classements/[id]/page.tsx`, `classements/retrait/{page.tsx,Retrait.tsx}` + tests ; modifier
`classements/page.tsx`.

**Interfaces :** consomme tâche 1 ; `ChoixJoueur` (6a lot 14) pour `GET /classements/retraits?q=` ; `ConfirmDialog`.

- Liste des relevés (`AdminList` : date, « Automatique » ou motif, auteur) ; détail en **lecture seule** (rang, joueur ou
  team, points, tournois ; filtres jeu et catégorie ; « Nom retiré » sur une ligne anonymisée), sans aucun bouton
  d'écriture, avec « Un relevé publié n'est jamais modifié. Une correction comptera au relevé suivant. »
- Retrait (lié depuis la liste, seule exception) : choisir la personne, voir « présente dans N relevés », puis
  confirmation `danger` : le pseudo est retiré de tous les anciens classements, le rang et les points restent, le joueur
  est aussi masqué sur le site, **c'est définitif**. Après succès : message sans pseudo, champ vidé. Joueurs seulement.
- [ ] Tests : « un relevé publié n'offre ni formulaire ni bouton d'écriture », « aucun appel avant confirmation »,
  « Annuler n'écrit rien et garde le choix », « zéro ligne : rien à retirer, bouton absent », « le message de succès ne
  contient pas le pseudo », « la recherche n'entre pas dans l'adresse ».
- [ ] Implémenter ; commit `feat(web): relit les relevés et retire un nom des anciens classements`.

### Tâche 7 : bout en bout et contrôle visuel

**Fichiers :** `apps/web/e2e/tests/admin/{circuits,classements}.spec.ts`.

Connexion : `connecterAuPanel` avec `essai-<largeur>` ; refus avec `essai-redacteur-<largeur>`. **Aucun e2e ne publie de
circuit, ne lance de relevé ni ne retire de nom** (état public et définitif) : ces dialogues sont ouverts puis annulés.

- [ ] `circuits.spec.ts` : créer un **brouillon** au nom unique par largeur, deux étapes annoncées, les réordonner au
  clavier puis au toucher (`hasTouch`), enregistrer, recharger : ordre tenu ; second contexte : conflit montré ; sur le
  circuit Tekken de démonstration, déplacer des étapes jouées, lire l'avertissement, **annuler** ; aperçu à douze
  étapes ou moins : le cadre défile, pas la page.
- [ ] `classements.spec.ts` : liste, prochain relevé (résumé et mots de sens), motif saisi, dialogue annulé ; relevé
  publié sans bouton ; recherche d'un retrait, dialogue annulé ; 404/403 pour le rédacteur.
- [ ] Chacun : clavier seul, `verifierAccessibilite`, zones de 44 px, aucun débordement ; regarder les captures (noms longs).
- [ ] `make e2e-fixtures`, `make e2e ARGS="tests/admin/circuits.spec.ts"`, puis `classements.spec.ts` ; commit
  `test(web): parcourt les circuits et les relevés du panel`.

### Tâche 8 : vérification du lot

- [ ] `make lint`, `make typecheck`.
- [ ] `make test-cible T="apps/web/src/api/admin apps/web/src/app/(admin)/admin/circuits apps/web/src/app/(admin)/admin/classements"`.
- [ ] `make coverage-diff BASE=feature/administration-competitions` : 100 % du code modifié.
- [ ] `make check-generated` ; migrations : sans objet.
- [ ] `make e2e` (jeton e2e du superviseur) ; `make poids` : poids public inchangé.
- [ ] `make devteam-perimetre LOT=11-ecrans-circuits PLAN=docs/superpowers/plans/administration-competitions/11-ecrans-circuits.md BASE=origin/feature/administration-competitions` : « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, commits, résultats, points à signaler.

## À vérifier au lancement

Un manque : **s'arrêter et le signaler**, sans le simuler.

- Lot 6 : routes et formes du « Contrat attendu » ; `schema.d.ts` fait foi pour les noms.
- Lot 6 : `en_retard` (aucun relevé automatique depuis le dernier lundi 6 h) et `POST` à motif vide admis dans ce seul cas.
- Lot 6 : `version` de l'aperçu (empreinte du calcul) et 409 si elle a changé ; idem pour un retrait.
- Lot 6 : `apercu` à la forme `FicheCircuit` de la 4c (`etapes`, `cumul`, `ligue`, `apres`), aussi pour un brouillon.
- Lot 7 : propriétés de `StageOrder` (éléments, `cle`, `libelle`, `onChange`, contenu de ligne) et d'`ImpactNotice`.
- Lot 2 : un circuit avec étapes jouées et à venir, deux relevés, un joueur présent dans un relevé.
- 4c lot 8 : `CircuitStandings({ fiche, langue, adresseCamp, evolution })` ; lot 7 : `Trend({ evolution, langue })`.
- 6a lots 9 et 20 : signatures des gabarits, de `RecordForm` et des clients ; conflit sur listes, type « mois ».
- 6a lot 14 : `ChoixJoueur({ libelle, chercher, exclus, onChoisir })` utilisable avec une fonction du navigateur.
- 6a lot 10 et 4 : `e2e/outils/admin.ts`, comptes `essai-<largeur>`, `essai-redacteur-<largeur>`.
- Valeurs `tournois` et `releves` dans `Moi.permissions`.
