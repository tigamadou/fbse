import type { ReactNode } from 'react';
import type { ArticleResume } from '@/api/contenus';
import { Photo } from '@/composants/Photo/Photo';
import { PhotoALApproche } from '@/composants/Photo/PhotoALApproche';
import { choisir } from '@/i18n/dictionnaire';
import categoriesEn from '@/i18n/dictionnaires/categories.en';
import categoriesFr from '@/i18n/dictionnaires/categories.fr';
import { formaterDate } from '@/i18n/formats';
import type { Langue } from '@/i18n/langues';
import './news-card.scss';

type Proprietes = {
  article: ArticleResume;
  langue: Langue;
  /** Absent : la carte n'a aucun lien */
  href?: string;
  variante?: 'accueil' | 'liste' | 'ligne' | 'liee';
  niveau?: 2 | 3;
  sizes: string;
  /** La photo n'est demandée qu'à son entrée dans l'écran */
  aLApproche?: boolean;
};

/** Carte d'un article : photo, catégorie et titre ; date et chapô selon la variante. */
export function NewsCard(proprietes: Proprietes): ReactNode {
  const { article, langue, href, variante = 'accueil', niveau = 3, sizes, aLApproche } = proprietes;
  const Vignette = aLApproche ? PhotoALApproche : Photo;
  const categorie = choisir(langue, { fr: categoriesFr, en: categoriesEn })[article.categorie];
  const Titre = `h${niveau}` as const;
  // Texte non traduit : marqué pour les lecteurs d'écran, sans mention
  const lang = article.langue === langue ? undefined : article.langue;

  return (
    <article className={`c-news-card c-news-card--${variante}`}>
      {/* Le titre vient en premier dans le document ; la feuille de style place le média */}
      <Titre className="c-news-card__titre" lang={lang}>
        {href ? (
          <a className="c-news-card__lien" href={href}>
            {article.titre}
          </a>
        ) : (
          article.titre
        )}
      </Titre>
      <div className="c-news-card__media">
        {article.image ? (
          <Vignette image={article.image} sizes={sizes} />
        ) : (
          <span className="c-news-card__vide" aria-hidden="true" />
        )}
      </div>
      <p className="c-news-card__meta">
        <span className="c-news-card__categorie">{categorie}</span>
        {variante !== 'accueil' && (
          <>
            {' '}
            {/* Le séparateur et la date passent ensemble à la ligne */}
            <span className="c-news-card__date">
              {variante !== 'liste' && <span className="c-news-card__separateur">· </span>}
              <time dateTime={article.publie_le}>{formaterDate(new Date(article.publie_le), langue)}</time>
            </span>
          </>
        )}
      </p>
      {(variante === 'liste' || variante === 'ligne') && (
        <p className="c-news-card__chapo" lang={lang}>
          {article.chapo}
        </p>
      )}
    </article>
  );
}
