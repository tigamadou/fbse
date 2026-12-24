# `c-document-list`

Textes officiels groupés par famille, avec recherche, filtre et téléchargement (écrans 24a et 24b).

- **Code** : `apps/web/src/composants/DocumentList/` (`DocumentList.tsx`, `document-list.scss`, `taille.ts`)
- **Textes** : `apps/web/src/i18n/dictionnaires/textes.{fr,en}.ts`
- **Démonstration** : `/demo/composants/c-document-list`
- **Pages** : `/federation/textes`
- **Lot** : 10-textes (mission fédération)

## Signature

```ts
DocumentList(p: {
  langue: Langue;
  chemin: string;                 // page qui porte la liste, sans préfixe de langue
  documents: Document[];          // types de `@/api/textes`
  familles: Textes['familles'];   // compte de chaque famille, sans filtre ni recherche
  famille?: Famille;
  q?: string;
}): ReactNode;

formaterTaille(octets: number, langue: Langue): string; // « 412 Ko », « 1,1 Mo » ; KB et MB en anglais
```

Composant serveur. Il ne filtre rien : il montre ce que l'API a rendu. Filtres en liens, recherche par
`c-search-box` : tout fonctionne sans JavaScript.

## Comportements

- **Familles** : « Tous les textes » (somme des comptes), puis les familles qui ont un texte, plus la famille active
  même à zéro. Un filtre garde la recherche, la recherche garde le filtre. Les comptes ne changent pas avec la
  recherche.
- **Groupes** : dans l'ordre du dictionnaire ; dans une famille, l'ordre de l'API.
- **Ligne** : un seul lien `<a download>` sur toute la largeur. Son nom accessible contient format et taille. Une
  version vide n'est pas écrite. Sous `/en`, la langue du fichier est indiquée.
- **Titre non traduit** : `lang="fr"` sur le titre, et une seule mention `c-lang-notice` pour la liste.
- **Vide** : avec un critère, état vide et lien qui efface filtre et recherche ; sans critère, ni recherche ni familles.

## Mise en page

- Sous 1024 px : recherche, familles en pastilles sur une rangée défilante, puis une ligne en trois colonnes (tuile,
  titre et informations, flèche). « Télécharger » est masqué à l'écran mais reste dans le nom du lien.
- À partir de 1024 px : familles en colonne collante à gauche. Les colonnes sont partagées par toutes les familles
  (`subgrid`), sans largeur en dur.

## Pourquoi pas `c-category-filter`

Il n'a ni compteur distinct du libellé, ni disposition verticale. `c-document-list` porte sa propre navigation des
familles.
