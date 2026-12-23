# c-site-header

- **Rôle** : en-tête du site : sigle, navigation, recherche, langue et compte
- **Code** : `apps/web/src/composants/SiteHeader/`
- **Pages** : toutes celles du groupe `(site)` ; démonstration : `/demo/composants/c-site-header`
- **Lot** : Fondations, habillage · **Statut** : fait

Composant serveur. Il lit le registre `config/navigation.ts` : une page non disponible n'a aucun lien.

| Propriété | Valeurs | Défaut |
| --- | --- | --- |
| `langue` | `fr`, `en` | obligatoire |
| `pages` | registre des pages ; `toutesDisponibles(PAGES)` en démonstration | `PAGES` |

- **À partir de 1280 px** : 72 px de haut, sept liens, recherche, FR / EN, Connexion, Créer un compte.
- **En dessous** : 56 px de haut, sigle, recherche et bouton de menu.
- **Rubrique courante** : encre principale, trait de 2 px, `aria-current`.
- **Non collant.**
