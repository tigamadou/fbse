# Mission Tournois

Spec : [4a · Tournois](../../specs/2026-12-28-4a-tournois.md) ; son § 17 fixe les lots, les contrats et les arbitrages. Branche de la mission :
`feature/tournois`, partie de `develop`. Une PR par lot vers cette branche, puis une PR finale vers `develop`, que seul le porteur fusionne.

## Graphe

| Lot | Attend | Profil | Tâches | Plan |
|---|---|---|---|---|
| `1-tournois-modeles` |  | api | 7 | [plan](1-tournois-modeles.md) |
| `2-inscriptions-modeles` | 1 | api | 7 | [plan](2-inscriptions-modeles.md) |
| `3-demonstration` | 2 | complet | 6 | [plan](3-demonstration.md) |
| `4-api-annuaire` | 2 | complet | 6 | [plan](4-api-annuaire.md) |
| `5-api-fiche` | 4 | complet | 5 | [plan](5-api-fiche.md) |
| `6-api-joues` | 3, 5 | complet | 7 | [plan](6-api-joues.md) |
| `7-annuaire-composants` |  | complet | 5 | [plan](7-annuaire-composants.md) |
| `8-calendrier-composants` |  | complet | 6 | [plan](8-calendrier-composants.md) |
| `9-tournoi-composants` |  | complet | 8 | [plan](9-tournoi-composants.md) |
| `10-confidentialite` |  | complet | 3 | [plan](10-confidentialite.md) |
| `11-page-annuaire` | 3, 4, 7 | complet | 6 | [plan](11-page-annuaire.md) |
| `12-page-calendrier` | 3, 4, 8 | complet | 7 | [plan](12-page-calendrier.md) |
| `13-page-tournoi` | 3, 5, 9 | complet | 7 | [plan](13-page-tournoi.md) |
| `14-joueurs-teams` | 3, 6 | complet | 7 | [plan](14-joueurs-teams.md) |
| `15-ouverture` | 1 à 14 | complet | 8 | [plan](15-ouverture.md) |

Un seul lot à la fois régénère `apps/api/openapi.yaml` et `apps/web/src/api/schema.d.ts` : 4, puis 5, puis 6.

## Suivi

L'avancement se lit dans les issues GitHub (étiquette `devteam:tournois`) et dans la section « Avancement » de chaque plan. Aucun état n'est
recopié ici.

## Exceptions aux actions à risque

Aucune.
