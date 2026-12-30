# c-calendar-day

- **Rôle** : les tournois du jour choisi, à côté de la grille
- **Code** : `apps/web/src/composants/CalendarDay/`
- **Pages** : calendrier ; démonstration : `/demo/composants/c-calendar-day`
- **Lot** : `8-calendrier-composants` (mission tournois) · **Statut** : fait

```ts
CalendarDay(p: { langue: Langue; jour: string; tournois: TournoiCalendrier[]; adresse: Adresse }) // composant serveur
```

Il porte son `h2` (le jour) et le nombre de tournois. La page lui donne sa colonne (`$calendar-day-width`).

- **À partir de 1024 px** seulement ; en dessous, `c-agenda` le remplace.
- **Carte** : code du premier jeu (« + n » au-delà ; noms complets dits au lecteur d'écran), statut, nom, lieu · format,
  période si le tournoi dure plusieurs jours. Toute la carte est cliquable ; sans adresse, aucun lien.
- **Jour sans tournoi** : une phrase et « Organiser un tournoi » (`/contact?objet=tournoi`), sans lien si le contact est fermé.
- Les noms et les lieux servis dans une autre langue que la page portent `lang`.
