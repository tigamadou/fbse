import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { type JeuResume, lireJeux } from '@/api/jeux';
import { Breadcrumb } from '@/composants/Breadcrumb/Breadcrumb';
import { EmptyState } from '@/composants/EmptyState/EmptyState';
import { ErrorState } from '@/composants/ErrorState/ErrorState';
import { GameCard } from '@/composants/GameCard/GameCard';
import { LangNotice } from '@/composants/LangNotice/LangNotice';
import { adresseDisponible } from '@/config/disponibilite';
import { choisir } from '@/i18n/dictionnaire';
import jeuxEn from '@/i18n/dictionnaires/jeux.en';
import jeuxFr from '@/i18n/dictionnaires/jeux.fr';
import { estLangue, type Langue, localiser } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import './jeux.scss';

export const dynamic = 'force-dynamic';

type Proprietes = { params: Promise<{ langue: string }> };

const CHEMIN = '/jeux';
const textesDe = (langue: Langue) => choisir(langue, { fr: jeuxFr, en: jeuxEn });

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre, description } = textesDe(langue).meta;

  return metadonnees({ langue, chemin: CHEMIN, titre, description });
}

/** Mention de contenu non traduit et grille des cartes, ou état vide. */
function Liste({ jeux, langue }: { jeux: JeuResume[]; langue: Langue }): ReactNode {
  const textes = textesDe(langue);
  if (jeux.length === 0) return <EmptyState titre={textes.vide.titre} explication={textes.vide.explication} />;

  return (
    <>
      {jeux.some((jeu) => jeu.langue !== langue) && <LangNotice langue={langue} langueServie="fr" />}
      <ul role="list" className="p-jeux__grille" aria-label={textes.liste}>
        {jeux.map((jeu, rang) => (
          <li key={jeu.slug}>
            <GameCard
              jeu={jeu}
              langue={langue}
              href={adresseDisponible('jeux', langue, jeu.slug)}
              niveau={2}
              prioritaire={rang < 2}
            />
          </li>
        ))}
      </ul>
    </>
  );
}

export default async function PageJeux({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = textesDe(langue);
  const lecture = await lireJeux(langue);

  return (
    <main className="p-jeux">
      <div className="l-container">
        <Breadcrumb
          libelle={textes.filAriane.nom}
          etapes={[
            { libelle: textes.filAriane.accueil, href: localiser(langue, '/') },
            { libelle: textes.filAriane.page },
          ]}
        />
        <h1 className="p-jeux__titre">{textes.titre}</h1>
        <p className="p-jeux__introduction">{textes.introduction}</p>
        {lecture.etat === 'ok' ? (
          <Liste jeux={lecture.jeux} langue={langue} />
        ) : (
          <>
            {/* Panne survenue après le contrôle du proxy : réponse 200, à ne pas indexer */}
            <meta name="robots" content="noindex" />
            <ErrorState
              langue={langue}
              chemin={CHEMIN}
              parametres={{}}
              titre={textes.panne.titre}
              explication={textes.panne.explication}
            />
          </>
        )}
      </div>
    </main>
  );
}
