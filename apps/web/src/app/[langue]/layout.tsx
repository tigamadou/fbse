import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { estLangue } from '@/i18n/langues';
import '../globals.scss';

// Rien n'est figé à la compilation : les adresses et les démonstrations dépendent de l'environnement d'exécution
export const dynamic = 'force-dynamic';

/** Seule mise en page racine. L'habillage appartient aux groupes de routes. */
export default async function Layout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ langue: string }>;
}) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();

  return (
    <html lang={langue}>
      <body>{children}</body>
    </html>
  );
}
