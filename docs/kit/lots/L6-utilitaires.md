# L6 · Utilitaires

**Dépend de :** tous les lots de contenu

Recherche globale, page 404 et gabarit unique des pages légales.

## Pages et écrans

### Recherche et 404
- Source : `design/source/Recherche et 404.dc.html`
- Capture : `design/screens/L6-utilitaires/Recherche et 404.jpg`
- Écrans : 5.35 — Page 404 ; 5.30 — Recherche globale
- Variantes : 35a · Desktop · 1440 px ; 35b · Mobile · 375 px ; 34a · Desktop · 1440 px ; 34b · Mobile · 375 px
- Composants importés : SiteFooter, SiteHeader
- Note de maquette : Sigle FBSE en gris clair, message court, recherche, quatre raccourcis. Pas de QR, pas d'humour appuyé.
- Note de maquette : Interactif : tapez dans la barre (« kpa », « cotonou », « tekken »…), les groupes et compteurs se recalculent ; onglets par type. Un terme sans résultat (ex. « tekan ») montre l'état « aucun résultat » avec correction orthographique.

### Legal
- Source : `design/source/Legal.dc.html`
- Capture : `design/screens/L6-utilitaires/Legal.jpg`
- Écrans : 5.34 — Gabarit de page légale
- Variantes : 36a · Desktop · 1440 px ; 36b · Mobile · 375 px · sommaire repliable
- Composants importés : SiteFooter, SiteHeader
- Note de maquette : Un seul gabarit pour mentions légales, CGU, confidentialité et protection des mineurs (sélecteur de document fonctionnel). Sommaire collant, articles numérotés, date de mise à jour en évidence, impression / PDF. Pas de QR.

## Composants à créer ou compléter

- c-search-results (groupes par type, compteurs, onglets, correction « tekan » → « tekken », état vide)
- c-404
- c-legal-layout (sommaire collant, articles numérotés, date de mise à jour, impression)

## Données

Index de recherche transversal ; Page légale (type, version, date, articles).

## Critères d'acceptation

- [ ] Recherche à la frappe avec debounce, accessible (role=search, résultats annoncés)
- [ ] Rendu fidèle aux captures en 375, 768, 1024, 1440 px (et 1920 px pour les pages pleine largeur)
- [ ] Aucune valeur de style en dur hors `apps/web/src/styles/abstracts/_tokens.scss` ; aucune classe ni dépendance de framework CSS
- [ ] HTML valide, contraste AA, focus visible, utilisable au clavier
