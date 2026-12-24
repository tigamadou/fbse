# c-join-benefits

- **Rôle** : bloc « Pourquoi nous rejoindre » : présentation, six avantages et boutons
- **Code** : `apps/web/src/composants/JoinBenefits/`
- **Pages** : accueil ; démonstration : `/demo/composants/c-join-benefits`
- **Lot** : Accueil et actualités, cartes · **Statut** : fait

`JoinBenefits` est un composant serveur : `JoinBenefits({ langue, rejoindre?, enSavoirPlus? })`. Il porte le `h2` et six
`h3`. Les textes sont dans `src/i18n/dictionnaires/accueil-cartes.{fr,en}.ts`.

- **Boutons** : `rejoindre` et `enSavoirPlus` sont les adresses, déjà localisées. Absente, le bouton disparaît ; sans
  aucune, pas de bloc d'actions.
- **Mise en page** : sous 768 px, une colonne, icône à gauche, sans numéro ; dès 768 px, deux colonnes ; dès 1024 px,
  la présentation et les boutons à gauche ; trois colonnes dès 1440 px.
- **« En savoir plus »** n'est montré qu'à partir de 1024 px (écran 1b).
- Icônes et numéros sont décoratifs.
