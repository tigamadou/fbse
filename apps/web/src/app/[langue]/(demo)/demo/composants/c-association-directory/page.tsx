import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { LigneAssociation } from '@/api/associations';
import { AssociationDirectory } from '@/composants/AssociationDirectory/AssociationDirectory';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { choisir } from '@/i18n/dictionnaire';
import associationsEn from '@/i18n/dictionnaires/associations.en';
import associationsFr from '@/i18n/dictionnaires/associations.fr';
import { estLangue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { imageDemo } from '../c-photo/images';

type Proprietes = { params: Promise<{ langue: string }> };

const LITTORAL = { cle: 'littoral', nom: 'Littoral' };

// Associations entièrement fictives
const ligne = (rang: number, partiel: Partial<LigneAssociation>): LigneAssociation => ({
  slug: `demo-${rang}`,
  nom: `Club fictif ${rang}`,
  sigle: 'CF',
  logo: null,
  ville: 'Cotonou',
  departement: LITTORAL,
  teams: 2,
  ...partiel,
});

const ASSOCIATIONS: LigneAssociation[] = [
  ligne(1, { nom: 'Club fictif du Lac', sigle: 'CFL' }),
  ligne(2, { nom: 'Amicale fictive des joueuses', sigle: 'AFJ', logo: imageDemo(2), teams: 1 }),
  ligne(3, { nom: 'Ligue fictive sur téléphone', sigle: 'LFT', teams: 0 }),
  ligne(4, { nom: 'Cercle fictif des combats', sigle: 'CFC', teams: 1234 }),
  ligne(5, { nom: 'Union fictive des écoles', sigle: 'UFE' }),
];

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr: associationsFr, en: associationsEn }).demo.annuaire;

  return metadonnees({ langue, chemin: '/demo/composants/c-association-directory', titre, indexer: false });
}

export default async function DemoAnnuaireAssociations({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { annuaire } = choisir(langue, { fr: associationsFr, en: associationsEn }).demo;

  // Les longueurs maximales : nom de 120 caractères sans espace, sigle de 8 lettres larges, ville de 60
  const longue = ligne(6, {
    nom: 'Associationfictive'.repeat(7).slice(0, 120),
    sigle: 'MMMMMMMM',
    ville: annuaire.villeLongue,
  });
  const cas = [
    { repere: 'complet', titre: annuaire.cas.complet, associations: ASSOCIATIONS, lien: '#' },
    { repere: 'sans-lien', titre: annuaire.cas.sansLien, associations: ASSOCIATIONS.slice(0, 2), lien: undefined },
    { repere: 'long', titre: annuaire.cas.long, associations: [longue, ASSOCIATIONS[0]!], lien: '#' },
  ];

  return (
    <PageDemo titre={annuaire.titre} langue={langue}>
      {cas.map(({ repere, titre, associations, lien }) => (
        <Exemple key={repere} titre={titre}>
          <div data-cas={repere}>
            <AssociationDirectory langue={langue} associations={associations} adresse={() => lien} />
          </div>
        </Exemple>
      ))}
    </PageDemo>
  );
}
