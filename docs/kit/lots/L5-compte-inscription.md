# L5 · Compte et inscription

**Dépend de :** L0, L3 (profil joueur)

Connexion, inscription, réclamation de profil et inscription sur place par QR (parcours terrain prioritaire, 3G).

## Pages et écrans

### Compte
- Source : `design/source/Compte.dc.html`
- Capture : `design/screens/L5-compte-inscription/Compte.jpg`
- Écrans : 5.33 — Réclamation de profil + QR de réclamation ; 5.32 — Inscription (parcours standard) ; 5.31 — Connexion
- Variantes : 33a · Desktop · 1440 px ; 33b · Mobile · 375 px ; 33c · QR de réclamation · écran organisateur ; 32a · Desktop · 1440 px ; 32b · Confirmation · mobile ; 31a · Desktop · 1440 px ; 31b · Mobile · 375 px
- Composants importés : QR, SiteFooter, SiteHeader
- Note de maquette : Les quatre états de la demande se parcourent avec le sélecteur au-dessus de l'écran desktop. L'écran 33c est montré par l'organisateur sur place : pseudo en très grand au-dessus du QR pour éviter toute confusion entre deux joueurs.
- Note de maquette : Même traitement que la connexion. La variante « Inscription via QR » est dans Inscription QR. Le bloc responsable légal apparaît quand la date indique un mineur (réglage « Mineur » dans Tweaks).
- Note de maquette : Page centrée, sigle FBSE seul en haut, aucune promesse commerciale. Soumettez avec un champ vide pour voir l'état d'erreur.

### Inscription QR
- Source : `design/source/Inscription QR.dc.html`
- Capture : `design/screens/L5-compte-inscription/Inscription QR.jpg`
- Écrans : Écran de référence 4 / 4 — Inscription via QR (parcours terrain)
- Variantes : 4d · Confirmation · après envoi
- Note de maquette : Parcours : l'organisateur montre le QR (2e) → le joueur scanne → formulaire pré-rempli → confirmation. Aucune image, aucune police décorative : la page doit charger en 3G. Les formulaires sont fonctionnels : tapez un pseudo (« kpakpato » est déjà pris), un mot de passe, ou changez la date de naissance pour faire apparaître le bloc mineur.

## Composants à créer ou compléter

- c-auth-card (centrée, sigle seul)
- c-password-meter, c-pseudo-check (pseudo pris : « kpakpato »)
- c-guardian-block (responsable légal si mineur)
- c-claim-status (envoyée, en examen, acceptée, refusée) + écran organisateur pseudo + QR

## Données

Compte, Responsable légal, Réclamation, Inscription à un tournoi.

## Critères d'acceptation

- [ ] Inscription QR utilisable en 3G : aucune image, poids de page minimal
- [ ] Bloc mineur affiché selon la date de naissance, règles d'âge lues dans les paramètres (A-admin)
- [ ] Rendu fidèle aux captures en 375, 768, 1024, 1440 px (et 1920 px pour les pages pleine largeur)
- [ ] Aucune valeur de style en dur hors `apps/web/src/styles/abstracts/_tokens.scss` ; aucune classe ni dépendance de framework CSS
- [ ] HTML valide, contraste AA, focus visible, utilisable au clavier
