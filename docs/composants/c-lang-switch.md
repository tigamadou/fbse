# c-lang-switch

- **Rôle** : passer d'une langue à l'autre en restant sur la même page
- **Code** : `apps/web/src/composants/LangSwitch/`
- **Pages** : en-tête, menu mobile et pied de page ; démonstration : `/demo/composants/c-lang-switch`
- **Lot** : Fondations, habillage · **Statut** : fait

Composant client. Deux liens FR et EN vers la page courante, paramètres compris, rendus dès le serveur.

| Propriété | Valeurs | Défaut |
| --- | --- | --- |
| `libelle` | nom du groupe, lu par les lecteurs d'écran | obligatoire |
| `sombre` | booléen : sur fond sombre | non |

- **Noms accessibles** : « FR – Français » et « EN – English » : le nom commence par le texte visible (WCAG 2.5.3).
- **États** : langue courante (`aria-current`), survol, focus clavier.
- **Zone tactile** : 44 px pour chaque lien, au-delà du dessin de 32 px. Elle déborde d'environ 12 px de chaque côté :
  l'emploi laisse cette place libre, ou ses voisins la recouvrent.
- **Sans JavaScript** : de simples liens.
- **Lien court supprimé** : les liens gardent l'adresse rendue par le serveur.
