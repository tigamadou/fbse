# c-tournament-header

- **Rôle** : l'en-tête de la page d'un tournoi
- **Code** : `apps/web/src/composants/TournamentHeader/`
- **Pages** : page d'un tournoi ; démonstration : `/demo/composants/c-tournament-header`
- **Lot** : `9-tournoi-composants` (mission tournois) · **Statut** : fait

```ts
TournamentHeader(p: { tournoi: FicheTournoi; langue: Langue; partage: ReactNode; agenda?: string;
  adresseLieu?: string; adresseOrganisateur?: string }) // composant serveur
```

Pleine largeur, avec son propre conteneur : la page ne l'enferme pas dans `.l-container`. Il porte le seul `h1`.

- **Repères** : statut, label (officiel, homologué, communautaire), catégorie si autre que « open ».
- **Faits** : jeu(x), date, lieu, organisateur, inscrits. L'heure est celle du Bénin, « 10 h 00 » dans les deux langues,
  suivie de « Benin time » en anglais. Places et jauge par jeu ; à plusieurs jeux, le total s'écrit seul.
- **Organisateur** : `null` s'écrit « FBSE » ; nom vide (communauté non publiée) : pas de ligne.
- **Liens** : le lieu (s'il a sa fiche) et la communauté, seulement avec une adresse.
- **Actions** : le bouton `partage` de la page, puis « Ajouter à mon agenda » (`agenda`), absent d'un tournoi terminé ou
  annulé. Aucun bouton d'inscription.
- **Ouverture** des inscriptions : tant que le tournoi est à venir.
- **Mise en page** : sous 768 px, une ligne par fait ; dès 768 px, trois colonnes ; dès 1024 px, actions à droite.
- **Langue** : nom, annulation, lieu et organisateur portent `lang` s'ils sont servis dans une autre langue que la page.
