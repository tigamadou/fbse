# c-bracket-display

- **Rôle** : le mode affichage en salle, lisible à dix mètres
- **Code** : `apps/web/src/composants/BracketDisplay/`
- **Pages** : affichage du bracket ; démonstration : `/demo/composants/c-bracket-display` (`/plein` : composant seul)
- **Lot** : `8-bracket-interactif` (mission brackets-matchs) · **Statut** : fait

```ts
BracketDisplay(p: { initial: Bracket; langue: Langue; source: string; qr: ReactNode; lien: string })
```

Composant serveur ; la page fournit le QR et le lien court, le composant écrit « Suivez le bracket sur votre
téléphone ». `lien` vide : le bloc entier disparaît. Une `source` sans `phase` suit la phase en cours.

- **Écrans** : trois colonnes de quatre matchs au plus (une branche entière), ou dix lignes de classement. Seuls ceux qui
  ont un match à jouer, le direct d'abord ; tout fini, la finale ou les classements.
- **En grand** : les matchs en direct (deux à la fois), sinon le prochain, sinon la finale.
- **Relais** : 15 s, arrêté onglet caché ; Espace ou le bouton « Pause » (toujours visible sous 768 px et en tactile ; ailleurs au survol et au focus) ; flèches. Aucune animation.
- **Tailles** : rapportées à 1920 × 1080, texte d'au moins 28 px à cette taille ; sous 768 px, empilé.
- **Titre** : le nom du tournoi est le `h1` de la page.
