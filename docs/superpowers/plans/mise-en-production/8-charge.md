# Lot 8 : Test de charge : plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : une commande rejoue le samedi de tournoi du § 8 sur les images de production, avec des données fictives,
et rend un verdict répétable, sans pouvoir viser un site ouvert.

**Architecture** : `charge/lancer.sh` monte sa **propre pile d'essai jetable** (projet Compose `fbse-charge`, fichiers
de production et d'essai du lot 1, aucun port publié, secrets tirés au hasard), la remplit, puis lance k6 en conteneur
sur un réseau **interne** (sans Internet) où seul le proxy répond. Après le tir, il contrôle la base et les conteneurs.
La cible n'est jamais un paramètre.

**Stack** : Docker Compose, bash, k6 (`grafana/k6`), Django 6.1, pytest, bats.

**Spec** : `docs/superpowers/specs/2026-12-28-8-mise-en-production.md` (§ 4, 5, 8, 13, 16 « Organisation du travail » ;
elle fait autorité). Plan de la mission `mise-en-production`, lot `8-charge` sur 11.

## Exécution

- **Mission** : `mise-en-production` · **Issue** : à compléter au lancement
- **Branche** : `feature/mise-en-production-8-charge` · **Base** : `feature/mise-en-production` · **Profil** : complet
- **Dépendances** (à fusionner avant) : `1-images`.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- Un commit par tâche, une ligne, Conventional Commits en français, sans numéro d'issue, sans trailer, **jamais de
  mention de co-auteur IA** ; jamais de `--force` ni de `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Pile de mesure jetable et garde-fous · `feature/mise-en-production-8-charge`
- [ ] **Tâche 2** Données de volume fictives
- [ ] **Tâche 3** Visiteurs, bracket en direct et scores
- [ ] **Tâche 4** Cinquante inscriptions sans double place
- [ ] **Tâche 5** Verdict, rapport et répétition
- [ ] **Tâche 6** Documentation
- [ ] **Tâche 7** Vérification du lot et mesure

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher **seulement après tests verts** ; interruption : noter l'étape,
les fichiers touchés et la suite dans `> Reprise :`.

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Domaine local en `.test`, `CADDY_TLS=interne` : aucune autorité de certification réelle n'est contactée.
- Pile jetable `fbse-charge`, tirée de `compose.prod.yml` ; elle redéfinit `RESEAU_AMONT`. Sur le serveur, elle tourne essai éteint.
- La mesure locale ne prouve pas la taille du serveur. Le lot 10 la rejoue avec les limites du lot 2 (`/qr`, `/affiche`, `/api/v1/affiches/`).

## Fichiers du lot (exclusifs)

- `charge/**` [nouveau]
- `make/charge.mk` [nouveau]
- `docs/exploitation/charge.md` [nouveau]
- `docs/superpowers/plans/mise-en-production/8-charge.md` (ce plan : Avancement)

Aucun composant ni page : règle commune des composants, e2e et contrôle visuel sans objet.

## Fichiers en lecture seule

Tout le reste, dont `compose.prod.yml`, `compose.essai.yml`, `docker/**`, `.env.production.example`, `Makefile`,
`make/standard.mk`, `scripts/**`, `.github/**`, `apps/**`. Besoin d'y toucher → **s'arrêter et le signaler dans
l'issue**. Une page trop lente ou une erreur trouvée par la mesure se **signale** (mesure à l'appui), elle ne se corrige
pas ici.

## Exceptions à demander au porteur

| Fichier | Action | Raison |
|---|---|---|
| `make/charge.mk` | nouveau fragment de Makefile | cibles de charge |
| `charge/compose.charge.yml` | nouveau fichier Compose | retire les ports publiés, ajoute le réseau interne |
| `charge/lancer.sh` | `down --volumes` sur le seul projet `fbse-charge` | repartir d'une base et de compteurs vides à chaque tir |
| `charge/lancer.sh` | fichier d'environnement temporaire (secrets d'essai tirés au hasard, mode 600, effacé à la fin) | démarrer les images de production |
| `charge/lancer.sh` | `docker update --cpuset-cpus` sur ses seuls conteneurs | approcher les 4 processeurs du serveur |
| `charge/lancer.sh` | image tierce `grafana/k6` | outil de charge |
| `make/charge.mk` | montage de `charge/` en lecture seule dans un conteneur `api` jetable | tests et remplissage |

## À vérifier au lancement

Lots non codés. Un nom différent se suit ; une capacité absente se signale.

- Lot 1 : `compose.prod.yml` + `compose.essai.yml` acceptent `-p fbse-charge` (aucun `name:` figé ni `external` sur un
  volume ou un réseau) ; fichier d'environnement choisi à l'appel (`--env-file` et `env_file:` des services).
- Lot 1 : `make prod-construire` ; noms des images rendus par `docker compose config --images`.
- Lot 1 : noms des variables de `.env.production.example` ; services `proxy`, `api`, `worker`, `web` ; limites de mémoire.
- Lot 1 : en essai, le proxy sert un nom local (`charge.test`) en HTTPS avec l'autorité interne de Caddy ; comment le
  mot de passe d'essai est réglé. Les cookies sont `Secure` : sans HTTPS, pas d'inscription.
- Lot 1 : en `FBSE_ENV=essai`, `donnees_demo` est permise et aucun e-mail ne sort.
- Lot 1 ou 5 : `Makefile` inclut `make/charge.mk` (`-include make/*.mk`). Sinon : **s'arrêter**.
- Lot 2 : limites par adresse IP ajoutées (attendues : `/qr/*.png` et `/affiche/…` seulement, 30 par minute).
- 5a : famille `compte-creation`, 60 par heure et par IP, 3 par adresse e-mail.
- 5b : `GET|POST /i/<code>`, noms des champs du formulaire (`cle_envoi`, jeton CSRF, date de naissance…), texte
  « Complet » ; états `inscrit`, `attente-courriel` qui prennent une place.
- 4b : `GET /api/v1/tournois/{slug}/bracket` (`ETag`, 304) ; `matchs.services.{configurer,tirer,saisir}` (6b ajoute
  `envoi`).
- 6a : la base neuve est en maintenance ou fermée : service qui l'ouvre.
- 6b : `donnees_essais` et les services d'`inscriptions`, `tournois` pour créer des tournois.
- Routes publiques du site (liste de la tâche 3).
- Version et empreinte de `grafana/k6` : 2.4.0 est la dernière version publiée au 2026-12-28 (licence AGPL-3.0,
  employée telle quelle, non redistribuée) ; relire la documentation 2.x, relever l'empreinte et figer l'image par elle.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM ; fabriques ou services. 100 % du code
  Python modifié couvert (mesuré par `make charge-test`). Ni `retry` ni attente fixe pour masquer une instabilité.
- Sur la machine : `make`, `docker`, `git`, `gh`.
- **Aucune adresse au choix** : ni variable, ni argument, ni fichier de réglage ne donne la cible.
- On ne supprime que ce que le script a créé, nommément ; jamais de `prune`, jamais un conteneur d'un autre projet.
- Aucun secret dans le dépôt ni dans un rapport. Données inventées, adresses en `.example`.
- Aucun réglage de production changé pour la mesure : ni limite relevée, ni en-tête d'adresse IP forgé, ni cache ajouté.

## Décisions

**Outil** : k6 (scénarios, seuils, arrivées à cadence fixe, temps serveur séparé de la connexion).

**Pile à part plutôt que `essai.fbse.bj`** : mêmes images et mêmes fichiers, sans port ni nom public. Sur le serveur,
pendant la session d'ouverture, la même commande se lance **sur le serveur**, pile `essai.fbse.bj` éteinte. Elle ne peut
toucher ni le site ni ses données.

**Les 500 personnes** (utilisateurs virtuels k6, montée 2 min, palier 10 min) :

| Groupe | Nombre | Comportement |
|---|---|---|
| Bracket en direct | 200 | page du bracket et ses fichiers, puis `GET …/bracket` toutes les 30 s avec `If-None-Match` |
| Visiteurs | 250 | parcourt les pages publiques, 10 à 30 s entre deux, français et anglais |
| Inscriptions, étalées | 30 | page du QR puis envoi, 6 par minute sur 5 min ; 5 renvoient le même formulaire |
| Inscriptions, rafale | 20 | envois **au même instant** pour un tournoi à **une** place |

**Limites par adresse IP** : tout part d'une seule adresse, comme une salle. 30 + 20 + 5 = 55 créations, sous les 60 par
heure ; compteurs vides à chaque tir (pile neuve). `/qr/*.png` et `/affiche/…` **ne sont pas demandés** (30 par minute :
leur limite est prouvée par le lot 2). Un 429 compte comme une erreur.

**Temps « côté serveur »** : `http_req_duration` de k6, sur le palier (la montée chauffe les caches).

**Verdict** (tout doit tenir) : 95e centile < 1 000 ms pour les pages, les inscriptions et les données du bracket ;
aucune réponse ≥ 400 ; aucune itération abandonnée ; aucun 5xx dans les journaux ; aucun conteneur redémarré ou tué par
manque de mémoire ; contrôle de la base vert.

**Ce que la mesure locale prouve** : aucune erreur sous cette foule, aucune double place, aucun service saturé ou tué
dans ses limites, et les écarts d'une version à l'autre sur la même machine. **Ce qu'elle ne prouve pas** : les temps du
vrai serveur (processeur, disque et architecture différents), la taille du serveur, le réseau et la 3G au Bénin, le
certificat réel. Le § 13 « charge tenue » ne se coche qu'après le tir sur le serveur.

## Points de revue

1. **Viser le vrai site** : aucun chemin ne mène hors du réseau interne ; k6 refuse un nom qui ne finit pas par `.test`.
2. **Destruction** : `down --volumes` seulement après avoir vérifié que chaque volume commence par `fbse-charge_` et
   n'est pas externe.
3. **Fausse mesure** : autre conteneur actif, limite d'IP atteinte, scénario qui ne reçoit que des 304, inscriptions
   toutes refusées, pages en maintenance servies en 200 : chacun doit faire échouer ou invalider.
4. **Double place** : le contrôle lit la base, pas les réponses ; il doit échouer sur des données fautives.
5. **Secrets et e-mails** : rien dans les rapports ni les journaux copiés ; aucun envoi réel.
6. **Dates** : tournois créés par rapport au jour du Bénin ; un tir proche de minuit ne ferme pas les inscriptions.
7. **Générateur saturé** : k6 à court de processeur gonfle les temps ; son usage figure au rapport.

Critères de la spec : § 8 « Charge » ; § 13 « charge du § 8 tenue » (part locale) ; § 4 « taille vérifiée » (outil).

---

### Tâche 1 : pile de mesure jetable et garde-fous

**Fichiers :** créer `charge/{lancer.sh,compose.charge.yml,.gitignore}`, `charge/tests/{lancer.bats,fakes/docker}`,
`make/charge.mk`.

**Interfaces :**
- Consomme : fichiers Compose et images du lot 1.
- Produit : `make charge-preparer`, `make charge-arreter`, `make charge-test` ;
  `charge/lancer.sh preparer|arreter|fumee|mesurer` ; codes de sortie 0 tenu, 1 non tenu, 2 configuration refusée,
  3 mesure non valable.
- `compose.charge.yml` : `proxy` avec `ports: !reset []`, réseau `banc` (`internal: true`), alias `charge.test`.
- Secrets : chaque variable de `.env.production.example` reçoit une valeur au hasard ; les non secrètes (`FBSE_ENV=essai`,
  adresse du site, hôtes permis) sont écrites par le script. Fichier en `mktemp`, `trap` qui l'efface.

`preparer` : refuser, puis `down --volumes` de `fbse-charge`, `up -d --wait`, `docker update --cpuset-cpus 0-3` si Docker
a 6 processeurs ou plus. Images absentes : « lancer `make prod-construire` » (le script ne construit rien).

- [ ] **Étape 1** : tests bats avec un faux `docker` qui note ses appels, vus en échec : `refuse si un autre conteneur
  tourne et le nomme sans l'arrêter` ; `AUTRES=accepte marque la mesure non valable` ; `refuse CIBLE et URL` ;
  `refuse un volume externe ou hors projet avant tout down` ; `ne nomme que le projet fbse-charge` ; `efface le fichier
  de secrets même en échec` ; `aucun prune` ; `moins de 6 processeurs : noté au rapport`.
- [ ] **Étape 2** : implémenter. `charge-test` = bats et shellcheck dans `fbse-outils`, puis `ruff` et `pytest` de
  `charge/tests` dans un conteneur `api` de développement (`-v $(CURDIR)/charge:/charge:ro`, réglages
  `/app/pyproject.toml`, couverture de `/charge` à 100 %).
- [ ] **Étape 3** : `make prod-construire`, `make charge-preparer`, `make charge-arreter` ; aucun volume ni réseau
  `fbse-charge` ne reste, la pile principale est intacte. Cocher ; commit
  `test(charge): monte une pile de mesure jetable et fermée`.

---

### Tâche 2 : données de volume fictives

**Fichiers :** créer `charge/semer.py`, `charge/tests/test_semer.py`.

**Interfaces — Produit :**

```python
@dataclass(frozen=True)
class Volume: joueurs: int = 2000; teams: int = 200; tournois: int = 60; actualites: int = 300; tableau: int = 256
def semer(volume: Volume = Volume(), *, jour: date | None = None) -> Cibles: ...
# Cibles : slug du tournoi en direct, code QR « étalé » (64 places), code QR « une place », slugs des fiches à parcourir
def main() -> None: ...            # refuse hors FBSE_ENV == "essai" ; écrit Cibles en JSON sur la sortie
```

Après `donnees_demo`, par les **services** : ouvrir le site ; un tournoi en cours de 256 joueurs, tiré, un match sur
trois saisi ; des tournois passés avec résultats ; les deux tournois ouverts (majeurs, sans certification). Noms
« Charge J0001 », graine fixe : deux semis donnent les mêmes noms et slugs. Les joueurs, teams et actualités peuvent être
créés en masse seulement si le service rend le semis de plus de 5 min : le signaler alors.

- [ ] **Étape 1** : tests avec un petit `Volume` (20, 4, 4, 5, 8), vus en échec : `refuse_hors_essai_sans_ecrire`
  (`production`, `local`) ; `compte_les_volumes` ; `tournoi_en_direct_tire` ; `un_tournoi_a_une_place` ;
  `aucun_mineur` ; `aucune_adresse_hors_example` ; `aucun_courriel_en_file` ; `memes_slugs_a_chaque_semis`.
- [ ] **Étape 2** : implémenter ; `preparer` appelle `donnees_demo` puis `semer.py` dans `api`, sans code monté dans la
  pile servie (conteneur jetable).
- [ ] **Étape 3** : `make charge-test` vert ; `make charge-preparer` en moins de 10 min, durée notée. Cocher ; commit
  `test(charge): remplit la pile d'essai de données fictives`.

---

### Tâche 3 : visiteurs, bracket en direct et scores

**Fichiers :** créer `charge/{scenario.js,parcours.js,scores.py}`, `charge/tests/{test_parcours.js,test_scores.py}`.

**Interfaces :**
- Consomme : `Cibles` (fichier JSON monté dans k6).
- Produit : `PROFILS = { fumee, samedi }` ; étiquettes `genre` (`page`, `donnees`, `fichier`, `inscription`), `phase`
  (`montee`, `palier`), `nom` (adresse sans identifiant) ; `jouer_scores(slug: str, nombre: int) -> int` (un match saisi
  par appel, rend le nombre de matchs restants).
- Pages : `/`, `/tournois`, `/tournois/<slug>` (et `/bracket`, `/matchs`, `/resultats`), `/calendrier`, `/joueurs`,
  `/joueurs/<slug>`, `/teams`, `/classements`, `/actualites`, `/actualites/<slug>`, `/jeux`, et leurs `/en/…`.
- Fichiers : les `/_next/static/…` et images de la page, une fois par utilisateur virtuel (comme son cache).
- k6 : réseau `fbse-charge_banc` seul, `--cpuset-cpus` hors de 0-3, `insecureSkipTLSVerify`, choix des pages par
  `(__VU, __ITER)` sans hasard. `scores.py` tourne en parallèle, un match toutes les 20 s.

`make charge-fumee` : 2 min, 1 passage de **chaque** adresse puis 10 utilisateurs ; une adresse qui ne répond pas 200 ou
une page de maintenance arrête tout.

- [ ] **Étape 1** : tests, vus en échec : `test_parcours.js` (lancé par k6, `--network none`) :
  `500 = 200 + 250 + 30 + 20`, `refuse un hôte hors .test`, `aucune adresse /qr/ ni /affiche/`, `tirage déterministe` ;
  `test_scores.py` : `saisit_un_match_et_change_le_bracket`, `refuse_hors_essai`, `zero_restant_sans_erreur`.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make charge-fumee` vert ; au rapport k6, des réponses 200 **et** 304 sur le bracket. Cocher ; commit
  `test(charge): simule les visiteurs et le bracket en direct`.

---

### Tâche 4 : cinquante inscriptions sans double place

**Fichiers :** créer `charge/{inscriptions.js,verifier.py}`, `charge/tests/test_verifier.py` ; modifier `scenario.js`.

**Interfaces :**

```python
def verifier(cibles: Cibles) -> list[str]: ...   # manquements en français ; vide = tenu ; main() sort 1 sinon
```

- k6 : `GET /i/<code>`, relève le jeton CSRF et `cle_envoi`, `POST` avec `Origin`, une personne majeure inventée par
  itération. Étalé : `constant-arrival-rate`, 6 par minute, 5 min, 30 envois. Rafale : 20 utilisateurs qui attendent
  une même heure (`setup`), à la 3e minute du palier. Cinq des étalés renvoient le même corps.
- Contrôles de `verifier` : tournoi à une place : **exactement une** inscription qui prend une place ; tournoi étalé :
  exactement 30, une par personne ; aucune épreuve au-dessus de ses places ; aucun joueur deux fois ; au plus 50 comptes
  créés par le tir.

- [ ] **Étape 1** : tests, vus en échec : `tout_tenu_liste_vide` ; `deux_pour_une_place` ; `joueur_en_double` ;
  `inscription_perdue` ; `rafale_toute_refusee` (les lignes fautives sont écrites par l'ORM, hors service).
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make charge-test` et `make charge-fumee` (rafale de 5) verts. Cocher ; commit
  `test(charge): vérifie les inscriptions simultanées dans la base`.

---

### Tâche 5 : verdict, rapport et répétition

**Fichiers :** modifier `charge/lancer.sh`, `scenario.js`, `make/charge.mk` ; créer `charge/verdict.py`,
`charge/tests/test_verdict.py`.

**Interfaces :**
- `make charge [TIRS=3]` : chaque tir repart d'une pile neuve, puis pile arrêtée.
- Seuils k6 : `http_req_duration{genre:page,phase:palier}: p(95)<1000`, de même `inscription` et `donnees` ;
  `http_req_failed: rate==0` ; `checks: rate==1` ; `dropped_iterations: count==0`.
- `verdict.py juger(tirs: list[Tir]) -> Verdict(code, lignes)` (bibliothèque standard seule).
- Sortie `charge/resultats/<horodatage>/` (ignorée par git) : `rapport.md` en français et JSON : commit, identifiants des
  images, processeurs et mémoire de Docker, limites de la pile, conditions dégradées, par tir et par `nom` le 95e
  centile, erreurs, redémarrages, pic de mémoire et de processeur de la pile et de k6, puis « Ce que ce résultat
  prouve / ne prouve pas ».

- [ ] **Étape 1** : tests, vus en échec : `un_tir_rate_suffit` ; `une_erreur_suffit` ; `redemarrage_ou_memoire_tuee` ;
  `autres_conteneurs_code_3` ; `ecart_de_plus_de_20_pourcent_entre_tirs_signale` ; `aucun_secret_dans_le_rapport`.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make charge-test` vert ; cocher ; commit `test(charge): rend un verdict répétable et daté`.

---

### Tâche 6 : documentation

**Fichiers :** créer `docs/exploitation/charge.md`.

Français simple, une personne non développeur : à quoi sert le test ; avant de lancer (rien d'autre ne tourne, site
jamais ouvert à ce moment, durée) ; `make prod-construire` puis `make charge` ; sur le serveur (pile d'essai éteinte,
moment choisi par le porteur, la charge et le générateur partagent la machine : résultat prudent) ; lire le rapport ;
que faire si « non tenu » ou « non valable » ; ce que le résultat prouve et ne prouve pas (reprendre « Décisions »).

- [ ] **Étape 1** : écrire ; suivre le texte mot à mot pour une `make charge-fumee`.
- [ ] **Étape 2** : cocher ; commit `docs(exploitation): explique le test de charge`.

---

### Tâche 7 : vérification du lot et mesure

**Fichiers :** aucun nouveau.

- [ ] `make lint`, `make typecheck`, `make scripts-test`, `make charge-test`.
- [ ] `make coverage-diff BASE=feature/mise-en-production` (le code de `charge/` est mesuré par `charge-test`).
- [ ] `make check-generated`, `make migrations-check` : sans objet, vérifiés inchangés. e2e : sans objet.
- [ ] Mesure : **demander au superviseur la machine pour soi** (aucun autre agent, piles arrêtées par leurs
  propriétaires), puis `make charge` en arrière-plan, journal tenu ; trois tirs, rapport résumé dans l'issue. Machine non
  libérée : `Statut: PARTIAL`, jamais un résultat « non valable » présenté comme bon.
- [ ] Périmètre : `make devteam-perimetre LOT=8-charge PLAN=docs/superpowers/plans/mise-en-production/8-charge.md BASE=origin/feature/mise-en-production` : « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
