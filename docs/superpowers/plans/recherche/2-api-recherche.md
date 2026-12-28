# API de recherche et journaux sans terme cherché : plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : `GET /api/v1/recherche` sert le contrat `Recherche`, limité par adresse IP, sans rien enregistrer ni
rattacher à un compte, et aucun terme cherché n'apparaît dans un journal (Caddy, Next.js, API), erreurs comprises.

**Architecture** : une vue DRF sans authentification appelle `recherche.moteur` (lot 1) et ne fait aucune requête de
plus. La limite passe par `noyau.limites`. Le masquage se fait à la source de chaque journal : filtre du journal de
Caddy, filtre des journaux de Django, lignes de requête de Next. Une cible `make` le prouve en lisant les vrais journaux
de la pile.

**Stack** : Django 6.1, DRF, drf-spectacular, Redis, Caddy 2.11, Next.js, pytest, bash.

**Spec** : `docs/superpowers/specs/2026-12-28-7a-recherche.md` (§ 5, § 7, § 9 ; § 11 « Organisation du travail » fait
autorité). Plan de la mission `recherche`, lot 2-api-recherche, 2e de 5 lots.

## Exécution

- **Mission** : `recherche` · **Issue** : à compléter au lancement
- **Branche** : `feature/recherche-2-api-recherche` · **Base** : `feature/recherche` · **Profil** : complet
- **Dépendances** (à fusionner avant) : `1-moteur`.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- Un commit par tâche (Conventional Commits en français, une ligne, sans trailer ni mention d'IA). Ni `--force` ni
  `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Route de recherche et contrat · `feature/recherche-2-api-recherche`
- [ ] **Tâche 2** Limite par adresse IP
- [ ] **Tâche 3** Fichiers générés
- [ ] **Tâche 4** Journaux et erreurs de l'API sans terme
- [ ] **Tâche 5** Journaux du proxy et de Next.js sans terme
- [ ] **Tâche 6** Preuve sur les vrais journaux, en local et en CI
- [ ] **Tâche 7** Vérification du lot

> Reprise : (vide)

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Contrat : avec `type=`, `groupes` garde tous les types qui ont un résultat, avec leur `total` ; `lignes` est vide hors du type demandé. `total` compte tous les types ; `pages` et `page` valent pour le type demandé ; une page hors bornes est ramenée dans les bornes, en 200.
- `detail` est une phrase prête à afficher, composée par le moteur (`presenter`) dans la langue demandée.
- La limite se compte sur `noyau.visiteur.adresse_visiteur` ; le rendu serveur de la page recopie `X-Forwarded-For`. Chaque test navigateur qui cherche emploie sa propre adresse.
- Le terme cherché n'est écrit dans aucun journal ni message d'erreur : proxy, API, worker, Next.js et PostgreSQL.
- La vue appelle toujours `moteur.chercher`, qui décide seul de `trop` ; elle passe `page` en texte et n'ouvre pas d'instantané. `proposer` n'est appelé que si rien n'est trouvé.
- Limite : 60 par minute, relevée à 600 en local seulement. Elle peut gêner des visiteurs d'un même opérateur mobile : valeur à confirmer par le porteur.
- Preuve des journaux : `make journaux-recherche`. Le filtre du proxy complète celui des jetons (5a, 5b), un seul filtre par champ. L'API reste ouverte en maintenance (6a).

## Fichiers du lot (exclusifs)

- `apps/api/apps/recherche/serializers.py` [nouveau]
- `apps/api/apps/recherche/views.py` [nouveau]
- `apps/api/apps/recherche/urls.py` [nouveau]
- `apps/api/apps/recherche/tests/test_api*.py` [nouveau]
- `docker/Caddyfile`
- `apps/api/config/settings.py`
- `apps/api/openapi.yaml` (généré)
- `apps/web/src/api/schema.d.ts` (généré)
- `apps/web/next.config.ts` (ajout au § 11 : lignes de requête de Next)
- `scripts/journaux-recherche.sh` [nouveau] (ajout au § 11 : preuve des journaux)
- `make/standard.mk` (ajout au § 11 : cible `journaux-recherche`)
- `.github/workflows/ci.yml` (ajout au § 11 : lance cette cible)
- `docs/superpowers/plans/recherche/2-api-recherche.md` (ce plan : Avancement)

## Fichiers en lecture seule

`apps/api/apps/recherche/**` hors les fichiers ci-dessus (lot 1), `apps/api/apps/{noyau,images,joueurs,parametres}/**`,
`apps/web/src/**` hors `schema.d.ts`, `apps/web/e2e/**`, `compose*.yml`, `docker/*.Dockerfile`. Besoin d'y toucher →
**s'arrêter et le signaler dans l'issue**.

## À vérifier au lancement

Un nom différent s'adapte ; une capacité absente arrête la tâche et se signale.

- Lot 1 : `apps.recherche.moteur.chercher(terme, *, type: str | None, page: str, langue) -> Resultats`, avec `total`,
  `groupes[type, total, lignes]`, `page`, `pages` ; `lignes[type, slug, nom, langue, detail, image]` ; `image` au format
  d'`apps.images.serializers.ImageSerializer` ou `None`.
- Lot 1 : `moteur.proposer(terme) -> str | None` ; la liste des neuf types (importée, jamais recopiée si elle existe).
- Lot 1 : `recherche/apps.py` et `recherche/tests/` existent ; `chercher` ne lève pas pour une page au-delà de la
  dernière ; ses requêtes restent en nombre constant.
- Lot 1 : de quoi créer un joueur public et un non affichable (mineur sans accord, âge inconnu, suspendu) en test.
- 5a : `apps.noyau.limites.prendre(famille: str, cles: Mapping[str, int], duree: int) -> bool` (vrai si Redis tombe) et
  `visiteur(ip: str) -> str` (/64 en IPv6).
- 5a : `apps.noyau.pages.masquer_dans_les_journaux(motif: re.Pattern[str])` couvre `django.server`, `django.request` et
  `django.security.csrf`, message et arguments.
- 5a, 5b, 6a, 6c : état de `docker/Caddyfile` (filtre `log default` des jetons, autres `handle`) ; tout est conservé.
- 6a : `parametres.services.modifier(section, donnees, par)`, pour le test de maintenance.
- Lot 3 et 6c : contenu de `next.config.ts` (limites d'envoi), conservé.
- Version installée de Next : forme de `logging.incomingRequests` (`node_modules/next/dist/docs/` dans le conteneur).

## Contraintes globales

Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM ; fabriques pour les données. Ne jamais
changer le code de production pour faire passer un mauvais test : le signaler. 100 % du code modifié couvert. Ni `retry`
ni attente fixe. Commandes par `make` (ou `docker`). Aucune copie des données, aucune table, aucune migration, aucun
cache de résultats. Dépôt public : aucune donnée réelle.

## Points de revue

1. **Terme dans un journal** par un chemin oublié : erreur 502 de Caddy (requête et `Referer` complets), redirection
   `/fr/recherche` (`Location`), navigation de Next (`Next-Router-State-Tree`, `Next-Url`, `_rsc`), adresse avec barre
   finale, message d'exception de la base, paramètre encodé (`%71=`).
2. **Preuve vide** : un script qui ne lit aucune ligne passe toujours. Il exige des témoins.
3. **Adresse falsifiée** : `X-Forwarded-For` envoyé par le visiteur, variante `X_Forwarded_For`, IPv6.
4. **Adresse partagée** : derrière un réseau mobile ou le serveur Next, des milliers de personnes ont la même.
5. **Entrées hostiles** : octet NUL, `page` géante, `q` de 10 000 caractères, `%`, `_`, guillemets, seuls espaces.
6. **Fuite** d'un non affichable par `total`, `pages`, `proposition` ; réponse gardée par un cache.
7. **Compte** : réponse identique connecté ou non, aucune lecture de session, aucune écriture.

---

### Tâche 1 : route de recherche et contrat

**Fichiers :**
- Créer : `apps/api/apps/recherche/{serializers,views,urls}.py`
- Test : `apps/api/apps/recherche/tests/test_api.py`

**Interfaces — Consomme :** `moteur.chercher`, `moteur.proposer`, `noyau.traduction.lire_langue`,
`images.serializers.ImageSerializer`.

**Produit :** `GET recherche` (nom d'URL `recherche`), sous `never_cache` ; `authentication_classes = []`,
`permission_classes = [AllowAny]`. Sérialiseurs `TrouveSerializer`, `GroupeSerializer`, `RechercheSerializer`, champs du
contrat du § 11.

```python
def nettoyer(brut: str) -> str   # caractères de contrôle (catégorie Unicode « C ») remplacés par une espace,
                                 # espaces resserrées, bords ôtés
```

| Entrée | Règle |
|---|---|
| `q` nettoyé de moins de 2 caractères, ou absent | 200, `trop: 'court'`, `total 0`, `groupes []`, `proposition null`, `page 1`, `pages 0`, aucune requête |
| plus de 80 caractères (après nettoyage) | idem avec `trop: 'long'` ; `q` rendu coupé à 80 |
| `type` hors des neuf | ignoré : « Tout » (une adresse retouchée à la main n'est pas une erreur) |
| `page` absente, non entière, < 1 | 1 ; au-delà de 10 000 : 10 000 |
| `langue` inconnue | 400, comme ailleurs |

`proposition` : `proposer(q)` seulement si `total == 0` et `trop` nul. Elle est cherchée dans tous les types : avec un
`type` donné, la page (lot 4) retire `type` du lien.

- [ ] **Étape 1** : tests, à voir échouer : `repond_le_contrat_complet` (clés exactes, `trop` nul) ;
  `court_et_long_repondent_200_sans_requete` (`""`, `"a"`, `" a "`, 81, 10 000 caractères ; 2 et 80 sont cherchés) ;
  `caracteres_speciaux_sans_erreur` (`%`, `_`, `"`, `'`, `\`, octet NUL, emoji) ; `pourcent_ne_trouve_pas_tout` ;
  `type_inconnu_ignore` ; `page_invalide_ou_geante` ; `langue_inconnue_400` ; `en_choisit_le_titre_anglais` ;
  `proposition_seulement_sans_resultat` ; `non_affichable_absent_des_lignes_totaux_et_proposition` (mineur sans accord,
  âge inconnu, puis joueur suspendu **entre deux requêtes** : réponse égale à celle d'une base sans lui) ;
  `nombre_de_requetes_constant` (1 puis 30 résultats) ; `connecte_ou_non_meme_reponse` (`force_login` : aucune requête
  sur les sessions ou les comptes, aucune écriture, aucun `Set-Cookie`) ; `reponse_no_store` ;
  `repond_pendant_la_maintenance` (arbitrage 6a : les lectures de l'API ne sont pas fermées ; la page l'est par le
  proxy).
- [ ] **Étape 2** : implémenter. La découverte monte la route, aucune liste à modifier.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/recherche` vert ; commit
  `feat(recherche): sert la recherche globale par une seule route`.

### Tâche 2 : limite par adresse IP

**Fichiers :** modifier `recherche/views.py` ; créer `recherche/tests/test_api_limite.py`.

**Interfaces — Consomme :** `noyau.visiteur.adresse_visiteur`, `noyau.limites.{prendre, visiteur}`.

**Produit :**

```python
def limite() -> int   # 600 si settings.LOCAL, 60 sinon
# prendre("recherche", {visiteur(adresse_visiteur(request)): limite()}, 60)
```

- Refus : 429, corps vide, `Retry-After: 60`, `no-store`, moteur non appelé. Une recherche `court` ou `long` ne compte
  pas ; chaque page et chaque type compte.
- 600 en local : toute la suite navigateur (cinq largeurs, plusieurs exécutants, frappe) sort d'une seule adresse.
- Aucun compteur par compte ni par cookie (le visiteur les change). Redis en panne : la recherche répond.

- [ ] **Étape 1** : tests (préfixe de cache neuf, comme `compteurs_neufs` du contact ;
  `override_settings(LOCAL=False)`), à voir échouer : `la_61e_en_une_minute_recoit_429` ; `limite_locale_600` ;
  `autre_adresse_libre` ; `premieres_valeurs_de_x_forwarded_for_sans_effet` (« faux1, ip » et « faux2, ip » partagent le
  compteur) ; `ipv6_du_meme_64_partage` ; `court_et_long_ne_comptent_pas` ; `redis_injoignable_repond_200` (et ni terme
  ni IP dans `caplog`) ; `aucune_cle_redis_ne_porte_le_terme`.
- [ ] **Étape 2** : implémenter ; commit `feat(recherche): limite les recherches par adresse`.

### Tâche 3 : fichiers générés

**Fichiers :** modifier `recherche/{views,serializers}.py`, `config/settings.py`, les deux fichiers générés.

**Produit :** `extend_schema(operation_id="rechercher", …, responses={200: RechercheSerializer, 429: None})`,
paramètres `q`, `type` (enum), `page`, `PARAMETRE_LANGUE` ; `SPECTACULAR_SETTINGS["ENUM_NAME_OVERRIDES"]` nomme les
énumérations `type` (`TypeChercheEnum`) et `trop` sans renommer celles des autres apps.

- [ ] **Étape 1** : `recherche/tests/test_api_schema.py`, à voir échouer : `schema_sans_avertissement_et_types_nommes`
  (les neuf valeurs, `proposition`, `trop` et `image` nullables).
- [ ] **Étape 2** : annoter ; `make generate` ; relire le diff : **ajouts seulement** (aucun type existant renommé).
- [ ] **Étape 3** : `make typecheck` vert ; commit `feat(recherche): publie le contrat de recherche`, puis
  `make check-generated`.

### Tâche 4 : journaux et erreurs de l'API

**Fichiers :** modifier `recherche/views.py` ; créer `recherche/tests/test_api_journaux.py`.

**Interfaces — Produit :** à l'import de la vue,
`masquer_dans_les_journaux(re.compile(r'(?<=/api/v1/recherche)[^\s"?]*\?[^\s"]*'))` : toute la chaîne de requête
disparaît, quel que soit l'encodage des paramètres.

- Le corps de la vue est sous un `try` : toute exception imprévue est journalisée par son **type seul** (« Recherche en
  échec (%s) ») et donne 500, sans la relancer ni la tracer (un message de la base recopie la saisie), comme
  `contact.views.MessageView`. `ValidationError` (langue) reste traitée par DRF.
- Aucun `logger` de l'app ne reçoit `q`, la requête, ni son adresse.

- [ ] **Étape 1** : tests (`caplog` au niveau DEBUG sur la racine et `django.*`), à voir échouer :
  `ligne_de_runserver_masquee` (émise sur `django.server` avec la forme `'"%s" %s %s'` : avec et sans barre finale,
  `%71=`) ; `429_400_404_sans_terme` ; `erreur_interne_500_sans_terme` (`chercher` remplacé par une fonction qui lève
  une erreur contenant le terme : ni terme ni trace dans `caplog`, le type y est) ; `les_autres_adresses_restent_intactes`.
- [ ] **Étape 2** : implémenter ; commit `fix(recherche): tient les termes hors des journaux de l'API`.

### Tâche 5 : journaux du proxy et de Next.js

**Fichiers :** modifier `docker/Caddyfile`, `apps/web/next.config.ts`.

**Caddy.** Aucun journal d'accès (aucune directive `log` de site). Le journal par défaut porte les erreurs avec la
requête entière : compléter son filtre global (ou le créer), `wrap json` :

- `request>uri` : tout ce qui suit `?` est remplacé, **en plus** des jetons déjà masqués (un seul filtre par champ :
  `multi_regexp`, ou une expression à alternative) ;
- `request>headers` : supprimé en entier (`Referer`, `Next-Url`, `Next-Router-State-Tree` portent le terme) ;
- `resp_headers` : supprimé (`Location` de `/fr/recherche`).

Au niveau du site : `request_header -X_Forwarded_For` (variante à souligné, voir spec 8) ; sur
`^(/(fr|en))?/recherche/?$`, en-têtes différés `Referrer-Policy strict-origin` et `Cache-Control no-store`. Aucun
`trusted_proxies` : Caddy écrase `X-Forwarded-For`, garantie de `noyau.visiteur`.

**Next.js.** `logging.incomingRequests: { ignore: [/recherche/] }` : le serveur de développement écrit sinon chaque
adresse avec son terme. Commentaire d'une ligne. Les autres réglages sont conservés.

- [ ] **Étape 1** : le script de la tâche 6 est écrit d'abord et vu en échec sur les journaux `proxy` et `web`.
- [ ] **Étape 2** : implémenter ; valider le Caddyfile par `docker run --rm` avec l'image du proxy de
  `compose.apps.yml` (`caddy validate --adapter caddyfile`, `S3_BUCKET=fbse`) ; `make down`, `make up`.
- [ ] **Étape 3** : script vert ; `make e2e ARGS="tests/contact.spec.ts tests/liens.spec.ts"` sans régression ; commit
  `fix(recherche): masque les termes dans le proxy et dans Next.js`.

### Tâche 6 : preuve sur les vrais journaux

**Fichiers :** créer `scripts/journaux-recherche.sh` ; modifier `make/standard.mk`, `ci.yml`. Commencée avant
l'implémentation de la tâche 5, commitée après.

**Produit :** `make journaux-recherche` (pile du lot lancée ; `COMPOSE` transmis comme à `coverage-diff.sh`).

1. Tire un terme témoin aléatoire `zzjournal…` et note l'heure.
2. Depuis le conteneur `web` (`node -e`, vers `http://proxy`) : la route (200, `page`, `type`, barre finale, `%71=`,
   `q` de 81) ; `/recherche`, `/en/recherche`, `/fr/recherche` avec le terme ; la même avec `_rsc` et les en-têtes `RSC`,
   `Next-Url`, `Next-Router-State-Tree` ; une autre page avec le terme dans `Referer`.
3. 601 recherches, chacune avec un `X-Forwarded-For` et un `X_Forwarded_For` différents : la dernière doit recevoir
   **429**, preuve que le visiteur ne choisit pas son adresse.
4. `stop api` (remis par un `trap`, même en échec), redemande la route et la page (502 et erreur), relance `--wait`.
5. Lit `logs --since <heure>` de `proxy`, `web`, `api`, `worker`. **Échec** si le terme y est (insensible à la casse) :
   affiche le service et le nombre de lignes, jamais les lignes.
6. **Témoins exigés**, sinon échec : `/api/v1/recherche` dans `api` ; une erreur de Caddy portant `/api/v1/recherche`
   dans `proxy`. Attente bornée par une boucle sur le témoin, sans attente fixe.

En CI : une étape `make journaux-recherche` dans le job `e2e`, `if: matrix.part == 1`, après `make e2e`.

Le script reste valable après le lot 4, qui ajoute la page : l'appel `/recherche` passe alors par le rendu serveur,
API arrêtée comprise.

- [ ] **Étape 1** : écrire le script et la cible ; `make journaux-recherche` en échec avant la tâche 5.
- [ ] **Étape 2** : après la tâche 5, vert ; retirer un instant le filtre de la tâche 4 : il redevient rouge sur `api`,
  le remettre.
- [ ] **Étape 3** : `make lint` (shellcheck) vert ; commit `test(recherche): prouve que les journaux ignorent les termes`.

### Tâche 7 : vérification du lot

**Fichiers :** aucun nouveau (corrections dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/api/apps/recherche apps/api/apps/noyau"`.
- [ ] `make coverage-diff BASE=feature/recherche` : 100 % du code modifié.
- [ ] `make check-generated` ; `make migrations-check` : sans objet.
- [ ] `make journaux-recherche` ; `make e2e-fixtures`, `make e2e` en entier (jeton e2e du superviseur) ; `make poids`
  sans hausse. Aucune UI : pas de contrôle visuel.
- [ ] Si le lot 1 fournit le volume du § 7 : mesurer la route (moins de 300 ms) et noter la valeur.
- [ ] Périmètre : `make devteam-perimetre LOT=2-api-recherche
  PLAN=docs/superpowers/plans/recherche/2-api-recherche.md BASE=origin/feature/recherche` : « Périmètre OK ».
- [ ] Critères du § 9 (part de l'API) : caractères spéciaux, 80 et 1 caractère ; non affichable absent dès la requête
  suivante ; aucun terme dans les journaux ; temps du § 7.
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats ; à signaler :
  - **lot 4** : le rendu serveur recopie `X-Forwarded-For` (comme `api/contact.ts`), sinon tous les visiteurs sans
    JavaScript partagent l'adresse du serveur Next ; `cache: 'no-store'` ; aucun terme dans une erreur ou un `console` ;
    pas de second appel à l'ouverture ; sur 429, garder les résultats et la saisie, sans relance automatique ;
  - **mission 8** : le serveur de production (gunicorn ou autre) n'écrit ni chaîne de requête ni `Referer` ; PostgreSQL
    recopie une instruction en erreur avec ses valeurs ; le journal d'accès que Caddy pourrait activer passe par le même
    filtre ;
  - **porteur** : 60 par minute et par adresse peut être atteint derrière l'adresse partagée d'un opérateur mobile.
