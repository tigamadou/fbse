import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { lireSante } from '@/api/client';
import { EtatApi } from '@/composants/EtatApi/EtatApi';
import { choisir } from '@/i18n/dictionnaire';
import communEn from '@/i18n/dictionnaires/commun.en';
import communFr from '@/i18n/dictionnaires/commun.fr';
import { estLangue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import './page.scss';

// Rendue à chaque visite : elle affiche l'état du moment
export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ langue: string }> }): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { description } = choisir(langue, { fr: communFr, en: communEn });

  return metadonnees({ langue, chemin: '/', titre: 'FBSE', description });
}

/** Page provisoire, remplacée par l'accueil au plan 1. */
export default async function Accueil() {
  const sante = await lireSante();
  return (
    <main className="l-section">
      <div className="l-container">
        <h1 className="p-provisoire__titre">FBSE</h1>
        <EtatApi sante={sante} />
      </div>
    </main>
  );
}
