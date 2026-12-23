# c-category-filter

- **Rôle** : filtrer une liste par catégorie, une seule à la fois
- **Code** : `apps/web/src/composants/CategoryFilter/`
- **Pages** : liste des actualités ; démonstration : `/demo/composants/c-category-filter`
- **Lot** : Accueil et actualités, liste · **Statut** : fait

`CategoryFilter({ libelle, filtres })` est un composant serveur : `libelle` nomme la navigation ; `filtres` vaut
`{ libelle, href, actif }[]`, textes déjà traduits et `href` déjà localisé.

- **Des liens** (`next/link`, sans défilement ni préchargement) : partageables, utilisables sans JavaScript, sans
  rechargement complet avec.
- **Actif** : `aria-current="true"`, pastille sombre.
- **Zone tactile** de 44 px autour d'une pastille de 40 px.
- **Mobile** : une rangée qui défile sur le côté ; à partir de 768 px, les filtres passent à la ligne.
