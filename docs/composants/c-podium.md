# c-podium

- **Rôle** : les trois premiers d'une compétition, places partagées et ex æquo compris
- **Code** : `apps/web/src/composants/Podium/`
- **Pages** : résultats, fiches de tournoi ; démonstration : `/demo/composants/c-podium`
- **Lot** : Fondations, cartes ; résultats (4b) · **Statut** : fait

`Podium` est un composant serveur ; le type `Place` est exporté. `placesPodium` (`src/api/resultats-places.ts`) bâtit
les places d'après les `PlaceFinale` de l'API.

| Propriété | Valeurs | Défaut |
| --- | --- | --- |
| `langue` | `fr`, `en` | obligatoire |
| `places` | une entrée par concurrent : `{ rang: 1 \| 2 \| 3, a?, nom, detail?, href?, image?: { src, srcSet?, sizes? } }` ou `{ rang, a?, masque: true }` | obligatoire |

- **Ordre** : lu 1, 2, 3 ; affiché 2, 1, 3, quel que soit l'ordre reçu.
- **Place partagée** : `a` plus grand que `rang` ; écrite « 3e–4e », lue « 3e à 4e place, partagée », sans « ex æquo ».
- **Ex æquo** : même `rang` répété, sans `a` ; écrit « ex æquo » sous le rang. Un rang absent n'est pas rendu.
- **Camp masqué** : « Joueur non affiché » en entier, avatar vide, ni lien, ni image, ni détail.
- **Sans concurrent** : rien ; l'appelant affiche son état vide.
- **Image** : décorative, différée, décodée sans bloquer ; `srcSet` et `sizes` transmis à l'`img`.
- **Sans image** : les initiales. Sans `href` : le nom n'est pas un lien. Lien : 44 px de haut au moins.
- **Texte long** : passe à la ligne, mot sans espace compris.
