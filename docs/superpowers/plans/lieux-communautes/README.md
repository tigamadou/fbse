# Mission Lieux, communautés et associations

Spec : [3c · Lieux, communautés et associations](../../specs/2026-12-27-3c-lieux-communautes-associations.md) ; son § 17 fixe les lots, les contrats et
les arbitrages. Branche de la mission : `feature/lieux-communautes`, partie de `develop`. Une PR par lot vers cette branche, puis une PR
finale vers `develop`, que seul le porteur fusionne.

## Graphe

| Lot | Attend | Profil | Tâches | Plan |
|---|---|---|---|---|
| `1-liens-externes` |  | complet | 5 | [plan](1-liens-externes.md) |
| `2-lieux-modeles` |  | api | 6 | [plan](2-lieux-modeles.md) |
| `3-communautes-modeles` | 1, 2 | api | 8 | [plan](3-communautes-modeles.md) |
| `4-associations-modeles` |  | api | 6 | [plan](4-associations-modeles.md) |
| `5-contact` | 1 | complet | 5 | [plan](5-contact.md) |
| `6-base-api` | 3, 4, 5, 7 | complet | 9 | [plan](6-base-api.md) |
| `7-partage` | 1 | complet | 7 | [plan](7-partage.md) |
| `8-lieux-composants` |  | complet | 8 | [plan](8-lieux-composants.md) |
| `9-communautes-composants` |  | complet | 6 | [plan](9-communautes-composants.md) |
| `10-confidentialite` |  | complet | 3 | [plan](10-confidentialite.md) |
| `11-pages-lieux` | 6, 8 | complet | 8 | [plan](11-pages-lieux.md) |
| `12-pages-communautes` | 6, 7, 9 | complet | 8 | [plan](12-pages-communautes.md) |
| `13-pages-associations` | 6 | complet | 8 | [plan](13-pages-associations.md) |
| `14-ouverture` | 1 à 13 | complet | 8 | [plan](14-ouverture.md) |

## Suivi

L'avancement se lit dans les issues GitHub (étiquette `devteam:lieux-communautes`) et dans la section « Avancement » de chaque plan. Aucun
état n'est recopié ici.

## Exceptions aux actions à risque

Aucune.
