# c-club-teams

- **Rôle** : les teams d'un club, sur la fiche de son association
- **Code** : `apps/web/src/composants/ClubTeams/`
- **Pages** : `/associations/<adresse>` ; démonstration : `/demo/composants/c-club-teams`
- **Lot** : `13-pages-associations` (mission lieux-communautes) · **Statut** : fait

```ts
ClubTeams(p: { teams: FicheAssociation['teams']; langue: Langue; adresse: Adresse }) // composant serveur
```

Des cartes `c-card` de team, en `h3` : tag, jeux, ville et membres (à zéro, aucune ligne d’effectif) ; aucun joueur. Le titre est à la page ; sans team, le
composant ne rend rien.

- **Grille** : une colonne, deux dès 768 px, trois dès 1024 ; même hauteur par rangée.
- **Lien** : un seul par carte, étendu à toute la carte ; `adresse` rendant `undefined` : aucun.
