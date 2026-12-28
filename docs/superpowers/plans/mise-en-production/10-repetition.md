# Répétition de la mise en production — Plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche, cases `- [ ]`. Ici, « test d'abord » veut dire : écrire le résultat
> attendu de chaque essai **avant** de le lancer, puis noter le résultat réel.

**Objectif** : répéter en local toute la mise en production (serveur vide, déploiement, panne, retour, restauration
chronométrée), faire la revue de sécurité, juger les critères du § 13 un par un et livrer le guide de la session
d'ouverture.

**Architecture** : « serveur vide » = un conteneur Docker-dans-Docker sur un réseau **sans sortie vers
l'extérieur**. Il reçoit le dépôt (commits seuls) et les images, puis on y suit la seule documentation. À côté, sur le
même réseau : un faux S3 externe et un faux serveur SMTP. Aucun script nouveau : les commandes du banc sont écrites
dans `docs/exploitation/repetition.md`.

**Spec** : `docs/superpowers/specs/2026-12-28-8-mise-en-production.md` (§ 16 ; elle fait autorité). Plan de la mission
`mise-en-production`, lot `10-repetition`, 10e de 10 lots.

## Exécution

- **Mission** : `mise-en-production` · **Issue** : à compléter au lancement
- **Branche** : `feature/mise-en-production-10-repetition` · **Base** : `feature/mise-en-production` · **Profil** : complet
- **Dépendances** (à fusionner avant) : tous les autres lots.
- En exécution automatisée, un commit par tâche sur la branche du lot (Conventional Commits en français, une ligne, sans
  trailer ni mention d’IA) ; jamais sur une branche protégée, ni `--force` ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Serveur vide simulé et guide d'installation · `feature/mise-en-production-10-repetition`
- [ ] **Tâche 2** Déploiement, panne, page de secours et retour
- [ ] **Tâche 3** Restauration sur machine vide, effacements rejoués, alertes
- [ ] **Tâche 4** Ports, secrets, contrôle d'ouverture, charge
- [ ] **Tâche 5** Revue de sécurité et suite des constats
- [ ] **Tâche 6** Parcours d'ouverture dans le navigateur
- [ ] **Tâche 7** Critères du § 13, guide d'ouverture, README
- [ ] **Tâche 8** Vérification du lot

> Reprise : (vide)

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Cibles : `CIBLE=production` ou `CIBLE=essai` ; un serveur marqué refuse d'agir sans elle. `sauvegarder` et la restauration sont dans `make/sauvegarde.mk` (3) ; `deployer`, `revenir`, `controle-ouverture`, `textes-legaux-preparer` et `demo` d'essai dans `make/production.mk` (5) ; `admin-premier` et `admin-secours` restent dans `make/administration.mk` (6a).
- Contrat : `sauvegardes.lecture.etat() -> list[Sauvegarde]`, `Sauvegarde(date, taille, reussie, complete, essai_le, essai_reussi)` ; la santé se juge sur les lignes `complete`. Seuils importés : `ANCIENNE_APRES` (26 h), `ESSAI_ANCIEN_APRES` (35 jours), `DEMANDE_SANS_REPONSE_APRES` (15 minutes).
- Mailpit : présent dans `compose.essai.yml` seulement, derrière le mot de passe de la pile d'essai ; jamais en production. Aucun e-mail ne sort de l'essai.
- Domaine local en `.test`, `CADDY_TLS=interne` : aucune autorité de certification réelle n'est contactée.
- Attend aussi le lot 11. `docs/administration.md` est ajouté à ce lot (cartes du lot 6).
- La revue cherche aussi « [à compléter », « [to be completed » et `.example` dans `apps/web/src`. Le détail d'un constat grave ne va ni dans le dépôt public ni dans une issue.
- Prouve de bout en bout une sauvegarde lancée depuis le panel, publie les textes 1.0 sur une base jetable et contrôle les pages aux cinq largeurs.
- `ouverture.md` gagne l'étape `CSP_MODE=stricte` après observation ; `specs/README.md` : la ligne « 500 à corps vide » est réglée.

## Fichiers du lot (exclusifs)

- `docs/exploitation/**`
- `docs/superpowers/plans/mise-en-production/ouverture.md`
- `apps/web/e2e/tests/**`
- `docs/superpowers/specs/README.md`
- `README.md`
- `docs/superpowers/plans/mise-en-production/10-repetition.md` (ce plan : Avancement)
- `docs/administration.md`

## Fichiers en lecture seule

- `apps/api/**`, `apps/web/src/**`, `apps/web/e2e/outils/**`, `apps/web/e2e/playwright.config.ts`
- `compose*.yml`, `docker/**`, `.env*`, `.github/workflows/**`, `Makefile`, `make/**`, `scripts/**`, `charge/**`, `tests/**`

Défaut dans ces fichiers → **ne pas le corriger ici** : issue avec reproduction et lot
propriétaire ; le lead ouvre une correction `fix/mise-en-production-<sujet>` vers la branche de la mission. Après sa
fusion, rejouer l’essai.

## Exceptions à demander au porteur

Sans accord inscrit dans l’état de la mission, s’arrêter.

| Action | Fichier ou ressource | Raison |
|---|---|---|
| Lancer un conteneur `--privileged` | `fbse-mep10-serveur` (Docker-dans-Docker) | Simuler une machine vide |
| Télécharger des images tierces | Docker-dans-Docker, outil de recherche de secrets | Banc et contrôle du § 13 |
| Créer puis supprimer des volumes nommés | `fbse-mep10-*` et volumes **internes** au serveur simulé | Restauration sur machine vide |
| Créer un fichier de secrets d'essai | `.env.production` **dans le serveur simulé seulement** | Valeurs tirées au hasard, détruites avec le conteneur |
| Restaurer une base | base de la pile simulée | Critère de restauration |

Refus du premier : projet Compose `fbse-mep10` à volumes neufs ; l’installation sur machine vide est **non prouvée**.

## Contraintes globales

- **Interdits absolus** : aucune connexion à un serveur, un registre payant, un DNS, Wasabi, un service d'e-mail ou de
  surveillance réels ; aucun achat, compte ou clé ; workflow de déploiement jamais activé ; aucune étiquette ni fusion.
- Aucun secret ni donnée réelle dans le dépôt, les journaux recopiés, l'issue ou les captures. Domaines d'essai en
  `.test`.
- Ressources de l'hôte préfixées `fbse-mep10-`, supprimées **nommément** ; jamais de `prune`.
- **Une pile de production à la fois** ; arrêter la pile du lot (`make down`) pendant le banc.
- Images tierces : version, licence et entretien vérifiés sur la documentation officielle, figées par empreinte ; ce qui
  n'est pas vérifié est écrit « à vérifier ».
- e2e écrit d’abord ; ni mock de la base, ni `retry`, ni attente fixe ; code de production jamais modifié pour un test.
- Sur l’hôte : `docker`, `make`, `git`, `gh`. Dans le serveur simulé : seulement ce que dit la documentation, en français
  simple pour un non-développeur.

## Points de revue

1. **Triche du banc** : fichier non commité, image déjà là, commande absente de la doc.
2. **Contact extérieur** : réseau `--internal` ; aucun certificat demandé à une autorité réelle ; faux SMTP et S3.
3. **Fuite** : secret dans un compte rendu ; faille non corrigée détaillée dans le dépôt public ou une issue.
4. **Restauration** : lignes **et** fichiers ; un effacé ne revient pas.
5. **Faux vert** : « prouvé en local » n’est pas « critère rempli ».

Contrôle visuel à 375, 768, 1024, 1440 et 1920 px (secours, parcours).

## À vérifier au lancement

- Lot 1 : `make prod-construire`, `make prod-demarrer`, noms des images, `compose.prod.yml`, `compose.essai.yml`, chemin du
  fichier de secrets, `.env.production.example`, `docs/exploitation/secrets.md`.
- Lot 2 : Caddyfile de production, variable du domaine et **certificat local sans autorité extérieure** ; page de secours.
- Lot 3 : `make sauvegarder`, `make restaurer-essai`, procédure de **restauration complète**, `compose.sauvegarde.yml`,
  `docs/exploitation/sauvegardes.md`.
- 5a (lot 4) : `python manage.py exporter_registre`, `rejouer_effacements`.
- Lot 4 : `make controle-ouverture`, `manage.py cocher_relecture` (relectures du § 12),
  `docs/exploitation/ouverture.md`.
- Lot 5 : `make deployer VERSION=…`, `make revenir`, comment une version arrive sur le serveur sans registre,
  `docs/exploitation/deployer.md`.
- Lot 7 : liste des alertes, `compose.surveillance.yml`, fiches `docs/exploitation/alertes/`.
- Lot 8 : commandes de `make/charge.mk`, `docs/exploitation/charge.md`.
- Lot 9 : comment une version `1.0` est publiée, `docs/exploitation/textes.md`.
- 6a : `make admin-premier`, `make admin-secours`, `/pilote/<jeton>`, adresse de santé, **utilisables sur la pile de
  production** (les cibles du plan 6a visent la pile locale).
- 5b et 6b : outils des parcours, `donnees_essais`, `apps/web/e2e/outils/essais.ts`.

---

### Tâche 1 : serveur vide simulé et guide d'installation

**Fichiers :** créer `docs/exploitation/README.md` (sommaire), `installer.md`, `repetition.md` (banc et comptes rendus).

**Interfaces :**
- Consomme : images et Compose (lot 1), Caddy (lot 2), `secrets.md`.
- Produit : un serveur simulé sain.

Banc, écrit dans `repetition.md` :
- réseau `docker network create --internal fbse-mep10-net` ;
- `fbse-mep10-serveur` : image Docker-dans-Docker (version à vérifier) complétée de `make`, `git`, `bash`, `curl`,
  construite avant, depuis l'entrée standard ; volume `fbse-mep10-serveur-docker` pour son `/var/lib/docker` ; alias réseau
  `fbse.test`, `www.fbse.test`, `essai.fbse.test` ;
- `fbse-mep10-wasabi` (second S3, image du projet) et `fbse-mep10-smtp` (Mailpit), hors du serveur ;
- dépôt : `git bundle`, `docker cp`, `git clone` dans le serveur ; images : `docker save` puis `docker load`.

- [ ] **Étape 1** : écrire les attendus : serveur sans image ni volume ni fichier au départ ; aucune sortie (un appel
  externe échoue) ; en fin d'installation, tous les services sains, santé 200, `www` renvoyé, site en maintenance (base
  neuve), Mailpit absent du serveur, aucune donnée de démonstration ; démarrage refusé avec message clair pour : secret
  absent, secret de développement, `FBSE_ENV=local` ; durée < 60 min hors contenus.
- [ ] **Étape 2** : écrire `installer.md` (préparation de la machine, secrets tirés au hasard sur place, démarrage, premier
  super administrateur, activation des sauvegardes et de la surveillance, contrôle). Ce qui ne s'exécute pas en
  conteneur (compte sans `root` à distance, clé SSH, pare-feu, mises à jour automatiques) est écrit et marqué « à faire
  sur le vrai serveur, non répété ».
- [ ] **Étape 3** : monter le banc, suivre `installer.md` **ligne à ligne, chronomètre lancé**. Toute commande manquante
  est ajoutée à la doc, puis **l'installation est refaite depuis zéro** ; seule la dernière compte. Compte rendu (date,
  commit, durées par étape, résultats). Commit `docs(exploitation): répète l'installation sur un serveur vide`.

### Tâche 2 : déploiement, panne, page de secours et retour

**Fichiers :** compléter `repetition.md` ; créer `docs/exploitation/panne.md` (quoi faire quand le site ne répond plus,
renvoi aux fiches d'alerte) ; compléter `deployer.md` si un essai y montre un manque.

**Interfaces :**
- Consomme : `make deployer VERSION=…`, `make revenir`, page de secours.
- Produit : les mesures des critères « déploiement » et « page de secours ».

Versions d'essai, construites hors du dépôt : A (commit courant) ; B saine (même code, autre étiquette) ; C cassée
(image dérivée de l'API dont la commande de démarrage échoue). Un client du réseau interroge le site chaque seconde.

- [ ] **Étape 1** : attendus : A → B : sauvegarde faite avant, santé et dix adresses vertes, coupure < 30 s ; B → C :
  échec détecté, **retour automatique** à B, données intactes ; `make revenir` : version précédente en < 5 min, base non
  touchée ; migration incompatible : refusée par le contrôle du lot 5.
- [ ] **Étape 2** : jouer les quatre essais, noter durées, coupure et journaux utiles (sans secret).
- [ ] **Étape 3** : arrêter `web` seul, puis l'API seule, puis mettre en maintenance et arrêter `web`. Sur `/`, `/en`, un
  lien court, `/qr/…` et `/affiche/…` : statut 503, page de secours en français et en anglais, aucun 502. Captures aux
  cinq largeurs (conteneur Playwright du lot sur le réseau du banc) ; débordement et lisibilité contrôlés à l'œil.
- [ ] **Étape 4** : redémarrer le serveur simulé : tous les services reviennent seuls. Commit
  `docs(exploitation): répète le déploiement, la panne et le retour arrière`.

### Tâche 3 : restauration sur machine vide, effacements rejoués, alertes

**Fichiers :** compléter `repetition.md`, `sauvegardes.md`, `alertes/**`.

**Interfaces :**
- Consomme : `make sauvegarder`, `make restaurer-essai`, restauration complète (lot 3), `exporter_registre`,
  `rejouer_effacements`, alertes (lot 7).
- Produit : durée de restauration ; alertes vues.

Données : serveur simulé en `FBSE_ENV=essai`, avec la démonstration (comptes, fichiers privés et publics, résultats).

- [ ] **Étape 1** : attendus : copie **chiffrée** dans le faux Wasabi (aucun e-mail ni pseudo lisible dans les objets) ;
  la clé des sauvegardes ne peut pas effacer si le faux service sait le reproduire (sinon « à vérifier sur Wasabi ») ;
  restauration < 2 h ; mêmes nombres de lignes par table, mêmes fichiers et empreintes, hors effacements.
- [ ] **Étape 2** : relever l'original (lignes par table, liste des fichiers avec empreintes), sauvegarder, **puis**
  supprimer un compte avec profil à résultat et un profil sans résultat ; vérifier que le registre est copié hors du
  serveur sans attendre la nuit.
- [ ] **Étape 3** : détruire `fbse-mep10-serveur` **et son volume**, réinstaller par `installer.md`, restaurer par la seule
  doc, clé fournie à la main puis retirée, site fermé ; rejouer les effacements ; chronométrer du serveur vide au site
  rouvert. Comparer ; second rejeu : 0 ; aucun e-mail envoyé. Lancer aussi `make restaurer-essai` : base isolée détruite
  après.
- [ ] **Étape 4** : déclencher **chaque** alerte du lot 7 (au moins : site arrêté, disque 80 %, mémoire, certificat,
  sauvegarde manquée, relevé manqué, file d'e-mails bloquée, erreurs répétées, 35 jours sans essai de restauration),
  lire les deux destinataires d'essai dans le faux SMTP, suivre la fiche d'intervention de chacune. Aucune attente fixe
  de plusieurs jours : seuils ou dates réglés par la configuration prévue ; si impossible, le signaler au lot 7.
- [ ] **Étape 5** : commit `docs(exploitation): chronomètre la restauration et essaie les alertes`.

### Tâche 4 : ports, secrets, contrôle d'ouverture, charge

**Fichiers :** compléter `repetition.md`.

**Interfaces :**
- Consomme : banc en mode production, `make controle-ouverture`, `charge.md`.
- Produit : constats repris par la tâche 5.

- [ ] **Étape 1** : depuis un client du réseau, balayer les ports TCP du serveur : seuls 80 et 443 répondent (l'accès
  d'administration n'existe pas dans le banc) ; base, Redis, S3, API et web fermés. Conteneurs sans `root`, aucun code
  monté, limites de mémoire et de journaux présentes (`docker inspect`).
- [ ] **Étape 2** : sur les images réelles : `/demo/…`, préfixe `d`, `make demo` et comptes de démonstration refusés ;
  adresse IP non falsifiable (`X-Forwarded-For` et `X_Forwarded_For`) ; 31e fichier QR ou affiche en une minute refusé ;
  un jeton et un terme de recherche envoyés n'apparaissent dans **aucun** journal, proxy compris.
- [ ] **Étape 3** : recherche de secrets dans **tout l'historique** git et dans le contenu exporté de chaque image (outil
  en conteneur `--network none`, dépôt en lecture seule ; choix et empreinte notés). Chaque signalement est jugé ; un
  vrai secret → **s'arrêter**, prévenir le porteur (remplacer la valeur ; ne pas réécrire l'historique).
- [ ] **Étape 4** : `make controle-ouverture` sur base neuve : **rouge**, chaque blocage du § 10 cité. Saisir des valeurs
  fictives (super administrateur, commission, règlements, textes `1.0`, relectures) jusqu'au **vert** ; remettre un à un
  chaque défaut et le revoir bloquer.
- [ ] **Étape 5** : relever les mesures du lot 8 (95 % des pages < 1 s, aucune erreur) avec la machine et la date ; les
  relancer sur le banc si la mémoire le permet, sinon le dire. Mesure indicative, à refaire sur la pile d'essai réelle.
  Commit `docs(exploitation): contrôle les ports, les secrets et l'ouverture`.

### Tâche 5 : revue de sécurité et suite des constats

**Fichiers :** créer `docs/exploitation/securite.md`.

**Interfaces :**
- Consomme : branche de la mission, constats de la tâche 4.
- Produit : grille jugée ; liste des risques acceptés.

- [ ] **Étape 1** : écrire la grille du § 8, chaque ligne avec ses attendus : accès entre comptes et rôles (chaque route
  d'écriture et de lecture privée, autre compte et rôle insuffisant) ; mineurs ; signalements (commission seule) ;
  envois de fichiers ; connexion, double vérification, secours ; liens secrets ; en-têtes et politique de contenu ; IP et
  limites ; fichiers privés ; journaux et erreurs sans donnée personnelle ; dépendances et `globalNotFound` ; erreur 500
  sans JavaScript ; secrets, conteneurs, ports ; sauvegardes et clé ; workflow (droits minimaux, validation manuelle).
- [ ] **Étape 2** : **ce lot ne lance aucun agent.** Demander dans l'issue la création d'une issue `type:revue` (agent
  lancé par le superviseur, qui n'a pas écrit le code), puis rendre `PARTIAL`. Rapport attendu dans
  `.superpowers/sdd/mise-en-production/revue-securite.md` (hors dépôt) : pour chaque constat, gravité, preuve, lot
  propriétaire.
- [ ] **Étape 3** : suite. **Grave** (accès à des données d'autrui ou de mineurs, prise de compte, exécution de code,
  secret exposé, perte de données) : correction obligatoire par le lot propriétaire, test compris, puis **revue rejouée**.
  **Moyen** : correction, ou acceptation écrite du porteur. **Faible** : noté. Le détail d'un constat ouvert ne va **ni
  dans le dépôt public ni dans une issue** (dépôt public) : seulement un numéro, une gravité et un état.
- [ ] **Étape 4** : `securite.md` : grille, date, commit revu, constats **corrigés**, risques acceptés, ce que la revue
  extérieure facultative doit couvrir. Aucun grave ouvert. Commit `docs(exploitation): consigne la revue de sécurité`.

### Tâche 6 : parcours d'ouverture dans le navigateur

**Fichiers :** créer `apps/web/e2e/tests/parcours-ouverture.spec.ts`.

**Interfaces :**
- Consomme : `baseEssai`, `choisirEssai`, outils Mailpit et accessibilité, comptes réservés aux tests (5b, 6b).
- Produit : version automatisée du dernier critère du § 13, sur la pile du lot.

Parcours qui écrivent : aux largeurs 375 et 1440 ; aux autres, affichage des étapes (condition commentée, sans `skip`).
Réseau lent imité en début de test par la session DevTools de Chromium (valeurs notées en tête de fichier).

- [ ] **Étape 1** : écrire les tests, vus en échec (avant `make e2e-fixtures`) :
  `compte puis inscription par le QR en réseau lent` : compte confirmé, place prise, visible dans « Mes tournois » ;
  `score saisi, résultat et classement` : le match porte le score, le vainqueur est en gras, le classement compte les
  points ; `pages clés utilisables` : `verifierAccessibilite`, aucun débordement, captures des cinq largeurs.
- [ ] **Étape 2** : ajuster sur les données d'essai existantes ; un essai manquant se signale au lot propriétaire.
- [ ] **Étape 3** : `make e2e ARGS="tests/parcours-ouverture.spec.ts"` vert deux fois de suite sans remise à zéro. Commit
  `test(web): rejoue le parcours d'ouverture en réseau lent`.

### Tâche 7 : critères du § 13, guide d'ouverture, README

**Fichiers :** créer `docs/exploitation/criteres.md` ; modifier `ouverture.md` (du plan), `docs/exploitation/README.md`,
`README.md`, `docs/superpowers/specs/README.md`.

**Interfaces :**
- Consomme : comptes rendus des tâches 1 à 6.
- Produit : bilan remis au porteur.

- [ ] **Étape 1** : `criteres.md`, une ligne par critère : verdict (`prouvé en local`, `en partie`, `non prouvé`), preuve,
  reste à faire et numéro d'étape de `ouverture.md`. Ce que **seule l'ouverture** prouve, au minimum :

Format « critère : en local / à l’ouverture seulement ». 1 = serveur simulé / vrai serveur, SSH, pare-feu, DNS, certificat ; 2 = banc / workflow réel, pile d’essai ;
3 = faux S3, chronomètre / Wasabi, clé des deux personnes ; 4 = faux SMTP / service extérieur, vraies boîtes ;
5 = revue par agent, banc / charge sur la pile d’essai, ports réels ; 6 = historique, images, contrôle fictif / vrais
contenus ; 7 (e-mails) = rien / tout ; 8 (téléphone en 3G au Bénin) = réseau imité / tout.

- [ ] **Étape 2** : revoir `ouverture.md` contre les commandes réelles : chaque commande citée existe dans `make help` ou
  dans la documentation liée ; chaque lien mène à un fichier ; chaque étape a qui, avant, résultat attendu, retour.
- [ ] **Étape 3** : `README.md` : section « Mise en production » avec le lien vers `docs/exploitation/`. README des specs :
  ligne 8 « préparée en local ; ouverture à faire », points « spec 8 » traités retirés.

---

### Tâche 8 : vérification du lot

**Fichiers :** aucun nouveau (corrections dans les fichiers du lot).

- [ ] Banc détruit : conteneurs `fbse-mep10-serveur`, `-wasabi`, `-smtp`, volume, réseau, image du serveur, supprimés par
  leur nom ; `docker ps -a` et `docker volume ls` sans `fbse-mep10`.
- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T=.` et `make scripts-test` verts.
- [ ] `make coverage-diff BASE=feature/mise-en-production` (sans objet sans code de production).
- [ ] `make check-generated`, `make migrations-check`.
- [ ] `make e2e-fixtures`, puis `make e2e` complet et `make poids`, avec le jeton e2e du superviseur.
- [ ] Périmètre : `make devteam-perimetre LOT=10-repetition PLAN=docs/superpowers/plans/mise-en-production/10-repetition.md BASE=origin/feature/mise-en-production` ;
  attendu « Périmètre OK ».
- [ ] Rapport final : statut, commits, durées, critères non prouvés.
