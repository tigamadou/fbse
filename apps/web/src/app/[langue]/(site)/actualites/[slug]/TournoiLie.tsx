import type { ReactNode } from 'react';
import type { Article } from '@/api/actualites';
import { choisir } from '@/i18n/dictionnaire';
import articleEn from '@/i18n/dictionnaires/article.en';
import articleFr from '@/i18n/dictionnaires/article.fr';
import { formaterDate } from '@/i18n/formats';
import type { Langue } from '@/i18n/langues';
import './article.scss';

type Proprietes = {
  tournoi: NonNullable<Article['tournoi']>;
  langue: Langue;
  /** Absent : la page du tournoi n'existe pas encore */
  href?: string;
};

/** Le tournoi dont parle l'article. */
export function TournoiLie({ tournoi, langue, href }: Proprietes): ReactNode {
  const t = choisir(langue, { fr: articleFr, en: articleEn });
  const lang = tournoi.langue === langue ? undefined : tournoi.langue;
  const contenu = (
    <>
      <span className="p-article__tournoi-code">{tournoi.code}</span>
      <span className="p-article__tournoi-texte">
        <span className="p-article__tournoi-surtitre">{t.tournoiLie}</span>
        <span className="p-article__tournoi-nom" lang={lang}>
          {tournoi.nom}
        </span>
        <span className="p-article__tournoi-date">
          {formaterDate(new Date(tournoi.debut), langue)} · <span lang={lang}>{tournoi.lieu}</span>
        </span>
      </span>
      {href && (
        <span className="p-article__tournoi-voir">
          {t.voir} <span aria-hidden="true">→</span>
        </span>
      )}
    </>
  );

  return href ? (
    <a className="p-article__tournoi" href={href}>
      {contenu}
    </a>
  ) : (
    <div className="p-article__tournoi">{contenu}</div>
  );
}
