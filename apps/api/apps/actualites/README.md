# Actualités

Articles de la fédération (spec 2a). Aucune route d'écriture : `services.py` enregistre (`enregistrer_article`), publie
(`publier`) et retire (`retirer`). La lecture publique passe par `Article.objects.visibles()`.
Une date de publication atteinte ne peut plus être remplacée par une date future.

## Corps d'un article

Un champ par langue (`corps_fr`, `corps_en`) : une liste JSON de blocs, validée par `blocs.valider_blocs` avant tout
enregistrement.

```json
{"type": "paragraphe", "texte": [{"texte": "Le "}, {"texte": "règlement", "gras": true, "lien": "/actualites"}]}
{"type": "intertitre", "niveau": 2, "texte": "…"}
{"type": "citation", "texte": [{"texte": "…"}], "auteur": ""}
{"type": "liste", "numerotee": false, "elements": [[{"texte": "…"}]]}
{"type": "tableau", "colonnes": [{"titre": "Rang", "alignement": "gauche"}], "lignes": [["1"]]}
{"type": "image", "image": 12, "description": "", "legende": "", "credit": ""}
```

### Règles

- Clés exactes à tous les niveaux. Segment : `texte` obligatoire ; `gras`, `italique` (booléens) et `lien` facultatifs.
- `niveau` : entier 2 ou 3. `image` : clé d'une image existante. `alignement` : `gauche` ou `droite`.
- Vide refusé : texte enrichi sans caractère visible, intertitre ou titre de colonne blanc, liste sans élément, tableau
  sans ligne ou dont toutes les cellules sont vides. `auteur`, `description`, `legende` et `credit` peuvent être vides.
- Bornes : 200 blocs ; 5 000 caractères par texte ; 200 segments par texte ; 100 éléments de liste ; tableau de
  8 colonnes et 100 lignes ; adresse d'un lien : 2 000 caractères.
- Ni caractère de contrôle, ni HTML. « score < 3 » reste permis.
- Liens : page interne (`/…`), `https://`, `http://` ou `mailto:`. Une page interne s'écrit en ASCII : lettres sans
  accent, chiffres et `. _ ~ - / ? = & % #` ; tout autre caractère est encodé en `%xx` (`/actualit%C3%A9s`, jamais
  `/actualités`). Elle ne peut pas commencer par `/fr//` ni `/en//`.

Un refus lève `BlocRefuse`, avec la langue et le numéro du bloc (à partir de 1) :
`Corps (fr), bloc 3 : lien interdit`.

### Forme servie

`GET /api/v1/actualites/<slug>` rend le même format, sauf l'image : sa clé est remplacée par l'objet `Image`. Un bloc
dont l'image a disparu est omis.

## Démonstration

`demo.py` charge 24 articles fictifs (`demo_articles.py`), dont six en vedette. Ceux que les pages éprouvent :

| Cas | Slug |
|---|---|
| Article complet de l'écran 30a (tous les blocs, tournoi lié, `/a/sel-tk`) | `la-selection-tekken-devoilee-pour-les-championnats-dafrique` |
| Non traduit | `ligue-du-littoral-la-sixieme-journee-en-resume` |
| Brouillon (404) | `projet-de-calendrier-2027` |
| Daté dans le futur (404) | `finale-nationale-le-programme` |
| Retiré (410) | `ancien-appel-aux-benevoles` |

Sans photo : `girls-level-up-lance-un-tournoi-feminin-mensuel`.
