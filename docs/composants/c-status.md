# c-status

- **Rôle** : statut d'une compétition ou d'un match, écrit en toutes lettres
- **Code** : `apps/web/src/composants/Status/`
- **Pages** : cartes, listes, fiches ; démonstration : `/demo/composants/c-status`
- **Lot** : Fondations, cartes · **Statut** : fait

`Status` est un composant serveur. `STATUTS` et le type `Statut` sont exportés avec lui.

| Propriété | Valeurs | Défaut |
| --- | --- | --- |
| `statut` | `a-venir`, `inscriptions-ouvertes`, `en-cours`, `en-direct`, `termine`, `annule` | obligatoire |
| `langue` | `fr`, `en` | obligatoire |
| `surPhoto` | booléen : étiquette blanche en Rajdhani capitales, posée sur une image | non |

- **Couleur** : jamais seule porteuse du sens ; la pastille est cachée aux lecteurs d'écran.
- **Annulé** : libellé barré.
- **Contenu absent** : sans objet, le statut est obligatoire.
- **Texte long** : passe à la ligne ; la hauteur est un minimum.
