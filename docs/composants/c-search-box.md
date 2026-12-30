# c-search-box

- **Rôle** : chercher dans une liste
- **Code** : `apps/web/src/composants/SearchBox/`
- **Pages** : liste des actualités ; démonstration : `/demo/composants/c-search-box`
- **Lot** : Accueil et actualités, liste · **Statut** : fait

`SearchBox({ action, libelle, bouton, valeur?, caches? })` est un composant client : ses textes arrivent en propriétés ;
`action` est l'adresse de la page des résultats, déjà localisée ; `valeur` est la recherche lue dans l'adresse ;
`caches` sont les paramètres à garder, comme le filtre actif : une valeur, ou une liste de valeurs qui donne un champ caché
chacune.

- **Formulaire GET** (`next/form`), champ `q` de 100 caractères au plus : sans JavaScript, le navigateur l'envoie ; avec,
  la page change sans rechargement ni défilement.
- **Le champ suit l'adresse** : il se vide ou se remplit quand `valeur` change, sans être recréé, donc sans perdre le
  focus.
- **Libellé** masqué à l'écran, repris en indication dans le champ ; le bouton porte une loupe et le nom `bouton`.
- **Forme** : cadre de 44 px, toute la largeur, 320 px à partir de 1024 px.
