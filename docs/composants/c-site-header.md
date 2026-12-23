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
- **Zone tactile** : 44 × 44 px pour chaque lien ; FR / EN est écarté de ses voisins pour ne pas les recouvrir.
- **Non collant.**

## Menu (sous 1280 px)

Panneau plein écran sous l'en-tête (`MenuMobile.tsx`), ouvert par l'API Popover du navigateur.

- Liens en lignes de 56 px, puis Connexion et Créer un compte, puis FR / EN.
- Ouvert : page derrière inerte et sans défilement, focus bouclé dans l'en-tête.
- Se ferme par le bouton, Échap, un clic hors du panneau, un lien suivi ou le passage à 1280 px (focus au sigle).
- **Sans JavaScript** : le menu s'ouvre et ses liens fonctionnent. Sans API Popover : panneau affiché sous la barre.
