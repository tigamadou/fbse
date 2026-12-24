import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { MemberCard } from '@/composants/MemberCard/MemberCard';
import { choisir } from '@/i18n/dictionnaire';
import { estLangue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { imageDemo } from '../c-photo/images';
import { en, fr } from './textes';

type Proprietes = { params: Promise<{ langue: string }> };

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr, en });

  return metadonnees({ langue, chemin: '/demo/composants/c-member-card', titre, indexer: false });
}

export default async function DemoCarteMembre({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = choisir(langue, { fr, en });
  const { nom, fonction, presentation } = textes;
  const membre = { nom, fonction, presentation, langue, image: null };

  return (
    <PageDemo titre={textes.titre} langue={langue}>
      <Exemple titre={textes.exemples.photo}>
        <MemberCard membre={{ ...membre, image: imageDemo(1) }} langue={langue} />
      </Exemple>
      <Exemple titre={textes.exemples.sans}>
        <MemberCard membre={membre} langue={langue} />
      </Exemple>
      <Exemple titre={textes.exemples.long}>
        <MemberCard
          membre={{
            ...membre,
            nom: textes.nomLong,
            fonction: textes.fonctionLongue,
            presentation: textes.presentationLongue,
          }}
          langue={langue}
        />
      </Exemple>
    </PageDemo>
  );
}
