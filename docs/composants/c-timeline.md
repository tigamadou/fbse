# c-timeline

- **Rôle** : la frise des dates clés, au mois près
- **Code** : `apps/web/src/composants/Timeline/`
- **Pages** : présentation de la fédération ; démonstration : `/demo/composants/c-timeline`
- **Lot** : Fédération, présentation · **Statut** : fait

`Timeline` est un composant serveur : `Timeline({ dates, langue })`, avec `dates: { mois, titre, texte, langue }[]`
(`mois` au format `AAAA-MM`). Il ne rend rien sans date.

- **Ordre** : celui reçu ; l'API trie. La dernière étape porte la pastille pleine et n'a pas de trait sous elle.
- **Disposition** : sous 768 px, la date au-dessus du titre ; au-delà, date, pastille et texte en colonnes.
- **Langue** : un titre et un texte non traduits portent leur `lang` ; la date suit la langue de la page. La mention
  « Available in French only » est à la page.
- **Titres** : des `<h3>` ; la page donne le `<h2>` de la section.
