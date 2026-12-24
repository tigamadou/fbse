import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { Echeance } from '@/api/selections';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { Echeances } from '@/composants/Echeances/Echeances';
import { choisir } from '@/i18n/dictionnaire';
import { estLangue, type Langue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { en, fr } from './textes';

type Proprietes = { params: Promise<{ langue: string }> };

const CHEMIN = '/demo/composants/c-echeances';

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr, en });

  return metadonnees({ langue, chemin: CHEMIN, titre, indexer: false });
}

/** Échéances fictives : au jour et au mois, sans lieu, au nom très long. */
function echeances(langue: Langue): Echeance[] {
  const { noms, lieux } = choisir(langue, { fr, en });
  const commun = { langue, type: 'competition' as const };
  const tekken = { slug: 'tekken-8-open', jeu: 'Tekken 8', categorie: 'open' as const };
  const jeunes = { slug: 'ea-fc-27-jeunes', jeu: 'EA FC 27', categorie: 'jeunes' as const };

  return [
    {
      ...commun,
      nom: noms.stage,
      lieu: lieux.cotonou,
      debut: '2026-11-15',
      precision: 'jour',
      selections: [tekken],
    },
    { ...commun, nom: noms.afrique, lieu: '', debut: '2027-02-01', precision: 'mois', selections: [tekken, jeunes] },
    {
      ...commun,
      nom: noms.longue,
      lieu: lieux.aConfirmer,
      debut: '2027-03-01',
      precision: 'mois',
      selections: [jeunes],
    },
  ];
}

export default async function DemoEcheances({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = choisir(langue, { fr, en });

  return (
    <PageDemo titre={textes.titre} langue={langue}>
      <Exemple titre={textes.exemples.avec}>
        <Echeances echeances={echeances(langue)} langue={langue} avecSelection />
      </Exemple>
      <Exemple titre={textes.exemples.sans}>
        <Echeances echeances={echeances(langue)} langue={langue} />
      </Exemple>
    </PageDemo>
  );
}
