import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { FicheJoueur } from '@/api/fiche-joueur';
import type { FicheTeam } from '@/api/fiche-team';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { HistoryTable } from '@/composants/HistoryTable/HistoryTable';
import { choisir } from '@/i18n/dictionnaire';
import ficheTeamEn from '@/i18n/dictionnaires/fiche-team.en';
import ficheTeamFr from '@/i18n/dictionnaires/fiche-team.fr';
import { estLangue, localiser } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';

type Proprietes = { params: Promise<{ langue: string }> };

// Personnes, teams et jeux entièrement fictifs
const JEU = { slug: 'jeu-a', nom: 'Jeu de combat', code: 'JC' };

// Nom inventé de 121 caractères : deux parties de 60, séparées par une espace
const NOM_LONG = `${'Aïna-'.repeat(12)} ${'Houéfa'.repeat(10)}`;

const passage = (
  pseudo: string,
  nom: string | null,
  partiel: Partial<FicheTeam['passages'][number]> = {},
): FicheTeam['passages'][number] => ({
  joueur: { slug: pseudo, pseudo, nom, image: null },
  role: 'joueur',
  capitaine: false,
  jeu: JEU,
  entree: '2026-01',
  sortie: null,
  ...partiel,
});

const EFFECTIF = [
  passage('Nova_Test', 'Afi Houessou', { capitaine: true }),
  passage('Orbite', 'Koffi Adjovi', { entree: '2025-04', sortie: '2025-12' }),
  passage('Quartz', null, { role: 'manager', jeu: null, entree: '2025-01' }),
];

const PARCOURS: FicheJoueur['passages'] = [
  {
    team: { slug: 'demo', nom: 'Les Lucioles', tag: 'LUC' },
    role: 'joueur',
    capitaine: true,
    jeu: JEU,
    entree: '2026-02',
    sortie: null,
  },
  {
    team: { slug: 'demo-2', nom: 'Comètes du Lac', tag: 'CDL' },
    role: 'entraineur',
    capitaine: false,
    jeu: null,
    entree: '2025-03',
    sortie: '2026-02',
  },
];

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr: ficheTeamFr, en: ficheTeamEn }).demo.historique;

  return metadonnees({ langue, chemin: '/demo/composants/c-history-table', titre, indexer: false });
}

export default async function DemoHistorique({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { historique } = choisir(langue, { fr: ficheTeamFr, en: ficheTeamEn }).demo;
  const adresse = () => localiser(langue, '/demo/composants');
  const sansLien = () => undefined;

  return (
    <PageDemo titre={historique.titre} langue={langue}>
      <Exemple titre={historique.cas.team}>
        <div data-cas="team">
          <HistoryTable de="team" passages={EFFECTIF} langue={langue} adresse={adresse} />
        </div>
      </Exemple>
      <Exemple titre={historique.cas.joueur}>
        <div data-cas="joueur">
          <HistoryTable de="joueur" passages={PARCOURS} langue={langue} adresse={adresse} />
        </div>
      </Exemple>
      <Exemple titre={historique.cas.sansLiens}>
        <div data-cas="sans-liens">
          <HistoryTable de="team" passages={EFFECTIF} langue={langue} adresse={sansLien} />
        </div>
      </Exemple>
      <Exemple titre={historique.cas.long}>
        <div data-cas="long">
          <HistoryTable
            de="team"
            passages={[passage('Pseudonyme_Fictif_Sans_Aucune_Espace_40c', NOM_LONG, { capitaine: true })]}
            langue={langue}
            adresse={adresse}
          />
          <HistoryTable
            de="joueur"
            passages={[
              {
                ...PARCOURS[0]!,
                team: { slug: 'demo', nom: 'Association fictive des joueuses et joueurs du littoral', tag: 'AFJJL' },
              },
            ]}
            langue={langue}
            adresse={sansLien}
          />
        </div>
      </Exemple>
      <Exemple titre={historique.cas.avecAbsents}>
        <div data-cas="avec-absents">
          <HistoryTable de="team" passages={EFFECTIF.slice(0, 2)} langue={langue} adresse={adresse} absents={2} />
        </div>
      </Exemple>
      <Exemple titre={historique.cas.tousAbsents}>
        <div data-cas="tous-absents">
          <HistoryTable de="team" passages={[]} langue={langue} adresse={adresse} absents={3} />
        </div>
      </Exemple>
    </PageDemo>
  );
}
