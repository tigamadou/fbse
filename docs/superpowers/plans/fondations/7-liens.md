# Liens courts permanents — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : des liens `/<lettre>/<code>` qui ne cassent jamais, leur API, la redirection par le proxy, la page « Ce
contenu n'existe plus » et le lien de démonstration `/d/otk3`.

**Architecture** : une app Django `liens` porte une table unique ; l'immuabilité est garantie par PostgreSQL
(unicité, contraintes de forme, déclencheur). Chaque app déclare son préfixe dans son `liens.py`. Caddy envoie les
chemins courts à l'API et fait rendre les pages 404 et 410 par Next.js.

**Stack** : Django 6.1, DRF, drf-spectacular, PostgreSQL 18, Caddy 2.11.9, Next.js 16, Vitest, Playwright.

**Spec** : `docs/superpowers/specs/2026-12-23-1-fondations.md` (§ 7 et § 13 « Organisation du travail » ; elle fait
autorité). Plan de la mission `fondations`, lot `7-liens` sur 11.

## Exécution

- **Mission** : `fondations` · **Issue** : à créer
- **Branche** : `feature/fondations-7-liens` · **Base** : `feature/fondations` · **Profil** : complet
- **Dépendances** : `1-socle` (fusionné dans la base avant de démarrer). **Pas** le lot 2.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne,
  Conventional Commits en français, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon,
  aucun commit sans demande explicite. Jamais de commit sur `develop`, `main` ou `feature/fondations`, jamais de
  `--force`, jamais de `--no-verify`.

## Avancement

Statut : ✅ terminé · Prochaine tâche : aucune

- [x] **Tâche 1** Table permanente · `feature/fondations-7-liens`
- [x] **Tâche 2** Contrat `liens.py`, création et résolution des codes
- [x] **Tâche 3** API et fichiers générés
- [x] **Tâche 4** `lireLien` côté site
- [x] **Tâche 5** Page « Ce contenu n'existe plus »
- [x] **Tâche 6** Proxy et tests navigateur
- [x] **Tâche 7** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours
de tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la prochaine
étape.

## Fichiers du lot (exclusifs)

- `apps/api/apps/liens/**` [nouveau]
- `apps/api/config/settings.py` (ajout de `SITE_URL`)
- `apps/api/tests/**` (test du réglage `SITE_URL`)
- `docker/Caddyfile`
- `apps/api/openapi.yaml` (généré : `make generate`)
- `apps/web/src/api/schema.d.ts` (généré : `make generate`)
- `apps/web/src/api/liens*.ts` [nouveau]
- `apps/web/src/app/[langue]/(site)/lien-supprime/**` [nouveau]
- `apps/web/src/i18n/dictionnaires/liens.*` [nouveau]
- `apps/web/e2e/tests/liens.spec.ts` [nouveau]
- `docs/superpowers/plans/fondations/7-liens.md` (ce plan : Avancement)

## Fichiers en lecture seule

- `apps/api/config/{urls,decouverte,settings_test}.py`, `apps/api/conftest.py`, `apps/api/apps/noyau/**`
- `apps/web/src/api/client.ts` (`api()`)
- Produits par `1-socle` : `apps/web/src/i18n/{langues,dictionnaire,metadonnees}.ts`, `apps/web/src/config/site.ts`,
  `apps/web/src/proxy.ts`, `apps/web/src/composants/Button/**`, `apps/web/src/app/[langue]/**` hors `lien-supprime`,
  `apps/web/src/styles/**`, `apps/web/e2e/outils/**`, `compose.apps.yml` (il donne `SITE_URL` à `api` et `worker`)
- `Makefile`, `make/**`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue** (jamais de modification de ces fichiers depuis ce
lot).

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM ; données créées par les services ou
  des fabriques. Ne jamais modifier le code de production pour faire passer un test (le signaler). 100 % du code
  modifié couvert. Ni `retry` ni attente fixe. Commandes par `make` (`docker` permis là où ce plan le dit).
- `pytest` tourne avec `filterwarnings = error` ; `mypy` est strict.
- Aucun texte en dur dans le site ; SCSS en BEM (`p-lien-supprime`), valeurs issues des tokens, mobile d'abord.
- `config/urls.py` ne change pas ; aucune liste centrale d'apps ou de préfixes.
- Pas d'admin Django. Aucun modèle d'un autre domaine : `apps.liens` ne référence aucun contenu par clé étrangère.

## Points de revue

1. §11 « ni modifié, ni supprimé, ni réattribué, y compris par deux demandes simultanées » : tenu par la base, testé
   en SQL et par l'ORM en contournant les services (tâches 1 et 2).
2. §11 « un ancien code mène toujours au contenu ; 302, 404, 410 ; aucune redirection hors du site » (tâches 2, 3, 6).
3. Aucune réponse 404 ou 410 (API, page) ne contient le nom d'un contenu ; un non publié répond **exactement** comme
   un code inconnu.
4. Part du lot dans §11 « `/demo/…` et `/d/…` répondent 404 en production » : `/d/…` (tâche 3) ; `/demo/…` est au socle.
5. `/api/*`, `/media/*` et `/_proxy` se comportent comme avant (tâche 6).
6. UI : test e2e et contrôle visuel de `lien-supprime` à 375, 768, 1024, 1440 et 1920 px, sans débordement, axe vert.

---

### Tâche 1 : table permanente

**Fichiers :**
- Créer : `apps/api/apps/liens/{__init__,apps,models}.py`, `apps/api/apps/liens/migrations/{__init__,0001_initial,0002_permanence}.py`
- Test : `apps/api/apps/liens/tests/{__init__,test_permanence}.py`

**Interfaces :**
- Produit : `LiensConfig(name="apps.liens", verbose_name="Liens courts")` ; modèle `Lien` (table `liens_lien`) :
  `prefixe = CharField(max_length=1)`, `code = CharField(max_length=16)`, `cible = CharField(max_length=64)`
  (identifiant **stable** du contenu dans son app, jamais son slug), `cree_le = DateTimeField(auto_now_add=True)`.
  `__str__` → `"<prefixe>/<code>"`.
- `Meta.constraints` (Django 6.1 : `CheckConstraint(condition=…)`) :
  `UniqueConstraint(fields=["prefixe","code"], name="liens_code_unique")`,
  `CheckConstraint(Q(prefixe__regex=r"^[a-z]$"), name="liens_prefixe_forme")`,
  `CheckConstraint(Q(code__regex=r"^[a-z0-9-]{2,16}$"), name="liens_code_forme")`.
  **Aucune** unicité sur `(prefixe, cible)` : un contenu a autant de codes qu'on veut.

- [ ] **Étape 1** : écrire `test_permanence.py` (`django_db`), le voir échouer. Chaque écriture refusée est dans son
  propre `with transaction.atomic()` et attend `django.db.IntegrityError` ; ensuite la ligne est relue inchangée.
  - `test_un_lien_ne_change_pas` : paramétré sur `prefixe`, `code`, `cible`, `cree_le`, via
    `Lien.objects.filter(pk=…).update(…)` ; message contenant « lien court permanent ».
  - `test_un_lien_ne_change_pas_par_save` ; `test_un_lien_ne_se_supprime_pas` (`delete()` de l'objet, `delete()` du
    queryset, `DELETE FROM liens_lien` par `connection.cursor()`).
  - `test_un_code_n_est_pas_reattribue` : second `create` du même `(prefixe, code)` avec une autre cible ;
    `bulk_create(update_conflicts=True, unique_fields=["prefixe","code"], update_fields=["cible"])` refusé aussi.
  - `test_la_base_refuse_une_forme_invalide` : `code` = `"a"`, `"AB"`, `"a_b"`, `"é2"`, `"a b"`, 17 caractères,
    `"ab\n"` ; `prefixe` = `"T"`, `"1"`.
  - `test_un_contenu_peut_avoir_deux_codes`.
- [ ] **Étape 2** : écrire le modèle et les deux migrations. `make` n'a pas de cible qui crée une migration : écrire
  `0001_initial.py` à la main (modèle : `apps/api/apps/courriel/migrations/0001_initial.py`), `make migrations-check`
  la valide. `0002_permanence` est un `migrations.RunSQL(sql, reverse_sql)` :

  ```sql
  CREATE FUNCTION liens_lien_permanent() RETURNS trigger LANGUAGE plpgsql AS $$
  BEGIN
    RAISE EXCEPTION 'lien court permanent : ni modification ni suppression' USING ERRCODE = 'restrict_violation';
  END $$;
  CREATE TRIGGER liens_lien_permanent BEFORE UPDATE OR DELETE ON liens_lien
    FOR EACH ROW EXECUTE FUNCTION liens_lien_permanent();
  ```

  Retour : `DROP TRIGGER liens_lien_permanent ON liens_lien; DROP FUNCTION liens_lien_permanent();`.
  **Pas de déclencheur sur `TRUNCATE`** : Django vide la base de test ainsi après les tests transactionnels (tâche 2).
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/liens`, `make migrations-check` ; cocher ; commit.

### Tâche 2 : contrat `liens.py`, création et résolution

**Fichiers :**
- Créer : `apps/api/apps/liens/{contrat,registre,services,liens,demo}.py`
- Test : `apps/api/apps/liens/tests/{test_registre,test_services,test_concurrence}.py`

**Interfaces :**
- Produit, **le contrat que chaque app remplit dans `apps/<domaine>/liens.py`** (à documenter en tête de
  `contrat.py`) :

  ```python
  # apps/liens/contrat.py
  class Indisponible(StrEnum): NON_PUBLIE = "non_publie"; SUPPRIME = "supprime"
  @dataclass(frozen=True, kw_only=True)
  class Texte: titre: str; surtitre: str
  @dataclass(frozen=True, kw_only=True)
  class Contenu:            # contenu publié
      page: str             # chemin interne sans langue, commence par « / »
      fr: Texte
      en: Texte | None = None   # None : tout le contenu est servi en français
  # apps/<domaine>/liens.py
  PREFIXE: str                                   # une lettre a-z, unique
  def trouver(cible: str) -> Contenu | Indisponible: ...
  ```

  `trouver` rend `SUPPRIME` pour une cible qui n'existe plus, `NON_PUBLIE` (sans aucun texte) pour un brouillon.
- `registre.fournisseurs() -> dict[str, ModuleType]` : lit `modules_des_apps("liens")` à chaque appel (import tardif
  des modèles) ; `ImproperlyConfigured` si un préfixe n'est pas une lettre `a-z` ou est déclaré deux fois.
  `registre.fournisseur(prefixe) -> ModuleType | None` : `None` si inconnu, et pour `d` dès que
  `settings.FBSE_ENV != "local"` (lu à l'appel, pas `settings.LOCAL`).
- `services.py` :
  - `ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789"` (sans `0 o 1 l i`, sans tiret) ; `LONGUEUR = 4` ; `ESSAIS = 10`.
  - `tirer_code() -> str` (`secrets.choice`).
  - `creer_lien(prefixe: str, cible: str, code: str | None = None) -> Lien`. Erreurs (sous-classes de `ErreurLien`) :
    `PrefixeInconnu`, `PrefixeInterdit` (`d` hors local), `CodeInvalide`, `CodeDejaPris` ; `ValueError` si `cible` est
    vide ou dépasse 64 caractères. Code choisi : vérifié par `fullmatch(r"[A-Za-z0-9-]{2,16}")` **avant** la mise en
    minuscules (le signe Kelvin ne doit pas devenir `k`). Insertion d'abord, dans un `transaction.atomic()` (jamais
    « lire puis écrire ») ; sur `IntegrityError` : code choisi déjà attribué à la même cible → rendre le lien
    existant ; à une autre → `CodeDejaPris` ; code généré → nouveau tirage, `CodeDejaPris` après `ESSAIS` ; aucune
    ligne en conflit → relancer l'erreur.
  - `resoudre(prefixe: str, code: str) -> tuple[Lien, Contenu] | Absent`, avec
    `class Absent(StrEnum): INTROUVABLE, SUPPRIME`. Préfixe et code acceptés en majuscules (même `fullmatch` avant
    `lower()`). `INTROUVABLE` : forme invalide, préfixe inconnu ou interdit, code inconnu, `NON_PUBLIE`, page non
    interne (journalisée en erreur). Une exception de `trouver` se propage.
  - `est_interne(page: str) -> bool` : `fullmatch(r"/(?!/)[A-Za-z0-9._~\-/?=&%#]*")`.
- `liens.py` (app `liens`) : `PREFIXE = "d"` ; `"open-national"` → `Contenu(page="/demo/composants",
  fr=Texte("Open National Tekken 8 — Étape 3", "Tournoi · Tekken 8"), en=Texte("Open National Tekken 8 — Stage 3",
  "Tournament · Tekken 8"))` (arguments nommés) ; `"brouillon"` → `NON_PUBLIE` ; toute autre cible → `SUPPRIME`.
- `demo.py` : `charger()` crée `d/otk3` → `open-national`, `d/prive` → `brouillon`, `d/retire` → `retire`.

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - `test_registre` (modules factices par `monkeypatch` de `apps.liens.registre.modules_des_apps`) :
    `test_un_prefixe_declare_deux_fois_est_refuse`, `test_un_prefixe_qui_n_est_pas_une_lettre_est_refuse`
    (`"tt"`, `"T"`, `"1"`), `test_les_prefixes_du_projet_sont_coherents` (`"d"` présent),
    `test_d_est_ferme_hors_local`.
  - `test_services` :
    - `test_un_code_genere_evite_les_caracteres_confus` : `set(ALPHABET).isdisjoint("0o1li-")` ; le code créé a
      `LONGUEUR` caractères, tous dans `ALPHABET`.
    - `test_une_collision_de_tirage_donne_un_autre_code` (`tirer_code` remplacé : `"abcd"` pris, puis `"efgh"`) ;
      `test_des_collisions_sans_fin_echouent`.
    - `test_un_code_choisi_est_enregistre_en_minuscules` ; `test_un_code_invalide_est_refuse` (dont `"a"`, 17
      caractères, `"a/b"`, `"\u212Aa"`).
    - `test_creer_deux_fois_le_meme_lien_rend_le_meme` ; `test_un_code_pris_ne_passe_pas_a_un_autre_contenu`.
    - `test_l_ancien_code_fonctionne_apres_un_nouveau` : les deux résolvent la même page.
    - `test_majuscules_acceptees_a_la_lecture` ; `test_les_etats` (publié, non publié et inconnu → `INTROUVABLE`,
      cible retirée → `SUPPRIME`) ; `test_d_est_refuse_en_production` (création et résolution).
    - `test_une_page_externe_n_est_jamais_rendue` : paramétré `https://ailleurs.test`, `//ailleurs.test`,
      `/\ailleurs.test`, `javascript:alert(1)`, `/a\r\nX: 1`, `""`, `tournois` → `INTROUVABLE` (module factice).
  - `test_concurrence` (`django_db(transaction=True)`) :
    `test_des_demandes_simultanees_ne_reattribuent_pas_un_code` : 8 fils, `threading.Barrier(8, timeout=10)`, même
    code, cibles différentes ; chaque fil ferme sa connexion (`connection.close()` en `finally`). Assertions : 1
    succès, 7 `CodeDejaPris`, une seule ligne, cible = celle du gagnant.
- [ ] **Étape 2** : implémenter. Le test existant `test_les_donnees_reelles_du_projet_se_chargent` couvre `demo.py`
  (lancer aussi `apps/api/apps/noyau`).
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/liens apps/api/apps/noyau"` ; cocher ; commit.

### Tâche 3 : API et fichiers générés

**Fichiers :**
- Créer : `apps/api/apps/liens/{serializers,views,urls}.py`
- Modifier : `apps/api/config/settings.py`, `apps/api/tests/test_reglages.py`, `apps/api/openapi.yaml`,
  `apps/web/src/api/schema.d.ts`
- Test : `apps/api/apps/liens/tests/test_api.py`

**Interfaces :**
- Consomme : `resoudre`, `Absent`.
- Produit : `settings.SITE_URL = obligatoire("SITE_URL").rstrip("/")`. Routes (sous `/api/v1/`) :
  - `liens/<str:prefixe>/<str:code>` : vue DRF `LireLienView` (`authentication_classes = []`, `AllowAny`),
    `extend_schema(operation_id="lire_lien")`, paramètre `langue` (`fr`, `en`). Autre valeur ou absente → `fr` ; `en`
    sans `Contenu.en` → textes français. 200 : serializer `LienCourtSerializer` (schéma `LienCourt`) avec exactement
    `prefixe`, `code` (minuscules), `adresse_courte` (`f"{SITE_URL}/{prefixe}/{code}"`, schéma `http(s)://` compris),
    `page`, `titre`, `surtitre`, `langue` (`fr` ou `en` : langue **réellement servie**, § 6). 404 `{"detail": "introuvable"}`, 410 `{"detail": "supprime"}` (schéma
    `ErreurLien`, `detail` en `CharField`).
  - `liens/<str:prefixe>/<str:code>/aller` : **vue Django simple** (pas DRF : aucune négociation de contenu, donc
    jamais de 406), `require_safe`. 302 avec `Location` = `page` telle quelle (relative, sans langue) ; 404 ou 410,
    corps vide.
  - `liens/<str:prefixe>/<str:code>/<str:service>/aller` : réservée à la spec 3c, 404 pour toute valeur.
  - Les trois posent `Cache-Control: no-store`.

- [ ] **Étape 1** : tests, en échec. Données par `creer_lien("d", …)`.
  - `test_lecture_en_francais_par_defaut` (corps complet égal, `settings.SITE_URL="https://fbse.bj"`),
    `test_lecture_en_anglais`, `test_langue_inconnue_sert_le_francais`, `test_sans_anglais_sert_le_francais` (module factice ; `langue == "fr"`), `test_majuscules_dans_l_adresse` (`D/OTK3` → `code == "otk3"`).
  - `test_non_publie_repond_exactement_comme_inconnu` : même statut 404 et mêmes octets, sur les deux routes.
  - `test_contenu_supprime_410` : corps exact `{"detail": "supprime"}` ; `aller` vide.
  - `test_aller_redirige_en_302_vers_la_page` (`Location == "/demo/composants"`, avec `Accept: text/html` aussi) ;
    `test_aller_refuse_un_post` (405) ; `test_la_troisieme_partie_repond_404` (`k/tkc/wa`, `d/otk3/wa`) ;
    `test_d_en_production_404`.
  - `test_reglages.py` : `test_sans_adresse_du_site_l_api_ne_demarre_pas` :
    `_demarrer(FBSE_ENV="local", SITE_URL="")` échoue, `"SITE_URL"` dans `stderr`.
- [ ] **Étape 2** : implémenter, puis `make generate` (`--fail-on-warn` : aucun avertissement de schéma).
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/liens apps/api/tests"` ; commit avec les fichiers générés, puis
  `make check-generated` ; cocher.

### Tâche 4 : `lireLien`

**Fichiers :**
- Créer : `apps/web/src/api/liens.ts`
- Test : `apps/web/src/api/liens.test.ts`

**Interfaces :**
- Consomme : `api()` de `./client`, `components['schemas']['LienCourt']`, `Langue` (`@/i18n/langues`).
- Produit (contrat § 13, à l'identique ; `LienCourt` écrit avec ses sept champs) :

  ```ts
  export type LienCourt = { prefixe: string; code: string; adresse_courte: string; page: string; titre: string; surtitre: string; langue: Langue };
  export type LectureLien = { etat: 'ok'; lien: LienCourt } | { etat: 'introuvable' | 'supprime' | 'indisponible' };
  export function lireLien(prefixe: string, code: string, langue: Langue): Promise<LectureLien>;
  ```

  200 → `ok` ; 404 → `introuvable` ; 410 → `supprime` ; autre statut, réponse non JSON, réseau ou délai de 3000 ms
  (`AbortSignal.timeout`) → `indisponible`. Préfixe hors `/^[A-Za-z]$/` ou code hors `/^[A-Za-z0-9-]{2,16}$/` →
  `introuvable` **sans appel** (un segment `..` ne doit pas atteindre une autre route).

- [ ] **Étape 1** : tests sur un serveur HTTP local, comme `client.test.ts` : `rend le lien` (chemin demandé
  `/api/v1/liens/d/otk3?langue=en`) ; `test.each` 404, 410, 500, 502 HTML ; `rend indisponible si l'API est
  injoignable` ; `n'appelle pas l'API pour un code mal formé` (`..`, `a/b`, `a` : aucune requête reçue).
- [ ] **Étape 2** : implémenter. **Étape 3** : `make test-cible T=apps/web/src/api` ; cocher ; commit.

### Tâche 5 : page « Ce contenu n'existe plus »

**Fichiers :**
- Créer : `apps/web/src/app/[langue]/(site)/lien-supprime/{page.tsx,lien-supprime.scss}`,
  `apps/web/src/i18n/dictionnaires/liens.{fr,en}.ts`
- Test : `apps/web/src/app/[langue]/(site)/lien-supprime/page.test.tsx`

**Interfaces :**
- Consomme : `estLangue`, `localiser`, `choisir`, `Traduction`, `metadonnees`, `Button`.
- Produit : page de chemin `/lien-supprime`. `params: Promise<{ langue: string }>` (à vérifier sur la page déplacée
  par le socle) ; langue inconnue → `notFound()`. `generateMetadata` : `metadonnees({ langue,
  chemin: '/lien-supprime', titre, indexer: false })`. Un `h1` (`display-title`), un paragraphe, `Button` en lien vers
  `localiser(langue, '/')`, le tout centré dans `.l-section > .l-container`, classes `p-lien-supprime…`.
- Textes (`export default`) :

  | Clé | fr | en |
  |---|---|---|
  | `titre` | Ce contenu n'existe plus | This content no longer exists |
  | `explication` | Le lien que vous avez suivi menait à un contenu qui a été supprimé. | The link you followed led to content that has been removed. |
  | `retour` | Retour à l'accueil | Back to home |

- Avant d'écrire : lire `(site)/page.tsx` du socle et, s'il existe, le plan du lot 2. **Un seul `<main>`, posé par la page** : le gabarit `(site)` n'en pose pas (§ 13).

- [ ] **Étape 1** : test (`renderToStaticMarkup`, comme `app/page.test.tsx`) : en français puis en anglais, le titre,
  l'explication et le lien (`href="/"`, `href="/en"`) ; métadonnées non indexées (`robots`, forme à lire dans
  `metadonnees.ts`) ; langue `de` rejetée. Voir l'échec.
- [ ] **Étape 2** : implémenter. **Étape 3** :
  `make test-cible T="apps/web/src/app/[langue]/(site)/lien-supprime"`, `make typecheck` ; cocher ; commit.

### Tâche 6 : proxy et tests navigateur

**Fichiers :**
- Modifier : `docker/Caddyfile`
- Test : `apps/web/e2e/tests/liens.spec.ts`

**Interfaces :**
- Consomme : routes `…/aller`, page `/lien-supprime`, liens de `demo.py`.
- Produit : `GET /<lettre>/<code>` → 302, 404 (page 404 du site) ou 410 (page `lien-supprime`), l'adresse du
  navigateur restant le lien court pour 404 et 410.

- [ ] **Étape 1** : écrire `liens.spec.ts` (`request.get(…, { maxRedirects: 0 })` pour les statuts), puis le voir
  échouer (`make e2e-fixtures`, `make e2e ARGS="tests/liens.spec.ts"`).
  - `le lien de démonstration mène à sa page` : `/d/otk3` → 302, `location === '/demo/composants'` ; `/D/OTK3`
    idem ; en navigation, URL finale `/demo/composants`, statut 200.
  - `inconnu et non publié donnent la 404 du site` : `/d/zzzz` et `/d/prive` → 404, `content-type` HTML, corps sans
    « Open National » ni `"detail"`.
  - `troisième partie réservée` : `/k/tkc/wa` et `/d/otk3/wa` → 404.
  - `contenu supprimé` : `/d/retire` → statut **410**, `h1` « Ce contenu n'existe plus », URL toujours `/d/retire`
    après chargement complet, aucune erreur de page (`page.on('pageerror')` et console `error` hors le 410 attendu).
    Puis axe (`verifierAccessibilite`), `scrollWidth - clientWidth === 0`, capture
    `resultats/captures/lien-supprime-<projet>.png`. Même `h1` sans JavaScript.
  - `page en anglais` : `/en/lien-supprime` montre « This content no longer exists ».
  - `le proxy sert toujours l'API et les fichiers` : `/api/v1/sante` 200 JSON ; `/api/v1/liens/d/otk3` 200 ;
    `POST /media/x` 405 ; `GET /media/absent` non 200 avec `content-security-policy` contenant `default-src 'none'` ;
    `/_proxy` 204. Un code de 17 caractères (`/d/aaaaaaaaaaaaaaaaa`) → 404.
- [ ] **Étape 2** : ajouter au Caddyfile, avant le `handle` final, **sans toucher aux autres blocs** :

  ```caddyfile
  # Liens courts : Django décide du statut, Next.js affiche la page
  @lien {
  	method GET HEAD
  	path_regexp ^/[A-Za-z]/[A-Za-z0-9-]{2,16}(/[A-Za-z]{2})?$
  }
  handle @lien {
  	reverse_proxy api:8000 {
  		# Ne réécrit que la copie envoyée à l'API : la requête d'origine reste intacte
  		rewrite /api/v1/liens{http.request.uri.path}/aller

  		@introuvable status 404
  		handle_response @introuvable {
  			reverse_proxy web:3000
  		}

  		@supprime status 410
  		handle_response @supprime {
  			rewrite * /lien-supprime
  			reverse_proxy web:3000 {
  				@page status 200
  				handle_response @page {
  					copy_response 410
  				}
  			}
  		}
  	}
  }
  ```

  Le 302 passe tel quel. `copy_response 410` recopie corps et en-têtes de Next avec le statut 410.
- [ ] **Étape 3** : valider la syntaxe, puis **recréer le proxy** (`admin off` : il ne relit pas son fichier) :

  ```bash
  docker run --rm -v "$PWD/docker/Caddyfile:/etc/caddy/Caddyfile:ro" caddy:2.11.9-alpine caddy validate --config /etc/caddy/Caddyfile
  make down && make up
  ```

  Attendu : « Valid configuration », pile saine. Si la configuration imbriquée est refusée (**à vérifier** par cette
  commande), lire `caddy adapt` sur le même montage ; repli admis : dans le `reverse_proxy` vers `web`,
  `replace_status @page 410`. Le test e2e du statut et du corps fait foi.
- [ ] **Étape 4** : `make e2e ARGS="tests/liens.spec.ts"` vert aux cinq largeurs ; regarder les captures ; cocher ;
  commit.

---

### Tâche 7 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make format`, puis `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/api/apps/liens apps/api/apps/noyau apps/api/tests apps/web/src/api apps/web/src/app/[langue]/(site)/lien-supprime"`.
- [ ] `make coverage-diff BASE=feature/fondations` : 100 % du code modifié (jamais en même temps que `test-cible`).
- [ ] `make check-generated` et `make migrations-check`.
- [ ] `make e2e-fixtures` puis `make e2e` (suite entière), avec le jeton e2e du superviseur.
- [ ] Périmètre : `make devteam-perimetre LOT=7-liens PLAN=docs/superpowers/plans/fondations/7-liens.md BASE=origin/feature/fondations` ;
  attendu : « Périmètre OK ».
- [ ] Dans la PR, signaler : après fusion, le proxy des piles déjà lancées (principale, intégration) doit être recréé
  (`make down && make up`).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
