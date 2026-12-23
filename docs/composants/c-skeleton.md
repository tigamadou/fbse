# c-skeleton

- **Rôle** : blocs de la forme du contenu pendant son chargement
- **Code** : `apps/web/src/composants/Skeleton/`
- **Pages** : listes et fiches ; démonstration : `/demo/composants/c-skeleton`
- **Lot** : Fondations, listes · **Statut** : fait

`Skeleton({ forme, nombre?, libelle })` : `forme` vaut `ligne`, `avatar`, `carte` ou `ligne-tableau` ; `nombre` 1 à
défaut. `libelle` (« Chargement… », clé `listes.squelette.chargement`) arrive en propriété : le composant sert aussi
dans un composant client.

- `aria-busy`, libellé caché lu une seule fois, blocs `aria-hidden`.
- Pulsation de 1,4 s, déclarée seulement si le mouvement réduit n'est pas demandé. Jamais de roue.
