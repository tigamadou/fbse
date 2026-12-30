# c-filter-chips

- **Rôle** : filtres actifs, effaçables un par un ou tous ensemble
- **Code** : `apps/web/src/composants/FilterChips/`
- **Pages** : listes et annuaires ; démonstration : `/demo/composants/c-filter-chips`
- **Lot** : Fondations, listes · **Statut** : fait

`FilterChips({ langue, chemin, parametres, filtres })`, composant serveur. `chemin` s'écrit sans préfixe de langue (vaut
pour tous les composants de liste) ; `parametres` a la forme des `searchParams` ; `filtres` :
`{ parametre, valeur, libelle }[]`, `libelle` déjà traduit.

- Chaque puce est un lien vers la page sans **cette valeur** : les autres valeurs du même paramètre restent. La dernière
  retirée, le paramètre disparaît.
- « Tout effacer » supprime les paramètres cités par `filtres` et garde les autres (vue, tri).
- Tout lien retire `page`. Sans filtre, le composant ne rend rien.
- Puce de 32 px dans un lien de 44 px ; un libellé long passe à la ligne.

`adresse.ts`, partagé par les composants de liste :

- `adresseAvec(chemin, parametres, changements?)` : conserve les autres paramètres, valeurs répétées comprises ; `null`
  supprime.
- `premiere(parametres, nom)` : première valeur d'un paramètre.
