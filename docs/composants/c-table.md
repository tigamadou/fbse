# c-table

- **Rôle** : tableau à colonnes triables par liens
- **Code** : `apps/web/src/composants/Table/`
- **Pages** : classements, annuaires ; démonstration : `/demo/composants/c-table`
- **Lot** : Fondations, listes · **Statut** : fait

`Table({ id, langue, chemin, parametres, legende, colonnes, lignes, cleLigne, tri? })`, composant serveur. `id` est
unique dans la page ; `chemin` s'écrit sans préfixe de langue.

`Colonne` : `{ cle, titre, rendu, numerique?, fort?, enTeteLigne?, triable?, premierSens? }` (`premierSens` : `asc` à
défaut).

- **Le tableau ne trie pas** : l'appelant lit `lireTri(parametres, triables, defaut)` et donne les lignes dans cet ordre.
  Paramètres d'adresse : `tri` et `sens` (`asc` | `desc`).
- La colonne triée porte `aria-sort` et une flèche ; son lien inverse le sens. Tout lien de tri retire `page`.
- Cadre focalisable, nommé par la légende, qui défile au clavier ; le tableau garde au moins 720 px.
- Sans ligne, l'appelant affiche `c-empty-state` à la place.
