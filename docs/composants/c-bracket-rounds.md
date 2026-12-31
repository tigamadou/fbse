# c-bracket-rounds

- **Rôle** : le bracket tour par tour
- **Code** : `apps/web/src/composants/BracketRounds/`
- **Pages** : bracket d'un tournoi ; démonstration : `/demo/composants/c-bracket-rounds`
- **Lot** : `7-bracket-composants` (mission brackets-matchs) · **Statut** : fait

```ts
BracketRounds(p: { bracket: Bracket; langue: Langue; tableau: Tableau; tour: number;
  adresseTour: (tableau: Tableau, tour: number) => string; adresseMatch: (numero: number) => string })
```

Tout en liens, visible à toutes les largeurs (la page décide du masquage), centré et limité à la largeur de lecture.

- **Sélecteur** Gagnants, Perdants, Grande finale : seulement s'il y a deux tableaux au moins ; chaque entrée mène à son
  premier tour.
- **Tours** : précédent, titre (`titreTour`, en `h2`), suivant. Un tour hors bornes est ramené au premier ou au dernier ;
  un tableau absent montre le premier présent.
- **Petite finale** : sous la finale, au dernier tour ; `tableau: 'petite-finale'` montre ce tour.
- **Poules** : un titre par poule ; aucun en championnat. Les tableaux de classement sont à la page (`c-group-table`).
- **Byes** : montrés, sans lien ; `adresseMatch` n'est pas appelé pour eux.
- **Sans match** : une phrase seule.
