# c-pagination

- **Rôle** : résumé d'une liste et liens de pages
- **Code** : `apps/web/src/composants/Pagination/`
- **Pages** : listes et annuaires ; démonstration : `/demo/composants/c-pagination`
- **Lot** : Fondations, listes · **Statut** : fait

`Pagination({ langue, chemin, parametres, page, parPage, total, nomTotal })`, composant serveur. `chemin` sans préfixe
de langue ; `total` compte les éléments ; `nomTotal` est déjà traduit.

- Paramètre d'adresse : `page`. `lirePage(parametres, totalPages)` rend toujours une page dans les bornes.
- Les liens gardent filtres et tri ; le lien vers la page 1 retire `page`.
- `total` nul : rien. Une seule page : le résumé seul, sans `<nav>`.
- Page courante : `aria-current="page"`. En bout de liste, la flèche n'est plus un lien.
- Sous `md` : flèches et « Page 4 sur 963 » ; à partir de `md` : les numéros (`pagesAffichees`).
