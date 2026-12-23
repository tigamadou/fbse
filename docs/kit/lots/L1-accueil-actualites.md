# L1 · Accueil et actualités

**Dépend de :** L0

La page d'accueil complète (référence 1920 px) et le module actualités (liste filtrable + article).

## Pages et écrans

### Accueil
- Source : `design/source/Accueil.dc.html`
- Capture : `design/screens/L1-accueil-actualites/Accueil.jpg`
- Écrans : Écran de référence 1 / 4 — Accueil
- Variantes : 1a · Desktop · 1920 px (contenu max 1440 px) ; 1b · Mobile · 375 px
- Composants importés : SiteFooter, SiteHeader
- Note de maquette : Hero plein écran : carrousel de 5 slides (fédération, direct, inscriptions, sélection, institution) avec transition en balayage diagonal, zoom lent sur l'image, titre à effet glitch léger, onglets de navigation avec barre de progression et compteur. Défilement automatique toutes les 6,5 s, cliquable. Interface monochrome ; vert et rouge uniquement comme accents de statut. Photos du carrousel : Unsplash (licence libre). Logos de jeux, photos et logos partenaires sont des emplacements provisoires remplaçables sans toucher la mise en page.

### Actualites
- Source : `design/source/Actualites.dc.html`
- Capture : `design/screens/L1-accueil-actualites/Actualites.jpg`
- Écrans : 5.29 — Article d'actualité ; 5.28 — Actualités
- Variantes : 30a · Desktop · 1440 px ; 30b · Mobile · 375 px ; 29a · Desktop · 1440 px ; 29b · Mobile · 375 px
- Composants importés : QR, SiteFooter, SiteHeader
- Note de maquette : Colonne de lecture de 680 px, styles définis pour intertitres, citation, liste, tableau, image légendée. Partage collant à gauche avec accès au QR pour les reprises imprimées. Bloc vers le tournoi lié en bas.
- Note de maquette : Filtres par catégorie fonctionnels.

## Composants à créer ou compléter

- c-hero-carousel : 5 slides plein écran, image en fond avec dégradé, transition en balayage diagonal, zoom lent, titre à léger effet glitch, onglets numérotés avec barre de progression, compteur 01/05, flèches, autoplay 6,5 s (pause au survol et au focus, désactivé si prefers-reduced-motion)
- c-news-card : photo 16:10 avec étiquette de catégorie, titre Rajdhani capitales ; zoom de la photo au survol uniquement (pas de soulèvement)
- c-stat-tile : section noire, cartes à équerres en coin, compteur animé à l'entrée dans l'écran (IntersectionObserver)
- c-competition-card : photo + statut « En cours » / « À venir », titre seul (section sur fond gris)
- c-games-coverflow : jeu actif centré et agrandi, panneaux latéraux pivotés en 3D, défilement auto 3,8 s en boucle, pause au survol, inclinaison + reflet au survol du panneau actif, fond de section = image floutée du jeu actif ; clic sur le panneau actif → page du jeu
- c-join-benefits : « Pourquoi nous rejoindre », 6 avantages à icône, bouton « Nous rejoindre »
- c-community-card (bannière jeu, avatar, membres, plateformes) ; c-logo-row (associations affiliées, partenaires) ; article : colonne 680 px, partage collant

## Données

Actualité (catégorie, titre, chapô, corps, photo, date, temps de lecture, tournoi lié), Slide hero (titre, sur-titre, texte, 2 CTA, image), Chiffres clés.

## Critères d'acceptation

- [ ] Accueil fidèle à la capture en 375 et 1920 px, contenu limité à 1440 px
- [ ] Carrousel et coverflow utilisables au clavier, annoncés aux lecteurs d'écran (aria-roledescription, aria-live poli)
- [ ] Aucune animation si prefers-reduced-motion
- [ ] Filtres d'actualités fonctionnels sans rechargement
- [ ] Rendu fidèle aux captures en 375, 768, 1024, 1440 px (et 1920 px pour les pages pleine largeur)
- [ ] Aucune valeur de style en dur hors `apps/web/src/styles/abstracts/_tokens.scss` ; aucune classe ni dépendance de framework CSS
- [ ] HTML valide, contraste AA, focus visible, utilisable au clavier
