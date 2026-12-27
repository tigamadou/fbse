# c-community-card

- **Rôle** : carte d'une communauté
- **Code** : `apps/web/src/composants/CommunityCard/`
- **Pages** : accueil ; démonstration : `/demo/composants/c-community-card`
- **Lot** : Accueil et actualités, cartes · **Statut** : fait

`CommunityCard` est un composant serveur : `CommunityCard({ communaute, langue, href? })`. `communaute` est une entrée
de `Accueil['communautes']`, `href` est reçu déjà localisé.

- **Contenu** : couverture et pastille du sigle, nom (`h3`), « jeux · ville », nombre de membres accordé selon la langue,
  liste des plateformes (absente si vide). **Zéro membre** déclaré n'est pas affiché ; sans plateforme non plus, la carte n'a pas de pied.
- **Jeux** : un ou deux sont nommés, joints par « · » ; à partir de trois, « Multi-jeux ». **Sans ville** : « Nationale ».
- **Sigle** : six lettres au plus, sur une ligne. La pastille est ronde ; des lettres très larges l'allongent.
- **Couverture** décorative et différée ; sans image, un aplat anthracite. La pastille est décorative : le nom porte
  l'information.
- **Un seul lien**, sur le nom, étendu à toute la carte. **Sans `href`** : aucun lien, aucun survol, aucun arrêt clavier.
- **États** : repos, survol (la couverture s'agrandit, pas en mouvement réduit), focus clavier (anneau autour de la
  carte).
- **Texte long** : passe à la ligne, mot sans espace compris.

La rangée mobile (cartes de 260 px, `$rail-card-community`, avec `scroll-snap`) est posée par la page. Elle doit porter
`tabindex="0"` et un nom : des cartes sans lien n'offrent aucun arrêt clavier.
