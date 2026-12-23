# c-podium

- **Rôle** : les trois premiers d'une compétition, ex æquo compris
- **Code** : `apps/web/src/composants/Podium/`
- **Pages** : résultats, fiches de tournoi ; démonstration : `/demo/composants/c-podium`
- **Lot** : Fondations, cartes · **Statut** : fait

`Podium` est un composant serveur ; le type `Place` est exporté.

| Propriété | Valeurs | Défaut |
| --- | --- | --- |
| `langue` | `fr`, `en` | obligatoire |
| `places` | `{ rang: 1 \| 2 \| 3, nom, detail?, href?, image?: { src, srcSet?, sizes? } }[]`, une entrée par concurrent | obligatoire |

- **Ordre** : lu 1, 2, 3 ; affiché 2, 1, 3, quel que soit l'ordre reçu.
- **Ex æquo** : même `rang` répété ; écrit « ex æquo » sous le rang. Un rang absent n'est pas rendu.
- **Sans concurrent** : rien ; l'appelant affiche son état vide.
- **Image** : décorative, différée, décodée sans bloquer ; `srcSet` et `sizes` transmis à l'`img`.
- **Sans image** : les initiales. Sans `href` : le nom n'est pas un lien. Lien : 44 px de haut au moins.
- **Texte long** : passe à la ligne, mot sans espace compris.
