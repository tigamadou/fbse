# c-venue-directory

- **Rôle** : les lieux d'une page d'annuaire : une liste sur mobile, des cartes au-delà
- **Code** : `apps/web/src/composants/VenueDirectory/`
- **Pages** : annuaire des lieux (`/lieux`) ; démonstration : `/demo/composants/c-venue-directory`
- **Lot** : `8-lieux-composants` (mission lieux-communautes) · **Statut** : fait

```ts
VenueDirectory(p: { langue: Langue; lieux: LigneLieu[]; adresse: Adresse }) // composant serveur
```

Sans conteneur : il se pose dans une colonne de la page. Il ne trie ni ne filtre ; sans lieu, il ne rend rien (les états vides
sont à la page).

- **Sous 768 px** (maquette 18b) : vignette de 72 × 56, nom, puis « ville · postes · tournois ».
- **À partir de 768 px** : cartes sur 2, 3 (1024 px) puis 4 colonnes (1440 px) : photo en 16/9, nom, « ville · département »,
  « places · postes · tournois ».
- **Données absentes** : un nombre `null` ou nul ne laisse ni élément ni séparateur ; sans photo, un aplat neutre.
- **Nom** : un `h2`, lien qui couvre la carte quand `adresse(slug)` rend une adresse.
