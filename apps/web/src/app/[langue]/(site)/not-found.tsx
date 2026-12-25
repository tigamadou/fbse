'use client';

import { usePathname } from 'next/navigation';
import { Introuvable } from '@/composants/Introuvable/Introuvable';
import { choisir } from '@/i18n/dictionnaire';
import erreursEn from '@/i18n/dictionnaires/erreurs.en';
import erreursFr from '@/i18n/dictionnaires/erreurs.fr';
import { decomposer } from '@/i18n/langues';

/** 404 du site. Next ne lui passe pas la langue : l'adresse la donne. */
export default function IntrouvableDuSite() {
  const { langue } = decomposer(usePathname());
  const t = choisir(langue, { fr: erreursFr, en: erreursEn }).introuvable;

  return (
    <>
      <title>{`${t.titre} — FBSE`}</title>
      <Introuvable langue={langue} />
    </>
  );
}
