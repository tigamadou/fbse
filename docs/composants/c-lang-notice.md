# c-lang-notice

- **Rôle** : annoncer qu'un contenu saisi n'existe pas dans la langue de la page
- **Code** : `apps/web/src/composants/LangNotice/`
- **Pages** : fiches d’un lieu, d’une communauté et d’une association, entre autres ; démonstration : `/demo/composants/c-lang-notice`
- **Lot** : Fondations, habillage · **Statut** : fait

Composant serveur.

| Propriété | Valeurs |
| --- | --- |
| `langue` | langue de la page |
| `langueServie` | langue réellement servie par l'API |
| `children` | le contenu entier ; facultatif |

- Langues différentes : mention, puis contenu sous `lang` de la langue servie. Sinon, le contenu seul.
- Sans contenu : la mention seule, sans bloc vide ; dans la bonne langue, rien.
- La bascule se fait par contenu entier, jamais champ par champ.
