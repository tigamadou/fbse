# Specs de la plateforme

La [conception d'ensemble](2026-12-23-plateforme-fbse-v1-design.md) fixe l'architecture et l'ordre des plans. Chaque
périmètre a ensuite **sa propre spec, complète**, validée par le porteur avant tout code. Une spec = une mission
devteam = une PR finale vers `develop`. Une spec ne décrit que son périmètre et renvoie aux autres.

| Spec | Périmètre | Fiche du kit | Dépend de | État |
|---|---|---|---|---|
| [1. Fondations](2026-12-23-1-fondations.md) | En-tête, pied de page, composants communs, langues, liens courts, QR, partage | L0 | plan 0 | Validée |
| 2a. Accueil et actualités | Accueil, liste d'actualités, article | L1 | 1 | À écrire |
| 2b. Fédération | Présentation, bureau, textes officiels, sélections, partenaires, contact | L4 | 1 | À écrire |
| 2c. Pages légales et 404 | Quatre documents légaux, page 404 complète | L6 | 1 | À écrire |
| 3a. Jeux | Liste et page jeu | L3 | 2a | À écrire |
| 3b. Joueurs et teams | Annuaires, profil joueur, page team | L3 | 3a | À écrire |
| 3c. Lieux et communautés | Annuaires et fiches, associations | L3 | 3a | À écrire |
| 4a. Tournois | Annuaire, calendrier, page tournoi | L2 | 3b, 3c | À écrire |
| 4b. Brackets et matchs | Génération, scores, bracket, fiche match | L2 | 4a | À écrire |
| 4c. Circuits et classements | Circuits, résultats, classements nationaux | L2 | 4b | À écrire |
| 5a. Comptes | Compte, mineurs, réclamation de profil | L5 | 3b | À écrire |
| 5b. Inscription | Inscription en ligne et par QR | L5 | 4a, 5a | À écrire |
| 6a. Administration : socle et contenus | Accès, rôles, paramètres, SMTP, jeux, contenus | A | 5a | À écrire |
| 6b. Administration : compétitions et base | Compétitions, base, « À traiter », tableau de bord, journal | A | 4c, 6a | À écrire |
| 7a. Recherche | Recherche globale | L6 | 4c | À écrire |
| 7b. Affiches | Affiches imprimables | L7 | 4a, 3c | À écrire |
| 8. Mise en production | Hébergement, sauvegardes, supervision, contenus réels | aucune | toutes | À écrire |
