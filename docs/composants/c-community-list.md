# c-community-list

- **Rôle** : les communautés d'un jeu : nom et nombre de membres
- **Code** : `apps/web/src/composants/CommunityList/`
- **Pages** : page jeu ; démonstration : `/demo/composants/c-community-list`
- **Lot** : `3-blocs-jeu` (mission jeux) · **Statut** : fait

```ts
CommunityList(p: { communautes: FicheJeu['communautes']; langue: Langue; adresses: (string | undefined)[] }) // composant serveur
```

Ni titre de bloc ni « Voir tout » : ils sont à la page. Liste vide : rien n'est rendu.

- **Ordre** : celui reçu (l'API met les plus grandes d'abord).
- **Liens** : `adresses[i]` va avec `communautes[i]`, déjà localisée ; absente, la ligne n'a pas de lien.
- **Ligne** : 48 px au moins ; un long nom passe à la ligne, le nombre de membres reste entier. **À zéro membre**, le nom seul.
