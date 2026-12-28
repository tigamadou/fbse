import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { tournoisDuJour } from '@/api/calendrier';
import { Agenda } from '@/composants/Agenda/Agenda';
import { CalendarDay } from '@/composants/CalendarDay/CalendarDay';
import { Calendar } from '@/composants/Calendar/Calendar';
import { textesDe } from '@/composants/Calendar/tournoi';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { estLangue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { DECEMBRE, OCTOBRE } from '../c-calendar/donnees';
import './demo.scss';

type Proprietes = { params: Promise<{ langue: string }> };

const adresse = (slug: string) => `#${slug}`;

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = textesDe(langue).demo.agenda;

  return metadonnees({ langue, chemin: '/demo/composants/c-agenda', titre, indexer: false });
}

export default async function DemoAgenda({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = textesDe(langue).demo.agenda;

  return (
    <PageDemo titre={textes.titre} langue={langue}>
      <p>{textes.mention}</p>
      <Exemple titre={textes.octobre}>
        <div data-cas="octobre">
          <Agenda langue={langue} calendrier={OCTOBRE} depuis="2026-10-10" adresse={adresse} />
        </div>
      </Exemple>
      <Exemple titre={textes.decembre}>
        <div data-cas="decembre">
          <Agenda langue={langue} calendrier={DECEMBRE} depuis="2026-12-01" adresse={adresse} />
        </div>
      </Exemple>
      <Exemple titre={textes.ensemble}>
        <div data-cas="ensemble" className="p-demo-calendrier">
          <Calendar
            langue={langue}
            calendrier={OCTOBRE}
            jour="2026-10-10"
            adresse={adresse}
            adresseJour={(jour) => `#jour-${jour}`}
          />
          <CalendarDay
            langue={langue}
            jour="2026-10-10"
            tournois={tournoisDuJour(OCTOBRE, '2026-10-10')}
            adresse={adresse}
          />
          <Agenda langue={langue} calendrier={OCTOBRE} depuis="2026-10-01" adresse={adresse} />
        </div>
      </Exemple>
    </PageDemo>
  );
}
