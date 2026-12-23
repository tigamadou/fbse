import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { Bloc } from '@/api/contenus';
import { ArticleBody } from '@/composants/ArticleBody/ArticleBody';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { choisir } from '@/i18n/dictionnaire';
import { formaterNombre } from '@/i18n/formats';
import { estLangue, type Langue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { imageDemo } from '../c-photo/images';
import { en, fr } from './textes';

type Proprietes = { params: Promise<{ langue: string }> };

const CHEMIN = '/demo/composants/c-article-body';
// Données fictives de la maquette
const JOUEURS = [
  ['1', 'Zangbéto', 'Ouémé', 1284],
  ['2', 'Kpakpato', 'Littoral', 1210],
  ['3', 'Ayaba', 'Atlantique', 917],
  ['4', 'Mawuena', 'Mono', 804],
] as const;

/** Les blocs de l'article de la maquette (écran 30a), dans son ordre. */
function complet({ article, colonnes }: typeof fr, langue: Langue): Bloc[] {
  return [
    {
      type: 'paragraphe',
      texte: [
        { texte: article.ouverture },
        { texte: article.competition, gras: true },
        { texte: article.epreuve },
        { texte: article.jeu, italique: true },
        { texte: article.selection },
      ],
    },
    { type: 'intertitre', niveau: 2, texte: article.intertitreListe },
    { type: 'paragraphe', texte: [{ texte: article.classement }, { texte: article.ecrire, lien: '/contact' }] },
    { type: 'citation', texte: [{ texte: article.citation }], auteur: article.auteur },
    { type: 'intertitre', niveau: 3, texte: article.intertitrePreparation },
    { type: 'liste', numerotee: false, elements: article.preparation.map((texte) => [{ texte }]) },
    {
      type: 'tableau',
      colonnes: [
        { titre: colonnes.rang, alignement: 'gauche' },
        { titre: colonnes.joueur, alignement: 'gauche' },
        { titre: colonnes.departement, alignement: 'gauche' },
        { titre: colonnes.points, alignement: 'droite' },
      ],
      lignes: [...JOUEURS, ['5', article.remplacant, 'Ouémé', 788] as const].map(
        ([rang, joueur, departement, points]) => [rang, joueur, departement, formaterNombre(points, langue)],
      ),
    },
    {
      type: 'image',
      image: imageDemo(1),
      description: article.description,
      legende: article.legende,
      credit: article.credit,
    },
    {
      type: 'paragraphe',
      texte: [
        { texte: article.recours },
        { texte: article.reglement, lien: 'https://example.com' },
        { texte: article.ou },
        { texte: article.adresse, lien: 'mailto:contact@example.com' },
        { texte: article.fin },
      ],
    },
  ];
}

function casLimites({ limites }: typeof fr): Bloc[] {
  return [
    { type: 'paragraphe', texte: [{ texte: limites.motLong }] },
    { type: 'liste', numerotee: true, elements: limites.etapes.map((texte) => [{ texte }]) },
    { type: 'citation', texte: [{ texte: limites.citation }], auteur: '' },
    {
      type: 'tableau',
      colonnes: limites.colonnes.map((titre) => ({ titre, alignement: 'gauche' })),
      lignes: [limites.ligne],
    },
    { type: 'image', image: imageDemo(2), description: '', legende: '', credit: '' },
    // Lien interdit, qu'un enregistrement refuse : le site n'en fait pas un lien non plus
    { type: 'paragraphe', texte: [{ texte: limites.lienRefuse, lien: 'javascript:alert(1)' }] },
  ];
}

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr, en });

  return metadonnees({ langue, chemin: CHEMIN, titre, indexer: false });
}

export default async function DemoCorpsArticle({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = choisir(langue, { fr, en });

  return (
    <PageDemo titre={textes.titre} langue={langue}>
      <Exemple titre={textes.exemples.complet}>
        <div data-testid="complet">
          <ArticleBody blocs={complet(textes, langue)} langue={langue} />
        </div>
      </Exemple>
      <Exemple titre={textes.exemples.limites}>
        <div data-testid="limites">
          <ArticleBody blocs={casLimites(textes)} langue={langue} />
        </div>
      </Exemple>
    </PageDemo>
  );
}
