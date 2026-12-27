# c-venue-contact

- **Rôle** : le responsable d'un lieu : nom, téléphone et e-mail
- **Code** : `apps/web/src/composants/VenueContact/`
- **Pages** : fiche d'un lieu, et elle seule ; démonstration : `/demo/composants/c-venue-contact`
- **Lot** : `8-lieux-composants` (mission lieux-communautes) · **Statut** : fait

```ts
VenueContact(p: { responsable: NonNullable<FicheLieu['responsable']>; langue: Langue }) // composant serveur
```

`langue` fait partie du contrat ; aucun texte n'en dépend aujourd'hui. Sans titre ni conteneur : ils sont à la page.

- **Accord** : le composant affiche ce qu'il reçoit ; l'API ne rend le responsable qu'avec la date de son accord.
- **Liens** : `tel:` (chiffres et `+` seuls) et `mailto:`, chacun d'au moins 44 px, utilisables sans JavaScript.
- **Données absentes** : un champ vide est omis ; les trois vides, rien.
