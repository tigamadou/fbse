import type { ReactNode } from 'react';
import type { CleLegale, VersionLegale } from '@/api/legal';
import { ArticleBody } from '@/composants/ArticleBody/ArticleBody';
import { Breadcrumb } from '@/composants/Breadcrumb/Breadcrumb';
import { CategoryFilter } from '@/composants/CategoryFilter/CategoryFilter';
import { LangNotice } from '@/composants/LangNotice/LangNotice';
import { choisir } from '@/i18n/dictionnaire';
import habillageEn from '@/i18n/dictionnaires/habillage.en';
import habillageFr from '@/i18n/dictionnaires/habillage.fr';
import legalEn from '@/i18n/dictionnaires/legal.en';
import legalFr from '@/i18n/dictionnaires/legal.fr';
import type { Langue } from '@/i18n/langues';
import { BoutonImpression } from './BoutonImpression';
import { formaterJour } from './date';
import { Sommaire } from './Sommaire';
import './legal-layout.scss';

type Proprietes = {
  /** Langue de la page */
  langue: Langue;
  version: VersionLegale;
  /** Sélecteur, dans l'ordre ; adresses déjà localisées */
  documents: { cle: CleLegale; href: string }[];
  /** Adresse publique complète, imprimée */
  adresse: string;
  /** Adresse localisée du formulaire ; absente, l'encadré est masqué */
  contact?: string;
};

/** Gabarit d'une page légale : tout le contenu de `<main>`, que la page pose. */
export function LegalLayout({ langue, version, documents, adresse, contact }: Proprietes): ReactNode {
  const t = choisir(langue, { fr: legalFr, en: legalEn });
  const { rubriques } = choisir(langue, { fr: habillageFr, en: habillageEn });
  const titre = t.titres[version.document];
  const autreLangue = version.langue === langue ? undefined : version.langue;

  return (
    <div className="c-legal-layout">
      <p className="c-legal-layout__sigle">FBSE</p>
      <div className="c-legal-layout__entete">
        <div className="l-container">
          <Breadcrumb libelle={t.filAriane} etapes={[{ libelle: rubriques.legal }, { libelle: titre }]} />
          <CategoryFilter
            libelle={t.selecteur}
            filtres={documents.map(({ cle, href }) => ({
              libelle: t.titres[cle],
              href,
              actif: cle === version.document,
            }))}
          />
          <div className="c-legal-layout__tete">
            <h1 className="c-legal-layout__titre">{titre}</h1>
            <p className="c-legal-layout__maj">
              {t.misAJour} <time dateTime={version.mis_a_jour_le}>{formaterJour(version.mis_a_jour_le, langue)}</time>
              {' · '}
              <span className="c-legal-layout__numero-version">{t.version(version.numero)}</span>
            </p>
            <div className="c-legal-layout__actions">
              <BoutonImpression libelle={t.imprimer} />
            </div>
          </div>
          {version.provisoire && <p className="c-legal-layout__provisoire">{t.provisoire}</p>}
          {version.langue === 'en' && <p className="c-legal-layout__traduction">{t.traduction}</p>}
          <LangNotice langue={langue} langueServie={version.langue} />
        </div>
      </div>
      <div className="l-container c-legal-layout__corps">
        <Sommaire
          titre={t.sommaire}
          resume={`${t.sommaire} · ${t.compte(version.articles.length)}`}
          // Les titres seuls : le corps des articles n'a pas à voyager jusqu'au navigateur
          articles={version.articles.map(({ cle, titre }) => ({ cle, titre }))}
          lang={autreLangue}
        />
        <div className="c-legal-layout__colonne">
          <div className="c-legal-layout__texte" lang={autreLangue}>
            <p className="c-legal-layout__introduction">{version.introduction}</p>
            {version.articles.map((article, rang) => (
              <section key={article.cle} className="c-legal-layout__article" id={article.cle}>
                <h2 className="c-legal-layout__titre-article">
                  <span className="c-legal-layout__numero">{`${t.article} ${rang + 1}`}</span>{' '}
                  <span>{article.titre}</span>
                </h2>
                <ArticleBody blocs={article.corps} langue={langue} />
              </section>
            ))}
          </div>
          {contact && (
            <p className="c-legal-layout__contact">
              {t.contact.avant}
              <a href={contact}>{t.contact.lien}</a>
              {t.contact.apres}
            </p>
          )}
        </div>
      </div>
      <p className="c-legal-layout__adresse">{adresse}</p>
    </div>
  );
}
