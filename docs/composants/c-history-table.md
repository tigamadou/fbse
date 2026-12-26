# c-history-table

- **Rôle** : les passages d'un joueur en team, ou les passages de joueurs dans une team
- **Code** : `apps/web/src/composants/HistoryTable/`
- **Pages** : profil joueur, page team (lot d'ouverture) ; démonstration : `/demo/composants/c-history-table`
- **Lot** : `4-fiches` (mission joueurs-teams) · **Statut** : fait

```ts
HistoryTable(p: { langue: Langue; adresse: Adresse; absents?: number } &
  ({ de: 'joueur'; passages: FicheJoueur['passages'] } | { de: 'team'; passages: FicheTeam['passages'] })) // serveur
libelleRole(tenu: RoleTenu, langue: Langue, nommerJoueur?: boolean): string // roles.ts, repris par c-roster
```

Ni titre, ni conteneur, ni marge extérieure : la page les pose.

- **Ordre et contenu** : ceux de l'API ; rien n'est trié, filtré ni dédoublé.
- **Colonnes** : « Team » (`[TAG] Nom`) pour un joueur, « Joueur » pour une team ; rôle, entrée, sortie. Sans sortie :
  « Actuel ».
- **Nom** : sur une team, sous le pseudo dans la même cellule, hors du lien, quand il est publié. L'historique d'un
  joueur n'en a pas.
- **Rôle** : le jeu seul sur une team, « Joueur · jeu » sur un profil ; « · capitaine » à la suite.
- **Mobile** (< 768 px) : le même tableau en grille, pseudo sur rôle, dates à droite ; en-têtes masqués à la vue seulement.
- **Liens** : `adresse(slug)` rend une adresse déjà localisée ; `undefined` : aucun lien.
- **Absents** : `absents` > 0 ajoute une phrase avec le nombre de personnes, sans rien dire d'elles.
- Sans passage ni absent : rien.
