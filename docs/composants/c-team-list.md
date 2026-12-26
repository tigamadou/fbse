# c-team-list

- **Rôle** : les teams d'un jeu : sigle ou logo, nom, ville et nombre de membres
- **Code** : `apps/web/src/composants/TeamList/`
- **Pages** : page jeu ; démonstration : `/demo/composants/c-team-list`
- **Lot** : `6-jeux-selections` (mission joueurs-teams) · **Statut** : fait

```ts
TeamList(p: { teams: FicheJeu['teams']; langue: Langue; adresse: (slug: string) => string | undefined }) // composant serveur
```

Ni titre de bloc ni « Voir tout » : ils sont à la page. Liste vide : rien n'est rendu.

- **Ordre** : celui reçu de l'API.
- **Liens** : `adresse(slug)` rend une adresse déjà localisée ; absente, la vignette n'a pas de lien.
- **Vignette** : le tag sur fond sombre ; avec un logo, le logo entier et le tag passe dans le détail. Le nombre de
  membres est le total de la team, pas un nombre par jeu.
- **Disposition** : une colonne sous 768 px, deux ensuite ; une dernière vignette impaire prend toute la largeur. Les
  vignettes d'une rangée ont la même hauteur ; un long nom passe à la ligne.
