# c-association-directory

- **Rôle** : l'annuaire des associations : une carte par association (logo ou sigle, nom, lieu, nombre de teams)
- **Code** : `apps/web/src/composants/AssociationDirectory/`
- **Pages** : `/associations` ; démonstration : `/demo/composants/c-association-directory`
- **Lot** : `13-pages-associations` (mission lieux-communautes) · **Statut** : fait

```ts
AssociationDirectory(p: { langue: Langue; associations: LigneAssociation[]; adresse: Adresse }) // composant serveur
```

Il ne trie ni ne filtre ; sans association, il ne rend rien. Le `h1` est à la page : chaque carte a un `h2`.

- **Grille** : une colonne, deux dès 768 px, trois dès 1024, quatre dès 1440 ; même hauteur par rangée.
- **Lien** : un seul par carte, étendu à toute la carte ; `adresse` rendant `undefined` : aucun.
- **Logo** décoratif ; sans image, le sigle (jusqu'à huit caractères) dans un cadre qui s'allonge avec lui.
- **Teams** : la ligne disparaît à zéro. Aucune coordonnée dans l'annuaire.
