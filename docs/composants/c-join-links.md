# c-join-links

- **Rôle** : les liens pour rejoindre une communauté, leur date de contrôle, le partage et le signalement
- **Code** : `apps/web/src/composants/JoinLinks/`
- **Pages** : fiche d'une communauté (lot des pages) ; démonstrations : `/demo/composants/c-join-links` et
  `c-community-header`
- **Lot** : `9-communautes-composants` (mission lieux-communautes) · **Statut** : fait

```ts
JoinLinks(p: { communaute: FicheCommunaute; langue: Langue; partage: ReactNode; signaler?: string })
```

Composant serveur, sans titre : la page le compose avec son `h2` (texte `blocs.rejoindre`).

- **Un lien par plateforme**, dans l'ordre reçu, le premier en sombre ; par le lien court `/k/<code>/<service>`, jamais
  l'adresse du groupe ; nouvel onglet, annoncé par une mention `u-sr-only` à la fin du nom, `nofollow`. La précision porte `lang` quand elle n'est pas dans la langue de la page.
- **Date** : la plus ancienne des dates de contrôle, au jour près.
- **Actions** : `partage` (le `SharePanel` posé par la page), puis « Signaler un lien » à l'adresse `signaler`, déjà
  localisée ; en deux colonnes à partir de 768 px.
- **Sans lien publié** : `partage` seul ; sans lui non plus, rien.
