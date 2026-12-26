import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { FicheJeu } from '@/api/fiche-jeu';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { TeamList } from '@/composants/TeamList/TeamList';
import { choisir } from '@/i18n/dictionnaire';
import ficheJeuEn from '@/i18n/dictionnaires/fiche-jeu.en';
import ficheJeuFr from '@/i18n/dictionnaires/fiche-jeu.fr';
import { estLangue, localiser } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';

type Proprietes = { params: Promise<{ langue: string }> };
type Team = FicheJeu['teams'][number];

const CHEMIN = '/demo/composants/c-team-list';

/** Logo abstrait : son liseré fait voir un rognage ou une déformation. */
const LOGO = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="120">' +
    '<rect x="4" y="4" width="312" height="112" fill="none" stroke="#4a4a4a" stroke-width="8"/></svg>',
)}`;

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr: ficheJeuFr, en: ficheJeuEn }).demo.teams;

  return metadonnees({ langue, chemin: CHEMIN, titre, indexer: false });
}

export default async function DemoTeams({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { teams, donnees } = choisir(langue, { fr: ficheJeuFr, en: ficheJeuEn }).demo;

  const team = (rang: number, champs: Partial<Team> = {}): Team => ({
    slug: `demo-${rang}`,
    nom: `${donnees.team} ${rang}`,
    tag: `DM${rang}`,
    logo: null,
    ville: donnees.ville,
    membres: 8,
    ...champs,
  });
  // Les liens mènent à cette page : aucune page de team n'est ouverte
  const ici = () => localiser(langue, CHEMIN);

  return (
    <PageDemo titre={teams.titre} langue={langue}>
      <Exemple titre={teams.cas.liens}>
        <div data-cas="liens">
          <TeamList
            langue={langue}
            adresse={ici}
            teams={[team(1, { membres: 1200 }), team(2, { membres: 14 }), team(3), team(4, { membres: 5 })]}
          />
        </div>
      </Exemple>
      <Exemple titre={teams.cas.sansLiens}>
        <div data-cas="sans-liens">
          <TeamList langue={langue} adresse={() => undefined} teams={[team(1), team(2), team(3)]} />
        </div>
      </Exemple>
      <Exemple titre={teams.cas.long}>
        <div data-cas="long">
          <TeamList
            langue={langue}
            adresse={ici}
            teams={[
              team(1, { nom: donnees.teamLongue, tag: 'WWWWW', ville: donnees.villeLongue }),
              team(2, {
                logo: { adresse: LOGO, largeur: 320, hauteur: 120, partage: LOGO, declinaisons: [] },
                membres: 1,
              }),
            ]}
          />
        </div>
      </Exemple>
    </PageDemo>
  );
}
