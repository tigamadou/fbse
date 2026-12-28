# Design system

Valeurs exactes : `apps/web/src/styles/abstracts/_tokens.scss` (source unique). Planche visuelle : `design/screens/L0-fondations/Design System.jpg`.

## Principes

- Le site est **anthracite sur blanc**. Les couleurs nationales ne servent que de **signaux** : vert = inscriptions ouvertes / en cours / succès, rouge = en direct / alerte / erreur, jaune = jamais en texte.
- Rythme des fonds de l'accueil : blanc → noir (chiffres clés) → gris (compétitions) → noir + image floutée (jeux) → blanc → gris → blanc → gris clair → footer noir. Fonds pleine largeur, contenu dans 1440 px.
- Pas de traits diagonaux décoratifs, pas de barres de progression d'inscription, pas de notion d'XP.

## Typographie

| Rôle | Police | Graisse | Usage |
|---|---|---|---|
| Titres, sigle, chiffres, boutons, onglets | Rajdhani | 600–700, capitales | hero 84 px desktop / 38 px mobile ; sections 48 / 32 ; cartes 23–24 / 20 |
| Texte courant, formulaires, tableaux | Geist | 400–600 | corps 16 px desktop, 15 px mobile |
| Lettres béninoises absentes des deux autres (ɖ ɔ ɛ, capitales et tons) | Noto Sans, repli réduit à ces lettres | 400–700 | noms propres, en texte et en titre |
| Liens courts, codes | monospace système | 500–700 | fbse.bj/i/otk3 |

Chiffres tabulaires partout (`font-variant-numeric: tabular-nums`). Sur-titres en Geist 13 px, capitales, interlettrage .08em.

## Composants clés (voir captures)

- **Bouton principal** noir texte blanc ; **secondaire** contour ; texte des boutons en Rajdhani capitales.
- **Statuts** : étiquettes blanches avec pastille colorée sur photo (« En cours » vert, « À venir » gris) ; dans les tableaux, pastilles teintées.
- **Cartes** : fond blanc, bordure #E4E4E4, rayon 10 px, ombre très légère ; au survol seule la photo zoome (scale 1.06), la carte ne se soulève pas.
- **Sections sombres** : cartes à équerres blanches en coins opposés (chiffres clés).
- **QR** : noir sur blanc, zone de silence de 4 modules, sigle au centre sur pastille blanche (≤ 20 % de surface, correction H), toujours doublé du lien court en clair. Tailles : 240 px (partage desktop), 200 px (mobile), ≥ 2 cm imprimé.

## Mouvement

Durées 0,2 s / 0,45 s / 0,75 s ; courbes `$ease-out` et `$ease-inout`. Toute animation automatique (carrousel, coverflow, compteurs) s'arrête si `prefers-reduced-motion: reduce` et se met en pause au survol et au focus.
