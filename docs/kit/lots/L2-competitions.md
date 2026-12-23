# L2 · Compétitions

**Dépend de :** L0, L1 (cartes)

Tout le parcours compétition : annuaire et calendrier, page tournoi, bracket, fiche match, circuits, résultats et classements.

## Pages et écrans

### Tournois
- Source : `design/source/Tournois.dc.html`
- Capture : `design/screens/L2-competitions/Tournois.jpg`
- Écrans : 5.2 — Annuaire des tournois ; 5.8 — Calendrier des compétitions
- Variantes : 7a · Desktop · 1440 px · vue liste ; 7b · Mobile · 375 px · cartes sur deux niveaux ; 8a · Desktop · 1440 px · vue mois ; 8b · Mobile · 375 px · agenda
- Composants importés : SiteFooter, SiteHeader
- Note de maquette : Filtres fonctionnels : puces de jeu, statut, label, recherche, tri. Les filtres actifs s'effacent un par un. Combinez des filtres sans résultat (ex. Clash Royale + En direct) pour voir l'état vide. Aucun QR ici : un annuaire filtré n'a pas vocation à être partagé hors ligne.
- Note de maquette : Les pastilles par jeu portent le code du jeu en monochrome plutôt que six couleurs, pour respecter le principe chromatique. Cliquez un jour pour ouvrir le panneau latéral. Mobile : agenda chronologique, intitulés de jour collants.

### Tournoi
- Source : `design/source/Tournoi.dc.html`
- Capture : `design/screens/L2-competitions/Tournoi.jpg`
- Écrans : Écran de référence 2 / 4 — Page tournoi + partage
- Variantes : 2a · Desktop · 1440 px · onglet Présentation ; 2b · Mobile · 375 px ; 2c · Panneau Partager · modale desktop ; 2d · Panneau Partager · feuille mobile ; 2e · QR plein écran · à montrer à l'accueil
- Composants importés : QR, SiteFooter, SiteHeader
- Note de maquette : Le bouton principal, la chip et le QR changent avec le statut (réglage « Statut » dans Tweaks). Inscriptions ouvertes : le QR pointe directement vers l'écran d'inscription (fbse.bj/i/…), pas vers la page. Le panneau Partager est le même composant partout : QR → lien en clair → canaux → téléchargements.

### Bracket
- Source : `design/source/Bracket.dc.html`
- Capture : `design/screens/L2-competitions/Bracket.jpg`
- Écrans : 5.4 — Bracket plein écran · élimination double, byes
- Variantes : 5a · Desktop · 1440 × 900 ; 5b · Mobile · 375 px · tour par tour ; 5c · Mode affichage · vidéoprojecteur 16:9 (sans barre d'outils)
- Composants importés : QR
- Note de maquette : Interactif : glissez pour déplacer, molette ou boutons pour zoomer, cliquez un match pour ouvrir le panneau de détail. Le vainqueur se lit par la graisse (perdant en gris), jamais par la couleur ; seul le rouge signale le match en direct. Les byes apparaissent en gris clair. En mobile, navigation tour par tour avec flèches.

### Match
- Source : `design/source/Match.dc.html`
- Capture : `design/screens/L2-competitions/Match.jpg`
- Écrans : 5.5 — Fiche match
- Variantes : 6a · Desktop · 1440 px ; 6b · Mobile · 375 px
- Composants importés : SiteFooter, SiteHeader
- Note de maquette : Face-à-face en grand, vainqueur marqué par la graisse et la mention « Vainqueur ». Pas de QR : une fiche match n'est pas une page d'entité à partager hors ligne.

### Circuits
- Source : `design/source/Circuits.dc.html`
- Capture : `design/screens/L2-competitions/Circuits.jpg`
- Écrans : 5.7 — Page circuit ; 5.6 — Annuaire des circuits, ligues et championnats
- Variantes : 10a · Desktop · 1440 px ; 10b · Mobile · 375 px ; 9a · Desktop · 1440 px ; 9b · Mobile · 375 px
- Composants importés : QR, SiteFooter, SiteHeader
- Note de maquette : Le QR du bouton Partager pointe vers le classement cumulé (fbse.bj/c/tk26), à projeter entre deux étapes. Les trois premiers sont distingués par un liseré métal et la graisse, sans aplat de couleur.

### Résultats et Classements
- Source : `design/source/Résultats et Classements.dc.html`
- Capture : `design/screens/L2-competitions/Résultats et Classements.jpg`
- Écrans : 5.10 — Classements nationaux ; 5.9 — Fil des résultats
- Variantes : 12a · Desktop · 1440 px ; 12b · Mobile · 375 px ; 11a · Desktop · 1440 px ; 11b · Mobile · 375 px
- Composants importés : SiteFooter, SiteHeader
- Note de maquette : Onglets de jeu fonctionnels. Podium au-dessus du tableau, évolution en flèches (▲ vert, ▼ rouge, = gris). Note de méthode en pied pour couper court aux contestations.
- Note de maquette : Flux antéchronologique groupé par jour, intitulés collants. Podium en trois lignes compactes par tournoi.

## Composants à créer ou compléter

- c-filter-bar (puces de jeu, statut, label, recherche, tri, puces actives effaçables, état vide)
- c-calendar (vue mois desktop + panneau du jour, agenda mobile à intitulés collants)
- c-tournament-header (statut, infos clés, CTA qui dépend du statut, QR)
- c-bracket (élimination double, byes, zoom/déplacement, mini-carte, panneau de détail, mode projection 16:9, navigation tour par tour en mobile)
- c-match-sheet (face-à-face, manches, historique)
- c-circuit-timeline, c-ranking-table (podium, flèches d'évolution, note de méthode)
- c-results-feed (groupé par jour, intitulés collants)

## Données

Tournoi, Phase, Match, Manche, Inscription, Circuit, Étape, Barème, Classement.

## Critères d'acceptation

- [ ] Statuts et CTA conformes (Inscriptions ouvertes → S'inscrire et QR vers /i/…)
- [ ] Bracket lisible sans couleur (vainqueur en gras), seul le direct en rouge
- [ ] Filtres combinables avec état vide
- [ ] Rendu fidèle aux captures en 375, 768, 1024, 1440 px (et 1920 px pour les pages pleine largeur)
- [ ] Aucune valeur de style en dur hors `apps/web/src/styles/abstracts/_tokens.scss` ; aucune classe ni dépendance de framework CSS
- [ ] HTML valide, contraste AA, focus visible, utilisable au clavier
