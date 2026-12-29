# c-played-tournaments

- **Rôle** : les tournois joués par un joueur ou par une team
- **Code** : `apps/web/src/composants/PlayedTournaments/`
- **Pages** : profil joueur, page team, leurs pages `/tournois` ; démonstration : `/demo/composants/c-played-tournaments`
- **Lot** : `14-joueurs-teams` (mission tournois) · **Statut** : fait

```ts
PlayedTournaments(p: { tournois: TournoiJoue[]; langue: Langue; adresse: Adresse; adresseTeam?: Adresse }) // serveur
```

Ni titre, ni conteneur, ni marge extérieure : la page les pose.

`pageTournois.tsx` porte les deux pages `/joueurs/{slug}/tournois` et `/teams/{slug}/tournois` : fil, titre, liste,
pagination, état vide et panne.

- **Ordre et contenu** : ceux de l'API ; rien n'est trié, filtré ni compté.
- **Ligne** : nom, jeux joints par « · », « Avec [TAG] Nom » quand une team alignait le joueur ; date ou période, statut.
- **Langue** : un nom servi dans une autre langue que la page porte `lang`.
- **Mobile** (< 768 px) : empilé ; au-delà, date et statut à droite.
- **Liens** : `adresse(slug)` et `adresseTeam(slug)` rendent une adresse déjà localisée ; `undefined` : texte seul.
  Jamais imbriqués ni étendus à la ligne.
- Liste vide : rien.
