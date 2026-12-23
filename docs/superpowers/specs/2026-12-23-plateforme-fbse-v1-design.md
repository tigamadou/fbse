# Plateforme FBSE v1 : conception d'ensemble et enchaînement des plans

Statut : validée par le porteur du projet le 23 décembre 2026.

Les choix marqués **[décidé]** viennent du porteur du projet. Ceux marqués **[proposé]** sont des propositions à
corriger à la relecture.

## 1. But

Construire la plateforme de la Fédération Béninoise des Sports Électroniques (site public, comptes, compétitions,
administration) à partir du kit de maquettes `fbse-handoff/`, en confiant l'essentiel de l'implémentation à des agents
orchestrés par le plugin devteam. Le porteur du projet valide les specs et les plans, relit et fusionne les PR finales ;
il ne pilote pas chaque lot.

### Objectifs

- **[décidé]** Toute la plateforme décrite par le kit fait partie de la v1.
- **[décidé]** Le travail est découpé en plans séparés qui se suivent. La mise en place du dépôt a son propre plan. Le
  site vitrine est la première partie de produit livrée.
- **[décidé]** Next.js pour le web, Django pour l'API.
- Chaque plan livre quelque chose d'utilisable, par petites PR de lot relues une à une.

### Hors périmètre

- Application mobile native.
- Tout déploiement, même de test, avant le plan 8.
- Paiement en ligne : rien dans le kit n'en parle.
- Framework CSS ou bibliothèque de composants UI (interdits par le kit).

### Ce qui serait un échec, même si tout fonctionne

- Des pages qui s'éloignent visiblement des captures du kit.
- Un site illisible sans JavaScript ou trop lourd en 3G.
- Du code fusionné sans relecture réelle, ou des lots trop gros pour être relus.
- Des agents qui inventent les règles métier que le kit ne donne pas.

## 2. Approches étudiées pour l'organisation

| Approche | Compromis | Décision |
|---|---|---|
| Une vitrine en v1, le reste plus tard | Livraison rapide, v1 incomplète | Écartée par le porteur du projet |
| Une seule mission pour toute la v1 | Une seule validation, mais rien n'arrive sur `develop` avant la fin et un défaut des fondations se répercute partout | Écartée |
| **Des plans successifs, tous en v1** | Plus de validations, mais chacune est petite et le plan suivant profite du précédent | **Retenue [décidé]** |

## 3. Architecture

### Dépôt [proposé]

Un seul dépôt git : devteam exige que tout le code d'une mission s'y trouve.

```
apps/api/        Django : données, règles métier, API, tâches de fond
apps/web/        Next.js : pages, composants, SCSS
design/     maquettes et captures du kit, en lecture seule
docs/       docs du kit (docs/kit/), specs et plans (docs/superpowers/)
make/ scripts/ .claude/ .github/   outillage, devteam, CI
CLAUDE.md   règles du projet, adaptées de celles du kit
```

`fbse-handoff/` est aujourd'hui ignoré par git. Ses fichiers sont répartis dans l'arborescence ci-dessus et versionnés,
sinon les agents, qui travaillent dans des worktrees, ne les voient pas.

### Répartition des rôles [proposé]

- **Django** porte toutes les données, les règles métier, les comptes et les permissions. API avec Django REST Framework.
- **Next.js** (App Router, TypeScript) affiche. Il ne se connecte jamais à la base.
- **Contrat d'API** : schéma OpenAPI généré par Django, client TypeScript généré à partir du schéma. Les deux sont
  versionnés, jamais modifiés à la main, et la CI vérifie qu'ils sont à jour.
- **PostgreSQL** pour les données, **Redis** pour le cache et la file, **Celery** pour les e-mails et tâches de fond.
- **Fichiers envoyés [décidé]** : service S3 pour toutes les images et tous les documents (jeux, actualités,
  partenaires, textes officiels, preuves). En local, un service compatible S3 tourne dans Docker Compose ; en
  production, seule la configuration change. Aucun fichier envoyé n'est stocké dans le dépôt ni sur le disque de l'API.
  Les contenus du site sont en lecture publique ; les preuves de réclamation de profil sont privées, servies par lien
  temporaire **[proposé]**.
- **E-mails [décidé]** : en local, tous les e-mails partent vers **Mailpit**, qui les capture et les affiche dans une
  page web ; aucun message ne sort de la machine. En production, ils partent par **SMTP**.
  - **Envoi en file [décidé]** : aucun e-mail n'est envoyé pendant une requête web. Celery s'en charge, avec nouvelles
    tentatives espacées en cas d'échec et un journal des envois (destinataire, type, état, erreur) **[proposé]**.
  - **Reprise** : un e-mail resté « en attente » parce que la file était injoignable est repris automatiquement. À faire au
    plus tard au plan 5, avant les liens de confirmation de compte.
  - **Configuration dans l'administration [décidé]** : hôte, port, chiffrement (aucun, STARTTLS, TLS), identifiant, mot
    de passe, nom et adresse d'expéditeur. Un changement s'applique aux envois suivants, sans redémarrage.
  - **Test du serveur [décidé]** : un bouton envoie un e-mail de test à l'adresse choisie, par la même file que les
    vrais e-mails. L'écran affiche ensuite le résultat : envoyé, ou l'erreur en clair (connexion, identifiants,
    chiffrement, expéditeur refusé). On peut tester des réglages avant de les enregistrer.
  - **Sécurité [proposé]** : mot de passe chiffré en base avec une clé fournie par l'environnement, jamais réaffiché ni
    écrit dans les journaux ; accès réservé à la permission « Modifier les paramètres ». Sans réglage enregistré, le
    local utilise Mailpit ; les environnements d'agent et les tests l'utilisent toujours.
- **Jeux [décidé]** : configurés dans l'espace d'administration (nom, code, image, actif ou non), jamais en dur dans le
  code. Leurs images sont donc dans S3.
- **Connexion** : cookie de session Django sécurisé, web et API servis sous le même domaine, protection CSRF.
- **Matchs en direct** : rafraîchissement périodique par le navigateur. Pas de WebSocket en v1.

### Règles du kit : ce qui reste, ce qui change

Restent telles quelles : SCSS natif, tokens comme source unique, BEM, mobile d'abord, WCAG 2.1 AA, FR/EN, polices
auto-hébergées, `prefers-reduced-motion`, largeur 1440 px, règles de couleur.

Change, conséquence du choix de Next.js : la règle « JavaScript vanilla, aucun framework front » devient **« composants
serveur par défaut, composants client seulement pour une interaction »**. Le contenu et les liens restent utilisables
sans JavaScript. Les composants React portent les noms BEM du kit (`c-news-card` devient `NewsCard`).

La page d'inscription par QR doit rester minimale : HTML sans image ni police décorative, sans React dans le navigateur
**[proposé]**. Une page Next.js normale charge toujours React : celle-ci est donc un gabarit rendu par Django, seule
exception à la règle « Next.js affiche ». Un budget de poids par type de page est mesuré en CI ; ses valeurs sont fixées dans le plan 1.

### Langues [proposé]

Français par défaut, sans préfixe d'URL ; anglais sous `/en`. Les textes d'interface sont dans des dictionnaires. Les
contenus saisis ont un champ par langue ; un contenu non traduit s'affiche en français avec une mention.

## 4. Enchaînement des plans

Chaque plan commence quand la PR finale du précédent est fusionnée. **[décidé]** Un plan large est découpé en plusieurs
specs séparées, chacune avec sa mission et sa PR finale : voir le [tableau des specs](README.md).

| Plan | Contenu | Lots du kit | Exécution |
|---|---|---|---|
| **0. Mise en place du dépôt** | Voir § 5 | aucun | Session avec le porteur, séquentiel |
| **1. Fondations** | Tokens, en-tête, pied de page, composants communs, QR, panneau Partager et liens courts, page de démonstration, langues | L0 | Mission devteam, petite : elle sert aussi de test de la chaîne |
| **2. Site vitrine** | Accueil, actualités, fédération, équipes nationales, partenaires, contact, pages légales, 404 | L1, L4, L6 sauf recherche | Mission devteam |
| **3. Base** | Jeux, joueurs, teams, lieux, communautés, associations | L3 | Mission devteam |
| **4. Compétitions** | Tournois, inscriptions côté données, brackets, matchs, circuits, résultats, classements | L2 | Mission devteam |
| **5. Comptes et inscription** | Comptes, mineurs et accord parental, réclamation de profil, inscription par QR | L5 | Mission devteam |
| **6. Administration** | Panel sur mesure, rôles et permissions, paramètres, file « À traiter », journal | A | Mission devteam |
| **7. Finitions** | Recherche globale, affiches imprimables | L6 (recherche), L7 | Mission devteam |
| **8. Mise en production** | Hébergement, sauvegardes, supervision, contenus réels, contrôle de sécurité | aucun | Session avec le porteur |

Notes sur l'ordre **[proposé]** :

- **La base passe avant les compétitions**, à l'inverse du kit : un tournoi a besoin des jeux, joueurs, teams et lieux.
  Les blocs de palmarès et de matchs des fiches sont complétés au plan 4.
- **Données anticipées au plan 2** : l'accueil et les équipes nationales utilisent des modèles minimaux (`Jeu`,
  `Tournoi`, `Communauté`, `Association`, `Joueur`), que les plans 3 et 4 enrichissent par migration, sans les
  remplacer. Ce qui sera calculé plus tard (chiffres clés, rangs, sélections d'un joueur) vient des données
  de démonstration. Une section sans contenu est masquée ; la fidélité aux captures se juge avec un jeu de données de
  démonstration.
- **Liens courts** : le mécanisme arrive au plan 1, car des pages du plan 2 l'utilisent (sélections, articles, contact).
  Chaque plan y ajoute ses préfixes.
- **E-mails** : la file d'envoi est posée au plan 0 et tout part vers Mailpit. Les réglages SMTP et leur test arrivent au
  plan 6, avec l'écran des paramètres. La maquette de l'onglet « Notifications » ne montre que l'expéditeur : les
  champs SMTP et le test sont à y ajouter.
- **Paramètres** : le modèle des règles d'âge et d'inscription est créé au plan 5, qui en a besoin ; son écran sur
  mesure arrive au plan 6.
- **Pas d'admin Django [décidé]** : elle n'est ni activée ni utilisée. Avant le plan 6, les contenus viennent de données
  de démonstration versionnées, chargées par une commande `make`. Rien n'étant en ligne avant le plan 8, personne n'a
  besoin de saisir de contenu plus tôt. Le panel sur mesure du plan 6 est la seule administration.
- **Plan 6 en deux missions [proposé]** : 6a pour l'accès, les rôles, les paramètres (jeux et SMTP compris) et les
  contenus ; 6b pour les compétitions, la base, la file « À traiter », le tableau de bord et le journal.
- **Liens vers une page pas encore livrée** : masqués, jamais morts. C'est une exception assumée au critère « en-tête
  et pied de page identiques aux captures » : la page de démonstration montre la version complète, le site n'affiche
  que ce qui existe. Même règle pour les affiches du panneau Partager, attendues au plan 7.

## 5. Plan 0 : mise en place du dépôt

Construit de façon séquentielle, car devteam ne peut pas démarrer sans lui.

- Consignes du kit mises à jour dans les fiches de lot, pas seulement dans `CLAUDE.md` : « JS vanilla », `npm run css`
  et `site/styleguide.html` n'ont plus cours et les agents liront ces fiches.
- Fichiers `jeu-*.jpg` exclus du dépôt (§ 9).
- Kit réparti et versionné, `CLAUDE.md` du projet, `.gitignore` corrigé, `.DS_Store` retiré de git.
- Squelettes `apps/api/` et `apps/web/` : une page Next.js affiche une réponse de l'API, preuve que la chaîne complète marche.
- Docker Compose pour toute la stack, services S3 et Mailpit compris. Sur la machine, seulement `docker`, `make`, `git` et `gh`.
- Les cibles `make` du contrat devteam : tests ciblés, couverture du code modifié, lint, types, génération, contrôle des
  fichiers générés, contrôle des migrations, données et tests de bout en bout.
- Outils de test : pytest pour l'API, tests unitaires du web, Playwright pour les parcours, avec contrôles
  d'accessibilité et captures aux largeurs 375, 768, 1024, 1440 et 1920 px.
- CI GitHub Actions avec un check requis unique, `ci-ok`, sur toutes les PR. Branche d'intégration : `develop`.
- Environnements d'agent avec le moteur de devteam : un worktree et ses conteneurs par lot ; base, espace Redis,
  file de tâches, bucket et boîte e-mail de test propres à chaque lot ; garde-fou qui refuse les tests hors de la base de test de l'agent.
- Mailpit est partagé entre les agents, comme les autres services : chaque lot marque ses e-mails, et ses tests ne lisent
  que les siens.
- Profils `web`, `api` et `complet`, avec leur coût mémoire mesuré, dans `devteam.agent.conf`.
- `.claude/devteam.projet.md`.

**Terminé quand** le diagnostic devteam affiche neuf points `rempli` et la structure `ok`, que `ci-ok` est vert sur
une PR, que le fichier projet ne cite aucune commande hôte interdite et que l'outil de tâches planifiées est disponible.
Rendre `ci-ok` obligatoire modifie les réglages GitHub : fait seulement avec l'accord du porteur.

## 6. Déroulé d'une mission (plans 1 à 7)

1. **Spec complète de la mission [décidé]**, une par périmètre (liste : [README](README.md)) : périmètre, règles métier absentes du kit, critères
   d'acceptation repris des fiches de lot. Elle renvoie aux fiches et captures du kit sans les recopier.
2. **`/devteam:demarrer`** découpe la mission en lots à fichiers exclusifs et fait rédiger un plan par lot. Pour chaque
   fonctionnalité, le contrat d'API est fixé d'abord ; l'API et les écrans peuvent alors avancer en parallèle.
3. **Validation par le porteur** du graphe et des plans.
4. **Issues GitHub et tâche planifiée** créées par devteam. Toutes les 15 minutes, elle lance les agents et suit la CI.
   Chaque lot a son issue et **sa propre PR**, avec un commit par tâche ; un correctif a aussi sa PR. Un agent relecteur
   relit chaque PR, puis le lead dev la fusionne dans la branche de la mission `feature/<slug>`.
5. **PR finale** de `feature/<slug>` vers `develop` : elle rassemble des lots déjà relus et testés. Le porteur la
   fusionne ; aucun agent ne le fait. Il peut relire les PR de lot au fil de l'eau plutôt que tout à la fin.

Fichiers partagés que tout le monde voudrait modifier (index SCSS, `_tokens.scss`, dictionnaires de langue, registre des
composants, routes d'API) : découpés par domaine dès le plan 0 ou 1, ou attribués à un lot amont.

La tâche ne tourne que si l'application de bureau est ouverte, la machine éveillée et Docker lancé.

## 7. Qualité attendue

- Tests écrits avant le code. Règles métier testées côté API, parcours principaux testés avec Playwright.
- Critères d'acceptation des fiches de lot repris dans les issues.
- Fidélité visuelle vérifiée par comparaison avec les captures du kit pendant la relecture.
- Données des mineurs : profil privé jusqu'à l'accord du responsable légal, règles d'âge lues dans les paramètres.

## 8. Points connus du kit

- **Administration** : le menu montre une quinzaine d'écrans, mais seuls le tableau de bord et les paramètres sont
  dessinés. Les autres (tournois, saisie des scores, joueurs, actualités…) sont à concevoir avant le plan 6.
- **Règles sportives** : génération des brackets, départages, forfaits et calcul du classement ne sont pas décrits en
  détail. À préciser dans la spec du plan 4.
- **Traductions anglaises et contenus réels** (textes légaux, photos, logos) : non fournis.
- **Services externes** cités par les maquettes : connexion Google et Discord, SMS, WhatsApp, e-mail. Fournisseurs non
  choisis.

## 9. Dépôt public et développement local

- **[décidé]** Le dépôt GitHub reste public.
- **[décidé]** Rien n'est déployé pendant le développement : tout tourne en local. La mise en ligne se fait au plan 8,
  une fois la v1 complète.
- **[décidé]** Les visuels de jeux (`jeu-*.jpg`, droits des éditeurs) n'entrent pas dans le dépôt.
- **[décidé]** Les images des maquettes ne sont que des illustrations : aucun travail pour les remplacer ou refaire les
  captures. Les captures du kit sont versionnées telles quelles. Les pages affichent un fond neutre quand un jeu n'a
  pas d'image. La mise en page, elle, reste la référence à suivre.
- **[décidé]** Issues, commentaires et PR sont réservés au porteur. La limite GitHub « collaborateurs seulement » est
  active et expire le 23 juin 2027, durée maximale permise : à renouveler si le développement continue.

## 10. Laissé au constructeur

Versions exactes des outils, bibliothèques secondaires (tests web, génération du client, QR), découpage interne des
applications Django, structure des composants React, réglages Docker, tant que les règles ci-dessus sont respectées.
