# c-selection-card

- **Rôle** : présenter une sélection nationale dans une liste
- **Code** : `apps/web/src/composants/SelectionCard/`
- **Pages** : équipes nationales ; démonstration : `/demo/composants/c-selection-card`
- **Lot** : Fédération, équipes nationales · **Statut** : fait

`SelectionCard({ selection, langue, href, niveau })` est un composant serveur. `selection` est un `SelectionResume`
(`src/api/selections.ts`) ; `href` est déjà localisé ; `niveau` (2 ou 3, 3 par défaut) est celui du titre.

- **Contenu** : « Jeu — Catégorie », « Catégorie · n joueurs » (total de l'effectif), « Prochaine échéance » et
  « nom · date » ; sans échéance, ces deux lignes disparaissent.
- **Lien** : avec `href`, un seul, étendu à toute la carte, anneau de focus autour d'elle ; sans, aucun.
- **Média** : la photo, décorative et différée ; sans photo, le code du jeu sur fond neutre.
- **Disposition** : sous 768 px, vignette à gauche et libellé masqué à l'écran ; au-delà, média 16/9 au-dessus.
- **Langue** : `lang` sur le nom d'une échéance non traduite.
