# c-venue-gallery

- **Rôle** : les photos d'un lieu : une grande et trois petites, puis « + N photos »
- **Code** : `apps/web/src/composants/VenueGallery/`
- **Pages** : fiche d'un lieu ; démonstration : `/demo/composants/c-venue-gallery`
- **Lot** : `8-lieux-composants` (mission lieux-communautes) · **Statut** : fait

```ts
VenueGallery(p: { photos: PhotoDeLieu[]; langue: Langue }) // composant serveur
```

Élément pleine largeur avec son propre `.l-container` ; sans photo, il ne rend rien.

- **Au-delà de quatre photos** : les autres sont dans un `<details>` « + N photos », qui les montre sur la page, au clavier et
  sans JavaScript.
- **Sous 768 px** : une seule rangée défilante d'un bord à l'autre de l'écran (la page pose le composant hors de tout autre
  conteneur), focalisable ; l'ouverture la prolonge. L'anneau de focus est dessiné au-dessus des photos, doublé d'un liseré clair pour se voir
  sur une photo sombre.
- **À partir de 768 px** : grille, la première photo sur deux rangées ; de une à quatre photos, aucun trou.
- **Images** : la première est prioritaire, les autres différées. Avec JavaScript, les photos repliées ne sont demandées qu'à
  l'ouverture ; sans JavaScript, le navigateur ne diffère aucune image.
- **`sizes`** : la place de chaque photo dans la grille, selon leur nombre et leur rang ; la quatrième compte sur deux colonnes
  dès quatre photos, parce qu'elle les prend quand « + N photos » est ouvert.
- **Langue** : une description servie dans une autre langue que la page porte `lang`.
