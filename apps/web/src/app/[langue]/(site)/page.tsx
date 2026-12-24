import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { lireAccueil } from '@/api/accueil';
import { HeroCarousel } from '@/composants/HeroCarousel/HeroCarousel';
import { JoinBenefits } from '@/composants/JoinBenefits/JoinBenefits';
import { GamesCoverflow } from '@/composants/GamesCoverflow/GamesCoverflow';
import { adresseDisponible } from '@/config/disponibilite';
import { choisir } from '@/i18n/dictionnaire';
import communEn from '@/i18n/dictionnaires/commun.en';
import communFr from '@/i18n/dictionnaires/commun.fr';
import { estLangue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { Actualites, Associations, Chiffres, Communautes, Partenaires, textesAccueil, Tournois } from './page-sections';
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
      {accueil ? (
        <>
          <Actualites donnees={accueil.actualites} langue={langue} />
          <Chiffres donnees={accueil.chiffres} langue={langue} />
          <Tournois donnees={accueil.tournois} langue={langue} />
          {/* Il porte toute sa section, fond compris */}
          <GamesCoverflow
            jeux={accueil.jeux}
            langue={langue}
            adresses={accueil.jeux.map(({ slug }) => adresseDisponible('jeux', langue, slug))}
          />
        </>
      ) : (
        <p className="p-accueil__panne l-container">{textesAccueil(langue).panne}</p>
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
      {accueil && (
        <>
          <Communautes donnees={accueil.communautes} langue={langue} />
          <Associations donnees={accueil.associations} langue={langue} />
          <Partenaires donnees={accueil.partenaires} langue={langue} />
        </>
      )}
    </main>
  );
}
