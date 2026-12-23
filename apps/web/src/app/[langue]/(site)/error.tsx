'use client';

import { usePathname, useRouter } from 'next/navigation';
import { startTransition } from 'react';
import { Button } from '@/composants/Button/Button';
import { choisir } from '@/i18n/dictionnaire';
import erreursEn from '@/i18n/dictionnaires/erreurs.en';
import erreursFr from '@/i18n/dictionnaires/erreurs.fr';
import { decomposer } from '@/i18n/langues';
import './[...reste]/erreurs.scss';

/** Erreur inattendue. L'erreur elle-même n'est pas lue : aucun détail technique à l'écran. */
export default function Erreur({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const { langue } = decomposer(usePathname());
  const t = choisir(langue, { fr: erreursFr, en: erreursEn }).erreur;
  const router = useRouter();
  // « reset » seul ne relance pas un rendu serveur
  const reessayer = () =>
    startTransition(() => {
      router.refresh();
      reset();
    });

  return (
    <main className="l-section">
      <title>{`${t.titre} — FBSE`}</title>
      <div className="l-container">
        <h1 className="p-erreur__titre">{t.titre}</h1>
        <p className="p-erreur__message">{t.message}</p>
        <Button onClick={reessayer}>{t.reessayer}</Button>
      </div>
    </main>
  );
}
