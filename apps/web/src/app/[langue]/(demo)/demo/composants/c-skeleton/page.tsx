import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { Skeleton } from '@/composants/Skeleton/Skeleton';
import { choisir } from '@/i18n/dictionnaire';
import listesEn from '@/i18n/dictionnaires/listes.en';
import listesFr from '@/i18n/dictionnaires/listes.fr';
import { estLangue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { en, fr } from './textes';
import './demo-skeleton.scss';

type Proprietes = { params: Promise<{ langue: string }> };

const FORMES = ['ligne', 'avatar', 'carte', 'ligne-tableau'] as const;

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr, en });

  return metadonnees({ langue, chemin: '/demo/composants/c-skeleton', titre, indexer: false });
}

export default async function DemoSquelettes({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre, exemples } = choisir(langue, { fr, en });
  const { chargement } = choisir(langue, { fr: listesFr, en: listesEn }).squelette;

  return (
    <PageDemo titre={titre} langue={langue}>
      {FORMES.map((forme) => (
        <Exemple key={forme} titre={exemples[forme]}>
          <Skeleton forme={forme} libelle={chargement} />
        </Exemple>
      ))}
      <Exemple titre={exemples.planche}>
        <Skeleton forme="ligne-tableau" nombre={4} libelle={chargement} />
      </Exemple>
      <Exemple titre={exemples.etroit}>
        <div className="p-demo-skeleton__etroit">
          <Skeleton forme="carte" nombre={2} libelle={chargement} />
        </div>
      </Exemple>
    </PageDemo>
  );
}
