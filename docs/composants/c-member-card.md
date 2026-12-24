# c-member-card

- **Rôle** : un élu de la fédération : portrait, fonction, nom et présentation
- **Code** : `apps/web/src/composants/MemberCard/`
- **Pages** : `/federation/bureau` ; démonstration : `/demo/composants/c-member-card`
- **Lot** : Fédération, bureau · **Statut** : fait

`MemberCard({ membre, langue, niveau? })` : `membre` vient de l'API (`Bureau['membres']`), `langue` est celle de la page,
`niveau` du nom : 3 à défaut, 2 sur demande.

Le portrait, en 4/5, est décoratif : le nom voisin identifie la personne. Sans photo, le fond neutre reste, masqué aux
lecteurs d'écran. Fonction ou présentation vide : absente. Un texte servi dans une autre langue que celle de la page
porte `lang`, jamais le nom. Les filets et les marges entre cartes reviennent à la page.
