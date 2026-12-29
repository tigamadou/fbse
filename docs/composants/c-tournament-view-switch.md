# c-tournament-view-switch

- **Rôle** : bascule entre l'annuaire des tournois et le calendrier, par liens
- **Code** : `apps/web/src/composants/TournamentViewSwitch/`
- **Pages** : annuaire des tournois, calendrier ; démonstration : `/demo/composants/c-tournament-view-switch`
- **Lot** : Tournois, ouverture · **Statut** : fait

`TournamentViewSwitch({ langue, vue, parametres })`, composant serveur. `vue` : `'liste'` ou `'calendrier'`, celle qui
est affichée ; elle porte `aria-current="true"`.

- Deux liens : « Liste » vers `/tournois`, « Calendrier » vers `/calendrier`. Sur le calendrier, le second se lit
  « Mois ».
- Seuls `departement` et `jeu` passent d'une vue à l'autre ; `jeu` seulement s'il y en a un seul, le calendrier n'en
  appliquant qu'un. La page donne les filtres que l'API a appliqués, pas ceux de l'adresse.
- Rien si l'une des deux pages est fermée au registre.
- Montrée à toutes les largeurs : en mobile, elle tient lieu du bouton « Agenda » de la maquette.
- Dans l'annuaire, elle se place dans la propriété `vues` de `c-directory-filters`, à droite de la ligne « Trier par ».
