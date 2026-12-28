# Specs de la plateforme

La [conception d'ensemble](2026-12-23-plateforme-fbse-v1-design.md) fixe l'architecture et l'ordre des plans. Chaque
périmètre a ensuite **sa propre spec, complète**, validée par le porteur avant tout code. Une spec = une mission
devteam = une PR finale vers `develop`. Une spec ne décrit que son périmètre et renvoie aux autres.

| Spec | Périmètre | Fiche du kit | Dépend de | État |
|---|---|---|---|---|
| [1. Fondations](2026-12-23-1-fondations.md) | En-tête, pied de page, composants communs, langues, liens courts, QR, partage | L0 | plan 0 | Validée |
| [2a. Accueil et actualités](2026-12-23-2a-accueil-actualites.md) | Accueil, liste d'actualités, article | L1 | 1 | Validée |
| [2b. Fédération](2026-12-24-2b-federation.md) | Présentation, bureau, textes officiels, sélections, partenaires, contact | L4 | 2a | Validée |
| 2c. Pages légales et 404 | [Quatre documents légaux, page 404 complète](2026-12-24-2c-pages-legales-404.md) | L6 | 1 | Validée |
| [3a. Jeux](2026-12-25-3a-jeux.md) | Liste et page jeu | L3 | 2a | Validée |
| [3b. Joueurs et teams](2026-12-25-3b-joueurs-teams.md) | Annuaires, profil joueur, page team | L3 | 3a | Validée |
| [3b bis. Noms des joueurs](2026-12-26-3b-bis-noms-joueurs.md) | Nom affiché à côté du pseudo, recherche par nom, confidentialité 0.3 | L3 | 3b | Validée |
| [3c. Lieux, communautés et associations](2026-12-27-3c-lieux-communautes-associations.md) | Annuaires et fiches, liens de groupe contrôlés | L3 | 3b | Validée |
| [4a. Tournois](2026-12-28-4a-tournois.md) | Annuaire, calendrier, page tournoi | L2 | 3b, 3c | Proposée |
| [4b. Brackets et matchs](2026-12-28-4b-brackets-matchs.md) | Génération, scores, bracket, fiche match | L2 | 4a | Proposée |
| [4c. Circuits et classements](2026-12-28-4c-circuits-classements.md) | Circuits, résultats, classements nationaux | L2 | 4b | Proposée |
| [5a. Comptes](2026-12-28-5a-comptes.md) | Compte, mineurs, réclamation de profil | L5 | 3b | Proposée |
| [5b. Inscription](2026-12-28-5b-inscription.md) | Inscription en ligne et par QR | L5 | 4a, 5a | Proposée |
| [6a. Administration : socle et contenus](2026-12-28-6a-administration-socle-contenus.md) | Accès, rôles, paramètres, SMTP, jeux, contenus | A | 5a | Proposée |
| [6b. Administration : compétitions et base](2026-12-28-6b-administration-competitions-base.md) | Compétitions, base, « À traiter », tableau de bord, journal | A | 4c, 5b, 6a | Proposée |
| [7a. Recherche](2026-12-28-7a-recherche.md) | Recherche globale | L6 | 4c, 5a | Proposée |
| [7b. Affiches](2026-12-28-7b-affiches.md) | Affiches imprimables | L7 | 5b, 3c | Proposée |
| [8. Mise en production](2026-12-28-8-mise-en-production.md) | Hébergement, sauvegardes, supervision, contenus réels | aucune | toutes | Proposée |

## Points à trancher dans les specs à venir

- Avant le premier formulaire réel à fichier (contact en 2b, ou plus tôt) : une action serveur de Next refuse un envoi de
  plus de 1 Mo avant la validation (500 sans JavaScript, voir [`docs/composants/c-form.md`](../../composants/c-form.md)) :
  fixer la limite et le message.
- Tout champ saisi est borné côté serveur, avant toute expression régulière.
- Le contenu réel d'un fichier envoyé est vérifié, pas seulement le type annoncé.
- Fiches (2a à 4c) : le proxy lit l'état avant le rendu (`apps/web/src/fiches/registre.ts`) ; toute nouvelle fiche y
  déclare son entrée et fournit sa route `/api/v1/etats/…`. La route d’état d’une liste lit elle aussi la base : sans cela,
  une base en panne donnerait une page en 200 au lieu du 503. Les pages d'une fiche
  ne traitent que le contenu présent,
  hors une exception : la panne survenue après la lecture de l'état, rendue par `c-error-state`, sans indexation.
- Limite acceptée : une erreur imprévue pendant le rendu serveur (bogue) répond encore 500 à corps vide sans
  JavaScript. À revoir avec la mise en production (spec 8). Une API qui tombe entre la lecture de l'état et celle de la
  page n'en fait pas partie : la page traite ce cas avec `c-error-state`, sans lever d'erreur.
- Toute spec qui collecte une donnée ou ouvre un service publie une nouvelle version des documents légaux concernés (spec 2c, § 9).
- 6b : seuls les membres de la commission de discipline lisent les signalements ; les textes légaux le promettent.
- Mise en production (spec 8) : aucune version légale provisoire, aucun « à compléter » (spec 2c, § 11).
- `globalNotFound` est une option expérimentale de Next : à revérifier à chaque montée de version.
- Toute nouvelle limite d'erreur pose son propre titre de document.
- 4a : le déclencheur « Partager » est un `c-button` secondaire (bord sombre), la maquette 2a dessine un bord gris.
- Mise en production (spec 8) : envisager une limite de débit sur `/qr/*.png`, image produite à chaque demande.
- Poids des pages (5a, et toute page qui appelle l'API depuis le navigateur) : `make poids` échoue dès qu'une ressource
  d'une page mesurée répond 4xx ou 5xx, un 401 ou 403 attendu compris. La mesure lance sa propre API, avec les données de
  démonstration et sans session ouverte. À prévoir avant de mesurer une telle page.
- Mise en production (spec 8) : informations institutionnelles à confirmer par le porteur (spec 2b, § 14). La spec 6b est
  obligatoire avant toute mise en ligne : avant elle, aucun écran ne montre les signalements reçus.
- 3b à 4c : chaque spec ajoute son bloc à la grille de `/jeux/<adresse>` (`p-jeu__blocs`) et son chiffre à la bande (`p-jeu__chiffres`).
- 4a à 5a : les blocs des joueurs et des teams s’ajoutent à `/joueurs/<adresse>` et `/teams/<adresse>` sans les refaire.
- 4a : lier les tournois des fiches d'un lieu et d'une communauté, et leur ajouter « Voir tout » ; décider du texte « lieu »
  d'un tournoi.
- 6b : la spec 6b traite #355 : l'accord d'un responsable de lieu et le contrôle d'un lien sont des actes explicites ; une
  écriture rejouée ne doit rien publier.
