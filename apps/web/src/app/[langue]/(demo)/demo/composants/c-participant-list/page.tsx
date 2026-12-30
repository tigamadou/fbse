import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { ParticipantList } from '@/composants/ParticipantList/ParticipantList';
import { choisir } from '@/i18n/dictionnaire';
import ficheTournoiEn from '@/i18n/dictionnaires/fiche-tournoi.en';
import ficheTournoiFr from '@/i18n/dictionnaires/fiche-tournoi.fr';
import { estLangue, localiser } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { joueurs, participants, teams } from '../c-tournament-header/donnees';

type Proprietes = { params: Promise<{ langue: string }> };

const textesDe = { fr: ficheTournoiFr, en: ficheTournoiEn };

const enTeams = { format: { participants: 'teams' as const, titulaires: 5 }, joueurs: [], teams: teams(3) };
const EXEMPLES = {
  joueurs: participants(),
  teams: participants({ base: 3, total: 3, ...enTeams }),
  masques: participants({ base: 112, total: 109, non_affiches: 3, joueurs: joueurs(4) }),
  personne: participants({ base: 4, total: 0, non_affiches: 4, joueurs: [] }),
};

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, textesDe).demo.participants;

  return metadonnees({ langue, chemin: '/demo/composants/c-participant-list', titre, indexer: false });
}

export default async function DemoParticipantsTournoi({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = choisir(langue, textesDe).demo.participants;
  // Les joueurs et les teams sont fictifs : leurs liens restent sur la démonstration
  const adresse = (ancre: string) => `${localiser(langue, '/demo/composants/c-participant-list')}#${ancre}`;

  return (
    <PageDemo titre={textes.titre} langue={langue}>
      {(['joueurs', 'teams', 'masques', 'personne'] as const).map((cas) => (
        <Exemple key={cas} titre={textes[cas]}>
          <div data-cas={cas}>
            <ParticipantList
              participants={EXEMPLES[cas]}
              langue={langue}
              adresseJoueur={adresse}
              adresseTeam={adresse}
            />
          </div>
        </Exemple>
      ))}
    </PageDemo>
  );
}
