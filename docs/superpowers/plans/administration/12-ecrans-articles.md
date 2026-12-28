# Écrans des actualités et des médias — Plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche, tests d'abord.

**Objectif** : écrire, illustrer, relire, publier et retirer un article depuis le panel, et tenir la médiathèque, sans
perdre un texte et sans rien changer pour le public.

**Architecture** : écrans sous `/admin/{actualites,medias}` sur `AdminList`, `RecordForm` (lot 9) et `Editor` (lot 11).
L'aperçu est une **route à part** du site public qui rend le même composant que la page de l'article. Envoi des fichiers
du navigateur à l'API.

**Stack** : Next.js (App Router), TypeScript, SCSS natif, Vitest, Playwright.

**Spec** : `docs/superpowers/specs/2026-12-28-6a-administration-socle-contenus.md`, §§ 7, 8, 14 et 17 (« Organisation du
travail » : elle fait autorité). Plan de la mission `administration`, lot 12 sur 18.

## Exécution

- **Mission** : `administration` · **Issue** : à compléter au lancement
- **Branche** : `feature/administration-12-ecrans-articles` · **Base** : `feature/administration` · **Profil** : complet
- **Dépendances** (à fusionner avant) : `6-api-articles`, `10-habillage`, `11-editeur`.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- Un commit par tâche (Conventional Commits en français, une ligne, sans trailer ni mention d'IA), sur la branche du lot
  seulement ; jamais de `--force` ni de `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Médias : client et envoi avec progression
- [ ] **Tâche 2** Écrans de la médiathèque
- [ ] **Tâche 3** Articles : client, heure du Bénin, liste
- [ ] **Tâche 4** Fiche d'un article
- [ ] **Tâche 5** Enregistrement automatique, reprise, versions
- [ ] **Tâche 6** Publier, programmer, retirer, supprimer
- [ ] **Tâche 7** Aperçu sur la page publique
- [ ] **Tâche 8** Parcours de bout en bout
- [ ] **Tâche 9** Vérification du lot

> Reprise : (vide)

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Envoi d'une image : `envoyerMedia` et les types de `MediaPicker` (lot 20) ; pas de `medias-envoi.ts`. « Retirer » dans `MediaPicker` vide le choix, sans supprimer l'image.
- Enregistrement automatique, `depuisEnregistrement` et `versEnregistrement` : lot 11. Ce lot n'en écrit aucun.
- Aperçu : page publique `/actualites/apercu/<jeton>` (lot 12), `no-store` et `noindex`, qui lit `GET /admin/apercu/articles/{jeton}?langue=` (lot 6) ; jeton d'une heure sans point, plus la session du panel. En 6a, l'aperçu n'existe que pour les actualités.
- Médiathèque : un rédacteur ne voit et n'emploie que les images `mediatheque`, ou la valeur déjà en place ; jamais une photo de joueur.
- Menu : `ECRANS_LIVRES` vit au lot 10 (`admin/_menu/ecrans.ts`) ; le lot 18 l'étend. `AdminMenu` le reçoit et n'a aucune liste. Les e2e des lots 12 à 15 vont aux écrans par leur adresse.
- Connexion au panel : `e2e/outils/admin*.ts` (lot 10), session enregistrée par largeur et par rôle, sans fausse adresse IP ; compte `essai-…` du lot 4. Aucun test n'active la maintenance, ne ferme un réglage commun, ni ne fige un nombre public.
- Suppression d'un brouillon jamais publié et choix du tournoi lié : routes du lot 6.

## Fichiers du lot (exclusifs)

- `apps/web/src/app/(admin)/admin/actualites/**` [nouveau]
- `apps/web/src/app/(admin)/admin/medias/**` [nouveau]
- `apps/web/src/app/[langue]/(site)/actualites/**`
- `apps/web/src/api/admin/articles*.ts` [nouveau]
- `apps/web/src/api/admin/medias*.ts` [nouveau]
- `apps/web/e2e/tests/admin/actualites.spec.ts` [nouveau]
- `apps/web/e2e/tests/admin/medias.spec.ts` [nouveau]
- `docs/superpowers/plans/administration/12-ecrans-articles.md` (ce plan : Avancement)

Les composants propres à ces écrans vivent dans leurs dossiers, avec SCSS et textes. Aucun composant partagé n'est créé.

## Fichiers en lecture seule

Sous `apps/web/` : `src/composants/**`, `src/api/**` et `src/app/**` hors les globs ci-dessus, `src/{proxy.ts,fiches,styles,
i18n}`, `e2e/outils/**`, `poids/**` ; et `apps/api/**`. Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## Contraintes globales

Test d'abord, vu en échec ; aucun mock de la base ni de l'ORM (ici : fausse API HTTP, seul `next/headers` simulé) ; code
de production jamais modifié pour un test ; 100 % du code modifié couvert ; ni `retry` ni attente fixe ; tout par `make`.
Tokens, BEM, mobile d'abord, WCAG 2.1 AA. Panel en français seul ; textes des composants client dans un `textes.ts`
voisin. Permission `CONTENUS` : sans accès 404, rôle insuffisant 403.

## Points de revue

1. Page publique inchangée (cookie, jeton, en-têtes, poids) ; un brouillon reste 404.
2. Aperçu : jeton **et** session ; `noindex`, `no-store`, `no-referrer`.
3. Heure du Bénin quel que soit le fuseau du poste ; jamais `new Date(saisie)`.
4. Texte perdu : onglet fermé, réseau coupé, session finie (l'API répond 404, pas « article disparu »), deux onglets,
   stockage plein.
5. L'enregistrement automatique ne change **jamais** ce que le public lit.
6. Envoi coupé à 90 % : fichier et saisie gardés, pas de doublon.
7. Fuite : aucune photo de joueur ni pièce dans la médiathèque (mineurs).
8. Appareil partagé : copie locale effacée après enregistrement et au bout de 7 jours.

Pour toute UI : e2e **et** contrôle visuel à 375, 768, 1024, 1440 et 1920 px.

---

### Tâche 1 : médias, client et envoi avec progression

**Fichiers :** créer `api/admin/{medias,medias-envoi}.ts` et leurs tests (chemins sous `apps/web/src/`, ici et après).

**Interfaces :**
- Consomme : client et types du lot 9 (`ListeAdmin`, `FicheAdmin`, résultat d'écriture avec 409 et 422) ; routes du lot 6.
- Produit :

```ts
export type Media = { id: number; image: ImageServie; description_fr: string; description_en: string;
  credit: string; droits: boolean; usages: { libelle: string; adresse: string | null }[] };
export function listerMedias(c: { q?: string; etat?: 'sans-description'; page?: number }): Promise<…ListeAdmin<Media>>;
export function lireMedia(id: number), modifierMedia(id, valeurs, version), supprimerMedia(id, version);
export const TAILLE_MAX = 10 * 1024 * 1024; export const TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export type Envoi =
  | { etat: 'ok'; media: Media } | { etat: 'refuse'; champs: Record<string, string[]> }
  | { etat: 'trop-gros' | 'limite' | 'session' | 'coupe' | 'annule' | 'indisponible' };
export function envoyerMedia(d: { fichier: File; description_fr: string; description_en: string; credit: string;
  droits: boolean; cle: string }, o: { progres: (part: number) => void; signal: AbortSignal }): Promise<Envoi>;
```

- `XMLHttpRequest` vers `/api/v1/admin/medias` (même origine, jamais une action Next : 1 Mo) : `FormData`, en-tête
  `X-CSRFToken` lu du cookie `csrftoken` ou `__Host-csrftoken`, **aucun délai fixe** (3G), annulation par `signal`.
- Statuts : 422 → `refuse` ; 413 → `trop-gros` ; 429 → `limite` ; 401, 403, 404 → `session` ; `error` réseau ou statut
  0 → `coupe` ; `abort` → `annule` ; reste → `indisponible`.
- `cle` : UUID tiré au choix du fichier, **rejoué** à chaque nouvel essai, pour que l'API rende l'image déjà reçue.
- Si `FileUpload` (lot 9) envoie déjà avec progression, l'employer.

- [ ] Tests, vus en échec : « poste le fichier et ses champs avec le jeton CSRF, les deux noms de cookie » ; « signale la
  progression » ; `test.each` des statuts ; « réseau coupé : coupe » ; « annuler interrompt la demande » ; « le nouvel essai
  renvoie la même cle ».
- [ ] Implémenter ; vert ; commit `feat(web): envoie les médias à l'API avec progression`.

---

### Tâche 2 : écrans de la médiathèque

**Fichiers :** créer `app/(admin)/admin/medias/{page.tsx,[id]/page.tsx,nouveau/page.tsx}`, `Importer.tsx`, `textes.ts`,
`medias.scss` et tests.

**Interfaces :** consomme la tâche 1, `AdminList`, `RecordForm`, `BilingualField`, `FileUpload`, `ConfirmDialog`,
`StatusTag`. Produit les adresses `/admin/medias`, `/admin/medias/nouveau`, `/admin/medias/<id>`.

- Liste : vignette (plus petite déclinaison, `loading="lazy"`), description ou `StatusTag` « Sans description », crédit,
  nombre d'usages ; filtre « Sans description » ; recherche ; état vide.
- Import : type et taille vérifiés au choix (10 Mo, message `role="alert"` avant tout envoi) ; description française et
  case « Droits acquis » obligatoires ; progression `<progress>` nommée, annoncée par paliers de 25 % ; « Annuler ».
  `coupe` : « L'envoi a été coupé », fichier et champs gardés, « Réessayer ». `session` : saisie gardée, lien de
  reconnexion dans un nouvel onglet. Quitter pendant un envoi avertit (`beforeunload`).
- Fiche : descriptions, crédit, droits ; section « Où elle sert » (liens) ; « Supprimer » seulement sans usage, après
  confirmation ; un usage apparu entre-temps : message de l'API, rien de supprimé.

- [ ] Tests, vus en échec : « une image sans description est signalée » ; « 10 Mo passe, un octet de plus est refusé sans
  appel » ; « sans droits cochés, rien n'est envoyé » ; « après coupure, la saisie reste et Réessayer renvoie » ; « image
  employée : pas de bouton Supprimer » ; « un faux JPG affiche le refus de l'API » ; 404 → `notFound`.
- [ ] Implémenter ; vert ; commit `feat(web): ajoute la médiathèque du panel`.

---

### Tâche 3 : articles, client, heure du Bénin, liste

**Fichiers :** créer `api/admin/{articles,articles-dates}.ts`, `app/(admin)/admin/actualites/{page.tsx,textes.ts}`, tests.

**Interfaces :**
- Consomme : lot 6 `/articles`, `/articles/{id}`, `…/versions`, `…/publication`, `…/apercu` (verbes à relever au
  lancement).
- Produit : `ArticleAdmin` (champs de `DonneesArticle` : `image` et `tournoi` en identifiants, `etat`, `publie_le`,
  `slug`, images des blocs par identifiant), `listerArticles`, `lireFicheArticle`, `creerArticle`, `enregistrerArticle`,
  `listerVersions`, `restaurerVersion`, `publierArticle(id, le: string | null, version)`, `retirerArticle`,
  `supprimerArticle`, `creerApercu(id)`.

```ts
export function versInstant(champ: string): string | null; // « 2027-01-05T09:00 » → « 2027-01-05T09:00:00+01:00 » ; forme fausse ou date impossible : null
export function versChamp(instant: string): string;        // inverse, fuseau Africa/Porto-Novo
export function etatAffiche(a: { etat: string; publie_le: string | null }, maintenant: Date):
  'brouillon' | 'programme' | 'publie' | 'retire';
```

- Liste : titre, catégorie, état (`StatusTag`, « Programmé le … à 9 h 00 » par `formaterDate` et `formaterHeure`),
  vedette, « Anglais manquant », dernière modification ; filtres état et catégorie ; « + Créer ».

- [ ] Tests, vus en échec : avec `TZ` à `America/Los_Angeles` puis `Asia/Tokyo` (`vi.stubEnv`) : « 09:00 au Bénin reste
  09:00 », « aller et retour identique », « minuit le 1er janvier ne change pas de jour » ; « 30 février : null » ;
  « publié à date future : programmé, à la seconde près : publié » ; liste : colonnes, filtres transmis, état vide.
- [ ] Implémenter ; vert ; commit `feat(web): liste les actualités dans le panel`.

---

### Tâche 4 : fiche d'un article

**Fichiers :** créer `app/(admin)/admin/actualites/{nouveau/page.tsx,[id]/page.tsx,FicheArticle.tsx,actualites.scss}`,
tests.

**Interfaces :** consomme tâche 3, `RecordForm`, `BilingualField`, `MediaPicker`, `Editor`. Produit `FicheArticle`, à
laquelle les tâches 5 à 7 s'ajoutent.

- Sections : catégorie ; titre et chapô côte à côte, bornes de `fiche.bornes` (120, 300) ; corps français et corps
  anglais (un `Editor` chacun, onglets sous 768 px) ; photo, description, légende, crédit ; signature ; vedette ;
  tournoi lié (recherche, avec « aucun »).
- Choisir une image reprend description et crédit du média, modifiables. Média sans description : avertissement près du
  champ et lien vers sa fiche (nouvel onglet) ; même règle pour `choisirImage` de l'éditeur.
- Retirer la photo vide ses textes (règle du service). Erreurs 422 près du champ et résumées, bloc désigné ; 409 par le
  dialogue de conflit du lot 9, avec auteur et heure ; rien d'écrasé.

- [ ] Tests, vus en échec : « titre et chapô imposent les bornes reçues » ; « choisir un média reprend sa description » ;
  « média sans description : avertissement » ; « le refus d'un bloc est résumé avec son numéro » ; « un 409 garde la
  saisie » ; « créer mène à `/admin/actualites/<id>` ».
- [ ] Implémenter ; vert ; commit `feat(web): écrit et corrige un article dans le panel`.

---

### Tâche 5 : enregistrement automatique, reprise, versions

**Fichiers :** créer `api/admin/articles-reprise.ts`, `app/(admin)/admin/actualites/{Reprise,Versions}.tsx`, tests ;
modifier `FicheArticle.tsx`.

**Interfaces :** consomme la tâche 4, et le mécanisme d'enregistrement du lot 11 s'il l'exporte (pas de second).

```ts
export type Copie = { base: string | null /* version de départ */; le: string; valeurs: ArticleAdmin };
export function garder(cle: string, copie: Copie): boolean;   // false : stockage refusé ou plein
export function retrouver(cle: string, maintenant: Date): Copie | null; // périmée (7 j) ou illisible : effacée, null
export function oublier(cle: string): void;
```

- Clé par article ; un article jamais créé a sa propre clé. Écriture 1 s au plus après une frappe, et tout de suite sur
  `pagehide`, `visibilitychange` (caché) et `offline`.
- Serveur : toutes les 30 s si modifié, brouillon seulement, avec `If-Match` ; la réponse rebase la version de la fiche.
  Une demande à la fois ; `online` relance. 409 : l'automatique s'arrête et le conflit s'affiche. 404 ou panne : la copie
  reste, bandeau « Non enregistré sur le serveur » avec reconnexion. État dit par un `role="status"`.
- Ouverture : copie différente du serveur → « Reprendre ma saisie » ou « Ignorer » ; base différente de la version lue →
  comparaison (le gabarit de conflit), jamais d'envoi sans choix. Copie identique : effacée.
- Stockage refusé : avertissement visible, le reste marche.
- Versions : les dix dernières (auteur, date), « Restaurer » après confirmation ; la saisie non enregistrée est gardée
  avant. Sur un article publié, la confirmation dit ce que le public verra.

- [ ] Tests à faux minuteurs, vus en échec : « écrit en 1 s » ; « `pagehide` écrit sans attendre » ; « 30 s : une demande,
  aucune si rien n'a changé » ; « publié : aucune demande » ; « 404 : copie gardée » ; « base périmée : comparaison, aucun
  envoi » ; « copie de 8 jours effacée » ; « quota dépassé : avertit » ; « restaurer demande confirmation ».
- [ ] Implémenter ; vert ; commit `feat(web): sauvegarde et reprend la saisie d'un article`.

---

### Tâche 6 : publier, programmer, retirer, supprimer

**Fichiers :** créer `app/(admin)/admin/actualites/Publication.tsx` et son test ; modifier `FicheArticle.tsx`.

**Interfaces :** consomme `publierArticle(id, le, version)`, `retirerArticle`, `supprimerArticle`, `versInstant`.

- Boutons selon `etatAffiche`. Brouillon : « Publier maintenant », « Programmer » ; « Supprimer » s'il n'a jamais été
  publié. Programmé : changer la date, publier maintenant, retirer. Publié : « Retirer » seul (ni date future, ni
  suppression). Retiré : « Republier ».
- Actions inactives tant que la saisie n'est pas enregistrée. Chacune confirme ; « Programmer » redit « le 5 janv. 2027 à
  9 h 00, heure du Bénin » ; une date passée dit que l'article paraît tout de suite à cette date.

- [ ] Tests, vus en échec : `test.each` des états et de leurs boutons ; « programmer envoie l'instant en +01:00 » ;
  « saisie non enregistrée : publier inactif » ; « refus de reprogrammation affiché ».
- [ ] Implémenter ; vert ; commit `feat(web): publie et programme les articles`.

---

### Tâche 7 : aperçu sur la page publique

**Fichiers :** créer `app/[langue]/(site)/actualites/VueArticle.tsx`, `actualites/apercu/[jeton]/page.tsx`,
`api/admin/articles-apercu.ts`, `app/(admin)/admin/actualites/Apercu.tsx`, tests ; modifier
`actualites/[slug]/page.tsx` et `FicheArticle.tsx`.

**Interfaces :**
- `VueArticle({ langue, article: Article, lien: LienCourt | null })` : `<main>`, `EnTete`, corps, `TournoiLie`, `Partage`,
  `Lies`, déplacés de `[slug]/page.tsx` sans changement.
- `lireApercu(jeton, langue)` : jeton `^[A-Za-z0-9_:-]{1,200}$` sinon `introuvable` sans appel ; `relayer<Article>` en
  `GET` (transmet la session, ne pose aucun cookie) vers la route d'aperçu du lot 6.
- Route d'aperçu (deux segments : le proxy ne lit aucun état, ni `proxy.ts` ni registre ne changent ; pas de `poids/`) :
  `force-dynamic` ; `metadata` `robots: noindex, nofollow` et `referrer: 'no-referrer'` ; `introuvable`,
  `interdit` → `notFound()` ; panne → `ErrorState`. `publie_le` toujours fourni par l'API ; `lien.code` vide : pas de
  partage. Bandeau « Aperçu — non publié » au-dessus de `VueArticle`.
- Panel : « Aperçu » (saisie enregistrée d'abord), jeton (une heure) demandé à chaque ouverture ; choix FR / EN et Téléphone /
  Ordinateur : cadre `<iframe title>` de 375 ou 1440 px (attribut `width`), réduit à l'écran ; lien « Ouvrir dans un
  onglet ».

- [ ] Tests, vus en échec : « les tests de `[slug]/page.test.tsx` passent **sans modification** » ; « la page publique ne
  lit ni cookie ni jeton » ; « aperçu et page publique rendent le même `<main>` pour le même article » ; « sans session :
  notFound » ; « jeton mal formé : aucun appel » ; métadonnées ; « aucun fichier sous `actualites/` n'importe
  `@/composants/admin` » ; anglais absent : français et mention.
- [ ] Implémenter ; vert ; `make poids` vert avec les mêmes mesures qu'avant ; commit
  `feat(web): montre l'aperçu d'un article sur sa vraie page`.

---

### Tâche 8 : parcours de bout en bout

**Fichiers :** créer `e2e/tests/admin/{actualites,medias}.spec.ts` (sous `apps/web/`).

**Interfaces :** consomme la connexion au panel des e2e du lot 10 (code lu dans Mailpit) et les comptes du lot 4.

- Chaque test crée ses médias et articles (titre unique par largeur), jamais en vedette, les publie **datés de 2000** (hors
  accueil) et les retire ou supprime à la fin ; si un test public compte les articles, le signaler.
- Contexte du panel en `timezoneId: 'Europe/Paris'` pour la programmation.

- [ ] « chaque bloc, image comprise : brouillon, aperçu, publication, correction, retrait ; le texte du `<main>` public
  égale celui de l'aperçu » ; « aperçu : `cache-control` contient `no-store`, `noindex` ; visiteur sans session : 404 ;
  `/en` » ; « programmé : 404 public, heure du Bénin affichée » ; « fermer l'onglet après frappe puis rouvrir : saisie
  reprise » ; « hors ligne (`setOffline`) puis en ligne : enregistré » ; « deux onglets : le second voit le conflit » ;
  « image sans description signalée » ; « envoi coupé (`route.abort`) puis repris : une seule image » ; « faux JPG
  refusé » ; « aucune photo de joueur dans la médiathèque ».
- [ ] Chaque écran : axe, débordement, zones tactiles, clavier, capture ; horloge de Playwright pour les 30 s.
- [ ] Vert ; contrôle visuel des captures aux cinq largeurs ; commit `test(web): couvre les actualités et médias du panel`.

---

### Tâche 9 : vérification du lot

- [ ] `make lint`, `make typecheck` ; `make test-cible T="apps/web/src/api/admin apps/web/src/app"`.
- [ ] `make coverage-diff BASE=feature/administration` : 100 %.
- [ ] `make check-generated` ; `make migrations-check` : sans objet.
- [ ] `make e2e-fixtures`, `make e2e` (jeton e2e du superviseur), `make poids` (aucun plafond relevé).
- [ ] `make devteam-perimetre LOT=12-ecrans-articles PLAN=docs/superpowers/plans/administration/12-ecrans-articles.md
  BASE=origin/feature/administration` : « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, commits, commandes et résultats, points à signaler.

Critères du § 14 couverts : article avec chaque bloc et aperçu identique ; faux JPG par l'écran ; coupure, fermeture,
deux auteurs ; 375 à 1920 px, clavier et lecteur d'écran ; poids public inchangé.

## À vérifier au lancement

- Lot 6 : verbes et corps de `/articles`, `/articles/{id}`, `…/versions` (restauration), `…/publication` (publier,
  programmer, retirer), `…/apercu` → `{ jeton }` ; `DELETE /articles/{id}` pour un brouillon jamais publié.
- Lot 6 : route de **lecture** de l'aperçu (proposé `GET /api/v1/admin/apercu/articles/{jeton}?langue=`, permission
  `CONTENUS`, forme de `ArticleSerializer`, `publie_le` non nul, `lies`, `lien`).
- Lot 6 : choix du tournoi lié (proposé `GET /api/v1/admin/articles/tournois?q=`).
- Lot 6 : `/medias` (filtre `sans-description`, `usages`, champ `cle` rejouable) ; liste limitée aux médias éditoriaux.
- Lot 3 : `enregistrer_brouillon` accepte un brouillon incomplet ; il ne change rien au contenu visible d'un publié ;
  jeton d'aperçu sans « . ».
- Lot 9 : signatures des composants ; `RecordForm` rend les valeurs en cours et accepte une version rebasée ;
  `MediaPicker` lit les médias sans dépendre de `api/admin/medias*.ts`.
- Lot 10 : mise en page `(admin)`, aide de connexion des e2e ; comptes 10 : `relayer`.
- Lot 16 : la maintenance laisse passer `/actualites/apercu/**` (et `/en/…`) à un administrateur.
