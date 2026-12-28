import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Calendar } from '@/composants/Calendar/Calendar';
import { textesDe } from '@/composants/Calendar/tournoi';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { estLangue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { CHARGE, DECEMBRE, LONGS, OCTOBRE, SANS_LIEN } from './donnees';

type Proprietes = { params: Promise<{ langue: string }> };

const CAS = [
  { cas: 'octobre', cle: 'octobre', calendrier: OCTOBRE, jour: '2026-10-10' },
  { cas: 'decembre', cle: 'decembre', calendrier: DECEMBRE, jour: '2026-12-31' },
  { cas: 'charge', cle: 'charge', calendrier: CHARGE, jour: '2026-10-10' },
  { cas: 'longs', cle: 'longs', calendrier: LONGS, jour: '2026-10-09' },
  { cas: 'sans-lien', cle: 'sansLien', calendrier: SANS_LIEN, jour: '2026-10-10' },
] as const;

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = textesDe(langue).demo.calendar;

  return metadonnees({ langue, chemin: '/demo/composants/c-calendar', titre, indexer: false });
}

export default async function DemoCalendrier({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = textesDe(langue).demo.calendar;

  return (
    <PageDemo titre={textes.titre} langue={langue}>
      <p>{textes.mention}</p>
      {CAS.map(({ cas, cle, calendrier, jour }) => (
        <Exemple key={cas} titre={textes[cle]}>
          <div data-cas={cas}>
            <Calendar
              langue={langue}
              calendrier={calendrier}
              jour={jour}
              adresse={cas === 'sans-lien' ? () => undefined : (slug) => `#${slug}`}
              adresseJour={(j) => `#jour-${j}`}
            />
          </div>
        </Exemple>
      ))}
    </PageDemo>
  );
}
