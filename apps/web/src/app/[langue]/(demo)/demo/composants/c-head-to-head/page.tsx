import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { nomTour } from '@/api/bracket-tours';
import type { FicheMatch } from '@/api/matchs';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { HeadToHead } from '@/composants/HeadToHead/HeadToHead';
import { choisir } from '@/i18n/dictionnaire';
import en from '@/i18n/dictionnaires/match.en';
import fr from '@/i18n/dictionnaires/match.fr';
import { estLangue, localiser } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { CONFRONTATIONS, fiche, joueur } from '../c-match-header/donnees';

type Proprietes = { params: Promise<{ langue: string }> };

const CHEMIN = '/demo/composants/c-head-to-head';

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr, en }).demo.confrontations;

  return metadonnees({ langue, chemin: CHEMIN, titre, indexer: false });
}

const [derniere] = CONFRONTATIONS.derniers;

const CAS: Record<'complet' | 'unSeul' | 'nuls' | 'sansLien', FicheMatch> = {
  complet: fiche({ confrontations: CONFRONTATIONS }),
  unSeul: fiche({ confrontations: { total: 1, gagnes: [1, 0], depuis: 2026, derniers: [derniere!] } }),
  nuls: fiche({
    a: joueur('Kpakpatokpakpatokpakpatokpakpatokpakpato'),
    b: joueur('Les très patients Vaillants de Porto-Novo', { genre: 'team' }),
    confrontations: {
      total: 5,
      gagnes: [3, 1],
      depuis: 2025,
      derniers: [
        {
          ...derniere!,
          tournoi: { slug: 'ligue', nom: 'Championnat de la jeunesse de Porto-Novo', langue: 'fr' },
          format: 'championnat',
          tableau: 'poule',
          journee: 12,
          score: [1, 1],
        },
      ],
    },
  }),
  sansLien: fiche({ confrontations: CONFRONTATIONS }),
};

export default async function DemoConfrontations({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = choisir(langue, { fr, en }).demo.confrontations;
  const page = localiser(langue, CHEMIN);

  return (
    <PageDemo titre={textes.titre} langue={langue}>
      {(Object.keys(CAS) as (keyof typeof CAS)[]).map((cas) => (
        <Exemple key={cas} titre={textes[cas]}>
          <div data-cas={cas}>
            <HeadToHead
              match={CAS[cas]}
              langue={langue}
              tour={(ligne) => nomTour(ligne, langue)}
              adresseMatch={(slug, numero) =>
                cas === 'sansLien' ? undefined : `${page}?tournoi=${slug}&match=${numero}`
              }
            />
          </div>
        </Exemple>
      ))}
    </PageDemo>
  );
}
