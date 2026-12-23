# L0 · Fondations

**Dépend de :** aucune

Poser la base commune : tokens, polices, reset, conteneur, en-tête, pied de page, composant QR et kit de composants du Design System. Aucun lot de pages ne commence avant la validation de L0.

## Pages et écrans

### Design System
- Source : `design/source/Design System.dc.html`
- Capture : `design/screens/L0-fondations/Design System.jpg`
- Écrans : Planche de design system — FBSE
- Composants importés : QR

### SiteHeader
- Source : `design/source/SiteHeader.dc.html`
- Capture : `design/screens/L0-fondations/SiteHeader.jpg`

### SiteFooter
- Source : `design/source/SiteFooter.dc.html`
- Capture : `design/screens/L0-fondations/SiteFooter.jpg`

### QR
- Source : `design/source/QR.dc.html`
- Capture : `design/screens/L0-fondations/QR.jpg`

## Composants à créer ou compléter

- c-button (principal, secondaire, tertiaire ; repos, survol, focus, désactivé)
- c-chip / c-badge de statut (À venir, Inscriptions ouvertes, En cours/En direct, Terminé, Annulé) et puces de filtres actifs
- c-site-header (desktop : sigle FBSE, navigation, recherche, FR/EN, Connexion, Créer un compte ; mobile : sigle, recherche, menu burger)
- c-site-footer (fond noir pleine largeur, contenu 1440, 4 colonnes de liens, barre basse, réseaux, FR/EN)
- c-qr (rendu SVG d'un vrai QR via une librairie de génération légère ou côté serveur, sigle au centre, zone de silence, lien court en clair)
- c-share-panel (modale desktop / feuille mobile : QR, lien court + Copier, canaux WhatsApp en premier, téléchargement QR et affiche)
- c-card (joueur, team, tournoi), c-match-row, c-podium
- c-tabs, c-form (champ, select, case, interrupteur, erreurs), c-table (tri, lignes alternées), c-pagination
- c-skeleton (chargement), c-empty-state, c-error-state

## Données

aucune entité ; données fictives dans une page de démonstration, route `/demo/composants`.

## Critères d'acceptation

- [ ] `make lint` et la construction du web passent sans erreur ni avertissement
- [ ] La route `/demo/composants` affiche chaque composant et chaque état de la planche Design System
- [ ] En-tête et pied de page identiques aux captures en 375 / 1440 / 1920 px ; contenu centré dans 1440 px, fonds pleine largeur
- [ ] Navigation clavier complète de l'en-tête, menu mobile accessible (aria-expanded, piège de focus)
- [ ] Rendu fidèle aux captures en 375, 768, 1024, 1440 px (et 1920 px pour les pages pleine largeur)
- [ ] Aucune valeur de style en dur hors `apps/web/src/styles/abstracts/_tokens.scss` ; aucune classe ni dépendance de framework CSS
- [ ] HTML valide, contraste AA, focus visible, utilisable au clavier
