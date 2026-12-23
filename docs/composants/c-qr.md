# c-qr

- **Rôle** : QR code d'une adresse, lisible à l'écran ; le même dessin sert aux fichiers téléchargés
- **Code** : `apps/web/src/composants/Qr/` ; générateur : `apps/web/src/qr/`
- **Pages** : partage et QR plein écran ; démonstration : `/demo/composants/c-qr`
- **Lot** : Fondations, lot 8 · **Statut** : fait

`Qr` est un composant **serveur** : il insère le SVG de `qrSvg(adresse)`, sans JavaScript dans le navigateur.

| Propriété | Valeurs | Défaut |
| --- | --- | --- |
| `adresse` | adresse complète, `http(s)://` compris | obligatoire |
| `taille` | côté maximal en px ; jamais moins de 120 | obligatoire |
| `nom` | texte de `role="img"`, par exemple « QR code vers fbse.bj/t/otk3 » (`dictionnaires/qr.*`, clé `nom`) | obligatoire |

- **Le lien court en clair est à la charge de l'appelant** : le composant ne l'affiche pas.
- **Dessin** : `#141414` sur blanc, même sur fond sombre ; correction H ; 4 modules de silence ; sigle « FBSE » en tracé
  sur une pastille blanche centrale.
- **Largeur** : un conteneur plus étroit que `taille` réduit le code.
- **Fichiers** : `qrSvg(adresse)` rend le SVG, `qrPng(adresse, taille)` le PNG (`apps/web/src/qr/generer.ts`), côté
  serveur seulement.
