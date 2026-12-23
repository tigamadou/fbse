import type { ReactNode } from 'react';
import { choisir } from '@/i18n/dictionnaire';
import demoEn from '@/i18n/dictionnaires/demo.en';
import demoFr from '@/i18n/dictionnaires/demo.fr';
import { type Langue, localiser } from '@/i18n/langues';
import './demo.scss';

/** Page de démonstration d'un composant : elle pose le seul `<main>`. */
export function PageDemo({ titre, langue, children }: { titre: string; langue: Langue; children: ReactNode }) {
  const { retourListe } = choisir(langue, { fr: demoFr, en: demoEn });
  return (
    <main className="l-section">
      <div className="l-container">
        <a className="c-demo__retour" href={localiser(langue, '/demo/composants')}>
          {retourListe}
        </a>
        <h1 className="c-demo__titre">{titre}</h1>
        {children}
      </div>
    </main>
  );
}

/** Un état ou une variante. Pour aligner plusieurs éléments, les réunir dans `.c-demo__rangee`. */
export function Exemple({ titre, sombre, children }: { titre: string; sombre?: boolean; children: ReactNode }) {
  return (
    <section className={sombre ? 'c-demo__exemple c-demo__exemple--sombre' : 'c-demo__exemple'}>
      <h2 className="c-demo__sous-titre">{titre}</h2>
      {children}
    </section>
  );
}
