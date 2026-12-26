# c-card

- **Rôle** : carte d'un joueur, d'une team ou d'un tournoi, qui mène à sa fiche quand elle existe
- **Code** : `apps/web/src/composants/Card/`
- **Pages** : annuaires, calendrier, accueil ; démonstration : `/demo/composants/c-card`
- **Lot** : Fondations, cartes · **Statut** : fait

`Card` est un composant serveur ; `type` choisit la carte. Les types `CarteJoueur`, `CarteTeam` et `CarteTournoi`
sont exportés. `href` est reçu déjà localisé.

| Propriété commune | Valeurs | Défaut |
| --- | --- | --- |
| `type` | `joueur`, `team`, `tournoi` | obligatoire |
| `langue` | | obligatoire |
| `href` | absent : aucun lien, aucun survol | |
| `langueTitre` | posée et différente de `langue` : `lang` sur le seul titre | |
| `niveau` | `2`, `3`, `4` : niveau du titre | `3` |
| `image` | `{ src, srcSet?, sizes? }`, décorative et différée | repli |

| Carte | Obligatoire | Facultatif | Repli sans image |
| --- | --- | --- | --- |
| `joueur` | `pseudo` | `nom`, `departement`, `team`, `jeux` | initiales (`initiales.ts`) |
| `team` | `nom`, `tag` | `jeu`, `ville`, `membres`, `joueurs`, `podiums` | `tag` |
| `tournoi` | `titre`, `code`, `statut` | `label`, `date`, `lieu`, `inscrits`, `places`, `avecPhoto` | `code` |

- **Joueur** : `nom` s'écrit sous le titre, hors du lien, en gris ; sans lui, aucune ligne.
- **Team** : `membres` compte joueurs et encadrement (« 8 membres »), en tête de la ligne d'effectif. Un logo se voit en
  entier ; `vignette(image, sizes)` (`vignette.ts`) fait l'`image` d'une carte depuis une image de l'API.
- **Un seul lien**, sur le nom, étendu à toute la carte : elle est cliquable sans JavaScript.
- **Sans `href`** : aucun lien, aucun survol, aucun arrêt clavier. Une rangée défilante de cartes sans lien doit porter
  `tabindex="0"` et un nom.
- **États** : repos, survol (bordure foncée, sans déplacement), focus clavier (anneau autour de la carte).
- **Donnée absente** : ni ligne ni séparateur ; sans `inscrits`, rien ; sans `places`, « 96 inscrits ». Pas de barre.
- **Casse** : les titres de tournoi sont en capitales ; les noms de joueurs et de teams gardent la leur.
- **Texte long** : passe à la ligne, mot sans espace compris.

## Tournoi avec photo (`avecPhoto`)

- Photo en 16/9 sous un voile, statut en haut à gauche, titre dessous. **`label`, `date`, `lieu`, `inscrits` et
  `places` sont ignorés.**
- **Sans image** : le code du jeu sur fond neutre.
- **`aLApproche`** (absent par défaut) : la photo n'est demandée qu'à son entrée dans l'écran, de côté comprise dans une
  rangée défilante (`ALApproche`, voir [`c-photo`](c-photo.md)) ; employé par l'accueil. Sans effet sans `avecPhoto`.
- **Survol** : la photo seule s'agrandit, la carte ne bouge pas ; aucun mouvement si le mouvement réduit est demandé.
