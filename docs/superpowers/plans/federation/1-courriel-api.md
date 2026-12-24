# Lot 1 : socle de l'API (tâches périodiques, reprise des e-mails, adresse du visiteur) — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : fournir au lot `7-contact-api` l'adresse IP du visiteur, l'adresse de réponse des e-mails, la reprise
sans doublon des e-mails en attente ou en échec, et les tâches périodiques découvertes dans chaque app.

**Architecture** : le journal `EnvoiCourriel` porte la date du prochain essai confié à la file (`essai_prevu_le`) et
chaque publication porte le numéro d'essai attendu : la base fait foi, la file peut perdre ou doubler un message sans
effet. Une tâche `reprendre`, planifiée par Celery Beat dans le processus du worker (`-B`), republie ce qui est resté.
Chaque app déclare ses tâches périodiques dans son `periodique.py`, rassemblées par `config/settings.py`.

**Stack** : Django 6.1.4, Celery 5.7.0 (file Redis), PostgreSQL, pytest et pytest-django. Aucune dépendance ajoutée.

**Spec** : `docs/superpowers/specs/2026-12-24-2b-federation.md` (§ 10, § 11, § 16 « Organisation du travail » ; elle
fait autorité). Plan de la mission `federation`, lot 1 sur 15.

## Exécution

- **Mission** : `federation` · **Issue** : à créer
- **Branche** : `feature/federation-1-courriel-api` · **Base** : `feature/federation` · **Profil** : `api`
- **Dépendances** : aucune.
- **Action à risque** : la tâche 5 modifie `compose.apps.yml`. Elle exige que les exceptions « Beat dans la commande
  du worker » et « réseau de Mailpit pour e2e » figurent dans le brief de l'agent (accord du porteur, spec § 15). Sinon : faire les tâches 1 à 4, ne pas
  toucher au fichier, s'arrêter, issue `etat:bloque`.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne, au format
  Conventional Commits en français, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon,
  aucun commit sans demande explicite. Jamais de commit sur `develop` ni `main`, jamais de `--force` ni de
  `--no-verify`.

## Avancement

Statut : ✅ terminé · Prochaine tâche : aucune

- [x] **Tâche 1** Adresse du visiteur · `feature/federation-1-courriel-api`
  - [x] Tests, `apps/noyau/visiteur.py`
- [x] **Tâche 2** Adresse de réponse, champs de reprise, migration
  - [x] Modèle, migration, service
- [x] **Tâche 3** Essais numérotés et échecs persistants
  - [x] Tâche `envoyer`
- [x] **Tâche 4** Reprise périodique et découverte des `periodique.py`
  - [x] Tâche `reprendre`
  - [x] `planification_periodique`, réglages Beat
- [x] **Tâche 5** Beat dans le worker (`compose.apps.yml`, exception requise)
- [x] **Tâche 6** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours
de tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la prochaine
étape.

## Fichiers du lot (exclusifs)

- `apps/api/apps/courriel/**`
- `apps/api/apps/noyau/**`
- `apps/api/config/**`
- `compose.apps.yml` (commande du service `worker`, réseau et `AGENT_LOT` du service `e2e` ; sous exceptions)
- `docs/superpowers/plans/federation/1-courriel-api.md` (ce plan : Avancement)

## Fichiers en lecture seule

`docker/Caddyfile`, `docker/*.Dockerfile`, `compose.infra.yml`, `compose.agent.yml`, `Makefile`, `make/**`,
`apps/api/conftest.py`, `apps/api/pyproject.toml`, `apps/api/tests/**`, `apps/web/**`, la spec.

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue** (jamais de modification de ces fichiers depuis ce
lot).

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM ; fabriques pour les données.
- Ne jamais modifier le code de production pour faire passer un mauvais test : s'arrêter et le signaler.
- 100 % du code modifié couvert. Ni `retry` de test ni attente fixe : les dates se règlent en base
  (`EnvoiCourriel.objects.filter(pk=…).update(essai_prevu_le=…, cree_le=…)`), jamais par `sleep`.
- Commandes par `make` seulement (et `docker` pour lire les journaux). `filterwarnings = ["error"]`.
- **Migration écrite à la main** (aucune cible `make` n'en crée) ; `make migrations-check` la valide.
- Aucune adresse, aucun sujet, aucun contenu d'e-mail dans un message de journal écrit par ce lot (identifiant et
  `type_message` seulement). Dépôt public : adresses `@fbse.test`, IP de documentation (`203.0.113.0/24`,
  `2001:db8::/32`).

## Adresse du visiteur : ce qui est établi (lu dans le code, non exécuté)

- **Caddy 2.11.9 écrase l'en-tête.** `modules/caddyhttp/reverseproxy/reverseproxy.go`, `addForwardedHeaders` : si le
  client n'est pas un proxy de confiance, `req.Header["X-Forwarded-For"] = []string{clientIP}`. L'en-tête reçu n'est
  conservé et complété que pour un proxy de confiance ; `docker/Caddyfile` ne déclare aucun `trusted_proxies`. Vaut
  pour les trois `reverse_proxy` vers `api` et `web`.
- **Next 16.5.3 ne le modifie pas.** `packages/next/src/server/base-server.ts` :
  `req.headers['x-forwarded-for'] ??= originalRequest?.socket?.remoteAddress` (posé seulement s'il manque).
  `apps/web/src/proxy.ts` recopie les en-têtes reçus. Ni `web` ni `api` ne publient de port : Caddy est la seule
  entrée.
- **Variante `X_Forwarded_For`** (que WSGI confondrait avec la bonne) : le serveur de développement de Django 6.1.4
  retire tout en-tête contenant `_` (`core/servers/basehttp.py`, `get_environ`). Le serveur de production (spec 8)
  devra faire de même.
- En local, Docker peut présenter à Caddy l'adresse de sa passerelle : tous les visiteurs partagent alors une adresse.

## Points de revue

1. Signatures du § 16 à l'identique : `envoyer_courriel`, `adresse_visiteur`, `PLANIFICATION`.
2. Critère du § 13 « un e-mail en attente est repris sans doublon » : `test_reprise.py` (publication perdue, deux
   publications du même essai, ligne verrouillée par un autre worker, deux passages de reprise).
3. Critère du § 13 « un échec du contact est repris pendant trois jours » : une fois par heure, puis une erreur
   journalisée, une seule fois. La purge du même critère revient au lot 7.
4. Un e-mail non persistant garde le comportement d'avant : cinq essais, puis `echec`, jamais repris.
5. Seul doublon possible : worker coupé entre l'envoi SMTP et la validation en base (accepté par le § 11).
6. `celerybeat-schedule` n'apparaît jamais dans `apps/api/` (dépôt monté).
7. Aucune UI : ni e2e ni contrôle visuel. Aucune route : fichiers générés inchangés.

---

### Tâche 1 : adresse du visiteur

**Fichiers :**
- Créer : `apps/api/apps/noyau/visiteur.py`
- Test : `apps/api/apps/noyau/tests/test_visiteur.py`

**Interfaces :**
- Produit : `adresse_visiteur(request: HttpRequest) -> str`.

Règles : candidat 1 = **dernière** valeur, séparée par des virgules, de `request.META["HTTP_X_FORWARDED_FOR"]` ;
candidat 2 = `REMOTE_ADDR`. Le premier qui est une adresse IP valide (`ipaddress.ip_address`, espaces retirés) est
rendu sous forme normalisée : zone IPv6 (`%eth0`) retirée, IPv4 encapsulée (`::ffff:a.b.c.d`) rendue en IPv4, IPv6
compressée en minuscules. Aucun candidat valide : `""`. On ne remonte **jamais** aux valeurs précédentes de la liste :
elles sont falsifiables. La docstring renvoie à la garantie de Caddy ci-dessus.

Tests (`RequestFactory`, `REMOTE_ADDR="10.0.0.2"` sauf mention) :

| Test | `X-Forwarded-For` → attendu |
|---|---|
| `test_derniere_valeur` | `"198.51.100.9, 203.0.113.7"` → `"203.0.113.7"` |
| `test_sans_entete_remote_addr` | absent → `"10.0.0.2"` |
| `test_ipv6_normalisee` (paramétré) | `"2001:DB8:0:0:0:0:0:1"` → `"2001:db8::1"` ; `"::ffff:203.0.113.7"` → `"203.0.113.7"` ; `"2001:db8::1%eth0"` → `"2001:db8::1"` |
| `test_valeur_mal_formee_ignoree` (paramétré) | `""`, `"inconnu"`, `"203.0.113.7:4000"`, `"[2001:db8::1]"`, `"203.0.113.7,"`, `"203.0.113.7, abc"`, `"1" * 5000` → `"10.0.0.2"` |
| `test_rien_de_valide` | `"abc"` et `REMOTE_ADDR=""` → `""` |

- [ ] **Étape 1** : écrire les tests, les voir échouer.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/noyau` vert ; cocher ; commit.

---

### Tâche 2 : adresse de réponse et champs de reprise

**Fichiers :**
- Modifier : `apps/api/apps/courriel/{models,services,tasks}.py`
- Créer : `apps/api/apps/courriel/migrations/0002_envoicourriel_reprise.py`
- Test : `apps/api/apps/courriel/tests/test_envoi.py` (compléter, sans modifier les tests existants)

**Interfaces :**
- Produit : la signature du § 16 :

```python
def envoyer_courriel(destinataire: str, type_message: str, sujet: str, texte: str, html: str = "", *,
                     repondre_a: str = "", persistant: bool = False) -> EnvoiCourriel: ...
```

| Champ ajouté | Définition |
|---|---|
| `repondre_a` | `EmailField(blank=True)` |
| `persistant` | `BooleanField(default=False)` |
| `essai_prevu_le` | `DateTimeField(null=True, blank=True)` : date du prochain essai confié à la file ; `null` = plus d'essai prévu |

Service : `repondre_a` non vide est validé par `validate_email` avant toute écriture, sinon
`ValueError("Adresse de réponse invalide")` (sans recopier l'adresse) ; `essai_prevu_le=timezone.now()` à la création.
`_expedier` passe `reply_to=[envoi.repondre_a] if envoi.repondre_a else None` à `EmailMultiAlternatives`.

Tests :
- `test_adresse_de_reponse` : après `envoyer`, `mail.outbox[0].reply_to == ["auteur@fbse.test"]`.
- `test_sans_adresse_de_reponse` : `reply_to == []`.
- `test_adresse_de_reponse_invalide` (paramétré `"pas-une-adresse"`, `"a@fbse.test\nBcc: x@fbse.test"`) :
  `ValueError` « réponse », aucune ligne créée.
- `test_un_essai_est_prevu_des_la_demande` : sans exécuter les publications, `essai_prevu_le` est entre les deux
  `timezone.now()` qui encadrent l'appel, `persistant is False`.

- [ ] **Étape 1** : écrire les tests, les voir échouer.
- [ ] **Étape 2** : modèle, migration (dépend de `("courriel", "0001_initial")`), service, `_expedier`.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/courriel` et `make migrations-check` verts ; cocher ; commit.

---

### Tâche 3 : essais numérotés et échecs persistants

**Fichiers :**
- Modifier : `apps/api/apps/courriel/{tasks,services}.py`
- Test : `apps/api/apps/courriel/tests/test_reprise.py`, `test_envoi.py`

**Interfaces :**
- Consomme : champs de la tâche 2.
- Produit : `envoyer(envoi_id: int, essai: int | None = None)` ; constantes `INTERVALLE_APRES_ECHEC = timedelta(hours=1)`
  et `DUREE_DE_REPRISE = timedelta(days=3)` dans `tasks.py`. Type : `Task[..., None]`.

Comportement, sous le `select_for_update` existant :
- `essai` = nombre d'essais déjà faits quand le message a été publié. S'il est donné et diffère de `envoi.tentatives`,
  la tâche ne fait rien : cet essai a déjà eu lieu. `None` (messages publiés avant ce lot) : pas de contrôle.
- Publications : le service publie `(pk, 0)` ; `self.retry(args=(envoi_id, envoi.tentatives), countdown=…)`.
- Toute exception de `_expedier` compte comme un essai raté (`except Exception`, journalisée par `journal.exception`
  si elle n'est ni `OSError` ni `SMTPException`, avec l'identifiant seul dans le message) : un message impossible à
  construire ne doit pas être repris sans fin.
- Essai raté, moins de `TENTATIVES_MAX` : reste en attente, `essai_prevu_le = maintenant + countdown`.
- Essai raté, `tentatives >= TENTATIVES_MAX` : `echec`. Persistant et `maintenant + 1 h <= cree_le + 3 jours` :
  `essai_prevu_le = maintenant + 1 h`. Persistant sinon : `essai_prevu_le = None` et
  `journal.error("E-mail %s (%s) abandonné après %s essais", pk, type_message, tentatives)`. Non persistant : `None`.
- Envoyé : `essai_prevu_le = None`.

Tests (SMTP en panne par la fixture `smtp_en_panne` de `test_envoi.py`, à déplacer dans
`apps/courriel/tests/conftest.py` avec `file_immediate`, demandée par chaque module ; `envoyer.retry` remplacé par le
`noter` existant, qui note aussi `args`) :
- `test_un_meme_essai_publie_deux_fois_ne_compte_qu_une_fois` : `envoyer(pk, 0)` lève `Retry` ; le second appel
  revient sans erreur ; `tentatives == 1`, un seul délai noté.
- `test_essai_perime_n_envoie_rien` : `tentatives=2` en base, SMTP sain, `envoyer(pk, 0)` : `mail.outbox == []`.
- `test_la_nouvelle_tentative_porte_son_numero_et_sa_date` : `args == (pk, 1)`, `essai_prevu_le` ≈ maintenant + 30 s
  (encadré par deux `timezone.now()`).
- `test_message_impossible_compte_comme_essai` : ligne créée directement avec `sujet="a\nb"` ; `Retry`,
  `tentatives == 1`, `erreur` non vide.
- `test_echec_persistant_prevu_dans_une_heure` : `envoyer.delay(pk)` : `echec`, 5 essais, `essai_prevu_le` ≈
  maintenant + 1 h, aucun log « abandonné ».
- `test_echec_persistant_abandonne_apres_trois_jours` : `tentatives=5`, `cree_le = maintenant - 3 jours + 30 min` ;
  `envoyer(pk, 5)` : `essai_prevu_le is None`, un seul enregistrement `ERROR` dans `caplog`, sans l'adresse.
- `test_echec_ordinaire_sans_suite` : non persistant : `essai_prevu_le is None`.
- `test_envoye_plus_rien_de_prevu` : `essai_prevu_le is None`.

- [ ] **Étape 1** : écrire les tests, les voir échouer.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/courriel` vert, anciens tests compris ; cocher ; commit.

---

### Tâche 4 : reprise périodique et découverte des tâches

**Fichiers :**
- Créer : `apps/api/apps/courriel/periodique.py`
- Modifier : `apps/api/apps/courriel/tasks.py`, `apps/api/config/{decouverte,settings}.py`
- Test : `apps/api/apps/courriel/tests/test_reprise.py`, `apps/api/apps/noyau/tests/test_periodique.py`

**Interfaces :**
- Produit : `reprendre() -> int` (tâche `apps.courriel.tasks.reprendre`, nombre republié) ;
  `MARGE_DE_REPRISE = timedelta(minutes=5)` ;
  `planification_periodique(modules: Iterable[ModuleType] | None = None) -> dict[str, dict[str, object]]` dans
  `config/decouverte.py` (défaut : `modules_des_apps("periodique")`).

`reprendre`, dans une transaction, avec `select_for_update(skip_locked=True)`, prend :
- les `en_attente` dont `essai_prevu_le` est `null` (lignes antérieures au lot) ou `<= maintenant - 5 min` : un essai
  prévu plus tard, ou en retard de moins de cinq minutes, est laissé à la file ;
- les `echec` persistants dont `essai_prevu_le <= maintenant` : ils repassent `en_attente` (`tentatives` inchangé : un
  seul essai, puis `echec` à nouveau).

Pour chacun : `essai_prevu_le = maintenant`, puis `transaction.on_commit(partial(envoyer.delay, pk, tentatives),
robust=True)`. File injoignable : la ligne est reprise après la marge. Deux workers (donc deux Beat) : le verrou et la
date posée empêchent la double publication ; une publication doublée malgré tout est neutralisée par le numéro d'essai.

`periodique.py` (aucun import de modèle, comme tout module de ce nom : les réglages le chargent avant les apps) :

```python
PLANIFICATION: dict[str, dict[str, object]] = {
    "courriel-reprise": {"task": "apps.courriel.tasks.reprendre", "schedule": crontab(minute="*/5")},
}
```

`planification_periodique` fusionne les `PLANIFICATION` ; `ImproperlyConfigured` si une clé ne commence pas par le nom
de l'app (avant-dernier élément de `module.__name__`) ou si elle est déjà prise. `settings.py` :
`CELERY_BEAT_SCHEDULE = planification_periodique()` et `CELERY_BEAT_SCHEDULE_FILENAME = "/tmp/celerybeat-schedule"`
(le défaut, relatif, écrirait dans le dépôt monté sur `/app` ; `celery worker -B` sans `-s` lit ce réglage,
`celery/bin/worker.py` 5.7.0).

Tests de `reprendre` (publications exécutées par `django_capture_on_commit_callbacks(execute=True)`) :
- `test_publication_perdue_reprise_une_seule_fois` : demande sans publication, date reculée de 6 min ; `reprendre()
  == 1`, un e-mail ; second `reprendre() == 0`, toujours un e-mail.
- `test_essai_programme_laisse_a_la_file` (paramétré `essai_prevu_le` à +4 min et à -4 min) : `0`.
- `test_ligne_sans_date_reprise` : `essai_prevu_le=None`, `en_attente` : `1`.
- `test_reprise_et_publication_tardive_un_seul_essai` (SMTP en panne, `noter`) : publication de la demande gardée sans
  être exécutée, reprise, puis exécution de la publication d’origine : `tentatives == 1` et un seul délai noté.
- `test_echec_persistant_relance_quand_l_heure_est_venue` : `echec` persistant, date passée, SMTP sain : `1`, `envoye`.
  Date future : `0`. SMTP en panne : de nouveau `echec`, `tentatives == 6`, date à +1 h.
- `test_echec_ordinaire_jamais_repris`, `test_envoye_et_abandonne_jamais_repris` : `0`.
- `test_ligne_verrouillee_par_un_autre_worker_ignoree` (`django_db(transaction=True)`) : une seconde connexion
  (`connection.copy()`, `set_autocommit(False)`) fait `SELECT … FOR UPDATE` sur la ligne ; sur la connexion du test,
  `SET lock_timeout = '2s'` (un verrou attendu échoue au lieu de bloquer) ; `reprendre() == 0`. `rollback`, `close`
  et `RESET lock_timeout` dans un `finally`.

Tests de `test_periodique.py` (modules fabriqués par `types.ModuleType("apps.<app>.periodique")`) :
- `test_fusionne_les_planifications` ; `test_cle_sans_prefixe_refusee` ; `test_cle_en_double_refusee`.
- `test_chaque_tache_planifiee_existe` : après `celery_app.loader.import_default_modules()`, chaque `task` de
  `settings.CELERY_BEAT_SCHEDULE` est dans `celery_app.tasks`, et `"courriel-reprise"` y figure.
- `test_etat_de_beat_hors_du_depot` : `celery_app.conf.beat_schedule_filename` n'est pas sous `settings.BASE_DIR` et
  est absolu.

- [ ] **Étape 1** : écrire les tests, les voir échouer.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/courriel apps/api/apps/noyau"` vert ; cocher ; commit.

---

### Tâche 5 : Beat dans le worker (exception requise, voir « Exécution »)

**Fichiers :**
- Modifier : `compose.apps.yml` : service `worker`, ligne `command` ; service `e2e`, réseaux et `AGENT_LOT`

**Interfaces :**
- Consomme : `CELERY_BEAT_SCHEDULE`, `CELERY_BEAT_SCHEDULE_FILENAME`.

Nouvelle valeur :

```yaml
    command: watchfiles --filter python "celery -A config worker -B --loglevel info --concurrency 2" apps config
```

Service `e2e`, seconde exception : les tests navigateur du lot 14 lisent les e-mails dans Mailpit, qui n'est que sur le réseau
`infra`. Ajouter `AGENT_LOT: ${AGENT_LOT:-}` à son `environment` et remplacer `networks: [default]` par
`networks: [default, infra]`. `web` et `proxy` restent hors de `infra`. Preuve : depuis le conteneur `e2e`,
`http://mailpit:8025/api/v1/info` répond 200 et `http://proxy/` aussi.

- [ ] **Étape 1** : vérifier que les deux exceptions figurent dans le brief.
- [ ] **Étape 2** : modifier, puis `make up` ; `make ps` : `worker` sain.
- [ ] **Étape 3** : `docker compose -p fbse-ag-1-courriel-api -f compose.apps.yml -f compose.agent.yml logs --tail 100
  worker` montre `beat: Starting...` ; après un passage à un multiple de cinq minutes (relire les journaux plus tard,
  sans attente dans un script), `Sending due task courriel-reprise` et la tâche réussie. `git status` ne montre aucun
  `celerybeat-schedule*`. Si les variables de `.agent.env` manquent à la commande `docker`, lire les journaux avec
  `docker logs fbse-ag-1-courriel-api-worker-1 --tail 100`.
- [ ] **Étape 4** : cocher ; commit.

---

### Tâche 6 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make format`, puis `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/api/apps/courriel apps/api/apps/noyau"`.
- [ ] `make coverage-diff BASE=feature/federation` : 100 % du code modifié (suite complète, une seule fois).
- [ ] `make check-generated` (aucun changement attendu) et `make migrations-check`.
- [ ] e2e : sans objet (aucune UI ni route) ; la CI de la PR lance la suite entière.
- [ ] Périmètre : `make devteam-perimetre LOT=1-courriel-api PLAN=docs/superpowers/plans/federation/1-courriel-api.md
  BASE=origin/feature/federation` ; attendu : « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler, dont
  pour le lot 7 : limiter par `adresse_visiteur`, jamais par `get_ident` de DRF (qui prend tout l'en-tête) ; traiter
  `""` comme un compteur commun ; une tâche périodique doit supporter deux exécutions simultanées.
