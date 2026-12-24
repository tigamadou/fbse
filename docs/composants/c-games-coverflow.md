# c-games-coverflow

- **Rôle** : section « Les jeux officiels » : le jeu actif au centre, les autres en biais de part et d'autre
- **Code** : `apps/web/src/composants/GamesCoverflow/`
- **Pages** : accueil ; démonstration : `/demo/composants/c-games-coverflow`
- **Lot** : Accueil et actualités, jeux · **Statut** : fait

`GamesCoverflow({ jeux, langue, adresses })`, composant serveur. `jeux` est `Accueil['jeux']` ; `adresses[i]` est la page de
`jeux[i]`, déjà localisée, et son absence veut dire aucun lien. Sans jeu, rien n'est rendu.

**Le composant possède sa section** (fond pleine largeur, sur-titre, titre, commandes, scène) : la page le pose tel quel,
hors de tout `l-container`.

| Mode | Quand | Comportement |
| --- | --- | --- |
| côte à côte (`is-cote`) | un ou deux jeux | ni boucle, ni défilement, ni commandes |
| rangée (`is-rangee`) | trois jeux et plus, sans JavaScript ou en mouvement réduit | tous les jeux, rangée à faire défiler, atteignable au clavier, sans commandes |
| perspective (`is-perspective`) | trois jeux et plus, mouvement permis | jeu actif au centre, défilement toutes les 3,8 s, fond flouté |

- **Pause** : bouton `c-bouton-pause` ; la souris sur la section et le focus visible suspendent aussi.
- **Clavier** : points, « précédent », « suivant », pause, puis lien du jeu actif. Un panneau latéral n'est ni lu ni
  atteignable : chaque jeu reste accessible par son point nommé.
- **Doigt** : balayage horizontal d'au moins 40 px ; un toucher sur un panneau latéral le met au centre.
- **Souris** : le panneau actif s'incline et prend un reflet.
- **Annonce** : région `aria-live` séparée, remplie seulement après un geste du visiteur.
- **Sans image** : le code du jeu sur fond neutre, sans fond flouté.
- **Code long** (« MLBB ») : il tient sur une ligne dans un panneau latéral à 375 px ; la démonstration le montre.
