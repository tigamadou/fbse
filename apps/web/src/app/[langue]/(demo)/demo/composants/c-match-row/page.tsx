import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { MatchRow } from '@/composants/MatchRow/MatchRow';
import { choisir } from '@/i18n/dictionnaire';
import cartesEn from '@/i18n/dictionnaires/cartes.en';
import cartesFr from '@/i18n/dictionnaires/cartes.fr';
import matchEn from '@/i18n/dictionnaires/match.en';
import matchFr from '@/i18n/dictionnaires/match.fr';
import { estLangue, localiser } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';

type Proprietes = { params: Promise<{ langue: string }> };

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr: cartesFr, en: cartesEn }).demo.match;

  return metadonnees({ langue, chemin: '/demo/composants/c-match-row', titre, indexer: false });
}

const HEURE = new Date('2026-10-24T13:00:00Z');
const MOT_LONG = 'Kpakpatokpakpatokpakpatokpakpatokpakpato';

export default async function DemoLigneDeMatch({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = choisir(langue, { fr: cartesFr, en: cartesEn }).demo.match;
  const match = choisir(langue, { fr: matchFr, en: matchEn });
  const fiche = localiser(langue, '/demo/composants/c-match-row');

  return (
    <PageDemo titre={textes.titre} langue={langue}>
      <Exemple titre={textes.termine}>
        <div>
          <MatchRow langue={langue} camps={['Kpakpato', 'Ayaba']} score={[2, 1]} heure={HEURE} vainqueur={0} />
          <MatchRow langue={langue} camps={['Zangbéto', 'Mawuena']} score={[0, 2]} heure={HEURE} vainqueur={1} />
        </div>
      </Exemple>
      <Exemple titre={`${textes.termine} · <ul>`}>
        <ul role="list">
          <li>
            <MatchRow langue={langue} camps={['Sèna', 'Mawuena']} score={[2, 0]} heure={HEURE} vainqueur={0} />
          </li>
          <li>
            <MatchRow langue={langue} camps={['Ayaba', 'Gbèto']} score={[1, 2]} heure={HEURE} vainqueur={1} />
          </li>
          <li>
            <MatchRow langue={langue} camps={['Kpakpato', 'Zangbéto']} score={[2, 1]} heure={HEURE} vainqueur={0} />
          </li>
        </ul>
      </Exemple>
      <Exemple titre={textes.direct}>
        <MatchRow langue={langue} camps={['Sèna', 'Gbèto']} score={[1, 1]} direct />
      </Exemple>
      <Exemple titre={textes.aVenir}>
        <MatchRow langue={langue} camps={['Cotonou Titans', 'Akpakpa FC']} heure={HEURE} />
      </Exemple>
      <Exemple titre={textes.sansHeure}>
        <MatchRow langue={langue} camps={['Porto-Novo Vaillants', 'Ayaba']} score={[3, 3]} />
      </Exemple>
      <Exemple titre={textes.longs}>
        <div>
          <MatchRow
            langue={langue}
            camps={['Les très patients Vaillants de Porto-Novo', 'Association sportive d’Abomey-Calavi']}
            score={[12, 10]}
            heure={HEURE}
            vainqueur={0}
          />
          <MatchRow langue={langue} camps={[MOT_LONG, MOT_LONG]} direct />
        </div>
      </Exemple>
      <Exemple titre={match.demo.ligne}>
        <div>
          <MatchRow
            langue={langue}
            camps={['Kpakpato', 'Ayaba']}
            vainqueur={0}
            contexte={`M28 · ${match.bo(5)} · 04.10.2026`}
            adresse={`${fiche}?match=28`}
            mention={match.forfaitDe('Ayaba')}
          />
          <MatchRow
            langue={langue}
            camps={[match.camp.masque, match.camp.masque]}
            contexte="M7 · 04.10.2026"
            adresse={`${fiche}?match=7`}
            mention={match.doubleForfait}
          />
          <MatchRow
            langue={langue}
            camps={['Sèna', 'Gbèto']}
            score={[2, 0]}
            contexte="Open de la jeunesse de Porto-Novo"
            lang={langue === 'en' ? 'fr' : undefined}
            adresse={`${fiche}?match=3`}
          />
        </div>
      </Exemple>
    </PageDemo>
  );
}
