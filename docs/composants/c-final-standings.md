# c-final-standings

- **Rôle** : le classement final d'une épreuve, places partagées et camps masqués compris
- **Code** : `apps/web/src/composants/FinalStandings/`
- **Pages** : résultats d'un tournoi ; démonstration : `/demo/composants/c-final-standings`
- **Lot** : Brackets et matchs, résultats · **Statut** : fait

`FinalStandings({ places, langue, adresseCamp })` est un composant serveur. `places` : les `PlaceFinale[]` de l'API
(`src/api/resultats.ts`), dans l'ordre reçu. Aucun titre : la page pose le sien. Sans place affichable : rien. Les
camps exemptés ou en attente sont ignorés.

- **Place** : « 3e » ou « 3e–4e », lue en toutes lettres ; pastille au liseré métal pour les trois premières.
- **Vainqueur** : la première place non partagée, en gras. Jamais de couleur.
- **Sans vainqueur** (première place partagée) : une phrase l'écrit avant la liste.
- **Nom** : lien si `adresseCamp` rend une adresse ; dessous (à côté dès 768 px), la team d'un joueur et le
  département. Jamais le nom civil.
- **Camp masqué** : « Joueur non affiché » en entier, ni lien ni détail ; `adresseCamp` n'est pas appelée.
