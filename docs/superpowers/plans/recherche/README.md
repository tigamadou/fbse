# Mission Recherche

Spec : [7a · Recherche](../../specs/2026-12-28-7a-recherche.md) ; son § 11 fixe les lots, les contrats et les arbitrages. Branche de la mission : `feature/recherche`,
partie de `develop` après la fusion de la mission Administration, base et demandes (6c). Une PR par lot vers cette branche, puis une PR finale vers `develop`, que seul le porteur fusionne.

**Avant le lancement** : ces plans ont été écrits avant le code des missions précédentes. La section « À vérifier au lancement » de chaque plan est confrontée au code réel, et le plan corrigé, avant toute issue.

## Graphe

| Lot | Attend | Profil | Tâches | Plan |
|---|---|---|---|---|
| `1-moteur` |  | api | 8 | [plan](1-moteur.md) |
| `2-api-recherche` | 1 | complet | 7 | [plan](2-api-recherche.md) |
| `3-recherche-composants` |  | complet | 6 | [plan](3-recherche-composants.md) |
| `4-page-recherche` | 2, 3 | complet | 6 | [plan](4-page-recherche.md) |
| `5-ouverture` | 4 | complet | 7 | [plan](5-ouverture.md) |

Seul le lot 2 régénère `apps/api/openapi.yaml` et `apps/web/src/api/schema.d.ts`.

## Suivi

L'avancement se lit dans les issues GitHub (étiquette `devteam:recherche`) et dans la section « Avancement » de chaque plan. Aucun état n'est recopié ici.

## Exceptions aux actions à risque

À demander au porteur au lancement : l'extension PostgreSQL `pg_trgm` (migration du lot 1), `docker/Caddyfile` et `.github/workflows/ci.yml` (lot 2 : terme cherché absent des journaux, et sa preuve en CI).
