# c-article-body

- **Rôle** : affiche le corps d'un article, une suite de blocs de données
- **Code** : `apps/web/src/composants/ArticleBody/`
- **Pages** : article ; démonstration : `/demo/composants/c-article-body`
- **Lot** : Accueil et actualités, corps d'article · **Statut** : fait

`ArticleBody` est un composant serveur : `ArticleBody({ blocs, langue })`. `blocs` est un `Bloc[]`
(`src/api/contenus.ts`). Aucun HTML venu des données : un texte contenant des balises s'affiche échappé.

| Bloc | HTML produit |
|---|---|
| `paragraphe` | `p` |
| `intertitre` | `h2` ou `h3`, selon le niveau reçu (le `h1` est à la page) |
| `citation` | `figure` avec `blockquote` ; auteur dans `figcaption`, précédé d'un tiret. Les guillemets font partie du texte |
| `liste` | `ul`, ou `ol` si `numerotee` |
| `tableau` | `table` avec `th scope="col"`, dans un cadre qui défile, focalisable et nommé « Tableau 1 », « Tableau 2 »… |
| `image` | `figure` avec `c-photo`, jamais prioritaire ; `figcaption` « Légende © Crédit », selon ce qui est saisi |
| type inconnu | rien |

**Texte enrichi** : gras, italique et lien. Les segments voisins de même lien forment un seul lien.

**Liens** (`lien.ts`, `adresseDeLien(lien, langue)`) :

- page interne (`/…`) : adresse dans la langue de la page ; fichiers et liens courts (`/a/…`) inchangés ;
- `http://`, `https://` (avec `rel="noopener noreferrer"`, même onglet) et `mailto:` ;
- tout le reste (autre schéma, `//hôte`, `\`, caractère de contrôle, espace au bord) : texte simple, sans lien.

**Contenu non traduit** : c'est la page qui entoure le composant de `LangNotice` (`lang="fr"`). `langue` reste celle de
la page, pour que les liens internes gardent `/en`.

**Mise en page** : colonne de 680 px au plus, centrée, sans marge latérale : la page la pose.

`c-table` n'est pas employé : il exige une légende, un identifiant et une adresse, gère le tri et impose au moins
720 px, plus que la colonne.
