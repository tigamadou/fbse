import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { TournamentInfo } from '@/composants/TournamentInfo/TournamentInfo';
import { choisir } from '@/i18n/dictionnaire';
import ficheTournoiEn from '@/i18n/dictionnaires/fiche-tournoi.en';
import ficheTournoiFr from '@/i18n/dictionnaires/fiche-tournoi.fr';
import { estLangue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { tournoi } from '../c-tournament-header/donnees';

type Proprietes = { params: Promise<{ langue: string }> };

const textesDe = { fr: ficheTournoiFr, en: ficheTournoiEn };

/** 160 caractères, la borne d'un texte saisi */
const LONG = 'Texte fictif très long pour éprouver la mise en page. '.repeat(3).slice(0, 160);

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, textesDe).demo.infos;

  return metadonnees({ langue, chemin: '/demo/composants/c-tournament-info', titre, indexer: false });
}

export default async function DemoInformationsTournoi({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = choisir(langue, textesDe).demo.infos;
  const exemples = {
    complet: tournoi(),
    enLigne: tournoi({ en_ligne: true, lieu_accueil: null, accueil: '', materiel: '', spectateurs: '', cloture: null }),
    long: tournoi({ accueil: LONG, materiel: LONG, spectateurs: 'MotSansEspace'.repeat(12), participation: 2000 }),
  };

  return (
    <PageDemo titre={textes.titre} langue={langue}>
      {(['complet', 'enLigne', 'long'] as const).map((cas) => (
        <Exemple key={cas} titre={textes[cas]}>
          <div data-cas={cas}>
            <TournamentInfo tournoi={exemples[cas]} langue={langue} />
          </div>
        </Exemple>
      ))}
    </PageDemo>
  );
}
