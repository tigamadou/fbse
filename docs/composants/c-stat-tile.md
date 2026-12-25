# c-stat-tile

- **Rôle** : un chiffre clé et son libellé
- **Code** : `apps/web/src/composants/StatTile/`
- **Pages** : accueil, présentation, page jeu ; démonstration : `/demo/composants/c-stat-tile`
- **Lot** : Accueil et actualités, cartes · **Statut** : fait

`StatTile` est un composant serveur : `StatTile({ valeur, libelle, langue, ton? })`. Seul son compteur (`Compteur.tsx`) est
un composant client.

- **Valeur finale** dans le HTML du serveur : lisible sans JavaScript, et lue une seule fois par un lecteur d'écran,
  même pendant le compte.
- **Animation** : de zéro à la valeur en 1,8 s, une seule fois, à l'entrée dans l'écran. Aucune en mouvement réduit.
- **Ton** : `'sombre'` (défaut), pour une section sombre (bordure, équerres et texte clairs) : accueil et présentation.
  `'clair'`, sur fond blanc (classe `c-stat-tile--clair`) : ni fond, ni bordure, ni équerres, chiffre plus petit : page jeu.
- **Texte long** ou grand nombre : passe à la ligne.

La section, la grille, les traits de la bande claire et le masquage d'un chiffre nul sont à la page.
