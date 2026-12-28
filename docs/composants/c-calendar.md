# c-calendar

- **Rôle** : la grille d'un mois de tournois
- **Code** : `apps/web/src/composants/Calendar/`
- **Pages** : calendrier ; démonstration : `/demo/composants/c-calendar`
- **Lot** : `8-calendrier-composants` (mission tournois) · **Statut** : fait

```ts
Calendar(p: { langue: Langue; calendrier: Calendrier; jour: string; adresse: Adresse;
  adresseJour: (jour: string) => string }) // composant serveur ; jour : AAAA-MM-JJ choisi
```

Sans titre ni navigation entre les mois : ils sont à la page. Le tableau porte le mois en légende masquée.

- **À partir de 1024 px** seulement ; en dessous, `display: none` : la page pose `c-agenda` à côté.
- **Case** : numéro du jour (lien `adresseJour(jour)` dans le mois, texte hors du mois), trois tournois au plus, puis
  « + n » vers le jour. Un tournoi de plusieurs jours paraît chaque jour ; sa période est dite au lecteur d'écran.
- **Repères sans couleur** : aujourd'hui (pastille « Auj. », `aria-current="date"` sur la case) ; jour choisi (bordure de
  2 px, numéro gras, `aria-current="true"` sur son lien).
- **Aujourd'hui** est `calendrier.aujourdhui`, à l'heure du Bénin ; aucune date ne vient de l'horloge ni du fuseau.
- `adresse(slug)` rend `undefined` : le tournoi est du texte.

Partagé avec `c-calendar-day` et `c-agenda` : `dates.ts` (`formaterJour`, `formaterJourMois`, `formaterMoisEntier`,
`formaterPeriode`) et `tournoi.ts` (textes, code des jeux, langue, période dite).
