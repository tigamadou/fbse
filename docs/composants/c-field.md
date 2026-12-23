# c-field

- **Rôle** : un champ de formulaire, avec son libellé, son aide et son erreur
- **Code** : `apps/web/src/composants/Field/`
- **Pages** : tous les formulaires ; démonstration : `/demo/composants/c-field`
- **Lot** : Fondations, formulaires · **Statut** : fait

`Field` n'a pas d'état : il sert dans un composant serveur comme dans un composant client. Le champ est non contrôlé
(`valeur` est sa valeur initiale).

```tsx
<Field type="email" nom="email" libelle={libelle} textes={textes.champ} obligatoire erreur={erreur} valeur={valeur} />
```

| Propriété | Valeurs | Défaut |
| --- | --- | --- |
| `type` | `texte`, `email`, `telephone`, `nombre`, `date`, `mot-de-passe`, `zone-de-texte`, `liste`, `radios`, `case`, `interrupteur`, `fichier` | |
| `nom` | attribut `name` | |
| `libelle` | toujours visible | |
| `textes` | `{ obligatoire, facultatif }` : la mention écrite après le libellé | |
| `obligatoire`, `desactive` | booléens | non |
| `aide`, `erreur` | texte sous le libellé, texte sous le champ | |
| `id` | identifiant du champ | `champ-<nom>` |

Selon le type :

- **Saisies d'une ligne** : `valeur`, `autoComplete`, `placeholder`, `min`, `max`, `maxLength`.
- `zone-de-texte` : `maxLength` (obligatoire), `lignes` (7), `valeur`. Compteur « n / max », mis à jour avec JavaScript.
- `liste` : `options` (`{ valeur, libelle }[]`), `invite` (première option, sans valeur), `valeur`.
- `radios` : `options`, `valeur`. Groupe `radiogroup` ; le premier bouton porte l'identifiant du champ.
- `case`, `interrupteur` : cochés si `valeur` vaut `on`. L'interrupteur est une case de rôle `switch`, sans mention.
- `fichier` : `accept`.

- **Jamais de valeur rendue** pour `mot-de-passe` et `fichier`.
- **États** : repos, focus clavier, en erreur (`has-error`), désactivé (`is-disabled`).
- **Zone tactile** : champs de 48 px, lignes à cocher de 44 px au moins, cliquables sur toute leur largeur.
- **Accessibilité** : aide, erreur et compteur sont reliés au champ par `aria-describedby`.
