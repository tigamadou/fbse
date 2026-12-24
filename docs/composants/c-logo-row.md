# c-logo-row

- **Rôle** : rangée de logos d'associations ou de partenaires
- **Code** : `apps/web/src/composants/LogoRow/`
- **Pages** : accueil ; démonstration : `/demo/composants/c-logo-row`
- **Lot** : Accueil et actualités, cartes · **Statut** : fait

`LogoRow` est un composant serveur : `LogoRow({ logos, libelle? })`, avec `logos: { nom, repli, image, href? }[]`.

- **`libelle`** : nom de la liste (`aria-label`), à donner sur les pages : sans lui, l'arrêt clavier de la rangée
  n'a pas de nom.
- **Avec image** : le logo entier, dans sa case ; `nom` en est la description.
- **Sans image** : `repli` (sigle ou nom) ; le nom complet est lu s'il diffère.
- **Nom long** sans logo : la case grandit, et la rangée avec elle ; une image garde sa hauteur.
- **Mot long** : la case s'élargit pour le garder entier, jusqu'à 220 px (`$logo-tile-width-max`) ; au-delà seulement, le mot se coupe.
- **`href`** : la case est un lien, avec bordure foncée au survol et au focus ; sans lui, aucun lien. Liste vide : rien.
- **Mobile** : la rangée défile au doigt et au clavier (`tabindex="0"`), jusqu'aux bords de l'écran. **Dès 768 px** :
  les cases passent à la ligne.

À placer directement dans un `.l-container` : le débord mobile compense sa marge.
