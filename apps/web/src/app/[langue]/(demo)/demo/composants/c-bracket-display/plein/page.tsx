import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { choisir } from '@/i18n/dictionnaire';
import en from '@/i18n/dictionnaires/bracket.en';
import fr from '@/i18n/dictionnaires/bracket.fr';
import { estLangue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { lireCas } from '../cas';
import { Salle } from '../Salle';

type Proprietes = {
  params: Promise<{ langue: string }>;
  searchParams: Promise<{ cas?: string | string[] }>;
};

export async function generateMetadata({ params }: Pick<Proprietes, 'params'>): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr, en }).demo.affichage;
  const chemin = '/demo/composants/c-bracket-display/plein';

  return metadonnees({ langue, chemin, titre, indexer: false });
}

/** Le composant seul, comme sur le vidéoprojecteur. */
export default async function Plein({ params, searchParams }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();

  return (
    <main>
      <Salle cas={lireCas((await searchParams).cas)} langue={langue} />
    </main>
  );
}
