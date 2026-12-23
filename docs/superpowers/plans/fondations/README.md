# Mission Fondations

Spec : [1 · Fondations](../../specs/2026-12-23-1-fondations.md) ; son § 13 fixe les lots, les contrats et les arbitrages.
Branche de la mission : `feature/fondations`, partie de `develop`. Une PR par lot vers cette branche, puis une PR finale vers
`develop`, que seul le porteur fusionne.

## Graphe

| Lot | Attend | Profil | Tâches | Plan |
|---|---|---|---|---|
| `1-socle` | | complet | 7 | [plan](1-socle.md) |
| `2-habillage` | 1 | web | 9 | [plan](2-habillage.md) |
| `3-cartes` | 1 | web | 7 | [plan](3-cartes.md) |
| `4-listes` | 1 | web | 7 | [plan](4-listes.md) |
| `5-formulaires` | 1 | web | 7 | [plan](5-formulaires.md) |
| `6-interactions` | 1 | web | 6 | [plan](6-interactions.md) |
| `7-liens` | 1 | complet | 7 | [plan](7-liens.md) |
| `8-qr` | 1 | web | 7 | [plan](8-qr.md) |
| `9-partage` | 6, 7, 8 | complet | 6 | [plan](9-partage.md) |
| `10-planche` | 3, 4, 8 | web | 6 | [plan](10-planche.md) |
| `11-poids` | 2, 5, 9 | complet | 5 | [plan](11-poids.md) |

## Suivi

L'avancement se lit dans les issues GitHub (étiquette `devteam:fondations`) et dans la section « Avancement » de chaque plan.
Aucun état n'est recopié ici.

## Exception demandée au porteur

`compose.apps.yml` est un fichier à risque pour le superviseur. Le lot 1 y ajoute trois lignes, et rien d'autre : `SITE_URL` pour
`api` et `worker`, `FBSE_ENV: local` et `SITE_URL` pour `web`.
