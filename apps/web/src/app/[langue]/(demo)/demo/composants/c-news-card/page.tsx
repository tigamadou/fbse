import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { ArticleResume, Categorie } from '@/api/contenus';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { NewsCard } from '@/composants/NewsCard/NewsCard';
import { choisir } from '@/i18n/dictionnaire';
import accueilCartesEn from '@/i18n/dictionnaires/accueil-cartes.en';
import accueilCartesFr from '@/i18n/dictionnaires/accueil-cartes.fr';
import { estLangue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { imageDemo } from '../c-photo/images';
import './demo-news-card.scss';

type Proprietes = { params: Promise<{ langue: string }> };

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr: accueilCartesFr, en: accueilCartesEn }).demo.actualite;

  return metadonnees({ langue, chemin: '/demo/composants/c-news-card', titre, indexer: false });
}

// Un seul mot de 40 caractères : il doit se couper plutôt que de déborder
const MOT_LONG = 'Kpakpatokpakpatokpakpatokpakpatokpakpato';
const VARIANTES = ['accueil', 'liste', 'ligne', 'liee'] as const;
const SIZES = '(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw';

export default async function DemoCarteActualite({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = choisir(langue, { fr: accueilCartesFr, en: accueilCartesEn }).demo.actualite;
  const article = (categorie: Categorie, numero: 1 | 2 | 3): ArticleResume => ({
    slug: 'demo',
    categorie,
    titre: textes.article,
    chapo: textes.chapo,
    langue,
    publie_le: '2026-10-24T09:00:00Z',
    minutes: 3,
    image: imageDemo(numero),
  });
  const commun = { langue, sizes: SIZES, href: '#actualite' };

  return (
    <PageDemo titre={textes.titre} langue={langue}>
      {VARIANTES.map((variante) => (
        <Exemple key={variante} titre={textes[variante]}>
          <div className="p-demo-news-card__grille" data-cas={variante}>
            <NewsCard {...commun} variante={variante} article={article('selection', 1)} />
            <NewsCard {...commun} variante={variante} article={article('competition', 2)} href={undefined} />
          </div>
        </Exemple>
      ))}
      <Exemple titre={textes.sansImage}>
        <div className="p-demo-news-card__grille">
          <NewsCard {...commun} article={{ ...article('institution', 1), image: null }} />
          <NewsCard {...commun} variante="ligne" article={{ ...article('communaute', 1), image: null }} />
        </div>
      </Exemple>
      <Exemple titre={textes.nonTraduit}>
        <div className="p-demo-news-card__grille">
          {/* Toujours en français : en anglais, la carte marque la langue du texte */}
          <NewsCard
            {...commun}
            variante="liste"
            article={{
              ...article('competition', 3),
              langue: 'fr',
              titre: accueilCartesFr.demo.actualite.article,
              chapo: accueilCartesFr.demo.actualite.chapo,
            }}
          />
        </div>
      </Exemple>
      <Exemple titre={textes.longs}>
        <div className="p-demo-news-card__grille">
          {VARIANTES.map((variante) => (
            <NewsCard
              key={variante}
              {...commun}
              variante={variante}
              article={{ ...article('selection', 2), titre: MOT_LONG, chapo: MOT_LONG }}
            />
          ))}
        </div>
      </Exemple>
    </PageDemo>
  );
}
