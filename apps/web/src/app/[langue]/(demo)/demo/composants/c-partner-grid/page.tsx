import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { Partenaires } from '@/api/partenaires';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { PartnerGrid } from '@/composants/PartnerGrid/PartnerGrid';
import { choisir } from '@/i18n/dictionnaire';
import { estLangue, type Langue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { imageDemo } from '../c-photo/images';
import { en, fr } from './textes';

type Proprietes = { params: Promise<{ langue: string }> };
type Partenaire = Partenaires['niveaux'][number]['partenaires'][number];

const CHEMIN = '/demo/composants/c-partner-grid';
const LIEN = 'https://example.org/';

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr, en });

  return metadonnees({ langue, chemin: CHEMIN, titre, indexer: false });
}

function exemples(langue: Langue): { niveaux: Partenaires['niveaux']; long: Partenaires['niveaux'] } {
  const { noms, descriptions, nomLong, descriptionLongue } = choisir(langue, { fr, en });
  const partenaire = (nom: string, description: string, autres: Partial<Partenaire> = {}): Partenaire => ({
    nom,
    description,
    langue,
    lien: '',
    image: null,
    ...autres,
  });
  const avecTout = (nom: string, description: string) =>
    partenaire(nom, description, { lien: LIEN, image: imageDemo(1) });

  return {
    niveaux: [
      {
        cle: 'institutions',
        partenaires: [
          avecTout(noms.mairie, descriptions.lieux),
          partenaire(noms.agence, descriptions.lieux, { lien: LIEN }),
          partenaire(noms.centre, '', { image: imageDemo(2) }),
        ],
      },
      {
        cle: 'federations',
        partenaires: [
          avecTout(noms.union, descriptions.affiliation),
          partenaire(noms.agence, ''),
          partenaire(noms.centre, descriptions.affiliation, { lien: LIEN }),
        ],
      },
      {
        cle: 'officiels',
        partenaires: [
          avecTout(noms.operateur, descriptions.accueil),
          partenaire(noms.banque, descriptions.dotations, { image: imageDemo(3) }),
          partenaire(noms.salle, descriptions.accueil, { lien: LIEN }),
          partenaire(noms.centre, ''),
        ],
      },
      {
        cle: 'locaux',
        partenaires: [
          avecTout(noms.salle, descriptions.accueil),
          partenaire(noms.centre, descriptions.accueil),
          partenaire(noms.mairie, '', { lien: LIEN }),
          partenaire(noms.banque, '', { image: imageDemo(2) }),
        ],
      },
    ],
    long: [
      {
        cle: 'officiels',
        partenaires: [
          partenaire(nomLong, descriptionLongue, { lien: LIEN, image: imageDemo(1) }),
          partenaire(nomLong, descriptionLongue),
          // Un seul mot de quarante caractères : il n'a nulle part où se couper
          partenaire('Anticonstitutionnellementesportivement00', '', { lien: LIEN }),
          partenaire('Anticonstitutionnellementesportivement00', '', { image: imageDemo(2) }),
        ],
      },
    ],
  };
}

export default async function DemoGrillePartenaires({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = choisir(langue, { fr, en });
  const { niveaux, long } = exemples(langue);

  return (
    <PageDemo titre={textes.titre} langue={langue}>
      <Exemple titre={textes.exemples.niveaux}>
        <div data-cas="niveaux">
          <PartnerGrid niveaux={niveaux} langue={langue} />
        </div>
      </Exemple>
      <Exemple titre={textes.exemples.long}>
        <div data-cas="long">
          <PartnerGrid niveaux={long} langue={langue} />
        </div>
      </Exemple>
    </PageDemo>
  );
}
