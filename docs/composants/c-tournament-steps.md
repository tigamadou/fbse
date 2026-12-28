# c-tournament-steps

- **Rôle** : le déroulé d'un tournoi
- **Code** : `apps/web/src/composants/TournamentSteps/`
- **Pages** : page d'un tournoi ; démonstration : `/demo/composants/c-tournament-steps`
- **Lot** : `9-tournoi-composants` (mission tournois) · **Statut** : fait

```ts
TournamentSteps(p: { etapes: FicheTournoi['deroule']; lang?: Langue }) // composant serveur
```

Sans titre de bloc ni conteneur : ils sont à la page. Sans étape, il ne rend rien.

- **Par étape** : numéro (décoratif, la liste est ordonnée), titre en `h3`, phrase et horaire, omis s'ils sont vides.
- **Sous 768 px** : une colonne et un trait vertical. **Au-delà** : trois colonnes et un trait horizontal.
- **Langue** : `lang` est celle des textes servis, à donner seulement si elle diffère de la page.
