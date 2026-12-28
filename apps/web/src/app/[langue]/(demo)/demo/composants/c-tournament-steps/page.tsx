import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { TournamentSteps } from '@/composants/TournamentSteps/TournamentSteps';
import { choisir } from '@/i18n/dictionnaire';
import ficheTournoiEn from '@/i18n/dictionnaires/fiche-tournoi.en';
import ficheTournoiFr from '@/i18n/dictionnaires/fiche-tournoi.fr';
import { estLangue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { tournoi } from '../c-tournament-header/donnees';

type Proprietes = { params: Promise<{ langue: string }> };

const textesDe = { fr: ficheTournoiFr, en: ficheTournoiEn };

const LONG = 'Texte fictif très long pour éprouver la mise en page. '.repeat(3).slice(0, 160);

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, textesDe).demo.etapes;

  return metadonnees({ langue, chemin: '/demo/composants/c-tournament-steps', titre, indexer: false });
}

export default async function DemoDerouleTournoi({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = choisir(langue, textesDe).demo.etapes;
  // Les textes de démonstration sont en français
  const lang = langue === 'fr' ? undefined : 'fr';
  const exemples = {
    trois: tournoi().deroule,
    six: Array.from({ length: 6 }, (_, rang) => ({
      titre: `Étape ${rang + 1} — ${'MotSansEspace'.repeat(rang === 0 ? 6 : 1)}`,
      phrase: LONG,
      horaire: '10 h 00 – 13 h 30',
    })),
  };

  return (
    <PageDemo titre={textes.titre} langue={langue}>
      {(['trois', 'six'] as const).map((cas) => (
        <Exemple key={cas} titre={textes[cas]}>
          <div data-cas={cas}>
            <TournamentSteps etapes={exemples[cas]} lang={lang} />
          </div>
        </Exemple>
      ))}
    </PageDemo>
  );
}
