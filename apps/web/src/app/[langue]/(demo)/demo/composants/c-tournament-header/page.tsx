import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Button } from '@/composants/Button/Button';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { TournamentHeader } from '@/composants/TournamentHeader/TournamentHeader';
import { choisir } from '@/i18n/dictionnaire';
import ficheTournoiEn from '@/i18n/dictionnaires/fiche-tournoi.en';
import ficheTournoiFr from '@/i18n/dictionnaires/fiche-tournoi.fr';
import { estLangue, localiser } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { CAS_ENTETE } from './donnees';

type Proprietes = { params: Promise<{ langue: string }> };

const textesDe = { fr: ficheTournoiFr, en: ficheTournoiEn };
const CAS = ['complet', 'multi', 'annule', 'sobre', 'lieuSansFiche'] as const;

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, textesDe).demo.entete;

  return metadonnees({ langue, chemin: '/demo/composants/c-tournament-header', titre, indexer: false });
}

export default async function DemoEnteteTournoi({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { demo } = choisir(langue, textesDe);

  return (
    <PageDemo titre={demo.entete.titre} langue={langue}>
      {CAS.map((cas) => (
        <Exemple key={cas} titre={demo.entete[cas]}>
          <div data-cas={cas}>
            <TournamentHeader
              tournoi={CAS_ENTETE[cas]}
              langue={langue}
              partage={<Button variante="secondaire">{demo.partager}</Button>}
              agenda={localiser(langue, '/demo/composants/c-tournament-header')}
              adresseLieu={localiser(langue, '/demo/composants/c-venue-header')}
              adresseOrganisateur={localiser(langue, '/demo/composants/c-community-header')}
            />
          </div>
        </Exemple>
      ))}
    </PageDemo>
  );
}
