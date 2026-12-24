import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { Timeline } from '@/composants/Timeline/Timeline';
import { choisir } from '@/i18n/dictionnaire';
import federationEn from '@/i18n/dictionnaires/federation.en';
import federationFr from '@/i18n/dictionnaires/federation.fr';
import { estLangue, type Langue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';

type Proprietes = { params: Promise<{ langue: string }> };

const textesDe = (langue: Langue) => choisir(langue, { fr: federationFr, en: federationEn }).demo.frise;

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();

  return metadonnees({ langue, chemin: '/demo/composants/c-timeline', titre: textesDe(langue).titre, indexer: false });
}

const MOIS = [
  ['fondation', '2024-05'],
  ['agrement', '2024-11'],
  ['assemblee', '2025-03'],
  ['affiliation', '2025-06'],
  ['championnat', '2025-12'],
  ['reglement', '2026-09'],
] as const;

export default async function DemoFrise({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = textesDe(langue);
  const dates = MOIS.map(([cle, mois]) => ({ mois, langue, ...textes.dates[cle] }));

  return (
    <PageDemo titre={textes.titre} langue={langue}>
      <Exemple titre={textes.six}>
        <Timeline dates={dates} langue={langue} />
      </Exemple>
      <Exemple titre={textes.une}>
        <Timeline dates={dates.slice(0, 1)} langue={langue} />
      </Exemple>
      <Exemple titre={textes.long}>
        <Timeline dates={[{ ...dates[0]!, titre: textes.titreLong }]} langue={langue} />
      </Exemple>
    </PageDemo>
  );
}
