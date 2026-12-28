# c-association-header

- **Rôle** : l'en-tête de la fiche d'une association : logo, nom, sigle, lieu, présentation et contact
- **Code** : `apps/web/src/composants/AssociationHeader/`
- **Pages** : `/associations/<adresse>` ; démonstration : `/demo/composants/c-association-header`
- **Lot** : `13-pages-associations` (mission lieux-communautes) · **Statut** : fait

```ts
AssociationHeader(p: { association: FicheAssociation; langue: Langue }) // composant serveur, porte le h1
```

Élément pleine largeur avec son propre `.l-container` : la page le pose directement dans `<main>`, sans conteneur.

- **Logo** décoratif ; sans image, le sigle en blanc sur fond sombre, dans un cadre qui s'allonge avec lui.
- **Nom** : casse conservée ; le sigle, hors du `h1`, est dessous, puis à la suite du nom à partir de 768 px.
- **Présentation** : marquée `lang` seulement si elle n'est pas servie dans la langue de la page.
- **Contact** de l'association, jamais d'une personne : téléphone (`tel:`), e-mail (`mailto:`), site (`http` ou `https`
  seulement, dans un nouvel onglet). Une donnée absente disparaît avec son libellé.
- **Ni partage ni QR** : une association n'a pas de lien court.
