# c-photo

- **Rôle** : image servie par l'API, à la bonne taille et sans saut de mise en page
- **Code** : `apps/web/src/composants/Photo/`
- **Pages** : accueil, actualités, article ; démonstration : `/demo/composants/c-photo`
- **Lot** : Accueil et actualités, socle web · **Statut** : fait

`Photo` est un composant serveur : `Photo({ image, description?, sizes, prioritaire? })`. `image` est une `ImageServie`
(`src/api/images.ts`).

- **Place réservée** : `width` et `height` de l'image ; la photo prend la largeur de son parent.
- **Déclinaisons** : `srcset` dans l'ordre reçu, avec `sizes`. Sans déclinaison, ni l'un ni l'autre.
- **Chargement** : différé ; `prioritaire` (image visible à l'ouverture) charge tout de suite, en priorité haute.
  Différée ne veut pas dire jamais chargée : une image cachée mais dans l'écran est téléchargée.
- **Description** : absente, l'image est décorative (`alt=""`).
- **À l'approche** : `PhotoALApproche({ image, description?, sizes })`. `loading="lazy"` prend de l'avance sur le
  défilement ; elle ne rend la photo qu'à son entrée dans l'écran, puis la garde. Elle s'appuie sur le composant client
  `ALApproche({ children })`, qui accepte toute balise `img` (la carte de tournoi y passe la sienne). Sans JavaScript, un
  `noscript` rendu par le serveur la montre, et le navigateur la charge selon ses propres règles ; sans
  `IntersectionObserver`, elle est rendue aussitôt. La case parente réserve sa taille (dimensions ou `aspect-ratio`) :
  en attendant, seul son fond est affiché.
  **Limite** : le `noscript` ne couvre que JavaScript désactivé. S'il est activé mais n'est pas reçu, tarde ou échoue, et
  à l'impression, les photos non approchées restent des cases vides ; titres, liens et statuts restent lisibles.
- **Cadrage** : pas de `className`. Le parent cadre par `.c-x__media .c-photo` (`object-fit: cover` est posé).

Démonstrations sans API : `imageDemo(1 à 5)` (`demo/composants/c-photo/images.ts`), images de `public/demo/`.
