# c-match-row

- **Rôle** : un match sur une ligne : heure ou direct, deux camps, score
- **Code** : `apps/web/src/composants/MatchRow/`
- **Pages** : résultats, fiches de tournoi, accueil ; démonstration : `/demo/composants/c-match-row`
- **Lot** : Fondations, cartes · **Statut** : fait

`MatchRow` est un composant serveur.

| Propriété | Valeurs | Défaut |
| --- | --- | --- |
| `langue` | `fr`, `en` | obligatoire |
| `camps` | les deux noms | obligatoire |
| `score` | deux nombres | « – », lu « contre » |
| `heure` | `Date`, affichée à l'heure du Bénin | colonne vide |
| `direct` | booléen : « Direct » remplace l'heure | non |
| `vainqueur` | `0` ou `1`, donné par l'appelant, jamais déduit du score | aucun |

- **Vainqueur** : en gras, le perdant en gris, et « Vainqueur : … » pour les lecteurs d'écran ; jamais par la couleur.
- **Liste** : le filet bas disparaît sur la dernière ligne ; réunir les lignes dans un même parent.
- **Texte long** : les noms passent à la ligne, mot sans espace compris.
