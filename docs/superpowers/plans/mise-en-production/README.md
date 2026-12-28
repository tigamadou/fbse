# Mission Mise en production

Spec : [8 · Mise en production](../../specs/2026-12-28-8-mise-en-production.md) ; son § 16 fixe les lots, les contrats et les arbitrages. Branche de la mission : `feature/mise-en-production`,
partie de `develop` après la fusion de la mission Affiches (7b). Une PR par lot vers cette branche, puis une PR finale vers `develop`, que seul le porteur fusionne.

**Avant le lancement** : ces plans ont été écrits avant le code des missions précédentes. La section « À vérifier au lancement » de chaque plan est confrontée au code réel, et le plan corrigé, avant toute issue.

## Graphe

| Lot | Attend | Profil | Tâches | Plan |
|---|---|---|---|---|
| `1-images` |  | complet | 7 | [plan](1-images.md) |
| `2-durcissement` | 1 | complet | 7 | [plan](2-durcissement.md) |
| `3-sauvegardes` | 1, 4 | api | 9 | [plan](3-sauvegardes.md) |
| `4-controle-ouverture` |  | api | 8 | [plan](4-controle-ouverture.md) |
| `5-deploiement` | 1, 2 | complet | 9 | [plan](5-deploiement.md) |
| `6-ecran-maintenance` | 3, 4 | complet | 9 | [plan](6-ecran-maintenance.md) |
| `7-surveillance` | 3, 5 | complet | 9 | [plan](7-surveillance.md) |
| `8-charge` | 1 | complet | 7 | [plan](8-charge.md) |
| `9-textes-definitifs` | 1 | complet | 5 | [plan](9-textes-definitifs.md) |
| `10-repetition` | tous les autres | complet | 8 | [plan](10-repetition.md) |
| `11-moteurs-de-recherche` | 2, 6 | complet | 6 | [plan](11-moteurs-de-recherche.md) |

Seuls les lots 6 puis 11 régénèrent `apps/api/openapi.yaml` et `apps/web/src/api/schema.d.ts`. Une seule pile de production à la fois sur la machine : le superviseur ne lance pas ensemble les essais des lots 5, 7, 8 et 10.

La session d'ouverture avec le porteur suit [ouverture.md](ouverture.md) ; aucune tâche planifiée ne l'exécute.

## Suivi

L'avancement se lit dans les issues GitHub (étiquette `devteam:mise-en-production`) et dans la section « Avancement » de chaque plan. Aucun état n'est recopié ici.

## Exceptions aux actions à risque

Cette mission est faite d'actions à risque : fichiers Compose, Dockerfile, `Makefile`, `.env.production.example`, `.gitignore`, workflows, volumes et bases jetables, et un conteneur `--privileged` qui simule un serveur vide (lot 10). Chaque plan liste les siennes sous « Exceptions à demander au porteur » ; elles sont présentées ensemble avant le lancement. Aucune ne touche une machine distante.
