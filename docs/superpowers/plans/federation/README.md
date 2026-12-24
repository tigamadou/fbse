# Mission Fédération

Spec : [2b · Fédération](../../specs/2026-12-24-2b-federation.md) ; son § 16 fixe les lots, les contrats et les arbitrages. Branche de
la mission : `feature/federation`, partie de `develop`. Une PR par lot vers cette branche, puis une PR finale vers `develop`, que seul
le porteur fusionne.

## Graphe

| Lot | Attend | Profil | Tâches | Plan |
|---|---|---|---|---|
| `1-courriel-api` |  | api | 6 | [plan](1-courriel-api.md) |
| `2-outils-web` |  | web | 5 | [plan](2-outils-web.md) |
| `3-institution-api` |  | api | 7 | [plan](3-institution-api.md) |
| `4-textes-api` |  | api | 6 | [plan](4-textes-api.md) |
| `5-selections-api` |  | api | 9 | [plan](5-selections-api.md) |
| `6-partenaires-api` |  | api | 4 | [plan](6-partenaires-api.md) |
| `7-contact-api` | 1 | api | 8 | [plan](7-contact-api.md) |
| `8-presentation` | 2, 3 | complet | 7 | [plan](8-presentation.md) |
| `9-bureau` | 2, 3 | complet | 6 | [plan](9-bureau.md) |
| `10-textes` | 2, 4 | complet | 6 | [plan](10-textes.md) |
| `11-selections` | 2, 5 | complet | 7 | [plan](11-selections.md) |
| `12-fiche-selection` | 11 | complet | 6 | [plan](12-fiche-selection.md) |
| `13-partenaires` | 2, 6 | complet | 4 | [plan](13-partenaires.md) |
| `14-contact` | 2, 7 | complet | 7 | [plan](14-contact.md) |
| `15-ouverture` | 8, 9, 10, 12, 13, 14 | complet | 4 | [plan](15-ouverture.md) |

## Suivi

L'avancement se lit dans les issues GitHub (étiquette `devteam:federation`) et dans la section « Avancement » de chaque plan. Aucun
état n'est recopié ici.

## Exceptions aux actions à risque

Demandées au porteur au lancement ; sans son accord, les tâches concernées s'arrêtent.

1. Lot 1 : dans `compose.apps.yml`, option `-B` de la commande du service `worker` (tâches périodiques), et réseau `infra` plus
   variable `AGENT_LOT` pour le service `e2e` (lecture des e-mails de test).
2. Lot 8 : téléchargement unique de `ne_10m_admin_1_states_provinces.geojson` (Natural Earth v5.1.2, domaine public, 40 726 851 octets)
   depuis `raw.githubusercontent.com`, hors du dépôt.
