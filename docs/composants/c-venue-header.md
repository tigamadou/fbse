# c-venue-header

- **Rôle** : l'en-tête d'une page lieu : homologation, nom, adresse, ville et département, « Itinéraire » et partage
- **Code** : `apps/web/src/composants/VenueHeader/`
- **Pages** : fiche d'un lieu ; démonstration : `/demo/composants/c-venue-header`
- **Lot** : `8-lieux-composants` (mission lieux-communautes) · **Statut** : fait

```ts
VenueHeader(p: { lieu: FicheLieu; langue: Langue; partage: ReactNode }) // composant serveur, porte le h1
adresseItineraire(lieu: Pick<FicheLieu, 'nom' | 'adresse' | 'ville' | 'latitude' | 'longitude'>): string
```

Élément pleine largeur avec son propre `.l-container` : la page le pose directement dans `<main>`.

- **« Itinéraire »** : un lien vers Google Maps, dans un nouvel onglet ; rien n'est demandé à Google avant le clic.
  Destination : les deux coordonnées, sinon « nom, adresse, ville, Bénin » (parties vides omises). Les coordonnées ne sont
  jamais affichées.
- **Partage** : la page passe son bouton (`c-share-panel`) ; `null` : « Itinéraire » seul.
- **Sous 768 px** : deux boutons de même largeur sous le texte. **Au-delà** : à droite, alignés en bas, ou sous le texte
  quand la place manque.
- **Données absentes** : sans homologation ou sans adresse, aucune ligne.
