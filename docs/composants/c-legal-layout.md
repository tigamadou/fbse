# `c-legal-layout`

Gabarit commun des quatre pages légales : sélecteur de document, version, sommaire, articles, impression (écrans 36a
et 36b).

- **Code** : `apps/web/src/composants/LegalLayout/` (`LegalLayout.tsx`, `Sommaire.tsx`, `courant.ts`,
  `BoutonImpression.tsx`, `date.ts`, `legal-layout.scss`) ; types dans `apps/web/src/api/legal.ts`
- **Textes** : `apps/web/src/i18n/dictionnaires/legal.{fr,en}.ts` (dont les quatre titres longs, `titres`)
- **Démonstration** : `/demo/composants/c-legal-layout?etat=provisoire|validee|non-traduite|longue|article-unique`,
  un état par affichage (le gabarit porte le seul `h1` et des ancres)
- **Pages** : `/mentions-legales`, `/cgu`, `/confidentialite`, `/protection-des-mineurs`
- **Lot** : 3-gabarit-legal (mission pages légales)

## Signature

```ts
LegalLayout(p: {
  langue: Langue;                 // langue de la page
  version: VersionLegale;         // types de `@/api/legal`
  documents: { cle: CleLegale; href: string }[];   // sélecteur, dans l'ordre ; adresses déjà localisées
  adresse: string;                // adresse publique complète, imprimée
  contact?: string;               // adresse localisée du formulaire ; absente, l'encadré est masqué
}): ReactNode;

formaterJour(jour: string, langue: Langue): string; // « 1er juin 2026 », « 24 December 2026 », en UTC
```

Composant serveur : il rend tout le contenu de `<main>`, fil d'Ariane compris ; le `<main>` est posé par la page.
Deux composants clients : `Sommaire` et `BoutonImpression`, qui reçoivent leurs textes en propriétés.

## Comportements

- **Sélecteur** : `c-category-filter`, des liens, la page courante marquée. `c-category-filter` ne fait pas défiler la
  rangée jusqu'à la pastille active : sur petit écran, elle peut être hors de vue à l'arrivée.
- **Bandeau** : affiché et imprimé si `version.provisoire`. Encadré et texte, ni rouge ni jaune.
- **Langues** : version anglaise, mention « La version française fait foi » ; version non traduite, `c-lang-notice` à
  la place, `lang="fr"` sur le texte et les listes du sommaire. Les liens d'un article suivent la langue de la page.
- **Sommaire** : une seule navigation, deux variantes dont une seule est affichée : `details` replié sous 1024 px,
  colonne qui reste à l'écran au-delà. L'ancre d'un article est sa clé (`#vos-droits`). L'article en cours porte
  `aria-current="location"` (règle dans `courant.ts`), avec fond, liseré et graisse.
- **Sans JavaScript** : contenu, sélecteur et sommaire fonctionnent ; ni marque, ni bouton d'impression.
- **Bouton d'impression** : le serveur ne rend pas de bouton, mais un gabarit invisible du même dessin
  (`c-legal-layout__place`) : sa place, largeur comprise, est tenue avant l'hydratation, rien ne bouge quand il apparaît.
- **Impression** : le bouton ouvre la fenêtre du navigateur. La feuille porte le sigle, le titre, la version, la date,
  le bandeau, les mentions de langue, le texte et l'adresse ; ni habillage, ni fil d'Ariane, ni sélecteur, ni
  sommaire, ni bouton, ni encadré de contact. Un titre d'article n'est pas laissé seul en bas de page. L'en-tête et le
  pied de page du site sont masqués à l'impression sur **toutes** les pages.

## Écarts avec la maquette

- Numéros d'article et de sommaire en `$color-ink-3` : le gris de la maquette n'atteint pas 4,5:1 sur blanc.
- Titres en Rajdhani capitales, un seul bouton « Imprimer ou enregistrer en PDF », date et version à toutes les
  largeurs (spec 2c, § 4).
