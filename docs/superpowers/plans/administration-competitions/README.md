# Mission Administration : compétitions

Spec : [6b · Administration des compétitions](../../specs/2026-12-28-6b-administration-competitions-base.md) ; son § 16 fixe les lots, les contrats et les arbitrages. Branche de la mission : `feature/administration-competitions`,
partie de `develop` après la fusion de la mission Administration, socle et contenus (6a). Une PR par lot vers cette branche, puis une PR finale vers `develop`, que seul le porteur fusionne.

**Avant le lancement** : ces plans ont été écrits avant le code des missions précédentes. La section « À vérifier au lancement » de chaque plan est confrontée au code réel, et le plan corrigé, avant toute issue.

## Graphe

| Lot | Attend | Profil | Tâches | Plan |
|---|---|---|---|---|
| `1-services-tournoi` |  | api | 5 | [plan](1-services-tournoi.md) |
| `2-demonstration` | 1, 15 | complet | 7 | [plan](2-demonstration.md) |
| `3-api-tournois` | 1 | complet | 7 | [plan](3-api-tournois.md) |
| `4-api-accueil` | 3 | complet | 8 | [plan](4-api-accueil.md) |
| `5-api-matchs` | 4, 15 | complet | 8 | [plan](5-api-matchs.md) |
| `6-api-circuits` | 5 | complet | 7 | [plan](6-api-circuits.md) |
| `7-composants-terrain` |  | complet | 5 | [plan](7-composants-terrain.md) |
| `8-ecrans-tournois` | 2, 3, 14 | complet | 9 | [plan](8-ecrans-tournois.md) |
| `9-ecran-accueil` | 2, 4, 7 | complet | 8 | [plan](9-ecran-accueil.md) |
| `10-ecrans-matchs` | 2, 5, 7 | complet | 6 | [plan](10-ecrans-matchs.md) |
| `11-ecrans-circuits` | 2, 6, 14 | complet | 8 | [plan](11-ecrans-circuits.md) |
| `12-ouverture` | tous les autres | complet | 8 | [plan](12-ouverture.md) |
| `13-ecrans-tirage` | 2, 4, 5, 14 | complet | 6 | [plan](13-ecrans-tirage.md) |
| `14-composants-preparation` |  | complet | 4 | [plan](14-composants-preparation.md) |
| `15-services-matchs` | 1 | api | 7 | [plan](15-services-matchs.md) |

Un seul lot à la fois régénère `apps/api/openapi.yaml` et `apps/web/src/api/schema.d.ts` : 3, 4, 5, puis 6.

## Suivi

L'avancement se lit dans les issues GitHub (étiquette `devteam:administration-competitions`) et dans la section « Avancement » de chaque plan. Aucun état n'est recopié ici.

## Exceptions aux actions à risque

Aucune.
