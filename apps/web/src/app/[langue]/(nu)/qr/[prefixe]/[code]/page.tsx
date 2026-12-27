import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { lireLien } from '@/api/liens';
import { estLangue } from '@/i18n/langues';
import { metadonneesQr, PleinEcran } from '../../plein-ecran';

type Proprietes = { params: Promise<{ langue: string; prefixe: string; code: string }> };

// Métadonnées et page lisent le même lien : un seul appel à l'API
const lire = cache(lireLien);

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue, prefixe, code } = await params;
  if (!estLangue(langue)) notFound();
  return metadonneesQr(langue, await lire(prefixe, code, langue));
}

export default async function PageQr({ params }: Proprietes) {
  const { langue, prefixe, code } = await params;
  if (!estLangue(langue)) notFound();
  const lecture = await lire(prefixe, code, langue);

  return <PleinEcran langue={langue} demande={{ prefixe, code }} lecture={lecture} />;
}
