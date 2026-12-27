import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { FicheAssociation } from '@/api/associations';
import { ClubTeams } from '@/composants/ClubTeams/ClubTeams';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { choisir } from '@/i18n/dictionnaire';
import associationsEn from '@/i18n/dictionnaires/associations.en';
import associationsFr from '@/i18n/dictionnaires/associations.fr';
import { estLangue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { imageDemo } from '../c-photo/images';

type Proprietes = { params: Promise<{ langue: string }> };
type TeamDuClub = FicheAssociation['teams'][number];

// Teams et jeux entièrement fictifs
const team = (rang: number, partiel: Partial<TeamDuClub>): TeamDuClub => ({
  slug: `demo-${rang}`,
  nom: 'Les Lucioles',
  tag: 'LUC',
  logo: null,
  ville: 'Cotonou',
  membres: 8,
  jeux: [{ slug: 'jeu-a', nom: 'Jeu de combat', code: 'JC' }],
  ...partiel,
});

const TEAMS: TeamDuClub[] = [
  team(1, {}),
  team(2, { nom: 'Les Palmiers', tag: 'PAL', logo: imageDemo(2), membres: 1 }),
  team(3, { nom: 'Les Hérons', tag: 'HER', jeux: [] }),
  team(4, { nom: 'Les Pirogues', tag: 'PIR', membres: 0 }),
];

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr: associationsFr, en: associationsEn }).demo.teams;

  return metadonnees({ langue, chemin: '/demo/composants/c-club-teams', titre, indexer: false });
}

export default async function DemoTeamsDuClub({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { teams } = choisir(langue, { fr: associationsFr, en: associationsEn }).demo;

  const longue = team(5, {
    nom: 'Teamfictive'.repeat(8).slice(0, 80),
    tag: 'MMMMM',
    ville: teams.villeLongue,
    jeux: ['de combat', 'de course', 'de stratégie', 'de football virtuel'].map((genre, rang) => ({
      slug: `jeu-${rang}`,
      nom: `Jeu ${genre}`,
      code: `J${rang}`,
    })),
    membres: 1234,
  });
  const cas = [
    { repere: 'plusieurs', titre: teams.cas.plusieurs, liste: TEAMS, lien: '#' },
    { repere: 'une', titre: teams.cas.une, liste: TEAMS.slice(0, 1), lien: '#' },
    { repere: 'long', titre: teams.cas.long, liste: [longue, ...TEAMS.slice(0, 2)], lien: '#' },
    { repere: 'sans-lien', titre: teams.cas.sansLien, liste: TEAMS.slice(0, 2), lien: undefined },
  ];

  return (
    <PageDemo titre={teams.titre} langue={langue}>
      {cas.map(({ repere, titre, liste, lien }) => (
        <Exemple key={repere} titre={titre}>
          <div data-cas={repere}>
            <ClubTeams teams={liste} langue={langue} adresse={() => lien} />
          </div>
        </Exemple>
      ))}
    </PageDemo>
  );
}
