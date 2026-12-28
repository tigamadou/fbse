import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { type Parametres, premiere } from '@/composants/FilterChips/adresse';
import { SearchBox } from '@/composants/SearchBox/SearchBox';
import { choisir } from '@/i18n/dictionnaire';
import actualitesEn from '@/i18n/dictionnaires/actualites.en';
import actualitesFr from '@/i18n/dictionnaires/actualites.fr';
import { estLangue, localiser } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { en, fr } from './textes';

type Proprietes = { params: Promise<{ langue: string }>; searchParams: Promise<Parametres> };

const CHEMIN = '/demo/composants/c-search-box';

export async function generateMetadata({ params }: Pick<Proprietes, 'params'>): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr, en });

  return metadonnees({ langue, chemin: CHEMIN, titre, indexer: false });
}

export default async function DemoRecherche({ params, searchParams }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = choisir(langue, { fr, en });
  const { libelle, bouton } = choisir(langue, { fr: actualitesFr, en: actualitesEn }).recherche;
  const action = localiser(langue, CHEMIN);
  const parametres = await searchParams;
  const valeur = premiere(parametres, 'q');
  // Filtre à plusieurs valeurs : la recherche les garde toutes
  const jeu = [parametres.jeu ?? []].flat();

  return (
    <PageDemo titre={textes.titre} langue={langue}>
      <Exemple titre={textes.exemples.filtre}>
        <SearchBox
          action={action}
          libelle={libelle}
          bouton={bouton}
          valeur={valeur}
          caches={{ categorie: 'competition', jeu }}
        />
      </Exemple>
      <Exemple titre={textes.exemples.long}>
        <SearchBox action={action} libelle={textes.libelleLong} bouton={bouton} valeur={valeur} />
      </Exemple>
    </PageDemo>
  );
}
