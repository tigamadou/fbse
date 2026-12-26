# c-game-card

- **Rôle** : présenter un jeu reconnu dans la liste des jeux
- **Code** : `apps/web/src/composants/GameCard/`
- **Pages** : `/jeux` (lot 4) ; démonstration : `/demo/composants/c-game-card`
- **Lot** : 3a, jeux · **Statut** : fait

`GameCard({ jeu, langue, href, niveau, prioritaire })` est un composant serveur. `jeu` est un `JeuResume`
(`src/api/jeux.ts`) ; `href` est déjà localisé ; `niveau` (2 ou 3, 3 par défaut) est celui du titre ; `prioritaire`
charge le logo sans différé.

- **Contenu** : mention « Officiel », nom, « éditeur · genre », format et plateformes, nombres de tournois et de joueurs. Un
  champ vide ne laisse ni séparateur, ni ligne, ni liste. Un compte à zéro disparaît ; à zéro tous les deux, leur filet
  aussi.
- **Lien** : avec `href`, un seul, étendu à toute la carte, anneau de focus autour d'elle ; sans, aucun.
- **Média** : le logo, décoratif, entier quelles que soient ses proportions ; sans logo, le code du jeu sur fond neutre,
  décoratif.
- **Disposition** : sous 768 px, média carré et « format · plateformes » en texte ; au-delà, média 2/1, pastilles et
  comptes en grand, côte à côte sous un filet. Sous 768 px, un compte par ligne.
- **Langue** : `lang` sur un genre non traduit ; l'avis `c-lang-notice` revient à la page.
- **Grille** : à la charge de la page, deux colonnes, trois à partir de 1024 px (modèle dans la démonstration).
