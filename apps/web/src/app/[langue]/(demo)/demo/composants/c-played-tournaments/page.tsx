import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { TournoiJoue } from '@/api/tournois-joues';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { PlayedTournaments } from '@/composants/PlayedTournaments/PlayedTournaments';
import { choisir } from '@/i18n/dictionnaire';
import ficheJoueurEn from '@/i18n/dictionnaires/fiche-joueur.en';
import ficheJoueurFr from '@/i18n/dictionnaires/fiche-joueur.fr';
import { estLangue, localiser } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';

type Proprietes = { params: Promise<{ langue: string }> };

// Tournois, teams et jeux entièrement fictifs
const JEU = { slug: 'jeu-a', nom: 'Jeu de combat', code: 'JC' };
const TEAM = { slug: 'demo', nom: 'Les Lucioles', tag: 'LUC' };

// Nom inventé de 120 caractères, sans espace
const NOM_LONG = 'Grandchampionnat'.repeat(8).slice(0, 120);

const tournoi = (slug: string, nom: string, partiel: Partial<TournoiJoue> = {}): TournoiJoue => ({
  slug,
  nom,
  langue: 'fr',
  debut: '2026-11-14',
  fin: '2026-11-14',
  statut: 'termine',
  jeux: [JEU],
  team: null,
  ...partiel,
});

const TOURNOIS = [
  tournoi('ligue', 'Ligue des Lucioles', { debut: '2026-09-05', fin: '2027-01-30', statut: 'en-cours', team: TEAM }),
  tournoi('coupe', 'Coupe du Lac', { jeux: [JEU, { slug: 'jeu-b', nom: 'Jeu de football', code: 'JF' }] }),
  tournoi('open', 'Open des Comètes', { debut: '2026-03-07', fin: '2026-03-08', team: TEAM }),
];

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr: ficheJoueurFr, en: ficheJoueurEn }).demo.joues;

  return metadonnees({ langue, chemin: '/demo/composants/c-played-tournaments', titre, indexer: false });
}

export default async function DemoTournoisJoues({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { joues } = choisir(langue, { fr: ficheJoueurFr, en: ficheJoueurEn }).demo;
  const adresse = () => localiser(langue, '/demo/composants');

  return (
    <PageDemo titre={joues.titre} langue={langue}>
      <Exemple titre={joues.cas.complet}>
        <div data-cas="complet">
          <PlayedTournaments tournois={TOURNOIS} langue={langue} adresse={adresse} adresseTeam={adresse} />
        </div>
      </Exemple>
      <Exemple titre={joues.cas.sansLiens}>
        <div data-cas="sans-liens">
          <PlayedTournaments tournois={TOURNOIS} langue={langue} adresse={() => undefined} />
        </div>
      </Exemple>
      <Exemple titre={joues.cas.long}>
        <div data-cas="long">
          <PlayedTournaments
            tournois={[
              tournoi('long', NOM_LONG, {
                debut: '2026-09-30',
                fin: '2026-10-01',
                team: { slug: 'demo', tag: 'AFJJL', nom: 'Association fictive des joueuses et joueurs du littoral' },
              }),
            ]}
            langue={langue}
            adresse={adresse}
            adresseTeam={adresse}
          />
        </div>
      </Exemple>
    </PageDemo>
  );
}
