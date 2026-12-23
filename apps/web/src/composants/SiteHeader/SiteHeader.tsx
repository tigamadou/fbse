import { LangSwitch } from '@/composants/LangSwitch/LangSwitch';
import { type ClePage, PAGES, type Page } from '@/config/navigation';
import { choisir } from '@/i18n/dictionnaire';
import habillageEn from '@/i18n/dictionnaires/habillage.en';
import habillageFr from '@/i18n/dictionnaires/habillage.fr';
import { type Langue, localiser } from '@/i18n/langues';
import { MenuMobile } from './MenuMobile';
import { NavLinks } from './NavLinks';
import { liensPrincipaux, parChemin } from './navigation';
import './site-header.scss';

const Loupe = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <circle cx="11" cy="11" r="7" />
    <path d="M20 20l-4-4" />
  </svg>
);

/** En-tête du site. Aucun lien ne mène à une page que le registre ne déclare pas disponible. */
export function SiteHeader({ langue, pages = PAGES }: { langue: Langue; pages?: Record<ClePage, Page> }) {
  const t = choisir(langue, { fr: habillageFr, en: habillageEn });
  const adresse = (page: Page) => localiser(langue, page.chemin);
  const recherche = parChemin(pages, '/recherche');
  const connexion = parChemin(pages, '/connexion');
  const inscription = parChemin(pages, '/inscription');
  const compte = (
    <>
      {connexion && (
        <a className="c-site-header__connexion" href={adresse(connexion)}>
          {t.connexion}
        </a>
      )}
      {inscription && (
        <a className="c-site-header__inscription" href={adresse(inscription)}>
          {t.inscription}
        </a>
      )}
    </>
  );
  const navigation = {
    libelle: t.navigationPrincipale,
    liens: liensPrincipaux(pages),
    libelles: t.navigation,
    langue,
    pages,
  };

  return (
    <header className="c-site-header">
      <div className="c-site-header__barre">
        <a className="c-site-header__sigle" href={localiser(langue, '/')} aria-label={t.accueil}>
          FBSE
        </a>
        <NavLinks {...navigation} className="c-site-header__nav" />
        <div className="c-site-header__actions">
          {recherche && (
            <a className="c-site-header__recherche" href={adresse(recherche)} aria-label={t.recherche}>
              <Loupe />
            </a>
          )}
          <div className="c-site-header__compte">
            <LangSwitch libelle={t.langue} />
            {compte}
          </div>
          <MenuMobile libelle={t.menu}>
            <NavLinks {...navigation} className="c-menu-mobile__nav" />
            <div className="c-menu-mobile__compte">{compte}</div>
            <LangSwitch libelle={t.langue} />
          </MenuMobile>
        </div>
      </div>
    </header>
  );
}
