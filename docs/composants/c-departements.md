# c-departements

- **Rôle** : les douze départements et l'état de leur ligue, en liste et en carte
- **Code** : `apps/web/src/composants/Departements/`
- **Pages** : présentation de la fédération ; démonstration : `/demo/composants/c-departements`
- **Lot** : Fédération, présentation · **Statut** : fait

`Departements` est un composant serveur : `Departements({ ligues, langue })`, avec
`ligues: { departement, etat: 'active' | 'en-creation' }[]`. Il ne rend rien sans ligue.
`cleDepartement(nom)` reconnaît un nom ou un code, accents et casse ignorés (Atacora ou Atakora, Couffo ou Kouffo).

- **Liste** : toujours les douze départements, dans l'ordre alphabétique ; un département absent de `ligues` est écrit
  « Sans ligue ». L'état est dit en toutes lettres, la pastille est décorative. « Sans ligue »
  est en gris clair dès 1024 px seulement, où le texte fait 13 px.
- **Contenu reçu** (`children`, facultatif) : titre et introduction, placés au-dessus de la liste dans la même colonne ;
  la carte démarre alors à leur hauteur.
- **Carte** : à droite de la liste dès 1024 px, absente en dessous. Elle double la liste : `aria-hidden`, sans texte.
  Ligues actives en anthracite, les autres départements en gris.
- **Contours** : `contours.ts`, produit d'après Natural Earth (domaine public, voir `design/img/CREDITS.md`).
