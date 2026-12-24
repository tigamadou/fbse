import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { Photo } from '@/composants/Photo/Photo';
import { choisir } from '@/i18n/dictionnaire';
import { estLangue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { imageDemo } from './images';
import { en, fr } from './textes';
import './demo-photo.scss';

type Proprietes = { params: Promise<{ langue: string }> };

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr, en });

  return metadonnees({ langue, chemin: '/demo/composants/c-photo', titre, indexer: false });
}

export default async function DemoPhoto({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre, exemples, description } = choisir(langue, { fr, en });

  return (
    <PageDemo titre={titre} langue={langue}>
      <Exemple titre={exemples.differee}>
        <Photo image={imageDemo(1)} description={description} sizes="100vw" />
      </Exemple>
      <Exemple titre={exemples.prioritaire}>
        <Photo image={imageDemo(2)} description={description} sizes="100vw" prioritaire />
      </Exemple>
      <Exemple titre={exemples.sansDeclinaison}>
        <div className="p-demo-photo__etroit">
          <Photo image={{ ...imageDemo(3), declinaisons: [] }} description={description} sizes="100vw" />
        </div>
      </Exemple>
      <Exemple titre={exemples.decorative}>
        <div className="p-demo-photo__etroit">
          <Photo image={imageDemo(4)} sizes="(min-width: 480px) 480px, 100vw" />
        </div>
      </Exemple>
    </PageDemo>
  );
}
