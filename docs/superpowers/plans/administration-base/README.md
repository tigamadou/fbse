# Mission Administration : base et demandes

Spec : [6b et 6c · Administration des compétitions, de la base et des demandes](../../specs/2026-12-28-6b-administration-competitions-base.md) ; son § 16 fixe les lots, les contrats et les arbitrages. Branche de la mission : `feature/administration-base`,
partie de `develop` après la fusion de la mission Administration, compétitions (6b). Une PR par lot vers cette branche, puis une PR finale vers `develop`, que seul le porteur fusionne.

**Avant le lancement** : ces plans ont été écrits avant le code des missions précédentes. La section « À vérifier au lancement » de chaque plan est confrontée au code réel, et le plan corrigé, avant toute issue.

## Graphe

| Lot | Attend | Profil | Tâches | Plan |
|---|---|---|---|---|
| `1-demandes` |  | api | 8 | [plan](1-demandes.md) |
| `2-services-base` | 1 | api | 5 | [plan](2-services-base.md) |
| `3-demonstration` | 2, 15 | complet | 8 | [plan](3-demonstration.md) |
| `4-api-demandes` | 1 | complet | 7 | [plan](4-api-demandes.md) |
| `5-api-base` | 4, 15 | complet | 5 | [plan](5-api-base.md) |
| `6-api-pilotage` | 16 | complet | 7 | [plan](6-api-pilotage.md) |
| `7-composants-pilotage` |  | complet | 7 | [plan](7-composants-pilotage.md) |
| `8-ecrans-base` | 3, 5, 7, 16 | complet | 6 | [plan](8-ecrans-base.md) |
| `9-ecrans-pilotage` | 3, 4, 7, 16 | complet | 6 | [plan](9-ecrans-pilotage.md) |
| `10-textes-legaux` |  | complet | 5 | [plan](10-textes-legaux.md) |
| `11-ouverture` | tous les autres | complet | 9 | [plan](11-ouverture.md) |
| `12-composants-chiffres` |  | complet | 4 | [plan](12-composants-chiffres.md) |
| `13-ecrans-tableau-journal` | 3, 6, 7, 12 | complet | 6 | [plan](13-ecrans-tableau-journal.md) |
| `14-ecrans-structures` | 3, 7, 16 | complet | 7 | [plan](14-ecrans-structures.md) |
| `15-services-personnes` | 1 | api | 4 | [plan](15-services-personnes.md) |
| `16-api-structures` | 2, 5 | complet | 6 | [plan](16-api-structures.md) |

Un seul lot à la fois régénère `apps/api/openapi.yaml` et `apps/web/src/api/schema.d.ts` : 4, 5, 16, puis 6.

## Suivi

L'avancement se lit dans les issues GitHub (étiquette `devteam:administration-base`) et dans la section « Avancement » de chaque plan. Aucun état n'est recopié ici.

## Exceptions aux actions à risque

Aucune.
