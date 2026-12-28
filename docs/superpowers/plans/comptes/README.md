# Mission Comptes

Spec : [5a · Comptes](../../specs/2026-12-28-5a-comptes.md) ; son § 16 fixe les lots, les contrats et les arbitrages. Branche de la mission : `feature/comptes`,
partie de `develop` après la fusion de la mission Circuits et classements (4c). Une PR par lot vers cette branche, puis une PR finale vers `develop`, que seul le porteur fusionne.

**Avant le lancement** : ces plans ont été écrits avant le code des missions précédentes. La section « À vérifier au lancement » de chaque plan est confrontée au code réel, et le plan corrigé, avant toute issue.

## Graphe

| Lot | Attend | Profil | Tâches | Plan |
|---|---|---|---|---|
| `1-comptes` |  | api | 7 | [plan](1-comptes.md) |
| `2-accords` | 1 | api | 9 | [plan](2-accords.md) |
| `3-reclamations` | 2 | complet | 7 | [plan](3-reclamations.md) |
| `4-vie-du-compte` | 3 | api | 9 | [plan](4-vie-du-compte.md) |
| `5-page-accord` | 3 | complet | 6 | [plan](5-page-accord.md) |
| `6-demonstration` | 4, 17 | complet | 6 | [plan](6-demonstration.md) |
| `7-api-connexion` | 1, 17 | complet | 6 | [plan](7-api-connexion.md) |
| `8-api-compte` | 4, 7 | complet | 7 | [plan](8-api-compte.md) |
| `9-api-reclamations` | 3, 8 | complet | 6 | [plan](9-api-reclamations.md) |
| `10-formulaires` |  | complet | 9 | [plan](10-formulaires.md) |
| `11-pages-connexion` | 5, 6, 7, 10 | complet | 7 | [plan](11-pages-connexion.md) |
| `12-mon-compte` | 8, 11 | complet | 7 | [plan](12-mon-compte.md) |
| `13-pages-reclamation` | 9, 11, 14 | complet | 7 | [plan](13-pages-reclamation.md) |
| `14-profil-reduit` | 6, 8 | complet | 5 | [plan](14-profil-reduit.md) |
| `15-textes-legaux` |  | complet | 6 | [plan](15-textes-legaux.md) |
| `16-ouverture` | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 17 | complet | 8 | [plan](16-ouverture.md) |
| `17-connexion-externe` | 1 | api | 4 | [plan](17-connexion-externe.md) |

Un seul lot à la fois régénère `apps/api/openapi.yaml` et `apps/web/src/api/schema.d.ts` : 7, puis 8, puis 9.

## Suivi

L'avancement se lit dans les issues GitHub (étiquette `devteam:comptes`) et dans la section « Avancement » de chaque plan. Aucun état n'est recopié ici.

## Exceptions aux actions à risque

Demandées au porteur au lancement ; sans son accord, le lot 1 s'arrête : `compose*.yml` et `.env.example` (faux service de connexion en local, noms des variables Google et Discord, **sans aucune valeur secrète**).
