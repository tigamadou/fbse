import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { BracketMatch } from '@/composants/BracketMatch/BracketMatch';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { choisir } from '@/i18n/dictionnaire';
import en from '@/i18n/dictionnaires/bracket.en';
import fr from '@/i18n/dictionnaires/bracket.fr';
import { estLangue, localiser } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { joueur, match, type MatchDetaille } from './donnees';
import './demo.scss';

type Proprietes = { params: Promise<{ langue: string }> };

const HORAIRE = '2026-10-10T14:00:00Z';
const A_VENIR = { etat: 'a-venir', score: null, vainqueur: null, horaire: HORAIRE, poste: 'Poste 10' } as const;

const CAS = {
  termine: [match({ horaire: HORAIRE, poste: 'Poste 10' })],
  direct: [match({ numero: 29, etat: 'en-direct', vainqueur: null, horaire: HORAIRE, poste: 'Poste 2' })],
  aVenir: [match({ numero: 10, ...A_VENIR })],
  attente: [
    match({
      numero: 13,
      ...A_VENIR,
      a: joueur('Mawuena', 4),
      b: { genre: 'attente', issue: 'vainqueur', match: 12 },
    }),
    match({
      numero: 31,
      etat: 'a-venir',
      score: null,
      vainqueur: null,
      a: { genre: 'attente', issue: null, match: null },
      b: { genre: 'attente', issue: 'perdant', match: 30 },
    }),
  ],
  exempte: [match({ numero: 1, etat: 'exempte', b: { genre: 'exempt' }, score: null, vainqueur: null })],
  forfait: [
    match({ numero: 4, forfait: 'b', score: null }),
    match({ numero: 5, forfait: 'double', score: null, vainqueur: null }),
  ],
  annule: [match({ numero: 6, etat: 'annule', score: null, vainqueur: null })],
  corrige: [match({ numero: 7, corrige: true, horaire: HORAIRE })],
  masque: [
    match({ numero: 8, a: { genre: 'masque' }, b: joueur('Gbèto', 11), vainqueur: 'b', score: [1, 2] }),
    match({ numero: 14, a: { genre: 'masque' }, b: joueur('Gbèto', 11) }),
    match({ numero: 15, a: { genre: 'masque' }, forfait: 'a', score: null, vainqueur: 'b' }),
    match({
      numero: 16,
      a: { genre: 'masque' },
      b: { genre: 'masque' },
      forfait: 'double',
      score: null,
      vainqueur: null,
    }),
  ],
  long: [match({ numero: 128, a: joueur('Un_pseudo_de_quarante_caracteres_exacts_', 129) })],
};

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr, en }).demo.match;

  return metadonnees({ langue, chemin: '/demo/composants/c-bracket-match', titre, indexer: false });
}

export default async function DemoMatchBracket({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = choisir(langue, { fr, en }).demo.match;
  // Une adresse de la démonstration elle-même : aucun lien vers une page absente
  const adresse = (m: MatchDetaille) => `${localiser(langue, '/demo/composants/c-bracket-match')}?match=${m.numero}`;

  return (
    <PageDemo titre={textes.titre} langue={langue}>
      {(Object.keys(CAS) as (keyof typeof CAS)[]).map((cle) => (
        <Exemple key={cle} titre={textes[cle]}>
          <div className="c-bracket-demo" data-cas={cle}>
            {CAS[cle].map((m) => (
              <BracketMatch key={m.numero} match={m} langue={langue} adresse={adresse(m)} />
            ))}
          </div>
        </Exemple>
      ))}
      <Exemple titre={textes.dense}>
        <div className="c-bracket-demo" data-cas="dense">
          {[...CAS.termine, ...CAS.direct, ...CAS.exempte, ...CAS.masque].map((m) => (
            <BracketMatch key={m.numero} match={m} langue={langue} adresse={adresse(m)} dense />
          ))}
        </div>
      </Exemple>
    </PageDemo>
  );
}
