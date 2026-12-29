# c-player-directory

- **Rôle** : annuaire des joueurs, en liste, en cartes ou en tableau
- **Code** : `apps/web/src/composants/PlayerDirectory/`
- **Pages** : annuaire des joueurs ; démonstration : `/demo/composants/c-player-directory`
- **Lot** : Base, annuaires · **Statut** : fait

`PlayerDirectory({ langue, chemin, parametres, joueurs, vue, tri, adresse })`, composant serveur. `joueurs` :
`LigneJoueur[]` ; `vue` : `'tableau' | 'cartes'` ; `adresse(slug)` rend l'adresse localisée du profil, ou `undefined`
tant que la page n'est pas ouverte (aucun lien).

- **Il ne trie ni ne filtre** : l'ordre est celui reçu. Les en-têtes « Pseudo » et « Tournois » sont des liens de tri
  (`c-table`, `tri=pseudo` et `tri=tournois`) ; la vue cartes ne montre pas le nombre de tournois.
- **Sous 768 px** : une liste de lignes, quelle que soit la vue. Au-delà : cartes (2, 3 puis 4 colonnes) ou tableau.
  La présentation masquée est en `display: none` : jamais deux copies annoncées.
- **Nom du joueur** : sous le pseudo, hors du lien, dans la même cellule en tableau et sur la carte ; sans nom, rien.
- **Donnée absente** : rien dans la carte ; dans le tableau, « — » et les mots lus aux lecteurs d'écran.
- Sans joueur, rien : les états vide et de panne sont à la page.
- Styles communs avec `c-team-directory` : `_annuaire.scss`.
