# c-gamertags

- **Rôle** : les identifiants d'un joueur sur ses plateformes
- **Code** : `apps/web/src/composants/Gamertags/`
- **Pages** : profil joueur (lot d'ouverture) ; démonstration : `/demo/composants/c-gamertags`
- **Lot** : `4-fiches` (mission joueurs-teams) · **Statut** : fait

```ts
Gamertags(p: { gamertags: FicheJoueur['gamertags']; langue: Langue }) // composant serveur
```

Ni titre, ni conteneur, ni marge extérieure : la page les pose.

- **Contenu** : plateforme et identifiant, textes libres, dans l'ordre reçu. Jamais de lien, jamais traduit.
- **Textes longs** : la ligne passe à la suite et se coupe si besoin.
- Liste vide : rien.
