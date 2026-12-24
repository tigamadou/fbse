# c-news-card

- **Rôle** : carte d'un article d'actualité
- **Code** : `apps/web/src/composants/NewsCard/`
- **Pages** : accueil, liste des actualités, article ; démonstration : `/demo/composants/c-news-card`
- **Lot** : Accueil et actualités, cartes · **Statut** : fait

`NewsCard` est un composant serveur : `NewsCard({ article, langue, href?, variante?, niveau?, sizes, aLApproche? })`. `article` est
un `ArticleResume`, `href` est reçu déjà localisé.

| Propriété | Valeurs | Défaut |
| --- | --- | --- |
| `variante` | `accueil`, `liste`, `ligne`, `liee` | `accueil` |
| `niveau` | `2`, `3` : niveau du titre | `3` |
| `href` | absent : aucun lien, aucun survol | |
| `sizes` | transmis à `c-photo` | obligatoire |
| `aLApproche` | la photo n'est demandée qu'à son entrée dans l'écran (`PhotoALApproche`) | absent |

| Variante | Contenu | Forme |
| --- | --- | --- |
| `accueil` | catégorie posée sur la photo, titre | carte encadrée |
| `liste` | catégorie encadrée, en texte courant, date, titre, chapô | sans cadre |
| `ligne` | « catégorie · date », titre, chapô | sous 768 px : vignette carrée à gauche, sans chapô ; au-dessus : comme `liste`, catégorie encadrée et date sans « · » |
| `liee` | « catégorie · date », titre | comme `liste`, sans chapô |

- **Catégorie** en capitales sur la carte `accueil` seulement.
- **Photo** en 16/10, décorative et différée (à l'approche sur l'accueil) ; sans image, un fond neutre.
- **Un seul lien**, sur le titre, étendu à toute la carte : elle est cliquable sans JavaScript.
- **États** : repos, survol (la photo s'agrandit, avec lien seulement, pas en mouvement réduit), focus clavier (anneau
  autour de la carte).
- **Texte non traduit** : titre et chapô portent `lang`, sans mention.
- **Texte long** : passe à la ligne, mot sans espace compris.
- Les noms des catégories viennent de `src/i18n/dictionnaires/categories.{fr,en}.ts`.
