import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { lireLienService } from '@/api/liens';
import { estLangue } from '@/i18n/langues';
import { metadonneesQr, PleinEcran } from '../../../plein-ecran';

type Proprietes = { params: Promise<{ langue: string; prefixe: string; code: string; service: string }> };

// Métadonnées et page lisent le même lien : un seul appel à l'API
const lire = cache(lireLienService);

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue, prefixe, code, service } = await params;
  if (!estLangue(langue)) notFound();
  return metadonneesQr(langue, await lire(prefixe, code, service, langue));
}

export default async function PageQrService({ params }: Proprietes) {
  const { langue, prefixe, code, service } = await params;
  if (!estLangue(langue)) notFound();
  const lecture = await lire(prefixe, code, service, langue);

  return <PleinEcran langue={langue} demande={{ prefixe, code, service }} lecture={lecture} />;
}
