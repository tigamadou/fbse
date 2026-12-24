import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CategoryFilter } from '@/composants/CategoryFilter/CategoryFilter';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { adresseAvec, type Parametres, premiere } from '@/composants/FilterChips/adresse';
import { choisir } from '@/i18n/dictionnaire';
import actualitesEn from '@/i18n/dictionnaires/actualites.en';
import actualitesFr from '@/i18n/dictionnaires/actualites.fr';
import categoriesEn from '@/i18n/dictionnaires/categories.en';
import categoriesFr from '@/i18n/dictionnaires/categories.fr';
import { estLangue, localiser } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { en, fr } from './textes';

type Proprietes = { params: Promise<{ langue: string }>; searchParams: Promise<Parametres> };

const CHEMIN = '/demo/composants/c-category-filter';

export async function generateMetadata({ params }: Pick<Proprietes, 'params'>): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr, en });

  return metadonnees({ langue, chemin: CHEMIN, titre, indexer: false });
}

export default async function DemoFiltre({ params, searchParams }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = choisir(langue, { fr, en });
  const categories = choisir(langue, { fr: categoriesFr, en: categoriesEn });
  const { toutes } = choisir(langue, { fr: actualitesFr, en: actualitesEn });
  const active = premiere(await searchParams, 'categorie');
  const filtre = (libelle: string, categorie: string | null) => ({
    libelle,
    href: localiser(langue, adresseAvec(CHEMIN, {}, { categorie })),
    actif: categorie === (active ?? null),
  });

  return (
    <PageDemo titre={textes.titre} langue={langue}>
      <Exemple titre={textes.exemples.adresse}>
        <CategoryFilter
          libelle={textes.libelle}
          filtres={[filtre(toutes, null), ...Object.entries(categories).map(([cle, nom]) => filtre(nom, cle))]}
        />
      </Exemple>
      <Exemple titre={textes.exemples.long}>
        <CategoryFilter
          libelle={textes.libelleLong}
          filtres={textes.longs.map((libelle, rang) => filtre(libelle, `long-${rang}`))}
        />
      </Exemple>
    </PageDemo>
  );
}
