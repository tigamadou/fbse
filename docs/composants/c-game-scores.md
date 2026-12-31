# c-game-scores

- **Rôle** : le détail d'un match, manche par manche : personnages, score, gagnant
- **Code** : `apps/web/src/composants/GameScores/`
- **Pages** : fiche match ; démonstration : `/demo/composants/c-game-scores`
- **Lot** : Brackets et matchs, 9 · **Statut** : fait

`GameScores` est un composant serveur, sans titre.

| Propriété | Valeurs | Défaut |
| --- | --- | --- |
| `match` | `FicheMatch` | obligatoire |
| `langue` | `fr`, `en` | obligatoire |

- **Absent** quand `detail` est vide ou quand le match s'est fini par forfait.
- **Personnages** : les deux colonnes n'existent que si une manche en porte un ; une case vide vaut « – ».
- **Gagnant** : « En cours » sur la dernière manche d'un match en direct sans vainqueur, sinon « – ».
- **Sous `md`** : une ligne par manche (manche, « A / B » et le gagnant dessous, score à droite) ; les en-têtes restent
  lus. Les rôles du tableau sont écrits dans le HTML pour survivre à cette mise en grille.
