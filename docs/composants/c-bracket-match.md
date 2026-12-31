# c-bracket-match

- **Rôle** : la carte d'un match du bracket
- **Code** : `apps/web/src/composants/BracketMatch/`
- **Pages** : bracket d'un tournoi ; démonstration : `/demo/composants/c-bracket-match`
- **Lot** : `7-bracket-composants` (mission brackets-matchs) · **Statut** : fait

```ts
BracketMatch(p: { match: MatchServi; langue: Langue; adresse?: string; dense?: boolean })
```

Ni `async` ni réservé au serveur : importable par un composant client. La largeur est celle du parent.

- **Lu** : la phrase du match (`phraseMatch`), puis l'heure et le poste s'il reste à jouer, puis « Score corrigé ». Tout le
  reste est caché aux lecteurs d'écran.
- **Vu** : `M9 · 15 h 00 · Poste 10`, puis un camp par ligne : tête de série, nom (coupé sur une ligne), score.
  « forfait » remplace le score du camp fautif.
- **Vainqueur** : d'après `match.vainqueur`, par la graisse ; jamais par la couleur ni d'après le score.
- **En direct** : cadre rouge et « En direct » écrit. Le rouge ne sert qu'à cela.
- **Exempté** : ni lien ni score.
- **Non affiché** : « Joueur non affiché », sans tête de série ni rien d'autre. La mention n'est jamais abrégée : elle passe à la
  ligne, en plus petit, sans agrandir la carte.
- **Fabriques** (`c-bracket-match/donnees.ts`) : `joueur`, `match`, `bracket`, `tableauDouble(participants)`.
