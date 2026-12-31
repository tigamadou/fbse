import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { Bracket } from '@/api/bracket';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { PhaseSwitch } from '@/composants/PhaseSwitch/PhaseSwitch';
import { choisir } from '@/i18n/dictionnaire';
import en from '@/i18n/dictionnaires/bracket.en';
import fr from '@/i18n/dictionnaires/bracket.fr';
import { estLangue, localiser } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { bracket } from '../c-bracket-match/donnees';

type Proprietes = {
  params: Promise<{ langue: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const CHEMIN = '/demo/composants/c-phase-switch';

const JEUX = [
  { slug: 'tekken-8', nom: 'Tekken 8', code: 'T8' },
  { slug: 'fc-26', nom: 'FC 26', code: 'FC' },
];
const PHASES: Bracket['phases'] = [
  { ordre: 1, format: 'poules', manches: 3, finie: true },
  { ordre: 2, format: 'poules', manches: 3, finie: true },
  { ordre: 3, format: 'double', manches: 5, finie: false },
];

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr, en }).demo.phases;

  return metadonnees({ langue, chemin: CHEMIN, titre, indexer: false });
}

export default async function DemoChoixPhase({ params, searchParams }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = choisir(langue, { fr, en }).demo.phases;
  const recherche = await searchParams;
  const adresse = (jeu: string, phase: number) => `${localiser(langue, CHEMIN)}?jeu=${jeu}&phase=${phase}`;

  const cas = {
    // Le seul exemple qui suit les liens du composant
    complet: bracket({
      jeux: JEUX,
      jeu: String(recherche.jeu ?? 'tekken-8'),
      phases: PHASES,
      phase: Number(recherche.phase) || 1,
    }),
    seul: bracket({ phases: PHASES.slice(1), phase: 2 }),
  };

  return (
    <PageDemo titre={textes.titre} langue={langue}>
      {(['complet', 'seul'] as const).map((cle) => (
        <Exemple key={cle} titre={textes[cle]}>
          <div data-cas={cle}>
            <PhaseSwitch bracket={cas[cle]} langue={langue} adresse={adresse} />
          </div>
        </Exemple>
      ))}
    </PageDemo>
  );
}
