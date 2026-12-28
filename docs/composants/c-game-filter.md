# c-game-filter

- **Rôle** : filtrer par un ou plusieurs jeux, d'un appui
- **Code** : `apps/web/src/composants/GameFilter/`
- **Pages** : annuaire des tournois ; démonstration : `/demo/composants/c-game-filter`
- **Lot** : Tournois, annuaire · **Statut** : fait

`GameFilter({ langue, chemin, parametres, jeux, choisis })`, composant serveur ; les liens marchent sans JavaScript. `jeux` : `JeuCite[]`,
dans l'ordre à montrer ; `choisis` : les adresses des jeux filtrés.

- Chaque puce est un lien qui ajoute son jeu au paramètre répété `jeu`, ou l'en retire. Les autres paramètres restent ;
  `page` est retiré.
- Un jeu choisi porte `aria-current`, le fond anthracite et la mention « (sélectionné, retirer) » pour les lecteurs
  d'écran.
- La rangée (`RangeeJeux`, seul composant client) amène à l'écran le lien qui prend le focus, au plus près.
- Sous 768 px : une rangée qui défile, le nom seul. Au-delà : les puces passent à la ligne, le code devant le nom.
- Sans jeu, le composant ne rend rien.
- Se place dans la propriété `puces` de `c-directory-filters`.
