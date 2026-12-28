# Mission Inscription

Spec : [5b · Inscription](../../specs/2026-12-28-5b-inscription.md) ; son § 15 fixe les lots, les contrats et les arbitrages. Branche de la mission : `feature/inscription`,
partie de `develop` après la fusion de la mission Comptes (5a). Une PR par lot vers cette branche, puis une PR finale vers `develop`, que seul le porteur fusionne.

**Avant le lancement** : ces plans ont été écrits avant le code des missions précédentes. La section « À vérifier au lancement » de chaque plan est confrontée au code réel, et le plan corrigé, avant toute issue.

## Graphe

| Lot | Attend | Profil | Tâches | Plan |
|---|---|---|---|---|
| `1-inscriptions` |  | api | 8 | [plan](1-inscriptions.md) |
| `2-courriels-tournoi` | 1 | api | 7 | [plan](2-courriels-tournoi.md) |
| `3-demonstration` | 2 | complet | 6 | [plan](3-demonstration.md) |
| `4-page-qr` | 1, 3 | complet | 7 | [plan](4-page-qr.md) |
| `5-api-inscription` | 1 | complet | 6 | [plan](5-api-inscription.md) |
| `6-api-ouverture` | 2, 3, 5 | complet | 5 | [plan](6-api-ouverture.md) |
| `7-inscription-composants` |  | complet | 5 | [plan](7-inscription-composants.md) |
| `8-page-inscription` | 3, 5, 7 | complet | 7 | [plan](8-page-inscription.md) |
| `9-inscription-team` | 8 | complet | 7 | [plan](9-inscription-team.md) |
| `10-textes-legaux` |  | complet | 5 | [plan](10-textes-legaux.md) |
| `11-ouverture` | 1 à 10 | complet | 8 | [plan](11-ouverture.md) |

Un seul lot à la fois régénère `apps/api/openapi.yaml` et `apps/web/src/api/schema.d.ts` : 5, puis 6.

## Suivi

L'avancement se lit dans les issues GitHub (étiquette `devteam:inscription`) et dans la section « Avancement » de chaque plan. Aucun état n'est recopié ici.

## Exceptions aux actions à risque

Aucune.
