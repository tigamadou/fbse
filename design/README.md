# Référence de design (ne pas modifier)

> Les visuels de jeux (`jeu-*.jpg`) ne sont pas versionnés : la page Accueil s'ouvre sans eux.

- `screens/<lot>/*.jpg` : captures pleine page de chaque maquette. Desktop à gauche, mobile (375 px) à droite, variantes et états en dessous, avec leurs libellés.
- `source/*.dc.html` : sources des maquettes. Chaque fichier contient :
  - le balisage dans `<x-dc>` avec styles en ligne (référence exacte des tailles, couleurs, espacements) ;
  - une syntaxe de gabarit : `{{ valeur }}`, `<sc-for list="{{ items }}" as="i">` (boucle), `<sc-if value="{{ cond }}">` (condition), `<dc-import name="SiteHeader">` (composant importé = autre fichier `.dc.html`) ;
  - un `<script type="text/x-dc">` dont `renderVals()` renvoie les **données fictives** et les gestionnaires d'interaction (onglets, filtres, carrousels).
- Ces fichiers ne sont pas du code de production : ils servent à lire l'intention. Ne pas copier les styles en ligne tels quels, les traduire en tokens et classes BEM.

Pour les ouvrir dans un navigateur : `cd design/source && python3 -m http.server 8000` puis http://localhost:8000/Accueil.dc.html (nécessite Internet pour charger React depuis unpkg).
