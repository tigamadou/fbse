import type { ReactNode } from 'react';
import { choisir } from '@/i18n/dictionnaire';
import habillageEn from '@/i18n/dictionnaires/habillage.en';
import habillageFr from '@/i18n/dictionnaires/habillage.fr';
import type { Langue } from '@/i18n/langues';
import './lang-notice.scss';

type Proprietes = { langue: Langue; langueServie: Langue; children?: ReactNode };

/** Contenu saisi servi dans une autre langue que celle de la page : on le dit, et on le marque. */
export function LangNotice({ langue, langueServie, children }: Proprietes) {
  if (langueServie === langue) return children;

  return (
    <>
      <p className="c-lang-notice">{choisir(langue, { fr: habillageFr, en: habillageEn }).nonTraduit}</p>
      {children ? <div lang={langueServie}>{children}</div> : null}
    </>
  );
}
