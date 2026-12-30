# c-directory-filters

- **Rôle** : recherche, listes de filtres et tri d'un annuaire
- **Code** : `apps/web/src/composants/DirectoryFilters/`
- **Pages** : annuaires des joueurs et des teams ; démonstration : `/demo/composants/c-directory-filters`
- **Lot** : Base, annuaires · **Statut** : fait

`DirectoryFilters({ langue, chemin, parametres, recherche: { valeur, libelle }, filtres, tris?, puces?, vues? })`, composant serveur.
`filtres` : `{ parametre, libelle, tous, valeur, choix: { valeur, libelle }[] }[]` ; `tris` :
`{ valeur: 'colonne:sens', libelle }[]`, le premier est le défaut.

- Recherche (`c-search-box`, paramètre `q`) et listes sont deux formulaires GET : chacun garde les paramètres de
  l'autre et retire `page`. Le tri est fait de liens (`tri`, `sens`).
- Un paramètre à plusieurs valeurs les garde toutes, dans la recherche, les listes et les liens de tri.
- `puces` : filtres en liens (puces de jeux). Sous 1024 px, entre la recherche et les boutons « Filtres » et « Trier » ;
  au-delà, sous les listes et avant « Trier par ». Elles sont rendues à ces deux places, pour que l'ordre du clavier
  suive l'écran ; la feuille n'en montre qu'une, l'autre est en `display: none`. Leur contenu ne porte donc aucun `id`.
  Absente, aucun emplacement.
- Avec JavaScript, une liste s'applique dès le choix (`FormulaireFiltres`), sans défilement, et une aide l'annonce. Le
  bouton « Appliquer », rendu par le serveur, envoie le formulaire tant que le JavaScript n'est pas là (absent, lent ou
  en échec) ; ensuite il est invisible mais garde sa place, pour que rien ne bouge. Dès
  1024 px, avec un tri, cette place est au bout de la rangée « Trier par », hors du calcul de largeur : les listes restent
  sur la rangée de la recherche. La rangée de tri lui réserve cette place : ses choix ne passent pas dessous.
- « Filtres » (sous 1024 px) et « Trier » (sous 768 px) ouvrent un volet en bas de l'écran (`popover`), sans
  JavaScript. Au-delà, les listes et les liens sont dans la page. Sans `popover`, tout reste visible.
- Un volet resté ouvert quand l’écran s’élargit se ferme (`FermerVolets`) : ses listes reprennent leur place.
- `vues` : bascule vers une autre vue de la même liste (`c-tournament-view-switch`), à droite de la rangée de tri,
  dernière au clavier. Dès 1024 px, « Appliquer » se pose juste avant elle.
- Sans filtre, ni bouton ni volet ; sans `tris`, ni bouton ni volet de tri.
