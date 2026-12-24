# c-accordion

- **Rôle** : questions et réponses dépliables, une seule ouverte à la fois
- **Code** : `apps/web/src/composants/Accordion/`
- **Pages** : contact ; démonstration : `/demo/composants/c-accordion`
- **Lot** : Fédération, contact · **Statut** : fait

```tsx
<Accordion nom="questions" elements={[{ question, reponse, lang: 'fr' }]} />
```

Composant serveur, sans script : un `<details name={nom}>` par élément, que le navigateur ouvre et ferme lui-même, au
clavier comme à la souris. La première question est ouverte.

- **Sans élément** : ne rend rien.
- **`nom`** : partagé par les éléments d'un même accordéon ; deux accordéons d'une page en ont chacun un.
- **`lang`** : posé sur l'élément dont le texte n'est pas dans la langue de la page.
- **Réponse** : texte simple ; les retours à la ligne sont gardés.
