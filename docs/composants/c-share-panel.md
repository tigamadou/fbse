# c-share-panel

- **Rôle** : bouton « Partager » et son panneau pour un lien court : QR, lien à copier, cinq canaux, téléchargement du QR,
  plein écran
- **Code** : `apps/web/src/composants/SharePanel/`
- **Pages** : tout contenu qui a un lien court ; démonstration : `/demo/composants/c-share-panel`
- **Lot** : Fondations, `9-partage` · **Statut** : fait

```ts
SharePanel(p: { lien: LienCourt; langue: Langue })   // composant serveur
```

`lien` vient de `lireLien` (`api/liens.ts`) : n'afficher le composant que si la lecture donne `etat: 'ok'`. Les adresses
du QR, de la copie et des canaux se composent avec `SITE_URL`.

- **Ordre des blocs** : titre et nom du contenu, QR, lien et « Copier », WhatsApp, Facebook, X, Telegram, Email,
  téléchargement du QR (PNG, SVG), plein écran. Le bouton d'affiche attend la spec 7b.
- **Largeur** : modale de 480 px à partir de 768 px (QR de 240 px), feuille en bas en dessous (QR de 200 px).
- **Copier** : « Copié » pendant 2 secondes, annoncé aux lecteurs d'écran. Si le navigateur refuse ou n'a pas de
  presse-papiers, l'adresse complète est sélectionnée dans le champ.
- **Sans JavaScript** : « Partager » est un lien vers la page plein écran. Ctrl, Cmd ou Maj avec le clic gardent ce lien.

## Textes par préfixe

Dans `i18n/dictionnaires/partage.fr.ts` et `partage.en.ts`, clé `prefixes`. Une spec qui livre un préfixe y ajoute son
entrée dans les deux langues ; sans entrée, le texte général sert (« Partager », « Scannez pour ouvrir la page »).

```ts
prefixes: {
  i: { titre: "Partager le lien d'inscription", invitation: 'Scannez pour vous inscrire' },
},
```

## Autour du composant

- **Plein écran** : `/qr/<préfixe>/<code>` (et `/en/qr/…`), non indexée ; un code inconnu ou supprimé renvoie vers le lien
  court.
- **Fichiers** : `/qr/<préfixe>/<code>.svg` et `.png` (1024 px), nommés `fbse-<préfixe>-<code>.<extension>`.
