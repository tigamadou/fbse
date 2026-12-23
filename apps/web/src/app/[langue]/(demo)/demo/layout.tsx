import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { estProduction } from '@/config/site';

// La porte se décide à chaque requête, jamais à la compilation
export const dynamic = 'force-dynamic';

export const metadata: Metadata = { robots: { index: false, follow: false } };

/**
 * Seconde barrière des pages `/demo/…`. La porte est dans `src/proxy.ts` : seule, celle-ci donne le statut 404 mais
 * n'empêche pas la page d'être rendue et envoyée.
 */
export default function Layout({ children }: { children: ReactNode }) {
  if (estProduction()) notFound();
  return children;
}
