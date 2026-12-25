# c-game-header

- **Rôle** : l'en-tête d'une page jeu : bannière, logo, mentions, nom, informations, règlement et partage
- **Code** : `apps/web/src/composants/GameHeader/`
- **Pages** : page jeu ; démonstration : `/demo/composants/c-game-header`
- **Lot** : `3-blocs-jeu` (mission jeux) · **Statut** : fait

```ts
GameHeader(p: { jeu: FicheJeu; langue: Langue; lien: LienCourt | null }) // composant serveur, porte le h1
```

Élément pleine largeur avec son propre `.l-container` : la page le pose directement dans `<main>`, sans conteneur.

- **Bannière** : même hauteur avec ou sans image (fond neutre). Seul le logo la chevauche.
- **Logo** absent : tuile neutre avec le code du jeu, décorative.
- **Mentions** : « Titre officiel FBSE », remplacée pour un jeu désactivé par « Ce jeu ne fait plus partie des titres
  officiels. » ; « PEGI n » si un âge est connu.
- **Informations** : éditeur, genre, format, plateformes. Un champ vide disparaît avec son séparateur.
- **Règlement** : lien de téléchargement « Règlement fédéral · PDF » ; taille dite aux lecteurs d'écran, langue du
  fichier écrite sous `/en`. `reglement: null` : pas de bouton.
- **Partage** : `c-share-panel` ; `lien: null` : pas de bouton.
- **Langue** : une seule `c-lang-notice` pour la page, d'après le genre, la présentation et les tournois. La page ne
  l'ajoute pas ailleurs.
