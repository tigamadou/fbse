# c-tournament-rules

- **Rôle** : le règlement d'un tournoi
- **Code** : `apps/web/src/composants/TournamentRules/`
- **Pages** : page d'un tournoi ; démonstration : `/demo/composants/c-tournament-rules`
- **Lot** : `9-tournoi-composants` (mission tournois) · **Statut** : fait

```ts
TournamentRules(p: { reglement: FicheTournoi['reglement']; langue: Langue; lang?: Langue }) // composant serveur
aUnReglement(reglement: FicheTournoi['reglement']): boolean // faux : la page n'écrit pas le titre du bloc
```

Sans titre de bloc ni conteneur. Sans point ni document, il ne rend rien.

- **Points** : numérotés « 01 », dans l'ordre reçu.
- **Document** : lien de téléchargement, « Règlement complet · PDF 240 Ko », avec la langue du fichier si elle diffère de
  la page. Pleine largeur sous 768 px.
- **Langue** : `lang` porte sur les points seuls.
