# c-tournament-info

- **Rôle** : les informations pratiques d'un tournoi et l'itinéraire
- **Code** : `apps/web/src/composants/TournamentInfo/`
- **Pages** : page d'un tournoi ; démonstration : `/demo/composants/c-tournament-info`
- **Lot** : `9-tournoi-composants` (mission tournois) · **Statut** : fait

```ts
TournamentInfo(p: { tournoi: FicheTournoi; langue: Langue }) // composant serveur
```

Sans titre de bloc ni conteneur. Il rend toujours l'âge minimum et la participation.

- **Lignes**, dans l'ordre : accueil et pointage, matériel, spectateurs, âge minimum, participation, clôture des
  inscriptions (tournoi à venir seulement, à l'heure du Bénin).
- **Lieu** : avec `lieu_accueil`, son nom, son adresse et « Itinéraire » (nouvel onglet) ; sinon rien, et aucune requête
  vers Google au chargement.
- **Langue** : les textes saisis portent `lang` s'ils sont servis dans une autre langue que la page.
