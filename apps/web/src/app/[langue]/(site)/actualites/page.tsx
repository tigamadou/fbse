import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { type Liste, lireListe } from '@/api/actualites';
import type { ArticleResume } from '@/api/contenus';
import { Breadcrumb } from '@/composants/Breadcrumb/Breadcrumb';
import { CategoryFilter } from '@/composants/CategoryFilter/CategoryFilter';
import { EmptyState } from '@/composants/EmptyState/EmptyState';
import { ErrorState } from '@/composants/ErrorState/ErrorState';
import { adresseAvec, type Parametres } from '@/composants/FilterChips/adresse';
import { NewsCard } from '@/composants/NewsCard/NewsCard';
import { Pagination } from '@/composants/Pagination/Pagination';
import { Photo } from '@/composants/Photo/Photo';
import { SearchBox } from '@/composants/SearchBox/SearchBox';
import { adresseDisponible } from '@/config/disponibilite';
import { choisir } from '@/i18n/dictionnaire';
import actualitesEn from '@/i18n/dictionnaires/actualites.en';
import actualitesFr from '@/i18n/dictionnaires/actualites.fr';
import categoriesEn from '@/i18n/dictionnaires/categories.en';
import categoriesFr from '@/i18n/dictionnaires/categories.fr';
import { formaterDate } from '@/i18n/formats';
import { estLangue, type Langue, localiser } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { lireCriteres } from './criteres';
import './actualites.scss';

type Proprietes = { params: Promise<{ langue: string }>; searchParams: Promise<Parametres> };

const CHEMIN = '/actualites';
const textesDe = (langue: Langue) => choisir(langue, { fr: actualitesFr, en: actualitesEn });

export async function generateMetadata({ params, searchParams }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre, description } = textesDe(langue);
  const criteres = lireCriteres(await searchParams);
  const { categorie, q } = criteres;

  // La canonique ne désigne jamais une page hors bornes : le numéro vient de l'API
  let page: string | undefined;
  if (criteres.page) {
    const lecture = await lireListe(criteres, langue);
    if (lecture.etat === 'ok' && lecture.liste.page > 1) page = String(lecture.liste.page);
  }

  return metadonnees({
    langue,
    chemin: adresseAvec(CHEMIN, { categorie, q, page }),
    titre,
    description,
    indexer: !categorie && !q,
  });
}

/** Grande image : l'article en vedette, en tête de la première page sans filtre ni recherche. */
function Vedette({ article, langue }: { article: ArticleResume; langue: Langue }): ReactNode {
  const categorie = choisir(langue, { fr: categoriesFr, en: categoriesEn })[article.categorie];
  const { lire } = textesDe(langue);
  const href = adresseDisponible('actualites', langue, article.slug);
  // Texte non traduit : marqué pour les lecteurs d'écran, sans mention
  const lang = article.langue === langue ? undefined : article.langue;
  const contenu = (
    <>
      <div className="p-actualites__vedette-media">
        {article.image && (
          // Décorative : l'API n'en donne pas de description au résumé, et le titre nomme le lien
          <Photo
            image={article.image}
            prioritaire
            sizes="(min-width: 1440px) 780px, (min-width: 768px) 55vw, calc(100vw - 40px)"
          />
        )}
      </div>
      <div className="p-actualites__vedette-texte">
        <p className="p-actualites__vedette-meta">
          <span className="p-actualites__vedette-categorie">{categorie}</span>{' '}
          <time dateTime={article.publie_le}>{formaterDate(new Date(article.publie_le), langue)}</time>
        </p>
        <h2 className="p-actualites__vedette-titre" lang={lang}>
          {article.titre}
        </h2>
        <p className="p-actualites__vedette-chapo" lang={lang}>
          {article.chapo}
        </p>
        {href && (
          <p className="p-actualites__vedette-lire">
            {lire} <span aria-hidden="true">→</span>
          </p>
        )}
      </div>
    </>
  );

  return href ? (
    <a className="p-actualites__vedette" href={href}>
      {contenu}
    </a>
  ) : (
    <div className="p-actualites__vedette">{contenu}</div>
  );
}

type Critere = { categorie?: string; q?: string };

/** Grande image, filtres, recherche, résultats et pages. */
function Resultats({ liste, criteres, langue }: { liste: Liste; criteres: Critere; langue: Langue }): ReactNode {
  const textes = textesDe(langue);
  const categories = choisir(langue, { fr: categoriesFr, en: categoriesEn });
  const { categorie, q } = criteres;
  const filtree = Boolean(categorie || q);
  const { vedette, articles, total } = liste;
  const filtre = (libelle: string, valeur: string | undefined) => ({
    libelle,
    // Un filtre garde la recherche et revient à la première page
    href: localiser(langue, adresseAvec(CHEMIN, { categorie: valeur, q })),
    actif: valeur === categorie,
  });

  return (
    <>
      {vedette && !filtree && liste.page === 1 && <Vedette article={vedette} langue={langue} />}
      <div className="p-actualites__barre">
        <CategoryFilter
          libelle={textes.filtres}
          filtres={[
            filtre(textes.toutes, undefined),
            ...Object.entries(categories).map(([cle, nom]) => filtre(nom, cle)),
          ]}
        />
        <SearchBox
          action={localiser(langue, CHEMIN)}
          libelle={textes.recherche.libelle}
          bouton={textes.recherche.bouton}
          valeur={q}
          caches={categorie ? { categorie } : undefined}
        />
      </div>
      {/* Toujours présent : une zone créée avec son texte n'est pas annoncée */}
      <p className="u-sr-only" role="status">
        {filtree ? textes.resultats(total) : ''}
      </p>
      {filtree && total === 0 && (
        <EmptyState
          titre={textes.vide.titre}
          explication={textes.vide.explication}
          action={{ libelle: textes.vide.action, href: localiser(langue, CHEMIN) }}
        />
      )}
      {!filtree && !vedette && articles.length === 0 && (
        <EmptyState titre={textes.aucun.titre} explication={textes.aucun.explication} />
      )}
      {articles.length > 0 && (
        <ul role="list" className="p-actualites__grille">
          {articles.map((article) => (
            <li key={article.slug}>
              <NewsCard
                article={article}
                langue={langue}
                href={adresseDisponible('actualites', langue, article.slug)}
                variante="ligne"
                niveau={2}
                sizes="(min-width: 1440px) 440px, (min-width: 1024px) 31vw, (min-width: 768px) 46vw, 96px"
              />
            </li>
          ))}
        </ul>
      )}
      <div className="p-actualites__pagination">
        <Pagination
          langue={langue}
          chemin={CHEMIN}
          parametres={{ categorie, q }}
          page={liste.page}
          parPage={liste.par_page}
          total={total}
          nomTotal={textes.nomTotal}
        />
      </div>
    </>
  );
}

export default async function Actualites({ params, searchParams }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = textesDe(langue);
  const criteres = lireCriteres(await searchParams);
  const lecture = await lireListe(criteres, langue);
  const { categorie, q, page } = criteres;

  return (
    <main className="p-actualites">
      <div className="l-container">
        <Breadcrumb
          libelle={textes.filAriane}
          etapes={[{ libelle: textes.accueil, href: localiser(langue, '/') }, { libelle: textes.titre }]}
        />
        <h1 className="p-actualites__titre">{textes.titre}</h1>
        {lecture.etat === 'ok' ? (
          <Resultats liste={lecture.liste} criteres={criteres} langue={langue} />
        ) : (
          <>
            {/* Panne survenue après le contrôle du proxy : réponse 200, à ne pas indexer. React place la balise dans
                l'en-tête ; les métadonnées, elles, n'interrogent pas l'API sans numéro de page. */}
            <meta name="robots" content="noindex" />
            <ErrorState
              langue={langue}
              chemin={CHEMIN}
              parametres={{ categorie, q, page: page?.toString() }}
              titre={textes.panne.titre}
              explication={textes.panne.explication}
            />
          </>
        )}
      </div>
    </main>
  );
}
