import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { SiteFooter } from '@/composants/SiteFooter/SiteFooter';
import { SiteHeader } from '@/composants/SiteHeader/SiteHeader';
import { SkipLink } from '@/composants/SiteHeader/SkipLink';
import { choisir } from '@/i18n/dictionnaire';
import habillageEn from '@/i18n/dictionnaires/habillage.en';
import habillageFr from '@/i18n/dictionnaires/habillage.fr';
import { estLangue } from '@/i18n/langues';

// Les paramètres de FR / EN sont rendus par le serveur ; les réseaux et l'année sont lus à chaque requête
export const dynamic = 'force-dynamic';

/** Habillage des pages du site. Chaque page pose son `<main>`. */
export default async function Layout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ langue: string }>;
}) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { evitement } = choisir(langue, { fr: habillageFr, en: habillageEn });

  return (
    <>
      <SkipLink libelle={evitement} />
      <SiteHeader langue={langue} />
      <div id="contenu" tabIndex={-1}>
        {children}
      </div>
      <SiteFooter langue={langue} />
    </>
  );
}
