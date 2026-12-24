# Mission Accueil et actualités

Spec : [2a · Accueil et actualités](../../specs/2026-12-23-2a-accueil-actualites.md) ; son § 14 fixe les lots, les contrats et les
arbitrages. Branche de la mission : `feature/accueil-actualites`, partie de `develop`. Une PR par lot vers cette branche, puis une
PR finale vers `develop`, que seul le porteur fusionne.

## Graphe

| Lot | Attend | Profil | Tâches | Plan |
|---|---|---|---|---|
| `1-socle-api` | | api | 7 | [plan](1-socle-api.md) |
| `2-socle-web` | | web | 7 | [plan](2-socle-web.md) |
| `3-fiches` | | complet | 5 | [plan](3-fiches.md) |
| `4-poids` | | complet | 5 | [plan](4-poids.md) |
| `5-domaines` | 1 | api | 6 | [plan](5-domaines.md) |
| `6-actualites` | 5 | api | 8 | [plan](6-actualites.md) |
| `7-accueil-api` | 6 | api | 5 | [plan](7-accueil-api.md) |
| `8-cartes` | 2 | web | 7 | [plan](8-cartes.md) |
| `9-carrousel` | 2 | web | 6 | [plan](9-carrousel.md) |
| `10-jeux` | 2 | web | 5 | [plan](10-jeux.md) |
| `11-corps` | 2 | web | 6 | [plan](11-corps.md) |
| `12-liste` | 3, 4, 6, 8 | complet | 7 | [plan](12-liste.md) |
| `13-article` | 11, 12 | complet | 6 | [plan](13-article.md) |
| `14-accueil` | 7, 9, 10, 13 | complet | 5 | [plan](14-accueil.md) |

## Suivi

L'avancement se lit dans les issues GitHub (étiquette `devteam:accueil-actualites`) et dans la section « Avancement » de chaque
plan. Aucun état n'est recopié ici.

## Exceptions aux actions à risque

Aucune exception. Aucun plan ne touche à Compose, à un Dockerfile ni à un `.env`.

Après la fusion du lot 1, qui ajoute une dépendance (Pillow) : `make build`, puis `make up`, dans chaque pile déjà lancée.
