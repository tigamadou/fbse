# c-method-block

- **Rôle** : dire comment une sélection est composée
- **Code** : `apps/web/src/composants/MethodBlock/`
- **Pages** : fiche d'une sélection ; démonstration : `/demo/composants/c-method-block`
- **Lot** : L4 · **Statut** : fait

`MethodBlock({ methode, langue, niveau })` est un composant serveur. `methode` vient de l'API (`Selection['methode']`,
`src/api/selections.ts`) : sans méthode, la page ne le rend pas.

- **Contenu** : titre « Méthode de sélection », accroche, étapes numérotées dans l'ordre reçu.
- **`niveau`** : niveau du titre (2 par défaut, ou 3) ; les étapes prennent le suivant.
- **Mise en page** : en colonne ; sous 768 px, le nom d'une étape et son texte se suivent ; à partir de 1280 px, le
  titre à gauche et les étapes sur une ligne.
- **Langue** : `lang` sur l'accroche et la liste quand le texte n'est pas traduit. La mention « Available in French only »
  est posée par la page, pas par le composant.
