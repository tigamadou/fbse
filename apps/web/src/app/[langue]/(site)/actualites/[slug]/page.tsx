import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cache, type ReactNode } from 'react';
import { type Article, lireArticle } from '@/api/actualites';
import { lireLien } from '@/api/liens';
import { ArticleBody } from '@/composants/ArticleBody/ArticleBody';
import { Breadcrumb } from '@/composants/Breadcrumb/Breadcrumb';
import { ErrorState } from '@/composants/ErrorState/ErrorState';
import { LangNotice } from '@/composants/LangNotice/LangNotice';
import { NewsCard } from '@/composants/NewsCard/NewsCard';
import { Photo } from '@/composants/Photo/Photo';
import { adresseDisponible } from '@/config/disponibilite';
import { choisir } from '@/i18n/dictionnaire';
import actualitesEn from '@/i18n/dictionnaires/actualites.en';
import actualitesFr from '@/i18n/dictionnaires/actualites.fr';
import articleEn from '@/i18n/dictionnaires/article.en';
import articleFr from '@/i18n/dictionnaires/article.fr';
import categoriesEn from '@/i18n/dictionnaires/categories.en';
import categoriesFr from '@/i18n/dictionnaires/categories.fr';
import { formaterDate } from '@/i18n/formats';
import { estLangue, type Langue, localiser } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { Partage } from './Partage';
import { TournoiLie } from './TournoiLie';
import './article.scss';

export const dynamic = 'force-dynamic';

type Proprietes = { params: Promise<{ langue: string; slug: string }> };

// Une seule lecture pour les métadonnées et la page d'une même requête
const lire = cache(lireArticle);

/** La langue et l'article demandés ; « indisponible » après une panne, 404 pour tout article absent. */
async function demander({ params }: Proprietes) {
  const { langue, slug } = await params;
  if (!estLangue(langue)) notFound();
  const lecture = await lire(slug, langue);
  // Le proxy a déjà rendu les 404 et les 410 : seul un retrait survenu depuis arrive ici
  if (lecture.etat === 'introuvable' || lecture.etat === 'supprime') notFound();
  return { langue, slug, article: lecture.etat === 'ok' ? lecture.article : null };
}

export async function generateMetadata(proprietes: Proprietes): Promise<Metadata> {
  const { langue, article } = await demander(proprietes);
  // En panne, le titre de la liste : un document en a toujours un. La balise « noindex » vient de la page
  if (!article) return { title: choisir(langue, { fr: actualitesFr, en: actualitesEn }).titre };

  return metadonnees({
    langue,
    chemin: `/actualites/${article.slug}`,
    titre: article.titre,
    description: article.chapo,
    partage: {
      image: article.image?.partage ?? null,
      // Sans photo, l'image est le sigle : la description de la photo ne la concerne pas
      description: (article.image && article.description_photo) || article.titre,
      langueContenu: article.langue,
      publieLe: article.publie_le,
    },
  });
}

/** Catégorie, titre, chapô, signature et photo. */
function EnTete({ article, langue }: { article: Article; langue: Langue }): ReactNode {
  const t = choisir(langue, { fr: articleFr, en: articleEn });
  const categorie = choisir(langue, { fr: categoriesFr, en: categoriesEn })[article.categorie];
  const lang = article.langue === langue ? undefined : article.langue;
  const { image, legende, credit, signature } = article;
  const sousPhoto = [legende, credit && `© ${credit}`].filter(Boolean).join(' ');

  return (
    <>
      <p className="p-article__categorie">
        <span className="p-article__puce">{categorie}</span>
      </p>
      <div className="p-article__titre-bloc">
        <LangNotice langue={langue} langueServie={article.langue}>
          <h1 className="p-article__titre">{article.titre}</h1>
        </LangNotice>
      </div>
      <p className="p-article__chapo" lang={lang}>
        {article.chapo}
      </p>
      <p className="p-article__signature">
        <span className="p-article__avatar" aria-hidden="true" />
        <span>
          {signature && (
            <>
              <strong className="p-article__auteur" lang={lang}>
                {signature}
              </strong>
              <span className="p-article__separateur"> · </span>
            </>
          )}
          <time dateTime={article.publie_le}>{formaterDate(new Date(article.publie_le), langue)}</time>
          {' · '}
          <span className="p-article__lecture">{t.lecture(article.minutes)}</span>
          <span className="p-article__court">{t.court(article.minutes)}</span>
        </span>
      </p>
      {image && (
        <figure className="p-article__figure" lang={lang}>
          <Photo
            image={image}
            description={article.description_photo || undefined}
            prioritaire
            sizes="(min-width: 1280px) 1200px, 100vw"
          />
          {sousPhoto && <figcaption>{sousPhoto}</figcaption>}
        </figure>
      )}
    </>
  );
}

function Lies({ articles, langue }: { articles: Article['lies']; langue: Langue }): ReactNode {
  if (articles.length === 0) return null;

  return (
    <section className="p-article__lies">
      <h2 className="p-article__lies-titre">{choisir(langue, { fr: articleFr, en: articleEn }).lies}</h2>
      <ul className="p-article__lies-grille" role="list">
        {articles.map((lie) => (
          <li key={lie.slug}>
            <NewsCard
              article={lie}
              langue={langue}
              href={adresseDisponible('actualites', langue, lie.slug)}
              variante="liee"
              niveau={3}
              sizes="(min-width: 1440px) 440px, (min-width: 768px) 31vw, calc(100vw - 40px)"
            />
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Panne survenue après le contrôle du proxy : réponse 200, à ne pas indexer, lisible sans JavaScript. */
function Panne({ langue, slug }: { langue: Langue; slug: string }): ReactNode {
  const textes = choisir(langue, { fr: actualitesFr, en: actualitesEn });

  return (
    <main className="p-article p-article--panne">
      <meta name="robots" content="noindex" />
      <div className="l-container">
        <h1 className="p-article__titre">{textes.titre}</h1>
        <ErrorState
          langue={langue}
          chemin={`/actualites/${slug}`}
          parametres={{}}
          titre={textes.panne.titre}
          explication={textes.panne.explication}
        />
      </div>
    </main>
  );
}

export default async function PageArticle(proprietes: Proprietes) {
  const { langue, slug, article } = await demander(proprietes);
  if (!article) return <Panne langue={langue} slug={slug} />;

  const t = choisir(langue, { fr: articleFr, en: articleEn });
  const categorie = choisir(langue, { fr: categoriesFr, en: categoriesEn })[article.categorie];
  const lien = await lireLien(article.lien.prefixe, article.lien.code, langue);
  const { tournoi } = article;

  return (
    <main className="p-article">
      <Breadcrumb
        libelle={t.filAriane}
        etapes={[
          { libelle: t.accueil, href: localiser(langue, '/') },
          { libelle: t.actualites, href: adresseDisponible('actualites', langue) },
          { libelle: categorie },
        ]}
      />
      <EnTete article={article} langue={langue} />
      <div className="p-article__corps">
        <div lang={article.langue === langue ? undefined : article.langue}>
          {/* La langue de la page : les liens internes gardent « /en » */}
          <ArticleBody blocs={article.corps} langue={langue} />
        </div>
        {tournoi && (
          <TournoiLie tournoi={tournoi} langue={langue} href={adresseDisponible('tournois', langue, tournoi.slug)} />
        )}
      </div>
      {lien.etat === 'ok' && <Partage lien={lien.lien} langue={langue} />}
      <Lies articles={article.lies} langue={langue} />
    </main>
  );
}
