import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { type Place, Podium } from '@/composants/Podium/Podium';
import { choisir } from '@/i18n/dictionnaire';
import cartesEn from '@/i18n/dictionnaires/cartes.en';
import cartesFr from '@/i18n/dictionnaires/cartes.fr';
import { estLangue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { ILLUSTRATION } from '../c-card/illustration';
import { en, fr } from './textes';

type Proprietes = { params: Promise<{ langue: string }> };

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr: cartesFr, en: cartesEn }).demo.podium;

  return metadonnees({ langue, chemin: '/demo/composants/c-podium', titre, indexer: false });
}

const OR: Place = { rang: 1, nom: 'Kpakpato', detail: 'Littoral' };
const ARGENT: Place = { rang: 2, nom: 'Zangbéto', detail: 'Ouémé' };
const BRONZE: Place = { rang: 3, nom: 'Ayaba', detail: 'Atlantique' };
const MOT_LONG = 'Kpakpatokpakpatokpakpatokpakpatokpakpato';
const image = { src: ILLUSTRATION };

export default async function DemoPodium({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = choisir(langue, { fr: cartesFr, en: cartesEn }).demo.podium;
  const places = choisir(langue, { fr, en });

  const exemples: [string, Place[]][] = [
    [textes.trois, [OR, ARGENT, BRONZE]],
    [textes.deux, [OR, ARGENT]],
    [textes.un, [OR]],
    [textes.premier, [OR, { rang: 1, nom: 'Sèna' }, BRONZE]],
    [textes.troisieme, [OR, ARGENT, BRONZE, { rang: 3, nom: 'Mawuena' }]],
    [
      textes.longs,
      [
        { rang: 1, nom: 'Les très patients Vaillants de Porto-Novo', href: '#premier', image },
        { rang: 2, nom: MOT_LONG, detail: MOT_LONG, href: '#deuxieme', image },
        { rang: 3, nom: 'Association sportive d’Abomey-Calavi', href: '#troisieme', image },
      ],
    ],
    [places.partagee, [OR, ARGENT, { ...BRONZE, a: 4 }, { rang: 3, a: 4, nom: 'Mawuena' }]],
    [places.sansVainqueur, [{ ...OR, a: 2 }, { ...ARGENT, rang: 1, a: 2 }, BRONZE]],
    [
      places.masque,
      [
        { rang: 1, a: 2, masque: true },
        { rang: 1, a: 2, masque: true },
        { rang: 3, a: 4, masque: true },
        { rang: 3, a: 4, masque: true },
      ],
    ],
    [places.absent, [ARGENT, BRONZE]],
  ];

  return (
    <PageDemo titre={textes.titre} langue={langue}>
      {exemples.map(([titre, places]) => (
        <Exemple key={titre} titre={titre}>
          <Podium langue={langue} places={places} />
        </Exemple>
      ))}
    </PageDemo>
  );
}
