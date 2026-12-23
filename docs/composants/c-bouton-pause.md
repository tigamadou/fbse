# c-bouton-pause

- **Rôle** : arrête et relance un défilement automatique (WCAG 2.2.2)
- **Code** : `apps/web/src/defilement/`
- **Pages** : accueil (carrousel, jeux) ; démonstration : `/demo/composants/c-bouton-pause`
- **Lot** : Accueil et actualités, socle web · **Statut** : fait

`BoutonPause({ enPause, onBascule, libelles })`, composant client ; `libelles` vaut `{ pause, reprendre }` (dictionnaire
`defilement`). Son nom accessible dit l'action possible : pas d'`aria-pressed`. Couleurs héritées, lisible sur fond
sombre. Absent sans JavaScript, masqué en mouvement réduit. **Avec une seule image, le parent ne rend pas le bouton.**

## `useDefilement({ nombre, duree })`

`duree` en millisecondes. Rend `courant`, `aller(n)`, `suivant()`, `precedent()`, `enPause`, `basculerPause()`,
`parVisiteur`, `automatique`, `anime` et `zone`, à poser sur l'élément qui contient les images et leurs commandes.

| Valeur | Sens |
| --- | --- |
| `enPause` | pause demandée par le bouton, et elle seule : son libellé ne bouge pas au survol |
| `automatique` | le défilement est possible : plus d'une image, page hydratée, mouvement non réduit |
| `anime` | il court : `automatique`, sans pause, survol, focus ni onglet caché |
| `parVisiteur` | le dernier changement vient de `aller`, `suivant` ou `precedent` : à annoncer, pas l'avance seule |

- Seule la souris compte comme survol, et seul un focus visible suspend : toucher « Reprendre » relance bien.
- La durée entière repart à chaque changement d'image et à chaque reprise.
- `aller`, `suivant` et `precedent` bouclent. Moins de deux images : rien ne défile.

Tests : `installerSubstitutMatchMedia(reduit?)` (`src/defilement/substitut.ts`) remplace `matchMedia`, absent de jsdom.
