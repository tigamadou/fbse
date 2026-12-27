import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { VenueDirectory } from '@/composants/VenueDirectory/VenueDirectory';
import { choisir } from '@/i18n/dictionnaire';
import lieuxEn from '@/i18n/dictionnaires/lieux.en';
import lieuxFr from '@/i18n/dictionnaires/lieux.fr';
import { estLangue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { LIEUX } from './donnees';

type Proprietes = { params: Promise<{ langue: string }> };

const textesDe = { fr: lieuxFr, en: lieuxEn };
/** Un lieu sans page : son nom n'est pas un lien */
const adresse = (slug: string) => (slug === 'ferme' ? undefined : '#');

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const titre = choisir(langue, textesDe).legende;

  return metadonnees({ langue, chemin: '/demo/composants/c-venue-directory', titre, indexer: false });
}

export default async function DemoAnnuaireLieux({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { legende, demo } = choisir(langue, textesDe);

  return (
    <PageDemo titre={legende} langue={langue}>
      <Exemple titre={demo.annuaire.liste}>
        <VenueDirectory langue={langue} lieux={LIEUX} adresse={adresse} />
      </Exemple>
      <Exemple titre={demo.annuaire.vide}>
        <VenueDirectory langue={langue} lieux={[]} adresse={adresse} />
      </Exemple>
    </PageDemo>
  );
}
