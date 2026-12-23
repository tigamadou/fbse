# c-error-state

- **Rôle** : un chargement a échoué, avec « Réessayer »
- **Code** : `apps/web/src/composants/ErrorState/`
- **Pages** : listes et fiches ; démonstration : `/demo/composants/c-error-state`
- **Lot** : Fondations, listes · **Statut** : fait

`ErrorState({ langue, chemin, parametres, titre, explication, niveau? })` : `chemin` sans préfixe de langue ; `niveau`
du titre : 2 à défaut.

« Réessayer » est un lien vers la même adresse, avec **tous** les paramètres (filtres, tri, page) : il redemande la page
au serveur, avec ou sans JavaScript.
