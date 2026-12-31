# c-result-feed

- **Rôle** : le fil des tournois terminés, par jour, avec leur podium
- **Code** : `apps/web/src/composants/ResultFeed/`
- **Pages** : `/resultats` ; démonstration : `/demo/composants/c-result-feed`
- **Lot** : Brackets et matchs, résultats · **Statut** : fait

`ResultFeed` est un composant serveur. Aucun titre de page : la page pose le sien. Sans ligne : rien.

| Propriété | Valeurs | Défaut |
| --- | --- | --- |
| `lignes` | `FilResultats['lignes']` (`src/api/resultats.ts`), ordre reçu gardé | obligatoire |
| `langue` | `fr`, `en` | obligatoire |
| `adresse` | adresse de la page d'un tournoi, `undefined` si elle n'est pas ouverte | obligatoire |
| `adresseCamp` | au contrat ; non appelée : aucun lien sur les noms | obligatoire |
| `bords` | `{ avant, apres }` : retire le décompte du premier ou du dernier jour, coupé par la pagination | aucun |

- **Jour** : d'après `tournoi.fin`, lu en UTC ; intitulé collant ; décompte de tournois distincts (masqué sous 768 px).
- **Ligne** : un seul lien, étiré sur toute la ligne ; contour de focus rentré.
- **Informations** (lieu ou « En ligne », inscrits, label, jeu) : montrées à partir de 1024 px, lues partout ; le jeu
  n'est montré que si le tournoi en a plusieurs.
- **Podium** : places 1 à 3, une ligne par place ; noms d'une place partagée joints, quatre au plus puis « + n ».
- **Vainqueur** : la première place non partagée, en gras. Jamais de couleur.
- **Camp masqué** : « Joueur non affiché » en entier, pour chaque camp.
