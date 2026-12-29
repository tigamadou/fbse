import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { FicheTeam } from '@/api/fiche-team';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { TeamHeader } from '@/composants/TeamHeader/TeamHeader';
import { adresseSite } from '@/config/site';
import { choisir } from '@/i18n/dictionnaire';
import ficheTeamEn from '@/i18n/dictionnaires/fiche-team.en';
import ficheTeamFr from '@/i18n/dictionnaires/fiche-team.fr';
import { estLangue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { imageDemo } from '../c-photo/images';
import './demo-team-header.scss';

type Proprietes = { params: Promise<{ langue: string }> };

// Team, club et jeux entièrement fictifs
const TEAM: FicheTeam = {
  slug: 'demo',
  nom: 'Les Lucioles',
  tag: 'LUC',
  logo: null,
  ville: 'Cotonou',
  departement: { cle: 'littoral', nom: 'Littoral' },
  jeux: [
    { slug: 'jeu-a', nom: 'Jeu de combat', code: 'JC' },
    { slug: 'jeu-b', nom: 'Jeu de course', code: 'JR' },
  ],
  creation: '2025-01',
  club: { slug: 'demo', nom: 'Club fictif du Lac', sigle: 'CFL' },
  membres: 0,
  non_affiches: 0,
  effectif: [],
  passages: [],
  absents_historique: 0,
  lien: { prefixe: 'e', code: 'demo' },
  tournois: { nombre: 3, derniers: [] },
};

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr: ficheTeamFr, en: ficheTeamEn }).demo.enTete;

  return metadonnees({ langue, chemin: '/demo/composants/c-team-header', titre, indexer: false });
}

export default async function DemoEnTeteTeam({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { enTete } = choisir(langue, { fr: ficheTeamFr, en: ficheTeamEn }).demo;

  const cas: { repere: string; titre: string; team: Partial<FicheTeam> }[] = [
    { repere: 'complet', titre: enTete.cas.complet, team: {} },
    { repere: 'logo', titre: enTete.cas.logo, team: { logo: imageDemo(2) } },
    {
      repere: 'minimal',
      titre: enTete.cas.minimal,
      team: { jeux: [], club: null, creation: null, tournois: { nombre: 0, derniers: [] } },
    },
    {
      repere: 'long',
      titre: enTete.cas.long,
      team: {
        nom: enTete.nomLong,
        tag: 'AFJJL',
        ville: enTete.villeLongue,
        jeux: ['de combat', 'de course', 'de stratégie', 'de football virtuel', 'de tir en équipe'].map(
          (genre, rang) => ({ slug: `jeu-${rang}`, nom: `Jeu ${genre}`, code: `J${rang}` }),
        ),
        club: { slug: 'demo', nom: enTete.clubLong, sigle: 'USCF' },
      },
    },
  ];

  return (
    <PageDemo titre={enTete.titre} langue={langue}>
      {cas.map(({ repere, titre, team }) => (
        <Exemple key={repere} titre={titre}>
          <div className="p-demo-team-header" data-cas={repere}>
            <TeamHeader
              team={{ ...TEAM, ...team }}
              langue={langue}
              adresseClub={repere === 'complet' ? () => '#' : undefined}
              // Lien fictif : aucun appel à l'API. Le cas « minimal » n'en a pas.
              lien={
                repere === 'minimal'
                  ? null
                  : {
                      prefixe: 'e',
                      code: 'demo',
                      adresse_courte: `${adresseSite()}/e/demo`,
                      page: '/demo/composants',
                      titre: team.nom ?? TEAM.nom,
                      surtitre: '',
                      langue,
                    }
              }
            />
          </div>
        </Exemple>
      ))}
    </PageDemo>
  );
}
