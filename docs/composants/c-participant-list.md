# c-participant-list

- **Rôle** : les participants d'un jeu d'un tournoi
- **Code** : `apps/web/src/composants/ParticipantList/`
- **Pages** : participants d'un tournoi ; démonstration : `/demo/composants/c-participant-list`
- **Lot** : `9-tournoi-composants` (mission tournois) · **Statut** : fait

```ts
ParticipantList(p: { participants: ParticipantsTournoi; langue: Langue; adresseJoueur: Adresse; adresseTeam: Adresse })
```

Composant serveur. Sans titre de bloc, filtre par jeu ni pagination : ils sont à la page. Personne d'inscrit : rien.

- **Joueur** : photo ou initiales, pseudo, nom, département, teams.
- **Team** : logo ou tag, nom, tag, alignés affichables. Aucun alignement affichable : aucune liste.
- **Protection des inscrits non affichés** : ordre reçu sans numéro, ni tête de série, ni titulaires distingués, ni
  nombre d'alignés ; une seule phrase sous la liste, la même à toutes les pages.
- **Liens** : seulement si `adresseJoueur` ou `adresseTeam` rend une adresse.
- **Grille** : une colonne, deux dès 768 px, trois dès 1024 px, quatre dès 1440 px.
