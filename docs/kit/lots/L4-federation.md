# L4 · Fédération

**Dépend de :** L0

Pages institutionnelles : présentation, bureau et organisation, textes officiels, équipes nationales et fiche sélection, partenaires, contact.

## Pages et écrans

### Federation
- Source : `design/source/Federation.dc.html`
- Capture : `design/screens/L4-federation/Federation.jpg`
- Écrans : 5.23 — Textes officiels ; 5.22 — Bureau et organisation ; 5.21 — Présentation de la fédération
- Variantes : 24a · Desktop · 1440 px ; 24b · Mobile · 375 px ; 23a · Desktop · 1440 px ; 23b · Mobile · 375 px ; 22a · Desktop · 1440 px ; 22b · Mobile · 375 px
- Composants importés : SiteFooter, SiteHeader
- Note de maquette : Recherche et filtre par famille fonctionnels. Pas de QR : page de téléchargement, pas d'entité à partager hors ligne.
- Note de maquette : Page éditoriale aérée : sigle FBSE une seule fois, citation mise en valeur, frise verticale, implantation sur les 12 départements (carte à remplacer par la vraie géographie).

### Selections
- Source : `design/source/Selections.dc.html`
- Capture : `design/screens/L4-federation/Selections.jpg`
- Écrans : 5.25 — Fiche sélection nationale · Tekken 8 Open ; 5.24 — Équipes nationales
- Variantes : 26a · Desktop · 1440 px ; 26b · Mobile · 375 px ; 25a · Desktop · 1440 px ; 25b · Mobile · 375 px
- Composants importés : SiteFooter, SiteHeader
- Note de maquette : Bloc « Méthode de sélection » mis en avant pour couper court aux contestations. Bouton Partager (QR fbse.bj/s/tk8) pour dossiers de presse.
- Note de maquette : La page la plus patriotique : le sigle FBSE y revient en élément graphique (une seule fois), posé seul sur un bandeau anthracite uni. Sélecteurs de jeu et de catégorie fonctionnels.

### Partenaires et Contact
- Source : `design/source/Partenaires et Contact.dc.html`
- Capture : `design/screens/L4-federation/Partenaires et Contact.jpg`
- Écrans : 5.27 — Contact ; 5.26 — Partenaires
- Variantes : 28a · Desktop · 1440 px ; 28b · Mobile · 375 px ; 27a · Desktop · 1440 px ; 27b · Mobile · 375 px
- Composants importés : QR, SiteFooter, SiteHeader
- Note de maquette : Formulaire fonctionnel : l'objet « Signalement » ou « Presse » adapte les champs ; validation à l'envoi. QR vers cette page pour les cartes de visite du bureau. FAQ en accordéon.
- Note de maquette : Logos en niveaux de gris qui reprennent leur couleur au survol (les emplacements foncent au survol). Groupés du plus institutionnel au plus local.

## Composants à créer ou compléter

- c-timeline (frise verticale)
- c-org-chart / c-member-card
- c-document-list (recherche, filtre par famille, téléchargement)
- c-selection-card, c-method-block
- c-partner-grid (niveaux de gris, couleur au survol)
- c-contact-form (champs selon l'objet : Presse, Partenariat, Signalement…), c-accordion (FAQ)

## Données

Membre du bureau, Commission, Ligue départementale, Document officiel, Sélection nationale, Partenaire, Message de contact.

## Critères d'acceptation

- [ ] Formulaire de contact validé côté client et serveur, champs conditionnels
- [ ] Documents téléchargeables avec taille et format
- [ ] Rendu fidèle aux captures en 375, 768, 1024, 1440 px (et 1920 px pour les pages pleine largeur)
- [ ] Aucune valeur de style en dur hors `apps/web/src/styles/abstracts/_tokens.scss` ; aucune classe ni dépendance de framework CSS
- [ ] HTML valide, contraste AA, focus visible, utilisable au clavier
