import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { TournamentRules } from '@/composants/TournamentRules/TournamentRules';
import { choisir } from '@/i18n/dictionnaire';
import ficheTournoiEn from '@/i18n/dictionnaires/fiche-tournoi.en';
import ficheTournoiFr from '@/i18n/dictionnaires/fiche-tournoi.fr';
import { estLangue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { tournoi } from '../c-tournament-header/donnees';

type Proprietes = { params: Promise<{ langue: string }> };

const textesDe = { fr: ficheTournoiFr, en: ficheTournoiEn };

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, textesDe).demo.reglement;

  return metadonnees({ langue, chemin: '/demo/composants/c-tournament-rules', titre, indexer: false });
}

export default async function DemoReglementTournoi({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = choisir(langue, textesDe).demo.reglement;
  const { reglement } = tournoi();
  const exemples = {
    complet: reglement,
    points: { ...reglement, document: null },
    document: { ...reglement, points: [] },
  };

  return (
    <PageDemo titre={textes.titre} langue={langue}>
      {(['complet', 'points', 'document'] as const).map((cas) => (
        <Exemple key={cas} titre={textes[cas]}>
          <div data-cas={cas}>
            <TournamentRules reglement={exemples[cas]} langue={langue} lang={langue === 'fr' ? undefined : 'fr'} />
          </div>
        </Exemple>
      ))}
    </PageDemo>
  );
}
