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
| `contexte` | texte ou nœud au-dessus des camps | aucun élément |
| `adresse` | adresse localisée ; sans `contexte`, ignorée | aucun lien |
| `mention` | texte sous les camps (forfait, nul, annulation) | aucun élément |
| `lang` | langue du `contexte`, si elle diffère de la page | aucune |

- **Vainqueur** : en gras, le perdant en gris, et « Vainqueur : … » pour les lecteurs d'écran ; jamais par la couleur.
- **Liste** : le filet bas disparaît sur la dernière ligne, que les lignes partagent un parent ou soient chacune dans
  un `<li>` d'une même liste (`<ul role="list">`).
- **Colonne étroite** : quand la ligne fait moins de 320 px (quel que soit l'écran), l'heure ou « Direct » passe
  au-dessus des camps, qui se partagent la largeur avec le score ; sans heure, aucune ligne vide. L'ordre de lecture ne
  change pas.
- **Largeur** : la ligne prend celle de son parent ; son contenu ne la dimensionne pas. Dans un parent dimensionné par son
  contenu (élément d’une rangée flex), elle vaut 320 px, moins sur un écran plus étroit.
- **Texte long** : les noms passent à la ligne, mot sans espace compris.
- **Lien** : avec `adresse`, le `contexte` est le lien de la ligne ; sa zone et son contour au clavier couvrent toute la
  ligne, et son nom accessible ajoute « , camp 1 contre camp 2 ».
