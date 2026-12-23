# c-button

- **Rôle** : bouton d'action, ou lien présenté comme un bouton
- **Code** : `apps/web/src/composants/Button/`
- **Pages** : toutes ; démonstration : `/demo/composants/c-button`
- **Lot** : Fondations, socle · **Statut** : fait

`Button` rend un `<a>` simple (jamais `next/link`) quand `href` est donné, un `<button type="button">` sinon. Les
attributs natifs sont transmis (`type`, `name`, `onClick`, `download`, `disabled`, `aria-*`, `className`).

| Propriété | Valeurs | Défaut |
| --- | --- | --- |
| `variante` | `principal`, `secondaire`, `tertiaire` | `principal` |
| `taille` | `40`, `44`, `48` (hauteur minimale en px) | `44` |
| `pleineLargeur` | booléen | non |
| `icone` | élément décoratif placé avant le libellé, caché aux lecteurs d'écran | |
| `enCours` | booléen : envoi en cours | non |

- **États** : repos, survol, focus clavier, désactivé, en cours (inactif, libellé conservé, `aria-busy`).
- **Lien désactivé ou en cours** : sans `href` ni `onClick`, `role="link"` et `aria-disabled="true"`.
- **Zone tactile** : 44 px de haut, y compris en taille 40.
- **Texte long** : passe à la ligne ; la hauteur est un minimum.
