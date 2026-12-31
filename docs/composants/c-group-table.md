# c-group-table

- **Rôle** : le classement d'une poule ou d'un championnat
- **Code** : `apps/web/src/composants/GroupTable/`
- **Pages** : bracket d'un tournoi ; démonstration : `/demo/composants/c-group-table`
- **Lot** : `7-bracket-composants` (mission brackets-matchs) · **Statut** : fait

```ts
GroupTable(p: { groupe: Bracket['groupes'][number]; format: FormatPhase; langue: Langue;
  adresseCamp: (camp: Camp) => string | undefined })
```

- **Titre** « Poule n » (« Championnat » dans ce format), en `h2`. L'ordre reçu est gardé.
- **Colonnes** : Rang, Participant, J, V, N (championnat, ou dès qu'un nul existe), D, Manches, Pts (championnat).
  Les abréviations sont doublées du mot entier.
- **Marques** : « Q » aux places qualificatives, astérisque au rang tiré au sort, chacune lue et reprise en légende.
- **Liens** : joueurs et teams seuls, quand `adresseCamp` rend une adresse. Il n'est pas appelé pour un camp non affiché.
- **Étroit** : le tableau défile dans son cadre, atteint au clavier.
- **Styles** : ceux de `c-table`, sans le composant, dont les en-têtes sont de simples textes.
- L'ordre de départage (§ 5) n'est pas écrit ici : la page l'écrit une fois (`departage` du dictionnaire).
