# c-label

- **Rôle** : origine d'une compétition, officielle ou communautaire
- **Code** : `apps/web/src/composants/Label/`
- **Pages** : cartes, fiches, listes ; démonstration : `/demo/composants/c-label`
- **Lot** : Fondations, cartes · **Statut** : fait

`Label` est un composant serveur.

| Propriété | Valeurs | Défaut |
| --- | --- | --- |
| `type` | `officiel`, `communautaire` | obligatoire |
| `langue` | `fr`, `en` | obligatoire |
| `dense` | booléen : sans cadre, pour les listes et les cartes | non |

- **Dense** : la pastille verte, décorative, n'accompagne que le label officiel.
- **Contenu absent** : sans objet, le type est obligatoire ; sans label, l'appelant ne rend rien.
- **Texte long** : passe à la ligne ; la hauteur est un minimum.
