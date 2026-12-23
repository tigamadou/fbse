# c-dialog

- **Rôle** : dialogue modal : fenêtre centrée à partir de 768 px, feuille en bas de l'écran en dessous
- **Code** : `apps/web/src/composants/Dialog/`
- **Pages** : panneau Partager et confirmations ; démonstration : `/demo/composants/c-dialog`
- **Lot** : Fondations, `6-interactions` · **Statut** : fait

```ts
Dialog(p: { ouvert: boolean; onFermer: () => void; titre: string; sousTitre?: ReactNode;
  libelleFermer: string; children: ReactNode })
```

**Le parent porte l'état** : il fournit le déclencheur, passe `ouvert`, et remet `ouvert` à faux quand `onFermer` est
appelé (une fois par fermeture : bouton, Échap ou clic hors du cadre). Une fermeture décidée par le parent n'appelle pas
`onFermer`. Aucun texte n'est écrit dans le composant : `libelleFermer` vient du dictionnaire.

- **Clavier** : `<dialog>` natif ouvert par `showModal` : focus retenu, Échap, focus rendu au déclencheur. Le bouton
  Fermer reçoit le focus à l'ouverture.
- **Contenu haut** : il défile dans le cadre ; l'en-tête reste visible et la page derrière ne bouge pas.
- **Mouvement réduit** : aucune animation d'entrée.
- **Tests sous jsdom** : `installerSubstitutDialog` (`substitut.ts`) fournit `showModal` et `close` ; focus, Échap et
  inertie se testent au navigateur.
