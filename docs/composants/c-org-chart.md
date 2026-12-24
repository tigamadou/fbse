# c-org-chart

- **Rôle** : organigramme de la fédération : assemblée générale, bureau, commissions et ligues
- **Code** : `apps/web/src/composants/OrgChart/`
- **Pages** : `/federation/bureau` ; démonstration : `/demo/composants/c-org-chart`
- **Lot** : Fédération, bureau · **Statut** : fait

`OrgChart({ membres, mandat, commissions, departements, langue })` : `membres` est le nombre d'élus, `departements` le
nombre de départements dotés d'une ligue ; `mandat` et `commissions` viennent de l'API.

Liste imbriquée, sans titre `h*` ; les traits sont des pseudo-éléments, absents de l'arbre d'accessibilité. N'apparaît
que ce qui existe : sans élu, les branches passent sous l'assemblée. Branches sur deux colonnes sous 1024 px, sur une
rangée au-delà ; plus de quatre branches : grille de quatre colonnes, sans barre.
