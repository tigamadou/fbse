import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { estProduction } from '@/config/site';

// La porte se décide à chaque requête, jamais à la compilation
export const dynamic = 'force-dynamic';

export const metadata: Metadata = { robots: { index: false, follow: false } };

/** Porte unique de toutes les pages `/demo/…` : fermées en production. */
export default function Layout({ children }: { children: ReactNode }) {
  if (estProduction()) notFound();
  return children;
}
