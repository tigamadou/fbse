import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { nomTour } from '@/api/bracket-tours';
import type { FicheMatch } from '@/api/matchs';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { MatchList } from '@/composants/MatchList/MatchList';
import { choisir } from '@/i18n/dictionnaire';
import en from '@/i18n/dictionnaires/match.en';
import fr from '@/i18n/dictionnaires/match.fr';
import { estLangue, type Langue, localiser } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { fiche, joueur, MASQUE } from '../c-match-header/donnees';

type Proprietes = { params: Promise<{ langue: string }> };

const CHEMIN = '/demo/composants/c-match-list';

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr, en }).demo.liste;

  return metadonnees({ langue, chemin: CHEMIN, titre, indexer: false });
}

const SANS_SCORE = { score: null, vainqueur: null } as const;

const TOURNOI: FicheMatch[] = [
  fiche({ numero: 29, etat: 'en-direct', score: [1, 1], vainqueur: null }),
  fiche({ numero: 30, etat: 'a-venir', ...SANS_SCORE }),
  fiche(),
  fiche({ numero: 4, forfait: 'b', score: null }),
  fiche({ numero: 5, forfait: 'double', ...SANS_SCORE }),
  fiche({ numero: 6, tableau: 'poule', format: 'championnat', journee: 3, score: [1, 1], vainqueur: null }),
  fiche({ numero: 7, etat: 'annule', ...SANS_SCORE }),
  fiche({ numero: 8, a: MASQUE, score: [1, 3], vainqueur: 'b' }),
  fiche({ numero: 9, a: MASQUE, forfait: 'a', score: null, vainqueur: 'b' }),
  fiche({ numero: 10, a: MASQUE, b: MASQUE, forfait: 'double', ...SANS_SCORE }),
];

const PROFIL = [
  { match: fiche(), camp: 'a', jour: '2026-10-04' },
  { match: fiche({ numero: 26, score: [2, 3], vainqueur: 'b' }), camp: 'a', jour: '2026-09-13' },
  { match: fiche({ numero: 9, a: MASQUE, forfait: 'a', score: null, vainqueur: 'b' }), camp: 'b', jour: '2026-09-30' },
  { match: fiche({ numero: 12, forfait: 'double', ...SANS_SCORE }), camp: 'b', jour: '2026-09-30' },
] as const;

const LONGS = [
  fiche({
    numero: 128,
    tour: 2,
    a: joueur('Les très patients Vaillants de Porto-Novo', { genre: 'team' }),
    b: joueur('Kpakpatokpakpatokpakpatokpakpatokpakpato'),
  }),
  fiche({ numero: 127, tour: 2, a: MASQUE, forfait: 'a', score: null, vainqueur: 'b' }),
];

const lignes = (matchs: readonly FicheMatch[], langue: Langue, page: string) =>
  matchs.map((match) => ({ match, tour: nomTour(match, langue), adresse: `${page}?match=${match.numero}` }));

export default async function DemoListeDeMatchs({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = choisir(langue, { fr, en }).demo.liste;
  const page = localiser(langue, CHEMIN);
  const tournoi = {
    tournoi: 'Coupe de la jeunesse de Porto-Novo',
    lang: langue === 'fr' ? undefined : ('fr' as const),
  };

  return (
    <PageDemo titre={textes.titre} langue={langue}>
      <Exemple titre={textes.tournoi}>
        <div data-cas="tournoi">
          <MatchList langue={langue} lignes={lignes(TOURNOI, langue, page)} />
        </div>
      </Exemple>
      <Exemple titre={textes.profil}>
        <div data-cas="profil">
          <MatchList
            langue={langue}
            lignes={PROFIL.map(({ match, camp, jour }) => ({
              ...lignes([match], langue, page)[0]!,
              ...tournoi,
              camp,
              jour,
            }))}
          />
        </div>
      </Exemple>
      <Exemple titre={textes.longs}>
        <div data-cas="longs">
          <MatchList
            langue={langue}
            lignes={lignes(LONGS, langue, page).map((ligne) => ({ ...ligne, ...tournoi, jour: '2026-09-30' }))}
          />
        </div>
      </Exemple>
    </PageDemo>
  );
}
