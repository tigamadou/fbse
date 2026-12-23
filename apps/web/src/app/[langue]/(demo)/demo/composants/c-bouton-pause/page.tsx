import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { choisir } from '@/i18n/dictionnaire';
import defilementEn from '@/i18n/dictionnaires/defilement.en';
import defilementFr from '@/i18n/dictionnaires/defilement.fr';
import { estLangue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { Demonstration } from './Demonstration';
import './demo-bouton-pause.scss';

type Proprietes = { params: Promise<{ langue: string }> };

const textes = { fr: defilementFr, en: defilementEn };

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, textes).demo;

  return metadonnees({ langue, chemin: '/demo/composants/c-bouton-pause', titre, indexer: false });
}

export default async function DemoBoutonPause({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { pause, reprendre, demo } = choisir(langue, textes);
  const libelles = { pause, reprendre, precedent: demo.precedent, suivant: demo.suivant };
  const images = [1, 2, 3].map((n) => demo.image(n, 3));

  return (
    <PageDemo titre={demo.titre} langue={langue}>
      <Exemple titre={demo.clair}>
        <Demonstration libelles={libelles} images={images} />
      </Exemple>
      <Exemple titre={demo.sombre} sombre>
        <Demonstration libelles={libelles} images={images} />
      </Exemple>
    </PageDemo>
  );
}
