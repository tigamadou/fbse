# c-tabs

- **Rôle** : onglets, en liens (une adresse par onglet) ou à panneaux (un seul panneau montré)
- **Code** : `apps/web/src/composants/Tabs/`
- **Pages** : tournoi et autres fiches à sections ; démonstration : `/demo/composants/c-tabs`
- **Lot** : Fondations, `6-interactions` · **Statut** : fait

**Quel composant ?** `Tabs` quand chaque onglet est une page ou une vue qu'on veut partager (il a son adresse).
`TabsPanneaux` quand les contenus sont courts, chargés avec la page et sans adresse propre.

## `Tabs` (composant serveur)

| Propriété | Rôle |
| --- | --- |
| `libelle` | nom de la navigation, pour les lecteurs d'écran |
| `onglets` | `{ cle, libelle, adresse, compteur? }` ; `compteur` déjà formaté (`formaterNombre`) |
| `courant` | clé de l'onglet de la page affichée (`aria-current="page"`) |

## `TabsPanneaux` (composant client)

| Propriété | Rôle | Défaut |
| --- | --- | --- |
| `libelle` | nom de la barre | |
| `onglets` | `{ cle, libelle, compteur?, contenu }` | |
| `initial` | clé du panneau montré d'abord | le premier |
| `niveau` | niveau des titres rendus sans JavaScript, `2` ou `3` | `2` |

- **Clavier** : `←` et `→` (avec boucle), `Début`, `Fin` sélectionnent et donnent le focus ; `Tab` mène au panneau. Avec `Alt`, `Ctrl` ou `Meta`, la touche
  reste au navigateur.
- **Sans JavaScript** : liens d'ancre, puis tous les panneaux à la suite, chacun avec son titre.
- **Petit écran** : la barre défile sans faire défiler la page ; le compteur est masqué, mais reste lu.
