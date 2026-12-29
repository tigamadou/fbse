# c-team-directory

- **Rôle** : annuaire des teams, en liste, en cartes ou en tableau
- **Code** : `apps/web/src/composants/TeamDirectory/`
- **Pages** : annuaire des teams ; démonstration : `/demo/composants/c-team-directory`
- **Lot** : Base, annuaires · **Statut** : fait

`TeamDirectory({ langue, chemin, parametres, teams, vue, tri, adresse })`, composant serveur. `teams` : `LigneTeam[]` ;
`adresse(slug)` rend l'adresse localisée de la page, ou `undefined` tant qu'elle n'est pas ouverte (aucun lien).

- **Il ne trie ni ne filtre** : l'ordre est celui reçu. Les en-têtes « Nom », « Création » et « Tournois » sont des liens de tri
  (`tri=nom`, `tri=anciennete` et `tri=tournois`) ; la vue cartes ne montre pas le nombre de tournois.
- **Sous 768 px** : une liste de lignes, quelle que soit la vue. Au-delà : cartes (vue par défaut des pages) ou
  tableau.
- **Donnée absente** : rien dans la carte ; dans le tableau, « — » et les mots lus aux lecteurs d'écran.
- Sans team, rien : les états vide et de panne sont à la page.
- Styles communs avec `c-player-directory` : `PlayerDirectory/_annuaire.scss`.
