# Mission Brackets et matchs

Spec : [4b · Brackets et matchs](../../specs/2026-12-28-4b-brackets-matchs.md) ; son § 16 fixe les lots, les contrats et les arbitrages. Branche de la mission : `feature/brackets-matchs`,
partie de `develop` après la fusion de la mission Tournois (4a). Une PR par lot vers cette branche, puis une PR finale vers `develop`, que seul le porteur fusionne.

**Avant le lancement** : ces plans ont été écrits avant le code des missions précédentes. La section « À vérifier au lancement » de chaque plan est confrontée au code réel, et le plan corrigé, avant toute issue.

## Graphe

| Lot | Attend | Profil | Tâches | Plan |
|---|---|---|---|---|
| `1-moteur` |  | api | 7 | [plan](1-moteur.md) |
| `2-modeles-services` | 1 | api | 9 | [plan](2-modeles-services.md) |
| `3-demonstration` | 2, 11 | complet | 7 | [plan](3-demonstration.md) |
| `4-api-bracket` | 2 | complet | 6 | [plan](4-api-bracket.md) |
| `5-api-matchs` | 4 | complet | 8 | [plan](5-api-matchs.md) |
| `6-api-profils` | 3, 5 | complet | 8 | [plan](6-api-profils.md) |
| `7-bracket-composants` |  | complet | 6 | [plan](7-bracket-composants.md) |
| `8-bracket-interactif` | 7 | complet | 7 | [plan](8-bracket-interactif.md) |
| `9-match-composants` | 7 | complet | 7 | [plan](9-match-composants.md) |
| `10-resultats-composants` | 7 | complet | 6 | [plan](10-resultats-composants.md) |
| `11-textes-legaux` |  | complet | 4 | [plan](11-textes-legaux.md) |
| `12-page-bracket` | 3, 4, 8 | complet | 7 | [plan](12-page-bracket.md) |
| `13-pages-matchs` | 3, 5, 9, 10, 12 | complet | 8 | [plan](13-pages-matchs.md) |
| `14-page-resultats` | 3, 5, 10 | complet | 7 | [plan](14-page-resultats.md) |
| `15-profils` | 3, 6, 7, 9 | complet | 7 | [plan](15-profils.md) |
| `16-ouverture` | 1 à 15 | complet | 9 | [plan](16-ouverture.md) |

Un seul lot à la fois régénère `apps/api/openapi.yaml` et `apps/web/src/api/schema.d.ts` : 4, puis 5, puis 6.

## Suivi

L'avancement se lit dans les issues GitHub (étiquette `devteam:brackets-matchs`) et dans la section « Avancement » de chaque plan. Aucun état n'est recopié ici.

## Exceptions aux actions à risque

Aucune.
