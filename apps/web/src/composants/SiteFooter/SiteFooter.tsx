import { useId } from 'react';
import { LangSwitch } from '@/composants/LangSwitch/LangSwitch';
import { colonnesPied } from '@/composants/SiteHeader/navigation';
import { type ClePage, PAGES, type Page } from '@/config/navigation';
import { SITE } from '@/config/site';
import { choisir } from '@/i18n/dictionnaire';
import habillageEn from '@/i18n/dictionnaires/habillage.en';
import habillageFr from '@/i18n/dictionnaires/habillage.fr';
import { type Langue, localiser } from '@/i18n/langues';
import './site-footer.scss';

type Proprietes = { langue: Langue; pages?: Record<ClePage, Page>; reseaux?: typeof SITE.reseaux };

/** L'année à Cotonou, pas celle du serveur. */
const annee = () =>
  new Intl.DateTimeFormat('fr-FR', { year: 'numeric', timeZone: 'Africa/Porto-Novo' }).format(new Date());

export function SiteFooter({ langue, pages = PAGES, reseaux = SITE.reseaux }: Proprietes) {
  const t = choisir(langue, { fr: habillageFr, en: habillageEn });
  const id = useId();
  const ouverts = reseaux.flatMap(({ adresse, ...reseau }) => (adresse ? [{ ...reseau, adresse }] : []));

  return (
    <footer className="c-site-footer">
      <div className="c-site-footer__contenu">
        <div className="c-site-footer__colonnes">
          <div className="c-site-footer__marque">
            <p className="c-site-footer__sigle">FBSE</p>
            <p className="c-site-footer__presentation">{t.presentation}</p>
          </div>
          {colonnesPied(pages).map((colonne) => (
            <nav key={colonne.rubrique} className="c-site-footer__colonne" aria-labelledby={id + colonne.rubrique}>
              <h2 className="c-site-footer__titre" id={id + colonne.rubrique}>
                {t.rubriques[colonne.rubrique]}
              </h2>
              <ul role="list" className="c-site-footer__liste">
                {colonne.pages.map((page) => (
                  <li key={page.cle}>
                    <a className="c-site-footer__lien" href={localiser(langue, page.chemin)}>
                      {t.pages[page.cle]}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="c-site-footer__bas">
          <p>{t.tutelle}</p>
          <p>{`© ${annee()} FBSE`}</p>
          <div className="c-site-footer__droite">
            {ouverts.length > 0 && (
              <ul role="list" className="c-site-footer__reseaux" aria-label={t.reseaux}>
                {ouverts.map(({ cle, nom, sigle, adresse }) => (
                  <li key={cle}>
                    <a
                      className="c-site-footer__reseau"
                      href={adresse}
                      rel="noopener noreferrer"
                      // Le nom commence par le texte visible (WCAG 2.5.3)
                      aria-label={sigle === nom ? nom : `${sigle} – ${nom}`}
                    >
                      {sigle}
                    </a>
                  </li>
                ))}
              </ul>
            )}
            <LangSwitch libelle={t.langue} sombre />
          </div>
        </div>
      </div>
    </footer>
  );
}
