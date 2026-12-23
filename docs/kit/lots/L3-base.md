# L3 · Base (annuaires et fiches)

**Dépend de :** L0, L2 (lignes de match, cartes)

Les pages encyclopédiques permanentes : jeux, joueurs, profil joueur, teams, lieux, communautés.

## Pages et écrans

### Jeux
- Source : `design/source/Jeux.dc.html`
- Capture : `design/screens/L3-base/Jeux.jpg`
- Écrans : 5.12 — Page jeu · Tekken 8 ; 5.11 — Liste des jeux
- Variantes : 14a · Desktop · 1440 px ; 14b · Mobile · 375 px ; 13a · Desktop · 1440 px ; 13b · Mobile · 375 px · 2 colonnes
- Composants importés : SiteFooter, SiteHeader
- Note de maquette : Chaque bloc a son lien « Voir tout ». Le règlement fédéral du jeu est téléchargeable dès l'en-tête. Bouton Partager → QR vers fbse.bj/g/tk8.

### Joueurs
- Source : `design/source/Joueurs.dc.html`
- Capture : `design/screens/L3-base/Joueurs.jpg`
- Écrans : 5.13 — Annuaire des joueurs
- Variantes : 15a · Desktop · 1440 px ; 15b · Mobile · 375 px
- Composants importés : SiteFooter, SiteHeader
- Note de maquette : Interactif : recherche par pseudo, tri par colonne (clic sur l'en-tête), bascule Tableau / Cartes, index alphabétique latéral. Réglage « État » dans Tweaks pour voir le chargement (squelettes) et l'erreur.

### Profil Joueur
- Source : `design/source/Profil Joueur.dc.html`
- Capture : `design/screens/L3-base/Profil Joueur.jpg`
- Écrans : Écran de référence 3 / 4 — Profil joueur
- Variantes : 3a · Desktop · 1440 px ; 3b · Mobile · 375 px ; 3c · QR plein écran · « me trouver »
- Composants importés : QR, SiteFooter, SiteHeader
- Note de maquette : Page encyclopédique permanente. Les onglets sont cliquables (Palmarès, Tournois, Matchs, Teams). Réglage « Profil réclamé » dans Tweaks pour voir le bandeau des profils créés par un organisateur. Le vainqueur d'un match se lit par la graisse, pas par la couleur.

### Teams
- Source : `design/source/Teams.dc.html`
- Capture : `design/screens/L3-base/Teams.jpg`
- Écrans : 5.16 — Page team · Cotonou Titans [CTN] ; 5.15 — Annuaire des teams
- Variantes : 17a · Desktop · 1440 px ; 17b · Mobile · 375 px ; 16a · Desktop · 1440 px ; 16b · Mobile · 375 px
- Composants importés : SiteFooter, SiteHeader
- Note de maquette : L'historique des passages est la valeur encyclopédique de la page : tableau complet avec entrées et sorties. Le panneau Partager propose en plus l'« Affiche de recrutement » (voir lot affiches).
- Note de maquette : Grille de cartes par défaut, bascule vers le tableau (fonctionnelle), tri par nom, palmarès ou ancienneté.

### Lieux
- Source : `design/source/Lieux.dc.html`
- Capture : `design/screens/L3-base/Lieux.jpg`
- Écrans : 5.18 — Fiche lieu · Cyber Akpakpa ; 5.17 — Annuaire des lieux · carte + liste
- Variantes : 19a · Desktop · 1440 px ; 19b · Mobile · 375 px ; 18a · Desktop · 1440 px ; 18b · Mobile · 375 px · bascule carte / liste
- Composants importés : QR, SiteFooter, SiteHeader
- Note de maquette : Bouton Partager → QR vers la fiche (fbse.bj/l/akp) ; l'affiche A5 « Ce lieu accueille des tournois officiels FBSE » est le format par défaut (lot affiches).
- Note de maquette : Survolez une ligne pour mettre en évidence son marqueur (et inversement). La carte est un emplacement : à brancher sur un fond OpenStreetMap monochrome. Mobile : bascule Carte / Liste.

### Communautés
- Source : `design/source/Communautés.dc.html`
- Capture : `design/screens/L3-base/Communautés.jpg`
- Écrans : 5.20 — Fiche communauté · Tekken Cotonou + partage multi-QR ; 5.19 — Annuaire des communautés
- Variantes : 21a · Desktop · 1440 px ; 21b · Mobile · 375 px · jonction pleine largeur ; 21c · Panneau Partager · multi-QR (desktop) ; 20a · Desktop · 1440 px ; 20b · Mobile · 375 px
- Composants importés : QR, SiteFooter, SiteHeader
- Note de maquette : Le panneau de partage (21c) propose un QR par plateforme de jonction en plus du QR vers la fiche : sélecteur fonctionnel, le QR et le lien changent. L'affiche A5 « Rejoignez-nous » est le format par défaut.
- Note de maquette : Sur chaque carte : bouton « Rejoindre » et petite icône QR qui ouvre directement le code en modale, sans passer par la fiche (cliquez-la pour essayer).

## Composants à créer ou compléter

- c-directory (recherche, tri par colonne, bascule tableau/cartes, index alphabétique, squelettes, erreur)
- c-profile-header (identité, QR « me trouver » plein écran, bandeau profil réclamé)
- c-history-table (passages en team)
- c-map-list (carte OpenStreetMap monochrome + liste synchronisées, bascule mobile)
- c-join-links (un QR par plateforme : WhatsApp, Discord…)

## Données

Jeu, Joueur, Team, Appartenance (historique), Lieu, Communauté, Lien de jonction.

## Critères d'acceptation

- [ ] Chaque fiche a son lien court et son QR (fbse.bj/j/…, /e/…, /l/…, /k/…)
- [ ] Annuaire joueurs : tri, recherche et bascule fonctionnels ; états chargement/erreur
- [ ] Rendu fidèle aux captures en 375, 768, 1024, 1440 px (et 1920 px pour les pages pleine largeur)
- [ ] Aucune valeur de style en dur hors `apps/web/src/styles/abstracts/_tokens.scss` ; aucune classe ni dépendance de framework CSS
- [ ] HTML valide, contraste AA, focus visible, utilisable au clavier
