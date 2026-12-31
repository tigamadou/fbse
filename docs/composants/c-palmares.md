# c-palmares

- **Rôle** : lister les résultats d'une ou de plusieurs sélections
- **Code** : `apps/web/src/composants/Palmares/`
- **Pages** : équipes nationales, fiche d'une sélection ; démonstration : `/demo/composants/c-palmares`
- **Lot** : Fédération, équipes nationales · **Statut** : fait

`Palmares({ resultats, langue, avecSelection })` est un composant serveur. `resultats` vient de l'API
(`Resultat[]`, `src/api/selections.ts`) : l’ordre reçu est gardé. Liste vide : rien n'est rendu. Aucun titre : la page
pose le sien.

- **Rang** : pastille au liseré or, argent ou bronze pour les trois premiers, avec le chiffre ; au-delà, « 5e » sans
  liseré. Jamais d'aplat ; la place est lue en toutes lettres par les lecteurs d'écran.
- **Place partagée** : avec `a` plus grand que `rang`, la pastille devient une pilule « 3e–4e » au liseré du métal de
  `rang`, la place est lue « 3e à 4e place, partagée » et la première colonne de la liste s’élargit.
- **`href`** (facultatif) : la compétition est un lien, 44 px de haut.
- **Sans `avecSelection`** : `jeu` et `categorie` sont facultatifs (type `ResultatAffiche`).
- **`avecSelection`** : sous la compétition, le joueur, sinon la sélection ; la date dans une colonne à droite.
- **Sans** : « joueur · date » sous la compétition, la date seule sans joueur.
- **Langue** : `lang` sur une compétition non traduite.
