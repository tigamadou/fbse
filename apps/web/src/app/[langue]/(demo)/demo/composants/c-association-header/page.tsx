import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { FicheAssociation } from '@/api/associations';
import { AssociationHeader } from '@/composants/AssociationHeader/AssociationHeader';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { choisir } from '@/i18n/dictionnaire';
import associationsEn from '@/i18n/dictionnaires/associations.en';
import associationsFr from '@/i18n/dictionnaires/associations.fr';
import { estLangue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { imageDemo } from '../c-photo/images';
import './demo-association-header.scss';

type Proprietes = { params: Promise<{ langue: string }> };

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr: associationsFr, en: associationsEn }).demo.enTete;

  return metadonnees({ langue, chemin: '/demo/composants/c-association-header', titre, indexer: false });
}

export default async function DemoEnTeteAssociation({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { enTete } = choisir(langue, { fr: associationsFr, en: associationsEn }).demo;

  // Association et contacts entièrement fictifs
  const association: FicheAssociation = {
    slug: 'demo',
    nom: enTete.nom,
    sigle: 'CFL',
    logo: null,
    ville: 'Cotonou',
    departement: { cle: 'littoral', nom: 'Littoral' },
    presentation: enTete.presentation,
    langue,
    telephone: '+229 01 00 00 00 00',
    courriel: 'contact@club.example',
    site: 'https://club.example/',
    teams: [],
  };
  const cas: { repere: string; titre: string; partiel: Partial<FicheAssociation> }[] = [
    { repere: 'complet', titre: enTete.cas.complet, partiel: {} },
    { repere: 'logo', titre: enTete.cas.logo, partiel: { logo: imageDemo(2) } },
    {
      repere: 'minimal',
      titre: enTete.cas.minimal,
      partiel: { presentation: '', telephone: '', courriel: '', site: '' },
    },
    {
      repere: 'long',
      titre: enTete.cas.long,
      partiel: {
        nom: enTete.nomLong,
        sigle: 'MMMMMMMM',
        ville: enTete.villeLongue,
        presentation: Array<string>(6).fill(enTete.presentation).join(' ').slice(0, 600),
        courriel: `${'contact.'.repeat(8)}@${'club'.repeat(10)}.example`,
        site: `https://${'club'.repeat(15)}.example/${'page'.repeat(15)}`,
      },
    },
  ];

  return (
    <PageDemo titre={enTete.titre} langue={langue}>
      {cas.map(({ repere, titre, partiel }) => (
        <Exemple key={repere} titre={titre}>
          <div className="p-demo-association-header" data-cas={repere}>
            <AssociationHeader association={{ ...association, ...partiel }} langue={langue} />
          </div>
        </Exemple>
      ))}
    </PageDemo>
  );
}
