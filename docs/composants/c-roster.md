# c-roster

- **Rôle** : l'effectif actuel d'une team
- **Code** : `apps/web/src/composants/Roster/`
- **Pages** : page team (lot d'ouverture) ; démonstration : `/demo/composants/c-roster`
- **Lot** : `4-fiches` (mission joueurs-teams) · **Statut** : fait

```ts
Roster(p: { team: FicheTeam; langue: Langue; adresse: Adresse }) // composant serveur
```

Ni titre, ni conteneur, ni marge extérieure : la page les pose.

- **Nombre** : « 8 membres, dont 2 non affichés », « 3 membres, tous non affichés », « 1 membre, non affiché ». Les
  personnes non affichées ne sont que comptées : ni rôle, ni jeu, ni date.
- **Cartes** : une par personne, dans l'ordre reçu : photo ou initiales (décoratives), pseudo, nom en gris dessous
  quand il est publié (hors du lien, rien sans lui), une ligne par rôle,
  « Depuis » au mois près. Un jeu seul désigne un joueur.
- **Mise en page** : une colonne, puis deux (≥ 768 px) et quatre (≥ 1024 px).
- **Liens** : toute la carte mène au profil ; `adresse(slug)` à `undefined` : aucun lien.
- `membres: 0` : rien ; aucun membre affichable : la phrase seule, sans liste.
