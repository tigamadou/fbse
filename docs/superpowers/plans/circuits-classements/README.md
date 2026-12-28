# Mission Circuits et classements

Spec : [4c · Circuits et classements](../../specs/2026-12-28-4c-circuits-classements.md) ; son § 15 fixe les lots, les contrats et les arbitrages. Branche de la mission : `feature/circuits-classements`,
partie de `develop` après la fusion de la mission Brackets et matchs (4b). Une PR par lot vers cette branche, puis une PR finale vers `develop`, que seul le porteur fusionne.

**Avant le lancement** : ces plans ont été écrits avant le code des missions précédentes. La section « À vérifier au lancement » de chaque plan est confrontée au code réel, et le plan corrigé, avant toute issue.

## Graphe

| Lot | Attend | Profil | Tâches | Plan |
|---|---|---|---|---|
| `1-classements` |  | api | 7 | [plan](1-classements.md) |
| `2-circuits` |  | api | 7 | [plan](2-circuits.md) |
| `3-demonstration` | 1, 2 | complet | 6 | [plan](3-demonstration.md) |
| `4-api-classements` | 1 | complet | 6 | [plan](4-api-classements.md) |
| `5-api-circuits` | 2, 4 | complet | 7 | [plan](5-api-circuits.md) |
| `6-api-blocs` | 3, 5 | complet | 7 | [plan](6-api-blocs.md) |
| `7-classement-composants` |  | complet | 8 | [plan](7-classement-composants.md) |
| `8-circuit-composants` | 7 | complet | 6 | [plan](8-circuit-composants.md) |
| `9-textes-legaux` |  | complet | 3 | [plan](9-textes-legaux.md) |
| `10-page-classements` | 3, 4, 7 | complet | 6 | [plan](10-page-classements.md) |
| `11-pages-circuits` | 3, 5, 7, 8 | complet | 8 | [plan](11-pages-circuits.md) |
| `12-blocs` | 3, 6, 7 | complet | 7 | [plan](12-blocs.md) |
| `13-ouverture` | 1 à 12 | complet | 6 | [plan](13-ouverture.md) |

Un seul lot à la fois régénère `apps/api/openapi.yaml` et `apps/web/src/api/schema.d.ts` : 4, puis 5, puis 6.

## Suivi

L'avancement se lit dans les issues GitHub (étiquette `devteam:circuits-classements`) et dans la section « Avancement » de chaque plan. Aucun état n'est recopié ici.

## Exceptions aux actions à risque

Aucune.
