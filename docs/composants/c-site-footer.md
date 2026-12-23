# c-site-footer

- **Rôle** : pied de page : marque, colonnes de liens, tutelle, année, réseaux, langue
- **Code** : `apps/web/src/composants/SiteFooter/`
- **Pages** : toutes celles du groupe `(site)` ; démonstration : `/demo/composants/c-site-footer`
- **Lot** : Fondations, habillage · **Statut** : fait

Composant serveur. Une colonne sans page disponible disparaît ; un réseau sans adresse est masqué.

| Propriété | Valeurs | Défaut |
| --- | --- | --- |
| `langue` | `fr`, `en` | obligatoire |
| `pages` | registre des pages | `PAGES` |
| `reseaux` | liste `{ cle, nom, sigle, adresse }` | `SITE.reseaux` |

- **Mobile** : deux colonnes par ligne, sous la marque. **À partir de 1024 px** : tout sur une ligne.
- **Liens** : 44 px de haut à toutes les largeurs ; la zone tactile l'emporte sur la capture, qui les dessine à 24 px.
- **Réseaux** : nom accessible « FB – Facebook » (le nom seul si le sigle lui est égal).
- **Année** : celle de Porto-Novo au moment du rendu.
