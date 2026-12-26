# c-share-card

- **Rôle** : le QR d'un lien court, ce lien en clair et l'accès au plein écran
- **Code** : `apps/web/src/composants/ShareCard/`
- **Pages** : profil joueur, page team (lot d'ouverture) ; démonstration : `/demo/composants/c-share-card`
- **Lot** : `4-fiches` (mission joueurs-teams) · **Statut** : fait

```ts
ShareCard(p: { lien: LienCourt; langue: Langue }) // composant serveur
```

Ni titre, ni conteneur, ni marge extérieure : la page les pose. Aucun script : tout marche sans JavaScript.

- **QR** : 200 px, puis 240 px à partir de 768 px.
- **Plein écran** : lien vers `/qr/{préfixe}/{code}`, localisé.
- La démonstration emploie un lien **fictif** : son plein écran répond 404.
