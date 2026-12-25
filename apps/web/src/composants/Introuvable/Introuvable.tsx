import { choisir } from '@/i18n/dictionnaire';
import erreursEn from '@/i18n/dictionnaires/erreurs.en';
import erreursFr from '@/i18n/dictionnaires/erreurs.fr';
import type { Langue } from '@/i18n/langues';
import { raccourcis } from './raccourcis';
import './introuvable.scss';

/** Tout le contenu de la 404. Sans hook : la 404 globale (serveur) et celle du site (client) l'emploient. */
export function Introuvable({ langue }: { langue: Langue }) {
  const t = choisir(langue, { fr: erreursFr, en: erreursEn }).introuvable;

  return (
    <main className="c-404">
      <div className="l-container c-404__contenu">
        {/* Sigle décoratif, écrit par la feuille de style */}
        <span className="c-404__sigle" aria-hidden="true" />
        <p className="c-404__code">{t.code}</p>
        <h1 className="c-404__titre">{t.grandTitre}</h1>
        <p className="c-404__message">{t.message}</p>
        <nav className="c-404__navigation" aria-label={t.navigation}>
          <ul role="list" className="c-404__raccourcis">
            {raccourcis(langue).map(({ cle, href }) => (
              <li key={cle}>
                <a className="c-404__raccourci" href={href}>
                  {t.raccourcis[cle as keyof typeof t.raccourcis]}
                  <span className="c-404__fleche" aria-hidden="true">
                    →
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </main>
  );
}
