# Mode maintenance et réglages lus par le site : plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : en maintenance, toute adresse publique et tout lien court répondent 503 avec `Retry-After` et le message
dans la langue de l'adresse ; le panel et la connexion restent joignables ; un lien d'accès pilote ouvre tout le site à
ses porteurs ; les fermetures de comptes et de réclamations, le logo et les réseaux réglés au panel se voient sur le site.

**Architecture** : l'API sert deux routes hors schéma, `site` (état public) et `site/porte` (verdict pour Caddy). Le
proxy de Next lit la première, gardée 5 s en mémoire ; Caddy interroge la seconde avant les adresses servies par Django.
Aucun fichier généré, aucune dépendance, aucun réglage, aucun token.

**Stack** : Django 6.1, Next.js (proxy, composants serveur), Caddy, pytest, Vitest, Playwright.

**Spec** : `docs/superpowers/specs/2026-12-28-6a-administration-socle-contenus.md` (§ 9, § 14 ; § 17 « Organisation du
travail » fait autorité). Plan de la mission `administration`, lot 16-maintenance, 16e de 18 lots.

## Exécution

- **Mission** : `administration` · **Issue** : à compléter au lancement
- **Branche** : `feature/administration-16-maintenance` · **Base** : `feature/administration` · **Profil** : complet
- **Dépendances** (à fusionner avant) : `4-demonstration`, `5-api-acces`, `10-habillage`.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- Un commit par tâche (Conventional Commits en français, une ligne, sans trailer ni mention d'IA). Ni `--force` ni
  `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** API : état public du site et porte pour Caddy · `feature/administration-16-maintenance`
- [ ] **Tâche 2** Lecture de l'état par le site, gardée en mémoire
- [ ] **Tâche 3** Proxy et page de maintenance
- [ ] **Tâche 4** Accès pilote
- [ ] **Tâche 5** Comptes et réclamations fermés
- [ ] **Tâche 6** Logo et réseaux lus dans les paramètres
- [ ] **Tâche 7** Caddy : liens courts et pages servies par Django
- [ ] **Tâche 8** Parcours de bout en bout et contrôle visuel
- [ ] **Tâche 9** Vérification du lot

> Reprise : (vide)

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Un réglage illisible laisse le site ouvert.
- Accès pilote : l'API rend `{ jeton }` ; l'écran montre `<site>/pilote/<jeton>`. `{ lien }` n'existe pas.
- L'aperçu `/actualites/apercu/**` et la branche `/admin` de `proxy.ts` restent ouverts pendant une maintenance.
- L'API refuse elle-même création de compte, inscription par QR et réclamation quand elles sont fermées (code `fermees`). Les lectures directes de `/api/*` ne sont pas fermées par la maintenance.
- `compose.apps.yml` : surveillance de `web` sur l'adresse de santé, **seulement si l'exception est inscrite dans l'état de la mission** ; sinon s'arrêter et le signaler.

## Fichiers du lot (exclusifs)

- `apps/web/src/proxy*.ts`
- `apps/web/src/fiches/**`
- `apps/web/src/app/[langue]/(nu)/maintenance/**` [nouveau]
- `apps/web/src/composants/SiteHeader/**`
- `apps/web/src/composants/SiteFooter/**`
- `apps/api/apps/noyau/sante.py`
- `apps/api/apps/noyau/views.py`
- `apps/api/apps/noyau/tests/test_sante*.py`
- `apps/api/apps/noyau/tests/test_views*.py`
- `apps/api/apps/noyau/tests/test_site*.py` [nouveau]
- `docker/Caddyfile`
- `apps/web/e2e/tests/maintenance.spec.ts` [nouveau]
- `apps/api/apps/noyau/urls.py` (ajout au § 17 : monte les deux routes)
- `apps/web/src/app/[langue]/(site)/layout.tsx` (ajout au § 17 : passe logo et réseaux)
- `apps/web/src/app/global-not-found.tsx` (ajout au § 17 : idem)
- `apps/web/src/app/[langue]/(site)/contact/page.tsx` (ajout au § 17 : réseaux)
- `apps/web/src/app/[langue]/(site)/contact/page.test.tsx` (ajout au § 17)
- `apps/web/poids/maintenance.json` [nouveau] (ajout au § 17 : toute page livrée a le sien)
- `docs/composants/c-site-header.md`
- `docs/composants/c-site-footer.md`
- `docs/superpowers/plans/administration/16-maintenance.md` (ce plan : Avancement)
- `compose.apps.yml`

## Fichiers en lecture seule

`apps/api/apps/{parametres,administration,liens,inscriptions,accords,comptes}/**`, `apps/api/config/**`,
`apps/web/src/{config,styles,api,i18n}/**`, `apps/web/src/app/(admin)/**`, `apps/web/e2e/playwright.config.ts`,
`compose*.yml`, `docker/*.Dockerfile`, fichiers générés. Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## À vérifier au lancement

Un nom différent s'adapte ; une capacité absente arrête la tâche et se signale.

- Lot 2 : `parametres.lecture.lire() -> Parametres` et les noms de ses champs : maintenance active, message FR et EN,
  comptes ouverts, réclamations ouvertes, nom, logo, réseaux (WhatsApp compris).
- Lot 2 : `lecture.maintenance()` rend un objet `Maintenance` (lire `.active`) ; `lecture.pilote(jeton) -> bool` (faux pour un jeton vide, inconnu ou
  révoqué) ; alphabet et longueur du jeton (supposés `token_urlsafe`, 16 à 128 caractères).
- Lot 2 : la valeur **par défaut** de la maintenance est « ouvert » ; la base neuve de production démarre fermée par une
  valeur écrite (migration), jamais par le défaut. Sinon un réglage illisible fermerait le site.
- Lot 2 : en local et en CI, une base neuve est ouverte.
- Lot 2 : `lire()` ne lève jamais pour une valeur illisible ; son cache est vidé à l'écriture.
- Lot 2 : l'API refuse elle-même création de compte, réclamation et `/i/<code>` quand c'est fermé.
- Lot 2 : `parametres.services.modifier(section, donnees, par)`, pour les tests.
- Lot 5 : `POST /parametres/maintenance/pilote` → `{ jeton }` ; le lien affiché par le lot 15 est
  `<adresse du site>/pilote/<jeton>`.
- Lot 10 : ordre et règles de `proxy.ts` sous `/admin` (404 sans rôle, `no-store`, `noindex`) ; toutes les pages d'entrée
  et d'invitation sont sous `/admin` ou `/connexion`.
- Lot 12 : aperçu sous `/actualites/apercu/<jeton>` (et `/en/…`).
- Comptes : routes `/connexion`, `/mot-de-passe-oublie`, `/mot-de-passe/<jeton>`, `/creer-un-compte`,
  `/creer-un-compte/verification`, `/joueurs/<slug>/reclamer`, `/r/<code>` ; nom du cookie de session.
- Comptes et inscription : toutes les entrées de `docker/Caddyfile` qui envoient une page publique à Django
  (`/accord/*`, `/i/*`, liens courts, autres).
- `proxy.ts` en place (limites d'envoi, `Referrer-Policy`, ajouts du lot 10) : tout est conservé.

## Contraintes globales

Test écrit d'abord, vu en échec ; aucun mock de la base ni de l'ORM ; fausse API `node:http` côté web ; ne jamais changer
le code de production pour faire passer un mauvais test ; 100 % du code modifié couvert ; ni `retry` ni attente fixe ;
`make` seulement. Composants serveur seulement : **aucun JavaScript de plus** sur les pages publiques, aucun plafond
relevé. FR / EN, mobile d'abord, BEM, tokens existants. Dépôt public : aucun jeton réel.

## Points de revue

1. **Jamais fermé par accident** : réglage illisible, API lente, en panne ou réponse inattendue → dernier état connu,
   sinon ouvert. La porte ne répond jamais autre chose que 204.
2. **Jamais ouvert par contournement** : `/admin-x`, `/connexion-x`, `/en/admin`, `/D/OTK3`, extension ajoutée, en-tête
   envoyé par le visiteur, cookie pilote faux ou révoqué.
3. **Coût** : au plus un appel par 5 s et par jeu de cookies, un seul en vol, 1 s au plus ; API morte : pas d'attente à
   chaque requête. Cookies forgés : mémoire bornée à 100 entrées.
4. **Cookie d'essai** ignoré hors local (API : seul juge).
5. **Jeton pilote** : ni dans une adresse de l'API, ni dans un journal applicatif, ni dans un `Referer`.
6. **Caddy** : le corps d'un `POST` sur `/i/<code>` et `/accord/*` arrive intact quand le site est ouvert.
7. **Cache** : aucune réponse 503 gardée ; réouverture visible en moins d'une minute.

---

### Tâche 1 : état public du site et porte

**Fichiers :** modifier `apps/noyau/views.py`, `urls.py` ; créer `noyau/tests/test_site.py`.

**Interfaces — Consomme :** `parametres.lecture.{lire, maintenance, pilote}`.

**Produit :** deux vues Django simples (`require_safe`), **hors du schéma** (comme `liens.views.aller`), `no-store`,
sans session ni authentification. Elles ne lisent que les cookies `fbse_pilote` et `fbse_essai`.

- `GET /api/v1/site` → 200
  `{ maintenance: bool, message: {fr, en}, pilote: bool, comptes_ouverts: bool, reclamations_ouvertes: bool,
  nom: str, logo: str | null, reseaux: [{cle, adresse}] }`. `maintenance` est l'état réglé, `pilote` le droit de passer.
  Un réseau sans adresse est absent.
- `GET /api/v1/site/porte` → **toujours 204** ; `X-Fbse-Ferme: 1` si maintenance et pas pilote. Toute exception :
  journalisée, 204 sans en-tête.
- **Essai, `settings.LOCAL` seulement** (précédents : faux service externe, `/demo/fiche/panne`) :
  `fbse_essai=maintenance` force `maintenance` pour ce seul porteur ; `fbse_essai=ferme` force les deux ouvertures à faux ;
  `fbse_pilote=pilote-d-essai` vaut un jeton valide. Les tests navigateur ne touchent ainsi jamais au réglage partagé.

- [ ] Tests (base et cache réels, réglages écrits par `modifier`) : `test_base_neuve_ouverte` ;
  `test_maintenance_activee_puis_levee_se_voit_aussitot` ; `test_reglage_illisible_laisse_ouvert` ;
  `test_pilote_valide_passe_revoque_non` ; `test_porte_toujours_204` (ouvert, fermé, pilote, HEAD) ;
  `test_essai_ignore_hors_local` (les trois valeurs, `override_settings(LOCAL=False)`) ;
  `test_reponses_no_store_sans_cookie_pose` ; `test_reponse_sans_secret` (aucune clé hors la liste ci-dessus) ;
  `test_la_sante_repond_200_en_maintenance` ; `test_lien_court_de_l_api_inchange`.
- [ ] Implémenter ; `make check-generated` sans écart ; commit `feat(api): expose l'état public du site`.

### Tâche 2 : lecture de l'état par le site

**Fichiers :** créer `src/fiches/site.ts`, `site.test.ts`.

**Produit (serveur seulement) :**

```ts
export type EtatSite = { maintenance: boolean; message: { fr: string; en: string }; pilote: boolean;
  comptesOuverts: boolean; reclamationsOuvertes: boolean; nom: string; logo: string | null;
  reseaux: { cle: string; adresse: string }[] };
export const SITE_PAR_DEFAUT: EtatSite;                                    // ouvert, sans logo ni réseau
export const COOKIES_SITE = ['fbse_pilote', 'fbse_essai'] as const;
export function lireSite(cookies?: { pilote?: string; essai?: string }, delai = 1000): Promise<EtatSite>;
export function reseauxDuSite(etat: EtatSite): typeof SITE.reseaux;        // noms et sigles, dont WhatsApp « WA »
export function oublierSite(): void;                                       // tests
```

- `fetch` direct comme `lireEtat`, avec le seul en-tête `cookie` recomposé des deux cookies (valeur hors
  `[A-Za-z0-9_-]{1,128}` : ignorée).
- Gardé 5 s par jeu de cookies, promesse partagée, 100 entrées au plus (au-delà, tout est oublié).
- Échec, délai, statut autre que 200, corps malformé, `API_URL` absente : dernière valeur connue, sinon le défaut ;
  l'échec est gardé 5 s aussi. Jamais d'exception.
- `maintenance` n'est vrai que pour un `true` strict.

- [ ] Tests (fausse API) : « deux lectures rapprochées, un appel » ; « relu après 5 s » (horloge fictive) ; « dix
  lectures simultanées, un appel » ; « API muette : défaut, sans nouvel appel pendant 5 s » ; « panne après une
  maintenance connue : reste fermé » ; « corps malformé : ouvert » ; « cookie invalide non transmis » ; « 101 jetons : la
  mémoire reste bornée » ; réseaux inconnus ignorés.
- [ ] Implémenter ; commit `feat(web): lit l'état public du site sans peser sur chaque requête`.

### Tâche 3 : proxy et page de maintenance

**Fichiers :** modifier `proxy.ts`, `proxy.test.ts` ; créer `fiches/portes.ts` (et test),
`(nu)/maintenance/{page.tsx,textes.ts,maintenance.scss,page.test.tsx}`, `poids/maintenance.json`.

**Produit :** `toujoursOuvert(pathname, aUneSession): boolean` (`portes.ts`).

Ordre du proxy : porte des démonstrations, `/fr` en 308, contrôles existants, **maintenance**, puis fiches (dont l'état
n'est alors pas lu). Une adresse toujours ouverte ne lit pas `lireSite`.

Toujours ouvert, et rien d'autre :

- `/admin`, `/admin/…` (sans préfixe seulement) ;
- `/connexion`, `/connexion/…`, `/mot-de-passe-oublie`, `/mot-de-passe/…`, avec ou sans `/en` ;
- `/actualites/apercu/<jeton>` **avec un cookie de session** (l'API refuse ensuite qui n'est pas administrateur) ;
- fichiers servis : `/icon.svg`, `/fonts/`, `/accueil/`, `/partage/`, `/qr/`, `/contact/qr.svg`, et `/demo/*.svg` hors
  production.

`/api`, `/media`, `/_next` sont déjà hors du proxy : santé et panel continuent.

Fermé (`maintenance && !pilote`), GET comme POST : réécriture vers `/{langue}/maintenance`, **503**,
`Retry-After: 3600`, `Cache-Control: no-store`.

Page : serveur, `force-dynamic`, `noindex`. Logo ou « FBSE », titre, message réglé, `LangSwitch`, lien « Connexion ».
Message absent : texte par défaut ; anglais absent : français avec `lang="fr"`. Retours à la ligne gardés, texte
jamais interprété en HTML. Ouvert, `/maintenance` répond 200 (mesuré par `make poids`).

- [ ] Tests : `proxy.test.ts` : la fausse API répond aussi à `/api/v1/site` (exclu de `demandes`, `oublierSite` avant
  chaque test) ; « 503 et Retry-After sur /, /tournois, /en/jeux, /inconnu, une fiche, /d/otk3, un POST » ; « aucun état de
  fiche lu en maintenance » ; table « reste ouvert » ; table « reste fermé » : `/admin-x`, `/en/admin`, `/connexion-x`,
  `/creer-un-compte`, `/actualites/apercu/x` sans session ; « API injoignable : pas de 503 » ; « /fr/x reste un 308 » ;
  « tout dossier de `public/` est ouvert » (lit le dossier) ; ajouts des lots 10 et comptes intacts. Page : FR, EN,
  repli, défaut, `<script>` échappé.
- [ ] Implémenter ; `make test-cible T="apps/web/src"` ; commit
  `feat(web): ferme le site pendant la maintenance sauf le panel et la connexion`.

### Tâche 4 : accès pilote

**Fichiers :** modifier `proxy.ts`, `proxy.test.ts`, `fiches/portes.ts`.

- `GET /pilote/<jeton>` (`[A-Za-z0-9_-]{16,128}`, sans `/en`) : `lireSite({ pilote: jeton })`, puis **303** vers `/`,
  avec `Referrer-Policy: no-referrer` et `Cache-Control: no-store`. `pilote` vrai : cookie `fbse_pilote`, `HttpOnly`,
  `SameSite=Lax`, `Path=/`, 30 jours, `Secure` en production ; faux : aucun cookie. Vaut aussi hors maintenance. Forme
  refusée : traitée comme une adresse quelconque.
- Partout ailleurs, le proxy passe `fbse_pilote` et `fbse_essai` à `lireSite`. Pendant la maintenance, les réponses
  d'un porteur ont `Cache-Control: no-store`.
- Révoquer : le cookie reste, l'API le refuse, au plus 5 s après.

- [ ] Tests : « jeton valide : 303 et cookie aux bons attributs » ; « Secure en production » ; « jeton faux : 303 sans
  cookie » ; « porteur : /tournois passe, fiches lues » ; « jeton révoqué : 503 après 5 s » ; « forme invalide : aucun
  appel avec ce jeton ».
- [ ] Implémenter ; commit `feat(web): ouvre le site aux porteurs de l'accès pilote`.

### Tâche 5 : comptes et réclamations fermés

**Fichiers :** modifier `proxy.ts`, `proxy.test.ts`, `fiches/portes.ts` ; créer
`(nu)/maintenance/ferme/[quoi]/{page.tsx,page.test.tsx}`, textes dans `maintenance/textes.ts`.

L'API refuse les envois (lot 2) ; ici, **aucun formulaire ne s'affiche**. Sur GET et HEAD, réécriture, statut 200,
`no-store`, vers `/{langue}/maintenance/ferme/{quoi}` :

| Réglage fermé | Adresses (avec ou sans `/en`) | `quoi` |
|---|---|---|
| comptes | `/creer-un-compte`, `/creer-un-compte/verification` | `comptes` |
| réclamations | `/joueurs/<slug>/reclamer`, `/r/<code>`, `/r/<code>/ecran` | `reclamations` |

`/i/<code>` (inscription par QR) est rendue par Django : lot 2. La page dit ce qui est fermé et mène à `/contact` et à
l'accueil ; `quoi` inconnu : `notFound()`. L'accès pilote n'ouvre pas ce qui est fermé. Les POST passent tels quels. Les
liens « Créer un compte » restent : ils mènent à ce message, jamais à un lien mort.

- [ ] Tests : table FR et EN ; « comptes fermés : /connexion intacte » ; « un POST n'est pas réécrit » ; « ouvert :
  aucune réécriture » ; page : deux textes, `quoi` inconnu 404.
- [ ] Implémenter ; commit `feat(web): annonce les comptes et les réclamations fermés`.

### Tâche 6 : logo et réseaux

**Fichiers :** modifier `SiteHeader.tsx`, `SiteFooter.tsx`, leurs tests et SCSS, `(site)/layout.tsx`,
`global-not-found.tsx`, `(site)/contact/page.tsx` et son test, les deux fiches `docs/composants/`.

- `SiteHeader` et `SiteFooter` **restent synchrones** (tests et démonstrations inchangés) et reçoivent
  `logo?: string | null`, `nom?: string`. Avec logo : `<img alt="">` dans le lien ou le paragraphe du sigle, nom
  accessible gardé, hauteur bornée par un token existant, largeur maximale sans décaler la barre à 375 px. Sans logo :
  texte « FBSE », HTML identique à aujourd'hui.
- La mise en page et la 404 globale appellent `lireSite()` et passent `logo`, `nom`, `reseaux={reseauxDuSite(etat)}`.
  La page de contact emploie `reseauxDuSite` au lieu de `SITE.reseaux`. Les QR gardent le sigle.
- Coordonnées : la page de contact les lit déjà dans l'API (lot 2), rien à faire ici.

- [ ] Tests : « sans logo, sortie inchangée » ; « avec logo, image et nom accessible » ; « réseaux réglés affichés au
  pied et sur le contact, aucun sinon » ; « API injoignable : sigle, page rendue » ; `global-not-found.test.tsx` reste vert
  sans modification.
- [ ] Implémenter ; commit `feat(web): affiche le logo et les réseaux réglés au panel`.

### Tâche 7 : Caddy

**Fichiers :** `docker/Caddyfile`.

Un extrait `(porte)`, importé **en tête** de chaque bloc qui envoie une page publique à Django (`@lien`, `/i/*`,
`/accord/*`, et tout autre relevé au lancement) ; le reste du bloc est inchangé, l'ensemble dans un `route` :

```
request_header -X-Fbse-Ferme
forward_auth api:8000 {
    uri /api/v1/site/porte
    copy_headers X-Fbse-Ferme
}
@ferme header X-Fbse-Ferme 1
reverse_proxy @ferme web:3000
```

Fermé : Next rend la 503 (tâche 3), avec le message dans le français par défaut (ces adresses n'ont pas de préfixe).
`forward_auth` ne consomme pas le corps. Rien sur `/api/*` ni `/media/*`. Recréer le proxy (`make down`, `make up`).
Le site peut retarder de 5 s sur la porte à la bascule : accepté, à écrire en commentaire.

- [ ] Vu en échec : les cas « liens » de la tâche 8, écrits d'abord.
- [ ] Implémenter ; `liens.spec.ts`, `inscription-qr.spec.ts`, `accord.spec.ts` verts ; commit
  `feat(web): montre la maintenance aux liens courts et aux pages de Django`.

### Tâche 8 : bout en bout et contrôle visuel

**Fichiers :** créer `e2e/tests/maintenance.spec.ts`.

**Jamais de réglage écrit** : chaque test pose ses cookies `fbse_essai` / `fbse_pilote` dans son propre contexte.

- [ ] Tests :
  - « en maintenance : /, /tournois, /en/jeux, /contact, une fiche : 503, Retry-After, no-store, message » ;
  - « liens courts en maintenance : /d/otk3, HEAD, /d/otk3/wa (aucune sortie du site), /i/<code>, /accord/x : 503 » ;
  - « panel, connexion, santé et fichiers répondent » (`/admin` sans rôle : 404, jamais 503) ;
  - « le lien pilote ouvre le site et les liens courts » ; « un faux jeton ne l'ouvre pas » ;
  - « comptes fermés : message, aucun formulaire » ; « réclamations fermées : idem » ;
  - « sans les cookies, le même parcours répond 200 » (les autres tests ne voient rien) ;
  - « sans JavaScript, la page se lit et FR / EN fonctionne » ; `verifierAccessibilite`, aucun débordement.
- [ ] Contrôle visuel à 375, 768, 1024, 1440 et 1920 px : maintenance (FR, EN, message long), deux pages « fermé »,
  en-tête et pied avec et sans logo.
- [ ] `make e2e ARGS="tests/maintenance.spec.ts"` vert ; `make poids` vert, autres mesures sans hausse ; commit
  `test(web): parcourt la maintenance sans fermer le site aux autres tests`.

---

### Tâche 9 : vérification du lot

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/api/apps/noyau apps/web/src"`.
- [ ] `make coverage-diff BASE=feature/administration` : 100 %.
- [ ] `make check-generated` ; `make migrations-check` : sans objet.
- [ ] `make e2e-fixtures`, `make e2e` en entier (jeton e2e du superviseur), `make poids`.
- [ ] `make devteam-perimetre LOT=16-maintenance PLAN=docs/superpowers/plans/administration/16-maintenance.md
  BASE=origin/feature/administration` : « Périmètre OK ».
- [ ] Critères du § 14 : « Maintenance : site en 503, panel ouvert » ; poids public inchangé ; § 9 : pilote, santé,
  message en deux langues.
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats ; à signaler : la
  surveillance du service `web` (`compose.apps.yml`) ouvre `/` et déclarera le conteneur malsain pendant une
  maintenance ; le changer demande l'accord du porteur.
