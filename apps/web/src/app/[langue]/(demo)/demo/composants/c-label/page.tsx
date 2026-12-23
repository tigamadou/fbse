import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { Label } from '@/composants/Label/Label';
import { choisir } from '@/i18n/dictionnaire';
import cartesEn from '@/i18n/dictionnaires/cartes.en';
import cartesFr from '@/i18n/dictionnaires/cartes.fr';
import { estLangue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';

type Proprietes = { params: Promise<{ langue: string }> };

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr: cartesFr, en: cartesEn }).demo.label;

  return metadonnees({ langue, chemin: '/demo/composants/c-label', titre, indexer: false });
}

const TYPES = ['officiel', 'communautaire'] as const;

export default async function DemoLabel({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = choisir(langue, { fr: cartesFr, en: cartesEn }).demo.label;

  return (
    <PageDemo titre={textes.titre} langue={langue}>
      <Exemple titre={textes.encadre}>
        <div className="c-demo__rangee">
          {TYPES.map((type) => (
            <Label key={type} type={type} langue={langue} />
          ))}
        </div>
      </Exemple>
      <Exemple titre={textes.dense}>
        <div className="c-demo__rangee">
          {TYPES.map((type) => (
            <Label key={type} type={type} langue={langue} dense />
          ))}
        </div>
      </Exemple>
    </PageDemo>
  );
}
