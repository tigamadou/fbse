# c-bracket-canvas

- **Rôle** : le tableau d'une phase à élimination, à déplacer et zoomer, avec le détail d'un match
- **Code** : `apps/web/src/composants/BracketCanvas/`
- **Pages** : bracket d'un tournoi, à partir de 1024 px ; démonstration : `/demo/composants/c-bracket-canvas`
- **Lot** : `8-bracket-interactif` (mission brackets-matchs) · **Statut** : fait

```ts
BracketCanvas(p: { initial: Bracket | null; langue: Langue; source: string; base: string })
useRafraichi<T>(initial: T, source: string, actif: boolean): { donnees: T; retard: boolean }
```

La page le monte par `next/dynamic` (`ssr: false`) : il ne teste pas la largeur et ne lit aucune première donnée.
`base` est l'adresse du tournoi, déjà localisée.

- **Barre** : zoom, « Ajuster », « Plein écran » (absent sans l'API du navigateur), « Mode affichage ».
- **Souris et doigt** : glisser, molette (en butée la page défile), pincement, mini-carte.
- **Clavier** : un seul arrêt de tabulation dans le tableau ; flèches, Origine, Fin ; Entrée, Espace ouvrent le détail ;
  `+`, `-`, `0` ; Échap ferme le panneau et rend le focus.
- **Byes** : grisés, ni bouton ni étape au clavier.
- **Panneau** : non modal, 360 px ; les profils ne sont liés que si leurs pages sont ouvertes (`adresseDisponible`).
- **Mise à jour** : toutes les 30 s par ETag ; 60 puis 120 s après un échec ; arrêt onglet caché ou tournoi fini ;
  404 ou 410 rechargent la page. `useRafraichi` s'emploie seul : il n'importe rien du tableau.
- **Camp non affiché** : « Joueur non affiché » seul, sans tête de série, image ni lien ; rien n'est copié dans un état.
