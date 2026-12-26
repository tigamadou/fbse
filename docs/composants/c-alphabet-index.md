# c-alphabet-index

- **Rôle** : index alphabétique d'un annuaire, par liens
- **Code** : `apps/web/src/composants/AlphabetIndex/`
- **Pages** : annuaire des joueurs ; démonstration : `/demo/composants/c-alphabet-index`
- **Lot** : Base, annuaires · **Statut** : fait

`AlphabetIndex({ langue, chemin, parametres, lettres, courante })`, composant serveur. `lettres` : celles qui ont des
résultats (`A` à `Z`, `#`) ; `courante` : `''` sans lettre choisie. Paramètre d'adresse : `lettre`.

- A à Z puis `#` (« Autres caractères »). Une lettre sans résultat n’est pas un lien, et son élément de liste est masqué aux lecteurs d’écran.
- La lettre courante reste un lien, même sans résultat : il la retire. Tout lien retire `page`.
- Sans lettre disponible ni courante, rien n'est rendu.
- Sous 1024 px, une rangée qui défile ; au-delà, deux colonnes de 44 px, lues de haut en bas (A à N, puis O à Z et `#`),
  soit 616 px de haut, que la page place à droite.
