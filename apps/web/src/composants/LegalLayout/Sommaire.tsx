'use client';

import { type ReactNode, useEffect, useState } from 'react';
import type { Langue } from '@/i18n/langues';
import { articleCourant } from './courant';

type Proprietes = {
  /** « Sommaire », déjà traduit */
  titre: string;
  /** « Sommaire · 5 articles » */
  resume: string;
  articles: { cle: string; titre: string }[];
  /** Langue des titres, si elle diffère de celle de la page */
  lang?: Langue;
};

/**
 * Liens d'ancre vers les articles : repliés sur petit écran, en colonne fixe sur grand écran (une seule des deux
 * variantes est affichée). La marque de l'article en cours n'arrive qu'avec JavaScript.
 */
export function Sommaire({ titre, resume, articles, lang }: Proprietes): ReactNode {
  const [courant, setCourant] = useState<string>();

  useEffect(() => {
    let image = 0;
    const calculer = () => {
      image = 0;
      const positions = articles.flatMap(({ cle }) => {
        const article = document.getElementById(cle);
        return article ? [{ cle, haut: article.getBoundingClientRect().top }] : [];
      });
      const enBas = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      setCourant(articleCourant(positions, { hauteur: window.innerHeight, enBas }, window.location.hash.slice(1)));
    };
    const planifier = () => {
      image ||= requestAnimationFrame(calculer);
    };

    calculer();
    window.addEventListener('scroll', planifier, { passive: true });
    window.addEventListener('resize', planifier);
    window.addEventListener('hashchange', planifier);
    return () => {
      cancelAnimationFrame(image);
      window.removeEventListener('scroll', planifier);
      window.removeEventListener('resize', planifier);
      window.removeEventListener('hashchange', planifier);
    };
  }, [articles]);

  const liste = (
    <ol role="list" className="c-legal-layout__liste" lang={lang}>
      {articles.map((article, rang) => (
        <li key={article.cle}>
          {/* Lien ordinaire : le navigateur fait défiler jusqu'à l'ancre, avec ou sans JavaScript */}
          <a
            className="c-legal-layout__entree"
            href={`#${article.cle}`}
            aria-current={article.cle === courant ? 'location' : undefined}
          >
            <span className="c-legal-layout__rang">{rang + 1}</span>
            <span>{article.titre}</span>
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <nav className="c-legal-layout__sommaire" aria-label={titre}>
      <details className="c-legal-layout__repli">
        <summary className="c-legal-layout__resume">{resume}</summary>
        {liste}
      </details>
      <div className="c-legal-layout__fixe">
        <p className="c-legal-layout__sommaire-titre">{titre}</p>
        {liste}
      </div>
    </nav>
  );
}
