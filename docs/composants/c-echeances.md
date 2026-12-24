# c-echeances

- **Rôle** : lister les échéances à venir d'une ou de plusieurs sélections
- **Code** : `apps/web/src/composants/Echeances/`
- **Pages** : équipes nationales, fiche d'une sélection ; démonstration : `/demo/composants/c-echeances`
- **Lot** : Fédération, équipes nationales · **Statut** : fait

`Echeances({ echeances, langue, avecSelection })` est un composant serveur. `echeances` vient de l'API (`Echeance[]`,
`src/api/selections.ts`) : l'ordre reçu est gardé. Liste vide : rien n'est rendu. Aucun titre : la page pose le sien.

- **Date** : « Févr. 2027 » au mois près, « Dim. 15 nov. 2026 » au jour près (`formaterEcheance`, dans `dates.ts`,
  utilisable seul).
- **Sous-ligne** : le lieu, puis, avec `avecSelection`, les sélections concernées ; absente si les deux sont vides.
- **Disposition** : avec `avecSelection`, la date dans une colonne à gauche ; sans, au-dessus du nom.
- **Langue** : `lang` sur le nom et le lieu non traduits. Le type de l'échéance n'est pas affiché.
