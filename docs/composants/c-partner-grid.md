# c-partner-grid

- **Rôle** : les partenaires de la fédération, groupés par niveau
- **Code** : `apps/web/src/composants/PartnerGrid/`
- **Pages** : partenaires ; démonstration : `/demo/composants/c-partner-grid`
- **Lot** : Fédération, partenaires · **Statut** : fait

`PartnerGrid({ niveaux, langue })` : `niveaux` tel que le rend `lirePartenaires`. Composant serveur, sans JavaScript.

- Les niveaux et les partenaires sont montrés dans l'ordre reçu. Un niveau sans partenaire est ignoré ; aucun niveau
  rempli : rien.
- Avec un lien, toute la carte est ce lien (même onglet) et porte « Site officiel ».
- Logo décoratif, le nom écrit dessous le nomme ; sans logo, le nom prend sa place, une seule fois.
- Logo en niveaux de gris, en couleur au survol et au focus, sans transition.
- Description omise si vide ; marquée `lang` quand elle est servie dans une autre langue que la page. La mention
  « non traduit » revient à la page.
- Colonnes : 2 ; 3 dès `md` ; 4 dès `lg` pour les partenaires officiels et locaux.
- Titres `h2` (niveaux) et `h3` (partenaires).
