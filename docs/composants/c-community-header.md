# c-community-header

- **Rôle** : l'en-tête d'une fiche communauté : image ou sigle, nom, jeux, lieu, type, lieu habituel, bloc « Rejoindre »,
  présentation et chiffres
- **Code** : `apps/web/src/composants/CommunityHeader/`
- **Pages** : fiche d'une communauté (lot des pages) ; démonstration : `/demo/composants/c-community-header`
- **Lot** : `9-communautes-composants` (mission lieux-communautes) · **Statut** : fait

```ts
CommunityHeader(p: { communaute: FicheCommunaute; langue: Langue; adresseLieu: Adresse; rejoindre: ReactNode })
// composant serveur, porte le h1
```

Élément pleine largeur avec son propre `.l-container` : la page le pose directement dans `<main>`, sans conteneur.

- **Identité** : image ou, sans elle, le sigle ; tous les jeux nommés ; « Ville, Département » ou « Nationale » ; le type ;
  « Lieu habituel », lié si `adresseLieu` rend une adresse.
- **`rejoindre`** : composé par la page (`h2` avec `blocs.rejoindre`, puis `c-join-links`) ; `null` : rien. Il suit le nom
  dans le document ; à partir de 1024 px la grille le place à droite, encadré.
- **Chiffres** : membres déclarés (« annoncés par la communauté »), tournois organisés, plateformes actives, année de
  création. Un chiffre nul ou absent disparaît. Lignes sous 768 px, colonnes ensuite.
