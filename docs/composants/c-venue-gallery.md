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
- **Sous 768 px** : une seule rangée défilante, focalisable ; l'ouverture la prolonge.
- **À partir de 768 px** : grille, la première photo sur deux rangées ; de une à quatre photos, aucun trou.
- **Images** : la première est prioritaire, les autres différées. Avec JavaScript, les photos repliées ne sont demandées qu'à
  l'ouverture ; sans JavaScript, le navigateur ne diffère aucune image.
- **Langue** : une description servie dans une autre langue que la page porte `lang`.
