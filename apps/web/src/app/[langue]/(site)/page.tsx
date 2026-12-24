import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { lireAccueil } from '@/api/accueil';
import { HeroCarousel } from '@/composants/HeroCarousel/HeroCarousel';
import { JoinBenefits } from '@/composants/JoinBenefits/JoinBenefits';
import { adresseDisponible } from '@/config/disponibilite';
import { choisir } from '@/i18n/dictionnaire';
import accueilEn from '@/i18n/dictionnaires/accueil.en';
import accueilFr from '@/i18n/dictionnaires/accueil.fr';
import communEn from '@/i18n/dictionnaires/commun.en';
import communFr from '@/i18n/dictionnaires/commun.fr';
import { estLangue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import './page.scss';

type Proprietes = { params: Promise<{ langue: string }> };

// Rendue à chaque visite : un article apparaît à sa date
export const dynamic = 'force-dynamic';

// Sans appel à l'API : le titre reste là en panne, et la page indexable
export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { description } = choisir(langue, { fr: communFr, en: communEn });

  return metadonnees({ langue, chemin: '/', titre: 'FBSE', description });
}

export default async function Accueil({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const accueil = await lireAccueil(langue);
  const articles = accueil?.carrousel ?? [];
  const actualites = adresseDisponible('actualites', langue);

  return (
    <main className="p-accueil">
      {/* Il porte le seul h1 de la page */}
      <HeroCarousel
        articles={articles}
        langue={langue}
        adresses={{
          articles: actualites ? articles.map(({ slug }) => adresseDisponible('actualites', langue, slug)!) : [],
          toutes: actualites,
        }}
        presentation={{
          voirCompetitions: adresseDisponible('tournois', langue),
          explorerBase: adresseDisponible('joueurs', langue),
        }}
      />
      {!accueil && (
        <p className="p-accueil__panne l-container">{choisir(langue, { fr: accueilFr, en: accueilEn }).panne}</p>
      )}
      <section className="p-accueil__rejoindre l-section">
        <div className="l-container">
          <JoinBenefits
            langue={langue}
            rejoindre={adresseDisponible('inscription', langue)}
            enSavoirPlus={adresseDisponible('federation', langue)}
          />
        </div>
      </section>
    </main>
  );
}
