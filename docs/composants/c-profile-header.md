# c-profile-header

- **Rôle** : l'en-tête d'un profil joueur : bandeau, photo, pseudo, département, teams, ancienneté, jeux et partage
- **Code** : `apps/web/src/composants/ProfileHeader/`
- **Pages** : profil joueur (lot d'ouverture) ; démonstration : `/demo/composants/c-profile-header`
- **Lot** : `4-fiches` (mission joueurs-teams) · **Statut** : fait

```ts
ProfileHeader(p: { joueur: FicheJoueur; langue: Langue; lien: LienCourt | null; adresseTeam: Adresse }) // serveur, porte le h1
```

Élément pleine largeur avec son propre `.l-container` : la page le pose directement dans `<main>`, sans conteneur.

- **Bandeau** neutre ; l'avatar le chevauche (photo décorative, sinon initiales).
- **Pseudo** : casse conservée. Il est seul dans le `h1`.
- **Nom** : en gris, hors du titre. Dès 768 px, à droite du pseudo, sur la même ligne de base ; à 375 px, dessous, sur la
  ligne du département, séparé par « · ». Un nom long passe à la ligne ; sans nom, ni élément ni séparateur.
- **Données absentes** : département, teams et jeux disparaissent sans laisser de libellé ni de séparateur.
- **Tournois joués** : « 3 tournois joués », avant l'ancienneté ; aucune mention à zéro.
- **Tournois joués** : « 3 tournois joués », avant l'ancienneté ; aucune mention à zéro.
- **Teams** : tag en tuile décorative puis nom ; `adresseTeam(slug)` à `undefined` : aucun lien.
- **Partage** : `c-share-panel` ; `lien: null` : pas de bouton. À droite de l'avatar en mobile, sous le texte à partir de
  768 px, à droite à partir de 1280 px.
- **À partir de 768 px** : département, teams et ancienneté sur une rangée qui passe à la ligne ; les jeux dessous.
