import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { TournoiAnnonce, TournoiPasse } from '@/api/fiche-jeu';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { TournamentList } from '@/composants/TournamentList/TournamentList';
import { choisir } from '@/i18n/dictionnaire';
import ficheJeuEn from '@/i18n/dictionnaires/fiche-jeu.en';
import ficheJeuFr from '@/i18n/dictionnaires/fiche-jeu.fr';
import { estLangue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';

type Proprietes = { params: Promise<{ langue: string }> };

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr: ficheJeuFr, en: ficheJeuEn }).demo.tournois;

  return metadonnees({ langue, chemin: '/demo/composants/c-tournament-list', titre, indexer: false });
}

export default async function DemoTournois({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { tournois, donnees } = choisir(langue, { fr: ficheJeuFr, en: ficheJeuEn }).demo;

  const passe = (rang: number, debut: string, fin = debut): TournoiPasse => ({
    slug: `demo-${rang}`,
    nom: `${donnees.tournoi} ${rang}`,
    langue,
    debut,
    fin,
  });
  const annonce = (rang: number, debut: string, changements: Partial<TournoiAnnonce> = {}): TournoiAnnonce => ({
    ...passe(rang, debut),
    lieu: donnees.lieu,
    statut: 'a-venir',
    ...changements,
  });
  const long = { nom: donnees.tournoiLong, lieu: '' };

  return (
    <PageDemo titre={tournois.titre} langue={langue}>
      <Exemple titre={tournois.cas.aVenir}>
        <div data-cas="a-venir">
          <TournamentList
            type="a-venir"
            langue={langue}
            tournois={[
              annonce(1, '2026-10-10', { statut: 'en-cours' }),
              annonce(2, '2026-10-31'),
              annonce(3, '2026-11-27', { fin: '2026-11-29' }),
            ]}
            adresses={['#', '#', '#']}
          />
        </div>
      </Exemple>
      <Exemple titre={tournois.cas.passes}>
        <div data-cas="passes">
          <TournamentList
            type="passes"
            langue={langue}
            tournois={[
              passe(1, '2026-10-04'),
              passe(2, '2026-09-13'),
              passe(3, '2026-08-21', '2026-08-23'),
              passe(4, '2026-08-09'),
            ]}
            adresses={[]}
          />
        </div>
      </Exemple>
      <Exemple titre={tournois.cas.long}>
        <div data-cas="long">
          <TournamentList
            type="a-venir"
            langue={langue}
            tournois={[annonce(1, '2026-12-05', long), annonce(2, '2026-12-11', { ...long, fin: '2026-12-13' })]}
            adresses={[]}
          />
        </div>
      </Exemple>
      <Exemple titre={tournois.cas.lieuLong}>
        <div data-cas="lieu-long">
          <TournamentList
            type="a-venir"
            langue={langue}
            tournois={[annonce(1, '2026-12-05', { lieu: donnees.lieuLong })]}
            adresses={[]}
          />
        </div>
      </Exemple>
    </PageDemo>
  );
}
