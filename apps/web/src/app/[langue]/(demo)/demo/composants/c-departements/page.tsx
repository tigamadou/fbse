import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { CONTOURS } from '@/composants/Departements/contours';
import { Departements, type LigueDepartement } from '@/composants/Departements/Departements';
import { choisir } from '@/i18n/dictionnaire';
import federationEn from '@/i18n/dictionnaires/federation.en';
import federationFr from '@/i18n/dictionnaires/federation.fr';
import { estLangue, type Langue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';

type Proprietes = { params: Promise<{ langue: string }> };

const textesDe = (langue: Langue) => choisir(langue, { fr: federationFr, en: federationEn }).demo.departements;

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = textesDe(langue);

  return metadonnees({ langue, chemin: '/demo/composants/c-departements', titre, indexer: false });
}

const EN_CREATION = ['atacora', 'couffo', 'donga'];
const NEUF_ACTIVES: LigueDepartement[] = CONTOURS.map(({ cle }) => ({
  departement: cle,
  etat: EN_CREATION.includes(cle) ? 'en-creation' : 'active',
}));
const TROIS: LigueDepartement[] = [
  { departement: 'littoral', etat: 'active' },
  { departement: 'oueme', etat: 'active' },
  { departement: 'borgou', etat: 'en-creation' },
];

export default async function DemoDepartements({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = textesDe(langue);

  return (
    <PageDemo titre={textes.titre} langue={langue}>
      <Exemple titre={textes.neuf}>
        <Departements ligues={NEUF_ACTIVES} langue={langue} />
      </Exemple>
      <Exemple titre={textes.trois}>
        <Departements ligues={TROIS} langue={langue} />
      </Exemple>
    </PageDemo>
  );
}
