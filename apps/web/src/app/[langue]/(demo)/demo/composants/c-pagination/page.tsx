import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import type { Parametres } from '@/composants/FilterChips/adresse';
import { lirePage } from '@/composants/Pagination/pages';
import { Pagination } from '@/composants/Pagination/Pagination';
import { choisir } from '@/i18n/dictionnaire';
import { estLangue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { en, fr } from './textes';

type Proprietes = { params: Promise<{ langue: string }>; searchParams: Promise<Parametres> };

const CHEMIN = '/demo/composants/c-pagination';
const TOTAL = 4812;
const PAR_PAGE = 5;
const CAS = [
  { cle: 'aucun', total: 0, page: 1 },
  { cle: 'une-page', total: 3, page: 1 },
  { cle: 'premiere', total: TOTAL, page: 1 },
  { cle: 'milieu', total: TOTAL, page: 480 },
  { cle: 'derniere', total: TOTAL, page: 963 },
  { cle: 'nom-long', total: TOTAL, page: 4 },
] as const;

export async function generateMetadata({ params }: Pick<Proprietes, 'params'>): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr, en });

  return metadonnees({ langue, chemin: CHEMIN, titre, indexer: false });
}

export default async function DemoPagination({ params, searchParams }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre, exemples, noms } = choisir(langue, { fr, en });
  const parametres = await searchParams;

  return (
    <PageDemo titre={titre} langue={langue}>
      <Exemple titre={exemples.adresse}>
        <div data-testid="adresse">
          <Pagination
            langue={langue}
            chemin={CHEMIN}
            parametres={parametres}
            page={lirePage(parametres, Math.ceil(TOTAL / PAR_PAGE))}
            parPage={PAR_PAGE}
            total={TOTAL}
            nomTotal={noms.joueurs}
          />
        </div>
      </Exemple>
      {CAS.map(({ cle, total, page }) => (
        <Exemple key={cle} titre={exemples[cle]}>
          <div data-testid={cle}>
            <Pagination
              langue={langue}
              chemin={CHEMIN}
              parametres={{}}
              page={page}
              parPage={PAR_PAGE}
              total={total}
              nomTotal={cle === 'nom-long' ? noms.long : noms.joueurs}
            />
          </div>
        </Exemple>
      ))}
    </PageDemo>
  );
}
