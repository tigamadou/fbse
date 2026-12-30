# c-agenda

- **Rôle** : le mois jour par jour, en petit écran
- **Code** : `apps/web/src/composants/Agenda/`
- **Pages** : calendrier ; démonstration : `/demo/composants/c-agenda`
- **Lot** : `8-calendrier-composants` (mission tournois) · **Statut** : fait

```ts
Agenda(p: { langue: Langue; calendrier: Calendrier; depuis: string; adresse: Adresse }) // composant serveur
```

La page le pose à côté de la grille : la feuille en montre un seul (`display: none`, qui retire aussi l'autre de l'arbre
d'accessibilité).

- **Sous 1024 px** seulement.
- **Jours** : ceux du mois affiché, à partir de `depuis` (compris), avec au moins un tournoi. Aucun : il ne rend rien ;
  l'état vide est à la page.
- **Intitulé** : un `h2` collant à `top: 0` (l'en-tête du site ne l'est pas), date et nombre. Aucun ancêtre ne doit porter
  d'`overflow`.
- **Ligne** : code du jeu, nom, lieu et statut, période si le tournoi dure plusieurs jours ; entièrement cliquable.
