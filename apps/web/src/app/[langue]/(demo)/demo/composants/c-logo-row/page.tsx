import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { LogoRow } from '@/composants/LogoRow/LogoRow';
import { choisir } from '@/i18n/dictionnaire';
import accueilCartesEn from '@/i18n/dictionnaires/accueil-cartes.en';
import accueilCartesFr from '@/i18n/dictionnaires/accueil-cartes.fr';
import { estLangue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { imageDemo } from '../c-photo/images';

type Proprietes = { params: Promise<{ langue: string }> };

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr: accueilCartesFr, en: accueilCartesEn }).demo.logos;

  return metadonnees({ langue, chemin: '/demo/composants/c-logo-row', titre, indexer: false });
}

// Noms des partenaires de démonstration, aux mots longs : aucun ne doit être coupé
const MOTS_LONGS = ['Instance internationale', 'Confédération régionale', 'Équipementier'];

// Un seul mot de 40 caractères : il doit se couper plutôt que de déborder
const MOT_LONG = 'Kpakpatokpakpatokpakpatokpakpatokpakpato';

export default async function DemoLogos({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = choisir(langue, { fr: accueilCartesFr, en: accueilCartesEn }).demo.logos;
  const serie = (nombre: number) => Array.from({ length: nombre }, (_, rang) => rang + 1);
  const associations = (nombre: number) =>
    serie(nombre).map((n) => ({ nom: `${textes.association} ${n}`, repli: `AS${n}`, image: null }));
  const partenaires = serie(4).map((n) => ({
    nom: `${textes.partenaire} ${n}`,
    repli: `${textes.partenaire} ${n}`,
    image: imageDemo((((n - 1) % 3) + 1) as 1 | 2 | 3),
  }));

  return (
    <PageDemo titre={textes.titre} langue={langue}>
      <Exemple titre={textes.associations}>
        <div data-cas="mots">
          {/* Six cases : la rangée les serre au plus juste */}
          <LogoRow logos={[...MOTS_LONGS.map((nom) => ({ nom, repli: nom, image: null })), ...associations(3)]} />
        </div>
      </Exemple>
      <Exemple titre={textes.partenaires}>
        <div data-cas="partenaires">
          <LogoRow logos={partenaires.map((logo) => ({ ...logo, href: '#partenaire' }))} />
        </div>
      </Exemple>
      <Exemple titre={textes.sansLien}>
        <LogoRow logos={partenaires} />
      </Exemple>
      <Exemple titre={textes.long}>
        <div data-cas="long">
          <LogoRow
            logos={[
              { nom: textes.nomLong, repli: textes.nomLong, image: null, href: '#long' },
              { nom: MOT_LONG, repli: MOT_LONG, image: null },
            ]}
          />
        </div>
      </Exemple>
      <Exemple titre={textes.douze}>
        <div data-cas="douze">
          <LogoRow logos={associations(12)} />
        </div>
      </Exemple>
    </PageDemo>
  );
}
