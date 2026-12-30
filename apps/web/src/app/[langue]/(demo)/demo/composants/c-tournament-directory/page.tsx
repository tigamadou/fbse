import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { TournamentDirectory } from '@/composants/TournamentDirectory/TournamentDirectory';
import { choisir } from '@/i18n/dictionnaire';
import tournoisEn from '@/i18n/dictionnaires/tournois.en';
import tournoisFr from '@/i18n/dictionnaires/tournois.fr';
import { estLangue, localiser } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { tournois } from './donnees';

type Proprietes = { params: Promise<{ langue: string }> };

const CHEMIN = '/demo/composants/c-tournament-directory';
const textesDe = { fr: tournoisFr, en: tournoisEn };

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, textesDe).demo.annuaire;

  return metadonnees({ langue, chemin: CHEMIN, titre, indexer: false });
}

export default async function DemoTournois({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { demo, vide } = choisir(langue, textesDe);
  // La ligne « sans-lien » n'a pas de page
  const adresse = (slug: string) => (slug === 'sans-lien' ? undefined : localiser(langue, `${CHEMIN}?tournoi=${slug}`));

  return (
    <PageDemo titre={demo.annuaire.titre} langue={langue}>
      <Exemple titre={demo.annuaire.exemple}>
        <TournamentDirectory langue={langue} tournois={tournois(langue)} adresse={adresse} />
      </Exemple>
      <Exemple titre={demo.annuaire.vide}>
        {/* L'état vide appartient à la page : le composant ne rend rien */}
        <TournamentDirectory langue={langue} tournois={[]} adresse={adresse} />
        <p>{vide.titre}</p>
      </Exemple>
    </PageDemo>
  );
}
