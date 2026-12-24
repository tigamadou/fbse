# c-hero-carousel

- **Rôle** : articles en vedette en tête de l'accueil, un à la fois ; sans article, présentation de la fédération
- **Code** : `apps/web/src/composants/HeroCarousel/`
- **Pages** : accueil ; démonstration : `/demo/composants/c-hero-carousel?cas=cinq|un|aucun|sans-photo|longs|sans-lien`
- **Lot** : Accueil et actualités, `9-carrousel` · **Statut** : fait

```ts
HeroCarousel(p: { articles: ArticleResume[]; langue: Langue; adresses: { articles: string[]; toutes?: string };
  presentation: { voirCompetitions?: string; explorerBase?: string } })
```

**Le composant porte le `h1` de la page**, qui n'en ajoute aucun : la page qui l'emploie, API injoignable comprise, lui
passe `articles={[]}`.

- **Trois états** : aucun article, présentation de la fédération (`h1` visible, photo de `public/accueil/`) ; un article,
  image fixe sans commandes ; au moins deux, carrousel complet. Avec des articles, le `h1` est caché visuellement et les
  titres d'articles sont des `h2`.
- **Photo de la présentation** : `apps/web/public/accueil/presentation-*.webp`, tirée de `design/img/hero-1.jpg`
  (Unsplash · lesha tuman, LltQTIsNbT8 ; Licence Unsplash, usage libre). Image de maquette, « à remplacer avant mise en
  ligne » (`design/img/CREDITS.md`) : elle est montrée sur l’accueil tant qu’aucun article n’est en vedette, API en panne
  comprise. Remplacer les fichiers et ajuster les dimensions dans `presentation.ts`.
- **Adresses** : `adresses.articles` est alignée sur `articles`. Une adresse absente (tableau vide ou court) ou `toutes`
  absent : pas de bouton, jamais de lien mort. De même pour les deux boutons de la présentation.
- **Photos** : une seule est demandée à l'ouverture ; la suivante 1,5 s avant d'être montrée, sauf en pause ; les photos
  vues restent en place. Sans photo : fond anthracite.
- **Défilement** : 6,5 s par article (`useDefilement`) ; suspendu au survol, au focus visible, onglet du navigateur
  caché ; le bouton pause tient jusqu'à la relance.
- **Clavier** : liens de l'article affiché, un bouton par article (`aria-current`), pause, puis flèches à partir de
  1024 px. Les articles non affichés sont `inert`. Seul un changement voulu par le visiteur est annoncé.
- **Doigt** : balayage horizontal d’au moins 50 px (au moins deux articles) ; le défilement vertical et le zoom à deux
  doigts restent libres.
- **Langue** : un article non traduit porte `lang` sur son titre et son chapô.
- **Sans JavaScript** : le premier article et ses liens ; aucun bouton.
- **Mouvement réduit** : ni défilement, ni animation, ni bouton pause ; les commandes changent toujours l'image.
- **Textes longs** : titre et chapô coupés à trois lignes.
- **Très étroit** (sous 360 px) : le compteur est masqué, les zones tactiles restent à 44 px.
- **Traits** : celui de l’article courant est plus clair que les autres, et reste marqué quand la barre est vide ; sous
  1024 px il est aussi plus épais (4 px contre 2). Les autres restent à 3:1 au moins sur le fond (WCAG 1.4.11).
