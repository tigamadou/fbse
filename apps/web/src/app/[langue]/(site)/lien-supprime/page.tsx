import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Button } from '@/composants/Button/Button';
import { choisir } from '@/i18n/dictionnaire';
import liensEn from '@/i18n/dictionnaires/liens.en';
import liensFr from '@/i18n/dictionnaires/liens.fr';
import { estLangue, localiser } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import './lien-supprime.scss';

type Proprietes = { params: Promise<{ langue: string }> };

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr: liensFr, en: liensEn });

  return metadonnees({ langue, chemin: '/lien-supprime', titre, indexer: false });
}

/** Affichée par le proxy, avec le statut 410, à l'adresse d'un lien court dont le contenu a été supprimé. */
export default async function LienSupprime({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre, explication, retour } = choisir(langue, { fr: liensFr, en: liensEn });

  return (
    <main className="l-section">
      <div className="l-container p-lien-supprime">
        <h1 className="p-lien-supprime__titre">{titre}</h1>
        <p className="p-lien-supprime__explication">{explication}</p>
        <Button href={localiser(langue, '/')}>{retour}</Button>
      </div>
    </main>
  );
}
