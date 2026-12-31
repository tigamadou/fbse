import { notFound } from 'next/navigation';
import { PageDemo } from '@/composants/Demo/Demo';
import { choisir } from '@/i18n/dictionnaire';
import en from '@/i18n/dictionnaires/bracket.en';
import fr from '@/i18n/dictionnaires/bracket.fr';
import { estLangue } from '@/i18n/langues';

type Proprietes = { params: Promise<{ langue: string; chemin: string[] }> };

/** Où mènent les liens des démonstrations : les pages réelles viennent avec d'autres lots. */
export default async function Cible({ params }: Proprietes) {
  const { langue, chemin } = await params;
  if (!estLangue(langue)) notFound();

  return (
    <PageDemo titre={choisir(langue, { fr, en }).demo.canevas.cible} langue={langue}>
      <p>{chemin.join('/')}</p>
    </PageDemo>
  );
}
