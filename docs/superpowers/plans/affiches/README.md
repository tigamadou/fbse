# Mission Affiches

Spec : [7b · Affiches](../../specs/2026-12-28-7b-affiches.md) ; son § 9 fixe les lots, les contrats et les arbitrages. Branche de la mission : `feature/affiches`,
partie de `develop` après la fusion de la mission Recherche (7a). Une PR par lot vers cette branche, puis une PR finale vers `develop`, que seul le porteur fusionne.

**Avant le lancement** : ces plans ont été écrits avant le code des missions précédentes. La section « À vérifier au lancement » de chaque plan est confrontée au code réel, et le plan corrigé, avant toute issue.

## Graphe

| Lot | Attend | Profil | Tâches | Plan |
|---|---|---|---|---|
| `1-api-affiche` |  | complet | 6 | [plan](1-api-affiche.md) |
| `2-generateur` |  | complet | 6 | [plan](2-generateur.md) |
| `3-route-affiche` | 1, 2 | complet | 6 | [plan](3-route-affiche.md) |
| `4-partage-ouverture` | 3 | complet | 7 | [plan](4-partage-ouverture.md) |

Seul le lot 1 régénère `apps/api/openapi.yaml` et `apps/web/src/api/schema.d.ts`.

## Suivi

L'avancement se lit dans les issues GitHub (étiquette `devteam:affiches`) et dans la section « Avancement » de chaque plan. Aucun état n'est recopié ici.

## Exceptions aux actions à risque

À demander au porteur au lancement : trois bibliothèques dans `apps/web/package.json` et `package-lock.json` (lot 2 : `pdfkit` pour écrire les PDF ; `@hyzyla/pdfium` et `pdfjs-dist` pour les tests seulement) et des fichiers de police libres (Geist, Noto Sans) dans le dépôt.
