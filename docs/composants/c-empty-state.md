# c-empty-state

- **Rôle** : rien à montrer, avec une explication et une sortie
- **Code** : `apps/web/src/composants/EmptyState/`
- **Pages** : listes sans résultat ; démonstration : `/demo/composants/c-empty-state`
- **Lot** : Fondations, listes · **Statut** : fait

`EmptyState({ titre, explication, action?, niveau? })` : textes déjà traduits ; `action` vaut `{ libelle, href }`, où
`href` est l'adresse finale, déjà localisée ; `niveau` du titre : 2 à défaut, 3 sur demande.

L'action est un `c-button` secondaire en lien : elle fonctionne sans JavaScript.
