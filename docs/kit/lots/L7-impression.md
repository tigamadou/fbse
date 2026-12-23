# L7 · Impression (affiches)

**Dépend de :** L2, L3

Générer des affiches A4 / A5 noir et blanc depuis les pages tournoi, communauté, lieu et team.

## Pages et écrans

### Affiches
- Source : `design/source/Affiches.dc.html`
- Capture : `design/screens/L7-impression/Affiches.jpg`
- Écrans : Affiches imprimables — générateur (A4 · A5)
- Variantes : 37a · Tournoi · A4 portrait ; 37b · Communauté · A5 « Rejoignez-nous » (format par défaut) ; 37c · Lieu · A5 à coller dans le cybercafé ; 37d · Team · affiche de recrutement A4 ; 37e · Tournoi · A5 (table d'accueil)
- Composants importés : QR
- Note de maquette : Entièrement en noir et blanc (sigle FBSE en noir) pour toute imprimante. QR ≥ ¼ de la surface de la page, zone de silence incluse, toujours doublé du lien en clair. Échelle : 1 px = 1 pt (A4 595 × 842, A5 420 × 595) ; QR imprimé ≈ 12,7 cm sur A4 et 9,2 cm sur A5.

## Composants à créer ou compléter

- p-poster (feuille de style @media print, @page A4/A5, QR ≥ ¼ de page, lien court en clair)

## Données

réutilise Tournoi, Communauté, Lieu, Team.

## Critères d'acceptation

- [ ] Impression correcte sur imprimante noir et blanc ; export PDF identique
- [ ] Rendu fidèle aux captures en 375, 768, 1024, 1440 px (et 1920 px pour les pages pleine largeur)
- [ ] Aucune valeur de style en dur hors `apps/web/src/styles/abstracts/_tokens.scss` ; aucune classe ni dépendance de framework CSS
- [ ] HTML valide, contraste AA, focus visible, utilisable au clavier
