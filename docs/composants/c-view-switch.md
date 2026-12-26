# c-view-switch

- **Rôle** : bascule Tableau / Cartes d'un annuaire, par liens
- **Code** : `apps/web/src/composants/ViewSwitch/`
- **Pages** : annuaires des joueurs et des teams ; démonstration : `/demo/composants/c-view-switch`
- **Lot** : Base, annuaires · **Statut** : fait

`ViewSwitch({ langue, chemin, parametres, vue, defaut })`, composant serveur. `type Vue = 'tableau' | 'cartes'`,
paramètre d'adresse `vue`.

- La vue par défaut vient en premier et ne s'écrit pas dans l'adresse ; le choix courant porte `aria-current="true"`.
- Les deux liens gardent les autres paramètres et retirent `page`.
- Masquée sous 768 px, y compris des lecteurs d'écran : il n'y a alors qu'une présentation.
