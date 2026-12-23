import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PageDemo } from '@/composants/Demo/Demo';
import { HeroCarousel } from '@/composants/HeroCarousel/HeroCarousel';
import { choisir } from '@/i18n/dictionnaire';
import carrouselEn from '@/i18n/dictionnaires/carrousel.en';
import carrouselFr from '@/i18n/dictionnaires/carrousel.fr';
import { estLangue, localiser } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { articlesDemo, CAS } from './articles';
import './demo-hero-carousel.scss';

type Proprietes = { params: Promise<{ langue: string }> };

const CHEMIN = '/demo/composants/c-hero-carousel';
const textes = { fr: carrouselFr, en: carrouselEn };

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, textes).demo;

  return metadonnees({ langue, chemin: CHEMIN, titre, indexer: false });
}

/** Un seul carrousel par page, choisi par `?cas=` : il porte le `h1` de la page qui l'emploie. */
export default async function DemoCarrousel({
  params,
  searchParams,
}: Proprietes & { searchParams: Promise<{ cas?: string | string[] }> }) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const demande = (await searchParams).cas;
  const cas = CAS.find((c) => c === demande) ?? 'cinq';
  const { titre, choix, cas: noms } = choisir(langue, textes).demo;
  const articles = articlesDemo(cas, langue);
  // Des adresses qui répondent : la démonstration n'a aucun lien mort
  const adresse = (suite: string) => localiser(langue, `${CHEMIN}?${suite}`);
  const liens = cas !== 'sans-lien';

  return (
    <PageDemo titre={titre} langue={langue}>
      <nav className="p-demo-carrousel__choix" aria-label={choix}>
        {CAS.map((c) => (
          <a key={c} href={adresse(`cas=${c}`)} aria-current={c === cas ? 'page' : undefined}>
            {noms[c]}
          </a>
        ))}
      </nav>
      <div className="p-demo-carrousel">
        <HeroCarousel
          articles={articles}
          langue={langue}
          adresses={
            liens
              ? {
                  articles: articles.map((_, rang) => adresse(`article=${rang + 1}`)),
                  toutes: adresse('cas=cinq'),
                }
              : { articles: [] }
          }
          presentation={
            liens ? { voirCompetitions: adresse('vers=competitions'), explorerBase: adresse('vers=base') } : {}
          }
        />
      </div>
    </PageDemo>
  );
}
