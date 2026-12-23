'use client';

import { usePathname } from 'next/navigation';
import { Button } from '@/composants/Button/Button';
import { choisir } from '@/i18n/dictionnaire';
import erreursEn from '@/i18n/dictionnaires/erreurs.en';
import erreursFr from '@/i18n/dictionnaires/erreurs.fr';
import { decomposer, localiser } from '@/i18n/langues';
import './[...reste]/erreurs.scss';

/** 404 du site. Next ne lui passe pas la langue : l'adresse la donne. */
export default function Introuvable() {
  const { langue } = decomposer(usePathname());
  const t = choisir(langue, { fr: erreursFr, en: erreursEn }).introuvable;

  return (
    <main className="l-section">
      <title>{`${t.titre} — FBSE`}</title>
      <div className="l-container">
        <h1 className="p-erreur__titre">{t.titre}</h1>
        <p className="p-erreur__message">{t.message}</p>
        <Button href={localiser(langue, '/')}>{t.accueil}</Button>
      </div>
    </main>
  );
}
