# c-phase-switch

- **Rôle** : le choix du jeu et de la phase d'un bracket
- **Code** : `apps/web/src/composants/PhaseSwitch/`
- **Pages** : bracket d'un tournoi ; démonstration : `/demo/composants/c-phase-switch`
- **Lot** : `7-bracket-composants` (mission brackets-matchs) · **Statut** : fait

```ts
PhaseSwitch(p: { bracket: Bracket; langue: Langue; adresse: (jeu: string, phase: number) => string })
```

- Une rangée de liens pour les jeux s'il y en a plusieurs, une pour les phases s'il y en a plusieurs ; sinon rien.
- Le choix courant porte `aria-current="true"`. Des phases de même format sont numérotées (« Poules 1 », « Poules 2 »).
- Changer de jeu demande la phase `0`, la phase par défaut de ce jeu.
- Chaque rangée défile seule si elle ne tient pas.
