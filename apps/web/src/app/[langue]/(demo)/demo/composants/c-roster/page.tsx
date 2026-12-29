import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { FicheTeam } from '@/api/fiche-team';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { Roster } from '@/composants/Roster/Roster';
import { choisir } from '@/i18n/dictionnaire';
import ficheTeamEn from '@/i18n/dictionnaires/fiche-team.en';
import ficheTeamFr from '@/i18n/dictionnaires/fiche-team.fr';
import { estLangue, localiser } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { imageDemo } from '../c-photo/images';

type Proprietes = { params: Promise<{ langue: string }> };

// Personnes, team et jeu entièrement fictifs
const JEU = { slug: 'jeu-a', nom: 'Jeu de combat', code: 'JC' };
const JOUEUR: FicheTeam['effectif'][number]['roles'][number] = { role: 'joueur', capitaine: false, jeu: JEU };

// Nom inventé de 121 caractères : deux parties de 60, séparées par une espace
const NOM_LONG = `${'Aïna-'.repeat(12)} ${'Houéfa'.repeat(10)}`;

const membre = (
  pseudo: string,
  nom: string | null,
  partiel: Partial<FicheTeam['effectif'][number]> = {},
): FicheTeam['effectif'][number] => ({
  joueur: { slug: pseudo, pseudo, nom, image: null },
  roles: [JOUEUR],
  depuis: '2026-01',
  ...partiel,
});

const EFFECTIF = [
  membre('Nova_Test', 'Afi Houessou', {
    joueur: { slug: 'nova', pseudo: 'Nova_Test', nom: 'Afi Houessou', image: imageDemo(3) },
    roles: [{ ...JOUEUR, capitaine: true }],
  }),
  membre('Orbite', 'Koffi Adjovi', { depuis: '2025-04' }),
  membre('Quartz', null, {
    roles: [
      { role: 'manager', capitaine: false, jeu: null },
      { role: 'entraineur', capitaine: false, jeu: JEU },
    ],
  }),
  membre('Sirius', 'Sèna Gbaguidi', { depuis: '2025-09' }),
];

const TEAM: FicheTeam = {
  slug: 'demo',
  nom: 'Les Lucioles',
  tag: 'LUC',
  logo: null,
  ville: 'Cotonou',
  departement: { cle: 'littoral', nom: 'Littoral' },
  jeux: [JEU],
  creation: '2025-01',
  club: null,
  membres: EFFECTIF.length,
  non_affiches: 0,
  effectif: EFFECTIF,
  passages: [],
  absents_historique: 0,
  lien: { prefixe: 'e', code: 'demo' },
  tournois: { nombre: 0, derniers: [] },
};

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr: ficheTeamFr, en: ficheTeamEn }).demo.effectif;

  return metadonnees({ langue, chemin: '/demo/composants/c-roster', titre, indexer: false });
}

export default async function DemoEffectif({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { effectif } = choisir(langue, { fr: ficheTeamFr, en: ficheTeamEn }).demo;
  const adresse = () => localiser(langue, '/demo/composants');

  const cas: { repere: string; titre: string; team: Partial<FicheTeam> }[] = [
    { repere: 'complet', titre: effectif.cas.complet, team: {} },
    { repere: 'sans-liens', titre: effectif.cas.sansLiens, team: {} },
    {
      repere: 'masques',
      titre: effectif.cas.masques,
      team: { membres: 4, non_affiches: 2, effectif: EFFECTIF.slice(0, 2) },
    },
    { repere: 'tous-masques', titre: effectif.cas.tousMasques, team: { membres: 3, non_affiches: 3, effectif: [] } },
    {
      repere: 'long',
      titre: effectif.cas.long,
      team: { membres: 1, effectif: [membre('Pseudonyme_Fictif_Sans_Aucune_Espace_40c', NOM_LONG)] },
    },
  ];

  return (
    <PageDemo titre={effectif.titre} langue={langue}>
      {cas.map(({ repere, titre, team }) => (
        <Exemple key={repere} titre={titre}>
          <div data-cas={repere}>
            <Roster
              team={{ ...TEAM, ...team }}
              langue={langue}
              adresse={repere === 'sans-liens' ? () => undefined : adresse}
            />
          </div>
        </Exemple>
      ))}
    </PageDemo>
  );
}
