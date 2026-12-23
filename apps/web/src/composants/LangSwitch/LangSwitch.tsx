'use client';

import { usePathname, useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { LANGUES, type Langue, decomposer, localiser } from '@/i18n/langues';
import './lang-switch.scss';

type Proprietes = { libelle: string; sombre?: boolean };

// Chaque langue se nomme dans la sienne : ces noms ne se traduisent pas. Le texte visible les commence (WCAG 2.5.3)
const NOMS: Record<Langue, string> = { fr: 'FR – Français', en: 'EN – English' };

function Liens({ libelle, sombre, requete }: Proprietes & { requete: string }) {
  const { langue, chemin } = decomposer(usePathname());
  const suite = requete ? `?${requete}` : '';

  return (
    <div className={sombre ? 'c-lang-switch c-lang-switch--sombre' : 'c-lang-switch'} role="group" aria-label={libelle}>
      {LANGUES.map((cible) => (
        <a
          key={cible}
          className="c-lang-switch__lien"
          href={localiser(cible, chemin + suite)}
          hrefLang={cible}
          lang={cible}
          aria-label={NOMS[cible]}
          aria-current={cible === langue ? 'true' : undefined}
          // Un lien court supprimé est rendu sous une autre adresse que celle du navigateur : celle du serveur vaut
          suppressHydrationWarning
        >
          {cible.toUpperCase()}
        </a>
      ))}
    </div>
  );
}

function AvecRequete(proprietes: Proprietes) {
  return <Liens {...proprietes} requete={useSearchParams().toString()} />;
}

/** FR / EN : deux liens vers la même page, paramètres compris. */
export function LangSwitch(proprietes: Proprietes) {
  return (
    <Suspense fallback={<Liens {...proprietes} requete="" />}>
      <AvecRequete {...proprietes} />
    </Suspense>
  );
}
