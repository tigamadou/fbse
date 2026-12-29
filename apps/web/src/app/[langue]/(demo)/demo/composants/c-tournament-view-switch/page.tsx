import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { TournamentViewSwitch } from '@/composants/TournamentViewSwitch/TournamentViewSwitch';
import { choisir } from '@/i18n/dictionnaire';
import habillageEn from '@/i18n/dictionnaires/habillage.en';
import habillageFr from '@/i18n/dictionnaires/habillage.fr';
import { estLangue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';

type Proprietes = { params: Promise<{ langue: string }> };

const CHEMIN = '/demo/composants/c-tournament-view-switch';
const textesDe = { fr: habillageFr, en: habillageEn };

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, textesDe).demo.vues;

  return metadonnees({ langue, chemin: CHEMIN, titre, indexer: false });
}

export default async function DemoBasculeTournois({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre, liste, calendrier } = choisir(langue, textesDe).demo.vues;

  return (
    <PageDemo titre={titre} langue={langue}>
      <Exemple titre={liste}>
        <TournamentViewSwitch langue={langue} vue="liste" parametres={{}} />
      </Exemple>
      <Exemple titre={calendrier}>
        <TournamentViewSwitch langue={langue} vue="calendrier" parametres={{ departement: 'en-ligne' }} />
      </Exemple>
    </PageDemo>
  );
}
