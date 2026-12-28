# Mission Administration : socle et contenus

Spec : [6a · Administration, socle et contenus](../../specs/2026-12-28-6a-administration-socle-contenus.md) ; son § 17 fixe les lots, les contrats et les arbitrages. Branche de la mission : `feature/administration`,
partie de `develop` après la fusion de la mission Inscription (5b). Une PR par lot vers cette branche, puis une PR finale vers `develop`, que seul le porteur fusionne.

**Avant le lancement** : ces plans ont été écrits avant le code des missions précédentes. La section « À vérifier au lancement » de chaque plan est confrontée au code réel, et le plan corrigé, avant toute issue.

## Graphe

| Lot | Attend | Profil | Tâches | Plan |
|---|---|---|---|---|
| `1-acces` |  | api | 9 | [plan](1-acces.md) |
| `2-parametres` | 1 | api | 7 | [plan](2-parametres.md) |
| `3-contenus` | 1 | api | 5 | [plan](3-contenus.md) |
| `4-demonstration` | 2, 17, 19 | complet | 7 | [plan](4-demonstration.md) |
| `5-api-acces` | 2 | complet | 7 | [plan](5-api-acces.md) |
| `6-api-articles` | 3, 5 | complet | 8 | [plan](6-api-articles.md) |
| `7-api-pages` | 6, 19 | complet | 6 | [plan](7-api-pages.md) |
| `8-api-fiches` | 7 | complet | 6 | [plan](8-api-fiches.md) |
| `9-gabarits` |  | complet | 6 | [plan](9-gabarits.md) |
| `10-habillage` | 4, 5, 20 | complet | 9 | [plan](10-habillage.md) |
| `11-editeur` | 20 | complet | 8 | [plan](11-editeur.md) |
| `12-ecrans-articles` | 6, 10, 11 | complet | 9 | [plan](12-ecrans-articles.md) |
| `13-ecrans-pages` | 7, 10, 11 | complet | 8 | [plan](13-ecrans-pages.md) |
| `14-ecrans-fiches` | 8, 10 | complet | 9 | [plan](14-ecrans-fiches.md) |
| `15-ecrans-parametres` | 10 | complet | 8 | [plan](15-ecrans-parametres.md) |
| `16-maintenance` | 4, 5, 10 | complet | 9 | [plan](16-maintenance.md) |
| `17-textes-legaux` |  | complet | 4 | [plan](17-textes-legaux.md) |
| `18-ouverture` | tous les autres | complet | 8 | [plan](18-ouverture.md) |
| `19-contenus-federation` | 1, 3 | api | 5 | [plan](19-contenus-federation.md) |
| `20-saisie` | 9 | complet | 4 | [plan](20-saisie.md) |

Un seul lot à la fois régénère `apps/api/openapi.yaml` et `apps/web/src/api/schema.d.ts` : 5, 6, 7, puis 8.

## Suivi

L'avancement se lit dans les issues GitHub (étiquette `devteam:administration`) et dans la section « Avancement » de chaque plan. Aucun état n'est recopié ici.

## Exceptions aux actions à risque

Demandée au porteur au lancement ; sans son accord, le lot 16 s'arrête avant cette étape : `compose.apps.yml`, une seule ligne, la surveillance du service `web`, qui ouvre aujourd'hui `/` et déclarerait le conteneur malsain pendant une maintenance. Elle lira l'adresse de santé du site.
