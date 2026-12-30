import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { tournoisDuJour } from '@/api/calendrier';
import { CalendarDay } from '@/composants/CalendarDay/CalendarDay';
import { textesDe } from '@/composants/Calendar/tournoi';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { estLangue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { OCTOBRE, tournoi } from '../c-calendar/donnees';
import './demo.scss';

type Proprietes = { params: Promise<{ langue: string }> };

const NOM_LONG = 'Troisième étape de l’Open national fictif des jeux de combat à Abomey-Calavi, 2026';
const CHARGE = Array.from({ length: 8 }, (_, i) =>
  tournoi({
    slug: `long-${i}`,
    nom: i % 2 ? NOM_LONG : 'MotSansEspace'.repeat(6),
    lieu: i % 2 ? `Grande salle fictive des sports et de la culture, Abomey-Calavi` : 'LieuSansEspace'.repeat(5),
    statut: (['a-venir', 'en-cours', 'termine', 'annule'] as const)[i % 4],
    fin: i % 3 ? '2026-10-10' : '2026-10-12',
  }),
);

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = textesDe(langue).demo.day;

  return metadonnees({ langue, chemin: '/demo/composants/c-calendar-day', titre, indexer: false });
}

export default async function DemoJour({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = textesDe(langue).demo.day;
  const cas = { deux: tournoisDuJour(OCTOBRE, '2026-10-10'), vide: [], charge: CHARGE };

  return (
    <PageDemo titre={textes.titre} langue={langue}>
      <p>{textes.mention}</p>
      {(['deux', 'vide', 'charge'] as const).map((cle) => (
        <Exemple key={cle} titre={textes[cle]}>
          <div data-cas={cle} className="p-demo-jour">
            <CalendarDay langue={langue} jour="2026-10-10" tournois={cas[cle]} adresse={(slug) => `#${slug}`} />
          </div>
        </Exemple>
      ))}
    </PageDemo>
  );
}
