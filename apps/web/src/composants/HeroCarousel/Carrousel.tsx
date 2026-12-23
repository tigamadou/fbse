'use client';

import type { ReactNode } from 'react';
import type { ImageServie } from '@/api/images';
import { Button } from '@/composants/Button/Button';
import { Photo } from '@/composants/Photo/Photo';

export type Diapositive = {
  slug: string;
  categorie: string;
  date: string;
  titre: string;
  chapo: string;
  /** Seulement si l'article n'est pas dans la langue de la page */
  lang?: 'fr' | 'en';
  image: ImageServie | null;
  /** Absente : la page de l'article n'existe pas encore */
  href?: string;
  position: string;
};

type Proprietes = {
  diapositives: Diapositive[];
  toutes?: string;
  libelles: { region: string; roledescription: string; diapositive: string; lire: string; toutes: string };
};

/** Articles en vedette, un à la fois. Le premier est lisible sans JavaScript. */
export function Carrousel({ diapositives, toutes, libelles }: Proprietes): ReactNode {
  const courant = 0;

  return (
    <section className="c-hero-carousel" aria-roledescription={libelles.roledescription} aria-label={libelles.region}>
      {diapositives.map((d, rang) => (
        <div
          key={d.slug}
          className={rang === courant ? 'c-hero-carousel__diapo is-active' : 'c-hero-carousel__diapo'}
          role="group"
          aria-roledescription={libelles.diapositive}
          aria-label={d.position}
          inert={rang !== courant}
        >
          {rang === courant && d.image && <Photo image={d.image} sizes="100vw" prioritaire />}
          <div className="c-hero-carousel__contenu l-container">
            <p className="c-hero-carousel__surtitre">
              {d.categorie} · {d.date}
            </p>
            <h2 className="c-hero-carousel__titre" lang={d.lang}>
              {d.titre}
            </h2>
            <p className="c-hero-carousel__texte" lang={d.lang}>
              {d.chapo}
            </p>
            <div className="c-hero-carousel__actions">
              {d.href && (
                <Button href={d.href} taille={48}>
                  {libelles.lire}
                </Button>
              )}
              {toutes && (
                <Button href={toutes} variante="secondaire" taille={48}>
                  {libelles.toutes}
                </Button>
              )}
            </div>
          </div>
        </div>
      ))}
    </section>
  );
}
