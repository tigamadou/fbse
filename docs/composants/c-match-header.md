# c-match-header

- **Rôle** : le face-à-face d'un match : tour, statut, les deux camps, le score et les informations
- **Code** : `apps/web/src/composants/MatchHeader/`
- **Pages** : fiche match ; démonstration : `/demo/composants/c-match-header`
- **Lot** : Brackets et matchs, 9 · **Statut** : fait

`MatchHeader` est un composant serveur, sans titre : la page pose ses propres titres.

| Propriété | Valeurs | Défaut |
| --- | --- | --- |
| `match` | `FicheMatch` | obligatoire |
| `tour` | nom du tour, déjà traduit (`nomTour`) | obligatoire |
| `langue` | `fr`, `en` | obligatoire |
| `adresseCamp` | adresse localisée d'un joueur ou d'une team, ou `undefined` | obligatoire |

- **Vainqueur** : lu dans `match.vainqueur` seulement : nom et chiffre en gras, « Vainqueur » écrit, filet autour de
  l'avatar ; jamais par la couleur.
- **Sans score** (forfait, à venir, annulé, exempté) : « – », lu « contre ». Sous le score : « Match nul »,
  « Double forfait » ou « Match annulé ».
- **Camp non affiché** : la seule mention, sans image, lien, team ni département ; `adresseCamp` n'est jamais appelé
  avec lui. Ni nom civil, ni tête de série, ni arbitre.
- **Mobile** : trois colonnes, camps centrés ; dès `md`, camps en ligne, avatars vers le score, informations en colonnes.
