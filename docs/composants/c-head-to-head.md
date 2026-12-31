# c-head-to-head

- **Rôle** : le bilan et les derniers matchs entre les deux camps d'un match
- **Code** : `apps/web/src/composants/HeadToHead/`
- **Pages** : fiche match ; démonstration : `/demo/composants/c-head-to-head`
- **Lot** : Brackets et matchs, 9 · **Statut** : fait

`HeadToHead` est un composant serveur, sans titre : la page pose le sien.

| Propriété | Valeurs | Défaut |
| --- | --- | --- |
| `match` | `FicheMatch` | obligatoire |
| `langue` | `fr`, `en` | obligatoire |
| `tour` | nom du tour d'une confrontation (`nomTour`) | obligatoire |
| `adresseMatch` | adresse localisée d'un match, ou `undefined` | obligatoire |

- **Absent** sans `confrontations`, et dès qu'un camp n'est ni un joueur ni une team : rien n'est alors demandé à
  `adresseMatch`.
- **Bilan** : victoires dans l'ordre des camps, part des nuls dite et dessinée au milieu ; le camp en tête est en gras.
- **Sous `md`** : la date passe sous le libellé, les noms du bilan ne sont que lus.
