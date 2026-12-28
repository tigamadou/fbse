# Ouvrir la plateforme : guide de la session avec le porteur

Première version, écrite avant la préparation technique. Le lot `10-repetition` la revoit contre les commandes réelles.
Spec : [8 · Mise en production](../../specs/2026-12-28-8-mise-en-production.md).

**Ce guide n'est exécuté par aucune tâche automatique.** Il se suit à deux : le porteur et la personne qui tient le
clavier (« le technicien », qui peut être un agent guidé pas à pas).

## La règle

Tout ce qui sort de la machine est marqué **[ACCORD]** : louer, payer, créer un compte, changer le DNS, se connecter au
serveur, déployer, envoyer un e-mail réel, ouvrir le site. Le technicien dit ce qu'il va faire, ce que cela coûte et comment
revenir ; il attend le « oui » du porteur **à ce moment-là**. Un accord donné pour une étape ne vaut pas pour la suivante.

Les mots de passe et les clés ne sont jamais écrits dans le dépôt, une issue, une conversation ou une capture d'écran.

## Avant la session

Commencer par le juriste : c'est le délai le plus long.

| À avoir | Qui | Au plus tard |
|---|---|---|
| Juriste saisi : quatre textes, accord parental, durées de conservation, données hors du Bénin | porteur | dès maintenant |
| Choix de l'hébergeur et du lieu, avec l'avis du juriste | porteur | avant l'étape 3 |
| Budget mensuel et moyen de paiement | porteur | avant l'étape 3 |
| Compte Wasabi au nom de la fédération | porteur | avant l'étape 5 |
| Propriété de `fbse.bj` et accès au DNS | porteur | avant l'étape 8 |
| Deux personnes à prévenir en cas de panne, avec des adresses **hors** de `fbse.bj` | porteur | avant l'étape 6 |
| Deux personnes qui gardent la clé des sauvegardes | porteur | avant l'étape 6 |
| La personne qui applique les mises à jour | porteur | avant l'étape 6 |
| Fournisseur d'e-mail (SMTP), son prix et son quota : un tournoi de 256 joueurs envoie jusqu'à 1 000 messages en un soir | porteur | avant l'étape 13 |
| Applications de connexion Google et Discord | porteur | avant l'étape 7 |
| Informations institutionnelles relues, textes anglais relus, engagements de confidentialité, formalités APDP, directeur de la publication | porteur et juriste | avant l'étape 19 |
| Contenus réels, droits des photos, accords des responsables de lieux, numéro 138 vérifié | fédération | avant l'étape 19 |

Côté technique : la mission `mise-en-production` est fusionnée dans `develop` par le porteur, `ci-ok` est vert, et le
[bilan des critères](../../../exploitation/criteres.md) est lu ensemble.

## Les étapes

### A. Décider et louer

**1. Lire le bilan** (porteur et technicien). Ce qui est prouvé en local, ce qui reste à prouver, les risques acceptés de la
revue de sécurité. *Arrêt possible* : un constat grave ouvert ou un critère raté bloque la suite.

**2. Décider** (porteur). Hébergeur, lieu, budget, lieu où les images de l'application seront gardées, revue de sécurité
extérieure ou non. Noter les décisions et leur date.

**3. Louer le serveur [ACCORD]** (porteur paie, technicien conseille). Base : 4 processeurs, 8 Go de mémoire, 160 Go de
disque, Linux. *Revenir* : résilier ; vérifier avant de payer la durée d'engagement.

**4. Sécuriser le serveur [ACCORD]** (technicien). Accès par clé seulement, pas de `root` à distance, pare-feu (80, 443,
accès d'administration), mises à jour de sécurité automatiques. Suivre [installer.md](../../../exploitation/installer.md).
*Vérifier* : depuis l'extérieur, seuls les ports prévus répondent. *Revenir* : garder la console de secours de l'hébergeur
ouverte pendant ces réglages ; au pire, réinstaller le serveur, encore vide.

### B. Préparer les sauvegardes et les secrets

**5. Régler Wasabi [ACCORD]** (porteur crée, technicien règle). **Avant de fixer la durée** : lire l'offre en vigueur
(région, prix, minimum facturé, durée minimale de stockage, verrou d'objets). Créer un espace réservé aux sauvegardes et une
clé qui ajoute sans pouvoir effacer, si l'offre le permet. Garde voulue : 30 jours, plus une copie par mois pendant
12 mois. *Revenir* : supprimer la clé ; l'espace est encore vide.

**6. Créer la clé de chiffrement et nommer les personnes** (les deux gardiens). La clé qui déchiffre est créée et gardée
**hors du serveur**, en deux exemplaires. *Vérifier* : chacun des deux sait la retrouver. *Attention* : clé perdue =
sauvegardes perdues.

**7. Poser les secrets sur le serveur [ACCORD]** (technicien). Suivre [secrets.md](../../../exploitation/secrets.md) :
une valeur neuve pour chacun, jamais celle d'un essai. Applications Google et Discord créées par le porteur. *Vérifier* : le
démarrage refuse un secret manquant avec un message clair. *Revenir* : remplacer la valeur et redémarrer.

### C. La pile d'essai

**8. Créer l'adresse d'essai [ACCORD]** (porteur, au DNS). `essai.fbse.bj` pointe vers le serveur, protégée par mot de passe.
Noter les réglages DNS **avant** de les changer. *Revenir* : remettre les anciens.

**9. Brancher le déploiement [ACCORD]** (porteur dans GitHub, technicien à côté). Activer le bouton de déploiement : son
environnement, sa clé d'accès limitée, la validation obligatoire par le porteur. *Vérifier* : rien ne se déploie sans son
clic. *Revenir* : désactiver le bouton et supprimer la clé.

**10. Premier déploiement sur la pile d'essai [ACCORD]** (porteur valide). Choisir une version de `develop` étiquetée, avec
`ci-ok` vert. Données fictives seulement, aucun e-mail ne sort. Suivre [deployer.md](../../../exploitation/deployer.md).

**11. Répéter sur la pile d'essai [ACCORD]** (technicien, porteur présent) :
- un déploiement, un échec volontaire, un retour en arrière (moins de cinq minutes) ;
- la page de secours, site arrêté puis API arrêtée ;
- une sauvegarde chez Wasabi, puis une restauration chronométrée (moins de deux heures), faite par un des deux gardiens de
  la clé **sur une base isolée ou une machine jetable**, jamais par-dessus la pile d'essai.

*Revenir* : la pile d'essai ne contient rien à garder.

**12. Charge et sécurité [ACCORD]** (technicien). Test de charge du samedi de tournoi **sur la pile d'essai seulement**, avec
l'accord de l'hébergeur s'il l'exige ([charge.md](../../../exploitation/charge.md)). Revue extérieure, si elle est décidée.
*Vérifier* : 95 % des pages en moins d'une seconde, aucune erreur, aucun constat grave. Sinon : corriger, puis reprendre à
l'étape 10. Ensuite, **éteindre la pile d'essai**.

### D. La vraie pile, encore fermée

**13. E-mails [ACCORD]** (porteur au DNS et chez le fournisseur). Réglages SPF, DKIM et DMARC sur `fbse.bj`, avec les valeurs
données par le fournisseur choisi. *Revenir* : retirer les enregistrements ajoutés.

**14. Surveillance [ACCORD]** (porteur crée le service extérieur, technicien règle). Contrôle chaque minute de l'adresse de
santé, de l'accueil et d'un lien court ; alertes aux deux personnes. Suivre les
[fiches d'alerte](../../../exploitation/alertes/). *Revenir* : suspendre les contrôles.

**15. Ouvrir l'adresse et installer la production, site fermé [ACCORD]** (porteur au DNS, puis valide le déploiement).
`fbse.bj` et `www` pointent vers le serveur. Base **neuve** : le site démarre en maintenance, sans aucune donnée de
démonstration. *Vérifier* : le visiteur voit la page de maintenance, le certificat est valide. *Revenir* : remettre
l'ancien DNS ; arrêter la pile.

**16. Premier super administrateur et SMTP** (technicien puis porteur). Créer le compte avec la commande du serveur, régler
l'e-mail dans le panel, envoyer un essai **[ACCORD]** vers Gmail, Outlook et Yahoo. *Vérifier* : reçu, pas en indésirables.
*Revenir* : remettre l'ancien réglage ; la commande de secours donne un accès si les e-mails ne partent plus.

**17. Vérifier les filets** (technicien et gardiens). Une sauvegarde réelle, sa restauration isolée chronométrée, puis
**chaque alerte déclenchée pour de vrai** (hors certificat et disque si cela mettrait le serveur en danger : dire alors
comment elle a été essayée). *Vérifier* : les deux personnes confirment la réception.

**18. Saisir les contenus** (fédération, dans le panel). Actualités, bureau, textes officiels, jeux et règlements,
partenaires, lieux, membres de la commission de discipline. Publier les quatre textes légaux en version `1.0`, relus par le
juriste (français) et le porteur (anglais). *Revenir* : retirer ou corriger dans le panel.

**19. Contrôle d’ouverture** (technicien). Suivre [le contrôle d’ouverture](../../../exploitation/ouverture.md) :
`make controle-ouverture` sur le serveur, ou l’onglet Maintenance. Tout doit être
vert. Cocher les relectures réellement faites : **ne jamais cocher pour faire passer le contrôle**. Le plan du site et les aperçus se vérifient
à l'étape 22 : en maintenance, les robots ne lisent rien.

### E. Pilote puis ouverture

**20. Tournoi pilote [ACCORD]** (porteur choisit le groupe). Donner le lien d'accès pilote du panel : le site reste fermé aux
autres. De vraies données sont recueillies : les étapes 17 et 19 doivent être vertes **avant**. Au moins une personne fait
au Bénin, sur son téléphone en 3G, le parcours complet : compte, inscription par QR, score, résultat, classement.
*Revenir* : révoquer le lien pilote.

**21. Décider d'ouvrir** (porteur). Relire le bilan, les retours du pilote et les critères du § 13, un par un. Un critère non
rempli est nommé et accepté par écrit, ou l'ouverture attend.

**22. Ouvrir [ACCORD]** (porteur), un jour **sans tournoi**. Révoquer le lien pilote, couper la maintenance dans le panel.
*Vérifier* : accueil, un lien court et une inscription depuis un téléphone ; puis `robots.txt`, le plan du site et l'aperçu
d'un lien partagé sur WhatsApp, Facebook et X. Mettre `CSP_MODE=stricte` quand l'observation ne signale plus rien. *Revenir* : remettre la maintenance, effet
immédiat ; si la version est en cause, `make revenir CIBLE=production`.

**23. Suivre pendant sept jours** (technicien et les deux personnes). Chaque jour : alertes, erreurs, sauvegarde de la nuit,
file des e-mails, place sur le disque.

## Après l'ouverture

| Quand | Quoi | Qui |
|---|---|---|
| Chaque nuit, seul | Sauvegarde ; les jours de tournoi, la base toutes les heures | automatique |
| Chaque mois | Restauration essayée (une alerte part après 35 jours sans essai) | un gardien de la clé |
| Chaque mois | Mises à jour | la personne nommée |
| À chaque changement de personne | Remplacer les clés et mots de passe qu'elle connaissait | porteur et technicien |

## En cas de problème pendant la session

1. S'arrêter à l'étape en cours ; ne rien tenter d'autre.
2. Si le site est ouvert au public : remettre la maintenance.
3. Si une nouvelle version est en cause : `make revenir CIBLE=production` (la base n'est pas touchée).
4. Si des données sont perdues : suivre [sauvegardes.md](../../../exploitation/sauvegardes.md), effacements rejoués compris.
5. Noter l'heure, ce qui a été fait et ce qui a été vu, sans mot de passe.
