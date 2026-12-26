import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { AlphabetIndex } from '@/composants/AlphabetIndex/AlphabetIndex';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { type Parametres, premiere } from '@/composants/FilterChips/adresse';
import { choisir } from '@/i18n/dictionnaire';
import annuairesEn from '@/i18n/dictionnaires/annuaires.en';
import annuairesFr from '@/i18n/dictionnaires/annuaires.fr';
import { estLangue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';

type Proprietes = { params: Promise<{ langue: string }>; searchParams: Promise<Parametres> };

const CHEMIN = '/demo/composants/c-alphabet-index';
const LETTRES = ['A', 'B', 'C', 'D', 'F', 'G', 'H', 'K', 'L', 'M', 'R', 'S', 'T', 'Z', '#'];
const textesDe = { fr: annuairesFr, en: annuairesEn };

export async function generateMetadata({ params }: Pick<Proprietes, 'params'>): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, textesDe).demo.index;

  return metadonnees({ langue, chemin: CHEMIN, titre, indexer: false });
}

export default async function DemoIndex({ params, searchParams }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = choisir(langue, textesDe).demo.index;
  const parametres = await searchParams;

  return (
    <PageDemo titre={textes.titre} langue={langue}>
      <Exemple titre={textes.exemple}>
        <AlphabetIndex
          langue={langue}
          chemin={CHEMIN}
          parametres={parametres}
          lettres={LETTRES}
          courante={premiere(parametres, 'lettre') ?? ''}
        />
      </Exemple>
    </PageDemo>
  );
}
