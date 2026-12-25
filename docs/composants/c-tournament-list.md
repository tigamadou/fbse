# c-tournament-list

- **Rôle** : une liste de tournois, à venir (rangées) ou passés (cartes)
- **Code** : `apps/web/src/composants/TournamentList/`
- **Pages** : page jeu ; démonstration : `/demo/composants/c-tournament-list`
- **Lot** : `3-blocs-jeu` (mission jeux) · **Statut** : fait

```ts
TournamentList(p: { langue: Langue; adresses: (string | undefined)[] } &
  ({ type: 'a-venir'; tournois: TournoiAnnonce[] } | { type: 'passes'; tournois: TournoiPasse[] })) // composant serveur
```

Types de `@/api/fiche-jeu`. Ni titre de bloc ni « Voir tout » : ils sont à la page. Liste vide : rien n'est rendu.

- **Ordre** : celui reçu.
- **Liens** : `adresses[i]` va avec `tournois[i]`, déjà localisée ; absente, la ligne n'a pas de lien.
- **Dates** : au jour près (`formaterEcheance`), sans décalage de fuseau ; sur plusieurs jours, les deux dates.
- **À venir** : nom, date, lieu (omis s'il est vide) et statut. Sous 768 px, date et lieu sur une rangée, un lieu long se coupant à côté de la date (pour une période de
  plusieurs jours, le lieu a la sienne) ; à partir de
  768 px, la date en colonne à gauche.
- **Passés** : date et nom, sans lieu ni statut ; une colonne, deux à partir de 768 px, quatre à partir de 1024 px.
- **Langue** : un nom ou un lieu resté en français porte `lang="fr"`. La mention `c-lang-notice` est à la page
  (`c-game-header`).
