import type { ReactNode } from 'react';
import type { ArticleResume } from '@/api/contenus';
import { Button } from '@/composants/Button/Button';
import { Photo } from '@/composants/Photo/Photo';
import { choisir } from '@/i18n/dictionnaire';
import carrouselEn from '@/i18n/dictionnaires/carrousel.en';
import carrouselFr from '@/i18n/dictionnaires/carrousel.fr';
import categoriesEn from '@/i18n/dictionnaires/categories.en';
import categoriesFr from '@/i18n/dictionnaires/categories.fr';
import { formaterDate } from '@/i18n/formats';
import type { Langue } from '@/i18n/langues';
import { Carrousel } from './Carrousel';
import { PHOTO_PRESENTATION } from './presentation';
import './hero-carousel.scss';

type Proprietes = {
  articles: ArticleResume[];
  langue: Langue;
  /** Alignées sur `articles` ; vide : aucune page d'article, donc pas de bouton « Lire l'article » */
  adresses: { articles: string[]; toutes?: string };
  presentation: { voirCompetitions?: string; explorerBase?: string };
};

/**
 * Carrousel des articles en vedette ; sans article, la présentation de la fédération. Il porte le seul `h1` de la page
 * qui l'emploie.
 */
export function HeroCarousel({ articles, langue, adresses, presentation }: Proprietes): ReactNode {
  const textes = choisir(langue, { fr: carrouselFr, en: carrouselEn });

  if (articles.length > 0) {
    const categories = choisir(langue, { fr: categoriesFr, en: categoriesEn });
    const diapositives = articles.map((article, rang) => ({
      slug: article.slug,
      categorie: categories[article.categorie],
      date: formaterDate(new Date(article.publie_le), langue),
      titre: article.titre,
      chapo: article.chapo,
      lang: article.langue === langue ? undefined : article.langue,
      image: article.image,
      href: adresses.articles[rang],
      position: textes.position.replace('{rang}', String(rang + 1)).replace('{total}', String(articles.length)),
    }));

    // Une à une : le client ne reçoit que les libellés qu'il affiche
    const { region, roledescription, diapositive, lire, toutes, precedent, suivant, pause, reprendre, annonce } =
      textes;
    const libelles = {
      region,
      roledescription,
      diapositive,
      lire,
      toutes,
      precedent,
      suivant,
      pause,
      reprendre,
      annonce,
    };

    return (
      <>
        <h1 className="u-sr-only">{textes.titre}</h1>
        <Carrousel diapositives={diapositives} toutes={adresses.toutes} libelles={libelles} />
      </>
    );
  }

  const { surtitre, texte, texteCourt, voirCompetitions, explorerBase } = textes.presentation;

  return (
    <section className="c-hero-carousel">
      <div className="c-hero-carousel__diapo c-hero-carousel__diapo--presentation">
        <Photo image={PHOTO_PRESENTATION} sizes="(max-width: 767px) 400px, 100vw" prioritaire />
        <div className="c-hero-carousel__contenu l-container">
          <p className="c-hero-carousel__surtitre">{surtitre}</p>
          <h1 className="c-hero-carousel__titre">{textes.titre}</h1>
          <p className="c-hero-carousel__texte c-hero-carousel__texte--long">{texte}</p>
          <p className="c-hero-carousel__texte c-hero-carousel__texte--court">{texteCourt}</p>
          <div className="c-hero-carousel__actions">
            {presentation.voirCompetitions && (
              <Button href={presentation.voirCompetitions} taille={48}>
                {voirCompetitions}
              </Button>
            )}
            {presentation.explorerBase && (
              <Button href={presentation.explorerBase} variante="secondaire" taille={48}>
                {explorerBase}
              </Button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
