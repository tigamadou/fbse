# A · Panel d'administration

**Dépend de :** L0 (tokens, formulaires, tableaux)

Back-office : menu latéral, tableau de bord et paramètres de la plateforme (desktop 1440 px).

## Pages et écrans

### AdminSidebar
- Source : `design/source/AdminSidebar.dc.html`
- Capture : `design/screens/A-admin/AdminSidebar.jpg`

### Admin Tableau de bord
- Source : `design/source/Admin Tableau de bord.dc.html`
- Capture : `design/screens/A-admin/Admin Tableau de bord.jpg`
- Écrans : Administration — Tableau de bord
- Composants importés : AdminSidebar
- Note de maquette : Vue d'ensemble pour les administrateurs : chiffres clés et tendances sur la période choisie (7 j, 30 j, 90 j, 12 mois), file des éléments à traiter, compétitions en cours et à venir, joueurs par jeu, activité récente. Desktop 1440 px. Données fictives.

### Admin Parametres
- Source : `design/source/Admin Parametres.dc.html`
- Capture : `design/screens/A-admin/Admin Parametres.jpg`
- Écrans : Administration — Paramètres de la plateforme
- Composants importés : AdminSidebar
- Note de maquette : Six onglets : général et identité, utilisateurs et rôles, compétitions et jeux, inscriptions et mineurs, notifications, maintenance. Les champs, interrupteurs et cases sont fonctionnels ; toute modification active « Enregistrer ». Desktop 1440 px. Données fictives.

## Composants à créer ou compléter

- c-admin-sidebar (noire, groupes, élément actif, pastilles de compteur, carte utilisateur)
- c-kpi-card (valeur, évolution colorée + texte)
- c-line-chart SVG (une série, survol avec ligne verticale et infobulle, table de données alternative)
- c-bar-list (barres horizontales étiquetées)
- c-queue (éléments à traiter, urgence = icône + texte, jamais la couleur seule)
- c-data-table admin, c-segmented (période), c-switch (role="switch"), c-permission-matrix, c-save-bar (modifications non enregistrées)

## Données

Administrateur, Rôle, Permission, Paramètre, Journal d'activité, Signalement, Réclamation, Demande d'affiliation.

## Critères d'acceptation

- [ ] Graphiques accessibles (titre, description, tableau de données)
- [ ] Paramètres : bouton Enregistrer actif seulement après modification, annulation possible
- [ ] Rendu fidèle aux captures en 375, 768, 1024, 1440 px (et 1920 px pour les pages pleine largeur)
- [ ] Aucune valeur de style en dur hors `apps/web/src/styles/abstracts/_tokens.scss` ; aucune classe ni dépendance de framework CSS
- [ ] HTML valide, contraste AA, focus visible, utilisable au clavier
