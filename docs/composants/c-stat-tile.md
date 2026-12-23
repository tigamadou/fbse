# c-stat-tile

- **Rôle** : un chiffre clé et son libellé
- **Code** : `apps/web/src/composants/StatTile/`
- **Pages** : accueil ; démonstration : `/demo/composants/c-stat-tile`
- **Lot** : Accueil et actualités, cartes · **Statut** : fait

`StatTile` est un composant serveur : `StatTile({ valeur, libelle, langue })`. Seul son compteur (`Compteur.tsx`) est
un composant client.

- **Valeur finale** dans le HTML du serveur : lisible sans JavaScript, et lue une seule fois par un lecteur d'écran,
  même pendant le compte.
- **Animation** : de zéro à la valeur en 1,8 s, une seule fois, à l'entrée dans l'écran. Aucune en mouvement réduit.
- **Fond** : pensé pour une section sombre (bordure, équerres et texte clairs).
- **Texte long** ou grand nombre : passe à la ligne.

La section sombre, la grille et le masquage d'un chiffre nul sont à la page.
