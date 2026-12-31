import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { Camp } from '@/api/resultats';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { FinalStandings } from '@/composants/FinalStandings/FinalStandings';
import { choisir } from '@/i18n/dictionnaire';
import { estLangue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { EXEMPLES } from './donnees';
import { en, fr } from './textes';

type Proprietes = { params: Promise<{ langue: string }> };

const CHEMIN = '/demo/composants/c-final-standings';

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr, en });

  return metadonnees({ langue, chemin: CHEMIN, titre, indexer: false });
}

/** Les liens de la démonstration restent sur la page. */
const adresseCamp = (camp: Camp) => ('slug' in camp ? `#${camp.slug}` : undefined);

export default async function DemoClassementFinal({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = choisir(langue, { fr, en });
  const cas = Object.keys(EXEMPLES) as (keyof typeof EXEMPLES)[];

  return (
    <PageDemo titre={textes.titre} langue={langue}>
      {cas.map((nom) => (
        <Exemple key={nom} titre={textes.exemples[nom]}>
          <div data-cas={nom}>
            <FinalStandings places={EXEMPLES[nom]} langue={langue} adresseCamp={adresseCamp} />
          </div>
        </Exemple>
      ))}
    </PageDemo>
  );
}
