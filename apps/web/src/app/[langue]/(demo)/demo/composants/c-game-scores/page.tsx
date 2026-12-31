import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { FicheMatch } from '@/api/matchs';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { GameScores } from '@/composants/GameScores/GameScores';
import { choisir } from '@/i18n/dictionnaire';
import en from '@/i18n/dictionnaires/match.en';
import fr from '@/i18n/dictionnaires/match.fr';
import { estLangue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { CINQ_MANCHES, fiche, joueur, manche, MASQUE } from '../c-match-header/donnees';

type Proprietes = { params: Promise<{ langue: string }> };

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr, en }).demo.manches;

  return metadonnees({ langue, chemin: '/demo/composants/c-game-scores', titre, indexer: false });
}

const CAS: Record<'complet' | 'sansPersonnages' | 'enCours' | 'long', FicheMatch[]> = {
  complet: [fiche({ detail: CINQ_MANCHES })],
  sansPersonnages: [fiche({ detail: [manche(1, [3, 1]), manche(2, [2, 3]), manche(3, null)] })],
  enCours: [
    fiche({
      etat: 'en-direct',
      vainqueur: null,
      score: [1, 0],
      detail: [manche(1, [3, 1], 'Jin', 'Kazuya'), manche(2, null, 'Jin')],
    }),
  ],
  long: [
    fiche({ a: MASQUE, detail: CINQ_MANCHES.slice(0, 2) }),
    fiche({ a: MASQUE, b: MASQUE, detail: [manche(1, [3, 1], 'Jin', 'Kazuya'), manche(2, [1, 3])] }),
    fiche({
      a: joueur('Kpakpatokpakpatokpakpatokpakpatokpakpato'),
      b: joueur('Les très patients Vaillants de Porto-Novo', { genre: 'team' }),
      detail: [manche(1, [3, 1], 'Un personnage au nom de quarante signes !', 'Kazuya')],
    }),
  ],
};

export default async function DemoManches({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = choisir(langue, { fr, en }).demo.manches;

  return (
    <PageDemo titre={textes.titre} langue={langue}>
      {(Object.keys(CAS) as (keyof typeof CAS)[]).map((cas) => (
        <Exemple key={cas} titre={textes[cas]}>
          <div data-cas={cas}>
            {CAS[cas].map((match, i) => (
              <GameScores key={i} match={match} langue={langue} />
            ))}
          </div>
        </Exemple>
      ))}
    </PageDemo>
  );
}
