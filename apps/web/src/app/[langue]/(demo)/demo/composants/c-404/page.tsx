import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Introuvable } from '@/composants/Introuvable/Introuvable';
import { choisir } from '@/i18n/dictionnaire';
import erreursEn from '@/i18n/dictionnaires/erreurs.en';
import erreursFr from '@/i18n/dictionnaires/erreurs.fr';
import { estLangue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';

type Proprietes = { params: Promise<{ langue: string }> };

const CHEMIN = '/demo/composants/c-404';

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr: erreursFr, en: erreursEn }).introuvable;

  return metadonnees({ langue, chemin: CHEMIN, titre, indexer: false });
}

// Sans PageDemo : « Introuvable » rend déjà le <main> et le h1
export default async function DemoIntrouvable({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();

  return <Introuvable langue={langue} />;
}
