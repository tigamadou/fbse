# Lot 14 — Écrans des associations, communautés, lieux et villes — Plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche, tests d'abord, cases `- [ ]`.

**Objectif** : sous `/admin/{associations,communautes,lieux,villes}`, tenir les fiches depuis un téléphone : créer,
modifier, affilier, noter un accord, contrôler un lien, unifier les villes, en montrant avant d'écrire ce que le site
montrera.

**Architecture** : pages serveur sur `AdminList` et `RecordForm` (6a) ; lectures serveur et écritures navigateur dans
`src/api/admin/base-structures*.ts`. **Aucune règle métier dans le web.** Les gestes qui publient (affiliation, accord,
contrôle d'un lien) sont des boutons **hors du formulaire**, jamais un champ de la fiche.

**Stack** : Next.js, React, TypeScript, SCSS, Vitest, Playwright ; aucune dépendance nouvelle.

**Spec** : `docs/superpowers/specs/2026-12-28-6b-administration-competitions-base.md`, § 7, 11, 13 et 16 « Mission 6c »
(elle fait autorité) ; 3c ; 6a § 6 et 7. Mission `administration-base`, lot `14-ecrans-structures`.

**Critères du § 13** (part écrans) : rejouer une écriture d'un lieu ou d'un lien ne republie rien (tigamadou/fbse#355) ;
fusionner deux villes met à jour lieux, teams, communautés, associations (tigamadou/fbse#302) ; les contenus de la 3c se
créent sans `make demo` ; 375 à 1920 px, clavier, WCAG 2.1 AA ; poids public inchangé ; 100 % du code modifié couvert.

## Exécution

- **Mission** : `administration-base` · **Issue** : à compléter au lancement
- **Branche** : `feature/administration-base-14-ecrans-structures` · **Base** : `feature/administration-base` ·
  **Profil** : complet
- **Dépendances** (à fusionner avant) : `3-demonstration`, `7-composants-pilotage`, `16-api-structures`.
- `make` dans le worktree du lot. Les lots 8 et 9 travaillent en même temps : ne rien écrire dans leurs dossiers. Un
  commit par tâche : Conventional Commits en français, une ligne, sans trailer ni mention d'IA. Jamais sur `develop`,
  `main` ou la branche de mission, ni `--force`, ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Lectures et écritures · `feature/administration-base-14-ecrans-structures`
- [ ] **Tâche 2** Associations et pré-remplissage depuis une demande
- [ ] **Tâche 3** Communautés et contrôle des liens
- [ ] **Tâche 4** Lieux et accord du responsable
- [ ] **Tâche 5** Villes
- [ ] **Tâche 6** Bout en bout et contrôle visuel
- [ ] **Tâche 7** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher **seulement après tests verts** ; à l'interruption, noter l'étape,
les fichiers touchés et la suite sous « Reprise ».

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Une fiche n'accepte jamais `mineur`, `accord_le` ni `controle_le` : chacun a son geste, journalisé (tigamadou/fbse#355).
- Villes : écran `/admin/villes`, droit BASE seul, même si un lieu est touché (tigamadou/fbse#302).
- `POST …/apercu-public`, sans effet : ce que le public verra de la fiche saisie.
- Un lien de communauté se désigne par (communauté, `service`).
- `…/nouveau?demande=<cle>` préremplit depuis `GET /admin/demandes/{cle}`.
- Données des tests qui écrivent : `essais.py` (lot 3), chargés par `make e2e-fixtures` seul ; membre de la commission `essai-commission-<largeur>`. Aucun test ne fige un nombre public.
- `ECRANS_LIVRES`, `acces-chemins`, `ecrans.json`, liens et pastilles du menu : lot 11 seul. Les e2e vont aux écrans par leur adresse.
- La fusion de villes ne rend jamais 403 « droit des tournois » à qui a le droit BASE. Un lien s'ouvre avec `rel="noopener noreferrer"`.

## Fichiers du lot (exclusifs)

- `apps/web/src/app/(admin)/admin/associations/**` [nouveau]
- `apps/web/src/app/(admin)/admin/communautes/**` [nouveau]
- `apps/web/src/app/(admin)/admin/lieux/**` [nouveau]
- `apps/web/src/app/(admin)/admin/villes/**` [nouveau]
- `apps/web/src/api/admin/base-structures*.ts` [nouveau]
- `apps/web/e2e/tests/admin/associations.spec.ts` [nouveau]
- `apps/web/e2e/tests/admin/communautes.spec.ts` [nouveau]
- `apps/web/e2e/tests/admin/lieux.spec.ts` [nouveau]
- `docs/superpowers/plans/administration-base/14-ecrans-structures.md` (ce plan : Avancement)

Aucun composant sous `src/composants/` : les pièces propres à ces écrans restent dans leurs dossiers.

## Fichiers en lecture seule

Tout le reste, dont `apps/api/**`, `schema.d.ts`, `src/composants/**`, `src/i18n/**`, `src/styles/**`, `proxy.ts`, les
autres `src/api/admin/**` (dont `base-personnes*.ts`), `(admin)/admin/_menu/**`, `e2e/outils/**`,
`(admin)/ecrans.test.ts` (sa tolérance doit couvrir `/admin/villes`), les pages publiques. Besoin d'y toucher →
**s'arrêter et le signaler dans l'issue**.

## À vérifier au lancement

Lire `schema.d.ts`, `src/composants/admin/**` et les plans 3, 4, 5 et 7. Un écart de nom se suit ; une **capacité
absente** arrête la tâche, sans la simuler.

Du lot 7 (signatures attendues ; composants à propriétés, sans appel propre à l'API) :

```ts
export type ApercuPublic = { visible: boolean; champs: { libelle: string; valeur: string }[];
  ajoute: string[]; retire: { libelle: string; raison: string }[]; raisons: string[] };
export function ApercuPublic(p: { apercu: ApercuPublic; titre: string }): ReactNode;
export function useConfirmationPublique<T>(charger: (valeurs: T) => Promise<ApercuPublic | null>):
  { avantEnregistrer(valeurs: T): Promise<boolean>; dialogue: ReactNode };
export function ChampVille(p: { nom?: string; departement: string; libelle: string;
  charger(departement: string): Promise<string[]> }): ReactNode;
export function MergePreview(p: { garde: Cote; fondu: Cote; champs; reprises: { libelle: string; nombre: number }[];
  conflits: string[]; onInverser?(): void; onFusionner(): Promise<Issue> }): ReactNode;   // villes : champs vide
```

- `useConfirmationPublique` : dialogue « Ce que le site montrera » à la création, ou si `ajoute` ou `retire` n'est pas
  vide ; `charger` rend `null` en panne → `false`, rien n'est envoyé.

Du lot 5, sous `/api/v1/admin`, écritures avec `If-Match` hors création :

- `GET|POST associations`, `GET|PUT associations/{id}` (avec `teams: {id, nom}[]`), `POST|DELETE
  associations/{id}/affiliation` ; création non affiliée, `PUT` ne change pas `publiee`.
- `GET|POST communautes`, `GET|PUT communautes/{id}`, `communautes/options` ; liens `{ service, adresse, precision_*,
  controle_le, a_refaire }`. `GET communautes/liens?etat=a-controler|a-refaire` ; `POST
  communautes/{id}/liens/{service}/ouverture` → `{ adresse }`, puis `…/controle`. **Un lien s'adresse par son
  `service`** ; `controle_le` est refusé dans l'écriture d'une fiche.
- `GET|POST lieux`, `GET|PUT lieux/{id}`, `POST lieux/{id}/accord { facon: 'courriel'|'ecrit'|'telephone' }` ;
  `accord_le` est refusé dans l'écriture d'une fiche.
- `GET villes?departement=` → `{ ville, departement, lieux, teams, communautes, associations }[]` ; `POST
  villes/fusion/apercu { departement, de, vers }` → `{ version, touches: {type, id, nom}[] }` ; `POST villes/fusion`
  avec cette version. Droit `base`, plus `tournois` si un lieu est touché (403).
- `POST <domaine>/apercu-public` et `<domaine>/{id}/apercu-public`, sans effet → `ApercuPublic` (**demandé au lot 5,
  absent de son plan à la rédaction**).
- Lot 4 : `GET demandes/{cle}` → `message: { nom, courriel, objet, texte, … } | null`.
- 6a : `lireAdmin`, `appeler`, `ecrireFiche`, `AdminList`, `ConfirmDialog`, `StatusTag`, `SortableList`, `RecordForm`
  (`avantEnregistrer`, `apercu`, `useFiche`), `BilingualField`, `MediaPicker`, `connecterAuPanel`.
- Lot 3 : `essais.py` (`essai-lieu-L`, « Essai L · liens », `essai-asso-L`, villes « Essai Ville L » et « Essai-Ville
  L »), tous non publiés.

## Contraintes globales

- Test d'abord, vu en échec. Aucun mock de la base, de l'ORM ni de `fetch` (fausse API `node:http`) ; fabriques. Ne pas
  plier le code à un mauvais test : le signaler. 100 % du code modifié. Ni `retry` ni attente fixe. Tout par `make` ;
  jamais `test-cible` et `coverage-diff` en même temps.
- Panel en français seul : textes dans un `textes.ts` voisin ; contenus FR et EN côte à côte.
- Composants serveur par défaut ; tokens existants ; BEM `p-admin-<domaine>` ; mobile d'abord ; cibles ≥ 44 px ; statut
  toujours écrit en mot. Liens en `<a>`, jamais `Link` ni `router.push` depuis une fiche. `[id]` non entier : 404 sans
  appel.
- Aucun contact dans un journal, une adresse ou un titre de page.
- `ECRANS_LIVRES`, `acces-chemins`, menu, droits par chemin et `ecrans.json` : lot 11. Les e2e vont aux écrans par leur
  adresse.

## Points de revue

1. **Publication involontaire** (#355) : double clic, envoi rejoué, « retour » du navigateur, fiche inchangée
   enregistrée : rien n'est republié. Aucun champ caché `accord_le` ni `controle_le`.
2. **Lien non ouvert validé** : le second bouton dépend de la réponse de l'API, pas du seul clic.
3. **Fusion de villes** : sens sans ambiguïté, aperçu périmé refusé, jamais en un geste.
4. **Aperçu en panne** : rien n'est envoyé.
5. **Pré-remplissage** : aucune donnée d'une demande ne devient publique sans geste (contact de lieu sans accord,
   association non affiliée).
6. **Fuite au public** : aucune importation du panel par une page publique.

Toute UI : un test e2e **et** un contrôle visuel à 375, 768, 1024, 1440 et 1920 px.

Chemins ci-dessous sous `apps/web/src/` ; `admin/` = `app/(admin)/admin/`.

---

### Tâche 1 : lectures et écritures

**Fichiers :** créer `api/admin/{base-structures,base-structures-ecritures,base-structures-types}.ts` et tests.

**Interfaces :**
- Consomme : client de la 6a, types de `schema.d.ts` (sans `as`).
- Produit : serveur `lister<Domaine>`, `lire<Domaine>`, `listerLiens(etat)`, `lireDemande(cle)` ; navigateur une
  fonction nommée par écriture, `apercuPublic`, `villes(departement)`.

- [ ] Tests : « transmet la version en If-Match », « rend le conflit avec la fiche actuelle », « une écriture de lieu
  n'envoie jamais accord_le », « de communauté, jamais controle_le », « un identifiant non entier ou une clé non UUID
  n'appelle pas l'API ».
- [ ] Implémenter ; commit `feat(admin): lit et écrit les structures de la base`.

### Tâche 2 : associations et pré-remplissage

**Fichiers :** `admin/associations/{page,textes}`, `nouveau/{page,prefill}`, `[id]/{page,Fiche,Affiliation}.tsx`, tests.

**Interfaces :** tâche 1, `ChampVille`, `BilingualField`, `MediaPicker`, `useConfirmationPublique`. Produit
`MessageDemande` et `depuisDemande(message, domaine)`, repris par les tâches 3 et 4 (import depuis `associations/nouveau`).

- Fiche : champs de `DonneesAssociation` sans `publiee` ; `ApercuPublic`.
- « Affilier » / « Ne plus affilier », à part : le dialogue lit d'abord l'aperçu et les teams touchées, et les nomme
  (« leur page ne citera plus ce club ») ; sans cette lecture, pas de confirmation.
- `nouveau?demande=<cle>` : `GET demandes/{cle}`, message affiché à côté du formulaire et pré-remplissage modifiable :
  association `courriel` ; lieu `responsable_nom` et `responsable_courriel` ; communauté, rien (aucun champ de contact).
  Clé invalide, droit absent ou message nul : formulaire vide, dit en une phrase.
- [ ] Tests : « les teams touchées précèdent la confirmation », « lecture en panne : rien », « site sans http refusé au
  champ », « la demande préremplit les seuls champs listés », « demande interdite : formulaire vide ».
- [ ] Implémenter ; commit `feat(admin): tient les associations`.

### Tâche 3 : communautés et liens

**Fichiers :** `admin/communautes/{page,textes}`, `nouveau/page.tsx`, `[id]/{page,Fiche,Liens,Controle}.tsx`, tests.

**Interfaces :** tâches 1 et 2, `ChampVille`, `BilingualField`, `MediaPicker`, `SortableList`.

- Fiche : champs de `DonneesCommunaute` ; liens (service, adresse, précision FR et EN), un par service.
- Liste : « Non publié » ; avec le droit `liens`, section « Liens à contrôler ou à refaire » vers `[id]#liens`.
- `Controle`, un par lien enregistré, ancre `#liens`, droit `liens`, inactif si la fiche est modifiée : « Ouvrir » est
  un vrai `<a target="_blank" rel="noopener noreferrer">` sur l'adresse servie, qui déclare l'ouverture ; « Le lien mène
  au bon groupe » reste `aria-disabled` (raison liée) tant que l'ouverture n'a pas répondu 200. Échec : le dire, rien
  d'activé. 422 du contrôle : redemander « Ouvrir ». « Contrôlé le … » ; `a_refaire` : « Contrôle à refaire », le lien
  reste publié.
- Adresse changée : l'aperçu la liste dans `retire`, « retiré du site jusqu'au nouveau contrôle ».
- [ ] Tests : « le second bouton est inactif avant l'ouverture », « activé après la réponse », « ouverture en panne :
  inactif », « adresse modifiée : les deux inactifs », « changer l'adresse prévient du retrait », « à refaire signalé,
  lien toujours publié », « sans droit liens, aucun bouton ».
- [ ] Implémenter ; commit `feat(admin): tient les communautés et contrôle leurs liens`.

### Tâche 4 : lieux et accord

**Fichiers :** `admin/lieux/{page,textes}`, `nouveau/page.tsx`, `[id]/{page,Fiche,Photos,Accord}.tsx`, tests.

**Interfaces :** tâches 1 et 2, `ChampVille`, `MediaPicker`, `SortableList`, `ConfirmDialog`.

- Fiche : champs de `DonneesLieu` sans `accord_le` ; photos (douze au plus, description FR obligatoire, ordre) ;
  `ApercuPublic`.
- `Accord`, hors formulaire : état (« Accord donné le … » ou « Pas d'accord : contact non publié ») ; façon obligatoire
  sans présélection, puis « Le responsable a donné son accord aujourd'hui », confirmé avec le contact qui sera publié.
  Inactif si la fiche est modifiée ou sans contact.
- Contact modifié avec accord en cours : « L'accord sera retiré, le contact ne sera plus publié » avant écriture (par
  `retire`).
- [ ] Tests : « enregistrer deux fois n'appelle jamais la route d'accord », « sans façon, rien », « modifier un contact
  prévient avant d'écrire », « deux clics, un accord », « treizième photo refusée ».
- [ ] Implémenter ; commit `feat(admin): tient les lieux et leur accord`.

### Tâche 5 : villes

**Fichiers :** `admin/villes/{page.tsx,Villes.tsx,textes.ts,villes.scss}` et tests.

**Interfaces :** tâche 1, `MergePreview`.

- Droit `base`. Par département, chaque graphie avec ses quatre comptes ; choisir « de » et « vers » (sans
  présélection). Aperçu : fiches touchées nommées, `MergePreview` (`reprises` par type), « Inverser », confirmation.
- 409 : aperçu relu, rien d'écrit.
- [ ] Tests : « la fusion montre les fiches touchées », « même graphie : aucun envoi », « aperçu périmé : relu »,
  « inverser échange de et vers », « 403 expliqué », « sans droit base, aucune donnée ».
- [ ] Implémenter ; commit `feat(admin): unifie deux graphies d'une ville`.

### Tâche 6 : bout en bout et contrôle visuel

**Fichiers :** `apps/web/e2e/tests/admin/{associations,communautes,lieux}.spec.ts` (les villes dans `lieux.spec.ts`).

Données du lot 3 par largeur, **toutes non publiées et aucune publiée ici** ; publication et affiliation puis contrôle
sur le site : lot 11, en série.

- [ ] Lieu d'essai : accord, rechargement, enregistrement répété : date inchangée ; contact changé : accord retiré.
- [ ] Communauté d'essai : second bouton inactif, « Ouvrir » (adresse externe interceptée, onglet fermé), contrôle ;
  changer l'adresse : contrôle retiré.
- [ ] Créer une association non affiliée ; fusionner les deux graphies d'essai, fiches relues.
- [ ] À 375 px au doigt et au clavier, `zonesTropPetites`, axe, aucun débordement aux cinq largeurs, captures regardées
  (noms longs).
- [ ] `make e2e-fixtures`, `make e2e ARGS="tests/admin/<fichier>"` ; commit `test(admin): parcourt les structures`.

---

### Tâche 7 : vérification du lot

**Fichiers :** aucun nouveau (corrections dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src/api/admin apps/web/src/app/(admin) apps/web/src/composants/admin"` (étanchéité ;
  `ecrans.test.ts` toléré par le lot 7).
- [ ] `make coverage-diff BASE=feature/administration-base` : 100 % du code modifié.
- [ ] `make check-generated` ; `make migrations-check` : sans objet.
- [ ] `make e2e` avec le jeton e2e du superviseur ; `make poids` : poids public inchangé.
- [ ] `make devteam-perimetre LOT=14-ecrans-structures
  PLAN=docs/superpowers/plans/administration-base/14-ecrans-structures.md BASE=origin/feature/administration-base` :
  « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, commits, commandes et résultats ; pour les lots 9 et 11 : adresses
  (`#liens`, `?demande=`, `/admin/villes`) et droit par chemin.
