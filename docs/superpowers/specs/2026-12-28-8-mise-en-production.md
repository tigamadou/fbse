# Spec 8 : Mise en production

Statut : validée par le porteur le 2026-12-28.

Complète la [conception d'ensemble](2026-12-23-plateforme-fbse-v1-design.md). Elle vient après toutes les autres. **[décidé]** : choix du porteur. **[à confirmer]** : proposition qui change le coût ou l'exploitation. Le reste est proposé.

**Cette spec n'autorise aucun déploiement.** Chaque action visible de l'extérieur (louer, acheter, changer un DNS, ouvrir le site, envoyer un e-mail réel) est faite par le porteur ou avec son accord au moment de la faire.

## 1. But

Ouvrir `fbse.bj` au public, le garder ouvert, et pouvoir tout retrouver après une panne.

**Réussi si** : une mise à jour se fait sans développeur sur le serveur et se défait en cinq minutes ; une base perdue revient en moins de deux heures ; la fédération apprend une panne avant ses joueurs.

**Échec même si tout fonctionne** : une sauvegarde jamais essayée ; une donnée de démonstration en ligne ; un texte légal provisoire ; un secret dans le dépôt public.

## 2. Périmètre

**Dedans** : images de production, serveur, nom de domaine et HTTPS, déploiement, sauvegardes, surveillance, sécurité, envoi réel des e-mails, tests de charge, contenus réels, ouverture. **Dehors** : plusieurs serveurs, montée en charge automatique, application mobile, mesure d'audience.

## 3. Approches étudiées

| Hébergement | Compromis | Choix |
|---|---|---|
| **Un serveur loué, Docker Compose** | Même pile qu'en local, coût fixe ; une panne du serveur coupe le site, quelqu'un suit les mises à jour | **Retenue [décidé]** |
| Services gérés | Moins d'entretien ; coût plus élevé et variable | Écartée |

| Fichiers envoyés | Compromis | Choix |
|---|---|---|
| **RustFS sur le serveur (service S3 déjà en place), copié chaque nuit chez Wasabi** | Seule la copie se paie ; disque à surveiller | **Retenue [décidé]** |
| Stockage S3 d'un fournisseur | Plus solide ; coût et tiers en plus. Le code n'y change rien : bascule possible plus tard | En réserve |

| Déploiement | Compromis | Choix |
|---|---|---|
| **Bouton dans GitHub Actions, validé par le porteur** | Tracé, répétable ; une clé d'accès limitée à garder | **Proposée** |
| À chaque fusion | Rapide ; publie sans décision | Écartée |
| À la main sur le serveur | Rien à construire ; source d'erreurs | Écartée |

## 4. Serveur

- Départ : 4 processeurs, 8 Go de mémoire, 160 Go de disque, Linux avec mises à jour de sécurité automatiques. Taille vérifiée par le test de charge. **Lieu** : à choisir par le porteur avec l'avis du juriste, car des données de mineurs peuvent sortir du Bénin.
- Accès par clé seulement, pas de compte `root` à distance, pare-feu : 80, 443 et l'accès d'administration. Base, Redis, S3 et Mailpit jamais joignables de l'extérieur ; **Mailpit n'est pas installé en production**. Sur la pile d'essai seulement, il reçoit les e-mails, derrière le mot de passe de cette pile : aucun n'en sort.
- Fichier Compose de production à part : images construites par la CI et figées par empreinte, aucun code monté, conteneurs sans droits d'administrateur, limites de mémoire, redémarrage automatique, journaux limités en taille.
- **Secrets** dans un fichier du serveur, jamais dans le dépôt ni dans une image ; liste documentée, procédure de remplacement. Le démarrage échoue avec un message clair si un secret manque, est celui du développement, ou si `FBSE_ENV` n'est ni « production » ni « essai ».
- **`FBSE_ENV=essai`**, valeur nouvelle : tous les réglages de la production, sauf que `make demo` y est permis et qu'aucun e-mail ne sort. Tout contrôle existant qui compare à « local » la traite comme la production.
- HTTPS automatique par Caddy ; `www` renvoie vers `fbse.bj`. En-têtes de sécurité, dont une politique de contenu stricte essayée d'abord en simple observation.

## 5. Déployer et revenir en arrière

1. Choisir une version de `develop` dont `ci-ok` est vert, étiquetée. 2. Sauvegarde. 3. Migrations. 4. Remplacement des conteneurs. 5. Contrôle de l'adresse de santé (6a), qui répond aussi en maintenance, et de dix adresses hors maintenance. 6. En cas d'échec, retour automatique à la version précédente.

- **Migrations compatibles avec la version précédente** : un retour en arrière ne touche pas la base. Une migration qui ne l'est pas est refusée par la CI, sauf accord écrit, avec le mode maintenance.
- Coupure visée : moins de 30 secondes. **Page de secours** servie par Caddy quand Next.js ou l'API ne répond pas : elle remplace le 502 accepté jusqu'ici, liens courts et QR compris, en deux langues, statut 503.
- **Répétition** : le même déploiement sur une seconde pile du serveur, `essai.fbse.bj`, protégée par mot de passe, avec des données fictives seulement et sans envoi d'e-mail (`FBSE_ENV=essai`). Éteinte hors des essais.

## 6. Sauvegardes

- **Chaque nuit à 3 h**, heure du Bénin : base et fichiers, chiffrés avant de quitter le serveur, dans un stockage S3 externe, **Wasabi** **[décidé]**. Gardés 30 jours, plus une copie par mois pendant 12 mois **[décidé]**. Pertes possibles : 24 heures au plus ; les jours de tournoi, la base est copiée toutes les heures.
- **Wasabi** : compte au nom de la fédération, clé d'accès réservée aux sauvegardes, qui ajoute sans pouvoir effacer (verrou d'objets, si l'offre le permet). Région, prix, minimum facturé et durée minimale de stockage : à vérifier sur
  l'offre en vigueur avant de fixer les 30 jours. Les données sortent du Bénin : la confidentialité et les formalités APDP le disent.
- La clé de déchiffrement est gardée hors du serveur, par deux personnes.
- **Restauration essayée** avant l'ouverture, puis chaque mois par une commande que lance une des deux personnes qui ont la clé : base isolée, sans site ni réseau, contrôle du nombre de lignes, puis destruction. Jamais sur la pile
  d'essai. Sans essai depuis 35 jours, une alerte part.
- **Effacements** : une donnée effacée sur le site subsiste dans les sauvegardes jusqu'à leur fin ; après une restauration, les effacements postérieurs sont rejoués à partir du registre de la 5a, copié
  hors du serveur à chaque effacement. La confidentialité le dit.
- L'onglet Maintenance de la 6a montre la date, la taille et l'état des sauvegardes, et permet d'en lancer une. **Pas de téléchargement depuis le panel**, contrairement à la maquette : un compte volé emporterait toute la base.

## 7. Surveiller

- Un service **extérieur au serveur** vérifie toutes les minutes l'adresse de santé, l'accueil et un lien court ; l'accueil et le lien sont suspendus pendant une maintenance déclarée. Alertes par e-mail à deux personnes, hors du domaine `fbse.bj`.
- Alertes : site arrêté, disque à 80 %, mémoire, certificat, sauvegarde ou relevé manqué, file d'e-mails bloquée, erreurs serveur répétées.
- Erreurs du site et de l'API regroupées et consultables, **sans donnée personnelle** : ni e-mail, ni jeton, ni contenu de formulaire. Journaux gardés 30 jours, adresses IP comprises ; les termes de recherche (7a) et les jetons des liens secrets (5a) y sont masqués, proxy compris, avec un test.
- **Fiche d'intervention** d'une page par alerte, écrite pour quelqu'un qui n'est pas développeur.

## 8. Sécurité et charge

- Revue complète avant l'ouverture : accès entre comptes et rôles, mineurs, signalements, envois de fichiers, connexion, liens secrets, en-têtes, dépendances. Par un agent, puis par une personne extérieure si le budget le permet **[décidé]**.
- `/demo/…`, `make demo`, le préfixe `d` et les comptes de démonstration : refusés en production, prouvé par un test sur les images réelles.
- Limite de débit commune à `/qr/*.png` et `/affiche/…` : 30 fichiers par minute et par adresse IP. Le service `web` n'atteint pas Redis : le compteur est tenu par l'API ou par le proxy, au choix du constructeur.
- L'adresse IP du visiteur, transmise par Caddy, ne se falsifie pas, en-tête `X_Forwarded_For` avec souligné compris (point laissé ouvert en 2b).
- **Fichiers privés** : le stockage n'est pas joignable de l'extérieur ; ils passent par l'API, qui vérifie le droit (6b).
- Dépendances : alertes automatiques, mises à jour mensuelles. `globalNotFound`, expérimental, revérifié. L'erreur 500 à corps vide sans JavaScript (README) est traitée ici.
- **Charge** : un samedi de tournoi, soit 500 personnes en même temps, dont 200 sur un bracket en direct et 50 inscriptions en cinq minutes. 95 % des pages en moins d'une seconde côté serveur, aucune erreur. Sur la pile d'essai, jamais sur le site ouvert.

## 9. E-mails réels

Fournisseur SMTP choisi par le porteur, réglé dans la 6a ; SPF, DKIM et DMARC sur `fbse.bj` ; essais vers Gmail, Outlook et Yahoo sans arrivée en indésirables. Adresses refusées : l'envoi s'arrête et la file « À traiter » le montre. Quota du fournisseur connu : un tournoi de 256 joueurs envoie jusqu'à 1 000 messages en un soir.

## 10. Contenus et textes

- Base **neuve** : aucun contenu de démonstration n'est transféré. Les contenus réels sont saisis par la fédération dans le panel, avant l'ouverture, site fermé par le mode maintenance.
- **Contrôle automatique avant l'ouverture**, qui bloque : version légale provisoire, « [à compléter », adresse en `.example`, jeu sans règlement signalé, aucun super administrateur, aucun membre de la commission de discipline, relectures du § 12 non cochées.
- Versions `1.0` des quatre textes légaux, relues par un juriste, en français ; anglais relu par le porteur.
- `robots.txt`, plan du site, aperçus de partage vérifiés sur WhatsApp, Facebook et X.

## 11. Ouverture

1. Répétition complète sur la pile d'essai. 2. Contenus saisis, site en maintenance. 3. Contrôles des § 8 et 10 verts : le pilote recueille déjà de vraies données. 4. **Tournoi pilote** réel avec un petit groupe, par
l'accès pilote de la 6a **[décidé]**. 5. Accord du porteur. 6. Ouverture un jour sans tournoi. 7. Suivi renforcé pendant sept jours.

## 12. À fournir par le porteur

| Quoi | Quand |
|---|---|
| Hébergeur et lieu ; compte Wasabi pour les sauvegardes ; budget mensuel | Avant la mission |
| Propriété de `fbse.bj` et accès au DNS | Avant la mission |
| Deux personnes à prévenir en cas de panne, et qui applique les mises à jour | Avant la mission |
| Fournisseur SMTP ; applications Google et Discord | Avant les essais |
| Juriste : quatre textes, accord parental, conservation, transfert hors du Bénin | Le plus tôt possible : c'est le délai le plus long |
| Relecture des informations institutionnelles (2b, § 14) : fondation, agrément et tutelle, affiliations, citation du président, dates clés, délai de réponse | Avant le pilote |
| Relecture des textes anglais de tout le site | Avant le pilote |
| Engagements de la page de confidentialité (2c, § 11) et adresse pour les données personnelles | Avant le pilote |
| Formalités APDP, enregistrement de la fédération, directeur de la publication | Avant le pilote |
| Contenus réels, droits des photos, accords des responsables de lieux, numéro 138 vérifié | Avant le pilote |

## 13. Critères d'acceptation

- [ ] Un serveur vide devient un site qui marche en suivant la seule documentation, en moins d'une heure hors contenus.
- [ ] Déploiement, échec volontaire et retour en arrière, démontrés ; page de secours vue avec Next.js arrêté, puis l'API arrêtée.
- [ ] Restauration complète sur une machine vide, chronométrée, comparée à l'original ; effacements rejoués.
- [ ] Chaque alerte déclenchée pour de vrai et reçue par les deux personnes.
- [ ] Revue de sécurité sans constat grave ouvert ; charge du § 8 tenue ; seuls les ports prévus répondent.
- [ ] Contrôle automatique du § 10 vert ; aucun secret dans le dépôt, son historique ou les images.
- [ ] E-mails authentifiés et reçus chez les trois fournisseurs.
- [ ] Un parcours complet sur un vrai téléphone, en 3G au Bénin : compte, inscription par QR, score, résultat, classement.

## 14. Déroulé

Session avec le porteur, pas une mission automatique : les fichiers de production, scripts, surveillance et documentation peuvent être préparés et testés en local par des agents ; tout ce qui touche un compte, un paiement, un DNS ou le serveur se fait avec le porteur.

## 15. Laissé au constructeur

Outils de sauvegarde et de surveillance, forme des scripts, outil de charge.

## 16. Organisation du travail

**Deux temps.** D'abord une mission devteam `mise-en-production`, branche `feature/mise-en-production`, partie de `develop` **après la fusion de la 7b** : elle prépare et prouve tout **en local**, sans compte, paiement, DNS ni
serveur. Ensuite une session avec le porteur, décrite étape par étape dans [ouverture.md](../plans/mise-en-production/ouverture.md) : aucune tâche planifiée ne l'exécute. Plans :
[docs/superpowers/plans/mise-en-production/](../plans/mise-en-production/README.md). Onze lots.

```
1 → 2 (1)        1, 4 → 3        1, 2 → 5        3, 4 → 6        3, 5 → 7        1 → 8        2, 6 → 11
1 → 9        4 : sans attente        10 : tous les autres
```

| Lot | Attend | Profil | Contenu | Fichiers exclusifs, chemins depuis la racine |
|---|---|---|---|---|
| `1-images` | | complet | Images de production, Compose de production et d'essai, `FBSE_ENV=essai`, refus de démarrer sans secret | `docker/prod/**`, `compose.prod.yml`, `compose.essai.yml`, `apps/api/config/**`, `apps/web/next.config.ts`, `apps/web/src/config/**`, `.env.production.example`, `Makefile`, `.gitignore`, `docs/exploitation/secrets.md`, `api:noyau/management/commands/donnees_demo.py`, `api:*/demo*.py` |
| `2-durcissement` | 1 | complet | En-têtes, politique de contenu, page de secours, limites de débit, adresse IP du visiteur, journaux masqués, erreur 500 sans corps | `docker/Caddyfile*`, `docker/prod/{Caddyfile*,routes.caddy}`, `make/securite.mk`, `apps/api/apps/noyau/**`, `apps/web/src/proxy*.ts`, `apps/web/src/app/{qr,affiche}/**`, `apps/web/src/app/global-error*`, `tests/**`, `apps/web/e2e/tests/securite.spec.ts` |
| `3-sauvegardes` | 1, 4 | api | Sauvegarde chiffrée vers un S3 externe (faux service en local), garde, restauration isolée et restauration complète, effacements rejoués | `scripts/sauvegarde/**`, `docker/sauvegarde/**`, `compose.sauvegarde.yml`, `make/sauvegarde.mk`, `apps/api/apps/ouverture/tests/test_ensemble.py`, `apps/api/apps/effacements/**`, `apps/api/apps/sauvegardes/**`, `docs/exploitation/sauvegardes.md` |
| `4-controle-ouverture` | | api | Commande du § 10 : tout ce qui bloque l'ouverture | `apps/api/apps/ouverture/**`, `docs/exploitation/ouverture.md` |
| `5-deploiement` | 1, 2 | complet | Construction en CI, déploiement validé à la main, contrôles, retour en arrière, migrations compatibles | `.github/workflows/**`, `scripts/deploiement/**`, `scripts/migrations-compatibles*`, `Makefile`, `make/production.mk`, `docs/exploitation/deployer.md` |
| `6-ecran-maintenance` | 3, 4 | complet | Sauvegardes et contrôle d'ouverture dans l'onglet Maintenance | `apps/api/apps/{sauvegardes,ouverture}/admin/**`, `apps/web/src/app/(admin)/admin/parametres/**`, `apps/web/src/api/admin/maintenance*.ts`, `apps/web/e2e/tests/admin/maintenance.spec.ts`, fichiers générés |
| `7-surveillance` | 3, 5 | complet | Adresse de santé détaillée, alertes, erreurs regroupées sans donnée personnelle, fiches d'intervention | `apps/api/apps/surveillance/**`, `docker/surveillance/**`, `compose.surveillance.yml`, `apps/web/src/instrumentation*.ts`, `docs/exploitation/alertes/**` |
| `8-charge` | 1 | complet | Scénarios du § 8, mesurés sur les images de production | `charge/**`, `make/charge.mk`, `docs/exploitation/charge.md` |
| `9-textes-definitifs` | 1 | complet | Emplacements des informations légales à fournir, versions 1.0 prêtes à recevoir les textes du juriste | `apps/api/apps/legal/**`, `docs/exploitation/textes.md` |
| `11-moteurs-de-recherche` | 2, 6 | complet | `robots.txt`, plan du site, aperçus de partage | Liste dans le plan ; fichiers générés après le 6 |
| `10-repetition` | tous | complet | Répétition entière en local : serveur vide, déploiement, panne, retour, restauration ; revue de sécurité ; guide `ouverture.md` | `docs/exploitation/**`, `docs/superpowers/plans/mise-en-production/ouverture.md`, `apps/web/e2e/tests/**`, `docs/superpowers/specs/README.md`, `README.md`, `docs/administration.md` |

### Contrats entre lots

- **Variables** : le lot 1 dresse la liste unique dans `.env.production.example`, sans valeur ; les autres n'en ajoutent pas, ils la demandent.
- **Commandes** : `make prod-construire`, `make prod-demarrer`, `make sauvegarder`, `make restaurer-essai`, `make controle-ouverture`, `make deployer VERSION=…`, `make revenir`. Aucune ne vise une machine distante sans adresse donnée
  par le porteur au moment du lancement.
- `sauvegardes.lecture.etat() -> list[Sauvegarde]` (`date`, `taille`, `reussie`, `complete`, `essai_le`, `essai_reussi`) ; `ouverture.controles.controler() -> list[Point]` (`cle`, `bloquant`, `detail` ; seulement ce qui manque) ; `noyau.sante` garde sa réponse actuelle, le détail passe par
  `surveillance`.

### Table de contrôle

| Producteur | Consommateur | Fichier ou interface | Verdict |
|---|---|---|---|
| 1 | 2, 3, 5, 8 | Images, Compose | Successifs ; chaque service ajouté a son fichier Compose |
| 2 | 5 | Caddy | Successifs |
| 4 | 3 | Type `Point`, contrôles découverts | Successifs |
| 3, 4 | 6 | Lecture des états | Successifs |
| 6 | 11 | Fichiers générés | Successifs |
| 5 | 8 | `Makefile` | Au 5 ; le lot 1 y met l'inclusion de `make/*.mk` si elle manque, avant lui |
| 9 | 4 | Version légale provisoire | Le 4 lit la base, aucun fichier commun |

### Arbitrages

Rendus au découpage, le 2026-12-28 :

- **Interdits de la mission** : aucune connexion à un serveur, un registre payant, un DNS, Wasabi ou un service d'e-mail réels ; aucun secret, même d'essai, dans le dépôt.
- **Images construites par la CI** : gardées comme artefacts tant que le porteur n'a pas choisi où les publier.
- **Workflow de déploiement** : livré inactif, sans environnement ni clé ; le porteur l'active pendant la session d'ouverture.
- **Revue de sécurité extérieure** : prévue sur la pile d'essai, à la décision du porteur.

Rendus à la relecture croisée des plans, le 2026-12-28 (le détail est dans les « Arbitrages reçus » de chaque plan) :

- **Lot 11 ajouté** : aucune mission ne livrait `robots.txt` ni le plan du site, promis au § 10.
- **Serveur perdu** : la restauration complète vers une machine vide est écrite et répétée, pas seulement l'essai mensuel.
- **Copies horaires des jours de tournoi** : base seule, gardées 30 jours. Un fichier envoyé le jour d'une panne est perdu. *À confirmer par le porteur.*
- **Contrôle d'ouverture** : il avertit mais n'empêche pas de rouvrir après une maintenance ordinaire. *À confirmer par le porteur.*
- **Journaux** : purgés à 29 jours ; PostgreSQL n'écrit plus ses instructions en échec, car elles recopient les valeurs.
- **À fournir en plus du § 12** : un point de surveillance hors du serveur et un compte d'envoi distinct pour les alertes.
