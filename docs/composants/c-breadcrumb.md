# c-breadcrumb

- **Rôle** : fil d'Ariane
- **Code** : `apps/web/src/composants/Breadcrumb/`
- **Pages** : aucune à ce jour ; démonstration : `/demo/composants/c-breadcrumb`
- **Lot** : Fondations, habillage · **Statut** : fait

Composant serveur.

| Propriété | Valeurs |
| --- | --- |
| `libelle` | nom de la navigation, lu par les lecteurs d'écran |
| `etapes` | liste `{ libelle, href? }`, de la racine à la page courante |

- La dernière étape n'est jamais un lien (`aria-current="page"`). Une étape sans `href` reste du texte.
- Sans étape, rien n'est rendu. Les libellés longs passent à la ligne. Liens de 44 px de haut.
