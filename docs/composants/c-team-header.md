# c-team-header

- **Rôle** : l'en-tête d'une page team : logo, nom, tag, jeux, lieu, club, création et partage
- **Code** : `apps/web/src/composants/TeamHeader/`
- **Pages** : page team (lot d'ouverture) ; démonstration : `/demo/composants/c-team-header`
- **Lot** : `4-fiches` (mission joueurs-teams) · **Statut** : fait

```ts
TeamHeader(p: { team: FicheTeam; langue: Langue; lien: LienCourt | null; adresseClub?: Adresse }) // composant serveur, porte le h1
```

Élément pleine largeur avec son propre `.l-container` : la page le pose directement dans `<main>`, sans conteneur.

- **Logo** décoratif ; sans image, le tag en blanc sur fond sombre.
- **Nom** : casse conservée ; le tag, hors du `h1`, est dessous, puis à la suite du nom, en plus grand, à partir de 768 px (un nom long
  le renvoie à la ligne).
- **Informations** : jeux, « Ville, Département », club affilié, nombre de tournois joués (aucune mention à zéro), « Créée
  en » au mois près. Une donnée absente
  disparaît avec son libellé.
- **Club** : avec `adresseClub` (appelée avec le slug du club), le seul nom du club devient un lien souligné, de 44 px de haut,
  sans déplacer les autres informations ; sans elle, ou si elle rend `undefined`, il reste du texte.
- **Partage** : `c-share-panel` ; `lien: null` : pas de bouton. Sur toute la largeur en mobile, à droite à partir de
  1280 px.
