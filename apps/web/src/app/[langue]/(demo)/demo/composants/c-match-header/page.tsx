import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { Camp, FicheMatch } from '@/api/matchs';
import { estNomme } from '@/api/matchs-camp';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { MatchHeader } from '@/composants/MatchHeader/MatchHeader';
import { choisir } from '@/i18n/dictionnaire';
import en from '@/i18n/dictionnaires/match.en';
import fr from '@/i18n/dictionnaires/match.fr';
import { estLangue, localiser } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { fiche, joueur, MASQUE } from './donnees';

type Proprietes = { params: Promise<{ langue: string }> };

const CHEMIN = '/demo/composants/c-match-header';

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr, en }).demo.entete;

  return metadonnees({ langue, chemin: CHEMIN, titre, indexer: false });
}

const SANS_SCORE = { score: null, vainqueur: null } as const;
/** La date la plus longue d'une année : « mer. 30 sept. 2026 ». */
const DATE_LONGUE = '2026-09-30T23:00:00Z';

const CAS: Record<'termine' | 'direct' | 'aVenir' | 'forfait' | 'double' | 'nul' | 'masque' | 'teams', FicheMatch[]> = {
  termine: [fiche({ corrige_le: '2026-10-05T10:00:00Z' })],
  direct: [fiche({ etat: 'en-direct', score: [1, 1], vainqueur: null })],
  aVenir: [
    fiche({
      ...SANS_SCORE,
      etat: 'a-venir',
      poste: '',
      a: { genre: 'attente', issue: 'vainqueur', match: 26 },
      b: { genre: 'attente', issue: null, match: null },
    }),
  ],
  forfait: [fiche({ forfait: 'b', score: null, horaire: DATE_LONGUE })],
  double: [fiche({ forfait: 'double', ...SANS_SCORE })],
  nul: [fiche({ format: 'championnat', tableau: 'poule', manches: 2, score: [1, 1], vainqueur: null })],
  masque: [
    fiche({ a: MASQUE, score: [1, 3], vainqueur: 'b' }),
    fiche({ a: MASQUE, forfait: 'a', score: null, vainqueur: 'b', horaire: DATE_LONGUE }),
    fiche({ a: MASQUE, b: MASQUE, forfait: 'double', ...SANS_SCORE, horaire: DATE_LONGUE }),
    fiche({ a: { genre: 'exempt' }, b: MASQUE, etat: 'exempte', ...SANS_SCORE, horaire: null }),
  ],
  teams: [
    fiche({
      a: joueur('Les très patients Vaillants de Porto-Novo', { genre: 'team' }),
      b: joueur('Kpakpatokpakpatokpakpatokpakpatokpakpato', {
        team: { slug: 'asac', nom: 'Association sportive d’Abomey-Calavi', tag: 'ASAC' },
      }),
      tournoi: { slug: 'coupe', nom: 'Coupe de la jeunesse de Porto-Novo', langue: 'fr', debut: '2026-10-03' },
    }),
  ],
};

export default async function DemoEnTeteDeMatch({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = choisir(langue, { fr, en }).demo.entete;
  const page = localiser(langue, CHEMIN);
  const adresse = (camp: Camp) => (estNomme(camp) ? `${page}?participant=${encodeURIComponent(camp.slug)}` : undefined);

  return (
    <PageDemo titre={textes.titre} langue={langue}>
      {(Object.keys(CAS) as (keyof typeof CAS)[]).map((cas) => (
        <Exemple key={cas} titre={textes[cas]}>
          <div data-cas={cas}>
            {CAS[cas].map((match, i) => (
              <MatchHeader key={i} match={match} tour={textes.tour} langue={langue} adresseCamp={adresse} />
            ))}
          </div>
        </Exemple>
      ))}
    </PageDemo>
  );
}
