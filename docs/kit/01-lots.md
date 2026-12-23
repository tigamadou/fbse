# Lots d'implémentation

> **L'ordre qui fait foi** est celui de la [conception d'ensemble](../superpowers/specs/2026-12-23-plateforme-fbse-v1-design.md),
> § 4. Le tableau ci-dessous est celui du kit d'origine : il sert à retrouver les pages de chaque lot.

Ordre du kit. Un lot ne dépend que des lots précédents ; chaque lot se livre complet (desktop + mobile + états).

| Ordre | Lot | Pages | Dépend de |
|---|---|---|---|
| 1 | [L0 · Fondations](lots/L0-fondations.md) | Design System, SiteHeader, SiteFooter, QR | aucune |
| 2 | [L1 · Accueil et actualités](lots/L1-accueil-actualites.md) | Accueil, Actualites | L0 |
| 3 | [L2 · Compétitions](lots/L2-competitions.md) | Tournois, Tournoi, Bracket, Match, Circuits, Résultats et Classements | L0, L1 (cartes) |
| 4 | [L3 · Base (annuaires et fiches)](lots/L3-base.md) | Jeux, Joueurs, Profil Joueur, Teams, Lieux, Communautés | L0, L2 (lignes de match, cartes) |
| 5 | [L4 · Fédération](lots/L4-federation.md) | Federation, Selections, Partenaires et Contact | L0 |
| 6 | [L5 · Compte et inscription](lots/L5-compte-inscription.md) | Compte, Inscription QR | L0, L3 (profil joueur) |
| 7 | [L6 · Utilitaires](lots/L6-utilitaires.md) | Recherche et 404, Legal | tous les lots de contenu |
| 8 | [L7 · Impression (affiches)](lots/L7-impression.md) | Affiches | L2, L3 |
| 9 | [A · Panel d'administration](lots/A-admin.md) | AdminSidebar, Admin Tableau de bord, Admin Parametres | L0 (tokens, formulaires, tableaux) |

Le panel d'administration (A) ne dépend que de L0 : il peut être mené en parallèle des lots L1 à L7.
