# Modèle de données (indicatif, indépendant de la stack)

Toutes les entités publiques ont un **slug court** pour les liens et QR (`fbse.bj/<préfixe>/<code>`). Les données fictives des maquettes sont dans `renderVals()` de chaque `.dc.html`.

| Entité | Champs principaux | Lien court |
|---|---|---|
| Jeu | nom, code (TK8, SF6, FC27, eFB, CR, MLBB), genre, format, visuel, actif | /g/ |
| Joueur | pseudo, nom (option), département, date de naissance (mineur ?), jeux, teams (historique), profil réclamé ?, visibilité | /j/ |
| Team | nom, tag [CTN], ville, jeux, effectif, historique des passages | /e/ |
| Association | nom, sigle, type (club, association étudiante…), ville, jeux, statut d'affiliation, logo | — |
| Communauté | nom, jeu, ville, membres, liens de jonction vérifiés (WhatsApp, Discord, Telegram, TikTok) | /k/ |
| Lieu | nom, adresse, coordonnées GPS, équipements, homologué ? | /l/ |
| Tournoi | nom, jeux (plusieurs possibles), dates début/fin (plusieurs jours), lieu ou en ligne, format, places, statut (brouillon, à venir, inscriptions ouvertes, en cours, terminé, annulé), officiel ou communautaire, règlement, image de couverture | /t/ (page) · /i/ (inscription) |
| Inscription | tournoi, joueur ou team, date, origine (en ligne / QR sur place), accord parental | — |
| Match / Manche | tournoi, phase, joueurs/teams, scores, horaire, statut (direct) | — |
| Circuit / Étape | nom, saison, étapes (tournois), barème, classement cumulé | /c/ |
| Classement | jeu, catégorie, joueur, points, rang, évolution | — |
| Sélection nationale | jeu, catégorie, effectif, staff, méthode de sélection, échéances | /s/ |
| Actualité | catégorie, titre, chapô, corps riche, photo, date, temps de lecture, tournoi lié | — |
| Partenaire | nom, niveau, logo, lien | — |
| Membre du bureau, Commission, Document officiel | fonction, photo, bio ; famille, fichier, date | — |
| Administrateur / Rôle / Permission | super admin, modérateur, organisateur, rédacteur ; matrice de permissions | — |
| Signalement, Réclamation de profil, Demande d'affiliation | file « À traiter » du tableau de bord | — |
| Paramètres | identité, coordonnées, réseaux, langues, jeux actifs, barème, catégories, règles d'âge, canaux de notification, maintenance | — |
